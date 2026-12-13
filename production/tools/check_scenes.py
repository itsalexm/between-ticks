"""Read-only Blender dependency and animation audit, including the corrected gesture."""
from pathlib import Path
import bpy, json
folder=Path(__file__).resolve().parents[1]/'work/echo/real'
manifest=json.loads((folder/'scenes.json').read_text(encoding='utf8'))
expected={**manifest,'answer':dict(frames=[89,131],objects=701,actions=618)}
for key,rec in expected.items():
    bpy.ops.wm.open_mainfile(filepath=str(folder/(key+'.blend')),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    assert s.camera and s.render.fps==24,key
    assert [s.frame_start,s.frame_end]==rec['frames'],key
    assert len(bpy.data.objects)==rec['objects'],key
    assert len(bpy.data.actions)==rec['actions'],key
    assert all(i.packed_file for i in bpy.data.images if i.filepath),key
    assert not list(bpy.utils.blend_paths(absolute=False,packed=False)),key
    if key=='answer':
        poses=[]
        for f in (103,110,117,123):
            s.frame_set(f)
            poses.append(tuple(bpy.data.objects['The star'].matrix_world.translation))
        assert len(set(poses))==4
        assert {110,123}.issubset({m.frame for m in s.timeline_markers})
    print('PASS',key,rec['frames'],rec['objects'],'objects')
print('All 18 portable scenes verified.')
