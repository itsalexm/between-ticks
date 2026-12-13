"""Physical vestibule for the winter memories. Origin at the door sill, +Y toward the car."""
from shop import *
from steel import *
from thread import cloth,cloud,tube,hermite
from extras import makeExtra,fabric,anatomy,bend
from station import bold,oak,plaque,mono,timetable
salt=mat('Snow',0xd5e4ef,.731,.014,.078)
burgundy=aged('Seat leather',0x66312b,.464,.031,1.47,.00022,.081)
pearl=aged('Cabin enamel',0xd0c5ae,.345,.31,.32,.00013,.174)
fleet=aged('Stainless steel',0x7791a6,.31,.66,1.1,.000326,.181)
signal=aged('Signal red',0x842521,.356,.262,.912,.000167,.174)
seatframe=aged('Nickel',0xb7b6a9,.277,.82,1.14,.00033,.148)
base=aged('Floor',0x272e31,.417,.23,1.51,.000911)
garnet=mat('Taillight',0xff2c0b,.14,.17,10)
led=mat('Leaf',0x53ffa7,.174,.14,3.44)
def pane(b,m,x,y,z,w,h,r=.112):
 pts=[]
 for i in range(4):
  for j in range(9):
   a=(i+j/8)*pi*.5
   pts.append((x+(-1 if i in (1,2)else 1)*(w*.5-r)+r*cos(a),y,z+(-1 if i>1 else 1)*(h*.5-r)+r*sin(a)))
 b.emit(pts,[range(len(pts))],m)
def rain(b,x0,y,z0,w,h,amount=360):
 water=mat('Rain on the doors',0x8ba6af,.114,.239)
 p=principle(water);setvalue(p,'Transmission Weight',.819);setvalue(p,'IOR',1.333)
 for k in range(amount):
  r=uniform(.00031,.0012)+.00157*rand()**9
  d=1.+rand()**3*1.81
  x=x0+uniform(-.5,.5)*w;z=z0+uniform(-.5,.5)*h
  cloud(b,water,[(z+v*r*d,s*r,t*r,x,y)for v,s,t in [(-1,.031,.13),(-.63,.641,.375),(-.23,.8,.487),(.36,.71,.469),(.66,.429,.38),(1,.04,.056)]],7)
def slider(side):
 b=Batch('Sliding leaf')
 # The track is recessed behind the car's outer skin; glazing is a real hole.
 x=side*.361;g=glass('Wire glass',0x0a2033,.136,0xe3dfcc,.71,.000092)
 z=1.29
 for m,a,c,h,w,l in [(fleet,-.008,.062,.743,.72,.3715),(fleet,-.008,.061,.403,.72,1.93)]:
  b.box(m,x,a,l,w,c,h)
 b.box(fleet,x,.0,.793,.719,.076,.128)
 for s in [-1,1]:
  b.box(fleet,x+s*.306,.0,z,.109,.076,.938)
  b.box(seam,x+s*.261,-.029,z,.037,.033,.928)
  b.box(rail,x+s*.287,-.039,z,.022,.013,.972)
 for zz in [.852,1.728]:
  b.box(seam,x,-.029,zz,.523,.033,.038)
  b.box(rail,x,-.039,zz+(.028 if zz>1 else -.028),.604,.013,.014)
 pane(b,g,x,-.033,z,.504,.865,.008)
 rain(b,x,-.035,z,.481,.827,181)
 for j in range(8):
  b.box(iron,x,-.04,.106+j*.055,.596,.021,.024)
  b.box(rail,x,-.052,.107+j*.055,.573,.008,.008)
 b.box(fleet,x,-.038,1.928,.714,.016,.351)
 b.box(seam,side*.0114,-.019,1.04,.0228,.067,2.086)
 b.box(iron,side*.036,-.035,1.04,.024,.019,2.079)
 b.box(rail,side*.032,-.048,1.04,.013,.009,2.054)
 b.box(rail,x,-.04,.622,.72,.015,.092)
 b.box(signal,x,-.05,.619,.72,.007,.072)
 b.box(seam,x,-.047,.745,.451,.009,.088)
 b.box(railpaint,x,-.054,.741,.436,.008,.067)
 for k in range(6):
  for zz in [.054,1.821]:
   b.cylinder(rail,(x-.292+.116*k,-.042,zz),(x-.292+.116*k,-.051,zz),.0051,12)
 o=b.done(.004,3)
 mount(lettering('KEEP CLEAR',milk,(x,-.059,.744),.042,bold),o)
 return o
