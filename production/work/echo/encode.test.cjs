'use strict'
// Run directly with Node 24. The handler receives in-memory HTTP messages,
// no live lab or production exports are touched.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {Readable}=require('node:stream'),{execFileSync}=require('node:child_process')
const {createEncoder}=require('./encode.cjs')
const ffmpeg=path.join(__dirname,'../package/ffmpeg.exe')
const ff=(...args)=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-nostdin',...args],{windowsHide:true})
const origin='http://127.0.0.1:5487'
const dir=fs.mkdtempDisposableSync(path.join(os.tmpdir(),'echo-export-'))
let run=createEncoder(dir.path)
async function request(cmd,body,code=200){
 let req=Readable.from(body?[Buffer.from(body)]:[])
 req.headers={origin};req.method=body===undefined?'GET':'POST'
 let result,responseCode
 let res={writeHead(c){responseCode=c},end(a){result=JSON.parse(a)}}
 await run(req,res,new URL('/encode?'+cmd,origin))
 assert.equal(responseCode,code,JSON.stringify(result))
 return result
}
async function scenario(w,portrait,counts,breakAfter){
 const h=Math.round(w/(portrait?9/16:2.1)/2)*2
 let jpeg=ff('-f','lavfi','-i','color=c=0xb55219:s='+w+'x'+h+':r=24','-frames:v','1','-q:v','2',
  '-f','image2pipe','-vcodec','mjpeg','pipe:1')
 const start=42*24,cuts=[start]
 for(let n of counts)cuts.push(cuts.at(-1)+n)
 const end=cuts.at(-1)
 const meta=JSON.stringify({w,h,portrait,start,end,cuts,revision:'2'.repeat(64)})
 let job=await request('op=start',meta)
 const session=()=> '&job='+job.job+'&key='+job.key
 if(breakAfter){
  await request('op=start',meta,409)
  for(let i=start;i<start+breakAfter;i++)await request('op=frame&frame='+i+session(),jpeg)
  await request('op=abort'+session(),'')
  run=createEncoder(dir.path)
  assert.equal((await request('job='+job.job)).state,'interrupted')
  job=await request('op=start',meta)
  assert.equal(job.next,cuts[1])
 }
 for(let i=job.next;i<end;i++){
  const cmd='op=frame&frame='+i+session()
  let progress=await request(cmd,jpeg)
  assert.equal(progress.next,i+1)
  if(i===job.next)assert.equal((await request(cmd,jpeg)).next,i+1)
 }
 let final=await request('op=finish'+session(),'')
 assert.equal(final.state,'complete')
 let file=path.join(dir.path,job.job+'.mp4')
 let lines=ff('-i',file,'-map','0:v:0','-vsync','0','-f','framemd5','pipe:1').toString().split(/\r?\n/)
 assert(lines.some(s=>s==='#dimensions 0: '+w+'x'+h))
 assert(lines.some(s=>s==='#tb 0: 1/24'))
 let rows=lines.filter(s=>/^0,/.test(s))
 assert.equal(rows.length,end-start)
 rows.forEach((s,i)=>assert.equal(+s.split(',')[2],i))
 job=await request('op=start',meta)
 assert.equal(job.reused,end-start)
 await request('op=finish'+session(),'')
 console.log('Validated',w+'x'+h,'frames',end-start,'sections',counts.length)
}
async function main(){
 await scenario(320,false,[7,17,5,1,2],10)
 await scenario(180,true,[3,6,24,11],4)
 await scenario(1920,false,[2])
 await scenario(1080,true,[2])
 assert.equal((await request('')).jobs.length,4)
}
main().finally(()=>dir.remove()).catch(e=>{console.error(e);process.exitCode=1})

