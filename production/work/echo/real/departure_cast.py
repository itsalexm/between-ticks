"""A father answers the last call for boarding. His daughter waves back."""
from shop import *
import father,thread,june
import extras
from extras import setBone,makeExtra,stack,bend
from steel import brass
from thread import tube,cloud,cloth,hermite
from adults import Performer

def mountBone(pair,root):
 o,length=pair
 o.rotation_mode='YXZ'
 return mount(o,root),length

def orient(ob,position,matrix,fr):
 q=matrix.to_quaternion()
 if q.dot(ob.rotation_quaternion)<0:q.negate()
 ob.location=position;ob.rotation_quaternion=q
 key(ob,'location','rotation_quaternion',f=fr)

def leather(suit):
 # The open right hand is the nearest silhouette in the shot. Cut the
 # four fingers separately along the arc of the knuckles and let each
 # small joint open a little later than the one nearer the wrist.
 m=suit.glove
 p=principle(m);setvalue(p,'Coat Weight',.176)
 setvalue(p,'Coat Roughness',.226)
 inp(m,ramp(m,noise(m,11.63,4,.218),.234,.717,0x180d0b,0x53311f),p,'Base Color')
 bump(m,mixNode(m,noise(m,571,3,.17),noise(m,246,4,.61),.368),.00029,.672)
 thread=aged('Waxed cord',0x523421,.611,.062,7.13,.000081)
 def cut(release,settle):
  b=Batch('Right glove • the wave')
  cloud(b,m,[(-.104,.008,.021,-.003,-.003),(-.099,.014,.036,-.002,-.003),
    (-.087,.021,.046,-.001,-.002),(-.076,.024,.047),(-.061,.024,.046),
    (-.043,.024,.043),(-.031,.021,.038),(-.019,.023,.034),
    (-.014,.025,.034),(-.011,.024,.036),(-.007,.026,.035),
    (.001,.028,.037),(.016,.031,.036),(.022,.032,.04)],36)
  for z in [-.008,.009]:
   tube(b,thread,[((.028*cos(tau*j/40),.036*sin(tau*j/40),z+.0019*sin(j*.314)),.00113)
     for j in range(41)],7)
  for k in (-1,0,1):
   pts=[]
   for i in range(14):
    v=i/13
    pts.append(((-.0238-.0017*sin(v*pi)+.003*abs(k),k*(.012+.011*v),-.023-.061*v),.00112))
   tube(b,thread,pts,6,True)
  fingers=[(-.0327,.083,.085,.01221,-.273,.456),(-.0107,.088,.091,.0123,-.071,.544),
           (.0112,.084,.086,.01184,.068,.702),(.0321,.074,.068,.01086,.274,.891)]
  for k,(y,h,L,w,fan,curl) in enumerate(fingers):
   bend=lerp(2.259+.109*k,curl,release)+settle*(.158+.068*k)
   f=fan*release*(1.-.384*settle)
   a=V((-.009+.0018*k,y,-h))
   path=[]
   for i in range(26):
    s=i/25
    phi=-.081+.042*k+bend*(.094+.498*sm(.124,.446,s)+.363*sm(.581,.748,s))
    out=f*(1.-.361*sm(.436,.927,s))+.021*sin(k*1.536+s*5.12)
    if i:a+=V((sin(phi),out,-cos(phi))).normalized()*L/25
    width=(1.012-.179*s+.024*cos(14*s)+.037*exp(-((s-.466)/.103)**2))*w
    # Leather over the fingertip has a continuous rounded end cap.
    end=sm(1.-.94*w/L,1.,s)
    if i>20:width*=sqrt(max(.0025,1.-end*end))
    path.append((a.copy(),width))
   tube(b,m,path,16,True)
  thumb=[(0.,.009,-.021,-.03,.019),(.15,.015,-.028,-.045,.021),
      (.33,.021,-.037,-.059,.018),(.49,.028,-.041,-.069,.016),
      (.67,.035,-.047,-.081,.0151),(.89,.039,-.053,-.092,.0141),
      (.97,.039,-.055,-.097,.009),(1.,.039,-.055,-.099,.0014)]
  path=[]
  for j in range(27):
   u=j/26
   x,y,z,r=hermite(thumb,u)
   s=sm(.217,.94,u)*release
   path.append(((x-.013*s,y-s*(.036-.012*settle),z-.006*s),r))
  tube(b,m,path,16,True)
  return b
 hand=smooth(cut(0.,0.).done())
 hand.shape_key_add(name='Relaxed')
 spread=suit.open[-1]=father.morph(hand,'Fingers • release')
 settle=father.morph(hand,'Fingers • rest')
 palm=cut(1.,0.).p
 curled=cut(1.,1.).p
 for i,q in enumerate(palm):
  spread.data[i].co=q
  settle.data[i].co=hand.data.vertices[i].co+V(curled[i])-V(q)
 return hand,settle

