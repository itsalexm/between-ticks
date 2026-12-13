'use strict'
// The lab produces one finished WebGL frame per request. Only sealed, inspected
// pieces survive an interrupted job. No encoder process lives between pieces.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {spawn}=require('node:child_process')
const binary=process.env.BT_FFMPEG||[path.resolve(__dirname,'../../package/ffmpeg.exe')].find(p=>fs.existsSync(p))||'ffmpeg'
const origin='http://127.0.0.1:'+(Number(process.argv[2])||5500),fps=24,last=216*fps
const hash=x=>crypto.createHash('sha256').update(x).digest('hex')
const token=()=>crypto.randomBytes(12).toString('hex')
const keyPattern=/^[a-zA-Z0-9_-]{1,90}$/
const exists=file=>fs.existsSync(file)
const ensure=(ok,msg,status=400)=>{if(!ok)throw Object.assign(new Error(msg),{status})}
const count=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max

async function read(req,limit){
 const length=Number(req.headers['content-length']||0)
 ensure(length<=limit,'Upload too large',413)
 let buffers=[],n=0
 for await(const data of req){
  n+=data.length
  ensure(n<=limit,'Upload too large',413)
  buffers.push(data)
 }
 ensure(n>0&&(!length||length===n),'Incomplete upload')
 return buffers.length===1?buffers[0]:Buffer.concat(buffers,n)
}
function jpeg(data,w,h){
 const n=data.length
 ensure(n>24&&data.readUInt16BE(0)===0xffd8&&data.readUInt16BE(n-2)===0xffd9,'Truncated or malformed JPEG')
 let p=2
 while(p+9<n&&data[p]===255){
  while(p<n&&data[p]===255)p++
  if(p+8>=n)break
  let type=data[p++],length=data.readUInt16BE(p)
  if(length<2||p+length>n||type===0xda)break
  if(type===0xc0||type===0xc1||type===0xc2){
   ensure(length>=8&&data.readUInt16BE(p+3)===h&&data.readUInt16BE(p+5)===w,'Unexpected JPEG dimensions')
   return
  }
  p+=length
 }
 throw new Error('Missing JPEG frame header')
}
// Inspect the MP4 timing table directly. The local package ships ffmpeg.exe
// without ffprobe. One video track, constant presentation cadence, no B frames.
function inspect(file,frames){
 const fd=fs.openSync(file,'r'),head=Buffer.alloc(32)
 try{
  const size=fs.fstatSync(fd).size
  let framesSeen=0,scale=0,delta=0,entries=0
  function walk(pos,end,depth){
   ensure(depth<=6,'Invalid MP4 tree')
   while(pos+8<=end){
    let n=fs.readSync(fd,head,0,head.length,pos)
    ensure(n>=8,'Short MP4 header')
    let len=head.readUInt32BE(0),id=head.toString('ascii',4,8),prefix=8
    if(len===1){len=Number(head.readBigUInt64BE(8));prefix=16}
    if(len===0)len=end-pos
    ensure(len>=prefix&&pos+len<=end,'Incomplete '+id+' atom')
    if(['moov','trak','mdia','minf','stbl'].includes(id))walk(pos+prefix,pos+len,depth+1)
    if(id==='mdhd'){
     ensure(head[prefix]===0,'Unexpected MP4 timebase')
     scale=head.readUInt32BE(prefix+12)
    }
    if(id==='stts'){
     entries=head.readUInt32BE(prefix+4)
     framesSeen=head.readUInt32BE(prefix+8)
     delta=head.readUInt32BE(prefix+12)
    }
    pos+=len
   }
  }
  walk(0,size,0)
  ensure(entries===1&&framesSeen===frames&&delta>0&&delta*fps===scale,
   'MP4 timing mismatch ('+framesSeen+' frames at '+scale+'/'+delta+', expected '+frames+' at '+fps+')',500)
  return size
 }finally{fs.closeSync(fd)}
}
function processFF(args,cwd=__dirname){
 const proc=spawn(binary,['-hide_banner','-loglevel','error','-nostdin','-y',...args],{
  cwd,windowsHide:true,stdio:['pipe','ignore','pipe']
 })
 let log=''
 proc.stderr.on('data',b=>{log=(log+b).slice(-1400)})
 proc.stdin.on('error',e=>{log=(log+' '+e.message).slice(-1400)})
 const result=new Promise(resolve=>{
  proc.once('error',e=>resolve(e.message))
  proc.once('close',(code,signal)=>resolve(code===0?'':('FFmpeg '+(signal||code)+' '+log)))
 })
 return {
  stop(){if(proc.exitCode===null)proc.kill()},
  async send(frame){
   await new Promise((ok,fail)=>proc.stdin.write(frame,e=>e?fail(new Error(e.message+' '+log)):ok()))
  },
  async finish(){
   proc.stdin.end()
   const error=await result
   ensure(!error,error,500)
  }
 }
}
const encodeArgs=['-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0',
 '-map','0:v:0','-an','-vf','scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1',
 '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
 '-c:v','libx264','-threads','6','-preset','veryfast','-crf','14','-bf','0',
 '-g','24','-keyint_min','24','-sc_threshold','0','-video_track_timescale','24','-movflags','+faststart']
