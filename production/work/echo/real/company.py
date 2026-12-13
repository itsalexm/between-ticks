"""Station company. Day players are modelled with the orbital, cheek,
temple and jaw contours from visages. Landmarks vary with each face.
The received shadow, profile and interior light stay in three dimensions.
"""
from shop import *
from functools import lru_cache
# cx, eye row, half distance to pupils, nose base, mouth, chin, cheek width
readings=[
 (192,144,58,215,259,340,120),(551,138,59,216,258,336,126),
 (908,145,56,231,272,344,129),(1280,137,58,214,259,332,116),
 (193,486,57,565,612,697,124),(552,488,55,566,604,683,117),
 (911,485,61,558,603,701,125),(1280,489,55,565,613,700,122),
 (190,856,60,937,982,1066,128),(555,855,59,933,984,1067,114),
 (915,852,56,942,991,1066,129),(1279,854,63,925,978,1062,128)]
@lru_cache(None)
def complexion():
 m=mat('The platform • daylight skin',0xa97661,.571)
 tex=image(m,assets/'commuters.png',node_coord(m,'Commuter'))
 bs=principle(m)
 # Diffuse texture in neutral flat light. Work in scene-linear reflectances.
 pigment=mixNode(m,tex.outputs[0],rgba(0xe7e1dd),.618,'MULTIPLY')
 # Blend into an even area of cheek pigment at the side of the head.
 fade=node(m,'Attribute');fade.attribute_name='Temple'
 cheek=image(m,assets/'commuters.png',node_coord(m,'Local'))
 lt=mixNode(m,cheek.outputs[0],rgba(0xb29b91),.414,'MULTIPLY')
 inp(m,mixNode(m,pigment,lt,fade.outputs['Fac']),bs,'Base Color')
 setvalue(bs,'Specular IOR Level',.234)
 setvalue(bs,'Subsurface Weight',.047)
 setvalue(bs,'Subsurface Scale',.00133)
 bump(m,noise(m,1481,2.31,.46),.000113,.303)
 return m
def choose(r,f,old):
 # Keep seeded choreography independent of changes in wardrobe and casting.
 r1=random.Random();r1.setstate(r.getstate())
 if old:k=r1.choice((3,9) if f else (4,11))
 elif f:k=r1.choice((0,1,8) if arg('shot') in ('commute','lift','swoop') else (0,1,2,8,0,2,1))
 else:k=r1.choice((5,6,7,10,6,7,10))
 skin=('cinnamon','porcelain','face','tan','porcelain','tan','walnut','face','almond','almond','almond','cinnamon')[k]
 colors=('coal','flax','coal','ash','ash','chocolate','coal','chestnut','umberhair','ivory','coal','ash')
 return k,skin,colors[k],r1

def node_coord(m,name):
 coord=node(m,'UVMap');coord.uv_map=name
 return coord.outputs[0]

