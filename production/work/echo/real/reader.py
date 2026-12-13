"""The reader at the crossing. Local +Z up, gaze down the -Y axis.

The portrait is in millimetres about the existing animated neck pivot. All
fabric and strand offsets are in object space so the weave travels with her.
"""
from shop import *
from thread import hermite, tube, cloud, cloth
from visages import grid

def mm(x,y,z):
 return V((x,y,z))*.001

def sweep(b,m,rows,n=7):
 tube(b,m,[(mm(x,y,z),r*.001) for x,y,z,r in rows],n,True)

def form(b,m,rows,n=44):
 cloud(b,m,[tuple(k*.001 for k in row) for row in rows],n)

def tint(a,b,t):
 return tuple(lerp(x,y,sat(t)) for x,y in zip(a,b))

# Jaw, maxilla, zygomatic arch and cranium. The lower jaw recedes toward
# the ears with a separate plane under the chin, above the scarf return.
skull=[
 (59,1,-89,-87),(61,19,-101,-68),(65,28,-105,-43),
 (72,39,-106,-18),(78,46,-104,-4),(86,53,-104,12),
 (94,58,-105,32),(104,61,-106,49),(116,65,-105,64),
 (129,69,-103,75),(141,72,-102,82),(153,72,-99,87),
 (164,71,-101,92),(177,72,-102,95),(194,73,-101,94),
 (216,71,-96,86),(237,64,-83,73),(259,41,-49,49),(269,1,-4,-2)]

def ridge(x,y,w,h):
 return exp(-(x*x/(w*w)+y*y/(h*h)))

def lip(x):
 return 96.7+1.44*(abs(x)/22)**1.72-.6*sin(x*.12)

def features(x,z):
 # Smooth transitions at the temples, slightly asymmetric brow and cheek.
 a=abs(x);e=a-31;v=z-155-.025*x
 surface=4.8*ridge(e,v,20,11)-3.15*ridge(e,v+1,14,7)
 surface-=5.7*ridge(e,v-13,23,7)+2.17*ridge(a-15,v-16,12,10)
 surface-=5.87*ridge(a-42,v+18,23,17)+3.21*ridge(a-26,v+24,21,26)
 surface-=3.7*ridge(a-45,v+2,15,13)
 surface+=1.85*ridge(a-49,z-107,15,16)
 # The root falls away into the inner corners of the eye, with a soft
 # rounded tip above a narrower septum and the alae of the nostrils.
 n=x+.81*sin(z*.074)
 surface-=10.58*ridge(n,z-141,10.3,26)+14.*ridge(n,z-126,12.7,11.4)
 surface-=8.44*ridge(a-12,z-120,5.91,5.34)+4.2*ridge(n,z-118,5,6)
 surface+=2.7*ridge(a-8,z-116,3.8,2.3)
 # Philtrum, lip rolls and the sublabial fold are part of the same mesh.
 u=z-lip(x)
 surface-=4.74*ridge(x,u-2,21,14)+1.41*ridge(a-4,u-11,2.5,6)
 surface-=3.93*ridge(a-5,u-3.4,12.6,3.4)+5.77*ridge(x,u+3.8,15,3.47)
 surface+=1.82*ridge(x,u,16,1.29)+1.09*ridge(a-22,u+1,3,3)
 surface+=1.84*ridge(x,u+12,11,3.7)
 surface-=3.05*ridge(x,z-72,15,7)
 return surface

def front(x,z,offset=0,profile=None):
 w,lo,hi=profile or hermite(skull,z)
 c=sqrt(max(0,1.-(x/w)**2))
 return mm(x,lo+(hi-lo)*.5*(1-c**.811)+features(x,z)*sm(.0,.33,c)-offset,z)

