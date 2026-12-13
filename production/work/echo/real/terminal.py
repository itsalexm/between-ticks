import os,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from steel import *
sky(0x477094,.155)
scene.view_settings.exposure=-1.01
scene.render.motion_blur_shutter=.316
camData.dof.aperture_ratio=1.55
train=consist(6)
tracks();tracks(4.05)
fog((0,39,11),(86,166,45),.0145,0x6d91ac,.59)
wet=mat('Granite after rain',0x2c3235,.18,.21,0,.4)
n=principle(wet)
uv=coords(wet)
a=noise(wet,1.19,5,.68)
b=noise(wet,65,3,.2)
c=noise(wet,16,4,.3)
e=ramp(wet,a,.44,.54,0x080808,0xe5e5e5)
inp(wet,mixNode(wet,ramp(wet,c,.18,.81,0x141e24,0x6e6863),ramp(wet,b,.25,.79,0x505153,0x928376),.27),n,'Base Color')
inp(wet,mixNode(wet,(.027,.027,.027),ramp(wet,b,.18,.75,0x545454,0xcfcfcf),e),n,'Roughness')
inp(wet,mixNode(wet,(.023,.023,.023),(.219,.219,.219),e),n,'Coat Roughness')
bump(wet,mixNode(wet,noise(wet,17,2,.16),b,e),.0018,.54)
edge=aged('Coping stone',0x837a65,.29,.14,.87,.0014,.29)
yellow=aged('Safey line',0xe7ab33,.41,.16,2,.002,.23)
def platform():
 b=Batch('Boarding platform');detail=Batch('Cast brass studs')
 b.box(seam,-6.6,28,.45,9.552,190,1.181)
 b.box(iron,-1.849,28,.93,.18,190,.219)
 b.box(rail,-1.654,28,.996,.027,190,.053)
 for i in range(-21,82):
  y=i*1.22
  b.box(edge,-1.856,y,1.064,.397,1.21,.16)
  b.box(yellow,-2.121,y,1.103,.102,1.215,.087)
  b.box(wet,-2.37,y,1.089,.358,1.215,.104)
  if y<32:
   for j in range(4):
    for k in range(15):
     x=-2.24-j*.084
     detail.cylinder(yellow,(x,y-.566+k*.08,1.138),(x,y-.566+k*.08,1.149),.021,9,.016)
  for j in range(10 if -7<y<18 else 4):
   b.box(wet,-2.916-j*.729,y,1.09,.725,1.213,.102)
 b.box(wet,-8.65,38,1.086,6.38,152,.108)
 o=b.done(.004,2);p=detail.done()
 for obj in [o,p]:
  q=duplicate(obj);q.scale.x=-1;q.location.x=4.05
platform()
def rib():
 b=Batch('Wrought iron vault')
 def pos(i,d=0,y=0):
  a=i*pi/52;return (2.024+13*cos(a)*(1-d/12),y,8.6+12*sin(a)-d*sin(a))
 for i in range(52):
  for h in (-.09,.09):
   for d in (0,1.11):b.cylinder(railpaint,pos(i,d,h),pos(i+1,d,h),.12,8)
   b.cylinder(verdigris,pos(i,0,h),pos(i+1,1.11,h),.043,6)
   b.cylinder(iron,pos(i,1.11,h),pos(i+1,0,h),.046,6)
  b.cylinder(brass,pos(i,0,.12),pos(i,1.12,.12),.068,6)
  b.cylinder(railpaint,pos(i,0),pos(i,1.12),.083,8)
 for x in [-10.91,14.96]:
  for z,r,h,m in [(1.9,.517,1.54,railpaint),(5.79,.32,6.43,railpaint),(2.61,.54,.17,brass),(2.8,.41,.21,verdigris),(8.36,.531,.6,railpaint),(8.01,.46,.064,brass),(7.68,.389,.04,brass)]:
   b.cylinder(m,(x,0,z-h/2),(x,0,z+h/2),r,16)
 return b.done()
o=rib()
for i in range(-6,18):
 if i:duplicate(o,(0,6*i,0))
b=Batch('Skylights')
skyglass=[mat('Prismatic roof',c,.32,.15,f) for c in (0x6990b7,0x47617b,0x7791a2) for f in (.031,.092,.24)]
for i in range(52):
 def pos2(i,y):
  a=i*pi/52;return (2.024+13.26*cos(a),y,8.6+12.26*sin(a))
 b.cylinder(iron,pos2(i,-39),pos2(i,110),.063,7)
 if i%2==0:b.cylinder(railpaint,pos2(i,-39),pos2(i,110),.114,8)
 for j in range(-11,31):
  y=j*3;b.quad(choice(skyglass),pos2(i,y),pos2(i+1,y),pos2(i+1,y+3),pos2(i,y+3))
  b.cylinder(railpaint,pos2(i,y),pos2(i+1,y),.04,5)
for x in (-10.8,14.85):
 b.box(iron,x,33,4,.62,198,9)
 for j in range(-5,17):
  y=j*6
  b.box(brass,x, y, 6.2, .92,5.12,2.84)
  for i in range(-3,4):
   b.box(choice(skyglass),x,y+i*.69,6.2,.97,.638,2.64)
  b.box(railpaint,x, y,6,1.11,6,.081)
