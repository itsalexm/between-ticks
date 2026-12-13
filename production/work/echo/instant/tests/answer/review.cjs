'use strict'
const fs=require('node:fs'), {execFileSync}=require('node:child_process'),assert=require('node:assert').strict
process.chdir(__dirname)
const ff='../../../../package/ffmpeg.exe'
const orig=f=>'../../../bakes/after/f'+String(f).padStart(4,'0')+'.jpg'
const frame=f=>f<89||f>131?orig(f):orig(f).replace('/after/','/answer/')
const output=process.argv[2]||'summary'
const last=Number(process.argv[3]||131)
const files=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i)
const all=files(89,last)
const track=JSON.parse(fs.readFileSync('positions.json'))
function raw(sources,opts){
 const input=Buffer.concat(sources.map(s=>fs.readFileSync(s)))
 return execFileSync(ff,['-hide_banner','-loglevel','error','-nostdin','-xerror','-threads','2','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-an','-threads','2',...opts],{input,maxBuffer:32e6})
}
function dct(s){
 const f=fs.readFileSync(s),maps=[]
 assert.equal(f.readUInt16BE(f.length-2),0xffd9,s)
 for(let i=2;i<f.length;){
  const len=f.readUInt16BE(i+2)+2
  if(f[i+1]===218)break
  if([219,192].includes(f[i+1]))maps.push(f.subarray(i,i+len))
  i+=len
 }
 return Buffer.concat(maps)
}
function compare(f){
 const w=480,h=360,range=w*h*3
 const both=raw([orig(f),frame(f)],['-vf','scale=480:360','-pix_fmt','rgb24','-f','rawvideo','-'])
 let r=0,total=0,outer=0,o=0,max=0
 for(let i=0;i<range;i++){
  let delta=Math.abs(both[i]-both[i+range])
  total+=delta;r++
  if(i%(w*3)<w*1.3||i/(w*3)<h*.23){outer+=delta;o++}
  max=Math.max(max,delta)
 }
 console.log('F'+f,'absolute mean',Number((total/r).toFixed(3)),'unrelated area',Number((outer/o).toFixed(3)),'max',max)
}
function centroid(f){
 const {source:[x,y]}=track.find(p=>p.frame===f)
 const left=2*Math.round((x-40)/2),top=2*Math.round((y-40)/2)
 const rgb=raw([frame(f)],['-vf','crop=80:80:'+left+':'+top,'-pix_fmt','rgb24','-f','rawvideo','-'])
 let ax=0,ay=0,n=0
 for(let j=0;j<80;j++)for(let i=0;i<80;i++){
  const id=3*(j*80+i)
  if(rgb[id]>80&&rgb[id+1]>56&&rgb[id+1]>rgb[id+2]*1.95&&Math.hypot(i-40,j-40)<30){
   ax+=i;ay+=j;n++
  }
 }
 console.log('Measured F'+f,'star pixels',n,'centroid',ax/n+left,ay/n+top,'vs projected',x,y)
}
function sheet(name,frames,width,scale=316){
 const h=Math.ceil(frames.length/width)
 const crop='crop=640:608:896:538,scale='+scale+':-2:flags=lanczos,tile='+width+'x'+h+':padding=3'
 fs.writeFileSync(name+'.jpg',raw(frames.map(frame),['-frames:v','1','-vf',crop,'-q:v','2','-vcodec','mjpeg','-f','image2pipe','-']))
}
if(output==='summary'){
 const master=dct(orig(88))
 for(let f of all)assert.deepEqual(master,dct(frame(f)),frame(f))
 console.log('Matching master image dimensions, subsampling, and quantization through',last)
 for(let f of [89,91,96,103,110,117,123,128,131])if(f<=last)compare(f)
 for(let f of [110,123,133])if(f<=last||f===133)centroid(f)
}
if(output==='early')sheet('early',files(87,last),4)
if(output==='strike')sheet('contact',files(100,last),5,300)
if(output==='all'){
 sheet('final',[88,93,97,100,103,105,107,109,110,111,114,117,119,121,122,123,124,126,129,132],4,392)
 raw(files(86,134).map(frame),['-vf','crop=736:720:868:476','-c:v','libx264','-preset','fast','-crf','13','-pix_fmt','yuv420p','-movflags','+faststart','-y','answer.mp4'])
}
