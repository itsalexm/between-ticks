from shop import *
# A railway bound by repeated visual details, shown at several different scales.
railpaint=aged('Old railway black',0x28404a,.44,.62,1.25,.0008)
iron=aged('Pitted iron',0x424247,.55,.8,1,.001)
verdigris=aged('Old verdigris',0x536961,.56,.59,.83,.0015)
brass=aged('Brass',0xc28c4d,.28,.83,1,.0004,.16)
rail=aged('Rail',0x9b9189,.24,.91,.83,.0004)
seam=mat('Black rubber',0x141e23,.51)
baked=aged('Patinated rail',0x533125,.61,.56,.67,.002)
tungsten=mat('Sodium vapor',0xffac55,.33,.1,8)
milk=mat('Ceramic',0xffdfa8,.33,.1,4)
lamp=mat('Incandescent',0xffc47e,.25,.15,26)
porcelain=mat('Clock face',0xfff1cd,.5,.06,1.46)
def glass(name='Rain',c=0x233942,r=.061,tint=0xc3dbe1,alpha=.57,runs=.00043):
 m=mat(name,c,r,.38,0,.48)
 b=principle(m);setvalue(b,'Coat Roughness',r)
 fres=node(m,'Fresnel');fres.inputs[0].default_value=1.42
 f=mathNode(m,'MULTIPLY',mathNode(m,'SUBTRACT',1.,fres.outputs[0]),alpha)
 t=node(m,'BsdfTransparent');inp(m,rgba(tint),t,0)
 h=node(m,'MixShader');inp(m,f,h,0);inp(m,b.outputs[0],h,1);inp(m,t.outputs[0],h,2)
 wire(m,h.outputs[0],m.node_tree.nodes.get('Material Output').inputs[0])
 if runs:
  z=ramp(m,noise(m,1,3,.17,scaleUV(m,coords(m),(46,48,4))),.61,.74,0,0xffffff)
  bump(m,z,runs,.47)
 return m
def trainSkin(c,metal,r,e):
 if c in (0x294152,0x273842,0x101e21,0x273b46):
  m=glass('Cab view',0x10272f,.039,0xc1dfed,.484,.00072)
  n=noise(m,1,3,.31,scaleUV(m,coords(m),(37,29,3)))
  bump(m,ramp(m,n,.57,.72,0x111111,0xffffff),.00032,.6)
  return m
 if e:
  fac=1.61 if e<1 else 3.4 if e<5 else 6.8
  return mat('Passenger cabin %x'%c,c,r,metal,e*fac)
 bright=max(lin(c))>.15
 red=c in (0xd7381e,0x902719,0xcd351d,0xc73c21)
 if red: c=0xa62a18 if c!=0x902719 else 0x641715;metal=.18
 m=mat('Car body %x'%c,c,r,metal,0,.35 if bright else .16)
 b=principle(m);setvalue(b,'Coat Roughness',.091)
 if bright:
  uv=coords(m)
  pat=noise(m,1.2,4,.24,scaleUV(m,uv,(18,13,.95)))
  haze=noise(m,2.4,4,.4,uv)
  stain=mixNode(m,pat,haze,.51)
  inp(m,ramp(m,stain,.265,.67,tuple(x*.4 for x in lin(c)),tuple(x*1.34 for x in lin(c))),b,'Base Color')
  inp(m,ramp(m,stain,.27,.61,(.51,)*3,(.157,)*3),b,'Roughness')
  bump(m,noise(m,2.4,3,.1,uv),.0026,.74)
 return m
def brand(parent,x,y,z,r,metal=milk):
 return mount(curve(metal,[(x+.88*r*cos(t),y,z+.462*r*sin(2*t)) for t in [j*tau/56 for j in range(56)]],.138*r,True),parent)
