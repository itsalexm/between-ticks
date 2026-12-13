'use strict'
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm')
const {execFileSync}=require('node:child_process')
process.chdir(__dirname)
const ff='../../../../package/ffmpeg.exe'
const source='../before-rain/wide.mp4'
const frames=[730,1223,1688,2354,2990,4032]
const dir='media'
fs.mkdirSync(dir,{recursive:true})
function emit(name,...args){
  const file=path.join(dir,name)
  if(!fs.existsSync(file)) execFileSync(ff,['-hide_banner','-xerror','-loglevel','error','-nostdin','-n',...args.map(String),file],{stdio:'inherit'})
}
for (let frame of frames){
  const index=frame%24, start=(frame-index)/24
  const src=['-ss',start,'-i',source,'-an']
  emit(frame+'.jpg',...src,'-vf','trim=start_frame='+index,'-frames:v','1','-q:v','1','-pix_fmt','yuvj444p')
  emit(frame+'.mp4',...src,'-vf','trim=start_frame='+index+',setpts=PTS-STARTPTS,scale=1440:-2:flags=lanczos',
    '-frames:v',46,'-c:v','libx264','-threads','3','-preset','veryfast','-profile:v','high','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart')
  console.log('Prepared',frame)
}
emit('climb.jpg','-ss',70,'-i',source,'-an','-vf','trim=start_frame=9:end_frame=21,setpts=PTS-STARTPTS,scale=1280:610:flags=lanczos,tile=3x4','-frames:v','1','-q:v','2','-pix_fmt','yuvj444p')
if(process.argv.includes('--media'))process.exit()
const read=file=>fs.readFileSync(file,'utf8')
const url=file=>'data:'+(file.endsWith('mp4')?'video/mp4':'image/jpeg')+';base64,'+fs.readFileSync(file).toString('base64')
let shots=frames.map(n=>[url(dir+'/'+n+'.jpg'),url(dir+'/'+n+'.mp4')])
const atlas=['clock','dawn'].map(n=>url('../../site/drive-'+n+'-wide.jpg'))
atlas.push(url('media/climb.jpg'))
const html=read('study.html'), script=read('study.js')
new vm.Script(script)
const target=process.argv.includes('--proof')?'proof.html':'../../../../../outputs/Between Ticks - Interaction Studies.html'
fs.writeFileSync(target,html.replace('@SCRIPT@',()=>script).replace('@SHOTS@',()=>JSON.stringify(shots)).replace('@ATLAS@',()=>JSON.stringify(atlas)))
