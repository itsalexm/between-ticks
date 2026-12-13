"""Platform rush. A laminated pane should always refract from air first.
A single sheet, viewed from the negative-X side of this car, used to apply
a glass-to-air critical angle to the first ray on the outside of the train.
"""
from pathlib import Path
import sys,runpy
sys.dont_write_bytecode=True
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import steel
from shop import *
native=steel.render
def photograph(name,seconds,animate):
 # The normals on the one-sided sheets of the original car point consistently
 # down the transverse axis. Use positive air incidence for both windings.
 for m in list(bpy.data.materials):
  if not m.use_nodes or not m.name.startswith(('Double glazed cabin','Cab view')):continue
  for fres in list(m.node_tree.nodes):
   if fres.type!='FRESNEL':continue
   geo=node(m,'NewGeometry')
   dp=node(m,'VectorMath');dp.operation='DOT_PRODUCT'
   inp(m,geo.outputs['Normal'],dp,0);inp(m,geo.outputs['Incoming'],dp,1)
   mu=mathNode(m,'MINIMUM',mathNode(m,'ABSOLUTE',dp.outputs['Value']),1.)
   f=mathNode(m,'POWER',mathNode(m,'SUBTRACT',1.,mu),5)
   # A very faint tint from the inner laminate at normal incidence.
   t=.339 if m.name.startswith('Double') else .036
   fresnel=mathNode(m,'ADD',t,mathNode(m,'MULTIPLY',f,1.-t))
   for link in list(fres.outputs[0].links):wire(m,fresnel,link.to_socket)
   m.node_tree.nodes.remove(fres)
 if 'cpu' in argv:
  scene.cycles.device='CPU'
  scene.cycles.denoising_use_gpu=False
  scene.render.threads_mode='FIXED';scene.render.threads=int(arg('threads',6))
 if 'border' in argv:
  scene.render.use_border=True
  scene.render.border_min_y=.12
  scene.render.border_max_y=.88
 scene.render.motion_blur_shutter=.341
 return native('enamel',seconds,animate)
steel.render=photograph
runpy.run_path(str(src/'terminal.py'))
