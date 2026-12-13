"""A run down twenty-four steps, and a separate held performance on level ground.

The returned root is fixed and movable by the caller. All positions are in metres.
The caller supplies a head with its origin halfway between the eyes, looking -Y.
"""
from shop import *
from extras import stack,egg,bend,setBone
from steel import brass,seam,rail
from thread import cloth,tube,hermite
from math import floor,ceil,asin

TREAD=.32
RISE=.166
LAND=4.467
def touchdown(i):
 if i<19:return (LAND*i/18+.042*sin(pi*i/18)+.007*sin(i*pi*4/9))
 return LAND+.307*(i-18)+.0051*sin((i-18)*1.42)
def tick(t):
 i=floor(t/.25)
 while touchdown(i)>t:i-=1
 while touchdown(i+1)<=t:i+=1
 return i,(t-touchdown(i))/(touchdown(i+1)-touchdown(i))
def step(i):
 return min(24,max(18-i,0))*RISE
def ankleY(i):
 if i<-6:return TREAD*23.5+.049+(-6-i)*.421
 if i<=18:return TREAD*(18-i-.5)+.049+.0032*sin(i*3.11)
 return -.111-(i-18)*.714+.013*sin(i*2.7)
def pelvisY(i):
 return ankleY(i)+(.124+.021*sm(16,18,i) if i<19 else .165)
def cubic(fn,i,u):
 a,b,c,d=[fn(j) for j in range(i-1,i+3)]
 return b+u*.5*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
def lane(i):
 return .061*sin(i*.382-.344)+.028*cos(i*.756+.11)
def locomotion(t):
 """Contact-based trajectory. A stance toe is fixed under a rolling heel."""
 i,u=tick(t)
 stride=i+u
 a=pi*stride
 final=sm(17.32,19.4,stride)
 # Ease off the descending pitch of the stairs as the first boot takes the landing.
 y=cubic(pelvisY,i,u)+.0043*sin(2*a+.252)
 h=lerp(step(i),step(i+1),u)
 z=h+.955-.032*sin(2*a)-.004*cos(2*a-.081)+.004*cos(2.83*t)
 # His knees take the impact on the flat. Shorter vertical travel here
 # lets him pick up the doors with his eyes as he accelerates towards them.
 z+=final*(.013*cos(2*a+1.17)+.025*sin(2*a)-.033)
 x=lane(stride)+.022*sin(a+.287)+.004*cos(2*a)
 pelvis=V((x,y,z))
 poses={}
 for s in (-1,1):
  k=i if (-1 if i%2 else 1)==s else i-1
  p=stride-k
  ground=sm(16,18,k)
  # The boot makes toe contact, settles flat, then peels away. Keep the
  # heel up until it passes the riser, before dropping onto the next tread.
  pitch=(.096-.096*ground)*(1-sm(.01,.186,p))
  pitch+=lerp(.667,.848,ground)*sm(.42,1.01,p)*(1-sm(1.166,1.883,p))
  pitch+=(.096-.096*sm(16,18,k+2))*sm(1.816,2,p)
  travel=sm(.746,lerp(1.738,1.96,ground),p)
  z0,z1,z2=step(k),step(k+1),step(k+2)
  pivotz=z0+(z1-z0)*sm(1.066,1.582,p)+(z2-z1)*sm(1.536,1.987,p)
  arc=max(0,sin(pi*sat((p-.696)/1.304)))**1.48
  pivotz+=(.069+.081*ground)*arc
  yaw=s*(.049+.026*cos(k*2.3)+.05*arc)
  pivoty=lerp(ankleY(k),ankleY(k+2),travel)-.186
  fwd=.186*cos(pitch)-.082*sin(pitch)
  footy=pivoty+fwd*cos(yaw)
  footz=pivotz+.186*sin(pitch)+.082*cos(pitch)+.001
  footx=lerp(lane(k),lane(k+2),travel)+s*(.084+.021*arc+.008*sin(k*3.93))
  poses[s]=(V((footx,footy,footz)),pitch,yaw)
 return pelvis,poses,a,final

def pause(t):
 # One last step on the flat platform. His momentum carries him a little
 # past his support foot, and his weight gradually settles back.
 slow=1-sm(-.055,.771,t)
 release=sm(1.73,3.71,t)
 drift=sm(4.4,6.23,t)
 x=-.062*(1-sm(0,.34,t))+.062*sm(.18,.816,t)-.047*release-.052*drift
 y=.302*slow-.038*sm(.27,.71,t)+.061*sm(.758,1.59,t)+.014*sin(2.587*t)
 z=.972-.039*exp(-((t-.366)/.211)**2)-.015*release-.012*slow+.006*sin(t*4.12)
 poses={}
 for s in (-1,1):
  if s>0:
   v=sm(-.168,.383,t)
   p=.257*(1-sm(.041,.275,t))
   q=(.118+.023*sin(pi*v),lerp(.523,-.163,v),.083+.107*sin(pi*v)+.18*sin(p))
  else:
   v=sm(.337,.784,t)
   p=.131*sin(pi*v)
   q=(-.117,.138-.052*v,.083+.042*sin(pi*v))
  poses[s]=(V(q),p,s*.117)
 return V((x,y,z)),poses,slow,release

def line(batch,m,path,w=.0016,n=6):
 tube(batch,m,[(V(p),w) for p in path],n,True)
