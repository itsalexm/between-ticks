"""Assemble the narrated site, using the untouched picture tracks and optional score mix."""
from pathlib import Path
import sys, os, subprocess as sp, json, re, hashlib, shutil, zipfile
D=Path(__file__).resolve().parent
I=D.parents[1]
sys.path.insert(0,str(I))
from voice.add_voice import (stamp,narration_page,align_new_movie,one_file,
    MOVIES,LIGHT,SITE,check_movie,narrated,boxes)
FF=I.parent.parent/'package'/'ffmpeg.exe'
BASE=I.parents[2]/'outputs'
ORIG=BASE/'Between Ticks - New Cut'
ORIGSITE=ORIG/'Between Ticks Site'
OUT=BASE/'Between Ticks - George'
SITEOUT=OUT/'site'
S=D/'final'
TEMP=S/'private'
PORT=TEMP/'portable'
PORT.mkdir(exist_ok=True,parents=True)
SITEOUT.mkdir(exist_ok=True,parents=True)
RATE=48000
TOTAL=216*RATE
WORDS=json.loads((D/'book.json').read_text(encoding='utf8'))
def sha(file):
    with file.open('rb') as s:return hashlib.file_digest(s,'sha256').hexdigest()
def write(path,txt): path.write_text(txt,encoding='utf8',newline='\n')
def require(b,message):
    if not b:raise ValueError(message)
def normalized(t):
    for k,v in [('1950','nineteen fifty'),('2010','twenty ten'),('2024','twenty twenty-four'),('2026','twenty twenty-six'),('2041','twenty forty-one')]:
        t=t.replace(k,v)
    return ' '.join(re.sub(r'\[[^\]]+\]',' ',t).split())
def make_vtt():
    lines=json.loads((S/'edit.json').read_text(encoding='utf8'))
    script=' '.join(row['text'] for row in lines)
    require(script==' '.join(y[2] for s in WORDS['sections'] for y in s['lines'] if y[2]),'edit sheet mismatch')
    last=0; spoken='';transcript='WEBVTT\n\n'
    for cue in (D/'captions.txt').read_text(encoding='utf8').strip().splitlines():
        a,b,t=cue.split(' ',2)
        a,b=float(a),float(b)
        t=t.replace('|','\n')
        require(0<=last<=a<b<=216 and b-a>=1.0,'caption timing '+cue)
        require(len(t.splitlines())<=2 and max(map(len,t.splitlines()))<=37,'long caption '+t)
        require(len(t)/(b-a)<19.0,'reading speed '+t)
        transcript+=f'{stamp(round(a*RATE))} --> {stamp(round(b*RATE))}\n{t}\n\n'
        spoken+=' '+t
        last=b
    require(normalized(script)==normalized(spoken),'transcript differs from approved read')
    return transcript.rstrip()+'\n'
def meta():
    return ['-metadata','title=Between Ticks','-metadata','comment=Fictional documentary. Narration by George using ElevenLabs. Original WebGL and Blender animation. Earth and sky maps adapted from INOVE / Solar System Scope (solarsystemscope.com/textures, CC BY 4.0, creativecommons.org/licenses/by/4.0/). Black Marble 2016 by NASA Earth Observatory. Poly Haven materials.']
def ff(*args):
    sp.run([str(FF),'-nostdin','-hide_banner','-loglevel','error','-y','-xerror',*map(str,args)],check=True)
def voicefile(src,dest,rate='192k',native=False):
    speech=S/'Narrated.wav'
    ivtt=SITEOUT/'captions-voice.vtt'
    receipt=TEMP/(dest.parent.name+'-'+dest.stem+'.json')
    inputs=[sha(src),sha(speech),rate,sha(ivtt) if native else '',*meta()]
    if dest.is_file() and receipt.is_file() and json.loads(receipt.read_text())==inputs:
        check_movie(dest);return
    temp=dest.with_name(dest.stem+'.assembling.mp4')
    ff('-i',src,'-i',speech,*(['-i',ivtt] if native else []),'-map','0:v:0','-map','1:a:0',
       *(['-map','2:s:0','-c:s','mov_text','-metadata:s:s:0','language=eng','-metadata:s:s:0','handler_name=English CC','-disposition:s:0','0'] if native else []),
       '-c:v','copy','-c:a','aac','-b:a',rate,'-ar',RATE,'-metadata:s:a:0','language=eng',
       '-video_track_timescale','24000','-movflags','+faststart',*meta(),temp)
    align_new_movie(temp,TOTAL)
    check_movie(temp)
    os.replace(temp,dest)
    write(receipt,json.dumps(inputs))
    print('Narrated',dest.name,flush=True)
