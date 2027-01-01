// Saves custom events under a name + 4-digit PIN.
// Runs as a Vercel serverless function, storing data in Upstash Redis
// over its REST API (no npm packages needed).
'use strict';
const crypto = require('crypto');

const REDIS_URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/+$/, '');
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://solstice.medalkatz.com')
  .split(',').map(s => s.trim()).filter(Boolean);

const CATS = new Set(['birthday', 'anniversary', 'personal', 'work', 'other']);
const MAX_EVENTS = 100;
const TOKEN_DAYS = 180;
// Every key starts with this prefix, so a shared database's other data is never touched.
const P = 'solstice:';
const LIMITS = {
  req: [60, 60],          // requests per IP per minute
  nameFail: [5, 15 * 60], // wrong PINs per name per 15 minutes
  ipFail: [20, 60 * 60],  // wrong PINs per IP per hour
  claim: [5, 24 * 3600],  // new names per IP per day
};

class HttpError extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra || {}; } }

async function redis(cmd) {
  const r = await fetch(REDIS_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error('storage error: ' + (j.error || r.status));
  return j.result;
}
async function pipe(cmds) {
  const r = await fetch(REDIS_URL + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + REDIS_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  const j = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(j)) throw new Error('storage error: ' + r.status);
  return j.map(x => { if (x.error) throw new Error('storage error: ' + x.error); return x.result; });
}

// count one hit; returns the new count
async function hit(key, ttl) {
  const [, n] = await pipe([['SET', key, '0', 'EX', String(ttl), 'NX'], ['INCR', key]]);
  return Number(n);
}
async function count(key) { return Number(await redis(['GET', key]) || 0); }

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
function hashPin(pin, salt) {
  return crypto.scryptSync(pin, Buffer.from(salt, 'hex'), 32, { N: 16384, r: 8, p: 1 }).toString('hex');
}

function cleanName(v) {
  if (typeof v !== 'string') throw new HttpError(400, 'Please enter a name.');
  const name = v.normalize('NFKC').trim().replace(/\s+/g, ' ');
  if (name.length < 3 || name.length > 24) throw new HttpError(400, 'Names are 3 to 24 characters.');
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._'-]*$/u.test(name)) throw new HttpError(400, 'Use letters, numbers, spaces, dots, dashes or underscores.');
  return { name, key: P + 'acct:' + encodeURIComponent(name.toLowerCase()) };
}
function cleanPin(v) {
  if (typeof v !== 'string' || !/^\d{4}$/.test(v)) throw new HttpError(400, 'The PIN is 4 digits.');
  return v;
}
function cleanEvents(a) {
  if (!Array.isArray(a)) throw new HttpError(400, 'Events must be a list.');
  if (a.length > MAX_EVENTS) throw new HttpError(400, 'You can save up to ' + MAX_EVENTS + ' events.');
  const seen = new Set(), out = [];
  for (const c of a) {
    if (!c || typeof c !== 'object') continue;
    const id = String(c.id || '').slice(0, 32);
    if (!/^[a-z0-9]+$/i.test(id) || seen.has(id)) continue;
    if (!CATS.has(c.cat) || !/^\d{4}-\d{2}-\d{2}$/.test(c.date) || !/^\d{2}:\d{2}$/.test(c.time)) continue;
    seen.add(id);
    out.push({ id, cat: c.cat, title: String(c.title || '').slice(0, 60), body: String(c.body || '').slice(0, 240),
      date: c.date, time: c.time, repeat: !!c.repeat, u: Number.isFinite(+c.u) ? Math.max(0, Math.floor(+c.u)) : 0, ...(c.off ? { off: true } : {}) });
  }
  return out;
}

// Holidays are saved as changes only: {id: {n name, b card text, r rule, f celebration, o day-off note, x off, d removed, u changed at}}.
// Accounts from before holidays have no 'hol' at all, which means the default list.
const HOL_DEF = new Set(['ny', 'mlk', 'pres', 'mem', 'june', 'july', 'labor', 'col', 'vet', 'thx', 'xmas']);
const MAX_HOL = 80, HOL_FORGET = 400 * 864e5; // entries kept; removed ones are dropped after 400 days
const ruleOk = r => typeof r === 'string' && /^(f-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])|n-(0[1-9]|1[0-2])-[1-5]-[0-6])$/.test(r);
function cleanHol(o) {
  const out = {};
  if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
  for (const id of Object.keys(o).slice(0, 200)) {
    const c = o[id];
    if (!/^[a-z0-9]{2,32}$/i.test(id) || id in Object.prototype || !c || typeof c !== 'object') continue;
    const def = HOL_DEF.has(id), r = { u: Number.isFinite(+c.u) ? Math.min(Date.now() + 6e4, Math.max(0, Math.floor(+c.u))) : 0 };
    if (c.d) { if (!def && Date.now() - r.u < HOL_FORGET) out[id] = { d: 1, u: r.u }; continue; }
    if (typeof c.n === 'string' && c.n.trim()) r.n = c.n.trim().slice(0, 60);
    if (typeof c.b === 'string') r.b = c.b.slice(0, 240);
    if (ruleOk(c.r)) r.r = c.r;
    if (typeof c.f === 'string' && /^[a-z]{2,12}$/.test(c.f)) r.f = c.f;
    if (c.o === 0 || c.o === 1) r.o = c.o;
    if (c.x) r.x = 1;
    if (!def && (!r.n || !r.r)) continue;
    out[id] = r;
  }
  return out;
}
// merged one holiday at a time, newest change first, so a device that sends an old list can't wipe a newer one
function mergeHol(a, b) {
  const m = { ...a };
  for (const k of Object.keys(b)) if (!m[k] || b[k].u > (m[k].u || 0)) m[k] = b[k];
  const ids = Object.keys(m);
  if (ids.length > MAX_HOL) ids.sort((p, q) => (!!m[p].d - !!m[q].d) || (m[q].u - m[p].u)).slice(MAX_HOL).forEach(k => { if (!HOL_DEF.has(k)) delete m[k]; });
  return m;
}

