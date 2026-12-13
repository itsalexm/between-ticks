// Preview negative only. WebGL occupies the black intervals in the player.
// node work/echo/rush.cjs [--nearest] [--range START END] [--verify] [--plan]
// START and END are absolute seconds; END is exclusive. Range tests have
// their own output name. The production renders and audio are read-only.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {spawn}=require('node:child_process')
const {Readable}=require('node:stream')
const {pipeline}=require('node:stream/promises')
process.chdir(__dirname)
const ff=process.env.FFMPEG|| (fs.existsSync('../package/ffmpeg.exe')?'../package/ffmpeg.exe':'ffmpeg')
const rate=24,total=224*rate,W=832,H=624,size=W*H*3/2,guard=3
const audio='sound/interactive.m4a', cache='master/.rush'
const args=process.argv.slice(2)
let first=0,last=total,nearest=false,verify=false,planOnly=false
while(args.length){
 const arg=args.shift()
 if(arg==='--range'){first=Math.round(Number(args.shift())*rate);last=Math.round(Number(args.shift())*rate)}
 else if(arg==='--nearest') nearest=true
 else if(arg==='--verify') verify=true
 else if(arg==='--plan') planOnly=true
 else throw Error('Unknown option '+arg)
}
if(!(first>=0&&last<=total&&first<last))throw Error('Use --range START END in seconds, between 0 and 224')
const full=first===0&&last===total
const output='master/preview'+(full?'':'-'+first+'-'+last)+'.mp4'
const edl=JSON.parse(fs.readFileSync('negative.json','utf8').replace(/^\uFEFF/,''))
const review=fs.readdirSync('review')
const start=Date.now(),elapsed=()=>((Date.now()-start)/1000).toFixed(1)+'s'
const between=(lo,hi)=>'['+(lo/rate).toFixed(3)+', '+(hi/rate).toFixed(3)+')'
const log=(...msg)=>console.log(elapsed(),...msg)
const sourceVersion=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex')

function source(file,i,type){
 // Never consume a JPEG Blender is still writing. Check only the end
 // markers while scanning so a cache hit does not reread full pictures.
 let fd
 try{
  const stat=fs.statSync(file)
  if(stat.size<1024)return null
  fd=fs.openSync(file,'r')
  const mark=Buffer.alloc(2)
  if(fs.readSync(fd,mark,0,2,stat.size-2)!==2||mark.readUInt16BE()!==0xffd9)return null
  return {i,type,file,bytes:stat.size,mtime:stat.mtimeMs}
 }catch{return null}finally{if(fd!==undefined)fs.closeSync(fd)}
}

function shot(name,count,noFlow){
 const actual=Array(count).fill(null),stills=actual.slice()
 for(const dir of ['bakes','rushes']){
  const folder=dir+'/'+name
  if(!fs.existsSync(folder))continue
  for(const f of fs.readdirSync(folder)){
   const hit=/^f(\d{4})\.jpg$/i.exec(f)
   if(!hit)continue
   const i=Number(hit[1])-1
   if(i<0||i>=count||actual[i])continue
   actual[i]=source(folder+'/'+f,i,dir)
  }
 }
 for(const f of review){
  if(!f.startsWith(name+'-')||!/^([a-z]+)-(\d+(?:\.\d+)?|\.\d+)\.jpg$/i.test(f))continue
  const time=Number(f.slice(name.length+1,-4))*rate
  if(time>count+.001)continue
  // Blender's review helper uses Python round, including ties to even.
  const i=Math.min(count-1,time%1===.5?Math.round(time/2)*2:Math.round(time))
  if(actual[i])continue
  const s=source('review/'+f,i,'review')
  if(s&&(!stills[i]||s.mtime>stills[i].mtime))stills[i]=s
 }
 const anchors=actual.filter(Boolean),all=actual.map((v,i)=>v||stills[i]).filter(Boolean)
 if(!all.length)return null
 const cells=[]
 let a=0,b=0
 for(let i=0;i<count;i++){
  while(a<anchors.length&&anchors[a].i<i)a++
  while(b<all.length&&all[b].i<i)b++
  const l=anchors[a-1],r=anchors[a]
  if(actual[i])cells.push(actual[i])
  else if(!noFlow&&l&&r&&r.i-l.i<=4){
   cells.push({type:'flow',l,r})
  }else if((l&&i-l.i<=2)||(r&&r.i-i<=2)){
   // In nearest mode hold a live rush through its two unsampled frames.
   // Don't flash an earlier review of the set at the very end of a take.
   cells.push({...(!l||r&&r.i-i<i-l.i?r:l),type:'held'})
  }else{
   // For long holes, time proximity first. On ties prefer an animated
   // plate to a review still. Never borrow from the adjacent shot.
   const prev=all[b-1],next=all[b]
   const d=prev?i-prev.i:Infinity,e=next?next.i-i:Infinity
   const pick=d<e||d===e&&prev.type!=='review'?prev:next
   cells.push(pick.type==='review'?pick:{...pick,type:'held'})
  }
 }
 return cells
}