for x in (-4.81,8.86):
 b.box(iron,x,38,5.742,.221,174,.345)
 b.box(brass,x,38,5.555,.295,174,.057)
 for j in range(-5,17):
  y=j*6
  for z,r,h,m in [(1.88,.283,1.51,railpaint),(4.15,.148,3.31,railpaint),(2.66,.302,.099,brass),(2.79,.208,.12,verdigris),(5.29,.25,.44,railpaint),(5.02,.234,.069,brass),(2.89,.194,.044,brass)]:
   b.cylinder(m,(x,y,z-h/2),(x,y,z+h/2),r,16)
  for i in (-1,1):
   b.cylinder(railpaint,(x,y,3.98),(x,y+i*1.95,5.65),.10,9)
   b.cylinder(verdigris,(x,y,4.5),(x,y+i*1.41,5.65),.048,9)
  b.cylinder(iron,(x,y,5.65),(x,y,18.51),.075,9)
  for xx in (x,x+(1.76 if x<0 else -1.76)):
   b.box(iron,xx,y+3,5.673,.239,6,.14)
   b.cylinder(railpaint,(xx,y+3,5.844),(xx,y+3,4.572),.03)
   b.cylinder(iron,(xx,y+3,4.55),(xx,y+3,4.93),.441,24,.075)
   b.cylinder(brass,(xx,y+3,4.521),(xx,y+3,4.558),.445,24)
   b.cylinder(lamp,(xx,y+3,4.472),(xx,y+3,4.521),.408,24)
   b.cylinder(milk,(xx,y+3,4.33),(xx,y+3,4.48),.103,24,.212)
   if -9<y<50:
    light('Pendant pool',(xx,y+3,4.431),0xffad5a,uniform(85,168),.75,(xx,y+3,.65))
for x in [0,4.05]:
 b.box(baked,x,37,4.68,.033,182,.033)
 for y in range(-30,86,12):
  b.cylinder(railpaint,(-4.81,y,5.3),(8.86,y,5.3),.055,6)
  b.box(iron,x,y,5,.032,.032,.64)
  for s in [-1,1]:b.cylinder(seam,(x,y,4.71),(x+s*.45,y,5.32),.025)
b.done()
for y in range(-18,74,9):
 light('Blue hour',(2.5,y,12.1),0x66c8ea,679,7,(1.4,y,1.56),7)
 light('Carriage reflection',(-9.91,y,6.76),0xffc386,155,1,(1.93,y-1,2.29),6.2)
light('North concourse',(3,80,9.5),0x4aa9d8,7359,17,(2,0,3),15)
light('Streak of sun',(10,14,8.1),0xff842d,3428,2,(0,2,3),4)
for y,w in ((25,89043),(10,73431),(-4,72651)):
 for s in (-1,1):
  l=light('Beam from upper gallery',(s*8.734+2,y+6,13.24),0x78c8f4,w,.59,(-1.76*s,y,.61),kind='SPOT')
  l.data.spot_size=.437 if s>0 else .224;l.data.spot_blend=.79
light('Trackside reflection',(-6.811,-12,7.104),0x85aaff,1476,6,(.247,7.7,2.115),.274)
light('Trackside second reflection',(5.17,-11,6.421),0xffbe7f,963,6,(.716,7.74,2.61),.197)
light('Light at end of tunnel',(1,56,7.5),0xff8341,3181,5,(1,12,1),1.31)
light('A break in the canopy',(-1.711,7,4.92),0x508ca4,356,.986,(-2.01,.1,1.12),2.7)
from station import setdress,queue
setdress()
queue(train)
def move(t,fr):
 u=t/6
 drift=sm(0,6.39,t+.4)
 lift=sm(.02,4.65,t)
 z=1.244+1.374*lift
 x=-3.093+.388*drift
 y=-2.733+2.77*drift
 train.location.y=56.3-13.43*t+.135*t*t
 key(train,'location',f=fr)
 lx=sm(1.4,4.7,t)
 pan=sm(2.58,4.995,t)
 elev=sm(.05,1.96,t)
 focus=max(3.646,((max(0,train.location.y-y))**2+(-x-.61)**2)**.5+.49)
 shot((x,y,z),(x+(.047+.059*lx+.507*pan)*7,y+7,z+lerp(-.58,.697,elev)-1.069*sm(2.44,4.78,t)),47.3-17.1*lift,lerp(2.72,focus,sm(.26,1.64,t)),3.77)
# Camera projection used by the live WebGL lens pass
from bpy_extras.object_utils import world_to_camera_view as project
pins=[]
def photograph(t,f):
 move(t,f)
 co=camera.rotation_euler.to_matrix().transposed()
 def projectLamp(s):
  p=co@(V((s*1.046,-.006,1.48))+train.location-camera.location)
  f=camData.lens/36/max(-p.z,.1)
  return [round(.5+p.x*f,6),round(.5+p.y*f*4/3,6)]
 pins.append(projectLamp(-1)+projectLamp(1))
 if f==145:(root/'real'/'lamps.json').write_text(json.dumps(pins[1:-1]))
render('terminal',6,photograph)