function settings(input){
 const {w,h,portrait,start,end,cuts,revision,tag=''}=input
 ensure(typeof portrait==='boolean'&&count(w,64,4096)&&count(h,32,4096)&&!(w%2||h%2),'Expected even output dimensions up to 4096')
 ensure(h===Math.round(w/(portrait?9/16:2.1)/2)*2,'Size does not match aperture')
 ensure(count(start,0,last-1)&&count(end,start+1,last),'Invalid frame interval')
 ensure(typeof tag==='string'&&/^[a-zA-Z0-9_-]{0,24}$/.test(tag),'Invalid tag')
 ensure(typeof revision==='string'&&/^[a-f0-9]{64}$/.test(revision),'Missing film revision')
 ensure(Array.isArray(cuts)&&cuts.length>=2&&cuts.length<=130&&cuts[0]===start&&cuts.at(-1)===end&&
  cuts.every((v,i)=>!i||count(v,cuts[i-1]+1,cuts[i-1]+288)),'Invalid edit points')
 const aperture=portrait?'portrait':'wide'
 const master=start===0&&end===last&&w===(portrait?1080:1920)
 const name=(master?'instant-'+aperture:'check-'+aperture+'-'+w+'x'+h+'-f'+start+'-'+end)+(tag?'-'+tag:'')
 const version=hash(JSON.stringify([revision,encodeArgs,cuts,w,h])).slice(0,20)
 const reels=JSON.parse(fs.readFileSync(path.join(__dirname,'shots.json'),'utf8').replace(/^\uFEFF/,''))
 let parts=cuts.slice(1).map((to,i)=>({from:cuts[i],to}))
 return {name,w,h,start,end,version,reels,parts}
}
// Reuse a piece only while all of its full-resolution source frames agree.
function stamp(job,piece){
 const fingerprint=crypto.createHash('sha256')
 for(let [take,a,b] of job.reels){
  let first=Math.round(a*fps),lo=Math.max(first,piece.from),hi=Math.min(Math.round(b*fps),piece.to)
  for(let i=lo;i<hi;i++){
   const frame=i-first+1
   const baked=take==='after'&&frame>=89&&frame<=131?'answer':take==='terminal'&&frame>=97?'enamel':take
   let file=baked+'/f'+String(frame).padStart(4,'0')+'.jpg'
   let stat=fs.statSync(path.join(__dirname,'../bakes',file),{throwIfNoEntry:false})
   if(!stat||!stat.size)return null
   fingerprint.update(file+' '+stat.size+' '+stat.mtimeMs+'\n')
  }
 }
 if(piece.to>34.46*fps&&piece.from<42.04*fps){
   for(let n=1;n<=144;n++){
     const target=path.join(__dirname,'../bakes/redline/f'+String(n).padStart(4,'0')+'.jpg')
     const st=fs.statSync(target,{throwIfNoEntry:false})
     if(!st?.size)return null
     fingerprint.update('redline '+n+' '+st.size+' '+st.mtimeMs)
   }
 }
 return fingerprint.digest('hex').slice(0,16)
}
function createEncoder(root){
 const active=new Map(),records=path.join(root,'checkpoints')
 const statusFile=name=>path.join(records,name+'.json')
 const state=j=>({
  job:j.name,state:j.state,width:j.w,height:j.h,fps,start:j.start,end:j.end,next:j.next,
  partsDone:j.index,partsTotal:j.parts.length,reused:j.reused,received:j.received,
  updated:new Date(j.updated).toISOString(),error:j.error||undefined,
  output:j.state==='complete'?'instant/renders/'+j.name+'.mp4':undefined
 })
 function save(j){
  j.updated=Date.now()
  let file=statusFile(j.name),tmp=file+'.'+j.key
  fs.writeFileSync(tmp,JSON.stringify(state(j)))
  fs.renameSync(tmp,file)
 }
 function status(name){
  if(active.has(name))return state(active.get(name))
  let f=statusFile(name)
  ensure(exists(f),'Unknown export',404)
  let last=JSON.parse(fs.readFileSync(f,'utf8'))
  if(['rendering','joining'].includes(last.state))last.state='interrupted'
  return last
 }
 function assertActive(j){
  ensure(active.get(j.name)===j,'Export session has ended',409)
 }
 function retire(j,why){
  if(active.get(j.name)!==j)return
  clearTimeout(j.timer);active.delete(j.name)
  j.ff?.stop()
  j.state=why?'interrupted':'complete'
  if(why)j.error=String(why.message||why).slice(-1700)
  save(j)
 }
 function keepAlive(j){
  clearTimeout(j.timer)
  j.updated=Date.now()
  j.timer=setTimeout(()=>retire(j,'No frame received for three minutes'),180000)
  j.timer.unref()
 }
 function advance(j){
  while(j.index<j.parts.length){
   let p=j.parts[j.index]
   p.stamp=stamp(j,p)
   j.next=p.from
   if(p.stamp===null)break
   p.name='f'+p.from+'-'+p.to+'-'+p.stamp+'.mp4'
   let file=path.join(j.dir,p.name)
   if(!exists(file))break
   try{inspect(file,p.to-p.from)}catch{break}
   j.reused+=p.to-p.from;j.index++
  }
  if(j.index===j.parts.length)j.next=j.end
  save(j)
 }
 function begin(input){
  let config=settings(input)
  const j={...config,key:token(),next:config.start,index:0,state:'rendering',received:0,reused:0,ack:-1}
  j.dir=path.join(records,j.name,j.version)
  let prev=active.get(j.name)
  if(prev){
   ensure(input.replace===true,'Already rendering '+j.name+'. Use &replace to reclaim an abandoned tab.',409)
   retire(prev,'Replaced by another tab')
  }
  fs.mkdirSync(j.dir,{recursive:true})
  advance(j)
  active.set(j.name,j);keepAlive(j)
  return {...state(j),key:j.key}
 }
 async function frame(j,i,req){
  if(i===j.ack&&i>=0){req.resume();return}
  ensure(i===j.next&&i<j.end,'Out-of-order frame '+i+', expected '+j.next,409)
  const data=await read(req,Math.min(j.w*j.h*5+65536,24*1024*1024))
  jpeg(data,j.w,j.h)
  assertActive(j)
  let p=j.parts[j.index]
  if(!j.ff){
   ensure(p.stamp!==null,'A full-resolution plate is missing in frames '+p.from+'–'+(p.to-1)+'. Resume when it is available.',409)
   j.temp=path.join(j.dir,'part-'+j.key+'.mp4')
   j.ff=processFF([...encodeArgs,j.temp])
  }
  await j.ff.send(data)
  assertActive(j)
  j.next++;j.received++
  if(j.next===p.to){
   await j.ff.finish();assertActive(j);j.ff=null
   inspect(j.temp,p.to-p.from)
   ensure(stamp(j,p)===p.stamp,'Source changed during the shot. Reopen the export to resume.',409)
   fs.renameSync(j.temp,path.join(j.dir,p.name))
   j.index++;advance(j)
  }
  j.ack=i
 }
 async function join(j){
  ensure(j.next===j.end&&!j.ff,'Incomplete export',409)
  j.state='joining';save(j)
  let list=path.join(j.dir,'order.ffconcat')
  let text='ffconcat version 1.0\n'
  for(let p of j.parts){
   ensure(stamp(j,p)===p.stamp,'Plate changed in an earlier shot. Resume this export.',409)
   text+="file '"+p.name+"'\n"+'duration '+((p.to-p.from)/fps).toFixed(9)+'\n'
  }
  fs.writeFileSync(list,text)
  let tmp=path.join(j.dir,'join-'+j.key+'.mp4')
  j.ff=processFF(['-f','concat','-safe','1','-i',path.basename(list),'-map','0:v:0','-an','-c:v','copy',
   '-video_track_timescale','24','-movflags','+faststart',path.basename(tmp)],j.dir)
  await j.ff.finish();assertActive(j);j.ff=null
  inspect(tmp,j.end-j.start)
  fs.renameSync(tmp,path.join(root,j.name+'.mp4'))
  retire(j)
 }
 return async function encode(req,res,url){
  const p=url.searchParams,op=p.get('op'),name=p.get('job')
  function reply(value,code=200){
   res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'})
   res.end(JSON.stringify(value))
  }
  try{
   if(req.method==='GET'){
    if(name){ensure(keyPattern.test(name),'Invalid job');return reply(status(name))}
    let keys=exists(records)?fs.readdirSync(records).filter(s=>/^[a-zA-Z0-9_-]+\.json$/.test(s)):[]
    return reply({jobs:keys.map(k=>status(k.slice(0,-5)))})
   }
   ensure(req.method==='POST'&&req.headers.origin===origin,'Local lab only',403)
   if(op==='start')return reply(begin(JSON.parse((await read(req,16384)).toString())))
   ensure(['frame','finish','abort'].includes(op),'Unknown command')
   let j=active.get(name)
   ensure(j&&p.get('key')===j.key,'Invalid export session. Reload to resume.',409)
   if(op==='abort'){
    req.resume()
    retire(j,p.get('reason')?.slice(0,320)||'Tab closed or stopped')
    return reply(state(j))
   }
   ensure(!j.busy,'A frame is still in flight',409)
   j.busy=true;keepAlive(j)
   try{
    if(op==='finish'){req.resume();await join(j)}
    else{
     ensure(/^\d{1,4}$/.test(p.get('frame')),'Invalid frame index')
     await frame(j,Number(p.get('frame')),req)
    }
    reply(state(j))
   }catch(e){retire(j,e);throw e}
   finally{j.busy=false}
  }catch(e){reply({error:String(e.message||e)},e.status||500)}
 }
}
module.exports=createEncoder(path.join(__dirname,'renders'))
module.exports.createEncoder=createEncoder