def map_skin(b,start,k,r):
 # Reuse the closed head mesh. A view from the train sees the same face
 # in profile or front-on. Only the face mesh samples the photo plate.
 nring=24;nr=21
 # Find the end of the skin from the top of the skull.
 verts=b.p[start:start+24*24]
 nr=0;z=0.
 for a in range(0,len(verts),24):
  if verts[a][2]<z:break
  z=verts[a][2]
  nr+=1
  if z>=.269:break
 if nr!=21:raise ValueError('Visages skull changed. Got %s rings'%nr)
 skin=complexion()
 if skin not in b.mats:b.mats.append(skin)
 matIndex=b.mats.index(skin)
 cx,eye,R,nose,mouth,chin,extent=readings[k]
 # Map actual jawline and eye recess, clamping before the grey ground
 # at the temple. Hidden backs receive the colour of the neck.
 uv={}
 scale=r.uniform(.98,1.034);vshift=r.uniform(-.001,.001)
 for j in range(nr):
  base=start+nring*j
  w=max(b.p[base+i][0] for i in range(nring))
  for i in range(nring):
   x,y,z=b.p[base+i]
   if i>9 and i<15:continue
   u=abs(x/w);s=1 if x>=0 else -1
   z1=z+vshift
   # Curvature needed to keep the nose and upper lip from reading as wedges.
   f=sm(.041,.0,abs(x))*sm(.101,.125,z)*sm(.156,.129,z)
   inset=sm(.022,.0,abs(x))*sm(.164,.135,z)*sm(.091,.113,z)
   y+=.0045*inset-.0016*f
   if z<.079:y+=.0043*sm(.08,.053,z)
   b.p[base+i]=(x,y,z)
   refs=[(.056,chin-3),(.082,lerp(chin,mouth,.623)),(.097,mouth),(.117,nose),(.126,nose-12),(.16,eye),(.187,eye-46),(.236,eye-118),(.27,eye-126)]
   v=refs[-1][1]
   for (lo,a),(hi,d) in zip(refs,refs[1:]):
    if z1<=hi:
     v=lerp(a,d,sat((z1-lo)/(hi-lo)));break
   # Narrow at the chin, then widen at the cheek. Radial compression
   # lets the temple turn out of sight without a second copy of an eye.
   cap=(.482+.493*sm(.05,.117,z))*extent
   mx=abs(x)*R/.0309*scale
   t=sm(.042,.081,abs(x))
   xx=lerp(mx,cap*min(.973,u),t)
   xx=min(cap*.987,xx)
   uv[base+i]=(((cx+s*xx)/1448.,1-v/1086.),((cx+s*78+.217*(xx-78))/1448.,1-(eye+44+13*(z-.16))/1086.),sm(.796,1.,u))
 # Only polygons facing the front receive the map. Existing eyes, irises,
 # mouth and brows were modelled hairs for distance. Hide these behind
 # the skin before shading so they cannot cast a second shadow.
 for a,face in enumerate(b.f):
  if len(face)==4 and all(i in uv for i in face):b.idx[a]=matIndex
 end=start+nr*nring
 first_eye=end+20*9
 for i in range(first_eye,len(b.p)):
  x,y,z=b.p[i]
  if y<-.072 and z<.192 and abs(x)<.065:b.p[i]=(x,y+.047,z)
 construct=b.done
 def done(*args):
  o=construct(*args)
  layer=o.data.uv_layers.new(name='Commuter')
  shade=o.data.uv_layers.new(name='Local')
  o.data.attributes.new('Temple','FLOAT','POINT')
  layer=o.data.uv_layers['Commuter'];shade=o.data.uv_layers['Local']
  f=o.data.attributes['Temple']
  for i,(_,_,val) in uv.items():f.data[i].value=val
  for l in o.data.loops:
   if l.vertex_index in uv:
    a,c,_=uv[l.vertex_index]
    layer.data[l.index].uv=a;shade.data[l.index].uv=c
  return o
 b.done=done

hair_dye={'coal':0x160f0e,'flax':0x946f52,'chestnut':0x342218,'chocolate':0x221713,'ash':0x746965,'ivory':0xaba6a1,'umberhair':0x261b17}
@lru_cache(None)
def fiber(h,shine):
 c=lin(hair_dye[h])
 c=tuple(q*(1.55 if shine else .78) for q in c)
 m=mat('Strands '+h,c,.546)
 b=principle(m)
 field=noise(m,112.,3,.29,scaleUV(m,coords(m),(.85,1.31,.128)))
 inp(m,ramp(m,field,.21,.831,tuple(q*.387 for q in c),tuple(q*1.68 for q in c)),b,'Base Color')
 setvalue(b,'Specular IOR Level',.194)
 bump(m,field,.00071,.527)
 return m

