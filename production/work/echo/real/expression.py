"""Expression controls for the platform and the signal room.
The blink rolls a separate translucent surface over the eye, exposing a
different amount of orbital skin. Contact with the lashes travels with it.
"""
from shop import *
def lips(person,pts,uvs,N):
 # Share both lip margins with the face. Allow a soft bite and a narrow,
 # dark gap to open on the exhale, never a painted oval sliding over skin.
 for i,p in enumerate(pts):
  j=i//N
  if i%N>=N//2 or not 28<j<68:continue
  x=p.x/person.px;y=person.CY-p.z/person.px
  u=x-6.
  if abs(u)>157:continue
  line=649.53-5.49*(u/104.)**2-.015*u+.52*cos(.111*u)
  # Narrow the bridge to the width of the natural meeting line.
  d=(line-646.164)*exp(-((j-48.5)/8.32)**2)+((-1.49 if j<=48 else 1.49)*exp(-((j-48.5)/5.13)**2))
  y+=d*sm(154.,106.,abs(u))
  pts[i]=person.point(x,y)
  uvs[i]=person.uv(x*(1.-.117*sm(163,236,abs(x))*sm(541,633,y)),y)

def muscle(person,head,N):
 # A little transmitted colour at the lipline, shadowed teeth recede
 # to the mouth corners. Jaw and brows can be played independently.
 data=head.data
 cavity=mat('Mouth shadows',0x421413,.617)
 top=node(cavity,'Attribute');top.attribute_name='Gap'
 r=node(cavity,'ValToRGB');r.color_ramp.interpolation='EASE'
 for i,(s,c) in enumerate([(0.,0x632f2a),(.21,0x270d0a),(.613,0x1c0807),(.795,0x42221f),(.841,0x68493b),(.96,0x947a63),(1.,0x713f33)]):
  stop=r.color_ramp.elements[i] if i<2 else r.color_ramp.elements.new(s)
  stop.position=s;stop.color=rgba(c)
 wire(cavity,top.outputs['Fac'],r.inputs[0])
 inp(cavity,r.outputs[0],principle(cavity),'Base Color')
 data.materials.append(cavity)
 gap=data.attributes.new('Gap','FLOAT','POINT')
 for poly in data.polygons:
  if poly.index//N==48 and poly.index%N<N//2:
   x=sum(data.vertices[k].co.x for k in poly.vertices)*.25/person.px
   if abs(x-6.)<93:poly.material_index=3
 person.jaw=head.shape_key_add(from_mix=False,name='Air')
 person.worry=head.shape_key_add(from_mix=False,name='Search')
 person.worry.slider_min=-1
 person.lips=head.shape_key_add(from_mix=False,name='Press')
 person.catch=head.shape_key_add(from_mix=False,name='Inhale')
 for i,p in enumerate(head.data.shape_keys.key_blocks[0].data):
  j=i//N
  if i%N>=N//2:continue
  x=p.co.x/person.px;y=person.CY-p.co.z/person.px
  side=1 if x>0 else -1
  a=abs(x-6.6)
  def g(u,v,h,k):
   return exp(-((u/h)**2+(v/k)**2))
  if 560<y<834 and a<212:
   if j==49:gap.data[i].value=.607+sm(94,47,a)*(.393-.053*cos((x-6.1)*.12)**12)
   low=j<=48
   full=sat(1-(a/104.8)**2)**.762
   hinge=sm(588,707,y)*sm(204,82,a)*sm(829,767,y)+.146*sm(727,654,y)*full*low
   part=(22.1 if low else -5.1)*full*exp(-((y-649.)/53.)**2)
   pull=g(a-94.,y-648.,51,46)
   press=g(a,y-651,103,34)
   person.jaw.data[i].co+=V((-4.8*pull*side,6.1*hinge-1.64*pull,-part-12.93*hinge))*person.px
   person.lips.data[i].co+=V((4.7*pull*side,-4.07*press,(3.8 if low else -3.8)*press*sm(0.,16.,abs(y-649.))))*person.px
  if 196<y<398 and a<226:
   f=g(a-57.,y-340.,78.,48.)*sm(382,363,y)
   lift=(21.91-3.94*side)*f-2.6*g(a-164,y-351,53.,32.)
   person.worry.data[i].co+=V((3.41*side*f,-3.7*f,lift))*person.px
  if 424<y<633:
   fl=g(a-48.,y-535.,35.,21.)
   cheek=g(a-138.,y-482.,63.,38.)
   person.catch.data[i].co+=V((side*(4.9*fl+1.92*cheek),-1.84*cheek,3.21*fl+4.4*cheek))*person.px

def sequence(t,keys):
 v=keys[0][1]
 for (a,x),(b,y) in zip(keys,keys[1:]):v+=(y-x)*sm(a,b,t)
 return v

