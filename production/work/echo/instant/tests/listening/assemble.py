from pathlib import Path
import shutil,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[2]))
from voice.add_voice import one_file
base=Path(__file__).resolve().parent
src=base/'audition'/'site'
stage=base/'phonecheck'
stage.mkdir(exist_ok=True)
for p in src.iterdir():
    if p.suffix!='.mp4' or 'lite' in p.name:
        shutil.copy2(p,stage/p.name.replace('-lite',''))
target=base.parents[1]/'preview'/'voicecheck.html'
one_file(stage,target)
print(target,target.stat().st_size)
