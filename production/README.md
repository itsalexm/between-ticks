# Between Ticks

**A 3 minute 36 second short film made with Blender, Python, WebGL 2 and GLSL.**

A father lifts his hand on a platform. His daughter taps a train window twice. Thirteen frames separate the two contacts. In the story, a thousand years of discovery pass between them.

| The station in Blender | The finished shot |
|:---:|:---:|
| [![Station geometry, including passengers, rails and roof trusses](docs/stills/concourse-clay.jpg)](work/echo/real/terminal.blend) | [![The approaching train under the lit roof](docs/stills/concourse.jpg)](work/echo/real/terminal.py) |

The film has two cameras for the audience, one wide and one vertical. Blender Cycles rendered the people, the station, the window and the crossing. A custom WebGL renderer builds the changing city, the railways on the clock, the circuitry, the Earths and the gravitational lens over the river. It also reframes and lights the Blender images. The finished site plays encoded movies so a phone can show the same shots as a desktop.

[Open the Blender sets](work/echo/real) · [Read the shot timeline](work/echo/instant/picture.js) · [Inspect the renderer](work/echo/instant/editor.cjs) · [See the score](work/echo/sound/instant) · [Rebuild and test](docs/BUILD.md)

## Render four frames from source

From this directory, with Node.js 18 or later and a WebGL 2 browser, run

```sh
node tools/check.cjs
node work/echo/instant/serve.cjs
```

