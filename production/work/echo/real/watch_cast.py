"""Take a miniature of the actual actor at the moment of the wave."""
from pathlib import Path
import sys, struct
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
sys.dont_write_bytecode=True
from shop import *
from departure_cast import daughter,guardian
from extras import makeExtra
actor=empty('Car')
daughter(actor);guardian(actor)
for i,(x,y,a,k) in enumerate([(-.576,1.38,1.927,'wait'),(-.941,.762,-.672,'phone'),(-1.591,1.18,1.217,'wait')]):
 makeExtra(x,y,0.,a,k,timer=12,scale=.927+.024*sin(i*3.7),baggage=False,
    parent=actor,seed=235+i,turn=(1.217+i*.677,.473 if i%2 else -.691))
scene.frame_set(185)
dg=bpy.context.evaluated_depsgraph_get()

out=Path(__file__).resolve().parent.parent/'instant'/'work'/'cast.bin'
vbuf=bytearray()
ibuf=bytearray()
def material(name):
 for q,v in (
 ('Forest overcoat',0x273832),('Burnt sienna',0x723524),('Merino',0x21202a),('Shadow under',0x5a3525),('Umber',0x27150e),('Kid glove',0x5b3721),
 ('almond',0x6c4837),('walnut',0x492717),('tan',0x613423),('face',0x63402e),('cinnamon',0x4b3020),('porcelain',0x775343),
 ('Ochre felt',0xffcf4a),('Light on',0xf33313),('Knitted',0xe22c0f),
 ('Wool •',0xba1911),('June',0x805243),('Dark hair',0x251414),('Eyelid',0x6d382a),
 ('Lashes',0x1a0d09),('Chestnut',0x562813),('Ribbed',0x2d3442),('Midnight',0x182038),
 ('The blue',0x21334a),('Wool scarf',0x633432),('Red',0xac201d),
 ('Wine',0x631f1a),('Brass',0x936337),('Station',0xd4bd9d)):
  if name.startswith(q):return v
 return 0x18212b
for ob in actor.children_recursive:
 if ob.type!='MESH' or ob.name=='Escaping curls':continue
 ob=ob.evaluated_get(dg)
 d=ob.data
 d.calc_loop_triangles()
 M=ob.matrix_world
 B=M.to_3x3().inverted_safe().transposed()
 wool=ob.name.startswith('The star')
 materials=[(material(m.name),3 if m.name.startswith('Ochre') else (2 if wool else 1 if ob.name.startswith('Small sleeve.001') else 0)) for m in d.materials]
 scale=720 if wool else 263 if len(d.vertices)>5000 else 431
 # Cluster the minute fibres in object space, preserving material boundaries,
 # overlapping surfaces and a shared set of normal vectors on the coat.
 ids={}
 v=[]
 for j in d.vertices:
  p=M@j.co
  v.append((p,(B@j.normal).normalized(),tuple(int(round(x*scale)) for x in p)))
 for tri in d.loop_triangles:
  mid=tri.material_index
  triID=[]
  for i in tri.vertices:
   p,n,k=v[i]
   keyID=(k,mid)
   if keyID not in ids:
    color,m=materials[mid]
    j=len(vbuf)//16
    vbuf+=struct.pack('<3h3h4B',*[round(x*10000) for x in p],
        *[round(x*32760) for x in n],color>>16,(color>>8)&255,color&255,m)
    ids[keyID]=j
   triID.append(ids[keyID])
  if len(set(triID))==3:
   ibuf+=struct.pack('<3I',*triID)
out.write_bytes(struct.pack('<II',len(vbuf)//16,len(ibuf)//4)+vbuf+ibuf)
print('Miniature',len(vbuf)//16,len(ibuf)//12)
