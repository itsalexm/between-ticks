"""Prepare the exact static site plus a private operator brief."""
from pathlib import Path
import json, hashlib, os, zipfile, shutil, subprocess
from release import SITE, TARGET, HERE, OUT, FIN, EXPECTED, sha, PRESS, ensure, BUILD
from finish import FF

def h264(path):
    return subprocess.check_output([str(FF),'-v','error','-nostdin','-i',str(path),'-map','0:v:0','-c:v','copy','-f','md5','-']).decode().strip()

def proof():
    audit=json.loads((HERE/'audit/delivery.json').read_text())
    snd=json.loads((HERE/'audit/delivery-sound.json').read_text())
    ensure(len(audit)==10 and all(x.get('status')==0 and not x.get('unexpected') and x.get('frames')==5184 for x in audit.values()),'incomplete visual proof')
    ensure(len(snd)==8 and all(x['samples']==10368000 for x in snd.values()),'incomplete audio proof')
    ensure(set(p.name for p in TARGET.iterdir())==set(EXPECTED),'site has missing or unexpected files')
    cert=json.loads((BUILD/'proofs.json').read_text())
    prior=HERE/'tests'/'before-cinema'/'as-shipped'
    for f in sorted(EXPECTED):
        ensure(sha(TARGET/f)==sha(SITE/f),'unfinished web build')
        if f.endswith('.mp4'):
            ident=('lite-' if 'lite' in f else 'site-')+f.split('-')[0].split('.')[0]
            ensure(sha(TARGET/f)==cert[ident]['sha256'],'changed video file')
    for base,name in [(prior,FIN+'.mp4'),(prior,FIN+' - Portrait.mp4')]+[(prior/TARGET.name,f) for f in EXPECTED if f.endswith('.mp4')]:
        old=base/name
        new=(OUT if base==prior else TARGET)/name
        ensure(h264(old)==h264(new),'picture bitstream changed in '+name)
        ensure(sha(old)!=sha(new),'soundtrack has not been updated')
        print('Identical picture, updated audio',name,flush=True)
    print('Proof complete',flush=True)

def package():
    proof()
    prompt=OUT/'Claude Handoff.txt'
    shutil.copy2(PRESS/prompt.name,prompt)
    final=OUT/'Between Ticks - Claude Handoff.zip'
    temp=final.with_suffix('.preparing')
    hashes={n:sha(TARGET/n) for n in sorted(EXPECTED)}
    manifest=''.join(h+'  site/'+n+'\n' for n,h in hashes.items())
    with zipfile.ZipFile(temp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as bundle:
        bundle.write(prompt,prompt.name)
        bundle.writestr('SHA256SUMS.txt',manifest)
        for n in hashes:
            bundle.write(TARGET/n,'site/'+n,compress_type=zipfile.ZIP_STORED if n.endswith(('.mp4','.jpg')) else zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(temp) as z:
        ensure(len(z.namelist())==len(hashes)+2 and z.testzip() is None,'corrupt archive')
        ensure(z.read(prompt.name)==prompt.read_bytes() and z.read('SHA256SUMS.txt')==manifest.encode(),'invalid controls')
        for n,h in hashes.items():
            ensure(hashlib.sha256(z.read('site/'+n)).hexdigest()==h,'checksum mismatch '+n)
    os.replace(temp,final)
    print('Validated archive',final.name,final.stat().st_size,sha(final),flush=True)
if __name__=='__main__':package()
