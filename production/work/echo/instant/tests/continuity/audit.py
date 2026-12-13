"""Decode, compare, and measure the three sample-aligned cinematic busses."""
from cinematic import *
import hashlib
N=216*S
SEGMENTS=[(29.768,30.509),(50.074,51.887),(69.59,71.219),(97.126,99.159),(123.784,124.931),(165.37,169.366)]
def integer(name):
    with wave.open(str(name),'rb') as source:
        assert source.getparams()[:4]==(2,3,S,N)
        buf=source.readframes(N)
        assert len(buf)==6*N
        x=np.frombuffer(buf,'u1').reshape(N,2,3)
        return ((x[:,:,2].view('i1').astype('i')<<16)+(x[:,:,1].astype('i')<<8)+x[:,:,0]).T
def loudness(f):
    r=subprocess.run([str(FF),'-nostdin','-loglevel','info','-nostats','-hide_banner','-i',str(f),'-af','ebur128=peak=true:framelog=verbose','-f','null','-'],text=True,capture_output=True,check=True)
    return r.stderr.rsplit('Summary:',1)[-1].strip()
def db(x):
    return round(20*np.log10(max(.000001,float(np.std(x))/8388607.)),2)
if __name__=='__main__':
    new,m,e=[integer(OUT/k) for k in ('instant.wav','music.wav','effects.wav')]
    count=np.count_nonzero(new-m-e)
    print('Stem residual sample count:',count,'max',np.max(abs(new-m-e)))
    print('PCM peak:',20*np.log10(np.max(abs(new))/8388607))
    print('FX restored from original, unchanged after restoration:',np.array_equal(e,integer(OUT/'base-effects.wav')))
    current=integer(HERE/'instant.wav')
    before=current.copy()
    for (a,b),gate in zip(SEGMENTS,GATES):
        i,j=sec(a),sec(b)
        current[:,i:j]=new[:,i:j]
        center=gate['masterSample']; h=sec(.19)
        print('%-9s at %.6fs 380 ms RMS before %6.2f dB now %6.2f dB'%(gate['id'],center/S,db(before[:,center-h:center+h]),db(new[:,center-h:center+h])))
    print('Changed samples outside six original fades:',np.count_nonzero(new-current),'max',np.max(abs(new-current)))
    print('Final silence 200.54 to 201.34:',np.max(abs(new[:,sec(200.54):sec(201.34)])))
    print('End sample values:',new[:,-1])
    print('PCM',loudness(OUT/'instant.wav'))
    if (OUT/'instant.m4a').is_file():
        raw=subprocess.check_output([str(FF),'-nostdin','-hide_banner','-loglevel','error','-i',str(OUT/'instant.m4a'),'-acodec','pcm_f32le','-f','f32le','pipe:1'])
        pcm=np.frombuffer(raw,'<f').reshape(-1,2).T
        print('Decoded AAC',pcm.shape)
        assert pcm.shape==new.shape
        print('AAC',loudness(OUT/'instant.m4a'))
        for n in ['instant.wav','music.wav','effects.wav','instant.m4a']:
            print(n,hashlib.sha256((OUT/n).read_bytes()).hexdigest())
    assert not count and np.array_equal(new,current)

