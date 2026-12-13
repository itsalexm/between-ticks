"""Certify the George distribution and the two native movies against the approved cut."""
from publish import *
import numpy as np
from concurrent.futures import ThreadPoolExecutor
def grab(*args):
    return sp.check_output([str(FF),'-hide_banner','-nostdin','-loglevel','error','-xerror',*map(str,args)])
def video_hash(p):
    return grab('-i',p,'-map','0:v','-c','copy','-f','md5','-').decode().strip()
def sampled(p):
    return np.frombuffer(grab('-i',p,'-map','0:a:0','-ar','48000','-ac','1','-f','f32le','-'),dtype='<f4')
def correlation(a,b):
    return round(float(np.dot(a,b)/(np.linalg.norm(a)*np.linalg.norm(b))),5)
def stripped(text):return ' '.join(re.sub(r'<[^>]*>','',text).split())
def native_cc(p):
    actual=grab('-i',p,'-map','0:s','-f','srt','-').decode('utf8').replace('\r','').strip().split('\n\n')
    wanted=make_vtt().strip().split('\n\n')[1:]
    require(len(actual)==len(wanted),'cue count mismatch')
    for i,(a,b) in enumerate(zip(actual,wanted)):
        _,t,words=a.split('\n',2)
        stamp,transcribed=b.split('\n',1)
        require(t.replace(',','.')==stamp and stripped(words)==stripped(transcribed),str((i,t,stamp,words,transcribed)))
    return len(wanted)
def validate(entry):
    source,new,subs=entry
    check_movie(new)
    with new.open('rb') as f:
        top=list(dict(boxes(f,(0,f.seek(0,2)))))
        assert top.index(b'moov')<top.index(b'mdat')
    picture=video_hash(new)
    require(picture==video_hash(source),'changed picture '+str(new))
    a=sampled(new)
    require(len(a)==TOTAL, f'unexpected audio length {len(a)} {new}')
    tests=[(4,15),(18,38),(42,74),(75,99),(100,127),(128,163),(165,169),(169,198),(202,216)]
    similarity=[correlation(a[lo*RATE:hi*RATE],reference[lo*RATE:hi*RATE]) for lo,hi in tests]
    assert min(similarity)>.95,(new.name,similarity)
    detail={'file':new.name,'samples':len(a),'picture':picture,'min_correlation':min(similarity),'unchanged':True,'max_mono':float(np.max(abs(a)))}
    if subs:detail['subtitles']=native_cc(new)
    print(new.name,'validated',flush=True)
    return detail
def verify():
    global reference
    reference=sampled(S/'Narrated.wav')
    require(len(reference)==TOTAL,'bad source')
    results={}
    for name in [*MOVIES,*LIGHT]:
        require(sha(ORIGSITE/name)==sha(SITEOUT/name),'changed original film')
    check=[(SITEOUT/n,SITEOUT/narrated(n),False) for n in [*MOVIES,*LIGHT]]
    check+=[(PORT/n,PORT/narrated(n),False) for n in MOVIES]
    check+=[(ORIG/(n+'.mp4'),OUT/(n.replace('Between Ticks','Between Ticks - George')+'.mp4'),True) for n in ['Between Ticks','Between Ticks - Portrait']]
    with ThreadPoolExecutor(max_workers=2) as pool:
        results['pictures']=list(pool.map(validate,check))
    # Check the self-contained player includes exactly the prepared bitstreams.
    import base64
    packed={}
    with (OUT/'Between Ticks - George.html').open('rb') as file:
        current=None
        for line in file:
            init=re.search(rb'<div hidden id="([^"]+\.(?:jpg|mp4))">',line)
            if init:current=init[1].decode();packed[current]=hashlib.sha256()
            if current and b'application/octet-stream' in line:
                x=line.split(b'application/octet-stream">',1)[1].split(b'</script>',1)[0]
                packed[current].update(base64.b64decode(x,validate=True))
            if current and b'</div>' in line:current=None
    assert len(packed)==6, list(packed)
    for key,h in packed.items():assert sha(PORT/key)==h.hexdigest(),key
    results['offlineAssets']=sorted(packed)
    web=SITEOUT/'index.html'
    text=web.read_text(encoding='utf8')
    assert 'const hasNarration=true' in text and 'let narrated=hasNarration' in text
    assert json.loads(re.search(r'^const voiceCaptions=([^\n]+)',text,re.M).group(1))==make_vtt()
    assert json.loads(re.search(r'^const backupCaptions=([^\n]+)',text,re.M).group(1).rstrip(';'))==(ORIGSITE/'captions.vtt').read_text(encoding='utf8')
    assert 'id="invitation"' not in text and 'Interactive' not in text
    results['distribution']={item.name:sha(item) for item in SITEOUT.iterdir()}
    results['nativeMp3']=sha(OUT/'Between Ticks - George.mp3')
    write(S/'validated.json',json.dumps(results,indent=2))
    print('Site, captions, native movies and offline copy passed',flush=True)
if __name__=='__main__':verify()
