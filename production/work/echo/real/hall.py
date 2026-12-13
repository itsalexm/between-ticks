"""A Gilded Age arrival hall. The clock and both memories share one world."""
from shop import *
from steel import *
from station import plaque,oak,timetable,bold,pendulum
from extras import makeExtra
from thread import cloud,tube
limestone=aged('Limestone',0x9f866f,.636,.06,1.675,.00247)
cornice=aged('Plaster',0xcebba3,.617,.019,.74,.0012)
granite=aged('Old granite',0x71706a,.416,.11,1.12,.00067,.14)
tread=aged('Worn tread',0x6a6258,.314,.16,1.38,.00048,.31)
sill=aged('Green marble',0x293638,.33,.38,1.549,.00124,.2)
tile=aged('Wet floor',0x363742,.24,.34,.91,.00038,.316)
br=aged('Brass rail',0xca974e,.247,.829,1.82,.000312,.284)
slate=aged('Sloped roof',0x1b2e38,.377,.411,1.27,.00084)
warm=mat('Frosted bowl',0xffdcab,.287,.043,6.)
bulb=mat('Light',0xffb452,.26,.071,15.)
peach=mat('Early cloud',0x96acd3,.62,.041,.604)
azure=mat('Arched glazing',0x829ab7,.482,.147,.48)
amber=mat('Daybreak',0xff904d,.382,.042,2.43)
gold=mat('Lettering',0xffce88,.357,.546,.77)
ink=mat('Black enamel',0x12181a,.278,.136,0,.24)
def pendant(b,x,y,z,roof=10,scale=1):
 p=scale
 b.cylinder(railpaint,(x,y,z+.35*p),(x,y,roof),.019*p,9)
 for m,h,r,d in [(iron,.528,.062,.092),(railpaint,.301,.104,.211),(br,.386,.122,.058),(oak,.281,.235,.022),(br,.121,.447,.028),(iron,.149,.434,.031)]:
  b.cylinder(m,(x,y,z+h*p),(x,y,z+(h+d)*p),r*p,26)
 cloud(b,railpaint,[(z+h*p,r*p,r*p,x,y) for h,r in [(.14,.42),(.229,.309),(.267,.22),(.288,.141),(.328,.117)]],42)
 cloud(b,warm,[(z+h*p,r*p,r*p,x,y) for h,r in [(-.068,.024),(-.054,.096),(-.006,.178),(.02,.209),(.07,.283),(.124,.396)]],42)
 b.cylinder(br,(x,y,z-.105*p),(x,y,z-.056*p),.023*p,14)
def col(b,x,y,h,top):
 b.cylinder(railpaint,(x,y,h),(x,y,top),.274,20)
 for j in range(14):
  a=j*tau/14
  u,v=x+.275*cos(a),y+.275*sin(a)
  b.cylinder(verdigris,(u,v,h+.45),(u,v,top-.664),.021,7)
 for m,z,r,d in [(railpaint,.02,.446,.119),(iron,.141,.392,.451),(brass,.584,.397,.031),(railpaint,.621,.356,.053),(verdigris,.69,.316,.079),(brass,1.824,.31,.021),(railpaint,1.861,.301,.112),(br,2.047,.314,.044),(railpaint,top-h-.666,.346,.294),(verdigris,top-h-.431,.438,.298),(brass,top-h-.177,.53,.094),(iron,top-h-.121,.582,.131)]:
  b.cylinder(m,(x,y,h+z),(x,y,h+z+d),r,20)
 b.box(railpaint,x,y,top,.981,.917,.244)
 for i in (-1,1):
  for ax,ay in [(i,0),(0,i)]:
   p=V((x,y,top-1.98))
   u=V((ax,ay,0));v=V((0,0,1))
   b.cylinder(railpaint,p,p+u*2.25+v*2.05,.081,9)
   for j in range(5):
    s=.431+j*.369
    b.cylinder(railpaint,p+u*s+v*(s*.898),p+u*s+v*1.99,.023,9)
   for j in range(7):
    a=(j+1)/7
    q=p+v*2.041+u*1.829+V((ay*.089,ax*.089,0))-u*1.55*cos(pi/2*a)-v*1.47*(1-sin(a*pi/2))
    if j>0:b.cylinder(brass,prev,q,.018,8)
    prev=q