function clientIp(req) {
  const f = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return f || String(req.headers['x-real-ip'] || '') || 'unknown';
}

// a token is tied to one claim of a name (by its salt), so it stops working if the name is deleted and claimed again
async function newToken(key, acct) {
  const tok = crypto.randomBytes(24).toString('base64url');
  await redis(['SET', P + 'tok:' + sha(tok), key + '|' + acct.salt, 'EX', String(TOKEN_DAYS * 86400)]);
  return tok;
}
async function fromToken(tok) {
  if (typeof tok !== 'string' || tok.length < 20 || tok.length > 64) throw new HttpError(401, 'Please sign in again.');
  const v = await redis(['GET', P + 'tok:' + sha(tok)]);
  if (!v) throw new HttpError(401, 'Please sign in again.');
  const i = v.lastIndexOf('|'), key = v.slice(0, i);
  const acct = await getAcct(key);
  if (!acct || acct.salt !== v.slice(i + 1)) throw new HttpError(401, 'Please sign in again.');
  return { key, acct };
}
async function getAcct(key) {
  const s = await redis(['GET', key]);
  return s ? JSON.parse(s) : null;
}
const view = a => ({ name: a.name, events: a.events, hol: a.hol || {}, rev: a.rev, share: a.share || null });
// view-only share links: a long random code maps to the account; the code is not the name or PIN
const shareKey = code => P + 'share:' + sha(code);
async function dropShare(acct) { if (acct.share) await redis(['DEL', shareKey(acct.share)]); delete acct.share; }