def portraitMap(x,z,w,c):
 # Match the reference by features, rather than projecting a flat oval.
 # The edge fades before the sideburn. Lashes and iris remain independent
 # geometry so the drawn lids can close without exposing a second pair.
 y,r=hermite([
 (59,339,16),(65,331,45),(78,309,81),(93,279,105),(97,271,109),
 (115,227,119),(124,214,122),(140,178,124),(155,146,128),
 (172,107,129),(194,61,128),(221,8,118),(269,1,60)],z)
 u=x/w
 sx=x*lerp(1.994,1.841,sm(103,139,z))
 sx=lerp(sx,r*u,sat(abs(u))**2.51)
 weight=.777*sm(.0,.365,c)*sm(60,73,z)*sm(219,194,z)
 e=((abs(x)-31)/18)**2+((z-155-.025*x)/8.55)**2
 weight*=sm(.693,1.683,e)
 return (909.6+sx)/1448,1.-y/1086,weight

def complexion():
 m=mat('Winter • complexion',0xbc775a,.49)
 bs=principle(m)
 setvalue(bs,'Subsurface Weight',.146)
 setvalue(bs,'Subsurface Scale',.00146)
 setvalue(bs,'Specular IOR Level',.239)
 attr=node(m,'VertexColor');attr.layer_name='Flush'
 blotch=noise(m,72,4,.33)
 grain=noise(m,1440,3,.46)
 lookup=node(m,'Attribute');lookup.attribute_name='Portrait'
 texture=image(m,assets/'commuters.png',lookup.outputs['Vector'])
 matte=node(m,'SeparateXYZ');inp(m,lookup.outputs['Vector'],matte,0)
 skin=mixNode(m,texture.outputs['Color'],(.98,.803,.712),1,'MULTIPLY')
 albedo=mixNode(m,attr.outputs[0],skin,matte.outputs['Z'])
 dye=mixNode(m,albedo,ramp(m,blotch,.25,.78,0xc8b4a9,0xffede6),.231,'MULTIPLY')
 inp(m,dye,bs,'Base Color')
 inp(m,ramp(m,blotch,.241,.793,0xa4a4a4,0xc6c6c6),bs,'Roughness')
 bump(m,grain,.000066,.24)
 return m

def sculpt(parent):
 skin=complexion()
 # Point colors carry warmer tissue and the deeper tones around the eyes.
 base,cheek,fold,top,bottom,nostril=[lin(v) for v in (0xca8c70,0xc96a54,0x693c3d,0x8a3331,0xb64a46,0x3a1916)]
 pts=[];colors=[];registration=[]
 n=144;h=148
 angles=[(sin(tau*j/n),cos(tau*j/n)) for j in range(n)]
 for i in range(h+1):
  t=i/h;z=59+210*(.72*t+.28*t*t*t)
  w,lo,hi=profile=hermite(skull,z)
  for s,c in angles:
   x=w*s
   a=abs(x);u=z-lip(x)
   if c<0:
    p=mm(x,(lo+hi-c*(hi-lo))*.5,z)
    tone=base
   else:
    p=front(x,z,0,profile)
    tone=tint(base,cheek,.32*ridge(a-43,z-132,19,14)+.362*ridge(x,z-124,12,9))
    tone=tint(tone,fold,.49*ridge(a-31,z-155,21,10)+.23*ridge(a-19,z-151,7,12))
    tone=tint(tone,nostril,.981*ridge(a-8,z-116,4,1.84))
    tone=tint(tone,top if u>0 else bottom,sm(8.61,4.1,abs(u)+.011*a*a+.96*ridge(x,u,4,8)))
   pts.append(p);colors.extend((*tone,1))
   registration.extend(portraitMap(x,z,w,c) if c>0 else (.626,.86,0.))
 head=mount(smooth(mesh('Westbound • reading',pts,grid(n,h+1),skin)),parent)
 attr=head.data.color_attributes.new(name='Flush',type='FLOAT_COLOR',domain='POINT')
 attr.data.foreach_set('color',colors)
 attr=head.data.attributes.new(name='Portrait',type='FLOAT_VECTOR',domain='POINT')
 attr.data.foreach_set('vector',registration)
 flesh=mat('Nape',0xaa6648,.57)
 b=Batch('Jaw to collar')
 form(b,flesh,[(-54,59,65,0,3),(19,55,56,0,8),(61,49,58,0,8),(101,48,52,0,-4),(128,44,47,0,-6)])
 mount(smooth(b.done()),head)
 return head

