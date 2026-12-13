"""Two knocks from inside the carriage. Invoke on an unsaved copy in memory.
blender --background --factory-startup --disable-autoexec ../../../real/after.blend -P answer.py -- check
Modes: check or preview or render. Everything is driven by the original camera.
"""
import bpy, sys, math, json, os, time
from pathlib import Path
import numpy as np
from mathutils import Matrix,Vector,Quaternion,Euler
from bpy_extras.object_utils import world_to_camera_view

args=sys.argv[sys.argv.index('--')+1:]
mode=args[0]
here=Path(__file__).resolve().parent
root=here.parents[2]
scene=bpy.context.scene
assert Path(bpy.data.filepath).stem=='after' and scene.render.resolution_x==1920
objects=bpy.data.objects
child,hand,arm,sleeve,leaf=[objects[n] for n in ('June','The star','Small sleeve','Small sleeve.001','Right leaf.003')]
train=child.parent
cam=scene.camera
family=[ob for ob in objects if ob.parent==train and ob.name.startswith(('Her guardian','Mother • in profile','Waves in her hair','Guardian • sleeves','A hand on the coat'))]
print('Child and guardian:',[a.name for a in family],flush=True)
STAR=Vector((.00317,-.02857,.06381))
FIRST,LAST=89,131

def smooth(a,b,x):
 k=max(0,min(1,(x-a)/(b-a)))
 return k*k*(3-2*k)
def cubic(t,ks):
 # Monotone Hermite. The reversals are asymmetric. Keys can fall between
 # shutter centers and the motion blur sees those changes.
 if t<=ks[0][0]:return ks[0][1]
 if t>=ks[-1][0]:return ks[-1][1]
 def d(i):
  if i in (0,len(ks)-1):return 0
  a,b,c=ks[i-1:i+2]
  u=(b[1]-a[1])/(b[0]-a[0]);v=(c[1]-b[1])/(c[0]-b[0])
  return 0 if u*v<=0 else 2*u*v/(u+v)
 for i,(a,b) in enumerate(zip(ks,ks[1:])):
  if a[0]<=t<=b[0]:
   h=b[0]-a[0];u=(t-a[0])/h
   return a[1]+smooth(0,1,u)*(b[1]-a[1])+h*u*(1-u)*((1-u)*d(i)-u*d(i+1))
def rot(a,k):return Matrix.Rotation(a,3,k)
def unit(v):return v.normalized()
def interp(a,b,k):return a*(1-k)+b*k
def key(o,t,*props):
 for name in props:o.keyframe_insert(data_path=name,frame=t)
def pos(t):
 lo=math.floor(t)
 scene.frame_set(int(lo),subframe=float(t-lo))
def getco(o):
 xyz=np.empty(len(o.data.vertices)*3,dtype=np.float32)
 o.data.vertices.foreach_get('co',xyz)
 return xyz.reshape((-1,3))
def scalar_projection(x,m):
 return x[:,0]*m[1][0]+x[:,1]*m[1][1]+x[:,2]*m[1][2]

