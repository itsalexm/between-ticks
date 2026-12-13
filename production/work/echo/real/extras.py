"""Winter commuters. Coordinates are local meters, initial gaze along -Y."""
from shop import *
from steel import brass,rail,iron,seam,milk
import visages
from visages import ring,grid
from math import asin
palette={}
def fabric(c):
 if c in palette:return palette[c]
 m=mat('Tweed %x'%c,c,.82)
 setvalue(principle(m),'Sheen Weight',.18)
 bump(m,noise(m,216,2,.2),.000288,.31)
 if arg('shot') in ('cast','stairs','lost','door','room','commute','lift','swoop'):
  n=noise(m,68.44,5,.58)
  inp(m,ramp(m,n,.226,.771,tuple(v*.542 for v in lin(c)),tuple(v*1.427 for v in lin(c))),principle(m),'Base Color')
  setvalue(principle(m),'Sheen Roughness',.57)
 palette[c]=m;return m
skinPalette={name:mat(name,c,.52) for name,c in dict(almond=0xbb7d57,face=0xcb8b67,porcelain=0xe1ac92,cinnamon=0x9c6043,walnut=0x693422,tan=0xb0684b,umberhair=0x301c13,chocolate=0x42271a,flax=0xa57949,chestnut=0x542c1c,rosewood=0x66312a,coal=0x201a19,ash=0x887c73,ivory=0xdad3c5).items()}
for c in skinPalette.values():
 setvalue(principle(c),'Subsurface Weight',.025)
 setvalue(principle(c),'Subsurface Scale',.052)
coatbank=[0x24303b,0x30313b,0x46443f,0x3f4841,0x25313d,0x232029,0x1d242a,0x313639,0x665548,0x38262a,0x5a3a31,0x484453,0x322e2d,0x25434a,0x494b46,0x2d2728,0x17171a,0x272727,0x565154,0x774132,0x334150,0x89684c,0x19303e,0x282828,0x4a5543]
scarfbank=[0x876444,0xc39557,0x6d1a16,0x474853,0x4a615b,0xb09382,0xdbc099,0x224346,0x273548,0x494848,0x963127,0x8b5e39,0x7d8277,0xaa8a55,0x36353b]
umbra=mat('Black shoes',0x171516,.34,.23,0,.08)
hide=mat('Leather trim',0x492a1c,.49,.19,0,.14)
screen=mat('Phone',0x91d6ff,.43,.12,1.9)
def stack(b,m,rows,n=14,crinkle=0):
 # [z, transverse radius, depth, optional local center x/y, pleat]
 pts=[]
 for j,row in enumerate(rows):
  z,w,d,x,y,a=(*row,0,0,0)[:6]
  for k,(c,s) in enumerate(ring(n)):
   radius=1+a*cos(k*3.71)+crinkle*(.5*sin(k*16.2-j*.93)+.72*cos(k*2.82+j*1.77))
   pts.append((x+w*radius*c,y+d*radius*s,z+crinkle*.72*d*sin(j*.8-k*3.14)))
 b.emit(pts,grid(n,len(rows)),m)
def egg(b,m,x,y,z,w,d,h,n=12):
 stack(b,m,[(z+h*sin(t),max(.0001,w*cos(t)),max(.0001,d*cos(t)),x,y)for t in [pi*(i/9-.5)for i in range(10)]],n)
