# Between Ticks · Continuous cinematic mix

## Print

Use `instant.wav` for editing, or stream-copy the AAC track from `instant.m4a` when assembling either film orientation. Start at the first sample of the picture. The music and effects WAVs at unity gain add to the exact PCM print. Keep the taps already present in the effects track. No separate sound is needed for the two mitten contacts.

The print runs 216 seconds at 48 kHz stereo. The WAV files use 24-bit PCM and the AAC uses 256 kbps. The original ending, including the deliberate silence after the collapse and the final fade, stays bit-identical in the WAV. Measurement results and SHA-256 digests are in `measurements.txt`.

## Listening

- `passages.wav` joins brief excerpts around all six former interaction points. Only this audition file fades between the excerpts.
- `window.wav` presents the two contact sounds, chamber ambience and returning piano together.
- Files beginning with `base-` are work prints from before the final mix adjustment.

## What changed

The previous print faded both music and environmental sound into a separate stationary bed before each interactive hold. This occurred even in passive playback. I restored the captured recordings, including the original reverb tails, before that substitution. The clock keeps its unmodified underlying mix. At the five remaining transitions, gentle level adjustments lift the original instrumental releases as the next phrases arrive. The two inside taps retain their original timing and level. Effects receive no additional gain automation. No new sound or voice was generated. All PCM samples outside the six prior crossfades remain unchanged.

## Reproduction

The development scripts expect the supplied project structure and the original cue cache under `work/echo/sound/instant/.build`. They read the cache and the two original tap recordings. They write only to this test folder. Use the project Python runtime with NumPy and the existing FFmpeg binary.

1. Run `python -B restore.py` to rebuild the underlying recorded busses with the original EQ and dynamics.
2. Run `python -B cinematic.py` for the final master, stems, AAC and listening excerpts.
3. Run `python -B audit.py` to compare the public input and new print. This verifies sample counts, integer stem reconstruction, unchanged samples outside the six former holds and AAC decoding.

Use only the four named print files in release exports. The previous interactive loop files and browser hold logic play no role in this edition.