async function act(body, ip) {
  if ((await hit(P + 'rl:req:' + ip, LIMITS.req[1])) > LIMITS.req[0]) throw new HttpError(429, 'Too many tries. Please wait a minute.');
  const action = body.action;

  if (action === 'check') {
    const { name, key } = cleanName(body.name);
    return { name, free: !(await redis(['EXISTS', key])) };
  }

  if (action === 'claim') {
    const { name, key } = cleanName(body.name), pin = cleanPin(body.pin);
    const events = cleanEvents(body.events || []);
    if ((await count(P + 'rl:claim:' + ip)) >= LIMITS.claim[0]) throw new HttpError(429, 'Too many new names from here today. Please try tomorrow.');
    const salt = crypto.randomBytes(16).toString('hex');
    const acct = { name, salt, pin: hashPin(pin, salt), events, hol: cleanHol(body.hol), rev: 1, created: Date.now(), updated: Date.now() };
    const ok = await redis(['SET', key, JSON.stringify(acct), 'NX']);
    if (!ok) throw new HttpError(409, 'That name is taken. Please pick another.', { taken: true });
    await hit(P + 'rl:claim:' + ip, LIMITS.claim[1]);
    return { ...view(acct), token: await newToken(key, acct) };
  }

  if (action === 'login') {
    const { key } = cleanName(body.name), pin = cleanPin(body.pin);
    const nf = P + 'rl:fail:n:' + key.slice(P.length), ipf = P + 'rl:fail:ip:' + ip;
    if ((await count(nf)) >= LIMITS.nameFail[0]) throw new HttpError(429, 'Too many wrong PINs for this name. Please wait 15 minutes.');
    if ((await count(ipf)) >= LIMITS.ipFail[0]) throw new HttpError(429, 'Too many wrong PINs. Please wait an hour.');
    const acct = await getAcct(key);
    const good = acct && crypto.timingSafeEqual(Buffer.from(hashPin(pin, acct.salt), 'hex'), Buffer.from(acct.pin, 'hex'));
    if (!good) {
      if (!acct) hashPin(pin, '00'); // same work either way
      await hit(nf, LIMITS.nameFail[1]); await hit(ipf, LIMITS.ipFail[1]);
      throw new HttpError(401, "That name and PIN don't match.");
    }
    await redis(['DEL', nf]);
    return { ...view(acct), token: await newToken(key, acct) };
  }

  if (action === 'pull') {
    const { acct } = await fromToken(body.token);
    return view(acct);
  }

  if (action === 'push') {
    const { key, acct } = await fromToken(body.token);
    const events = cleanEvents(body.events);
    if (Number(body.rev) !== acct.rev) throw new HttpError(409, 'Your events changed on another device.', view(acct));
    acct.events = events; acct.rev += 1;
    if ('hol' in body) acct.hol = mergeHol(acct.hol || {}, cleanHol(body.hol)); // an older copy of the page sends none: keep what's saved
    acct.updated = Date.now();
    await redis(['SET', key, JSON.stringify(acct)]);
    return view(acct);
  }

  if (action === 'share' || action === 'unshare') {
    const { key, acct } = await fromToken(body.token);
    await dropShare(acct);
    if (action === 'share') {
      const code = crypto.randomBytes(18).toString('base64url');
      await redis(['SET', shareKey(code), key + '|' + acct.salt]);
      acct.share = code;
    }
    acct.updated = Date.now();
    await redis(['SET', key, JSON.stringify(acct)]);
    return view(acct);
  }

  if (action === 'view') {
    const code = body.code;
    if (typeof code !== 'string' || !/^[A-Za-z0-9_-]{20,40}$/.test(code)) throw new HttpError(404, "This link isn't shared anymore.", { gone: true });
    const v = await redis(['GET', shareKey(code)]);
    if (!v) throw new HttpError(404, "This link isn't shared anymore.", { gone: true });
    const i = v.lastIndexOf('|'), key = v.slice(0, i);
    const acct = await getAcct(key);
    if (!acct || acct.salt !== v.slice(i + 1) || acct.share !== code) throw new HttpError(404, "This link isn't shared anymore.", { gone: true });
    // holidays: a switched-off default is only named as off, and switched-off or removed ones the person added are left out
    const hol = {};
    for (const [id, { u, ...c }] of Object.entries(acct.hol || {})) { if (c.d || (c.x && !HOL_DEF.has(id))) continue; hol[id] = c.x ? { x: 1 } : c; }
    return { name: acct.name, events: (acct.events || []).filter(c => !c.off).map(({ u, off, ...c }) => c), hol };
  }

  if (action === 'delete') {
    const { key, acct } = await fromToken(body.token);
    await dropShare(acct);
    await redis(['DEL', key]);
    await redis(['DEL', P + 'tok:' + sha(body.token)]);
    return { ok: true };
  }

  if (action === 'logout') {
    if (typeof body.token === 'string') await redis(['DEL', P + 'tok:' + sha(body.token)]);
    return { ok: true };
  }

  throw new HttpError(400, 'Unknown request.');
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin;
  const send = (status, obj) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(obj));
  };
  res.setHeader('Vary', 'Origin');
  if (origin && ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  } else if (origin) {
    return send(403, { error: 'Not allowed from this site.' });
  }
  if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
  if (req.method === 'GET') return send(200, { ok: true, ready: !!(REDIS_URL && REDIS_TOKEN) });
  if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
  if (!REDIS_URL || !REDIS_TOKEN) return send(503, { error: 'Saving is not set up yet.' });

  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
    if (!body || typeof body !== 'object') {
      const chunks = []; for await (const c of req) chunks.push(c);
      body = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
    }
  } catch (e) { return send(400, { error: 'Bad request.' }); }
  if (JSON.stringify(body).length > 80000) return send(413, { error: 'Too much to save at once.' });

  try {
    send(200, await act(body, clientIp(req)));
  } catch (e) {
    if (e instanceof HttpError) return send(e.status, { error: e.message, ...e.extra });
    console.error(e);
    send(500, { error: 'Something went wrong. Please try again.' });
  }
};
