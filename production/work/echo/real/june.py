"""Character sculpture. Measurements for June's features are in millimetres / texture texels."""
from shop import *
from thread import cloud,tube,cloth,hermite
from extras import fabric
PX=.0002235
# The crown, temples, cheekbones, lower jaw, chin and wrap.
features=[(-162,2,1,287),(-136,163,102,149),(-64,241,175,51),(2,282,245,-1),(117,344,314,-35),(207,377,337,-41),(267,419,353,2),(362,422,376,5),(445,418,372,6),(501,443,356,13),(537,462,345,19),(587,463,355,9),(625,467,361,5),(695,478,366,17),(776,464,334,21),(841,444,314,37),(899,461,309,40),(941,468,294,50),(975,484,325,33),(1063,479,352,18),(1140,435,318,73),(1214,386,273,138)]
def bulge(x,y,w,d):
 return exp(-((x/w)**2+(y/d)**2))
def depth(x,y,prof=None):
 w,d,front=prof or hermite(features,y)
 a=abs(x)
 r=a/w
 z=front+d*(1-sqrt(max(0.,1.-r*r)))
 # forehead under cap, eyes in orbits, brow and cheek contours, nose and alae
 z+=23*bulge(a-126,y-521,88,50)
 z-=30*bulge(a-146,y-475,99,27)
 z-=27*bulge(a-173,y-614,101,84)
 z-=33*bulge(x,y-576,47,108)
 z-=71*bulge(x,y-658,49,38)
 z-=28*bulge(a-52,y-682,21,23)
 z+=13*bulge(a-43,y-695,13,9)
 z-=11*bulge(x,y-734,19,37)
 z-=21*bulge(x,y-782,88,14)+26*bulge(x,y-806,77,20)
 z+=7*bulge(x,y-791,73,5)
 z-=21*bulge(x,y-893,88,58)
 z-=41*bulge(a-293,y-338,39,132)
 # side curls and flying strands above the deep plane of the hairline
 h=sm(211,304,a)*sm(207,439,y)*sm(1151,895,y)
 z-=h*(46+32*sin(x*.071+y*.019)*sin(.032*y)+16*cos(y*.067+x*.04))
 z-=9*bulge(a-125,y-529,69,26)
 return z
def facePos(x,y,pad=0,prof=None):
 return V((x,depth(x,y,prof)-pad,528-y))*PX
