"""Return to the held wave using the original set.

-- shot after w 1920 h 1440 samples 12 at 0,1.1,2.5,5.5,7.2
-- shot goodbye views inset,star at 7.6875 w 1920 h 1440 samples 24
The optional 'window' camera favors the right pane alone. The 'glass'
camera looks through the same lens as 'star', focused on the rain.
Choose 'super35' for the alternate 35 mm prime looking off-axis.
"""
import sys,runpy
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import shop
from shop import *
import thread

moving=arg('shot')=='after'
moment=7.6875 if moving else float(arg('at','7.6875'))
views=[] if moving else arg('views','inset,star').split(',')
prefix=arg('prefix','departure')
def pose(name,length,act):
 # Retain exactly the same key interpolation as the moving take, but
 # leave the camera free for the second unit. Work at the subframe.
 scene.frame_end=int(24*length)
 for fr in range(0,scene.frame_end+2):act((fr-1)/24,fr)
 fr=moment*24+1
 scene.frame_set(int(fr),subframe=fr-int(fr))

shop.render=pose
try:
 scene_data=runpy.run_path(str(Path(__file__).with_name('departure.py')))
finally:
 shop.render=render

def knit_insert(hand):
 # Replace the wide-shot cloth by full-volume wool loops and halo fibers.
 # Preserve the original surface, thumb cut, stitches and the star's pose.
 from departure_cast import cloth
 b=Batch('Purl stitch')
 red=cloth('Deep lining',0x890f09)
 yarn=[cloth('Red merino',c) for c in
     (0xa51711,0xd72a15,0xc52210,0xc31516,0xb91c19,0xb81516,0xb5231b)]
 for m in yarn:
  setvalue(principle(m),'Sheen Weight',.146)
  setvalue(principle(m),'Sheen Tint',rgba(0xd78a6f))
 r=random.Random(25901)
 thread.surface(b,red,thread.handpoint,-57,126)
 thread.loops(b,yarn,thread.handpoint,0,44,-54,124,3.31,1.47)
 start=len(b.p)
 thread.surface(b,red,thread.thumb,6,71)
 thread.loops(b,yarn,thread.thumb,1,17,7,69,3.22,1.34)
 for i in range(start,len(b.p)):
  x,y,z=b.p[i]
  q=sm(.021,.069,z)
  b.p[i]=(x+.013*q,y-.011*q,z-.003*q)
 gold=[m for m in hand.data.materials if m.name.startswith('Ochre felt')]
 start=len(b.p)
 thread.star(b,gold)
 # Lay the appliqué against the knit. There is a slight sag at the
 # center, and the thread bites into the wool around the edges.
 def bed(x,z):
  a=math.asin(min(1,max(-1,(x-.001)/.04)))
  return thread.handpoint(a,z*1000,0.).y
 for i in range(start,len(b.p)):
  x,y,z=b.p[i]
  X=x*1.251;Z=(z-.064)*1.28+.064
  Y=y-.00042+.712*(bed(X,Z)-bed(x,z))
  b.p[i]=(X,Y+.00019*sin(x*324.+z*282),Z)
 tips=[]
 for i,u in enumerate([23.87,10.1,22.5,10.8,21.96,9.7,20.67,9.46,23.89,9.28]):
  a=tau*i/10-.171+(.04 if i==2 else -.123 if i==6 else 0)
  tips.append(V(((2.54+sin(a)*u)*.001251,(cos(a)*u-.12)*.00128+.064)))
 for i,a in enumerate(tips):
  q=tips[(i+1)%10]
  d=(q-a).normalized()
  n=V((d.y,-d.x))
  for j in range(10):
   p=a.lerp(q,(j+r.uniform(.228,.724))*.1)
   line=[]
   for k in range(7):
    u=k/6
    v=p+(u-.492)*n*.00357+d*.000589*u
    h=.00133+.00366*sin(pi*u)**.714+.00034*u
    line.append(((v.x,bed(*v)-h,v.y),.000238+r.uniform(.0,.000087)))
   thread.tube(b,r.choice(gold),line,6)
  for j in range(27):
   p=a.lerp(q,r.random())
   u=V((p.x,bed(*p)-.00391,p.y))
   d0=V((r.uniform(-.0007,.0007),-.00067,r.uniform(-.0007,.0007)))
   thread.tube(b,r.choice(gold),[(u,.000062),(u+d0,.000039),
     (u+d0*1.53+V((.00021,.00033,0)),.000021)],4)
 # The fibers along the silhouette are picked out by the backlight.
 for i in range(1201):
  a=r.choice([-1.,1.])*r.uniform(.48,2.241)
  z=r.uniform(2.,122.)
  q=thread.handpoint(a,z,r.uniform(.91,1.88))
  v=V((sin(a)*.0022,-cos(a)*.00178,r.uniform(-.0017,.0017)))
  soft=V((.000314*sin(i),.000571*cos(i*1.742),.00072))
  thread.tube(b,r.choice(yarn),[(q,.000051),(q+v*.651,.000035),(q+v+soft,.000014)],3)
 close=smooth(b.done())
 hand.data=close.data
 close.hide_render=True
 sleeve=bpy.data.objects['Small sleeve.001']
 for v in sleeve.data.vertices:
  t=1.-.217*sm(-.141,-.174,v.co.z)
  v.co.x*=t;v.co.y*=t
 b=Batch('Ribbed cuff')
 rows=[(-.214,.032,.033),(-.21,.041,.039),(-.206,.042,.043),(-.191,.041,.042),
       (-.182,.043,.042),(-.17,.043,.043),(-.164,.041,.042),(-.161,.04,.039)]
 thread.cloud(b,red,rows,68)
 for i in range(68):
  q=tau*i/68
  for j in range(2):
   path=[]
   for k in range(34):
    u=k/33
    z=lerp(-.214,-.161,u)
    w,d=thread.hermite(rows,z)
    a=q+.031*j+.014*sin(q*5.21+7*u)+.014*sin(38*u+pi*j)
    y=.00048*sin(38*u+pi*j)*sin(pi*u)
    path.append((((w+y+.00036)*sin(a),-(d+y+.00036)*cos(a),z+.000631*cos(a*8.)),.00121))
   thread.tube(b,r.choice(yarn),path,5)
 for z in (-.21,-.208,-.205,-.169,-.166,-.164):
  w,d=thread.hermite(rows,z)
  line=[]
  for k in range(97):
   a=tau*k/96
   line.append((((w+.0017)*sin(a),-(d+.0017)*cos(a),z+.00063*cos(a*8.)),.00094))
  thread.tube(b,r.choice(yarn),line,6)
 mount(smooth(b.done()),sleeve)

