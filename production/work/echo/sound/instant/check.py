"""Check the delivery, independent of the cached cue renders."""
from stage import *
from gates import GATES
import subprocess,json,re
FF=HERE.parent.parent.parent/'package'/'ffmpeg.exe'

def pcm(path,rate=S,width=3):
    with wave.open(str(path),'rb') as f:
        assert (f.getnchannels(),f.getframerate(),f.getsampwidth())==(2,rate,width)
        x=f.readframes(f.getnframes())
        if width==2:return np.frombuffer(x,dtype='<i2').reshape(-1,2).astype('f')/32767
        data=np.frombuffer(x,dtype='u1').reshape(-1,2,3)
        y=data[...,2].view('i1').astype('i')*65536+data[...,1].astype('i')*256+data[...,0]
        return y.astype('d')/8388607

def validate():
    sidecar=json.loads((HERE/'gates.json').read_text(encoding='utf-8'))
    assert sidecar['masterSampleRate']==S and sidecar['framesPerSecond']==24
    assert {g['id']for g in sidecar['gates']}==set(GATES)
    for gate in sidecar['gates']:
        name=gate['id']
        frame,_,a,b,_=GATES[name]
        hh,mm,ss,ff=map(int,gate['timecode'].split(':'))
        assert gate['frame']==frame==(hh*3600+mm*60+ss)*24+ff
        assert abs(gate['mediaSeconds']-frame/24)<1.e-8
        assert gate['masterSample']==frame*(S//24)
        assert gate['stationarySeconds']==[a,b]
        assert gate['loop']=='hold-'+name+'.wav'
    vtt=(HERE/'atmosphere.vtt').read_text(encoding='utf-8').strip().split('\n\n')
    assert vtt[0]=='WEBVTT'
    def stamp(st):
        assert re.fullmatch(r'\d\d:\d\d:\d\d\.\d\d\d',st)
        h,m,s=map(float,st.split(':'))
        return 3600*h+60*m+s
    last=total=0
    for section in vtt[1:]:
        stamps,label=section.splitlines()
        a,b=map(stamp,stamps.split(' --> '))
        assert last<=a<b<=216 and b-a>=1.2
        assert len(label)<=36 and label.startswith('[') and label.endswith(']')
        assert len(label)/(b-a)<17
        assert not any(a<=g['mediaSeconds']<=b for g in sidecar['gates'])
        last=b
        total+=b-a
    print('Gate metadata and %s VTT cues checked, %.1f%% caption coverage'%(len(vtt)-1,total*100/216))
    master=pcm(HERE/'instant.wav')
    assert master.shape==(S*216,2)
    assert np.max(abs(master))<=.799
    stems=pcm(HERE/'music.wav')
    stems+=pcm(HERE/'effects.wav')
    residual=np.max(abs(master-stems))
    assert residual<.01/8388607,residual
    del stems
    print('Aligned stems, residual %.3f LSB'%(residual*8388607))
    for name,(frame,*_) in GATES.items():
        loop=pcm(HERE/('hold-'+name+'.wav'),S//2,2)
        assert loop.shape==(S*4,2)
        i=frame*(S//24)
        window=np.arange(-1200,960,2)
        diff=np.max(abs(loop[(window//2)%len(loop)]-master[i+window]))
        assert diff<.55/32767,(name,diff)
        assert np.max(abs(loop))<.26
        assert np.max(abs(loop[0]-loop[-1]))<.0039
        print('%-9s frame %4d, loop start and end match the scene, %.2f LSB'%(name,frame,32767*diff))
    for name in ('first','second'):
        tap=pcm(HERE/('tap-'+name+'.wav'),S,2)
        assert .238<np.max(abs(tap))<.795
        assert abs(tap[:2]).max()<.0002 and abs(tap[-1]).max()<.0002
    encoded=HERE/'instant.m4a'
    data=encoded.read_bytes()
    def read(where):return int.from_bytes(data[where:where+4],'big')
    mo,tr,ed=(data.index(tag)for tag in (b'mvhd',b'tkhd',b'elst'))
    assert read(mo+16)==1000
    assert read(mo+20)==read(tr+24)==read(ed+12)==216000
    cmd=[str(FF),'-hide_banner','-loglevel','error','-i',str(encoded),'-f','f32le','-']
    decoded=np.frombuffer(subprocess.check_output(cmd),dtype='<f').reshape(-1,2)
    assert decoded.shape==master.shape,decoded.shape
    for name,(frame,*_) in GATES.items():
        i=frame*(S//24)
        err=np.std(master[i-2048:i+2048]-decoded[i-2048:i+2048])
        assert err<.004,(name,err)
    assert abs(decoded[sec(200.54):sec(201.34)]).max()<.0005
    print('AAC decodes to exactly %d stereo samples at 48 kHz'%len(decoded))
    del decoded
    result=subprocess.run([str(FF),'-hide_banner','-nostats','-i',str(encoded),'-af','ebur128=peak=true:framelog=verbose','-f','null','-'],capture_output=True,text=True,check=True)
    print(result.stderr.rsplit('Summary:',1)[-1].strip())

if __name__=='__main__':validate()
