"""Extra blocks seen only on the long camera moves into and out of the crossing."""
from shop import *
from steel import fog,consist,iron,rail,railpaint,brass,milk,tungsten,seam,lamp
from types import SimpleNamespace

def retime(delta):
 # Sample the already choreographed performance on another one-second timeline.
 for action in bpy.data.actions:
  for layer in action.layers:
   for strip in layer.strips:
    for bag in strip.channelbags:
     for curve in bag.fcurves:
      # Moving the UI coordinate carries the two Bezier handles with their key.
      for pt in (reversed(curve.keyframe_points) if delta<0 else curve.keyframe_points):
       pt.co_ui=(pt.co[0]-delta,pt.co[1])
      curve.update()

def finish(settings):
 w=SimpleNamespace(**settings)
 retime(w.offset)
 build(w)
 horizon(w)
 animation(w)

def build(w):
 r=random.Random(5801)
 b=Batch('Queens • roofs, back courts and the blocks beyond')
 fins=mat('Bronze curtainwall',0x37424e,.37,.6)
 slab=mat('Blue black cladding',0x1b2535,.38,.36)
 cladding=[slab,fins,mat('Pressed bronze',0x312933,.44,.59),mat('Blackened limestone',0x574c43,.58,.03)]
 windows=[]
 for c,e in [(0x2d394f,.33),(0x273246,.24),(0x192331,.037),(0x172030,.056),(0x51708d,.51),(0x84b4d4,.67),(0xf7ac6a,2.03),(0xffceb0,3.2),(0xc1d1ff,1.77),(0xffe6c2,2.4),(0x819ebd,.34),(0x7a8093,.22)]:
  windows.append(mat('Offices at sunrise',c,.21,.45,e*.42,.31))
 def roof(x,y,width,L,z):
  b.box(slab,x,y,z,width+.22,L+.22,.43)
  for d in (-1,1):
   b.box(iron,x+d*(width-.16)*.5,y,z+.27,.23,L,.42)
   b.box(iron,x,y+d*(L-.16)*.5,z+.27,width,.23,.42)
  b.box(fins,x-2,y,z+1.676,5.6,4.7,3.3)
  b.box(railpaint,x-2,y,z+3.393,5.8,4.9,.18)
  for k in range(4):
   q=y+(k-1.5)*1.95
   b.box(iron,x+2.63,q,z+.675,2.55,1.65,1.11)
   b.cylinder(seam,(x+2.64,q,z+1.22),(x+2.64,q,z+1.248),.69,9)
  if r.random()<.292:
   for d in [-1,1]:
    for i in (-1,1):b.box(iron,x+d*1.1,y+1.1*i,z+4.21,.194,.194,2.32)
   b.cylinder(w.brick,(x,y,z+5.201),(x,y,z+8.481),1.93,16)
   b.cylinder(railpaint,(x,y,z+8.47),(x,y,z+9.727),2.12,14,.035)
   for k in range(4):b.cylinder(slab,(x,y,z+5.29+.873*k),(x,y,z+5.384+.873*k),1.971,16)
 def curtain(x0,y0,dx,dy,L,floors,N,rz,dim=False):
  # All the lights on one leased floor share a temperature, with random blinds.
  for j in range(floors):
   z=rz+3.26*j
   if z>96:break
   bank=r.choice([[0,1,2,3,4,4,10,11],[0,2,3,6,6,6,7,9],[1,3,4,5,8,8,10],[0,1,2,3,3,3,6,11]])
   for k in range(N):
    t=L*(k+.5)/N
    m=windows[r.choice(bank if not dim or r.random()>.45 else [0,2,4,11])]
    x=x0+dx*t;y=y0+dy*t
    wide=(L/N)*r.uniform(.846,.936)
    h=r.uniform(2.529,2.932)
    b.box(m,x,y,z,wide if dx else .074,wide if dy else .074,h)
    if not dim and r.random()<.14:
     b.box(fins,x,y,z+.654,wide if dx else .157,wide if dy else .157,.096)
 def tower(s,a,lo,hi,floors,width,dim=False,m=None):
  L=hi-lo;y=lo+.5*L;x=s*(a+width*.5)
  top=3.5+floors*3.26
  b.box(m or r.choice(cladding),x,y,top/2-.07,width,L,top+.17)
  curtain(s*a,lo-.118,s,0,width,floors,max(4,int(width/2.69)),5.39,dim)
  curtain(s*(a-.09),lo,0,1,L,floors,max(4,int(L/2.67)),5.39,dim)
  if not dim:
   roof(x,y,width,L,top)
   b.box(railpaint,s*(a-.285),y,2.02,.654,L,4.08)
   b.box(tungsten,s*(a-.724),y,3.98,.344,L,.226)
   for i in range(10):
    b.box(windows[r.choice([5,7,8,9,10])],s*(a-.683),lo+(i+.5)*L/10,1.83,.136,L*.096,3.266)
 for s,a,lo,hi,H,m in w.frontages:
  if lo<120:
   curtain(s*a,lo-.16,s,0,16,H,6,5.47)
   if lo<40:
    for i in range(8):
     b.box(windows[r.choice([4,5,7,9])],s*(a+1+i*2),lo-.161,1.796,1.84,.168,3.062)
    b.box(railpaint,s*(a+8),lo-.471,3.837,16,.958,.791)
    b.box(tungsten,s*(a+8),lo-.899,3.445,16,.084,.123)
  if H<13:roof(s*(a+8),(lo+hi)/2,16,hi-lo,3.5+H*3.26)
 for s in (-1,1):
  for left,right,stories in [(-84,-64,15),(-64,-46,13),(-45,-28,6 if s<0 else 8),(-28,-15,8 if s<0 else 11)]:
   tower(s,12.41+r.uniform(.12,1.2),left,right,stories,17)
  for i in range(11):
   y=-69+i*25.4
   tower(s,32+r.uniform(0,1.8),y,y+22.1,r.choice([9,12,14,17,21,24]),18,True)
  for i in range(6):
   y=123+i*24.8
   tower(s,12.2+r.uniform(.17,1.88),y,y+21.7,r.choice([9,14,18,21]),17,True)
  for i in range(4):
   y=-41+i*34
   tower(s,53.1+r.uniform(0,4),y,y+26,r.choice([15,21,26]),24,True)
  # Continuation of the avenue and cross streets
  b.box(w.asphalt,0,-68,-.108,221,54,.21)
  b.box(w.asphalt,0,198,-.151,211,190,.299)
  b.box(w.granite,s*10.337,196,.031,4.7,158,.192)
  b.box(w.stone,s*8.096,196,.077,.211,158,.151)
  for j in range(11):
   y=118+j*13.9
   b.box(railpaint,s*8.348,y,3.79,.139,.139,7.37)
   b.box(iron,s*7.524,y,7.49,1.81,.147,.138)
   b.box(milk,s*6.928,y,7.388,.731,.316,.128)
   b.box(tungsten,s*11.503,y,4.02,.344,9.51,.157)
   if j in [2,6,9]:
    b.box(rail,s*6.12,y,5.55,4.512,.144,.184)
    b.box(w.saffron,s*3.99,y,4.929,.56,.419,1.317)
    b.box(w.go,s*3.99,y-.264,4.61,.293,.168,.295)
   if j<6: b.box(w.ivory,s*4.04,y,.001,7.721,.195,.001)
  for j in range(36):b.box(w.ivory,s*4.27,113+j*4.41,.0005,.109,1.911,.001)
  # A distant block at the bend closes off the road, leaving a slot of sun.
  for i in range(3):
   a=1.82+i*9.02
   tower(s,a,250+i*6.11,264+i*3.1,r.choice([5,7,9]),9,True)
  b.box(w.granite,s*10.447,-48,.032,4.7,67,.19)
  b.box(w.stone,s*8.115,-48,.074,.226,67,.155)
  for xx in (.109,):
   b.box(w.ochre,s*xx,-50,.0004,.144,70,.001)
   b.box(w.ochre,s*xx,164,.0004,.144,161,.001)
  b.box(w.ivory,s*4.095,-16.3,.0004,7.8,.263,.001)
  for i in range(16):
   b.box(w.ivory,s*4.145,-18-i*4.5,.0004,.088,1.908,.001)
  for i in range(8):
   b.box(w.ivory,s*(.605+i*1.186),-12.92,.0004,.688,4.8,.001)
  for i in range(20):
   b.box(w.ivory,s*(11.7+i*4.4),-5.8,.0005,1.78,.139,.001)
  for i in range(7):
   b.box(w.ivory,s*11.07,-9.81+i*1.131,.0005,3.75,.57,.001)
  for i in range(6):
   y=-17.82-i*10.55
   b.cylinder(iron,(s*8.372,y,.156),(s*8.372,y,7.16),.114,10,.072)
   b.cylinder(iron,(s*8.372,y,7.11),(s*6.216,y,7.826),.058)
   b.box(rail,s*6.32,y,7.902,.924,.344,.184)
   b.box(milk,s*6.221,y,7.793,.73,.311,.089)
 newblocks=b.done()
 newblocks.visible_shadow=False
 # Reuse the detailed taxi master and keep the immediate approach lane clear.
 cars=[obj for obj in scene.objects if obj.name in ('Hail a cab','Traffic','Traffic.001')]
 def animateVehicle(source,x,y,rot,vx,vy):
  obj=duplicate(source);obj.rotation_euler.z=rot
  for f in (-2,1,9,17,25,29):
   t=(f-1)/24
   obj.location=(x+vx*t,y+vy*t,.001)
   key(obj,'location',f=f)
 if cars:
  for s in (-1,1):
   for j in range(13):
    x=s*(2.41+3.33*(j%2))+r.uniform(-.28,.28)
    y=-19.87-j*4.58+r.uniform(-.54,.51)
    animateVehicle(r.choice(cars),x,y,pi if s>0 else 0,0,0 if s>0 else -5.75)
   for j in range(13):
    x=s*(2.343+3.446*(j%2))+r.uniform(-.226,.256)
    y=104+j*6.91+r.uniform(.33,1.27)
    animateVehicle(r.choice(cars),x,y,pi if s>0 else 0,0,8.17*s)
   for j in range(10):
    x=s*(21.4+j*7.81)
    animateVehicle(r.choice(cars),x,-5.66+2*s,pi/2*s,6.06*s,0)
 if w.take=='swoop':
  shuttle=consist(1,False);shuttle.rotation_euler.z=-pi/2
  for x in [-14,0,11]:
   l=light('Overpass glare',(x,36.9,12.15),0xffd29e,850,6.71,(x,40.8,8.93),1.31)
   for f,power in [(1,850),(13,760),(22,0),(25,0)]:
    l.data.energy=power;key(l.data,'energy',f=f)
  for fr in (-3,1,13,25,29):
   shuttle.location=(-6.71-24.5*((fr-1)/24),41.92,6.98)
   key(shuttle,'location',f=fr)
 # Keep silhouettes alive for the high view.
 for s in (-1,1):
  for j in range(13):
   x=s*r.uniform(8.826,10.88)
   y=42.776+j*3.366+r.uniform(-1.06,1.047)
   w.makeExtra(x,y,.128,.069 if j%2 else 3.075,'walk',timer=1.17,scale=r.uniform(.927,1.079),baggage=False)

