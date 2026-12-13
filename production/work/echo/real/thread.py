"""Model the yarn itself at hand distance. Each stitch loops under the next row."""
from shop import *
from math import asin
def cloth(name,c,metal=0,rough=.77,r=.04,gloss=0):
 m=mat(name,c,rough,metal,0,gloss)
 b=principle(m)
 setvalue(b,'Sheen Weight',.177);setvalue(b,'Sheen Roughness',.47)
 inp(m,ramp(m,noise(m,100,3,.81),.19,.77,tuple(x*.62 for x in lin(c)),tuple(x*1.28 for x in lin(c))),b,'Base Color')
 bump(m,noise(m,1490,2,.34),.000133,.73)
 return m
def tube(b,m,path,n=5,caps=False,x0=V((0,1,0))):
 # path of pairs (3D center, radius); rotate from the same frame to avoid kinks
 points=[];faces=[]
 for i,(v,r) in enumerate(path):
  d=(V(path[min(i+1,len(path)-1)][0])-V(path[max(i-1,0)][0])).normalized()
  e=d.cross(x0)
  if e.length<.0001:e=d.orthogonal()
  e.normalize();x0=e.cross(d)
  for j in range(n):
   a=tau*j/n
   points.append(V(v)+r*(cos(a)*x0+sin(a)*e))
   if i:f=i*n+j;q=i*n+(j+1)%n;faces.append((f-n,q-n,q,f))
 if caps:faces.extend([tuple(range(n-1,-1,-1)),tuple(range(len(points)-n,len(points)))])
 b.emit(points,faces,m)
def cloud(b,m,loft,steps=36):
 pts=[];faces=[]
 for i,row in enumerate(loft):
  z,w,d,dx,dy=(*row,0,0)[:5]
  for j in range(steps):
   a=tau*j/steps
   pts.append((dx+w*sin(a),dy-d*cos(a),z))
   if i:f=i*steps+j;q=i*steps+(j+1)%steps;faces.append((f-steps,q-steps,q,f))
 faces.extend([tuple(range(steps-1,-1,-1)),tuple(range(len(pts)-steps,len(pts)))])
 b.emit(pts,faces,m)
def hermite(profile,z):
 k=0
 while k<len(profile)-2 and profile[k+1][0]<z:k+=1
 a,b,c,d=[profile[min(len(profile)-1,max(0,k+j))] for j in (-1,0,1,2)]
 t=sat((z-b[0])/(c[0]-b[0]));u=1-t
 return tuple(b[i]*u*u*(1+2*t)+c[i]*t*t*(1+2*u)+(c[i]-a[i])*t*u*u*(c[0]-b[0])/(c[0]-a[0])-(d[i]-b[i])*u*t*t*(c[0]-b[0])/(d[0]-b[0]) for i in range(1,len(b)))
def handprofile(z):
 # rows from lower cuff to taper, in mm
 return hermite([(-61,31,23,2,6),(-41,30,23,1,4),(-11,31,21,1,2),(-4,34,24,0,1),(1,34,24,0,1),(7,31,21,-1,2),(17,35,22,0,1),(34,38,23,0,0),(58,40,24,1,0),(84,39,22,0,1),(101,36,20,-1,1),(112,31,17,-1,0),(120,22,12,-2,1),(124,12,7,-2,1),(126,1,1,-1,1)],z)
def handpoint(a,z,pad=0):
 w,d,x,y=handprofile(z)
 # compressed wool over the knuckles, ribbing below wrist
 r=.29*sin(a*7+z*.064)+.32*cos(a*3+z*.208)+.126*sin(a*8-z*.116)
 if z<1:r+=.41*sin(21*a)
 y+=.22*sin(2*a)
 return V((x+(w+r+pad)*sin(a),y-(d+.8*r+pad)*cos(a),z))*.001
def thumb(a,z,pad=0):
 t=(z-6)/65
 w=12.9*(.94+.34*cos(pi*t))*(1-.88*sm(.82,1,t))
 return V((24+21*t+6.5*sin(t*pi*.79)+(w+pad)*sin(a),6+2*t-(w+pad)*cos(a),z))*.001
