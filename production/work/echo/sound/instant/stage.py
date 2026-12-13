"""Synthesis and acoustic space for the wordless cut. No recorded sound.

The reusable piano action, wavetables and physical railway models are in
the neighbouring timbre.py and foley.py. No previous cue or mix is loaded.
"""
import os,sys,math,wave,time as clock
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent))
from timbre import S,T,sec,time,hz,env,smooth,norm,amp,put,table_shape,butter_noise,conv
from foley import Place
import numpy as np
from numpy import pi,exp,sqrt,sin,cos
sys.path.remove(str(HERE.parent))
if str(HERE) not in sys.path:sys.path.insert(0,str(HERE))
TMP=HERE/'.build'
TMP.mkdir(exist_ok=True)

def points(t,xy):
    x,y=np.asarray(xy,dtype='d').T
    return np.interp(t,x,y)
def colors(d,tone):
    # Log-frequency interpolation. Used only to colour generated noise.
    f=np.log1p(np.fft.rfftfreq(sec(d),1/S))
    return amp(np.interp(f,np.log1p([p[0]for p in tone]),[p[1]for p in tone]))
def slow(rng,d,rate):
    n=sec(d)
    count=max(3,round(rate*d))
    return np.interp(np.arange(n),np.linspace(0,n-1,count),rng.uniform(-1,1,count))
def reflect(seed,near,side):
    """Two separate perspectives of each hall. Soft, dense, progressively dark."""
    r=np.random.default_rng(seed+17*side+121*near)
    pre=.012 if near else .036
    long=1.16 if near else 4.94
    t=time(long)
    out=np.zeros_like(t)
    for f,q,g,d in [(179,1.01,.23,.89),(696,.62,.68,1.0),(2179,.64,.58,.79),(5712,.81,.37,.54),(9198,.73,.117,.31)]:
        age=np.maximum(t-pre,0)
        x=butter_noise(r,long,f,q)
        tail=smooth(age/(.018 if near else .081))*exp(-6.91*age/(d*long))
        tail*=.921+.079*cos(r.uniform(9,39)*t+r.uniform(0,T))
        out+=x*g*tail
    out*=.632/np.linalg.norm(out)
    for dt,level in [(0,.24),(.018,-.18),(.034,.143),(.067,.107),(.092,-.074),(.143,.064)]:
        out[sec(pre+dt*(.59 if near else 1.12)+r.uniform(.001,.006))]+=level
    return out.astype('f')

