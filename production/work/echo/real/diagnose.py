import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from adults import *
dad=Performer('father','stairs',6)
scene.frame_set(1)
d=dad.body.data
kb=d.shape_keys.key_blocks
for k in kb: print(k.name,k.value)
for n in [52,59,64,68,70]:
 for m in [48,49,50]:
  i=m*208+n
  print(n,m,round(d.vertices[i].co.x/dad.px,2),[round(dad.CY-k.data[i].co.z/dad.px,2) for k in kb])

