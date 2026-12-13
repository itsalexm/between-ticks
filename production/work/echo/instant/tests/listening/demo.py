"""Two narration tests. Work from the print stems so all dialogue can stay optional."""
from pathlib import Path
import sys, json, subprocess as sp
import numpy as np

D=Path(__file__).resolve().parent
I=D.parents[1]
R=I.parent
FF=R.parent/'package'/'ffmpeg.exe'
M=R/'sound'/'cinema'
OUT=I.parents[2]/'outputs'/'Between Ticks - Narration Review'
TMP=D/'previews'
TMP.mkdir(exist_ok=True)
OUT.mkdir(exist_ok=True)
HZ=48000
def sm(t): return int(round(t*HZ))
def db(x): return 10**(x/20.)
def todb(x):return 20*np.log10(max(1e-9,x))
def run(*args, data=None):
    p=sp.run(list(map(str,[FF,'-loglevel','error','-hide_banner','-y',*args])),input=data,stdout=sp.PIPE,check=True)
    return p.stdout
def wav(path,chan=1,ss=0,dur=60,af='anull'):
    return np.frombuffer(run('-ss',ss,'-i',path,'-t',dur,'-vn','-af',af,'-ar',HZ,'-ac',chan,'-f','f32le','pipe:1'),dtype='<f4').reshape(-1,chan).astype('float64')
def soundfile(path,x):
    run('-f','f32le','-ar',HZ,'-ac',x.shape[1],'-i','pipe:0','-c:a','pcm_s24le',path,data=x.astype('<f4').tobytes())
def curve(times,points):
    knots,vals=np.array(points,dtype=float).T
    ix=np.clip(np.searchsorted(knots,times),1,len(knots)-1)
    q=np.clip((times-knots[ix-1])/(knots[ix]-knots[ix-1]),0,1)
    return (vals[ix-1]+(vals[ix]-vals[ix-1])*.5*(1-np.cos(np.pi*q)))[:,None]
