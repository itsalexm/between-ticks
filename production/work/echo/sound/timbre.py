"""Acoustic and electronic instruments for The Rehearsal. Offline NumPy, no samples."""
import sys, math, wave
from pathlib import Path
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'runtime'))
import numpy as np
from numpy import sin,cos,pi,exp,sqrt
S=48000
T=2*pi
def sec(t):return round(t*S)
def time(d):return np.arange(sec(d),dtype=np.float64)/S
def hz(n):return 440*2**((n-69)/12)
def smooth(u):
    x=np.clip(u,0,1)
    return x*x*(3-2*x)
def env(t,a,d,r):return smooth(t/max(a,.0001))*smooth((d-t)/max(r,.0001))
def norm(x):return x/max(float(np.std(x)),.00001)
def amp(g):return 10**(g/20)
def put(dst,at,src):
    j=sec(at)
    b=max(0,-j)
    e=min(dst.shape[-1]-j,src.shape[-1])
    if e>b: dst[...,j+b:j+e]+=src[...,b:e]
def table_shape(x,db):
    """Zero-phase tonal contour with padding to avoid cyclic spill."""
    pad=min(len(x),2296);n=1<<(len(x)+2*pad-1).bit_length()
    f=np.fft.rfftfreq(n,1/S)
    fp,m=np.array(db).T
    gains=amp(np.interp(np.log1p(f),np.log1p(fp),m)).astype('f')
    return np.fft.irfft(np.fft.rfft(np.pad(x.astype('f'),(pad,n-pad-len(x))))*gains)[pad:pad+len(x)]
def butter_noise(rng,d,h,q=.84):
    n=max(sec(d),2048)
    x=rng.standard_normal(n,dtype='f')
    f=np.maximum(np.fft.rfftfreq(n,1/S),.37)/max(h,1)
    y=np.fft.irfft(np.fft.rfft(x)*np.float32(1/(1+q*q*(f-1/f)**2)),n)
    return norm(y)[:sec(d)]
def wavefile(filename,x):
    with wave.open(str(ROOT/filename),'wb') as f:
        if x.ndim==1:x=x[None,:]
        f.setparams((x.shape[0],2,S,0,'NONE','not compressed'))
        f.writeframes(np.clip(np.round(x.T*32767),-32767,32767).astype('<i2').tobytes())
def ir(rng,seconds,pre,room):
    # Early architecture, diffuse high and low tails with different absorption.
    t=time(seconds+pre)
    x=np.zeros_like(t)
    for h,g,decay in [(487,1,.99),(1884,.65,.78),(6213,.22,.47)]:
        v=butter_noise(rng,seconds+pre,h,.58)
        x+=v*g*smooth((t-pre)/(.024 if room else .082))*exp(-6.908*np.maximum(t-pre,0)/(seconds*decay))
    x/=np.linalg.norm(x)
    for offset,g in [(0,.24),(.010,-.21),(.029,.18),(.047,.13),(.061,-.095)]:
        x[sec(pre+offset+rng.random()*.005)]+=g
    return x.astype('f')
def conv(x,k):
    nfft=524288
    stride=nfft-len(k)
    acc=np.zeros_like(x)
    spec=np.fft.rfft(k,nfft)
    for j in range(0,len(x),stride):
        n=min(len(x)-j,nfft)
        acc[j:j+n]+=np.fft.irfft(np.fft.rfft(x[j:j+stride],nfft)*spec,nfft)[:n]
    return acc
