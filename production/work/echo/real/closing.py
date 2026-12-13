"""The last sliver of the platform, seen from inside the train."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from shop import *
from steel import iron,railpaint,brass,tungsten,lamp,milk,seam,verdigris
from extras import makeExtra,stack,bend,setBone
from thread import tube,cloth
from station import pendulum

# The carriage is on the negative Y side. The sill is the height datum.
sky(0x5c7a9b,.095)
scene.view_settings.exposure=-1.155
scene.render.motion_blur_shutter=.401
camData.dof.aperture_ratio=1.41
scene.cycles.transparent_max_bounces=8
scene.cycles.sample_clamp_indirect=4.6
random.seed(71824)

def ground(name,c,rough=.34,metal=.78):
 m=mat(name,c,rough,metal,0,.146)
 sh=principle(m);setvalue(sh,'Coat Roughness',rough*.438)
 setvalue(sh,'Anisotropic IOR Level',.386)
 p=coords(m)
 press=noise(m,2.72,4,.24,p)
 brush=noise(m,1.,2.1,.219,scaleUV(m,p,(8,23,532)))
 score=noise(m,1.,3,.273,scaleUV(m,p,(89,42,3.81)))
 smudge=mixNode(m,press,score,.292)
 value=mixNode(m,smudge,brush,.321)
 inp(m,ramp(m,value,.267,.745,tuple(k*.52 for k in lin(c)),tuple(k*1.212 for k in lin(c))),sh,'Base Color')
 inp(m,ramp(m,value,.284,.686,(rough*.634,)*3,(rough*1.381,)*3),sh,'Roughness')
 bump(m,brush,.000079,.407)
 return m

steel=ground('Hairline stainless',0xb1bab9,.293)
lip=ground('Polished return',0xd6d0bb,.199,.91)
dark=ground('Smoked metal',0x3c464a,.36)
gasket=aged('Vulcanised rubber',0x15181a,.556,.034,4.22,.00016)
black=mat('Pile weather seal',0x0c1011,.803)
vinyl=aged('Transit vermilion',0xa13424,.291,.19,1.7,.00011,.37)
clad=aged('Cabin enamel',0xb2aaa0,.33,.24,1.23,.00023,.311)
carbon=aged('Seat edge',0x1b2b37,.52,.15,1.5,.00022)
floor=aged('Abraded lino',0x393337,.56,.058,.54,.00064)
mahogany=aged('Panelled counter',0x5b3625,.381,.117,.84,.0012,.27)
ivory=mat('Carriage strip',0xbee5f3,.37,.18,4.6)
gold=mat('Platform lamps',0xffb968,.42,.09,11.6)
flame=mat('Last light',0xffb441,.31,.017,16.8)
fibre=mat('Light leaking through the seal',0xffac42,.41,.06,.073)
leak=principle(fibre).inputs['Emission Strength']
shade=mat('Bottle-green glass',0x6697aa,.56,.03,.286)
low=mat('Backshop light',0xf18a42,.56,.112,.843)
fringe=mat('Burnished amber',0xfdb258,.412,.41,1.382)

def paneMaterial():
 m=mat('Cold window',0x566265,.127,.54,0,.34)
 n=principle(m)
 p=coords(m)
 rain=noise(m,1.62,4,.211,scaleUV(m,p,(31.,33.,.962)))
 finger=noise(m,8.,4,.323,p)
 mist=noise(m,3.694,3,.671,p)
 grain=noise(m,371.,1.88,.23,p)
 haze=mixNode(m,mixNode(m,mist,finger,.57),rain,.336)
 inp(m,ramp(m,haze,.404,.676,(.061,)*3,(.281,)*3),n,'Roughness')
 setvalue(n,'Coat Roughness',.093)
 bump(m,mixNode(m,rain,grain,.037),.00181,.617)
 fog=ramp(m,haze,.354,.626,(.563,)*3,(.167,)*3)
 fac=node(m,'Fresnel');inp(m,1.54,fac,0)
 transmit=mathNode(m,'MULTIPLY',fog,mathNode(m,'SUBTRACT',1.,fac.outputs[0]))
 trans=node(m,'BsdfTransparent');inp(m,rgba(0xe6edf0),trans,0)
 mix=node(m,'MixShader');inp(m,transmit,mix,0);inp(m,n.outputs[0],mix,1);inp(m,trans.outputs[0],mix,2)
 wire(m,mix.outputs[0],m.node_tree.nodes.get('Material Output').inputs[0])
 return m

pane=paneMaterial()
dew=mat('Condensation',0xd6ebed,.131,.324,0,.67)
setvalue(principle(dew),'Coat Roughness',.074)
setvalue(principle(dew),'Transmission Weight',.613)
setvalue(principle(dew),'IOR',1.334)

def rounded(x,y,z,w,h,r,n=10):
 pts=[]
 for j in range(4):
  a=x+(w*.5-r)*(1 if j in [0,3] else -1)
  b=z+(h*.5-r)*(1 if j<2 else -1)
  for i in range(n+1):
   t=.5*pi*(j+i/n)
   pts.append((a+r*cos(t),y,b+r*sin(t)))
 return pts

def band(b,m,a,d):
 for i in range(len(a)):
  j=(i+1)%len(a)
  b.quad(m,a[i],a[j],d[j],d[i])

def fastener(b,x,y,z):
 b.cylinder(steel,(x,y+.004,z),(x,y-.001,z),.0063,16,.0056)
 b.cylinder(dark,(x,y-.0009,z),(x,y-.00132,z),.00203,6)

def dropField(b,x):
 # Very shallow spherical caps with a flatter contact angle at the top.
 for i in range(767):
  u=uniform(-.198,.198);z=uniform(.812,1.981)
  a=uniform(.00057,.00128)+rand()**6*.00362
  if abs(u)<.153 and z<1.83 and rand()<.439:continue
  pts=[]
  for j,(r,y) in enumerate([(1.,-.00008),(.871,-.284),(.492,-.521),(.037,-.653)]):
   for k in range(7):
    t=k*tau/7
    pts.append((x+u+a*r*cos(t),-.0021+a*y,z+a*r*(1.221+.316*sin(t))*sin(t)))
  b.emit(pts,[(j*7+k,j*7+(k+1)%7,(j+1)*7+(k+1)%7,(j+1)*7+k) for j in range(3) for k in range(7)],dew)
 for i in range(14):
  dx=x+choice([-1,1])*uniform(.119,.188)
  z=uniform(.931,1.91)
  size=.031+rand()*.122
  path=[]
  for j in range(9):
   q=j/8
   path.append(((dx+.00116*sin(i+j*.886),-.0021,z-q*size),.000084+q**4*.000821))
  tube(b,dew,path,5)
 return b

def rivulet(anchor,x,z,start,end,d,wind):
 # Condensation catches at the leading bead, slips, and leaves a film.
 # The film and the meniscus share a mesh so the tail stays on the glass.
 def points(q):
  pts=[]
  D=.004+d*q
  for j in range(27):
   v=j/26
   f=v*D
   a=.00008+.00042*v+.00011*sin(f*314)
   if j>=22:a=[.00093,.00184,.00248,.00272,.00036][j-22]
   a*=.59+.41*sm(0,.13,q)
   for k in range(10):
    r=k*tau/10
    pts.append((x+.00144*sin(f*47.+wind)+.016*wind*f+a*cos(r),-.00211-.702*a*sin(r),z-f))
  return pts
 ob=smooth(mesh('Running condensation',points(0),[(j*10+k,j*10+(k+1)%10,(j+1)*10+(k+1)%10,(j+1)*10+k) for j in range(26) for k in range(10)],dew))
 mount(ob,anchor)
 ob.shape_key_add(name='Rest')
 prior=None
 for j in range(1,16):
  k=ob.shape_key_add(name='Slip')
  for v,p in zip(k.data,points(j/15)):v.co=p
  q=(j-1)/15
  fr=1+24*lerp(start,end,q+.044*sin(q*pi*4))
  if prior:
   prior.value=1;key(prior,'value',f=fr)
   prior.value=0;key(prior,'value',f=1+24*lerp(start,end,j/15+.044*sin(j/15*pi*4)))
  k.value=0;key(k,'value',f=fr)
  prior=k
 prior.value=1;key(prior,'value',f=1+24*end)
 for fc in ob.data.shape_keys.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
  for k in fc.keyframe_points:k.interpolation='LINEAR'

def door(s):
 anchor=empty('Left sliding leaf' if s<0 else 'Right sliding leaf')
 b=Batch('Pressed stainless door')
 x=.368*s;z=1.399
 def contour(width,height,r,y,mid=z):
  return rounded(x,y,mid,width,height,r)
 back=contour(.685,2.167,.011,.045,1.093)
 prior=back
 # Window width and the nested cast shoulders match the exterior.
 for w,h,r,y,mid,m in [
   (.693,2.176,.012,.039,1.093,dark),(.693,2.176,.012,-.034,1.093,dark),
   (.688,2.171,.011,-.043,1.093,lip),(.679,2.164,.011,-.046,1.093,steel),
   (.624,1.546,.128,-.046,z,steel),(.599,1.518,.123,-.045,z,steel),
   (.584,1.503,.126,-.036,z,dark),(.571,1.49,.123,-.035,z,dark),
   (.549,1.469,.117,-.043,z,steel),(.525,1.444,.11,-.052,z,lip),
   (.503,1.423,.104,-.054,z,steel),(.491,1.411,.102,-.052,z,dark),
   (.487,1.406,.098,-.048,z,lip),(.461,1.382,.096,-.044,z,gasket),
   (.447,1.368,.093,-.038,z,black),(.433,1.352,.089,-.022,z,gasket),
   (.428,1.348,.09,-.002,z,seam),(.428,1.348,.09,.022,z,gasket),
   (.442,1.359,.096,.036,z,black),(.47,1.389,.094,.045,z,dark)]:
  nxt=contour(w,h,r,y,mid)
  band(b,m,prior,nxt)
  prior=nxt
 band(b,steel,prior,back)
 seal=Batch('Compression seal')
 for X,Y,w,h,m in [(.014,-.012,.027,.082,gasket),(.019,-.053,.033,.012,gasket),(.009,-.056,.009,.014,black),
                   (.025,-.056,.004,.009,dark),(.033,-.048,.011,.014,lip),(.04,-.047,.003,.009,seam)]:
  seal.box(m,s*X,Y,1.096,w,h,2.162)
 seal.box(fibre,.002*s,-.049,1.091,.0034,.013,2.156)
 seal.box(lip,.004*s,-.0567,1.091,.0026,.0011,2.156)
 for X in [.069,.671]:
  for f in [.116,.58,2.123]:fastener(b,X*s,-.048,f)
 seal.box(vinyl,x,-.0471,.517,.673,.0021,.127)
 seal.box(lip,x,-.0485,.452,.676,.0039,.005)
 seal.box(steel,x,-.048,.176,.661,.009,.265)
 for h in [.091,.172,.253]:seal.box(dark,x,-.051,h,.611,.004,.014)
 rr=rounded(x,-.002,1.399,.433,1.354,.091)
 glass=mesh('Glass with a breath of frost',rr,[tuple(range(len(rr)))],pane)
 drops=smooth(dropField(Batch('Mist beads'),x).done())
 for o in [b.done(),seal.done(.0012),glass,drops]:mount(o,anchor)
 if s<0:
  rivulet(anchor,-.236,1.637,2.13,5.49,.191,-1.27)
  rivulet(anchor,-.469,1.413,1.36,3.56,.089,.818)
 else:
  rivulet(anchor,.274,1.485,3.43,6.18,.128,1.12)
  rivulet(anchor,.477,1.769,.724,3.127,.162,-.74)
 return anchor

left,right=door(-1),door(1)

def carriage():
 b=Batch('The carriage')
 b.box(floor,0,-1.45,-.041,12.,2.823,.087)
 b.box(clad,0,-1.46,2.341,13,2.91,.143)
 b.box(carbon,0,-2.93,1.120,11.,.121,2.421)
 b.box(dark,0,.078,2.381,11.,.271,.407)
 b.box(clad,0,-.104,2.227,9.,.161,.206)
 b.box(dark,0,-.016,2.185,2.981,.272,.047)
 b.box(lip,0,-.092,2.174,2.961,.093,.009)
 b.box(steel,0,-.008,.001,2.739,.443,.012)
 for dy in (-.126,-.056,.027,.073):b.box(seam,0,dy,.009,2.811,.014,.005)
 for s in [-1,1]:
  b.box(carbon,s*2.012,.119,.412,2.614,.125,.837)
  b.box(dark,s*.783,.096,1.11,.083,.101,2.18)
  b.box(seam,s*.746,.107,1.086,.026,.186,2.187)
  b.box(pane,s*2.014,.092,1.451,2.43,.009,1.287)
  b.box(iron,s*2.032,.113,2.138,2.528,.18,.179)
  b.box(clad,s*3.43,.104,1.181,.167,.176,2.417)
  b.box(railpaint,s*1.079,-2.853,1.225,2.087,.032,1.13)
  b.box(iron,s*.828,-2.826,1.47,1.519,.021,.904)
  b.box(dark,s*.828,-2.806,1.47,1.391,.017,.821)
  b.cylinder(lip,(s*.787,-.243,.043),(s*.787,-.243,2.123),.024,32)
  for zz in [.194,.633,1.961]:
   b.cylinder(steel,(s*.787,-.243,zz),(s*.787,-.243,zz+.051),.033,24)
   b.cylinder(dark,(s*.787,-.243,zz+.013),(s*.787,-.243,zz+.024),.034,24)
  b.box(carbon,s*1.934,-1.818,.361,2.219,.71,.723)
  b.box(steel,s*1.954,-1.92,.728,2.211,.687,.041)
  b.box(clad,s*1.991,-2.82,1.917,4.2,.168,.127)
  b.cylinder(lip,(s*.563,-2.61,.07),(s*.563,-2.61,2.272),.019,16)
 for y in [-.44,-2.61]:
  b.box(dark,0,y,2.231,6.33,.325,.103)
  b.box(ivory,0,y,2.175,5.728,.136,.014)
 b.done(.0026)
carriage()

def station():
 b=Batch('The concourse')
 b.box(iron,0,7.25,-.13,32,14,.236)
 pavement=aged('Damp sandstone',0x75614b,.238,.24,1.81,.0017,.292)
 for i in range(-8,8):
  for j in range(8):b.box(pavement,i*1.16,1.+j*1.18,-.052,1.154,1.169,.085)
 b.box(brass,0,.56,-.007,23,.183,.008)
 for j in range(-3,4):
  x=.11+j*3.28
  b.box(railpaint,x,9.5,2.11,3.268,.911,4.226)
  b.box(mahogany,x,8.928,1.225,3.19,.197,2.447)
  b.box(iron,x,8.716,2.457,3.191,.65,.196)
  b.box(brass,x,8.367,2.418,3.144,.07,.073)
  b.box(tungsten,x,8.36,2.377,2.939,.061,.036)
  for i in range(-3,4):
   u=x+i*.421
   b.box(choice([low,low,low,milk,fringe,tungsten]),u,8.781,1.943,.404,.034,.713)
   b.box(brass,u,8.777,1.443,.419,.083,.074)
   b.box(railpaint,u,8.723,1.234,.421,.059,.393)
   b.box(choice([brass,mahogany,railpaint]),u+.16,8.687,1.863,.062,.192,.639)
   for k in range(3):
    hh=uniform(.062,.227)
    b.box(choice([mahogany,brass,railpaint,verdigris]),u-.139+k*.104,8.669,1.577+hh*.5,.086,.175,hh)
   for k in range(2):
    b.cylinder(choice([lamp,gold,fringe,milk]),(u-.11+k*.185,8.497,2.266),(u-.11+k*.185,8.527,2.266),.025,12)
   b.box(brass,u,8.661,2.141,.413,.046,.028)
  b.box(shade,x,8.973,3.025,2.876,.095,.527)
  b.box(iron,x,8.867,3.083,2.976,.05,.041)
  for i in range(-4,5):
   b.box(iron,x+i*.328,8.902,3.061,.047,.075,.635)
   b.box(choice([matSky,shade,fringe,low,shade]),x+i*.328+.162,8.904,2.911,.274,.014,.249)
  b.box(iron,x,8.904,3.414,3.283,.19,.16)
  b.box(brass,x,8.907,3.375,3.268,.084,.023)
 # Deep cast iron colonnade with turned bases and bell lamps.
 for j in range(-3,3):
  x=(j+.5)*4.21
  y=4.73
  for lo,up,r,m in [(-.02,.18,.365,railpaint),(.18,1.11,.238,railpaint),(1.11,1.23,.289,brass),
                     (1.23,1.33,.235,verdigris),(1.33,3.746,.143,railpaint),(3.746,3.96,.291,iron)]:
   b.cylinder(m,(x,y,lo),(x,y,up),r,18)
  for s in [-1,1]:
   b.cylinder(iron,(x,y,2.724),(x+s*.931,y,3.77),.057)
   b.cylinder(railpaint,(x,y,3.09),(x+s*1.153,y,3.71),.042)
   xx=x+s*1.212
   for a,z,z1,r,r2,m in [(0,3.1,3.805,.028,.028,iron),(0,2.928,3.157,.296,.072,railpaint),
                         (0,2.886,2.93,.305,.296,brass),(0,2.843,2.89,.271,.281,lamp),(0,2.796,2.842,.082,.149,milk)]:
    b.cylinder(m,(xx,y,z),(xx,y,z1),r,26,r2)
   if abs(xx)<5:light('Pendant on the platform',(xx,y,2.784),0xffaa57,95,.578,(xx,y-.4,.528))
 b.box(railpaint,0,4.73,3.81,26,.249,.316)
 b.box(brass,0,4.61,3.717,26,.025,.04)
 b.box(iron,0,8.38,3.92,26,.361,.369)
 for k in range(-16,17):
  x=.721*k;b.box(railpaint,x,8.53,4.876,.079,.074,1.691)
  b.box(matSky,x+.36,8.645,4.871,.721,.102,1.683)
 # Tall lit entrance at the centre of the concourse below the clock.
 b.box(iron,0,8.385,1.284,1.381,.081,2.664)
 b.box(low,0,8.326,1.23,1.264,.061,2.419)
 b.box(fringe,0,8.299,1.232,1.122,.014,2.41)
 for s in [-1,1]:
  b.box(brass,.526*s,8.268,1.202,.049,.082,2.346)
  b.box(tungsten,.312*s,8.253,1.132,.357,.046,2.201)
  b.box(mahogany,.153*s,8.201,1.188,.021,.068,2.331)
  for k in range(5):b.box(brass,.328*s,8.197,.31+k*.419,.369,.019,.018)
 b.box(flame,0,8.245,1.241,.257,.049,2.409)
 b.box(tungsten,0,8.214,2.423,1.183,.081,.057)
 b.box(iron,0,8.256,2.532,1.514,.264,.097)
 b.box(railpaint,0,6.731,3.656,4.231,.173,.17)
 b.box(brass,0,6.633,3.574,4.225,.041,.036)
 b.done(.003,2)
 pendulum(.026,6.64,2.881,.356)
matSky=mat('Glazed roof',0x6399c8,.26,.082,.559)
station()

def winter(o,c,cap,strap=False):
 coat=next(x for x in o.children if x.name.startswith('Overcoat'))
 head=next(x for x in o.children if x.name.startswith('Passenger'))
 b=Batch('Looped winter scarf')
 knit=cloth('Knitted wrap',c)
 match=tuple(x*.734 for x in lin(c))
 trim=cloth('Binding yarn',match)
 stack(b,knit,[(.407,.147,.142,0,-.036),(.424,.162,.178,0,-.036),(.437,.179,.188,0,-.036),
               (.445,.188,.183,0,-.031),(.466,.182,.176,0,-.022),(.479,.169,.166,0,-.023),
               (.485,.176,.179,0,-.021),(.493,.184,.19,0,-.021),(.511,.171,.184,0,-.024),
               (.526,.163,.167,0,-.011),(.534,.155,.168,0,-.011),(.548,.158,.169,0,-.015),
               (.567,.148,.152,0,-.004),(.602,.132,.136,0,.003),(.618,.091,.104,0,-.006),
               (.582,.062,.088,0,-.018)],36,.052)
 for j in range(4):
  path=[]
  for i in range(57):
   a=i*tau/56
   rp=.18-.011*j+.006*cos(a*3+j*.91)
   path.append(((rp*cos(a),-.024+j*.006+(rp+.012)*sin(a),.44+j*.04+.014*cos(a+.7*j)+.007*sin(4*a)),.0057))
  tube(b,knit if j!=1 else trim,path,7)
 if cap and not strap:
  side=1 if c==0xb78747 else -1
  b.p=[(x*.982,y,z-.043*sm(.438,.618,z)+side*.097*x) for x,y,z in b.p]
 mount(smooth(b.done()),coat)
 b=Batch('Wool ribs' if cap else 'Loose strands')
 if cap:
  rows=[(.185,.1,.114),(.19,.112,.135),(.204,.115,.136),(.237,.112,.135),(.249,.109,.133),(.254,.098,.124)]
  stack(b,knit,rows,68,.011)
  for i in range(79):
   a=i*tau/79
   tube(b,trim if i%8==1 else knit,[((rx*cos(a+.353*z),ry*sin(a+.353*z),z+.0023*sin(4*a)),.0033) for z,rx,ry in rows],6)
 else:
  luster=mat('Chestnut strands',0x331a14,.44,.08)
  for s in [-1,1]:
   for i in range(46):
    u=i/46
    path=[]
    for j in range(16):
     q=j/15
     a=.82+2.09*q-.337*u
     path.append(((s*(.088+.009*sin(i*.947)-.052*u*q*q)*sin(a),.028+.127*q-.052*u*u,.142+.097*u-.082*q*q+.012*sin(i+q*4.38)),.00127))
    tube(b,luster,path)
 mount(smooth(b.done()),head)
 if strap:
  leather=aged('Worn leather strap',0x4a281d,.448,.133,.191,.00039,.173)
  b=Batch('Cross-body strap')
  path=[(-.173,-.149,.326),(-.174,-.112,.45),(-.161,-.059,.51),(-.155,.006,.526),
        (-.151,.067,.514),(-.132,.111,.47),(-.109,.148,.419),(-.052,.166,.326),
        (.015,.153,.234),(.099,.113,.117),(.163,.107,.036),(.21,.078,-.027)]
  b.emit([(x+d*.026,y,z) for x,y,z in path for d in (-1,1)],[(i,i+2,i+3,i+1) for i in range(0,2*len(path)-2,2)],leather)
  for d in (-1,1):
   tube(b,leather,[((x+d*.026,y,z),.0025) for x,y,z in path])
  for z in [.432,.417]:
   b.cylinder(brass,(-.146,.146,z),(-.078,.146,z),.0036)
  mount(b.done(),coat)

def handOnStrap(o):
 # The commuter waiting on the right catches his satchel strap at the chime.
 coat=next(x for x in o.children if x.name.startswith('Overcoat'))
 b=Batch('Shoulder bag')
 hide=aged('Oiled satchel',0x422d23,.492,.10,.375,.0003,.069)
 path=[(.152,.207,.016),(.174,.103,.394),(.157,.063,.496),(.161,.011,.521),
       (.163,-.054,.514),(.159,-.126,.459),(.151,-.158,.387),(.141,-.171,.338),
       (.112,-.173,.236),(.065,-.17,.136),(.019,-.164,.041)]
 for k in [-1,1]:
  tube(b,hide,[((x+k*.021,y,z),.0033) for x,y,z in path],6)
 b.emit([(x+.021*k,y,z) for x,y,z in path for k in (-1,1)],[(j,j+2,j+3,j+1) for j in range(0,len(path)*2-2,2)],hide)
 for z in [.36,.379]:b.cylinder(brass,(.12,-.173,z),(.164,-.173,z),.0036)
 mount(b.done(),coat)
 b=Batch('Knapsack')
 stack(b,hide,[(-.184,.137,.063,.099,.237),(-.173,.173,.092,.096,.237),(-.134,.177,.087,.094,.237),
               (.068,.174,.096,.104,.238),(.127,.171,.089,.103,.238),(.154,.14,.056,.103,.238)],28,.038)
 stack(b,hide,[(.021,.165,.099,.11,.243),(.043,.177,.101,.11,.243),(.135,.166,.088,.105,.243),
                (.152,.148,.073,.105,.243),(.163,.127,.041,.105,.243)],25,.034)
 for x in [.022,.192]:
  b.box(hide,x,.324,.048,.039,.014,.137)
  b.box(brass,x,.332,.007,.042,.011,.029)
 mount(smooth(b.done()),coat)
 arm=[a for a in o.children if a.name.startswith('Sleeve') and a.location.x>0]
 upper,lower=sorted(arm,key=lambda a:-a.location.z)
 def poses(ob):
  curves=ob.animation_data.action.layers[0].strips[0].channelbags[0].fcurves
  tracks=sorted([c for c in curves if c.data_path=='location'],key=lambda c:c.array_index)
  return [V([c.evaluate(f) for c in tracks]) for f in range(-1,156,11)]
 for fr,p,r in zip(range(-1,156,11),poses(upper),poses(coat)):
  t=(fr-1)/24
  hold=sm(.124,1.514,t)
  q=V((lerp(.213,.174,hold),lerp(-.094,-.238,hold)-.158*sin(hold*pi),r.z+lerp(-.153,.228,hold)))
  elbow=bend(p,q,.318,.294,(.35+.24*hold,1-.93*hold,-.25-.87*hold))
  setBone((upper,.318),p,elbow,fr)
  setBone((lower,.294),elbow,q,fr)

def crowd():
 r=random.Random(4574)
 def stepLeft(o,t):
  o.location.x-=.053*sm(.67,2.411,t)
  o.rotation_euler.z+=.401*sm(.72,2.714,t)
 def stepRight(o,t):
  o.location.x-=.036*sm(.344,1.61,t)-.056*sm(1.652,2.897,t)
  o.rotation_euler.z-=.273*sm(.917,2.191,t)
 def depart(o,t):
  o.rotation_euler.z-=.686*sm(2.589,5.12,t)
 # Two riders in the foreground leave the camera a gap between shoulders.
 a=makeExtra(-.648,-.697,0,pi+.16,'wait',gender='man',coat=0x27343b,scarf=0x704635,
             scale=1.025,baggage=False,turn=(.21,.414),seed=162,ride=stepLeft)
 winter(a,0x76422b,True,True)
 a=makeExtra(.694,-.832,0,pi-.149,'wait',gender='woman',coat=0x352a2c,scarf=0x9c683a,
             scale=.959,baggage=False,turn=(.581,-.412),seed=213,ride=stepRight)
 winter(a,0xa26d39,False)
 # A distracted rider looks up at the chime. The person beside her has
 # already started to turn back toward the stairs.
 a=makeExtra(-.516,1.21,0,.374,'phone',gender='woman',coat=0x3b4657,scarf=0xb88a44,scale=.936,
             baggage=False,turn=(.207,.551),seed=39)
 winter(a,0xb78747,True)
 a=makeExtra(.552,1.531,0,-.813,'wait',gender='man',coat=0x253035,scarf=0x8e4934,scale=1.034,
             baggage=False,turn=(1.265,.536),seed=78,ride=depart)
 winter(a,0x904633,True)
 handOnStrap(a)
 for x in [-3.84,-2.89,-1.824,-1.203,1.293,1.975,3.146,3.828]:
  makeExtra(x,r.uniform(1.13,1.85),0,r.uniform(-1,1),r.choice(['phone','wait','wait']),timer=6,turn=(r.uniform(.21,3.96),r.uniform(-1.06,1.15)),baggage=False)
 for n,(y,sgn,pace,points) in enumerate([(2.613,1,1.486,[-5.46,-2.986,-.328,1.417]),(3.481,-1,1.13,[5.361,2.023,-.427,-1.692]),(5.633,1,.862,[-4.519,-2.751,-.637,2.712]),(7.681,-1,1.317,[6.168,3.817,1.778,-.743,-2.498])]):
  for k,x in enumerate(points):
   makeExtra(x,y,0,sgn*pi/2,'walk',timer=6,turn=(r.uniform(.5,4.2),r.uniform(-.633,.56)),
             speed=pace,phase0=r.random(),scale=r.uniform(.914,1.054),baggage=k==1,seed=n*10+k)
 for x in [-4.57,-3.108,-2.536,-1.693,-.777,.922,1.736,2.618,3.804,4.851]:
  makeExtra(x,6.61,0,r.uniform(2.669,4.27),r.choice(['wait','phone','wait']),timer=6,baggage=False)
crowd()
for s in (-1,1):
 light('Concourse',(s*3.214,7.319,2.481),0xffb76b,376.,1.811,(s*.476,1.261,1.224),.693)
 light('Counter glow',(s*1.025,8.411,2.164),0xffa44d,134.,1.914,(s*.71,3.13,.679),.614)
 light('Late blue sky',(s*3.69,3.691,5.817),0x7ccdff,739.,2.881,(s*1.681,1.211,1.733),3.147)
light('Clock glow',(.08,5.386,3.53),0xffc471,26.,.473,(.021,6.64,2.68),.639)
light('Between the commuters',(-.761,2.121,2.291),0xffab5c,69.,.461,(-.136,.21,1.524),1.43)
light('Rim on the right coat',(1.639,2.224,2.795),0xffab5c,97.,.527,(.436,.611,1.56),1.49)
light('Faces in the station',(.675,-.383,1.907),0x83bbce,11.,1.62,(0,1.48,1.76),.492)
light('Fluorescent in the carriage',(0,-1.866,2.101),0x78c0e6,38.,2.95,(0,-.18,.636),.351)
light('Long blue reflection',(-1.691,-2.411,1.917),0x65b9e1,18.,1.53,(-.618,-.053,1.281),.248)
light('Brass on the right',(1.467,-2.261,1.536),0xffb26c,27.,.183,(.138,0,1.3),1.679)
light('Phone glow',(-.401,.963,1.217),0x6fb8ff,.135,.087)
light('Platform rim',(0,2.243,1.646),0xff9d3c,52.,.541,(0,1.026,1.564),1.293)
spill=light('Light in the closing gap',(0,-.135,1.327),0xff9535,.003,.038,(0,0,1.327),1.719)

def move(t,fr):
 # 191.04 chime, 191.16 air valve, 191.22–192.74 descending motor.
 # The travel almost completes in the motor stroke. The last inches
 # linger while the passenger watches the light disappear.
 a=sm(.177,1.736,t)
 linger=sm(1.1,5.6,t)
 gap=.627-.558*a-.0663*linger
 leak.default_value=.184+.329*a+9.37*sm(2.97,5.4,t)
 key(leak,'default_value',f=fr)
 spill.data.energy=.002+1.327*sm(2.972,5.617,t)
 key(spill.data,'energy',f=fr)
 for sign,o in [(-1,left),(1,right)]:
  offset=.0011*sin(2.671*t)*sin(a*pi)
  o.location.x=sign*(gap+offset*sign)
  o.location.y=-.0037*sm(4.834,5.942,t)
  key(o,'location',f=fr)
 push=sm(-.658,6.971,t)
 rack=sm(.712,2.411,t)
 cy=-2.277+.817*push
 cx=.061-.123*sm(-.447,4.81,t)+.071*sm(3.294,6.28,t)
 z=1.478-.093*push
 shot((cx,cy,z),(0.,.014,1.451-.071*push),37.252+4.152*push,lerp(3.237,-cy-.046,rack),
      1.431-.427*rack)

render('close',6,move)
