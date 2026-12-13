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
for o in list(deck.children_recursive):
 if o.type!='MESH':continue
 if o.name.startswith('The sleeping carriage'):
  bm=bmesh.new();bm.from_mesh(o.data)
  bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<.102],context='VERTS')
  bm.to_mesh(o.data);o.data.update();bm.free()
 elif not o.name.startswith('Aboard'):o.hide_render=True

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
for i,(x,v) in enumerate([(-.661,-.413),(2.762,.561),(-1.713,.619),(.938,-.513)]):
 makeExtra(x,4.261 if v<0 else 5.246,0,-pi/2 if v<0 else pi/2,'walk',timer=12,
            speed=abs(v),phase0=.29*i,scale=.962+.041*sin(i*2.16),baggage=i==1,
            turn=(3.26+i*.7,.304))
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
render('meridian',6.,move)