Open [the local rendering lab](http://127.0.0.1:5500/). The four frames use original Blender camera plates, textures, meshes and the production shaders. No npm packages, accounts, MP4s or network downloads are needed. This is a still-frame workbench. The film itself uses a separate playback page.

Try [the railway and the wafer](http://127.0.0.1:5500/lab?t=24.125,50.92,74.75,78.875,92.58,102.7&cols=3&w=650&exact), [the Earths and their return](http://127.0.0.1:5500/lab?t=143.05,158.33,167.584,183.08,189.72,214.62&cols=3&w=650&exact) or [the portrait cut](http://127.0.0.1:5500/lab?t=5,76.5,80.5,167.042,174.12,214.62&phone&cols=3&w=650&exact). Change `t` in seconds to inspect a different moment. The repository contains selected frames for shots that depend on Blender. The [render guide](docs/BUILD.md) explains how to generate the rest.

## The hand on the window

| Character blocking | First goodbye |
|:---:|:---:|
| [![The father and child, seen in solid geometry](docs/stills/wave-clay.jpg)](work/echo/real/goodbye.blend) | [![A red mitten with a yellow star](docs/stills/wave.jpg)](work/echo/real/departure.py) |
| **Contact geometry** | **Second tap** |
| [![The carriage, sleeve and palm at contact](docs/stills/tap-clay.jpg)](work/echo/real/answer.blend) | [![The second tap seen through the glass](docs/stills/tap.jpg)](work/echo/instant/tests/answer/answer.py) |

The same family appears at two different scales. [The carriage](work/echo/real/departure_car.py), [the cast](work/echo/real/departure_cast.py) and [the returning camera](work/echo/real/departure_after.py) give the hand a real location in the train. The [tap animation](work/echo/instant/tests/answer/answer.py) solves a two-link arm against the pane and compresses the fleece. The [compositing pass](work/echo/instant/negative.js) uses the projected star positions to put the response on the glass.

Open [answer.blend](work/echo/real/answer.blend) in Blender 5.3 and scrub frames **110** and **123**. The time markers show both contacts. This scene was saved from the original corrective animation for this source release. The original edit applied it in memory to [after.blend](work/echo/real/after.blend).

## The train on the clock

| Inside the miniature | The red hand |
|:---:|:---:|
| [![Seats, standing passengers and a child in the miniature car](docs/stills/miniature-clay.jpg)](work/echo/real/redline.blend) | [![A train crossing the face of the clock](docs/stills/rail.jpg)](work/echo/instant/clock.js) |

The [clock renderer](work/echo/instant/clock.js) builds the dial and miniature railway. An [off-axis Blender camera](work/echo/real/redline.py) sees the passengers through the moving window. The [camera and shutter code](work/echo/instant/view.js) combines the two views at the matching instant.

## A street inside a processor

| Street geometry | The final crossing |
|:---:|:---:|
| [![Modelled crossing with walkers, train and buildings](docs/stills/street-clay.jpg)](work/echo/real/commute.blend) | [![People crossing beneath an elevated railway](docs/stills/street.jpg)](work/echo/real/commute.py) |

A connector becomes a path of light. Gold contacts resolve into blocks and roads. The camera spends five seconds among people before climbing back into a snowstorm. The [crossing](work/echo/real/commute.py) shares walking animation with its [approach](work/echo/real/commuteavenue.py) and [exit](work/echo/real/ascent.py).

| Inside the port | Silicon | Above the street |
|:---:|:---:|:---:|
| [![Cable](docs/stills/jack.jpg)](work/echo/instant/connector.js) | [![Wafer](docs/stills/writing.jpg)](work/echo/instant/foundry.js) | [![City](docs/stills/city.jpg)](work/echo/instant/city.js) |

## The sky folds over the bridge

[![A lit train on a suspension bridge below a folded disc of light](docs/stills/cover.jpg)](work/echo/instant/horizon.js)

The [light-path solver](work/echo/instant/horizon.js) integrates rays around a nonrotating mass, records the paths in a lookup texture and samples crossings of the luminous disc. [Bridge geometry](work/echo/instant/viaduct.js) locates the train, its lights and the piers. Surface slopes break those lights into moving reflections. The same renderer carries the city into the collapse.

| Time | Find the shot in the source |
|---|---|
| 00:00–00:18 | [Station](work/echo/real/terminal.py), [corrected train glass](work/echo/real/enamel.py), [the goodbye](work/echo/real/departure.py) |
| 00:18–00:46 | [Bridge approach](work/echo/instant/bridge.js), [clock railway](work/echo/instant/clock.js), [railcar geometry](work/car/railcar.js) |
| 00:46–01:28 | [Optical connection](work/echo/instant/connector.js), [city and chip](work/echo/instant/city.js), [pedestrians](work/echo/real/extras.py) |
| 01:28–02:06 | [Snow crystal](work/echo/instant/winter.js), [wafer and machine](work/echo/instant/foundry.js) |
| 02:06–02:50 | [Earth and recursion](work/echo/instant/revolutions.js), [droplet](work/echo/real/departure_insert.py), [contact and focus](work/echo/real/departure_after.py) |
| 02:50–03:21 | [Parallel trains](work/echo/instant/trains.js), [the bridge](work/echo/instant/viaduct.js), [light and water](work/echo/instant/horizon.js) |
| 03:21–03:36 | [Return to the pin](work/echo/instant/clock.js), [closing typography](work/echo/instant/picture.js), [print shader](work/echo/instant/print.frag) |

## How the film reaches a phone

One 24 fps timeline drives **5,184 frames per orientation**. The wide master is 1920 × 914 and the portrait master is 1080 × 1920. The [camera gate](work/echo/instant/negative.js) changes what the viewer sees through the same source photograph. On procedural shots the camera renders a second composition. [The encoder](work/echo/instant/encode.cjs) and [the finishing code](work/echo/instant/finish.py) prepare multiple sizes before [the player](work/echo/instant/player) chooses a file.

The [music and effects](work/echo/sound/instant) were composed and synthesised for the film. [The continuous mix](work/echo/instant/tests/continuity/cinematic.py) carries the music through the entire cinematic edit. [George’s edit](work/echo/instant/tests/listening/final/edit.json) contains 25 readings. [Mix automation](work/echo/instant/tests/listening/printmix.py) creates the optional narration track. [Voice captions](delivery/captions-voice.vtt) and [sound captions](delivery/captions.vtt) follow the selected edition.

## What is included

This source edition includes 17 portable Blender sets and one separately saved correction pass, the Python builders, the active WebGL pipeline, GLSL, original music and effects code, selected camera plates, editable player files, caption sources and release tools. Some older scene studies remain alongside the production cut. The [shot list](work/echo/instant/shots.json) and [plate substitutions](work/echo/instant/site.cjs) identify the active Blender material.

The website movies, private audio recordings, complete render sequences and workstation caches are separate. A full narrated print requires the corresponding sound recordings. The [build guide](docs/BUILD.md) distinguishes the reproducible local checks from the complete studio process.

The [film credits and sources](delivery/credits.txt) cover the map data, sky, materials, type, voice and research. The 2041 experiment is fiction. The [DM Sans license](work/cut/dm-sans-license.txt) accompanies the fonts.
