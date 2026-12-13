import bpy
p=bpy.context.preferences.addons['cycles'].preferences
for name in ('OPTIX','CUDA'):
 try:
  p.compute_device_type=name
  p.refresh_devices()
  print('cycles',name,[(d.name,d.type,d.use) for d in p.devices])
 except Exception as e: print(e)
print('Blender',bpy.app.version_string)
