"""Assemble the variable-shutter negatives and print progressive H.264 editions."""
import argparse, os, sys, subprocess, json, time, hashlib, math, struct
from pathlib import Path
from voice.add_voice import align_new_movie, movie_duration
BASE=Path(__file__).absolute().parent
os.chdir(BASE)
FF=BASE.parent.parent/'package'/'ffmpeg.exe'
OUT=Path(os.environ['BT_OUTPUT']).resolve() if os.environ.get('BT_OUTPUT') else BASE.parents[2]/'outputs'/'Between Ticks - New Cut'
R=BASE/'renders'
A=BASE.parent/'sound'/'cinema'
BUILD=BASE/'cut'
BUILD.mkdir(exist_ok=True)
FPS=24
SEGMENTS=['station','ascent','intelligence','window','end']
TIMES=[0,76,81,160,170,216]
SHAPES={
 'wide':{'lite':(960,458,[844,1210,895,710,852]),'site':(1920,914,[3180,4270,3420,2660,3350]),'portable':(1440,686,[2020,2690,2090,1650,2140])},
 'phone':{'lite':(540,960,[760,1180,825,660,807]),'site':(900,1600,[2470,3660,2660,2180,2690]),'portable':(720,1280,[1410,2350,1580,1320,1680])}
}
METADATA=['-metadata','title=Between Ticks','-metadata','comment=Original WebGL and Blender animation. Earth and sky maps adapted from INOVE / Solar System Scope (solarsystemscope.com/textures, CC BY 4.0, creativecommons.org/licenses/by/4.0/). Black Marble 2016 by NASA Earth Observatory. Poly Haven materials.']
def ff(*args):
    subprocess.run([FF,'-nostdin','-hide_banner','-nostats','-loglevel','error','-y',*map(str,args)],check=True)
def ensure(ok,msg):
    if not ok:raise ValueError(msg)
def stamp(p):
    return [str(p),p.stat().st_size,p.stat().st_mtime_ns]
def build(dest,inputs,options,operation):
    dest.parent.mkdir(parents=True,exist_ok=True)
    receipt=dest.with_name(dest.stem+'.receipt')
    specification=json.dumps([list(map(stamp,inputs)),options],ensure_ascii=False,sort_keys=True)
    want=hashlib.sha256(specification.encode()).hexdigest()
    if dest.exists() and receipt.exists() and receipt.read_text()==want:return
    temp=dest.with_name(dest.stem+'.work'+dest.suffix)
    start=time.time()
    print('Starting',dest.name,flush=True)
    operation(temp)
    os.replace(temp,dest)
    receipt.write_text(want)
    print('Made',dest.name,round(dest.stat().st_size/1e6,2),'MB in',round(time.time()-start),'s',flush=True)
def boxes(f,a,b):
    while b-a>=8:
        f.seek(a)
        size,tag=struct.unpack('>I4s',f.read(8))
        extra=8
        if size==1:size,extra=int.from_bytes(f.read(8),'big'),16
        elif not size:size=b-a
        ensure(size>=extra and a+size<=b,'broken atom in '+f.name)
        yield tag,(a+extra,a+size)
        a+=size
def verify_video(path,frames):
    with open(path,'rb') as f:
        def children(z):return dict(boxes(f,*z))
        ls=children((0,path.stat().st_size))
        ensure(ls[b'moov'][0]<ls[b'mdat'][0],'no faststart')
        moov=children(ls[b'moov'])
        mdia=children(children(moov[b'trak'])[b'mdia'])
        f.seek(mdia[b'mdhd'][0]);v=f.read(1)[0]
        f.seek(mdia[b'mdhd'][0]+(20 if v else 12))
        scale=int.from_bytes(f.read(4),'big')
        table=children(children(mdia[b'minf'])[b'stbl'])
        f.seek(table[b'stts'][0]+4)
        entries,n,ticks=struct.unpack('>III',f.read(12))
        ensure(entries==1 and n==frames and scale==FPS*ticks,f'{path} expected {frames}, got {n} / {entries} timing runs at {scale}/{ticks}')
        ensure(abs(movie_duration(path)-frames/FPS)<.001, 'incorrect movie duration')