def wet_insert():
 unit=scene_data['unit']
 leaf=scene_data['leaves'][1]
 bs=principle(unit.water)
 setvalue(bs,'Metallic',.057)
 setvalue(bs,'Transmission Weight',.921)
 setvalue(bs,'Coat Weight',.183)
 b=Batch('The smallest beads')
 r=random.Random(9034)
 for _ in range(316):
  x=r.uniform(.137,.394);z=r.uniform(1.108,1.359)
  if abs(x-.191)<.032 and abs(z-1.221)<.019:continue
  unit.bead(b,x,-.0251,z,r.uniform(.000091,.000327)+r.random()**8*.000623,r.uniform(.97,1.78))
 mount(smooth(b.done()),leaf)
 for ob in leaf.children:
  if ob.name.startswith(('The morning rain','Run of water','The smallest beads')):
   sub=ob.modifiers.new('Round meniscus','SUBSURF')
   sub.levels=1
   sub.render_levels=1

hand=next(obj for obj in scene_data['girl'].children if obj.name.startswith('The star'))
if moving or any(name in views for name in ('star','glass','window','super35','portrait')):
 knit_insert(hand)
 wet_insert()
bpy.context.view_layer.update()
star=hand.matrix_world@V((.003,-.026,.064))
anchor=scene_data['car'].matrix_world.translation
if moving:
 from departure_after import return_to_star
 return_to_star(scene_data,hand)
else:scene.render.use_motion_blur=False
for name in views:
 camData.sensor_width=36
 if name=='inset':
  # Both seals and both rounded returns come just into full view.
  eye=V((.213,-2.959,1.374))
  aimat=anchor+V((.021,-.042,1.363))
  shot(eye,aimat,57.05,(aimat-eye).length-.018,3.184)
 elif name=='window':
  eye=V((.311,-1.923,1.328))
  aimat=anchor+V((.267,.033,1.265))
  shot(eye,aimat,67.,(star-eye).length-.032,3.871)
 elif name=='super35':
  camData.sensor_width=24.89
  eye=star+V((.148,-.443,.034))
  aimat=star+V((-.011,.0,-.014))
  shot(eye,aimat,35.,(star-eye).length-.003,5.31)
 elif name=='portrait':
  eye=star+V((.079,-.717,.011))
  aimat=star+V((.001,.0,-.018))
  shot(eye,aimat,104.,(star-eye).length-.0031,5.84)
 elif name in ('star','glass'):
  eye=star+V((-.073,-1.116,.033))
  aimat=star+V((.004,.0,-.017))
  focus=(star-eye).length-.002
  if name=='glass':
   focus=(aimat-eye).length*(-.039-eye.y)/(aimat.y-eye.y)
  shot(eye,aimat,139.,focus,6.73)
 else:
  raise ValueError('Unknown insert camera '+name)
 scene.render.filepath=str(review/(prefix+'-'+name+'.jpg'))
 bpy.ops.render.render(write_still=True)
