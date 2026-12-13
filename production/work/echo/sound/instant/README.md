# The wordless cut

The music, railway, weather, machinery and other sounds were composed or synthesized for this edit. The first piano phrase follows the two waves. That phrase passes through the machinery, opens into the sunrise and returns after the silence.

## Delivery

| File | Use |
| --- | --- |
| instant.m4a | Browser master, AAC stereo at 256 kbps |
| instant.wav | Editing master, stereo 48 kHz 24-bit PCM |
| music.wav | Instrumental score, same start and format as the master |
| effects.wav | Environment and sound effects, same start and format |
| atmosphere.vtt | Optional English sound captions |
| gates.json | Interaction frames, media clock, sample offsets and suggested spaces for future voiceover |
| hold-*.wav | Stationary ambience for each pause, stereo 24 kHz 16-bit PCM |
| tap-first.wav, tap-second.wav | Individual audience gestures, stereo 48 kHz 16-bit PCM |

The master and stems span exactly 216 seconds. Adding the two stems at unity gain reproduces the PCM master sample for sample. For voiceover, put both stems on a stereo bus and automate its level beneath the new lines. Keep the recording aligned to media time. The viewer controls how long the pauses last.

The master includes the natural lead-in and release of each hold. On a pause, loop the entire matching eight-second WAV from its beginning. A brief gain ramp smooths the transition between the native media and the hold. Stop the loop when resuming or seeking. The two gesture files play once each at unity gain in response to the viewer. Her softer, filtered knocks from inside the carriage are already in the effects stem and the master. Both play before the hold at the train window.

## Studio rebuild

The source uses the project-local Python runtime, NumPy, FFmpeg and the shared instrument and environmental synthesis functions from the parent sound folder. All paths below are relative to this directory. The scripts use the hidden `.build` directory for cached waveforms and overlapping cues.

```powershell
$nodeDir = Split-Path -Parent (Get-Command node).Source
$depDir = Split-Path -Parent (Split-Path -Parent $nodeDir)
$python = Join-Path $depDir 'python\python.exe'
& $python -B .\gates.py
& $python -B .\first.py
& $python -B .\action.py
foreach ($cue in 'acceleration','winterglass','wafer','orbit','returning') {
    & $python -B ".\$cue.py"
    & $python -B ".\$cue.py" effects
}
& $python -B .\mix.py
& $python -B .\check.py
```

The final command also works on the existing files without rerendering the score. It checks gate positions and loop seams, subtitle placement, stem reconstruction, encoded duration and measured loudness.
