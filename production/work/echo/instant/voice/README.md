# Add optional narration to Between Ticks

Build a copy of the film with two soundtracks. The voiced edition opens with **Narration** on. Switch it off before choosing **Play film** for the original score and effects alone. That choice stays in effect on replay and when you return to the title screen. Each soundtrack has its own captions. The original site and your recordings stay unchanged.

Everything runs locally. You need a desktop browser for the editor and Python 3.9 or later with FFmpeg for the final mix. No account or API key is required.

Extract the whole kit. Keep `Narration.html` beside the `site`, `audio` and `voice` folders. The mixer uses the complete original site and `audio/instant.wav`, the 48 kHz stereo master. Open the editor from the extracted folder.

## Place your recordings

1. Open `Narration.html`. Use **Wide** and **Portrait** to check the framing. Press Space to play or click the timeline. Arrow keys move one frame, and Shift with an arrow moves one second.
2. Drop a WAV or MP3 onto the page, or choose **Add take**. Type its caption. Choose **Preview take** to hear it against the score.
3. Select a take, move to another point on the timeline and choose **Set to playhead**. You can also type decimal seconds or a timecode such as `00:00:06:12`. Any point in the continuous 3 minute 36 second film is available. Takes must fit inside it without overlapping.
4. Choose **Save project** and move the downloaded `takes.json` beside `Narration.html`. Use **Open project** to edit it later. The project contains your recordings, so keep it private.
5. Complete all captions before building. The editor provides a quick preview. The final mixer decodes each take, matches levels and eases the score under the spoken lines.

The mixer finds `takes.json` automatically. To use another filename, append `--project "/path/to/your/file.json"` to both commands below.

## Use a spreadsheet instead

Put WAV or MP3 clips inside the `voice` folder or a subfolder such as `voice/clips`. Trim unwanted silence first. Open `voice/cues.csv` in a spreadsheet. Keep the header, add one row per take in playback order and save as UTF-8 CSV. Format the start column as text if your spreadsheet changes timecodes.

| Column | What to enter |
| --- | --- |
| `start` | Decimal seconds such as `6.5`, a timestamp such as `00:00:06.500`, or a frame address such as `00:00:06:12`. These examples land at the same point at 24 fps. |
| `file` | A filename such as `take.wav` or a relative path such as `clips/take.mp3`. |
| `text` | The words in this clip. If editing by hand, quote fields containing commas and double any quotation marks inside the field. |
| `gain_db` | Optional adjustment after level matching. Leave blank initially. Try `-3` for a quieter take or `2` for a louder one. |

Each decoded clip determines the end of its caption. The merger gives speech priority wherever it coincides with sound captions. If `takes.json` is also present, add `--cues voice/cues.csv` to both commands to use the spreadsheet.

## Check and build

Open Terminal on Mac or PowerShell on Windows in the extracted folder. The first command validates the film and reports clip times without creating an output folder. The second builds a new site and a standalone HTML copy.

**Mac**

```sh
python3 voice/add_voice.py --check
python3 voice/add_voice.py --single
```

**Windows**

```powershell
py -3 .\voice\add_voice.py --check
py -3 .\voice\add_voice.py --single
```

If FFmpeg is outside your command path, append `--ffmpeg "/full/path/to/ffmpeg"` on Mac or `--ffmpeg "C:\Tools\ffmpeg\bin\ffmpeg.exe"` on Windows.

The default maximum reduction of the score and effects is 9 dB. Append `--duck-db 5` for a lighter touch or `--duck-db 0` to keep their original level. Peak protection stays active.

## Use the result

Only `voiced/site` is intended for web hosting. Keep all its files together. It includes the original films and four additional MP4 files with the same picture streams and a synchronized stereo AAC mix.

| Original | With narration |
| --- | --- |
| `wide.mp4` | `wide-voice.mp4` |
| `phone.mp4` | `phone-voice.mp4` |
| `wide-lite.mp4` | `wide-lite-voice.mp4` |
| `phone-lite.mp4` | `phone-lite-voice.mp4` |

The player retains `captions.vtt` and adds `captions-voice.vtt`. Both caption sets also work when opened locally. The full stereo mix is saved separately as `voiced/soundtrack.wav`.

The optional `--single` flag creates `voiced/Between Ticks - Narrated.html` for offline desktop viewing. This larger file contains the full wide and portrait movies with both audio options, the preview strips and both caption sets. Omit the flag to save space. The older spelling `--offline` also works.

For another mix, add `--out voiced-v2` to the build command. Choose a new output folder outside the input folders. If an export stops midway, use a fresh output name for the next attempt.
