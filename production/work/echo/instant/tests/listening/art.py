from pathlib import Path
import json, subprocess
base=Path(__file__).resolve().parent
instant=base.parents[1]
ff=instant.parent.parent/'package'/'ffmpeg.exe'
data=json.loads((base/'book.json').read_text(encoding='utf-8'))
for i,sec in enumerate(data['sections']):
    subprocess.run([str(ff),'-nostdin','-loglevel','error','-y','-ss',str(sec['shot']),'-i',str(instant/'site'/'wide.mp4'),'-frames:v','1','-q:v','2','-vf','scale=748:-2:flags=lanczos',str(base/('ref-%s.jpg'%i))],check=True)
print("Chapter frames ready")