def animate(person,t,fr):
 # An eye movement precedes each head movement. After the doors have
 # gone he looks down at the floor, still fighting for his breath.
 name=person.name
 def cue(*keys):return sequence(t,keys)
 if name=='lost':
  drop=sm(1.661,2.411,t)
  gasps=.066*cos(4.39*t-.133*t*t+.261*cos(2.1*t))
  jaw=cue((0,.733),(.334,.54),(.63,.421),(1.046,.693),(1.432,.381),(1.84,.522),(2.249,.274),(2.615,.019),(3.694,.005),(4.391,.242),(5.233,.034),(6.5,.067))+gasps*(1.-drop)
  worry=cue((0,.046),(.415,.232),(.922,.912),(1.384,.797),(1.865,.667),(2.44,.324),(3.544,-.353),(5.97,.06))
  seal=cue((0,0),(2.282,.0),(2.651,.842),(3.223,.947),(4.286,.03))
  smile=-.088-.82*sm(.867,2.281,t)+.22*sm(4.021,4.621,t)
  v=cue((.0,2.5),(.316,2.41),(.431,5.615),(.702,4.36),(1.135,-.831),(1.413,-.374),(1.505,-6.236),(1.941,-5.413),(2.322,-7.317),(2.556,-8.12),(2.792,-2.97),(3.45,-1.922),(4.884,-7.1))
  w=cue((.0,-.643),(.314,.242),(.429,-2.237),(.926,.526),(1.496,-.774),(1.943,-.648),(2.147,1.26),(2.481,1.38),(2.647,5.23),(3.29,3.625),(3.834,1.419))
  inhale=cue((0,.37),(.579,.07),(1.067,.927),(1.55,.542),(2.616,.103),(3.33,.374),(4.126,.043))
 elif name=='stairs':
  jaw=.461+.173*sin(5.163*t+.36)+.047*sin(2.307*t)
  worry=.132+.41*sm(1.17,1.66,t)-.62*sm(2.874,3.86,t)+.642*sm(3.925,4.792,t)
  seal=0.
  v=-.984+1.443*sm(.869,.998,t)+2.327*sm(2.39,2.541,t)-2.331*sm(3.39,3.492,t)
  w=2.73-5.21*sm(.612,.787,t)+5.613*sm(1.341,1.473,t)-6.27*sm(3.59,3.732,t)
  smile=-.27+.438*sm(4.11,5.4,t)
  inhale=.435+.249*cos(4.38*t)
 else:
  jaw=cue((0,.081),(3.52,.03),(4.153,.046),(5.494,.413),(6.733,.228),(7.764,.042),(9.371,.317),(10.63,.232))
  worry=cue((0,.013),(3.516,.071),(4.982,.291),(5.642,.863),(6.778,.513),(8.321,.284),(9.42,.582))
  seal=.572*sm(2.87,3.644,t)*(1-sm(4.334,5.178,t))
  v=cue((0,2.),(1.332,1.833),(1.466,-1.033),(2.327,-1.273),(3.863,-3.02),(3.983,-9.263),(4.924,-7.213),(5.278,-3.792),(6.093,-3.213),(6.23,-.117),(7.29,-1.147),(7.472,-3.173),(8.537,-3.721),(8.69,-2.527))
  w=cue((0,2.723),(1.817,2.697),(1.959,-1.835),(3.524,-2.25),(4.266,-.316),(5.272,.023),(6.193,-.573),(6.371,2.231),(7.413,2.115),(7.583,-.927),(9.92,-1.371))
  smile=-.257-.324*sm(3.342,5.431,t)
  inhale=.292+.232*cos(3.17*t)+.23*sm(4.734,5.244,t)
 for control,x in [(person.jaw,jaw),(person.worry,worry),(person.catch,inhale),(person.lips,seal)]:
  control.value=x;key(control,'value',f=fr)
 return smile,v+.171*sin(8.461*t),w+.165*sin(4.251*t)

"""Upper tarsal plate. The crease rolls out above the moving lash line."""