# At impact a few millimetres of the knit and its raised star yield against
# the inner face. A gentle soft limit keeps the yarn profile away from the pane.
normal=rot(.052,'X')@rot(-.021,'Z')
verts=getco(hand);depth=scalar_projection(verts,normal)
surface=float(depth.min())+.0046
excess=surface-depth
push=.5*(excess+np.sqrt(excess**2+.00042**2))
pressure=push[:,None]*np.array(normal[1],dtype=np.float32)[None,:]
pressure[:,0]+=(verts[:,0]-.001)*.018*np.exp(-((depth-surface)/.009)**2)
pressure[:,2]+=(verts[:,2]-.064)*.009*np.exp(-((depth-surface)/.009)**2)
# Apply only the normal component at full compression. No flat cut through
# raised wool, even on the line where two yarn loops cross.
pressure+=np.maximum(.000025,excess-scalar_projection(pressure,normal))[:,None]*np.array(normal[1],dtype=np.float32)[None,:]
hand.shape_key_add(name='Hand at rest',from_mix=False)
crush=hand.shape_key_add(name='Yield of the knit',from_mix=False)
crush.data.foreach_set('co',(verts+pressure).astype('f').ravel())
crush.value=0.
held=Vector(STAR)
at_star=np.linalg.norm(verts-np.array(STAR),axis=1).argmin()
print('STAT minimum glove y',float(depth.min()),'compression',float(push.max()),'star-offset',tuple(pressure[at_star]),flush=True)
# Collect the unmodified motion first. The source is a long, slow wave.
times=sorted(set([float(i) for i in range(FIRST-2,LAST+3)] + [i/4 for j in (110,123) for i in range(4*j-7,4*j+12)]))
reference=[]
for t in times:
 pos(t)
 reference.append((t,cam.matrix_world.translation.copy(),train.matrix_world.copy(),child.matrix_world.copy(),
   hand.matrix_world.copy(),arm.location.copy(),sleeve.location.copy(),leaf.matrix_world.translation.y-.025,
   [(o,o.location.copy(),o.scale.copy(),(o.rotation_quaternion.copy() if o.rotation_mode=='QUATERNION' else o.rotation_euler.copy())) for o in family]))
for ob in (child,arm,sleeve,hand,*family):ob.animation_data_clear()

def bone(ob,a,b,t):
 v=b-a;L=v.length
 ob.rotation_euler=Euler((math.atan2(v.y,-v.z),-math.asin(min(.9999,max(-.9999,v.x/L))),0),'YXZ')
 ob.location=a;ob.scale.z=L/.206
 key(ob,t,'location','rotation_euler','scale')
def knot(t,base):
 return cubic(t,[(FIRST-1.,0.),*base,(LAST+1.,0.)])