def rails(b):
 for s in [-1,1]:
  for X in [1.18,4.973]:
   x=s*X
   a=V((x,-.247,.943));v=V((0,.32,.166))
   p=V((x,.131,.943+.196));q=p+v*23
   for m,r,d in [(br,.048,0),(iron,.039,-.057),(railpaint,.026,-.33),(railpaint,.024,-.774)]:
    dd=V((0,0,d));b.cylinder(m,p+dd,q+dd,r,18)
    for k,c in [(-1,p),(1,q)]:
     b.cylinder(m,c+dd,c+dd+V((0,k*.38,0)),r,18)
    if d==0:
     for k,c in [(-1,p),(1,q)]:
      u=c+V((0,k*.377,0))
      path=[(u+V((0,k*.049*sin(j*pi/18),-.051*(1-cos(j*pi/18)))),r) for j in range(19)]
      tube(b,br,path,14,True)
   for j in range(24):
    h=(j+1)*.166;y=.131+j*.32
    R=1.32 if j in [0,23] else (1 if j%3==0 else .73)
    b.cylinder(railpaint,(x,y,h),(x,y,h+.947),R*.027,10)
    for z,r,d,m in [(0,.058,.053,iron),(.053,.042,.033,brass),(.16,.039,.03,brass),(.62,.044,.041,iron),(.86,.037,.017,br)]:
     b.cylinder(m,(x,y,h+z),(x,y,h+z+d),R*r,10)
    if j!=23:
     for k in [1,2]:
      yy=y+k*.32/3;h2=h+k*.166/3
      b.cylinder(verdigris,(x,yy,h2+.169),(x,yy,h2+.634),.0087,7)
  # side walls. Stone string courses follow the slope.
  for m,w,k,z in [(limestone,.588,3.1,-1.635),(sill,.653,.261,-.431),(limestone,.588,1,.297),(cornice,.655,.164,.787),(sill,.696,.069,.914)]:
   verts=[(s*(5.401+a*w/2),y,.166+z+d*k/2+.51875*y)for d in [-1,1] for y in [-.09,7.794]for a in [-1,1]]
   b.emit(verts,unitfaces,m)
def staircase():
 b=Batch('Stair and risers')
 # Tops are exactly where the rig plants its shoe.
 for i in range(24):
  z=.166*(i+1);y=.32*i
  b.box(granite,0,y+.161,z-.101,10.426,.322,.139)
  b.box(tread,0,y+.151,z-.022,10.448,.338,.044)
  b.box(brass,0,y-.014,z-.022,10.434,.016,.021)
  b.box(sill,0,y-.002,z-.052,10.446,.004,.011)
  for j in range(3):
   b.box(iron if j!=1 else brass,0,y+.014+j*.016,z-.0004,10.431,.008,.0011)
  for j in range(-5,6):
   x=j*.994+.498*(i%2)
   b.box(iron,x,y+.16,z-.012,.00284,.32,.0242)
   b.box(iron,x,y+.011,z-.088,.00284,.024,.152)
 b.done(.00154,2)
 b=Batch('Railing and platform')
 rails(b)
 b.box(granite,0,15.68,3.881,37,16,.206)
 length=6.385 if arg("shot","")=="lost" else 12.
 b.box(tile,0,-length*.5+.001,-.109,60,length+.002,.218)
 for k in range(-42,43):b.box(baked,k*.768,-length*.5,-.0011,.003,length,.00227)
 for k in range(int(length/.82)+1):b.box(baked,0,-k*.82,-.0011,60,.003,.00227)
 for y,m in [(-4.034,brass),(-4.063,brass),(-4.143,iron),(-4.297,oak),(-4.431,brass),(-4.462,brass)]:
  b.box(m,0,y,-.0034,60,.012 if m==brass else .137,.007)
 for s in [1,-1]:
  b.box(sill,s*11.4,4.08,1.904,12.46,8.279,3.78)
  b.box(granite,s*11.4,4.08,3.893,12.56,8.279,.182)
 b.done()