def expression(root):
 lashes=mat('Lashes',0x271814,.622)
 chestnut=mat('Brow',0x432218,.704)
 shadow=mat('Slight crease',0x823f33,.67)
 ink=mat('Lip line',0x481b1c,.633)
 iris=mat('Dark iris',0x281916,.241,0,0,.104)
 whites=mat('Downcast sclera',0xbba398,.32)
 catch=mat('Phone in eye',0xcddeed,.15,0,1.21)
 soft=mat('Lid',0xb07a67,.581)
 rng=random.Random(919)
 b=Batch('Brow, mouth and nostril shadows')
 for s in (-1,1):
  def brow(t):return s*(14+37*t),169.4+1.72*s+4.946*sin(t*2.87)-3*t*t
  def browpath(t,d,r):
   x,z=brow(t)
   return (front(x,z+d,.61),r*.001)
  tube(b,chestnut,[browpath(j/16,0,1.0+1.64*sin((j/16)**.62*pi)-.72*j/16) for j in range(17)],9,True)
  for j in range(29):
   u=rng.uniform(0,.91);d=rng.uniform(-2.23,.16)
   tube(b,rng.choice([chestnut,lashes]),[browpath(u,d,.22),browpath(u+.039,d+1.43,.23),browpath(u+.09,d+2.2,.043)],4)
  tube(b,ink,[(front(s*(4.8+.67*j),115.8+1.15*sin(j*pi/10),.36),(.009+.76*sin(j*pi/10))*.001) for j in range(11)],6)
 tube(b,ink,[(front(i,lip(i),.39),(.09+.644*(1-(i/21)**2))*.001) for i in range(-21,22)],7)
 mount(smooth(b.done()),root)
 # Build both eyelid positions from the skin surface. The iris disappears
 # from above as she blinks, and the lashes stay attached along the arc.
 def eyelids(blink):
  b=Batch('A line of text')
  for s in (-1,1):
   def lid(t,j):
    x=s*(17.2+27.5*t);v=sin(pi*t)
    z=153.9+.025*x+1.9*t-2.76*v
    z+=j*(1.-blink)*v*4.29
    return x,z,v
   for k in range(28):
    t=(k+.5)/28
    pts=[]
    for q,j in ((k,0),(k+1,0),(k+1,1),(k,1)):
     x,z,v=lid(q/28,j)
     pts.append(front(x,z,.291+v*.771))
    b.quad(iris if .211<t<.63 else whites,*pts)
   for m,r,ofs,j in [(shadow,.511,.745,0),(soft,1.36,.975,1),(lashes,1.32,2.114,1),(shadow,.291,.261,1)]:
    points=[]
    for k in range(27):
     t=k/26
     x,z,v=lid(t,j)
     if m==soft:z+=1.27*v
     if m==shadow and j:z+=v*(4.19+blink*.73)
     points.append((front(x,z,ofs*(.46+.54*v)),(.072+r*v**.51)*.001))
    tube(b,m,points,6,True)
   for i in range(7):
    x,z,v=lid(.47+i*.08,1)
    p=front(x,z,1.692)
    tube(b,lashes,[(p,.000359),(p+mm(s*1.85,-2.8,-1.07),.000264),(p+mm(s*3.07,-4.6,-1.44),.000034)],4)
   x,z,v=lid(.297,.27)
   p=front(x,z,1.242)
   b.cylinder(catch,p,p+mm(0,-.3,0),.000504*(1.-.98*blink),7)
  return b
 obj=mount(smooth(eyelids(0).done()),root)
 obj.shape_key_add(name='Following the message')
 closed=obj.shape_key_add(name='Blink')
 for v,p in zip(closed.data,eyelids(.989).p):v.co=p
 for f,value in ((0,0),(25,0),(26,.21),(27,.986),(28,.959),(29,.282),(30,.058),(31,0),(74,0)):
  closed.value=value;closed.keyframe_insert('value',frame=f)

