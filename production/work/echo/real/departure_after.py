"""The wet pane, the impossible pause and the flight into yellow light."""
from shop import *
import thread

def track(keys,t):
 # Monotone cubic camera track with stationary endpoints. A pause or
 # reversal in any one axis has a zero tangent on just that axis.
 j=0
 while j<len(keys)-2 and keys[j+1][0]<t:j+=1
 a,b=keys[j:j+2]
 h=b[0]-a[0]
 u=sat((t-a[0])/h)
 values=[]
 for k in range(1,len(a)):
  def slope(i):
   if i==0 or i==len(keys)-1:return 0.
   m,q,r=keys[i-1:i+2]
   x=(q[k]-m[k])/(q[0]-m[0]);y=(r[k]-q[k])/(r[0]-q[0])
   return 0. if x*y<=0 else 2*x*y/(x+y)
  values.append(lerp(a[k],b[k],u*u*(3.-2.*u))+h*u*(1.-u)*((1.-u)*slope(j)-u*slope(j+1)))
 return values

def subject_time(t):
 # Two tenths of a second of the wave extend into the entire pullback.
 # The last visible breath comes to rest before the viewer touches it.
 u=sat(1.-t/5.396)
 return 7.6875-.2115*u**1.574

def stretch_actors():
 # Resample the original curves, including hand shapes, train movement,
 # water and lights. Keep the animated camera on real time.
 frames=[-2]+list(range(1,134,3))+[151,182]
 src=[1+24*subject_time((f-1)/24) for f in frames]
 for action in bpy.data.actions:
  for layer in action.layers:
   for strip in layer.strips:
    for bag in strip.channelbags:
     for fc in bag.fcurves:
      points=fc.keyframe_points
      values=[fc.evaluate(f) for f in src]
      if min(values)==max(values):
       xy=[1.,values[0]]
      else:
       xy=[x for f,v in zip(frames,values) for x in (float(f),v)]
      points.clear()
      points.add(len(xy)//2)
      points.foreach_set('co',xy)
      for p in points:p.interpolation='LINEAR'
      fc.update()

def pearl(unit,leaf):
 # A single pendant bead, contact line, thin film and a few satellites.
 # Use actual dielectric refraction here, including a closed back surface.
 glass=mat('One cold drop',0xf3fbff,.032,.0,0,.018)
 bs=principle(glass)
 setvalue(bs,'Transmission Weight',1.)
 setvalue(bs,'IOR',1.334)
 setvalue(bs,'Coat Roughness',.042)
 b=Batch('World in the glass')
 n=69
 pts=[];faces=[]
 R=.00686;x=.186;z=1.235
 # The new bead has gathered the film already on the window. Remove
 # connected water islands under it so no older streak bisects the lens.
 import bmesh
 for obj in leaf.children:
  if not obj.name.startswith(('The morning rain','The smallest beads')):continue
  bm=bmesh.new()
  bm.from_mesh(obj.data)
  gather=[v for v in bm.verts if (v.co.x-x)**2+(v.co.z-z)**2<.00845**2]
  seen=set(gather)
  while gather:
   v=gather.pop()
   for e in v.link_edges:
    w=e.other_vert(v)
    if w not in seen:seen.add(w);gather.append(w)
  if seen:
   bmesh.ops.delete(bm,geom=list(seen),context='VERTS')
   bm.to_mesh(obj.data)
   obj.data.update()
  bm.free()
 for i in range(31):
  q=(i/30-.5)*pi
  d=cos(q)*R;h=sin(q)*R
  for j in range(n):
   a=j*tau/n
   k=1.+.021*cos(3*a+q)+.016*cos(5*a-.37)
   e=k*d*cos(a)
   v=k*d*sin(a)
   pts.append((x+e*(1.-.056*v/R),-.025-(.862 if h>0 else .017)*h,
        z+v*(1.023+.094*(v/R)**3)))
   if i:
    p=i*n+j;r=i*n+(j+1)%n
    faces.append((p-n,r-n,r,p))
 b.emit(pts,faces,glass)
 thread.tube(b,unit.water,[((x+.00061*sin(k*.329),-.02512,z+.00427+.0013*k),
     .00018+.00047*exp(-.4*k)+.00013*sin(.354*k)**2) for k in range(33)],9)
 r=random.Random(429)
 for i in range(126):
  a=r.uniform(0,tau);d=r.uniform(.0079,.031)
  unit.bead(b,x+d*cos(a),-.02509,z+d*sin(a),.000093+.00064*r.random()**4,1.+.38*r.random())
 mount(smooth(b.done()),leaf)
 return V((x-.000071,-.0396,z+.00039))

def return_to_star(data,hand):
 camData.sensor_width=36.
 camData.clip_start=.00051
 camData.dof.aperture_ratio=1.163
 scene.render.motion_blur_shutter=.355
 unit=data['unit']
 bead=pearl(unit,data['leaves'][1])
 gold=[principle(m).inputs['Emission Strength'] for m in hand.data.materials if m.name.startswith('Ochre felt')]
 stretch_actors()
 # Derive the optical path from the animated object itself. In particular
 # the rack lands on a moving stitch, not the center of the window.
 stars=[];body=[]
 for f in range(1,134,6):
  scene.frame_set(f)
  q=hand.matrix_world@V((.00317,-.02857,.06381))
  stars.append(((f-1)/24,*q))
  body.append(((f-1)/24,*data['car'].matrix_world.translation))
 anchor=data['car'].matrix_world.translation.copy()
 held=V(stars[-1][1:])
 # t, track X, track Y, track Z, lens, iris
 rail=[
  (-.314,.174,-.211,1.237,101.,8.41),
  (.458,.177,-.252,1.239,102.,8.64),
  (.789,.224,-.376,1.244,111.,8.06),
  (1.193,.295,-.671,1.256,128.,6.431),
  (1.782,.323,-1.138,1.294,104.,4.717),
  (2.533,.311,-1.923,1.328,67.,3.871),
  (3.827,.254,-2.659,1.359,59.8,3.346),
  (5.411,.213,-2.959,1.374,57.05,3.184)]
 def flight(t,fr):
  x,y,z,lens,iris=track(rail,t)
  eye=V((x,y,z))
  q=V(track(stars,t))
  dew=bead+V(track(body,t))
  # Stay on the water until the rack begins, then cross the pane.
  pivot=q+V((.002,.0,-.014*sm(.497,1.317,t)))
  turn=sm(.413,1.174,t)
  aimat=dew.lerp(pivot,turn)
  aimat=aimat.lerp(anchor+V((.267,.033,1.265)),sm(1.364,2.714,t))
  aimat=aimat.lerp(anchor+V((.021,-.042,1.363)),sm(2.558,5.414,t))
  glass=(dew-eye).length-.00428
  textile=(q-eye).length
  # Pull optical power linearly in diopters, as on the focus barrel.
  focus=1./lerp(1./glass,1./textile,sm(.427,1.139,t))
  focus=lerp(focus,(aimat-eye).length-.018,sm(2.209,4.019,t))
  if t>5.558:
   u=sat((t-5.558)/1.942)
   speed=u**3*(10.+u*(-15.+6.*u))
   # A tiny arc into the right window. By the time we pass through the
   # glass the needle and camera are already on a single optical axis.
   eye=eye.lerp(held+V((0,-.019,.0011)),speed)
   eye.x+=.090*sin(speed*pi)
   eye.z+=.024*sin(speed*pi)
   aimat=aimat.lerp(held,sm(5.578,6.964,t))
   focus=lerp((aimat-eye).length-.018,(held-eye).length,sm(5.558,6.497,t))
   iris+=3.139*sm(5.619,6.913,t)+21.4*sm(6.911,7.469,t)
  strength=.463+1.161*sm(6.78,7.198,t)+16.1*sm(7.156,7.476,t)
  for socket in gold:
   socket.default_value=strength
   key(socket,'default_value',f=fr)
  shot(eye,aimat,lens,focus,iris)
 render('after',7.5,flight)