def horizon(w):
 # Extend sky past the roofs for the high angle. Light and haze are keyed to
 # the descent, letting the viewer's eye adapt as we settle into the crowd.
 for obj in list(scene.objects):
  if obj.type=='MESH' and obj.data.materials:
   m=obj.data.materials[0]
   if m==w.sunset:skywall=obj
   if m.name.startswith('Mist'):
    obj.scale.z=3.65
    obj.location.z+=49.025
 bg=w.sunset
 w.wall=skywall
 uv=scaleUV(bg,coords(bg,'Generated'),(12,0,3))
 dist=node(bg,'VectorMath');dist.operation='DISTANCE'
 inp(bg,uv,dist,0);inp(bg,(6,0,.61),dist,1)
 d=dist.outputs['Value']
 z=node(bg,'SeparateXYZ');inp(bg,uv,z,0)
 warm=ramp(bg,z.outputs['Z'],.112,.746,0xffbc74,0x7cc1fa)
 switch=node(bg,'Value').outputs[0]
 sunglow=mathNode(bg,'DIVIDE',switch,mathNode(bg,'ADD',.0013,mathNode(bg,'MULTIPLY',d,d)))
 boost=mathNode(bg,'ADD',6.14,sunglow)
 inp(bg,mixNode(bg,warm,(1.0,.674,.34),ramp(bg,sunglow,.001,.66,0,0xffffff)),principle(bg),'Emission Color')
 inp(bg,boost,principle(bg),'Emission Strength')
 mist=fog((0,-33,39),(152,70,93),.0057,0xc9d6e8,.43)
 w.mist=next(n for n in mist.data.materials[0].node_tree.nodes if n.type=='VOLUME_SCATTER')
 far=fog((0,187,44),(273,151,131),.01,0xffddc1,.45)
 w.distant=next(n for n in far.data.materials[0].node_tree.nodes if n.type=='VOLUME_SCATTER')
 w.switch=switch;w.radial=dist.inputs[1]
 w.sunbeam=light('Veil of sun',(0,125,49),0xffd09c,8,(1),target=(0,0,39),kind='SUN')
 w.sunbeam.data.angle=.068
 scene.render.motion_blur_shutter=.178
 camData.clip_end=1800
 camData.clip_start=.047

