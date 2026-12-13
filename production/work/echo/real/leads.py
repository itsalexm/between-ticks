import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from adults import *
sky(0x314459,.462)
scene.view_settings.exposure=-1.394
mother=Performer('mother','door',6)
dad=Performer('father','stairs',6)
for x,actor in [(-.132,mother),(.132,dad)]:
 actor.lead.location=(x,0,0)
light('North',(-.427,-.361,.39),0x99cff4,11,.42,(0,.066,.04))
light('Street light',(.38,-.37,.231),0xffbc72,9.72,.245,(0,.013,0))
light('Autumn rim',(-.04,.371,.172),0xffb26a,14.87,.21,(0,.06,0))
light('Eyes',(-.024,-.327,.067),0xfdb683,2.83,.191,(-.11,.051,.014))
def animate(t,k):
 for i,actor in enumerate([mother,dad]):
  actor.lead.rotation_euler=(.035*sin(t*1.524),.056*sin(t*2.371),.69*sin(t*1.41))
  key(actor.lead,'rotation_euler',f=k)
 shot((0,-.79,.016),(0,0,-.011),51.1,.81,8.8)
render('leads',6,animate)