class Stage(Place):
    def __init__(self,start,stop,seed,room=701):
        # Permit long reverb overlaps at the edit points.
        self.origin=start-2.
        self.stop=stop+7.
        self.dry=np.zeros((2,sec(self.stop-self.origin)),dtype='f')
        self.wet=np.zeros_like(self.dry)
        self.short=np.zeros_like(self.dry)
        self.rng=np.random.default_rng(seed)
        self.U=self.rng.uniform
        self.note_cache={}
        self.room=room
        self.since=clock.monotonic()
    def finish(self,name):
        for i in range(2):
            self.dry[i]+=.546*conv(self.wet[i]*.8+self.wet[1-i]*.42,reflect(self.room,False,i))
            self.dry[i]+=.567*conv(self.short[i]*.76+self.short[1-i]*.36,reflect(self.room,True,i))
        assert np.isfinite(self.dry).all()
        np.save(TMP/(name+'.npy'),self.dry)
        print(name, 'peak %.3f   rms %.4f   %.1fs'%(np.max(abs(self.dry)),np.std(self.dry),clock.monotonic()-self.since),flush=True)
    def motion(self,a,x,level,axis,wet=.29,room=.15):
        """A moving point source. Fractional ear delay and far-ear HF loss."""
        near=np.clip(axis,-.971,.971)
        i=np.arange(len(x))
        shadow=np.convolve(x,[.06,.114,.197,.258,.197,.114,.06],mode='same')
        ears=[]
        for s in (-1,1):
            off=np.maximum(0,-s*near)
            shift=i-28.1*off
            y=np.interp(shift,i,x+(shadow-x)*off*.86,left=0)
            ears.append(y*sqrt(.5+.469*near*s))
        self.add(a,np.stack(ears),level,0,wet,room)
    def piano_wave(self,n,tier):
        """Three slightly mismatched strings sharing a lightly damped bridge.

        Shorter high-frequency hammer response, two-stage decay, stretch
        tuning and position-dependent nulls along the length of the string.
        """
        key=('piano',n,tier)
        if key in self.note_cache:return self.note_cache[key]
        filename=TMP/('keyC-%s-%s.npy'%(n,tier))
        if filename.is_file():
            self.note_cache[key]=np.load(filename)
            return self.note_cache[key]
        r=np.random.default_rng(2041+7*n)
        d=min(9.31,8.7-.068*(n-47))
        t=time(d)
        f=hz(n)*2**(1.74*((n-56)/26)**3/1200)
        y=np.zeros_like(t)
        stiff=.000174*(1+((n-51)/18)**2.5 if n>=51 else 1+((n-51)/22)**2)
        ratio=.1214+.023*(n-37)/47
        for h in range(1,min(24,int(9912/f))+1):
            fr=h*f*math.sqrt((1+stiff*h*h)/(1+stiff))
            # The hammer won't excite a mode whose node it hits.
            strike=.129+.871*abs(math.sin(pi*h*ratio))
            board=.437+.741*math.exp(-((fr-423)/279)**2)+.447*math.exp(-((fr-1192)/623)**2)+.248*math.exp(-((fr-2473)/1161)**2)
            body=board*strike*h**(-.942)*math.exp(-(h-1)*(.083-.016*tier))*math.exp(-fr/(3129+tier*654))
            if h==1:body*=1.466
            if h==2:body*=.776
            dur=min(d,8.34/(1+.102*(h-1)))
            q=t[:sec(dur)]
            decay=.466+.000346*fr+.071*h
            life=(.607*exp(-(decay+.512)*q)+.298*exp(-.66*decay*q)+(.13+.026*h)*exp(-q*11))*smooth((dur-q)/.39)
            beat=T*(.108+.000682*f)*h
            angle=T*fr*q+.00227*h*exp(-q*16.)+.282*h+r.uniform(-.38,.38)
            unison=.457*sin(angle)+.34*sin(angle+beat*q+.247)+.203*sin(angle-.893*beat*q-.153)
            y[:len(q)]+=body*unison*life
        y*=smooth(t/(.0043-.000676*tier))
        y*=.937/max(.14,float(np.max(abs(y))))
        m=sec(.237)
        q=t[:m]
        y[:m]+=(.048*butter_noise(r,.237,391,1.11)+.027*butter_noise(r,.237,1517,.82))*exp(-42*q)*smooth(q/.0022)
        y=y.astype('f')
        self.note_cache[key]=y
        # Cue builds can race for the same key. Publish only complete samples.
        tmp=filename.with_suffix('.%s.npy'%os.getpid())
        np.save(tmp,y)
        os.replace(tmp,filename)
        return y
    def backwards(self,a,n,v,d=1.84,p=0):
        y=self.piano_wave(n,0)[:sec(d)][::-1]
        t=np.arange(len(y))/S
        self.add(a-len(y)/S,y*env(t,d*.76,len(y)/S,.05),v,p,.534,.071)
    def mallet(self,a,n,v,d=.62,p=0,shade=.57,echo=0):
        """Two stacked bars with a felt contact and a quiet, inharmonic edge."""
        t=time(d)
        u=T*hz(n)*t
        q=sin(u+.433*shade*sin(2.008*u)*exp(-17*t))
        q+=.282*sin(2.006*u+.18)*exp(-3.9*t)
        q+=shade*(.276*sin(3.977*u+.26)+.103*sin(6.574*u+.31))*exp(-18*t)
        q+=shade*.089*butter_noise(self.rng,d,1282,1.2)*exp(-41*t)
        q*=exp(-4.18*t/d)*env(t,.0036,d,min(.12,d*.45))
        self.add(a,q,v,p,.47,.087)
        if echo:
            self.add(a+echo,q,v*.266,-p*.87,.58,.041)
            self.add(a+echo*2,q,v*.101,p*.66,.62,.017)
    def shard(self,a,n,v=.069,d=2.31,p=.24,melt=0):
        """Tuned upper partials of a struck glass edge."""
        t=time(d)
        f=hz(n)
        q=T*f*(t+.000489*(1-exp(-t*219))+melt*t*t/d)
        x=np.zeros_like(q)
        for k,(m,g,decay) in enumerate([(1,.71,1),(1.0011,.35,.97),(2.003,.23,.69),(2.956,.074,.43),(4.087,.063,.39),(6.747,.041,.16),(8.116,.016,.27)]):
            if m*f>13900:continue
            x+=g*sin(m*q+.417*k)*exp(-4.21*t/(d*decay))
        self.add(a,x*env(t,.0027,d,min(.28,d*.29)),v,p,.57,.156)
    def hum(self,a,n,d,v,edge=.21,attack=.091,release=.626,sway=.19):
        """Close, mono fundamental. Reclining low-mid overtones wrap around it."""
        t=time(d)
        u=env(t,attack,d,release)
        q=T*hz(n)*t+.089*sin(t*3.04)+sway*.164*sin(11.3*t)
        base=sin(q)+.243*sin(2*q+.43)
        y=base+.69*edge*(sin(3*q+.134)+.57*sin(4*q+.164)+.211*sin(7*q))
        self.add(a,np.tanh(y*(.957+.616*edge))*u,v*1.142,0,.033,.024)
        for side in (-1,1):
            fold=q*(1+side*.00261)
            x=sin(3*fold+.52*side)+.526*sin(5*fold+.78*side)+.31*cos(6*fold)
            self.add(a,x*u,v*(.056+.134*edge),side*.67,.176,.092)
    def instrument(self,kind,n,hot):
        """Periodic bowed string, organ, and brass excitation. Two pressures."""
        bucket=round(n/3)
        key=('voice',kind,bucket,hot)
        if key in self.note_cache:return self.note_cache[key]
        f=hz(bucket*3)
        size=16384
        bins=np.zeros(size//2+1,complex)
        for h in range(1,min(62,int(12300/f))+1):
            w=h*f
            def bell(c,b):return math.exp(-((w-c)/b)**2)
            if kind in ('violin','viola','cello'):
                z={'violin':1.16,'viola':.918,'cello':.644}[kind]
                body=.69+.3*math.cos(h*2.261)+1.33*bell(467*z,109*z)+.54*bell(918*z,214*z)+.68*bell(2360*z,619*z)+.38*bell(3687*z,749*z)
                g=body*h**(-.82)*math.exp(-(h-1)*(.243-.157*hot))*math.exp(-w/(2980+4110*hot))
            elif kind in ('brass','bass'):
                z=.721 if kind=='bass' else 1
                body=.22+.81*bell(346*z,193)+1.12*bell(788*z,198)+.43*hot*bell(1746*z,579)+.24*hot*bell(2611*z,737)
                g=body*h**(-.89)*math.exp(-h*(.31-.211*hot))
            elif kind=='organ':
                g={1:1,2:.474,3:.297,4:.188,5:.073,6:.083,8:.069,9:.029,12:.029}.get(h,.003)*(1+hot*h*.116)
            elif kind=='aura':
                g=(.16+.79*bell(471+hot*236,132)+.92*bell(1028+hot*219,179)+.21*bell(2229,513))*h**(-.91)*math.exp(-h*.101)
            else:
                g=(.812 if h%2 else .081)*h**(-1.09)*math.exp(-h*(.309-.164*hot))
            phase=.37*h+.28*math.sin(h*2.047)+.041*bucket
            bins[h]=g*complex(math.sin(phase),-math.cos(phase))
        row=np.fft.irfft(bins,size)
        row=(row/np.std(row)*.769).astype('f')
        self.note_cache[key]=row
        return row
    def line(self,events,kind,v=.071,p=0,attack=.158,release=.54,count=3,heat=.64,wet=.491,vib=1):
        """A connected phrase through one bow. Events are (onset, pitch, length, dynamic).

        Retain phase across notes. Each desk phrases the bend, pressure and bow
        change a little differently, including the slight catch on a repeat.
        """
        events=[(*e,1.)[:4]for e in events]
        at=events[0][0]
        d=events[-1][0]+events[-1][2]-at
        t=time(d)
        if len(t)<16:return
        string=kind in ('cello','violin','viola')
        wind=kind in ('brass','bass')
        vibrato=(.00578 if string else .00103 if kind=='organ' else .00221)*vib
        middle=round(sum(n for _,n,_,_ in events)/len(events))
        cold=self.instrument(kind,middle,0)
        hot=self.instrument(kind,middle,1)
        for i in range(count):
            time0=self.U(0,min(.027,d*.044))
            u=env(t,attack*self.U(.84,1.17),d,release*self.U(.86,1.15))
            phi=self.U(-pi,pi)
            sharp=self.U(-2.1,2.1)+(i-(count-1)/2)*min(6.33,17.1/count)
            tone=slow(self.rng,d,3.6)
            strength=np.full(len(t),float(events[0][3]))
            n=np.full(len(t),float(events[0][1]))
            for (a0,n0,_,g0),(a,k,_,g) in zip(events,events[1:]):
                edge=a-at+self.U(-.017,.017)
                bow=self.U(.019,.048) if string else self.U(.014,.031)
                idx=max(0,sec(edge-bow*1.3))
                end=min(len(t),sec(edge+bow*2.43))
                local=t[idx:end]-edge
                n[idx:end]+=(k-n0)*smooth(.59+local/(1.61*bow))
                n[end:]+=k-n0
                strength[idx:end]+=(g-g0)*smooth(.39+local/(2.59*bow))
                strength[end:]+=g-g0
                u[idx:end]*=1-(.192 if string else .204)*exp(-((local+.004)/bow)**2)
            rate=self.U(4.72,5.98) if string else self.U(3.21,5.13)
            vibr=sin(t*T*rate+phi+.31*tone)*smooth(t/max(.1,attack*1.46))
            slide=(-.018 if string else -.035 if wind else -.004)*exp(-t*24)
            freq=440*np.exp2((n-69+sharp/100)/12)*(1+vibrato*(vibr+.49*tone)+slide)
            position=np.cumsum(freq*(len(cold)/S))+self.U(0,len(cold))
            idx=position.astype('i')
            floatpart=position-idx
            j=idx&16383
            k=(idx+1)&16383
            dark=cold[j]+(cold[k]-cold[j])*floatpart
            bright=hot[j]+(hot[k]-hot[j])*floatpart
            u*=strength*(.898+.074*cos(t*self.U(1.66,2.841)+phi)+.046*tone)
            rim=np.clip(heat*(.34+.71*u+.103*tone),0,1)
            y=(dark+(bright-dark)*rim)*u
            pan=np.clip(p+(.236+.196*self.U())*(-1 if i%2 else 1),-.925,.925) if count>1 else p
            self.add(at+time0,y,v/math.sqrt(count),pan,wet,.138)
        if string:
            self.noise(at,d,1574 if kind=='violin' else 834,v*(.018+.027*heat),p,q=.81,a=attack,r=release,wet=.297)
    def note(self,a,n,d,kind,v=.071,p=0,attack=.158,release=.54,count=3,heat=.64,wet=.491,vib=1):
        self.line([(a,n,d)],kind,v,p,attack,release,count,heat,wet,vib)
    def arch(self,a,ns,d,v=.055,attack=.62,release=.81,heat=.66,big=False):
        for i,n in enumerate(ns):
            voice='cello' if n<53 else 'viola' if n<66 else 'violin'
            # Celli to stage right, violins to stage left.
            pos=.391-.843*i/(len(ns)-1)
            self.note(a+self.U(-.021,.038),n,d,voice,v*(1 if i==0 else .854),pos,attack,release,4 if big else 3,heat,.481)
            if big and i in (0,1,3):
                self.note(a+.043,n,d,'brass',v*(1.31 if i==0 else .776),-.19+.101*i,attack*.72,release*1.13,3,heat,.396)
    def spiccato(self,a,n,v,d=.312,p=0,bite=.66):
        self.note(a,n,d,'cello' if n<57 else 'viola',v,p,min(.036,d*.13),d*.71,2,bite,.242)
    def drum(self,a,n=32,v=.37,deep=False,p=.016):
        """Several tuned skins with sympathetically rattling snares."""
        f=hz(n)
        d=1.906 if deep else .763
        t=time(d)
        u=(t+.034*(1-exp(-t*49))+.0037*(1-exp(-t*331)))*T*f
        y=sin(u)+.366*sin(1.554*u+.326)*exp(-t*5.7)+.204*sin(2.163*u+.113)*exp(-t*8.1)
        y+=.175*sin(3.181*u)*exp(-t*16.71)
        y*=env(t,.0014,d,.16)*exp(-t*(4.19 if deep else 8.83))
        self.add(a,np.tanh(1.32*y),v,p,.12 if deep else .046,.211)
        self.noise(a+.002,.187,968,v*.137,p,.77,.0017,.16,.244,.22,lambda t:exp(-34*t))
        if deep:
            for side in [-1,1]:
                self.noise(a+.017,d,139,v*.149,.59*side,1.27,.017,d*.794,.361,.209,lambda t:exp(-t*2.81))
                self.noise(a+.032,d,1182,v*.044,.86*side,.77,.021,d*.85,.33,.073,lambda t:exp(-t*4.2))
    def snare(self,a,v=.17,p=0,d=.42):
        t=time(d)
        y=sin(187*T*t+5.44*(1-exp(-t*82)))+.38*sin(T*315*t+.36)
        self.add(a,y*env(t,.0016,d,.11)*exp(-t*16.93),v,p,.27,.39)
        for pos in [-.52,.57]:
            self.noise(a+self.U(.001,.011),d,1414,v*.349,pos,1.13,.0024,d*.91,.39,.24,lambda t:exp(-t*12.14))
            self.noise(a+self.U(.003,.018),d,5293,v*.152,pos,.74,.005,d*.89,.41,.157,lambda t:exp(-t*14.31))
    def cymbal(self,a,d=2.42,v=.049,rise=False):
        for p in [-.71,.76]:
            t=time(d)
            y=butter_noise(self.rng,d,5611,.94)
            y+=.639*butter_noise(self.rng,d,3176,1.39)
            for k in range(8):
                f=self.U(1916,8346)
                y+=sin(T*f*t+self.U(0,T))*.147
            y*=env(t,.011,d,.371)*exp(-4.34*t/d)
            self.add(a-d if rise else a,y[::-1] if rise else y,v,p,.31,.186)
    def drive(self,a,n,d,v=.144,p=0,cut=.68):
        """An opening filter around a syncopated low, valve-like pulse."""
        t=time(d)
        f=hz(n);w=T*f*t
        edge=exp(-t*(3.64/d))
        bend=w+.714*edge+.032*sin(t*7.51)
        h1=sin(bend)+.38*sin(2*bend+.14)+.23*sin(3*bend+.13)
        h2=sin(bend*1.0041+cut*edge*sin(2.01*w))+.29*sin(4.01*bend+.36)+.18*sin(5.02*bend+.29)
        x=np.tanh(1.51*(h1+h2*edge*.669))
        self.add(a,x*env(t,.0044,d,d*.63)*(.531+.434*edge),v,p,.107,.064)
    def arc(self,a,d,v=.027,rise=3.01,root=23,b=6.2,prism=False):
        """Circular scales, with staggered moving overtones at the edges."""
        t=time(d);u=t/d
        for k in range(8):
            f=hz(root)*2**(k+rise*(.61*u+.39*u*u))
            level=exp(-np.log2(np.maximum(f,1)/404)**2/b)
            level*=smooth((5604-f)/2117)*env(t,d*.53,d,d*.034)
            phase=np.cumsum(np.minimum(f,12001)*T/S)
            axis=.819*sin(1.784*k+u*(7.19 if prism else 3.671))
            y=sin(phase)+(.117 if prism else .041)*sin(1.996*phase)
            self.motion(a,y*level,v,axis,.314,.116)