def vault():
 b=Batch('Arches • morning')
 far=18.416
 # Vaulted concourse, multiple elliptical wrought iron trusses
 b.box(slate,0,12.78,15.184,55,45,.15)
 for row in range(-1,5):
  y=row*4.162+.19
  for s in [-1,1]:
   col(b,s*5.43,y,3.984 if row>=2 else 0,8.559)
   b.box(slate,s*8.414,y,8.581,6.85,.244,.453)
   b.box(railpaint,s*5.436,y,8.853,.234,4.231,.197)
  b.box(verdigris,0,y,8.752,21,.244,.137)
  for v in range(42):
   def pt(k,h):
    a=k*pi/42
    return V((cos(a)*(5.693-h),y,8.814+sin(a)*(5.691-h)))
   for h,r in [(.0,.117),(.606,.069)]:
    b.cylinder(railpaint,pt(v,h),pt(v+1,h),r,9)
   b.cylinder(verdigris,pt(v,0),pt(v+(v%2)*2-1,.606),.034,6)
   if v%2==0:b.cylinder(verdigris,pt(v,.073),pt(v,.621),.0316,7)
   if row<4:
    b.cylinder(railpaint,pt(v,0),pt(v,0)+V((0,4.17,0)),.0418,8)
    if v%4==0:
     b.cylinder(iron,pt(v,.608),pt(v,.608)+V((0,4.17,0)),.027,5)
    a=pt(v,-.11);c=pt(v+1,-.11);j=V((0,4.171,0))
    b.quad(azure if (v+1)%5 else peach,a,a+j,c+j,c)
 # Backlit window behind the running man
 for k in range(-4,5):
  x=k*5.51
  b.box(limestone,x+2.727,far,7.726,.536,.742,8.927)
  b.box(railpaint,x+2.651,far-.76,9.721,.271,.389,7.91)
  b.box(brass,x+2.565,far-.938,9.721,.062,.117,7.91)
  for z in [6.57,6.972,7.082,11.72]:
   b.box(railpaint if z==6.57 else cornice,x,far-.293,z,5.811,.66,.109)
  # Dark kiosks below the upper windows. Warm commuter silhouettes in front of the sky.
  b.box(ink,x,far,4.991,5.516,.084,3.158)
  for h in range(9):
   X=x+(h-4)*.576
   b.box(oak,X-.288,far-.28,5.341,.085,.11,3.01)
   b.box(choice([amber,tungsten,tungsten,milk,sill]),X,far-.137,5.272,.53,.086,2.366)
   for v in range(5):
    b.box(iron,X,far-.345,4.01+v*.544,.59,.09,.018)
   b.cylinder(brass,(X,far-.371,6.578),(X,far-.375,6.883),.012)
   b.cylinder(lamp,(X,far-.444,6.668),(X,far-.483,6.668),.057,9)
   for m in range(8):b.box(choice([peach,azure,azure]),X,far+.188,7.389+.638*m,.55,.081,.586)
   b.box(railpaint,X+.293,far,9.591,.044,.388,5.267)
  b.box(brass,x,far-.58,6.481,5.431,.053,.111)
  for h in range(7):b.box(iron,x,far+.071,7.054+.638*h,5.232,.259,.078)
  for v in range(20):
   a=v/20*pi;c=(v+1)/20*pi
   def xy(t,d):return (x+cos(t)*d,far-.493,9.066+sin(t)*d)
   b.cylinder(railpaint,xy(a,2.512),xy(c,2.512),.101,11)
   if v%2==0:b.cylinder(railpaint,xy(a,.053),xy(a,2.457),.031,8)
  b.box(iron,x,far-.539,9.071,5,.083,.17)
 # Glazed fan above the central axis.
 for j in range(27):
  a=j*pi/27
  def fan(t,r):return (r*cos(t),17.304,8.731+r*sin(t))
  b.quad(choice([azure,peach,azure]),fan(a,3.07),fan(a+pi/27,3.07),fan(a+pi/27,7.276),fan(a,7.276))
  b.cylinder(iron,fan(a,3.07),fan(a,7.276),.064,9)
 # Practical lamps at three different depths.
 for s in (-1,1):
  for y,z,k,w in [(-.645,4.111,1.75,.916),(5.86,6.35,2.17,.946),(9.39,7.18,3.289,1.21),(13.016,7.271,1.843,1.087),(15.21,7.64,4.214,1.037)]:
   pendant(b,s*k,y,z,9.113,w)
  for i in range(5):
   x=5.204*s;y=8.82+i*2.24
   b.cylinder(railpaint,(x,y,4.016),(x,y,6.943),.047,10)
   b.cylinder(br,(x,y,6.816),(x-s*.841,y,6.816),.038)
   for j in range(2):
    u=x-s*.211-s*.451*j
    b.cylinder(iron,(u,y,6.682),(u,y,6.929),.094)
    b.cylinder(lamp,(u,y,6.4),(u,y,6.681),.083)
   b.box(plaque,x-s*.229,y,5.67,.511,.149,.421)
 # Track departure board & wayfinding
 for x,z,title in [(-5.25,6.891,"NORTH PIER"),(5.18,6.891,"EASTBOUND")]:
  b.box(brass,x,7.962,z,2.851,.173,.483)
  b.box(plaque,x,7.927,z,2.834,.149,.421)
  lettering(title,gold,(x,7.841,z),.246,bold)
  for s in [-1,1]:b.cylinder(railpaint,(x+.998*s,7.962,z+.21),(x+.998*s,7.962,9.63),.026,9)
 b.done()
