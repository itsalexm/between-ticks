"""Wrought iron waiting room, kiosks, departure boards and crowd."""
from shop import *
from steel import *
from extras import makeExtra, fabric
oak=aged('Weathered teak',0x6c4028,.42,0,.67,.0012,.09)
plaque=aged('Platform enamel',0x1d2930,.43,.33,1,.0004,.24)
timetable=mat('Train times',0xffb964,.46,.25,2.46)
font=fonts('bahnschrift.ttf');mono=fonts('consolab.ttf');bold=fonts('arialbd.ttf')
def pendulum(x,y,z,r):
 b=Batch('Dial')
 for dy,rad,h,m in [(0,1,.31,railpaint),(-.21,.911,.11,brass),(-.266,.866,.032,iron),(-.285,.831,.01,porcelain)]:
  b.cylinder(m,(x,y+(dy-h*.5)*r,z),(x,y+(dy+h*.5)*r,z),r*rad,68)
 def f(i,d,u,w):return (x+r*(sin(i*tau)*d+cos(i*tau)*u),y-w*r,z+r*(cos(i*tau)*d-sin(i*tau)*u))
 for i in range(60):
  g=.012 if i%5 else .025;h=.62 if i%5==0 else .72
  b.quad(seam,f(i/60,h,-g,.30),f(i/60,h,g,.30),f(i/60,.78,g,.30),f(i/60,.78,-g,.30))
 for i,l,w,d,m in [(-1.73/12,.475,.049,.311,seam),(.267,.662,.034,.324,seam)]:
  b.quad(m,f(i,-.116,-w,d),f(i,-.116,w,d),f(i,l,w,d),f(i,l,-w,d))
 arm=Batch('Counting down')
 arm.box(fabric(0xb42114),0,0,.302*r,.032*r,.014*r,.934*r)
 arm=at(arm.done(),(x,y-.339*r,z))
 for start in range(-1,9):
  a=(start-13)*tau/60
  for f,t in [(-1.68,a-.10472),(-.194,a-.10472),(.203,a+.008),(.67,a)]:
   arm.rotation_euler.y=t
   key(arm,'rotation_euler',f=1+(start+.42)*24+f)
 b.cylinder(brass,(x,y-.377*r,z),(x,y-.304*r,z),.06*r,14)
 b.box(railpaint,x,y,z+1.4*r,.086,.11,1.1*r)
 return b.done()