def carriage():
 b=Batch('Belt rail and heavy reveal')
 b.box(base,0,1.48,-.071,18,2.868,.132)
 b.box(iron,0,.059,-.054,12,.226,.087)
 for i in range(7):
  b.box(rail,0,-.053+.024*i,-.0033,1.549,.011,.014)
 for i in range(17):
  b.box(oak,i-8,1.4,-.002,.006,2.512,.004)
 b.box(pearl,0,1.42,2.391,22,2.926,.165)
 b.box(seam,0,0,2.219,12,.211,.226)
 b.box(fleet,0,-.096,2.298,14,.031,.271)
 b.box(rail,0,-.119,2.258,14,.026,.042)
 b.box(rail,0,-.128,2.108,1.649,.102,.092)
 b.box(iron,0,-.144,2.17,1.251,.054,.082)
 for k in range(27):
  b.box(railpaint,0,-.178,2.142+k*.0021,1.203,.0041,.000742)
 for j in [-1,1]:
  b.box(signal,j*.808,-.146,2.168,.118,.046,.074)
  b.box(garnet,j*.808,-.171,2.168,.076,.011,.051)
  b.box(base,j*.737,-.081,1.028,.061,.071,2.063)
  b.box(rail,j*.751,-.114,1.033,.042,.045,2.06)
  b.box(iron,j*.805,-.153,1.033,.081,.062,2.053)
  for i in range(21):
   z=.073+i*.099
   b.cylinder(rail,(j*.81,-.182,z),(j*.81,-.192,z),.008,14)
   b.cylinder(seam,(j*.81,-.191,z),(j*.81,-.194,z),.0033,6)
  b.box(fleet,2.846*j,-.101,1.027,4.144,.108,2.053)
  b.box(rail,j*2.81,-.162,.627,4.091,.02,.174)
  b.box(signal,j*2.81,-.181,.629,4.091,.021,.129)
  b.box(plaque,j*1.121,-.158,1.323,.557,.03,.746)
  for z in [.96,1.682]:b.box(brass,j*1.121,-.179,z,.541,.012,.033)
  for i in range(6):b.box(iron,j*2.832,-.156,.19+i*.052,4.12,.031,.022)
  for i in range(2):
   x=j*(2.156+i*1.653)
   pane(b,seam,x,-.166,1.349,1.434,1.023)
   pane(b,rail,x,-.172,1.349,1.394,.993)
   pane(b,iron,x,-.181,1.349,1.361,.952)
   pane(b,glass('Carriage light',0x142835,.041,0xfbdca7,.386),x,-.19,1.349,1.297,.91)
  b.cylinder(milk,(j*.927,-.167,.846),(j*.927,-.203,.846),.064)
  b.cylinder(railpaint,(j*.927,-.202,.846),(j*.927,-.214,.846),.044)
  b.cylinder(led,(j*.927,-.214,.846),(j*.927,-.22,.846),.023)
  lettering('NIGHT LINE',milk,(j*1.121,-.176,1.482),.072,bold)
  lettering('North Pier',porcelain,(j*1.121,-.176,1.193),.055,bold)
  a=empty('Roundel')
  brand(a,j*1.121,-.177,1.35,.074)
 # Warm old train interior
 b.box(railpaint,0,2.82,.374,18,.16,.746)
 b.box(pearl,0,2.82,2.103,18,.162,.485)
 b.box(rail,0,2.68,1.858,18,.141,.081)
 b.box(rail,0,2.706,.797,18,.138,.023)
 b.box(plaque,0,2.94,1.48,21,.047,1.84)
 for j in range(-4,5):
  x=j*1.381+.161
  b.box(railpaint,x,2.821,1.286,.137,.247,1.13)
  b.box(lamp,x,2.23,2.192,1.319,.219,.062)
  b.box(rail,x,2.221,2.263,1.371,.238,.089)
  b.box(rail,x,1.453,2.22,1.361,.381,.134)
  b.box(milk,x,1.449,2.134,1.285,.309,.047)
  b.box(rail,x,1.36,2.311,.039,2.76,.093)
  for i in range(15):
   y=2.855
   X=x+uniform(-.689,.673);z=uniform(.811,1.814)
   m=choice([lamp,tungsten,milk,timetable,iron,oak,garnet,pearl])
   b.cylinder(m,(X,y,z),(X,y+.014,z),uniform(.014,.051),13)
  b.box(pearl,x,2.691,2.014,1.371,.086,.201)
  for i in range(13):b.box(choice([rail,signal,timetable,iron]),x-.61+i*.091,2.639,2.046,.038,.028,.066)
  b.cylinder(seatframe,(x+.15,2.069,0),(x+.15,2.069,2.32),.023,19)
  for i in range(3):
   u=x+.469*i-.46
   b.box(burgundy,u,2.476,.918,.46,.162,.869)
   b.box(burgundy,u,2.335,.446,.46,.447,.126)
   b.box(rail,u+.226,2.338,.61,.029,.4,.049)
   b.box(iron,u,2.406,.21,.147,.238,.391)
   b.box(railpaint,u,1.823,1.914,.042,.047,.336)
   b.box(seatframe,u,1.82,1.753,.147,.043,.04)
 b.box(rail,0,2.278,.416,18,.463,.085)
 b.box(iron,0,1.817,2.062,18,.066,.071)
 for x in (-.831,.831):
  b.cylinder(brass,(x,.37,0),(x,.37,2.31),.025)
  b.cylinder(iron,(x,.37,1.846),(x,.37,2.33),.031)
  for j in range(3):
   y=.37+j*.256
   b.cylinder(seatframe,(x,.37,.97+j*.37),(x*1.643,y,.97+j*.37),.024)
 b.done(.005,2)