function schedule(noFlow){
 const intervals=[]
 let cursor=0
 function append(name,lo,hi,cells=null){
  if(hi<=first||lo>=last||hi<=lo)return
  intervals.push({name,lo:Math.max(first,lo),hi:Math.min(last,hi),cells,offset:Math.max(0,first-lo)})
 }
 for(let j=0;j<edl.length;j++){
  const [name,t0,t1]=edl[j],lo=t0*rate,hi=t1*rate
  if(!/^[a-z]+$/.test(name)||!Number.isInteger(lo)||!Number.isInteger(hi)||lo<cursor||hi<=lo||hi>total)
   throw Error('Invalid negative.json interval '+JSON.stringify(edl[j]))
  const before=lo-(edl[j-1]?.[2]??0)*rate,after=(edl[j+1]?.[1]??224)*rate-hi
  const padL=Math.min(guard,Math.ceil(before/2)),padR=Math.min(guard,Math.floor(after/2))
  const cells=lo-padL<last&&hi+padR>first?shot(name,hi-lo,noFlow):null
  const left=lo-(cells?padL:0),right=hi+(cells?padR:0)
  append('webgl',cursor,left)
  if(cells){
   const pre={...cells[0],type:'guard'},post={...cells.at(-1),type:'guard'}
   append(name,left,right,[...Array(padL).fill(pre),...cells,...Array(padR).fill(post)])
  }else append(name,left,right)
  cursor=right
 }
 append('webgl',cursor,total)
 if(intervals.reduce((n,s)=>n+s.hi-s.lo,0)!==last-first)throw Error('Non-contiguous preview')
 return intervals
}

function groups(segment){
 // Build constant-cadence runs *inside* each take. A padded input frame
 // drains minterpolate's look-ahead. Never interpolate a review still,
 // a long gap, or the cut from a physical scene to its black guard.
 const {cells,offset}=segment,end=offset+segment.hi-segment.lo
 const batches=[]
 for(let i=0;i<cells.length;){
  const at=i,files=[]
  let step=1
  if(cells[i+1]?.type==='flow'){
   const left=cells[i+1].l
   step=cells[i+1].r.i-left.i
   files.push(left.file)
   while(cells[i+1]?.type==='flow'&&cells[i+1].r.i-cells[i+1].l.i===step){
    files.push(cells[i+1].r.file);i+=step
   }
  }else{
   do{files.push(cells[i++].file)}while(i<cells.length&&cells[i+1]?.type!=='flow')
  }
  if(i<=offset||at>=end)continue
  const a=Math.max(0,offset-at),z=Math.min(i-at,end-at)
  const start=Math.floor(a/step),stop=Math.ceil(z/step)
  const names=files.slice(start,stop+(step>1?1:0))
  if(step>1)names.push(names.at(-1))
  batches.push({files:names,step,trim:a-start*step,n:z-a})
 }
 return batches
}

const raw=['-f','rawvideo','-pix_fmt','yuv420p','-video_size',W+'x'+H]
const fileArgs=['-an','-c:v','libx264','-preset','veryfast','-crf','17','-threads','2','-bf','0',
 '-g','48','-pix_fmt','yuv420p','-video_track_timescale','24000','-f','mp4']
function ffmpeg(args,stdin=false,stdout=false){
 const p=spawn(ff,['-hide_banner','-v','error','-nostdin','-y','-filter_threads','1','-threads','1',...args],
               {windowsHide:true,stdio:[stdin?'pipe':'ignore',stdout?'pipe':'ignore','pipe']})
 let message=''
 p.stderr.on('data',b=>message=(message+b).slice(-1800))
 const done=new Promise((resolve,reject)=>{
  p.once('error',reject)
  p.once('close',code=>code===0?resolve():reject(Error('FFmpeg exit '+code+' '+message)))
 })
 done.catch(()=>{})
 return {p,done}
}

