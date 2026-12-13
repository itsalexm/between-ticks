"""Open the portable scenes read-only and photograph their construction.
Run from the production folder with Blender in background mode. All material
overrides and geometry changes are confined to the in-memory review copy.
"""
import sys, bpy, bmesh, re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
scenes=root/'work/echo/real'
out=root/'docs/stills'
out.mkdir(parents=True,exist_ok=True)
output_names={'terminal':('concourse',78),'goodbye':('wave',127),'commute':('street',46),'answer':('tap',123),'redline':('miniature',84)}
flags=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def exclude(m):
    return m is not None and m.name.startswith(('Mist','Rain and breath','Condensation on laminated glass','The windows opposite','One cold drop','Double glazed cabin','Cab view','Rain on','Cold dew'))
for short,(name,fr) in output_names.items():
    if flags and short not in flags:continue
    bpy.ops.wm.open_mainfile(filepath=str(scenes/(short+'.blend')),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    s.frame_set(fr)
    seen=set()
    for ob in list(bpy.context.view_layer.objects):
        if ob.type!='MESH':continue
        mats=[slot.material for slot in ob.material_slots]
        remove={j for j,m in enumerate(mats) if exclude(m)}
        if (remove and len(remove)==len(mats)) or ob.name.startswith(('World in the glass','The morning rain','The smallest beads')):
            ob.hide_render=True
            continue
        if remove and ob.data not in seen and not ob.data.shape_keys:
            mesh=ob.data
            bm=bmesh.new();bm.from_mesh(mesh)
            faces=[p for p in bm.faces if p.material_index in remove]
            bmesh.ops.delete(bm,geom=faces,context='FACES')
            bm.to_mesh(mesh);bm.free()
            seen.add(mesh)
    # Neutral studio illumination and contact shadows expose the modelling.
    s.render.engine='BLENDER_WORKBENCH'
    s.render.use_motion_blur=False
    s.render.resolution_x=1280;s.render.resolution_y=960;s.render.resolution_percentage=100
    s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=96
    s.render.film_transparent=False
    s.display.render_aa='8'
    sh=s.display.shading
    sh.light='STUDIO'
    sh.color_type='SINGLE';sh.single_color=(.67,.72,.77)
    sh.show_object_outline=False;sh.show_specular_highlight=True
    sh.show_cavity=True;sh.cavity_type='BOTH';sh.curvature_ridge_factor=1.38;sh.curvature_valley_factor=1.25
    sh.cavity_ridge_factor=1.02;sh.cavity_valley_factor=1.38
    sh.background_type='WORLD'
    s.world.color=(.065,.082,.115)
    s.view_settings.exposure=0
    s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except TypeError:pass
    dst=out/(name+'-clay.jpg')
    s.render.filepath=str(dst)
    bpy.ops.render.render(write_still=True)
    print('Wrote',dst.name,flush=True)