def fittedStrap(suit,chest):
 # Model the whole strap with a continuous curve round the shoulder,
 # including the final span to the satchel buckle. The shoulder picks it
 # up, then its tension settles as he holds the glove aloft.
 rows=[(.274,.076,.033),(.245,-.018,.111),(.185,-.119,.176),(.109,-.166,.207),
  (.046,-.192,.266),(-.061,-.186,.385),(-.11,-.166,.449),(-.146,-.088,.518),
  (-.151,-.031,.519),(-.149,.017,.519),(-.137,.061,.504),(-.116,.09,.491),
  (-.091,.124,.456),(-.05,.151,.41),(-.013,.158,.37),(.033,.16,.321),
  (.107,.175,.237),(.146,.194,.191),(.196,.218,.135),(.249,.25,.081),(.307,.281,.021)]
 shape=[(i,*row) for i,row in enumerate(rows)]
 face=Batch('Saddle leather over the shoulders')
 path=[];n=143
 for i in range(n):
  t=i*(len(rows)-1)/(n-1)
  p=V(hermite(shape,t))
  v=(V(hermite(shape,t+.004))-V(hermite(shape,t-.004))).normalized()
  normal=V((0,0,1)).lerp(V((0,-1,0)),sm(8.511,6.327,t))
  normal=normal.lerp(V((0,1,0)),sm(8.241,12.121,t))
  a=v.cross(normal).normalized();b=a.cross(v).normalized()
  path.append((p,a,b))
  if i:
   for j in range(8):
    def pt(k,u):
     f,h=[(-.022,-.001),(-.022,.0016),(-.02,.003),(.02,.003),(.022,.0016),(.022,-.001),(.021,-.003),(-.021,-.003)][u%8]
     p,a,b=path[k];return p+f*a+h*b
    face.quad(suit.strap,pt(i-1,j),pt(i-1,j+1),pt(i,j+1),pt(i,j))
 for s in [-1,1]:
  tube(face,suit.welt,[(p+a*(s*.02)+b*.0023,.00164) for p,a,b in path],6)
  for i in range(66,n-1):
   p,a,b=path[i];q,c,d=path[i+1]
   A=p+a*(s*.0164)+b*.0031;B=q+c*(s*.0164)+d*.0031
   tube(face,suit.thread,[(A,.000349),(A.lerp(B,.697),.000349)],4)
 for i in [81,85]:
  p,a,b=path[i]
  face.cylinder(brass,p-a*.025+b*.004,p+a*.025+b*.004,.0029,10)
  if i==81:
   for s in [-1,1]:
    q,c,d=path[85]
    face.cylinder(brass,p+s*a*.025+b*.004,q+s*c*.025+d*.004,.0029,10)
 ob=mount(smooth(face.done()),chest)
 base=ob.shape_key_add(name='Rest')
 roll=ob.shape_key_add(name='Lift',from_mix=False)
 for src,dst in zip(base.data,roll.data):
  x,y,z=src.co
  press=sm(.062,.195,-x)*sm(.208,.445,z)*sm(.574,.498,z)
  dst.co=src.co+V((.0021,-.021,.021))*press
 return roll

def cutCoat(suit):
 # Keep this take independent from the runner's shorter, swinging strap.
 from types import FunctionType
 pattern=father.Cut.coat
 def trim(batch,m,*args):
  if m!=suit.welt:father.line(batch,m,*args)
 def fit(batch,m,*args):
  if m!=suit.strap:father.band(batch,m,*args)
 custom=FunctionType(pattern.__code__,dict(pattern.__globals__,band=fit,line=trim))
 return custom(suit)