def player_page(index,transcript):
    page=narration_page(index,transcript)
    page=page.replace('id="cc" type="button"','id="cc" title="Captions (C)" aria-controls="caption" type="button"')
    page=page.replace('</style>','\n#cc[aria-pressed="true"]{color:#ffcb9f} #caption{text-wrap:balance;overflow-wrap:normal}\n@media(max-width:475px){#caption{max-width:94%;font-size:clamp(14px,4.52vw,20px);line-height:1.29}}\n</style>')
    for tag in ['const hasNarration=true','let narrated=hasNarration','id="narration"','title="Captions (C)"','id="caption"','id="loudness"','id="speaker"','id="home"','id="replay"']:
        require(tag in page,tag)
    require(page.index('id="cc"')<page.index('id="speaker"'),'caption placement')
    return page

def web():
    transcript=make_vtt()
    require(set(i.name for i in ORIGSITE.iterdir())==set(SITE),'unexpected base files')
    for name in SITE:
        if name in ('index.html','credits.txt'):continue
        if not (SITEOUT/name).exists() or sha(ORIGSITE/name)!=sha(SITEOUT/name):
            shutil.copyfile(ORIGSITE/name,SITEOUT/name)
        if name.endswith('.mp4'):check_movie(SITEOUT/name)
    write(SITEOUT/'captions-voice.vtt',transcript)
    credits=(ORIGSITE/'credits.txt').read_text(encoding='utf8')
    credits+='\n\nNarration\nGeorge, generated with ElevenLabs. The optional mix includes a distant radio texture voiced by Lily. The father and daughter do not speak.\n\nStory and sources\nThe scenario set in 2041 is science fiction. The historical references and research behind the story are listed below.\n'
    for title,ref,url,desc in WORDS['refs']:
        credits+='\n'+ref+'\n'+url+'\n'
    write(SITEOUT/'credits.txt',credits)
    page=player_page(ORIGSITE/'index.html',transcript)
    write(SITEOUT/'index.html',page)
    for n in (*MOVIES,*LIGHT):
        voicefile(SITEOUT/n,SITEOUT/narrated(n),'128k' if n in LIGHT else '192k')
    print('Ready',SITEOUT,flush=True)
def offline():
    for n in SITE:
        if n in LIGHT:continue
        place=I/'portable'/n if n in MOVIES else SITEOUT/n
        if not (PORT/n).exists() or sha(place)!=sha(PORT/n):shutil.copyfile(place,PORT/n)
        if n in MOVIES: voicefile(PORT/n,PORT/narrated(n),'192k')
    name=OUT/'Between Ticks - George.html'
    tmp=TEMP/'standalone.html'
    if tmp.exists():os.replace(tmp,TEMP/'prior-standalone.html')
    one_file(PORT,tmp)
    os.replace(tmp,name)
    print('Packed offline player',flush=True)
def masters():
    for name in ['Between Ticks','Between Ticks - Portrait']:
        dest=OUT/(name.replace('Between Ticks','Between Ticks - George')+'.mp4')
        voicefile(ORIG/(name+'.mp4'),dest,'256k',True)
    dest=OUT/'Between Ticks - George.mp3'
    ff('-i',S/'Narrated.wav','-c:a','libmp3lame','-b:a','256k',*meta(),dest)
    shutil.copyfile(SITEOUT/'captions-voice.vtt',OUT/'Between Ticks - George.vtt')
if __name__=='__main__':
    if 'web' in sys.argv:web()
    if 'offline' in sys.argv:offline()
    if 'masters' in sys.argv:masters()