def gathered(root):
 b=Batch('Tucked hair')
 rng=random.Random(83831)
 shades=[]
 for c in (0x2c1712,0x41211a,0x522a1c,0x6c3922,0x8b4d29):
  m=mat('Dark auburn',c,.48)
  bs=principle(m);setvalue(bs,'Sheen Weight',.124);setvalue(bs,'Specular IOR Level',.24)
  bump(m,noise(m,210,3,.41,scaleUV(m,coords(m),(1.,.88,.19))),.000162,.42)
  shades.append(m)
 # A low knot just below the band. The outer hairs catch the low sun.
 form(b,shades[0],[(37,17,18,3,68),(45,41,41,4,75),(57,61,56,4,77),(74,73,60,4,83),
      (112,85,57,0,83),(163,82,71,0,54),(193,79,86,0,14),(242,54,66,0,7)])
 for i in range(132):
  a=i*tau/132
  loose=rng.random()<.17
  fly=rng.uniform(2.13,12.64) if loose else rng.uniform(-1.,1.)
  twist=rng.uniform(.68,1.12);r0=rng.uniform(.53,2.9) if not loose else .166
  path=[]
  for j in range(13):
   t=j/12
   z=184-144*t
   w=sin(pi*t)**.396
   aa=a+twist*t
   x=(78+fly)*cos(aa)*w
   y=79+11*cos(t*3.3)+(57+fly)*sin(aa)*w+12*w
   path.append((x,y,z+3*sin(3*aa+t*5.1),.035+r0*sin(pi*t)**.62))
  sweep(b,rng.choice(shades[:4]),path,4)
 for s in (-1,1):
  form(b,shades[0],[(127,4,12,s*68,-22),(148,12,29,s*70,-28),
       (163,14,39,s*68,-34),(196,21,48,s*57,-39),(238,16,24,s*57,-24)],26)
  # Vary the length and curvature of the wisps in front of the ear cup.
  for i in range(83):
   u=i/82
   fly=i%7==0
   y0=-94+35*u+rng.uniform(-2,2)
   z0=205+rng.uniform(-5,8)
   length=(rng.uniform(73,112) if fly else rng.uniform(64,76))*(1-.17*u)
   curl=rng.uniform(1,5) if not fly else rng.uniform(4,10)
   r0=rng.uniform(.467,2.28) if not fly else rng.uniform(.09,.31)
   path=[]
   for j in range(12):
    t=j/11
    x=lerp(42+21*u,74+3*u,sm(0,.72,t))+3*sin(pi*t)
    y=y0+41*sm(0,1,t)+curl*sin(6.41*t+u)*t
    path.append((s*x,y,z0-length*t,.034+r0*(1.-t**1.54)))
   sweep(b,rng.choice(shades[:4]),path,5)
  # Strands gathered from the temple to the back of the head.
  for i in range(56):
   u=i/55
   loose=i%9==0
   path=[]
   for j in range(12):
    t=j/11
    x=s*(73+15*sin(pi*t)-33*t*t+rng.uniform(-.75,.77))
    y=-32+155*t
    z=127+63*u-55*t-((17+7*u) if loose else 12)*sin(pi*t)
    path.append((x,y,z,.17 if loose else .15+sin(pi*t)*1.97))
   sweep(b,rng.choice(shades[:4]),path,4)
  # A few curls have escaped the folded brim above the cheekbone.
  for i in range(29):
   u=i/28
   path=[]
   for j in range(12):
    t=j/11
    x=s*(51+u*10+12*t-5*sin(t*tau+.13))
    y=-89+8*u+41*t-6*sin(t*pi)+rng.uniform(-1,1)+3*sin(t*tau+i*.247)*t
    z=194-(84-27*u+rng.uniform(-3,4)+12*sin(i))*t
    path.append((x,y,z,.034+(.92 if i%7 else .223)*(1-t)**.81))
   sweep(b,rng.choice(shades[1:]),path,4)
 mount(smooth(b.done()),root)
 # Loose ends escape the knot on every stride. Pin roots under the knit.
 b=Batch('Hair in motion')
 for s in (-1,1):
  for i in range(44):
   u=rng.uniform(-1,1);v=rng.uniform(-1,1)
   amp=rng.uniform(0,1)**2
   path=[]
   for j in range(17):
    t=j/16
    x=s*(65.+u*5.+10.*sin(t*2.63)-1.8*t)
    y=-78.+4*u+(32+13*v)*t+6.4*sin(8*t+u)
    z=190.-(77.+28*amp+19*v)*t
    path.append((x,y,z,.018+(.178+.571*amp)*(1.-t**1.866)))
   sweep(b,rng.choice(shades[1:]),path,4)
  for i in range(40):
   a=rng.uniform(-.14,1.364);r=rng.uniform(.147,.743)
   pitch=rng.uniform(3.3,6.83);end=rng.uniform(7.3,43.7)
   path=[]
   for j in range(16):
    t=j/15
    aa=a+.57*t
    x=s*cos(aa)*(73+13*sin(t*pitch))
    y=69+sin(aa)*(58+16*sin(t*pitch))+(16+9*sin(a*6.))*t
    z=112-t*(112-end)
    path.append((x,y,z,.018+r*(1.-t**1.946)))
   sweep(b,rng.choice(shades[1:]),path,4)
 loose=mount(smooth(b.done()),root)
 loose.shape_key_add(name='Rest')
 drift=loose.shape_key_add(name='Breeze')
 for v in drift.data:
  p=v.co
  f=sm(.168,.078,p.z) if p.y<0 else sm(.106,.024,p.z)
  v.co=p+mm(3.2*sin(21*p.x),12.8,3.84)*f
 for fr in range(-25,100,3):
  t=(fr-1)/24
  drift.value=.446+.23*sin(t*10.83-.989)+.206*cos(t*4.83+1.126)
  drift.keyframe_insert('value',frame=fr)