def groom(actor):
 # The camera is behind him. Fit the back of his hair to the measured
 # occipital profile, then turn the strands in a crown over the nape.
 b=Batch('Comb and crown')
 r=random.Random(2458)
 shades=[mat('Chestnut • low light',c,.572) for c in (0x221712,0x120e0e,0x36231d,0x291c1a,0x462f22)]
 for m in shades:
  setvalue(principle(m),'Sheen Weight',.087)
  setvalue(principle(m),'Specular IOR Level',.182)
  bump(m,noise(m,1136,2,.4),.000087,.432)
 def shape(u,v,h=0):
  a=pi+u*(1.18+.64*v)
  nape=-.083+.051*u*u+.004*sin(17*u)+.00274*cos(23*u)
  z=lerp(nape,.112,v)
  y0=actor.CY-z/actor.px
  w,d,f=hermite(actor.skull,y0)
  fall=sm(.017,.159,v)*sm(1.,.844,v)*sm(1,.828,abs(u))
  h0=lerp(-.003,.009,fall)+h+.0023*cos(8.28*u+v*3.94)
  x=(w*sin(a)+actor.delta(0.,y0))*actor.px+h0*sin(a)
  y=(f+d*(1-cos(a)))*actor.px-h0*cos(a)
  return V((x,y,z))
 nu=66;nv=29
 p=[shape(2*i/nu-1,j/nv) for j in range(nv+1) for i in range(nu+1)]
 b.emit(p,[(k,k+1,k+nu+2,k+nu+1)for j in range(nv)for i in range(nu)for k in [j*(nu+1)+i]],shades[0])
 for i in range(470):
  u=r.uniform(-.965,.965)
  back=r.uniform(0,.45)
  fall=r.uniform(.39,.721)
  phase=r.uniform(-pi,pi)
  rad=.00147*r.uniform(.39,1.09) if i%3==0 else r.uniform(.00011,.00052)
  extent=r.uniform(.0032,.0093)
  pts=[]
  for j in range(14):
   t=j/13;v=back+min(.986-back,fall)*t
   h=u-.14*t+.079*sin(8*t+phase)*sin(t*pi)
   pts.append((shape(h,v,extent*sin(pi*t)),.000043+rad*sin(pi*t)**.68))
  tube(b,r.choice(shades),pts,4)
 mount(smooth(b.done()),actor.lead)

