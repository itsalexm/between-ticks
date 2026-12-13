"""Side lanes in the stairwell. The two center lanes are left open for the leads."""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from extras import *
from thread import tube
from math import floor,ceil

RUN=.32
RISE=.166
# World X, starting tread, direction (+1 down), steps per second, fractional
# first step, height, gender, overcoat, scarf, occupied hand, age, turn cue.
CAST=[
 (-1.865,19, 1,2.188,.163,.961,'F',0xb5682d,0xe1c7a6,'tote',False,1.55),
 (-2.919, 7,-1,1.836,.817,1.037,'M',0x555d62,0x993623,'free',False,3.67),
 (-4.093,22, 1,1.954,.372,.931,'F',0x657051,0xb69b7b,'free',False,3.16),
 (-4.133,13, 1,1.733,.717,.975,'M',0x584936,0x776446,'umbrella',True,1.17),
 ( 1.882,10,-1,1.872,.595,1.02,'M',0x686151,0x943f28,'free',False,3.02),
 ( 2.955,21, 1,2.092,.474,.954,'F',0x7c2b27,0xcd9263,'parcel',False,1.11),
 ( 4.176, 5,-1,2.248,.888,1.025,'M',0x434143,0xa57943,'free',False,1.87),
 ( 1.953, 3,-1,1.599,.211,.939,'F',0x1f4741,0xdebe87,'tote',True,2.67)
]

def _pose(person,t):
 x0,k0,d,freq,phase,h=person[:6]
 # Time stays monotone as each person shifts weight at a different rate.
 f=phase+t*freq+.031*sin(t*3.17+x0*2.2)+.061*sin(t*1.57+phase*7.)
 j=floor(f);u=f-j;a=pi*f
 def stripe(step):
  return x0+.057*sin(.361*step+x0)+.022*sin(.654*step+phase*3)
 def tread(step):return k0-d*step
 def ground(step):return max(0,min(24,tread(step)))*RISE
 def footpoint(step):
  k=tread(step)
  # Fit the entire footprint within the stair nosings and risers.
  return (k-.5)*RUN+(.052 if d>0 else .065)*d*h+.003*sin(2.54*step+x0)
 def ankle(s):
  i=j if s==(1 if j%2 else -1) else j-1
  p=f-i
  if d>0:
   # Toe rolls under load. The heel clears the nosing, then the ankle
   # reaches toward the next step before taking the body's weight.
   roll=.097*(1-sm(0,.245,p))+.667*sm(.573,1.164,p)*(1-sm(1.314,1.884,p))+.097*sm(1.818,2,p)
   progress=sm(.942,1.783,p)
   z=ground(i)-RISE*(sm(1.187,1.637,p)+sm(1.621,1.995,p))
   z+=.049*max(0,sin(pi*sat((p-.921)/1.079)))**1.58
  else:
   # Rising foot lifts first. Forward travel begins only once the toe
   # has cleared the vertical face of the next tread.
   roll=.087*(1-sm(0,.243,p))+.566*sm(.617,1.103,p)*(1-sm(1.227,1.807,p))+.087*sm(1.737,2,p)
   progress=sm(1.224,1.992,p)
   z=ground(i)+RISE*(sm(.944,1.237,p)+sm(1.249,1.558,p))
   z+=.06*max(0,sin(pi*sat((p-.946)/1.054)))**1.45
  arc=sin(pi*progress)
  yaw=s*(.058+.031*arc+.019*cos(1.863*i))
  x=lerp(stripe(i),stripe(i+2),progress)+d*s*(.089+.022*arc+.006*sin(i*3.74))*h
  pivot=lerp(footpoint(i),footpoint(i+2),progress)-d*.187*h
  y=pivot+(.187*cos(roll)-.082*sin(roll))*d*h*cos(yaw)
  z+=h*(.187*sin(roll)+.082*cos(roll))+.001
  return V((x,y,z)),roll,yaw
 q=lerp(ground(j),ground(j+1),u)
 feet={s:ankle(s) for s in [-1,1]}
 y=lerp(footpoint(j),footpoint(j+1),u)+.129*d
 base=V((stripe(f),y,q))
 if d==1:
  z=.961-.017*sin(2*a)-.009*cos(2*a)
 else:
  z=.992-RISE/h-.022*sin(2*a-.35)
 hip=V((.026*sin(a+.42)+.008*sin(3.32*t+x0),0,z))
 return base,hip,a,feet

def _tote(b,cloth):
 stack(b,cloth,[(-.423,.039,.117),(-.414,.073,.149),(-.37,.077,.162),(-.132,.074,.164,0,.01,.034),(-.108,.057,.143)],18,.045)
 for s in [-1,1]:
  tube(b,hide,[((.041*s,-.116,-.135),.009),((.033*s,-.059,-.036),.008),((.01*s,-.022,.012),.009),((.01*s,.025,.012),.009),((.033*s,.074,-.04),.008),((.04*s,.116,-.134),.008)],6)
 return b