def join(dest,spans):
    total=sum(n for p,o,n in spans)
    def job(temp):
        lines=['ffconcat version 1.0']
        for p,o,n in spans:
            rel=os.path.relpath(p,temp.parent).replace('\\','/')
            ensure("'" not in rel,'invalid relative reel')
            lines.extend([f"file '{rel}'",f'inpoint {o/FPS:.9f}',f'outpoint {(o+n)/FPS:.9f}',f'duration {n/FPS:.9f}'])
        listing=dest.with_suffix('.ffconcat')
        listing.write_text('\n'.join(lines)+'\n',encoding='utf-8')
        ff('-f','concat','-safe','0','-i',listing.relative_to(BASE).as_posix(),'-map','0:v:0','-c:v','copy','-an','-video_track_timescale','24000','-movflags','+faststart',temp)
        verify_video(temp,total)
    build(dest,[p for p,o,n in spans],[3,[(o,n) for _,o,n in spans]],job)
def sources(aspect):
    tall=aspect=='phone'
    if os.environ.get('BT_FULL_RENDER')=='1':
        full=R/('instant-'+('portrait' if tall else 'wide')+'.mp4')
        return [[(full,at*FPS,(end-at)*FPS)] for at,end in zip(TIMES,TIMES[1:])]
    negative='portrait-1080x1920' if tall else 'wide-1920x914'
    def reel(a,b,k='lucent',start=None,end=None):
        return (R/f'check-{negative}-f{a*24}-{b*24}-{k}.mp4',round(24*((start if start!=None else a)-a)),round(24*((end if end!=None else b)-(start if start!=None else a))))
    mid=3840 if tall else 3900
    central=R/f'check-{negative}-f1944-{mid}-lucent.mp4'
    return [
     [reel(0,18,end=4),reel(4,6,'enamel'),reel(0,18,start=6,end=17),reel(17,27,'mist'),reel(27,35,'winder',end=33),reel(33,43,'canopy'),reel(18,76,start=43,end=48),reel(48,55,'plug'),reel(18,76,start=55,end=70),reel(70,81,'storm',end=76)],
     [reel(70,81,'storm',start=76)],
     [reel(81,100,'clouds'),(central,19*24,1*24),reel(101,105,'chamber'),(central,24*24,2*24),reel(107,112,'woven'),(central,31*24,14*24),reel(126,160,'cirrus')],
     [reel(160,170,end=165),reel(165,172,'gesture',end=170)],
     [reel(170,184,'carriage'),reel(184,202,'river'),reel(202,216,'last')]
    ]
def encode(src,out,shape,frames):
    w,h,rate=shape
    # Preserve the dim moving pinprick before Earth rises, even on Data Saver.
    iris=out.stem in ('lite-wide-intelligence','lite-phone-intelligence')
    def job(temp):
        # Two-pass per act lets a short transition borrow bits from the quieter images.
        log=out.parent/(out.stem+'-pass')
        key='aq-mode=3:aq-strength=0.79:psy-rd=1.01,0.09:deblock=-1,-1:ref=4'
        if iris:key+=':zones=1044,1098,q=12'
        video=['-map','0:v:0','-an','-vf',f'scale={w}:{h}:flags=lanczos+accurate_rnd,setsar=1,format=yuv420p',
               '-c:v','libx264','-preset','slow','-threads','6','-profile:v','high','-level:v','4.1','-g','48',
               '-keyint_min','10','-bf','3','-pix_fmt','yuv420p','-x264-params',key,
               '-b:v',str(rate)+'k','-maxrate',str(round(rate*2.21))+'k','-bufsize',str(round(rate*3.75))+'k',
               '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-passlogfile',log]
        ff('-threads','4','-i',src,*video,'-pass','1','-f','null','-')
        ff('-threads','4','-i',src,*video,'-pass','2','-video_track_timescale','24000','-movflags','+faststart',temp)
        verify_video(temp,frames)
    build(out,[src],[5 if iris else 4,shape,frames],job)