async function feed(batch,sink){
 const {step,trim,n,files}=batch
 const decoder=ffmpeg(['-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','pipe:0',
  '-an','-vf','scale='+W+':'+H+':flags=lanczos:out_range=tv,format=yuv420p,setsar=1',
  '-threads','1','-vsync','0','-f','rawvideo','pipe:1'],true,true)
 const tasks=[decoder.done]
 let stream=decoder.p.stdout,motion
 if(step>1){
  // A separate raw pipe keeps mixed-size bake/rush boundaries at the same
  // resolution without resetting the motion estimator.
  const filter='minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bilat:me=epzs:mb_size=16:search_param=24:vsbmc=1:scd=fdiff:scd_threshold=8'
  motion=ffmpeg([...raw,'-framerate',String(rate/step),'-i','pipe:0','-vf',
    filter+',trim=start_frame='+trim+':end_frame='+(trim+n),'-an','-threads','1','-vsync','0','-f','rawvideo','pipe:1'],true,true)
  tasks.push(motion.done,pipeline(stream,motion.p.stdin))
  stream=motion.p.stdout
 }
 async function* images(){
  let last,bytes
  for(const file of files){
   if(file!==last){bytes=await fs.promises.readFile(file);last=file}
   yield bytes
  }
 }
 let bytes=0
 stream.on('data',b=>{bytes+=b.length})
 tasks.push(pipeline(Readable.from(images()),decoder.p.stdin),pipeline(stream,sink,{end:false}))
 try{await Promise.all(tasks)}
 catch(e){decoder.p.kill();motion?.p.kill();throw e}
 if(bytes!==n*size)throw Error('Wrong image count, expected '+n+', got '+bytes/size)
}

async function segmentVideo(s,tmp){
 const n=s.hi-s.lo
 if(!s.cells){
  await ffmpeg(['-f','lavfi','-i','color=c=black:s='+W+'x'+H+':r=24','-frames:v',String(n),...fileArgs,tmp]).done
  return
 }
 const enc=ffmpeg([...raw,'-framerate','24','-i','pipe:0',...fileArgs,tmp],true)
 enc.p.stdin.on('error',()=>{})
 try{
  for(const g of groups(s))await feed(g,enc.p.stdin)
  enc.p.stdin.end()
  await enc.done
 }catch(e){enc.p.kill();await enc.done.catch(()=>{});throw e}
}

function inspect(file,n,withAudio=false){
 // Read only the MP4 header, including media duration and frame count.
 const fd=fs.openSync(file,withAudio?'r+':'r'),length=fs.fstatSync(fd).size
 let tracks=[],moov=-1,mdat=-1,clock,movie
 function read(at,len){
  const buf=Buffer.alloc(len)
  if(fs.readSync(fd,buf,0,len,at)!==len)throw Error('Incomplete MP4 '+file)
  return buf
 }
 function scan(lo,hi,tr){
  while(lo+8<=hi){
   const head=read(lo,8),len=head.readUInt32BE(0),type=head.toString('ascii',4,8)
   if(len<8||lo+len>hi)throw Error('Truncated MP4 '+file)
   const pos=lo+8
   if(type==='moov')moov=lo
   if(type==='mdat')mdat=lo
   if(type==='trak'){tr={};tracks.push(tr)}
   if(['moov','trak','mdia','minf','stbl','edts'].includes(type))scan(pos,lo+len,tr)
   if(type==='mvhd'){
    if(read(pos,1)[0]!==0)throw Error('Expected 32-bit preview time base')
    clock=read(pos+12,4).readUInt32BE()
    movie=pos+16
   }
   if(type==='tkhd'&&tr){
    if(read(pos,1)[0]!==0)throw Error('Expected 32-bit preview track')
    tr.duration=pos+20
   }
   if(type==='elst'&&tr){
    const edit=read(pos,16)
    if(edit[0]===0&&edit.readUInt32BE(4)===1)tr.edit=edit.readUInt32BE(8)
   }
   if(type==='hdlr'&&tr)tr.kind=read(pos+8,4).toString()
   if(type==='mdhd'&&tr){
    const d=read(pos,20)
    tr.seconds=d.readUInt32BE(16)/d.readUInt32BE(12)
   }
   if(type==='stsz'&&tr)tr.frames=read(pos+8,4).readUInt32BE()
   if(type==='stsd'&&tr)tr.codec=read(pos+12,4).toString()
   lo+=len
  }
 }
 try{
  scan(0,length)
  const v=tracks.find(t=>t.kind==='vide'),a=tracks.find(t=>t.kind==='soun')
  if(v?.codec!=='avc1'||v.frames!==n||Math.abs(v.seconds-n/rate)>1e-5||moov<0||mdat<0||
    withAudio&&(tracks.length!==2||a?.codec!=='mp4a'||Math.abs(a.seconds-n/rate)>.047||moov>=mdat))
    throw Error('Bad MP4 timing or streams '+file+' '+JSON.stringify(tracks))
  if(withAudio){
   // The bundled 2018 movenc includes the discarded 1024-sample AAC
   // priming packet in tkhd and mvhd even though elst trims it correctly.
   // Correct those two clocks only. Do not touch media times or samples.
   const ticks=Math.ceil(n*clock/rate)
   for(const t of [v,a]){
    if(!t.duration||t.edit!==undefined&&Math.abs(t.edit-ticks)>1)throw Error('Bad edit list '+file)
   }
   if(!clock||!movie)throw Error('No movie clock in '+file)
   function bound(pos,desired){
    const current=read(pos,4).readUInt32BE()
    if(current===desired)return
    if(Math.abs(current-desired)>.024*clock)throw Error('Unexpected duration in '+file)
    const value=Buffer.alloc(4);value.writeUInt32BE(desired)
    fs.writeSync(fd,value,0,4,pos)
   }
   bound(v.duration,v.edit??ticks)
   bound(a.duration,a.edit??ticks)
   bound(movie,ticks)
  }
 }finally{fs.closeSync(fd)}
}

