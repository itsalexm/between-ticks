"""A moving, off-axis Cycles camera looks through the first bay on the clock.
The window, not the frame, is the gate. Both aspect ratios see the same set,
with matching occlusion and parallax relative to the original clock camera.
"""
from pathlib import Path
import sys
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
from shop import *
from steel import brass,seam,rail,iron,fog,tungsten,lamp
from extras import makeExtra
from departure_cast import guardian,daughter
import departure_car as coach
import bmesh

# Use hardware independent of the concurrent full-frame platform renders.
if 'gpu' not in argv:
 scene.cycles.device='CPU'
 scene.cycles.denoising_use_gpu=False
 scene.render.threads_mode='FIXED';scene.render.threads=int(arg('threads',7))
scene.cycles.volume_bounces=0
scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=2
scene.cycles.glossy_bounces=2;scene.cycles.transparent_max_bounces=5
scene.cycles.adaptive_threshold=.068
scene.render.use_motion_blur=False # WebGL integrates the moving aperture later
scene.view_settings.exposure=-1.117
scene.render.image_settings.quality=99
camData.dof.aperture_ratio=1.18;camData.dof.aperture_blades=11
sky(0x5c799b,.182)
random.seed(1249)

# Draw the compartment from the same production set. The original near wall
# is removed, since the brass cappings and glass are rendered on the clock.
coach.wet=lambda *a,**k:None
coach.fog=lambda *a,**k: empty('Exterior vapour')
deck=empty('Coach')
coach.coach(deck)
# Behind the aperture, preserve the far window surrounds. Taking away the
# near wall by deleting any vertex in front of it also cut the floor and roof.
# The new continuous deck and lip meet under the sole plane of the cast.
for o in list(deck.children_recursive):
 if o.type!='MESH':continue
 if o.name.startswith(('The sleeping carriage','Portholes and doors')):
  bm=bmesh.new();bm.from_mesh(o.data)
  bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<2.566],context='VERTS')
  bm.to_mesh(o.data);o.data.update();bm.free()
 elif not o.name.startswith('Aboard'):o.hide_render=True
# Thin laminated return. Orient the nonphysical single surface by the
# absolute incidence angle, even when looking out from inside the train.
m=coach.rear
for n in list(m.node_tree.nodes):
 if n.type!='FRESNEL':continue
 geo=node(m,'NewGeometry')
 dp=node(m,'VectorMath');dp.operation='DOT_PRODUCT'
 inp(m,geo.outputs['Normal'],dp,0);inp(m,geo.outputs['Incoming'],dp,1)
 mu=mathNode(m,'MINIMUM',mathNode(m,'ABSOLUTE',dp.outputs['Value']),1.)
 edge=mathNode(m,'POWER',mathNode(m,'SUBTRACT',1.,mu),5.)
 fac=mathNode(m,'ADD',.057,mathNode(m,'MULTIPLY',edge,.776))
 for link0 in list(n.outputs[0].links):wire(m,fac,link0.to_socket)
 m.node_tree.nodes.remove(n)
for n in m.node_tree.nodes:
 if n.type=='MATH' and n.operation=='MULTIPLY' and abs(n.inputs[1].default_value-.692)<.0001:n.inputs[1].default_value=.907
 if n.type=='BSDF_TRANSPARENT':n.inputs[0].default_value=rgba(0xe7f4fa)
rubber=aged('Graphite terrazzo underfoot',0x615952,.298,.146,.84,.00019,.234)
bs=principle(rubber)
wide=noise(rubber,1.,3,.248,scaleUV(rubber,coords(rubber),(1.764,3.89,.7)))
chip=noise(rubber,138.,2,.07)
flock=ramp(rubber,chip,.54,.694,0x372f2b,0xaaaba2)
surface=mixNode(rubber,ramp(rubber,wide,.217,.816,0x393934,0x806a51),flock,.23)
inp(rubber,surface,bs,'Base Color')
molding=mat('Scuffed trim',0x8a7760,.43,.598)
guide=mat('Compartment warm runner',0xe3aa69,.29,.17,.63)
panel=Batch('Continuous carriage floor')
panel.box(rubber,-1.,1.36,-.042,23.,3.026,.082)
panel.box(coach.putty,-1.,1.36,2.389,23.,3.026,.21)
panel.box(coach.gun,-1.,2.722,.078,23.,.103,.171)
panel.box(molding,-1.,2.658,.122,23.,.073,.025)
for stop in (-10.36,7.94):
 panel.box(coach.putty,stop,1.34,1.16,.094,2.93,2.35)
 panel.box(coach.gun,stop-.13*(1 if stop>0 else -1),1.34,1.004,.12,1.4,2.04)
 panel.box(coach.lining,stop-.21*(1 if stop>0 else -1),1.34,1.026,.09,1.26,1.981)
 panel.box(coach.honey,stop-.28*(1 if stop>0 else -1),1.34,1.362,.04,.75,.6)
