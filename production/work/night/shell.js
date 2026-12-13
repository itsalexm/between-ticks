const by=id=>document.getElementById(id)
const opt=window.nightSettings, music=by('music'),video=by('video'),cover=by('cover'),stage=by('stage'),box=by('box')
const board=by('board'),track=by('track'),film=by('film'),caption=by('caption')
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const phone=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<600
const ios=CSS.supports('-webkit-touch-callout','none')&&(phone||navigator.maxTouchPoints>1)
const embedded=opt.guard===true||new URLSearchParams(location.search).get("inapp")==="x"||/^(?:https?:\/\/)(?:www\.)?(?:t\.co|x\.com|twitter\.com)\//i.test(document.referrer)||/Twitter|TwitterAndroid|FBAV|Instagram|; wv\)|Line\//i.test(navigator.userAgent)||(ios&&!/Safari\//i.test(navigator.userAgent))
const sm=(a,b,t)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)}
const shape={
 play:'<path fill="currentColor" stroke="none" d="M5 3L21 12 5 21Z"/>',
 pause:'<path stroke-width="4" d="M7 4v16M17 4v16"/>',
 prev:'<path d="M5 5v14M19 5 8 12l11 7z"/>',
 next:'<path d="M19 5v14M5 5l11 7-11 7z"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1"/>',
 full:'<path d="M3 9V4h6m6 0h6v5m0 6v5h-6M9 20H3v-5"/>',
 exit:'<path d="M3 9h6V4m6 0v5h6m0 6h-6v5m-6 0v-5H3"/>',
 loud:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 speed:'<path d="M4 18a9 9 0 1 1 16 0M12 14l5-6"/><circle cx="12" cy="14" r="1"/>'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+shape[k]+'</svg>'
const rates=[['Slow',.75],['Normal',1],['Brisk',1.25],['Fast',1.5],['Express',2]]
let active=music,ready=false,render=null,tall=false,quality=1,usingVideo=false,changing=false,rate=1,muted=false,pos=0
let started=false,ended=false,lastPart=-1,resume=false,dragging=false,wasPlaying=false,frame=0,pending=0,request=0,last=0,slow=0,prior=0,count=0
let cinema=false,full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement||cinema)
const live=()=>!active.paused&&!active.ended
const setIcon=(id,k,t)=>{let el=by(id);el.innerHTML=icon(k);el.title=t;el.setAttribute('aria-label',t)}
function updateButtons(){
 setIcon('play',live()?'pause':'play',live()?'Pause':'Play')
 setIcon('sound',muted?'mute':'loud',muted?'Enable sound':'Mute sound')
 setIcon('expand',full()?'exit':'full',full()?'Exit full screen':'Full screen')
 by('rate').innerHTML=icon('speed')+(rate===1?'Speed':rates.find(r=>r[1]===rate)[0])
 board.hidden=started&&!ended
 board.disabled=!ready
 if(ready)board.innerHTML=icon('play')+(ended?'Ride again':'Board train')
}
setIcon('back','prev','Previous chapter')
by('fwd').innerHTML=icon('next')+'<span>Skip</span>'
by('list').innerHTML=icon('list')
setIcon('close','close','Close')
for(let [t] of chapters.slice(1)){
 let node=document.createElement('i');node.className='tick';node.style.left=t/2+'%';by('scrub').insertBefore(node,track)
}
function fit(){
 const vv=window.visualViewport
 const w=innerWidth,h=Math.floor(Math.min(innerHeight,document.documentElement.clientHeight||innerHeight,vv?.scale===1?vv.height:innerHeight))
 const old=tall
 tall=h>w
 const guarded=tall&&w<630&&!full()&&!(navigator.standalone||matchMedia('(display-mode: standalone)').matches)&&(embedded||(ios&&h/w>1.96))
 const limit=guarded?Math.min(h,Math.max(.58*h,1.38*w)):h
 box.style.height=h+'px'
 box.style.setProperty('--guard',Math.max(0,h-limit)+'px')
 let videoH=tall?(guarded?Math.min(h,limit+Math.min(w*.25,(h-limit)*.3)):h):Math.min(h,w/2.16)
 stage.style.alignSelf=guarded?'flex-start':'center'
 box.classList.toggle('guarded',guarded)
 stage.style.width=(tall?w:Math.min(w,h*2.16))+'px';stage.style.height=videoH+'px'
 let bottom=tall?Math.max(h*.232,h-limit+(guarded?111:132)):Math.max(h<490?69:103,(h-videoH)/2+videoH*.118)
 box.style.setProperty('--base',bottom+'px')
 board.style.bottom=tall?Math.max(h*.225,h-limit+(guarded?124:137))+'px':Math.max(h<490?91:130,(h-videoH)/2+videoH*.228)+'px'
 if(cover.hidden===false&&(old!==tall||!cover.getAttribute('src')))cover.src=tall?opt.phone:opt.wide
 if(ready&&usingVideo&&old!==tall){choose(true,pos,live());return}
 if(ready&&!usingVideo&&render){
  const aspect=tall?w/videoH:2.16,dpr=Math.min(devicePixelRatio||1,2)
  let target=Math.min(stage.clientWidth*dpr,Math.sqrt((phone||tall?498000:1910000)*aspect))
  render.size(Math.round(target*quality),aspect);render.paint(pos)
 }
 display(pos);updateButtons()
}
function schedule(){cancelAnimationFrame(request);request=requestAnimationFrame(fit)}
window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule)
document.addEventListener('fullscreenchange',schedule)
document.addEventListener('webkitfullscreenchange',schedule)
let idle
function showUI(){
 box.classList.remove('idle');clearTimeout(idle)
 if(live()&&!dragging)idle=setTimeout(()=>{if(live()&&!dragging)box.classList.add('idle')},2450)
}
function part(t){let n=0;for(let i=1;i<chapters.length;i++)if(t>=chapters[i][0])n=i;return n}
function display(t){
 pos=t
 let [s,o]=words(pos,tall)
 if(caption.textContent!==s)caption.textContent=s
 caption.style.opacity=o
 if(!dragging)track.value=pos
 by('played').style.width=pos/2+'%'
 let k=part(t)
 if(k!==lastPart){
  lastPart=k
  by('scene').textContent=chapters[k][1]
  track.setAttribute('aria-valuetext',chapters[k][1])
  by('fwd').disabled=k===chapters.length-1;by('fwd').style.opacity=by('fwd').disabled?'.37':'1'
 }
}
function renderOnce(t){
 display(Math.min(200,Math.max(0,t)))
 if(!usingVideo&&ready)render.paint(pos)
}
function tick(stamp){
 if(!ready||active.paused||dragging||changing)return
 renderOnce(active.currentTime)
 if(!usingVideo){
  let dt=stamp-last
  if(dt>0&&dt<1700){count++;slow+=Math.min(240,dt)}
  last=stamp
  if(count>=36||slow>1750){
   let avg=slow/count;count=slow=0
   if(avg>36&&quality>.53){quality=Math.max(.53,quality*(avg>69?.56:.79));schedule()}
   else if(avg>52&&quality<=.53&&opt.host&&!opt.fixed){choose(true,pos,true);return}
  }
 }
 frame=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(frame);updateButtons();showUI()
 if(live()&&!changing&&!dragging)frame=requestAnimationFrame(tick)
}
async function start(){
 if(!ready||changing)return
 if(ended||pos>=199.95){active.currentTime=0;pos=0;ended=false}
 started=true
 by('err').hidden=true
 active.muted=muted;active.playbackRate=rate
 if('preservesPitch' in active)active.preservesPitch=true
 try{await active.play();sync()}catch(e){
  if(e.name==='AbortError')return
  started=pos>.1;sync()
  if(e.name==='NotAllowedError'){started=false;updateButtons();return}
  if(opt.host&&!usingVideo)choose(true,pos,false)
  else fail('Playback stopped. Tap play to try again.')
 }
}
function toggle(){
 if(!ready||changing)return
 if(live()){active.pause();sync()}else start()
}
function seek(t,andPlay=false){
 if(!ready)return
 t=Math.max(0,Math.min(200,t))
 started=true;ended=t>=200
 if(Math.abs(active.currentTime-t)>.009)active.currentTime=t
 renderOnce(t);updateButtons();showUI()
 if(andPlay&&active.paused&&!ended)start()
}
function jump(d){
 let index=part(pos)
 if(d<0&&pos>chapters[index][0]+2.25)index++
 let k=Math.max(0,Math.min(index+d,chapters.length-1))
 seek(chapters[k][0],true)
}
for(let a of [music,video]){
 a.addEventListener('ended',()=>{if(a===active){ended=true;renderOnce(200);sync()}})
 a.addEventListener('pause',()=>{if(a===active)sync()})
 a.addEventListener('playing',()=>{if(a===active){if(usingVideo)cover.hidden=true;sync()}})
}
function scrubStart(){if(!ready||dragging)return;dragging=true;wasPlaying=live();active.pause();showUI()}
function scrubEnd(){if(!dragging)return;dragging=false;seek(+track.value,wasPlaying);wasPlaying=false}
track.addEventListener('pointerdown',scrubStart)
track.addEventListener('input',()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>seek(+track.value))})
track.addEventListener('change',scrubEnd);track.addEventListener('pointercancel',scrubEnd)
window.addEventListener('pointerup',scrubEnd)
function fail(s){
 by('err').textContent=s;by('err').hidden=false
 if(opt.host){let a=document.createElement('a');a.textContent=' Open the film directly.';a.href=tall?'portrait.mp4':'wide.mp4';by('err').append(a)}
}
function once(el,ok,timeout=18000){
 return new Promise((resolve,reject)=>{
  let timer=setTimeout(()=>finish(false),timeout)
  const done=()=>finish(true),error=()=>finish(false)
  function finish(success){clearTimeout(timer);el.removeEventListener(ok,done);el.removeEventListener('error',error);if(success)resolve();else reject(new Error('Media unavailable'))}
  el.addEventListener(ok,done);el.addEventListener('error',error)
 })
}
async function choose(asVideo,t=0,play=false){
 if(changing)return
 changing=true;ready=false;active.pause();cancelAnimationFrame(frame);by('err').hidden=true
 try{
  usingVideo=asVideo
  active=asVideo?video:music
  if(asVideo){
   video.hidden=false;video.poster=tall?opt.phone:opt.wide
   video.src=tall?'portrait.mp4':'wide.mp4';video.load()
   if(video.readyState<1)await once(video,'loadedmetadata')
  }else{
   if(!music.getAttribute('src'))music.src=opt.sound
   if(!render){
    if(!window.makeFilm&&opt.host){
     let tag=document.createElement('script'),loaded=once(tag,'load')
     tag.src='night.js';document.head.appendChild(tag);await loaded
    }
    let next=window.makeFilm()
    await next.init()
    render=next
   }
   video.hidden=true
  }
  if(t>.02)active.currentTime=t
  active.playbackRate=rate;active.muted=muted
  film.hidden=asVideo
  ready=true;changing=false;pos=t;by('err').hidden=true
  fit();renderOnce(t);cover.hidden=true
  by('engine').textContent=usingVideo?'Switch to live WebGL':'Use video playback'
  by('engine').hidden=!opt.host
  sync()
  if(play)start()
 }catch(e){
  changing=false
  if(!asVideo&&opt.host&&!opt.videoFailed)return choose(true,t,play)
  if(asVideo&&!opt.tried){opt.videoFailed=true;opt.tried=true;return choose(false,t,play)}
  fail('This browser could not start the film. '+(opt.host?'':'Open it in a WebGL browser with hardware acceleration enabled.'))
 }
}
function panel(id){
 const showing=!!id
 if(showing){
  resume=live();active.pause()
  by('dialogtitle').textContent={notes:'Film notes',speeds:'Playback speed',stops:'Chapters'}[id]
  for(let k of ['notes','stops','speeds'])by(k).hidden=id!==k
  for(let [i,b] of Array.from(by('stops').children).entries())b.classList.toggle('on',i===part(pos))
  for(let [i,b] of Array.from(by('speeds').children).entries())b.classList.toggle('on',rate===rates[i][1])
 }
 by('reel').hidden=!showing;by('panel').scrollTop=0
 if(showing)by('close').focus({preventScroll:true})
 else if(resume&&ready)start()
 showUI()
}
function item(where,label,fn){
 let b=document.createElement('button');b.textContent=label;b.onclick=fn;by(where).appendChild(b)
}
for(let [t,title] of chapters)item('stops',title,()=>{resume=false;panel();seek(t,true)})
for(let [title,value] of rates)item('speeds',title,()=>{rate=value;active.playbackRate=rate;updateButtons();panel()})
by('menu').onclick=()=>panel('stops')
by('rate').onclick=()=>panel('speeds')
by('more').onclick=()=>panel('notes')
by('reel').onclick=e=>{if(e.target===by('reel'))panel()}
by('close').onclick=()=>panel()
by('engine').onclick=()=>{let play=resume;resume=false;panel();opt.fixed=true;choose(!usingVideo,pos,play)}
by('back').onclick=()=>jump(-1);by('fwd').onclick=()=>jump(1)
by('play').onclick=board.onclick=stage.onclick=toggle
by('sound').onclick=()=>{muted=!muted;active.muted=muted;updateButtons()}
by('expand').onclick=async()=>{
 try{
  if(cinema){cinema=false;box.classList.remove("cinema");schedule()}
  else if(full()){await(document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen())}
  else if(box.requestFullscreen)await box.requestFullscreen()
  else if(box.webkitRequestFullscreen)box.webkitRequestFullscreen()
  else box.classList.toggle('idle')
 }catch(e){if(!full()){cinema=true;box.classList.add("cinema");schedule()}showUI()}
}
if(!box.requestFullscreen&&!box.webkitRequestFullscreen)by('expand').hidden=true
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live()){active.pause();sync()}})
film.addEventListener('webglcontextlost',e=>{e.preventDefault();render=null;if(!usingVideo){if(opt.host)choose(true,pos,live());else{active.pause();fail('Reconnecting to the graphics processor…')}}})
film.addEventListener('webglcontextrestored',()=>{if(!usingVideo)choose(false,pos,false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&cinema&&by('reel').hidden){by('expand').click();return}
 if(e.key==='Escape'&&!by('reel').hidden){panel();return}
 if(e.altKey||e.metaKey||e.ctrlKey||!by('reel').hidden)return
 let k=e.key.toLowerCase()
 if(k===' '||k==='k')toggle()
 else if(k==='arrowright')seek(pos+5)
 else if(k==='arrowleft')seek(pos-5)
 else if(k==='m')by('sound').click()
 else if(k==='f')by('expand').click()
 else if(k==='n')jump(1)
 else if(k==='p')jump(-1)
 else if(k==='c')panel('stops')
 else if(k==='home')seek(0)
 else return
 e.preventDefault()
})
document.addEventListener('pointermove',showUI,{passive:true})
document.addEventListener('pointerdown',showUI,{passive:true})
fit()
const query=new URLSearchParams(location.search).get('mode')
opt.fixed=query==='webgl'||query==='video'
choose(opt.host&&(query==='video'||(query!=='webgl'&&(embedded||navigator.deviceMemory<=3||reduce))))





