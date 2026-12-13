// Offline cuts, cadence and picture continuity. Node built-ins + the local FFmpeg.
// node audit/check.cjs [--portrait|--all] [--strict] [--fresh] [--strip 28,46,70]
// node audit/check.cjs --file site/wide.mp4 [--frames 5184] [--strict]
'use strict'
const fs=require('node:fs'), path=require('node:path')
const {createHash}=require('node:crypto')
const {spawn,spawnSync}=require('node:child_process')
const home=__dirname, film=path.resolve(home,'..'), reels=path.join(film,'renders')
const ff=path.resolve(home,'../../../package/ffmpeg.exe')
const fps=24, reelLimits=[0,432,1824,1944,3900,4080,5184]
const args=process.argv.slice(2)
let aspects=['wide'],tag='lucent',strict=false,fresh=false,strip=[],test=false
let input='',frameCount,requestedAspect,mediaTest=false
function oneFile(file){
 if(input||!file||file.startsWith('--'))throw Error('Specify a single MP4 path')
 input=path.resolve(file)
}
while(args.length){
 const k=args.shift()
 if(k==='--wide')aspects=[requestedAspect='wide']
 else if(k==='--portrait')aspects=[requestedAspect='portrait']
 else if(k==='--all'){aspects=['wide','portrait'];requestedAspect='all'}
 else if(k==='--file')oneFile(args.shift())
 else if(k==='--frames')frameCount=Number(args.shift())
 else if(k==='--media-test')mediaTest=true
 else if(k==='--strict')strict=true
 else if(k==='--self-test')test=true
 else if(k==='--fresh')fresh=true
 else if(k==='--tag')tag=args.shift()
 else if(k==='--strip')strip=args.shift().split(',').map(Number)
 else if(!k.startsWith('-'))oneFile(k)
 else throw Error('Unknown option '+k)
}
if(!tag||!/^[A-Za-z0-9_-]+$/.test(tag))throw Error('Invalid tag')
if(input&&requestedAspect==='all')throw Error('Use --file once per film')
if(frameCount!==undefined&&(!input||!Number.isSafeInteger(frameCount)||frameCount<1))
 throw Error('--frames requires --file and a positive expected frame count')