for y in (.228,1.933,1.948):
 panel.box(molding,-1.,y,-.002,22.94,.009,.006)
for j in range(-5,6):
 x=1.373*j
 panel.box(seam,x+.6865,1.298,-.001,.006,2.45,.004)
 panel.box(molding,x,2.054,.225,1.368,.022,.034)
 panel.box(guide,x,2.044,.199,1.32,.021,.017)
 panel.box(coach.gun,x,2.225,.093,1.37,.27,.186)
 if abs(j)<4:
  light('Warm pool below bench',(x,2.019,.173),0xffb46c,3.42,1.303,(x,1.53,-.072),.061)
for j in (-1,0,1):
 for s in (-1,1):
  a=j*4.119+s*.791
  panel.cylinder(coach.gun,(a,.279,.001),(a,.279,.021),.079,24)
  panel.cylinder(molding,(a,.279,.012),(a,.279,.039),.049,24)
  panel.cylinder(brass,(a,.279,.034),(a,.279,.053),.034,22)
mount(panel.done(.0017,2),deck)
light('Door window wash',(-.476,-.33,1.821),0xffdfa3,29.,1.7,(-.33,1.12,.02),.728)
light('Spill down aisle',(.935,1.306,2.174),0xffc989,23.53,2.841,(.634,1.23,0),.253)
parent=empty('Passengers')
parent.location=(-.056,-.132,0)
girl=daughter(parent)
guardian(parent)
# Very soft winter bounce below the brim, with chroma from the skin map.
for m in list(bpy.data.materials):
 if not m.name.startswith(('June • complexion','Eyelid')):continue
 bs=principle(m)
 photo=next((n for n in m.node_tree.nodes if n.type=='TEX_IMAGE'),None)
 if photo:
  inp(m,mixNode(m,photo.outputs[0],(.327,.292,.257),1.,'MULTIPLY'),bs,'Base Color')
  inp(m,mixNode(m,photo.outputs[0],(.912,.908,1.),1.,'MULTIPLY'),bs,'Emission Color')
  setvalue(bs,'Emission Strength',.157)

for i,(x,y,a,k) in enumerate([
    (-.521,.874,2.45,'wait'),(-1.285,.792,-.292,'phone'),
    (-1.441,1.921,1.12,'wait'),(1.791,1.891,-1.35,'phone'),
    (1.305,1.995,2.37,'wait'),(-.461,1.882,2.433,'wait'),
    (1.566,.847,1.11,'phone'),(-1.756,1.376,-1.096,'wait'),
    (-2.729,1.466,-1.456,'phone'),(2.967,1.444,1.217,'wait')]):
 makeExtra(x,y,0,a,k,timer=12,scale=.96+.045*sin(i*3.7),baggage=False,
    parent=parent,seed=235+i,turn=(1.217+i*.677,.473 if i%2 else -.691))
# The clock face burns golden behind the roof lights and a row of seats.
coach.platform()
for o in list(scene.objects):
 if o.name.startswith(('Station reflections','The ticket hall in reflection')):o.hide_render=True
# The platform is stationary in the world. Its independent carriage-space
# motion keeps the lamps, crowd and girder occlusions at their own depths.
line=empty('Through the far windows')
for o in list(scene.objects):
 if o.name.startswith('Another platform'):
  mount(o,line)
