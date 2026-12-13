# Between Ticks

A 3 minute 36 second short film about artificial intelligence and time, narrated by George.

Live at [ticks.alexmichael.net](https://ticks.alexmichael.net).

- `public/index.html` is the player, with its styles, fonts and scripts bundled in.
- `public/credits.txt` lists sources and licenses.
- `src/worker.js` is a Cloudflare Worker that serves the site and streams the films from R2 with byte-range support.
- [`production/`](production) is how the film was made: 18 Blender scenes, the Python that builds them, the WebGL 2 renderer and GLSL shaders, and the score. Start with its [README](production/README.md).

The eight MP4s (wide and phone, full and lite, with and without narration) are too large for this repo. They're served from the live site, e.g. [wide-voice.mp4](https://ticks.alexmichael.net/wide-voice.mp4).