def beanie(root):
 b=Batch('Fisherman’s rib')
 rng=random.Random(20311)
 lining=cloth('Oatmeal base',0xd7bb8d)
 wool=[cloth('Ribbed wool',c) for c in (0xe3c599,0xe6ceab,0xdbbc92,0xf2d9af)]
 # Cuff curves up above the brow and tucks behind the headphones.
 profile=[(174,86,102,1,0),(178,94,112,1,0),(185,96,114,1,0),(216,96,114,1,0),
          (222,95,113,1,0),(225,92,111,1,0),(227,88,106,1,1),(237,88,104,1,2),
          (251,87,98,2,7),(277,79,89,3,12),(296,68,81,4,19),(311,59,68,5,28),
          (325,47,53,5,37),(334,26,36,5,43),(340,6,11,5,40)]
 def point(a,z,extra=0):
  x,y,x0,y0=hermite(profile,z)
  crown=sm(221,329,z)
  ripple=sin(4*a-z*.062)+.577*sin(8*a+z*.077)
  p=1+(.009+.039*crown)*ripple
  h=z+cos(a)*17*(1.-crown)+2*sin(3*a-.01*z)
  return mm(x0+sin(a)*(p*x+extra),y0-cos(a)*(p*y+extra),h)
 n=96
 rows=[z for z,w,d,x,y in profile]
 b.emit([point(tau*j/n,z) for z in rows for j in range(n)],grid(n,len(rows)),lining)
 for i in range(80):
  a=tau*i/80+rng.uniform(-.003,.003)
  path=[]
  for z in rows[:-1]:
   cuff=sm(226,217,z)*sm(174,180,z)
   rad=.684+1.91*cuff+.871*sm(314,291,z)
   if z<178:rad=.374
   if z>325:rad=.125
   path.append((point(a+.015*sin(z*.079+1.67*a),z,.26+.38*cuff),rad*.001))
  tube(b,rng.choice(wool[:3]),path,6)
 tube(b,wool[1],[(point(tau*j/110,223,1.19),.00216) for j in range(111)],6)
 # Flecked, irregular pompom, flattened where the headband touches.
 form(b,wool[1],[(327,18,21,6,51),(336,32,34,6,51),(356,38,39,6,51),(379,33,33,5,52),(393,17,18,5,52),(396,2,2,5,52)])
 for j in range(596):
  a=rng.random()*tau;v=rng.uniform(-1,1);u=sqrt(1-v*v)
  d=V((cos(a)*u,sin(a)*u,v));o=mm(5,52,357)
  e=V((sin(a)*v,-cos(a)*v,u))
  r=rng.uniform(.037,.046);w=rng.uniform(.000181,.00287)
  tube(b,rng.choice(wool),[(o+d*.032,w),(o+d*(r-.002)+e*.002,w*.75),(o+d*r+e*.006,.000106)],4)
 mount(smooth(b.done()),root)

