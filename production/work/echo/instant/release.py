"""Publish the local deliverables only after both final prints have been proven."""
from pathlib import Path
import re, hashlib, json, os, shutil, subprocess, struct, argparse, wave, zipfile, base64
from finish import BASE as HERE, R, BUILD, A, OUT, SEGMENTS, TIMES, sources, ensure, verify_video, boxes, movie_duration
from press.set_address import export as site_for_address
from tempfile import TemporaryDirectory
SITE=HERE/'site'
KIT=HERE/'voice'
PRESS=HERE/'press'
FIN='Between Ticks'
DURATION=216
FRAMES=DURATION*24
STRIPS=['strip-wide.jpg','strip-phone.jpg']
STATIC=['index.html','opening.jpg','opening-p.jpg','share.jpg','credits.txt','captions.vtt',*STRIPS]
MOVIES=['wide.mp4','phone.mp4','wide-lite.mp4','phone-lite.mp4']
SOURCES=['instant.wav','effects.wav','music.wav','atmosphere.vtt']
EXPECTED=['index.html',*MOVIES,*STATIC[1:]]
TARGET=OUT/(FIN+' Site')
KITZIP=OUT/(FIN+' - Voice Kit.zip')
WEBZIP=OUT/(FIN+' - Web.zip')

def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as src:
        for block in iter(lambda:src.read(1048576),b''):
            h.update(block)
    return h.hexdigest()

def check_scene_files():
    ensure(all((HERE.parent/'bakes'/'enamel'/f'f{j:04d}.jpg').is_file() for j in range(97,145)),'incomplete train correction')
    for folder,n in (('goodbye',288),('redline',144),('after',180),('ascent',24),('commute',72),('swoop',24),('terminal',144)):
        shots=[HERE.parent/'bakes'/folder/f'f{i:04d}.jpg' for i in range(1,n+1)]
        ensure(all(p.is_file() and p.stat().st_size>4000 for p in shots),'incomplete source '+folder)
    ensure(all((HERE.parent/'bakes'/'answer'/f'f{i:04d}.jpg').is_file() for i in range(89,132)), 'missing mitten response')
    for side in ('phone','wide'):
        strip=SITE/('strip-'+side+'.jpg')
        proof=BUILD/strip.name
        ensure(strip.exists() and sha(proof)==sha(strip),'missing seek strip')
        ensure(strip.stat().st_mtime_ns>=(SITE/(side+'-lite.mp4')).stat().st_mtime_ns,'stale seek strip')
        for i,spans in enumerate(sources(side)):
            for raw,offset,n in spans:
                ensure(raw.exists() and raw.stat().st_size>8000,'missing print '+raw.name)
            length=(TIMES[i+1]-TIMES[i])*24
            ensure(sum(n for raw,offset,n in spans)==length, 'broken running length')
            for tier in ('','site-','portable-','lite-'):
                reel=BUILD/(tier+side+'-'+SEGMENTS[i]+'.mp4')
                verify_video(reel,length)
                ensure(all(raw.stat().st_mtime_ns<=reel.stat().st_mtime_ns for raw,o,n in spans),'stale '+str(reel))
        suffix='portrait' if side=='phone' else 'wide'
        verify_video(R/f'instant-{suffix}.mp4',FRAMES)
    print('Blender frames, negatives and compressed reels ready',flush=True)

def inspect(path,target):
    nbytes=path.stat().st_size
    with path.open('rb') as file:
        root=list(boxes(file,0,nbytes))
        atoms=dict(root)
        ensure(atoms[b'moov'][0]<atoms[b'mdat'][0],path.name+' metadata layout')
        tracks=[v for k,v in boxes(file,*atoms[b'moov']) if k==b'trak']
        kinds=[]
        for region in tracks:
            trak=dict(boxes(file,*region))
            mdia=dict(boxes(file,*trak[b'mdia']))
            file.seek(mdia[b'hdlr'][0]+8);kind=file.read(4)
            kinds.append(kind)
            table=dict(boxes(file,*dict(boxes(file,*mdia[b'minf']))[b'stbl']))
            file.seek(table[b'stsd'][0]+12)
            codec=file.read(4)
            if kind==b'vide':
                ensure(codec==b'avc1',str(path)+' video codec')
                file.seek(trak[b'tkhd'][1]-8)
                size=tuple(x>>16 for x in struct.unpack('>II',file.read(8)))
                ensure(size==target,str(path)+' wrong dimensions '+repr(size))
                file.seek(table[b'stts'][0]+4)
                entries,n,delta=struct.unpack('>III',file.read(12))
                ensure((entries,n,delta)==(1,FRAMES,1000),str(path)+' video timestamps')
            if kind==b'soun':
                ensure(codec==b'mp4a',str(path)+' audio codec')
                file.seek(mdia[b'mdhd'][0]);version=file.read(1)[0]
                file.seek(mdia[b'mdhd'][0]+(20 if version else 12))
                ensure(int.from_bytes(file.read(4),'big')==48000,'sample rate mismatch')
        ensure(sorted(kinds)==[b'soun',b'vide'],'track count mismatch')
    ensure(abs(movie_duration(path)-216)<.0001,str(path)+' playback length')
    if path.parent==SITE:ensure(nbytes<100000000,'host budget '+str(path))
    print(path.name, target,round(nbytes/1e6,1),'MB',flush=True)
    return sha(path)