def lids(person,cx,cy):
 head=person.lead;PX=person.px;facePos=person.point;f=person.female
 side=1 if cx>0 else -1
 skin=mat('Upper lid',0x9a5a42,.607)
 shader=principle(skin)
 tint=node(skin,'Attribute');tint.attribute_name='crease'
 pores=noise(skin,1814,2.4,.22);bump(skin,pores,.000056,.285)
 # Keep the brow's natural translucency, highlights and fine skin detail.
 n=image(skin,assets/'couple.png',coords(skin,'UV'))
 # Map the feathered perimeter straight through to the skin beneath the moving fold.
 world=scaleUV(skin,coords(skin,'Object'),(1/(PX*1774.),0.,1/(PX*887.)))
 split=node(skin,'SeparateXYZ');inp(skin,world,split,0)
 p=node(skin,'CombineXYZ')
 inp(skin,mathNode(skin,'ADD',split.outputs[0],person.CX/1774.),p,0)
 inp(skin,mathNode(skin,'ADD',split.outputs[2],1-person.CY/887.),p,1)
 match=image(skin,assets/'couple.png',p.outputs[0])
 edge=node(skin,'Attribute');edge.attribute_name='blend'
 pigment=mixNode(skin,n.outputs[0],rgba(0x90503e),.27)
 pigment=mixNode(skin,pigment,ramp(skin,pores,.19,.83,0xa1736f,0xffffff),.32,'MULTIPLY')
 pigment=mixNode(skin,pigment,rgba(0x371411),tint.outputs['Fac'])
 pigment=mixNode(skin,pigment,match.outputs[0],edge.outputs['Fac'])
 inp(skin,pigment,shader,'Base Color')
 setvalue(shader,'Subsurface Weight',.066);setvalue(shader,'Subsurface Scale',.0015)
 setvalue(shader,'Specular IOR Level',.235)
 lash=mat('Root of lash',0x321715,.679)
 fiber=mat('Soft lash',0x1f1212,.72)
 def span(u,k,a):
  out=u*side
  x=cx+u*(61.6 if f else 61.27)+2.59*side
  z=max(0.,1.-u*u)
  y0=cy+10.4-4.6*out-(24.73 if f else 19.67)*z**.961+.56*sin(4.317*out)
  y1=cy+10.-4.2*out+(4.83 if f else 3.16)*z**.895+.332*cos(out*6.13)
  lid=lerp(y0,y1,a)
  brow=cy-(32.93 if f else 29.58)+10.4*out*out-3.31*out
  y=lerp(lid,brow,k)
  # Avoid intersections on the orbital ridge during a brow raise.
  fold=.449+.177*a+.03*out+.051*cos(out*4.17)
  influence=exp(-((k-fold)/(.089-.023*a))**2)
  sphere=(5.21+2.743*a)*z**.741*sin((k*.867+.081)*pi)
  h=2.656+sphere*(1.-sm(.327,.934,k))-2.62*(1.-.27*a)*influence*z**.79
  h*=sm(1.,.682,k)*sm(1.03,.816,abs(out))
  h-=2.637*max(sm(.792,.992,k),sm(.93,1.,abs(u)))
  h+=.968*sm(.214,0.,k)
  v=facePos(x,y,h)
  uvx=x+18.442*side+2.618*sin(u*7.094+.51*k)
  uvy=lerp(cy+79.262+5.122*out*out-.517*out,cy+51.67,k)
  edge=max(sm(.45,.884,k),sm(.815-.212*k,.982-.018*k,abs(u)))
  col=.079+.267*influence*(.68+.32*z)+.11*sm(.393,.033,k)+.35*sm(.133,0,k)+.147*(1.-z)
  col+=.049*sin(k*7.393)+.03*sin(6.146*out+2.53*k)
  return v,person.uv(uvx,uvy),(sat(col),edge)
 def sheet(a):
  n,m=64,17
  points=[];faces=[];uv=[];values=[]
  for j in range(m+1):
   for i in range(n+1):
    u=2*i/n-1
    v,f,c=span(u,j/m,a)
    points.append(v);uv.append(f);values.append(c)
    if i and j:
     p=len(points)-1
     faces.append((p-n-2,p-n-1,p,p-1))
  b=Batch('Look')
  b.emit(points,faces,skin)
  rng=random.Random(56152+cx)
  for j in range(n):
   u=j*2/n-1;v=(j+1)*2/n-1
   p=span(u,0,a)[0];q=span(v,0,a)[0]
   amt=sm(-1.,-.467,u*side)*sm(1.,.83,u*side)
   b.cylinder(lash,p,q,.000081+.000263*amt,6)
  # Unequal length, spacing, curl, small gaps and groups of two.
  for j in range(76):
   k=(j+rng.uniform(.06,.97))/76;u=lerp(-.918,.964,k)*side
   amt=sm(-.932,-.32,u*side)*sm(1.112,.817,u*side)
   w=rng.uniform(.000045,.000088)*(.7+.3*amt)
   length=(.41+.67*amt)*rng.uniform(.713,1.276)*(.00444 if f else .00309)
   p=span(u,0,a)[0]
   lean=side*(.113+.458*k*k+sin(j*1.92)*.133+rng.uniform(-.069,.087))
   fall=.698+.092*k+rng.uniform(-.119,.133)
   mid=p+length*V((lean*.62,-.578,.187-a*fall))
   end=mid+length*V((lean*.426,-.32-.18*a,.461-a*.49))
   b.cylinder(fiber,p,mid,w,4,w*.676)
   b.cylinder(fiber,mid,end,w*.684,4,.000006)
  return b,uv,values
 b,uv,t=sheet(0)
 eye=mount(smooth(b.done()),head)
 d=eye.data;d.attributes.new(name='crease',type='FLOAT',domain='POINT')
 layer=d.uv_layers.new(name='Fine skin')
 d.attributes.new(name='blend',type='FLOAT',domain='POINT')
 for i,(x,y) in enumerate(t):
  d.attributes['crease'].data[i].value=x
  d.attributes['blend'].data[i].value=y
 for lp in d.loops:
  if lp.vertex_index<len(uv):layer.data[lp.index].uv=uv[lp.vertex_index]
 eye.shape_key_add(name='Gaze')
 track=eye.shape_key_add(name='Fold')
 b2,_,_=sheet(1.)
 for v,p in zip(track.data,b2.p):v.co=p
 cornea=mat('Station light',0xffeed6,.19,.125,1.85)
 glint=mount(ell(cornea,*facePos(cx-5,cy-5,6.17),.000557,.00034,.00049,14),head)
 return track,glint