def segment(aspect,i,tiers):
    source=sources(aspect)[i]
    if not all(p.exists() for p,o,n in source):
        print('Pending',aspect,SEGMENTS[i],flush=True)
        return
    h=BUILD/(aspect+'-'+SEGMENTS[i]+'.mp4')
    frames=(TIMES[i+1]-TIMES[i])*FPS
    ensure(sum(s[2] for s in source)==frames,'edit length')
    join(h,source)
    for tier in tiers:
        if tier=='master':continue
        w,hgt,rates=SHAPES[aspect][tier]
        encode(h,BUILD/(tier+'-'+h.name),(w,hgt,rates[i]),frames)
def imprint(tier,file,master):
    current=BUILD/(tier+'-'+file.name)
    if tier=='master':sound=A/'instant.m4a'
    else:
        rate='160k' if tier=='site' else '112k' if tier=='lite' else '144k'
        sound=BUILD/('score-'+rate+'.m4a')
        build(sound,[A/'instant.wav'],rate,lambda f:ff('-i',A/'instant.wav','-c:a','aac','-b:a',rate,'-ar','48000',f))
    def job(temp):
        ff('-i',master,'-i',sound,'-map','0:v:0','-map','1:a:0','-c','copy','-video_track_timescale','24000','-movflags','+faststart',*METADATA,temp)
        align_new_movie(temp,216*48000)
        ensure(abs(movie_duration(temp)-216)<.001,'movie clock')
        if tier=='site':ensure(temp.stat().st_size<100000000,'movie too large for the single-object budget')
    # Keep receipts in cut even for the public MP4.
    current=BUILD/(tier+'-positive-'+file.name)
    build(current,[master,sound],METADATA,job)
    import shutil
    file.parent.mkdir(exist_ok=True,parents=True)
    shutil.copyfile(current,file.with_suffix('.printing'))
    os.replace(file.with_suffix('.printing'),file)
    print('Ready',file,flush=True)
def timeline(folder,angle,source=None):
    movie=source or folder/(angle+'-lite.mp4')
    target=folder/('strip-'+angle+'.jpg')
    w,h=(72,128) if angle=='phone' else (168,80)
    vf=f'fps=fps=1:round=near,scale={w}:{h}:flags=lanczos,setsar=1,tile=12x18,format=yuvj420p'
    work=BUILD/target.name
    def job(tmp):
        ff('-threads','3','-i',movie,'-an','-vf',vf,'-frames:v','1','-q:v','5',tmp)
    # The thumbnail reel is requested only while the viewer uses the timeline.
    build(work,[movie],vf,job)
    import shutil
    shutil.copy2(work,target)
    print('Seek strip',angle,round(target.stat().st_size/1e3),'kB',flush=True)
def finalize(aspect,tier):
    tall=aspect=='phone'
    orientation='portrait' if tall else 'wide'
    if tier=='master':
        master=(BUILD if os.environ.get('BT_FULL_RENDER')=='1' else R)/('instant-'+orientation+'.mp4')
        dest=OUT/('Between Ticks'+(' - Portrait' if tall else '')+'.mp4')
        prefix=''
    else:
        master=BUILD/(tier+'-joined-'+aspect+'.mp4')
        dest=BASE/'site'/(aspect+'-lite.mp4') if tier=='lite' else BASE/tier/(aspect+'.mp4')
        prefix=tier+'-'
    spans=[(BUILD/(prefix+aspect+'-'+seg+'.mp4'),0,(TIMES[i+1]-TIMES[i])*FPS) for i,seg in enumerate(SEGMENTS)]
    join(master,spans)
    imprint(tier,dest,master)
    if tier=='lite':timeline(dest.parent,aspect)
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--orient',nargs='+',choices=list(SHAPES),default=list(SHAPES))
    p.add_argument('--tier',nargs='+',choices=['master','site','portable','lite'],default=['master','site','portable','lite'])
    p.add_argument('--reel',nargs='+',choices=SEGMENTS,default=SEGMENTS)
    p.add_argument('--finish',action='store_true')
    args=p.parse_args()
    for part in args.reel:
        for aspect in args.orient:segment(aspect,SEGMENTS.index(part),args.tier)
    if args.finish:
        for mode in args.tier:
            for aspect in args.orient:finalize(aspect,mode)