def band(b,m,path,width,direction=(1,0,0)):
 pts=[]
 for j,p in enumerate(path):
  p=V(p)
  d=(V(path[min(len(path)-1,j+1)])-V(path[max(0,j-1)])).normalized()
  edge=(V(direction)-d*d.dot(V(direction))).normalized()
  normal=d.cross(edge)
  pts.extend(p+edge*(width*c)+normal*t for c,t in [(-.5,-.003),(.5,-.003),(.5,.003),(-.5,.003)])
 faces=[]
 for i in range(len(path)-1):
  for k in range(4):
   a=i*4+k;q=i*4+(k+1)%4
   faces.append((a,q,q+4,a+4))
 b.emit(pts,faces,m)

def morph(obj,name):
 k=obj.shape_key_add(name=name,from_mix=False)
 k.slider_min=-2.
 k.slider_max=2.
 return k
def weight(k,v,frame):
 k.value=v
 key(k,'value',f=frame)
def dense(rows,span):
 for a,b in zip(rows,rows[1:]):
  n=max(1,ceil((b[0]-a[0])/span))
  for i in range(n):
   z=lerp(a[0],b[0],i/n)
   yield (z,*hermite(rows,z))
 yield rows[-1]
def pinch(u):
 # A narrow trough next to a much rounder, shallower fold.
 return .62*exp(-((u-1.53)/1.413)**2)-exp(-u*u)+.239*exp(-((u+1.66)/1.33)**2)