def surface(b,m,shape,L,H):
 n=94;rows=round((H-L)/1.73);pts=[];faces=[]
 for i in range(rows+1):
  for j in range(n):
   z=lerp(L,H,i/rows)
   k=i*n+j;q=i*n+(j+1)%n;pts.append(shape(j*tau/n,z,-.36))
   if i:faces.append((k-n,q-n,q,k))
 faces.extend([tuple(range(n-1,-1,-1)),tuple(range(len(pts)-n,len(pts)))])
 b.emit(pts,faces,m)
def loops(b,ms,shape,labour,n,lo,hi,pitch,depth):
 rng=random.Random(734+labour)
 # loop crest above the preceding hole, valley crossed by the next two legs
 pat=[(-.50,-.43,.08),(-.289,-.344,.52),(-.222,.031,.98),(-.289,.38,.98),(-.32,.6,.32),(-.185,.806,.04),(0,.877,-.09),(.228,.772,.084),(.342,.54,.36),(.235,.302,.83),(.224,-.018,1.04),(.318,-.378,.58)]
 row=0;w=pitch*.32
 while lo+row*pitch<hi+.38:
  z0=lo+row*pitch;row+=1
  path=[];m=rng.choice(ms)
  fuzz=[]
  for j in range(n):
   # draw the back as a softer knit
   off=rng.uniform(-.149,.144);zk=z0+rng.uniform(-.462,.437)+.293*sin(tau*j*3/n+z0*.173)
   for k,(x,z,pad) in enumerate(pat if min(j,n-j)<=n/3 else pat[::3]):
    a=tau*(j+x+off+.13*cos(.067*z0+3.35*j))/n
    o=shape(a,min(hi,zk+z*pitch),.118+pad*depth+rng.uniform(-.13,.128))
    path.append((o,w*.001*rng.uniform(.945,1.065)))
    if k in (2,3,9,10) and rng.random()<.86:
     f=V((sin(a),-cos(a),0));p=o+f*(w-.25)*.001
     d=V((rng.uniform(-1,1),rng.uniform(-1,1),rng.uniform(-1,1)))
     e=f*rng.uniform(.1,1.11)+d
     tube(b,rng.choice(ms),[(p,.000054),(p+e*.000777,.000042),(p+e*.00176-d*.00038,.000012)],3)
  tube(b,m,path+[path[0]],6)
def star(b,mats):
 r=random.Random(884)
 vv=[]
 for i in range(10):
  a=tau*i/10-.171+(.04 if i==2 else -.123 if i==6 else 0)
  rad=[23.87,10.1,22.5,10.8,21.96,9.7,20.67,9.46,23.89,9.28][i]
  vv.append(V((sin(a)*rad,cos(a)*rad)))
 def lift(p,q):
  z=63.88+p.y;x=p.x+2.54
  a=asin(sat((x+41)/82)*2-1)
  v=handpoint(a,z,q)
  return V((x*.001,v.y,v.z))
 # Felt core and a twisted edging.
 for i in range(10):
  p=vv[i];q=vv[(i+1)%10]
  b.emit([lift(k,w)for k,w in ((p,2.94),(q,2.94),(V((.2,-.2)),3.57),(q,1.12),(p,1.12))],[(0,1,2),(0,1,3,4)],mats[0])
  for strand in range(3):
   path=[]
   for j in range(22):
    alpha=j/21;v=p.lerp(q,alpha)
    a=tau*(alpha*4.82+strand/3)
    path.append((lift(v+V((.47*cos(a),.345*cos(a))),3.415+.49*sin(a)),.00058))
   tube(b,mats[strand],path,7,True)
 # Staggered satin stitches from tip to center, following the surface of the mitten.
 for i in range(0,10,2):
  p=vv[i];l=vv[(i+9)%10];right=vv[(i+1)%10]
  for edge in (l,right):
   for j in range(17):
    t=(j+r.uniform(.112,.43))/17;wedge=1-t;stitch=[]
    a=p.lerp(edge,t);c=p*wedge*.95
    c+=V((r.uniform(-.29,.29),r.uniform(-.29,.29)))
    for k in range(10):
     f=k/9;h=a.lerp(c,f)
     stitch.append((lift(h,3.15+(.31+t*.572)*sin(f*pi)+.44*f+.53*t+r.uniform(-.263,.368)),r.uniform(.000499,.000872)))
    tube(b,r.choice(mats),stitch,7,True)
