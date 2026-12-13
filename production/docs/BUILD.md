# Working with the production source

Use a local copy of the `production` folder. Resolve commands relative to that folder. The production ran on Windows with Blender 5.3.1 and a 2080 Ti. The handoff supplies portable scene copies and selects Metal when available on macOS. The checks below ran on Windows. Mac GPU parity is untested.

## Four ways in

| Goal | Requirements | Entry point |
|---|---|---|
| Read the shots on GitHub | Any browser | [Photo and source index](../README.md) |
| Inspect a character or a set | Blender 5.3 | [Scenes](../work/echo/real) |
| Render sample frames locally | Node 18+ and a WebGL 2 browser | `node work/echo/instant/serve.cjs` |
| Rebuild the delivery page | Node and Python 3.11+ | `python3 tools/player.py --check` |

No private media is needed for these four tasks. A new render can vary with the GPU, denoiser, Blender version, FFmpeg build and fonts. The exact camera negatives and WAV stems are editorial media.

## Verify the extracted folder on macOS

```sh
shasum -a 256 -c SHA256SUMS.txt
node tools/check.cjs
```

The manifest covers the handoff before local changes. The Node check assembles the actual WebGL program, verifies the shot inputs and selected plates and checks timing data for both caption tracks. It has no third-party package dependencies. The check does not run a GPU.

```sh
node work/echo/instant/serve.cjs
```

