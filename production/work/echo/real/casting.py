import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from extras import *
from steel import railpaint
box(railpaint,0,0,-.11,40,20,.22)
light('Film',(-3,-1,4),0xffbf7e,387,3,(0,0,1))
light('Backlight',(1,3,3),0x9ccaff,645,4,(0,0,1))
makeExtra(-1.39,0,0,.22,'phone',seed=354)
makeExtra(-.26,.76,0,.68,'wait',baggage=True)
makeExtra(.216,.87,0,2.83,'wait',scale=.69,baggage=False)
makeExtra(.52,1.119,0,.41,'walk',baggage=True)
makeExtra(1.777,-.19,0,-1.112,'walk')
def go(t,fr):
 shot((.116,-5.32,1.021),(0,.04,.96),53,5.53,5.1)
render('casting',6,go)