def head(b,r,female,child,older,scarf,cap=None):
 skin=r.choice(['almond','porcelain','face','tan','cinnamon','porcelain','face','walnut','porcelain'])
 hair=r.choice(['chestnut','coal','flax','chocolate','coal','umberhair','coal']) if not older else r.choice(['ash','ash','ivory'])
 cast=not child and (not cap or b.name=='Over the stairs') and arg('shot') in ('cast','stairs','lost','door','room','commute','lift','swoop')
 if cast:
  import company
  k,skin,hair,local=company.choose(r,female,older)
  origin=len(b.p)
 visages.sculpt(b,skinPalette,skin,hair,female,child,older,r)
 if cast:company.map_skin(b,origin,k,local)
 stack(b,skinPalette[skin],[(-.061,.061,.061),(.007,.057,.064),(.069,.057,.068,0,.004),(.107,.054,.061)])
 h=skinPalette[hair]
 wool=None;lng=0.
 if female:
  lng=r.random()
  if lng<.48:
   egg(b,h,0,.097,.13,.091,.059,.109)
   egg(b,h,.02,.136,.105,.069,.04,.063)
  else:
   for s in (-1,1):
    x=s*.078
    stack(b,h,[(-.05,.031,.043,x,-.019),(.002,.043,.081,x,.018),(.087,.043,.076,x,.018),(.172,.029,.078,x,.012),(.231,.021,.063,x*.86,.008),(.26,.017,.031,x*.71,.012)],15,.13)
   egg(b,h,0,.06,.06,.101,.059,.16)
 elif not older and r.random()<.22:
  stack(b,h,[(.059,.034,.023,0,-.087),(.08,.058,.03,0,-.085),(.086,.062,.033,0,-.071),(.101,.075,.031,0,-.052)],18,.059)
 if cap or r.random()<.49:
  np=len(b.p)
  m=cap or r.choice([scarf,fabric(r.choice(coatbank))]);wool=m
  stack(b,m,[(.163,.096,.114,0,-.004),(.201,.098,.124),(.24,.096,.114,0,.009),(.276,.082,.085,0,.017),(.303,.056,.065,0,.029),(.319,.011,.018,0,.042)],22,.037)
  stack(b,m,[(.158,.09,.109),(.164,.104,.126),(.187,.106,.128),(.219,.101,.127),(.222,.095,.123)],34,.027)
  if child or female and r.random()<.37:egg(b,m,0,.051,.337,.046,.045,.049)
  b.p[np:]=[(x*1.034,y*1.032,z+.027) for x,y,z in b.p[np:]]
 elif older or r.random()<.15:
  for j in (-1,1):
   for k in range(12):
    def pt(a):return (.037*j+.027*cos(a),-.115+.011*abs(cos(a)+j),.161+.017*sin(a))
    b.cylinder(umbra,pt(k*tau/12),pt((k+1)*tau/12),.0017,5)
   b.cylinder(umbra,(j*.065,-.09,.168),(j*.082,.001,.167),.002,5)
  b.cylinder(umbra,(-.009,-.117,.164),(.009,-.117,.164),.002)
 if cast:company.locks(b,hair,h,local,female,lng,wool)
 return b
def cutcoat(b,r,m,w,scarf,female,action,puffed=False):
 belt=r.random()<.34;hip=.181 if female else .179
 base=-.122 if action in ['walk','rush','seat'] else r.choice([-.097,-.188,-.281,-.34])
 a=.176 if not female else .142
 if puffed:
  rows=[(base,.181,.16),(base+.01,.2,.17)]
  for i in range(6):
   z=lerp(base,.465,i/6);h=(.465-base)/6
   rows.extend([(z+.037,.211,.185),(z+.077,.203,.166),(z+h-.005,.182,.159)])
  rows.extend([(.496,.195,.143),(.542,.12,.105),(.55,.074,.07)])
 else:
  rows=[(base,hip*1.157,.161,0,0,.05),(base+.022,hip*1.15,.159,0,0,.04),(-.08,hip*1.14,.156,0,.006,.024),(0,hip*1.12,.149,0,.009,.018),(.096,a,.134,0,0,.02),(.136,a*.95,.111),(.189,a,.123),(.274,a*1.13,.14,0,-.012),(.371,.208*w,.161,0,-.017),(.43,.209*w,.142,0,-.018),(.467,.207*w,.13,0,-.011),(.50,.175*w,.104,0,-.014),(.532,.117,.082,0,-.013),(.565,.068,.061)]
 stack(b,m,rows,22,.026)
 trim=r.choice([hide,umbra,m])
 if belt:
  stack(b,trim,[(.102,a*1.052,.136),(.137,a*1.026,.132)],20)
  b.box(brass,.016,-.134,.117,.045,.009,.027)
 for s in (-1,1):
  b.quad(trim,(.022*s,-.186,.302),(.129*s,-.138,.46),(.068*s,-.118,.522),(-.013*s,-.176,.31))
  for i in range(4):
   z=i*.074+.034
   b.cylinder(brass if i==3 else trim,(s*.047,-.116,z),(s*.047,-.156,z),.009,10)
  b.cylinder(trim,(s*.094,-.117,-.059),(s*.169,-.061,.063),.009)
 stack(b,scarf,[(.412,.103,.147,0,-.037),(.435,.161,.174,0,-.032),(.49,.142,.149,0,-.018),(.522,.14,.142,0,.002),(.549,.121,.113,0,-.016),(.561,.102,.093)],21,.072)
 if r.random()<.57:
  stack(b,scarf,[(.077,.05,.016,.083,-.152),(.155,.056,.019,.074,-.161),(.355,.055,.024,.061,-.18),(.429,.056,.013,.036,-.17),(.495,.078,.019,0,-.169)],14,.088)
 if action=='walk' and r.random()<.51:
  stack(b,trim,[(.041,.121,.052,0,.206),(.078,.174,.078,0,.2),(.341,.16,.096,0,.19),(.409,.127,.053,0,.175)],14,.088)
  for s in (-1,1):
   b.cylinder(trim,(s*.126,.147,.378),(s*.139,-.01,.487),.032)
   b.cylinder(trim,(s*.139,-.01,.487),(s*.157,-.124,.412),.024)
 return b

