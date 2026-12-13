"""Leads in the memory. Independent, closed heads, soft-tissue shape keys, moving lids and textile geometry.
Origin is halfway between the irises; faces down negative Y. The studio take couple.png is used for diffuse albedo only.
"""
from shop import *
import expression as acting
from thread import cloth,hermite,cloud,tube
from math import asin

class Performer:
 def __init__(self,role='mother',shotname='door',duration=6):
  self.role=role
  female=self.female=role=='mother'
  self.duration=duration
  self.name=shotname
  self.px=.000275 if female else .000283
  self.CX,self.CY=(487,421) if female else (1334,398)
  self.irises=[(-114,420),(113,420)] if female else [(-121,400),(115,395)]
  self.skull=[(-62,3,4,273),(-15,147,168,114),(70,215,236,39),(185,243,315,-15),(265,246,334,-12),(328,251,337,-10),(384,238,346,14),(443,238,337,14),(503,242,321,3),(578,233,305,8),(643,222,281,11),(697,210,225,17),(741,186,184,27),(786,143,111,24),(816,95,69,38),(836,34,28,55),(839,1,2,82)] if female else [(-37,1,2,235),(-29,128,142,123),(68,219,274,19),(156,243,314,-12),(278,258,339,-14),(334,256,339,-18),(389,246,352,12),(426,247,359,14),(498,252,342,8),(550,249,329,12),(627,237,295,21),(684,227,267,19),(721,202,195,21),(769,157,139,23),(810,114,79,24),(832,59,49,48),(842,12,16,71),(844,1,2,84)]
  self.lead=empty(role.upper()+' • gaze')
  self.lids=[]
  self.body=self.face()
  self.eyes()
  self.hair()
  self.play()
 def delta(self,x,y):
  dx=(3.*sm(419,732,y)+2.81*sin(y*.01455)) if self.female else (6.51*sm(392,644,y)+2.*sin(y*.017))
  return dx
 def point(self,x,y,h=0,profile=None):
  f=self.female
  W,D,Z=profile or hermite(self.skull,y)
  offset=self.delta(x,y)
  u=x-offset;a=abs(u);ratio=sat(a/W)
  Y=Z+D*(1.-sqrt(max(0.,1.-ratio*ratio)))
  def g(A,B,w,d):return exp(-((A/w)**2+(B/d)**2))
  E=y-self.CY
  Y+=26*g(a-117,E,84,42)
  Y-=32*g(a-119,E+53,116,22)
  Y-=23*g(a-143,E-74,92,71)
  Y-=7*g(a-99,E-35,83,21)
  Y-=14*g(a-189,E-37,38,96)
  Y-=12*g(a-113,E,61,22)
  # bridge, radix, tip, septum and nostril rims
  ny=547 if f else 522
  Y-=41*g(u,y-ny+75,47,121)
  Y-=76*g(u,y-ny,51,38)
  Y-=36*g(a-48,y-ny-16,18,21)
  Y+=11*g(a-39,y-ny-27,14,9)
  Y-=21*g(u,y-ny-23,14,22)
  # lip roll and a slightly dimpled smile
  lip=662 if f else 646
  v=y-lip+(9.45 if f else 4.27)*sat(a/93)**1.37
  Y-=27*g(u,v,127,72)
  Y-=17*g(a-27,v+13,51,11)+23*g(a-19,v-15,64,17)
  Y+=7*g(u,v,89,6)
  Y+=11*g(a-113,v+5,14,13)
  Y+=4*g(u,v+44,13,25)
  Y-=27*g(u,y-772,92,48)
  if not f:Y-=8*g(a-168,y-641,47,109)
  return V((x,Y-h,self.CY-y))*self.px
 def uv(self,x,y):return (sat((self.CX+x)/1774.),sat(1.-y/887.))
 def face(self):
  skin=mat('Complexion • '+self.role,0xe3b99a,.56)
  self.skindata=skin
  base=principle(skin);VEC=coords(skin,'UV')
  # Iris detail shifts under the lids. A separate corneal light and lash follow the blink.
  atlas=node(skin,'Attribute');atlas.attribute_name='Lens'
  gaze=node(skin,'VectorMath');gaze.operation='SCALE'
  inp(skin,atlas.outputs['Fac'],gaze,'Scale')
  self.gaze=gaze.inputs[0]
  offset=node(skin,'VectorMath');offset.operation='ADD'
  wire(skin,VEC,offset.inputs[0]);wire(skin,gaze.outputs[0],offset.inputs[1])
  dye=image(skin,assets/'couple.png',offset.outputs[0]);dye.extension='EXTEND'
  inp(skin,dye.outputs[0],base,'Base Color')
  setvalue(base,'Subsurface Weight',.117);setvalue(base,'Subsurface Scale',.00127)
  setvalue(base,'Specular IOR Level',.178)
  bump(skin,noise(skin,1614,3,.62),.000079,.371)
  dark=cloth('Chestnut base',0x20140e)
  flesh=mat('Bare collar',0x9f6452,.61)
  self.ear=flesh
  pts=[];faces=[];uvs=[];hi=[];weights=[];smile=[]
  N=208;H=216
  for j in range(H+1):
   y=lerp(self.skull[-1][0],self.skull[0][0],j/H)
   a,b,c=prof=hermite(self.skull,y)
   for i in range(N):
    u=tau*i/N-pi*.5
    x=a*sin(u)+self.delta(0,y);back=cos(u)<-.00001
    if back:v=V((x,c+b-b*cos(u),self.CY-y))*self.px
    else:v=self.point(x,y,0,prof)
    pts.append(v)
    A,B=self.uv(x if self.female else x*(1.-.117*sm(163,236,abs(x))*sm(541,633,y)),y);uvs.append((A,B))
    w=0.;h=0.
    if not back:
     for dx,dy in self.irises:
      w+=sm(52,24,abs(x-dx))*sm(19,10,abs(y-dy))
     h=exp(-((abs(x)-111)/59)**2-((y-(652 if self.female else 640))/49.)**2)
    weights.append(w);smile.append(h)
    if j:
      q=j*N+(i+1)%N;k=j*N+i;faces.append((k-N,q-N,q,k))
      hi.append((2 if y>378 else 1) if i>=N//2 or y<24 else 0)
  if not self.female:acting.lips(self,pts,uvs,N)
  actor=mount(smooth(mesh(self.role+' • cheek and lip rig',pts,faces,[skin,dark,flesh],hi)),self.lead)
  dat=actor.data;uv=dat.uv_layers.new(name='Albedo')
  eyes=dat.attributes.new('Lens','FLOAT','POINT')
  for i,h in enumerate(weights):eyes.data[i].value=h
  for lp in dat.loops:uv.data[lp.index].uv=uvs[lp.vertex_index]
  actor.shape_key_add(name='Still')
  self.smile=actor.shape_key_add(name='Recognise')
  self.smile.slider_min=-1
  for vert,k in zip(self.smile.data,smile):
   vert.co.z+=.00353*k
   vert.co.x*=1.+.023*k
   vert.co.y-=.0012*k
  if not self.female:acting.muscle(self,actor,N)
  bb=Batch('Neck')
  cloud(bb,flesh,[(-.206,.058,.051,0,.082),(-.124,.047,.055,0,.079),(-.069,.041,.048,0,.079),(-.015,.051,.04,0,.073)])
  mount(smooth(bb.done()),self.lead)
  if not self.female:
   for s in [-1,1]:
    ear=mount(ell(flesh,s*.070,.079,-.026,.011,.011,.023),self.lead)
    ear.rotation_euler.y=s*.32
    arc=[]
    for i in range(27):
      a=i*.218-1
      arc.append(((s*(.0684+.011*cos(a)),.072,-.025+.019*sin(a)),.00156))
    b=Batch('Helix');tube(b,flesh,arc,7);mount(smooth(b.done()),self.lead)
  return actor
 def eyes(self):
  self.lids=[acting.lids(self,cx,cy) for cx,cy in self.irises]
 def hair(self):
  f=self.female;r=random.Random(52493 if f else 12353)
  b=Batch('Flyaway strands')
  tones=[mat('Cocoa',z,.614,.004)for z in [0x2b1711,0x150d07,0x24160e,0x381d12,0x1b1007,0x57331d]]
  for m in tones:
   setvalue(principle(m),'Specular IOR Level',.131)
   bump(m,noise(m,1736,2,.231),.00013,.46)
  caps=Batch('Volume')
  def lock(color,path,n=3):
   tube(b,color,path,n)
  if f:
   cloud(caps,tones[1],[(-.095,.069,.071,.003,.114),(-.071,.082,.067,.004,.111),(-.021,.083,.073,.006,.109),(.059,.072,.071,0,.115)])
   for side in [-1,1]:
    for j in range(123):
     angle=r.uniform(.97,2.63)
     startX=side*r.uniform(.06,.075);startY=r.uniform(.034,.129)
     pitch=r.uniform(.079,.133)
     startZ=r.uniform(.033,.071)
     A=r.uniform(-pi,pi)
     length=uniform(.13,.197)
     R=r.uniform(.008,.016)
     width=r.uniform(.00113,.00356)
     freq=r.uniform(3.,6.)
     for m in range(13):
      pts=[]
      off=r.uniform(-1,1);amp=r.uniform(.77,1.23)
      for k in range(25):
       t=k/24
       z=startZ-length*t+.0013*off
       a=tau*(length*t/pitch)+A+.46*sin(8*t)+.13*off
       q=sin(t*pi)
       x=side*(.095*sin(angle)+.0041*sin(t*8+A)+.0062*off+.014*t+.92*R*amp*cos(a)+.0028*sin(3*a+off))
       y=.067-.081*cos(angle)+R*amp*sin(a)+.0041*sin(2*a+.73)+.0108*cos(freq*t+A*1.245)+.00535*off
       h=sm(0,.267,t)
       size=(width*.772 if m==0 else (.00083 if m<4 else .000183))*sm(1.02,.61,t)*(.48+.52*q)
       pts.append(((lerp(startX,x,h),lerp(startY,y,h),z),size))
      lock(r.choice(tones[:3] if m==0 else tones),pts,5 if not m else 3)
   for j in range(170):
    # A few fine curls over the temples.
    s=1 if r.random()>.58 else -1
    x0=s*r.uniform(114,191);y0=r.uniform(173,209)
    L=r.uniform(99,289);A=r.uniform(0,2*pi);B=r.uniform(7,28)
    x1=r.uniform(214,268)*s
    pt=[]
    for k in range(18):
     t=k/17;y=y0+L*t
     x=lerp(x0,x1,t)+B*sin(A+11*t);h=sin(7*t+A)
     pt.append((self.point(x,y,4*h+5),(.00008+.000121*r.random())*(1.-t*t)))
    lock(r.choice(tones),pt)
   # A high, turned-back, ribbed cuff on the navy hat.
   wool=cloth('Navy knitted cap',0x162139)
   profile=[(.032,.087,.091,0,.051),(.042,.094,.101,0,.052),(.051,.097,.106,0,.054),(.067,.097,.105,0,.054),(.081,.094,.096,0,.054),(.091,.089,.091,0,.056),(.109,.077,.078,0,.061),(.129,.061,.061,-.002,.068),(.145,.031,.034,-.009,.069),(.148,.003,.003,-.007,.068)]
   # Keep the front hem just above the eyebrows; lower it around the ears.
   def hat(a,z,off):
    w,d,x,y=hermite(profile,z)
    h=z+.0161*cos(a)*sm(.121,.029,z)+(.00361*sin(a*3+.14)+.00534*sin(a+.4))*sm(.149,.084,z)
    return (x+(w+off)*sin(a),y-(d+off)*cos(a),h)
   pts=[];faces=[]
   for i in range(31):
    z=lerp(.032,.151,i/30)
    for j in range(144):
     pts.append(hat(j/144*tau,z,0.))
     v=144*i+j;w=i*144+(j+1)%144
     if i:faces.append((v-144,w-144,w,v))
   w=mesh('Moss stitch',pts,faces,wool);mount(smooth(w),self.lead)
   for j in range(177):
    path=[]
    for i in range(29):
     u=i/28;a=j/177*tau+.00563*sin(u*45.24+j*.74)+.19*u
     h=.032+.118*u
     path.append((hat(a,h,.00019),(.00128+.00033*cos(51*u+j))*(1.-.77*u)))
    tube(caps,wool,path,4)
   for i in [0,1,2,3]:
    path=[]
    for k in range(221):
     a=k/220*tau;z=.0331+.00241*i+.00059*sin(181*a)
     path.append((hat(a,z,.000371),.00221))
    tube(caps,wool,path,7)
   for j in range(121):
    for n in range(8):
     path=[]
     for k in range(13):
      u=k/12
      h=.0317+(n+u*.98)*.00667+.00231*sin(tau*u)
      alpha=(j+.814*u+.429*sin(tau*u))/121*tau+.281*n/10
      a=hat(alpha,h,.00101+.00054*cos(tau*u))
      path.append((a,.000765))
     tube(caps,wool,path,4)
  else:
   # The roots disappear into the sculpt. Thin strands follow a sweep, with some lifting out in the draught.
   cloud(caps,tones[1],[(-.063,.042,.036,0,.145),(-.049,.063,.055,0,.135),(-.013,.075,.068,0,.126),(.043,.078,.071,0,.112),(.08,.073,.074,0,.093),(.111,.056,.066,0,.075),(.112,.038,.043,0,.067),(.114,.001,.003,0,.061)],61)
   for j in range(278):
    a=r.uniform(-pi,pi)
    front=sm(-.54,.79,cos(a))
    start=r.uniform(.77,1.37)
    drop=r.uniform(.59,1.52) if front<.64 else r.uniform(.611,1.)
    bend=r.uniform(.24,1.1)
    polar=1.36*front+.028
    baseW=r.uniform(.064,.084)
    seed=r.uniform(0,tau)
    curl=r.uniform(.008,.018)
    l=r.uniform(.064,.092)
    fit=r.uniform(.93,1.134)
    for m in range(8):
     pts=[];u=r.uniform(-1.,1.);phi=r.uniform(-.12,.12)
     size=r.uniform(.000953,.00142) if m==0 else r.uniform(.000133,.000389)
     for k in range(21):
      q=k/20
      amp=sin(pi*q)**.777
      theta=a+.028*u+.19*sin(q*4.)-bend*q
      spin=seed+q*tau*1.469+.411*sin(7*q)+phi
      # A loose curl tangent to the oval of the scalp. No exposed roots.
      s=(1-q)*.881*start+.058*front
      lat=s-drop*q
      tx=(baseW+.0037*u)*cos(lat)*sin(theta)+amp*curl*cos(spin)
      ty=.078-(.094+.008*front)*cos(lat)*cos(theta)-amp*curl*sin(spin)+.0038*u
      z=.029+.087*sin(lat)+.019*cos(theta)+.012*amp*cos(1.23*spin)+.0021*u
      z=max(z,.022+.046*sm(.03,.821,cos(theta))+.012*sin(theta*3.717+1.457)+.0035*sin(2*spin+.117))
      tx*=fit
      z-=.043*(1.-sm(0,.26,q))
      z+=.0072*amp
      pts.append(((tx,ty,z),size*sm(.0,.27,q)*sm(1.,.638,q)))
     lock(r.choice(tones),pts,4 if not m else 3)
   # Forehead curls, pulled to one side; short wisps over the brow.
   for j in range(493):
    x0=r.uniform(-239,206);y0=r.uniform(25,114)
    L=r.uniform(67,165);B=r.uniform(11,49)
    A=r.uniform(0,tau);x1=x0-r.uniform(12,67)
    path=[]
    for k in range(18):
     t=k/17
     y=y0+L*t+12*sin(t*6.61+A)
     x=lerp(x0,x1,t)+B*sin(A+5.7*t)
     path.append((self.point(x,y,8+6*sin(A+6.68*t)),.000177*(1.-t**3)))
    lock(r.choice(tones),path)
   for side in [-1,1]:
    for j in range(154):
     start=r.uniform(.047,.082);l=r.uniform(.041,.096);p=r.uniform(.0141,.052);phi=uniform(0,tau)
     x=r.uniform(.067,.08);y=r.uniform(.037,.117)
     path=[]
     for k in range(23):
      u=k/22;a=phi+u*p*372.1
      path.append(((side*(x+.005*sin(a)),y+.009*cos(a),start-l*u),.000335*(1.09-u)*sm(0,.24,u)))
     lock(r.choice(tones),path)
   # Tight, irregular curls lift above the crown. Each loop has both ends rooted below the surface.
   for j in range(306):
    a=r.uniform(-pi,pi)
    h=acos(r.uniform(.014,1.))
    front=sm(-.334,.921,cos(a))
    w=r.uniform(.009,.022)
    pitch=r.uniform(3.965,8.385);yaw=r.uniform(-pi,pi)
    rad=r.uniform(.009,.024)
    for m in range(6):
     pts=[]
     size=r.uniform(.00173,.00312) if m==0 else r.uniform(.000071,.000463)
     spin=r.uniform(-.12,.12);amp=1.+r.uniform(-.16,.16)
     for k in range(21):
      f=k/20
      v=sin(f*pi)**.792
      q=yaw+f*pitch+spin
      H=h*1.57-.643+.821*f
      A=a+.074*m*.1+.368*f
      tilt=sin(H);elevation=cos(H)
      x=.071*sin(A)*tilt
      y=.078-.086*cos(A)*tilt
      z=.041+.083*elevation
      extra=(v-.49)*rad
      d=V((sin(A)*tilt,-cos(A)*tilt,elevation))*extra
      curl=V((w*amp*cos(q),w*amp*sin(q),.0126*sin(q+.747)))*v
      point=V((x,y,z))+curl+d
      point.z=max(point.z,-.049+.129*front)
      if y<.045:point.z=max(point.z,.067+.0063*sin(a*4.))
      if point.y<.049:point.z=max(point.z,.042+.0171*sin(7*a+.863)+.0064*sin(q+.713))
      pts.append((point,(1.-f**2)*size*v))
     lock(r.choice(tones),pts,4 if not m else 3)
   # Break up the silhouette along the part, including the small bun at the back of his curls.
   for j in range(637):
    pt=[]
    a=r.uniform(-pi,pi)
    R=r.uniform(.012,.061)
    theta=r.uniform(-pi,pi)
    w=r.uniform(.013,.037)
    h=r.uniform(.109,.129)
    r0=r.uniform(.00038,.00153)
    for k in range(17):
     u=k/16
     b0=sin(u*pi)
     phi=theta+u*4.981
     tx=R*cos(a)+w*b0*sin(phi)
     ty=.055+.75*R*sin(a)+w*b0*cos(phi)
     tz=h-.026*(tx*tx+(.059-ty)**2)/.064**2+.012*sin(1.48*phi)-.028*(1.-b0*b0)
     pt.append(((tx,ty,tz),r0*b0))
    lock(r.choice(tones),pt,4)
  mount(smooth(caps.done()),self.lead)
  mount(smooth(b.done()),self.lead)
 def play(self):
  if self.name=='door':blinks=[.68,2.3,4.92]
  elif self.name=='stairs':blinks=[1.24,3.26,4.335]
  elif self.name=='lost':blinks=[.765,2.653,4.981,6.167]
  else:blinks=[.79,3.01,5.406,8.381]
  for i in range(0,round(self.duration*24)+2):
   t=(i-1)/24-(2.5 if self.name=='stairs' and self.duration==8 else 0)
   closed=max([0]+[sm(t0-.082,t0+.006,t)*(1.-sm(t0+.029,t0+.126,t)) for t0 in blinks])
   a=.0;v=.0;w=.13*sin(2.71*t)
   if self.name=='door':
    a=-.86+1.33*sm(2.91,5.461,t)
    v=2.73-3.74*sm(.638,.771,t)+1.33*sm(2.31,2.52,t)
   else:a,v,w=acting.animate(self,t,i)
   self.smile.value=a;key(self.smile,'value',f=i)
   self.gaze.default_value=(-v/1774.,w/887.,0.)
   key(self.gaze,'default_value',f=i)
   for j,(shut,spec)in enumerate(self.lids):
    x,y=self.irises[j]
    shut.value=closed;key(shut,'value',f=i)
    spec.scale=(1.-closed)*V((.00051,.000315,.00048))
    spec.location=self.point(x-7+v,y-4.81+w,5.617);key(spec,'scale','location',f=i)