Open [http://127.0.0.1:5500/](http://127.0.0.1:5500/). The local server runs on loopback. Keep it local. It can write frames and start encodes. Its root shows a contact sheet of the station, the goodbye, the red hand and the river. Press Ctrl+C in Terminal to stop.

The camera accepts a comma-separated time list in seconds. `w` sets preview width, `cols` sets layout, and `phone` changes aperture. Use `exact` when confirming which source files apply. Without that flag the original draft route can use the nearest plate when one is missing. Sample views are linked from the main README.

- `/lab?t=3.23,11.25,36.59,196.875&cols=2&w=900&exact`
- `/lab?t=24.125,50.92,74.75,78.875,92.58,102.7&cols=3&w=650&exact`
- `/lab?t=143.05,158.33,167.584,183.08,189.72,214.62&cols=3&w=650&exact`
- `/lab?t=5,76.5,80.5,167.042,174.12,214.62&phone&cols=3&w=650&exact`

The lab uses the Cycles plate for a photographed shot. It runs the WebGL camera, GL shader programs and post-processing in the browser. A missing exact source outside the examples generally means that a full Blender render is needed. The quick preview uses one camera time. The final WebGL export integrates subframes over the shutter.

## The Blender project

The film has a separate scene file for each setup. Open the shot you need. Select the camera and use the timeline, or render a still with F12. Some transparent media such as fog boxes and windows appear solid in a workbench viewport. Rendered view shows their material behavior. The grey model photographs in the README are made with a temporary override in [model_views.py](../tools/model_views.py) that removes glass and fog only in memory.

| Film position | Source file | Builder or correction |
|---|---|---|
| Arrival | [terminal.blend](../work/echo/real/terminal.blend) | [terminal.py](../work/echo/real/terminal.py) |
| Train glazing from local frame 97 | [enamel.blend](../work/echo/real/enamel.blend) | [enamel.py](../work/echo/real/enamel.py) |
| Hands, cabin and doors | [goodbye.blend](../work/echo/real/goodbye.blend) | [departure.py](../work/echo/real/departure.py) |
| The clock train’s window | [redline.blend](../work/echo/real/redline.blend) | [redline.py](../work/echo/real/redline.py) |
| Approach to the crossing | [swoop.blend](../work/echo/real/swoop.blend) | [commute.py](../work/echo/real/commute.py) with `shot swoop` |
| Street | [commute.blend](../work/echo/real/commute.blend) | [commute.py](../work/echo/real/commute.py) |
| Rise from the street | [ascent.blend](../work/echo/real/ascent.blend) | [ascent.py](../work/echo/real/ascent.py) |
| The droplet and glass | [after.blend](../work/echo/real/after.blend) | [departure_insert.py](../work/echo/real/departure_insert.py) with `shot after` |
| The two taps, local frames 89–131 | [answer.blend](../work/echo/real/answer.blend) | [answer.py](../work/echo/instant/tests/answer/answer.py) |

The other nine scenes are earlier setups or alternates. Consult [the original set inventory](../work/echo/real/scenes.json) for object counts, sample counts and frame bounds. The tap shot is an additional saved version of the final animation. It has markers at 110 and 123. Do not apply that correction again on top of the new shot.

Each portable scene includes its external images. Windows type was converted to mesh lettering on the scene copies. The objects retain their text in `BT_text` and the original typeface name in `BT_typefaces`. Scripted rebuilds can use fonts in a licensed local `BT_FONTS` directory or substitutes. The replacement can change sign widths. The original material definitions, set builders and animation curves remain in the project.

On a Mac with the standard app location, run a dependency audit and a small Cycles proof with

```sh
BLENDER="/Applications/Blender.app/Contents/MacOS/Blender"
"$BLENDER" --background --factory-startup --disable-autoexec --python-exit-code 2 --python tools/check_scenes.py
"$BLENDER" --background --factory-startup --disable-autoexec --python-exit-code 2 --python tools/render_plates.py -- --proof
```

The proof goes to `out/proof/goodbye-127.jpg`. Set `BT_DEVICE=CPU` in the environment for a CPU-only run. The source copies start on CPU for portability. The render helper tries Metal, then available accelerators, then CPU. No Blender preferences are saved.

Render a specific range, or all missing camera frames, with

```sh
"$BLENDER" --background --factory-startup --disable-autoexec --python-exit-code 2 --python tools/render_plates.py -- --shot goodbye --first 120 --last 132
"$BLENDER" --background --factory-startup --disable-autoexec --python-exit-code 2 --python tools/render_plates.py -- --all
```

The first command can be used on its own. The full job is substantial and fills the `work/echo/bakes` folders. Existing plates are preserved. Use `--replace` only with a named shot and a range you intend to rerender. The timebase is 24 fps. A plate’s first Blender frame is 1. Film frame 0 is the beginning of the movie.

For a rebuild from Python, use a scratch copy. For example, this asks the live scene builder for a still without saving over a scene file.

```sh
"$BLENDER" --background --factory-startup --disable-autoexec --python-exit-code 2 --python work/echo/real/departure.py -- w 640 h 480 samples 4 at 5.25
```

These builders accept production arguments after `--`. The `save` option writes the named Blender file and `movie` renders a sequence. The shipped scene is the safest reference. In particular the miniature train uses its own off-axis camera. The carriage geometry conversion in [car.cjs](../work/echo/real/car.cjs) runs from `work/echo/real`. The [actor export](../work/echo/real/watch_cast.py) produces the included `cast.bin`.

## Rendering from a clean timeline

For encoder work, install a local FFmpeg build with libx264 and AAC support. This command creates a local link for the historical FFmpeg paths on macOS. It does not download a binary.

```sh
python3 tools/prepare.py --ffmpeg ffmpeg
```

Use a spare working copy for final printing. After rendering the needed plates, start the local server. A short test at `/lab?export=test&from=184&frames=12&w=640&tag=proof` writes a silent test movie under `work/echo/instant/renders`. Use separate runs of `/lab?export=wide` and `/lab?export=portrait` for complete 24 fps negatives, with the browser tab kept open until each run completes. Check disk space first.

The historical cut in [finish.py](../work/echo/instant/finish.py) selects named intervals from the best reviewed reels. The git source omits that render cache. With fresh full negatives, set `BT_FULL_RENDER=1` to take the same five act boundaries from those negatives instead. The next step also requires the clean score print in `work/echo/sound/cinema`.

```sh
BT_FULL_RENDER=1 python3 work/echo/instant/finish.py --finish
node work/echo/instant/build.cjs
```

The custom camera preview and a fresh full print can differ from the graded historical release. `instant/prepare-map.ps1` is the Windows source-map prep. Its derived textures are included for the WebGL lab.

## Audio and the final player

The score sources are in [sound/instant](../work/echo/sound/instant). They use Python and NumPy. [The continuity workflow](../work/echo/instant/tests/continuity/README.md) explains how the later continuous print was derived. The [voice assembly](../work/echo/instant/tests/listening/printmix.py) expects live takes under `tests/listening/takes` relative to `work/echo/instant`. [publish.py](../work/echo/instant/tests/listening/publish.py) keeps the accepted picture stream and replaces the audio for George. The old interaction studies and draft dialogue are historical. The shipped cut runs continuously.

The release film’s master clock is 216 seconds at 48 kHz. Each picture frame spans 2,000 audio samples per channel. The spoken edit and the caption timings are separate. The public repository includes captions, cue sheets and mixing code. It excludes private voice recordings, audio masters, full camera rolls, keys, model weights and local executables.

To build the nine non-video assets of the released page without calling a voice service, use

```sh
python3 tools/player.py --check
```

To rebuild a complete static copy using the previously delivered George site as the source for its eight MP4s, run

```sh
python3 tools/player.py --media "/path/to/the/original/site" --check
```

This writes to `out/site`. The integrity check compares the files against [the George release hashes](../delivery/release.json). Use the original unmodified release for that test. Drop `--check` when deliberately editing. Only deploy the complete movie site, keeping the source and all development servers separate.

## Integration

The source folder can live under an existing repo as `production/`. Keep the current player and hosting configuration intact. Add a visible [production link](../README.md) to the repository landing page. The included `.gitignore` keeps render output and private sessions out of normal staging. Review the staged paths before committing. No credentials or third-party services are needed for the local lab.
