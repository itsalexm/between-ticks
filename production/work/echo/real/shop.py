import bpy,os,sys,math,json,random,struct,time
from mathutils import Vector as V,Euler,Matrix,Quaternion
from pathlib import Path
from math import sin,cos,tan,pi,radians,exp,sqrt,atan2,acos,tau
from random import random as rand,uniform,choice
root=Path(__file__).resolve().parent.parent
assets=root/'assets';review=root/'review';frames=root/'bakes'
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def arg(key,fallback=''):
 return argv[argv.index(key)+1] if key in argv else fallback
def lerp(a,b,t):return a+(b-a)*t
def sat(t):return min(1,max(0,t))
def sm(a,b,t):
 f=sat((t-a)/(b-a));return f*f*(3-2*f)
def lin(c):
 if type(c)==int:return tuple((x/255.)**2.2 for x in [c>>16&255,c>>8&255,c&255])
 return tuple(c)
def rgba(c):return (*lin(c),1)
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(56132)
scene=bpy.context.scene
scene.render.engine='CYCLES'
from device_bt import configure_cycles
backend=configure_cycles(scene)
review.mkdir(parents=True,exist_ok=True)
scene.cycles.samples=int(arg('samples','8'));scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.065
scene.cycles.denoiser='OPENIMAGEDENOISE'
if hasattr(scene.cycles,'denoising_use_gpu'):scene.cycles.denoising_use_gpu=backend!='CPU'
if 'opt' in argv and backend=='OPTIX':scene.cycles.denoiser='OPTIX'
scene.cycles.max_bounces=5;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=3;scene.cycles.transmission_bounces=4
scene.cycles.volume_bounces=1;scene.cycles.transparent_max_bounces=6
scene.cycles.sample_clamp_indirect=7
scene.cycles.blur_glossy=.69
scene.cycles.use_light_tree=True
scene.render.use_persistent_data=True
scene.render.resolution_x=int(arg('w',1040));scene.render.resolution_y=int(arg('h',780));scene.render.resolution_percentage=100
scene.render.fps=24;scene.frame_start=1
scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=98
scene.render.use_motion_blur=True;scene.render.motion_blur_shutter=.448
scene.render.film_transparent=False
scene.view_settings.view_transform='AgX'
try: scene.view_settings.look='AgX - Medium High Contrast'
except: pass
scene.view_settings.exposure=.1
scene.world=bpy.data.worlds.new('Late winter');scene.world.use_nodes=True
def sky(c,i):
 w=scene.world.node_tree.nodes.get('Background')
 w.inputs['Color'].default_value=rgba(c);w.inputs['Strength'].default_value=i
sky(0x95b6df,.14)
def link(d,name=''):
 o=bpy.data.objects.new(name if name else d.name,d);scene.collection.objects.link(o);return o
def node(m,kind):
 return m.node_tree.nodes.new(type="ShaderNode"+kind)
def setvalue(n,k,c):
 if k in n.inputs:n.inputs[k].default_value=c
def wire(m,s,t):m.node_tree.links.new(s,t)
def inp(m,s,t,k):
 if isinstance(s,bpy.types.NodeSocket):wire(m,s,t.inputs[k])
 elif t.inputs[k].type=='RGBA' and type(s) in [tuple,list] and len(s)==3:t.inputs[k].default_value=(*s,1)
 else:t.inputs[k].default_value=s
def mixNode(m,a,b,f,mode='MIX'):
 x=node(m,'MixRGB');x.blend_type=mode
 inp(m,a,x,1);inp(m,b,x,2);inp(m,f,x,0);return x.outputs[0]
def mathNode(m,method,x,y=None):
 n=node(m,'Math');n.operation=method;inp(m,x,n,0)
 if y!=None:inp(m,y,n,1)
 return n.outputs[0]
def ramp(m,f,a,b,c1,c2):
 x=node(m,'ValToRGB')
 for p,t,c in zip(x.color_ramp.elements,[a,b],[c1,c2]):
  p.position=t;p.color=rgba(c)
 inp(m,f,x,0);return x.outputs[0]
def coords(m,slot='Object'):return node(m,'TexCoord').outputs[slot]
def scaleUV(m,vector,scale):
 x=node(m,'VectorMath');x.operation='MULTIPLY';inp(m,vector,x,0);inp(m,scale,x,1);return x.outputs[0]
def noise(m,scale=1,detail=3,distort=0,vec=None):
 n=node(m,'TexNoise')
 if vec is None:vec=coords(m)
 inp(m,vec,n,'Vector');inp(m,scale,n,'Scale');inp(m,detail,n,'Detail');inp(m,distort,n,'Distortion')
 return n.outputs[0]