def buildskin():
 # Painted diffuse map wraps the front half of a shaped, closed head.
 m=mat('June • complexion',0xcea382,.569)
 p=principle(m);uv=coords(m,'UV')
 tex=image(m,assets/'face.png',uv);tex.extension='EXTEND'
 inp(m,tex.outputs[0],p,'Base Color')
 setvalue(p,'Subsurface Weight',.096);setvalue(p,'Subsurface Scale',.0022)
 setvalue(p,'Specular IOR Level',.184)
 bump(m,noise(m,1911,2,.14),.000047,.321)
 dark=cloth('Dark hair',0x1d100e)
 wool=cloth('The blue hat',0x161725)
 pts=[];faces=[];uv=[];mi=[];L=238;N=232
 for j in range(L+1):
  y=lerp(1194,-159,j/L)
  prof=hermite(features,y);w,d,front=prof
  for i in range(N):
   a=tau*i/N-pi*.5
   x=w*sin(a)
   if cos(a)>.005:
    v=facePos(x,y,0,prof)
   else:v=V((x,front+d-d*cos(a),528-y))*PX
   pts.append(v)
   uv.append((sat((x+623.)/1254.),sat(1-y/1254.)))
   if j:
    k=j*N+i;q=j*N+(i+1)%N
    faces.append((k-N,q-N,q,k))
    mi.append(0 if i<N//2 and y>=0 and y<1119 and (abs(x)<375 or y>461) else (2 if y<382 or y>1059 else 1))
 ob=smooth(mesh('June',pts,faces,[m,dark,wool],mi));data=ob.data
 texmap=data.uv_layers.new(name='Character map')
 for lp in data.loops:texmap.data[lp.index].uv=uv[lp.vertex_index]
 return ob
def lidPoint(cx,cy,f,k,a):
 q=max(.0,1-f*f)**.73
 # a measured along the eyelid, k from its edge to the underlying orbit
 mx=cx+f*66.
 lower=cy+q*19.-f*5*(1 if cx>0 else -1)
 upper=cy-q*22.-f*5*(1 if cx>0 else -1)
 edge=lerp(upper,lower+4,a)
 y=lerp(edge,upper-13*q-1.6,k)
 return facePos(mx,y,.93+(1-k)*5.6+sin(k*pi)*5.3)
def eyelids(head,cx,cy):
 # The blink is modeled with a hinged upper lid and new eyelashes.
 skin=mat('Eyelid',0xaa6950,.59)
 lash=mat('Lashes',0x301819,.75)
 im=bpy.data.images.load(str(assets/'face.png'),check_existing=True);n=image(skin,assets/'face.png',coords(skin,'UV'))
 inp(skin,mixNode(skin,n.outputs[0],rgba(0x9b5f47),.756) if arg('shot')=='answer' else n.outputs[0],principle(skin),'Base Color')
 b=Batch('Blink')
 def lid(a,b):
  uv=[]
  for i in range(36):
   f=i/18-1;t=(i+1)/18-1
   for j in range(6):
    b.quad(skin,*[lidPoint(cx,cy,x,k,a)for x,k in [(f,j/6),(t,j/6),(t,(j+1)/6),(f,(j+1)/6)]])
    for x,k in [(f,j/6),(t,j/6),(t,(j+1)/6),(f,(j+1)/6)]:uv.append(((cx+623+x*56)/1254,1-((cy-37+17*k+3.72*x*x if arg('shot')=='answer' else cy-34+8*k))/1254))
   p=lidPoint(cx,cy,f,0,a);q=lidPoint(cx,cy,t,0,a)
   b.cylinder(lash,p,q,.000443,7)
   q=p+V((.000023*f,-.00237,.00136-.0037*a))
   r=q+V((.00043*f,-.0011,.0014-.0013*a))
   b.cylinder(lash,p,q,.000118,4,.000091);b.cylinder(lash,q,r,.000086,4,.000025)
   uv.extend([(0,0)]*(14+8+8))
  return uv
 uv=lid(0,b);ob=mount(smooth(b.done()),head);data=ob.data
 tt=data.uv_layers.new(name='Upper eyelid')
 for lp in data.loops:tt.data[lp.index].uv=uv[lp.vertex_index]
 ob.shape_key_add(name='Open');key=ob.shape_key_add(name='Shut')
 b2=Batch('Closed');lid(1,b2)
 for vert,point in zip(key.data,b2.p):vert.co=point
 cornea=mat('Station light',0xffe1af,.19,.125,1.6)
 glint=mount(ell(cornea,*facePos(cx-4,cy-8,6.55),.000557,.00034,.00049,14),head)
 return key,glint
def sculpt():
 head=buildskin()
 if 'fold' in argv or arg('shot')=='answer':
  from saccade import lids
 else:lids=eyelids
 eyes=[lids(head,-128,527),lids(head,121,523)]
 r=random.Random(523)
 b=Batch('Escaping curls')
 shades=[mat('Chestnut',c,.512) for c in [0x35170d,0x583022,0x593125,0x38170c,0x613620,0x2d1b15]]
 # Side locks follow natural spirals, the shorter flyaways break the outline.
 for s in (-1,1):
  for j in range(81):
   x=choice([r.uniform(271,314),r.uniform(359,448)])*s
   y0=r.uniform(237,588)
   pitch=r.uniform(.021,.053);phi=r.uniform(-pi,pi);a=r.uniform(14,48)
   length=r.uniform(151,422);slope=r.uniform(-.27,.38)
   rough=r.uniform(.8,1.74)
   base=r.uniform(18,123) if abs(x)<352 else r.uniform(106,208)
   for k in range(5):
    d=r.uniform(-8,8);path=[]
    for i in range(33):
     f=i/32;v=f*length;y=y0+v
     u=pitch*v+phi+.01*d+.004*sin(.04*y)
     point=V((x+a*cos(u)+s*slope*v+d,base+a*sin(u)+.04*v+d,528-y))*.0002235
     path.append((point,max(.000013,.000179*(1-f**3)*rough)))
    tube(b,r.choice(shades),path,3)
 for j in range(126):
  x=r.uniform(-303,276);d=r.uniform(-.33,.43)
  phase=r.uniform(-3,3)
  n=17
  path=[]
  for k in range(n):
   f=k/(n-1);y=202+f*(127+112*cos(phase))
   path.append((facePos(x+d*f*111+12.*sin(phase+11*f),y,5+4*sin(3*f)),.000084*(1-.7*f)))
  tube(b,r.choice(shades),path,4)
 mount(smooth(b.done()),head)
 return head,eyes
def blink(eyes,t,f,when):
 v=max([0]+[sm(a-.087,a+.009,t)*sm(a+.146,a+.037,t) for a in when])
 for i,(track,light) in enumerate(eyes):
  track.value=sat(v+i*.014*v);key(track,'value',f=f)
  light.scale=(1.-v)*V((.000428,.0002,.0004));key(light,'scale',f=f)