def armature(m,upper,name):
 # Down the local negative Z; preserve seam normal around the hinge.
 b=Batch(name)
 length=.303 if upper else .284
 if upper:
  prof=[(-.104,.044),(-.046,.078),(.017,.079),(.191,.076),(.331,.071),(.58,.068),(.692,.063),(.72,.067),(.795,.066),(.91,.057),(.94,.067),(1.033,.061),(1.108,.048),(1.16,.019)]
 else:
  prof=[(-.149,.031),(-.093,.056),(.044,.062),(.157,.061),(.196,.064),(.235,.065),(.339,.061),(.56,.055),(.683,.049),(.708,.058),(.759,.058),(.798,.056),(.827,.058),(.869,.056),(.883,.057),(.906,.047)]
 cloud(b,m,[(-u*length,w,w*.916,.004*sin(u*10.4),.0034*sin(16.*u)) for u,w in reversed(prof)],27)
 for side in [1,-1]:
  tube(b,m,[((side*w+.004*sin(u*10.4),.0034*sin(16.*u),-u*length),.0014)for u,w in prof],6)
 if not upper:
  cloud(b,cloth('Cuff',0x14161c),[(-.291,.036,.037),(-.282,.041,.043),(-.271,.041,.044),(-.248,.043,.045),(-.209,.051,.052)],22)
  for i in range(4):
   b.cylinder(rail,(-.054,0,-.202-.011*i),(-.059,0,-.202-.011*i),.0046)
 return smooth(b.done())
