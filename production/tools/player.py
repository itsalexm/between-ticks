"""Rebuild the narrated player shell locally from the film source.
The optional media directory is a separate release containing the eight MP4s.
No rendering, voice generation, installation or hosting is performed.
"""
from pathlib import Path
import argparse, hashlib, json, shutil, sys, subprocess, os
base=Path(__file__).resolve().parents[1]
i=base/'work/echo/instant'
out=base/'out/site'
reference=base/'delivery'
a=argparse.ArgumentParser(description=__doc__)
a.add_argument('--media',type=Path,help='Optional existing George release site directory')
a.add_argument('--check',action='store_true',help='Require exact matches to the original George release')
opts=a.parse_args()
sys.dont_write_bytecode=True
sys.path[:0]=[str(i),str(i/'tests/listening')]
from publish import make_vtt,player_page
hashes=json.loads((reference/'release.json').read_text())
subprocess.run(['node',i/'build.cjs'],cwd=base,check=True)
stage=i/'site'
out.mkdir(exist_ok=True,parents=True)
voice=make_vtt()
rendered=player_page(stage/'index.html',voice)
(out/'index.html').write_text(rendered,encoding='utf8',newline='\n')
(out/'captions-voice.vtt').write_text(voice,encoding='utf8',newline='\n')
for f in ('opening.jpg','opening-p.jpg','share.jpg','captions.vtt'):shutil.copyfile(stage/f,out/f)
for f in ('strip-wide.jpg','strip-phone.jpg','credits.txt'):shutil.copyfile(reference/f,out/f)
proof=[]
for name,signature in hashes.items():
    p=out/name
    if name.endswith('.mp4'):
        if not opts.media:continue
        source=(opts.media/name).resolve()
        if not source.is_file():raise FileNotFoundError(source)
        if source!=p.resolve():shutil.copyfile(source,p)
    with p.open('rb') as f:actual=hashlib.file_digest(f,'sha256').hexdigest()
    if actual!=signature:
        print('Changed relative to original release',name)
        if opts.check:raise SystemExit('Release check failed for '+name)
    proof.append(name)
print('Built',len(proof),'files in',out)
if opts.check:print('All compared files match the approved release, byte for byte.')
if not opts.media:print('Player shell only. Pass --media /path/to/site to include the eight existing MP4s.')
