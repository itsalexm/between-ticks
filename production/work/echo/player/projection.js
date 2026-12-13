function project(opt,launch){
'use strict'
const el=id=>document.getElementById(id)
const house=el('house'),stage=el('stage'),movie=el('movie'),film=el('film'),dock=el('dock')
const seek=el('seek'),curtain=el('curtain'),begin=el('begin'),caption=el('caption'),popup=el('popup')
const total=224,fps=24,callAt=206.88,replyAt=210.50
// At the platform and on the stairs the next line begins over the previous shot.
// Land in the breath before it so a chapter jump never cuts into a sentence.
const chapters=[[0,'Through the glass'],[9,'The photograph'],[24.96,'The platform'],[42,'The clock'],[60,'A faster design'],[83.55,'The city'],[101.36,'Winter'],[111.84,'The stranger'],[144,'The past'],[165,'Reflections'],[191,'The last train'],[202.64,'The window']]
const speeds=[[.75,'Slow'],[1,'Normal'],[1.25,'Brisk'],[1.5,'Fast'],[2,'Double']]
const args=new URLSearchParams(location.search)
const match=s=>window.matchMedia(s).matches
const touch=match('(pointer:coarse)')||navigator.maxTouchPoints>1
const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&touch)
const inapp=args.get('inapp')==='x'||/Twitter|Instagram|FBAV|; wv\)|Line\/|\bX(?:Android|iOS)\b/i.test(navigator.userAgent)||/^https?:\/\/(?:(?:www|mobile|m)\.)?(?:t\.co|x\.com|twitter\.com)(?:\/|$)/i.test(document.referrer)||(ios&&!/Safari\//i.test(navigator.userAgent))
const compact=touch||Math.min(innerWidth,innerHeight)<550
const constrained=compact||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||match('(prefers-reduced-motion: reduce)')
const force=args.get('mode')
const preferMovie=opt.host&&(force==='video'||(force!=='webgl'&&(inapp||constrained)))
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const sceneAt=t=>chapters.reduce((k,c,i)=>t>=c[0]?i:k,0)
const view=()=>house.dataset.view
const inShow=()=>view()==='film'
const expanded=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
const active=()=>inShow()&&!movie.paused&&!movie.ended&&!movie.seeking&&!loading&&!dragging&&target===null
const shape={
 play:'<path stroke="none" fill="currentColor" d="M5 4q0-1.5 1.5-.7l13.5 8q1.3.7 0 1.5l-13.5 8Q5 21.6 5 20Z"/>',
 pause:'<path stroke-width="4.3" d="M7 5v14M17 5v14"/>',
 previous:'<path fill="currentColor" stroke="none" d="M19 4v16L7 12z"/><path stroke-width="2.5" d="M5 5v14"/>',
 next:'<path fill="currentColor" stroke="none" d="M5 4v16l12-8z"/><path stroke-width="2.5" d="M19 5v14"/>',
 scenes:'<path d="M9 5h12M9 12h12M9 19h12"/><path d="M3 5h1M3 12h1M3 19h1" stroke-width="3"/>',
 full:'<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
 small:'<path d="M4 9h5V4m6 0v5h5M9 20v-5H4m11 5v-5h5"/>',
 loud:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6"/>',
 rate:'<path d="M3 18a10 10 0 1 1 18 0M12 14l5-6"/><circle cx="12" cy="14" r="1.4"/>',
 cc:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M10 10a2.5 3 0 1 0 0 4m8-4a2.5 3 0 1 0 0 4"/>',
 replay:'<path d="M5 8H1V4m1 4a10 10 0 1 1 .6 10"/>'
}
function button(id,svg,title,label=''){
 const b=el(id)
 if(b.title===title&&b.dataset.label===label)return
 b.title=title;b.dataset.label=label;b.setAttribute('aria-label',title)
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+shape[svg]+'</svg>'+(label?'<span>'+label+'</span>':'')
}
let renderer=null,source='',native=false,tall=false,loading=false,quality=1,dimensions='',generation=0,target=null
let time=0,muted=false,speed=1,cc=true,playingWanted=false,dragging=false,afterDrag=false
let frame=0,frameToken=0,fitToken=0,hideTimer=0,waitTimer=0,timeout=0,seekTimer=0
let chapter=-1,shown='',menu='',lastFrame=-1,lastVideoAt=0,statsStart=0,frames=0,retried=false
const fullscreen=el('full')
fullscreen.hidden=!(house.requestFullscreen||house.webkitRequestFullscreen)||document.fullscreenEnabled===false
movie.playsInline=true
function buttons(){
 const end=view()==='end'
 button('play',end?'replay':playingWanted?'pause':'play',end?'Replay':playingWanted?'Pause':'Play')
 button('sound',muted?'mute':'loud',muted?'Unmute':'Mute')
 button('cc','cc',cc?'Hide captions':'Show captions')
 el('cc').setAttribute('aria-pressed',String(cc))
 button('previous','previous','Previous scene')
 button('next','next','Skip to next scene','Skip')
 el('next').disabled=chapter===chapters.length-1
 button('full',expanded()?'small':'full',expanded()?'Exit fullscreen':'Fullscreen')
 const label=speeds.find(pair=>pair[0]===speed)[1]
 button('rate','rate','Playback speed, '+label,speed===1?'Speed':label)
}
function setView(name){
 house.dataset.view=name
 curtain.hidden=name==='film'
 dock.hidden=name==='front'
 el('verb').textContent=name==='end'?'Replay':'Begin'
 begin.disabled=loading
 if(name!=='film'){closeMenu();caption.hidden=true;el('call').hidden=true}
 buttons()
}
function wake(){
 if(house.classList.contains('idle')&&!dragging){
   seek.value=String(time)
   el('scrub').style.setProperty('--progress',100*time/total+'%')
 }
 clearTimeout(hideTimer);house.classList.remove('idle')
 if(playingWanted&&!loading&&!dragging&&!menu&&inShow()){
   hideTimer=setTimeout(()=>{if(active()&&!menu&&!dragging&&!keyboardFocus())house.classList.add('idle')},2410)
 }
}
function closeMenu(restore=false){
 const old=menu;menu='';popup.hidden=true
 for(const k of ['chapters','speeds'])el(k).hidden=true
 for(const k of ['scenes','rate'])el(k).setAttribute('aria-expanded','false')
 if(restore&&old)el(old==='chapters'?'scenes':'rate').focus({preventScroll:true})
 wake()
}
function positionMenu(){
 if(!menu)return
 let anchor=el(menu==='chapters'?'scenes':'rate').getBoundingClientRect()
 popup.style.left=clamp(anchor.left+anchor.width/2-popup.offsetWidth/2,10,house.clientWidth-popup.offsetWidth-10)+'px'
}
function openMenu(k){
 const was=menu===k
 closeMenu()
 if(was)return
 menu=k
 const target=el(k),owner=el(k==='chapters'?'scenes':'rate')
 owner.setAttribute('aria-expanded','true')
 popup.hidden=false;target.hidden=false
 const selected=k==='chapters'?chapter:speeds.findIndex(r=>r[0]===speed)
 Array.from(target.children).forEach((b,j)=>b.setAttribute('aria-current',String(j===selected)))
 positionMenu()
 const current=target.children[Math.max(0,selected)]
 current.focus({preventScroll:true})
 popup.scrollTop=Math.max(0,current.offsetTop-popup.clientHeight*.5)
 wake()
}
function option(where,text,click){
 const b=document.createElement('button')
 b.type='button';b.textContent=text;b.onclick=click
 el(where).append(b)
}
chapters.forEach(([t,name],i)=>{
 option('chapters',name,()=>{closeMenu(true);go(t)})
 if(i){const mark=document.createElement('i');mark.style.left=100*t/total+'%';el('marks').append(mark)}
})
for(const [value,name] of speeds)option('speeds',name,()=>{
 speed=value;movie.playbackRate=value;buttons();closeMenu(true)
})
// Small sound, separate from the unbroken picture and dialogue clock.
let context=null,sample=null,requestSample=null,oneShot=null
const decode64=text=>{
 const raw=atob(text),bytes=new Uint8Array(raw.length)
 for(let k=0;k<bytes.length;k++)bytes[k]=raw.charCodeAt(k)
 return bytes
}
function unlock(){
 try{
   const C=window.AudioContext||window.webkitAudioContext
   if(!C)return
   if(!context)context=new C()
   if(context.state!=='running')context.resume().catch(()=>{})
   if(!requestSample){
     const bytes=opt.knock.startsWith('data:')?Promise.resolve(decode64(opt.knock.slice(opt.knock.indexOf(',')+1)).buffer):
       fetch(opt.knock).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
     requestSample=bytes.then(b=>new Promise((ok,no)=>context.decodeAudioData(b,ok,no))).then(data=>{sample=data}).catch(()=>{requestSample=null})
   }
 }catch{}
}
function strike(delay=0){
 if(muted||movie.muted||!movie.volume)return
 if(sample&&context&&context.state==='running'){
    const s=context.createBufferSource(),g=context.createGain()
    s.buffer=sample;g.gain.value=.7*movie.volume
    s.connect(g);g.connect(context.destination);s.start(context.currentTime+delay)
    return
 }
 try{
   oneShot=new Audio(opt.knock);oneShot.volume=.7*movie.volume
   oneShot.play().catch(()=>{})
 }catch{}
}
let hits=0,lastHit=-10,tappedAt=-100,lastClock=0
function resetKnocks(){
 hits=0;lastHit=-10;tappedAt=-100
 el('glass').replaceChildren()
}
function pulse(x,y){
 const ring=document.createElement('b')
 ring.style.setProperty('--spin',((hits===1?11:-52)+21*Math.sin(19*x+6*y))+'deg')
 ring.style.left=100*x+'%';ring.style.top=100*y+'%'
 ring.style.setProperty('--span',clamp(Math.min(stage.clientWidth,stage.clientHeight)*.48,112,405)+'px')
 el('glass').append(ring)
 setTimeout(()=>ring.remove(),1100)
}
function knock(t,x=.5,y=.53){
 if(hits>=2)return
 const delay=hits?Math.max(0,.152-(performance.now()-tappedAt)*.001):0
 lastHit=t;tappedAt=performance.now();hits++
 strike(delay);pulse(clamp(x,0,1),clamp(y,0,1))
 promptAt(t)
}
function promptAt(t){
 const on=inShow()&&t>=callAt&&t<210.4&&!dragging&&!loading
 const hide=!on||hits>=2
 if(el('call').hidden!==hide)el('call').hidden=hide
 if(on&&hits<2){
   const instruction=hits?'Once more':'Knock twice'
   if(el('instruction').textContent!==instruction)el('instruction').textContent=instruction
   el('pips').children[0].classList.toggle('lit',hits>0)
 }
}
function tap(e){
 let t=movie.currentTime
 if(!inShow()||loading||dragging||t<callAt||t>=211.42)return false
 if(movie.seeking||target!==null)return true
 if(!playingWanted){
   if(hits>=2||t>=210.4)return false
   beginPlayback()
 }
 if(t<210.4&&hits<2){
    const box=stage.getBoundingClientRect()
    unlock()
    knock(t,e?(e.clientX-box.left)/box.width:.48+hits*.036,e?(e.clientY-box.top)/box.height:.505)
 }
 return true
}
function show(t,allowKnock=false){
 t=clamp(t,0,total);time=t
 const i=sceneAt(t)
 if(i!==chapter){
   chapter=i;button('scenes','scenes','Scenes, '+chapters[i][1],chapters[i][1])
   el('next').disabled=i===chapters.length-1
   seek.setAttribute('aria-valuetext',chapters[i][1])
 }
 if(!house.classList.contains('idle')||dragging){
   if(!dragging)seek.value=String(t)
   el('scrub').style.setProperty('--progress',100*t/total+'%')
 }
 let cue=cc&&inShow()&&opt.cues.find(c=>t>=c[0]&&t<c[1])
 let text=cue?cue[2]:''
 if(text!==shown){
   shown=text;caption.textContent=text
   caption.classList.toggle('child',!!cue&&cue[3]==='child')
 }
 if(caption.hidden!==!text)caption.hidden=!text
 if(lastClock>=callAt&&(t<callAt||(t<replyAt&&t+.24<lastClock)))resetKnocks()
 lastClock=t
 if(allowKnock&&t>=callAt&&t<replyAt-.12&&hits<2&&t>=(hits?209.65:209.25)&&t-lastHit>=.165){
   knock(t,hits?.521:.487,hits?.522:.494)
 }
 promptAt(t)
}

let keysInUse=false
const keyboardFocus=()=>keysInUse&&dock.contains(document.activeElement)
function busy(on,delay=620){
 clearTimeout(waitTimer)
 if(!on){el('busy').hidden=true;clearTimeout(timeout);return}
 if(!el('notice').hidden)return
 waitTimer=setTimeout(()=>{if(el('notice').hidden)el('busy').hidden=false},delay)
 clearTimeout(timeout)
 timeout=setTimeout(()=>{
    if(!el('busy').hidden&&el('notice').hidden&&(loading||playingWanted||movie.seeking||target!==null||(inShow()&&movie.readyState<2)))problem('The film took too long to load. Check your connection and try again.')
 },23500)
}
function stopFrames(){
 cancelAnimationFrame(frame);frame=0
 if(frameToken&&movie.cancelVideoFrameCallback)movie.cancelVideoFrameCallback(frameToken)
 frameToken=0
}
function problem(message){
 generation++;loading=false;playingWanted=false;dragging=false;target=null
 stopFrames();busy(false);movie.pause()
 closeMenu();begin.disabled=false;el('call').hidden=true;caption.hidden=true
 el('notice').hidden=false;el('reason').textContent=message
 el('direct').hidden=!opt.host
 if(opt.host)el('direct').href=tall?opt.tall:opt.wide
 el('retry').focus({preventScroll:true})
 buttons()
}
function recover(){
 if(!el('notice').hidden)return
 if(opt.host&&!retried){
   retried=true
   switchSource(!native,target??time,playingWanted,true)
 }else problem(opt.host?'The film couldn’t load. Check your connection or open the video directly.':'This film needs a browser with WebGL and video playback. Try opening the file in another browser.')
}
function updateSize(){
 if(!renderer||native||loading)return true
 const aspect=tall?9/16:2.1,area=compact?803000:2240000
 const px=clamp(Math.round(Math.min(stage.clientWidth*Math.min(window.devicePixelRatio||1,2),Math.sqrt(area*aspect))*quality),128,2880)
 const key=[px,aspect,compact].join('/')
 if(dimensions===key)return true
 try{renderer.resize(px,aspect,compact);dimensions=key;return true}catch{recover();return false}
}
function paint(t,force=false){
 if(native||loading||!renderer||movie.readyState<2||movie.seeking)return
 // Never run a second optical pass on a duplicate 24 fps frame. Some decoders
 // expose the presentation timestamp rounded down to whole milliseconds.
 const f=clamp(Math.floor(t*fps+.0241),0,total*fps-1)
 if(!force&&f===lastFrame)return
 try{renderer.render(f/fps,movie);lastFrame=f;return true}
 catch{recover()}
}
function watchPerformance(now){
 if(force==='webgl'||native||movie.seeking||document.hidden||dragging)return
 if(!statsStart){statsStart=now;frames=0;return}
 frames++
 // Measure delivered exposures over time. Include very slow GPUs but do not
 // penalize one isolated stall, a background tab, or buffering the next GOP.
 if(now-statsStart<1860||frames<3)return
 const interval=(now-statsStart)/frames
 const goal=1000/Math.min(48,Math.max(12,movie.playbackRate*fps))
 statsStart=0;frames=0
 if(interval<goal*1.38+2.8)return
 if(opt.host&&!retried&&(interval>Math.max(157,goal*3.7)||(quality<=.55&&interval>goal*1.58+3.4))){
    retried=true;switchSource(true,movie.currentTime,playingWanted,true)
 }else if(quality>.55){
    quality=Math.max(.55,quality*(interval>goal*2.18?.62:.77))
    // Resizing clears the canvas. Repaint before yielding to the compositor.
    if(updateSize())paint(movie.currentTime,true)
 }
}
function newFrame(){
 if(native||loading||frameToken||!movie.requestVideoFrameCallback||!playingWanted)return
 const stamp=generation
 frameToken=movie.requestVideoFrameCallback((now,metadata)=>{
   if(stamp!==generation)return
   frameToken=0
   if(!active())return
   lastVideoAt=now
   if(paint(metadata.mediaTime??movie.currentTime))watchPerformance(now)
   if(stamp===generation)newFrame()
 })
}
function clock(now){
 frame=0
 if(loading||dragging||!playingWanted||document.hidden||!inShow())return
 if(active()){
   show(movie.currentTime,true)
   if(!native&&movie.readyState>=2){
      newFrame()
      if(!movie.requestVideoFrameCallback||now-lastVideoAt>235){
        if(paint(movie.currentTime))watchPerformance(now)
      }
   }
 }
 if(!loading&&playingWanted&&!frame)frame=requestAnimationFrame(clock)
}
function startFrames(){
 if(!playingWanted||loading||dragging)return
 newFrame()
 if(!frame)frame=requestAnimationFrame(clock)
}
function fit(){
 const vv=window.visualViewport
 const width=Math.max(1,Math.round(Math.min(innerWidth,vv?.scale===1?vv.width:innerWidth)))
 const height=Math.max(1,Math.round(Math.min(innerHeight,document.documentElement.clientHeight||innerHeight,vv?.scale===1?vv.height:innerHeight)))
 const previous=tall;tall=height>width
 const aspect=tall?9/16:2.1
 const guard=tall&&inapp&&!expanded()?Math.round(clamp((height-1.68*width)*.47,8,76)):0
 const pictureWidth=Math.round(Math.min(width,height*aspect))
 const pictureHeight=Math.round(pictureWidth/aspect)
 const low=(height-pictureHeight)/2
 house.style.width=width+'px';house.style.height=height+'px'
 house.style.setProperty('--viewport',height+'px')
 house.style.setProperty('--guard',guard+'px')
 house.style.setProperty('--base',Math.max(guard+16,low+pictureHeight*(tall?.105:.091))+'px')
 stage.style.width=pictureWidth+'px';stage.style.height=pictureHeight+'px'
 positionMenu()
 if(!el('notice').hidden&&opt.host)el('direct').href=tall?opt.tall:opt.wide
 if(previous!==tall&&source&&native&&el('notice').hidden){
   switchSource(true,dragging?+seek.value:target??time,dragging?afterDrag:playingWanted)
   return
 }
 if(updateSize()&&!native)paint(movie.currentTime,true)
 buttons()
}
function scheduleFit(){cancelAnimationFrame(fitToken);fitToken=requestAnimationFrame(fit)}
// A Blob gives the offline decoder random access to the local reel.
let localReel=''
async function sourceFor(isVideo){
 if(isVideo)return tall?opt.tall:opt.wide
 if(opt.mux)return opt.mux
 if(!localReel){
   const node=el('reel'),raw=node.textContent,parts=[]
   for(let p=0;p<raw.length;p+=1048576){
     // Keep just one decoded array live while assembling a long offline movie.
     parts.push(new Blob([decode64(raw.slice(p,p+1048576))]))
     if(p&&p%12582912===0)await new Promise(done=>setTimeout(done,0))
   }
   localReel=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))
   node.remove()
 }
 return localReel
}
function available(t){
 if(!opt.host||!movie.buffered)return true
 try{
   const ranges=movie.buffered
   for(let i=0;i<ranges.length;i++)if(t>=ranges.start(i)&&t<ranges.end(i))return true
 }catch{}
 return false
}
function correctPosition(){
 if(target==null||movie.readyState<1)return
 const t=target
 try{
   // A scrub can span the entire film in under a second. Move the progress
    // mark immediately, but allow at most one buffered preview seek at a time.
    // Releasing the slider bypasses this gate, committing even an uncached frame.
    if(dragging&&(movie.seeking||!available(t)))return
    if(movie.ended||Math.abs(movie.currentTime-t)>.0001)movie.currentTime=t
   target=null
 }catch{}
}
function loaded(){
 if(loading||!source||!el('notice').hidden)return
 correctPosition()
 if(target!==null||movie.seeking)return
 paint(movie.currentTime,true)
 if(inShow()&&!dragging)show(movie.currentTime)
 if(!inShow()||movie.readyState>=(playingWanted?3:2))busy(false)
}
async function switchSource(asVideo,t,resume,recovery=false){
 const stamp=++generation
 cancelAnimationFrame(seekTimer);afterDrag=false;el('hover').hidden=true
 loading=true;native=asVideo;target=t;playingWanted=resume;dragging=false
 stopFrames();movie.pause();source='';lastVideoAt=lastFrame=-1;dimensions='';statsStart=0
 el('notice').hidden=true;begin.disabled=true
 closeMenu();busy(true,recovery?30:810)
 if(inShow())show(t)
 movie.classList.toggle('plates',!native);film.hidden=native
 house.dataset.mode=native?'video':'webgl'
 try{
   const src=await sourceFor(native)
   if(stamp!==generation)return
   source=src
   // After rotation, fetch a real paused frame even if playback is not resuming.
   movie.preload=inShow()?'auto':'metadata'
   movie.defaultPlaybackRate=speed
   movie.src=src
   movie.muted=muted;movie.playbackRate=speed
   movie.load()
   if(!native&&!renderer){
     const built=await launch()
     if(stamp!==generation)return
     renderer=built
   }
   if(stamp!==generation)return
   loading=false;begin.disabled=false
   if(!updateSize())return
   correctPosition()
   if(!playingWanted){if(!inShow())busy(false);loaded()}
   if(playingWanted&&inShow()&&!document.hidden)beginPlayback()
   else{playingWanted=false;buttons();wake()}
 }catch{if(stamp===generation)recover()}
}
let playID=0,refusals=0
function beginPlayback(){
 if(loading||document.hidden||!el('notice').hidden)return
 const request=++playID,stamp=generation
 unlock()
 if(view()==='end'||time>=total){
   resetKnocks();target=0;show(0)
 }
 if(!inShow())setView('film')
 playingWanted=true;movie.muted=muted;movie.playbackRate=speed
 if('preservesPitch' in movie)movie.preservesPitch=true
 correctPosition()
 buttons();wake();busy(true)
 function refused(e){
    if(stamp!==generation||request!==playID||!playingWanted)return
    if(e?.name==='NotAllowedError'||e?.name==='AbortError'){
      if(e.name==='NotAllowedError'&&++refusals>1){
        problem(opt.host?'Playback is blocked here. Open the video directly or try another browser.':'Playback is blocked here. Try opening the file in another browser.')
        return
      }
      playingWanted=false;busy(false);stopFrames()
      if(time<.05)setView('front')
      buttons();wake();return
    }
    recover()
 }
 try{
   const play=movie.play()
   if(play&&play.then)play.then(()=>{
     if(stamp===generation&&request===playID&&playingWanted){
       busy(false);startFrames()
     }
   }).catch(refused)
 }catch(e){refused(e)}
}
function pause(){
 playID++;playingWanted=false;afterDrag=false
 movie.pause();busy(false);stopFrames();buttons();wake()
}
function toggle(){
 if(loading)return
 if(playingWanted)pause()
 else beginPlayback()
}
function finish(){
 playingWanted=false;target=null;playID++
 movie.pause();stopFrames();busy(false)
 show(total);setView('end');wake()
}
function go(next){
 if(loading||!el('notice').hidden)return
 const t=clamp(next,0,dragging?total-1/fps:total)
 if(t===total){finish();return}
 if(!inShow())setView('film')
 if(t<callAt||t>=replyAt||time>=replyAt||time<callAt||t+.24<time)resetKnocks()
 stopFrames()
 target=t;lastFrame=-1;statsStart=0
 show(t);correctPosition()
 if(!movie.seeking&&target===null)paint(t,true)
 buttons();wake()
 if(playingWanted)startFrames()
}
function jump(by){
 if(by>0&&chapter>=chapters.length-1)return
 const n=by===-1&&time-chapters[chapter][0]>2.6?chapter:chapter+by
 go(chapters[clamp(n,0,chapters.length-1)][0])
}

