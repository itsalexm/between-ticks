'use strict'
const fs=require('node:fs'),{spawnSync}=require('node:child_process')
process.chdir(__dirname)
fs.mkdirSync('tests',{recursive:true})
const ff='../../package/ffmpeg.exe'
const variants=[['full',1920,914,18.3,5930],['phone',1080,1920,19.6,5050],['carry',1536,732,20.5,3910],['small',720,1280,21,2700]]
for(let [k,w,h,crf,cap] of variants){
 const phone=h>w
 const src='renders/check-'+(phone?'portrait-1080x1920':'wide-1920x914')
 const sources=[['432-1824',1],['432-1824',16],['432-1824',31],['1944-'+(phone?'3840':'3900'),1],['1944-'+(phone?'3840':'3900'),68],['4080-5184',4],['4080-5184',22],['4080-5184',34]]
 const lines=['ffconcat version 1.0']
 for(let [take,s] of sources)lines.push('file ../'+src+'-f'+take+'-lucent.mp4','inpoint '+s,'outpoint '+(s+3),'duration 3')
 const path='tests/'+k+'.ffconcat'
 fs.writeFileSync(path,lines.join('\n')+'\n')
 const inv=['-nostdin','-y','-hide_banner','-loglevel','error','-threads','3','-f','concat','-safe','0','-i',path,
  '-vf','scale='+w+':'+h+':flags=lanczos,setsar=1,format=yuv420p','-an','-c:v','libx264','-preset','medium','-threads','6','-g','48','-keyint_min','12','-pix_fmt','yuv420p','-crf',String(crf),'-maxrate',cap+'k','-bufsize',cap*1.5+'k','-movflags','+faststart','tests/'+k+'.mp4']
 let first=Date.now()
 const r=spawnSync(ff,inv,{stdio:'inherit'})
 if(r.status)throw Error('on '+k)
 const size=fs.statSync('tests/'+k+'.mp4').size
 console.log(k,Math.round(size*8/24000)+'kbps',Math.round(size*9*.000001)+'MB projection',Math.round((Date.now()-first)/1000)+' sec')
}