class Field:
    def __init__(self,start,stop,seed):
        self.origin=start-1
        self.dry=np.zeros((2,sec(stop-start+6)),dtype='f')
        self.wet=np.zeros_like(self.dry)
        self.short=np.zeros_like(self.dry)
        self.rng=np.random.default_rng(seed)
        self.U=self.rng.uniform
        self.note_cache={}
    def add(self,at,x,level=1,pan=0,wet=.32,room=.06):
        y=x.astype('f')*np.float32(level)
        if y.ndim==1:
            y=np.stack([y*sqrt(.5-.5*pan),y*sqrt(.5+.5*pan)]).astype('f')
        put(self.dry,at-self.origin,y)
        if wet:put(self.wet,at-self.origin,y*np.float32(wet))
        if room:put(self.short,at-self.origin,y*np.float32(room))
    def finish(self,name):
        for i in range(2):
            self.dry[i]+=.65*conv(self.wet[i]*.76+self.wet[1-i]*.44,ir(self.rng,4.53,.038,False))
            self.dry[i]+=.72*conv(self.short[i]*.8+self.short[1-i]*.37,ir(self.rng,1.13,.012,True))
        np.save(ROOT/(name+'.npy'),self.dry)
        print(name,'peak',round(float(np.max(np.abs(self.dry))),3),'rms',round(float(np.std(self.dry)),4),flush=True)
    def noise(self,at,d,hz,level,pan,q=.85,a=.02,r=.13,wet=.17,room=.17,shape=None):
        t=time(d)
        x=butter_noise(self.rng,d,hz,q)*env(t,a,d,r)
        if shape is not None:x*=shape(t)
        self.add(at,x,level,pan,wet,room)
    def bass(self,at,n,d,v,a=.078,r=.35,rough=.19):
        t=time(d)
        p=T*hz(n)*t+.047*sin(3.1*t)
        y=sin(p)+.26*sin(2*p+.18)+rough*(.78*sin(3*p+.12)+.36*sin(4*p)+.13*sin(6*p))
        self.add(at,y*env(t,a,d,r),v,0,.036,.013)
    def bell(self,at,n,v,d=3.52,p=0,hard=.57):
        t=time(d); f=T*hz(n)
        y=np.zeros_like(t)
        for h,a,b in [(1,1,1),(2.003,.32,.76),(3.018,.11,.52),(4.79,.079,.32),(5.44,.053,.23),(7.89,.049,.112)]:
            u=f*h*t
            y+=a*(1 if h<3 else hard)*(sin(u)+.28*sin(u*1.00127+.41))*exp(-t*4.3/(d*b))
        self.add(at,y*env(t,.0046,d,.15),v,p,.59,.089)
    def key(self,at,n,v,d=.48,p=0,pluck=.78,wet=.37):
        t=time(d)
        f=hz(n)
        x=f*T*t+.015*sin(t*21+self.U(-3,3))
        y=sin(x+pluck*exp(-t*24)*sin(2.001*x))+.33*sin(2*x+.41)+.13*sin(3.01*x)*exp(-t*5)+.073*sin(4.17*x)*exp(-t*11)
        y*=env(t,.004,d,d*.31)*exp(-t*3.8/d)
        self.add(at,y,v,p,wet,.13)
    def key_echo(self,at,n,v,d=.48,p=0,pluck=.78,beat=.181):
        self.key(at,n,v,d,p,pluck)
        self.key(at+beat,n,v*.23,d,-p*.88,.23)
        self.key(at+beat*2,n,v*.092,d,p*.76,.11)
    def piano_wave(self,n,tier):
        # Felt hammer, slightly detuned strings, bridge modes and early dual decay.
        key=(n,tier)
        if key in self.note_cache:return self.note_cache[key]
        f=hz(n)
        d=max(4.32,min(9.1,8.14-(n-47)*.068))
        t=time(d)
        y=np.zeros_like(t)
        inh=.000119*(1+((n-56)/21)**2)
        stretch=2**(((n-60)/33)**3*3.21/1200)
        for h in range(1,min(16,int(8460/f))+1):
            fr=h*f*sqrt(1+inh*h*h)*stretch
            amp0=(1+.25*cos(.76*h+.009*f))*h**(-.91)
            amp0*=.51+1.15*exp(-((fr-386)/298)**2)+.42*exp(-((fr-1350)/600)**2)
            amp0*=exp(-(h-1)*(.182-.041*tier))
            if h==1:amp0*=.9
            if h==2:amp0*=.66
            l=min(d,d*(1-.13*math.log(h)))
            q=t[:sec(l)]
            ph=.31*h+self.U(-.25,.25)
            # Successively higher harmonics decay more quickly.
            life=(4.56+.58*h)/d
            a=(.51*exp(-(life+.32*h)*q)+.43*exp(-.76*life*q)+(.12+.052*h)*exp(-q*8.6))*smooth((l-q)/.29)
            base=fr*T*q
            young=exp(-q*8)*(.0045*h)
            split=(.198+.00053*f)*h*T
            beat=.456*sin(base+ph+young)+.306*sin(base+ph*.8+split*q)+.238*sin(base+ph*1.3-split*.77*q)
            y[:len(q)]+=beat*a*amp0
        y*=smooth(t/(.0021+(1-tier*.1)*.0029))
        y/=max(.1,np.max(np.abs(y)))
        y=y.astype('f')
        self.note_cache[key]=y
        return y
    def piano(self,at,n,v=.163,d=4.71,p=None,wet=.36,hard=False):
        pos=min(.59,max(-.59,(n-57)*.017)) if p is None else p
        wave=self.piano_wave(n,2 if hard else 0)
        N=min(len(wave),sec(d))
        t=np.arange(N)/S
        y=wave[:N]*smooth((d-t)/min(.47,d*.35))
        self.add(at,y,v*1.29,pos,wet*.89,.18)
        self.noise(at-.006,.123,231 if n<64 else 462,v*.083,pos,q=1.29,a=.003,r=.11,wet=.15,shape=lambda t:exp(-t*34))
        self.noise(at-.004,.054,1791,v*.041,pos,q=.61,a=.0011,r=.048,wet=.086,shape=lambda t:exp(-t*62))
        self.noise(at+d-.11,.176,144,v*.032,pos,q=1.64,a=.012,r=.161,wet=.054)
    def chord(self,at,notes,v=.172,d=5.7,roll=.046,wet=.36):
        for k,n in enumerate(notes):
            self.piano(at+k*roll+self.U(-.006,.006),n,v*self.U(.77,.99),d*self.U(.81,1),wet=wet)
    def keytable(self,kind,n):
        key=(kind,round(n/3))
        if key in self.note_cache:return self.note_cache[key]
        f=hz(n)
        x=np.arange(32768)*T/32768
        y=np.zeros_like(x)
        for h in range(1,min(41,int(12200/f))+1):
            u=f*h
            if kind=='horn':
                g=(.36+1.11*exp(-((h-3)/1.82)**2)+.48*exp(-((u-730)/190)**2))*(1/h)**.84*exp(-h*.14)
            elif kind=='veil':
                g=exp(-h*.126)*(1/h)**.99*(.3+.93*exp(-((u-516)/243)**2)+.66*exp(-((u-1160)/210)**2)+.17*exp(-((u-2554)/410)**2))
            elif kind=='bow':
                g=(.72+.39*cos(h*4.616)+.45*exp(-((u-470)/190)**2)+.19*exp(-((u-2050)/620)**2))*(1/h)**.99*exp(-h*.054)
            elif kind=='felt':
                g=(1/h)**1.2*exp(-h*.25)*(.67 if h%2==0 else 1)
            elif kind=='cello':
                g=(.61+.37*cos(h*2.71)+.97*exp(-((u-384)/142)**2)+.39*exp(-((u-1410)/341)**2))*(1/h)**.87*exp(-h*.091)
            else:
                g=(.88 if h%2 else .19)*(1/h)*exp(-h*.18)
            y+=g*sin(x*h+.17*h+.16*cos(h*1.13))
        y=np.float32(norm(y)*.754)
        self.note_cache[key]=y
        return y
    def held(self,at,n,d,v,kind='bow',p=0,a=.62,r=.739,players=4,cents=7.4,slide=0,wet=.41):
        # Each desk has its own bow cycle, attack, tuning and evolving vibrato.
        t=time(d)
        f=hz(n)
        wave=self.keytable(kind,n)
        vib={'felt':.0007,'bow':.0038,'cello':.0059,'veil':.0045,'horn':.0021}.get(kind,.0026)
        for k in range(players):
            angle=self.U(0,T)
            offset=(k-(players-1)*.5)/max(1,(players-1)*.5)
            ph=(2**((offset*cents+self.U(-1.8,1.8))/1200))*f*len(wave)/S
            random=self.U(0,T)
            motion=1+vib*(sin(t*T*self.U(4.54,5.65)+angle)*smooth(t/.56)+.49*sin(t*3.141+random))
            if slide:motion+=slide*exp(-t*12)
            phase=np.cumsum(motion*ph)+self.U(0,len(wave))
            idx=phase.astype('i')
            sample=wave[idx&32767]+(phase-idx)*(wave[(idx+1)&32767]-wave[idx&32767])
            y=sample*env(t,a*self.U(.85,1.19),d,r*self.U(.86,1.19))*(.79+.145*cos(t*self.U(1.36,2.1)+angle)+.065*cos(t*4.31+random))
            pan=min(.94,max(-.94,p+(-1 if k%2 else 1)*self.U(.21,.48)))
            self.add(at+self.U(0,.031),y,v/sqrt(players),pan,wet,.095)
        if kind in ('bow','cello'):
            self.noise(at,d,1160 if kind=='bow' else 718,v*.032,p,q=.77,a=a,r=r,wet=.32)
    def strings(self,at,notes,d,v,a=.81,r=.98,players=4):
        for ix,n in enumerate(notes):
            p=-.34+.69*ix/max(len(notes)-1,1)
            self.held(at+self.U(-.017,.03),n,d,v*(1 if ix==0 else .83),'bow',p,a,r,players,9.6)
            if ix%2==0:self.held(at,n,d,v*.59,'felt',-p,a*.81,r*.97,2,5)
    def strike(self,at,n=26,v=.57,deep=False):
        d=1.85 if deep else .79
        t=time(d);f=T*hz(n)
        ph=t*f+10.14*(1-exp(-t*39))+1.73*(1-exp(-t*291))
        y=(sin(ph)+.32*sin(2*ph+.21))*exp((-3.95 if deep else -7.4)*t)*env(t,.00091,d,.12)
        self.add(at,np.tanh(y*1.39),v,0,.125 if deep else .041,.114)
        self.noise(at,.081,1255,v*.085,.19,q=.84,a=.001,r=.071,shape=lambda t:exp(-t*39))
        if deep:
            for p in [-.62,.62]:
                self.noise(at,1.98,118,.133*v,p,q=.97,a=.009,r=1.63,wet=.48,shape=lambda t:exp(-1.84*t))
                self.noise(at+.022,1.52,456,.07*v,p,q=.78,a=.013,r=1.48,wet=.51,shape=lambda t:exp(-3.59*t))
    def rush(self,at,d,v,tail=.073):
        for p in [-.74,.74]:
            for f,a,k in [(141,.091,3),(687,.049,1.97),(3402,.021,2.8)]:
                self.noise(at-d,d+tail,f,v*a,p,.74,d*.58,tail,.37,.16,lambda t:(t/d)**k if tail<.17 else np.minimum(1,t/d)**k)

