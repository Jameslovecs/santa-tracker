# Where’s Santa?

Follow a fictional sleigh flight across 21 cities on a draggable night globe. The [live site](https://santas-flight.jamesbonds520.chatgpt.site/) opens at the current simulated position worldwide. The route menu lets you start elsewhere. Share a stop with a URL fragment such as `#stop=4` for Beijing.

## Run locally

Use Python 3 from the project root.

```sh
python3 -m http.server 3000 --directory dist
```

Open http://localhost:3000/ in a modern browser. No build step, database, account, map API, environment variables or keys are required. Serve over HTTPS for clipboard access on public hosts. Deploy the contents of `dist/` as static files and keep the relative paths intact.

## Verify

With the server running, use a Python virtual environment and run the following commands.

```sh
python -m pip install playwright
python -m playwright install chromium
python test.py
```

Pass an optional HTTPS root URL ending in / to test a deployment. The checks cover desktop and mobile layouts, playback, route selection, zoom, language persistence, sharing and the end of the flight.

### Check a shared stop

Open [Beijing](https://santas-flight.jamesbonds520.chatgpt.site/#stop=4) in English. The flight should be paused at Beijing. Reload to confirm the stop stays selected. Choose **Back to now** and check that the stop fragment disappears from the address bar and playback returns to 1×. The current city depends on the clock.

To check the end of the route without waiting for a full lap, open [the return to the North Pole](https://santas-flight.jamesbonds520.chatgpt.site/#stop=22). Look for **Back home**. Stop 0 and stop 22 share a location, but only stop 22 marks the finish.

### Check the clock after a route edit

The fixed clock in `test.py` starts 10 seconds into stop 12 (Paris). One day advances the route by 1,152 legs, leaving eight legs after 52 full laps of 22 legs. The test therefore expects Los Angeles, then Vancouver 75 seconds later, then the North Pole after another 75 seconds. If you change the route length or leg duration, recalculate the starting timestamp and expected cities together.

### Verify the countdown across time zones

The flight follows a shared clock, but the countdown changes at local midnight. Two visitors can see the same flight position and different countdowns.

Run `python test.py` with the local server running. The first browser check uses `America/Los_Angeles` and covers the first three rows below. To check the rollover to next Christmas, repeat the fixed-clock check with the fourth timestamp and reload the page.

| Fixed time (UTC) | Los Angeles time | English countdown |
| --- | --- | --- |
| 2026-07-01 07:30 | 2026-07-01 00:30 | 177 days until Christmas |
| 2026-12-25 07:30 | 2026-12-24 23:30 | 1 day until Christmas |
| 2026-12-25 08:30 | 2026-12-25 00:30 | Merry Christmas! |
| 2026-12-26 08:30 | 2026-12-26 00:30 | 364 days until Christmas |

If the July check shows 178 days, check whether the calculation rounds up elapsed hours. The switch back to standard time adds an hour before Christmas without adding a calendar day.

## Behavior and data

The UTC Unix timestamp modulo 1,650,000 milliseconds determines the flight position. Each leg lasts 75 seconds at normal speed. At the same time tomorrow the flight will be eight stops ahead. Gifts reset each lap. Pause, speed changes, seeking, and stop links enter replay. Back to now returns to the shared clock. Gift counts and coordinates are illustrative. Christmas countdown dates follow the visitor’s device. English is the default. The language button saves only the language preference in local storage. Reduced motion starts paused. No analytics or location permissions are used by the application.

Edit the parallel stop and English name arrays in dist/app.js together. The first and last stops are the North Pole. Earth imagery is from NASA via the three-globe example textures [day](https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg) and [night](https://unpkg.com/three-globe/example/img/earth-night.jpg). This independent project is unaffiliated with NORAD, NASA or Google.
