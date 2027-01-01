# Orbital Calendar

An interactive 3D view of Earth orbiting the sun, showing the exact date and time of each year's solstices and equinoxes from 2026 to 2100, in the viewer's own time zone.

- Opens on the current moment and moves forward live, with a countdown to the next event.
- Drag the timeline, pick a year, or play the year at a day, week or month per second.
- Tap Earth for a close-up globe with day and night, the tropics and the polar circles.
- Each event plays a seasonal celebration, and on an event day it plays once when the page opens.
- Cross-quarter days (Imbolc, Beltane, Lughnasadh, Samhain) are marked at the sun's true midpoints, with smaller celebrations. They start hidden; turn them on with the switch in the menu.
- Leap day (Feb 29, Gregorian rule, so 2100 has none) with its own card, celebration and switch in Events.
- Your spot on Earth: pick a city (or use your location) to see sunrise, sunset and hours of daylight for the date shown, with a pin on the globe. Saved in the browser.
- The Moon orbits Earth in the 3D view at its real position for the time shown (Meeus chapter 47), lit by the Sun so its phase shows, on its orbit tilted 5.1 degrees. Its size is true to Earth's; its distance is shortened to fit. It turns red inside Earth's shadow during a lunar eclipse.
- The Moon: full and new moons on the timeline, full moons (with their traditional names) and solar and lunar eclipses in Events, each with a celebration, and a switch to hide them. Phases use Meeus chapter 49 and eclipses chapter 54; 2026 to 2028 eclipses match NASA's times to within a minute.
- Menu: the three-line button opens the menu, with switches for solstices and equinoxes and for the Moon and eclipses, a More events page for the other optional kinds (cross-quarter days, leap day, Lunar New Year, closest and farthest from the sun, meteor showers and comets), plus Events (the year's list), Profile and Tips. Each kind also has a Labels tag.
- Reminders: a bell on the event card and on every upcoming event in the Events list opens Remind me. Pick when to be alerted (at the time, 1 hour, 1 day or 1 week before), then add the event to your own calendar: "Add to my calendar" downloads a calendar file with the alert built in (Apple Calendar, Outlook, phone calendars), and "Add to Google Calendar" opens Google's own add-event page. Yearly birthdays and anniversaries repeat yearly at the same local time. The calendar file comes from `api/ics.js` on Vercel, which stores nothing. A calendar keeps its own copy, so a reminder doesn't follow later edits to an event.
- Where each eclipse can be seen, 2026 to 2100: on an eclipse day the globe shows the path of totality or the ring of fire, the area that sees a partial eclipse, or for a lunar eclipse the side of Earth where the Moon is up, and the globe button turns Earth to face it. The eclipse card names the places. Worked out offline with PyEphem and checked against NASA's eclipse catalog (all 341 eclipses match in type and date).
- Add your own events (birthday, anniversary, personal, work, other) with a title, card text and a celebration for each category. They're saved in the visitor's browser, and can also be saved under a name and 4-digit PIN to load on other devices (see below).
- Meteor showers and comets: ten showers a year at their peaks, and a few brighter comets, including Halley in 2061, with the best hour and a realistic count for your city and whether the Moon gets in the way. Off at first; turn it on under More events in the menu.
- Night sky: the fourth view shows the sky over your city for the time shown, with stars, constellations, planets and the Moon. Drag to look around, pinch to zoom, and tap anything to see what it is. The star data loads only when the view opens.
- Moons: in the solar system view, tap a planet or pinch toward it to see its major moons (20 in all, including Jupiter's four and Saturn's seven) at their real positions, with detailed planet surfaces. Tap a moon to fly to it. Play slows down near a planet.
- Your city on the globe: a push pin marks the city you picked, and when it's round the back a small button with its name turns the globe to it.
- Close-up Earth: zoom in on the globe and NASA's real surface fades in, with shaded mountains and ocean trenches and real city lights at night. The pictures load only when you zoom in.
- Holidays: US federal holidays, on at first, with the actual date and a note when the day off moves to a weekday. Each has its own celebration of small items drifting across the view. The list can be edited (rename, switch off, add your own by date or rule like the 4th Thursday in November), and the edits save with your name and PIN. Names on the orbit start off.
- Starting settings: closest and farthest from the sun and leap day start on with names off. Eclipses have their own names (off at first) and a small ring on the orbit; full moons have no names.
- Tips: from the menu, or at solstice.medalkatz.com/tips, which shows them for 4 seconds, fades them over 4 while the controls stay put, then points a small tip at the menu button for 6 seconds. If the page opens on an event day, the tips wait until its celebration has finished.
- Fact banner: a 320x50 strip at the bottom (the standard small phone ad size, kept for ads later) shows an astronomy fact for the day on screen. Tap it for a card with more and a link to its source; the arrow shows the next fact. Every date of the year has an "On this day" event, loaded after the page from `facts/history.js`.

Event times use Meeus, *Astronomical Algorithms*, chapter 27, with a Delta T correction. They match published times to within about a minute.

Static site: `index.html` and `earth.jpg`, with three.js loaded from a CDN.

Link previews use `preview.jpg` and the Open Graph tags in `index.html`, which point at https://solstice.medalkatz.com/. If the site moves to another address, update those URLs.

## Saving events across devices

`api/events.js` is a small Vercel serverless function that keeps custom events under a name and 4-digit PIN, stored in Upstash Redis through its REST API (no npm packages).

- A visitor picks a name; if it's free they set a PIN, and their events are saved under it. On another device they enter the same name and PIN to load them, and events already on that device are added in.
- Someone who has saved under a name can make a view-only share link from the profile page. The link carries a long random code, not the name or PIN; anyone with it sees the events (minus any switched off) but can't change them. Making a new link or stopping sharing turns the old link off.
- A signed-in visitor can delete their name and its saved events (Delete in Events); the events stay on that device.
- Only a salted scrypt hash of the PIN is stored. The browser keeps a sign-in token, never the PIN. There's no PIN reset.
- Wrong PINs are limited to 5 per name per 15 minutes and 20 per address per hour; new names to 5 per address per day; all requests to 60 per address per minute. Up to 100 events per name.
- Requests are accepted only from https://solstice.medalkatz.com (set `ALLOWED_ORIGINS`, comma separated, to change that).
- Every key it writes starts with `solstice:`, and it never lists or scans keys, so it can share a database with other projects without touching their data.
- It reads `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`), which Vercel's Upstash integration adds.