def lightwell():
 # Long blue stripes broken up by the stanchions at the end of the stairs.
 sky(0x618bb8,.24)
 scene.view_settings.exposure=-.863
 scene.render.motion_blur_shutter=.235
 camData.dof.aperture_ratio=1.18
 light('Concourse',(1.836,15.37,7.56),0xffb259,1797,5.83,(0,6.42,4.09),3.94)
 light('Sun through glass',(-5.104,10.228,9.261),0xffbe66,4666,1.717,(1.971,.65,.14),.94)
 light('Overcast roof',(.71,.602,8.327),0x7caaf8,552,5.134,(.194,3.238,2.77),7.831)
 light('Skylight',(-4.61,1.728,6.993),0x94c5ff,624,1.376,(1.03,2.4,1.77),2.71)
 light('Coffee stall',(4.518,1.082,3.414),0xffb15d,481,.73,(.53,2.692,2.67),4.891)
 light('Hotel across the street',(3.986,-3.51,5.466),0x669bde,591,1.791,(-1.04,3.722,2.344),5.012)
 light('Sodium on a second platform',(-4.679,-2.79,3.41),0xffb256,337,1.112,(.022,-.168,1.652),3.26)
 light('Cold train',(-2.228,-7.984,2.849),0x8ac6ff,224,3.16,(.07,-.57,1.43),2.142)
 for s in [-1,1]:
  for y,z,k in [(-.645,3.991,1.54),(5.86,6.211,2.17),(9.39,6.991,3.289),(13.016,7.101,1.843)]:
   light('Pendant',(s*k,y,z),0xffae63,67,.668,(s*k*.51,y-.24,z-4.11))
def crowd(d=8):
 # People move perpendicular to the staircase, their silhouettes pass through the arches.
 r=random.Random(881)
 for j in range(24):
  g=j//8
  a=pi*.5*(1 if g==1 else -1)
  x=(j%8-3)*1.926-sin(a)*4.853
  y=10.186+2.011*g+r.uniform(-.427,.427)
  makeExtra(x,y,3.984,a,'walk' if j%5!=3 else 'rush',d,seed=776+j,baggage=None,turn=(.67+.224*j,.4),scale=r.uniform(.907,1.101))
 for i,x in enumerate([-3.451,2.947,-5.382,4.016,1.061]):
  makeExtra(x,9.09,3.984,r.uniform(-1,1),choice(['wait','phone']),d,seed=i+391,turn=(1.62+i*.431,.48))