def _walker(person,seed,duration):
 x0,k0,d,freq,phase,h,gender,coat,wrap,prop,old,cue=person
 r=random.Random(seed)
 female=gender=='F'
 w=r.uniform(.93,1.015)
 base=empty('Steps • '+prop)
 base.scale=(h,h,h)
 base.rotation_euler.z=0 if d==1 else pi
 def part(batch):
  return mount(smooth(batch.done()),base)
 m=fabric(coat);scarf=fabric(wrap)
 slacks=fabric(r.choice([0x38302a,0x282c30,0x2f343c,0x47403e,0x1f1d1c]))
 hat=scarf if seed in (971,975) else None
 face=part(head(Batch('Over the stairs'),r,female,False,old,scarf,hat))
 body=part(cutcoat(Batch('Winter layers'),r,m,w,scarf,female,'walk',seed in (973,977)))
 # Waist and jacket hem follow the forward thigh. This is light enough
 # to keep each actor independent without a simulation cache.
 hem=body.shape_key_add(name='Rest')
 folds={}
 for s in [-1,1]:
  fold=body.shape_key_add(name='Thigh lift',from_mix=False)
  for j,v in enumerate(hem.data):
   x,y,z=v.co
   if z>.184:continue
   front=sm(.095,-.097,y)*sm(.181,-.096,z)
   side=sm(-.116,.095,x*s)
   fold.data[j].co=(x+.019*s*side*front,y-.136*front*side,z+.139*front*side)
  folds[s]=fold
 shoes={};limbs={};shoe=r.choice([hide,umbra,umbra])
 for s in [-1,1]:
  shoes[s]=part(boot(Batch('Step'),shoe))
  for arm in [False,True]:
   pair=[]
   for upper in [True,False]:
    b=Batch('Walking coat' if arm else 'Trousers')
    L=anatomy(b,m if arm else slacks,upper,arm)
    obj=part(b)
    obj.rotation_mode='YXZ';pair.append((obj,L))
   limbs[s,arm]=pair
 if prop=='tote':
  bag=part(_tote(Batch('Market bag'),fabric(0x4e341f if not old else 0x9c7a56)))
 if prop=='umbrella':
  b=Batch('Folded umbrella')
  stack(b,fabric(0x2d3f36),[(-.636,.017,.017),(-.461,.041,.044,0,0,.081),(-.193,.05,.05,0,0,.137),(-.113,.074,.072,0,0,.121),(-.102,.044,.046)],18,.093)
  b.cylinder(brass,(0,0,-.714),(0,0,-.592),.008)
  b.cylinder(hide,(0,0,.01),(0,0,-.114),.014)
  b.cylinder(hide,(0,0,-.205),(0,0,-.187),.054,14)
  tube(b,hide,[((0,.042-.042*cos(j*pi/9),.011+.042*sin(j*pi/9)),.012) for j in range(10)],8)
  umbrella=part(b)
 if prop=='parcel':
  b=Batch('Paper bundle')
  b.box(fabric(0xad9372),0,0,0,.352,.176,.212)
  b.box(hide,0,0,0,.011,.178,.215)
  b.box(hide,0,0,0,.353,.177,.012)
  package=mount(b.done(.007),base)
 yaw=r.uniform(-.144,.182)
 turn=r.choice([-.24,.282,.326,-.335])
 for fr in range(-1,round(24*duration)+4):
  t=(fr-1)/24
  root,hip,a,poses=_pose(person,t)
  base.location=root
  key(base,'location',f=fr)
  body.location=hip
  lean=.116 if d>0 else .219
  body.rotation_euler=(lean+.018*cos(2*a-.44),.038*sin(a+.35),-.085*cos(a+.316))
  key(body,'location','rotation_euler',f=fr)
  rot=body.rotation_euler.to_matrix()
  glance=sm(cue,cue+.69,t)-sm(cue+1.13,cue+1.71,t)
  face.location=hip+rot@V((0,-.012,.519))
  face.rotation_euler=(.173*d+.052+.028*cos(2*a-.71)-glance*.096,.016*cos(a+.12),yaw+.032*sin(a+.24)+turn*glance)
  key(face,'location','rotation_euler',f=fr)
  if prop=='parcel':
   package.location=hip+rot@V((0,-.292,.214))
   package.rotation_euler=body.rotation_euler
   key(package,'location','rotation_euler',f=fr)
  for s in [-1,1]:
   foot,pitch,heading=poses[s]
   delta=foot-root
   ankle=V((d*delta.x,d*delta.y,delta.z))/h
   shoes[s].location=ankle;shoes[s].rotation_euler=(pitch,0,heading)
   key(shoes[s],'location','rotation_euler',f=fr)
   upper,lower=limbs[s,False]
   joint=hip+V((.093*s,.006*s*cos(a),0))
   knee=bend(joint,ankle,.451,.442,(.119*s,-1,.011))
   direction=rot.transposed()@(knee-joint)
   folds[s].value=.093+.907*sm(.079,1.35,atan2(-direction.y,-direction.z))
   key(folds[s],'value',f=fr)
   setBone(upper,joint,knee,fr);setBone(lower,knee,ankle,fr)
   shoulder=hip+rot@V((.183*w*s,-.009,.436))
   power=s*cos(a+.521)
   pole=(.29*s,.86,-.32)
   if prop=='tote' and s<0:
    wrist=hip+V((-.281,-.014+.049*power,-.137))
    bag.location=wrist+V((-.014,.014,-.088))
    bag.rotation_euler=(.098*sin(a+.307),.041+.031*sin(3*t),.047*sin(a-.34))
    key(bag,'location','rotation_euler',f=fr)
   elif prop=='umbrella' and s>0:
    wrist=hip+V((.275,-.156+.037*power,-.057))
    umbrella.location=wrist+V((.018,-.081,-.044))
    umbrella.rotation_euler=(-.161+.123*sin(a-.25),-.088,.079*sin(a))
    key(umbrella,'location','rotation_euler',f=fr)
   elif prop=='parcel':
    wrist=hip+rot@V((s*.206,-.216,.123))
    pole=(s*.509,.17,-1)
   else:
    wrist=hip+V((s*(.239+.026*sin(a+.13)),.188*power-.121,-.117+.088*power*power-.053*power))
   upper,lower=limbs[s,True]
   elbow=bend(shoulder,wrist,.318,.294,pole)
   setBone(upper,shoulder,elbow,fr);setBone(lower,elbow,wrist,fr)

