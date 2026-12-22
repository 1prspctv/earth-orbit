# Earth orbit: solstices and equinoxes

An interactive 3D view of Earth orbiting the sun, showing the exact date and time of each year's solstices and equinoxes from 2026 to 2100, in the viewer's own time zone.

- Opens on the current moment and moves forward live, with a countdown to the next event.
- Drag the timeline, pick a year, or play the year at a day, week or month per second.
- Tap Earth for a close-up globe with day and night, the tropics and the polar circles.
- Each event plays a seasonal celebration, and on an event day it plays once when the page opens.

Event times use Meeus, *Astronomical Algorithms*, chapter 27, with a Delta T correction. They match published times to within about a minute.

Static site: `index.html` and `earth.jpg`, with three.js loaded from a CDN.

Link previews use `preview.jpg` and the Open Graph tags in `index.html`, which point at https://1prspctv.github.io/earth-orbit/. If the site moves to another address, update those URLs.
