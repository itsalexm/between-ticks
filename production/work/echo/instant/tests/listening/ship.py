"""Verify the clean public payload, then zip only the public site and operator files."""
from publish import *
import http.client
def preflight():
    c=http.client.HTTPConnection('127.0.0.1',5526,timeout=15)
    for p in SITEOUT.iterdir():
        typ={'.mp4':'video/mp4','.txt':'text/plain','.vtt':'text/vtt','.jpg':'image/jpeg','.html':'text/html'}[p.suffix]
        c.request('HEAD','/'+p.name)
        h=c.getresponse()
        h.read()
        assert h.status==200 and int(h.getheader('Content-Length'))==p.stat().st_size
        assert h.getheader('Content-Type').startswith(typ),p
        if p.suffix=='.mp4':
            for offset in [0,p.stat().st_size//2,p.stat().st_size-1024]:
                c.request('GET','/'+p.name,headers={'Range':f'bytes={offset}-{offset+1023}'})
                h=c.getresponse()
                assert h.status==206 and h.getheader('Content-Range')==f'bytes {offset}-{offset+1023}/{p.stat().st_size}'
                with p.open('rb') as src:
                    src.seek(offset)
                    assert h.read()==src.read(1024)
            c.request('GET','/'+p.name,headers={'Range':'bytes=999999999-'})
            h=c.getresponse();h.read()
            assert h.status==416
    c.close()
    print('HTTP files and ranges passed',flush=True)
def package():
    validated=json.loads((S/'validated.json').read_text())
    assert len(validated['pictures'])==8 and all(x['unchanged'] for x in validated['pictures'])
    expected=set(SITE)|{'captions-voice.vtt'}|{narrated(n) for n in [*MOVIES,*LIGHT]}
    assert set(p.name for p in SITEOUT.iterdir())==expected
    hashes={n:sha(SITEOUT/n) for n in sorted(expected)}
    assert hashes==validated['distribution']
    assert all((SITEOUT/n).stat().st_size<100000000 for n in hashes)
    prompt='Claude Handoff.txt'
    write(OUT/prompt,(D/'hosting.txt').read_text(encoding='utf8').rstrip()+'\n')
    checksum='SHA256SUMS.txt'
    write(OUT/checksum,''.join(h+'  site/'+n+'\n' for n,h in hashes.items()))
    checksums={n:sha(OUT/n) for n in [prompt,checksum]}
    checksums.update({'site/'+n:h for n,h in hashes.items()})
    dest=OUT/'Between Ticks - George - Claude Handoff.zip'
    temp=TEMP/'handoff.preparing'
    with zipfile.ZipFile(temp,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as bundle:
        for n,h in checksums.items():
            bundle.write(OUT/n,n,compress_type=zipfile.ZIP_STORED if n.endswith(('.mp4','.jpg')) else zipfile.ZIP_DEFLATED)
    with zipfile.ZipFile(temp) as bundle:
        assert set(bundle.namelist())==set(checksums)
        assert bundle.testzip() is None
        for n,h in checksums.items():
            assert hashlib.sha256(bundle.read(n)).hexdigest()==h,n
    os.replace(temp,dest)
    write(S/'receipt.json',json.dumps(dict(webfiles=len(hashes),filename=dest.name,bytes=dest.stat().st_size,sha256=sha(dest)),indent=2))
    print((S/'receipt.json').read_text(),flush=True)
if __name__=='__main__':
    preflight()
    package()