def locks(b,hair,h,r,female,lng,cap):
 from thread import tube
 dye=fiber(hair,False);glint=fiber(hair,True)
 if h in b.mats:b.mats[b.mats.index(h)]=dye
 if female and lng>.48:
  # Uneven ends. Each strand rolls over the others on its way into the scarf.
  for d in (-1,1):
   for j in range(27):
    phi=-1.545+2.71*(j/26)+r.uniform(-.0981,.0981)
    fall=r.uniform(.141,.263);curl=r.uniform(.003,.009);phi0=r.random()*tau
    start=.201+r.uniform(-.021,.017)
    radius=r.uniform(.0011,.0031)
    points=[]
    for i in range(7):
     u=i/6
     t=phi+.201*sin(u*6+phi0)+.144*u
     x=(.074+.032*cos(t)+curl*sin(7*u+phi0)+.019*u*u)*d
     y=.012+.078*sin(t)+.051*u*u+curl*cos(6.72*u+phi0)
     z=start-fall*u
     points.append(((x,y,z),radius*(.022+.33*sm(.0,.26,u)+.68*sin(u*pi))*(1.-.905*u**6)))
    tube(b,dye if j%4 else glint,points,4)
 if not cap:
  angle=r.choice([1,-1]);tousled=r.uniform(.001,.008)
  # Break the outline of the crown and the hairline.
  for j in range(42):
   a=r.randrange(2)*pi+(j-20)*.071
   x=.073*sin(a);g=sqrt(max(.0,1.-(x/.087)**2))
   paths=[]
   end=r.uniform(1.566,2.69)
   root=.212+r.uniform(-.018,.023)-.025*(1.-g)
   t0=r.uniform(.00172,.0052)
   for i in range(9):
    u=i/8;t=end*u
    v=.005*sin(12*u+a)+.011*u*angle
    paths.append(((x*(1.-.19*u)+v*angle,-.11*g*cos(t)+tousled*sin(8*u),root+(.293-root)*sin(t)+.005*cos(3*a)*u-.021*(1.-g)),t0*(.012+.33*sm(0,.211,u)+.71*sin(pi*u))*(1.-.96*u**6)))
   tube(b,glint if j%4==1 else dye,paths,4)
 else:
  phase=r.uniform(-.11,.11)
  for j in range(61):
   u=j*tau/61
   path=[]
   for i,(z,w,d) in enumerate([(.19,.103,.128),(.195,.108,.132),(.205,.11,.135),(.232,.108,.132),(.245,.104,.127),(.25,.096,.122)]):
    t=u+.03*sin(i*.76+phase)
    path.append(((w*cos(t),d*sin(t),z+.0019*cos(18*u+i*.53)),.00297+.00046*sin(3*u)))
   tube(b,cap,path,3)

def undercoat(body):
 basis=body.shape_key_add(name='Hang')
 folds={}
 for s in [-1,1]:
  fold=body.shape_key_add(name='Walking fold',from_mix=False)
  for j,v in enumerate(basis.data):
   x,y,z=v.co
   if z>.171:continue
   waist=sm(.171,-.116,z)
   front=sm(.071,-.106,y)
   side=sm(-.123,.062,x*s)
   roll=side*waist*front
   fold.data[j].co=(x+.021*s*side*waist,y-.143*roll,z+.074*roll)
  folds[s]=fold
 return folds

def relax(body,h,phone,t,seed):
 # Break the still lines. A bag strap is heavy on only one shoulder.
 phase=.483*seed
 lean=sin(t*1.39+phase)
 s=-1 if seed%2 else 1
 look=sm(.83+(seed%4)*.54,1.36+(seed%4)*.54,t)-sm(4.047,5.281,t)
 body.rotation_euler.y+=s*(.062+.018*lean-.041*look)
 body.rotation_euler.z+=s*(.039*lean+.042*look)
 body.rotation_euler.x+=.016*sin(2.49*t+phase)+.093*(1.-look)*phone
 h.rotation_euler.x+=.017*lean-.074*look+.011*cos(1.35*t-phase)
 h.rotation_euler.y+=.058*sin(1.15*t+phase)+.041*s
 h.rotation_euler.z-=s*.138*look
 h.location=body.location+body.rotation_euler.to_matrix()@V((0,-.011,.515))

