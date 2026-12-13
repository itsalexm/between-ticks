import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from june import *
sky(0x78909a,.39)
scene.view_settings.exposure=-.641
girl,eyes=sculpt()
light('Warm side',(-.188,.042,.251),0xff802a,4,.11,(0,.001,0))
light('Platform glow',(.189,-.162,.096),0xffb072,1.73,.127,(0,.02,.02))
light('Soft box',(-.42,-.17,.243),0x9bd7f3,2.23,.302,(0,.02,0))
light('Rim',(.18,.176,.093),0xffba71,3,.09,(0,0,0))
def act(t,f):
 girl.rotation_euler=(.019*sin(t*2),.054*sin(2+.19*t),.194*sin(t*4.88))
 key(girl,'rotation_euler',f=f)
 blink(eyes,t,f,[.5])
 shot((0,-.571,.016),(0,0,-.009),53.4,.58,5.9)
render('portrait',1.5,act)
