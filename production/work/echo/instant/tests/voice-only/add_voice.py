"""Build a separate film site with switchable narration and captions."""
import argparse
from array import array
import csv
import html
import json
import math
from pathlib import Path
import re
import shutil
import stat
import struct
import subprocess
import sys
import wave

HERE = Path(__file__).resolve().parent
RATE = 48000
FPS = 24
SECONDS = 216
BLOCK = RATE // 100
MOVIES = ('wide.mp4', 'phone.mp4')
LIGHT = ('wide-lite.mp4', 'phone-lite.mp4')
STRIPS = ('strip-wide.jpg', 'strip-phone.jpg')
SITE = ('index.html', 'opening.jpg', 'opening-p.jpg', 'share.jpg', 'credits.txt',
        'captions.vtt', *STRIPS, *MOVIES, *LIGHT)


def require(ok, message):
    if not ok:
        raise ValueError(message)


def clock(text, fps):
    """Accept decimal media seconds, decimal timestamps or exact frame addresses."""
    text = text.strip()
    if re.fullmatch(r'\d+(?:\.\d+)?', text):
        return round(float(text) * RATE)
    m = re.fullmatch(r'(\d+):([0-5]\d):([0-5]\d)(?:\.(\d+)|:(\d{2}))?', text)
    require(m, 'Use seconds, HH:MM:SS.sss or HH:MM:SS:FF for start times.')
    h, minutes, seconds, part, frames = m.groups()
    whole = int(h) * 3600 + int(minutes) * 60 + int(seconds)
    if frames:
        require(int(frames) < fps, f'Frame number must be below {fps}.')
        return whole * RATE + round(int(frames) * RATE / fps)
    return whole * RATE + round(float('0.' + (part or '0')) * RATE)


def stamp(sample):
    seconds, ms = divmod(round(sample * 1000 / RATE), 1000)
    minutes, second = divmod(seconds, 60)
    hour, minute = divmod(minutes, 60)
    return f'{hour:02d}:{minute:02d}:{second:02d}.{ms:03d}'


def run(ffmpeg, *args):
    process = subprocess.run([ffmpeg, '-nostdin', '-hide_banner', '-loglevel', 'error',
                              '-xerror', '-n', *map(str, args)], capture_output=True)
    require(process.returncode == 0, process.stderr.decode(errors='replace').strip()
            or 'FFmpeg could not read the input or write the new file.')
    return process.stdout


def boxes(src, region):
    """Walk only MP4 container headers. Media packets stay on disk."""
    pos, limit = region
    while pos + 8 <= limit:
        src.seek(pos)
        size, tag = struct.unpack('>I4s', src.read(8))
        if size == 1:
            size, = struct.unpack('>Q', src.read(8))
        end = pos + size if size else limit
        require(src.tell() <= end <= limit, 'Invalid MP4 header.')
        yield tag, (src.tell(), end)
        pos = end


def number(src, pos, size=4):
    src.seek(pos)
    return int.from_bytes(src.read(size), 'big')


def movie_clock(src):
    moov = dict(boxes(src, (0,src.seek(0,2))))[b'moov']
    start = dict(boxes(src,moov))[b'mvhd'][0]
    size = 8 if number(src,start,1) == 1 else 4
    pos = start + 8 + 2*size
    scale = number(src,pos-4)
    require(scale > 0, 'Invalid movie clock.')
    return number(src,pos,size), scale, pos, size, moov


def movie_duration(path):
    with path.open('rb') as src:
        duration, scale, *_ = movie_clock(src)
        return duration / scale


def align_new_movie(path, total):
    # Some older FFmpeg builds count excluded AAC priming in the two outer
    # durations. Only repair the just-created movie when its own edit list
    # already excludes those samples and sets the exact requested length.
    with path.open('r+b') as out:
        duration, scale, pos, size, moov = movie_clock(out)
        target = round(total * scale / RATE)
        if duration == target:
            return
        if 0 < duration-target <= math.ceil(1024*scale/RATE):
            for kind, region in boxes(out,moov):
                if kind != b'trak':
                    continue
                children = dict(boxes(out,region))
                media = dict(boxes(out,children[b'mdia']))
                if number(out,media[b'hdlr'][0]+8) != int.from_bytes(b'soun','big'):
                    continue
                edit = dict(boxes(out,children[b'edts']))[b'elst'][0]
                w = 8 if number(out,edit,1)==1 else 4
                tkhd = children[b'tkhd'][0]
                width = 8 if number(out,tkhd,1)==1 else 4
                track = tkhd + 12 + 2*width
                if (number(out,edit+4)==1 and number(out,edit+8,w)==target
                        and number(out,edit+8+w,w)==1024 and number(out,track,width)==duration):
                    for offset,length in [(pos,size),(track,width)]:
                        out.seek(offset)
                        out.write(target.to_bytes(length,'big'))
                    return
    raise ValueError(f'Unexpected duration for the new {path.name}. Check the source movie and FFmpeg version.')


