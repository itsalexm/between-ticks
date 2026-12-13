"""Continuous edition. Work only on the existing captured audio.

Restore.py recovers the same linked mixbus before the six interactive
substitutions. Here ride the return tails into their answering phrases.
No replacements, loops, new sounds, resampled takes or edit changes.
"""
from restore import *
import shutil,subprocess
FF=OUT.parents[3]/'package'/'ffmpeg.exe'
LEVELS=[
 # Let the organ and bowed F-sharp overlap the approach to the relay.
 [(50.08,0),(50.315,.56),(50.55,1.9),(50.83,4.24),(51.14,6.08),
  (51.395,5.51),(51.668,2.14),(51.881,0)],
 # Hold the harmonic after the last percussive beat until the city opens.
 [(69.596,0),(69.823,.45),(70.115,2.83),(70.45,4.76),(70.587,4.35),
  (70.802,1.38),(71.193,0)],
 # The crystal is supposed to be delicate. Follow the departing strings
 # and bring up the first, very soft part of the incoming reversed piano.
 [(97.13,0),(97.48,.64),(97.84,1.93),(98.013,3.91),(98.197,6.75),
  (98.51,8.66),(98.755,10.21),(98.929,9.85),(99.038,6.82),(99.156,0.)],
 # Let the upper register of the organ ring through the lens.
 [(123.788,0),(124.01,.39),(124.192,2.59),(124.453,3.27),(124.701,4.21),
  (124.795,3.27),(124.928,0)],
 # Bring the piano and the soft organ pad forward beneath both taps.
 # The FX stem stays sample-aligned and at its original level throughout.
 [(165.4,0),(166.401,.08),(166.886,.57),(167.193,.94),(167.372,2.36),
  (167.638,6.25),(167.968,8.43),(168.219,9.07),(168.409,8.52),
  (168.592,5.7),(168.771,2.48),(168.915,.58),(169.23,0.)],
]
def curve(t,values):
    x,y=np.array(values,dtype='d').T
    slopes=np.diff(y)/np.diff(x)
    m=np.zeros_like(y)
    for i,(a,b) in enumerate(zip(slopes,slopes[1:])):
        if a*b>0:m[i+1]=2*a*b/(a+b)
    j=np.clip(np.searchsorted(x,t,'right')-1,0,len(x)-2)
    w=x[j+1]-x[j]
    u=np.clip((t-x[j])/w,0.,1.)
    return y[j]+(y[j+1]-y[j])*smooth(u)+w*u*(1-u)*((1-u)*m[j]-u*m[j+1])

def quantized(source):
    with wave.open(str(source),'rb') as src:
        assert src.getparams()[:4]==(2,3,S,216*S)
        p=np.frombuffer(src.readframes(src.getnframes()),'u1').reshape(-1,2,3)
        return ((p[...,2].view('i1').astype('i')<<16)+(p[...,1].astype('i')<<8)+p[...,0]).T.copy()
def exact(dest,x):
    assert np.max(abs(x))<=8388607
    with wave.open(str(dest),'wb') as f:
        f.setparams((2,3,S,x.shape[-1],'NONE','not compressed'))
        for i in range(0,x.shape[-1],S*8):
            block=x[:,i:i+S*8].T.astype('<i4',order='C')
            f.writeframesraw(block.view('u1').reshape(-1,4)[:,:3].tobytes())
def print_master():
    music=quantized(OUT/'base-music.wav')
    for env in LEVELS:
        a,b=[sec(env[q][0]) for q in [0,-1]]
        x=np.arange(a,b)/S
        music[:,a:b]=np.rint(music[:,a:b]*amp(curve(x,env))).astype('<i4')
    exact(OUT/'music.wav',music)
    shutil.copyfile(OUT/'base-effects.wav',OUT/'effects.wav')
    fx=quantized(OUT/'effects.wav')
    total=music+fx
    assert abs(total).max()<.8*8388607
    exact(OUT/'instant.wav',total)
    return total.astype('f')/8388607.
def preview(y):
    # The short fades are at montage cuts only, never on the real print.
    regions=[(27.2,33.4),(48.7,53.6),(68.25,72.32),(95.5,101.),(122.08,126.79),(164.466,171.41)]
    parts=[]
    for a,b in regions:
        x=y[:,sec(a):sec(b)].copy()
        n=sec(.13);r=smooth(np.arange(n)/n)
        x[:,:n]*=r;x[:,-n:]*=r[::-1]
        parts.append(x)
    pcm24(OUT/'passages.wav',np.concatenate(parts,axis=1))
    pcm24(OUT/'window.wav',y[:,sec(162.5):sec(173.75)])
def aac():
    p=OUT/'instant.m4a'
    subprocess.run([str(FF),'-nostdin','-hide_banner','-loglevel','error','-i',str(OUT/'instant.wav'),
                    '-c:a','aac','-b:a','256k','-movflags','+faststart','-y',str(p)],check=True)
    # Older FFmpeg builds may count the 1024 samples of excluded encoder
    # priming in outer container durations even with a correct edit list.
    raw=bytearray(p.read_bytes());read=lambda i:int.from_bytes(raw[i:i+4],'big')
    mv,tr,ed=[raw.index(tag) for tag in [b'mvhd',b'tkhd',b'elst']]
    assert read(mv+16)==1000 and read(ed+12)==216000
    if read(mv+20)!=216000:
        assert read(ed+16)==1024 and read(mv+20)==read(tr+24)<=216022
        for j in (mv+20,tr+24):raw[j:j+4]=(216000).to_bytes(4,'big')
        p.write_bytes(raw)
if __name__=='__main__':
    y=print_master()
    preview(y)
    if '--listen' not in sys.argv:aac()

