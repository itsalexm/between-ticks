"""The delay only made sense looking backwards."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from hall import *
from adults import Performer
import father
from stairwalk import movingCrowd

name=arg('shot','stairs')
duration=8
dawn=V((0,-1.154,4.137))
rad=.627
def dial():
 # The face belongs to the platform clock seen through the ice.
 b=Batch('The concourse clock')
 x,y,z=dawn
 ivory=mat('Warm glass',0xffefd0,.412,.048,2.75)
 v=noise(ivory,4.171,4,.219)
 inp(ivory,ramp(ivory,v,.356,.657,0xffedd9,0xfff2df),principle(ivory),'Emission Color')
 bump(ivory,noise(ivory,53.,2,.21),.00013,.37)
 red=aged('Baked scarlet',0xbc2519,.39,.256,3.11,.00018,.15)
 ink1=aged('Black brass',0x23262c,.371,.517,.37,.000073,.16)
 for v,u,r,m in [(0,.16,1.,railpaint),(-.167,.032,.982,br),(-.178,.026,.96,iron),(-.199,.017,.939,brass),(-.208,.039,.901,ink),(-.219,.017,.886,br),(-.231,.006,.858,ivory)]:
  b.cylinder(m,(x,y+v-.5*u,z),(x,y+v+.5*u,z),rad*r,166)
 for offset,r,w,m in [(-.213,.901,.008,br),(-.231,.868,.0062,br),(-.168,.991,.0056,rail)]:
  circle(m,(x,y+offset,z),r*rad,w,(pi/2,0,0),128)
 for i in range(60):
  a=tau*i/60
  def p(l,h,Y=-.235):return (x+rad*(l*sin(a)+h*cos(a)),y+Y,z+rad*(l*cos(a)-h*sin(a)))
  v=.038 if i%15==0 else .021
  w=v if i%5==0 else .004
  h=.652 if i%5==0 else .792
  b.quad(ink1,p(h,-w),p(h,w),p(.815,w),p(.815,-w))
  if not i%5:
   b.cylinder(br,p(.956,0,-.225),p(.956,0,-.211),.0047,9)
   b.cylinder(ink,p(.956,0,-.231),p(.956,0,-.228),.0021,6)
 # Fine brass maker's mark and grooves behind the axle.
 for p in [0,.012]:
  circle(brass,(x,y-.23523,z),rad*(.837+p),.00169,(pi/2,0,0),142)
 lettering('N I G H T   L I N E',brass,(x,y-.2369,z-.219),.022,bold)
 b.cylinder(br,(x,y-.283,z),(x,y-.217,z),.038,36)
 b.cylinder(ink,(x,y-.291,z),(x,y-.271,z),.027,34)
 b.cylinder(br,(x,y-.293,z),(x,y-.283,z),.012,18)
 b.cylinder(railpaint,(x,y,z+rad*.93),(x,y,9.313),.066)
 for h in [.695,1.191,1.247,2.084,3.61,4.773]:
  b.cylinder(br,(x,y,z+h),(x,y,z+h+.043),.108,24)
  b.cylinder(iron,(x,y,z+h+.031),(x,y,z+h+.173),.094,24)
 panel=glass('Windblown glass',0x424c57,.104,0xffeee6,.843,.000074)
 b.cylinder(panel,(x,y-.319,z),(x,y-.317,z),rad*.859,129)
 for dy in [-.229,-.296,-.316]:
  circle(brass if dy<-.295 else railpaint,(x,y+dy,z),rad*.874,.013,(pi/2,0,0),139)
 for i in range(116):
  a=tau*i/116;c=tau*(i+1)/116
  def pt(t,v):return (x+cos(t)*rad*.874,y+v,z+sin(t)*rad*.874)
  b.quad(railpaint,pt(a,-.224),pt(c,-.224),pt(c,-.311),pt(a,-.311))
 b.done()
 hand=[]
 for i,(v,h,d,w,m) in enumerate([(-.242,.484,.107,.057,ink),(-.251,.671,.116,.027,ink),(-.269,.771,.173,.012,red)]):
  b=Batch('Counting backwards')
  b.box(m,0,0,rad*(h-d)*.5,rad*w*1.454,.007,rad*(h+d))
  b.cylinder(m,(0,-.004,0),(0,.004,0),.048-i*.005,37)
  if i==2:b.cylinder(red,(0,-.006,-.119),(0,.006,-.119),.019,19)
  o=at(b.done(.002,2),(x,y+v,z))
  hand.append(o)
 def spin(t,f):
  p=sm(.074,2.006,t)
  for o,v,r in zip(hand,[-1.744/12,.267,.083],[1.23,3.91,6.83]):
   v-=r*(p**1.644)+.006*sin(69*t)*p*p
   o.rotation_euler.y=v*tau
   key(o,'rotation_euler',f=f)
 return spin

def herm(keys,t):
 i=0
 while i<len(keys)-2 and keys[i+1][0]<t:i+=1
 a,b,c,d=keys[max(0,i-1)],keys[i],keys[i+1],keys[min(i+2,len(keys)-1)]
 T=c[0]-b[0]
 u=sat((t-b[0])/T)
 def interp(j):
  da=(c[j]-a[j])/(c[0]-a[0]);db=(d[j]-b[j])/(d[0]-b[0])
  return lerp(b[j],c[j],u*u*(3-2*u))+T*u*(1-u)*((1-u)*da-u*db)
 return [interp(k) for k in range(1,len(b))]

def run():
 staircase();vault();lightwell();crowd()
 spin=dial()
 light('Dramatic',(1.96,1.273,3.76),0xffac5b,240,.294,(-.32,-1.718,1.483),1.68)
 light('First morning',(-.347,7.145,6.139),0xffb84d,378,.672,(.013,1.974,1.919))
 light('Terminal entrance',(-1.62,-4.37,2.598),0xffe0b0,42,.874,(.007,-.879,1.39))
 for s in [-1,1]:
  for i in range(4):
   x=(2.122+.774*i)*s
   y=-.683-.347*(i+1)
   makeExtra(x,y,0,-s*.82,'phone' if i%2 else 'wait',duration,seed=133+i+(s+1)*7,turn=(5.091+i*.489,.37))
 movingCrowd(8.)
 lead=Performer('father',name,duration)
 father.runner(lead.lead,duration,lead=2.5)
 # Two silhouettes and a glimpse of a mustard scarf.
 for i,(x,y,a,gender,k,m,s) in enumerate([
  (-.525,-6.77,3.112,'F',.986,0x453844,0xee941d),(-.034,-6.865,3.413,'M',.942,0x2a3648,0x6e4231),
  (-1.416,-6.117,3.113,'M',.941,0x435341,0x383222),(1.881,-7.286,2.488,'F',.92,0x7f412e,0x2e2634)]):
  makeExtra(x,y,0,a,'wait',8,gender=('woman' if gender=='F' else 'man'),scale=k,seed=1811+i,coat=m,scarf=s,turn=(1.,-.11))
 track=[
 # time, lateral, y, z, lens, eye angle from horizontal, yaw, roll, f-stop
 (-.1,-.446,-9.642,1.223,44.3,.249,.034,.001,3.21),
 (.0,-.411,-9.282,1.298,44.3,.249,.037,.001,3.21),
 (.34,-.202,-7.68,1.926,45.9,.262,.018,.005,3.5),
 (.86,.135,-4.896,3.017,49.5,.29,-.039,.028,3.67),
 (1.32,.263,-3.184,3.812,54.75,.18,-.155,.022,4.317),
 (1.665,.09,-2.986,3.947,50.2,.114,-.068,-.037,4.717),
 (1.843,-.042,-2.744,3.774,49.1,.157,.036,-.057,4.33),
 (2.095,-.344,-1.987,2.948,40.1,.247,.074,-.068,3.528),
 (2.49,-.618,.178,2.132,32.8,.35,.11,-.029,3.12),
 (2.924,-.637,.633,1.91,31.6,.395,.135,.007,2.66),
 (3.535,-.397,.312,1.686,32.1,.455,.092,.021,2.662),
 (4.41,.23,-.193,1.461,32.23,.418,-.083,.019,2.447),
 (5.346,.699,-.853,1.414,32.8,.316,-.218,.018,2.413),
 (6.03,.566,-1.538,1.594,36.74,.134,-.191,-.003,2.713),
 (6.94,-.054,-2.424,1.733,42.11,-.134,.033,-.018,2.66),
 (7.653,-.247,-3.426,1.581,51.4,-.042,.163,-.021,3.349),
 (8.106,-.252,-4.084,1.494,55.33,.0,.247,-.013,3.928)
 ]
 # Glancing reflections across the dial as the camera passes through.
 for i in range(-6,7):
  x=2.31*i-.14
  box(tungsten,x,-15.341,5.42,.818,.121,.112)
  box(peach,x-.483,-15.327,7.173,.336,.121,2.03)
  box(lamp,x-.535,-15.091,8.347,.263,.081,.247)
 def passage(t,f):
  spin(t,f)
  x,y,z,lens,pitch,yaw,bank,F=herm(track,t)
  pos=V((x,y,z));a=pos+V((tan(yaw),1.,tan(pitch)))
  d=(pos-(dawn+V((0,-.245,0)))).length
  u=sm(1.903,2.313,t)
  at=father.locomotion(max(-1.,t-2.5))[0]+V((0,-.27,.668))
  dist=lerp(d,(pos-at).length,u)
  shot(pos,a,lens,dist,F,bank)
 render(name,duration,passage)

def retreat():
 # Look out of the last carriage. We slip away along its axis and down into the track.
 switch=mat('Switch',0xff2711,.29,.097,23)
 soil=aged('Tie bed',0x292931,.664,.217,5.91,.028)
 cable=aged('Cable',0x172025,.526,.16,1.792,.00136)
 coal=mat('Tunnel black',0x0a1017,.728)
 ochre=aged('Yellow line',0xe79628,.47,.214,.72,.0008,.271)
 face=mat('Starved light',0x87c5ff,.43,.07,1.351)

 b=Batch('It left on time')
 Y=-8.13
 edge=-6.385
 b.box(iron,1,edge+.243,-.53,57,.488,1.001)
 b.box(sill,2,edge+.296,-.123,56,.626,.171)
 b.box(tread,2,edge-.019,-.061,56,.087,.134)
 b.box(ochre,2,edge+.271,.001,56,.396,.008)
 b.box(milk,2,edge+.471,.001,56,.021,.006)
 b.box(rail,2,edge+.03,.002,56,.061,.014)
 for k in range(-25,16):
  for j in range(4):
   b.box(baked,k+.918,edge+.113+.087*j,.006,.994,.008,.004)
  b.box(iron,k,edge+.294,.006,.006,.451,.004)
 for j in range(-5,4):
  x=4.277*j-2.38
  if abs(x)>4:
   col(b,x,-5.664,0,5.963)
   b.box(plaque,x,-5.945,2.728,.39,.163,.991)
   for k in range(4):b.box(br,x,-6.017,2.349+k*.23,.269,.051,.013)
   for m,z,r,h in [(iron,2.183,.33,.031),(brass,2.068,.331,.013),(iron,1.931,.336,.081)]:
    b.cylinder(m,(x,-5.664,z),(x,-5.664,z+h),r,16)
  pendant(b,x,-5.812,3.737,6.3,.747)
  b.box(railpaint,x,-5.36,6.224,.128,9.91,.284)
  b.box(railpaint,x,-1.519,5.688,.151,7.765,.172)
 b.box(iron,0,-5.664,6.067,46,.317,.29)
 # Along the track, tie bars, plates, sleepers, spikes and an elevated third rail.
 b.box(soil,3,Y,-1.313,94,4.687,.383)
 for k in range(-68,69):
  x=.625*k
  b.box(choice([baked,oak,baked]),x,Y,-1.078,.235,2.617,.147)
  for s in [-1,1]:
   y=Y+.723*s
   b.box(iron,x,y,-.989,.184,.374,.047)
   for a in [-.135,.135]:
    b.cylinder(iron,(x,y+a,-1.03),(x,y+a,-.923),.028,6)
    b.box(rail,x,y+a*.88,-.948,.064,.097,.027)
 for s in [-1,1]:
  y=Y+.723*s
  for h,r,d,m in [(-.96,.158,.027,iron),(-.882,.029,.144,baked),(-.815,.066,.046,iron),(-.793,.073,.014,rail),(-.783,.046,.005,br)]:
   b.box(m,0,y,h,94,r,d)
  b.box(cable,0,Y+s*1.232,-.958,94,.063,.076)
 b.box(rail,0,Y-1.304,-.674,94,.087,.076)
 b.box(soil,4,Y-2.584,.097,89,.172,2.571)
 b.box(sill,4,Y-2.59,1.641,91,.331,2.86)
 b.box(iron,4,Y-2.402,3.144,91,.296,.139)
 for k in range(-11,11):
  x=k*2.641
  b.box(slate,x,Y-2.368,1.272,.212,.188,3.869)
  b.box(iron,x,Y-2.277,.025,.281,.166,1.751)
  b.box(tungsten,x,Y-2.129,.361,.33,.132,.12)
  b.box(brass,x,Y-2.129,.264,.431,.143,.056)
  for z in [1.459,1.504,1.581]:
   b.box(rail,x,Y-2.201,z,2.653,.028,.026)
 # The platform throat becomes an iron tunnel.
 start=-11.116
 for n in range(20):
  x=start-n*1.547
  for j in range(22):
   def arch(i,x=x,adj=0):
    a=pi*i/21.
    return (x,Y+(2.154+adj)*cos(a),.126+(2.814+adj)*sin(a))
   if j<21:
    m=iron if n%4==0 else slate
    b.cylinder(m,arch(j),arch(j+1),.091 if n%4==0 else .049,8)
    b.quad(coal,arch(j,x,.145),arch(j+1,x,.145),arch(j+1,x-1.55,.145),arch(j,x-1.55,.145))
    if j%3==1:
     b.cylinder(railpaint,arch(j,x,-.068),arch(j,x-1.55,-.068),.029,7)
  for k in [-1,1]:
   y=Y+2.154*k
   b.cylinder(iron,(x,y,-1.24),(x,y,.137),.083,8)
   b.box(coal,x-.771,y,-.526,1.552,.094,1.409)
   if n%3==2:
    b.box(slate,x,y-k*.062,.123,.216,.278,.221)
    b.box(tungsten,x,y-k*.201,.136,.141,.071,.096)
    light('Cable light',(x,y-k*.303,.143),0xff9736,11.4,.187)
  if n%2==1:
   light('Rain on stone',(x,Y,2.243),0x719cd8,11.,.427,(x-.38,Y,.0),2.006)

 # Turn of the century news kiosk, shutters and the far concourse.
 inkblue=aged('Central blue paint',0x163a43,.52,.361,.81,.000272)
 glassblue=glass('Tarnished ticket window',0x304755,.18,0xcecfbd,.436,.000283)
 for i in range(-6,9):
  x=i*3.877+.884
  if abs(x)<6.013:continue
  b.box(verdigris,x,-.556,2.233,3.845,1.995,4.566)
  b.box(railpaint,x,-1.544,2.224,3.774,.167,4.236)
  for k in [-1,1]:
   w=x+1.866*k
   b.box(oak,w,-1.725,2.2,.184,.334,4.493)
   for z,d,m in [(0,.83,sill),(.846,.043,brass),(.91,.117,oak),(3.838,.284,railpaint),(4.11,.062,brass)]:
    b.box(m,w,-1.862,z+d/2,.223,.155,d)
  b.box(oak,x,-1.781,.636,3.542,.196,1.307)
  b.box(iron,x,-1.894,1.253,3.591,.386,.062)
  for j in range(6):
   xx=x-1.456+.581*j
   b.box(choice([tungsten,amber,peach,oak,amber]),xx,-1.659,2.071,.546,.054,1.529)
   for k in range(4):
    b.box(railpaint,xx,-1.717,1.398+k*.418,.59,.044,.031)
   b.box(glassblue,xx,-1.778,2.086,.573,.031,1.618)
   b.box(oak,xx+.293,-1.776,2.086,.057,.107,1.618)
   b.box(brass,xx+.294,-1.844,2.086,.021,.047,1.619)
   b.cylinder(lamp,(xx,-2.01,3.114),(xx,-2.01,3.173),.077,9)
   b.box(inkblue,xx,-1.898,.572,.479,.049,.83)
   b.box(railpaint,xx,-1.936,.572,.424,.052,.758)
  b.box(sill,x,-1.821,3.092,3.754,.543,.146)
  b.box(br,x,-1.864,3.521,3.734,.189,.626)
  b.box(plaque,x,-1.944,3.521,3.691,.037,.553)
  lettering(('T I C K E T S','N E W S','N O R T H    P I E R','E A S T B O U N D')[i%4],gold,(x,-1.973,3.491),.279,bold)
  b.box(railpaint,x,-1.642,4.322,4.013,1.43,.443)
  light('Shaded fanlight',(x,-1.998,2.49),0xff9e4e,149,1.74,(x,-3.857,.051),1.324)
 # Roof above the platforms. Deep light wells recede toward the shed exit.
 for j in range(-3,11):
  X=4.06*j
  for k in range(17):
   a=(k/16)*pi
   def pos(k,r,x=X):
    a=k*pi/16
    return (x,-6.513+r*cos(a),4.272+4.327*sin(a)*r/5.383)
   if k<16:
    b.cylinder(railpaint,pos(k,5.383),pos(k+1,5.383),.103,8)
    b.cylinder(iron,pos(k,4.962),pos(k+1,4.962),.064,9)
    b.cylinder(verdigris,pos(k,4.947),pos(k+1,5.383),.043,5)
    b.cylinder(iron,pos(k,4.963),pos(k,5.375),.044,6)
    b.quad(choice([azure,peach,tile,azure,azure]),pos(k,5.425),pos(k+1,5.425),pos(k+1,5.425,X+4.062),pos(k,5.425,X+4.062))
   b.cylinder(iron,pos(k,5.391),pos(k,5.391,X+4.072),.057,7)
  b.box(railpaint,X,-6.536,5.971,.131,10.51,.168)
  for s in [-1,1]:
   if s<0 or abs(X)>6.13:b.box(railpaint,X,-6.513+4.878*s,2.133,.234,.381,5.23)
   b.box(slate,X,-6.513+4.878*s,4.758,4.13,.29,.417)
  if j>2:
   b.box(milk,X,-5.964,2.786,.392,.426,.337)
   b.box(railpaint,X,-5.964,4.432,.068,.071,3.01)
   b.box(railpaint,X,-4.12,1.767,.315,.31,3.822)
   for i in range(7):
    b.box(tungsten,X+.53*i,-10.186,2.127,.232,.036,.823)
   for h in [3.14,3.197,4.683]:
    b.box(railpaint,X+.13,Y,h,.032,5.378,.026)
   for k in range(8):
    b.box(iron,X+.331*k,-10.116,2.131,.022,.019,.867)
 # Lamps travel in perspective, a red signal drifts into the braid.
 for x in [23.441,32.311]:
  for s in [-1,1]:
   y=Y+1.692*s
   b.cylinder(iron,(x,y,-1.091),(x,y,2.631),.069,10)
   b.box(railpaint,x,y,1.916,.296,.385,1.584)
   for k in range(3):
    z=1.46+k*.456
    b.cylinder(ink,(x-.282,y,z),(x,y,z),.172)
    b.cylinder(switch if k==1 else brass,(x-.306,y,z),(x-.273,y,z),.116,16)
   light('Signal',(x-.311,y,1.916),0xff320b,13,.264)
 b.box(azure,41,Y,4,.148,26,17.629)
 for k in range(64):
  x=uniform(27.4,35.3);y=uniform(-10,-5);z=uniform(.219,4.7)
  b.cylinder(choice([lamp,amber,switch,face,milk]),(x,y,z),(x+.054,y,z),uniform(.044,.173),10)
 light('Gap in the iron',(31.18,-8.431,2.434),0xffc974,1924,1.24,(0,Y,.28),.981)
 light('Entry',(-.947,-9.153,2.727),0xffb456,222,1.253,(2.34,-5.836,1.097),2.44)
 for x in [12.688,6.252,.819,-4.047]:
  light('Strip of sky',(x,-8.831,5.647),0x89c3ff,508,2.441,(x-.307,-5.441,1.141),5.935)
 for j in range(10):
  x=6.31+1.389*j
  makeExtra(x,-5.427+uniform(-.374,.489),0,uniform(-.696,.081),'wait' if j%2 else 'phone',duration,seed=3801+j,turn=(3+.37*j,.289))
 fog((20.949,Y,2.648),(37.431,10.416,8.413),.034,0x93a6c5,.55)
 fog((-16.1,Y,.94),(28.681,4.242,4.472),.031,0x688ab7,.741)

 b.done()
 light('Rehearsal light',(-2.004,Y,.489),0xff982d,163,.294)
 light('Sidelight',(-7.446,Y,1.272),0xff983d,148,.337)
 light('Switch',(-9.811,Y,-.033),0xff861c,65,.419)
 light('Cold from the other side',(-.33,-9.481,3.719),0x8cc5ff,238,2.267,(.013,-4.171,1.364),1.734)
 light('Passing train',(-1.684,-6.62,2.447),0xffba73,29,.986,(0,-4.79,1.733),.579)
 light('Leaving',(.334,-3.91,2.714),0xffb353,69,.676,(.007,-4.73,1.544))

def late():
 staircase();vault();lightwell();crowd()
 spin=dial()
 movingCrowd(8)
 retreat()
 lead=Performer('father',name,duration)
 father.missed(lead.lead,duration).location.y=-4.813
 # Life continues to move around a man left standing.
 # Stagger each crossing and protect the strip right behind his head.
 # The timetable is on the far side of him; a few people still watch it.
 for i in range(19):
  q=i%10
  x=q*1.688-6.372+.162*sin(q*41.08)
  y=(-3.131 if i<10 else -1.371)+.097*sin(i*7.89)
  a=-1.562 if i<10 else 1.568
  speed=(1.316-.032*q if i<10 else 1.028+.042*q)
  makeExtra(x,y,0,a,'walk',duration,seed=311+i,scale=.9+.153*(.45+.5*cos(i*6.71)),baggage=i in (2,8,13),
    turn=(.631+.293*i,-.41 if i%2 else .63),speed=speed)
 for i,(x,y,a,k)in enumerate([
  (-4.168,-5.052,-.87,'wait'),(-2.733,-5.671,.29,'phone'),(-1.936,-4.362,-1.661,'wait'),
  (2.793,-4.311,-1.748,'phone'),(1.726,-5.137,1.814,'wait'),(3.687,-4.873,-1.323,'wait'),
  (-5.17,-5.342,1.44,'wait'),(-6.075,-4.477,.347,'wait'),(-8.836,-5.42,-.623,'phone')]):
  makeExtra(x,y,0,a,k,duration,seed=821+i,baggage=i==7,turn=(1.393+.286*i,(-1 if i in (1,4,6) else 1)*(.275+.473*(i%3==1))),scale=(.906 if i==4 else .952 if i==7 else 1.))
 # A corner of window light, then a pillar, then the last window goes.
 # They pass over his face and die away when there is only the platform.
 slit=light('A compartment passing',(.631,-6.492,1.883),0xffd6a1,23,.345,(0.,-4.814,1.649),1.39)
 for fr in range(-1,195,2):
  t=(fr-1)/24
  center=.764-.393*t-.206*t*t
  slit.location.x=center
  aim(slit,(.328*center,-4.813,1.621))
  slit.data.energy=22.91+17.071*sm(.545,1.221,t)-26.73*sm(1.523,1.86,t)+21.427*sm(1.928,2.274,t)-34.62*sm(2.449,3.292,t)
  key(slit,'location','rotation_euler',f=fr);key(slit.data,'energy',f=fr)
 # Parallax through the last window, then a full fall to tie level in the tunnel.
 keys=[
 # t x y z lens bearing pitch roll F
 (-.1,.203,-7.206,1.63,86.,-.088,.026,.016,2.121),
 (.42,.141,-7.206,1.652,88.,-.079,.048,.014,2.316),
 (1.19,-.017,-7.308,1.622,85.4,.001,.048,.002,2.537),
 (2.197,-.458,-7.469,1.554,75.2,.187,.029,-.007,2.819),
 (3.188,-1.525,-7.584,1.493,67.7,.548,-.015,-.017,2.513),
 (4.34,-3.901,-7.672,1.411,55.81,.953,.006,-.029,2.647),
 (5.293,-7.184,-7.689,1.326,46.58,1.253,-.021,-.036,2.967),
 (6.02,-10.981,-7.963,1.184,38.46,1.422,-.067,-.091,3.177),
 (6.55,-14.522,-8.219,.759,32.6,1.516,-.084,-.164,3.162),
 (7.119,-19.011,-8.393,.131,28.9,1.51,-.037,-.137,3.342),
 (7.682,-24.294,-8.328,-.301,26.1,1.526,-.035,-.136,3.692),
 (8.17,-29.648,-8.147,-.376,25.4,1.503,-.012,-.126,3.372)]
 def departure(t,f):
  spin(0.,f)
  x,y,z,lens,yaw,pitch,bank,F=herm(keys,t)
  pos=V((x,y,z));a=pos+V((sin(yaw),cos(yaw),tan(pitch)))
  hip=father.pause(t)[0]
  at=hip+V((0,-5.0,.679))
  dist=lerp((pos-at).length,5.771,sm(5.3,7.09,t))
  shot(pos,a,lens,dist,F,bank)
 render(name,duration,departure)

if name=='stairs':run()
else:late()