def timeline(audio):
    with wave.open(str(audio / 'instant.wav'), 'rb') as source:
        total = source.getnframes()
        require(source.getnchannels() == 2 and source.getframerate() == RATE and
                source.getsampwidth() in (2, 3), 'Use the supplied 48 kHz stereo PCM master.')
        require(total == SECONDS * RATE, f'The stereo master must be exactly {SECONDS} seconds.')
    return total, FPS


def check_movie(path):
    """Verify constant frame cadence and sample clock without reading media packets."""
    with path.open('rb') as src:
        duration, scale, _, _, moov = movie_clock(src)
        require(duration == SECONDS * scale, f'{path.name} must be {SECONDS} seconds long.')
        kinds = []
        for tag, region in boxes(src, moov):
            if tag != b'trak':
                continue
            mdia = dict(boxes(src, dict(boxes(src, region))[b'mdia']))
            kind = number(src, mdia[b'hdlr'][0]+8).to_bytes(4, 'big')
            kinds.append(kind)
            header = mdia[b'mdhd'][0]
            ticks = number(src, header + (20 if number(src, header, 1) else 12))
            if kind == b'soun':
                require(ticks == RATE, f'Use a 48 kHz soundtrack for {path.name}.')
            if kind == b'vide':
                table = dict(boxes(src, dict(boxes(src, mdia[b'minf']))[b'stbl']))
                start, end = table[b'stts']
                runs = number(src, start + 4)
                require(start + 8 + 8*runs <= end, 'Invalid video sample table.')
                frames = 0
                for i in range(runs):
                    count = number(src, start + 8 + 8*i)
                    step = number(src, start + 12 + 8*i)
                    require(step and ticks == FPS*step, f'{path.name} must run at {FPS} fps.')
                    frames += count
                require(frames == FPS*SECONDS, f'Unexpected frame count in {path.name}.')
        require(kinds.count(b'vide') == kinds.count(b'soun') == 1,
                f'{path.name} must have one picture track and one soundtrack.')


def decode(ffmpeg, path, available, trim):
    # Decode each complete take. The short overrun allowance lets us detect
    # an oversized input without reading a potentially hours-long source.
    raw = run(ffmpeg, '-protocol_whitelist', 'file,pipe', '-i', path, '-map', '0:a:0',
              '-t', f'{available / RATE + .1:.6f}', '-ar', RATE, '-ac', '1',
              '-f', 'f32le', 'pipe:1')
    x = array('f')
    x.frombytes(raw)
    if sys.byteorder != 'little':
        x.byteswap()
    require(len(x) <= available, 'The take extends past the end of the film.')
    require(x and all(math.isfinite(v) for v in x), 'Empty or invalid audio.')
    # Ignore silent gaps when matching takes. A small fade on the outside
    # of each clip prevents clicks without moving the requested onset.
    power = [sum(v*v for v in x[j:j+BLOCK]) / BLOCK for j in range(0, len(x), BLOCK)]
    peak = max(map(abs, x))
    loudest = max(power)
    require(loudest > 1e-9, 'The clip is silent or too quiet to level.')
    active = [v for v in power if v > loudest * .002]
    rms = math.sqrt(sum(active) / len(active))
    gain = min(10**((-18 + trim) / 20) / rms, .81 / peak)
    for i, value in enumerate(x):
        x[i] = value * gain * min(1., i/192, (len(x)-1-i)/192)
    return x