Setup: import this repo as a Vercel project, connect an Upstash Redis database to it from the project's Storage tab, redeploy, then set `SYNC_API` in `index.html` to the project's address (now https://earth-orbit-kappa.vercel.app). Until `SYNC_API` is set, the page keeps events on the device only. Opening `<address>/api/events` in a browser shows `{"ok":true,"ready":true}` once the database is connected.

## Image credits

- Full Moon picture (`moon/nasa_*.webp`): NASA's Scientific Visualization Studio, "Moon Phase and Libration, 2023" (https://svs.gsfc.nasa.gov/5048), made from Lunar Reconnaissance Orbiter data. NASA material is not protected by copyright. Cropped to the disc and resized. It loads only shortly before a full moon celebration.
- Moon surface map on the 3D Moon (`moon/moonmap_*.webp`): NASA's Scientific Visualization Studio, "CGI Moon Kit" colour map (https://svs.gsfc.nasa.gov/4720), from the LROC wide-angle camera mosaic. Resized. The 1024 px map loads after the page is up; the 1536 px map only when the globe view opens.
- Zodiac characters on the Lunar New Year seal (`cny/zodiac.woff2`): a 12-character subset of Noto Serif TC Black, under the SIL Open Font License 1.1 (see `cny/OFL.txt`). It loads only after Lunar New Year is switched on.

## Data credits

- Night sky: star, constellation and Milky Way data from d3-celestial, © 2015 Olaf Frohn, BSD 3-Clause (see `sky/LICENSE.txt`). Stars from XHIP (Anderson & Francis, 2012); Milky Way outlines by Jose R. Vieira. Planet positions from JPL's approximate elements.
- Meteor shower data: International Meteor Organization 2027 calendar.
- Moons: positions from the IAU/WGCCRE 2015 rotation models, IMCCE satellite theories, and Yuan et al. 2021 (Astronomy & Astrophysics, Triton). Surfaces are drawn by code.
- Close-up Earth: heights from GMTED2010 (U.S. Geological Survey) and ETOPO1 (NOAA National Centers for Environmental Information); surface from NASA's Blue Marble Next Generation; city lights from NASA Earth Observatory. See `terrain/CREDITS.txt`.
- Holiday celebration pictures (`holiday/`): made for this site in Blender, with no outside material.
- Fact banner: facts and links checked against NASA and JPL pages (listed in the source folder's facts-checked.csv); worked-out figures checked against astronomy-engine.
