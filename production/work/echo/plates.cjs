// Camera master for The Rehearsal. Run with Node from any directory.
//   node work/echo/plates.cjs --plan
//   node work/echo/plates.cjs --range 31.5 32.5
//   node work/echo/plates.cjs [--crf 16|17|18]
// Ranges are absolute seconds [start,end) and always go to .plate-tests.
// Production input is exclusively bakes/<take>/f0001.jpg etc. WebGL fills
// the black runs at playback. Do not substitute the separately baked film.
'use strict'
const fs=require('node:fs')
const {spawn,spawnSync}=require('node:child_process')
const {Readable}=require('node:stream')
const {pipeline}=require('node:stream/promises')
process.chdir(__dirname)
const ff=process.env.FFMPEG||(fs.existsSync('../package/ffmpeg.exe')?'../package/ffmpeg.exe':'ffmpeg')
const fps=24,duration=224,total=fps*duration,guard=3,width=1440,height=1080,gop=36
const audio='sound/interactive.m4a'
const args=process.argv.slice(2)
let first=0,last=total,test=false,plan=false,crf=18
while(args.length){
 const flag=args.shift()
 if(flag==='--plan')plan=true
 else if(flag==='--range'){
  test=true
  first=Math.round(fps*Number(args.shift()))
  last=Math.round(fps*Number(args.shift()))
 }else if(flag==='--crf')crf=Number(args.shift())
 else throw Error('Unrecognized option '+flag)
}
if(!(first>=0&&first<last&&last<=total))throw Error('Use --range START END in seconds from 0 through 224')
if(![16,17,18].includes(crf))throw Error('Use --crf 16, 17 or 18')
const n=last-first,folder=test?'master/.plate-tests':'master'
const out=folder+'/'+(test?'range-'+first+'-'+last+'-q'+crf:'plates')+'.mp4'
const pending=out+'.'+process.pid+'-'+Date.now()+'.partial'
const start=Date.now()
const log=(...a)=>console.log(((Date.now()-start)/1000).toFixed(1)+'s',...a)
const sec=i=>(i/fps).toFixed(6)
const pad=i=>String(i).padStart(4,'0')
const must=(ok,msg)=>{if(!ok)throw Error(msg)}
const ffBase=['-nostdin','-hide_banner','-v','error','-xerror','-filter_threads','1','-threads','1']

// Validate both JPEG boundaries and the frame header. This catches files
// which have been created but are still being filled by a running render.
function inspectJpeg(path){
 const fd=fs.openSync(path,'r')
 try{
  const {size,mtimeMs}=fs.fstatSync(fd)
  const head=Buffer.alloc(Math.min(size,32768)),tail=Buffer.alloc(2)
  must(size>=1024&&fs.readSync(fd,head,0,head.length,0)===head.length&&
       fs.readSync(fd,tail,0,2,size-2)===2&&head.readUInt16BE()===0xffd8&&tail.readUInt16BE()===0xffd9,
       'incomplete JPEG')
  for(let p=2;p+9<head.length;){
   must(head[p]===255,'broken JPEG header')
   while(head[p+1]===255)p++
   const marker=head[p+1],len=head.readUInt16BE(p+2)
   if([0xc0,0xc1,0xc2].includes(marker)){
    const w=head.readUInt16BE(p+7),h=head.readUInt16BE(p+5)
    must(w*h>0&&Math.abs(3*w-4*h)<=4,'invalid open gate '+w+'x'+h)
    return {path,size,mtimeMs,w,h}
   }
   must(len>=2&&marker!==0xda,'invalid JPEG segments')
   p+=len+2
  }
  throw Error('missing JPEG frame header')
 }finally{fs.closeSync(fd)}
}
function ranges(values){
 const chunks=[]
 for(const i of values){
  if(chunks.at(-1)?.[1]===i-1)chunks.at(-1)[1]=i
  else chunks.push([i,i])
 }
 return chunks.map(([a,b])=>pad(a)+(a===b?'':'–'+pad(b))).join(', ')
}

