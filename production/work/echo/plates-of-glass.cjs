// The second performance is kept in one small, uniformly addressed texture.
// This lets many out-of-phase versions of the same moment run on one decoder.
const cp=require('node:child_process'),fs=require('node:fs')
process.chdir(__dirname)
const final=process.argv.includes('--final')
function check(name){if(!fs.existsSync(name)||fs.statSync(name).size<1024)throw Error('Need '+name);return name}
function film(n){return check('rushes/other/f'+String(1+n*2).padStart(4,'0')+'.jpg')}
const frames=Array.from({length:48},(_,i)=>fs.readFileSync(film(i)))
const err=cp.spawnSync('../package/ffmpeg.exe',['-y','-hide_banner','-loglevel','error','-threads','2','-f','mjpeg','-i','pipe:0','-vf','scale=448:336:flags=lanczos,tile=8x6','-q:v','2','-frames:v','1','assets/again.jpg'],{input:Buffer.concat(frames)})
if(err.status!==0)throw Error(String(err.stderr))
console.log('Second carriage',fs.statSync(check('assets/again.jpg')).size)
fs.copyFileSync(check(final?'bakes/close/f0144.jpg':'rushes/close/f0142.jpg'),'assets/seam.jpg')
if(final){
 for(const [file,key] of [['bakes/close/f0001','lastDoor'],['bakes/echo/f0120','june'],['bakes/echo/f0001','echoEntry']])fs.copyFileSync(check(file+'.jpg'),'assets/'+key+'.jpg')
}