def platformDad():
 root=empty('He stays on the platform')
 suit=father.Cut(moving=True)
 chest=mount(cutCoat(suit),root)
 bagRoll=fittedStrap(suit,chest)
 # Blender's newly created shape keys begin at unit weight. A stationary
 # coat has no stride, so none of the ten walking drapes should be engaged.
 for sk in list(chest.data.shape_keys.key_blocks)[1:]:sk.value=0
 man=Performer('father','door',12)
 groom(man)
 head=mount(man.lead,root)
 neck=Batch('Nape')
 nape=cloth('Nape in shadow',0x855237,rough=.577)
 cloud(neck,nape,[(-.221,.064,.064,0,.085),(-.167,.061,.066,0,.087),
      (-.122,.059,.068,0,.089),(-.103,.059,.071,0,.09),(-.079,.062,.074,0,.091),
      (-.059,.064,.074,0,.089),(-.031,.063,.067,0,.077)])
 mount(smooth(neck.done()),head)
 bag=mount(suit.satchel(),chest)
 limbs={};hands={}
 for s in (-1,1):
  for upper in (True,False):limbs[s,upper]=mountBone(suit.sleeve(upper,s),root)
  if s<0:hand,fingers=leather(suit)
  else:hand=suit.hand(s)
  hands[s]=mount(hand,root);hands[s].rotation_mode='QUATERNION'
  # The legs remain beneath the coat as he leans toward the train.
  foot=mount(suit.boot(),root);foot.location=(s*.133,-s*.071,.081)
  hip=V((s*.096,0,.97));knee=V((s*.12,-.072,.518))
  for up,a,b in [(True,hip,knee),(False,knee,foot.location)]:
   setBone(mountBone(suit.trousers(up),root),a,b,1)
 base=pi-.151
 # The back of his right hand faces the camera. Local -Z runs along
 # the glove from his wrist to his fingers.
 alignment=Matrix(((0,1,0),(1,0,0),(0,0,-1)))
 for fr in range(-1,292):
  t=(fr-1)/24
  inhale=.61*sin(t*2.415+.31*sin(t*.7))+.43*sin(t*1.147)
  notice=sm(.21,1.51,t)
  hold=sm(.741,2.238,t)
  follow=sm(8.255,10.77,t)
  release=sm(9.22,11.413,t)
  breath=sm(3.43,4.693,t)-sm(5.148,6.797,t)
  father.weight(suit.breathe,inhale*.59,fr)
  settle=sm(5.128,6.037,t)
  wave=hold-release
  father.weight(bagRoll,wave,fr)
  root.location=(-.448,-1.104,-.013)
  root.rotation_euler.z=base
  chest.location=(-.016*hold-.054*follow,.013-.033*notice+.014*settle,
                  .966+.005*inhale-.014*notice+.011*breath)
  chest.rotation_euler=(.043+.052*notice-.022*settle+.029*follow,
                        .014-.044*wave+.009*inhale,-.072-.059*wave-.194*follow)
  key(chest,'location','rotation_euler',f=fr)
  r=chest.rotation_euler.to_matrix()
  def upper(p):return chest.location+r@V(p)
  head.rotation_euler=Euler((.167+.083*notice-.036*breath+.022*sin(2.143*t),
                  .018-.047*notice+.028*sm(6.36,8.08,t),-.343-.012*sin(2.497*t)-.511*follow),'ZXY')
  head.location=upper((0,-.018,.581))+head.rotation_euler.to_matrix()@V((0,-.089,.145))
  key(head,'location','rotation_euler',f=fr)
  bag.location=(.279,.176,.011+.003*sin(t*2.43))
  bag.rotation_euler=(-.084,.016,-.164)
  key(bag,'location','rotation_euler',f=fr)
  for s in (-1,1):
   if s<0:
    lift=sm(.677,2.035,t)-sm(9.92,11.48,t)
    dip=sm(2.046,2.629,t)
    # An elbow-led lift. The wrist turns a fraction behind the forearm,
    # the third finger hangs back, and the shoulder comes to rest first.
    a=.125+.951*lift-.072*dip-.061*settle+.016*inhale
    fore=sm(.631,1.983,t)-sm(9.42,10.996,t)
    theta=-1.298+2.562*fore+.079*sm(1.895,2.327,t)-.103*settle
    spread=.224+.078*lift+.018*settle
    drop=-.428*lift+.137*settle
    reach=.137+.387*lift
    drift=.012*sin(4.827*t)+.028*sin(2.775*t)+.078*wave+.075*settle-.269*follow
   else:
    a=.132+.031*inhale;theta=-1.238+.037*inhale
    spread=.316;drop=.143;reach=.027;drift=-.171
   father.weight(suit.drops[s],drop,fr)
   father.weight(suit.sweeps[s],reach,fr)
   shoulder=upper((s*(.195+.005*drop),-.008-.04*reach,.435-.05*drop))
   high=limbs[s,True];low=limbs[s,False]
   elbow=shoulder+high[1]*V((s*spread,-sin(a),-cos(a))).normalized()
   wrist=elbow+low[1]*V((drift,-cos(theta),sin(theta))).normalized()
   setBone(high,shoulder,elbow,fr);setBone(low,elbow,wrist,fr)
   tension=(elbow-shoulder).normalized().dot((wrist-elbow).normalized())
   suit.tailor(s,high[0],r,.22-.791*tension,fr)
   # Unfurl one time, with a small side-to-side greeting. He does not tap.
   if s<0:
    opening=.216+.773*(sm(1.122,2.241,t)-sm(9.363,10.996,t))
    soften=.486*sm(4.123,6.251,t)+.198*sm(7.221,7.814,t)-.37*sm(8.189,9.333,t)
    father.weight(fingers,hold*(soften+.118*sin(t*4.11-.558)),fr)
    wristTurn=sm(.759,2.112,t)-sm(9.516,11.334,t)
    w=hermite([(0,0),(1.398,-.092),(1.948,.129),(2.48,-.161),(3.115,.159),
      (3.913,-.109),(4.579,.037),(5.712,-.024),(7.36,-.051),(8.576,.012),
      (9.377,.154),(11.9,.29)],t)[0]
    forward=.144+.082*sm(3.197,5.7,t)+.087*sin(2.12*t)
    e=Euler((-2.786*(1-wristTurn)-forward*wristTurn,w+.041*follow,
       -.211-.965*(1-wristTurn)-.184*follow),'ZXY')
    R=Matrix.Rotation(-base,3,'Z')@e.to_matrix()@alignment
   else:
    opening=.334
    R=father.gloveRotation(wrist-elbow,-.276).to_matrix()
   orient(hands[s],wrist,R,fr)
   father.weight(suit.open[s],opening,fr)
 return root

