import bpy
from mathutils import Vector as V
scene=bpy.context.scene
scene.frame_set(110)
print('RENDER',scene.frame_end,scene.render.resolution_x,scene.render.resolution_y,scene.render.resolution_percentage,scene.cycles.samples,scene.cycles.denoiser,scene.cycles.adaptive_threshold,scene.render.image_settings.quality,scene.render.motion_blur_shutter,scene.render.fps)
def r(v):return tuple(round(x,5) for x in v)
def summary(o):
 print(o.name,'parent',o.parent.name if o.parent else '', 'pos', r(o.location), 'world',r(o.matrix_world.translation),'rot',r(o.rotation_quaternion if o.rotation_mode=='QUATERNION' else o.rotation_euler),'scale',r(o.scale))
for o in bpy.data.objects:
 if o.name.startswith(('June','Right leaf','The star','Small sleeve','Folded stainless')):
  summary(o)
  if o.name=='The star':
   summary(o.parent.parent)
   m=o.matrix_world
   print('glove nearest',min((m@v.co)[1] for v in o.data.vertices),'star',r(m@V((.00317,-.02857,.06381))),'verts',len(o.data.vertices))
  if o.name.startswith('Folded stainless') and abs(o.matrix_world.translation.x)<1:
   for j,mat in enumerate(o.data.materials):
    if mat.name.startswith('Condensation'):
      coords=[r(o.matrix_world@o.data.vertices[v].co) for face in o.data.polygons if face.material_index==j for v in face.vertices]
      print('glass plane',min(coords),max(coords))
summary(scene.camera)