function scan(){
 const shots=JSON.parse(fs.readFileSync('negative.json','utf8').replace(/^\uFEFF/,''))
 const frames=Array(n).fill(null),keys=new Set([0])
 const inputs=new Map(),dimensions=new Set()
 let end=0,missing=0,guards=0
 must(Array.isArray(shots)&&shots.length,'Empty negative')
 for(const [name,a,b] of shots){
  must(typeof name==='string'&&/^[a-z][a-z0-9_-]*$/.test(name)&&Number.isInteger(a*fps)&&
       Number.isInteger(b*fps)&&a*fps>=end&&b>a&&b*fps<=total,'Invalid cut '+name)
  end=b*fps
 }
 for(let j=0;j<shots.length;j++){
  const [name,a,b]=shots[j],lo=a*fps,hi=b*fps
  // Hold only into genuine WebGL intervals. An adjacent physical cut
  // retains its own first and last camera frames.
  const pre=Math.min(guard,Math.ceil((lo-(shots[j-1]?.[2]??0)*fps)/2))
  const post=Math.min(guard,Math.floor(((shots[j+1]?.[1]??duration)*fps-hi)/2))
  const begin=Math.max(first,lo-pre),stop=Math.min(last,hi+post)
  if(begin>=stop)continue
  for(const i of [lo-pre,hi+post])if(i>=first&&i<last)keys.add(i-first)
  const bad=new Map()
  let count=0
  for(let f=begin;f<stop;f++){
   const i=Math.max(1,Math.min(hi-lo,f-lo+1))
   const path='bakes/'+name+'/f'+pad(i)+'.jpg'
   if(!inputs.has(path)){
    try{
     const src=inspectJpeg(path)
     inputs.set(path,src)
     dimensions.add(src.w+'x'+src.h)
    }catch(e){
     inputs.set(path,null)
     const why=e.code==='ENOENT'?'absent':e.message
     if(!bad.has(why))bad.set(why,[])
     bad.get(why).push(i)
     missing++
    }
   }
   frames[f-first]=inputs.get(path)
   if(f<lo||f>=hi)guards++
   else count++
  }
  log(name,'['+sec(begin)+', '+sec(stop)+')',count+' camera frames, '+(stop-begin-count)+' guards')
  for(const [reason,indices] of bad)console.error('  '+name+' '+reason+'  '+ranges(indices))
 }
 must(fs.statSync(audio).isFile(),'Missing interactive mix')
 must(!missing,missing+' unavailable final frames. The master has not been touched.')
 const cam=frames.filter(Boolean).length
 log(n+' frames, '+(cam-guards)+' camera, '+guards+' guards, '+(n-cam)+' black, '+[...dimensions].join(', '))
 return {frames,keys:[...keys].sort((a,b)=>a-b)}
}

function black(w,h){
 const r=spawnSync(ff,[...ffBase,'-f','lavfi','-i','color=c=black:s='+w+'x'+h+':r=24',
  '-frames:v','1','-threads:v','1','-c:v','mjpeg','-pix_fmt','yuvj420p','-f','mjpeg','pipe:1'],
  {windowsHide:true,maxBuffer:4*1024*1024})
 if(r.error)throw r.error
 must(r.status===0&&r.stdout.length>100,'Black plate generation failed '+r.stderr.toString())
 return r.stdout
}
async function* pictures(frames){
 const src=frames.find(Boolean)
 const blank=frames.includes(null)?black(src?.w||width,src?.h||height):null
 let prev,bytes
 for(let i=0;i<frames.length;i++){
  const file=frames[i]
  if(file&&file!==prev){
   bytes=await fs.promises.readFile(file.path)
   const after=await fs.promises.stat(file.path)
   must(bytes.length===file.size&&after.mtimeMs===file.mtimeMs&&bytes.readUInt16BE(bytes.length-2)===0xffd9,
        'Source changed during mux '+file.path)
  }
  prev=file
  yield file?bytes:blank
  if((i+1)%240===0)log('Fed '+(i+1)+' / '+frames.length+' frames')
 }
}

