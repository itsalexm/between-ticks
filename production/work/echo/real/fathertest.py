"""Preview only. Assemble the running or standing rig under soft station light."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
from father import *
from adults import Performer
sky(0x839ccc,.57)
scene.view_settings.exposure=-.461
scene.render.motion_blur_shutter=.32
standing='miss' in argv
seconds=8 if standing else 5.5
dad=Performer('father','stairs',seconds)
character=(missed if standing else runner)(dad.lead)
if 'check' in argv:
 sole=[v.co.copy() for v in next(o for o in character.children if o.name.startswith('Leather lace-up')).data.vertices if v.co.z<-.049]
 minimum=[];maximum=[];air=[]
 for j in range(0,1321,2):
  t=j/240
  pelvis,ankles,a,final=locomotion(t)
  for s,(p,roll,yaw) in ankles.items():
   m=Euler((roll,0,yaw)).to_matrix()
   d=min(v.z-max(0,ceil(v.y/.32))*.166 for v in (p+m@q for q in sole))
   minimum.append((d,t,s))
   root=pelvis+V((s*.093,s*.093*.074*cos(a-.237),.008*s*sin(a+.147)))
   maximum.append(((root-p).length,t,s))
 print('SOLE HEIGHT',min(minimum),'LEG REACH',max(maximum),flush=True)
 for n in range(22):
  rng=lambda info:touchdown(n)<=info[1]<touchdown(n+1)
  print(n,min(filter(rng,minimum)), max(filter(rng,maximum)),flush=True)
stone=aged('Slate',0x536172,.34,.29,3,.002,.249)
wall=mat('Dark station',0x475165,.54)
milky=mat('Edge',0xffba67,.24,.73,1.85)
b=Batch('Steps')
b.box(stone,0,0,-.175,24,24,.35)
if not standing:
 for i in range(1,25):
  b.box(stone,0,(i-.5)*TREAD,i*RISE/2,7,TREAD,i*RISE)
  b.box(brass,0,(i-1)*TREAD,i*RISE-.016,7,.009,.032)
  b.box(milky,0,(i-1)*TREAD+.033,i*RISE+.0003,7,.016,.0004)
b.box(wall,0,8.57,2,14,.26,14)
b.done(.0031,2)
for y in (-1.6,2.65,6.4):
 z=max(y*RISE/TREAD,0)
 light('Skylight',(-2.41,y-2.11,z+4.173),0xaccffe,181,3.38,(0,y,z+1.52),1.357)
 light('Key',(1.536,y-1.43,z+2.849),0xffba7a,121,1.442,(0,y,z+1.43))
 light('Rim',(-.91,y+.848,z+2.649),0xff9943,166,.98,(0,y,z+1.458))
def cameraTest(t,f):
 h=pause(t)[0] if standing else locomotion(t)[0]
 if 'side' in argv:
  eye=(3.875,h.y-.561,h.z-.062)
  shot(eye,h,41.3,3.899,7)
 elif 'coat' in argv:
  p=(0,h.y-.11,h.z+.379)
  shot((.373,h.y-2.343,h.z+.393),p,64,2.197,8.1)
 else:
  shot((.326,h.y-4.56,h.z-.251),h,48,4.453,6.8)
render('fathermiss' if standing else 'father',seconds,cameraTest)
