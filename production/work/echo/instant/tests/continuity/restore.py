"""Restore the original PCM busses without the interactive dip. 
Retain the existing gain, EQ, mix dynamics and the two inside taps.
All files are read from the original cache and the output stays here.
"""
import numpy as np
import json, wave, sys
from pathlib import Path
from numpy import pi
OUT=Path(__file__).resolve().parent
HERE=OUT.parents[2]/'sound'/'instant'
TMP=HERE/'.build'
S=48000
GATES=json.loads((HERE/'gates.json').read_text())['gates']
def points(t,xy):
    x,y=np.asarray(xy,dtype='d').T
    return np.interp(t,x,y)

def sec(t):return round(t*S)
def smooth(u):
    x=np.clip(u,0,1)
    return x*x*(3-2*x)
def amp(g):return 10**(g/20)
def put(dst,at,src):
    j=sec(at)
    b=max(0,-j)
    e=min(dst.shape[-1]-j,src.shape[-1])
    if e>b: dst[...,j+b:j+e]+=src[...,b:e]
def conv(x,k):
    nfft=524288
    stride=nfft-len(k)
    acc=np.zeros_like(x)
    spec=np.fft.rfft(k,nfft)
    for j in range(0,len(x),stride):
        n=min(len(x)-j,nfft)
        acc[j:j+n]+=np.fft.irfft(np.fft.rfft(x[j:j+stride],nfft)*spec,nfft)[:n]
    return acc
MOVES={'wave':0,'clockwork':28,'fiber':46,'crystal':70,'spectrum':100,'planet':126,'braid':168,'halo':189}
ACTION={'station':0,'timepiece':28,'light':46,'street':70,'machines':100,'thunder':126,'windows':168,'collapse':189}

# Separate faders for the musical expression and perspective of the camera.
MUSIC=[(0,1.1),(2,1.37),(4,-1.6),(4.73,-.72),(6.017,.9),(11.2,.79),(13.37,.16),
       (14.1,.13),(17.73,.19),(18,-.46),(20.17,-.94),(23.41,-1.19),(24.8,-.92),(27,.11),(28,.23),
       (31.2,.12),(36,.31),(39.57,-.26),(40.8,-.71),(42.6,-.12),(45.34,-.81),
       (46,-1.13),(48.94,-1.41),(49.57,-2.93),(50.14,-2.37),(51.2,.21),(52.88,.27),
       (53.82,-.96),(57.16,-1.64),(59.61,-.72),(60.44,-1.31),(62.3,-.93),(64.27,-1.18),
       (66.54,-.72),(69.26,-.25),(71.03,-.59),(73.73,-.79),(75.61,-1.19),(76.86,-.97),
       (78.18,.58),(80.91,-.59),(83.89,-.46),(84.71,-.73),(87.71,-.81),
       (88.33,-.26),(92.51,.26),(94.67,.16),(96.76,-.13),(99.1,.54),(100,.19),
       (101.73,-.43),(102.29,-1.27),(104.79,-.98),(105.16,-.62),(106.66,-.81),
       (109.43,-.36),(110.32,-.64),(111.21,-1.79),(112.75,-1.53),(113.63,-.16),
       (115.64,-.37),(117.47,-.67),(118.58,-1.36),(120.33,-.392),(122.38,-.44),
       (124.061,-1.41),(124.93,-.37),(126,.16),
       (127.56,.37),(129.81,-.19),(130.39,-.79),(133.05,-.87),(136.3,-.47),
       (137.99,-1.13),(139.8,-.817),(140.44,-.73),(142.778,-.49),(145.681,-.856),
       (148.833,-1.079),(151.82,-.31),(152.7,.14),(154.71,.331),(157.3,.197),
       (159.81,-.117),(161.764,-.341),(162.11,.37),(163.83,.489),(165.214,.16),
       (168.67,.34),(171.651,-.417),(175.217,-.791),(178.293,-.861),(182.911,-1.093),
       (184.817,-.711),(189,-.671),(191.871,-.91),(195.741,-.763),(196.842,-1.712),
       (199.799,-1.631),(200.429,-1.06),(201.257,.13),(204.1,.47),
       (207.67,.219),(209.86,-1.347),(212,.244),(214.219,-.311),(215.47,-5.17),(215.944,-56)]