// All inputs and filters run on CPU. Two frame workers plus one lookahead
// worker keep x264 inside the budget while the camera renders are running.
async function run(args,input){
 const p=spawn(ff,[...ffBase,...args],{windowsHide:true,stdio:[input?'pipe':'ignore','ignore','pipe']})
 let message=''
 p.stderr.on('data',chunk=>message=(message+chunk).slice(-3000))
 const done=new Promise((resolve,reject)=>{
  p.once('error',reject)
  p.once('close',code=>code===0?resolve():reject(Error('FFmpeg exit '+code+' '+message)))
 })
 if(!input)return done
 const feeding=pipeline(Readable.from(input),p.stdin)
 try{await Promise.all([feeding,done])}
 catch(e){
  p.kill()
  await done.catch(()=>{})
  throw message?Error(message):e
 }
}

async function encode({frames,keys}){
 // A single continuous encode gives every negative frame exactly one
 // presentation timestamp, with no per-shot duration rounding. For full
 // builds, copy the original stereo mix without decoding or re-encoding.
 const mix=test?['-af','atrim=start_sample='+first*2000+':end_sample='+last*2000+',asetpts=PTS-STARTPTS',
                 '-c:a','aac','-b:a','224k','-threads:a','1']:['-c:a','copy']
 const scale='scale='+width+':'+height+':flags=lanczos+accurate_rnd+full_chroma_int'+
             ':in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p,setsar=1'
 await run(['-n','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-threads','1','-i',audio,
  '-map','0:v:0','-map','1:a:0','-map_metadata','-1','-vf',scale,'-vsync','0',
  '-c:v','libx264','-threads:v','2','-preset','medium','-crf',String(crf),'-profile:v','high','-level:v','4.0',
  '-g',String(gop),'-keyint_min','1','-force_key_frames',keys.map(sec).join(','),
  '-x264-params','lookahead-threads=1:open-gop=0:aq-mode=2:aq-strength=0.84',
  '-maxrate','11M','-bufsize','10M','-pix_fmt','yuv420p','-colorspace','bt709',
  '-color_primaries','bt709','-color_trc','bt709','-color_range','tv',...mix,
  '-use_editlist','1','-video_track_timescale','24000','-movflags','+faststart','-f','mp4',pending],pictures(frames))
}