def setdress():
 r=random.Random(35202)
 b=Batch('Period trimmings')
 for x in [-4.81,8.86]:
  s=1 if x<0 else -1
  for i in range(-1,13):
   y=i*6
   for a in range(12):
    xx=x+.268*sin(a*tau/12);yy=y+.268*cos(a*tau/12)
    b.cylinder(railpaint,(xx,yy,1.32),(xx,yy,2.49),.027)
   for z,radius,h,m in [(1.24,.39,.146,railpaint),(1.36,.34,.12,iron),(1.43,.33,.014,brass),(2.53,.317,.045,iron),(4.76,.186,.134,railpaint),(4.69,.207,.033,brass)]:
    b.cylinder(m,(x,y,z),(x,y,z+h),radius,18)
   b.box(plaque,x,y-.238,3.395,.299,.092,.722)
   b.box(brass,x,y-.282,3.46,.223,.021,.535)
   b.box(plaque,x,y-.3,3.46,.202,.022,.508)
   b.cylinder(milk,(x,y-.31,3.568),(x,y-.321,3.568),.061,16)
   for q in range(6):b.box(brass,x,y-.314,3.412-q*.029,.163,.012,.009)
   if i%3==2:
    xx=x+1.31*s;z=4.111
    b.cylinder(railpaint,(x,y,5.166),(xx+.13*s,y,5.166),.062)
    pendulum(xx,y,z,.541)
   if i in (1,4,7,10):
    sx=x-1.69*s
    b.box(plaque,sx,y,4.03,2.823,.192,1.334)
    b.box(iron,sx,y,4.728,2.944,.265,.112)
    b.box(tungsten,sx,y-.071,4.661,2.784,.068,.031)
    b.box(brass,sx,y,3.347,2.89,.216,.075)
    for j in (-1,1):b.box(railpaint,sx+j,y,5.173,.041,.073,.95)
    lettering('DEPARTURES',milk,(sx-.432,y-.105,4.466),.131,bold)
    for j,dest in enumerate(['Harbour     Boarding','Eastgate    Expected','Park Lane   Expected','North Pier  Boarding']):
     b.box(iron,sx,y-.095,4.356-j*.213,2.65,.021,.012)
     lettering(dest,timetable,(sx,y-.109,4.243-j*.21),.175,mono)
   if i%2==0 and i%3!=2:
    sx=x+1.906*s;hy=y+.078
    for a in [-.74,.74]:b.cylinder(railpaint,(sx+a,hy,4.065),(sx+a,hy,5.56),.021,7)
    b.box(brass,sx,hy,3.984,1.99,.234,.483)
    b.box(plaque,sx,hy-.022,3.984,1.954,.247,.439)
    lettering('NIGHT LINE' if s==1 else 'NORTH PIER',porcelain,(sx+.08,hy-.157,3.982),.225,bold)
    b.cylinder(brass,(sx-.744,hy-.159,3.98),(sx-.744,hy-.145,3.98),.145,22)
    b.cylinder(seam,(sx-.744,hy-.164,3.98),(sx-.744,hy-.16,3.98),.124,22)
    for sign in [-1,1]:
     b.cylinder(milk,(sx-.744-.062*s,hy-.166,3.98+.048*sign),(sx-.744+.046*s,hy-.166,3.98),.019)
   sx=x-.15*s
   sy=y+3
   if i%3!=2:
    for a in [-1,1]:
     b.box(iron,sx,sy+a,1.365,.09,.088,.49)
     b.box(iron,sx,sy+a,1.586,.522,.069,.063)
     b.box(iron,sx-.254*s,sy+a,1.84,.064,.07,.644)
    for a in range(5):b.box(oak,sx+s*(a-2)*.102,sy,1.617,.089,2.533,.053)
    for a in range(3):b.box(oak,sx-.22*s,sy,1.808+a*.123,.046,2.533,.103)
    for j in [-1,1]:
     b.cylinder(iron,(sx+.18*s,sy+j*1.06,1.616),(sx+.18*s,sy+j*1.06,1.821),.024)
     b.cylinder(iron,(sx-.19*s,sy+j*1.06,1.821),(sx+.18*s,sy+j*1.06,1.821),.024)
   else:
    b.box(railpaint,x,sy,2.31,.213,1.84,2.36)
    b.box(timetable,x,sy,2.44,.259,1.64,1.995)
    b.box(plaque,x,sy,2.42,.265,1.49,1.891)
    for j in range(10):
     b.box(brass,x,sy,2.877-.113*j,.272,1.22,.02)
     b.box(choice([milk,brass]),x,sy-.49+.06*j,2.877-.113*j,.28,.07,.058)
   xx=x-s*5.035
   for j in (-1,1):
    b.box(iron,xx,y+j*2.78,2.977,.53,.393,3.78)
    b.box(iron,xx,y,4.07,.697,5.93,.191)
    for k in range(7):
     b.box(choice([milk,tungsten,brass,oak]),xx-.046*s,y+(k-3)*.72,3.584,.39,.667,.673)
     b.box(choice([oak,iron,plaque,railpaint]),xx-.13*s,y+(k-3)*.72,2.213,.523,.68,2.)
    b.box(railpaint,xx+.49*s,y,3.33,1.384,5.83,.138)
    b.box(tungsten,xx+1.182*s,y,3.306,.016,5.72,.083)
   if i<7:light('News stand',(xx+.501*s,y,3.241),0xffba7f,174,3.43,(x,y,1.82),.633)
 for x in (-1.69,5.75):
  for i in range(13):
   y=6*i+2.68
   b.box(seam,x,y,.928,.02,.69,.10)
   b.box(tungsten,x,y,.941,.026,.557,.029)
  for i in range(37):
   xj=x+(-1.67 if x<0 else 1.67)+r.uniform(-.88,.87);y=r.uniform(-2,31)
   a=r.uniform(.014,.056)
   b.quad(choice([oak,brass,railpaint,iron]),(xj,y,1.144),(xj+a,y-.012,1.145),(xj+.86*a,y+a,1.148),(xj,y+.61*a,1.145))
 b.done()
 box(iron,2.1,24.,-.236,10.4,168,.164)
 return b