def service(parent):
 m=mat('Glass destination lights',0xffb74a,.31,.1,6.7)
 font={'N':[17,25,25,21,19,19,17],'I':[31,4,4,4,4,4,31],'G':[15,16,16,23,17,17,15],'H':[17,17,17,31,17,17,17],'T':[31,4,4,4,4,4,4],'L':[16,16,16,16,16,16,31],'E':[31,16,16,30,16,16,31],' ':[0]*7}
 b=Batch('Destination')
 for i,c in enumerate('NIGHT LINE'):
  for j,r in enumerate(font[c]):
   for k in range(5):
    if r&(16>>k):
     x=(6*i+k-29)*.025;z=3.368+(.031*(3-j))
     b.box(m,x,.103,z,.023,.006,.027)
 sign=mount(lettering('NIGHT LINE',m,(0,.098,3.365),.335,fonts('bahnschrift.ttf')),parent)
 sign.data.space_character=1.15
 sign.scale.x=.861
 brand(parent,0,.002,1.41,.149)
def car(shell='cab',detail=True,night=True,openDoor=None):
 cab=shell=='cab';b=Batch('Night Line / motor' if cab else 'Night Line / trailer')
 mats={}
 for pts,c,m,r,e in json.loads((root/'real'/(shell+'.json')).read_text('utf-8-sig')):
  if pts[0]==pts[-1]:pts=pts[:-1]
  if cab:
   xlo,ylo,zlo=map(min,zip(*pts));xhi,yhi,zhi=map(max,zip(*pts))
   if yhi<.58 and zhi>3.03:
    if c==0x151a1d and zlo>1.805 and zlo<1.86 and abs(.5*(xlo+xhi))<1.267:continue
    if c in [0x596262,0x0b0e12] and zlo>1.845 and zlo<2.2 and abs(.5*(xlo+xhi))<1.31:continue
   if xlo>-.33 and xhi<.33 and ylo<=.706 and yhi>2.1 and zlo<3.064 and zhi>1.841:
    pts=[(x,max(y,1.786),z) for x,y,z in pts]
   if c==0x263b44:c=0x294152
   if yhi<2.06 and ylo>.233 and zlo>1.661 and zhi<3.14 and xhi<.39 and xlo>-.39:continue
  if openDoor!=None:
   x,y,z=map(lambda a:sum(a)/len(a),zip(*pts))
   if x<-.01 and abs(y-openDoor)<.778 and z>1.06 and z<3.205 and max(p[1] for p in pts)-min(p[1] for p in pts)<1.58:continue
  k=(c,m,r,e)
  if k not in mats:mats[k]=trainSkin(*k)
  b.emit(pts,[range(len(pts))],mats[k])
 window=glass('Double glazed cabin',0x19282d,.055,0xfff9eb,.796)
 for s in (-1,1):
  for a,d in [(1.98 if cab else .27,17.42)] if openDoor==None or s==1 else [(.27,openDoor-.782),(openDoor+.782,17.42)]:
   b.quad(window,*[(s*1.412,y,z) for y,z in [(a,1.54),(d,1.54),(d,3.1),(a,3.1)]])
  for y in (2.3,4.28,13.36,15.34):
   for w,rad,ma in [(.762,.363,iron),(.789,.337,rail),(.808,.284,baked)]:
    b.cylinder(ma,(s*(w-.084),y,.363),(s*w,y,.363),rad,36)
  for k in range(8):
   b.box(seam,s*1.24,17.47+k*.037,2.25,.041,.029,2.37)
  for j in (2.89,14.1):
   b.box(baked,s*1.017,j,.521,.321,3.21,.26)
 b.box(seam,0,17.592,2.32,2.446,.353,2.42)
 ob=b.done()
 if cab:
  service(ob)
  cabwork(ob)
  if detail:
   for s in (-1,1):
    p=(s*1.046,-.078,1.48)
    spot=mount(light('Lamp in the rain',p,0xffdda8,3260,.235,(s*4.1,-19,.292),kind='SPOT'),ob)
    spot.data.spot_size=radians(32);spot.data.spot_blend=.95
    mount(light('Pilot spill',(s*.932,-.024,1.48),0xffae51,7,.32),ob)
 if detail:
  for y in [2.81,5.9,8.01,12.06,14.845,16.55]:
   mount(light('Cabin light',(-.93,y,3.008),0xffd696,135,.35,(-.705,y,1.1),2.2),ob)
 return ob
def consist(n=5,detail=True):
 t=empty('The last service');lead=mount(car('cab',detail),t)
 if n>1:
  second=mount(car('coach',False),t)
  for i in range(n-1):
   coach=second if not i else duplicate(second);coach.location.y=17.68*(i+1)
 return t
