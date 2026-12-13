"""At the open door. All the space between two knocks comes down to this."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from shop import *
from thread import knit,glover,tube,cloud,hermite,cloth
from steel import brass,iron,rail,railpaint,seam,milk,tungsten
from extras import makeExtra
import bmesh

sky(0x567994,.087)
scene.view_settings.exposure=-1.38
scene.render.motion_blur_shutter=.381
camData.dof.aperture_blades=11
camData.dof.aperture_ratio=1.217
scene.cycles.sample_clamp_indirect=4.31
random.seed(156183)

# Hand coordinates. U follows June's outstretched fingers, V points away
# from us, W runs across the mitten. The star is at the origin.
clasp=empty('A touch')
mitten=mount(knit(),clasp)
mitten.rotation_euler.y=pi/2
dad=mount(empty('Reach'),clasp)
leather=mount(glover(),dad)
skin,piping,thread=leather.data.materials[:3]
grain=principle(skin)
setvalue(grain,'Coat Weight',.088)
setvalue(grain,'Coat Roughness',.285)
setvalue(grain,'Sheen Weight',.083)
cord=cloth('Rolled edges',0x261511,.067,.48,gloss=.137)
wax=cloth('Saddle stitches',0x88623c,.027,.611)
pores=noise(skin,1193,2,.357)
pebbles=noise(skin,417,3,.457)
inp(skin,ramp(skin,mixNode(skin,pebbles,pores,.31),.253,.77,0x563b2a,0x231410),grain,'Base Color')
inp(skin,ramp(skin,noise(skin,201,3,.231),.17,.84,(.303,)*3,(.612,)*3),grain,'Roughness')
bump(skin,mixNode(skin,pores,pebbles,.63),.000488,.612)

def release():
 # Keep his actual wrist, sleeve, creased leather, welts and stitches.
 # Replace only the clenched end of the original knocking hand with a
 # flexible palm and individually jointed fingers that embrace the wool.
 bm=bmesh.new();bm.from_mesh(leather.data)
 bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),
                       plane_co=(0,0,-.05),plane_no=(0,0,1),clear_outer=True)
 for vert in bm.verts:
  x,y,z=vert.co
  u=-z
  v=-y-.009-.039*sm(.052,.123,u)
  w=x+.012+.014*sm(.073,.192,u)
  v=.045+(v-.045)*(.431+.569*sm(.05,.064,u))
  w=.011+(w-.011)*(.475+.525*sm(.05,.065,u))
  vert.co=(u,v,w)
 # This is the reverse angle. Reverse the winding after changing hands.
 bmesh.ops.reverse_faces(bm,faces=list(bm.faces))
 bm.normal_update()
 bm.to_mesh(leather.data);bm.free();leather.data.update()
 b=Batch('Palm and thumb pad')
 cloud(b,skin,[(z*.001,a*.001,d*.001,x*.001,y*.001) for z,a,d,x,y in [
   (-43,6,6,23,44),(-39,31,12,17,44),(-33,51,15,9,44),(-25,57,19,9,45),
   (-19,61,21,10,46),(-11,62,22,11,46),(1,61,23,12,47),(12,54,24,21,46),
   (19,48,25,26,46),(26,41,25,32,45),(32,38,23,37,44),(38,27,19,47,42),
   (43,18,15,53,40),(47,7,8,55,39)]],52)
 mount(smooth(b.done()),dad)
release()

def cinch():
 # A real folded belt over the inset cuff. The press stud is burnished
 # where this hand has worked it open all winter.
 b=Batch('Snap strap')
 band=cloth('Dark saddle leather',0x341d12,.021,.549,gloss=.038)
 buckle=aged('Blackened brass',0x674d2f,.438,.51,37,.000091)
 shape=[(.087,.046,.034),(.088,.047,.038),(.09,.048,.039),(.091,.049,.039),
        (.099,.049,.039),(.11,.048,.041),(.112,.048,.041),(.113,.046,.039),(.114,.044,.036)]
 def point(t,a,pad=0):
  w,d=hermite(shape,t)
  z=.012+.014*sm(.073,.192,t)
  v=lerp(.045,.038,sm(.087,.114,t))+.002*sin(7*a)
  return (t+.0013*cos(3*a),v-(d+pad)*cos(a),z+(w+pad)*sin(a))
 def edge(i,a,pad=0):return point(shape[i][0],a,pad)
 for j in range(84):
  a=j*tau/84;c=(j+1)*tau/84
  for i in range(1,len(shape)):
   b.quad(band,edge(i-1,a),edge(i,a),edge(i,c),edge(i-1,c))
  for t in (.091,.109):
   tube(b,wax,[(point(t,a+k*(c-a),.00021),.000249)for k in [0,.33,.71]],5)
 for i,r in [(1,.000643),(6,.000591)]:
  tube(b,cord,[(edge(i,tau*j/84,.00014),r) for j in range(85)],7)
 mount(smooth(b.done()),dad)
 b=Batch('Press stud')
 for y,a,r,m in [(-.001,.004,.0106,cord),(.0008,-.003,.0093,buckle),(-.003,-.0038,.0083,brass),(-.0038,-.0041,.0067,buckle)]:
  b.cylinder(m,(.1,y,.011),(.1,a,.011),r*.817,32)
 mount(b.done(.00047,2),dad)
 b=Batch('Sleeve seam')
 wool=cloth('Blue broadcloth',0x1d2634)
 for a in [0,.0042]:
  tube(b,wool,[((u,v,w+a),.00126) for u,v,w in [(.118,.018,.041),(.122,.007,.042),
             (.135,.011,.044),(.15,.016,.048),(.176,.018,.042),(.181,.021,.044),
             (.191,.035,.041),(.203,.036,.041),(.243,.043,.038),(.307,.077,.038)]],7)
 mount(smooth(b.done()),dad)
cinch()
coat=next(m for m in mitten.data.materials if m.name.startswith('Red peacoat'))
inp(coat,ramp(coat,noise(coat,614,2,.532),.217,.818,0x460f16,0xa02427),principle(coat),'Base Color')
bump(coat,noise(coat,862,3,.32),.000427,.68)

# Profiles at rest in her hand. The fingers roll at three phalanges.
# The middle and ring fingers clear the extra volume of her knitted thumb.
grip=[
 [(-32,45,-3,16),(-40,41,-16,14),(-46,35,-31,12.8),(-50,24,-44,12.2),
  (-53,10,-51,11.8),(-53,-4,-50,11.5),(-51,-15,-43,11),(-49,-21,-31,10.6),
  (-47,-22,-24,9.3),(-46,-22,-20,6),(-46,-22,-18,1)],
 [(-10,45,-6,16),(-16,41,-20,14),(-20,36,-37,13),(-23,27,-51,12.7),
  (-25,15,-60,12.6),(-26,0,-60,12),(-26,-14,-54,11.5),(-25,-20,-43,11.2),
  (-24,-22,-32,10.4),(-23,-23,-26,8.1),(-23,-23,-23,4.9),(-22,-23,-22,1)],
 [(10,46,-1,15.6),(7,40,-18,13.4),(5,34,-35,12.8),(3,27,-50,12),
  (0,14,-61,11.8),(-1,1,-61,11.5),(-2,-12,-56,11.1),(-2,-19,-46,10.7),
  (-1,-21,-37,9.9),(0,-21,-32,6.8),(0,-21,-30,1)],
 [(31,45,-4,14),(29,39,-17,12),(26,30,-29,10.8),(24,19,-41,10.6),
  (23,8,-47,10.3),(22,-5,-47,10.1),(20,-14,-42,9.9),(19,-18,-35,9.2),
  (18,-19,-30,6.7),(18,-19,-27,1)],
 [(78,43,17,21.4),(71,34,29,23.6),(65,23,39,21.5),(59,9,47,18.1),
  (56,-5,47,16.7),(49,-18,42,15.6),(42,-28,35,15.1),(32,-32,29,14.8),
  (22,-33,25,13.9),(15,-33,23.5,11.9),(10,-32,22,7.6),(8,-32,21,1)]
]

def fingertip(index,unfurl=0,stroke=0):
 # Advance along each joint in its local frame. Uncurling conserves segment
 # length. The welt and the waxed thread are lofted with the same frame.
 b=Batch('Thumb' if index==4 else 'Gloved finger')
 profile=grip[index]
 guides=[]
 p=V(profile[0][:3])
 for j,node in enumerate(profile):
  q=j/(len(profile)-1)
  if j:
   d=V(node[:3])-V(profile[j-1][:3])
   if index==4:
    r=Matrix.Rotation(-.791*unfurl+.116*stroke,3,'X')
    u=Matrix.Rotation(.157*unfurl-.047*stroke,3,'Z')
   else:
    a=unfurl*(.134+.811*sm(.16,.518,q)+1.116*sm(.461,.843,q))
    r=Matrix.Rotation(a,3,'X')
    u=Matrix.Rotation((1.421-index)*.068*unfurl,3,'Y')
   p+=u@r@d
  v=p.copy()
  if index==4:
   v.z+=(3.741+stroke*7.21)*exp(-((q-.388)/.205)**2)
   v.y+=(1.667-5.742*stroke)*sm(.557,.77,q)
  else:
   v.y+=[1.24,.49,3.037,2.631][index]*sm(.323,.786,q)
   if index==0:v.x-=2.279*exp(-((q-.315)/.23)**2)
   if index==3:v.z+=.593*sm(.28,.68,q)
  guides.append((j,*v,node[3]))
 n=38
 samples=(len(profile)-1)*7+1
 def center(t):
  return hermite(guides,t*(len(profile)-1))
 pts=[];faces=[];frame=[]
 a=V((0,0,1) if index==4 else (1,0,0))
 for i in range(samples):
  t=i/(samples-1)
  x,y,z,r=center(t);p=V((x,y,z))
  d=(V(center(min(1,t+.003))[:3])-V(center(max(0,t-.003))[:3])).normalized()
  e=d.cross(a).normalized();a=e.cross(d)
  frame.append((p,r,a,e))
 def vertex(i,angle,pad=0):
  t=i/(samples-1)
  p,r,a,e=frame[i]
  h=angle
  ridges=exp(-((t-.34)/.116)**2)+.75*exp(-((t-.672)/.112)**2)
  phase=t*101.2+1.23*sin(h*2.01)+1.57*index
  s=r+pad+(.46*sin(phase)+.241*cos(phase*1.61))*ridges+.188*cos(h*7.1+t*24.4)*sin(t*pi)
  s+=.183*cos(3.26*phase+.876*sin(3*h))*ridges
  return (p+a*s*cos(h)+e*s*.938*sin(h))*.001
 for i in range(samples):
  for j in range(n):
   pts.append(vertex(i,tau*j/n))
   k=i*n+j;q=i*n+(j+1)%n
   if i:faces.append((k-n,q-n,q,k))
 faces.extend([tuple(range(n-1,-1,-1)),tuple(range(len(pts)-n,len(pts)))])
 b.emit(pts,faces,skin)
 for h in ([.557,pi+.467] if index==4 else [-.687,pi+.492]):
  tube(b,cord,[(vertex(i,h+.072*sin(.079*i),.099),.000591) for i in range(8,samples-2)],7)
  for i in range(9,samples-6,4):
   tube(b,wax,[(vertex(k,h+.072*sin(.079*k)+.104,.127),.000217) for k in range(i,i+3)],5)
 return b

def pose(i):
 o=mount(smooth(fingertip(i).done()),dad)
 o.shape_key_add(name='Hold')
 def shape(name,b):
  key=o.shape_key_add(name=name)
  for v,p in zip(key.data,b.p):v.co=p
  return key
 relax=shape('Anticipation',fingertip(i,1))
 half=shape('Curl',fingertip(i,.5))
 caress=shape('Caress',fingertip(i,0,1)) if i==4 else None
 return relax,half,caress,o
digits=[pose(i) for i in range(5)]

def platform():
 # A shallow vista through the open door. Vertical polished returns catch
 # light from the carriage. Behind them, foot traffic crosses the station.
 b=Batch('The threshold')
 dark=aged('Enamelled steel',0x263840,.269,.52,8,.000147)
 bright=aged('Soft brushed stainless',0x889399,.221,.83,8,.000093)
 verd=aged('Winter marble',0x393333,.347,.13,3,.00092)
 red=aged('Passenger red',0x9a251e,.332,.21,5,.00042)
 amber=mat('Cafe pendants',0xffb260,.32,.17,11.1)
 blue=mat('Platform',0x66c4eb,.313,.29,3.241)
 pane=mat('Glass arcade',0xf3873d,.349,.17,1.11)
 b.box(verd,0,2.4,-1.061,9,6,.13)
 for j in [-1,1]:
  x=-.265 if j<0 else .86
  for d,y,w,m in [(.0,.139,.029,seam),(.016,.147,.016,rail),(.03,.139,.024,dark),
                  (.051,.154,.032,bright),(.064,.136,.004,seam),(.086,.158,.039,bright)]:
   b.box(m,x+j*d,y,0,w,.182,2.4)
  b.box(iron,x+j*.329,.18,0,.446,.113,2.3)
  b.box(red,x+j*.368,.104,-.279,.55,.045,.119)
  b.cylinder(rail,(x+j*.168,.013,-1),(x+j*.168,.013,1.278),.018,28)
 b.box(dark,0,4.71,.296,8,.176,2.811)
 r=random.Random(279)
 for i in range(-5,6):
  x=i*.585+.073
  b.box(iron,x,4.451,.567,.588,.238,1.188)
  b.box(r.choice([pane,iron,dark,blue]),x,4.268,.381,.516,.059,.795)
  b.box(dark,x,4.186,.116,.548,.142,.174)
  b.box(brass,x,4.18,.747,.582,.163,.068)
  b.box(iron,x,4.142,.461,.024,.059,.812)
  b.box(railpaint,x-.289,4.141,.283,.061,.067,1.166)
  b.box(tungsten,x,4.142,.798,.387,.141,.042)
  b.box(railpaint,x,4.132,.55,.571,.079,.056)
  b.box(rail,x-.149,4.138,.294,.054,.071,.491)
  for k in range(3):
   u=x+.181*(k-1)
   b.cylinder(r.choice([amber,milk,tungsten]),(u,4.002,.614),(u,4.017,.614),.025,18)
 for i in range(-4,5):
  x=.774*i+.161
  b.cylinder(iron,(x,2.817,1.887),(x,2.817,.841),.023)
  b.cylinder(railpaint,(x,2.817,.814),(x,2.817,.953),.181,24,.029)
  b.cylinder(amber,(x,2.817,.785),(x,2.817,.819),.138,24,.163)
  b.cylinder(brass,(x,2.817,.811),(x,2.817,.827),.186,24)
  if i%2:
   b.cylinder(railpaint,(x,2.782,-1.6),(x,2.782,1.847),.061,23)
   b.cylinder(brass,(x,2.782,.128),(x,2.782,.228),.071,23)
 b.done(.002)
 for j,(sgn,y,speed,xs) in enumerate([(1,1.263,1.083,[-4.87,-2.927,-1.11]),(-1,2.17,1.31,[5.017,2.419,.341]),(1,3.41,.93,[-3.544,-1.72,.22])]):
  for x in xs:
   makeExtra(x,y,-1.137,sgn*pi/2,'walk',timer=5.5,phase0=r.random(),speed=speed,seed=j+18,baggage=False)
 for x,y in [(-.669,1.78),(.488,1.64),(-.427,3.792),(.453,3.926)]:
  makeExtra(x,y,-1.118,r.uniform(-1.,1.36),'wait',timer=5.5,seed=71,baggage=False)
platform()

def flurries():
 # The last snow blows through the platform lights, several feet beyond
 # the outstretched hands. Each depth layer catches a different draft.
 ice=[mat('Window light on snow',c,.421,.079,s) for c,s in
      [(0xB0CDDE,.368),(0xFFE2AC,.637),(0xF6D6A7,.386),(0xCCD4E1,.19)]]
 r=random.Random(27858)
 for i in range(9):
  b=Batch('Snow in the lamplight')
  y=.351+i*.363
  for j in range(39):
   x=r.uniform(-1.24,1.24)
   z=r.uniform(-.421,2.683)
   h=r.uniform(.00092,.00362)
   b.cylinder(r.choice(ice),(x,y,z),(x,y-.00031,z-h*.42),h,6)
  o=b.done()
  vx=r.uniform(-.142,.103)
  vz=r.uniform(.207,.562)
  for f in range(-1,146,6):
   t=(f-1)/24
   o.location=(vx*t+.033*sin(3.03*t+i),.025*cos(1.267*t+i),-vz*t+.016*sin(t*4.221+i*.729))
   key(o,'location',f=f)
flurries()
light('Doorway',(-.25,-.181,.315),0x99d7ff,2.14,.15,(0,0,.015),.297)
light('Shawl',(.351,-.261,.092),0xffbe81,2.187,.289,(0,-.011,0),.228)
light('Amber rim',(.057,.187,.213),0xffac4c,4.941,.156,(.0,.0,.0),.191)
light('Coat light',(.293,.184,-.111),0x81ccff,1.872,.274,(0,0,.0),.119)
light('The platform',(-.243,2.716,1.103),0xffbe73,135.,1.412,(0,.621,.116),.652)
light('Under the roof',(.819,3.823,1.193),0xffca88,251.,1.112,(.223,2.022,.861),1.231)
light('Winter',(-1.372,.617,.632),0x88bbe4,49.,.921,(0,1.164,0),.337)
light('Welt',(-.254,-.106,-.159),0xffc47c,.883,.173,(0,0,-.016),.061)
light('Varnish',(.114,-.359,.024),0x9facb6,1.293,.042,(0,0,0),.26)
keylight=light('The star',(-.089,-.219,.067),0xffdb98,1.34,.169,(0,-.021,0),.098)

def move(t,f):
 # A match on the star. Her hand rises toward his. On the last words,
 # the heel of the palm makes contact and the fingers follow separately.
 reveal=sm(-.153,1.236,t)
 reach=sm(.229,1.399,t)
 close=sm(1.247,2.185,t)
 settle=sm(1.78,2.781,t)
 st=sm(2.42,3.334,t)*(1-sm(3.441,4.632,t))
 lift=sm(3.63,5.96,t)
 squeeze=sm(1.456,2.174,t)*(1-.51*sm(2.212,2.873,t))+.387*sm(3.27,3.964,t)
 clasp.location=(-.076+.072*reach+.021*lift,-.027+.041*reach+.053*lift,
                 -.048+.057*reach-.012*settle+.066*lift+.00274*sin(3.142*t))
 clasp.rotation_euler=(.072*sin(2.037*t)-.041*st,-.143-.436*reach+.12*settle-.203*lift,
                       -.026+.13*reach-.177*settle+.141*lift)
 key(clasp,'location','rotation_euler',f=f)
 mitten.scale=(1-.067*squeeze,1-.102*squeeze,1-.021*squeeze)
 mitten.location=(-.06388*mitten.scale.z,0,.00254*mitten.scale.x)
 key(mitten,'location','scale',f=f)
 dad.location=(.174*(1-reach)+.002*(1-close),.046*(1-reach)-.001*squeeze,.027*(1-reach)-.0018*close)
 dad.rotation_euler=(.071*(1-close),-.108*(1-reach),-.433*(1-reach)+.017*st)
 key(dad,'location','rotation_euler',f=f)
 for i,(op,h,stroke,o) in enumerate(digits):
  start=[1.217,1.287,1.318,1.419,1.211][i]
  done=[1.873,1.95,2.048,2.178,2.242][i]
  release=1-sm(start,done,t)
  op.value=max(0,2*release-1)
  h.value=1-abs(2*release-1)
  key(op,'value',f=f);key(h,'value',f=f)
  o.location=(0,.00211*(squeeze-.561)*close,(.00341 if stroke is None else -.00305)*(squeeze-.65)*close)
  key(o,'location',f=f)
  if stroke:
   stroke.value=st;key(stroke,'value',f=f)
 anchor=clasp.location+clasp.rotation_euler.to_matrix()@V((0,-.028,0))
 keylight.location=anchor+V((-.112,-.179,.071))
 keylight.data.energy=1.171-.422*reveal+.123*st
 key(keylight,'location',f=f);key(keylight.data,'energy',f=f)
 shift=.032*sm(.09,.762,t)*(1-sm(.837,1.563,t))
 aim=anchor+V((shift+.011*close,0,.021*sm(.171,1.09,t)-.021*close))
 dolly=sm(2.061,5.936,t)
 cam=aim+V((-.01-.037*reveal+.111*dolly,-.211-.372*reveal+.096*dolly,.008+.047*reveal-.092*dolly))
 shot(cam,aim,70.1-14.9*reveal+3.556*dolly,(cam-anchor).length+.0018*(1-close),
      7.37-2.35*reveal+.632*close,-.003)

render('home',5.5,move)