def animate(t,eye,train_matrix,atrest,mitt,shoulder,elbow,glass,guardian):
 # Block the approach along the camera ray. This keeps the girl's eye
 # exactly in the established frame while giving her arm room to extend.
 # The station, camera, lens, focus and father retain all original keys.
 lean=smooth(88,99.2,t)*(1-smooth(124.25,132,t))
 scale=1.-.096*lean
 # Preserve the contact of the adult's fingers against the shoulder.
 # The adult comes forward on the very same ray as the little girl.
 for ob,loc,size,angle in guardian:
  ob.location=(train_matrix.inverted()@eye).lerp(loc,scale)
  ob.scale=size*scale
  prop='rotation_quaternion' if ob.rotation_mode=='QUATERNION' else 'rotation_euler'
  setattr(ob,prop,angle)
  key(ob,t,'location','scale',prop)
 trans=eye.lerp(atrest.translation,scale)
 child.location=train_matrix.inverted()@trans
 child.scale=(scale,)*3
 key(child,t,'location','scale')
 rootMat=atrest.to_3x3()
 child.rotation_euler=(train_matrix.to_3x3().inverted()@rootMat).to_euler(child.rotation_mode)
 key(child,t,'rotation_euler')
 current=Matrix.Translation(trans)@(rootMat*scale).to_4x4()

 # Elbow leads, loose wrist curls as the elbow approaches. The second
 # pullback travels less far and down a different path.
 wind=knot(t,[(93,.047),(98,.441),(103.25,1.),(105,.92),(108,.213),
     (109.90,0.),(110.94,0.),(112,.041),(114.6,.573),(117.77,.812),
     (119,.734),(121.38,.188),(122.93,0.),(123.8,0.),(125,.035),(126.8,.163),(129,.075)])
 horizontal=knot(t,[(94,.0003),(101,.0215),(103.55,.0267),(106,.018),
     (109.98,-.0128),(111.32,-.0142),(113.38,-.0053),(117.72,.0255),
     (119.14,.022),(122.84,-.0041),(124.08,-.0052),(127.12,.005),(130,.0017)])
 vertical=knot(t,[(94,.0042),(98,-.003),(102.03,-.026),(104.5,-.019),
     (109.1,.0158),(110.4,.0143),(112.8,.0061),(116.86,-.0154),
     (118.41,-.0138),(122.7,.022),(124,.02),(127.4,-.0025),(129.7,-.0007)])
 retreat=knot(t,[(93,.006),(96.65,.019),(98.35,.056),(102.85,.161),(104.14,.144),
     (107.56,.045),(109.57,.0014),(109.94,0.),(110.63,0.),(111.5,.0087),
     (114.51,.088),(117.25,.123),(119,.102),(121.1,.038),(122.51,.0021),
     (122.94,0.),(123.84,0.),(125,.013),(127.16,.039),(129,.019)])
 squash=knot(t,[(109.5,0.),(110.,1.),(110.42,.89),(111.32,0.),
     (122.58,0.),(123.,1.),(123.52,.82),(124.59,0.)])
 # Side-to-side follow-through is carried by the weight of the damp cuff.
 curl=knot(t,[(96,.024),(103.81,.239),(107.93,.092),(109.7,-.067),
   (111.24,-.104),(113.62,-.03),(118.14,.213),(121.51,.071),(122.87,-.029),
   (124.12,-.081),(126.4,-.024),(128.32,.052)])
 turn=rot(curl,'Y')@normal
 target=mitt.to_quaternion().slerp(turn.to_quaternion(),smooth(88,101,t)*(1-smooth(125,132,t))).to_matrix()
 target=rot(-wind*.662,'X')@target@rot(-wind*.441,'Z')
 # As fleece packs, the rigid wrist continues a few millimetres, then
 # rebounds. A small air gap, well below a projected pixel, avoids z-fighting.
 crush.value=squash;key(crush,t,'value')
 wrist=eye.lerp(mitt.translation,scale)
 wrist.x+=horizontal;wrist.z+=vertical
 wrist.y=interp(mitt.translation.y,glass+.00020-(surface-.0046*(1-squash))*scale,lean)+retreat
 hand.location=current.inverted()@wrist
 hand.rotation_quaternion=(rootMat.transposed()@target).to_quaternion()
 key(hand,t,'location','rotation_quaternion')
 # Two-link inverse kinematics. Keep the source bend plane as a guide,
 # letting the elbow move outward as the hand returns toward the child.
 local=hand.location.copy()
 reach=local-shoulder
 oldWrist=atrest.inverted()@mitt.translation
 guide=elbow-(oldWrist+shoulder)*.5
 v=unit(reach)
 elbow2=(local+shoulder)*.5+unit(guide-v*guide.dot(v))*math.sqrt(max(.00001,.206**2-.25*reach.length_squared))
 bone(arm,shoulder,elbow2,t);bone(sleeve,elbow2,local,t)
 if reach.length>.413:print('OVERREACH',t,reach.length)
for row in reference:animate(*row)
for ob in (child,hand,arm,sleeve,hand.data.shape_keys,*family):
 for layer in ob.animation_data.action.layers:
  for strip in layer.strips:
   for bag in strip.channelbags:
    for fc in bag.fcurves:
     for p in fc.keyframe_points:p.interpolation='LINEAR'
     fc.update()