def rms(x):return np.sqrt(np.mean(x*x))
def active(x):
    a=x[:len(x)//960*960].reshape(-1,960*x.shape[1])
    p=(a*a).mean(axis=1)
    return np.sqrt(np.mean(p[p>p.max()*.0025]))
def fades(x,a=.012,b=.038):
    x=x.copy()
    x[:sm(a)]*=np.sin(np.linspace(0.,np.pi/2,sm(a)))[:,None]**2
    x[-sm(b):]*=np.cos(np.linspace(0.,np.pi/2,sm(b)))[:,None]**2
    return x
def film_ceiling(x):
    n=96
    lvl=np.abs(x.reshape(-1,n*2)).max(axis=1)
    hi=.815;lo=.657
    k=np.where(lvl>lo,(lo+(hi-lo)*np.tanh((lvl-lo)/(hi-lo)))/(1e-9+lvl),1.)
    for i in range(1,len(k)):k[i]=min(k[i],1.-(1.-k[i-1])*.967)
    for i in range(len(k)-2,-1,-1):k[i]=min(k[i],1.-(1.-k[i+1])*.767)
    k=np.minimum(k,np.minimum(np.r_[k[0],k[:-1]],np.r_[k[1:],k[-1]]))
    return x*np.interp(np.arange(len(x))/n,np.arange(len(k)),k)[:,None]
def distant_radio():
    # Very narrow, occluded hall loudspeaker and short staggered platform reflections.
    mono=wav(D/'takes/WeatherRoom.mp3',1,1.12,3.94,'highpass=f=320:p=2,lowpass=f=860:p=2,lowpass=f=980:p=2')
    m=fades(mono,.57,.83)
    out=np.zeros((len(m)+sm(.39),2))
    for pan,sign in [(0,-1),(1,1)]:
        for t,g in [(.014+.0003*sign,.53-.09*sign),(.054-.006*sign,.29),(.09+.007*sign,.37),(.117+.003*sign,.22),(.15-.012*sign,.2),(.195+.004*sign,.11),(.242-.01*sign,.07),(.32+.009*sign,.04)]:
            out[sm(t):sm(t)+len(m),pan]+=m[:,0]*g
    return out*db(-34.8)/active(out)
EQ='highpass=f=62:p=2,equalizer=f=255:width_type=q:width=1.0:g=-0.85,equalizer=f=2500:width_type=q:width=0.75:g=0.6'
source={s:wav(D/('takes/Winter'+s+'.mp3'),af=EQ) for s in ('Arc','Voice')}
mark='Original animation. Earth and sky maps adapted from INOVE / Solar System Scope (solarsystemscope.com/textures, CC BY 4.0, creativecommons.org/licenses/by/4.0/). Black Marble 2016 by NASA Earth Observatory. George via ElevenLabs. Fictional documentary, review excerpt.'
def sample(label,start,end,cues,musicline,effectsline):
    n=sm(end-start);time=np.arange(n)/HZ+start
    music=wav(M/'music.wav',2,start,end-start)
    effects=wav(M/'effects.wav',2,start,end-start)
    dialog=np.zeros_like(effects)
    if start==0:
        bg=distant_radio()
        effects[sm(.41):sm(.41)+len(bg)] += bg
    for src,a,b,where,level in cues:
        phrase=fades(source[src][sm(a):sm(b)],.006,.032)
        phrase*=db(level)/active(phrase)
        i=sm(where-start)
        dialog[i:i+len(phrase)]+=phrase
    mixed=film_ceiling(music*db(curve(time,musicline))+effects*db(curve(time,effectsline))+dialog)
    mix=fades(mixed,.01 if not start else .69,1.08)
    print(label, 'dBFS rms', round(todb(rms(mix)),2),'peak',round(todb(abs(mix).max()),2),flush=True)
    out='George - '+label
    soundfile(TMP/(out+'.wav'),mix)
    md=['-metadata','title=Between Ticks / '+label,'-metadata','comment='+mark]
    run('-i',TMP/(out+'.wav'),'-c:a','libmp3lame','-b:a','256k',*md,OUT/(out+'.mp3'))
    if 'video' in sys.argv:
        fade=('fade=t=in:st=0:d=0.52,' if start else '')+'fade=t=out:st='+str(end-start-.96)+':d=0.96'
        run('-ss',start,'-i',I/'renders'/'instant-wide.mp4','-i',TMP/(out+'.wav'),'-map','0:v:0','-map','1:a:0','-t',end-start,'-vf',fade+',scale=1440:-2:flags=lanczos,setsar=1','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf',16,'-c:a','aac','-ar',48000,'-b:a','256k','-movflags','+faststart',*md,OUT/(out+'.mp4'))
sample('The station',0,16,
    [('Voice',0,6.8,5.3,-17.5)],
    [(0,0),(4.21,0),(5.55,-4),(7.8,-6.8),(10.9,-6),(12.64,0),(16,0)],
    [(0,0),(4.55,0),(5.27,-2.6),(10.45,-2),(11.05,-5),(12.78,0)])
sample('Other Earths',127,169,
    [('Arc',0,2.83,129.43,-17.1),('Arc',3.,9.32,133.08,-16.9),('Voice',7.04,13.32,141.35,-16.75),('Voice',13.52,17.32,149.23,-16.85),('Voice',17.45,19.72,154.36,-16.8),('Arc',9.81,14.38,158.65,-17.6)],
    [(127,0),(128,0),(129.45,-7.4),(131.95,-7.8),(134,-8.1),(137,-9),(140,-10),(144.8,-9.8),(146.5,-10.2),(148,-8),(149.65,-10.9),(152.5,-10),(153.5,-7.5),(154.83,-9),(157.5,-9.55),(161.25,-10.7),(162.63,-1),(163.8,0),(169,0)],
    [(127,0),(129.4,-3.45),(137.8,-3.7),(138.85,-5.5),(141,-4.2),(146,-5),(149,-4.6),(154,-3.8),(159.8,-4.5),(161.35,-6.7),(162.25,0),(169,0)])