def takes(csv_file, ffmpeg, total, fps):
    voice = array('f', [0.]) * total
    cues = []
    previous = 0
    with csv_file.open('r', encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream, skipinitialspace=True, strict=True)
        require(reader.fieldnames in (['start','file','text'], ['start','file','text','gain_db']),
                'The CSV header should be start,file,text,gain_db')
        for row in reader:
            try:
                require(None not in row, 'Quote transcript fields containing commas.')
                if not any((s or '').strip() for s in row.values()):
                    continue
                start = clock(row['start'], fps)
                require(previous <= start < total, 'Start must follow the previous clip and be inside the film.'
                        + (f' Previous end {stamp(previous)}.' if previous else ''))
                path = (csv_file.parent / (row['file'] or '').strip()).resolve()
                require(csv_file.parent in path.parents and path.is_file() and
                        path.suffix.lower() in ('.wav','.mp3'),
                        'Use a local WAV or MP3 in the cues folder or a subfolder.')
                text = ' '.join((row['text'] or '').split())
                require(text, 'Add the transcript for this clip.')
                trim = float((row.get('gain_db') or '').strip() or '0')
                require(math.isfinite(trim), 'Use a number for gain_db.')
                clip = decode(ffmpeg, path, total-start, trim)
                stop = start + len(clip)
                require(stamp(start) != stamp(stop), 'Clip is too short for a caption.')
                voice[start:stop] = clip
                cues.append((start, stop, html.escape(text, quote=False)))
                previous = stop
                print(f'  {stamp(start)} – {stamp(stop)}  {path.name}')
            except (OSError, ValueError, OverflowError) as exc:
                raise ValueError(f'{csv_file.name}, row {reader.line_num} — {exc}') from exc
    require(cues, 'Add your clips and transcripts to cues.csv first.')
    return voice, cues


def captions(source, speech, fps):
    # Give speech priority, preserving usable portions of the atmosphere cues.
    groups = re.split(r'\n\s*\n', source.read_text(encoding='utf-8-sig').strip())
    require(groups[0] == 'WEBVTT', 'Use the supplied site/captions.vtt file.')
    combined = list(speech)
    for group in groups[1:]:
        times, label = group.split('\n', 1)
        a, b = (clock(t, fps) for t in times.split(' --> '))
        for start, end, _ in speech:
            if start >= b:
                break
            if end <= a:
                continue
            if start-a >= RATE:
                combined.append((a,start,label))
            a = max(a,end)
        if b-a >= RATE:
            combined.append((a,b,label))
    return 'WEBVTT\n\n' + '\n\n'.join(f'{stamp(a)} --> {stamp(b)}\n{t}'
                                      for a,b,t in sorted(combined)) + '\n'


def sidechain(voice, duck):
    # The 120 ms lookahead and 410 ms recovery smooth the transition
    # between syllables across the full duration of the film.
    envelope = []
    for i in range(0, len(voice), BLOCK):
        p = sum(v*v for v in voice[i:i+BLOCK]) / BLOCK
        envelope.append(max(0., min(1., (10*math.log10(p+1e-12)+44) / 17)))
    for i in range(len(envelope)-2,-1,-1):
        envelope[i] = max(envelope[i],envelope[i+1]-1/12)
    for i in range(1,len(envelope)):
        envelope[i] = max(envelope[i],envelope[i-1]-1/41)
    return [10**(-duck*v*v*(3-2*v)/20) for v in envelope] + [1.]