def queue(train):
 r=random.Random(43215)
 traveller=lambda x,y,a=1.57,k='wait',**kwargs:makeExtra(x,y,1.145,a,k,**kwargs)
 traveller(-3.531,4.872,2.125,'phone',gender='woman',turn=(1.64,.81),coat=0x252327,scarf=0xaa6b28,baggage=False)
 traveller(-3.145,6.23,2.289,gender='man',turn=(2.01,.41),scale=1.063,coat=0x293844,scarf=0x745948,baggage=True)
 traveller(-3.33,10.69,2.79,turn=(2.31,-.667),coat=0x84462b)
 traveller(-3.13,11.412,2.174,turn=(1.76,.778),scale=.727)
 traveller(-4.122,3.922,pi,'walk',coat=0x4d4340,speed=1.17,baggage=False)
 for y in [14.65,16.4,17.34,20.24,22.14,22.91,23.8,26.92,27.94,29.2,31.1,36.66,37.5,41.04,42.44,48.04,49.9,50.9]:
  traveller(r.uniform(-3.42,-2.83),y,r.uniform(1.35,2.555),r.choice(['wait','phone','wait']),turn=(r.uniform(.64,3.5),r.uniform(.3,.71)))
 for y in [17.97,21.19,23.7,29.54,30.9,35.69]:
  traveller(-4.012,y,-.013,'walk',baggage=False,speed=r.uniform(.97,1.14))
 for j in (-1,1):
  x=-4.88 if j<0 else 8.91
  for y in [3.47,8.617,9.26,21.44,26.9,32.73]:
   makeExtra(x,y,1.146,-pi*.487*j,'seat')
  for i in [3.,9.,14.033,22.063,28.,32.,33.34,38.3]:
   traveller(x+1.123*j,i,pi,'walk',speed=r.uniform(1,1.15))
   traveller(x+2.12*j,i+6,0,'walk',speed=r.uniform(.96,1.09))
 for y in [1.,4.,6.1,9.14,10.22,11.37,14.1,16.72,17.67,20.99,21.85,24.9,25.83,26.6,28.53,32.,35.,40.,42.3,43.85,47.94]:
  traveller(r.uniform(6.527,7.178),y,-r.uniform(1.33,2.34),r.choice(['wait','phone','wait']),turn=(r.uniform(.28,4.1),r.uniform(-.8,-.23)))
 for y in [4.5,6.12,11.03,12.17,17.23,19.73,27.43,31.47]:
  traveller(8.05,y,.012,'walk',speed=r.uniform(1.1,1.2))
 for j in (0,1):
  for i,y in enumerate([3.97,4.59,5.58,6.81,8.54,9.29,11.61,12.87,13.79,15.117,16.61]):
   if i in (3,9):makeExtra(-.93,j*17.68+y,1.128,1.14,'phone',parent=train)
   elif i in (4,7):makeExtra(-.921,j*17.68+y,1.136,-2.,'wait',baggage=False,parent=train)
   else:makeExtra(-.299,j*17.68+y,1.133,-1.57,'seat',parent=train)
