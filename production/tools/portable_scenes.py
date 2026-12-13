"""Create portable, independent copies of this production's Blender scenes.
Run under Blender. The two arguments after -- are source and destination folders.
No Windows typeface binaries are copied. Converting only the type to geometry
retains the shapes of the lettering at the time of the render.
"""
import bpy,sys,json,os
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
src=Path(args[0]).resolve()
dest=Path(args[1]).resolve()
assert src!=dest
dest.mkdir(parents=True,exist_ok=True)
log={}
for path in sorted(src.glob('*.blend')):
    key=path.stem
    if len(args)>2 and key not in args[2:]:continue
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    assert len(bpy.data.libraries)==0 and s.camera is not None
    data={"frames":[s.frame_start,s.frame_end],"resolution":[s.render.resolution_x,s.render.resolution_y],"fps":s.render.fps,"samples":s.cycles.samples,"objects":len(bpy.data.objects),"actions":len(bpy.data.actions),"lettering":0,"packed":[]}
    # Preserve the source relationship in a custom property and keep objects,
    # materials, parenting and all object animation in the scene.
    bpy.ops.object.select_all(action='DESELECT')
    selected=[]
    for ob in list(bpy.context.view_layer.objects):
        if ob.type!='FONT':continue
        fonts={getattr(ob.data,k,None) for k in ('font','font_bold','font_italic','font_bold_italic')}
        fs=[f for f in fonts if f and f.filepath not in ('','<builtin>')]
        if not fs:continue
        assert all(f.packed_file or os.path.isfile(bpy.path.abspath(f.filepath)) for f in fs),fs
        ob['BT_text']=ob.data.body
        ob['BT_typefaces']=', '.join(sorted(f.name for f in fs))
        ob.select_set(True)
        selected.append(ob.name)
    if selected:
        bpy.context.view_layer.objects.active=bpy.data.objects[selected[0]]
        bpy.context.view_layer.update()
        result=bpy.ops.object.convert(target='MESH',keep_original=False)
        assert 'FINISHED' in result
        assert all(bpy.data.objects.get(n) and bpy.data.objects[n].type=='MESH' for n in selected),(key,selected[:2])
        data['lettering']=len(selected)
    for c in list(bpy.data.curves):
        if c.users==0 and isinstance(c,bpy.types.TextCurve):bpy.data.curves.remove(c)
    for f in list(bpy.data.fonts):
        if f.filepath in ('','<builtin>'):continue
        if f.users:raise RuntimeError('Still using an external font '+f.name+' on '+key+' '+str(f.users))
        bpy.data.fonts.remove(f)
    for im in bpy.data.images:
        if not im.filepath:continue
        rel=Path(bpy.path.abspath(im.filepath))
        assert rel.exists() or im.packed_file,(key,im.name)
        if not im.packed_file:im.pack()
        assert im.packed_file
        im.filepath='//../assets/'+rel.name
        data['packed'].append(rel.name)
    s.render.filepath='//../bakes/'+key+'/f'
    s.cycles.device='CPU'
    if hasattr(s.cycles,'denoising_use_gpu'):s.cycles.denoising_use_gpu=False
    s.cycles.denoiser='OPENIMAGEDENOISE'
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=s.camera
    s.frame_set(s.frame_start)
    assert len(bpy.data.objects)==data['objects']
    # Start in the animated camera with materials shown in solid view.
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                for space in area.spaces:
                    if space.type=='VIEW_3D':
                        space.region_3d.view_perspective='CAMERA'
                        space.shading.type='SOLID'
                        space.shading.color_type='MATERIAL'
                        space.overlay.show_overlays=False
    bpy.context.preferences.filepaths.save_version=0
    out=dest/path.name
    bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True,relative_remap=False)
    bpy.ops.wm.open_mainfile(filepath=str(out),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    assert len(bpy.data.objects)==data['objects'] and [s.frame_start,s.frame_end]==data['frames']
    assert s.camera and len(bpy.data.actions)==data['actions']
    missing=list(bpy.utils.blend_paths(absolute=False,packed=False))
    assert not missing,(key,missing)
    assert all(f.filepath in ('','<builtin>') for f in bpy.data.fonts)
    assert all(im.packed_file for im in bpy.data.images if im.filepath)
    assert all(bpy.data.objects[n].get('BT_text') is not None for n in selected)
    data['bytes']=out.stat().st_size
    log[key]=data
    print('VERIFIED',key,data,flush=True)
    (dest/'scenes.json').write_text(json.dumps(log,indent=2,sort_keys=True)+'\n',encoding='utf-8')
