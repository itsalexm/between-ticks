'use strict'
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
process.chdir(__dirname)
const master=process.env.BT_OUTPUT||'../../../outputs/Between Ticks - New Cut'
for(let side of ['wide','phone']){
 const source=path.join(master,'Between Ticks'+(side==='phone'?' - Portrait':'')+'.mp4')
 const v=spawnSync('../../package/ffmpeg.exe',['-loglevel','error','-nostdin','-y','-threads','3','-ss','214.54166','-i',source,'-frames:v','1','-q:v','1','press/title-'+side+'.jpg'],{stdio:'inherit'})
 if(v.status!==0)throw Error('Missing end photograph '+side)
}
fs.copyFileSync('../review/wordmark-share.jpg','press/share.jpg')
console.log('Title photography complete')