function audit(keys){
 // Inspect the compact index, never the full movie in memory. Validate
 // decode order, presentation order (including B frames) and seek points.
 const fd=fs.openSync(pending,'r+'),length=fs.fstatSync(fd).size
 function read(at,len){
  const buf=Buffer.alloc(len)
  must(fs.readSync(fd,buf,0,len,at)===len,'Short MP4 index read')
  return buf
 }
 function boxes(lo,hi){
  const result=[]
  while(lo<hi){
   const h=read(lo,8),len=h.readUInt32BE(),tag=h.toString('ascii',4,8)
   must(len>=8&&lo+len<=hi,'Corrupt '+tag+' box')
   result.push({tag,start:lo+8,end:lo+len})
   lo+=len
  }
  return result
 }
 function get(parent,tag){
  const child=boxes(parent.start,parent.end).find(b=>b.tag===tag)
  must(child,'Missing '+tag+' box')
  return child
 }
 const u=(box,i)=>read(box.start+i,4).readUInt32BE()
 function timing(box,signed=false){
  if(!box)return Array(n).fill(0)
  const entries=u(box,4),buf=read(box.start+8,entries*8),values=[]
  for(let i=0;i<entries;i++){
   const count=buf.readUInt32BE(i*8),k=signed?buf.readInt32BE(i*8+4):buf.readUInt32BE(i*8+4)
   must(values.length+count<=n,'Invalid sample table')
   for(let j=0;j<count;j++)values.push(k)
  }
  must(values.length===n,'Sample count mismatch')
  return values
 }
 try{
  const root={start:0,end:length},movie=get(root,'moov'),data=get(root,'mdat')
  must(movie.end<=data.start,'Missing fast start')
  const header=get(movie,'mvhd'),clock=u(header,12),ticks=Math.ceil(n*clock/fps)
  const tracks=boxes(movie.start,movie.end).filter(b=>b.tag==='trak').map(box=>{
   const mdia=get(box,'mdia'),head=get(mdia,'mdhd'),table=get(get(mdia,'minf'),'stbl')
   const edit=get(get(box,'edts'),'elst'),stsd=get(table,'stsd')
   must(u(edit,0)===0&&u(edit,4)===1&&Math.abs(u(edit,8)-ticks)<=1,'Unexpected edit list')
   return {track:get(box,'tkhd'),table,scale:u(head,12),duration:u(head,16),count:u(get(table,'stsz'),8),
    delay:u(edit,12),ticks:u(edit,8),codec:read(stsd.start+12,4).toString('ascii')}
  })
  const v=tracks.find(t=>t.codec==='avc1'),a=tracks.find(t=>t.codec==='mp4a')
  must(tracks.length===2&&v&&a,'Expected exactly H.264 video and AAC audio')
  must(v.count===n&&v.scale===24000&&v.duration===n*1000,'Wrong video duration or sample count')
  must(a.scale===48000&&Math.abs(a.duration-a.delay-n*2000)<=1,'Audio samples do not match the edit')
  const stts=timing(get(v.table,'stts'))
  const ctts=boxes(v.table.start,v.table.end).find(b=>b.tag==='ctts')
  const offsets=timing(ctts,ctts&&read(ctts.start,1)[0]===1)
  const timestamps=offsets.map((offset,i)=>i*1000+offset-v.delay)
  must(stts.every(dt=>dt===1000)&&[...timestamps].sort((a,b)=>a-b).every((t,i)=>t===i*1000),
       'A frame is missing, duplicated, or off the 24 fps clock')
  const sync=boxes(v.table.start,v.table.end).find(b=>b.tag==='stss')
  const points=sync?Array.from({length:u(sync,4)},(_,i)=>timestamps[u(sync,8+i*4)-1]/1000):stts.map((_,i)=>i)
  must(keys.every(i=>points.includes(i))&&[...points,n].every((p,i)=>!i||p-points[i-1]<=gop),
       'Missing cut keyframe or excessively long GOP')
  // FFmpeg 2018 counts AAC priming in mvhd/tkhd even when the edit
  // correctly discards it. Only normalize those redundant clock fields.
  function normalize(box,offset,expected){
   const value=u(box,offset)
   if(value===expected)return
   must(Math.abs(value-expected)<=.024*clock,'Unexpected MP4 clock discrepancy')
   const b=Buffer.alloc(4);b.writeUInt32BE(expected)
   must(fs.writeSync(fd,b,0,4,box.start+offset)===4,'Error writing MP4 duration')
  }
  normalize(header,16,ticks)
  for(const x of tracks)normalize(x.track,20,x.ticks)
  log('Verified '+n+' timestamps, '+points.length+' seek points and '+(a.duration-a.delay)+' audio samples')
 }finally{fs.closeSync(fd)}
}

async function main(){
 const reel=scan()
 if(plan)return
 fs.mkdirSync(folder,{recursive:true})
 await encode(reel)
 audit(reel.keys)
 log('Decoding both streams for integrity')
 await run(['-i',pending,'-map','0:v:0','-map','0:a:0','-f','null','-'])
 fs.renameSync(pending,out)
 log('Ready '+out+', '+(fs.statSync(out).size/1e6).toFixed(2)+' MB, '+sec(n)+'s')
}
main().catch(e=>{
 console.error(e.message)
 if(fs.existsSync(pending))console.error('Unpublished test or incomplete encode remains at '+pending)
 process.exitCode=1
})
