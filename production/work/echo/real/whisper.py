"""Performance controls for the fourth wall shot. Artist units on the skin are millimetre-scaled texels."""
from june import *
class Whisper:
 def __init__(self,head,eyes):
  self.head=head
  self.eyes=eyes
  data=head.data
  m=data.materials[0]
  tex=next(n for n in m.node_tree.nodes if n.type=='TEX_IMAGE')
  lens=node(m,'Attribute');lens.attribute_name='Pupils'
  mov=node(m,'VectorMath');mov.operation='SCALE'
  inp(m,lens.outputs['Fac'],mov,'Scale')
  self.offset=mov.inputs[0]
  offset=node(m,'VectorMath');offset.operation='ADD'
  wire(m,coords(m,'UV'),offset.inputs[0])
  wire(m,mov.outputs[0],offset.inputs[1]);wire(m,offset.outputs[0],tex.inputs[0])
  lip=mat('Inside a whisper',0x431c1a,.611)
  att=node(lip,'Attribute');att.attribute_name='Ivor'
  r=node(lip,'ValToRGB');r.color_ramp.interpolation='EASE'
  for k,v in enumerate([(0.,0x71312e),(.338,0x320f0d),(.716,0x230907),(.811,0x694a3c),(.918,0x986658),(1.,0x6a2e2a)]):
   el=r.color_ramp.elements[k] if k<2 else r.color_ramp.elements.new(v[0]);el.position=v[0];el.color=rgba(v[1])
  wire(lip,att.outputs['Fac'],r.inputs[0]);wire(lip,r.outputs[0],principle(lip).inputs['Base Color'])
  data.materials.append(lip)
  data.attributes.new(name='Pupils',type='FLOAT',domain='POINT')
  data.attributes.new(name='Ivor',type='FLOAT',domain='POINT')
  scl=data.attributes['Pupils'];teeth=data.attributes['Ivor']
  # Subdivide the separation of the lips using two shared rings of the facial mesh.
  width=232
  for k,vert in enumerate(data.vertices):
   i=k%width;j=k//width
   if i>=width//2:continue
   x=vert.co.x/PX;y=528-vert.co.z/PX
   l=x-(-128 if x<0 else 121)
   h=y-(527 if x<0 else 523)+.087*l*(1 if x>0 else -1)
   scl.data[k].value=sm(1.04,.563,sqrt((l/65.)**2+(h/23.)**2))
   f=sm(166,106,abs(x-4.))
   if f>0 and abs(j-70)<25:
    # Upper lip, curved lip margin and lower lip. Leave space for the chin.
    a=x-5.;crease=795.45-.00103*a*a-.043*a+.413*sin(.077*a)
    curve=(crease-796.06)*exp(-((j-70)/11.)**2)
    if j==69:curve-=5.013
    elif j==70:curve-=.417
    elif j<69:curve-=4.929*exp(-((j-69)/7.9)**2)
    y+=f*curve
    vert.co=facePos(x,y)
    if j==70:teeth.data[k].value=.666+.334*sm(88.,49.,abs(a))-.085*cos(a*.136)**16
  for p in data.polygons:
   if p.index//width==69 and p.index%width<width//2:
    x=sum(data.vertices[k].co.x for k in p.vertices)*.25/PX
    if abs(x-4.)<96.:p.material_index=3
  for lp in data.loops:
   k=lp.vertex_index
   if k%width<width//2:
    v=data.vertices[k].co
    data.uv_layers[0].data[lp.index].uv=((623+v.x/PX)/1254.,1.-(528.-v.z/PX)/1254.)
  self.base=head.shape_key_add(name='Wait')
  self.voice=head.shape_key_add(name='Whisper')
  self.coil=head.shape_key_add(name='Rounded lips')
  self.smile=head.shape_key_add(name='Recognition')
  self.smile.slider_min=-1.3;self.smile.slider_max=1.5
  self.brow=head.shape_key_add(name='Curiosity')
  for k,v in enumerate(self.base.data):
   if k%width>=width//2:continue
   x=v.co.x/PX;y=528.-v.co.z/PX
   u=abs(x-4.);a=1. if x>4 else -1.
   # Mouth shapes leave the nose and top of the cheek anchored.
   if 683<y<1043 and u<252:
    wide=bulge(x-3,y-792,151,76)
    pulling=bulge(u-83,y-792,69,61)
    lower=1. if k//width<=69 else 0.
    gape=max(0.,1-(u/106.)**2)**.713
    swing=lower*sm(1036,852,y)*sm(215,99,u)*sm(754,834,y)
    upper=sm(716.,785.,y)*(1.-lower)
    d=(lower*24.6-6.4*upper)*gape*exp(-((y-791.)/59)**2)+swing*14.
    self.voice.data[k].co+=V((2.4*a*pulling,5.*swing,-d))*PX
    self.coil.data[k].co+=V((-a*17.*pulling,-15.*wide,-.9*wide))*PX
    self.smile.data[k].co+=V((a*7.13*pulling,-2.2*wide,(11.9+a*2.4)*pulling))*PX
   if 341<y<491:
    brow=bulge(u-111,y-455,117,39)
    self.brow.data[k].co+=V((-a*2,-1.,12.2))*PX*brow
   if 559<y<681:
    self.smile.data[k].co+=V((1.8*a,-1.74,5.67))*bulge(u-164,y-584,66,35)*PX
 def act(self,t,f):
  # A glance to the driver, an eye movement to the near pane, then direct eye contact.
  turn=sm(2.141,2.357,t)
  v=-8.77+10.36*turn-2.84*sm(3.851,3.994,t)+1.417*sm(5.415,5.541,t)+.217*sin(11.444*t)
  v+=3.01*sm(10.179,10.331,t)-3.05*sm(11.533,11.628,t)
  v+=1.284*sm(12.648,12.776,t)-1.641*sm(13.551,13.814,t)
  h=2.248*(1-turn)-1.418*sm(3.996,4.178,t)+1.319*sm(5.019,5.141,t)+.91*sm(10.179,10.331,t)-1.92*sm(11.533,11.683,t)+.23*sin(4.15*t)
  self.offset.default_value=(-v/1254.,h/1254.,0.)
  key(self.offset,'default_value',f=f)
  for i,(_,spec) in enumerate(self.eyes):
   cx,cy=[(-128,527),(121,523)][i]
   spec.location=facePos(cx-4+v,cy-8+h,6.55);key(spec,'location',f=f)
  # Consonant closures and breaths from the recorded line.
  def ph(points):
   val=points[0][1]
   for (a,v),(b,w) in zip(points,points[1:]):val+=(w-v)*sm(a,b,t)
   return val
  parted=ph([(0,.022),(1.35,.112),(2.11,.032),(3.39,.026),(5.82,.113),(6.65,.016),(7.38,.076),(7.86,.066),(8.045,.081),(8.185,.225),(8.271,.066),(8.415,.418),(8.497,.126),(8.568,.199),(8.634,.0),(8.686,.0),(8.782,.783),(8.862,.143),(8.983,.274),(9.068,.062),(9.133,.11),(9.249,.526),(9.455,.126),(9.61,.052),(9.933,.015),(11.486,.088),(12.372,.012),(13.27,0),(15.5,0)])
  q=ph([(0,.051),(3.6,.14),(8.054,.022),(8.484,.134),(8.652,.578),(8.741,.524),(8.889,.0),(9.196,.019),(9.38,.261),(9.612,.067),(14.,.006)])
  smile=ph([(0,-.715),(2.33,-.84),(3.26,-.951),(4.89,-.832),(6.16,-.494),(8.22,-.81),(9.051,-.599),(9.323,-.88),(10.6,-.982),(11.112,-.789),(11.757,-.462),(12.652,.187),(14.262,.348),(15.651,.884)])
  brow=ph([(0,.097),(2.21,.282),(2.88,.743),(4.716,.171),(5.716,.551),(7.03,.307),(8.287,.643),(8.934,.249),(9.289,.783),(10.16,.288),(11.44,.14),(12.641,.673),(14.276,.088)])
  for ch,val in [(self.voice,parted),(self.coil,q),(self.smile,smile),(self.brow,brow)]:
   ch.value=val;key(ch,'value',f=f)