def bump(m,f,height=.0006,strength=.27):
 b=node(m,'Bump');inp(m,height,b,'Distance');inp(m,strength,b,'Strength');inp(m,f,b,'Height')
 wire(m,b.outputs[0],principle(m).inputs['Normal'])
def principle(m):return m.node_tree.nodes.get('Principled BSDF')
def mat(name,c,r=.52,metal=0,e=0,coat=0):
 m=bpy.data.materials.new(name);m.diffuse_color=rgba(c)
 m.use_nodes=True;b=principle(m)
 setvalue(b,'Base Color',rgba(c));setvalue(b,'Roughness',r);setvalue(b,'Metallic',metal);setvalue(b,'Coat Weight',coat)
 if e:setvalue(b,'Emission Color',rgba(c));setvalue(b,'Emission Strength',e)
 return m
def aged(name,c,r=.52,m=.15,scale=1,grain=.001,coat=.0):
 x=mat(name,c,r,m,0,coat);a=principle(x)
 f=noise(x,scale*2.2,4,.35)
 inp(x,ramp(x,f,.18,.84,tuple(v*.34 for v in lin(c)),tuple(v*1.19 for v in lin(c))),a,'Base Color')
 inp(x,mathNode(x,'ADD',r*.43,mathNode(x,'MULTIPLY',f,r*1.17)),a,'Roughness')
 if grain:bump(x,noise(x,scale*94,3,.3),grain,.53)
 return x
def image(m,path,uv=None):
 n=node(m,'TexImage')
 n.image=bpy.data.images.load(str(path),check_existing=True)
 if uv is not None:wire(m,uv,n.inputs[0])
 return n
def mesh(name,points,faces,mat=None,keys=None):
 data=bpy.data.meshes.new(name);data.from_pydata(points,[],faces);data.update()
 if isinstance(mat,(list,tuple)):
  for mi in mat:data.materials.append(mi)
  if keys is not None:
   for p,k in zip(data.polygons,keys):p.material_index=k
 elif mat:data.materials.append(mat)
 return link(data)
def empty(name='Motion'):
 return link(None,name)
def at(o,p):o.location=p;return o
def bevel(o,w,steps=3):
 if w>0:
  b=o.modifiers.new('Machined edge','BEVEL');b.width=w;b.segments=steps;b.harden_normals=True
  try:o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
  except:pass
 return o
def duplicate(o,delta=(0,0,0)):
 d=o.copy();scene.collection.objects.link(d);d.location=o.location+V(delta);return d
def mount(obj,parent):obj.parent=parent;return obj
def group(name,children):
 parent=empty(name)
 for o in children:mount(o,parent)
 return parent
unitfaces=[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]
class Batch:
 def __init__(self,name='Structures'):
  self.name=name;self.p=[];self.f=[];self.mats=[];self.idx=[]
 def emit(self,pts,faces,m):
  if m not in self.mats:self.mats.append(m)
  key=self.mats.index(m);i=len(self.p);self.p.extend(pts)
  for face in faces:self.f.append(tuple(i+k for k in face));self.idx.append(key)
 def quad(self,m,*p):self.emit(p,[(0,1,2,3)],m)
 def box(self,m,x,y,z,a,b,d):
  self.emit([(x+i*a/2,y+j*b/2,z+k*d/2) for k in (-1,1) for j in (-1,1) for i in (-1,1)],unitfaces,m)
 def cylinder(self,m,p,q,r,n=8,end=None,caps=True):
  p=V(p);q=V(q);d=(q-p).normalized();a=d.orthogonal().normalized();b=d.cross(a)
  if end is None:end=r
  pts=[v+(a*cos(tau*i/n)+b*sin(tau*i/n))*rad for v,rad in [(p,r),(q,end)] for i in range(n)]
  faces=[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)]
  if caps:faces.extend([tuple(range(n-1,-1,-1)),tuple(range(n,2*n))])
  self.emit(pts,faces,m)
 def done(self,w=0,s=2):return bevel(mesh(self.name,self.p,self.f,self.mats,self.idx),w,s)
def box(m,x,y,z,w,h,d,bev=0,name=''):
 b=Batch(name or m.name);b.box(m,0,0,0,w,h,d)
 return at(b.done(bev,3),(x,y,z))
def cylinder(m,a,b,r,n=32,bev=0):
 o=Batch(m.name);o.cylinder(m,a,b,r,n);return o.done(bev,2)
def ell(m,x,y,z,a,b,c,n=32):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=n//2,location=(x,y,z))
 ob=bpy.context.object;ob.scale=(a,b,c);ob.data.materials.append(m);smooth(ob)
 return ob
def smooth(o):
 for p in o.data.polygons:p.use_smooth=True
 return o
