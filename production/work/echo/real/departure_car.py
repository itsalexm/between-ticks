"""The pair of sliding doors and the light carried away behind them."""
from shop import *
from steel import brass,iron,rail,railpaint,glass,milk,lamp,seam,tungsten,verdigris,fog
from thread import tube,cloud

def brushed(name,c,r,metal=.77):
 m=mat(name,c,r,metal,0,.165)
 p=coords(m);bs=principle(m)
 setvalue(bs,'Coat Roughness',r*.532)
 setvalue(bs,'Anisotropic IOR Level',.414)
 grain=noise(m,1.5,3,.18,scaleUV(m,p,(3.1,18.,188.)))
 wash=noise(m,1.18,4,.42,scaleUV(m,p,(11.,13.,1.138)))
 d=noise(m,3.73,4,.62,p)
 dirt=mixNode(m,d,wash,.412)
 inp(m,ramp(m,dirt,.306,.706,tuple(k*.491 for k in lin(c)),tuple(k*1.247 for k in lin(c))),bs,'Base Color')
 inp(m,ramp(m,mixNode(m,grain,dirt,.631),.334,.719,(r*.468,)*3,(r*1.563,)*3),bs,'Roughness')
 bump(m,mixNode(m,grain,wash,.149),.000184,.429)
 return m

steel=brushed('Brushed stainless',0x939e9f,.296)
edge=brushed('Nickel return',0xd2c9b1,.213,.907)
gun=brushed('Blackened steel',0x334650,.331)
rubber=aged('Wet rubber',0x121212,.426,.059,3.7,.00015,.04)
red=aged('Carriage vermilion',0xb93218,.337,.16,1.122,.00023,.314)
putty=aged('Lacquer',0xd0c4ac,.417,.135,1.79,.00024,.134)
vinyl=aged('Footwell',0x242521,.473,.132,1.18,.00052)
seat=aged('Ox blood upholstery',0x732a24,.514,.093,1.3,.000221)
glazing=glass('Rain and breath',0x264252,.141,0xe2e9ec,.791,.00082)
def pane():
 # A warm cabin, a cold platform. Film on the glass is thickest against
 # the rubber edging. Water flows leave clearer streaks in the fog.
 m=mat('Condensation on laminated glass',0x7491a2,.117,.673,0,.36)
 p=coords(m)
 bs=principle(m)
 xy=node(m,'SeparateXYZ');inp(m,p,xy,0)
 def distance(j,v,w):
  q=mathNode(m,'ABSOLUTE',xy.outputs[j])
  return mathNode(m,'DIVIDE',mathNode(m,'ABSOLUTE',mathNode(m,'SUBTRACT',q,v)),w)
 border=mathNode(m,'MAXIMUM',distance(0,.368,.2385),distance(2,1.363,.597))
 field=noise(m,3.67,4,.324,p)
 mist=noise(m,13.783,3,.477,p)
 haze=mixNode(m,field,mist,.421)
 runs=noise(m,1.274,3,.224,scaleUV(m,p,(46.,13.,1.964)))
 run=ramp(m,runs,.558,.724,(.0,)*3,(1.,)*3)
 fog=mixNode(m,mixNode(m,haze,run,.112),border,.236)
 frost=ramp(m,fog,.413,.642,(0.,)*3,(1.,)*3)
 inp(m,ramp(m,frost,.028,.969,(.059,)*3,(.376,)*3),bs,'Roughness')
 setvalue(bs,'Coat Roughness',.088)
 fine=noise(m,381.,2,.216,p)
 bump(m,mixNode(m,mixNode(m,haze,runs,.617),fine,.027),.00192,.639)
 glare=node(m,'Fresnel');inp(m,1.434,glare,0)
 clear=ramp(m,frost,.073,.931,(.876,)*3,(.564,)*3)
 through=mathNode(m,'MULTIPLY',clear,mathNode(m,'SUBTRACT',1.,glare.outputs[0]))
 tr=node(m,'BsdfTransparent');inp(m,rgba(0xe8eff3),tr,0)
 blend=node(m,'MixShader');inp(m,through,blend,0)
 inp(m,bs.outputs[0],blend,1);inp(m,tr.outputs[0],blend,2)
 wire(m,blend.outputs[0],m.node_tree.nodes.get('Material Output').inputs[0])
 return m