def knit():
 m=cloth('Ribbed lining',0x730b0b)
 ms=[cloth('Hand-dyed wool',c) for c in (0xa41614,0xba1216,0x9d0e0e,0x99120f,0x9f1012,0xbd2419)]
 gold=[cloth('Purl gold',c)for c in (0xfccc5c,0xffdc77,0xe8ac37,0xf5c155,0xffcd56)]
 b=Batch('June’s left mitten • loop knit')
 surface(b,m,handpoint,-60,126);surface(b,m,thumb,6,71)
 if 'plain' not in argv:
  loops(b,ms,handpoint,0,44,-54,125,3.35,1.57)
  loops(b,ms,thumb,1,17,7,70,3.37,1.42)
 star(b,gold)
 coat=cloth('Red peacoat',0x88121e)
 start=len(b.p)
 cloud(b,coat,[(-.341,.066,.065,.069,.104),(-.204,.052,.049,.026,.031),(-.113,.045,.041,.008,.014),(-.098,.047,.046,.004,.009),(-.083,.041,.038,.004,.009),(-.066,.041,.041,.003,.008),(-.043,.048,.043,.001,.008),(-.037,.046,.042,0,.007),(-.034,.041,.038,0,.006),(-.039,.038,.035,0,.006)],44)
 for i in range(start,len(b.p)):
  x,y,z=b.p[i]
  b.p[i]=(x+(.0018*sin(99*z)+.0022*cos(z*83+x*58))*sm(-.03,-.15,z),y+.0087+.058*abs(z)+.0097*sm(-.035,-.093,z)+.0013*cos(x*163+z*24),z+.0047*sin(x*80+y*43))
 stitches=cloth('Coat seam',0xb63222)
 for j in range(32):
  a=j*tau/32
  tube(b,stitches,[((.001+.0478*sin(u),.0204-.0439*cos(u)+.0012*cos(.0478*sin(u)*163-1),-.044+.0047*sin(.0478*sin(u)*80+(.007-.044*cos(u))*43)),.000376) for u in [a,a+.067,a+.125]],5)
 return smooth(b.done())

def finishLeather(b,m,seam,stitch):
 import bmesh
 from mathutils.bvhtree import BVHTree
 # Fuse the leather along the joints, then lay piping onto the actual contour.
 hand=b.done()
 bpy.context.view_layer.objects.active=hand
 hand.select_set(True)
 hand.data.remesh_voxel_size=.000916
 hand.data.remesh_voxel_adaptivity=.0
 bpy.ops.object.voxel_remesh()
 bm=bmesh.new();bm.from_mesh(hand.data)
 for _ in range(7):bmesh.ops.smooth_vert(bm,verts=list(bm.verts),factor=.931,use_axis_x=True,use_axis_y=True,use_axis_z=True)
 bm.normal_update()
 for vert in bm.verts:
  x,y,z=vert.co*1000
  # Fine diagonal folds across the knuckles and wrist.
  f=sm(-24,-52,y)
  a=z+2.4*sin(x*.193+z*.076)+3*sin(.071*x-.063*z)
  scale=1.22*sm(-48,-66,z)+.52*sm(-19,2,z)
  g=.38*sin(.51*a)+.26*cos(1.12*a)+.218*sin(x*.32+y*.18-z*.57)
  vert.co+=vert.normal*(g*.000786*(.12+scale)*f)
 tree=BVHTree.FromBMesh(bm)
 result=Batch('Seamed leather and wool')
 bm.verts.ensure_lookup_table();bm.verts.index_update()
 result.emit([tuple(v.co) for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces],m)
 def pp(x,z,lift):
  hit,normal,_,_=tree.ray_cast(V((x*.001,-.211,z*.001)),V((0,1,0)))
  if hit is None:return V((x*.001,-.056,z*.001))
  return hit+normal*lift
 for s in (-1,0,1):
  pts=[]
  for j in range(44):
   f=j/43;z=lerp(-79,-19,f)+s*1.78;x=lerp(12,23,f)*s+1.24*sin(f*3.2)-1.7
   pts.append((pp(x,z,.00012),.000428+.000928*sin(pi*f)))
  tube(result,seam,pts,7)
  for side in [-1,1]:
   for j in range(14):
    path=[]
    for k in range(3):
     f=(j+.33*k)/14;z=lerp(-79,-19,f)+s*1.78;x=lerp(12,23,f)*s+1.24*sin(f*3.2)-1.7
     path.append((pp(x+1.76*side,z,.000246),.000214))
    tube(result,stitch,path,6)
 for j in range(4):
  x=32.9-j*21.63
  for h in [-1,1]:
   path=[]
   for k in range(32):
    t=k/31;z=lerp(-19,21 if j<2 else 17 if j==2 else 8,t)
    path.append((pp(x+h*(8.34*(1-t**6)+.95),z,.000154),.000306))
   tube(result,seam,path,6)
 bm.free()
 me=hand.data
 bpy.data.objects.remove(hand,do_unlink=True)
 bpy.data.meshes.remove(me)
 # Hide micro-facets in the folds with a genuinely pebbled surface.
 b=principle(m)
 pat=noise(m,274,5,.67)
 inp(m,ramp(m,pat,.182,.782,0x180d0a,0x5d402e),b,'Base Color')
 inp(m,ramp(m,noise(m,74,5,.66),.241,.735,0x898989,0xd2d2d2),b,'Roughness')
 bump(m,mixNode(m,noise(m,642,3,.2),noise(m,148,4,.28),.46),.000617,.62)
 return result
