import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from extras import *
sky(0x9cccff,.33)
scene.view_settings.exposure=-1.21
for j in range(4):
 for i in range(2):
  g=fabric(0xb87958)
  r=random.Random(113*j+184*i+51)
  a=smooth(head(Batch('Passenger'),r,not i,False,j==3,g).done())
  a.location=((j-1.5)*.269,0,-.421*i-.154)
  a.rotation_euler=(.009,-.022,(.01 if j%2==0 else -.68)*(1 if i else -1))
light('North',(-.64,-.818,.662),0x99cff4,32,.95,(0,.066,.04))
light('Street light',(.738,-.931,.234),0xffbc7c,17,.726,(0,.013,0))
light('Autumn rim',(-.04,.371,.172),0xffb26a,18.53,.36,(0,.06,0))
def animate(t,f):
 shot((.0,-1.775,-.202),(0,-.02,-.207),52.47,1.755,13.2)
render('passengers',1,animate)