ice=pane()
water=mat('Beads',0xc8e7ed,.072,.311,0,.661)
setvalue(principle(water),'Coat Roughness',.061)
setvalue(principle(water),'Transmission Weight',.721)
setvalue(principle(water),'IOR',1.333)
alarm=mat('Door warning',0xf52d12,.278,.14,.263)
strip=mat('Warm white opal',0xffd09a,.391,.037,8.6)
sky=mat('Late blue afternoon',0x436581,.51,.12,.732)
honey=mat('Platform through the far windows',0xffbe73,.53,.091,4.732)
spark=mat('Points of gold',0xffad53,.436,.091,16.713)
rose=mat('Warm glass',0xc96b37,.53,.091,1.794)
lining=aged('Aged lacquer of the luggage rack',0x71523e,.425,.316,2.13,.00054,.183)
leather=aged('Hanging strap',0x573527,.468,.131,2.5,.00037)
bronze=brushed('Copper on the rack',0x975f32,.256)
rear=glass('The windows opposite',0x6f716f,.134,0xffede1,.692,.00126)

def rounded(x,y,z,w,h,r,n=9):
 p=[]
 for j in range(4):
  u=x+(w/2-r)*(1 if j in (0,3) else -1)
  v=z+(h/2-r)*(1 if j<2 else -1)
  for k in range(n+1):
   a=(j+k/n)*pi*.5
   p.append((u+r*cos(a),y,v+r*sin(a)))
 return p

def join(b,m,a,d):
 for i in range(len(a)):
  j=(i+1)%len(a)
  b.quad(m,a[i],a[j],d[j],d[i])

def porthole(b,x,y,z,w,h,base,outer,n=11,film=glazing):
 # Roll the pressed metal into the panel. Each chamfer sees a different
 # part of the platform reflected in it.
 def path(d,offset,r):
  return rounded(x,y+offset,z,w+d,h+d,r+d*.45,n)
 last=outer
 for width,step,m in [(.154,.012,base),(.128,.012,base),(.108,.016,steel),(.106,.021,gun),
    (.094,.023,rubber),(.082,.012,steel),(.066,.005,edge),(.052,.003,steel),
    (.044,.004,gun),(.033,.007,edge),(.026,.009,rubber),(.015,.016,rubber),
    (.006,.021,seam),(0,.031,rubber),(0,.054,gun)]:
  nxt=path(width,step,.081)
  join(b,m,last,nxt);last=nxt
 rr=path(.005,.044,.082)
 b.emit(rr,[tuple(range(len(rr)))],film)
 return last

def bead(b,x,y,z,r,h):
 n=6 if r<.00142 else 11
 rows=[(1.,.027),(.957,.222),(.821,.492),(.571,.653),(.307,.699),(.024,.743)]
 if n==6:rows=rows[::2]+rows[-1:]
 pts=[]
 for w,d in rows:
  for i in range(n):
   s=i*tau/n
   a=w*(1.+.066*sin(3*s+z*1213))
   pts.append((x+r*a*cos(s),y-r*d,z+h*r*a*(1.+.337*sin(s))*sin(s)))
 b.emit(pts,[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i)
  for j in range(len(rows)-1) for i in range(n)],water)

def rivulet(anchor,x,z,start,end,D,r,phase):
 # The rounded leading drop collects water, catches twice against
 # the glass and rolls away, pulling a narrow trail behind it.
 n=11
 def shape(q):
  pts=[]
  L=.00029+D*q
  radius=r*(.679+.321*sm(.0,.36,q))
  for i in range(42):
   if i<36:
    f=L*i/36
    a=.000093+.00024*i/36+.00021*sin(f*193+phase)**2
   else:
    rise,w=[(0,.191),(.557,.62),(1.126,.917),(1.556,1.),(2.041,.771),(2.392,.113)][i-36]
    f=L+radius*rise
    a=radius*w
   drift=.00181*sin(f*41.+phase)+.0014*sin(f*17.+phase)+.00052*cos(f*113.+phase)
   for k in range(n):
    theta=k*tau/n
    pts.append((x+drift+a*cos(theta),-.025022-a*(.101+.682*sin(theta)),z-f))
  return pts
 faces=[(j*n+k,j*n+(k+1)%n,(j+1)*n+(k+1)%n,(j+1)*n+k) for j in range(41) for k in range(n)]
 ob=mount(smooth(mesh('Run of water',shape(0.),faces,water)),anchor)
 ob.shape_key_add(name='Bead')
 for j in range(1,19):
  pos=ob.shape_key_add(name='Run',from_mix=False)
  for v,p in zip(pos.data,shape(j/18)):v.co=p
  for u in (j-1,j,j+1):
   if u>18:continue
   q=u/18
   zeta=q+(.052*sin(q*tau*2+phase)-.052*sin(phase))
   pos.value=1. if u==j else 0.
   key(pos,'value',f=1.+24*lerp(start,end,zeta))
 for fc in ob.data.shape_keys.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
  for k in fc.keyframe_points:k.interpolation='LINEAR'