class Cut:
 def __init__(self,moving=False):
  # The station desk uses the same cut in a static pose.
  self.moving=moving
  self.caps={}
  self.fold={}
  self.open={}
  self.wool=cloth('Navy melton',0x19223b,rough=.77)
  self.edge=cloth('Peacoat • raised facing',0x212b48,rough=.71)
  self.trim=cloth('Indigo binding',0x101729,rough=.78)
  self.stitch=cloth('Blue stitch',0x364265,rough=.77)
  self.knit=cloth('Charcoal lambswool',0x28282e,rough=.84)
  self.trouser=cloth('Graphite flannel',0x303238,rough=.716)
  self.skin=aged('Neck',0xa86b49,.573,.016,9.32,.000146,.027)
  self.strap=aged('Saddle leather',0x593220,.448 if moving else .347,.046,3,.00057,.169)
  self.glove=aged('Soft brown leather',0x301f19,.496 if moving else .423,.046,4,.00052,.178)
  self.heel=mat('Boot heel',0x181616,.52,.085)
  self.polish=aged('Chestnut calfskin',0x402619,.32,.088,2,.00041,.319)
  self.welt=mat('Leather welt',0x77482a,.49,.131)
  self.thread=mat('Saddle stitch',0xb48350,.53)
  self.horn=mat('Polished horn',0x301e18,.33,.218,0,.211)
 def coat(self):
  b=Batch('Storm flap • wool jacket')
  # The longer back of the jacket falls away from his stride.
  profile=[(-.092,.202,.162,0,.012,.031),(-.076,.207,.161,0,.01,.021),(-.014,.207,.149,0,.007,.029),(.052,.201,.137,0,.007,.031),(.107,.184,.127,0,.001,.028),(.123,.178,.121,0,-.004,.023),(.159,.183,.131,0,-.002,.022),(.232,.189,.14,0,-.008,.017),(.302,.206,.158,0,-.013,.014),(.369,.213,.159,0,-.019,.011),(.417,.224,.147,0,-.013,.014),(.461,.226,.128,0,-.009,.012),(.489,.211,.111,0,.001,.009),(.506,.178,.097,0,-.004),(.523,.136,.089,0,.008),(.544,.089,.071)]
  rings=52
  if self.moving:
   # The yoke is a single shallow arc from the neck out to the sleeve head.
   # Cut it over the cap; the visible join is the seam of a tailored coat.
   profile=profile[:9]+[(.368,.217,.163,0,-.016),(.408,.232,.153,0,-.014),(.442,.247,.14,0,-.011),(.463,.246,.132,0,-.009),(.483,.228,.122,0,-.008),(.497,.203,.113,0,-.005),(.511,.168,.101,0,-.003),(.528,.128,.088,0,.003),(.545,.089,.071)]
   profile=list(dense([(*row,0,0)[:5]for row in profile],.012))
   rings=88
  stack(b,self.wool,profile,rings,.004 if self.moving else .013)
  for i,(x,y,z) in enumerate(b.p):
   a=(i%rings)*tau/rings
   if z<.168:
    t=sm(.168,-.058,z)
    u=sm(.164,.023,z)
    # Square cut lower fronts with a slight bell at the back.
    px=.219*cos(a)/max(.004,abs(cos(a)))**.384
    py=.179*sin(a)/max(.004,abs(sin(a)))**.449
    x,y,z=(lerp(x*1.085,px,t),lerp(y,py,u),z-.052*t-.038*t*sm(-.066,.123,y)+.009*t*sin(6*a))
   if self.moving:
    # Broad creases converge under the arm and at the waist. Fine folds
    # stop at the facing and along the closely fitted line of the buttons.
    side=sm(.049,.194,abs(x))
    creases=.0056*pinch((z-.178+.38*x-.119*y)/.019)
    creases+=.0036*pinch((z-.133-.327*x+.29*y)/.013)
    creases+=.0062*pinch((z-.206-.479*abs(x)+.054*x-.26*y)/.02)
    creases+=.0031*pinch((z-.338+.066*x+.163*y)/.013)
    creases+=.0051*sin(a*11+1.2*sin(4*a)+z*7)*sm(.178,-.106,z)
    pull=(side*.83+.17)*creases
    x+=pull*cos(a)
    y+=pull*sin(a)
    y+=.009*sm(.296,.374,z)*sm(.125,.045,abs(x))*sm(-.047,-.124,y)
   b.p[i]=(x,y,z)
  # Dark sweater beneath the opening of the coat.
  if self.moving:
   # Continuous chest, no second fabric surface to poke through the V as
   # the lapels follow his shoulders.
   b.mats.append(self.knit)
   for j,f in enumerate(b.f):
    x,y,z=b.p[f[0]]
    if y<-.035 and z>.271 and abs(x)<.03+.073*sm(.259,.512,z):
     b.idx[j]=len(b.mats)-1
   stack(b,self.knit,[(.507,.076,.078,0,-.011),(.532,.086,.088,0,-.022),(.559,.081,.082,0,-.024),(.566,.073,.078,0,-.023)],40,.012)
  else:
   stack(b,self.knit,[(.346,.069,.047,0,-.126),(.429,.087,.049,0,-.116),(.47,.089,.041,0,-.102),(.503,.087,.088,0,-.026),(.534,.086,.088,0,-.022),(.559,.081,.082,0,-.024),(.566,.073,.078,0,-.023)],40,.018)
  for k in range(57):
   a=k*tau/57
   line(b,self.knit,[(.086*cos(a),-.022+.087*sin(a),.508),(.087*cos(a),-.022+.088*sin(a),.533),(.08*cos(a),-.023+.082*sin(a),.562)],.00263)
  # Soft ribbed collar gathered into folds where the head turns.
  stack(b,self.knit,[(.517,.084,.084,0,-.023),(.543,.093,.096,.002,-.024),(.555,.098,.092,.003,-.022),(.56,.092,.087,.002,-.021),(.572,.084,.084,0,-.022),(.578,.088,.085,0,-.024),(.588,.085,.083,.002,-.025),(.595,.082,.082,.003,-.021),(.599,.077,.076,.003,-.021),(.602,.068,.066,0,-.02)],67,.029)
  for k in range(91):
   a=k*tau/91
   points=[]
   for i,(h,w) in enumerate([(.521,.086),(.543,.093),(.552,.099),(.56,.093),(.572,.085),(.578,.088),(.589,.087),(.594,.082),(.599,.077),(.602,.072),(.595,.067)]):
    q=a+.017*sin(2*i+a*9)+.024*sin(5*a+.47*i)
    points.append((.001+w*cos(q),-.023+.98*w*sin(q),h+.003*sin(7*q+.18*i)+.001*cos(11*q+.223*i)))
   line(b,self.knit,points,.00223,5)
  # Turned collar with two folded lapels, outside stitch and zipper track.
  buttons=[]
  for s in (-1,1):
   low=[(.005,-.185,.265),(.087,-.171,.329),(.167,-.13,.457),(.107,-.151,.468),(.141,-.133,.511),(.118,-.08,.558),(.082,-.116,.548),(.06,-.153,.455),(.013,-.182,.328)]
   pts=[(x*s,y,z) for x,y,z in low]
   center=V((.081*s,-.185,.417))
   for j in range(len(pts)):
    b.emit([center,pts[j],pts[(j+1)%len(pts)]],[(0,1,2)],self.edge)
   line(b,self.trim,pts+[pts[0]],.0041,8)
   line(b,self.stitch,[(s*x*.976,y-.004,z-.003) for x,y,z in low[1:6]],.00131)
   if s>0:
    line(b,brass,[(x,y-.006,z) for x,y,z in low[2:6]],.00188)
    b.box(brass,.138,-.139,.508,.014,.006,.021)
   collar=[(s*.128,-.118,.524),(s*.113,-.083,.55),(s*.105,-.024,.562),(s*.108,.037,.568),(s*.064,.082,.571),(0,.087,.572)]
   band(b,self.wool,collar,.086,(0,0,1))
   line(b,self.trim,[(x,y,z+.038) for x,y,z in collar],.00437)
   # Diagonal welt pockets, with a lip that casts a shadow.
   line(b,self.trim,[(s*.122,-.178,-.046),(s*.16,-.148,.009),(s*.187,-.086,.079)],.0134)
   line(b,self.edge,[(s*.123,-.18,-.043),(s*.159,-.154,.013),(s*.187,-.09,.081)],.0088)
   spacing=[(.037,.174),(.154,.126),(.261,.151),(.358,.176)] if self.moving else [(-.046,.18),(.048,.179),(.154,.133),(.261,.156),(.358,.176)]
   for z,depth in spacing:
    x=.077*s
    first=len(b.p)
    b.cylinder(self.trim,(x,-depth+.029,z),(x,-depth-.003,z),.017,18)
    b.cylinder(brass,(x,-depth-.003,z),(x,-depth-.007,z),.014,20)
    b.cylinder(self.horn,(x,-depth-.007,z),(x,-depth-.009,z),.0084,12)
    buttons.append((first,len(b.p),x,-depth,z))
  line(b,self.trim,[(.015,-.18,-.139),(.014,-.18,-.063),(.012,-.18,.03),(.018,-.148,.127),(.016,-.155,.21),(.018,-.176,.302)],.0048)
  # A broad weathered strap comes over the right shoulder and crosses the chest.
  path=[(.192,-.102,.154),(.124,-.15,.192),(.061,-.184,.242),(-.004,-.201,.313),(-.078,-.192,.398),(-.123,-.161,.458),(-.151,-.084,.506),(-.148,-.013,.528),(-.124,.071,.502),(-.079,.128,.416),(.012,.166,.317),(.118,.151,.228),(.195,.173,.207)]
  if self.moving:
   path[5:9]=[(-.113,-.177,.442),(-.129,-.151,.467),(-.141,-.119,.484),(-.148,-.084,.502),(-.15,-.043,.515),(-.148,-.013,.521),(-.143,.021,.519),(-.124,.071,.502)]
  self.anchors={-1:V(path[0]),1:V(path[-1])}
  band(b,self.strap,path,.046)
  for d in (-.018,.018):line(b,self.welt,[(x+d,y-.002,z) for x,y,z in path[:-3]],.00141)
  b.box(brass,-.081,-.198,.407,.049,.008,.024)
  b.box(self.glove,-.081,-.203,.408,.035,.005,.014)
  jacket=smooth(b.done())
  # Five drape shapes on each half of the coat. With each knee lift the
  # lower edge is carried up and out rather than passing through the thigh.
  base=jacket.shape_key_add(name='Rest')
  self.hems={}
  verts=[(j,tuple(v.co)) for j,v in enumerate(base.data) if v.co.z<.18]
  buttonMap={j:(x,y,z) for k,l,x,y,z in buttons for j in range(k,l)} if self.moving else {}
  for s in (-1,1):
   for n in range(1,6):
    a=.341*n
    pose=jacket.shape_key_add(name='Drape %s %s'%(s,n),from_mix=False)
    self.hems[s,n]=pose
    for j,(x,y,z) in verts:
     bx,by,bz=buttonMap.get(j,(x,y,z))
     side=sm(-.12,.086,s*bx)
     front=sm(.074,-.13,by)
     waist=sm(.164,-.118,bz)
     roll=.678*a*waist
     hem=.031+.013*a
     wy=cos(roll)*y+sin(roll)*(z-.062)-hem*sin(a)*waist
     wz=cos(roll)*(z-.062)-sin(roll)*y+.062
     pose.data[j].co=(x+.004*s*waist*side*sin(a),lerp(y,wy,front*side),lerp(z,wz,front*side))
  if self.moving:
   # Keep the lapels, buckle, shirt and strap attached as the two clavicles
   # roll forward independently. The center of the collar stays on the neck.
   self.drops={}
   self.sweeps={}
   for s in (-1,1):
    down=self.drops[s]=morph(jacket,'Shoulder %s • release'%s)
    fwd=self.sweeps[s]=morph(jacket,'Shoulder %s • reach'%s)
    for j,v in enumerate(base.data):
     x,y,z=v.co
     k=sm(.062,.195,s*x)*sm(.208,.445,z)*sm(.574,.498,z)
     if k>0:
      down.data[j].co=v.co+V((s*.005*k,0,-.05*k))
      fwd.data[j].co=v.co+V((0,-.04*k,0))
   self.breathe=morph(jacket,'Wool • drawn breath')
   self.wake=[morph(jacket,'Wool • follow-through %s'%p)for p in (0,1)]
   for j,v in enumerate(base.data):
    x,y,z=v.co
    ribs=sm(.129,.367,z)*sm(.532,.414,z)
    front=sm(.113,-.12,y)
    if ribs>0:self.breathe.data[j].co=v.co+V((.016*x,-.008*front,.0035*front))*ribs
    if z>=.424:continue
    tail=sm(.103,-.154,z)
    flank=sm(.095,.184,abs(x))
    for phase,m in enumerate(self.wake):
     # Phase lag travels down the wool with each step. The heavier
     # double-breasted panel bends less than the back and side vents.
     q=phase*pi*.5
     wave=sin(q+z*16.14+3.2*x+2.3*y)
     seam=sin(q+z*44.31+8.7*abs(x)-5.1*y)*flank*sm(.42,.12,z)
     slip=tail*(1-.72*front)
     m.data[j].co=v.co+V((.012*slip*wave+.021*x*seam,
                          .018*slip*wave+.026*y*seam,
                          .014*slip*sin(q+z*15.1+7.9*x-.632)+.0038*seam))
  return jacket
 def satchel(self):
  group=empty('Leather messenger bag')
  # Local X is normal to the flap, Y runs along the length of the bag.
  b=Batch('Leather gussets and brass clasps')
  b.box(self.strap,0,0,-.141,.117,.353,.263)
  b.box(self.polish,.008,0,-.137,.119,.347,.248)
  b.box(self.strap,.061,0,-.089,.045,.367,.156)
  for s in (-1,1):
   b.box(self.glove,.087,.105*s,-.152,.014,.032,.145)
   b.box(brass,.099,.105*s,-.16,.013,.043,.037)
   b.box(self.glove,.106,.105*s,-.16,.007,.031,.021)
   b.box(brass,.004,s*.113,-.007,.058,.033,.028)
   b.box(self.strap,.011,s*.105,.01,.05,.029,.049)
  mount(b.done(.007,3),group)
  for s in [-1,1]:
   mount(curve(self.welt,[(.069,s*.168,-.03),(.071,s*.167,-.224),(.064,s*.149,-.262),(-.031,s*.145,-.26)],.0036),group)
  return group
 def trousers(self,upper):
  b=Batch('Graphite • pleat and crease')
  if upper:
   profile=[(-.5,.028,.024),(-.476,.052,.053),(-.458,.074,.075),(-.421,.082,.084),(-.402,.076,.076),(-.364,.074,.077),(-.282,.081,.089),(-.192,.087,.103),(-.122,.096,.116),(-.06,.099,.123),(.009,.093,.121),(.04,.078,.098),(.061,.026,.035)]
  else:
   profile=[(-.459,.053,.054),(-.452,.067,.072),(-.435,.066,.077),(-.404,.057,.069),(-.383,.066,.07),(-.36,.064,.067),(-.338,.054,.055),(-.315,.061,.068),(-.292,.059,.061),(-.241,.061,.064),(-.19,.065,.077),(-.131,.071,.081),(-.081,.067,.073),(-.041,.072,.081),(-.014,.074,.079),(.017,.069,.071),(.042,.05,.055),(.055,.022,.023)]
  stack(b,self.trouser,profile,24,.036)
  return smooth(b.done()),.462 if upper else .454
 def boot(self):
  b=Batch('Leather lace-up boot')
  stack(b,self.heel,[(-.082,.051,.131,0,-.055),(-.077,.057,.135,0,-.055),(-.064,.06,.136,0,-.055),(-.057,.06,.137,0,-.055)],24)
  stack(b,self.welt,[(-.06,.061,.137,0,-.055),(-.053,.061,.137,0,-.055),(-.05,.058,.134,0,-.055)],24)
  stack(b,self.polish,[(-.052,.06,.136,0,-.055),(-.036,.06,.132,0,-.054),(-.021,.059,.124,0,-.052),(-.009,.056,.101,0,-.039),(.012,.054,.081,0,-.02),(.044,.05,.066,0,-.006),(.079,.051,.062,0,-.003),(.117,.049,.059),(.134,.044,.055)],26,.011)
  for j in range(6):
   y=-.128+.011*j;z=-.008+.0118*j
   line(b,self.glove,[(-.029,y+.012,z-.004),(0,y,z+.003),(.029,y+.013,z+.009)],.00288)
   for s in [-1,1]:egg(b,brass,.029*s,y+.012,z+.005*s,.0035,.0035,.0035,7)
  return smooth(b.done())
 def sleeve(self,upper,side=1):
  b=Batch('Melton • tailored sleeve')
  if upper:
   rolls=[(-.367,.027),(-.347,.057),(-.323,.066),(-.309,.067),(-.268,.068),(-.258,.075),(-.234,.067),(-.219,.072),(-.185,.073),(-.147,.077),(-.112,.079),(-.058,.078),(-.018,.083),(.014,.079),(.026,.075),(.033,.069),(.045,.059),(.051,.047),(.057,.039),(.06,.031),(.062,.022),(.063,.008)]
  else:
   rolls=[(-.306,.047),(-.298,.056),(-.286,.058),(-.263,.055),(-.216,.053),(-.198,.057),(-.153,.061),(-.093,.064),(-.068,.063),(-.033,.07),(-.013,.068),(.024,.052),(.043,.035)]
   stack(b,self.knit,[(-.332,.037,.037),(-.327,.042,.042),(-.29,.048,.048)],18,.042)
   for j in range(3):
    b.cylinder(self.horn,(.047,0,-.231-.02*j),(.058,0,-.231-.02*j),.009,16)
   stack(b,self.edge,[(-.298,.057,.057),(-.289,.059,.059),(-.282,.056,.056)],22)
  length=.321 if upper else .302
  if not self.moving:
   stack(b,self.wool,[(z,w,w*1.094) for z,w in rolls],39,.044)
   for s in (-1,1):line(b,self.edge,[(s*w,.013*sin(z*9.41),z) for z,w in rolls],.0021,6)
   return smooth(b.done()),length
  if upper:
   rolls=rolls[:5]+[(-.213,.07),(-.168,.073),(-.112,.077),(-.058,.081),(-.018,.084),(.008,.083),(.026,.078),(.04,.069),(.052,.053),(.058,.035),(.061,.008)]
  else:
   rolls=rolls[:4]+[(-.214,.055),(-.151,.061),(-.074,.065),(-.033,.068),(-.013,.068),(.024,.052),(.043,.035)]
  rows=[]
  for z,w in dense(rolls,.007):
   cap=sm(-.058,.061,z) if upper else 0.
   rows.append((z,w,w*(1.083+.179*cap),-side*.036*cap*cap,.002*cap))
  first=len(b.p)
  stack(b,self.wool,rows,44,.007)
  # Only the slender edge of the seam catches the rim light.
  line(b,self.edge,[(x+side*(w-.001),y+.009*cos(11*z),z)for z,w,d,x,y in rows if z<-.022],.00133,6)
  creases={}
  for i in range(first,len(b.p)):
   x,y,z=b.p[i]
   a=atan2(y,side*x)
   # Pinches start on the compression side of the elbow. Broken diagonals
   # only travel partway round the arm; outside the bend the cloth is taut.
   inner=sm(.057,-.051,y+side*x*.18)
   q=side*x
   if upper:
    fold=.0058*pinch((z+.243-.443*q+.26*y)/.0126)*inner
    fold+=.0047*pinch((z+.211+.328*q-.221*y)/.0157)*sm(-.064,.052,q)*sm(.062,-.03,y)
    fold+=.0036*pinch((z+.276+.181*q-.113*y)/.0111)*inner
    deep=.0038*pinch((z+.128+.521*q+.16*y)/.021)*sm(.039,-.047,q)
    deep+=.0026*pinch((z+.077-.372*q-.31*y)/.019)*sm(.061,-.004,y)
   else:
    fold=.0054*pinch((z+.093-.379*q-.331*y)/.0137)*inner
    fold+=.0049*pinch((z+.121+.271*q-.155*y)/.0108)*sm(-.049,.044,q)*sm(.06,-.066,y)
    fold+=.0038*pinch((z+.064+.481*q+.133*y)/.0091)*inner
    deep=.0029*pinch((z+.176-.638*q-.238*y)/.021)*sm(.072,-.019,y)
   d=deep+.716*fold
   b.p[i]=(x+side*cos(a)*d,y+sin(a)*d,z+.257*fold)
   creases[i]=(side*cos(a)*fold,sin(a)*fold,.67*fold)
  ob=smooth(b.done())
  base=ob.shape_key_add(name='Rest')
  fold=self.fold[side,upper]=morph(ob,'Wool • elbow compression')
  for i,d in creases.items():fold.data[i].co=base.data[i].co+V(d)
  if upper:
   # Linear skinning of the upper arm into a coat-space sleeve head.
   # Raising an elbow folds the underarm without rolling the entire cap
   # out of its socket. The nine weights are the entries of R_arm^-1 R_coat.
   self.caps[side]={}
   for row in range(3):
    for col in range(3):
     k=morph(ob,'Sleeve head • %s%s'%(row,col))
     self.caps[side][row,col]=k
     for i,v in enumerate(base.data):
      influence=sm(-.197,.002,v.co.z)
      if influence>0:k.data[i].co[row]+=influence*v.co[col]
  return ob,length

 def tailor(self,side,arm,chest,tension,frame):
  rel=arm.rotation_euler.to_matrix().transposed()@chest
  for (i,j),k in self.caps[side].items():
   weight(k,rel[i][j]-(1 if i==j else 0),frame)
  for upper in (True,False):
   weight(self.fold[side,upper],tension,frame)
 def fist(self,s):
  if self.moving:return self.hand(s)
  b=Batch('Leather glove')
  stack(b,self.glove,[(-.132,.018,.031),(-.122,.034,.044),(-.095,.041,.049),(-.06,.036,.044),(-.032,.034,.035),(-.007,.035,.032),(.013,.032,.031)],18,.021)
  for i in range(4):
   y=(i-1.5)*.0216
   egg(b,self.glove,-s*.012,y,-.11+.007*(i-1)**2,.033,.012,.023)
   line(b,self.welt,[(s*.027,y,-.093),(s*.037,y,-.071),(s*.03,y,-.043)],.00111)
  egg(b,self.glove,-s*.026,-.026,-.073,.022,.023,.038)
  return smooth(b.done())

 def hand(self,s):
  # Make both positions from the same cut. Each finger uncurls at its
  # own knuckle and remains a little cupped when the hand relaxes.
  def glove(released):
   b=Batch('Glove • lambskin')
   stack(b,self.glove,[(-.102,.013,.026),(-.091,.024,.043),(-.077,.028,.047),(-.06,.03,.046),(-.039,.027,.038),(-.023,.026,.032),(.003,.033,.034),(.013,.031,.03)],29,.015)
   for i,(z,L,r) in enumerate([(-.077,.076,.012),(-.081,.081,.0123),(-.078,.076,.0118),(-.072,.066,.0109)]):
    y=(i-1.5)*.0219
    curl=lerp(2.537+.106*i,.38+.134*i,released)
    path=[]
    for j in range(14):
     p=j/13
     x=.013-(1-cos(curl*p))*L/curl
     u=y*(1+.13*released*p)+.0017*sin(p*2.76+i*.46)
     h=z-.004*p-L*sin(curl*p)/curl
     pad=(1.04+.042*cos(13*p))*(1-.122*p-.576*sm(.892,1,p))
     path.append((V((s*x,u,h)),r*pad))
    tube(b,self.glove,path,12,True)
    if i<3:
     line(b,self.strap,[(s*.025,y*.54,-.025),(s*.029,y*.781,-.05),(s*.026,y,-.077)],.00094)
   thumb=[((-.013*s,-.012,-.033),.021),((-.019*s,-.024,-.048),.0204),
          ((-.028*s,-.031,-.059),.0173),((-.038*s,-.035-.01*released,-.071),.0161),
          ((-.044*s,-.029-.024*released,-.085),.0154),((-.044*s,-.017-.034*released,-.094),.014),
          ((-.043*s,-.01-.043*released,-.097),.007)]
   tube(b,self.glove,thumb,13,True)
   return b
  hand=smooth(glove(0.).done())
  hand.shape_key_add(name='Clenched')
  k=self.open[s]=morph(hand,'Fingers • release')
  for j,p in enumerate(glove(1.).p):k.data[j].co=p
  return hand

