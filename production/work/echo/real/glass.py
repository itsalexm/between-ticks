import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from june import *
from thread import knit,glover,cloud
from steel import glass,rail,railpaint,brass,seam,milk,iron,aged
from extras import makeExtra
import numpy as np
sky(0x162e38,.37)
scene.view_settings.exposure=-1.35
scene.render.motion_blur_shutter=.432
scene.cycles.transparent_max_bounces=8
camData.dof.aperture_blades=11
camData.dof.aperture_ratio=1.25
name=arg('shot','pane')
dur={'other':4,'pane':9,'recall':5,'echo':5,'answer':15.5,'home':5.5}[name]
knocks={'other':([1.75,2.04,2.333],[.86,1.253]),'pane':([1.92,2.25,2.60],[6.25,6.65]),'recall':([1.76,2.06,2.36],[3.1,3.50]),'echo':([4.04,4.38,4.72],[]),'answer':([13.5,13.84,14.2],[]),'home':([],[])}[name]
girl,eyes=sculpt()
if name=='answer':
 from whisper import Whisper
 acting=Whisper(girl,eyes)
mitten=knit()
dad=glover()
def extremity(ob):
 coords=np.empty(len(ob.data.vertices)*3,dtype=np.float32)
 ob.data.vertices.foreach_get('co',coords)
 # Keep all potential contacts. Include the cuff, coat and individual flyaway fibres.
 q=np.ascontiguousarray(coords.reshape((-1,3)))
 return q
contacts={};anchors=[]
pts=extremity(mitten);ptsDad=extremity(dad)
def place(actor,x,y,z,rx,ry,rz,s,fr):
 actor.rotation_euler=(rx,ry,rz)
 m=actor.rotation_euler.to_matrix()
 a=pts if actor==mitten else ptsDad
 v=a[:,0]*m[1][0]+a[:,1]*(s*m[1][1])+a[:,2]*m[1][2]
 idx=np.argmin(v) if actor==mitten else np.argmax(v)
 dist=v[idx]
 actor.scale=(1,s,1)
 actor.location=(x,y-dist,z)
 contacts[fr,actor==mitten]=V((x,y-dist,z))+m@V((a[idx,0],s*a[idx,1],a[idx,2]))
 key(actor,'location','rotation_euler','scale',f=fr)