def mix(master, dest, voice, duck):
    gains = sidechain(voice, duck)
    with wave.open(str(master),'rb') as src, dest.open('xb') as new, wave.open(new,'wb') as out:
        out.setparams(src.getparams())
        size = src.getsampwidth()
        unit = 1 << (size*8-1)
        for j in range(0,len(voice),BLOCK):
            block = src.readframes(BLOCK)
            speech = voice[j:j+BLOCK]
            require(len(block)==2*size*len(speech), 'Truncated stereo master.')
            g, h = gains[j//BLOCK:j//BLOCK+2]
            if g == h == 1 and not any(speech):
                out.writeframesraw(block)
                continue
            data = bytearray()
            for k, mono in enumerate(speech):
                gain = (g+(h-g)*k/BLOCK)/unit
                i = 2*k*size
                left = int.from_bytes(block[i:i+size], 'little', signed=True)*gain + mono
                right = int.from_bytes(block[i+size:i+2*size], 'little', signed=True)*gain + mono
                peak = max(abs(left),abs(right))
                # Linked stereo ceiling for coincident speech and music peaks.
                factor = 1 if peak <= .8 else (.8+.052*(1-math.exp(-19.23*(peak-.8))))/peak
                for val in (left,right):
                    data.extend(round(val*factor*unit).to_bytes(size,'little',signed=True))
            out.writeframesraw(data)


def site_files(site):
    """Copy only the public files. Drafts and source recordings stay private."""
    for name in SITE:
        item = site / name
        require(item.is_file(), f'Missing {name}. Use the complete base site folder.')
        attrs = getattr(item.lstat(), 'st_file_attributes', 0)
        require(not item.is_symlink() and not (attrs & getattr(stat, 'FILE_ATTRIBUTE_REPARSE_POINT', 0x400)),
                'The input site contains a link. Use the original site folder.')
        yield item


def narrated(name):
    return name[:-4] + '-voice.mp4'


def narration_page(index, subtitles):
    """Keep the original offline captions and enable the second soundtrack."""
    text = index.read_bytes().decode('utf-8')
    for marker in ('const hasNarration=false', 'const voiceCaptions=null'):
        require(text.count(marker) == 1,
                f'Expected one {marker} in the base player. Use the original cinematic site.')
    # A literal closing tag in a caption must never terminate a script element.
    safe = json.dumps(subtitles).replace('<', r'\u003c').replace('>', r'\u003e')
    text = text.replace('const hasNarration=false', 'const hasNarration=true')
    return text.replace('const voiceCaptions=null', 'const voiceCaptions=' + safe)


def one_file(site, dest):
    """Write a self-contained, voice-enabled player, streaming large media."""
    import base64
    html_text = (site/'index.html').read_text(encoding='utf-8')
    mark = '<!-- embedded film -->'
    require(html_text.count(mark)==1, 'Use the included web player for the single-file edition.')
    html_text = html_text.replace('<link href="credits.txt" rel="author">','')
    for name in ['opening.jpg','opening-p.jpg']:
        uri = 'data:image/jpeg;base64,' + base64.b64encode((site/name).read_bytes()).decode('ascii')
        html_text = html_text.replace('"'+name+'"','"'+uri+'"')
    before, after = html_text.split(mark)
    cc = (site/'captions.vtt').read_text(encoding='utf-8')
    cc = re.sub(r'<(?=/script)', '&lt;', cc, flags=re.I)
    attr = (site/'credits.txt').read_text(encoding='utf-8').replace('--','—')
    voiced = [narrated(name) for name in MOVIES if (site/narrated(name)).is_file()]
    require(len(voiced) in (0, 2), 'Keep both narrated full-resolution movies together.')
    with dest.open('xb') as file:
        file.write(before.encode('utf-8'))
        file.write(('<script type="text/plain" id="captions.vtt">'+cc+'</script>\n').encode('utf-8'))
        file.write(('<!--\n'+attr+'\n-->\n').encode('utf-8'))
        for name in (*STRIPS, *MOVIES, *voiced):
            file.write(f'<div hidden id="{name}">'.encode('ascii'))
            with (site/name).open('rb') as src:
                while True:
                    data = src.read(384 * 1024)
                    if not data:
                        break
                    file.write(b'<script type="application/octet-stream">')
                    file.write(base64.b64encode(data))
                    file.write(b'</script>\n')
            file.write(b'</div>\n')
        file.write(after.encode('utf-8'))


FORMAT = 'between-ticks-takes-v1'


def load_project(project, directory, fps):
    """Convert a local project to the same validated cue format as a CSV."""
    import base64
    spec = json.loads(project.read_text(encoding='utf-8-sig'))
    require(isinstance(spec,dict) and spec.get('format')==FORMAT, 'Open a saved Between Ticks project.')
    tracks = spec.get('takes')
    require(isinstance(tracks,list) and tracks, 'Add a take before exporting a project.')
    sheet = directory/'cues.csv'
    with sheet.open('x',encoding='utf-8',newline='') as fp:
        out = csv.writer(fp)
        out.writerow(['start','file','text','gain_db'])
        for i,line in enumerate(tracks,1):
            require(isinstance(line,dict),f'Invalid take {i}.')
            suffix = line.get('ext','')
            start = line.get('at',-1)
            require(suffix in ('mp3','wav') and type(start) is int and start>=0,
                    f'Invalid audio format or position at take {i}.')
            blob = line.get('data')
            text = line.get('text')
            require(isinstance(blob,str) and isinstance(text,str) and text.strip(),
                    f'Add a transcript to take {i}.')
            # Only use our own generated filenames. Names in the project are display labels.
            path = directory / f'take-{i}.{suffix}'
            with path.open('xb') as clip:
                clip.write(base64.b64decode(blob,validate=True))
            seconds, ff = divmod(start, fps)
            minutes, ss = divmod(seconds,60)
            at = f'{minutes//60:02d}:{minutes%60:02d}:{ss:02d}:{ff:02d}'
            out.writerow([at,path.name,text,line.get('gain',0)])
    return sheet


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='Validate without creating anything')
    sources = parser.add_mutually_exclusive_group()
    sources.add_argument('--cues',type=Path,help='Use a CSV and neighboring audio files')
    sources.add_argument('--project',type=Path,help='Use a project saved from Narration.html')
    parser.add_argument('--site',type=Path,default=HERE.parent/'site')
    parser.add_argument('--audio',type=Path,default=HERE.parent/'audio')
    parser.add_argument('--out',type=Path,default=HERE.parent/'voiced')
    parser.add_argument('--ffmpeg',default='ffmpeg',help='FFmpeg executable or full path')
    parser.add_argument('--single','--offline',action='store_true',
                        help='Also export a self-contained HTML edition with both soundtracks')
    parser.add_argument('--duck-db',type=float,default=9,help='Maximum music reduction in dB. Zero disables ducking.')
    args = parser.parse_args()
    ffmpeg = shutil.which(args.ffmpeg)
    require(ffmpeg, 'Install FFmpeg or use --ffmpeg with its full path.')
    require(0 <= args.duck_db <= 60, 'Use a ducking depth between 0 and 60 dB.')
    project = args.project
    if project is None and args.cues is None and (HERE.parent/'takes.json').is_file():
        project = HERE.parent/'takes.json'
    cue_path = project or args.cues or HERE/'cues.csv'
    site, audio, cues = (path.resolve() for path in (args.site,args.audio,cue_path))
    out = args.out.resolve()
    if not args.check:
        require(not args.out.is_symlink() and not out.exists(), f'{out} already exists. Choose a new --out folder.')
        require(out.parent.is_dir(), 'Choose an output inside an existing folder.')
        require(not any(root in out.parents for root in ((site,audio,HERE) if project else (site,audio,HERE,cues.parent))),
                'Choose an output outside the source and cue folders.')
    total, fps = timeline(audio)
    entries = list(site_files(site))
    editions = (*MOVIES, *LIGHT)
    for name in editions:
        check_movie(site/name)
    if project:
        import tempfile
        print('Using project', cues)
        with tempfile.TemporaryDirectory(prefix='between-ticks-') as folder:
            voice, lines = takes(load_project(cues,Path(folder),fps),ffmpeg,total,fps)
    else:
        print('Using cue sheet', cues)
        voice, lines = takes(cues,ffmpeg,total,fps)
    subtitles = captions(site/'captions.vtt',lines,fps)
    page = narration_page(site/'index.html', subtitles)
    if args.single:
        require(page.count('<!-- embedded film -->') == 1, 'Missing the single-file player marker.')
    if args.check:
        print('Validation passed. No output created.')
        return
    out.mkdir()
    dest = out/'site'
    dest.mkdir()
    soundtrack = out/'soundtrack.wav'
    mix(audio/'instant.wav',soundtrack,voice,args.duck_db)
    for path in entries:
        if path.name == 'index.html':
            continue
        with path.open('rb') as src, (dest/path.name).open('xb') as new:
            shutil.copyfileobj(src,new)
    with (dest/'captions-voice.vtt').open('x',encoding='utf-8',newline='\n') as file:
        file.write(subtitles)
    for name in editions:
        new_movie = dest / narrated(name)
        print('Adding narration to',new_movie.name,flush=True)
        run(ffmpeg, '-protocol_whitelist', 'file,pipe', '-i', site/name, '-i', soundtrack,
            '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac',
            '-b:a', '112k' if name in LIGHT else '192k', '-ar', RATE,
            '-video_track_timescale', 24000, '-movflags', '+faststart', new_movie)
        align_new_movie(new_movie,total)
        check_movie(new_movie)
    with (dest/'index.html').open('xb') as file:
        file.write(page.encode('utf-8'))
    if args.single:
        single = out/'Between Ticks - Narrated.html'
        one_file(dest,single)
        print(f'Offline edition saved in {single}')
    print(f'Ready to publish {dest}')
    print(f'Stereo mix saved in {soundtrack}')


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, OverflowError, csv.Error,
            EOFError, struct.error, wave.Error) as error:
        sys.exit(f'Voice build stopped. {error}')