def glove():
 # Loom-knit with a slightly off-centre hand-stitched felt star. Preserve
 # the emblem from the original mitt, on the face turned to the platform.
 b=Batch('The star')
 m=cloth('Wool • garnet',0xa71712)
 shades=[cloth('Knitted scarlet',c) for c in [0xc91d14,0xe5321c,0xb71b16,0xd02920]]
 thread.surface(b,m,thread.handpoint,-57,126)
 start=len(b.p)
 thread.surface(b,m,thread.thumb,6,71)
 for i in range(start,len(b.p)):
  x,y,z=b.p[i]
  q=sm(.021,.069,z)
  b.p[i]=(x+.013*q,y-.011*q,z-.003*q)
 for j in range(42):
  a=j*tau/42
  tube(b,shades[j%3],[(thread.handpoint(a,z,.11),.00246) for z in [-54,-51,-46,-34,-19,-7,-2]],6)
 for z in [-56,-52,-5,-1]:
  tube(b,shades[1],[(thread.handpoint(j*tau/48,z,.61),.00181) for j in range(49)],6)
 yarn=cloth('Light on the wool',0xe93720)
 for j in range(13):
  pts=[]
  for i in range(41):
   z=8+j*8.5
   pts.append((thread.handpoint((i/40.-.5)*2.7,z+.721*sin(i*1.641),.006),.00054))
  tube(b,yarn,pts,4)
 start=len(b.p)
 gold=[cloth('Ochre felt',c) for c in (0xffc137,0xffdf6a,0xfbaf16,0xffd34d,0xffe579)]
 for y in gold:
  setvalue(principle(y),'Emission Color',rgba(0xffbd2b))
  setvalue(principle(y),'Emission Strength',.463)
 thread.star(b,gold)
 for i in range(start,len(b.p)):
  x,y,z=b.p[i]
  b.p[i]=(x*1.251,y-.00046,(z-.064)*1.28+.064)
 return smooth(b.done())

def childCoat():
 b=Batch('Her winter coat')
 red=cloth('Red melton',0x9b1821)
 fold=cloth('Wine facing',0x6d1418)
 plaid=cloth('Wool scarf',0x562329)
 cloud(b,red,[(.446,.17,.119,0,.019),(.46,.176,.126,0,.016),
   (.543,.161,.116,0,.012),(.748,.143,.106,0,.012),(.855,.151,.111),
   (.923,.159,.104),(.957,.143,.093),(.982,.102,.074),(1.02,.063,.057)])
 for s in (-1,1):
  path=[(V((s*.013,-.109,.716)),.0036),(V((s*.028,-.112,.83)),.0051),(V((s*.118,-.077,.958)),.0042)]
  tube(b,fold,path,7)
  for j in range(4):
   z=.581+j*.085
   b.cylinder(fold,(s*.048,-.086,z),(s*.048,-.108,z),.013,16)
   b.cylinder(brass,(s*.048,-.107,z),(s*.048,-.11,z),.009,16)
  cloud(b,fold,[(-.008,.041,.092,s*.076,-.016),(.064,.039,.073,s*.076,-.014),
   (.23,.046,.053,s*.076,.006),(.568,.055,.071,s*.067,.004)])
 cloud(b,plaid,[(.963,.081,.082),(.969,.114,.112),(.977,.126,.121),(.996,.127,.125),
       (1.013,.112,.112),(1.022,.124,.12),(1.042,.131,.123),(1.056,.119,.119),
       (1.069,.117,.116),(1.086,.095,.092)])
 for j in range(4):
  pts=[]
  for k in range(52):
   a=k*tau/51;h=.987+.023*j+.011*sin(a*2+j*.718)
   pts.append((V((.118*cos(a),.117*sin(a)-.011,h)),.0071))
  tube(b,fold if j==1 else plaid,pts,8)
 return smooth(b.done()),red