def clothes():
 coat=cloth('Fire engine wool',0x64141a)
 knit=cloth('Navy knitted beanie',0x171923)
 lining=cloth('Red plaid',0x4f3233)
 # Old tartan, several layers wound over one another at the neck.
 n=principle(lining)
 v=coords(lining);sep=node(lining,'SeparateXYZ');inp(lining,v,sep,0)
 color=rgba(0x1f202a)
 for i,(x,y,z,w) in enumerate([(108,42,55,1),(78,-72,-117,1)]):
  q=node(lining,'VectorMath');q.operation='DOT_PRODUCT';inp(lining,v,q,0);inp(lining,(x,y,z),q,1)
  a=mathNode(lining,'ADD',q.outputs['Value'],noise(lining,17,2,.21))
  a=mathNode(lining,'SINE',mathNode(lining,'ADD',a,mathNode(lining,'MULTIPLY',.646,noise(lining,81,4,1.2))))
  color=mixNode(lining,color,rgba(0x8b241b),mathNode(lining,'MULTIPLY',.82,mathNode(lining,'GREATER_THAN',a,.38)))
  color=mixNode(lining,color,rgba(0xa27956),mathNode(lining,'MULTIPLY',.77,mathNode(lining,'GREATER_THAN',a,.988)))
 inp(lining,mixNode(lining,color,noise(lining,531,4,.32),.882,'MULTIPLY'),n,'Base Color')
 bump(lining,noise(lining,456,4,.94),.00113,.81)
 b=Batch('June’s overcoat')
 cloud(b,coat,[(-.467,.185,.127,0,.025),(-.36,.193,.12,0,.035),(-.249,.178,.123,0,.038),(-.208,.173,.134,0,.036),(-.189,.189,.137,0,.031),(-.159,.187,.119,0,.042),(-.129,.163,.101,0,.058),(-.104,.121,.093,0,.069)])
 # side seam and sleeve set into her raised shoulder
 for x in (-.152,.152):
  cloud(b,coat,[(-.419,.062,.079,x*1.03,.045),(-.304,.065,.074,x*1.07,.062),(-.251,.071,.075,x*1.09,.068),(-.192,.068,.075,x,.056),(-.171,.066,.069,x,.051),(-.149,.051,.062,x*.99,.046),(-.141,.009,.024,x*.96,.061)])
  for k in range(2):
   l=(x*.409,-.077,-.123);rr=(x*.863,-.079,-.168-k*.012)
   b.quad(coat,(.015,-.102,-.31),(.018,-.101,-.174),l,rr)
 # Individually folded scarf layers with turned, stitched edges.
 for k in range(3):
  pts=[];ff=[];n=148
  for j in range(n):
   a=tau*j/n;w=.109+.012*cos(2*a+1.413*k)+.01*cos(3*a-1.4)
   x=w*sin(a);y=.035-w*cos(a)+.0011*cos(a*42)
   z=-.154+.026*k+.009*cos(a*2+k*1.2)+.019*sin(a+k*.429)+.0064*cos(a*5.1+1.05*k)
   for g in range(12):
    q=tau*g/12;r=.014*cos(q)+.0038*cos(9*a+2*q+k)+.0015*sin(a*42+q*2.9)
    pts.append((x+r*sin(a),y-r*cos(a),z+.022*sin(q)))
    ff.append((j*12+g,((j+1)%n)*12+g,((j+1)%n)*12+(g+1)%12,j*12+(g+1)%12))
  b.emit(pts,ff,lining)
 o=smooth(b.done());cap=Batch('Fold of beanie')
 # Knit ribbing above the brows. Open gate portrait composition can see the crown.
 for i in range(119):
  a=tau*i/119
  path=[]
  for j in range(39):
   t=j/38;co=cos(a);amp=(.082+.006*sin(t*pi)+.00323*cos(a*5+t*7)+.0011*cos(a*23))*(1-t**6)
   q=sin(j*2.965+a*1.37)
   path.append((V((amp*sin(a)+.022*t*t+.000499*q,.061-co*amp+.00154*cos(j*3.01),.076+.087*t+.00464*cos(a*3+.44)-.0097*sin(a+.47)+.000628*sin(i*5+q))),.002458*(1-t*.513)+.00049*q))
  tube(cap,knit,path,6)
 mount(smooth(cap.done()),girl)
 return o