def analysis():
 report=[]
 cuff=getco(sleeve)
 for t in times:
  pos(t)
  m=hand.matrix_world
  glass=leaf.matrix_world.translation.y-.025
  q=m@(STAR+Vector(pressure[at_star])*crush.value)
  ndc=world_to_camera_view(scene,cam,q)
  x=ndc.x*1920;y=(1-ndc.y)*1440
  gap=np.min(scalar_projection(verts, m)+(scalar_projection(pressure,m)*crush.value))+m[1][3]-glass
  gap2=np.min(scalar_projection(cuff,sleeve.matrix_world))+sleeve.matrix_world[1][3]-glass
  row=dict(frame=t,seconds=162.5+(t-1)/24,star=[x,y],wide=[ndc.x,(y-263)/914],
           gap=float(gap),sleeve=float(gap2),scale=sleeve.scale.z,wrist=list(hand.matrix_world.translation))
  report.append(row)
  if t%1==0 or gap<.001:print('FRAME',t,'STAR',round(x,2),round(y,2),'GAPS mm',round(float(gap)*1000,3),round(float(gap2)*1000,3),'forearm',round(sleeve.scale.z,5),flush=True)
 (here/'star.json').write_text(json.dumps(report,indent=1))
if mode=='check':analysis()
elif mode=='scene':
 # Persist the corrective animation, which originally lived only in memory.
 scene.frame_start,scene.frame_end=FIRST,LAST
 scene.frame_set(110)
 scene.render.filepath='//../bakes/answer/f'
 scene.timeline_markers.new('First tap',frame=110)
 scene.timeline_markers.new('Second tap',frame=123)
 scene.cycles.device='CPU'
 scene.cycles.denoising_use_gpu=False
 target=root/'real'/'answer.blend'
 if target.exists():raise FileExistsError(target)
 bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
 bpy.ops.wm.open_mainfile(filepath=str(target),load_ui=False,use_scripts=False)
 s=bpy.context.scene
 assert s.camera and [s.frame_start,s.frame_end]==[89,131]
 assert not list(bpy.utils.blend_paths(absolute=False,packed=False))
 poses=[]
 for f in [103,110,117,123]:
  s.frame_set(f)
  poses.append(tuple(bpy.data.objects['The star'].matrix_world.translation))
 assert len(set(poses))==4
 print('Verified the two-tap scene',len(bpy.data.objects),len(bpy.data.actions),len(poses))
else:
 sys.path.insert(0,str(root/'real'))
 from device_bt import configure_cycles
 configure_cycles(scene)
 scene.render.use_persistent_data=True
 if mode=='render':
  assert (scene.cycles.samples,scene.render.resolution_percentage,scene.render.image_settings.quality)==(39,100,98)
  dest=root/'bakes'/'answer'
  dest.mkdir(exist_ok=True)
  scene.render.filepath=str(dest/'f')
  scene.render.use_overwrite=False
  scene.frame_start=int(args[1]) if len(args)>1 else FIRST
  scene.frame_end=int(args[2]) if len(args)>2 else LAST
  assert FIRST <= scene.frame_start <= scene.frame_end <= LAST
  def headroom(frame,*unused):
   import subprocess
   # Never adjust the driver's controls. Yield between frames with extra
   # time for other apps when the GPU is warm.
   time.sleep(.74)
   try:
    for j in range(8):
     t=subprocess.check_output(['nvidia-smi','--query-gpu=temperature.gpu','--format=csv,noheader,nounits'],creationflags=0x08000000 if os.name=='nt' else 0,timeout=3)
     if int(t.splitlines()[0])<(82 if j==0 else 78):return
     time.sleep(1.15)
   except (OSError,subprocess.SubprocessError,ValueError):pass
  bpy.app.handlers.render_write.append(headroom)
  bpy.ops.render.render(animation=True)
 elif mode=='preview':
  scene.render.use_border=True
  scene.render.use_crop_to_border=True
  scene.render.border_min_x=.488
  scene.render.border_max_x=.81
  scene.render.border_min_y=.077
  scene.render.border_max_y=.598
  scene.cycles.samples=int(args[1])
  scene.render.resolution_percentage=int(args[2])
  for f in args[3:]:
   scene.frame_set(int(f))
   scene.render.filepath=str(here/('test-'+f+'.jpg'))
   bpy.ops.render.render(write_still=True)
 else:raise ValueError(mode)