deep=Batch('Columns, advertising rails and passing lamps')
steelblue=aged('Painted platform I beams',0x254351,.415,.49,1.7,.0008)
dim=mat('Ceramic wainscot',0x495958,.318,.14,.136)
lake=mat('Platform barrel vault dusk',0x6a92a2,.386,.07,1.27)
# Weathered glazing above a run of tiled storefronts, softened by
# platform condensation, with a distant skyline on separate depth layers.
farBlue=mat('Night concrete',0x25374e,.59,.48,.118)
illume=mat('Distant floors',0xffdaae,.347,.031,4.69)
haze=mat('Celadon light',0x628295,.45,.241,.94)
backlit=ramp(lake,noise(lake,1.47,4,.17),.183,.832,0x253c51,0x93bdc5)
for sk in ('Base Color','Emission Color'):inp(lake,backlit,principle(lake),sk)
rng=random.Random(133738)
for k in range(-8,9):
 u=k*2.041+.319
 deep.box(steelblue,u,6.77,1.481,.173,.139,3.69)
 deep.box(steelblue,u,6.67,1.49,.258,.05,3.67)
 deep.box(brass,u,6.568,1.171,.255,.119,.104)
 deep.box(coach.strip,u,6.61,1.995,.616,.249,.123)
 deep.box(lake if k%3 else coach.honey,u+1.027,9.953,1.63,1.774,.09,1.068)
 if k%3:
  for oct in range(6):
   xx=u+.309+oct*.274
   hh=.114+rng.random()*.635
   deep.box(farBlue,xx,9.863,1.081+.5*hh,.281,.038,hh)
   for yy in range(int(hh/.069)):
    for seg in (-1,0,1):
     if rng.random()>.419:continue
     deep.box(rng.choice((illume,illume,haze,coach.rose)),xx+seg*.081,9.838,1.109+yy*.066,.038,.012,.018)
  deep.box(steelblue,u+.178,8.741,1.261,.064,.291,1.966)
  deep.box(brass,u+.192,8.597,1.227,.111,.131,.19)
  for dy in (1.002,1.21,1.383):
   deep.cylinder(rail,(u+.168,8.84,dy),(u+2.212,8.84,dy),.012,9)
 else:
  for v in range(10):
   dx=.242+.152*v
   deep.box(dim,u+dx,9.864,1.764,.118,.006,rng.uniform(.151,.546))
  deep.box(rail,u+1.025,9.793,1.428,1.688,.017,.051)
 deep.box(steelblue,u+1.027,9.817,1.056,1.832,.206,.112)
 deep.box(steelblue,u+1.027,9.802,1.942,1.837,.171,.036)
 for dx in (.615,1.2):
  deep.box(steelblue,u+dx,9.803,1.54,.038,.171,1.224)
 deep.box(dim,u+1.,9.81,.641,2.041,.26,.757)
 deep.box(coach.strip,u+1.,9.601,1.269,.946,.103,.032)
 deep.box(coach.gun,u-.31,5.669,.469,.057,.036,.967)
 for y in (.284,.347,.87,.996):
  deep.cylinder(rail,(u-1.027,5.67,y),(u+1.026,5.67,y),.017,9)
deep.box(iron,-.03,6.347,-.107,45.,7.18,.211)
deep.box(coach.edge,-.03,3.114,-.018,45.,.167,.032)
deep.box(guide,-.03,3.377,-.011,45.,.191,.024)
mount(deep.done(.002),line)
for j,(x,y,v) in enumerate([(4.27,3.98,-.81),(-5.287,4.391,.631),(-6.889,4.808,.911),
 (8.928,4.11,-1.314),(11.89,5.127,-1.371),(-8.992,5.402,.64),(-2.844,4.282,.994),
 (1.91,5.311,.269),(-12.,6.,1.29),(6.48,4.791,-.226)]):
 makeExtra(x,y,0,-pi/2 if v<0 else pi/2,'walk' if abs(v)>.3 else 'phone',timer=11.5,
  speed=abs(v),phase0=.196*j,scale=.994+.059*sin(j*3.427),baggage=j in (1,4),parent=line,seed=1258+j)
# Coloured bounce from the practicals behind the train.
for j in range(-2,3):
 x=j*2.041-.698
 mount(light('Glimpse of station',(x,6.1,2.391),0xffc481,97,1.132,(x,4.063,1.362),.212),line)
for x in (-5.419,-2.728,0.,2.731,5.418):
 light('Amber',(x,2.241,2.196),0xffaf63,35,2.173,(x,1.557,.36),.418)
 light('Frosted panel',(x,2.658,1.673),0xffb065,77,1.786,(x,-.685,1.493),1.096)
 light('Downlight',(x,.597,2.214),0xffd7a4,6,1.97,(x,.881,.328),.137)