torso=clothes()
def setInterior():
 b=Batch('On the last train')
 lacquer=aged('Ticking stripe',0xa6261a,.39,.35,1,.0003,.24)
 ivory=aged('Ivory',0xe3cda7,.35,.05,2,.0002)
 walnut=aged('Seats',0x774534,.569,.06,2,.0004)
 lamp=mat('Ceiling light',0xffcd8e,.27,.11,4.36)
 dash=mat('Platform lights',0x70adcb,.37,.13,2.62)
 amb=mat('Reflected light',0xffb363,.21,.06,5.36)
 red=mat('Doors closing',0xea3e17,.47,.06,7)
 b.box(iron,0,1.5,-1.21,9,3.1,.169)
 b.box(ivory,0,1.5,.881,9,3.1,.106)
 b.box(railpaint,0,2.911,.071,9,.16,2.553)
 b.box(walnut,0,2.803,-.658,9,.139,1.153)
 b.box(rail,0,2.63,-.166,9,.07,.043)
 for j in range(-2,3):
  x=j*1.456
  b.box(rail,x,2.759,.323,.076,.18,1.016)
  b.box(lamp,x,2.394,.646,1.287,.172,.073)
  b.box(rail,x,2.329,.708,1.376,.28,.042)
  b.cylinder(brass,(x+.074,2.04,-1.1),(x+.074,2.04,.72),.023)
  for i in range(4):
   u=x+.129+i*.359
   b.box(seam,u,2.22,.562,.027,.036,.324)
   b.box(brass,u,2.22,.437,.121,.032,.026)
  b.box(ivory,x+.728,2.74,.584,1.311,.109,.166)
  b.box(lacquer,x+.728,2.685,.626,1.328,.012,.033)
 for x,y in [(.791,.731),(-.401,.428),(.426,1.16),(-.904,.831)]:
  if x==.426 and name in ('echo','home','answer','other'):x=.706;y=.869
  b.cylinder(brass,(x,y,-1.12),(x,y,.812),.021,18)
  b.cylinder(rail,(x,y,.333),(x,y,.67),.028,24)
  b.cylinder(railpaint,(x,y,.721),(x,y,.822),.063,24)
 b.box(walnut,0,.451,-.649,3.34,.143,.843)
 b.box(rail,0,.381,-.244,3.36,.067,.065)
 b.box(walnut,0,.276,-.781,3.35,.473,.1)
 b.box(lamp,0,.326,.644,2.272,.066,.06)
 b.box(rail,0,.326,.693,2.372,.079,.042)
 b.box(seam,0,.029,-.221,2.1,.163,.044)
 b.box(rail,0,.019,-.234,2.09,.222,.031)
 b.box(lacquer,0,.015,-.332,2.21,.157,.111)
 for side in (-1,1):
  x=side*.524;b.box(seam,x,.033,0,.047,.143,.669);b.box(rail,x*1.066,.028,0,.011,.166,.719)
 # Fluorescent luggage rack and amber reflections streaming through the other carriage.
 r=random.Random(1397)
 for i in range(51):
  x=r.uniform(-1.923,1.92);z=r.uniform(-.077,.461)
  b.cylinder(r.choice([lamp,amb,dash]),(x,2.627,z),(x,2.656,z),r.uniform(.01,.041),16)
  if i%4==0:b.box(r.choice([dash,amb]),x,2.662,z,.091,.029,.015)
 for j in range(-5,6):
  x=.342*j+.057
  b.cylinder(amb if j%4!=0 else dash,(x,.526,.337),(x,.531,.337),.038,21)
 b.done(.003)
 for x,y,a,k in [(-.465,.894,.704,'phone'),(.482,1.283,-1.53,'wait'),(.978,.821,.148,'walk'),(-.92,1.84,-2.17,'wait'),(.163,2.438,-.446,'seat'),(-.461,2.427,.952,'seat'),(.96,2.48,-.23,'wait')]:
  if k=='walk':continue
  if name in ['echo','answer','home','other']:
   if k=='phone':a=-1.13
   if k=='wait' and y<1.4:a=2.22
   makeExtra(x,y,-1.269,a,k,timer=dur,turn=(2.47,-.38 if x<0 else .39),coat=0x3a3640 if x<0 else 0x323840)
  else:makeExtra(x,y,-1.269,a,k,timer=dur)
 p=empty('Oncoming train')
 for i in range(13):
  x=.451*i-2.71
  mount(box(dash if i%4==1 else amb,x,1.672,.057+sin(i*42)*.071,.254,.086,.048),p)
  mount(box(iron,x,1.711,.064,.436,.044,.417),p)
 return p
passing=setInterior()

# Station reflected in the glass. These practicals live behind the camera.
m=glass('Windshield',0x293f46,.059,0xfdfcfa,.884,0)
boxpane=Batch('Window')
boxpane.quad(m,(-.711,0,-.554),(.711,0,-.554),(.711,0,.631),(-.711,0,.631))
boxpane.done()
def drops():
 b=Batch('Station rain')
 water=mat('Surface tension',0xdeeefa,.058)
 p=principle(water);setvalue(p,'Transmission Weight',.864);setvalue(p,'IOR',1.333)
 def bead(x,z,q,tall,lean):
  cloud(b,water,[(z+h*q*tall,w*q,d*q,x-h*q*lean,-.00002)for h,w,d in [(-1,.05,.01),(-.91,.5,.31),(-.53,.87,.69),(-.08,1,.74),(.43,.912,.612),(.79,.53,.354),(1,.047,.02)]],9)
 r=random.Random(285)
 for i in range(1302):
  x=r.uniform(-.326,.326);z=r.uniform(-.235,.287)
  if abs(x)<.137 and -.036<z<.153:
   if r.random()<.62:continue
  rad=uniform(.000124,.00044)+r.random()**5*.00126
  bead(x,z,rad,r.uniform(.83,1.29),r.uniform(-.326,.31))
 smooth(b.done())
 drops=[]
 for i in range(37):
  b=Batch('Runlet')
  rad=uniform(.000481,.0015);bead(0,0,rad,r.uniform(1.21,2.41),r.uniform(-.125,.133))
  for k in range(1,r.randint(4,11)):
   bead(-k*.000087+.0003*r.random(),rad*(k**1.443+2.7),rad*r.uniform(.092,.42),r.uniform(1.4,2.33),r.uniform(-.15,.152))
  d=smooth(b.done())
  x=r.uniform(-.223,.223)
  if abs(x)<.092:x+=.035*(1 if x>0 else -1)
  onset=r.uniform(-2.,dur);vel=r.uniform(.076,.371);z0=r.uniform(.052,.312)
  for f in range(-1,int(dur*24)+7,5):
   u=(f-1)/24-onset;fall=vel*max(0.,u-.196*(1-exp(-max(0.,u)*4)))+max(0.,u)*.003
   d.location=(x+.025*fall+.000668*sin(fall*67),-.000014,z0-fall)
   key(d,'location',f=f)
