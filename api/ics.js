// Makes a calendar file (.ics) for one event, so a reminder can be added to
// Apple Calendar, Outlook, Google Calendar or a phone's calendar app.
// Nothing is stored: everything comes from the link the viewer builds.
'use strict';

const SITE = 'https://solstice.medalkatz.com/';
const ALERTS = new Set([0, 15, 60, 1440, 10080]); // minutes before

// Keep text short and plain; drop anything that looks like a link so the
// file can't be used to send people somewhere else.
function clean(s, max) {
  return String(s || '')
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ')
    .replace(/\b(?:https?:\/\/|www\.)\S*/gi, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, max);
}

// RFC 5545 text escaping and 75-octet line folding
const esc = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
function fold(line) {
  const out = []; let cur = ''; let len = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    if (len + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; len = 0; }
    cur += ch; len += n;
  }
  out.push(cur);
  return out.join('\r\n ');
}
const pad = n => String(n).padStart(2, '0');
const utc = d => d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + 'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';

function build(q, now) {
  const title = clean(q.t, 90) || 'Event';
  const desc = clean(q.d, 400);
  const alert = ALERTS.has(Number(q.a)) ? Number(q.a) : 1440;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//solstice.medalkatz.com//Solstices and equinoxes//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT'];
  let uidPart;
  // Yearly events (birthdays, anniversaries) use the person's own wall-clock
  // time with no zone ("floating"), so they stay at the same local time every year.
  // Holidays (h) are all-day entries that repeat by their own rule, like the 4th Thursday in November.
  const hr = /^(?:f-(\d{2})-(\d{2})|n-(0[1-9]|1[0-2])-([1-5])-([0-6]))$/.exec(String(q.h || '')), hd = /^(\d{4})(\d{2})(\d{2})$/.exec(String(q.f || ''));
  const day = !!(hr && hd);
  const fl = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})$/.exec(String(q.f || ''));
  if (day) {
    const d0 = new Date(Date.UTC(+hd[1], +hd[2] - 1, +hd[3])), d1 = new Date(d0.getTime() + 864e5);
    if (+hd[1] < 2000 || +hd[1] > 2200 || d0.getUTCMonth() !== +hd[2] - 1 || d0.getUTCDate() !== +hd[3]) throw new Error('bad time');
    const ymd = d => d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate());
    lines.push('DTSTART;VALUE=DATE:' + ymd(d0), 'DTEND;VALUE=DATE:' + ymd(d1));
    lines.push('RRULE:FREQ=YEARLY' + (hr[3] ? ';BYMONTH=' + +hr[3] + ';BYDAY=' + (hr[4] === '5' ? '-1' : hr[4]) + ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][+hr[5]] : hr[1] === '02' && hr[2] === '29' ? ';BYMONTH=2;BYMONTHDAY=-1' : ''));
    uidPart = 'h' + q.h;
  } else if (q.r === '1' && fl) {
    const [, Y, M, D, h, m] = fl;
    const dd = new Date(Date.UTC(+Y, +M - 1, +D));
    if (+Y < 2000 || +Y > 2200 || dd.getUTCMonth() !== +M - 1 || dd.getUTCDate() !== +D || +h > 23 || +m > 59) throw new Error('bad time');
    const start = Y + M + D + 'T' + h + m + '00';
    const endMin = +h * 60 + +m + 30;
    const end = endMin < 1440 ? Y + M + D + 'T' + pad(Math.floor(endMin / 60)) + pad(endMin % 60) + '00' : Y + M + D + 'T235900';
    lines.push('DTSTART:' + start, 'DTEND:' + end);
    // a Feb 29 date repeats on the last day of February, as the viewer shows it
    lines.push(q.l === '1' && M === '02' && (D === '28' || D === '29') ? 'RRULE:FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1' : 'RRULE:FREQ=YEARLY');
    uidPart = 'r' + start;
  } else {
    const ms = Number(q.s);
    if (!Number.isFinite(ms) || ms < Date.UTC(2000, 0, 1) || ms > Date.UTC(2200, 0, 1)) throw new Error('bad time');
    const s = new Date(Math.round(ms / 60000) * 60000);
    lines.push('DTSTART:' + utc(s), 'DTEND:' + utc(new Date(s.getTime() + 15 * 60000)));
    uidPart = String(s.getTime());
  }
  const h = require('crypto').createHash('sha256').update(uidPart + '|' + title).digest('hex').slice(0, 20);
  lines.push('UID:' + h + '@solstice.medalkatz.com', 'DTSTAMP:' + utc(now), 'SUMMARY:' + esc(title));
  lines.push('DESCRIPTION:' + esc((desc ? desc + '\n\n' : '') + 'From ' + SITE), 'URL:' + SITE, 'TRANSP:TRANSPARENT');
  lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(title), 'TRIGGER:' + (day ? (alert >= 1440 ? '-PT' + (alert / 60 - 9) + 'H' : 'PT9H') : alert ? '-PT' + alert + 'M' : 'PT0M'), 'END:VALARM');
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return { text: lines.map(fold).join('\r\n') + '\r\n', title };
}

module.exports = (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.statusCode = 405; res.end(); return; }
  const q = req.query || Object.fromEntries(new URL(req.url, 'https://x').searchParams);
  let out;
  try { out = build(q, new Date()); } catch (e) {
    res.statusCode = 400; res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end('This reminder link is not valid.'); return;
  }
  const file = (out.title.replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-').slice(0, 50) || 'event') + '.ics';
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="' + file + '"');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(req.method === 'HEAD' ? '' : out.text);
};
module.exports.build = build;
