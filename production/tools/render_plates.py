"""Render missing camera plates from the supplied shot files in Blender.
Use after -- with either --all, --shot NAME, or --proof.
"""
from pathlib import Path
import bpy,sys,argparse
base=Path(__file__).resolve().parents[1]
home=base/'work/echo'
folder=home/'real'
sys.path.insert(0,str(folder))
sys.dont_write_bytecode=True
from device_bt import configure_cycles
parser=argparse.ArgumentParser(description=__doc__)
mode=parser.add_mutually_exclusive_group(required=True)
reels={'terminal':(1,144),'enamel':(97,144),'goodbye':(1,288),'swoop':(1,24),'commute':(1,72),'ascent':(1,24),'redline':(1,144),'after':(1,180),'answer':(89,131)}
mode.add_argument('--shot',choices=list(reels))
mode.add_argument('--all',action='store_true')
mode.add_argument('--proof',action='store_true',help='Small CPU or GPU camera proof saved under out/proof')
parser.add_argument('--first',type=int)
parser.add_argument('--last',type=int)
parser.add_argument('--replace',action='store_true',help='Replace existing rendered plates for the selected shot')
opts=parser.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
if not opts.shot and (opts.first or opts.last or opts.replace):
    parser.error('Frame bounds and replacement require one named shot.')
def draw(take,first,last):
    bpy.ops.wm.open_mainfile(filepath=str(folder/(take+'.blend')),load_ui=False,use_scripts=False)
    s=bpy.context.scene
    if not s.frame_start<=first<=last<=s.frame_end or not s.camera:raise ValueError(take)
    if list(bpy.utils.blend_paths(absolute=False,packed=False)):raise RuntimeError('External files in '+take)
    configure_cycles(s)
    target=base/'out/proof' if opts.proof else home/'bakes'/take
    target.mkdir(parents=True,exist_ok=True)
    s.render.image_settings.file_format='JPEG'
    s.render.image_settings.quality=98
    if opts.proof:
        s.render.resolution_percentage=25
        s.cycles.samples=3
        s.render.filepath=str(target/(take+'-'+str(first)+'.jpg'))
        s.frame_set(first)
        bpy.ops.render.render(write_still=True)
        print('Test frame',s.render.filepath)
        return
    s.render.filepath=str(target/'f')
    s.render.use_overwrite=opts.replace
    s.render.use_file_extension=True
    s.render.resolution_percentage=100
    s.frame_start,s.frame_end,s.frame_step=first,last,1
    s.frame_set(first)
    bpy.ops.render.render(animation=True)
    for n in range(first,last+1):
        image_file=target/('f%04d.jpg'%n)
        if not image_file.is_file() or image_file.stat().st_size<1024:raise RuntimeError('No rendered plate '+str(image_file))
if opts.proof:
    draw('goodbye',127,127)
else:
    for name,(a,b) in reels.items():
        if opts.all or name==opts.shot:
            draw(name,opts.first if opts.first is not None else a,opts.last if opts.last is not None else b)
