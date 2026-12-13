"""Hold positions, stationary ambience and two live-only gestures."""
from stage import *
from knocks import impact

# source frame, start of crossfade, fully held, start of return, return complete
GATES={
    'clock':   (730,29.768,30.251,30.464,30.509),
    'socket':  (1223,50.074,50.71,51.136,51.887),
    'grid':    (1688,69.59,70.131,70.516,71.219),
    'crystal': (2354,97.126,97.849,98.286,99.159),
    'dawn':    (2990,123.784,124.373,124.709,124.931),
    'wave':    (4032,165.37,167.586,168.369,169.366)
}

def insert(music,effects):
    for name,(frame,start,interior,leave,stop) in GATES.items():
        a,b=sec(start),min(sec(stop),music.shape[-1])
        if a>=b:continue
        t=np.arange(a,b)/S
        k=smooth((t-start)/(interior-start))*smooth((stop-t)/(stop-leave))
        for bus,kind in [(music,'keys'),(effects,'air')]:
            bed=np.load(TMP/(name+'-'+kind+'.npy'))
            ph=(np.arange(a,b)-frame*(S//24))%bed.shape[-1]
            bus[:,a:b]=bus[:,a:b]*sqrt(1-k)+bed[:,ph]*sqrt(k)

def wav16(file,y,rate):
    with wave.open(str(file),'wb') as f:
        f.setparams((2,2,rate,0,'NONE','not compressed'))
        f.writeframes(np.rint(np.clip(y.T,-1,1)*32767).astype('<i2').tobytes())

def still(name,seed,rms,air,tones,noise):
    # Each carrier, modulation and filtered noise field is periodic on the
    # same eight-second boundary. Sample zero is the actual freeze frame.
    r=np.random.default_rng(seed)
    d=8
    t=time(d)
    u=T/d*t
    score=np.zeros((2,len(t)))
    for j,(n,g) in enumerate(tones):
        f=round(d*hz(n))
        phase=r.uniform(-pi,pi)
        side=(-1)**j*r.uniform(.16,.47)
        for i in range(3):
            k=f+(0,-2,3)[i]
            pan=side+(.0,-.364,.364)[i]
            w=k*u+phase+r.uniform(-pi,pi)+.064*sin(2*u+phase)+.048*cos(5*u)
            y=sin(w)+.183*sin(2*w+.18)+.047*sin(3*w+.49)
            y*=g*(1,.184,.218)[i]*(.909+.061*cos(u*2+phase)+.028*sin(3*u+phase))
            score[0]+=y*sqrt(.5-.5*pan)
            score[1]+=y*sqrt(.5+.5*pan)
    airbed=np.zeros_like(score)
    for j,(f,g,q) in enumerate(noise):
        for i in (0,1):
            x=butter_noise(r,d,f,q)
            y=x*g*(.88+.089*sin(u*(j+1)+r.uniform(0,T))+.057*cos(3*u+.6*i))
            airbed[i]+=y
    # Keep the web loops compact. Band-limit both prints before decimating.
    for kind,y,level in [('keys',score,rms),('air',airbed,air)]:
        h=colors(d,[(0,-80),(23,-16),(51,-.6),(102,0),(5811,0),(8955,-2.7),(11043,-74),(12000,-92)])
        y[:]=np.fft.irfft(np.fft.rfft(y)*h)
        y*=amp(level)/np.std(y)
    # Put the splice near a shared low-slope zero crossing, even on players
    # whose native decoder is stopped directly instead of being ramped down.
    y=score+airbed
    cost=np.max(abs(y),axis=0)+3*np.max(abs(y-np.roll(y,1,axis=1)),axis=0)
    offset=-int(np.argmin(cost))
    score=np.roll(score,offset,axis=1)
    airbed=np.roll(airbed,offset,axis=1)
    for kind,y in [('keys',score),('air',airbed)]:
        np.save(TMP/(name+'-'+kind+'.npy'),y.astype('f'))
    wav16(HERE/('hold-'+name+'.wav'),(score+airbed)[:,::2],S//2)

def touch(index):
    # These transients are entirely outside the master and both stems.
    # The second opens into a soft harmonic of the train warning.
    p=Stage(0,2,14913+index)
    y=impact(False,4+index)
    p.add(.0009,y,.917-.021*index,.043*(-1)**index,.089,.27)
    p.noise(.002,.121,268,.056,.133,.92,.0032,.102,.143,.211,lambda t:exp(-37*t))
    p.noise(.022,.132,1587,.0077,.118,.71,.023,.096,.271,.313)
    p.shard(.036,71 if index==0 else 78,.034 if index else .021,1.04 if index else .814,.191*(-1)**index)
    if index:p.shard(.087,85,.014,1.164,-.29)
    n=sec(1.36 if index else .943)
    out=p.dry[:,sec(2):sec(2)+n].copy()
    for j in (0,1):
        out[j]+=.46*conv(p.short[j,sec(2):sec(2)+n],reflect(111,True,j))
        out[j]+=.37*conv(p.wet[j,sec(2):sec(2)+n],reflect(111,False,j))
    out*=smooth((n-np.arange(n))/sec(.146))
    wav16(HERE/('tap-second.wav' if index else 'tap-first.wav'),out,S)

if __name__=='__main__':
    still('clock',3312,-32.9,-41.8,[(42,1),(49,.53),(54,.46),(61,.37),(66,.143),(73,.083)],
          [(132,1,1.64),(383,.61,.89),(812,.34,1.11),(2739,.177,.719)])
    still('socket',6773,-29.6,-38.7,[(35,1),(47,.57),(54,.71),(59,.52),(66,.24),(74,.146)],
          [(157,.78,1.62),(311,1,2.7),(736,.444,1.36),(1663,.274,.974),(4469,.11,.781)])
    still('grid',1903,-29.4,-39.4,[(38,1),(45,.67),(50,.59),(54,.43),(59,.27),(64,.174),(69,.144)],
          [(89,1,2.13),(184,.86,1.74),(588,.57,1.29),(1766,.228,1.61),(5271,.09,1.39)])
    still('crystal',2901,-33.1,-43.3,[(45,.91),(54,.64),(62,.569),(69,.34),(76,.244),(81,.109),(85,.071)],
          [(127,.66,1.71),(353,.64,1.16),(772,.46,1.49),(2951,.21,.73),(6387,.082,1.048)])
    still('dawn',9056,-32.1,-43.1,[(30,.98),(42,.631),(49,.57),(54,.36),(59,.219),(66,.232),(78,.11)],
          [(74,.906,1.47),(231,.57,1.09),(1164,.39,1.73),(3789,.134,1.016)])
    still('wave',5362,-34.3,-41.9,[(35,.72),(47,1),(54,.61),(57,.38),(62,.319),(66,.213),(73,.14)],
          [(92,.87,2.19),(217,.84,1.31),(419,.469,1.239),(1274,.24,.853),(3227,.155,.674)])
    touch(0)
    touch(1)
