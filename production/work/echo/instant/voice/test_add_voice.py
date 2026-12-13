"""Local checks with short tones and low-resolution, full-duration test tracks."""
import argparse
import base64
import csv
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import wave

from add_voice import (FPS, RATE, SECONDS, MOVIES, LIGHT, SITE, STRIPS, align_new_movie,
                       check_movie, mix, movie_duration, narrated, one_file, takes)

HERE = Path(__file__).resolve().parent


def tone(path, rate, duration, hz, stereo=False):
    raw = bytearray()
    size = 3 if stereo else 2
    unit = 1 << (size*8-1)
    for i in range(round(rate*min(1, duration))):
        s = math.sin(2 * math.pi * hz * i / rate)
        for level in ((.14, .1) if stereo else (.23,)):
            raw.extend(round(unit*level*s).to_bytes(size,'little',signed=True))
    with wave.open(str(path),'wb') as out:
        out.setparams((2 if stereo else 1,size,rate,0,'NONE','not compressed'))
        for _ in range(max(1, int(duration))):
            out.writeframesraw(raw)


def span(path, start, end):
    with wave.open(str(path),'rb') as src:
        assert src.getparams()[:4] == (2,3,RATE,RATE*SECONDS)
        src.setpos(round(start*RATE))
        return src.readframes(round((end-start)*RATE))


def digest(folder):
    return {f.relative_to(folder): hashlib.sha256(f.read_bytes()).digest()
            for f in folder.rglob('*') if f.is_file()}


def sheet(path,*rows):
    with path.open('x', encoding='utf-8-sig', newline='') as out:
        w = csv.writer(out)
        w.writerow(['start','file','text','gain_db'])
        w.writerows(rows)


def embedded(blob, name):
    tag = ('<div hidden id="' + name + '">').encode()
    assert blob.count(tag) == 1
    group = blob.split(tag,1)[1].split(b'</div>',1)[0]
    chunks = re.findall(rb'<script type="application/octet-stream">([^<]+)</script>',group)
    return b''.join(base64.b64decode(part,validate=True) for part in chunks)


def js_value(page, name):
    prefix = 'const '+name+'='
    assert page.count(prefix)==1, name
    return json.JSONDecoder().raw_decode(page.split(prefix,1)[1])[0]


