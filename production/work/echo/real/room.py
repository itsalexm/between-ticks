"""The man, the machine, and what is in the machine. A tracked film within the film."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from roomprops import *
from steel import lamp,milk,tungsten,verdigris
from extras import makeExtra,bend,setBone
from adults import Performer
import father
sky(0x182746,.184)
scene.view_settings.exposure=-1.248
scene.cycles.max_bounces=4
scene.render.motion_blur_shutter=.432
camData.dof.aperture_ratio=1.213
name='room';duration=11
size=.861
z0=1.419
top=.951
glassSurface=mat('Relay glass',0x0a1016,.263,.344,.008,.27)
rim=aged('Bakelite surround',0x222a2b,.332,.48,3.047,.000182,.193)
baked=aged('Pitted steel',0x48443e,.395,.756,.621,.00021,.153)
keycap=aged('Keys',0x81735d,.426,.311,5.43,.000137,.172)
en=aged('Enamel',0x193033,.347,.31,2.42,.000313,.23)
aqua=mat('East',0x69e5e7,.276,.111,4.713)
stop=mat('South',0xff4109,.294,.13,9.3)
lightFace=mat('Under glass',0x89b8d0,.423,.026,1.243)
evergreen=mat('Standby',0x88ff95,.387,.39,3.41)
shutter=aged('Oiled oak',0x3e2919,.581,.214,3.751,.00042)
tarnish=aged('Pipework',0x624126,.418,.684,2.437,.000289,.123)
cyan=mat('Cold window',0x8bb8ed,.44,.01,2.126)
carry=empty('The desk in the first scene')
wood()
pr=snapshot()
at(pr,(-.038,-.011,.00241));pr.rotation_euler.z=.119
ticket('NORTH PIER','HARBOUR',-.086,.029,.00082,.37)
keys(-.112,-.036);coffee(.072,.049);wallClock(.088,.094,.0016)
b=Batch('The three switches')
box(enamel,.103,-.059,.0024,.194,.081,.0148,.0047)
box(iron,.105,-.059,.00917,.19,.076,.00416,.00426)
for j in range(7):
 x=.031+j*.025
 for y in [-.091,-.026]:
  b.cylinder(rail,(x,y,.0082),(x,y,.0118),.002,16)
  b.box(seam,x,y,.01197,.0033,.00034,.0001)
for x in [.021,.043,.065]:
 b.cylinder(gold,(x,-.078,.0097),(x,-.078,.01539),.0081,24)
 b.cylinder(rail,(x,-.078,.01539),(x+.003,-.078,.0291),.00232)
 b.cylinder(ink,(x+.0028,-.078,.027),(x+.004,-.078,.036),.0033)
b.done(.00018)
for j in range(3):
 obj,s=pilot(.096+j*.036,-.058)
 setvalue(obj,'Emission Strength',.73 if j==1 else .016)
for ob in list(scene.objects):
 if ob not in [carry,camera] and ob.parent==None:mount(ob,carry)
carry.location=(.221,-.384,top)
# Machined housing. Screens are photographed black and replaced in the projection shader.
box(en,-.013,.162,z0-.046,size+.172,.38,size*.75+.192,.027)
box(rim,0,.012,z0,size+.087,.071,size*.75+.081,.024)
box(baked,0,.002,z0,size+.036,.066,size*.75+.039,.012)
box(seam,0,-.021,z0,size+.013,.031,size*.75+.017,.007)
Y=-.039
box(glassSurface,0,Y+.004,z0,size+.001,.008,size*.75+.001,.0036)
box(ink,-.009,.209,1.0,.391,.288,.111,.021)
def housing():
 b=Batch('Vent and toggle')
 for i in range(64):
  x=-.466+i*.01461
  b.box(ink,x,-.032,z0-.371,.006,.007,.028)
  b.box(baked,x,-.031,z0+.373,.009,.008,.028)
  b.box(seam,x,.143,1.791,.007,.283,.009)
 for i in range(6):
  for x in [-.485,.476]:
   z=z0-.361+i*.141
   b.cylinder(brass,(x,-.043,z),(x,-.029,z),.0061)
   b.box(ink,x,-.043,z,.009,.002,.0012)
 for j in range(4):
  x=j*.053-.424
  b.cylinder(baked,(x,-.06,1.022),(x,-.029,1.022),.021)
  b.cylinder(brass,(x,-.064,1.022),(x,-.059,1.022),.016)
  b.cylinder(rim,(x,-.079,1.022),(x,-.063,1.022),.013)
  b.box(milk,x-.002,-.081,1.031,.0011,.002,.006)
 for j in range(3):
  x=.433-j*.027
  b.cylinder(rim,(x,-.055,1.032),(x,-.015,1.032),.0095)
  b.cylinder(aqua if j==0 else seam,(x,-.061,1.032),(x,-.055,1.032),.0063)
 brand(empty('Railway'),0,-.037,1.028,.049,gold)
 lettering('N I G H T   L I N E',keycap,(.143,-.0343,1.023),.014,labelFont)
 lettering('R E L A Y',keycap,(.298,-.0346,1.024),.011,labelFont)
 # Keyboard with worn, dished caps
 b.box(en,-.036,-.576,top+.016,.493,.186,.031)
 b.box(iron,-.036,-.574,top+.033,.481,.177,.007)
 for i in range(6):
  for j in range(19):
   x=-.261+j*.0247;y=-.645+i*.0267
   if i==0 and j in range(4,13):continue
   b.box(keycap if j>3 and j<15 else rim,x,y,top+.041,.022,.022,.014)
   b.box(keycap if j>3 and j<15 else iron,x,y,top+.051,.02,.021,.007)
   b.box(ink,x,y+.004,top+.055,.004,.002,.0007)
 b.box(keycap,-.066,-.645,top+.046,.208,.021,.014)
 # Side relay cabinet, meters and lamp matrix.
 for i in range(2):
  x=.814+.614*i
  b.box(railpaint,x,.238,1.556,.612,.697,1.187)
  b.box(rim,x,-.117,1.555,.569,.046,1.155)
  b.box(baked,x,-.143,1.568,.534,.021,1.132)
  for j in range(4):
   z=1.103+.301*j
   b.box(railpaint,x,-.166,z,.522,.042,.286)
   b.box(seam,x,-.191,z+.045,.473,.02,.144)
   if j%2:
    for k in range(3):
     c=x+(k-1)*.156
     b.box(ink,c,-.205,z+.044,.139,.018,.118)
     b.box(lightFace if i==1 else milk,c,-.217,z+.058,.133,.009,.071)
     b.cylinder(ink,(c,-.222,z+.017),(c+.042*sin(k*9.334+j),-.224,z+.083),.002,6)
     for m in range(15):b.box(ink,c-.053+m*.0077,-.224,z+.081,.0013,.002,.009 if m%3==0 else .0041)
   else:
    for k in range(23):
     for n in range(5):
      m=choice([seam,seam,ink,aqua if j else tungsten,rim,stop if n==0 else iron])
      b.box(m,x+(k-11)*.0197,-.205,z+.004+n*.021,.012,.009,.009)
   for k in range(11):
    u=x+(k-5)*.041
    b.cylinder(brass,(u,-.197,z-.082),(u,-.184,z-.082),.016,14)
    b.cylinder(ink,(u,-.217,z-.082),(u,-.193,z-.082),.0141,14)
    b.box(milk if k%4==1 else keycap,u,-.217,z-.078,.002,.002,.0067)
 for j in range(28):
  x=-.342+.021*j
  b.cylinder(seam,(x,-.149,top),(x,-.149,top+.051),.009,10)
  b.cylinder(brass,(x,-.149,top+.046),(x,-.149,top+.054),.0095,10)
  b.cylinder(aqua if j%4==2 else milk if j%3 else stop,(x,-.149,top+.055),(x,-.149,top+.061),.0067,12)
 b.done(.00113,2)
 for i in range(8):
  tubeCol=choice([ink,tarnish,iron,en,red])
  x=.77+i*.032;z=1.02+.084*i
  curve(tubeCol,[(x,-.211,z),(x,-.33,z-.035),(.761+.012*i,-.416,1.281-z*.3),(.601+.012*i,-.451,.928),(.561+i*.031,-.728,.922)],.00684)
housing()
def signalBox():
 b=Batch('The last people on the clock')
 b.box(iron,0,.2,-.19,14,19,.38)
 b.box(railpaint,0,1.814,3.409,12,10,.192)
 # Light from the signallers' bullpen. High sodium light over heads.
 for k in range(-3,5):
  x=1.552*k+.071
  b.box(shutter,x,1.549,.457,1.548,.177,.943)
  b.box(shutter,x+.757,1.557,1.662,.119,.17,3.318)
  b.box(brass,x+.721,1.467,1.692,.023,.031,3.266)
  b.box(ink,x,1.517,2.553,1.639,.251,.211)
  for j in range(4):
   u=x+j*.351-.544
   b.box(milk,u,1.336,2.513,.069,.071,.047)
   b.box(railpaint,u,1.339,2.588,.074,.071,.104)
   b.box(railpaint,u,1.546,2.883,.064,.121,.48)
   b.box(tungsten if j==2 and k%2==0 else cyan if j%2 else lightFace,u,1.591,2.879,.314,.047,.549)
  b.box(shutter,x,1.559,2.099,1.589,.063,.058)
  b.box(gold,x,1.507,2.106,1.546,.021,.013)
  # Rows of station windows and track lights outside the control room.
  b.box(ink,x,6.86,1.9,1.62,.144,4.03)
  for j in range(7):
   u=x+(j-3)*.216
   b.box(ink,u,6.57,2.136,.023,.367,3.681)
   for k2 in range(5):
    b.box(choice([cyan,aqua,lightFace,evergreen,ink,tungsten,iron,lamp,ink]),u,6.72,.683+k2*.472,.151,.08,.221)
  b.box(iron,x,3.65,3.066,1.543,.414,.164)
  b.box(milk,x,3.62,2.961,1.49,.32,.098)
  b.box(ink,x,4.838,.684,1.536,.808,1.369)
  b.box(en,x,4.76,1.334,1.521,.833,.104)
  b.box(lamp,x-.77,4.36,1.448,.463,.074,.047)
  for j in range(5):
   yy=2.894+j*.367
   b.cylinder(tungsten if j%2 else aqua,(x+.87,yy-.019,2.105),(x+.871,yy+.123,2.105),.029,9)
 for j in range(3):
  z=2.979+j*.112
  b.cylinder(tarnish,(-5,.178,z),(5,.178,z),.043)
 # The station map is a physical mosaic of colored glass under a row of bulbs.
 b.box(brass,-1.186,.573,1.691,1.242,.213,.98)
 b.box(rim,-1.186,.432,1.691,1.23,.112,.974)
 b.box(ink,-1.186,.372,1.691,1.202,.034,.932)
 for h in range(8):
  y=.311+h*.002;z=1.376+h*.083
  for j in range(18):
   x=-1.714+.0615*j
   def ph(t):return z+.051*sm(.137,.311,t)-.042*sm(.371,.528,t)+.066*sm(.69,.76,t)
   p=(x,y,ph(j/18.));q=(x+.0615,y,ph((j+1)/18.))
   b.cylinder(en if h%3==0 else gold,p,q,.0039,6)
   if j%3==h%3:b.cylinder([milk,evergreen,stop,tungsten,aqua][(j+h)%5],p,(p[0],y-.021,p[2]),.0088,9)
 for j in range(15):
  u=-1.717+j*.076
  b.box(milk if j%3 else tungsten,u,.212,2.078,.0113,.028,.019)
 b.box(brass,-1.169,.187,2.103,1.212,.159,.037)
 for h in range(8):
  z=1.376+h*.083
  pulse=ell(lamp,0,0,0,.0081,.00413,.0081,14)
  for f in range(0,267,2):
   t=(f-1)/24
   u=(.172*t+.091*max(0.,t-5.)**2+.337*h)%1.
   if h%2==0:u=1-u
   x=-1.714+1.107*u
   pulse.location=(x,.287,z+.051*sm(.137,.311,u)-.042*sm(.371,.528,u)+.066*sm(.69,.76,u))
   key(pulse,'location',f=f)
 # Desk lamp over the relay
 b.cylinder(iron,(.48,.266,1.71),(.48,.266,2.079),.021)
 b.cylinder(brass,(.48,.266,2.065),(.48,-.278,2.065),.016)
 b.box(shutter,.21,-.211,2.091,.811,.188,.11)
 b.box(milk,.21,-.212,2.021,.765,.143,.043)
 b.done()
 for i,(x,y,k,a) in enumerate([(-.213,3.687,'seat',-.2),(-1.916,2.458,'wait',1.30),(.51,2.316,'walk',-1.57),(3.118,3.113,'walk',-1.57),(-2.651,3.452,'walk',1.57),(1.114,2.336,'phone',1.683)]):
  makeExtra(x,y,0,a,k,duration,seed=1078+i,turn=(2.96+.524*i,.51),speed=.66 if k=='walk' else None)
signalBox()
light('Shift lights',(-.874,3.584,2.863),0xffb248,218,3.56,(.04,3.174,1.59),2.906)
light('Night sky',(-1.746,1.319,2.411),0x61c5ff,169,1.224,(-.325,-.231,1.377),1.358)
light('Lamp',(.213,-.239,1.978),0xffbf75,18.434,.74,(.043,-.481,.982),.124)
light('Warm arch',(.491,1.28,2.268),0xff9a40,101,1.15,(-.698,-.722,1.454),.518)
light('Key',(-.327,-1.316,2.187),0x9bbfed,25.17,.471,(-.674,-.352,1.5),1.029)
light('Platform',(-1.749,-.402,2.012),0xff7921,54.06,.187,(-.492,-.436,1.437),.717)
monitor=light('A face on a screen',(-.316,-.078,1.45),0xff854a,9.784,.411,(-.677,-.51,1.473),.537)
light('Relay board',(.643,-1.344,1.423),0xffb166,5.718,.733,(.174,-.317,1.341),.391)
# A station engineer. His gloved hand starts on the switches.
lead=Performer('father','room',duration)
coat=father.Cut()
jacket=coat.coat()
jacket.shape_key_clear()
# The side view exposes the nape and back of his hair against the luminous panel.
nape=mat('Nape',0x1c100e,.564)
mount(ell(nape,0,.143,.004,.068,.064,.081),lead.lead)
locks=Batch('The far side of a curl')
r=random.Random(412)
tones=[mat('Curl',c,.481)for c in (0x160d0c,0x241108,0x371a10,0x1d1311)]
for i in range(442):
 w=r.uniform(.0013,.0047)
 a=r.uniform(-1.417,1.417)
 z0curl=r.uniform(.003,.061)
 turn=r.uniform(.149,3.14)
 H=r.uniform(.032,.074)
 curvepoints=[]
 for j in range(18):
  u=j/17;z=z0curl-u*H
  b0=1.-(2*u-1.)**2;v=sin(turn+u*8.471)
  angle=a+.079*v
  if z<-.051:z=-.051+(z+.051)*.613
  d=sqrt(max(.05,1.-(.84*z/.073)**2))
  x=(.065+.004*v)*sin(angle)*d
  y=.141+.0681*cos(angle)*d+.0114*b0+.006*cos(turn+u*12.)
  curvepoints.append(((x,y,z+.0036*v),w*(1-u**5)))
 tube(locks,r.choice(tones),curvepoints,4)
mount(smooth(locks.done()),lead.lead)
neck=Batch('Collar')
father.stack(neck,coat.skin,[(-.223,.068,.058,0,.071),(-.153,.058,.061,0,.071),(-.092,.054,.064,0,.072),(-.061,.056,.061,0,.073)],31)
mount(smooth(neck.done()),lead.lead)
bag=mount(coat.satchel(),jacket);bag.location=(.277,.113,.117)
sleeves={}
for s in (-1,1):
 a=coat.sleeve(True);b=coat.sleeve(False);hand=coat.fist(s)
 for h in [a[0],b[0],hand]:h.rotation_mode='YXZ'
 sleeves[s]=(a,b,hand)
 mount(ell(coat.trouser,s*.106,.012,-.359,.113,.146,.484),jacket)
for s in (-1,1):
 b0=Batch('Strap')
 father.line(b0,coat.strap,[coat.anchors[s],(.28,.111+s*.101,.127)],.014,11)
 mount(b0.done(),jacket)
def man(t,f):
 still=sm(2.734,4.612,t)
 see=sm(3.892,5.492,t)
 how=sm(5.213,7.179,t)
 turn=sm(6.139,8.147,t)
 shiver=sm(8.119,10.02,t)
 breath=.0087*cos(2.77*t)+.0036*cos(t*4.645)
 jacket.location=(-.813+.119*see+.078*turn,-.488-.021*see-.035*turn,.905+.028*still+.017*see+.008*turn+breath)
 jacket.rotation_euler=Euler((.348-.119*still-.087*see-.102*turn+.018*sin(2.149*t),.01-.126*how+.116*turn,1.821-.389*see-.313*turn+.014*cos(1.913*t)),'ZXY')
 key(jacket,'location','rotation_euler',f=f)
 def world(p):return jacket.location+jacket.rotation_euler.to_matrix()@V(p)
 lead.lead.rotation_euler=Euler((.277-.227*still-.073*see+.033*how+.021*cos(2.64*t),-.054+.079*see+.036*turn-.127*shiver,1.944-.181*still-1.171*see-.193*turn+.054*cos(1.74*t)),'ZXY')
 lead.lead.location=world((0,-.012,.583))+lead.lead.rotation_euler.to_matrix()@V((0,-.081,.138))
 key(lead.lead,'location','rotation_euler',f=f)
 for s,(a,b,h) in sleeves.items():
  p=world((.205*s,-.006,.452+.012*sin(2.43*t)*s))
  if s<0:
   wrist=V((-.357+.014*see-.109*turn,-.542-.142*see-.162*turn,1.039+.056*still+.095*turn+breath))
   vec=V((.72,-.42,-.387+.373*see))
  else:
   wrist=V((-.516-.041*see-.038*turn,-.28-.059*still-.111*turn,1.053+.046*still+.012*see+breath))
   vec=V((.916,.41,-.372))
  elbow=bend(p,wrist,a[1],b[1],(-.451,s*.546,-1.314))
  setBone(a,p,elbow,f);setBone(b,elbow,wrist,f);father.cuff(h,wrist,vec,f)
marks=[]
def focus(t,f):
 man(t,f)
 out=sm(0.,4.081,t)
 reveal=sm(1.599,4.814,t)
 see=sm(3.328,5.124,t)
 rec=sm(5.139,7.466,t)
 divide=sm(6.33,9.181,t)
 low=sm(8.828,11.16,t)
 flicker=.344+.643*sm(5.601,5.832,t)-.521*sm(5.826,6.047,t)+.213*rec
 monitor.data.energy=8.771+4.121*flicker+.487*sin(23.47*t)
 monitor.data.color=lin((1.,.344+.357*rec,.176+.823*rec))
 key(monitor.data,'energy','color',f=f)
 lens=55.32-7.231*reveal-.591*rec
 cam=V((.023*out+.246*reveal+.037*rec-.148*divide,-.039-size*55.32/36-1.503*out+.149*reveal-.179*rec,1.419+.323*out-.296*reveal+.046*rec-.083*low))
 mark=V((-.381*reveal+.068*rec+.035*divide,Y,z0-.022*out+.093*reveal+.037*rec+.018*low))
 focus=lerp((cam-mark).length,(cam-lead.lead.location).length,sm(1.946,3.712,t)*(1-sm(5.143,6.547,t)))
 shot(cam,mark,lens,focus,2.51+1.2*see+1.2*divide,.019*reveal-.048*rec+.063*divide)
 def project(pt):
  d=camera.rotation_euler.to_matrix().transposed()@(pt-cam)
  s=lens/(-36*d.z)
  return [round(.5+s*d.x,7),round(.5+s*d.y*4/3,7)]
 corners=[(x*.5*size,Y,z0+z*.375*size)for x,z in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 marks.append(sum([project(V(p)) for p in corners],[])+project(lead.lead.location))
 if f==int(24*duration)+1:(root/'real'/'room-marks.json').write_text(json.dumps(marks[1:-1]))
render(name,duration,focus)
