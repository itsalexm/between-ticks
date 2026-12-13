import bpy,random,math,struct,os
from mathutils import Vector as V
from math import sin,cos,tau,sqrt,pi
from pathlib import Path
root=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
random.seed(3183)
def material(name,c,metal,rough):
 m=bpy.data.materials.new(name); m.diffuse_color=(*c,1);m.use_nodes=True
 b=m.node_tree.nodes.get('Principled BSDF')
 b.inputs['Base Color'].default_value=m.diffuse_color
 b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough
 return m
mats=[material(*a) for a in [
 ('Kapton',(.94,.39,.042),.85,.28),('Frame',(.47,.53,.57),.8,.25),('Carbon',(.022,.026,.03),.47,.34),('Ceramic',(.94,.87,.72),.28,.46),('Silicon',(.011,.032,.111),.54,.19), ('Copper',(.62,.128,.029),.71,.32),('Film',(.88,.652,.19),.83,.17),('Reflector',(.6,.653,.678),.64,.46)]]
objects=[]
def assembly(name):
 global verts,faces,colors,label
 verts=[];faces=[];colors=[];label=name
def flush():
 d=bpy.data.meshes.new(label);d.from_pydata(verts,[],faces);d.update()
 for m in mats:d.materials.append(m)
 for p,mat in zip(d.polygons,colors):p.material_index=mat
 ob=bpy.data.objects.new(label,d);scene.collection.objects.link(ob)
 objects.append(ob)
def face(c,*p):
 idx=len(verts);verts.extend(p);faces.append(tuple(range(idx,idx+len(p))));colors.append(c)
def box(c,x,y,z,a,b,d):
 p=[V((x+i*a/2,y+j*b/2,z+k*d/2)) for k in (-1,1) for j in (-1,1) for i in (-1,1)]
 for ids in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]:face(c,*[p[i] for i in ids])
def basis(n):
 n=V(n).normalized();a=n.orthogonal().normalized()
 return a,n.cross(a),n
def ring(c,o,n,h0,h1,r0,r1,count=24):
 a,b,n=basis(n);o=V(o)
 def pt(i,h,r):return o+n*h+(a*cos(i*tau/count)+b*sin(i*tau/count))*r
 for j in range(count):
  if r0==0:face(c,pt(j,h0,0),pt(j+1,h1,r1),pt(j,h1,r1))
  elif r1==0:face(c,pt(j,h0,r0),pt(j+1,h0,r0),pt(j,h1,0))
  else:face(c,pt(j,h0,r0),pt(j+1,h0,r0),pt(j+1,h1,r1),pt(j,h1,r1))
def rod(c,p,q,r,n=7):
 d=V(q)-V(p)
 ring(c,p,d,0,d.length,r,r,n)
assembly('Gold thermal blanket')
box(2,0,0,0,1.76,1.42,1.54)
for a,b,o in [((.9,0,0),(0,0,.78),(0,-.722,0)),((.9,0,0),(0,.72,0),(0,0,.78)),((0,.72,0),(0,0,.78),(.9,0,0))]:
 for sign in [-1,1]:
  u=V(a);v=V(b)*sign;w=V(o)*sign
  p={}
  for j in range(13):
   for i in range(13):
    p[i,j]=w*(1+random.uniform(.015,.072))+u*((i-6)/6)+v*((j-6)/6)
    if i and j:
     A,B,C,D=p[i-1,j-1],p[i,j-1],p[i,j],p[i-1,j]
     face(0,A,B,C);face(0,A,C,D)
flush()
assembly('Flight chassis and equipment')
for s in [-1,1]:
 for d in [-1,1]:
  box(1,.9*s,.73*d,0,.073,.071,1.69)
  box(1,0,.73*d,.79*s,1.85,.064,.065)
  box(1,.9*s,0,d*.79,.067,1.49,.066)
  for i in range(7):box(2,.88*s,.726*d,(i-3)*.22,.053,.098,.037)
 box(6,s*.62,0,.835,.03,1.44,.034)
 box(1,s*.946,0,0,.091,1.39,.083)
 rod(2,(s*.85,0,0),(s*1.87,0,0),.14,14)
 for i in range(5):rod(6,(s*(1.122+.131*i),0,0),(s*(1.17+.131*i),0,0),.152,12)
 for j in range(3):box(1,-.76,.82*s,(j-1)*.21,.266,.155,.144)
 for i in range(9):box(2,s*.54,-.82,-.34+.036*i,.38,.045,.023)
 box(3,s*.54,-.782,-.196,.422,.066,.418)
 for x in [-.72,.72]:
  rod(1,(x,s*.561,-.78),(x,s*.561,-.94),.106)
  ring(2,(x,s*.561,-.94),(0,0,-1),0,.232,.074,.152,12)
  ring(1,(x,s*.561,-.94),(0,0,-1),.22,.237,.152,.154,12)
 rod(1,(s*.84,-.69,.42),(s*1.38,-1.17,2.07),.017)
 rod(3,(s*1.38,-1.17,2.07),(s*1.45,-1.24,2.284),.033)
