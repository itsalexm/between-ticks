"""Follow the last step across the paint, rise, and fall away up the avenue.

-- shot ascent at 0,.125,.25,.458,.667,.833,.958333
Uses the original reader and city generators. The only new take is ascent.
"""
import sys,runpy
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
from shop import *
import commuteavenue as avenue

def extension():
 # Build the full four seconds of street choreography exactly as for lift.
 # Keep the original last-frame camera available to land on the same pose.
 full=avenue.animation
 saved=avenue.render
 args=list(argv)
 found={}
 def hold(w):
  found['street']=w
  avenue.render=lambda name,duration,animate:found.update(finish=animate)
  full(w)
 try:
  if 'shot' in argv:argv[argv.index('shot')+1]='lift'
  else:argv.extend(('shot','lift'))
  avenue.animation=hold
  runpy.run_path(str(Path(__file__).with_name('commute.py')))
 finally:
  argv[:]=args
  avenue.animation=full
  avenue.render=saved
 return found['street'],found['finish']

w,finish=extension()
last=23/24
finish(last,24)
end=camera.location.copy()
w.animate(3.,1)
origin=camera.location.copy()
street_haze=next(o for o in scene.objects if o.type=='MESH' and o.data.materials
                 and o.data.materials[0].name=='Mist')
sky_scale=w.radial.node.inputs[0].links[0].from_node.inputs[1]
bg=scene.world.node_tree.nodes.get('Background').inputs['Strength']
z0=.132*6.*.8*.2/5.
vz=12.31*1.315*(1.-last)**.315
vy=-73.44*(.709+.582*last)

def extend_shops():
 # The newly visible sides of the buildings carry extra shop windows.
 # On the reader plate the very corners of those walls are still in
 # shadow. Let the panes catch the rising light over the first eight
 # frames, keeping their final materials local to the extension.
 blocks=next(o for o in scene.objects if o.name.startswith('Queens • roofs'))
 mats=blocks.data.materials
 indices={}
 for p in blocks.data.polygons:
  x,y,z=p.center
  if not (11.<abs(x)<31. and 3.<y<112. and z<79.):continue
  i=p.material_index
  if i not in indices:
   m=mats[i].copy()
   alpha=principle(m).inputs['Alpha']
   for f in range(1,10):
    alpha.default_value=sm(1.,9.,f)
    key(alpha,'default_value',f=f)
   indices[i]=len(mats)
   mats.append(m)
  p.material_index=indices[i]
 blocks.hide_render=True;key(blocks,'hide_render',f=1)
 blocks.hide_render=False;key(blocks,'hide_render',f=2)
extend_shops()

def sight(t,f):
 # Begin on the exact line of sight and angular velocity of the reader
 # dolly. Keep looking into the crosswalk during the first part of the rise.
 w.animate(3.+t,f)
 opening=camera.location.copy()
 look=V(((1.5+t)*w.xvel+.08,(1.5+t)*w.yvel,1.072))
 ray=look-opening
 if t<=0:return opening,0.
 s=t/last
 v=1.-s
 def hermite(a,b,va,vb):
  return a*v*v*(1+2*s)+b*s*s*(1+2*v)+s*v*last*(va*v-vb*s)
 # Separate the two phases spatially. Initially the rig gains height.
 # The strongest pull is saved for when the near blocks enter the lens.
 x=hermite(origin.x,end.x,.86*w.xvel,-.21)
 depth=end.y-origin.y+.071*last
 a=(7.-(vy+.071)*last/depth)/5.
 y=origin.y-.071*t+depth*(a*s*s+(1.-a)*s**7)
 z=hermite(origin.z,end.z,z0,vz)
 z-=((end.z-origin.z)*3-(2*z0+vz)*last)*s*s*v*v
 eye=V((x,y,z))
 pan=ray.x/ray.y*(1.-sm(.094,.881,t))
 dip=sin(pi*s)**2
 tilt=lerp(atan2(ray.z,ray.y),-radians(9.0544),sm(.028,.624,t))-radians(3.468)*dip
 high=sm(.046,.884,t)
 lens=lerp(38.57,23.,sm(.03,.772,t))
 focus=lerp((look-eye).length,lerp(34.,71.,sm(.05,1.,t)),sm(.149,.873,t))
 shot(eye,eye+V((pan,1.,tan(tilt))),lens,focus,lerp(4.23,5.8,high))
 return eye,high

def light_path(eye,h,f):
 # Unfold the sky from its street-size backing, holding the gradient
 # still in projection. The first sun is in the very same place in the
 # underpass, then the glare comes up as the lens clears the track.
 az=-.004
 elevation=tan(radians(4.89))
 distance=69.-eye.y
 w.o.location=V((eye.x+az*distance+6.447,0.,eye.z+distance*elevation-7.31))*h
 W=1.+11.*h;H=1.+2.*h
 sky_scale.default_value=(W,0.,H)
 w.radial.default_value=(W*.5+(eye.x+az*(155.-eye.y))/78.,0.,
                         (4.5+eye.z+(155.-eye.y)*elevation)/81.)
 w.switch.default_value=h**1.6*1.963
 back=155.+116.*h
 factor=(back-eye.y)/(155.-eye.y)
 w.wall.location=(eye.x*(1.-factor),back,eye.z+(H*40.5-4.5-eye.z)*factor)
 w.wall.scale=(W*factor,1.,H*factor)
 key(w.wall,'location','scale',f=f)
 bg.default_value=.51+h*1.846
 w.mist.inputs['Density'].default_value=h*.0021
 w.distant.inputs['Density'].default_value=h*.009
 for item in [w.radial,w.switch,bg,w.mist.inputs['Density'],w.distant.inputs['Density']]:
  key(item,'default_value',f=f)
 w.sun.data.energy=13.5-10.44*h
 w.sunbeam.data.energy=h*1.2
 key(w.sun.data,'energy',f=f)
 key(w.o,'location',f=f)
 key(w.sunbeam.data,'energy',f=f)

def move(t,f):
 if t>=last:
  finish(t,f)
  sky_scale.default_value=(12.,0.,3.)
  h=1.
 else:
  eye,h=sight(t,f)
  light_path(eye,h,f)
 key(sky_scale,'default_value',f=f)
 street_haze.scale.z=1.+2.65*h
 street_haze.location.z=14.+49.025*h
 key(street_haze,'location','scale',f=f)
 scene.render.motion_blur_shutter=lerp(.412,.178,sm(.003,.392,t))
 key(scene.render,'motion_blur_shutter',f=f)

render('ascent',1.,move)