FOLEY=[(0,-.62),(3.21,-1.13),(4.07,-2.21),(4.38,-2.45),(5,-.97),(5.81,-.58),
       (6.31,.71),(10.81,.91),(11.53,-.54),(13.25,.11),(14.34,-.97),(17.84,-1.37),
       (19,-1.41),(20.48,-1.11),(23.37,-1.13),(25.26,-.37),(26.68,.71),(28,.43),
       (29.81,.16),(31,-.43),(36.61,.71),(39.41,.08),(40.73,-1.41),(41.97,-.26),
       (43.26,.91),(44.95,1.12),(46,-.63),(48.56,-.07),(49.56,1.37),(50.11,.97),
       (52.79,.31),(53.26,-.41),(54.63,.67),(56.97,-.17),(59.41,1.05),(60.31,.34),
       (63.23,.16),(64.121,.87),(68.86,.44),(70.51,.33),(73.78,.63),(75.91,.26),
       (77.46,.69),(79.63,.31),(81.04,-.49),(84.21,.48),(86.97,-.93),(88.336,.19),
       (92.268,.83),(93.733,-.48),(95.5,-.67),(96.41,.27),(99.8,.69),
       (100.37,.13),(102.34,.78),(103.87,.49),(105.19,.14),(106.61,.93),(109.17,.38),
       (110.14,1.42),(110.72,1.13),(112.36,.42),(113.73,.67),(115.44,.34),(117.32,.79),
       (118.41,.17),(119.83,-.46),(120.34,-.28),(122.53,.34),(124.91,.08),(126,.13),
       (128.34,1.481),(130.346,1.056),(132.887,-.57),(134.611,1.671),(137.968,1.919),
       (139.173,1.363),(140.433,-.684),(142.547,.54),(145.483,.913),(148.815,.217),
       (152.72,1.75),(154.8,.63),(156.6,-.35),(159.73,-.66),(161.74,-.487),(162.16,.29),
       (164.547,-.731),(166.114,-.216),(169.882,.09),(172.47,.497),(175.186,-1.021),
       (177.618,.73),(182.79,.23),(185.33,.33),(189,-.31),(191.871,-.623),
       (194.896,.211),(196.847,-1.149),(198.792,-.711),(200.219,-1.293),
       (202.81,.73),(207.47,-.43),(210.12,-.61),(211.97,-1.94),(215.11,-17.4),(215.92,-68)]

