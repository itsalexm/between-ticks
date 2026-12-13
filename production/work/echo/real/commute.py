"""The Rehearsal | Nobody looked up.

Local axes: morning light down the avenue from +Y, crosswalk from -X to +X.
The camera and one distracted reader come through the intersection together.
"""
import sys
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from extras import *
import reader
from steel import baked,verdigris,railpaint,tungsten,lamp,glass,fog,consist

sky(0x8db2d7,.51)
scene.view_settings.exposure=-.91
camData.dof.aperture_ratio=1.5
scene.render.motion_blur_shutter=.412
scene.cycles.sample_clamp_indirect=9
scene.cycles.volume_bounces=0
scene.cycles.transparent_max_bounces=4
scene.cycles.max_bounces=4
take=arg('shot')
extension=take in ('swoop','lift')
offset={'swoop':-24,'lift':72}.get(take,0)
preroll=min(0,offset)
FRAMES=96 if take=='lift' else 72
timer=4.12 if take=='lift' else 3.12
frontages=[]
if take=='swoop':
 # Extend just the sampling range of the existing choreography. This keeps
 # each extra's seed and planted feet on the same clock across the cut.
 from types import FunctionType
 def earlierKeys(*args):
  if len(args)==3 and args[0]==-1 and args[2] in (4,11):
   step=args[2]
   return range(-1-((24+step-1)//step)*step,args[1],step)
  return range(*args)
 makeExtra=FunctionType(makeExtra.__code__,dict(makeExtra.__globals__,range=earlierKeys),
                        makeExtra.__name__,makeExtra.__defaults__)
def moving(obj,fn,step=3):
 for fr in range(preroll+1-step,FRAMES+step+1,step):
  obj.location=fn((fr-1)/24)
  key(obj,'location',f=fr)
 return obj

# Two footprints in the same sloping band of zebra paint.
def wet_paint(name,c1,c2,r):
 m=mat(name,c1,.18,.14,0,.25)
 bs=principle(m)
 fine=noise(m,175,2,.32)
 agg=noise(m,32,3,.17)
 patina=noise(m,1.79,5,.27,scaleUV(m,coords(m),(.62,1.29,1)))
 dry=ramp(m,patina,.416,.541,0x0a0a0a,0xececec)
 albedo=mixNode(m,ramp(m,agg,.18,.88,c1,c2),ramp(m,fine,.27,.8,c1,c2),.37)
 if name=='Worn marking':
  wear=mixNode(m,noise(m,6.3,5,.57),noise(m,83,2,.42),.53)
  chips=ramp(m,wear,.368,.452,0xe8e8e8,0x000000)
  albedo=mixNode(m,albedo,ramp(m,agg,.18,.88,0x11171b,0x4b4b4d),chips)
 inp(m,albedo,bs,'Base Color')
 inp(m,mixNode(m,(r,)*3,ramp(m,fine,.16,.72,0x656565,0xdbdbdb),dry),bs,'Roughness')
 inp(m,mixNode(m,(.034,)*3,(.355,)*3,dry),bs,'Coat Roughness')
 bump(m,mixNode(m,noise(m,11,2,.23),mixNode(m,agg,fine,.61),dry),.0023,.93)
 return m
asphalt=wet_paint('Tar and rain',0x11171b,0x4b4b4d,.032)
ivory=wet_paint('Worn marking',0x757776,0xe4e0ce,.078)
ochre=wet_paint('Lane divide',0x926c1b,0xffb82b,.09)
b=Batch('Queens • first light')
b.box(asphalt,0,31,-.131,115,146,.262)
# Crosswalk broad enough for two directions of foot traffic
for i in range(-12,13):
 x=1.21*i
 b.box(ivory,x,1,.0004,.683,6.64,.001)
for s in (-1,1):
 b.box(ochre,s*.114,44,.0005,.115,78,.001)
 b.box(ivory,s*4,5.27,.0004,7.65,.36,.001)
 for i in range(24):b.box(ivory,s*4.15,8.5+i*4.5,.0004,.09,1.66,.001)
b.done()
lampBlue=mat('Opal edge',0x94d6ff,.31,.14,5.4)
COAL=mat('Black acetate',0x191e23,.29,.057,0,.381)
slate=mat('Phone case',0x343340,.27,.48,0,.18)
front=mat('Ceramic white',0xd4c7b6,.42,.13)
scarf=reader.cloth('Saffron wrap',0xc3692b)
cardigan=reader.cloth('Jade peacoat',0x175054)
glove=fabric(0x352124)
jeans=fabric(0x2f3542)
xvel=.913
yvel=-.407
bearing=atan2(xvel,-yvel)

def lead():
 # Keep her original belted peacoat, self trim, scarf end and backpack.
 # Wardrobe randomization is independent from the new portrait.
 r=random.Random(18)
 who=empty('Westbound • one more message')
 def part(b,parent=who):
  return mount(smooth(b.done()),parent)
 face=reader.build(who,COAL,brass)
 coat=cutcoat(reader.Jacket(),r,cardigan,.97,scarf,True,'walk')
 body=part(reader.tailoring(coat,scarf))
 # Wet leather shoulder bag with visible brass fastenings
 b=Batch('Straps over the pack')
 for s in (-1,1):
  mount(curve(hide,[(s*.243,.101,.07),(s*.174,.144,.234),(s*.146,.111,.423),(s*.149,.015,.503),(s*.162,-.093,.461),(s*.164,-.123,.319),(s*.143,-.101,.143),(s*.238,.068,.063)],.014,False),body)
  b.box(brass,s*.177,.159,.187,.014,.042,.036)
 part(b,body)
 # Below the knot, the loose end lags behind each step.
 b=Batch('Loose wool and fringe')
 skystripe=fabric(0xe49a44)
 tail=[]
 def wool(i,w=.0):
  v=i/16
  roll=.11+.88*sin(v*2.18)
  return (-.097*v-.037*sin(pi*v*.77)+w*cos(roll),.338*v,-.044*v-.237*v*v+.015*sin(v*8)+w*sin(roll))
 for i in range(17):
  v=i/16;x,y,z=wool(i)
  tail.append((z+.001*sin(v*12),.049+.007*sin(v*6),.021,x,y,.04))
 stack(b,scarf,list(reversed(tail)),14,.027)
 for k,(x,y,z) in enumerate(b.p):
  i=16-k//14
  cx,cy,cz=wool(i)
  X,Y,Z=wool(i,x-cx)
  b.p[k]=(X,y,z+Z-cz)
 for i in (11.8,13.3):
  b.cylinder(skystripe,wool(i,-.051),wool(i,.051),.009,7)
 for i in range(12):
  w=(i-5.5)*.008
  a=wool(16,w);q=wool(16.9+.22*sin(2.5*i),w+.004*cos(i))
  b.cylinder(scarf,a,q,.0031,5,.0024)
 loose=part(b,body)
 loose.location=(-.102,.021,.473)
 b=Batch('Satchel')
 stack(b,hide,[(-.123,.034,.118,.23,.038),(-.113,.061,.152,.232,.031),(.103,.058,.136,.233,.039),(.138,.038,.129,.221,.032)],18,.033)
 b.box(brass,.292,.026,.032,.012,.052,.026)
 b.box(umbra,.278,.026,.083,.016,.02,.113)
 part(b,body)
 limbs={};feet={}
 for s in (-1,1):
  feet[s]=part(boot(Batch('Boots'),hide))
  for arm in (False,True):
   pair=[]
   for upper in (True,False):
    b=Batch('Sleeve' if arm else 'Denim')
    L=anatomy(b,cardigan if arm else jeans,upper,arm)
    # Hands on the phone are animated independently from the cuffs
    if arm and not upper:
     marks=[k for k,id in enumerate(b.idx) if b.mats[id]==cardigan]
     b.f=[b.f[i] for i in marks];b.idx=[b.idx[i] for i in marks]
    obj=part(b);obj.rotation_mode='YXZ'
    pair.append((obj,L))
   limbs[s,arm]=pair
 p=mount(box(slate,0,0,0,.084,.014,.161,.006),who)
 mount(box(screen,0,.0078,.001,.078,.003,.149,.0014),p)
 mount(box(COAL,-.019,-.009,.057,.034,.009,.038,.004),p)
 for x,z in [(-.026,.064),(-.012,.053)]:
  mount(cylinder(rail,(x,-.013,z),(x,-.016,z),.0076,16),p)
  mount(cylinder(seam,(x,-.016,z),(x,-.018,z),.0054,16),p)
 read=mount(light('Reflected screen',(-.008,.016,.007),0xa9d2ff,1.36,.076,(0,.41,.079),.14),p)
 mount(light('Cool pavement bounce',(-.43,-.21,.129),0xc5dcff,.569,.41,(0,-.065,.147)),face)
 b=Batch('Rim of glass')
 b.cylinder(lampBlue,(-.041,.007,-.063),(-.041,.007,.063),.0018)
 part(b,p)
 rim=light('Sun glancing off a window',(-.406,.71,2.102),0xffb551,59,.45,(.06,-.127,1.25),.72)
 moving(rim,lambda t:(xvel*(t-1.5)-.406,yvel*(t-1.5)+.71,2.102))
 fingers={}
 for s in (-1,1):
  b,thumb=reader.holding(s,glove,skinPalette['almond'])
  part(b,p)
  fingers[s]=part(thumb,p)
 step=.58
 for fr in range(preroll-1,FRAMES+4):
  t=(fr-1)/24
  who.location=((t-1.5)*xvel,(t-1.5)*yvel,.001)
  who.rotation_euler.z=bearing
  key(who,'location','rotation_euler',f=fr)
  u=(t*sqrt(xvel*xvel+yvel*yvel)/(2*step)+.347)%1
  theta=u*tau
  hip=.943-.022*cos(2*theta+.171)
  body.location=(.022*sin(theta),0,hip)
  body.rotation_euler=(.094+.012*sin(3.5*t),.024*cos(theta+.4),.071*cos(theta-.12))
  key(body,'location','rotation_euler',f=fr)
  look=.12*sm(.58,1.24,t)-.083*sm(1.26,1.61,t)+.067*sm(1.79,2.51,t)
  face.location=body.location+body.rotation_euler.to_matrix()@V((0,-.009,.518))
  face.rotation_euler=(.39+look+.022*cos(3.32*t),.039*sin(3*t+.4),-.171+.035*sin(theta+.36)-.059*sm(1,1.78,t))
  key(face,'location','rotation_euler',f=fr)
  p.location=(.012*sin(theta-.4)-.009,-.42+.011*cos(theta*2-.6),hip+.295-.42*look+.017*cos(2*theta-.017))
  p.rotation_euler=(.648-.063*sin(theta)+look,.022*cos(theta),-.048+.035*cos(theta))
  key(p,'location','rotation_euler',f=fr)
  # Soft change in screen luminance during a single thumb swipe.
  read.data.energy=1.36-.193*sm(.56,.79,t)+.239*sm(.9,1.22,t)
  key(read.data,'energy',f=fr)
  for s in (-1,1):
   finger=fingers[s]
   finger.location=(.046*s,.018,-.026)
   flick=sin(7*t+.1)*.22+(-.42+.61*sm(.56,.82,t)-.584*sm(.91,1.23,t) if s<0 else .43*sin(9*t+.7))
   finger.rotation_euler=(.035*cos(theta),s*flick,.041*cos(theta*2))
   key(finger,'location','rotation_euler',f=fr)
   a=body.location+V((s*.089,.008,0))
   ph=(u+.5*(s<0))%1
   rise=sm(.508,.988,ph)
   ankle=V((.085*s,(ph-.25-rise)*step*2,.082+.108*max(0,sin(pi*sat((ph-.468)/.532)))**1.5))
   foot=feet[s]
   foot.location=ankle
   foot.rotation_euler=(-.334*sm(.49,.654,ph)*(1-sm(.66,.834,ph))+.072*sm(.842,.931,ph)*(1-sm(.931,.98,ph)),0,s*.075)
   key(foot,'location','rotation_euler',f=fr)
   knee=bend(a,ankle,.451,.442,(.09*s,-1,0))
   setBone(limbs[s,False][0],a,knee,fr);setBone(limbs[s,False][1],knee,ankle,fr)
   shoulder=body.location+body.rotation_euler.to_matrix()@V((.181*s,-.013,.441))
   wrist=p.location+p.rotation_euler.to_matrix()@V((s*.07,.015,-.084))
   elbow=bend(shoulder,wrist,.318,.294,(.505*s,.13,-1))
   setBone(limbs[s,True][0],shoulder,elbow,fr);setBone(limbs[s,True][1],elbow,wrist,fr)
  loose.rotation_euler=(.059+.066*sin(theta*2-.87)+.111*sin(2.8*t+2),-.025+.057*sin(theta+.31),-.024+.053*sin(6.1*t+.57))
  key(loose,'rotation_euler',f=fr)
 return who

lead()


# Underground and elevated lines meet above a canyon of shopfronts.
bronze=aged('Railway columns',0x22383b,.41,.68,1.14,.0011,.15)
granite=aged('Pavement',0x737371,.54,.27,1.05,.001)
stone=aged('Limestone',0x9e856b,.58,.04,2.3,.003)
brick=aged('Brownstone',0x784a33,.78,.04,1.6)
blue=mat('Train hall blue',0x163c4b,.34,.11)
red=mat('Crimson enamel',0x7d201a,.45,.19,0,.17)
green=mat('Queens street green',0x125035,.57)
neon=mat('Rose neon',0xff3b19,.16,.08,19)
go=mat('Green signal',0x27ffc1,.13,.15,8.1)
stop=mat('Stop signal',0xff2106,.24,.1,23)
saffron=aged('Safety orange',0xf5981d,.26,.31,1.16,.0006,.28)
stationSign=mat('Subway sign',0x0d1519,.52,.13)
signLight=mat('Letter glass',0xffefd3,.23,.08,2.96)
font=fonts('bahnschrift.ttf')
bold=fonts('arialbd.ttf')
def district():
 b=Batch('Sidewalks and frontages')
 panes=[mat('Morning windows',c,.2,.55,e,.42) for c,e in [(0x294557,.2),(0x527188,.16),(0x344d62,.31),(0x30455a,.22),(0x273439,.023),(0xf9c183,.85),(0xffc180,1.35),(0xff9e4b,3.41),(0xd2ece2,.67)]]
 faces=[stone,brick,iron,mat('Deco terracotta',0x8f7061,.673),mat('Terra sigillata',0x6c3b28,.81),mat('Black glass',0x223743,.21,.55,0,.2)]
 random.seed(334)
 for s in [-1,1]:
  for i in range(66):
   y=6.1+i*1.7
   b.box(granite,s*10.35,y,.032,4.582,1.69,.19)
   b.box(stone,s*8.11,y,.073,.208,1.696,.16)
   if i%4==2:b.box(iron,s*7.85,y,.004,.239,.645,.009)
  for i,(left,right) in enumerate([(5.1,15.4),(15.4,24.53),(24.53,32.6),(42.4,54),(54,66.2),(66.2,79.8),(85.31,96.6),(96.6,111)]):
   a=11.89+uniform(.02,1.83)
   L=right-left;mid=left+L*.5
   floors=choice([7,9,12,14,17,22])
   m=choice(faces)
   if extension:frontages.append((s,a,left,right,floors,m))
   b.box(m,s*(a+8),mid,1+floors*1.63,16,L,5+floors*3.26)
   for j in range(floors):
    z=5.77+j*3.26
    b.box(iron if j%3 else stone,s*(a-.053),mid,z-1.34,.15,L,.212)
    for k in range(5):
     y=lerp(left,right,(k+.5)/5)
     pane=choice(panes if rand()<.26 else panes[:5])
     b.box(seam,s*(a-.055),y,z,.146,1.41,2.23)
     b.box(pane,s*(a-.135),y,z,.037,1.21,2.16)
     b.box(m,s*(a-.166),y,z+.31,.064,1.33,.084)
     b.box(stone,s*(a-.131),y,z-1.141,.384,1.57,.154)
     if j<6 and i<4:
      b.box(iron,s*(a-.168),y,z,.043,.039,2.18)
      if rand()<.24:
       b.box(rail,s*(a-.318),y,z-.858,.544,.895,.445)
       for q in range(5):b.box(iron,s*(a-.593),y,z-.985+q*.067,.012,.87,.043)
    if i<4 and j<6:
     b.box(iron,s*(a-.705),mid,z-1.218,1.286,5.7,.106)
     for zz in [z-1.02,z-.19]:b.box(iron,s*(a-1.35),mid,zz,.041,5.7,.047)
     for k in range(28):
      b.box(iron,s*(a-1.35),mid+(k-13.5)*.202,z-.721,.027,.027,.98)
     for d in [-1,1]:b.cylinder(iron,(s*(a-1.35),mid+2.66*d,z-1.201),(s*a,mid+2.66*d,z-2.31),.045)
     for k in range(14):
      b.box(iron,s*(a-.754),mid+(k-6.5)*.28,z-1.27+k*3.26/14,.9,.27,.049)
   b.box(m,s*(a+7.7),left-.061,2.71,16,.117,5.39)
   for j in range(9):
    y=left+(j+.5)*L/9
    b.box(choice(panes),s*(a-.058),y,1.83,.318,L*.11-.052,2.97)
    b.box(iron,s*(a-.233),y,2.59,.045,L*.109,.059)
    if j%3==0:b.box(iron,s*(a-.176),y,2.04,.305,.138,3.8)
   b.box(choice((red,bronze,blue)),s*(a-.881),mid,3.61,1.73,L,.64)
   b.box(tungsten,s*(a-1.708),mid,3.255,.11,L,.069)
   b.box(stone,s*(a-.127),mid,4.412,.614,L,.356)
   # Projecting enamel neon signs, perpendicular to the sidewalk
   if i==0:continue
   name=([None,'HOTEL','CAFE','EAST','BANK','DELI','BAR','INN'] if s<0 else [None,'DINER','BAR','DELI','PARK','HOTEL','EAST','GYM'])[i]
   hh=.845*len(name)+.36
   x=s*(a-1.17)
   b.box(choice([blue,red,bronze]),x,left,4.05+hh/2,1.28,.398,hh)
   for d in (-1,1):b.box(choice([milk,tungsten,neon]),x+.567*d,left-.219,4.05+hh/2,.028,.048,hh-.132)
   for k,c in enumerate(name):lettering(c,neon if i==1 and s<0 else milk,(x,left-.233,3.47+hh-.845*k),1.08,bold)
  # distant masonry framing the sun
  for j in range(5):
   x=s*(17+j*10.2);y=114+uniform(-9,7)
   b.box(choice(faces),x,y,24,10,9,54)
   for k in range(9):
    for i in range(5):b.box(choice(panes),x+(i-2)*1.92,y-4.54,4+3.58*k,1.12,.21,1.9)
 b.done()
district()

def viaduct():
 b=Batch('Riveted elevated railroad')
 for x in (-7.45,7.45):
  for y in (33.84,39.56):
   for z,w,h,m in [(1,.993,2,granite),(1.1,.886,2.24,bronze),(3.56,.632,5.32,bronze),(.28,1.18,.21,iron),(1.79,1.12,.219,iron),(5.61,.91,.624,iron)]:
    b.box(m,x,y,z,w,w,h)
   for s in [-1,1]:
    b.cylinder(bronze,(x,y,3.85),(x+s*2.06,y,5.69),.187,6)
    b.cylinder(iron,(x,y,4.31),(x+s*2.38,y,5.9),.115,6)
  for i in range(7):b.box(iron,x,36.7,1.933+i*.523,.801,6.2,.066)
 b.box(iron,0,36.7,6.79,59,6.6,.24)
 for x in range(-25,26):
  b.box(bronze,x,36.7,6.25,.26,6.86,1)
  for y in [33.64,39.76]:
   b.box(bronze,x,y,6.228,1,.209,.97)
   b.box(iron,x+.42,y-.081,6.229,.111,.31,1.02)
   if x%3==0:b.box(milk,x,y-.124,5.985,.305,.095,.105)
   for z in (5.77,6.723,7.201):b.box(rail,x,y,z,1,.31,.057)
   b.box(iron,x+.42,y,6.956,.042,.053,.64)
   for k in range(4):
    b.cylinder(rail,(x+.417,y-.235,5.916+k*.218),(x+.417,y-.263,5.916+k*.218),.031)
 b.box(iron,0,36.7,7.085,57,4.43,.4)
 deck=b.done()
 deck.scale.z=.966
 deck.location.y=3
 rush=consist(4,False)
 rush.rotation_euler.z=pi/2
 moving(rush,lambda t:(14.74*t-6.9,38.71,6.99))
 for x in [-7.45,7.45]:
  light('Track lights',(x,33.512,5.411),0xffa14b,460,1,(x,24.78,0))
viaduct()

def signals():
 b=Batch('Traffic lights')
 for j,y in enumerate([16.4,31.28,44.5,56.4,68,77,89,98]):
  for s in [-1,1]:
   x=s*8.35
   b.cylinder(iron,(x,y,.11),(x,y,7.02),.108,12,.072)
   b.cylinder(bronze,(x,y,.11),(x,y,1.189),.21,12,.136)
   b.cylinder(rail,(x,y,7),(x-s*.119,y,7.35),.072)
   b.cylinder(rail,(x-s*.119,y,7.35),(x-s*1.996,y,8.02),.071)
   b.cylinder(rail,(x,y,6.91),(x-s*1.532,y,7.886),.043)
   b.box(iron,x-s*2.04,y,8.03,1.004,.404,.171)
   b.box(milk,x-s*2.17,y,7.902,.697,.349,.123)
   if j not in [0,2,5,7] or (j and (j==5)==(s<0)):continue
   tx=s*(3.57 if s<0 else 4.31)
   b.cylinder(rail,(x,y,5.368),(tx,y,5.368),.081)
   b.cylinder(iron,(x,y,6.66),(tx,y,5.368),.031)
   b.box(saffron,tx,y,4.718,.551,.484,1.419)
   b.box(seam,tx,y-.261,4.718,.459,.047,1.266)
   for k in range(3):
    z=5.121-.404*k
    b.cylinder(seam,(tx,y-.194,z),(tx,y-.453,z),.175,16)
    b.cylinder((stop if k==0 else COAL) if not j else (go if k==2 else COAL),(tx,y-.455,z),(tx,y-.473,z),.139,16)
   cx=s*6.176
   b.box(front,cx,y,4.644,2.793,.177,.667)
   b.box(green,cx,y-.104,4.644,2.734,.058,.613)
   lettering(('Queens Plz' if s<0 else 'Queensboro') if j==0 else ('Long Island City' if j==2 else 'Broadway'),signLight,(cx,y-.15,4.644),.441,font)
   if j==0:
    b.cylinder(rail,(cx,y,5.314),(cx,y,4.925),.051)
    b.box(saffron,x-s*.476,y,2.845,.688,.397,.736)
    b.box(seam,x-s*.476,y-.211,2.845,.592,.052,.646)
    icon=x-s*.476
    points=[(.027,.122),(-.01,.004),(-.141,-.224)]
    for line in [[(.027,.131),(-.009,.009),(-.113,-.191)],[(.001,.026),(.079,-.042),(.084,-.181)],[(-.079,-.004),(-.02,.107),(.101,.044)]]:
     for (a,h),(q,w) in zip(line,line[1:]):
      b.cylinder(signLight,(icon+a,y-.265,2.845+h),(icon+q,y-.265,2.845+w),.028)
    b.cylinder(signLight,(icon+.033,y-.263,3.018),(icon+.033,y-.285,3.018),.042)
 for i in [0,1]:
  y=24+54*i
  mountWire=[(-11,y,8.442),(-6,y,7.89),(0,y,7.69),(6,y,7.89),(11,y,8.442)]
  for k in range(3):curve(iron,[(x,Y+.34*k,z+.321*k) for x,Y,z in mountWire],.024)
 b.done()
signals()

# The volume is bounded behind the first line of glass and bodies.
# This keeps the faces legible while streaks catch above the bridge.


# Aluminum town cars with crowned bodywork, beveled windscreens and in-set headlamps.
yellow=aged('Taxi lacquer',0xff9808,.19,.33,1.03,.0003,.64)
limousine=mat('Black car',0x171f2c,.24,.69,0,.59)
silver=mat('Street silver',0x848584,.24,.76,0,.58)
tire=mat('Tyres',0x111216,.66)
window=mat('Cab glazing',0x162533,.101,.53,0,.51)
led=mat('Daylight running lamps',0xfff9df,.19,.17,46)
def chassis(color):
 b=Batch('Hail a cab' if color==yellow else 'Traffic')
 def shell(m,profile,section):
  v=[]
  for y,w,low,top in profile:
   v.extend((w*u,y,lerp(low,top,t)) for u,t in section)
  b.emit(v,[tuple(reversed(f)) for f in grid(len(section),len(profile))],m)
 body=[(-2.292,.697,.324,.649),(-2.254,.829,.246,.731),(-2.098,.912,.226,.817),(-1.646,.929,.202,.871),(-1.054,.921,.195,.924),(-.348,.919,.191,.959),(.619,.926,.188,.983),(1.498,.953,.209,.999),(2.023,.908,.231,.975),(2.22,.824,.288,.889),(2.258,.739,.349,.802)]
 shell(color,body,[(-.88,0),(.88,0),(.977,.135),(1,.308),(1,.74),(.977,.873),(.923,.93),(.771,.979),(0,1),(-.771,.979),(-.923,.93),(-.977,.873),(-1,.74),(-1,.308),(-.977,.135)])
 cab=[(-1.16,.801,.818,.899),(-1.047,.864,.799,.971),(-.426,.838,.817,1.39),(-.269,.824,.863,1.446),(.062,.817,.882,1.484),(.855,.809,.923,1.488),(1.154,.815,.923,1.44),(1.782,.825,.918,1.021)]
 shell(window,cab,[(-1,0),(1,0),(1,.24),(.831,.861),(.728,.923),(.49,.983),(0,1),(-.49,.983),(-.728,.923),(-.831,.861),(-1,.24)])
 shell(color,[(-.318,.619,1.402,1.431),(-.158,.638,1.403,1.487),(.519,.651,1.432,1.519),(.958,.638,1.391,1.494),(1.19,.587,1.33,1.411)],[(-1,.03),(1,.03),(.942,.66),(.741,.888),(0,1),(-.741,.888),(-.942,.66)])
 for s in [-1,1]:
  for y,upper,r,m in [(-1.16,-.291,.052,color),(.244,.338,.057,seam),(1.675,1.064,.114,color)]:
   b.cylinder(m,(s*.832,y,.893),(s*.617,upper,1.406),r,9)
  b.cylinder(color,(s*.626,-.329,1.384),(s*.606,1.193,1.391),.034,9)
  b.cylinder(rail,(s*.862,-1.173,.903),(s*.872,1.491,.99),.015)
  for y in [-1.388,1.425]:
   for w0,w1,r,m in [(.809,.948,.331,tire),(.915,.954,.248,rail),(.949,.956,.207,seam),(.953,.961,.084,rail)]:
    b.cylinder(m,(s*w0,y,.333),(s*w1,y,.333),r,24)
   for k in range(8):b.cylinder(rail,(s*.958,y,.333),(s*.958,y+.216*cos(k*pi/4),.333+.216*sin(k*pi/4)),.019,5)
  b.cylinder(seam,(s*.802,-.862,.953),(s*1.005,-.713,1.006),.047)
  egg(b,color,s*1.018,-.711,1.017,.123,.071,.051)
  for y in [.073,1.105]:b.box(rail,s*.916,y,.779,.035,.161,.027)
  b.box(seam,s*.624,-2.224,.648,.407,.147,.167)
  b.box(led,s*.629,-2.302,.679,.347,.016,.048)
  b.box(led,s*.457,-2.303,.644,.027,.015,.091)
  b.box(tungsten,s*.806,-2.303,.649,.02,.032,.102)
  b.box(rail,s*.591,-2.247,.328,.431,.068,.024)
  b.box(stop,s*.579,2.253,.698,.434,.082,.057)
  b.box(stop,s*.782,2.237,.655,.031,.076,.112)
  b.box(rail,s*.59,2.241,.339,.31,.051,.023)
 b.box(seam,0,-2.286,.499,.851,.091,.342)
 for k in range(5):b.box(rail,0,-2.337,.364+.065*k,.794,.013,.011)
 b.box(rail,0,-2.341,.612,.099,.006,.035)
 for s in [-1,1]:
  b.box(saffron,0,2.332*s,.418,.279,.04,.129)
  b.box(seam,0,2.354*s,.415,.214,.006,.048)
 if color==yellow:
  b.box(COAL,0,.302,1.532,.812,.371,.072)
  b.box(saffron,0,.302,1.641,.642,.329,.198)
  b.box(milk,0,.302,1.641,.593,.358,.131)
 return b.done(.008,1)
def traffic():
 cars={m:chassis(m) for m in (yellow,limousine,silver)}
 for o in cars.values():o.location.z=-4.
 random.seed(447)
 for m,x,y,yaw in [(yellow,-3.474,7.91,.043),(limousine,-6.24,8.49,-.017),(silver,-3.66,14.31,-.035),(limousine,-6.17,15,.012),(yellow,-3.991,20.15,-.021),(silver,-6.46,21.23,.018)]:
  o=duplicate(cars[m]);o.location=(x,y,.007)
  o.rotation_euler.z=yaw
  if y<10:
   for s in (-1,1):
    mount(light('Dipped beam',(s*.591,-2.341,.681),0xffdfa9,10,.247,(s*.91,-6.53,.033)),o)
   mount(lettering('TAXI',COAL,(0,.12,1.638),.175,bold),o) if m==yellow else None
 for i in range(12):
  m=random.choice([yellow,silver,limousine,limousine])
  o=duplicate(cars[m]);o.rotation_euler.z=pi+uniform(-.014,.014)
  y=11.6+(i//2)*14.057+.3*(i%2)+uniform(.2,3.72)
  x=3.477+2.797*(i%2)+uniform(-.298,.348)
  moving(o,lambda t:(x,y+t*(6.6+2.7*(i%2))*(1+.474*min(t,0)),.006),6)
 for i in range(7):
  o=duplicate(cars[choice([silver,limousine,yellow])])
  moving(o,lambda t:(-2.919-3.243*(i%2),39+i*5.216-3.11*t,.006),6)
traffic()



# Staggered parallel walk lanes. Each speed preserves the spacing at either kerb.
def cross(x,y,dx,dy,coat,wrap,g=None,h=1,lug=False,turn=None):
 return makeExtra(x,y,.001,atan2(dx,-dy),'walk',timer=timer,gender=g,scale=h,
       coat=coat,scarf=wrap,baggage=lug,speed=sqrt(dx*dx+dy*dy),turn=turn if turn else (4,.03))

def gesture(actor,s,target):
 # Keep the existing shoulder keys and solve elbow and sleeve to a specific handhold.
 arms=sorted([obj for obj in actor.children if obj.name.startswith('Sleeve') and obj.location.x*s>0],
             key=lambda ob:-ob.location.z)
 upper,lower=arms
 data=upper.animation_data
 bag=data.action.layers[0].strips[0].channelbag(data.action_slot)
 pos=[bag.fcurves.find('location',index=i) for i in range(3)]
 for fr in range(preroll-1,FRAMES+9,4):
  t=(fr-1)/24
  shoulder=V([curve.evaluate(fr) for curve in pos])
  hand=V(target(t))
  wrist=hand-.096*(hand-shoulder).normalized()
  for j in range(5):
   elbow=bend(shoulder,wrist,.318,.294,(.37*s,.56,-1))
   wrist=elbow+(hand-elbow)*.754
  setBone((upper,.318),shoulder,elbow,fr)
  setBone((lower,.294),elbow,wrist,fr)

def flatwhite(actor):
 # A commuter keeps his cup level as his luggage rolls over the markings.
 cup=mat('Paper sleeve',0xc4915c,.734)
 b=Batch('Hot coffee')
 b.cylinder(front,(0,0,-.071),(0,0,.079),.033,16,.046)
 b.cylinder(cup,(0,0,-.044),(0,0,.032),.037,16,.043)
 b.cylinder(front,(0,0,.075),(0,0,.083),.049,16)
 b.cylinder(front,(0,0,.083),(0,0,.092),.046,16,.041)
 o=mount(b.done(),actor)
 def drink(t):
  return (-.211+.011*cos(t*5),-.431+.022*sin(4.6*t),1.156+.027*cos(t*5.85))
 moving(o,drink,2)
 gesture(actor,-1,lambda t:V(drink(t))+V((-.024,.024,-.012)))

def linked(mother,kid,x,y,dx,dy):
 # A child's palm and a parent’s hand take the same little swing.
 def grip(b,t):
  dest=V((x+.029*sin(4.81*t),y,.829+.025*sin(4.81*t)))
  return (b.rotation_euler.to_matrix().transposed()@(dest-b.location+V((dx,dy,0))*((FRAMES+6)/24)))/b.scale.x
 for body,s in [(mother,-1),(kid,1)]:
  gesture(body,s,lambda t:grip(body,t))

def crowd():
 random.seed(5142)
 # Facing into the morning sun
 flatwhite(cross(.184,.156,1.145,-.289,0x564137,0x303234,'man',1.035,True))
 cross(1.152,-.859,1.441,-.278,0x2d343e,0x8e6641,'woman',1.01)
 cross(-2.914,.44,1.121,-.293,0x3c4549,0x843324,'man',1.042)
 cross(-4.129,-.63,1.239,-.211,0x633933,0x936442,'woman',.982)
 # Counterflow. A terracotta coat appears over her shoulder.
 for x,v,h,gender,overcoat,wrap in [
   (-2.832,-1.21,.983,'woman',0x373b43,0xc29871),
   (-1.572,-1.25,1.04,'man',0x262632,0x814d26),
   (.088,-1.27,.915,'woman',0x853622,0x61251b),
   (2.211,-1.28,.987,'man',0x323035,0x876243),
   (3.996,-1.36,.952,'woman',0x634036,0xc4a179),
   (5.432,-1.421,1.055,'man',0x3a3840,0x31595c),
   (6.921,-1.411,.94,'woman',0x3c4b4e,0xb0885a)]:
  cross(x,1.534+.077*sin(x),v,.053,overcoat,wrap,gender,h)
 # A parent matches their child's pace
 mother=cross(-4.54,2.854,1.083,.041,0x32373f,0x303435,'woman',.946)
 kid=cross(-3.832,2.463,1.083,.041,0xbf7a28,0x702016,'woman',.71)
 linked(mother,kid,-4.171,2.661,1.083,.041)
 cross(-2.044,2.723,1.242,-.012,0x706255,0x603833,'man',1.036)
 cross(-.941,2.598,1.411,.074,0x253348,0x566262,'woman')
 cross(1.407,2.653,1.055,.054,0x32423b,0xce9f64,'woman',.987)
 cross(2.729,2.537,1.155,.044,0x855137,0x243d3f,'man',1.03)
 for i in range(10):
  x=-5.313+i*1.434+uniform(-.318,.317)
  cross(x,3.838+uniform(-.085,.116),uniform(-1.282,-1.117),-.028,choice(coatbank),choice(scarfbank),h=uniform(.91,1.052))
 # Silhouettes behind the curb on either side of the station entrance.
 for s in (-1,1):
  for i in range(8):
   x=s*uniform(8.932,10.638);y=15.483+i*1.974+uniform(-.47,.48)
   makeExtra(x,y,.138,.074 if i<4 else 3.098,'walk' if i not in [0,7] else 'phone',timer=timer,scale=uniform(.927,1.105),baggage=False)
crowd()



def streetSurface():
 random.seed(723)
 manhole=aged('Storm drain',0x404547,.33,.78,5,.0013,.54)
 b=Batch('Storm drains')
 for x,y in [(-1.822,-.728),(3.305,4.774),(-5.551,4.924)]:
  for r,z,m in [(.294,.0012,iron),(.251,.0021,seam),(.24,.0028,manhole)]:
   b.cylinder(m,(x,y,-.003),(x,y,z),r,40)
  for j in range(-5,6):
   for k in range(-5,6):
    u=x+(j+k)*.025;v=y+(j-k)*.025
    if j*j+k*k>38:continue
    b.box(manhole,u,v,.0032,.02,.014,.0027)
  for j in range(8):
   u=x+.268*cos(j*pi/4);v=y+.268*sin(j*pi/4)
   b.cylinder(iron,(u,v,-.003),(u,v,.0047),.008,6)
 # Last year's leaves caught in the puddles, and flecks of grit.
 curl=mat('Winter leaves',0x613c21,.47,.16,0,.3)
 for j in range(49):
  x=uniform(-5.711,5.228);y=uniform(-2.76,4.502)
  width=uniform(.003,.021)
  b.cylinder(choice([iron,seam,manhole]),(x,y,-.003),(x,y,.004),width,6,width*.562)
  if j%4==0:
   d=uniform(.021,.053);theta=uniform(-pi,pi)
   def leaf(a,h,z=0):
    return (x+d*(a*cos(theta)-h*sin(theta)),y+d*(a*sin(theta)+h*cos(theta)),.003+d*z)
   for s in (-1,1):b.quad(curl,leaf(-.71,0,.13),leaf(-.32,s*.42),leaf(.46,s*.36,.123),leaf(1,0,.297))
 b.done()
streetSurface()
def streetSteam(x,y,size):
 # Thin curls above the grate draw the sun out from behind the traffic.
 m=mat('Steam',0)
 t=coords(m,'Generated')
 sep=node(m,'SeparateXYZ');inp(m,t,sep,0)
 wind=node(m,'Value')
 for fr in ((-24,0,24,48,73,97) if extension else (0,24,48,73)):
  wind.outputs[0].default_value=fr/24
  wind.outputs[0].keyframe_insert('default_value',frame=fr)
 speed=wind.outputs[0]
 flow=node(m,'CombineXYZ')
 inp(m,mathNode(m,'MULTIPLY',speed,.139),flow,0)
 inp(m,mathNode(m,'MULTIPLY',speed,-.53),flow,2)
 advection=node(m,'VectorMath');advection.operation='ADD'
 inp(m,t,advection,0);inp(m,flow.outputs[0],advection,1)
 n=noise(m,4.24,3,.46,advection.outputs[0])
 # Air rising from the opening widens, bends and diffuses.
 z=sep.outputs[2];wy=mathNode(m,'MULTIPLY',z,.265)
 p=mathNode(m,'ADD',sep.outputs[0],wy)
 u=mathNode(m,'SUBTRACT',p,.626)
 v=mathNode(m,'SUBTRACT',sep.outputs[1],.5)
 r=mathNode(m,'ADD',mathNode(m,'MULTIPLY',u,u),mathNode(m,'MULTIPLY',v,v))
 radial=ramp(m,r,.014,.146,0xffffff,0)
 rise=ramp(m,z,.16,.841,0xffffff,0)
 pulse=ramp(m,n,.352,.736,0,0xffffff)
 shape=mathNode(m,'MULTIPLY',pulse,mathNode(m,'MULTIPLY',radial,rise))
 scatter=node(m,'VolumeScatter')
 inp(m,rgba(0xded9d2),scatter,'Color')
 inp(m,.56,scatter,'Anisotropy')
 inp(m,mathNode(m,'MULTIPLY',shape,1.27),scatter,'Density')
 out=m.node_tree.nodes['Material Output']
 for l in list(out.inputs[0].links):m.node_tree.links.remove(l)
 wire(m,scatter.outputs[0],out.inputs[1])
 box(m,x-.152,y,size*.495,1.35,1.09,size)
streetSteam(3.305,4.774,1.73)
streetSteam(-5.551,4.924,1.526)

# Morning light lying almost flat along the avenue.
fog((0,55,14),(72,108,37),.0174,0xacc9df,.473)
sunset=mat('Far end of the avenue',0xffb86e,.91,.02,6.14)
z=node(sunset,'SeparateXYZ');inp(sunset,coords(sunset,'Generated'),z,0)
grad=ramp(sunset,z.outputs['Z'],.112,.746,0xffbc74,0x7cc1fa)
inp(sunset,grad,principle(sunset),'Emission Color')
o=box(sunset,0,155,36,78,.34,81)
o.visible_shadow=False
disk=mat('Sun disk',0xffdc84,.34,.28,245)
o=cylinder(disk,(-6.447,69,7.31),(-6.447,69.07,7.31),.714,48)
o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False;o.visible_volume_scatter=False
sun=light('First winter sun',(-8,88,8.66),0xffae5a,13.5,target=(0,0,0),kind='SUN')
sun.data.angle=.018
light('Traffic light bounce',(-1.6,-4.7,4.1),0x83c6f7,287,5,(0,0,1),3.85)
light('Last incandescent spill',(4.88,-1.8,3.2),0xffc297,291,4.66,(0,0,1),2.3)
# Camera dolly tracks her brisk walk across the paint.
def animate(t,fr):
 x=xvel*(t-1.5)
 y=yvel*(t-1.5)
 eye=(x*.86-.12,-6.12-.071*t,.97+.132*sm(-1,4,t))
 look=(x+.08,y,1.072)
 if 'portrait' in argv:
  look=(x+.245,y-.084,1.39)
  shot(eye,look,176,(V(look)-V(eye)).length,13.2)
 else:shot(eye,look,38.57,(V(look)-V(eye)).length,4.23)
if extension:
 from commuteavenue import finish
 finish(globals())
else:render('commute',3,animate)