def run_tests(work, ffmpeg, real):
    assert (FPS, RATE, SECONDS) == (24, 48000, 216)
    voice, site, audio = (work/x for x in ('voice','site','audio'))
    for directory in (voice,site,audio):
        directory.mkdir()
    tool = voice/'add_voice.py'
    shutil.copyfile(HERE/'add_voice.py',tool)
    clips = voice/'local clips'
    clips.mkdir()
    tone(audio/'instant.wav',RATE,SECONDS,200,True)
    tone(clips/'a.wav',44100,.375,1000)
    original = 'WEBVTT\n\n00:00:00.000 --> 00:00:04.000\n[Opening]\n\n00:00:29.000 --> 00:00:33.000\n[Footsteps]\n'
    (site/'captions.vtt').write_bytes(original.encode())
    backup = 'const backupCaptions='+json.dumps(original)
    page = ('<link href="credits.txt" rel="author"><img src="opening.jpg"><img src="opening-p.jpg">'
            '<!-- embedded film -->\n<script>\nconst hasNarration=false\nconst voiceCaptions=null\n'
            +backup+'\n</script>')
    index = site/'index.html'
    index.write_bytes(page.encode())
    for name in ('opening.jpg','opening-p.jpg','share.jpg','credits.txt',*STRIPS):
        (site/name).write_bytes(('test fixture '+name).encode())
    (site/'private.txt').write_bytes(b'left out')

    def ff(*params):
        return subprocess.check_output([ffmpeg,'-hide_banner','-loglevel','error',
                                        '-nostdin','-n','-threads','1',*map(str,params)])

    def movie(path,size,frames_per_sec=FPS):
        ff('-f','lavfi','-i',f'color=c=black:size={size}:r={frames_per_sec}:d={SECONDS}',
           '-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-t',SECONDS,
           '-c:v','libx264','-threads','1','-preset','ultrafast','-bf',2 if path.name=='wide.mp4' else 0,
           '-video_track_timescale','24000','-c:a','aac',path)
        align_new_movie(path, SECONDS*RATE)

    ff('-i',clips/'a.wav','-ar','32000','-b:a','128k',clips/'b.mp3')
    movie(site/'wide.mp4','64x36')
    movie(site/'phone.mp4','36x64')
    for base, lite in zip(MOVIES,LIGHT):
        shutil.copyfile(site/base,site/lite)

    def command(*extra,error=None):
        result = subprocess.run([sys.executable,'-B',str(tool),'--ffmpeg',ffmpeg,*map(str,extra)],
                                cwd=work,capture_output=True,text=True,errors='replace',
                                env={**os.environ,'TEMP':str(work),'TMP':str(work),'TMPDIR':str(work)})
        if error is not None:
            assert result.returncode != 0 and error in result.stderr, result.stderr
        else:
            assert not result.returncode, result.stderr

    a,b='local clips/a.wav','local clips/b.mp3'
    sheet(voice/'cues.csv',('00:00:00:12',a,'♪ & <♭> </script>',''),('00:00:30:06',a,'A continuous line',0),
          ('00:03:34.625',b,'♫, ♩',-2))
    for name,rows in [('overlap',[(.2,a,'A',''),(.38,b,'B','')]), ('end',[(215.9,b,'B','')]),
                      ('outside',[(.15,'../audio/instant.wav','A','')]),
                      ('badframe',[('00:00:01:25',a,'A','')])]:
        sheet(voice/(name+'.csv'),*rows)
    pre = [digest(s) for s in (audio,site,voice)]
    command('--check','--single')
    assert not (work/'voiced').exists()
    for name,error in [('overlap','previous'),('end','extends past'),('outside','local WAV'),
                       ('badframe','Frame number')]:
        command('--cues',voice/(name+'.csv'),error=error)
    for folder in (site,voice,audio):
        command('--out',folder/'nested',error='outside')
    command('--out',site,error='already exists')
    assert not (work/'voiced').exists()
    index.write_bytes(page.replace('const hasNarration=false','').encode())
    command('--check',error='Expected one const hasNarration=false')
    index.write_bytes((page+'\nconst voiceCaptions=null').encode())
    command('--check',error='Expected one const voiceCaptions=null')
    index.write_bytes(page.encode())
    invalid = work/'wrong-rate.mp4'
    movie(invalid,'32x18',25)
    try:
        check_movie(invalid)
    except ValueError as exc:
        assert '24 fps' in str(exc)
    else:
        raise AssertionError('The wrong frame rate was accepted.')
    project = work/'sample.json'
    spec = dict(format='between-ticks-takes-v1',
                takes=[dict(at=726,name='../outside.wav',ext='wav',text='A & B',gain=-1,
                            data=base64.b64encode((clips/'a.wav').read_bytes()).decode('ascii'))])
    project.write_text(json.dumps(spec),encoding='utf-8')
    command('--check','--project',project)
    spec['takes'][0]['ext']='../bad'
    project.write_text(json.dumps(spec),encoding='utf-8')
    command('--project',project,error='Invalid audio format')
    assert not (work/'outside.wav').exists()
    print('Passed timing, project import, player format, input and output checks.',flush=True)

    one_file(site,work/'original.html')
    base_single=(work/'original.html').read_bytes()
    for name in (*MOVIES,*STRIPS):
        assert embedded(base_single,name)==(site/name).read_bytes()
    assert b'-voice.mp4' not in base_single

    command('--single')
    out = work/'voiced'
    result = out/'site'
    editions = (*MOVIES,*LIGHT)
    assert {p.name for p in result.iterdir()} == {*SITE,'captions-voice.vtt',*map(narrated,editions)}
    for name in SITE:
        if name!='index.html':
            assert (result/name).read_bytes()==(site/name).read_bytes(),name
    wet = out/'soundtrack.wav'
    dry = work/'dry.wav'
    master = audio/'instant.wav'
    recording, _ = takes(voice/'cues.csv',ffmpeg,SECONDS*RATE,FPS)
    mix(master,dry,recording,0)
    for x,y in [(0,.341),(1.69,2.381),(33,36),(189,213),(215.8,216)]:
        assert span(master,x,y)==span(wet,x,y)==span(dry,x,y)
    assert span(master,0,.5)==span(dry,0,.5)
    assert span(master,.422,.5)!=span(wet,.422,.5)
    for x,y in [(.51,.81),(30.255,30.567),(214.635,214.967)]:
        assert span(master,x,y)!=span(dry,x,y)
    cc=(result/'captions-voice.vtt').read_text(encoding='utf-8')
    assert '00:00:00.500 --> 00:00:00.875' in cc and '00:03:34.625 -->' in cc
    assert '00:00:30.250 --> 00:00:30.625' in cc
    assert '♪ &amp; &lt;♭&gt; &lt;/script&gt;' in cc and '♫, ♩' in cc and '[Opening]' in cc
    assert cc.count('[Footsteps]')==2
    index_text=(result/'index.html').read_text(encoding='utf-8')
    assert backup in index_text and js_value(index_text,'backupCaptions')==original
    assert js_value(index_text,'hasNarration') is True and js_value(index_text,'voiceCaptions')==cc
    print('Passed sample alignment, ducking, original captions and combined narration captions.',flush=True)
    packed=(out/'Between Ticks - Narrated.html').read_bytes()
    assert ('id="captions.vtt">'+original+'</script>').encode() in packed
    assert js_value(packed.decode('utf-8'),'voiceCaptions')==cc
    standalone={*MOVIES,*STRIPS,*map(narrated,MOVIES)}
    assert set(re.findall(r'<div hidden id="([^"]+)">',packed.decode('utf-8')))==standalone
    for name in standalone:
        assert embedded(packed,name)==(result/name).read_bytes()
    before = digest(out)
    command(error='already exists')
    assert digest(out) == before
    print('Passed independent single-file movie, strip and caption checks.',flush=True)

    for name in editions:
        old = site/name
        new = result/narrated(name)
        check_movie(new)
        assert movie_duration(new)==SECONDS
        data=new.read_bytes()
        assert data.index(b'moov') < data.index(b'mdat')
        def stream(movie,kind):
            return ff('-i',movie,'-map','0:'+kind+':0','-c','copy','-f','md5','-')
        assert stream(new,'v')==stream(old,'v')
        assert stream(new,'a')!=stream(old,'a')
        pcm=ff('-i',new,'-vn','-f','s16le','-')
        assert abs(len(pcm)//4-SECONDS*RATE)<=1024
    assert [digest(s) for s in (audio,site,voice)]==pre
    print('Passed all four added AAC tracks, fast start, video stream and source checksum checks.',flush=True)

    if real:
        command('--audio',real,'--out','original timing')
        with wave.open(str(work/'original timing'/'soundtrack.wav'),'rb') as src:
            assert src.getnframes()==SECONDS*RATE and src.getframerate()==RATE
        print('Passed additional full-length read-only master test.')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--ffmpeg',default='ffmpeg')
    parser.add_argument('--audio',type=Path)
    args=parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='voice-test-',dir=HERE) as temp:
        run_tests(Path(temp),str(Path(shutil.which(args.ffmpeg)).resolve()),
                  args.audio.resolve() if args.audio else None)
