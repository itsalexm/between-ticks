// The only pictures used live are a handful of the surrounding film frames.
// Extract whole frames, in order, from a matching full-resolution release.
// No video scrubbing on a finger move, no 3D scene compilation on a phone.
'use strict'
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
for(const [name,frame] of [['grid',1688],['crystal',2354]]){
 if(process.argv.length>2&&!process.argv.includes(name))continue
 for(const p of ['wide','phone']){
   const tall=p==='phone'
   const input=process.env.SCREENING_SOURCE==='site'?'site/'+p+'.mp4':path.join(process.env.BT_OUTPUT||'../../../outputs/Between Ticks - New Cut','Between Ticks')+(tall?' - Portrait':'')+'.mp4'
   const tiles=tall?'6x4':'4x6',size=tall?'540:960':'1008:480'
   const file='../review/live-'+name+'-'+p+'.jpg'
   const v=spawnSync('../../package/ffmpeg.exe',['-nostdin','-hide_banner','-loglevel','error','-y',
     '-ss',String(Math.floor(frame/24*1000000)/1000000),'-i',input,'-vf','scale='+size+':flags=lanczos+accurate_rnd,setsar=1,tile='+tiles,
     '-frames:v','1','-q:v','2',file],{stdio:'inherit'})
   if(v.status!==0)throw v.error||Error('Plate failed '+file)
   console.log(name,p,Math.round(fs.statSync(file).size/1024)+' KiB')
 }
}