if 'dry' not in argv:drops()
cold=mat('Silvery blue reflected sign',0x7ccdff,.31,.18,4.05)
warm=mat('Through the glass',0xff9734,.24,.18,7.4)
for j in range(12):
 x=-3.43+.562*j;z=.45+.3*cos(j*.361)
 cylinder(warm if j%3!=1 else cold,(x,-1.733,z),(x,-1.632,z),.061,24)
 box(cold if j%4==1 else warm,x,-2.743,.29+.094*sin(j*.622),.126,.053,.034)
 box(iron,x,-2.84,.062,.031,.041,2.3)
for i in range(8):
 x=uniform(-1.55,1.46)
 box(warm if i%3==1 else cold,x,-1.737,uniform(-.724,-.312),uniform(.117,.342),.142,.022)
light('The signal',(.15,-.198,.061),0xffcea1,.682,.143 if name in ('pane','recall') else .187,(.035,.017,.06))
light('Reading lamp',(0,.732,.691),0xffbd74,31,1.923,(0,.549,-.41),.341)
light('Forehead',(-.212,.086,.351),0xffcb96,1.36,.177,(-.014,.137,.071),.228)
light('Eyes',(-.172,-.257,.214),0x89c9ea,2.92,.333,(0,.081,.12))
light('Skylight',(.247,-.211,.304),0x7bbdec,1.192,.234,(0,.084,.067))
light('Embroidered star',(.218,.012,.097),0xffae55,1.363,.14,(.039,.046,.072),.212)
light('Rim, hair',(-.232,.381,.248),0xffb35c,2.867,.291,(-.068,.091,.039),.14)
light('Station light',(-.448,-.125,.24),0xff731b,4.854,.21,(-.052,-.01,.063))
light('Inside the carriage',(0,1.566,.628),0xffc173,145 if name in ['pane','recall'] else 71,2.35,(0,1.32,-.461),1.25)
passingLight=light('Passing reflection',(-.457,.071,.096),0xb5dbec,.36,.12,(-.021,.159,.043))
def tap(t,moments):
 # Impact, short compression and a much slower return to the waiting position
 q=0.;force=0.
 for j,a in enumerate(moments):
  u=t-a
  q+=sm(-.116-.009*j,.0,u)*(1-sm(.019,.187+.009*j,u))
  force+=sm(-.029,.006,u)*(1-sm(.009,.089,u))
 return q,force
