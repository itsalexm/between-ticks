"""Goodbye • one continuous dolly on the platform, +Y facing the train."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from shop import *
from extras import makeExtra
from steel import brass,rail,iron,tungsten,milk,railpaint,seam,lamp,fog
from departure_cast import platformDad,daughter,guardian
import departure_car as unit

sky(0x406582,.102)
scene.view_settings.exposure=-1.276
scene.render.motion_blur_shutter=.428
scene.cycles.sample_clamp_indirect=5.71
scene.cycles.transparent_max_bounces=7
scene.cycles.volume_bounces=0
scene.cycles.max_bounces=5
camData.dof.aperture_ratio=1.324
camData.dof.aperture_blades=11
random.seed(7419)
car=empty('The night train')
dad=platformDad()
girl=daughter(car)
leaves=unit.coach(car)

def passengers():
 # Her companion stays just behind her shoulder and looks down.
 guardian(car)
 for i,(x,y,a,k) in enumerate([
   (-.682,.917,2.36,'wait'),(-1.393,.812,-.466,'phone'),
   (-1.196,1.916,1.119,'wait'),(1.843,1.771,-1.348,'phone'),
   (1.121,2.015,1.98,'wait'),(-.596,1.863,2.433,'wait'),
   (1.534,.684,1.24,'wait'),(-1.743,1.415,-1.131,'wait')]):
  makeExtra(x,y,0,a,k,timer=12,scale=.959+.034*sin(i*3.7),baggage=i==3,
    parent=car,seed=235+i,turn=(1.217+i*.677,.473 if i%2 else -.691))
 # People, pockets of light and alternating seat backs crossing the lens
 # between the doors as the train gathers speed.
 for i in range(20):
  x=-2.29-i*.528
  kind=['wait','seat','wait','phone','seat'][i%5]
  makeExtra(x,.616+.478*(i%3) if kind!='seat' else 2.149,.01,
      1.5*sin(i*6.61),kind,timer=12,scale=.968+.057*cos(i*3.7),baggage=False,
      parent=car,seed=273+i,turn=(6.671+i*.161,.512 if i%3 else -.496))
 # Commuters passing behind his position, glimpsed beside the door.
 for x,y,sgn,q in [(-1.802,-.721,1,2.542),(1.35,-.813,-1,3.061),
                   (-3.078,-1.343,1,1.792),(3.625,-.713,-1,2.933)]:
  makeExtra(x,y,-.02,q*sgn,'wait',timer=12,scale=.974,turn=(4.653,-sgn*.663))
 for i,x in enumerate([.212,-11.437,-13.113]):
  makeExtra(x,-1.847-i*.023,-.021,1.571,'walk',timer=12,speed=1.163,
   baggage=i%2==0,scale=.919+.073*i,turn=(6.131,-.444))
 # Further back through the car, opposing flows cross behind the seats.
 for i,(x,v) in enumerate([(-.188,-.878),(-2.811,1.066),(6.498,-1.261),
     (-8.836,1.239),(-12.284,1.419),(10.828,-1.079)]):
  makeExtra(x,4.79 if v<0 else 6.318,0,-pi/2 if v<0 else pi/2,'walk',timer=12,
   speed=abs(v),phase0=.29*i,scale=.955+.056*sin(i*2.06),baggage=i in (1,4),
   turn=(2.996+i*.7,.304))
passengers()

def practical(parent,name,p,c,power,size,target,h=0):
 o=light(name,p,c,power,size,target,h)
 if parent:mount(o,parent)
 return o

def practicals():
 cold=[]
 for x in [0,-3.28,-6.62,-10.21,2.77]:
  cold.append(practical(car,'A pool of amber',(x,2.241,2.196),0xffb368,37,2.174,(x,1.687,.423),.396))
  cold.append(practical(car,'Frosted panel',(x,2.684,1.571),0xffb054,69,1.78,(x,-.705,1.426),1.174))
  cold.append(practical(car,'Downlight',(x,.597,2.219),0xffd491,7,1.92,(x,.861,.311),.215))
 practical(car,'Back of the curls',(.123,1.115,1.342),0xffad58,14.75,.173,(.323,.478,1.192),.284)
 practical(car,'The right sleeve',(.807,.187,1.911),0xffd28a,1.04,.288,(.234,.41,1.145),.531)
 practical(car,'Borrowed light on the star',(-.159,.018,1.266),0xffd7a9,2.67,.213,(.232,.278,1.24),.287)
 practical(car,'The edges of the mitten',(.06,.424,1.31),0xffa43d,3.671,.104,(.222,.274,1.206),.267)
 practical(None,'Thin amber seam along his fingers',(.186,-.361,1.684),0xffab56,13,.064,(-.181,-.771,1.512),.473)
 practical(None,'Air on the platform',(-1.632,-2.645,3.041),0x85bdf3,21,1.133,(-.401,-.838,1.59),1.474)
 practical(None,'Thin edge on the wool',(-.091,-.317,2.216),0xffa052,21,.331,(-.465,-1.026,1.512),.712)
 practical(None,'Cold glass',(2.719,-3.317,2.688),0x63c4ec,36,1.744,(.22,-.129,1.519),1.157)
 for x in [-4,1.716,5.538]:
  practical(None,'Platform lamps',(x,-2.184,3.421),0xffba69,27,.667,(x,-.501,.32))
 return [(o.data,o.data.energy) for o in cold]

lights=practicals()
unit.platform()

def run(t):
 # A slight take-up of slack, then sustained acceleration.
 u=max(t-8.18,0.)
 return .469*u*u+.073*u*u*u

def act(t,fr):
 travel=run(t)
 car.location=(travel,0.,.0022*sin(t*3.27)+.0036*sin(t*7.461)*sm(8.18,9.74,t))
 key(car,'location',f=fr)
 unit.shut(t,fr,leaves,lights)
 lean=sm(-.778,5.471,t)
 lock=sm(5.016,8.447,t)
 release=sm(8.59,12.66,t)
 chase=sm(8.261,11.773,t)
 # Maintain the look along the line between his glove and her mitten.
 # When the wheels turn we can follow her for a moment, then let her go.
 eye=V((-.524+.581*lean+.184*lock+1.269*chase,-3.863+.485*lean+.144*lock+.345*release,
         1.535-.091*lean-.081*lock+.079*release))
 drag=sat((travel-1.50)/3.03)
 pan=min(travel,1.5)+3.03*(drag-drag**3+.5*drag**4)
 target=V((-.056+.119*lean+.043*lock+pan*.662+.394*chase,
           .094,1.419-.05*lean-.071*lock+.074*chase))
 lens=46.3+8.39*lean+4.13*lock+2.56*release
 near=(V((-.133,-.743,1.511))-eye).length
 far=(V((.279+min(2.17,travel),.302,1.246))-eye).length
 focus=lerp(near,far,sm(1.664,3.045,t))
 focus=lerp(focus,(target-eye).length-.013,.918*sm(5.398,7.141,t))
 shot(eye,target,lens,focus,2.165-.491*lean+.329*lock)

render('goodbye',12,act)
