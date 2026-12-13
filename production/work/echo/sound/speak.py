"""Generate offline Kokoro dialogue takes from a JSON cue sheet in this directory.
python speak.py auditions.json
python speak.py auditions.json father
A cue uses an id, a named voice or a dictionary of voice weights, speed and text.
For precise timing replace text with a list of strings, timed pauses in seconds,
or per-line dictionaries containing text, speed, gain, pitch or voice.
Output is 24 kHz mono, 16 bit PCM. No request is sent over the network.
"""
from pathlib import Path
import io,sys,wave,json,re,math,hashlib
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT/'runtime'))
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro
SR=24000
NAMES={
 'father':{'am_michael':.44,'am_onyx':.38,'af_nicole':.18},
 'father_soft':{'am_michael':.27,'am_onyx':.43,'af_nicole':.30},
 'father_dry':{'am_michael':.58,'am_onyx':.42},
 'father_uk':{'bm_george':.63,'bm_daniel':.23,'af_nicole':.14},
 'daughter':{'af_heart':.41,'af_nicole':.37,'af_bella':.22},
 'daughter_soft':{'af_nicole':.59,'af_heart':.29,'af_bella':.12},
 'platform':{'af_sarah':.63,'af_aoede':.37},
}
def load_model():
    opt=ort.SessionOptions()
    opt.inter_op_num_threads=1
    opt.intra_op_num_threads=4
    opt.log_severity_level=3
    session=ort.InferenceSession(str(ROOT/'kokoro-v1.0.onnx'),sess_options=opt,providers=['CPUExecutionProvider'])
    return Kokoro.from_session(session,str(ROOT/'voices-v1.0.bin'))

def voice(engine, style):
    if isinstance(style,str):
        style=NAMES.get(style,{style:1.})
    return sum(float(v)*engine.get_voice_style(k) for k,v in style.items())/sum(style.values())

def output(path,x):
    path.parent.mkdir(exist_ok=True,parents=True)
    with wave.open(str(path),'wb') as f:
        f.setparams((1,2,SR,0,'NONE','not compressed'))
        f.writeframes(np.clip(np.round(x*32767),-32767,32767).astype('<i2').tobytes())