def anatomy(b,m,upper,arm):
 # Profile from joint 0 to -1 in z, preserving real shoulder / elbow shapes
 L=(.318 if upper else .294) if arm else (.451 if upper else .442)
 if arm and upper:rows=[(-.166,.049,.054),(-.109,.07,.081),(-.02,.077,.091),(.103,.077,.092),(.22,.082,.083),(.36,.072,.076),(.53,.073,.082),(.64,.061,.071),(.69,.069,.076),(.776,.064,.07),(.828,.076,.075),(.9,.061,.07),(1.02,.065,.067),(1.12,.033,.04)]
 elif arm:rows=[(-.145,.034,.041),(-.019,.06,.064),(.08,.064,.069),(.24,.063,.066),(.42,.055,.059),(.73,.046,.054),(.81,.052,.058),(.88,.044,.047),(.9,.051,.05),(.98,.049,.051),(1,.042,.042)]
 elif upper:rows=[(-.07,.067,.074),(.01,.091,.118),(.137,.103,.119),(.22,.091,.104),(.45,.082,.089),(.56,.084,.089),(.74,.071,.078),(.91,.069,.069),(.96,.074,.084),(1.04,.069,.072),(1.11,.033,.046)]
 else:rows=[(-.14,.036,.051),(.01,.068,.077),(.121,.066,.073),(.23,.071,.078),(.38,.073,.077),(.51,.064,.067),(.73,.057,.061),(.79,.07,.065),(.84,.061,.065),(.89,.065,.069),(.93,.067,.063),(.988,.056,.044)]
 stack(b,m,[(-z*L,w,d) for z,w,d in reversed(rows)],12,.063)
 if arm and not upper:
  stack(b,umbra,[(-.424,.022,.024),(-.405,.028,.048),(-.366,.033,.047),(-.337,.028,.034),(-.301,.03,.031),(-.272,.03,.031)])
  egg(b,umbra,.009,-.039,-.364,.021,.017,.033)
 return L
def boot(b,m):
 stack(b,umbra,[(-.082,.05,.119,0,-.052),(-.072,.057,.135,0,-.054),(-.052,.058,.134,0,-.054)],15)
 stack(b,m,[(-.054,.057,.134,0,-.054),(-.031,.058,.133,0,-.05),(-.014,.058,.118,0,-.043),(-.004,.053,.082,0,-.011),(.037,.054,.064,0,.001),(.1,.048,.061)],15,.017)
 for i in range(4):b.cylinder(hide,(-.029,-.1+i*.009,-.009+i*.007),(.029,-.1+i*.009,-.009+i*.007),.0028)
 return b
def smoothmove(a,b,t):return lerp(a,b,sm(0,1,t))
def setBone(info,p,q,fr):
 ob,L=info;vec=q-p;l=vec.length
 ob.rotation_euler=Euler((atan2(vec.y,-vec.z),-asin(min(.999,max(-.999,vec.x/l))),0),'YXZ')
 ob.location=p;ob.scale[2]=l/L
 key(ob,'location','rotation_euler','scale',f=fr)
def bend(p,q,L0,L1,aux):
 v=q-p;d=v.length;a=(L0*L0+d*d-L1*L1)/(2*d);u=v/d
 return p+u*a+(V(aux)-u*u.dot(V(aux))).normalized()*sqrt(max(.00032,L0*L0-a*a))