def animation(w):
 def shotAt(t,f):
  u=sat(t)
  if w.take=='swoop':
   progress=1-(1-u)**2*(1+1.194*u)
   w.animate(0,f)
   targetEye=camera.location.copy()
   eye=(targetEye.x*sm(.22,1,u)+.785*(u-1)*sm(.7,1,u),lerp(-24.58,targetEye.y,progress),
        lerp(24.41,targetEye.z,1-(1-u)**2*(1+.275*u)))
   high=1-sm(.14,.964,u)
   angle=lerp(-radians(9.22),atan2(1.072-targetEye.z,6.73),sm(.52,1,u))-radians(6.6)*sin(pi*u)**2
   pan=lerp(0,(w.xvel*-1.5+.08-targetEye.x)/6.73,sm(.59,1,u))
   lens=lerp(23,38.57,sm(.511,1,u))
   focus=lerp(66,camData.dof.focus_distance,progress)
  else:
   progress=u*(.709+u*.291)
   eye=(.21*(1-u),lerp(48.86,-24.58,progress),lerp(12.1,24.41,1-(1-u)**1.315))
   angle=-radians(9+6.25*(1-sm(.25,1,u)))
   pan=0
   high=1
   lens=lerp(25,23,sm(0,.64,u))
   focus=lerp(34,71,sm(.05,1,u))
  shot(eye,(eye[0]+pan,eye[1]+1,eye[2]+tan(angle)),lens,focus,lerp(4.23,5.8,high))
  # A morning disc and the receding glare track the true horizon.
  az=lerp(-.068,-.004,high)
  distance=69-eye[1]
  w.o.location=(eye[0]+az*distance+6.447,0,eye[2]+distance*tan(radians(4.89))-7.31)
  w.radial.default_value=(6+(eye[0]+az*(155-eye[1]))/78,0,(4.5+eye[2]+(155-eye[1])*tan(radians(4.89)))/81)
  w.switch.default_value=high*1.963
  factor=(271-eye[1])/(155-eye[1])
  w.wall.location=(eye[0]*(1-factor),271,eye[2]+(117-eye[2])*factor)
  w.wall.scale=(12*factor,1,3*factor)
  key(w.wall,'location','scale',f=f)
  bg=scene.world.node_tree.nodes.get('Background').inputs['Strength']
  bg.default_value=.51+high*1.846
  w.mist.inputs['Density'].default_value=high*.0021
  w.distant.inputs['Density'].default_value=high*.009
  for item in [w.radial,w.switch,bg,w.mist.inputs['Density'],w.distant.inputs['Density']]:item.keyframe_insert('default_value',frame=f)
  w.sun.data.energy=13.5-10.44*high
  key(w.sun.data,'energy',f=f)
  w.sunbeam.data.energy=high*1.2
  key(w.o,'location',f=f)
  key(w.sunbeam.data,'energy',f=f)
 render(w.take,1,shotAt)