flush()
for sign in [-1,1]:
 assembly('Photovoltaic array '+str(sign))
 for k in range(4):
  x=sign*(2.46+1.36*k)
  box(2,x,.0,0,1.348,.081,2.34)
  for i in range(2):
   for j in range(4):
    box(4,x+(i-.5)*.657,-.048,(j-1.5)*.578,.635,.021,.561)
  for i in range(-2,3):
   box(1,x+i*.33,-.059,0,.009,.009,2.29)
  for j in range(-4,5):
   box(1,x,-.06,j*.287,1.318,.009,.009)
  for i in [-1,1]:
   box(1,x+.668*i,0,0,.024,.113,2.39)
   box(1,x,0,1.179*i,1.35,.101,.023)
   box(6,x+.651*i,-.061,1.16*i,.09,.042,.078)
 for s in [-1,1]:rod(1,(sign*1.32,0,0),(sign*1.83,0,s*.717),.025)
 flush()
for j,pnt in enumerate([((0,-.71,1.408),(.212,-.822,.64),.91),((0,-1.239,-.311),(-.27,-1,-.3),.49)]):
 assembly(['Deep space dish','Downlink'][j])
 p,n,r=pnt;n=V(n).normalized();p=V(p)
 a,b,n=basis(n)
 rod(1,p-n*(1.13 if j==0 else .647),p,.141)
 for i in range(5):ring(7,p,n,r*(i/5)**2*.31,r*((i+1)/5)**2*.31,r*i/5,r*(i+1)/5,36)
 ring(1,p,n,r*.31,r*.286,r,r+.015,36)
 for k in range(10):
  v=a*cos(tau*k/10)+b*sin(tau*k/10)
  for i in range(3):
   def f(s):return p+n*r*(.31*s*s-.024)+v*(r*s)
   rod(2,f(i/3),f((i+1)/3),r*.014,4)
  if k%3==0:rod(1,f(.88),p+n*r*.8,.014*r)
 ring(0,p,n,.674*r,.806*r,.106*r,.083*r,12);ring(2,p,n,.806*r,.812*r,.083*r,0,12)
 flush()
def aim(ob,target):ob.rotation_euler=(V(target)-ob.location).to_track_quat('-Z','Y').to_euler()
def camera(pos,frame,lens):
 c.location=pos;c.data.lens=lens;aim(c,(0,0,.06));c.keyframe_insert('location',frame=frame);c.keyframe_insert('rotation_euler',frame=frame);c.data.keyframe_insert('lens',frame=frame)
data=bpy.data.cameras.new('Pass');c=bpy.data.objects.new('Pass',data);scene.collection.objects.link(c);scene.camera=c
camera((-6,-20,4.8),1,47);camera((.1,-6.4,2.31),105,44);camera((9,-12,-1),200,36)
scene.frame_start=1;scene.frame_end=200;scene.frame_set(1)
scene.world=bpy.data.worlds.new('Low orbit');scene.world.color=(.009,.014,.026)
for i,(p,hue,power,size) in enumerate([((-4,-4,5),(1,.769,.551),1150,3),((4,1,3),(.41,.69,1),1420,5),((2,-2,-2),(.29,.548,1),320,5)]):
 l=bpy.data.lights.new('Orbital light','AREA');l.energy=power;l.color=hue;l.size=size
 ob=bpy.data.objects.new(l.name,l);scene.collection.objects.link(ob);ob.location=p;aim(ob,(0,0,0))
buf=bytearray()
for ob in objects:
 mesh=ob.data;mesh.calc_loop_triangles()
 for tri in mesh.loop_triangles:
  n=tri.normal
  for i in tri.vertices:
   v=mesh.vertices[i].co
   buf+=struct.pack('<hhhbbbB',int(v.x*4096),int(v.z*4096),int(-v.y*4096),int(n.x*127),int(n.z*127),int(-n.y*127),tri.material_index)
(root/'relay.bin').write_bytes(buf)
scene.render.engine='CYCLES';scene.cycles.samples=7;scene.cycles.use_denoising=True
scene.render.resolution_x=1100;scene.render.resolution_y=510;scene.render.resolution_percentage=100
for screen in bpy.data.screens:
 for a in screen.areas:
  if a.type=='VIEW_3D':
   sp=a.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.color_type='MATERIAL';sp.shading.light='STUDIO';sp.shading.show_cavity=True
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root.parent.parent/'outputs'/'Night Line - Relay.blend'))
for i in [1,105,185]:
 scene.frame_set(i);scene.render.filepath=str(root/f'relay{i}.png');bpy.ops.render.render(write_still=True)