def fade(x,left,right):
    n,m=min(len(x)//2,int(left*SR)),min(len(x)//2,int(right*SR))
    if n>1:x[:n]*=np.sin(np.linspace(0,np.pi/2,n))**2
    if m>1:x[-m:]*=np.cos(np.linspace(0,np.pi/2,m))**2
    return x

def shape(x,points,pad=.08):
    """Linear-phase studio EQ at given frequencies, in decibels."""
    P=round(SR*pad)
    n=len(x)+2*P
    k=1<<(n-1).bit_length()
    f=np.fft.rfftfreq(k,1/SR)
    fp,db=np.array(points).T
    curve=10**(np.interp(np.log1p(f),np.log1p(fp),db)/20)
    return np.fft.irfft(np.fft.rfft(np.pad(x,(P,k-P-len(x))))*curve)[P:P+len(x)]
def room(x,seconds,pre,wet,tail):
    """Quiet, diffuse room reflection without modulation of the dry voice."""
    r=np.random.default_rng(7324)
    n=round(seconds*SR)
    s=np.arange(n)/SR
    kernels=r.normal(size=n)*np.exp(-6.91*s/seconds)*(1-np.exp(-72*s))
    kernels=shape(kernels,[(10,-30),(180,0),(2400,-1),(7200,-14)])
    kernels=kernels/(np.linalg.norm(kernels)+1e-9)
    ir=np.pad(kernels*wet,(round(pre*SR),0))
    for sec,a in ((.013,.35),(.022,-.26),(.037,.37),(.063,.27)):
        ir[round((pre+sec)*SR)]+=a*wet
    ir[0]+=1.
    k=1<<(len(ir)+len(x)-1).bit_length()
    return np.fft.irfft(np.fft.rfft(x,k)*np.fft.rfft(ir,k),k)[:len(x)+int(tail*SR)]

def film(x,fx):
    # Subtle tonal shaping, leaving headroom for the score.
    x=np.asarray(x,dtype=float)
    if fx=='phone':
        x=shape(x,[(10,-85),(110,-42),(255,-5),(670,-1),(1840,3.7),(2740,1.2),(3470,-5),(4210,-30),(7300,-60)])
        x=np.tanh(x*3.)*.49
        x=room(x,.29,.009,.126,.13)
        x+=np.random.default_rng(1837).normal(size=len(x))*.00043
    elif fx=='pa':
        x=shape(x,[(10,-70),(100,-35),(261,-5),(612,2),(1188,-2),(2100,4.3),(3400,-1),(5100,-22),(7000,-42)])
        x=room(np.tanh(x*2.)*.64,2.11,.031,.46,1.36)
        for sec,gain in ((.126,.18),(.218,.061)):
            shift=int(SR*sec)
            x[shift:]+=x[:-shift]*gain
    elif fx=='close':
        x=shape(x,[(10,-64),(41,-20),(85,-1.4),(145,.9),(439,-.45),(1272,.36),(2795,.4),(5600,-1.52),(8100,-1.78),(11700,-.91)])
        x=room(x,.29,.005,.050,.076)
    elif fx!='raw':
        raise ValueError(f'Unknown effect {fx}')
    peak=max(.023,np.max(np.abs(x)))
    return fade(x*(.84/peak),.004,.018)
def speak(engine,cue):
    parts=cue.get('lines',[cue.get('text','')])
    x=[]
    marks=[]
    for val in parts:
        if isinstance(val,(float,int)):
            x.append(np.zeros(max(0,round(val*SR))))
            continue
        c={**cue,**({'text':val} if isinstance(val,str) else val)}
        text=c['text'].replace('’',"'").strip()
        if not text:continue
        style=voice(engine,c.get('voice','father'))
        if 'prosody' in c:
            style=style.copy()
            style[...,128:]=voice(engine,c['prosody'])[...,128:]
        audio,sr=engine.create(text,voice=style,lang=c.get('lang','en-us'),speed=float(c.get('speed',.94)),trim=False,is_phonemes=c.get('phonemes',False))
        assert sr==SR
        z=audio.astype(float)
        assert np.all(np.isfinite(z))
        # Preserve the soft attacks of f,s,h while cutting variable model padding.
        idx=np.flatnonzero(np.abs(z)>max(.0008,np.max(np.abs(z))*.0026))
        if not len(idx):raise RuntimeError('Silent line '+text)
        z=z[max(0,idx[0]-int(SR*.041)):min(len(z),idx[-1]+int(SR*.071))]
        if c.get('pitch',0):
            z=np.interp(np.arange(0,len(z),2**(float(c['pitch'])/12)),np.arange(len(z)),z)
        z=fade(z,.005,.029)
        z*=float(c.get('gain',1.0))
        start=sum(map(len,x))/SR
        marks.append({'text':text,'at':round(start,4),'duration':round(len(z)/SR,4)})
        x.append(z)
    return np.concatenate(x),marks
def main():
    name=Path(sys.argv[1])
    if not name.is_absolute():name=ROOT/name
    conf=json.loads(name.read_text(encoding='utf-8-sig'))
    wanted=set(sys.argv[2:])
    NAMES.update(conf.get('voices',{}))
    path=(ROOT/conf.get('out','takes')).resolve()
    assert path.is_relative_to(ROOT)
    engine=load_model()
    for cue in conf['takes']:
        key=cue['id']
        if wanted and key not in wanted:continue
        assert re.fullmatch(r'[\w-]+',key)
        raw,marks=speak(engine,cue)
        for ix,fx in enumerate(cue.get('effects',['close'])):
            stem=key if not ix else key+'-'+fx
            y=film(raw,fx)
            output(path/(stem+'.wav'),y)
            print(stem,round(len(y)/SR,3),flush=True)
        (path/(key+'.json')).write_text(json.dumps(marks,ensure_ascii=False,indent=2),encoding='utf8')
if __name__=='__main__':main()
