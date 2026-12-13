function frameURL(t,draft=true){
 let a=plateAt(t)
 if(!a)return null
 let [name,start,end]=a
 return '/site/source/'+name+'/'+min(round((end-start)*24),1+floor((t-start)*24+.001))+'.jpg'+(draft?'?draft':'')
}
async function developSource(t,draft=true){
 let url=frameURL(t,draft)
 if(!url)return null
 try{return await bitmap(url)}catch{throw Error('No camera source available at '+url)}
}
async function inspectFilm(){
 let p=new URLSearchParams(location.search),ts=(p.get('t')||'42').split(',').map(Number)
 if(p.has('export'))return exportCut(p)
 let target=$('samples'),status=$('report')
 ratio=+(p.get('a')||(p.has('phone')?9/16:2.1))
 small=p.has('phone')
 await develop()
 let cols=+(p.get('cols')||(ratio<1?ts.length:ts.length>1?2:1))
 let rows=Math.ceil(ts.length/cols)
 let w=+p.get('w')||(small?600:ts.length>1?924:1540)
 resize(w)
 target.style.gridTemplateColumns='repeat('+cols+',1fr)'
 let saved=p.get('save'),n=0
 for(let t of ts){
  if(!p.has('force')&&plateAt(t)){let pic=await developSource(t,!p.has('exact'));expose(pic,round(24*t))}
  photograph(t,p.get('force'))
  let c=paint(W,H);c.drawImage(screenGL,0,0)
  c.canvas.style.maxHeight=(100/rows)+'vh';target.appendChild(c.canvas)
  if(saved){
   let b=await new Promise(r=>c.canvas.toBlob(r,'image/jpeg',.957))
   let a=await fetch('/still?name='+saved+'-'+String(t).replace('.','_'),{method:'POST',body:b})
   if(!a.ok)throw Error('could not write frame '+t)
  }
  let e=gl.getError();if(e)throw Error('GL '+e+' at '+t)
  status.textContent='Frame '+(++n)+' of '+ts.length
 }
 status.textContent='Developed '+n
}
inspectFilm().catch(e=>{$('report').textContent='ERROR '+e+'\n'+String(e.stack).slice(0,850)})

// Export from the same camera and grade as playback. The portrait master uses
// the full WebGL detail budget, with only its aperture changed.
async function exportCut(p){
 const status=$('report'),target=$('samples'),portrait=p.has('phone')||p.get('export')==='portrait'
 const fps=24,total=DURATION*fps
 const test=p.has('test')||p.get('export')==='test'
 const timed=test||p.has('from')||p.has('duration')||p.has('end')||p.has('frames')
 const start=round(fps*Number(p.get('from')??(test?p.get('t'):0)))
 const end=p.has('frames')?start+Number(p.get('frames')):
  p.has('end')?round(fps*Number(p.get('end'))):
  p.has('duration')?start+round(fps*Number(p.get('duration'))):
  timed?min(start+fps*2,total):total
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>total)
  throw Error('Expected a nonempty range within this film')
 ratio=portrait?9/16:2.1
 small=false
 const width=Number(p.get('w')??(portrait?1080:1920))
 if(!Number.isFinite(width)||width<64||width>4096||width/ratio>4096.5)
  throw Error('Output dimensions out of range')
 status.textContent='Preparing camera and textures'
 await develop()
 resize(width)
 if(gl.drawingBufferWidth!==W||gl.drawingBufferHeight!==H)throw Error('WebGL output resolution unavailable')
 let c=paint(W,H)
 target.replaceChildren(c.canvas)
 const bytes=new TextEncoder().encode(Array.from(document.scripts,s=>s.textContent).join('\n'))
 const digest=await crypto.subtle.digest('SHA-256',bytes)
 const revision=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
 const cuts=[start]
 let before=''
 for(let f=start;f<end;f++){
  let t=f/fps,take=plateAt(t),shot=take?'plate/'+take[0]:which(t)
  if((before&&shot!==before)||f-cuts.at(-1)>=fps*12)cuts.push(f)
  before=shot
 }
 cuts.push(end)
 let credentials='',closed=false
 async function post(op,body){
  let res=await fetch('/encode?op='+op+credentials,{method:'POST',body,cache:'no-store'})
  let data=await res.json()
  if(!res.ok)throw Error(data.error||'Encoder returned '+res.status)
  return data
 }
 function stop(){
  if(!closed&&credentials)navigator.sendBeacon('/encode?op=abort'+credentials)
 }
 let job=await post('start',JSON.stringify({w:W,h:H,start,end,portrait,cuts,revision,
  tag:p.get('tag')||'',replace:p.has('replace')}))
 credentials='&job='+job.job+'&key='+job.key
 window.addEventListener('pagehide',stop,{once:true})
 const startTime=performance.now()
 function progress(){
  let rate=job.received*1000/max(1,performance.now()-startTime)
  let done=job.next-start
  status.textContent=job.job+'\n'+done+' / '+(end-start)+' frames, '+job.partsDone+' / '+job.partsTotal+' sections'+
   (job.reused?'\n'+job.reused+' frames recovered':'')+
   (job.received?'\n'+rate.toFixed(1)+' fps':'')
 }
 try{
  progress()
  while(job.next<end){
   let i=job.next,t=i/fps
   if(plateAt(t)){
    let img=await developSource(t,false)
    try{expose(img,i)}
    finally{img.removeAttribute('src')}
   }
   photograph(t)
   let e=gl.getError()
   if(e||gl.isContextLost())throw Error('WebGL error '+e+' at frame '+i)
   // Capture synchronously while the default framebuffer is still valid.
   c.drawImage(screenGL,0,0)
   let jpeg=await new Promise(done=>c.canvas.toBlob(done,'image/jpeg',.985))
   if(!jpeg||jpeg.type!=='image/jpeg')throw Error('JPEG failed at frame '+i)
   let next
   for(let n=0;;n++){
    try{next=await post('frame&frame='+i,jpeg);break}
    catch(e){if(n===2||!(e instanceof TypeError))throw e}
   }
   if(next.next<=i||next.next>end)throw Error('Unexpected encoder cursor after frame '+i)
   job=next
   progress()
  }
  status.textContent='Joining and checking '+job.job
  job=await post('finish')
  if(job.state!=='complete')throw Error('Encoder did not finish')
  closed=true
  let a=document.createElement('a')
  a.href='/site/render/'+job.job+'.mp4'
  a.style.color='#ffe0ac'
  a.textContent=job.output
  status.textContent='Complete · '+(end-start)+' frames · '+W+' × '+H+'\n'
  status.append(a)
 }catch(e){
  try{await post('abort&reason='+encodeURIComponent(String(e.message||e).slice(0,320)))}catch{}
  throw Error(job.job+' stopped at frame '+job.next+'. Reopen this URL to resume. '+e.message)
 }finally{
  closed=true
  window.removeEventListener('pagehide',stop)
 }
}

