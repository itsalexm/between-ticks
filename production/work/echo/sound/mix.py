"""Picture mix. The interactive print excludes only the visitor's own two taps."""
from timbre import *
from meters import stemdata,loud
from knocks import impact
import subprocess,json,os
os.chdir(ROOT)
N=224*S
music,fx=stemdata()
captions=json.loads(Path('spoken.json').read_text())
with wave.open('dialogue.wav') as f:
    mono=np.frombuffer(f.readframes(f.getnframes()),'<i2').astype('f')/32768
voice=np.empty(N,dtype='f')
voice[::2]=mono
voice[1:-1:2]=.5*(mono[:-1]+mono[1:])
voice[-1]=0
visits=np.zeros(N,dtype='f')
for j,at in enumerate([209.25,209.65]):
    put(visits,at,impact(False,j)*(.618 if not j else .583))
def curve(points):
    x,y=np.array(points).T
    return np.interp(np.arange(N,dtype='f')/S,x,y).astype('f')
def tint(signal,points):
    n=4096
    f=np.fft.rfftfreq(n,1/S)
    freq,db=np.array(points).T
    v=amp(np.interp(np.log1p(f),np.log1p(freq),db))
    h=np.roll(np.fft.irfft(v,n),n//2)*np.hanning(n)
    return np.stack([conv(np.pad(x,(0,n)),h.astype('f'))[n//2:n//2+N] for x in signal])
def duckshape():
    duck=np.zeros(N,dtype='f')
    for i,(a,b,*_) in enumerate(captions,1):
        r=.31 if i in [6,7,11,19,34,40,41] else .64
        attack=.21 if i in [2,3,8,9,19,41] else .43
        j=max(0,sec(a-attack))
        k=min(N,sec(b+r))
        t=np.arange(j,k)/S
        duck[j:k]=np.maximum(duck[j:k],smooth((t-a+attack)/attack)*smooth((b+r-t)/r))
    return duck
duck=duckshape()
# A shallow, voice-keyed move through the presence band. Keep low strings underneath.
music=tint(music,[(3,-55),(23,-7),(37,-1.28),(89,-.63),(322,-.44),(680,-.26),(1100,-.12),(5300,.37),(12600,-.17)])
music_voice=tint(music,[(18,0),(143,-.33),(368,-1.67),(748,-2.13),(1390,-3.67),(2630,-3.19),(4330,-2.14),(7172,-1.23),(13400,-.216)])
music+=(music_voice-music)*duck
del music_voice
fx=tint(fx,[(2,-55),(27,-7),(57,-.47),(410,0),(710,-.39),(2700,-.58),(7310,-.36),(14300,-1.34)])
music_gain=curve([
 (0,-.68),(8,-.62),(9,-4.71),(17,-4.3),(24,-2.3),(27,-.48),(28.5,-2.77),
 (36,-2.7),(40,-2.26),(42,-1.7),(49,-2.34),(57,-2.21),(60,-3.47),(67,-2.21),
 (73,-3.11),(77,-3.84),(79,-2.47),(82,-1.79),(83.5,-2.36),(85,-3.84),
 (87,-3.86),(88,-1),(93,-1.14),(94,-3.87),(100,-4.48),(103,-4.82),(108,-5.74),
 (110,-3.91),(112,-4.09),(114,-4.12),(116,-4.64),(121,-4.13),(129,-4.97),
 (134,-3.51),(141,-4.46),(143,-3.02),(144,-4.94),(148,-3.82),(156,-4.49),
 (164,-4.69),(166,-5.05),(168,-5.04),(168.88,-10.65),(169.76,-10.47),(170.54,-4.77),
 (173,-4.1),(177,-3.38),(181,-4.51),(183,-2.91),(185,-3.37),(186.3,-6.41),
 (189,-5),(190.2,-4.19),(191.1,-3.8),(192,-.47),(203,-1.73),(212.62,-1.69),
 (214,-3.47),(216,-4.23),(217,-3.81),(218.09,-2.14),(220.1,-1.47),(221.32,-5.43),(222.19,-40)])
music_gain+=curve([(0,1.23),(8,1.73),(11,2.08),(17,1.87),(22,1.1),(26,1.38),(32,1.72),
 (45,1.84),(50,1.7),(60,1.76),(72,1.82),(80,2.12),(84,1.6),(87,1.1),(89.4,-1),
 (92,1.3),(96,1.85),(110,1.26),(115,1.44),(119,1.91),(133,1.87),(139,1.92),(145,1.61),
 (151,1.71),(164,1.32),(165,.41),(168,.42),(169,.13),(174,.3),(179,.67),(185,.8),
 (186.4,1.35),(190,1.61),(192,1.15),(199,1.12),(212.6,1.01),(214,1.49),(217.2,1.65),
 (218.3,2.21),(221.65,3.15)])
music*=amp(music_gain-5.11*duck)
fx_gain=curve([
 (0,-.8),(1.78,-.4),(7.02,-.05),(8.51,-1.16),(8.85,-6.21),(11.3,-7.23),
 (12.7,.4),(20,.75),(22.44,1),(24.82,1.15),(26.78,-.47),(27.72,-3.73),(29,-4.91),
 (29.84,-.613),(38,-.38),(41.1,.25),(42,1.57),(46,.56),(52,.56),(54.31,-3.4),(55.9,-2.1),
 (56.92,.14),(66,.14),(73,-1.2),(77,-1.71),(79,-2.82),(81,.24),(83.51,-2.11),(85,-1),
 (93.6,.72),(98,.46),(100,-1.09),(102,.37),(115,-.86),(122,.14),(125,-1.41),(126,-4.35),
 (128,-2.74),(130,.44),(144,-1.23),(148,-1.36),(150,-2.01),(153,-.153),(165,-.817),
 (168,1.81),(169.97,2.7),(171,1.8),(174,.51),(176.7,-3.44),(178,-3.34),(180,.18),
 (183,-.836),(184.91,-2.74),(186,-2.43),(190.61,-1.38),(191.014,-7.82),(192.2,-7.9),
 (193.8,-3.51),(196,.58),(201,.61),(206,-1.73),(208,.1),(212,.21),(213,-1.37),
 (215,.74),(220,.47),(222,1.11),(222.91,-2.14),(223.44,-72)])
fx_gain+=curve([(0,-.33),(8.4,-.26),(9,2.21),(11,2.08),(13,-.65),(21,-.22),(27,.28),
 (32,.46),(42,.61),(44.34,1.52),(44.55,-1.82),(47,.3),(52,1.13),(54.3,-.58),
 (58.5,1.12),(59.83,-.67),(60.37,1.03),(64,1.33),(71,1.74),(80,1.91),(82,1.14),
 (84.09,-.83),(89,-.71),(93.8,1.45),(97,1.1),(101,.36),(113,1),(119,.5),(126,1.42),
 (128,.45),(134,.34),(142,.64),(144,-1.67),(149,-.49),(151,.44),(164,-1.3),
 (166,.68),(169,.91),(172,.51),(177,-.76),(179,.51),(184,-.14),(186,-1.12),
 (191,2.06),(194,1.18),(198,.11),(207,-.39),(210,.03),(212.71,-.67),(215,.29),
 (220,.14),(222,1.04)])
fx*=amp(fx_gain-duck*2.51)
from station import splice
splice(music,fx,duck)
tail=smooth((224.-.69-np.arange(sec(222.7),N)/S)/.61)
fx[:,sec(222.7):]*=tail
music[:,sec(222.7):]*=tail
voice*=1.134
bed=music+fx
# Preserve mild overlap room for the narrator while June remains right at the pane.
flat=bed+voice
def printmix(y):
    # Soft-knee compressor; linked peak detector ensures no movement of the stereo image.
    detector=np.max(np.abs(y),axis=0)
    blocks=detector.reshape(-1,240).max(axis=1)
    g=np.minimum(1,.97/(blocks+.001))
    for j in range(1,len(g)):g[j]=min(g[j],1-(1-g[j-1])*.9593)
    for j in range(len(g)-2,-1,-1):g[j]=min(g[j],1-(1-g[j+1])*.704)
    gain=np.interp(np.arange(N,dtype='f')/240,np.arange(len(g)),g).astype('f')
    return 1.017*np.tanh(y*gain*1.167)
def encode(name,data):
    filename=name+'.wav'
    wavefile(filename,data)
    ff=ROOT.parent.parent/'package'/'ffmpeg.exe'
    subprocess.run([str(ff),'-hide_banner','-loglevel','error','-i',filename,'-c:a','aac','-b:a','224k','-movflags','+faststart','-y',name+'.m4a'],check=True)
    raw=bytearray(Path(name+'.m4a').read_bytes())
    # Match the movie and track clocks to the edit list, excluding encoder pre-roll.
    def read(j):return int.from_bytes(raw[j:j+4],'big')
    mo,tr,ed=(raw.index(key) for key in (b'mvhd',b'tkhd',b'elst'))
    if read(mo+16)==1000 and read(ed+12)==224000:
        for j in (mo+20,tr+24):raw[j:j+4]=(224000).to_bytes(4,'big')
        Path(name+'.m4a').write_bytes(raw)
out=printmix(flat+visits)
if '--station' in sys.argv:
    wavefile('station-listen.wav',out[:,sec(24.61):sec(43.61)])
    wavefile('station-fx.wav',fx[:,sec(24.61):sec(43.61)])
    raise SystemExit
encode('rehearsal',out)
if '--review' not in sys.argv:
    encode('interactive',printmix(flat))
    wavefile('orchestra.wav',music)
    wavefile('effects.wav',fx)
    wavefile('visitor.wav',visits)
print('Mix peak',np.max(np.abs(out)))
for i,arr in enumerate([out,music,fx]):
    levels=loud(arr)
    print(['full','music','effects'][i],*(str(x) for x in levels))

