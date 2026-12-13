"""Stereo print utilities for the George edition of Between Ticks."""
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