def validate_movie_files():
    records={}
    for side in ('phone','wide'):
        tall=side=='phone'
        for tier,target,size in (
            ('master',OUT/(FIN+(' - Portrait' if tall else '')+'.mp4'),(1080,1920) if tall else (1920,914)),
            ('site',SITE/(side+'.mp4'),(900,1600) if tall else (1920,914)),
            ('portable',HERE/'portable'/(side+'.mp4'),(720,1280) if tall else (1440,686)),
            ('lite',SITE/(side+'-lite.mp4'),(540,960) if tall else (960,458))):
            digest=inspect(target,size)
            positive=BUILD/(tier+'-positive-'+target.name)
            ensure(digest==sha(positive),'bad public copy '+str(target))
            records[tier+'-'+side]=dict(sha256=digest,size=target.stat().st_size)
    return records

def validate_player(standalone,view,negatives):
    # The single-file player carries chunked inert base64 tags, which can be
    # decoded independently and compared byte for byte with the original media.
    with standalone.open('rb') as src:
        player=src.read()
    ensure(b'<title>Between Ticks</title>' in player,'wrong page')
    ensure(b'@FILM@' not in player and b'@CSS@' not in player and b'@JS@' not in player,'unsubstituted template')
    ensure(b'rel="author"' not in player and b'id="captions.vtt"' in player,'inline captions')
    ensure(b'Black Marble' in player and b'creativecommons.org/licenses/by/4.0/' in player,'attribution')
    for x in ['opening.jpg','opening-p.jpg']:
        ensure(base64.b64encode((view/x).read_bytes()) in player,'missing poster')
    for x in [*STRIPS,'wide.mp4','phone.mp4']:
        mark=('<div hidden id="'+x+'">').encode('ascii')
        first=player.index(mark)+len(mark)
        last=player.index(b'</div>',first)
        h=hashlib.sha256()
        parts=0
        for tag in re.compile(rb'<script type="application/octet-stream">([^<]+)</script>').finditer(player,first,last):
            h.update(base64.b64decode(tag[1],validate=True))
            parts+=1
        ref=(negatives if x.endswith('.mp4') else view)/x
        ensure(parts>0 and h.hexdigest()==sha(ref),'broken inline content '+x)
    print('Single-file player payloads match all source checksums',flush=True)

def public_static():
    page=(SITE/'index.html').read_text(encoding='utf-8')
    ensure(all(t not in page for t in ('@ROOT@','@WORDMARK@','@JS@','@CSS@','@FILM@','@WIDE@','@NARROW@','@LASTWIDE@','@LASTPHONE@','//localhost','//127.0.0.1','//[::1]','ELEVENLABS_API_KEY')),'development code in web page')
    for card in ('title-wide.jpg','title-phone.jpg'):
        ensure(base64.b64encode((PRESS/card).read_bytes()).decode('ascii') in page,'missing replay title '+card)
    ensure(page.count('content="share.jpg"')==2,'social share URL mismatch')
    ensure('<!-- embedded film -->' in page,'portable anchor')
    for n in STATIC:ensure((SITE/n).is_file() and (SITE/n).stat().st_size>64,'small or absent asset '+n)
    ensure('const hasNarration=false' in page and 'const voiceCaptions=null' in page,'unexpected voice selection')
    ensure('id="home"' in page and 'id="replay"' in page and 'id="start"' in page,'missing playback action')
    ensure(all(t not in page for t in ('Interactive','interactive','invitation','holdBed','nextCue(','id="glass"','waitFor(b)','live-clock','Play along','BEATS=')),'interactive edition present')
    ensure((SITE/'captions.vtt').read_bytes()==(A/'atmosphere.vtt').read_bytes(),'subtitle mismatch')
    ensure((KIT/'cues.csv').read_text(encoding='utf-8-sig').strip()=='start,file,text,gain_db','cue sheet contains material')
    ensure('@CODE@' not in (KIT/'Narration.html').read_text(encoding='utf-8'),'editor incomplete')
    for stem in SOURCES[:3]:
        with wave.open(str(A/stem),'rb') as f:
            ensure(f.getparams()[:4]==(2,3,48000,DURATION*48000),stem+' format')
    print('Cinematic controls, website assets, subtitles, stems and metadata checked',flush=True)

