"""Upper tarsal plate. The crease rolls out above the moving lash line."""
from june import *
def lids(head,cx,cy):
 side=1 if cx>0 else -1
 skin=mat('Upper lid',0x9a5a42,.607)
 shader=principle(skin)
 tint=node(skin,'Attribute');tint.attribute_name='crease'
 pores=noise(skin,1814,2.4,.22);bump(skin,pores,.000056,.285)
 # Keep the brow's natural translucency, highlights and fine skin detail.
 n=image(skin,assets/'face.png',coords(skin,'UV'))
 # Map the feathered perimeter straight through to the skin beneath the moving fold.
 world=scaleUV(skin,coords(skin,'Object'),(1/(PX*1254.),0.,1/(PX*1254.)))
 split=node(skin,'SeparateXYZ');inp(skin,world,split,0)
 p=node(skin,'CombineXYZ')
 inp(skin,mathNode(skin,'ADD',split.outputs[0],623./1254.),p,0)
 inp(skin,mathNode(skin,'ADD',split.outputs[2],726./1254.),p,1)
 match=image(skin,assets/'face.png',p.outputs[0])
 edge=node(skin,'Attribute');edge.attribute_name='blend'
 pigment=mixNode(skin,n.outputs[0],rgba(0x874535),.31)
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
  x=cx+u*(65.2+side*.55)+7.46*side-(1-out)*side*.52
  z=1-u*u;z=max(0.,z)
  # The lower fold is nearly level, its outer corner lifts.
  y0=cy+12.79-4.27*out-(31.6-3.1*out)*z**.889+.832*sin(5.6*out+.202)
  y1=cy+12.42-3.78*out+(6.3-2.39*out)*z**.741+.576*sin(5.34*out-.64)
  lid=lerp(y0,y1,a)
  brow=cy-42.394+14.717*out*out-3.33*out
  y=lerp(lid,brow,k)
  # On closing, the upper lid unfolds over the eyeball, tightening the crease.
  fold=.504+.151*a+.052*out+.054*cos(out*4.017)
  influence=exp(-((k-fold)/(.085-.029*a))**2)
  sphere=(8.06+3.24*a)*z**.6*sin((k*.861+.13)*pi)
  h=3.+sphere*(1.-sm(.347,.965,k))-2.92*(1.-.23*a)*influence*z**.75
  h-=.657*sin(22.*k+2.*out)*influence
  h*=sm(1.,.741,k)*sm(1.025,.84,abs(out))
  h-=2.63*max(sm(.835,.997,k),sm(.94,1.,abs(u)))
  h+=1.422*sm(.272,0,k)
  v=facePos(x,y,h)
  uvx=x-.862*sin(tau*k+u*6.33)
  # Veins and slight variations sampled from the upper orbit.
  uvy=lerp(cy+85.53+7.365*out*out-3.387*out,cy+42.554,k)
  uvx+=29.53*side+2.52*sin(u*8.01)
  edge=max(sm(.517,.943,k),sm(.805-.229*k,.998-.018*k,abs(u)))
  col=.10+.271*influence*(.63+.37*z)+.14*sm(.39,.026,k)+.282*sm(.135,0,k)+.092*sm(.59,.94,abs(out))+.156*(1-z)
  col+=.063*sin(k*7.6)+.029*sin(8.74*out+1.93*k)
  return v,((uvx+623.)/1254,1-uvy/1254),(sat(col),edge)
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
  rng=random.Random(40951+cx)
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
   length=(.41+.67*amt)*rng.uniform(.713,1.276)*.00391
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
 cornea=mat('Station light',0xffe1af,.19,.125,1.6)
 glint=mount(ell(cornea,*facePos(cx-4,cy-8,6.55),.000557,.00034,.00049,14),head)
 return track,glint