light('Rim',(.093,1.018,1.412),0xffb976,19,.174,(.283,.346,1.172),.273)
light('Sleeve',(.924,.044,1.958),0xffd693,2.31,.37,(.187,.283,1.126),.525)
light('Star',(-.116,-.183,1.369),0xffd399,3.31,.377,(.174,.137,1.245),.374)
light('Cuff',(.015,.326,1.382),0xffab4b,3.018,.119,(.186,.175,1.216),.299)
light('Reflection from the clock glass',(-1.113,-1.941,2.639),0x82caff,18.,1.368,(-.234,.682,1.156),1.173)
light('A kiss of late sun',(.11,2.661,1.369),0xff934f,57,.641,(.34,.358,1.123),.993)
light('Tea-colored reflections',(-.481,-.619,1.721),0xfeae68,3.9,.773,(.068,.416,1.078),1.152)
light('Pool on the sleeve',(1.82,.239,2.046),0xffc57d,6.4,.758,(.42,.23,1.184),.312)
for m,k in [(coach.strip,8.6),(coach.rose,1.794),(coach.honey,4.732)]:
 principle(m).inputs['Emission Strength'].default_value=k

# Let the side lights catch the nap of the commuters' worn winter clothes.
import extras
for dye,fabric in extras.palette.items():
 if not isinstance(dye,int):continue
 slub=noise(fabric,1.57,3,.33,scaleUV(fabric,coords(fabric),(29.,16.,37.)))
 cloth=ramp(fabric,slub,.237,.721,tuple(.529*v for v in lin(dye)),tuple(1.472*v for v in lin(dye)))
 inp(fabric,cloth,principle(fabric),'Base Color')
 setvalue(principle(fabric),'Sheen Roughness',.539)
 setvalue(principle(fabric),'Sheen Weight',.117)
# Give the moving camera time to see the reflected wave. Keep the performance
# rigged. No reprojection of a flat frame from the earlier platform angle.
frames=[-1]+list(range(1,147))+[148]
for action in bpy.data.actions:
 for layer in action.layers:
  for strip in layer.strips:
   for bag in strip.channelbags:
    for fc in bag.fcurves:
     pts=fc.keyframe_points
     values=[fc.evaluate(1+24*(4.99+(f-1)*.664/24)) for f in frames]
     if not values:continue
     xy=[1,values[0]] if min(values)==max(values) else [x for f,v in zip(frames,values) for x in (float(f),v)]
     pts.clear();pts.add(len(xy)//2);pts.foreach_set('co',xy)
     for p in pts:p.interpolation='LINEAR'
     fc.update()

if 'rehearse' not in argv:
 from cabin_performance import perform
 perform(parent,girl)
dolly=[[6.06,191,112,365],[7.07,107,174,164],[8,57.1,228,92.1],[8.96,31.8,255.9,68.9],[9.88,18.36,281.3,61.6],[10.69,12.98,300.2,57.7],[11.56,10.72,319.5,55.83],[12.31,9.24,339.8,55.49],[13.15,8.24,367.5,55.1],[13.91,6.02,407.3,54.86],[14.72,2.19,462.4,54.73],[15.48,.37,530.4,54.62]]
def camera_path(t):
 i=1
 while i<len(dolly)-1 and dolly[i][0]<t:i+=1
 a,b,c,d=dolly[max(0,i-2)],dolly[i-1],dolly[i],dolly[min(len(dolly)-1,i+1)]
 h=c[0]-b[0];u=sat((t-b[0])/h);v=1-u
 vals=[]
 for j in range(1,4):
  l=(b[j]-a[j])/(b[0]-a[0] or 1);m=(c[j]-b[j])/h;r=(d[j]-c[j])/(d[0]-c[0] or 1)
  v0=0 if l*m<=0 else 2*l*m/(l+m);v1=0 if m*r<=0 else 2*m*r/(m+r)
  vals.append(lerp(b[j],c[j],u*u*(3.-2*u))+h*u*v*(v*v0-u*v1))
 return vals
def move(t,f):
 T=t+8.
 line.location.x=-2.964*(t-3.80)-.13*(t-3.79)**2
 key(line,'location',f=f)
 if T>13.76:T+=.942*sm(13.76,16.32,T)
 x,y,z=camera_path(T);lead=32*T-44
 k=.743;cx=-.026;cz=1.167
 u=(4.815+(y-lead)/1.72)*k+cx
 v=min((1.414-x/1.72)*k,-1.)
 w=((z-51.27)/1.72-2.434)*k+cz
 span=2.075*k
 camera.location=(u,v,w)
 camera.rotation_euler=(pi/2,0,0)
 camData.lens=-36.*v/span
 camData.shift_x=(cx-u)/span
 camData.shift_y=(cz-w)/span
 camData.dof.focus_distance=.32-v
 camData.dof.aperture_fstop=max(4.3,camData.lens/23)
 key(camData,'shift_x','shift_y',f=f)
render(arg('take','redline'),6.,move)