def listen(root,coal,brass):
 b=Batch('Headphones • ear cushions and yoke')
 leather=mat('Soft nappa',0x181519,.474)
 bump(leather,noise(leather,438,3,.74),.000161,.742)
 enamel=mat('Blue black ear cups',0x232433,.31,.23,0,.31)
 accent=mat('Brushed brass accents',0xbb8a54,.35,.794)
 screen=mat('Headphone status light',0x88b6d3,.249,.13,.881)
 for s in (-1,1):
  def cup(m,profile):
   p=[];n=48
   for x,dy,dz in profile:
    for j in range(n):
     a=tau*j/n
     y=dy*cos(a);z=dz*sin(a)
     p.append(mm(x*s,-5+y+.054*z,148+z-.054*y))
   f=grid(n,len(profile))
   if s<0:f=[face[::-1] for face in f]
   b.emit(p,f,m)
  cup(leather,[(65,27,32),(68,39,44),(75,48,54),(86,50,56),(96,47,54),(101,41,49)])
  cup(coal,[(94,45,52),(96,48,54),(102,48,53),(104,45,51)])
  cup(enamel,[(102,44,49),(105,47,51),(111,46,50),(122,41,46),(127,35,42),(129,27,34)])
  cup(accent,[(126,34,39),(128,34,39),(129,33,38),(130,31,37)])
  cup(coal,[(128,31,38),(131,31,37),(133,29,34),(134,24,30),(134,2,2)])
  for z in (132,141,159,168):
   b.cylinder(leather,mm(s*133,-5,z),mm(s*134.11,-5,z),.00116,7)
  b.cylinder(screen,mm(s*130,-5,149),mm(s*134.4,-5,149),.00153,12)
  sweep(b,enamel,[(s*105,-43,174,3),(s*109,-38,189,4),(s*112,-21,201,5),(s*111,-4,205,5),(s*106,19,201,4),(s*106,36,185,4),(s*108,40,174,3)],9)
  b.box(coal,s*.108,-.004,.214,.012,.025,.043)
  b.box(brass,s*.108,-.004,.225,.013,.026,.006)
 # Padded bridge and a separate brass edge along the adjuster.
 for d,r,m in ((-5,7,leather),(5,7,leather),(0,8,coal),(-12,1.27,accent)):
  pts=[]
  for i in range(39):
   a=pi*i/38
   pts.append((mm(108*cos(a),d-4+33*sin(a),219+129*sin(a)),r*.001))
  tube(b,m,pts,8,True)
 mount(smooth(b.done()),root)

def build(parent,coal,brass):
 face=sculpt(parent)
 expression(face)
 gathered(face)
 beanie(face)
 listen(face,coal,brass)
 return face

class Jacket(Batch):
 # Retain the cut, belt and backpack of the existing coat. Omit the flat
 # lapels and broad tubular straps beneath the new wrap and leather straps.
 def __init__(self):
  super().__init__('Jade peacoat')
 def quad(self,m,*p):
  if min(v[2] for v in p)<.30:super().quad(m,*p)
 def cylinder(self,m,a,b,r,*args,**kw):
  if r<.03:super().cylinder(m,a,b,r,*args,**kw)