def circle(m,p,r,t,rot=(0,0,0),n=48):
 bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=p,rotation=rot,major_segments=n,minor_segments=8)
 o=bpy.context.object;o.data.materials.append(m);return smooth(o)
def curve(m,points,w=.01,cyclic=False,bezier=True):
 data=bpy.data.curves.new(m.name,'CURVE');data.dimensions='3D';data.bevel_depth=w;data.bevel_resolution=2
 spline=data.splines.new('BEZIER' if bezier else 'POLY')
 if bezier:
  spline.bezier_points.add(len(points)-1)
  for p,c in zip(spline.bezier_points,points):p.co=c;p.handle_left_type='AUTO';p.handle_right_type='AUTO'
 else:
  spline.points.add(len(points)-1)
  for p,c in zip(spline.points,points):p.co=(*c,1)
 spline.use_cyclic_u=cyclic;data.materials.append(m)
 return link(data)
def aim(o,p):
 o.rotation_euler=(V(p)-o.location).to_track_quat('-Z','Y').to_euler()
def light(name,p,c,power,diameter=1,target=None,ysize=0,kind=None):
 kind=kind or ('AREA' if target is not None else 'POINT')
 l=bpy.data.lights.new(name,kind);l.color=lin(c);l.energy=power
 if kind=='AREA':
  l.shape='RECTANGLE' if ysize else 'DISK';l.size=diameter
  if ysize:l.size_y=ysize
 elif kind in ('POINT','SPOT'):l.shadow_soft_size=diameter/2
 o=at(link(l),p)
 if target is not None:aim(o,target)
 return o
def key(ob,*props,f=None):
 for prop in props:ob.keyframe_insert(data_path=prop,frame=f)
from device_bt import load_typeface as fonts
def lettering(msg,m,p,size,font=None,orientation=(pi/2,0,0),align='CENTER'):
 d=bpy.data.curves.new('Letterpress','FONT');d.body=msg;d.align_x=align;d.align_y='CENTER';d.size=size;d.materials.append(m)
 if font:d.font=font
 o=at(link(d),p);o.rotation_euler=orientation;return o
camData=bpy.data.cameras.new('Anamorphic');camera=link(camData);scene.camera=camera;camData.clip_start=.001;camData.clip_end=1500
camData.sensor_fit='HORIZONTAL';camData.sensor_width=36;camData.dof.use_dof=True;camData.dof.aperture_blades=9
camData.dof.aperture_ratio=1.28
def shot(p,target,lens,distance,ap,bank=0):
 camera.location=p;aim(camera,target)
 camera.rotation_euler.rotate_axis('Z',bank)
 camData.lens=lens;camData.dof.focus_distance=distance;camData.dof.aperture_fstop=ap
def show(frame,path):
 scene.frame_set(frame);scene.render.filepath=str(path)
 bpy.ops.render.render(write_still=True)
def save(name):
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(root/'real'/(name+'.blend')),compress=True)
def headroom(scene,*unused):
 # On long renders leave thermal and display headroom, never change driver settings.
 if 'rush' in argv:
  if scene.frame_current%6!=4:return
 elif scene.frame_current%2!=0:return
 import subprocess,shutil
 util=shutil.which('nvidia-smi')
 if not util:return
 try:
  for j in range(3 if 'rush' in argv else 7):
   stat=subprocess.check_output([util,'--query-gpu=temperature.gpu','--format=csv,noheader,nounits'],creationflags=0x08000000 if os.name=='nt' else 0,timeout=3)
   if int(stat.splitlines()[0])<(83 if j==0 else 80):break
   time.sleep(1)
 except (OSError,ValueError,IndexError,subprocess.SubprocessError):
  pass
def render(name,seconds,animate):
 scene.frame_end=int(24*seconds)
 for fr in range(0,scene.frame_end+2):
  t=(fr-1)/24
  animate(t,fr)
  key(camera,'location','rotation_euler',f=fr);key(camData,'lens',f=fr)
  key(camData.dof,'focus_distance','aperture_fstop',f=fr)
 if 'save' in argv:
  scene.frame_set(1);save(name)
 if 'movie' in argv:
  if 'hot' not in argv:bpy.app.handlers.render_write.append(headroom)
  folder=((root/'rushes') if 'rush' in argv else frames)/name;folder.mkdir(exist_ok=True,parents=True)
  if 'rush' in argv:scene.frame_step=int(arg('step',3))
  scene.render.filepath=str(folder/'f')
  scene.frame_start=int(arg('from',1));scene.frame_end=int(arg('to',scene.frame_end));scene.render.use_overwrite='skip' not in argv
  bpy.ops.render.render(animation=True)
 else:
  for t in arg('at','0').split(','):
   show(max(1,round(float(t)*24)+1),review/(name+'-'+t+'.jpg'))
