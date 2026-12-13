"""Set up the optional local render toolchain. No downloads or system changes."""
import os, sys, argparse, hashlib, shutil, subprocess
from pathlib import Path
home=Path(__file__).resolve().parents[1]
echo=home/'work/echo'
def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def setup_ffmpeg(s):
    f=shutil.which(s)
    if not f:raise SystemExit('Install FFmpeg or pass --ffmpeg with its absolute path.')
    src=Path(f).resolve()
    target=home/'work/package/ffmpeg.exe'
    target.parent.mkdir(exist_ok=True,parents=True)
    if target.is_symlink() and target.resolve()!=src:raise SystemExit('Existing FFmpeg link points elsewhere.')
    if not target.exists():
        if os.name=='nt':shutil.copy2(src,target)
        else:target.symlink_to(src)
    result=subprocess.run([target,'-version'],capture_output=True,text=True,check=True)
    print(result.stdout.splitlines()[0])
def overlay(folder):
    folder=folder.resolve()
    table=(folder/'SHA256SUMS.txt').read_text(encoding='utf8')
    jobs=[]
    for row in table.splitlines():
        h,k=row.split('  ',1)
        if not k.startswith('media/work/echo/'):continue
        x=Path(k)
        if x.is_absolute() or '..' in x.parts or x.suffix.lower() not in ('.jpg','.tif','.png','.wav','.mp3','.m4a'):
            raise ValueError('Unexpected media path '+k)
        src=folder/x
        dst=home/Path(*x.parts[1:])
        if not src.resolve().is_relative_to(folder/'media') or not dst.resolve().is_relative_to(echo):
            raise ValueError('Path outside the project')
        if not src.is_file() or digest(src)!=h:raise ValueError('Damaged media '+k)
        if dst.exists() and digest(dst)!=h:raise FileExistsError('Different local media already exists at '+str(dst))
        if not dst.exists():jobs.append((src,dst))
    size=sum(a.stat().st_size for a,b in jobs)
    if shutil.disk_usage(home).free<size:raise OSError('Not enough space to restore studio media.')
    for a,b in jobs:
        b.parent.mkdir(parents=True,exist_ok=True)
        with a.open('rb') as i,b.open('xb') as o:shutil.copyfileobj(i,o)
    print('Restored',len(jobs),'new media files.')
if __name__=='__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--studio',type=Path,help='Optional directory of authorized private production inputs')
    args.add_argument('--ffmpeg',help='FFmpeg executable. The program is linked locally on macOS.')
    args.add_argument('--check-scenes',action='store_true')
    a=args.parse_args()
    if a.ffmpeg:setup_ffmpeg(a.ffmpeg)
    for d in ('review','instant/renders','instant/preview','instant/cut','instant/site','instant/portable'):
        (echo/d).mkdir(parents=True,exist_ok=True)
    if a.studio:overlay(a.studio)
    if a.check_scenes:
        blender=os.environ.get('BLENDER') or shutil.which('blender') or '/Applications/Blender.app/Contents/MacOS/Blender'
        subprocess.run([blender,'--background','--factory-startup','--disable-autoexec','--python-exit-code','2','--python',str(home/'tools/check_scenes.py')],check=True)
    print('Ready. Use node tools/check.cjs to check the source.')