def cuff(hand,p,d,f):
 d=V(d).normalized()
 hand.location=p
 rotation=Euler((atan2(d.y,-d.z),-asin(d.x),0),'YXZ')
 if f>0:rotation.make_compatible(hand.rotation_euler)
 hand.rotation_euler=rotation
 key(hand,'location','rotation_euler',f=f)

def gloveRotation(d,twist):
 d=V(d).normalized()
 return Euler((atan2(d.y,-d.z),-asin(d.x),twist),'ZYX').to_quaternion()

def winded(t):
 # A catch in the inhale, the breath on the glass, a second short attempt
 # and finally the slower, deeper breaths of someone coming off a sprint.
 return (.56-.96*sm(-.161,.316,t)+1.14*sm(.309,.732,t)
         -.142*sm(.748,.907,t)+.316*sm(.942,1.244,t)
         -1.89*sm(1.284,1.936,t)+1.42*sm(1.969,2.392,t)
         -1.253*sm(2.503,3.102,t)+1.509*sm(3.204,3.827,t)
         -1.332*sm(3.939,4.683,t)+1.104*sm(4.794,5.478,t)
         -.947*sm(5.604,6.604,t)+.871*sm(6.762,7.465,t)
         -.874*sm(7.576,8.541,t))

def posture(head,duration,sprint,lead=0.):
 actor=empty('Run for the doors' if sprint else 'He was too late')
 coat=Cut(moving=True)
 jacket=mount(coat.coat(),actor)
 bag=mount(coat.satchel(),jacket)
 straps={}
 for s in (-1,1):
  b=Batch('Strap • moving end')
  b.box(coat.strap,0,0,-.068,.046,.008,.156)
  for d in [-1,1]:b.box(coat.welt,.019*d,0,-.068,.002,.009,.146)
  ob=mount(b.done(.001,1),jacket)
  ob.rotation_mode='YXZ'
  straps[s]=(ob,.136)
 mount(head,actor)
 neck=Batch('Neck')
 stack(neck,coat.skin,[(-.219,.063,.065,0,.085),(-.187,.062,.062,0,.086),(-.141,.058,.059,0,.089),(-.085,.058,.065,0,.087),(-.049,.062,.069,0,.083)],30,.007)
 mount(smooth(neck.done()),head)
 limbs={};feet={};hands={}
 for s in (-1,1):
  feet[s]=mount(coat.boot(),actor)
  hands[s]=mount(coat.fist(s),actor)
  hands[s].rotation_mode='QUATERNION'
  for typ,make in [('leg',coat.trousers),('arm',coat.sleeve)]:
   pair=[]
   for upper in (True,False):
    obj,length=make(upper,s) if typ=='arm' else make(upper)
    obj.rotation_mode='YXZ'
    pair.append((mount(obj,actor),length))
   limbs[s,typ]=pair
 last=round(duration*24)
 for fr in range(-1,last+4):
  t=max(-2.642,(fr-1)/24-lead)
  if sprint:
   hip,steps,a,final=locomotion(t)
   breath=sin(t*5.48+.173*sin(t*1.53))
   power=cos(a+.21)
   # His bag slips on the stairs. A quick tug; a last one on the flat.
   hitch=sm(2.263,2.538,t)*(1-sm(2.764,3.168,t))+.673*sm(4.65,4.92,t)
   tilt=.213+(.033-.015*final)*cos(2*a-.71)+.029*sin(2.43*t)+.074*final
   lean=.031*sin(a+.78)+.041*sin(t*1.259)-.013*hitch
   twist=-.115*power+.046*sin(2.28*t)
   pelvisTurn=.074*cos(a-.237)
   # Almost miss the edge. A glance down, a half-beat of hesitation,
   # then search for the open doors rather than looking down again.
   up=sm(.78,1.377,t)-sm(1.497,2.02,t)
   target=sm(3.876,4.685,t)
   pitch=.347-.235*up-.395*target+(.025-.013*final)*cos(2*a-.73)+.023*sin(t*2.362)
   yaw=.046*sin(2.87*t)-.094*up+(.021-.011*final)*sin(a+.48)+.063*sm(4.367,4.826,t)
   roll=.021*cos(a+.538)+.018*sin(t*2.64)
   grip=run=1.
   collapse=brake=loose=0.
  else:
   hip,steps,run,collapse=pause(t)
   a=pi*sm(.034,.693,t)
   final=0.
   breath=winded(t)
   brake=exp(-((t-.619)/.253)**2)-.44*exp(-((t-1.111)/.244)**2)
   loose=exp(-((t-2.142)/.236)**2)-.477*exp(-((t-2.603)/.307)**2)
   hitch=.488*run+.659*exp(-((t-1.162)/.357)**2)
   # The hand lets go at the exhale. He tips just a little into the
   # empty space on that side before the weight passes to his other foot.
   grip=1-sm(1.372,2.146,t)
   tilt=.066+.159*run+.143*collapse-.031*breath+.031*loose
   lean=.014*sin(2.017*t)+.048*(1-grip)-.088*sm(2.122,3.274,t)+.037*sm(4.71,6.343,t)
   power=.668*cos(a)*run
   twist=.089*run+.036*sin(t*2.03)-.125*sm(3.981,5.229,t)-.067*loose
   pelvisTurn=-.091*(1-run)+.017*cos(3.687*t)
   # He watches the empty platform, still half-running. Only his hand
   # lets go at first. The weight in his shoulders follows the exhale.
   pitch=.044-.105*sm(.073,.65,t)+.364*collapse+.128*sm(3.03,3.378,t)-.302*sm(5.923,7.481,t)+.018*breath
   yaw=.098*sin(2.57*t)*run+.154*sm(.43,1.216,t)-.138*sm(1.68,2.257,t)-.237*sm(4.821,5.672,t)+.121*sm(6.28,7.189,t)
   roll=.021*sin(t*1.62)+.067*sm(2.54,3.87,t)
  jacket.location=hip+V((0,.002,(.005+.007*(1-run))*breath-.022*collapse))
  jacket.rotation_euler=Euler((tilt,lean,twist),'ZXY')
  jacket.scale.z=1+(.009+.005*(1-run))*breath-.031*collapse
  key(jacket,'location','rotation_euler','scale',f=fr)
  weight(coat.breathe,breath*(1-.613*run),fr)
  flutter=a-.691+.476*sin(2.556*t)
  weight(coat.wake[0],run*cos(flutter)+.147*breath+.449*brake,fr)
  weight(coat.wake[1],run*sin(flutter)+.343*loose+.266*brake,fr)
  r=jacket.rotation_euler.to_matrix()
  def upper(p):
   v=V(p)
   v.z*=jacket.scale.z
   return jacket.location+r@v
  # The satchel hangs from the strap. Counter the chest tilt with gravity;
  # its mass catches up a fraction after each footfall and swings past him
  # once as the forward motion stops.
  bag.location=(.275+.011*sin(a+.493)*run+.008*loose,
                .157+.021*cos(a-.41)*run-.033*brake+.067*(1-grip),
                .013+.016*sin(2*a-1.198)*run+.033*hitch-.009*loose)
  bag.rotation_euler=(-tilt+.023-.117*cos(a-.651)*run-.311*brake+.118*loose,
                      -.096-.079*sin(a+.478)*run-.053*loose,
                      -.145+.099*sin(a-.777)*run-.096*brake)
  key(bag,'location','rotation_euler',f=fr)
  for s in (-1,1):
   end=bag.location+bag.rotation_euler.to_matrix()@V((.011,.105*s,.017))
   setBone(straps[s],coat.anchors[s],end,fr)
  head.rotation_euler=Euler((pitch,roll,yaw),'ZXY')
  head.location=upper((0,-.018,.581))+head.rotation_euler.to_matrix()@V((0,-.089,.145))
  key(head,'location','rotation_euler',f=fr)
  for s in (-1,1):
   ankle,shoeTilt,orientation=steps[s]
   foot=feet[s]
   foot.location=ankle;foot.rotation_euler=(shoeTilt,0,orientation)
   key(foot,'location','rotation_euler',f=fr)
   thigh,calf=limbs[s,'leg']
   root=hip+V((s*.093,s*.093*pelvisTurn,.008*s*sin(a+.147)))
   knee=bend(root,ankle,thigh[1],calf[1],(.092*s,-1,.045))
   local=r.transposed()@(knee-root)
   drape=min(5,max(0,atan2(-local.y,-local.z)/.341))
   for n in range(1,6):
    shape=coat.hems[s,n]
    shape.value=max(0.,1.-abs(drape-n))
    key(shape,'value',f=fr)
   setBone(thigh,root,knee,fr)
   setBone(calf,knee,ankle,fr)
   bicep,forearm=limbs[s,'arm']
   drive=-power*s
   if sprint:
    drop=-.209*s*sin(a-.178)-.066*breath-.217*hitch*s
    reach=.264*drive+.067*sin(3.157*t)+.088*hitch
   else:
    # The bag side gives, then the free shoulder follows. He heaves once
    # against the strap and can't quite straighten himself after that.
    sag=sm(1.389,2.048,t) if s>0 else sm(1.912,2.924,t)
    drop=(.473 if s>0 else .708)*sag-.306*winded(t-.056*s)-.212*hitch+.166*loose*s
    reach=.456*sag+.297*collapse-.124*breath+.178*brake
   weight(coat.drops[s],drop,fr)
   weight(coat.sweeps[s],reach,fr)
   shoulder=upper((s*(.195+.005*drop),-.008-.04*reach,.435-.05*drop))
   # Opposite arm drives the forward leg. Open out the forearm as it
   # swings back. On the way forward he pulls the glove into his chest.
   swing=.038*sin(3.173*t+.3)+.043*sin(a-.54)
   flex=run*(-.163+.515*drive+swing)+(.027+.026*breath+.168*brake-.066*loose*(s>0))*(1-run)
   high=.113+.568*drive-.159*(1-drive)+swing+.051*final
   rest=-1.451+.041*s+.041*breath+.141*brake-.147*loose*(s>0)
   bendAngle=lerp(rest,high,run)
   spread=.24+.029*run+.093*run*sm(.096,-.96,drive)+.089*(s<0)*(1-run)
   elbow=shoulder+bicep[1]*V((s*spread,-sin(flex),-cos(flex))).normalized()
   fore=V((-.186*s*run*(1-.591*sm(.028,-.837,drive)),-cos(bendAngle),sin(bendAngle))).normalized()
   fore=(fore+.054*(1-run)*s*(r@V((1,0,0)))).normalized()
   wrist=elbow+forearm[1]*fore
   palm=fore.lerp(V((-.034*s,-.056,-.99)),.694*(1-run))
   orientation=gloveRotation(palm,(.454-.134*drive)*run-.267*s*(1-run))
   opening=.181+.066*sin(a+.231)+.716*(1-run)
   if s>0:
    # Slide a little along the actual diagonal of the strap, don't
    # simply rotate a locked fist with the torso.
    tug=.044*hitch+.008*sin(a+.67)*run-.059*sm(1.367,1.782,t)*(not sprint)
    grasp=upper((.136-.747*tug,-.254-.337*tug,.217+tug))
    pole=(.404+.091*sin(a-.42)*run+.148*hitch,-.126,-1.199)
    bent=bend(shoulder,grasp,bicep[1],forearm[1],pole)
    # Arc away from the hip first. Interpolate bone directions rather
    # than positions, so the elbow goes around the bag at full arm length.
    release=sin(pi*grip)
    elbow=shoulder+bicep[1]*((elbow-shoulder).lerp(bent-shoulder,grip)+r@V((.038*release,-.019*release,0))).normalized()
    forearm_dir=(fore*forearm[1]).lerp(grasp-bent,grip)+r@V((.072*release,-.009*release,0))
    wrist=elbow+forearm[1]*forearm_dir.normalized()
    fingers=upper((.038-.831*tug,-.211-.362*tug,.267+tug))
    orientation=orientation.slerp(gloveRotation(fingers-grasp,1.446+.067*hitch),grip)
    opening=.156-.077*hitch+.725*(1-grip)+.219*release
   setBone(bicep,shoulder,elbow,fr);setBone(forearm,elbow,wrist,fr)
   tension=(wrist-elbow).normalized().dot((elbow-shoulder).normalized())
   coat.tailor(s,bicep[0],r,.211-.932*tension+.208*run*sin(a-.723),fr)
   hand=hands[s]
   if orientation.dot(hand.rotation_quaternion)<0:orientation.negate()
   hand.rotation_quaternion=orientation
   hand.location=wrist
   weight(coat.open[s],opening,fr)
   key(hand,'location','rotation_quaternion',f=fr)
 return actor

def runner(head,duration=5.5,lead=0.):
 return posture(head,duration,True,lead)

def missed(head,duration=8):
 return posture(head,duration,False)