def makeExtra(x,y,z,angle=1.57,kind='wait',timer=6,gender=None,seed=0,scale=1,coat=None,scarf=None,baggage=None,turn=None,parent=None,metro=False,speed=None,ride=None,phase0=None):
 r=random.Random(str([x,y,z,angle,seed]));f=r.random()<.51 if gender is None else gender=='woman'
 child=scale<.85
 w=r.uniform(.91,1.01) if f else r.uniform(.94,1.09)
 moving=kind in ('walk','rush')
 sitting=kind=='seat'
 onphone=kind=='phone'
 bag=(not child and kind in ('walk','wait') and r.random()<.34) if baggage is None else baggage
 h=scale*(r.uniform(.915,1.01) if f else r.uniform(.962,1.067))
 m=fabric(coat or r.choice(coatbank));pant=fabric(r.choice([0x313032,0x202324,0x313a45,0x554c42,0x454748,0x1d2029,0x373331]))
 wrap=fabric(scarf or r.choice(scarfbank))
 base=empty('Travellers • '+kind);base.scale=(h,h,h)
 if parent:mount(base,parent)
 def part(b):
  return mount(smooth(b.done()),base)
 headObj=part(head(Batch('Passenger'),r,f,child,r.random()<.18,wrap))
 body=part(cutcoat(Batch('Overcoat'),r,m,w,wrap,f,kind,r.random()<.205))
 natural=arg('shot') in ('cast','lost','stairs','door','room','commute','lift','swoop')
 if natural:
  import company
  folds=company.undercoat(body) if moving else None
 feet={};arms={};legs={}
 shoe=r.choice([umbra,umbra,hide])
 for s in (-1,1):
  feet[s]=part(boot(Batch('Shoe'),shoe));feet[s].rotation_mode='XYZ'
  for arm in (False,True):
   bones=[]
   for upper in (True,False):
    b=Batch('Sleeve' if arm else 'Trousers')
    l=anatomy(b,m if arm else pant,upper,arm)
    ob=part(b);ob.rotation_mode='YXZ';bones.append((ob,l))
   (arms if arm else legs)[s]=bones
 if onphone:
  phone=mount(box(umbra,.007,-.294,1.201,.081,.009,.164,.004),base);phone.rotation_euler.x=radians(-27)
  mount(box(screen,0,.005,0,.071,.002,.142),phone)
 if bag:
  b=Batch('Luggage');leather=r.choice([hide,umbra,fabric(0x403532),fabric(0x39353c),fabric(0x49312c)])
  b.box(leather,0,0,.283,.249,.394,.489)
  for k in range(9):b.box(hide,.122,.04*(k-4),.27,.016,.018,.404)
  for s in [-1,1]:
   b.cylinder(rail,(-.074,.069*s,.504),(-.074,.069*s,.848),.009)
   b.cylinder(umbra,(-.074,-.081,.844),(-.074,.081,.844),.014)
   for q in [-1,1]:b.cylinder(umbra,(.076*s,.157*q,.04),(.104*s,.157*q,.04),.04,12)
  luggage=mount(b.done(.009),base)
 if turn==None:turn=(r.uniform(.37,4.64),r.uniform(-.713,.713))
 offset=r.uniform(-1.14,1.14);yaw=r.uniform(-.3,.3)
 pace=(speed or (r.uniform(1,1.41) if kind=='walk' else 1.72)) if moving else 0
 step=r.uniform(.575,.711)*h
 period=2*step/max(.001,pace)
 start=phase0 if phase0!=None else r.random()
 duration=round(timer*24)
 hop=4 if moving else 11
 for fr in range(-1,duration+hop+1,hop):
  t=(fr-1)/24
  u=(t/period+start)%1;theta=tau*u;sin1=sin(theta);cos1=cos(theta)
  k=t+offset
  zz=.964+.003*sin(3.3*k);dx=.017*sin(k*1.94);dy=.0
  if moving:
   zz=.904-.026*cos(2*theta+.5)
   dx=.028*sin1
  if sitting:zz=.513;dy=.072
  base.location=(x+sin(angle)*pace*t,y-cos(angle)*pace*t,z)
  base.rotation_euler.z=angle
  if ride:ride(base,t)
  key(base,'location','rotation_euler',f=fr)
  breathe=.008*cos(3.021*k)
  bow=.088 if onphone else .086 if moving else .023
  body.location=(dx,dy,zz+breathe*.17);body.rotation_euler=(bow+.018*sin(2.51*k),.024*cos(2.38*k),(.094*cos1 if moving else .03*cos(k*2.1)))
  key(body,'location','rotation_euler',f=fr)
  neck=body.location+body.rotation_euler.to_matrix()@V((0,-.011,.512))
  headObj.location=neck
  glance=sm(turn[0],turn[0]+.66,t)
  headObj.rotation_euler=(lerp(.462 if onphone else .053,-.032,glance)+.036*cos(3.51*k),.032*sin(k*2.45),yaw+turn[1]*glance+.047*sin(2.01*k))
  if natural and not moving and not sitting:
   company.relax(body,headObj,onphone,t,seed)
   key(body,'rotation_euler',f=fr)
  if child:headObj.scale=(1.123,1.116,1.127)
  key(headObj,'location','rotation_euler',f=fr)
  if onphone:
   phone.location.z=zz+.297+breathe
   key(phone,'location',f=fr)
  for s in (-1,1):
   hip=body.location+V((.093*s,.002,0))
   if moving:
    ph=(u+.5*(s<0))%1
    # The contact foot stays planted in world space through the entire support phase.
    lift=sm(.51,.98,ph)
    yy=(ph-.25-lift)*step*2/h
    ankle=V((.093*s,yy,.082+.121*max(0,sin(pi*sat((ph-.47)/.53)))**1.48))
    pitch=-.39*sm(.49,.644,ph)*(1-sm(.676,.827,ph))+.117*sm(.842,.967,ph)*(1-sm(.967,1,ph))
   elif sitting:
    ankle=V((.139*s,-.381+.052*s,.082));pitch=0.
   else:
    ankle=V((.113*s,.073*s,.082));pitch=0.
   feet[s].location=ankle;feet[s].rotation_euler=(pitch,0,.074*s)
   key(feet[s],'location','rotation_euler',f=fr)
   thigh,calf=legs[s]
   knee=bend(hip,ankle,.451,.442,(.11*s,-1,0))
   if natural and moving:
    motion=body.rotation_euler.to_matrix().transposed()@(knee-hip)
    folds[s].value=.123+.877*sm(-.044,.843,atan2(-motion.y,-motion.z))
    key(folds[s],'value',f=fr)
   setBone(thigh,hip,knee,fr);setBone(calf,knee,ankle,fr)
   shoulder=body.location+body.rotation_euler.to_matrix()@V((.185*w*s,-.012,.442))
   if s>0 and bag:
    luggage.location=(.353,.123+.013*sin(k*4.16),0)
    key(luggage,'location',f=fr)
    wrist=V((.291,.124,.932))
   elif onphone:
    wrist=V((s*.081,-.242+.028*s,zz+.205+breathe))
   elif sitting:
    wrist=V((s*.126,-.257,zz+.113+breathe))
   elif moving:
    swing=.192*cos1*s
    wrist=V((s*(.224+.037*sin1),swing-.055,zz-.164+.063*cos1*cos1))
   else:
    wrist=V((s*.213,-.136+.042*s+.009*sin(k*2.43),zz-.153+.013*cos(k*3.1)))
   upper,lower=arms[s];elbow=bend(shoulder,wrist,.318,.294,(.41*s,.01,-1) if onphone or sitting else (.35*s,1,-.25))
   if natural:
    if s>0 and bag:
     hand=luggage.location+V((-.074,.008,.846))
     elbow=bend(shoulder,hand,.318,.364,(.62,-.853,-.242))
     wrist=elbow+(hand-elbow)*(.294/.364)
    elif onphone:
     hand=phone.location+V((s*.052,.002,-.016+.014*s+.004*sin(4.813*k)))
     elbow=bend(shoulder,hand,.318,.364,(.289*s,-.069,-1))
     wrist=elbow+(hand-elbow)*(.294/.364)
    elif moving:
     wrist=V((s*(.244+.014*sin1),.171*cos1*s-.097,zz-.143+.04*cos1*cos1))
     elbow=bend(shoulder,wrist,.318,.294,(.213*s,1,-.27))
    elif not sitting:
     wrist+=V((.034*s,.044*sin(phase0 if phase0 else seed*3.961),.006*sin(3.41*k)))
     elbow=bend(shoulder,wrist,.318,.294,(.23*s,.81,-.18))
   setBone(upper,shoulder,elbow,fr);setBone(lower,elbow,wrist,fr)
 return base