def woolRing(b,m,w,d,z,h,xo,yo,tilt,phi,detail=96,roll=.0):
 n=detail;k=18
 pts=[];faces=[]
 def coord(a,q):
  trace=1+.037*sin(2*a+phi)+.043*sin(3*a+phi*.163)
  x=xo+sin(a)*(w+.043*cos(q))*trace
  y=yo-cos(a)*(d+.044*cos(q))*trace
  H=z+.019*cos(a+phi)+tilt*sin(a)+h*sin(q)+roll*sin(a*5.01+q+phi)
  return V((x,y,H))
 for i in range(n):
  for j in range(k):
   a=tau*i/n;q=tau*j/k
   pts.append(coord(a,q))
   x=i*k+j;y=((i+1)%n)*k+j
   faces.append((x,y,k*((i+1)%n)+(j+1)%k,i*k+(j+1)%k))
 b.emit(pts,faces,m)
 if detail>112:
  for i in range(n):
   path=[]
   for j in range(47):
    q=tau*j/46;a=tau*i/n+.025*sin(3*q+.068*i)+.016*cos(1.2*q+.33*i)+.008*cos(13*q+pi*(i%2))
    path.append((coord(a,q)+V((.0015*sin(10.*q+.59*i),.0019*cos(11.*q+pi*(i%2)),.00055*cos(i))),.00271+.00052*sin(11.1*q+.171*i)))
   tube(b,m,path,5)
def northpier():
 root=empty('A passenger sees him coming')
 coat=cloth('Brushed charcoal',0x272225)
 scarf=cloth('Marigold',0xb87620)
 secondary=cloth('Old gold',0xd58e22)
 b=Batch('Fitted peacoat')
 cloud(b,coat,[(-.971,.232,.17,0,.076),(-.915,.24,.154,0,.078),(-.786,.216,.147,0,.082),(-.606,.193,.129,0,.088),(-.485,.182,.123,0,.072),(-.392,.197,.143,0,.058),(-.285,.19,.148,0,.056),(-.251,.192,.122,0,.047),(-.213,.198,.118,0,.055),(-.186,.165,.096,0,.065),(-.132,.085,.074,0,.068)],48)
 woolRing(b,coat,.124,.071,-.21,.045,0,.063,.008,.2)
 for s in (-1,1):
  a=[(.012,-.098,-.581),(.024,-.129,-.42),(s*.117,-.101,-.366),(s*.175,-.049,-.259),(s*.088,-.067,-.18),(.021,-.102,-.268)]
  b.emit(a,[(0,1,2),(2,1,5),(5,3,2),(5,4,3)],coat)
  tube(b,coat,[(p,.006) for p in a],9)
  for j in range(4):
   p=(.08*s,-.072,-.367-.132*j)
   q=V(p)+V((0,-.021,0))
   b.cylinder(brass,p,q,.0158,16)
 # The edge of her scarf tucked inside the coat.
 cloud(b,scarf,[(-.517,.012,.006,-.077,-.11),(-.453,.041,.018,-.068,-.129),(-.365,.061,.019,-.035,-.119),(-.311,.067,.026,-.012,-.115),(-.224,.061,.048,.022,-.115),(-.186,.049,.031,0,-.087)])
 for j in range(19):
  u=j/18-.5
  path=[]
  for i in range(46):
   t=i/45
   path.append(((-.077+.115*u+.095*t+(.00163+.0006*sin(7*u))*sin(i*(1.29+.034*sin(j))+u*9.13),-.129-.035*t+.00211*cos(i*1.78+u*13.48)+.007*sin(19*u+1.64*t),-.492+.293*t),.00277))
  tube(b,scarf,path,5)
 woolRing(b,scarf,.113,.105,-.209,.043,0,.028,.036,.45,121,.0051)
 woolRing(b,secondary,.113,.11,-.173,.041,-.009,.024,-.033,1.51,151,.0063)
 woolRing(b,scarf,.086,.101,-.127,.032,.009,.028,.024,2.14,173,.0031)
 for i in range(38):
  u=i/38-.5
  x=-.077+.115*u
  z=-.492+.006*cos(23*u)
  path=[]
  for k in range(12):
   t=k/11
   path.append(((x-.021*t+.0023*sin(4*tau*t+1.71*i),-.134+.002*cos(11*u+9*t)-.003*t,z-(.048+.007*sin(i*5.243))*t),.00211-.00051*t))
  tube(b,scarf,path,6)
 # Back strap of a well-used shoulder bag.
 belt=aged('Worn leather',0x371c0e,.511,.113,5.,.00031)
 for j in range(-4,5):
  tube(b,belt,[((x,y+.0034*j,z),.0043) for x,y,z in [
   (.16,.11,-.393),(.185,.108,-.211),(.187,.083,-.178),(.178,.026,-.178),(.176,-.046,-.202),(.175,-.065,-.28),(.196,-.078,-.426),(.223,-.059,-.56)]],8)
 mount(smooth(b.done()),root)
 for x in [-.112,.111]:
  mount(ell(coat,x,.078,-1.128,.102,.097,.536),root)
 far=armature(coat,True,'Sleeve, left');mount(far,root);far.location=(.178,.063,-.22);far.rotation_euler=(-.05,-.239,.006)
 lower=mount(armature(coat,False,'Forearm, left'),root)
 lower.location=(.246,.05,-.509);lower.rotation_euler=(-.53,.67,.207)
 # Her left glove stays curled around the worn bag strap.
 b=Batch('Twisted wrist at hip')
 m=aged('Driving glove',0x3c2115,.53,.054,16,.00012,.027)
 cloud(b,m,[(-.418,.007,.02,-.008,.008),(-.41,.03,.039,-.011,.008),(-.382,.038,.043,-.009,.005),(-.351,.028,.038,-.008,.004),(-.325,.025,.037,-.003,.005),(-.257,.038,.037,0,0)])
 for i in range(4):
  y=-.031+i*.019
  z=-.394-.009*cos(1.44*i)
  tube(b,m,[((.005,y,-.348),.016),((-.024,y,z),.013),((-.045,y,z-.006),.011),((-.061,y,z+.007),.011),((-.063,y,z+.029),.0102),((-.048,y,z+.032),.003)],11)
 tube(b,m,[((.003,-.031,-.328),.019),((-.031,-.038,-.361),.018),((-.044,-.043,-.396),.012),((-.047,-.038,-.403),.001)],13)
 mount(smooth(b.done()),lower)
 near=armature(coat,True,'Sleeve, right')
 fore=armature(coat,False,'Forearm, right')
 return root,near,fore
