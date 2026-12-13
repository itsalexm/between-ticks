'use strict'
const fs=require('node:fs'),{spawnSync}=require('node:child_process')
process.chdir(__dirname)
const work='tests/projector'
fs.mkdirSync(work,{recursive:true})
const takes={clock:[27,35,'winder'],wave:[165,172,'gesture'],socket:[48,55,'plug']}
const shots=[['clock',730,'Clock'],['socket',1223,'Light'],['grid',1688,'City'],['crystal',2354,'Ice'],['dawn',2990,'Iris'],['wave',4032,'Window']]
function ff(...args){
 const p=spawnSync('../../package/ffmpeg.exe',['-hide_banner','-v','error','-nostdin','-y',...args],{stdio:'inherit'})
 if(p.status!==0)throw Error('camera sample failed')
}
if(require.main===module)for(const [id,at] of shots){
 if(process.argv.length>2&&!process.argv.includes(id))continue
 for(let name of ['wide','phone']){
  const width=name==='wide'?1496:720
  const [start,end,slate]=takes[id]||[0,0,'']
  const reel='renders/check-'+(name==='wide'?'wide-1920x914':'portrait-1080x1920')+'-f'+start*24+'-'+end*24+'-'+slate+'.mp4'
  const take=!!slate&&fs.existsSync(reel)
  const printed=(process.env.BT_OUTPUT||'../../../outputs/Between Ticks - New Cut')+'/Between Ticks'+(name==='phone'?' - Portrait':'')+'.mp4'
  let input=take?reel:fs.existsSync(printed)?printed:'site/'+name+'.mp4',offset=take?start:0
  // Carry the clock through the complete transformation into the rail bed.
  if(id==='clock'&&take){
    const a='../../'+reel,b=a.replace('648-840-winder','792-1032-canopy')
    let cues=work+'/dial-'+name+'.ffconcat'
    fs.writeFileSync(cues,'ffconcat version 1.0\nfile '+a+'\noutpoint 6.0\nduration 6.0\nfile '+b+'\nduration 10.0\n')
    input=work+'/dial-'+name+'.mp4'
    ff('-f','concat','-safe','0','-i',cues,'-c:v','copy','-an','-movflags','+faststart',input)
  }
  const seconds=id==='clock'?12.25:6.25
  const fps=24
  const prefix=work+'/'+id+'-'+name
  if(name==='wide')ff('-ss',String(at/fps-offset-.00001),'-i',input,'-frames:v','1','-q:v','2','-vf','scale=720:-2:flags=lanczos',work+'/'+id+'.jpg')
  ff('-ss',String((at-60)/fps-offset-.00001),'-i',input,'-ss',String((at-60)/fps),'-i','../sound/instant/instant.wav','-map','0:v:0','-map','1:a:0','-t',String(seconds),'-vf','scale='+width+':-2:flags=lanczos,setsar=1,format=yuv420p','-af','afade=t=in:st=0:d=0.18,afade=t=out:st='+(seconds-.44)+':d=0.44','-c:v','libx264','-preset','veryfast','-crf',name==='wide'?'17':'18','-threads','5','-g','12','-movflags','+faststart','-c:a','aac','-b:a','160k',prefix+'.mp4')
  console.log(id,name,fs.statSync(prefix+'.mp4').size)
 }
}
module.exports={shots,work}
