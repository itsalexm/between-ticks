"""Local host choices for Blender builds. No preference files are written."""
import bpy, os, sys
from pathlib import Path

def configure_cycles(scene):
    pref=bpy.context.preferences.addons['cycles'].preferences
    requested=os.environ.get('BT_DEVICE','AUTO').upper()
    options=('METAL','OPTIX','CUDA','HIP','ONEAPI') if requested=='AUTO' else (requested,)
    for backend in options:
        if backend=='CPU':break
        try:
            pref.compute_device_type=backend
            pref.refresh_devices()
            choices=[d for d in pref.devices if d.type==backend]
            if not choices:continue
            for device in pref.devices:device.use=device.type==backend
            scene.cycles.device='GPU'
            print('Using Cycles',backend)
            return backend
        except (TypeError,ValueError,RuntimeError,AttributeError):
            continue
    scene.cycles.device='CPU'
    if hasattr(scene.cycles,'denoising_use_gpu'):scene.cycles.denoising_use_gpu=False
    print('Using Cycles CPU')
    return 'CPU'

def load_typeface(filename):
    roots=[Path(os.environ['BT_FONTS'])] if os.environ.get('BT_FONTS') else []
    if os.name=='nt':roots.append(Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts')
    roots += [Path('/System/Library/Fonts/Supplemental'), Path('/Library/Fonts'), Path.home()/'Library/Fonts', Path('/usr/share/fonts/truetype/dejavu')]
    fallback={'arialbd.ttf':['Arial Bold.ttf','DejaVuSans-Bold.ttf'],'consolab.ttf':['Courier New Bold.ttf','DejaVuSansMono-Bold.ttf'],'bahnschrift.ttf':['Arial.ttf','DejaVuSans.ttf'],'brushsci.ttf':['Brush Script.ttf','DejaVuSerif-Italic.ttf']}
    for name in [filename]+fallback.get(filename.lower(),[]):
        for base in roots:
            p=base/name
            if p.is_file():return bpy.data.fonts.load(str(p),check_existing=True)
    print('Built-in font substituted for',filename)
    return next((f for f in bpy.data.fonts if f.filepath=='<builtin>'),None)