def sleeve(red,upper):
 b=Batch('Small sleeve')
 if upper:rows=[(-.223,.024,.038),(-.206,.046,.051),(-.161,.049,.057),(-.131,.046,.056),(-.094,.048,.055),
    (-.031,.054,.061),(.008,.056,.062),(.021,.046,.055),(.032,.039,.042),(.04,.012,.019)]
 else:rows=[(-.209,.031,.034),(-.195,.038,.042),(-.183,.044,.045),(-.171,.041,.044),(-.167,.037,.041),
    (-.139,.039,.041),(-.109,.041,.044),(-.093,.046,.047),(-.084,.04,.041),(-.032,.045,.056),(-.008,.051,.052),
    (.014,.042,.046),(.028,.019,.027)]
 cloud(b,red,rows,32)
 return smooth(b.done()),.206

def girlPose(t):
 respond=sm(2.258,3.208,t)
 lean=sm(5.603,7.34,t)
 turn=sm(8.344,10.318,t)
 drift=.009*sin(2.693*t)+.005*sin(5.316*t)
 p=V((.436+.019*respond-.017*lean+.013*sin(t*1.69),.577-.049*respond+.041*lean,.004))
 e=Euler((.017+.037*respond-.049*lean,-.022*respond+drift,-.371-.081*turn))
 return p,e