def tracks(x=-.0,length=204,y=52):
 b=Batch('Permanent way')
 b.box(iron,x,y,-.234,3.25,length,.15)
 for s in (-1,1):
  for a,z,w,h,m in [(0,-.14,.146,.028,baked),(0,-.072,.04,.139,baked),(0,-.022,.078,.04,rail),(0,-.002,.064,.006,rail)]:
   b.box(m,x+s*(.752+a),y,z,w,length,h)
  b.box(railpaint,x+s*1.32,y,-.12,.16,length,.18)
 for i in range(int(length/.655)):
  t=y-length/2+.655*i
  b.box(baked,x,t,-.199,2.6,.24,.151)
  for s in (-1,1):b.box(iron,x+s*.844,t,-.123,.065,.13,.067)
 return b.done()
def fog(p=(0,25,9),size=(58,160,42),density=.011,c=0xcedade,g=.52):
 m=mat('Mist',0)
 n=node(m,'VolumeScatter');inp(m,density,n,'Density');inp(m,rgba(c),n,'Color');inp(m,g,n,'Anisotropy')
 out=m.node_tree.nodes.get('Material Output')
 for k in list(out.inputs[0].links):m.node_tree.links.remove(k)
 wire(m,n.outputs[0],out.inputs[1])
 return box(m,*p,*size)
def cabwork(parent):
 b=Batch('Driverless service • front desk')
 aqua=mat('Glass console lighting',0x60caff,.21,.1,1.13);tile=mat('Enamel',0x608292,.36,.52)
 b.box(railpaint,0,1.877,2.138,2.911,.127,2.14)
 b.box(seam,0,.375,1.718,2.654,.471,.42)
 b.box(railpaint,0,.392,1.866,2.669,.61,.151)
 b.box(iron,0,.317,3.21,2.67,.374,.106)
 b.box(iron,0,.544,3.103,2.69,.25,.107)
 b.box(iron,0,.812,1.725,2.57,.512,.161)
 b.box(railpaint,0,.551,1.144,2.756,1.116,.132)
 for s in [-1,1]:
  b.box(seam,s*1.336,.271,2.515,.126,.261,1.326)
  b.box(railpaint,s*.674,.52,2.035,1.21,.158,.272)
  b.box(iron,s*.681,.425,2.034,1.003,.041,.236)
  b.box(seam,s*.681,.403,2.034,.974,.017,.184)
  for j in range(11):
   if j%4==0:continue
   b.box(choice([aqua,tungsten,milk,railpaint]),s*.682+(j-5)*.076,.387,2.065,.036,.012,.019)
  b.box(tile,s*.978,1.795,2.53,.672,.067,.912)
  b.box(seam,s*.978,1.754,2.534,.593,.043,.84)
  for c in range(12):
   b.box(iron,s*.98,1.731,2.74-c*.043,.523,.016,.027)
  b.box(rail,s*.638,1.712,2.416,.021,.027,1.37)
  b.box(seam,s*.51,.398,2.92,.81,.231,.25)
  b.box(iron,s*.496,.419,2.765,.041,.099,.144)
  b.cylinder(brass,(s*.352,.423,2.645),(s*.653,.423,2.775),.01,8)
  b.box(tile,s*.341,1.81,2.312,.067,.055,1.95)
  b.box(iron,s*.718,1.103,2.25,.45,.208,.743)
  b.box(seam,s*.715,1.063,2.47,.576,.163,.308)
 b.box(iron,0,1.796,2.329,.518,.036,1.86)
 b.box(seam,0,1.725,2.506,.362,.044,.693)
 b.box(tile,0,1.69,2.485,.291,.039,.603)
 for k in range(6):
  b.box(aqua,0,1.666,2.376+.041*k,.171-.018*k,.012,.008)
 mount(b.done(.0046),parent)
 mount(light('Cab reflection',(-.16,.78,2.969),0x7ad8ff,33,.39,(0,1.5,2.23),1.31),parent)
 mount(light('Cab console',(.644,.488,2.15),0x57ceff,4,.209),parent)