def glover(turned=False):
 # A loose knock. Axis +Z points along the fingers, +Y toward the glass.
 glove=cloth('Chestnut grained leather',0x392319,.038,.589,gloss=.032)
 crease=cloth('Finger welts',0x291c16,.09,.58,gloss=.043)
 stitch=cloth('Waxed thread',0x9b6b41)
 coat=cloth('Melton overcoat',0x182435)
 cuff=cloth('Tweed cuff',0x303639)
 b=Batch('The hand at the glass')
 def shell(m,prof,n=23):
  cloud(b,m,[(z*.001,w*.001,d*.001,x*.001,y*.001) for x,y,z,w,d in prof],n)
 # wrist, metacarpals, base of the thumb
 shell(glove,[(0,-80,-122,39,34),(0,-78,-102,38,31),(1,-76,-93,46,34),(2,-74,-88,45,33),(2,-72,-83,41,31),(3,-69,-76,43,32),(3,-67,-71,39,29),(3,-65,-65,38,29),(1,-60,-61,41,27),(0,-57,-55,44,29),(0,-51,-46,48,29),(-1,-44,-31,51,32),(-1,-41,-15,53,32),(-1,-40,-6,52,31),(-2,-41,5,45,25),(-2,-39,11,34,18),(-2,-36,16,23,9)],36)
 # curled fingers have individual reaches, with folded creases at the bend
 for i in range(4):
  x=32.9-i*21.63;dz=[5.1,5.9,.2,-8.3][i]
  dy=[0,-1.65,-3.84,-7.1][i];w=[11.78,11.97,11.36,10.36][i]
  path=[(-47,-23,1.26),(-51,-14,1.226),(-50,-7,1.19),(-48,-.5,1.137),(-47,3,1.11),(-42,6,1.06),(-34,9,1.04),(-23,10,1.00),(-17,10,.90),(-14,8,.79),(-11,4,.86),(-10,1,.82),(-11,-3,.793),(-14,-13,.86),(-21,-20,.827),(-25,-26,.756)]
  pts=[(V((x+cos(k*.2+i)*.58,y+dy,z+dz))*.001,r*w*.001) for k,(y,z,r) in enumerate(path)]
  tube(b,glove,pts,18,True,V((1,0,0)))
 # bent thumb
 path=[((28,-55,-49),17),((39,-47,-39),19),((44,-36,-31),19),((47,-29,-24),18),((48,-21,-18),16),((45,-16,-11),13),((40,-14,-7),11),((34,-13,-5),9),((30,-13,-3),5)]
 tube(b,glove,[(V(p)*.001,r*.001)for p,r in path],19,True)
 b=finishLeather(b,glove,crease,stitch)
 shell(cuff,[(0,-99,-131,46,36),(0,-89,-112,43,36),(0,-81,-103,41,36),(0,-79,-98,42,34)],28)
 shell(coat,[(-64,-245,-426,96,92),(-49,-195,-307,81,77),(-34,-146,-243,74,66),(-15,-137,-203,69,62),(-18,-135,-191,63,60),(-16,-133,-181,73,62),(-9,-127,-176,69,63),(-9,-115,-150,57,55),(-2,-106,-135,57,52),(0,-99,-122,57,50),(0,-98,-119,55,50),(0,-97,-117,49,47),(0,-97,-121,45,46)],32)
 return smooth(b.done())
