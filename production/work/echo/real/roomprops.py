"""What a man keeps. The two photographs, old tickets and a cup in the signal room."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from shop import *
from steel import brass,rail,iron,seam,railpaint,porcelain,aged,brand,glass
from thread import cloth,tube,cloud
import numpy as np
name=arg('shot','desk')
first=name=='first'
seconds=8 if first else 12
sky(0x6889b1,.267 if first else .37)
scene.render.motion_blur_shutter=.437
scene.view_settings.exposure=-1.23
scene.cycles.max_bounces=6
camData.dof.aperture_ratio=1.51
font=fonts('consolab.ttf')
labelFont=fonts('bahnschrift.ttf')
ink=mat('Carbon paper',0x1a2021,.78)
graphite=mat('Pencil',0x41464a,.65)
red=mat('Oxide red',0x9a201b,.77)
enamel=mat('Old signal box',0x213239,.367,.67,0,.26)
gold=aged('Used brass',0xba8e54,.29,.74,3.1,.0001,.24)
paper=aged('Cotton paper',0xbfae8b,.84,0,6,.000161)
mounting=aged('Uncoated margin',0xe8e1d0,.591,.04,2,.000146,.06)
leather=aged('Pressed calfskin',0x3f291e,.629,.073,7,.00036,.157)
sepia=mat('Bistre',0x6a4733,.763)
def lensPrint(imagePath):
 m=mat('Dye transfer',0xffffff,.43,.042,0,.082)
 n=principle(m);setvalue(n,'Coat Roughness',.272)
 t=image(m,assets/imagePath);t.extension='EXTEND'
 signal=t.outputs[0]
 inp(m,mixNode(m,signal,rgba(0xe5aa73 if first else 0xead2b6),.034),n,'Base Color')
 setvalue(n,'Specular IOR Level',.16)
 f=noise(m,71,4,.21);inp(m,ramp(m,f,.18,.76,(.614,)*3,(.331,)*3),n,'Roughness')
 bump(m,noise(m,1846,3,.12),.000086,.433)
 return m
def onPaper(txt,m,p,size,font=labelFont,align='CENTER'):
 return lettering(txt,m,p,size,font,(0,0,0),align)
def snapshot():
 # A shallow curl across the print. Keep the physical lip and shadow even at a grazing angle.
 parent=empty('The day we met' if first else 'June')
 m=lensPrint('first.png' if first else 'star.png')
 def height(x,y):
  return .00065+.00297*((x+.001)*21)**4+.000976*(24*y)**2+.00118*sin(66*x-43*y)+.00029*cos(127*x+122*y)
 def panel(m,x,y,w,h,lift):
  p=[];f=[];uv=[];cols=64
  for i in range(cols+1):
   for j in range(cols+1):
    a=x+(j/cols-.5)*w;b=y+(i/cols-.5)*h
    p.append((a,b,height(a,b)+lift));uv.append((j/cols,i/cols))
    q=len(p)-1
    if i*j:f.append((q-cols-2,q-cols-1,q,q-1))
  ob=mount(smooth(mesh('Silver halide' if lift else 'Border',p,f,m)),parent)
  if lift:
   layer=ob.data.uv_layers.new(name='Portrait')
   for lp in ob.data.loops:layer.data[lp.index].uv=uv[lp.vertex_index]
  else:
   solid=ob.modifiers.new('Paper stock','SOLIDIFY');solid.thickness=.000429
   bevel(ob,.000092,2)
  return ob
 panel(mounting,0,-.00651,.088,.1011,0)
 panel(m,0,0,.0791,.0791,.000056)
 pen=mat('Faded blue ink',0x1b2937,.68)
 p=onPaper('First snow' if first else 'June',pen,(-.026,-.0475,height(-.027,-.0475)+.000088),.0116,fonts('BRUSHSCI.TTF'))
 p.rotation_euler.z=-.037;p.location.x=-.0194
 # Handwritten lettering follows the curl, with no floating strokes.
 bpy.context.view_layer.objects.active=p
 p.select_set(True)
 bpy.ops.object.convert(target='MESH')
 obj=bpy.context.object
 for v in obj.data.vertices:
  q=obj.rotation_euler.to_matrix()@v.co+obj.location
  v.co.z=height(q.x,q.y)+.000146-obj.location.z
 mount(obj,parent)
 star=[]
 for i in range(6):
  a=i*4*pi/5+.16
  x=.02216+.00512*sin(a)+uniform(-.00033,.00022)
  y=-.0478+.00521*cos(a)+uniform(-.00033,.00023)
  star.append((x,y,height(x,y)+.000186))
 mount(curve(pen,star,.000166,False,False),parent)
 # A few tiny scratches in the emulsion.
 scratch=Batch('Creases')
 for i in range(40):
  x=uniform(-.04,.04);y=uniform(-.038,.04);h=uniform(.000316,.0036);angle=uniform(-pi,pi)
  x2=x+h*sin(angle);y2=y+h*cos(angle)
  scratch.cylinder(mounting,(x,y,height(x,y)+.000071),(x2,y2,height(x2,y2)+.000063),uniform(.000009,.000033),4)
 mount(scratch.done(),parent)
 return parent
def ticket(city,source,x,y,z,a):
 parent=empty('Saved fare')
 def card(m,x,y,z,s,t,d=.000113):mount(box(m,x,y,z,s,t,d,.000026),parent)
 card(paper,0,0,0,.113,.047,.000263)
 card(red,0,.0172,.000157,.1127,.00665,.000035)
 def letters(w,m,x,y,size,font=labelFont):
  mount(onPaper(w,m,(x,y,.000197),size,font),parent)
 letters('INTERCITY     •     NIGHT LINE',mounting,-.018,.0175,.00441)
 letters(source,ink,-.022,.0065,.00841)
 letters(city,ink,-.022,-.00367,.00626)
 letters('ONE WAY',sepia,.022,.00695,.0046)
 letters('ADULT    /    STANDARD',ink,-.0176,-.01555,.00334)
 for dy in (.012,.001,-.0098,-.019):
  card(sepia,-.007,dy,.000158,.088,.000153,.000027)
 for i in range(22):card(ink,.034,i*.00199-.021,.000156,.000265,.000812,.000036)
 for i in range(27):
  card(ink,.045,.00091*i-.012,.000157,.014,uniform(.000134,.00071),.000029)
 mount(circle(red,(-.041,-.004,.000191),.00931,.000177),parent)
 letters('PAID',red,-.041,-.004,.00492)
 at(parent,(x,y,z));parent.rotation_euler.z=a
 return parent
def wood():
 m=mat('Black walnut desktop',0x452d19,.421,.091,0,.193)
 v=coords(m)
 n=noise(m,1.7,5,3.04,scaleUV(m,v,(1.47,38,24)))
 g=noise(m,11.17,3,.611,scaleUV(m,v,(5,49,11)))
 c=ramp(m,n,.16,.84,0x240f0c,0x90623b)
 inp(m,mixNode(m,c,ramp(m,g,.168,.817,0x725247,0xfff5e1),.72,'MULTIPLY'),principle(m),'Base Color')
 bump(m,mixNode(m,n,g,.47),.000437,.523)
 for j in range(-4,5):box(m,.68,.136*j,-.016,2.67,.1356,.032,.00047)
def keys(x,y):
 # The precise shape of the key tag recurs on the railway equipment.
 p=empty('Personal effects')
 mount(circle(rail,(0,0,.0034),.0146,.00127),p)
 for j in range(2):
  a=-1.23+j*.53;o=empty('Latchkey')
  for txt in [box(gold,0,-.026,.0021,.0089,.037,.00198,.00017),box(gold,.00311,-.027,.00335,.00142,.033,.00036,.00015),circle(gold,(0,0,.00246),.009,.002182)]:mount(txt,o)
  for i in range(7):
   mount(box(gold,-.0051,-.043+i*.0035,.00209,uniform(.001,.005),.00269,.00171,.000138),o)
  o.rotation_euler.z=a;at(o,(sin(a)*.0211,-cos(a)*.021,.00161*j));mount(o,p)
 mount(cylinder(rail,(.021,0,.00269),(.021,0,.00406),.0147,64,.00021),p)
 mount(cylinder(enamel,(.021,0,.0039),(.021,0,.00421),.0138,64,.00007),p)
 mount(curve(gold,[(.021+.009*cos(t),.00468*sin(2*t),.00432)for t in [i*tau/42 for i in range(42)]],.00119,True),p)
 at(p,(x,y,.00005));return p
def wallClock(x,y,z):
 p=empty('The watch');b=Batch('Watch case')
 for z1,z2,r,m in [(0,.008,.0226,gold),(.0079,.0091,.0214,ink),(.00892,.00936,.0207,mounting)]:
  b.cylinder(m,(0,0,z1),(0,0,z2),r,80)
 for i in range(60):
  def xy(t,r,h):return (r*sin(t*tau),r*cos(t*tau),h)
  b.cylinder(ink,xy(i/60,.0154 if i%5==0 else .018,.00942),xy(i/60,.019,.00942),.00046 if not i%5 else .000177,7)
 for t,r,w,h in [(.85,.011,.00077,.00963),(.27,.014,.00044,.009792)]:b.cylinder(ink,xy(t,-.0033,h),xy(t,r,h),w,9)
 b.cylinder(brass,(0,0,.0094),(0,0,.0104),.00116)
 b.cylinder(brass,(0,.022,.004),(0,.027,.004),.0026)
 mount(b.done(),p)
 mount(circle(gold,(0,0,.00944),.0213,.000958),p)
 mount(circle(gold,(0,.029,.004),.0057,.00083),p)
 hand=mount(box(red,0,.00636,.00998,.000387,.02183,.000126),p)
 h=empty('Seconds');mount(h,p);hand.parent=h
 for j in range(-1,17):
  for f,q in [(-1.31,0),(.42,.94),(1.01,1)]:
   h.rotation_euler.z=-(j+q+31)*pi/30;key(h,'rotation_euler',f=j*24+1+f)
 for i in range(37):
  t=i/36
  mount(circle(gold,(.12*t*t,.034+.113*t,.00148),.002074,.00052,(.77+(-1)**i*.55,.19,0)),p)
 at(p,(x,y,z));p.rotation_euler.z=-.31;return p

def coffee(x,y):
 glaze=mat('Dark enamel cup',0x102530,.22,.328,0,.37)
 cream=mat('Handle',0xf8efde,.244,.1,0,.23)
 b=Batch('Enamelware')
 profile=[(.456,0),(.844,.006),(.882,.031),(.976,1.57),(1.011,1.621),(1.014,1.647),(.992,1.666),(.97,1.636),(.968,1.599),(.865,.113),(.801,.087),(.02,.088)]
 pts=[];n=83
 for r,z in profile:
  for i in range(n):pts.append((x+.045*r*cos(i*tau/n),y+.045*r*sin(i*tau/n),z*.045))
 for i in range(len(profile)-1):
  a=i*n
  for k in range(n):
   b.quad(glaze if i<4 else cream,pts[a+k],pts[a+(k+1)%n],pts[a+n+(k+1)%n],pts[a+n+k])
 smooth(b.done())
 curve(glaze,[(x+.042,y,.063),(x+.069,y,.065),(x+.08,y,.046),(x+.069,y,.022),(x+.038,y,.014)],.00565)
 circle(glaze,(x,y,.07356),.04523,.001152)
 liquid=mat('Coffee',0x2d180e,.063,.093,0,.083)
 setvalue(principle(liquid),'IOR',1.337)
 n=193;m=118;p=[];f=[]
 for j in range(m):
  r=.04369*(j+.02)/m
  for i in range(n):
   k=i+n*j;q=(i+1)%n+n*j
   a=tau*i/n
   p.append((x+r*cos(a),y+r*sin(a),.0644+.00163*sm(.04091,.04314,r)**2))
   if j:f.append((k-n,k,q,q-n))
 obj=smooth(mesh('The surface of the coffee',p,f,liquid))
 obj.shape_key_add(name='Quiet')
 # Each vibration excites several decoupled modes of the surface. Tiny off-centre impulses.
 for side in range(2):
  for j in [0,1]:
   track=obj.shape_key_add(name='Resonance')
   for v in track.data:
    a,b,c=v.co
    r=sqrt((a-x+.008*side-.0035)**2+(b-y-.0041)**2+.0000012)
    q=sqrt((a-x-.011)**2+(b-y+.0155)**2+.0000001)
    r+=.000823*cos(a*137+b*28)*sin(b*74-a*93)
    h=1-sm(.032,.044,r)
    v.co.z+=.000245*(.21+.79*h)*(sin(r*(417+98*side)+pi*.5*j)+.27*sin(q*543-pi*.5*j)+.09*cos(q*923+.4*j))
   track.slider_min=-1
   for k in range(-1,seconds*24+6):
    t=(k-1)/24
    taps=[5.513,5.93] if side==0 else [8.746,9.073,9.434]
    gain=sum(sm(a-.06,a+.016,t)*exp(-max(0,t-a)*3.18)*sin((t-a)*(24.4+3.5*side)+j*pi*.5) for a in taps)
    track.value=max(-1,min(1,gain+.03*sin(t*5.76+j)))
    key(track,'value',f=k)
 b=Batch('Coffee bubbles')
 crema=mat('Crema',0xad7045,.257,.116,0,.1)
 for k in range(827):
  a=uniform(0,6.3);r=.04232-rand()**6*.00523
  if sin(5.21*a)+rand()>.2:continue
  s=.000155+rand()**3*.00059
  px=x+cos(a)*r;py=y+sin(a)*r
  z=.064461+.00163*sm(.04091,.04314,r)**2
  cloud(b,crema,[(z-s,s*.44,s*.44,px,py),(z,s,s,px,py),(z+s*.71,s*.56,s*.56,px,py),(z+s*.78,s*.18,s*.18,px,py)],8)
 b.done()
 for i in range(3):
  m=mat('Ring stain',0x241009,.63)
  b=Batch('Coffee rings')
  for j in range(77):
   def cp(k):return (x-.012+cos(k*tau/77)*(.039+.00051*i),y-.008+sin(k*tau/77)*(.039+.00051*i),.000024)
   if rand()<.83:b.cylinder(m,cp(j),cp(j+1),.000186,5)
  b.done()
# The same objects in the master shot
def pilot(x,y):
 b=Batch('Momentary button')
 for z,d,r,m in [(.004,.009,.0139,iron),(.008,.003,.0135,gold),(.01,.002,.0131,seam),(.012,.003,.0124,rail),(.014,.003,.0114,seam)]:
  b.cylinder(m,(x,y,z-d/2),(x,y,z+d/2),r,48)
 b.done(.000171)
 m=mat('Pressed ruby',0xb32d0f,.29,.3,.131,.23)
 b=Batch('Ruby pilot')
 cloud(b,m,[(.013,.009,.009,x,y),(.015,.011,.011,x,y),(.018,.009,.009,x,y),(.0187,.008,.008,x,y),(.019,.002,.002,x,y)],44)
 smooth(b.done())
 for j in range(4):circle(m,(x,y,.01884),.0021+j*.0015,.000127)
 return principle(m),light('Signal lamp',(x,y,.022),0xff812d,.0,.019)