def hold():
 # A very soft leather driving glove. The thumb and wrist remain inside.
 b=Batch('The grip')
 m=aged('Soft calfskin',0x472a1d,.528,.025,16.2,.000227,.071)
 n=mat('Raised stitch',0x603723,.686)
 l=aged('Fitted seam',0x241816,.427,.098,8,.000186,.045)
 # continuous form wrist -> knuckles. theta=0 the leading surface.
 def palm():
  slices=[
   (.09,.134,-.001,.035,.031,-.02),
   (.089,.103,0,.039,.032,-.03),
   (.085,.096,.0,.04,.033,-.04),
   (.083,.092,.001,.038,.031,-.05),
   (.083,.089,.003,.039,.032,-.07),
   (.082,.085,.003,.037,.028,-.09),
   (.081,.08,.005,.039,.029,-.13),
   (.079,.054,.009,.037,.025,-.24),
   (.071,.028,.011,.036,.024,-.33),
   (.064,.009,.014,.037,.024,-.4),
   (.058,-.007,.017,.039,.025,-.39),
   (.05,-.03,.021,.042,.024,-.37),
   (.043,-.044,.023,.044,.023,-.41),
   (.038,-.054,.025,.044,.021,-.52),
   (.033,-.061,.027,.045,.021,-.77),
   (.03,-.066,.028,.044,.021,-1.03),
   (.027,-.071,.029,.043,.019,-1.22),
   (.022,-.073,.03,.042,.018,-1.44),
   (.015,-.074,.031,.041,.016,-1.58),
   (.002,-.076,.032,.036,.009,-1.61),
   (-.004,-.075,.032,.03,.005,-1.65)]
  P=[];F=[];N=56
  for i,(x,y,z,w,d,ang) in enumerate(slices):
   for j in range(N):
    a=j/N*tau
    wrinkle=.00081*sin(a*5+i*.58)+.00041*cos(a*7+i*.935)
    u=(d+wrinkle)*cos(a)
    if i>=11:u+=.0022*sin(sin(a)*12.761+i*.121)*sm(11,15,i)
    v=(w+wrinkle)*sin(a)
    P.append(V((x+cos(ang)*u,y+sin(ang)*u,z+v)))
    if i>0:
     U=i*N+j;W=i*N+(j+1)%N
     F.append((U-N,W-N,W,U))
  b.emit(P,F,m)
  for j in (8,47):
   tube(b,l,[(P[N*i+j],.00078)for i in range(len(slices))],7)
  for p in [-5,-1,3,7]:
   tube(b,n,[(P[N*i+p%N],.000531*sm(2,9,i))for i in range(4,len(slices)-4)],7)
  for i in [1,2,5,7]:
   tube(b,l,[(P[N*i+j%N],.00072)for j in range(N+1)],6)
 palm()
 for j in range(4):
  z=.060-j*.0203
  L=[.081,.093,.086,.069][j]
  pad=[.01172,.01131,.01075,.00991][j]
  s=[.0014,.0,-.0011,-.00273][j]
  v=[(.02,-.069,z-.003),(.013,-.074,z-.0006),(.007,-.075,z),(.002,-.075,z+.001),(-.021,-.073,z+.004),(-.026,-.073,z+.0047),(-.029,-.072,z+.0054),(-.031,-.071,z+.0056),(-.033,-.0709,z+.0059),(-.036,-.069,z+.0064),(.018-L*.77,-.065,z+.01+s),(.018-L*.8,-.064,z+.011+s),(.018-L*.84,-.063,z+.0119+s),(.018-L*.87,-.062,z+.0127+s),(.018-L*.93,-.060,z+.0133+s),(.018-L*.97,-.058,z+.0138+s),(.018-L,-.056,z+.0138+s)]
  if j==3:
   v=[p if i<4 or i>9 else (.746*p[0],p[1],p[2]) for i,p in enumerate(v)]
  rad=[1.16,1.165,1.103,1,.874,.913,.92,.88,.852,.843,.771,.797,.748,.763,.702,.544,.034]
  tube(b,m,[(p,r*pad) for p,r in zip(v,rad)],20,True)
  for side in [-1,1]:
   seamline=[]
   for i,(p,r)in enumerate(zip(v,rad)):
    u,v0,w=p
    q=V((u-.00022,v0-.679*r*pad,w+side*.735*r*pad))
    seamline.append((q,.000624))
   tube(b,l,seamline,7)
   for i in range(2,len(seamline)-2):
    a=seamline[i][0];c=seamline[i+1][0]
    o=V((0,-.00081,.0001*side))
    for h in range(0,int((a-c).length/.0023)+1):
     u=1./(int((a-c).length/.0023)+1)
     tube(b,n,[(a.lerp(c,h*u)+o,.000182),(a.lerp(c,(h+.69)*u)+o,.000183)],4)
  for i in[5,6,8,10,12]:
   r=rad[i]*pad
   u,v0,w=v[i]
   tube(b,m,[((u+.00084*sin(h*.39+i),v0-r*cos(h/5),w+r*sin(h/5)),.00046)for h in range(-4,5)],6)
 tube(b,m,[((.072,.028,.018),.019),((.054,.034,.044),.021),((.018,.049,.064),.014),((-.016,.065,.068),.013),((-.029,.065,.071),.002)],16,True)
 return smooth(b.done())
def sleevePose(upper,fore,shoulder,wrist,pole,k):
 a,b=.303,.284
 elbow=bend(shoulder,wrist,a,b,pole)
 for obj,p,q,L in [(upper,shoulder,elbow,a),(fore,elbow,wrist,b)]:
  obj.location=p;obj.rotation_mode='QUATERNION';obj.rotation_quaternion=(q-p).to_track_quat('-Z','Y')
  obj.scale.z=(q-p).length/L
  key(obj,'location','rotation_quaternion','scale',f=k)