movie.addEventListener('loadedmetadata',()=>{
 if(!source)return
 movie.playbackRate=speed
 if(!loading)correctPosition()
})
movie.addEventListener('loadeddata',loaded)
movie.addEventListener('canplay',loaded)
movie.addEventListener('playing',()=>{
 if(loading||dragging)return
 if(!playingWanted||document.hidden){pause();return}
 refusals=0;statsStart=0;busy(false);buttons();startFrames();wake()
})
movie.addEventListener('pause',()=>{
 if(movie.paused&&!movie.ended&&!loading&&!dragging&&playingWanted){
   playingWanted=false;stopFrames();busy(false);buttons();wake()
 }
})
movie.addEventListener('ended',()=>{if(!loading&&inShow()&&!dragging&&movie.ended)finish()})
movie.addEventListener('timeupdate',()=>{
 if(active())show(movie.currentTime,true)
})
movie.addEventListener('seeking',()=>{if(!dragging&&inShow())busy(true)})
movie.addEventListener('seeked',()=>{
 if(loading||movie.seeking||!inShow())return
 if(target!==null)correctPosition()
 if(movie.seeking||target!==null||movie.readyState<2)return
 busy(false)
 if(!dragging)show(movie.currentTime)
 paint(movie.currentTime,true);startFrames()
})
movie.addEventListener('waiting',()=>{statsStart=0;if(inShow()&&playingWanted&&!dragging)busy(true)})
movie.addEventListener('error',()=>{if(source&&movie.error)recover()})
movie.addEventListener('progress',()=>{
 try{
   const ranges=movie.buffered
   let end=0
   for(let i=0;i<ranges.length;i++)if(ranges.start(i)<=time+.2)end=ranges.end(i)
   el('loaded').style.width=100*clamp(end/total,0,1)+'%'
 }catch{}
})
film.addEventListener('webglcontextlost',e=>{
 e.preventDefault();renderer=null;dimensions=''
 if(native)return
 if(opt.host){retried=true;switchSource(true,time,playingWanted,true)}
 else problem('Graphics were interrupted. Try again to continue.')
})
film.addEventListener('webglcontextrestored',()=>{
 if(!native&&!opt.host&&!el('notice').hidden)switchSource(false,time,false)
})
function dragStart(){
 if(dragging||loading)return
 dragging=true;afterDrag=playingWanted;playID++;playingWanted=false
 stopFrames();movie.pause();busy(false);wake()
}
function dragEnd(){
 if(!dragging)return
 cancelAnimationFrame(seekTimer)
 // A touch ending outside the slider can generate a click on its parent.
 blockClickUntil=performance.now()+320
 const resume=afterDrag,chosen=+seek.value
 dragging=false;afterDrag=false;el('hover').hidden=true
 go(chosen)
 if(resume&&chosen<total)beginPlayback()
 else wake()
}
function hint(t){
 const tip=el('hover'),rect=seek.getBoundingClientRect()
 tip.textContent=chapters[sceneAt(t)][1];tip.hidden=false
 tip.style.left=clamp(rect.width*t/total-tip.offsetWidth/2,0,Math.max(0,rect.width-tip.offsetWidth))+'px'
}
seek.addEventListener('pointerdown',dragStart)
seek.addEventListener('input',()=>{
 const t=+seek.value
 if(!dragging){go(t);return}
 hint(t);cancelAnimationFrame(seekTimer)
 seekTimer=requestAnimationFrame(()=>go(t))
})
seek.addEventListener('pointermove',e=>{
 if(dragging||e.pointerType!=='mouse')return
 const r=seek.getBoundingClientRect()
 hint(total*clamp((e.clientX-r.left)/r.width,0,1))
})
seek.addEventListener('pointerleave',()=>{if(!dragging)el('hover').hidden=true})
seek.addEventListener('change',dragEnd)
seek.addEventListener('blur',dragEnd)
window.addEventListener('pointerup',dragEnd)
window.addEventListener('pointercancel',dragEnd)
function toggleMute(){
 muted=!muted;movie.muted=muted
 if(muted)oneShot?.pause()
 else unlock()
 buttons();wake()
}
async function toggleFull(){
 try{
   if(expanded())await(document.exitFullscreen?document.exitFullscreen():document.webkitExitFullscreen())
   else if(house.requestFullscreen)await house.requestFullscreen()
   else if(house.webkitRequestFullscreen)house.webkitRequestFullscreen()
 }catch{fullscreen.hidden=true}
 scheduleFit();wake()
}
el('play').onclick=begin.onclick=toggle
el('sound').onclick=toggleMute
el('previous').onclick=()=>jump(-1)
el('next').onclick=()=>jump(1)
el('scenes').onclick=()=>openMenu('chapters')
el('rate').onclick=()=>openMenu('speeds')
el('cc').onclick=()=>{cc=!cc;show(time);buttons();wake()}
fullscreen.onclick=toggleFull
el('retry').onclick=()=>{
 retried=false;refusals=0
 const was=inShow()
 switchSource(native,was?time:0,false,true)
}
el('cover').addEventListener('error',()=>{el('cover').style.opacity=0})
// Treat the window as the button. Never let a knock bubble into a transport action.
let blockClickUntil=0,lastPointer='mouse',hiddenAtTouch=false
house.addEventListener('pointerdown',e=>{
 keysInUse=false;lastPointer=e.pointerType;hiddenAtTouch=house.classList.contains('idle')
 if(!el('notice').hidden)return
 if(menu&&!popup.contains(e.target)&&!el('scenes').contains(e.target)&&!el('rate').contains(e.target)){
    closeMenu()
    if(!dock.contains(e.target)){blockClickUntil=performance.now()+470;return}
 }
 if(!dock.contains(e.target)&&inShow()&&e.button===0&&tap(e)){
   blockClickUntil=performance.now()+510;e.preventDefault()
   return
 }
 if(inShow())wake()
})
house.addEventListener('click',e=>{
 // Updating the glyph can detach the clicked SVG before bubbling reaches the
 // house. The original path still identifies a transport click.
 const route=e.composedPath?.()||[]
 if(route.includes(dock)||route.includes(curtain)||route.includes(el('notice')))return
 if(!inShow()||dock.contains(e.target)||curtain.contains(e.target)||el('notice').contains(e.target)||!el('notice').hidden||loading)return
 if(performance.now()<blockClickUntil||performance.now()-tappedAt<410)return
 if(tap(e))return
 if(lastPointer==='touch'&&hiddenAtTouch&&playingWanted){wake();return}
 toggle()
})
house.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&inShow()&&(time<callAt||time>=replyAt))wake()
},{passive:true})
dock.addEventListener('focusin',wake)
dock.addEventListener('focusout',()=>setTimeout(()=>{
 if(keysInUse&&!dock.contains(document.activeElement)&&menu)closeMenu()
 else wake()
},0))
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||!el('notice').hidden)return
 const k=e.key.toLowerCase()
 if(k==='tab'){keysInUse=true;wake();return}
 if(menu&&k==='escape'){e.preventDefault();closeMenu(true);return}
 if(menu){
   if(['arrowdown','arrowup','home','end'].includes(k)){
     const items=Array.from(el(menu).children),pos=items.indexOf(document.activeElement)
     const to=k==='home'?0:k==='end'?items.length-1:clamp(pos+(k==='arrowup'?-1:1),0,items.length-1)
     keysInUse=true;items[to].focus();e.preventDefault()
   }
   return
 }
 if(k===' '||k==='enter'){
   if(document.activeElement?.tagName==='BUTTON'&&dock.contains(document.activeElement)&&(keysInUse||k==='enter'))return
   if(e.repeat){e.preventDefault();return}
   if(!tap())toggle()
 }else if(k==='k'){if(!e.repeat&&!tap())toggle()}
 else if(!inShow()&&view()!=='end')return
 else if(k==='arrowright')go(time+(e.shiftKey?15:5))
 else if(k==='arrowleft')go(time-(e.shiftKey?15:5))
 else if(k==='home')go(0)
 else if(k==='end')go(total)
 else if(k==='m')toggleMute()
 else if(k==='f')toggleFull()
 else if(k==='c')el('cc').click()
 else if(k==='n')jump(1)
 else if(k==='p')jump(-1)
 else if(k==='r'){go(0);beginPlayback()}
 else return
 e.preventDefault()
})
window.addEventListener('resize',scheduleFit)
window.visualViewport?.addEventListener('resize',scheduleFit)
document.addEventListener('fullscreenchange',scheduleFit)
document.addEventListener('webkitfullscreenchange',scheduleFit)
function hidePage(){
 afterDrag=false
 if(dragging)dragEnd()
 statsStart=0
 if(playingWanted||!movie.paused)pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hidePage()})
window.addEventListener('pagehide',hidePage)
window.addEventListener('pageshow',scheduleFit)
fit();show(0);setView('front')
switchSource(preferMovie,0,false)
}