def archive(path,files):
    print('Packing',path.name,flush=True)
    stage=path.with_suffix('.partial')
    with zipfile.ZipFile(stage,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=3) as z:
        for name,source in files.items():
            ensure(not source.is_symlink() and source.is_file(),'invalid source '+str(source))
            c=zipfile.ZIP_STORED if source.suffix in ('.mp4','.jpg','.m4a') else zipfile.ZIP_DEFLATED
            z.write(source,name,compress_type=c)
    with zipfile.ZipFile(stage,'r') as z:
        ensure(len(z.namelist())==len(files) and set(files)==set(z.namelist()),'unexpected zip contents')
        ensure(z.testzip() is None,'broken archive')
    os.replace(stage,path)
    print(path.name,'checked and saved',round(path.stat().st_size/1e6,1),'MB',flush=True)

def editor_files():
    f={'README.md': PRESS/'README.md','Hosting.md':PRESS/'Hosting.md','set_address.py':PRESS/'set_address.py',
       'Narration.html':KIT/'Narration.html'}
    f.update({'audio/'+n:A/n for n in SOURCES})
    f.update({'voice/'+n:KIT/n for n in ['README.md','add_voice.py','cues.csv']})
    return f

def install():
    check_scene_files()
    proofs=validate_movie_files()
    validate_player(OUT/(FIN+'.html'),SITE,HERE/'portable')
    public_static()
    TARGET.mkdir(exist_ok=True)
    ensure(not TARGET.is_symlink() and TARGET.resolve().parent==OUT.resolve(),'check output folder')
    extra={k.name for k in TARGET.iterdir()}-set(EXPECTED)
    ensure(not extra,'additional files in output folder '+str(extra))
    for f in EXPECTED:
        guard=TARGET/f
        ensure(not guard.is_symlink(),'destination is a link')
        if not guard.exists() or sha(guard)!=sha(SITE/f):
            shutil.copy2(SITE/f,guard)
        ensure(sha(guard)==sha(SITE/f),'copy failed')
    shutil.copy2(PRESS/'Hosting.md',OUT/(FIN+' - Hosting.md'))
    archive(WEBZIP,{n:TARGET/n for n in EXPECTED})
    archive(KITZIP,{**editor_files(),**{'site/'+n:TARGET/n for n in EXPECTED}})
    for path in (WEBZIP,KITZIP,OUT/(FIN+'.html')):
        proofs[path.name]=dict(sha256=sha(path),size=path.stat().st_size)
    (BUILD/'proofs.json').write_text(json.dumps(proofs,indent=2),encoding='utf-8')

def test():
    public_static()
    with TemporaryDirectory(prefix='share-',dir=HERE/'tests') as root:
        tmp=Path(root)
        for n in STATIC:shutil.copy2(SITE/n,tmp/n)
        for n in MOVIES:(tmp/n).write_bytes(b'fixture')
        target=tmp/'publish.zip'
        site_for_address('https://example.org/film/',tmp,target)
        with zipfile.ZipFile(target) as z:
            ensure(z.read('index.html').count(b'https://example.org/film/share.jpg')==2,'publish address')
            ensure(set(z.namelist())==set(EXPECTED),'share zip list')
        ensure(all(p.is_file() for p in editor_files().values()),'editor incomplete')
    if (HERE/'preview'/'film.html').exists():
        validate_player(HERE/'preview'/'film.html',SITE,SITE)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--test',action='store_true')
    options=parser.parse_args()
    test() if options.test else install()