def tailoring(b,scarf):
 keep=[j for j,idx in enumerate(b.idx) if b.mats[idx]!=scarf]
 b.f=[b.f[j] for j in keep];b.idx=[b.idx[j] for j in keep]
 for i,(x,y,z) in enumerate(b.p):
  ease=sm(.372,.438,z)*sm(-.018,-.092,y)
  b.p[i]=(x*(1-.093*ease),y+.024*ease,z-.041*sm(.476,.559,z))
 # Turn of the collar, lower at the front where the scarf crosses itself.
 n=72
 rows=[(409,96,132,-28),(415,128,162,-28),(422,143,172,-25),
   (441,148,172,-26),(459,147,161,-26),(467,134,159,-26),
   (473,133,157,-24),(479,143,164,-22),(494,146,157,-16),
   (507,140,146,-13),(519,129,141,-11),(525,123,131,-14),
   (531,128,139,-12),(542,131,137,-11),(553,125,129,-9),
   (562,116,122,-7),(566,103,102,-4),(563,86,92,0),(548,66,67,0)]
 def drape(j,a,extra=0):
  z,w,d,y=rows[j];t=j/(len(rows)-1)
  s,c=sin(a),cos(a)
  sag=max(0,c)**1.1
  phase=sin(2*a-.78+t*2.46)
  q=sin(a*4+1.37*t)+1.83*cos(a*7-.91*t)+sin(a*11+.44*t)
  dx=(2.83*phase+q*1.21)+extra
  h=z-9*sag-27*t*t*sag+9*phase+1.83*q
  h-=13*sm(.26,.92,t)*max(.0,-c)
  return mm((w+dx)*s,y-(d+dx)*c,h)
 b.emit([drape(j,a*tau/n) for j in range(len(rows)) for a in range(n)],grid(n,len(rows),True,False),scarf)
 # Wool roll at the folded edges. The short tail lies under the wrist.
 hem=cloth('Madder wool edge',0xc47636)
 for j in (3,8,13,16):
  tube(b,hem,[(drape(j,a*tau/n,.39),.00194) for a in range(n+1)],6)
 form(b,scarf,[(81,44,17,62,-145),(87,52,21,60,-146),
       (148,55,20,58,-149),(254,51,22,47,-168),(341,58,18,39,-187),
       (383,57,23,27,-189),(431,58,25,21,-172),(473,49,17,14,-149)],36)
 for i in range(17):
  u=i/16
  sweep(b,scarf,[(18+83*u,-143,88,2.76),(19+82*u,-146,71,2.52),
   (18+86*u,-144+3*sin(i),54+6*sin(i*3.1),1.76)],5)
 return b

def holding(s,glove,skin):
 # Sleeves follow the existing wrist target. The fingers wrap over the case
 # from the palm side and stop at the back glass. The thumb is keyed by the
 # actor rig so it can pause, then flick, independent of the supporting hand.
 b=Batch('Holding the phone')
 a=Batch('Scrolling thumb')
 rib=cloth('Glove trim',0x4e3530)
 form(b,glove,[(-108,16,16,s*73,19),(-96,28,23,s*70,16),(-72,27,25,s*65,8),
          (-49,22,23,s*60,5),(-36,20,24,s*61,4),(-21,19,23,s*59,4),(-11,17,18,s*55,2),
          (-5,7,9,s*54,3)],24)
 form(b,rib,[(-86,26,22,s*68,12),(-83,30,26,s*68,12),(-78,29,26,s*66,11),(-76,25,24,s*65,10)],24)
 for j in range(4):
  z=-12-j*16+s*2
  end=[12,7,12,21][j]+(4 if s>0 else 0)
  r=8.52-.396*j
  path=[(s*59,0,z-3,r*1.19),(s*57,-8,z-2,r*1.18),(s*50,-15,z-1,r*1.14),
        (s*43,-17,z,r*1.08),(s*38,-17,z+.246*j,r*1.03)]
  sweep(b,glove,path,10)
  sweep(b,rib,[(s*42,-17,z,r*1.08),(s*40,-17,z,r*1.14),(s*37,-17,z,r*.995)],10)
  sweep(b,skin,[(s*41,-17,z,r*.921),(s*33,-16.6,z+1,r),
        (s*lerp(33,end,.48),-15.5,z+1.9+j*.48,r*.874),
        (s*(end+4),-14.9,z+2.2+j*.54,r*.901),(s*end,-14.7,z+2+j*.61,r*.714),
        (s*(end-2.1),-14.6,z+2+j*.57,r*.391),(s*(end-2.73),-14.3,z+2+j*.58,.64)],12)
 sweep(a,glove,[(s*12,-3,-31,15),(s*10,-1,-19,16),(s*8,1,-8,14.4),(s*3,2,-2,12.1),(-s*3,2,4,11.6)],12)
 sweep(a,skin,[(s*2,2,-2,10.3),(-s*4,1.5,6,10.7),(-s*14,1.6,15,9.6),(-s*22,1.6,22,8.9),
               (-s*27,1.7,25,6.3),(-s*29,1,26,1.9)],12)
 return b,a