def master_eq(data,fx):
    size=4096
    f=np.log1p(np.fft.rfftfreq(size,1/S))
    response=[(2,-64),(15,-19),(24,-6.6),(37,-1.47),(76,-.69),(149,-.69),(392,-.44),(673,-.29),
              (1117,.14),(2481,.66),(5270,1.03),(8126,1.057),(13208,.337),(18003,-1.192)]
    if fx:response=[(3,-59),(22,-14),(42,-3.1),(81,-.449),(287,-.25),(709,-.41),(2111,-.34),(4347,-.193),(14469,-1.67)]
    freq,level=np.array(response).T
    h=np.roll(np.fft.irfft(amp(np.interp(f,np.log1p(freq),level)),size),size//2)*np.hanning(size)
    for i,x in enumerate(data):
        data[i]=conv(np.pad(x,(0,size)),h.astype('f'))[size//2:size//2+len(x)]

def compose(rows,curve,d,fx=False):
    out=np.zeros((2,sec(d)),dtype='f')
    for name,at in rows.items():
        if at>=d:continue
        part=TMP/(name+'.npy')
        if not part.is_file():
            if d>=216:raise FileNotFoundError(part)
            continue
        put(out,at-2.,np.load(part,mmap_mode='r'))
    master_eq(out,fx)
    n=out.shape[-1]
    for i in range(0,n,480000):
        j=min(n,i+480000)
        t=np.arange(i,j)/S
        out[:,i:j]*=amp(points(t,curve))*smooth(t/.032)*smooth((d-t)/.139)
    return out

def link(music,effects,level):
    # The same multiplier is printed on both stems. They sum to the master
    # without requiring the film editor to re-create the mix-bus dynamics.
    n=music.shape[-1]
    mult=amp(level)
    factor=np.max(abs(music+effects),axis=0)*mult
    count=144
    peaks=np.pad(factor,(0,(-n)%count)).reshape(-1,count).max(1)
    # Gradual knee towards a true-peak safe ceiling.
    soft=.792
    gain=np.clip((soft-.178*np.exp(-np.maximum(peaks-.614,0)/.178))/np.maximum(.614,peaks),0,1)
    for j in range(1,len(gain)):gain[j]=min(gain[j],1-(1-gain[j-1])*.975)
    for j in range(len(gain)-2,-1,-1):gain[j]=min(gain[j],1-(1-gain[j+1])*.808)
    gain=np.minimum(gain,np.roll(gain,1))
    idx=np.arange(len(gain))
    for i in range(0,n,480000):
        j=min(n,i+480000)
        k=mult*np.interp(np.arange(i,j)/count,idx,gain)
        music[:,i:j]*=k
        effects[:,i:j]*=k

def pcm24(name,x,complement=None):
    assert x.shape[0]==2 and np.isfinite(x).all()
    hi=np.max(abs(x))
    if hi>=1:raise ValueError('peak too high in '+str(name)+': '+str(hi))
    with wave.open(str(name),'wb') as f:
        f.setparams((2,3,S,0,'NONE','not compressed'))
        for i in range(0,x.shape[-1],S*10):
            def quantize(bus):return np.rint(bus[:,i:i+S*10].T*8388607).astype('<i4',order='C')
            if complement is not None:
                # Print the rounding residual with the effects. Integer PCM
                # stem addition now reconstructs the exact delivered samples.
                full,music=complement
                y=quantize(full)-quantize(music)
            else:y=quantize(x)
            f.writeframes(y.view('u1').reshape(-1,4)[:,:3].tobytes())

def behind_the_glass(e):
    # Reuse the two existing contact recordings in perspective. The audience
    # hears a mitten filtered by the pane, then answers with a brighter tap.
    # Frame zero is the start of the film. The half-second of still room
    # after each contact is preserved at the loop seam.
    for name,frame,rate,peak in [('first',4009,1.095,.193),('second',4022,1.035,.233)]:
        start=frame*(S//24)
        if start>=e.shape[1]:continue
        with wave.open(str(HERE/('tap-'+name+'.wav')),'rb') as src:
            assert (src.getnchannels(),src.getframerate(),src.getsampwidth())==(2,S,2)
            y=np.frombuffer(src.readframes(src.getnframes()),'<i2').reshape(-1,2).mean(axis=1)/32768.
        n=min(sec(.326),e.shape[1]-start)
        t=np.arange(n)/S
        mono=np.interp(t*S*rate,np.arange(len(y)),y)
        a=np.exp(-2*pi*2510/S)
        kernel=(1.-a)*a**np.arange(59)
        mono=np.convolve(np.convolve(mono,kernel),kernel)[:n]
        mono*=1.-smooth((t-.149)/.174)
        mono*=peak/(1.e-8+np.max(abs(mono)))
        for ch,dry,delay in ((0,.81,9),(1,1.,0)):
            z=mono*dry
            for lag,amount in ((326,.092),(1171,.063),(1859,.035)):
                z[lag:]+=mono[:-lag]*amount
            e[ch,start+delay:start+n]+=z[:n-delay]


def readwav(path):
    with wave.open(str(path),'rb') as src:
        assert src.getnchannels()==2
        b=src.getsampwidth()
        raw=src.readframes(src.getnframes())
        if b==2:return np.frombuffer(raw,dtype='<i2').astype('f').reshape(-1,2).T/32767.
        assert b==3
        p=np.frombuffer(raw,'u1').reshape(-1,2,3)
        x=(p[...,2].view('i1').astype('i')<<16)+(p[...,1].astype('i')<<8)+p[...,0]
        return x.astype('f').T/8388607.
def bus(music):
    return compose(MOVES,MUSIC,216) if music else compose(ACTION,FOLEY,216,True)
if __name__=='__main__':
    a=bus(True); b=bus(False)
    link(a,b,2.01)
    behind_the_glass(b)
    for name,arr in [('music',a),('effects',b),('instant',a+b)]:
        pcm24(OUT/('base-'+name+'.wav'),arr,complement=(a+b,a) if name=='effects' else None)
        old=readwav(HERE/(name+'.wav'))
        delta=np.max(abs(old-arr),axis=0)
        print(name,'changed intervals, threshold -110dB')
        indices=np.where(delta>3e-6)[0]
        if len(indices)>0:
            print([(round(z[0]/S,3),round(z[-1]/S,3)) for z in np.split(indices,np.where(np.diff(indices)>96)[0]+1)][:15])
        for gate in GATES:
            pos=gate['masterSample']
            db=lambda x:20*np.log10(max(.00001,float(x.std())))
            rms=lambda x:' '.join('%4.1f'%db(x[:,pos+sec(.2*i)-4800:pos+sec(.2*i)+4800]) for i in (-5,-3,-2,-1,0,1,2,3,5))
            print('%8s'%gate['id'],rms(old),'|',rms(arr))