def gestures(t,fr):
 child,push=tap(t,knocks[0]);father,hard=tap(t,knocks[1])
 if name=='pane':
  up=sm(.221,1.42,t)
  pause=sm(2.87,3.72,t)
  lift=sm(4.761,6.13,t)
  lower=sm(6.86,8.933,t)
  lean=sm(.254,3.29,t)
  gaze=sm(4.92,5.73,t)
  pull=sm(-.81,8.54,t)
  x=.055+.002*pause+.003*sin(2.112*t)
  z=-.118*(1-up)-.028*pause+.005*cos(2.021*t)
  dist=(.032+.021*(1-up)-.019*pause+.004*sin(3.211*t))*(1-child)
  dadZ=-.178+.242*lift-.026*lower+.003*cos(2.43*t)
  dadDist=.192*(1-lift)+.036+.006*sin(3.826*t)-.019*lower
  target=V((.028-.039*sm(2.183,4.028,t)-.014*lift+.023*lower,.016,.055+.024*pause-.016*lift))
  cam=V((-.067+.155*pull,-.517+.084*pull,.018+.12*pull))
  focal=58.6-6.326*pull
  focus=lerp(.003,.029,sm(.87,1.53,t))+.134*sm(2.78,3.83,t)-.228*sm(4.83,6.084,t)+.052*lower
  F=2.445+.37*up+.543*lift
  head=(-.024+.012*(1-lean)-.009*gaze,.235-.073*lean+.006*sin(t*2.23),.105-.011*lean+.008*gaze)
  blinkList=[.93,3.196,5.166,7.392]
 elif name=='recall':
  pause=sm(2.488,3.41,t)
  gaze=sm(2.56,3.11,t)
  x=.041+.006*sin(1.74*t)
  z=-.009+.021*cos(1.36*t+.44)
  dist=(.037+.004*cos(1.667*t)-.026*pause)*(1-child)
  dadZ=-.031+.105*sm(1.682,2.93,t)-.012*pause
  dadDist=.147*(1-sm(1.93,2.887,t))+.038-.023*sm(3.539,4.77,t)
  target=V((.043-.088*pause,.001,.058+.006*pause))
  cam=V((.139-.18*sm(-1.32,5.86,t),-.367-.073*t/5,.102-.116*t/5))
  focal=66.23
  focus=.031-.063*sm(2.564,3.027,t)
  F=4.664
  head=(-.019-.009*gaze,.191-.026*sm(-1,5,t),.101+.007*gaze)
  blinkList=[1.46,3.84]
 elif name=='other':
  # The window immediately ahead of us. Their conversation has a head start.
  up=sm(1.033,1.714,t)
  lift=sm(.05,.759,t)
  lower=sm(1.434,2.363,t)
  pause=sm(1.401,2.712,t)
  gaze=sm(.951,1.756,t)
  x=.075-.013*up+.00354*sin(2.61*t)
  z=-.121+.129*up-.034*sm(2.731,3.836,t)+.004*cos(2.04*t)
  dist=(.034+.0042*sin(t*3.55)+.016*(1-up))*(1.-child)
  dadZ=-.159+.216*lift-.188*lower+.004*cos(2.622*t)
  dadDist=.143*(1-lift)+.064+.0039*sin(t*2.21)+.124*lower
  target=V((.002,.011,.067))
  cam=V((-.024,-.579,.062))
  focal=53.61
  focus=.138-.166*sm(.133,.692,t)+.046*sm(1.298,1.724,t)+.132*sm(2.54,3.131,t)
  F=6.712
  head=(.0043-.0171*gaze+.0031*sin(1.936*t),.198-.041*pause+.00452*cos(t*1.933),.108+.0081*cos(2.224*t))
  blinkList=[.46,2.76]
 elif name=='answer':
  # Start with the gold line of the closing doors. On "Yours" there is nothing
  # left between her line of sight and the viewer. Let the silence hold it.
  turn=sm(1.897,3.412,t)
  look=sm(2.21,4.612,t)
  lean=sm(2.948,6.397,t)
  close=sm(3.393,7.02,t)
  back=sm(8.895,12.716,t)
  reply=sm(11.761,13.242,t)
  end=sm(14.422,15.713,t)
  gaze=turn;pause=lean
  x=.128-.058*reply+.011*end+.0031*cos(2.327*t)
  z=-.144+.148*reply+.014*end+.0051*sin(1.263*t)
  dist=(.056-.029*reply-.017*end+.00328*sin(t*2.911))*(1.-child)
  dadZ=-.487;dadDist=.42
  breath=.00235*sin(t*2.284-.22)+.001712*cos(3.75*t)
  head=(.017-.026*turn-.005*back+.00428*sin(1.661*t+.179),.223-.058*turn-.047*lean+.036*back+.0031*sin(2.188*t),.105-.004*turn+.011*lean-.009*back+breath)
  target=V((-.174+.154*sm(-.13,3.227,t)+.0111*look+.041*reply,.016,.074+.027*close-.025*reply))
  cam=V((-.467+.457*sm(-.81,4.97,t)+.049*back,-.854+.364*sm(-.57,4.48,t)+.212*close-.253*back,.054+.062*sm(-.66,4.081,t)+.013*back))
  focal=46.37+9.38*turn+3.81*close-7.13*back
  F=2.618+1.14*turn+1.263*close-.762*back
  focus=.013+(.214-.058*turn-.047*lean+.036*back)*sm(.751,2.633,t)-.011-.123*sm(12.784,13.462,t)+.099*sm(14.312,15.372,t)
  blinkList=[.877,2.636,4.715,7.212,10.147,12.018,14.717]
 else:
  pause=sm(.33,1.867,t)
  gaze=sm(.89,1.922,t)
  x=.044+.00352*sin(1.91*t)
  z=-.056+.054*sm(1.78,3.23,t)
  dist=(.039+.00572*cos(1.84*t))*(1-child)
  dadZ=-.352
  dadDist=.184
  target=V((.021-.007*pause,.01,.075+.006*pause))
  cam=V((-.079+.095*t/5,-.334-.303*sm(-.5,6.15,t),.029+.083*sm(-1,6,t)))
  focal=51.2
  focus=.162-.14*sm(2.69,3.73,t)+.102*sm(4.37,5.,t)
  F=3.18+.36*sm(3.2,4.5,t)
  head=(-.034+.002*gaze,.203-.044*pause,.112-.007*pause)
  blinkList=[1.16,2.74]
 girl.location=head
 girl.rotation_euler=(.031+.015*sin(1.97*t)-.054*gaze,-.038+.074*gaze+.024*sin(1.532*t),.072-.158*gaze+.042*sin(1.264*t))
 if name=='answer':
  girl.rotation_euler=(.102-.123*look+.035*back+.011*sin(t*2.372)+.032*sm(8.031,8.852,t)-.03*sm(8.85,9.41,t),.085-.164*turn+.067*lean+.084*sm(9.1,10.3,t)-.103*sm(11.43,13.22,t)+.012*cos(2.821*t),-.92+.884*turn+.041*look+.071*back+.0152*sin(t*1.91))
  acting.act(t,fr)
 key(girl,'location','rotation_euler',f=fr)
 torso.location=(head[0]*.79,head[1]+.013,head[2]+.001*sin(1.132*t))
 torso.rotation_euler=(.064-.024*pause,.058-.075*gaze,.026-.052*pause)
 key(torso,'location','rotation_euler',f=fr)
 blink(eyes,t,fr,blinkList)
 place(mitten,x,.00024+dist,z,-.103+.173*child+.032*sin(1.722*t),-.071+.034*sin(4.17*t)+.044*pause,-.021+.043*cos(3.22*t),1.-.094*push,fr)
 place(dad,-.056+.0061*cos(t*1.522)-.046*sm(.03,.162,dadDist),-.00024-dadDist*(1-father),dadZ,-.27-.109*father,.189+.047*sin(t*1.626),-.22+.019*cos(3.13*t),1.-.032*hard,fr)
 passing.location.x=-7.53+1.94*t
 key(passing,'location',f=fr)
 passingLight.data.energy=.23+.65*sm(2.44,5.71,t)+.142*sin(1.554*t)+.172*cos(t*1.34)+.01*t
 key(passingLight.data,'energy',f=fr)
 shot(cam,target,focal,(target-cam).length+focus-.013,F,-.0079)
 def project(c):
  diff=camera.rotation_euler.to_matrix().transposed()@(c-cam)
  sc=focal/36/max(.12,-diff.z)
  return [round(.5+diff.x*sc,5),round(.5+diff.y*sc*4/3,5)]
 anchors.append(project(contacts[fr,True])+project(contacts[fr,False])+project(girl.location)+project(mitten.location+mitten.rotation_euler.to_matrix()@V((.002,-.027,.063))) )
 if fr==int(24*dur)+1:(root/'real'/(name+'-marks.json')).write_text(json.dumps(anchors[1:-1]))
render(name,dur,gestures)
