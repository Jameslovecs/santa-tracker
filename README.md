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

## Behavior and data

The UTC Unix timestamp modulo 1,650,000 milliseconds determines the flight position. Each leg lasts 75 seconds at normal speed. At the same time tomorrow the flight will be eight stops ahead. Gifts reset each lap. Pause, speed changes, seeking, and stop links enter replay. Back to now returns to the shared clock. Gift counts and coordinates are illustrative. Christmas countdown dates follow the visitor’s device. English is the default. The language button saves only the language preference in local storage. Reduced motion starts paused. No analytics or location permissions are used by the application.

Edit the parallel stop and English name arrays in dist/app.js together. The first and last stops are the North Pole. Earth imagery is from NASA via the three-globe example textures [day](https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg) and [night](https://unpkg.com/three-globe/example/img/earth-night.jpg). This independent project is unaffiliated with NORAD, NASA or Google.