const expected=frameCount??reelLimits.at(-1)
const limits=input?[0,expected]:reelLimits
if(strip.some(t=>!Number.isFinite(t)||t<0||Math.round(t*fps)>=expected))throw Error('Strip time outside expected film')
const names=JSON.parse(fs.readFileSync(path.join(film,'shots.json'),'utf8').replace(/^\uFEFF/,''))
const edits=new Map()
const cutList=fs.readFileSync(path.join(film,'picture.js'),'utf8').match(/const CUTS=(.*)/)?.[1]||''
for(const [,time,name] of cutList.matchAll(/\[([\d.]+),['"]([a-zA-Z]+)['"]\]/g))edits.set(Math.ceil(Number(time)*fps),name)
for(const [name,start] of names)edits.set(Math.round(start*fps),name)
const round=n=>Math.round(n*100000)/100000
const sec=f=>(f/fps).toFixed(3)
const median=a=>a.length?a.sort((x,y)=>x-y)[Math.floor(a.length/2)]:0
const cache=path.join(home,'cache')
const version=1
const common=['-hide_banner','-nostdin','-xerror','-nostats','-threads','2','-filter_threads','1']

// Inspect the video sample table separately from the AAC clock. In particular
// stts lists decoding durations. With B frames only the decoded presentation
// timestamps below establish the order actually displayed by the player.
function inspectFinal(src,wanted){
 const fd=fs.openSync(src,'r')
 const read=(pos,n)=>{
  const buf=Buffer.alloc(n)
  if(fs.readSync(fd,buf,0,n,pos)!==n)throw Error('Short MP4 header')
  return buf
 }
 function* boxes({data,end}){
  for(let pos=data;pos+8<=end;){
   const h=read(pos,8),type=h.toString('ascii',4)
   let size=h.readUInt32BE(0),head=8
   if(size===1){size=Number(read(pos+8,8).readBigUInt64BE());head=16}
   else if(!size)size=end-pos
   if(!Number.isSafeInteger(size)||size<head||pos+size>end)throw Error('Invalid '+type+' box')
   yield {type,data:pos+head,end:pos+size}
   pos+=size
  }
 }
 function child(parent,type,optional=false){
  for(const b of boxes(parent))if(b.type===type)return b
  if(!optional)throw Error('Missing MP4 '+type+' box')
 }
 function head(box,n){
  if(box.end-box.data<n)throw Error('Truncated '+box.type+' box')
  return read(box.data,n)
 }
 function clock(box){
  const v=head(box,1)[0]
  if(v>1)throw Error('Unknown '+box.type+' version')
  const track=box.type==='tkhd',i=(v?20:12)+(track?8:4)
  const h=head(box,i+(v?8:4))
  return {scale:track?null:h.readUInt32BE(i-4),ticks:v?Number(h.readBigUInt64BE(i)):h.readUInt32BE(i)}
 }
 try{
  const moov=child({data:0,end:fs.fstatSync(fd).size},'moov')
  const movie=clock(child(moov,'mvhd')),tracks=[]
  if(!movie.scale)throw Error('Missing movie timescale')
  for(const t of boxes(moov)){
   if(t.type!=='trak')continue
   const mdia=child(t,'mdia')
   const type=head(child(mdia,'hdlr'),12).toString('ascii',8,12)
   if(type!=='vide'&&type!=='soun')continue
   const clockInfo=clock(child(mdia,'mdhd'))
   if(!clockInfo.scale)throw Error('Missing '+type+' timescale')
   const duration=clock(child(t,'tkhd')).ticks/movie.scale
   const stbl=child(child(mdia,'minf'),'stbl')
   const desc=child(stbl,'stsd')
   const format=boxes({...desc,data:desc.data+8}).next().value
   if(!format)throw Error('Missing sample description')
   tracks.push({type,clockInfo,duration,stbl,format})
  }
  const videos=tracks.filter(t=>t.type==='vide')
  if(videos.length!==1)throw Error('Expected one video track, found '+videos.length)
  const {stbl,clockInfo:{scale,ticks},duration,format}=videos[0]
  const dims=head(format,28),width=dims.readUInt16BE(24),height=dims.readUInt16BE(26)
  if(!width||!height)throw Error('Invalid video dimensions')
  const stts=child(stbl,'stts'),entries=head(stts,8).readUInt32BE(4)
  if(!entries||entries>wanted||stts.end-stts.data<8+8*entries)throw Error('Invalid or fragmented video timing table')
  let frames=0
  for(let j=0;j<entries;j++){
   const timing=read(stts.data+8+j*8,8)
   const count=timing.readUInt32BE(0),delta=timing.readUInt32BE(4)
   if(!count||delta*fps!==scale)throw Error('Video cadence '+scale+'/'+delta+' fps at frame '+frames+', expected 24/1')
   frames+=count
  }
  if(frames!==wanted)throw Error('Video has '+frames+' frames, expected '+wanted)
  if(ticks*fps!==wanted*scale)throw Error('Video media duration '+(ticks/scale)+'s, expected '+(wanted/fps)+'s')
  const rounding=1/movie.scale+1e-7
  if(Math.abs(duration-wanted/fps)>rounding)throw Error('Video track duration '+duration+'s, expected '+(wanted/fps)+'s')
  const audio=tracks.filter(t=>t.type==='soun').map(t=>({
   codec:t.format.type,timescale:t.clockInfo.scale,duration:t.duration
  }))
  const warnings=[]
  const compareDuration=(label,actual,padding)=>{
   const drift=Math.abs(actual-wanted/fps)
   const message=label+' duration '+actual+'s, expected '+(wanted/fps)+'s'
   if(drift>rounding+padding)throw Error(message)
   if(drift>rounding)warnings.push(message+' (within one audio packet)')
  }
  for(const a of audio)compareDuration('Audio',a.duration,1024/a.timescale)
  compareDuration('Movie',movie.ticks/movie.scale,Math.max(0,...audio.map(a=>1024/a.timescale)))
  return {width,height,codec:format.type,timescale:scale,ticksPerFrame:scale/fps,
   fps,frames,duration,movieDuration:movie.ticks/movie.scale,
   compositionOffsets:!!child(stbl,'ctts',true),audio,warnings}
 }finally{fs.closeSync(fd)}
}
function finalSource(src,wanted){
 const info=inspectFinal(src,wanted)
 const {width,height}=info
 const file=path.basename(src)
 const hash=createHash('sha256').update(src).digest('hex').slice(0,10)
 const key='final-'+path.parse(file).name.replace(/[^A-Za-z0-9_-]/g,'_').slice(0,52)+'-'+hash
 return {file,key,width,height,src,lo:0,hi:wanted,info}
}

// Never concatenate disjoint passages. Use global frame numbers so an anomaly
// has the same time code whether the other reels have arrived yet or not.
function sources(aspect){
 let found=[]
 for(const file of fs.readdirSync(reels)){
  const m=file.match(/^check-(wide|portrait)-(\d+)x(\d+)-f(\d+)-(\d+)-(.+)\.mp4$/)
  if(!m||m[1]!==aspect||m[6]!==tag)continue
  const [width,height,lo,hi]=m.slice(2,6).map(Number)
  const i=limits.indexOf(lo)
  if(i<0||limits[i+1]!==hi)continue
  found.push({file,width,height,lo,hi,src:path.join(reels,file)})
 }
 found.sort((a,b)=>a.lo-b.lo)
 for(let i=1;i<found.length;i++){
  if(found[i].lo===found[i-1].lo)throw Error('Two exports claim the same range: '+found[i].file)
  if(found[i].width!==found[0].width||found[i].height!==found[0].height)
   throw Error('Mixed resolutions in '+aspect)
 }
 return found
}

function measure(a,n){
 let sum=0,ss=0,dark=0,hot=0
 for(let i=0;i<n;i++){
  let y=a[i];sum+=y;ss+=y*y
  if(y<=19)dark++
  if(y>=232)hot++
 }
 const mean=sum/n
 return {mean:round(mean),sd:round(Math.sqrt(Math.max(0,ss/n-mean*mean))),
  dark:round(dark/n),hot:round(hot/n)}
}
function compare(a,b,n,A,B){
 let sad=0,ssd=0,over=0,tail=0,chroma=0
 for(let i=0;i<n;i++){
  const d=Math.abs(a[i]-b[i])
  sad+=d;ssd+=d*d
  if(d>=4)over++
  if(d>=16)tail++
 }
 for(let i=n;i<a.length;i++)chroma+=Math.abs(a[i]-b[i])
 const rms=Math.sqrt(ssd/n),delta=A.mean-B.mean
 const den=A.sd*B.sd
 const corr=den>.001?(A.sd*A.sd+B.sd*B.sd+delta*delta-rms*rms)/(2*den):0
 return {change:round((sad+.6*chroma)/n),rms:round(rms),delta:round(delta),
  active:round(over/n),large:round(tail/n),corr:round(Math.max(-1,Math.min(1,corr)))}
}
function distance(a,b,n){
 let y=0,c=0
 for(let i=0;i<n;i++)y+=Math.abs(a[i]-b[i])
 for(let i=n;i<a.length;i++)c+=Math.abs(a[i]-b[i])
 return round((y+.6*c)/n)
}

async function decode(piece,W,H){
 const {src,lo,hi,file,width,height}=piece
 const stat=fs.statSync(src)
 const id=[version,W,H,stat.size,stat.mtimeMs].join('-')
 const fileCache=path.join(cache,(piece.key||file)+'.json')
 if(!fresh&&fs.existsSync(fileCache)){
  const data=JSON.parse(fs.readFileSync(fileCache,'utf8'))
  if(data.id===id)return {...data,cached:true}
 }
 const n=W*H,bytes=n*3/2
 // showinfo sees the full-resolution decoded planes, before area reduction.
 // No frame-rate conversion, generated timestamps, or hardware acceleration.
 const proc=spawn(ff,[...common,'-copyts','-i',src,'-map','0:v:0','-an','-sn',
  '-vf','showinfo,scale='+W+':'+H+':flags=area,format=yuv420p','-vsync','0',
  '-threads','1','-c:v','rawvideo','-f','rawvideo','pipe:1'],
  {windowsHide:true,stdio:['ignore','pipe','pipe']})
 const done=new Promise(resolve=>{
  proc.on('error',e=>resolve(e.message))
  proc.on('close',code=>resolve(code===0?'':'FFmpeg exited '+code))
 })
 let log=''
 proc.stderr.on('data',chunk=>{log+=chunk})
 const rows=[],heads=[],tails=[]
 let carry=Buffer.alloc(0),prev,prev2
 for await(const chunk of proc.stdout){
  let data=carry.length?Buffer.concat([carry,chunk]):chunk
  while(data.length>=bytes){
   const block=data.subarray(0,bytes)
   data=data.subarray(bytes)
   const i=rows.length,row={frame:lo+i,...measure(block,n)}
   if(prev)Object.assign(row,compare(block,prev,n,row,rows[i-1]))
   if(prev2)row.two=distance(block,prev2,n)
   if(i<2)heads.push(block.toString('base64'))
   if(i>=hi-lo-2)tails.push(block.toString('base64'))
   rows.push(row);prev2=prev;prev=block
  }
  carry=data
 }
 const error=await done
 if(error)throw Error(error+' '+log.slice(-600))
 const endStat=fs.statSync(src)
 if(stat.size!==endStat.size||stat.mtimeMs!==endStat.mtimeMs)throw Error('File changed during decoding')
 if(carry.length||rows.length!==hi-lo)throw Error('Decoded '+rows.length+', expected '+(hi-lo)+' frames')
 const tb=log.match(/config in time_base: (\d+)\/(\d+), frame_rate: (\d+)\/(\d+)/)
 if(!tb||Number(tb[3])!==fps*Number(tb[4]))throw Error('Unexpected frame rate')
 const num=Number(tb[1]),den=Number(tb[2])
 if(num<=0||den<=0)throw Error('Invalid decoded time base')
 let count=0
 for(const m of log.matchAll(/\] n:\s*(\d+) pts:\s*(-?\d+)[^\n]*? s:(\d+)x(\d+)[^\n]*? checksum:([0-9A-F]+) plane_checksum:\[([^\]]+)\]/g)){
  if(Number(m[1])!==count||Number(m[2])*num*fps!==count*den)throw Error('Irregular timestamp at '+sec(lo+count)+'s')
  if(Number(m[3])!==width||Number(m[4])!==height)throw Error('Unexpected resolution')
  rows[count].checksum=m[5]+'-'+m[6].replace(/\s+/g,'-')
  count++
 }
 if(count!==rows.length)throw Error('Incomplete presentation timestamps: '+count+'/'+rows.length)
 const data={id,rows,heads,tails,decodedTimeBase:tb[1]+'/'+tb[2]}
 fs.mkdirSync(cache,{recursive:true})
 fs.writeFileSync(fileCache,JSON.stringify(data))
 return data
}
function assemble(current,prior,n){
 if(!prior)return
 const [a,b]=current.heads.map(x=>Buffer.from(x,'base64'))
 const [x,y]=prior.tails.map(t=>Buffer.from(t,'base64'))
 const first=current.rows[0],last=prior.rows.at(-1)
 Object.assign(first,compare(a,y,n,first,last))
 first.two=distance(a,x,n);first.join=true
 current.rows[1].two=distance(b,y,n)
}

// Robust local motion estimates keep a fast pan from looking like a hard
// edit. A one-frame excursion is compared to the direct A-to-C distance.
function assess(rows){
 let findings=[],cuts=[],exact=0,unexpected=0
 const got=i=>rows[i]&&rows[i].change!==undefined
 const annotation=i=>edits.get(i)||''
 function report(kind,i,end=i,detail=''){
  findings.push({kind,frame:i,seconds:round(i/fps),endSeconds:round((end+1)/fps),detail})
 }
 function local(i,limit=7){
  const v=[]
  for(let d=1;d<=limit;d++)for(const j of [i-d,i+d])if(got(j)&&!annotation(j))v.push(rows[j].change)
  return median(v)
 }
 for(let i=0;i<rows.length;i++){
  const b=rows[i]
  if(!b||!got(i))continue
  const a=rows[i-1],c=rows[i+1]
  const base=local(i),ratio=b.change/Math.max(.15,base)
  b.baseline=round(base);b.ratio=round(ratio)
  if(b.join||annotation(i))cuts.push({time:round(i/fps),name:annotation(i)||'piece',
    change:b.change,baseline:b.baseline,ratio:b.ratio,correlation:b.corr})
  if(a.checksum===b.checksum){
   exact++
   // Report all repeated frames. Only the authored black interval and the
   // settled clock title may repeat. Check the title's time and tonal range
   // against the reviewed images in the two camera formats.
   const black=i>=200.25*fps&&i<202.1*fps&&b.dark>.9999&&b.sd<.2
   const title=i>=214*fps&&i<216*fps&&b.dark<.06&&
     ((Math.abs(b.mean-54)<1.4&&Math.abs(b.sd-61.3)<1.3)||
      (Math.abs(b.mean-45)<1.4&&Math.abs(b.sd-49.4)<1.3))
   if(!black&&!title)unexpected++
  }
  const connected=c&&got(i+1)
  if(connected){
   const span=c.two
   if((b.change>1.7&&c.change>1.7&&span<.35*Math.min(b.change,c.change)&&Math.max(b.change,c.change)>base*1.53)
     ||(Math.abs(b.delta)>16&&Math.abs(c.delta)>16&&Math.abs(b.delta+c.delta)<.31*Math.abs(b.delta)&&b.change>base*1.8))
    report('one-frame excursion',i,i,'adjacent '+b.change+', '+c.change+', bypass '+span)
   if(!annotation(i)&&!annotation(i+1)&&base>.72&&ratio<.29&&b.change<1.4&&c.change>1.34*base)
    report('held then skipped',i,i+1,'change '+b.change+' -> '+c.change+', median '+b.baseline)
  }
  if(!annotation(i)&&((b.change>5&&ratio>3.4&&b.active>.12)||(b.change>16&&ratio>2.34&&b.corr<.64)
    ||(b.change>36&&b.corr<.46&&ratio>1.56)))
   report('abrupt change',i,i,'change '+b.change+', median '+b.baseline+', r '+b.corr)
  if((annotation(i)||b.join)&&((b.change>34&&b.corr<.55)||(ratio>5.5&&b.change>9)))
   report('prominent edit',i,i,'change '+b.change+', median '+b.baseline+', r '+b.corr)
  if(!annotation(i)&&base>1&&ratio<.22&&b.active<.015&&b.change<.64&&b.corr>.998)
   b.near=true
 }
 function streak(kind,predicate,min,adjust=0){
  let start=-1
  for(let i=0;i<=rows.length;i++){
   if(rows[i]&&predicate(rows[i],i)){
    if(start<0)start=i
   }else if(start>=0){
    if(i-start>=min){
     const first=start+adjust,end=i-1
     report(kind,first,end,(end-first+1)+' frames')
    }
    start=-1
   }
  }
 }
 streak('identical decoded frames',(b,i)=>got(i)&&rows[i-1].checksum===b.checksum,1,-1)
 streak('near duplicate amid motion',b=>b.near,1,-1)
 streak('near-static passage',b=>b.change<.57&&b.active<.004&&b.rms<1.15,11,-1)
 streak('black',b=>b.dark>.998,1)
 streak('white',b=>b.hot>.998,1)
 // Watch for sustained alternating luminance or every-other-frame motion.
 const alternating=[]
 for(let i=0;i<rows.length;i++){
  if(!got(i))continue
  let d=0,m=0,steps=0,opposite=0,reversals=0
  for(let j=i;j<i+10;j++){
   if(!got(j))break
   const b=rows[j]
   const sign=j%2?1:-1
   d+=sign*b.delta;m+=sign*b.change;steps+=b.change
   if(j>i&&b.delta*rows[j-1].delta<0)opposite++
   if(j>i+1&&(b.change-rows[j-1].change)*(rows[j-1].change-rows[j-2].change)<0)reversals++
   if(j===i+9&&((Math.abs(d)>16&&opposite>=8)||(Math.abs(m)>.34*steps&&steps>12&&reversals>=7))){
    const kind=Math.abs(d)>16&&opposite>=8?'alternating brightness':'alternating motion'
    const last=alternating.at(-1)
    if(last&&last.kind===kind&&last.end>=i)last.end=j
    else alternating.push({kind,start:i,end:j})
   }
  }
 }
 for(const x of alternating)report(x.kind,x.start,x.end)
 findings.sort((a,b)=>a.frame-b.frame)
 return {exact,unexpected,findings,cuts}
}
function sheet(aspect,files,time){
 const frame=Math.round(time*fps),W=aspect==='wide'?360:160,H=aspect==='wide'?172:284
 const list=[]
 for(let f=frame-2;f<=frame+2;f++){
  const p=files.find(x=>x.lo<=f&&f<x.hi)
  if(!p){list.push(Buffer.alloc(W*H*3));continue}
  const r=spawnSync(ff,[...common,'-loglevel','error','-ss',((f-p.lo)/fps).toFixed(8),'-i',p.src,
   '-map','0:v:0','-an','-sn','-frames:v','1','-vf','scale='+W+':'+H+':flags=area','-threads','1','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],
   {windowsHide:true})
  if(r.status||r.stdout.length!==W*H*3)throw Error('Review frame '+f+': '+r.stderr)
  list.push(r.stdout)
 }
 const out=path.join(home,(files[0]?.key||aspect+'-'+tag)+'-'+sec(frame)+'.jpg')
 const r=spawnSync(ff,[...common,'-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,
  '-i','pipe:0','-vf','tile=5x1','-frames:v','1','-q:v','2','-threads','1','-y',out],
  {input:Buffer.concat(list),windowsHide:true})
 if(r.status)throw Error(String(r.stderr))
 console.log('Review:',out)
}
async function audit(aspect,single=null){
 const files=single?[single]:sources(aspect)
 if(single){
  const q=single.info
  console.log(single.src,q.width+'x'+q.height,q.codec,q.frames+' frames, '+q.duration+'s, '+
   q.ticksPerFrame+' ticks per frame at '+q.timescale+' Hz, audio: '+
   (q.audio.map(x=>x.codec+' '+x.duration+'s').join(', ')||'none'))
  for(const w of q.warnings)console.warn('Timing note:',w)
 }
 if(strip.length){for(let time of strip)sheet(aspect,files,time);return}
 const W=aspect==='wide'?256:144,H=aspect==='wide'?122:256
 const rows=[],checked=[],missing=[]
 let prior=null
 for(let i=0;i<limits.length-1;i++){
  const lo=limits[i],hi=limits[i+1],p=files.find(x=>x.lo===lo)
  if(!p){
   missing.push([lo/fps,hi/fps])
   prior=null;continue
  }
  try{
   const data=await decode(p,W,H)
   assemble(data,prior,W*H)
   for(let row of data.rows)rows[row.frame]=row
   checked.push({file:p.file,frames:data.rows.length,decodedTimeBase:data.decodedTimeBase})
   prior=data
   console.log(aspect,p.file,data.rows.length+' frames at 24 fps',data.cached?'(cached)':'')
  }catch(e){
   console.error('FAILED',p.file,e.message)
   missing.push([lo/fps,hi/fps]);prior=null;process.exitCode=1
  }
 }
 const total=checked.reduce((a,b)=>a+b.frames,0),result=assess(rows)
 const out=path.join(home,single?.key||aspect+'-'+tag)
 fs.writeFileSync(out+'.json',JSON.stringify({aspect,source:single?.src,media:single?.info,expected,total,missing,checked,...result},null,2))
 const fields=['frame','seconds','mean','sd','dark','hot','change','rms','active','large','delta','corr','two','baseline','ratio','checksum']
 fs.writeFileSync(out+'.csv',[fields.join(','),...rows.filter(Boolean).map(row=>fields.map(k=>k==='seconds'?sec(row.frame):row[k]??'').join(','))].join('\n')+'\n')
 console.log(total+'/'+expected+' frames, '+result.exact+' identical adjacent pairs ('+result.unexpected+' unexpected), '+result.findings.length+' review cues')
 if(missing.length)console.log('Not checked (seconds)',JSON.stringify(missing))
 for(const c of result.cuts)console.log('edit',c.time,c.name,'change',c.change.toFixed(2),'r',c.correlation.toFixed(3))
 for(const f of result.findings.slice(0,60))console.log(f.seconds+'–'+f.endSeconds,f.kind,f.detail)
 console.log('Report:',out+'.json')
 if(strict&&(total!==expected||result.unexpected))process.exitCode=1
}
function selfTest(){
 const assert=require('node:assert/strict')
 const n=64
 function fixture(offset,levels){
  const rows=[]
  const blocks=levels.map(x=>Buffer.concat([Buffer.alloc(n,x),Buffer.alloc(n/2,128)]))
  for(let i=0;i<levels.length;i++){
   const r={frame:i+offset,checksum:String(levels[i]),...measure(blocks[i],n)}
   if(i)Object.assign(r,compare(blocks[i],blocks[i-1],n,r,rows[i+offset-1]))
   if(i>1)r.two=distance(blocks[i],blocks[i-2],n)
   rows[i+offset]=r
  }
  return assess(rows)
 }
 const base=Array.from({length:32},(_,i)=>40+2*i)
 const cue=(s,kind)=>s.findings.some(e=>e.kind===kind)
 assert.equal(fixture(111,base).findings.length,0)
 let still=base.slice();still[12]=still[11]
 let s=fixture(111,still)
 assert.equal(s.unexpected,1)
 assert.ok(cue(s,'held then skipped'))
 let glitch=base.slice();glitch[15]=203
 assert.ok(cue(fixture(111,glitch),'one-frame excursion'))
 assert.ok(cue(fixture(111,base.map((x,i)=>i%2?102:94)),'alternating brightness'))
 s=fixture(111,Array(15).fill(42))
 assert.equal(s.exact,14)
 assert.ok(cue(s,'near-static passage'))
 s=fixture(4809,Array(33).fill(16))
 assert.equal(s.exact,32);assert.equal(s.unexpected,0)
 assert.ok(cue(s,'black'))
 console.log('Passed motion, repeat, skip, single-frame excursion, flicker, hold and expected black checks.')
}
async function testMedia(){
 const assert=require('node:assert/strict')
 const folder=path.join(cache,'fixtures')
 fs.mkdirSync(folder,{recursive:true})
 function fixture(name,size,rate,aac,duration){
  const file=path.join(folder,name+'.mp4')
  const run=spawnSync(ff,[...common,'-loglevel','error','-f','lavfi','-i','testsrc2=size='+size+':rate='+rate,
   ...(aac?['-f','lavfi','-i','sine=frequency=870:sample_rate=48000','-map','1:a:0','-c:a','aac']:[]),
   '-map','0:v:0','-t',String(duration),'-c:v','libx264','-threads','1','-preset','veryfast',
   '-bf',aac?'3':'0','-x264-params','b-adapt=0','-video_track_timescale',aac?'24000':'24',
   '-movflags','+faststart','-y',file],{windowsHide:true})
  if(run.status!==0)throw Error(run.error?.message||String(run.stderr))
  return file
 }
 const plain=fixture('silent master','192x96',24,false,1)
 const phone=fixture('B pictures and AAC','108x192',24,true,1)
 const badRate=fixture('wrong rate','192x96',25,true,1)
 const short=fixture('wrong length','192x96',24,false,.5)
 for(const src of [plain,phone]){
  const p=finalSource(src,24),isPhone=src===phone
  assert.equal(p.info.timescale,isPhone?24000:24)
  assert.equal(p.info.compositionOffsets,isPhone)
  assert.equal(p.info.audio.length,isPhone?1:0)
  assert.equal(p.info.height>p.info.width,isPhone)
  const data=await decode(p,isPhone?108:192,isPhone?192:96)
  assert.equal(data.rows.length,24)
  assert.equal(data.decodedTimeBase,'1/'+p.info.timescale)
 }
 assert.throws(()=>inspectFinal(badRate,25),/cadence/)
 assert.throws(()=>inspectFinal(short,24),/frames/)
 assert.throws(()=>inspectFinal(phone,5184),/frames/)
 console.log('Passed 24 Hz silent master, 24000 Hz AAC and B frames, wrong-rate and wrong-length checks.')
}
;(async()=>{
 if(test)return selfTest()
 if(mediaTest)return testMedia()
 if(input){
  const single=finalSource(input,expected)
  const aspect=single.height>single.width?'portrait':'wide'
  if(requestedAspect&&requestedAspect!==aspect)throw Error('Expected '+requestedAspect+', found '+aspect)
  return audit(aspect,single)
 }
 for(const aspect of aspects)await audit(aspect)
})().catch(e=>{console.error(e.message);process.exitCode=1})