def daughter(car):
 root=mount(empty('June'),car)
 body,red=childCoat()
 mount(body,root)
 head,eyes=june.sculpt();mount(head,root)
 # Her face is turned away from the station lighting, recessed under the
 # hat. The glints in her hair and in the felt carry through the glazing.
 for part in [head]+list(head.children):
  if not part.data:continue
  for m in part.data.materials:
   if m.name.startswith(('June •','Eyelid')):
    bs=principle(m)
    albedo=bs.inputs['Base Color'].links[0].from_socket
    inp(m,mixNode(m,albedo,(.236,.164,.129),1.,'MULTIPLY'),bs,'Base Color')
    setvalue(bs,'Specular IOR Level',.097)
 # A soft wool crown above the curls. Pull the hat down over the brow.
 b=Batch('Midnight knit')
 navy=cloth('Midnight blue',0x192038)
 edge=cloth('Ribbed edge',0x292f44)
 cloud(b,navy,[(.036,.095,.105,0,.072),(.041,.103,.107,0,.067),(.079,.103,.104,0,.066),
     (.099,.099,.101,0,.069),(.134,.084,.083,.002,.077),(.15,.065,.069,.004,.083),
     (.166,.039,.047,.012,.092),(.167,.012,.021,.017,.105)])
 for i in range(96):
  a=i*tau/96
  path=[]
  for z,w in [(.035,.093),(.038,.103),(.045,.107),(.076,.106),(.084,.102),(.086,.098),(.094,.096)]:
   path.append((V((w*sin(a),.067-w*.99*cos(a),z+.004*sin(a*3+.6))),.00338))
  tube(b,edge if i%6==0 else navy,path,6)
 crown=mount(smooth(b.done()),head);crown.location.z=-.011
 b=Batch('Her curls in the light')
 r=random.Random(176)
 shades=[mat('Chestnut',c,.491) for c in (0x29150f,0x532918,0x71391c,0x331512,0x27100a)]
 for s in [-1,1]:
  for i in range(93):
   a=r.uniform(.518,2.738);L=r.uniform(.094,.177);pitch=r.uniform(11.1,21.8)
   radius=r.uniform(.005,.016);u=r.uniform(.421,1.318)
   rootW=r.uniform(.00031,.00278)
   path=[]
   for j in range(28):
    t=j/27
    x=s*(.092*sin(a)+.017*t+radius*cos(pitch*t+u))
    y=.064-.087*cos(a)+radius*sin(pitch*t+u)
    z=.062-L*t
    path.append((V((x,y,z)),max(.000084,rootW*(1.-t**3.6))))
   tube(b,r.choice(shades),path,4)
 mount(smooth(b.done()),head)
 hand=mount(glove(),root);hand.rotation_mode='QUATERNION'
 limbs={}
 for s in (-1,1):
  for up in [True,False]:limbs[s,up]=mountBone(sleeve(red,up),root)
 # The other hand stays tucked against a hip.
 b=Batch('Spare mitten')
 cloud(b,red,[(-.121,.011,.018),(-.107,.026,.036),(-.074,.033,.039),(-.034,.032,.039),(.012,.029,.036)])
 other=mount(smooth(b.done()),root)
 for fr in range(-1,292):
  t=(fr-1)/24
  respond=sm(2.258,3.208,t)
  rise=sm(2.323,3.267,t)
  extend=sm(3.349,4.111,t)
  lean=sm(5.603,7.34,t)
  turn=sm(8.344,10.318,t)
  root.location,root.rotation_euler=girlPose(t)
  key(root,'location','rotation_euler',f=fr)
  head.rotation_euler=Euler((-.163-.117*sm(.911,2.264,t)+.069*respond+.052*lean+.014*sin(t*3.7),
     .063-.191*sm(1.412,2.86,t)+.142*sm(4.469,6.423,t),-.293-.071*extend-.422*turn+.033*sin(3.18*t)),'ZXY')
  head.location=V((0.,.0,1.018))+head.rotation_euler.to_matrix()@V((0,-.076,.141))
  key(head,'location','rotation_euler',f=fr)
  june.blink(eyes,t,fr,[.798,2.51,5.234,7.212])
  w=hermite([(0,.03),(2.23,.034),(2.896,-.192),(3.277,.292),(3.638,-.263),
     (4.105,.322),(4.55,-.217),(4.971,.114),(5.76,-.141),(6.638,-.068),
     (7.213,-.134),(7.916,.108),(8.42,-.104),(8.976,.123),(10.115,-.181),(12.,.07)],t)[0]
  # The arm comes up first. The loose knit continues the arc after the
  # wrist reverses direction and settles at the sound of the door latch.
  a=.118+1.548*rise+.13*extend-.15*lean+.028*sin(t*3.7)
  angle=-1.193+2.321*respond+.174*extend-.119*lean+.031*cos(4.276*t)
  for s in [-1,1]:
   shoulder=V((s*.13,-.004,.931+(.036*rise if s<0 else 0)))
   if s<0:
    room=(rise-lean)*.205
    elbow=shoulder+.206*V((-.168-room,-sin(a),-cos(a))).normalized()
    wrist=elbow+.206*V((.068+.137*respond+.36*w,-cos(angle),sin(angle))).normalized()
    e=Euler((-2.639*(1.-respond)+.057*respond,w+.016*sin(t*6.1),.277+.171*w),'ZXY')
    orient(hand,wrist,e.to_matrix(),fr)
   else:
    elbow=shoulder+V((.051,.014,-.201))
    wrist=elbow+V((-.036,-.093,-.181));other.location=wrist
   setBone(limbs[s,True],shoulder,elbow,fr)
   setBone(limbs[s,False],elbow,wrist,fr)
 return root