async function develop(s){
 const n=s.hi-s.lo,count={}
 if(s.cells){
  for(const f of s.cells.slice(s.offset,s.offset+n))count[f.type]=(count[f.type]||0)+1
  log(s.name,between(s.lo,s.hi),JSON.stringify(count))
 }else log(s.name==='webgl'?'Black under WebGL':'MISSING '+s.name+' – black',between(s.lo,s.hi))
 if(planOnly)return
 const key=crypto.createHash('sha256').update(sourceVersion).update(JSON.stringify([s.offset,n,s.cells])).digest('hex').slice(0,20)
 const name=(s.cells?s.name:'black')+'-'+key+'.mp4',file=cache+'/'+name
 if(fs.existsSync(file)){
  try{inspect(file,n);log('cache hit',name);return name}catch{}
 }
 const tmp=file+'.'+process.pid+'.tmp'
 try{
  await segmentVideo(s,tmp)
  inspect(tmp,n)
  fs.renameSync(tmp,file)
  return name
 }catch(e){
  if(!count.flow)throw e
  log('Interpolation failed, using nearest frames for '+s.name,e.message)
  return develop(schedule(true).find(p=>p.name===s.name&&p.lo===s.lo))
 }finally{fs.rmSync(tmp,{force:true})}
}

async function main(){
 if(!planOnly)fs.mkdirSync(cache,{recursive:true})
 const names=[]
 for(const s of schedule(nearest)){
  const name=await develop(s)
  // Supply exact lengths. The container duration of each loose cache clip
  // is rounded up to milliseconds, which would accumulate across cuts.
  names.push('file '+name+'\nduration '+((s.hi-s.lo)/rate).toFixed(9)+'\n')
 }
 if(planOnly)return
 const list=cache+'/join-'+process.pid+'.txt',tmp=output+'.'+process.pid+'.tmp'
 try{
  fs.writeFileSync(list,names.join(''))
  const cutAudio=full?[]:['-ss',String(first/rate)]
  const codec=full?['-c:a','copy']:['-af','atrim=end_sample='+((last-first)*2000),'-c:a','aac','-b:a','224k']
  await ffmpeg(['-f','concat','-safe','1','-i',list,...cutAudio,'-i',audio,
   '-map','0:v:0','-map','1:a:0','-c:v','copy',...codec,'-movflags','+faststart','-video_track_timescale','24000','-f','mp4',tmp]).done
  inspect(tmp,last-first,true)
  if(verify)await ffmpeg(['-xerror','-i',tmp,'-map','0:v:0','-map','0:a:0','-f','null','-']).done
  fs.renameSync(tmp,output)
  log('Ready',output,last-first+' frames',((last-first)/rate).toFixed(3)+'s')
 }finally{fs.rmSync(list,{force:true});fs.rmSync(tmp,{force:true})}
}
main().catch(e=>{console.error(e);process.exitCode=1})