def movingCrowd(duration=5.5):
 for i,person in enumerate(CAST):_walker(person,971+i,duration)

def _audit():
 sole=[V(p) for p in boot(Batch('Sample'),umbra).p if p[2]<-.044]
 for j,person in enumerate(CAST):
  h=person[5];d=person[2]
  tests=[]
  for fr in range(1,661):
   root,hip,a,feet=_pose(person,fr/120)
   for s,(p,roll,yaw) in feet.items():
    m=Euler((roll,0,yaw+(pi if d<0 else 0))).to_matrix()
    low=min(v.z-RISE*ceil(v.y/RUN) for v in (p+h*(m@q) for q in sole))
    delta=p-root
    leg=V((d*delta.x,d*delta.y,delta.z))/h-hip-V((.093*s,.006*s*cos(a),0))
    tests.append((low,leg.length,fr,s))
  print('SIDE STAIRS',j,'LOWEST',min(tests),'REACH',max(tests,key=lambda q:q[1]),flush=True)
if __name__=='__main__' and 'check' in argv:
 _audit()
if __name__=='__main__' and 'test' in argv:
 if 'side' in argv:_walker(CAST[4],975,5.5)
 else:movingCrowd()
 slate=mat('Slate',0x455459,.33,.21)
 b=Batch('Stone')
 for i in range(1,25):
  b.box(slate,0,(i-.5)*RUN,i*RISE/2,12,RUN,i*RISE)
  b.box(brass,0,(i-1)*RUN,i*RISE-.018,12,.008,.035)
 b.box(slate,0,-3.1,-.16,12,6.2,.32)
 b.box(slate,0,11,1.992,12,6.64,3.984)
 for s in [-1,1]:
  b.cylinder(rail,(1.18*s,0,.96),(1.18*s,7.68,4.944),.031)
  for k in range(1,25,3):
   b.cylinder(rail,(s*1.18,k*.32,k*.166),(s*1.18,k*.32,k*.166+.96),.027)
 b.done()
 sky(0x8fa9cb,.55)
 light('Sky',(-1,-2,6),0x90c6f1,686,6,(0,4,2))
 light('Shopfront',(4,5,6),0xffbb6b,520,3,(1.88,2,1.87))
 light('Dawn',(-3,4,5),0xffa15b,496,2,(-1.8,1,1.72))
 def test(t,fr):
  if 'side' in argv:
   coord=_pose(CAST[4],t)[0]
   p=coord+V((0,0,.836))
   eye=p+V((2.25,-.29,.176))
   shot(eye,p,24,2.25,5)
  else:
   y=lerp(-.366,-4.5,t/5.5)
   shot((-.31,y,1.61),(0,4.2,3.011),21,4.711,5.3)
 render('stairwalk',5.5,test)