def guardian(car):
 # The woman does not wave. She bends at the waist as the girl rises
 # onto her toes, keeping her gloved hand just on the small shoulder.
 rng=random.Random(6438)
 shell=cloth('Forest overcoat',0x25332d)
 wrap=cloth('Burnt sienna',0x723624)
 hat=cloth('Merino',0x22202a)
 glove=cloth('Kid glove',0x46281c,rough=.52,gloss=.068)
 b=Batch('Her guardian')
 cloud(b,shell,[(-.296,.231,.146),(-.265,.231,.147),(-.088,.212,.132),
   (.06,.165,.126),(.182,.141,.121),(.275,.172,.136),(.358,.196,.151),
   (.418,.206,.14),(.451,.194,.12),(.489,.167,.091),(.521,.073,.069)])
 for i in range(6):
  z=.321-.082*i
  b.cylinder(brass,(-.026,-.114,z),(-.026,-.147,z),.009,18)
 cloud(b,wrap,[(.391,.084,.091),(.416,.14,.136),(.45,.162,.157),
       (.476,.159,.158),(.495,.149,.135),(.508,.154,.143),(.531,.156,.153),
       (.548,.143,.131),(.571,.124,.128),(.59,.103,.102)])
 torso=mount(smooth(b.done()),car)
 b=extras.head(Batch('Mother • in profile'),rng,True,False,False,wrap,hat)
 shade=mat('Shadow under her cap',0x623a28,.659)
 setvalue(principle(shade),'Specular IOR Level',.149)
 for j,m in enumerate(b.mats):
  if m.name in ['almond','porcelain','face','tan','cinnamon','walnut']:b.mats[j]=shade
 h=mount(smooth(b.done()),car)
 b=Batch('Waves in her hair')
 shades=[mat('Umber',c,.581)for c in [0x21130d,0x361c0f,0x391f12]]
 for i in range(223):
  a=rng.uniform(.733,2.481)
  r=rng.uniform(.00057,.0041)
  h0=.214+rng.uniform(-.015,.024)
  L=rng.uniform(.134,.303)
  path=[]
  for j in range(22):
   t=j/21
   x=(.092*sin(a)+.009*cos(t*14+i)+.019*t)*(1 if i%5 else -1)
   y=-.105*cos(a)+.009*sin(t*16+i)+.027*t-.063*sm(.117,.895,t)
   path.append((V((x,y,h0-L*t)),.00017+r*(1.-t**3)))
  tube(b,rng.choice(shades),path,4)
 mount(smooth(b.done()),h)
 limbs={}
 for s in [-1,1]:
  for up in [True,False]:
   b=Batch('Guardian • sleeves')
   L=extras.anatomy(b,shell,up,True)
   if not up:
    keep=[i for i,k in enumerate(b.idx) if b.mats[k]==shell]
    b.f=[b.f[i] for i in keep];b.idx=[b.idx[i] for i in keep]
   limbs[s,up]=mountBone((smooth(b.done()),L),car)
 b=Batch('A hand on the coat')
 cloud(b,glove,[(.0,.033,.026),(.017,.039,.023),(.054,.041,.022),(.077,.033,.017)])
 for j in range(4):
  x=(j-1.5)*.0187;d=.011*sin(j*1.871)
  tube(b,glove,[(V((x,0,.049)),.0112),(V((x,-.007,.073)),.0101),
      (V((x,-.022,.098+d)),.00937),(V((x,-.044,.119+d)),.00886),
      (V((x,-.053,.121+d)),.00547)],10,True)
 tube(b,glove,[(V((-.024,0,.026)),.014),(V((-.045,-.019,.043)),.013),
     (V((-.053,-.041,.059)),.009)],8,True)
 hand=mount(smooth(b.done()),car);hand.rotation_mode='QUATERNION'
 for fr in range(-1,292,4):
  t=(fr-1)/24;lean=sm(4.136,6.934,t);look=sm(1.344,3.522,t)
  torso.location=(.892-.034*lean,.875-.073*lean,.919+.004*sin(t*2.53))
  torso.rotation_euler=(.114+.137*lean,.015-.061*lean,-.89-.197*look)
  R=torso.rotation_euler.to_matrix()
  h.location=torso.location+R@V((0,-.037,.503))
  h.rotation_euler=(.398+.114*lean+.076*sin(t*1.78),.099,-1.436-.318*look+.083*lean)
  for obj in [h,torso]:key(obj,'location','rotation_euler',f=fr)
  p,e=girlPose(t)
  for s in [-1,1]:
   shoulder=torso.location+R@V((s*.173,-.019,.414))
   if s==1:
    wrist=p+e.to_matrix()@V((.173,.062,.978+.017*sm(2.07,2.614,t)))
    orient(hand,wrist,e.to_matrix()@Euler((1.491,-.434,-.548)).to_matrix(),fr)
   else:wrist=shoulder+V((-.137,.056,-.566))
   elbow=bend(shoulder,wrist,.318,.294,(.523,-.451,-.671))
   setBone(limbs[s,True],shoulder,elbow,fr)
   setBone(limbs[s,False],elbow,wrist,fr)