def wet(anchor,x,y,z,w,h,n,seed):
 r=random.Random(seed)
 b=Batch('The morning rain')
 for i in range(n):
  u=r.uniform(-.48,.48);v=r.uniform(-.478,.478)
  if abs(u)>.357 and abs(v)>.413:continue
  if abs(u)<.291 and abs(v)<.238 and r.random()<.617:continue
  size=.00047+.00107*r.random()+.00414*r.random()**10
  bead(b,x+w*u,y,z+v*h,size,.98+r.random()**4*1.21)
 for i in range(n//42):
  dx=x+r.uniform(-.41,.41)*w;h0=z+r.uniform(-.223,.381)*h
  length=r.uniform(.041,.261);phase=r.uniform(-pi,pi)
  path=[]
  for j in range(19):
   q=j/18
   path.append((V((dx+.00171*sin(phase+q*3.842)+.0007*sin(phase+q*8.72),
    y-.00021,h0-q*length)),.00019+.000441*q+.00043*sin(1.37*q+phase)**2))
  tube(b,water,path,5)
  p=path[-1][0]
  bead(b,p.x,p.y,p.z,.00217,1.62)
 if n>400:
  for i in range(13):
   u=x+r.uniform(-.394,.394)*w;v=z+r.uniform(-.451,.451)*h
   for k in range(r.randint(4,19)):
    bead(b,r.gauss(u,.009),y,r.gauss(v,.013),r.uniform(.00023,.00213),r.uniform(1.,1.51))
 mount(smooth(b.done()),anchor)

def sliding(car,x,s):
 leaf=mount(empty('Left leaf' if s<0 else 'Right leaf'),car);leaf.location.x=x
 ix=s*.368
 b=Batch('Folded stainless')
 outside=rounded(ix,-.052,1.089,.688,2.157,.011,11)
 roll=rounded(ix,-.057,1.089,.682,2.151,.009,11)
 join(b,edge,outside,roll)
 rim=porthole(b,ix,-.069,1.363,.477,1.194,steel,roll,film=ice if x==0 else glazing)
 back=rounded(ix,.025,1.089,.687,2.157,.011,11)
 join(b,gun,outside,back)
 join(b,steel,rim,back)
 mount(b.done(),leaf)
 b=Batch('Pinch guards and toe plates')
 # A rubber bulb against a flat backing. At the end of travel their inner
 # edges overlap by a millimetre so there is no bright unsealed interval.
 for X,Y,w,d,m in [(.018,-.021,.037,.084,rubber),(.029,-.061,.024,.011,seam),
    (.012,-.063,.023,.013,rubber),(.042,-.057,.016,.011,edge),(.048,-.058,.009,.013,gun)]:
  b.box(m,s*X,Y,1.086,w,d,2.164)
 b.box(steel,ix,-.061,.207,.637,.011,.325)
 b.box(red,ix,-.061,.551,.651,.009,.132)
 b.box(edge,ix,-.067,.478,.653,.008,.008)
 for h in [.114,.184,.254,.324]:b.box(gun,ix,-.068,h,.588,.008,.015)
 for xx in [.071,.669]:
  for z in [.073,.408,.704,2.022,2.113]:
   b.cylinder(edge,(s*xx,-.056,z),(s*xx,-.061,z),.0062,12,.00579)
   b.cylinder(gun,(s*xx,-.061,z),(s*xx,-.062,z),.0021,6)
 mount(b.done(.0013,2),leaf)
 wet(leaf,ix,-.025,1.363,.477,1.194,766 if x==0 else 91,701+int(x*12)+s)
 if x==0:
  runs=[(.159,1.355,6.466,9.241,.196,.0031,1.8),(.321,1.623,5.544,8.312,.418,.0043,.24),
    (.473,1.918,4.779,7.614,.321,.0037,1.644),(.571,1.314,6.392,9.54,.337,.0041,4.91)]
  if s<0:runs=[(.216,1.248,6.1,8.28,.338,.0041,2.82),(.438,1.822,6.861,9.943,.226,.0032,-.56)]
  for u,*a in runs:rivulet(leaf,u*s,*a)
 return leaf

def coach(car):
 structure=Batch('The sleeping carriage')
 bays=Batch('Portholes and doors')
 cabin=Batch('Aboard')
 lamps=Batch('The other platform')
 pair=[]
 rng=random.Random(6733)
 for j in range(-3,2):
  x=j*4.119
  for s in [-1,1]:
   leaf=sliding(car,x,s)
   if j==0:pair.append(leaf)
   structure.box(gun,x+s*.729,-.113,1.088,.076,.088,2.169)
   structure.box(edge,x+s*.696,-.151,1.086,.019,.024,2.166)
   structure.box(seam,x+s*.708,-.123,1.072,.013,.076,2.127)
   structure.box(steel,x+s*1.007,-.111,1.091,.542,.083,2.163)
   structure.box(gun,x+s*1.197,-.158,1.092,.031,.014,2.159)
   structure.box(red,x+s*1.003,-.155,.551,.561,.009,.132)
   structure.box(edge,x+s*.999,-.159,.479,.563,.008,.008)
   structure.box(gun,x+s*.765,-.161,2.181,.192,.036,.086)
   structure.box(alarm,x+s*.765,-.181,2.181,.123,.015,.043)
   cabin.cylinder(edge,(x+s*.791,.279,.023),(x+s*.791,.279,2.266),.021,24)
   for h in [.043,.394,1.92,2.139]:cabin.cylinder(brass,(x+s*.791,.279,h),(x+s*.791,.279,h+.042),.029,16)
  # Far-side windows set the riders against practical light beyond the car.
  structure.box(steel,x,-.106,2.333,4.121,.114,.338)
  structure.box(gun,x,-.086,2.137,1.425,.068,.097)
  structure.box(edge,x,-.121,2.081,1.429,.017,.027)
  structure.box(edge,x,-.183,2.303,4.122,.034,.042)
  structure.box(iron,x,-.007,-.084,4.122,.279,.151)
  structure.box(steel,x,-.061,-.009,1.41,.286,.024)
  for i in range(8):structure.box(gun,x,-.18+.025*i,.002,1.396,.01,.008)
  xx=x+2.0595
  outline=rounded(xx,-.153,1.091,1.581,2.163,.011,11)
  inn=porthole(bays,xx,-.165,1.396,1.375,1.092,gun,outline)
  join(bays,putty,inn,rounded(xx,-.043,1.091,1.581,2.163,.011,11))
  wet(car,xx,-.121,1.396,1.375,1.092,293,161+j)
  structure.box(red,xx,-.162,.551,1.59,.009,.132)
  structure.box(edge,xx,-.164,.479,1.59,.009,.006)
  structure.box(edge,xx,-.165,.781,1.623,.054,.042)
  structure.box(gun,xx,-.168,1.393,.041,.041,1.153)
  structure.box(putty,x,2.77,.396,4.12,.12,.799)
  structure.box(putty,x,2.77,2.191,4.12,.12,.567)
  structure.box(putty,x,1.405,2.368,4.127,2.894,.183)
  structure.box(vinyl,x,1.411,-.049,4.123,2.86,.092)
  for ii in range(-1,2):
   u=x+1.373*ii
   cabin.box(steel,u-.664,2.719,1.381,.073,.031,1.262)
   last=rounded(u,2.699,1.381,1.354,1.262,.032,6)
   for w,h,y,m in [(1.29,1.153,2.685,putty),(1.276,1.133,2.671,edge),
                    (1.242,1.092,2.672,seam),(1.202,1.059,2.691,rubber)]:
    nxt=rounded(u,y,1.381,w,h,.073,6)
    join(bays,m,last,nxt);last=nxt
   bays.emit(last,[tuple(range(len(last)))],rear)
   cabin.box(gun,u-.652,2.649,1.378,.022,.011,1.133)
   cabin.box(gun,u+.657,2.643,1.378,.022,.025,1.133)
   cabin.box(rail,u,2.637,1.801,1.29,.023,.028)
   cabin.box(edge,u,2.646,.87,1.31,.043,.023)
   cabin.box(lining,u,2.595,2.089,1.385,.154,.358)
   cabin.box(gun,u,2.629,1.953,1.36,.161,.087)
   cabin.box(bronze,u,2.498,1.935,1.373,.067,.028)
   cabin.box(iron,u,2.476,2.073,1.373,.132,.232)
   for h in range(9):
    cabin.box(lining,u,2.398,1.998+.023*h,1.354,.046,.015)
   cabin.box(strip,u,2.477,1.966,1.208,.079,.039)
   for s in (-1,1):
    cabin.box(bronze,u+s*.627,2.459,1.969,.056,.136,.081)
   # A rack cantilevered over the far-side row of seats. The rails
   # break the ceiling light into a series of warm, skimming highlights.
   for y in (1.928,1.963,1.998,2.036,2.123,2.224,2.316,2.391):
    cabin.cylinder(rail,(u-.687,y,2.022),(u+.688,y,2.022),.014 if y<1.958 else .009,12)
   for h in (0.,.106):
    cabin.cylinder(bronze,(u-.687,1.915,2.032+h),(u+.687,1.915,2.032+h),.012,14)
   cabin.box(bronze,u-.655,2.151,2.004,.034,.581,.037)
   cabin.cylinder(bronze,(u-.655,1.915,2.002),(u-.655,2.112,2.273),.023,12)
   for v in range(3):
    cabin.cylinder(steel,(u-.677+v*.454,1.915,2.027),(u-.677+v*.454,1.915,2.142),.009,12)
   cabin.box(seat,u,2.534,.591,1.352,.178,.473)
   cabin.box(seat,u,2.335,.418,1.351,.583,.109)
   cabin.box(gun,u,2.335,.276,1.357,.576,.194)
   for i in range(2):
    w=u-.341+.668*i
    if -.782<w<.123:continue
    cabin.box(leather,w,1.698,2.043,.038,.018,.277)
    cabin.box(brass,w,1.691,2.149,.054,.042,.047)
    cabin.box(brass,w,1.689,1.937,.046,.041,.048)
    for z in (1.961,1.972):cabin.cylinder(brass,(w,1.686,z),(w,1.68,z),.0036,9)
    for s in (-1,1):
     cabin.cylinder(brass,(w+s*.009,1.692,1.918),(w+s*.066,1.692,1.829),.008)
    cabin.cylinder(leather,(w-.071,1.692,1.831),(w+.071,1.692,1.831),.014)
   cabin.box(strip,u,.651,2.186,1.254,.202,.033)
   cabin.box(gun,u,.651,2.232,1.373,.407,.068)
   for y in (.492,.815):
    cabin.box(bronze,u,y,2.194,1.373,.081,.069)
    cabin.box(gun,u,y,2.162,1.373,.064,.024)
   for dx in (-.618,.617):
    cabin.box(steel,u+dx,.654,2.156,.022,.347,.027)
   for y in range(8):cabin.box(lining,u,.927+.082*y,2.241,1.374,.071,.058)
  cabin.cylinder(edge,(x-2.06,1.698,2.171),(x+2.06,1.698,2.171),.021,14)
  cabin.cylinder(brass,(xx,2.043,.023),(xx,2.043,2.216),.023,18)
 mount(structure.done(.0031,2),car)
 mount(cabin.done(.0037,2),car)
 mount(bays.done(),car)
 mount(fog((0.,1.493,1.137),(4.51,2.713,2.225),.046,0xffd1ad,.349),car)
 return pair

def platform():
 b=Batch('Station reflections')
 b.box(iron,-2,-3.64,-.12,26,6.71,.177)
 for i in range(-5,7):
  x=i*1.742
  b.box(railpaint,x,-5.642,1.789,1.753,.21,4.112)
  b.box(sky,x,-5.507,2.615,1.622,.031,1.216)
  b.box(rose,x,-5.501,1.447,1.624,.274,.84)
  b.box(brass,x,-5.283,1.924,1.743,.039,.054)
  b.box(lamp,x,-5.298,1.904,1.261,.161,.047)
  if i%2:
   b.cylinder(railpaint,(x,-4.683,0),(x,-4.683,4.129),.135,18)
   b.cylinder(lamp,(x,-4.679,2.661),(x,-4.679,2.761),.278,21)
  for j in range(5):
   b.box(iron,x-.667+j*.304,-5.31,1.477,.027,.041,.948)
 b.done(.004)
 b=Batch('The ticket hall in reflection')
 # The gilded edges of the counter are high in the right window.
 # Keep the center of the glazing mostly clear between the two hands.
 b.box(sky,.887,-4.753,1.798,.692,.117,1.516)
 b.box(railpaint,.791,-4.645,1.824,.178,.105,1.658)
 for y in (1.661,1.767,2.526):
  b.box(brass,.95,-4.511,y,.955,.024,.026)
  b.box(spark,1.196,-4.52,y-.018,.437,.036,.011)
 for i in range(7):
  b.cylinder([tungsten,spark,rose,brass][i%4],(.389+i*.131,-4.383,2.412),(.389+i*.131,-4.321,2.412),.027,12)
 for s in (-1,1):
  b.box(railpaint,1.248*s,-4.405,1.597,.147,.197,3.684)
  b.box(brass,1.193*s,-4.26,1.57,.066,.127,3.419)
  b.box(strip,1.172*s,-4.18,1.961,.026,.069,.887)
 o=b.done(.003)
 o.visible_shadow=False;o.visible_diffuse=False;o.visible_volume_scatter=False
 # Through the windows on the other side of the train. Deep illuminated
 # bays and pairs of shaded practicals break up as we pull focus.
 r=random.Random(514)
 b=Batch('Another platform')
 b.box(iron,0,8.079,-.281,19,9.,.557)
 b.box(railpaint,0,12.932,2.143,26,1.27,5.162)
 b.box(railpaint,0,8.737,3.795,23,.876,.553)
 for j in range(-6,7):
  x=j*1.743+.193
  b.box(r.choice([rose,honey,rose,sky]),x,12.162,1.716,1.627,.197,2.717)
  for i in [-1,0,1]:
   u=x+.482*i
   b.box(railpaint,u,11.815,1.713,.046,.112,2.777)
   for k in range(12):
    z=.831+.177*k
    if r.random()<.676:b.box(r.choice([rose,railpaint,iron,brass,honey]),u+.21,11.933,z,.356,.219,r.uniform(.06,.182))
  b.box(railpaint,x,11.754,2.262,1.802,.41,.179)
  b.box(rail,x,11.578,2.357,1.805,.21,.046)
  b.box(tungsten,x,11.478,2.194,1.612,.122,.044)
  b.box(railpaint,x,11.559,.623,1.796,.661,1.067)
  for k in range(9):
   u=x+r.uniform(-.774,.774);z=r.uniform(1.19,2.062)
   b.cylinder(r.choice([lamp,tungsten,brass,milk,rose]),(u,10.779,z),(u,10.756,z),r.uniform(.013,.059),12)
  if j%2:
   b.cylinder(railpaint,(x,7.538,0),(x,7.538,4.234),.137,16)
   b.cylinder(brass,(x,7.538,1.273),(x,7.538,1.373),.153,16)
   for s in [-1,1]:
    u=x+.641*s
    b.cylinder(railpaint,(u,7.531,2.108),(u,7.531,3.752),.021,12)
    b.cylinder(railpaint,(u,7.531,2.109),(u,7.531,2.357),.219,16,.064)
    b.cylinder(lamp,(u,7.531,2.018),(u,7.531,2.11),.173,16,.181)
 for j in range(34):
  x=r.uniform(-4,4);y=r.uniform(4.453,5.44);z=r.uniform(1.762,2.28)
  b.cylinder(r.choice([spark,milk,sky,lamp,rose]),(x,y,z),(x,y+.021,z),r.uniform(.009,.031),12)
 b.done(.002)
 fog((0.,7.329,2.01),(18.1,8.28,4.324),.075,0xffb278,.271)
 light('The other line • sodium',(.142,8.631,2.839),0xff983e,942,1.212,(.171,3.42,1.231),1.416)

def shut(t,fr,leaves,lights):
 # The central rubber bulbs meet before the leaves draw flush into the
 # seals. The brief change of the cabin lights follows the lock.
 close=sm(5.452,7.187,t)
 catch=sm(7.109,7.356,t)
 gap=.672*(1.-close)
 for s,leaf in zip([-1,1],leaves):
  leaf.location.x=s*gap+.0016*sin(close*11.)*sin(close*pi)
  leaf.location.y=-.014*catch
  key(leaf,'location',f=fr)
 warning=sm(4.949,5.036,t)*(1-sm(7.229,7.363,t))
 warn=principle(alarm).inputs['Emission Strength']
 warn.default_value=.514+warning*8.19
 key(warn,'default_value',f=fr)
 def glitch(t,c,w):return exp(-((t-c)/w)**2)
 power=1.-.571*glitch(t,7.293,.052)-.211*glitch(t,7.438,.049)
 power+=.086*glitch(t,7.571,.094)
 for ob,energy in lights:
  ob.energy=energy*power;key(ob,'energy',f=fr)
 for m,k in [(strip,8.6),(rose,1.794),(honey,4.732)]:
  socket=principle(m).inputs['Emission Strength']
  socket.default_value=power*k;key(socket,'default_value',f=fr)
