import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from thread import *
sky(0x718eaa,.18)
scene.view_settings.exposure=-.95
hand=knit()
hand.location=(.04,.031,0)
dad=glover()
dad.location=(-.072,-.003,.043)
dad.rotation_euler=(.272,-.117,-.024)
light('Window key',(-.181,-.19,.212),0xcbe2fd,2.52,.233,(.01,0,.075))
light('Lamp',(.24,-.016,.089),0xffb65e,1.421,.135,(.027,.06,.035),.346)
light('Sky',(-.1,.086,.226),0xffc76d,4,.162,(-.01,0,.08))
light('Top light',(-.632,-.071,.321),0xff7132,3.69,.063,(0,0,0))
def animate(t,f):
 shot((.012-.118*t,-.541+.08*t,.137-.14*t),(-.004,0,.029),68, .55-.079*t,6.5)
render('gesture',1.5,animate)
