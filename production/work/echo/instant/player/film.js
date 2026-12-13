const DURATION=216,now=()=>performance.now()*.001,limit=(x,hi=1)=>Math.max(0,Math.min(hi,x))
const roomEl=get('screen'),movie=get('picture'),stage=get('stage'),surface=get('surface')
const cover=get('cover'),bar=get('transport'),seek=get('seek'),play=get('play'),loud=get('loudness')
const cc=get('cc'),speaker=get('speaker'),speed=get('speed'),rates=get('rates'),expand=get('expand')
const spinner=get('still'),fault=get('fault')
const icon={
 play:'<path d="M6.5 4q-.8-.45-.8.6v14.8q0 1.05.8.6L20 12.6q.9-.6 0-1.2Z" fill="currentColor" stroke-width=".8"/>',
 pause:'<path d="M8 5.2v13.6M16 5.2v13.6" stroke-width="3.9" stroke-linecap="square"/>',
 full:'<path d="M3.4 9V4h5M3.4 15v5h5M20.6 9V4h-5m5 11v5h-5"/>',
 back:'<path d="M8.4 4v5h-5m5 11v-5h-5M15.6 4v5h5m-5 11v-5h5"/>',
 speaker:'<path d="M3 9h4l5-4v14l-5-4H3Z"/>',
 muted:'<path d="m16.5 9 5.4 6m0-6-5.4 6"/>',
 wave:'<path d="M15.6 8.8a5.4 5.4 0 0 1 0 6.4M18.6 5.7a9.6 9.6 0 0 1 0 12.6"/>'
}
const ios=/iPhone|iPod|iPad/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const embedded=new URLSearchParams(location.search).get('inapp')==='x'||/Twitter|Instagram|FBAV|; wv\)|Line\/|\bX(?:Android|iOS)\b/i.test(navigator.userAgent)||/^https?:\/\/(?:(?:www|mobile|m)\.)?(?:t\.co|x\.com|twitter\.com)(?:\/|$)/i.test(document.referrer)||(ios&&!/Safari\//i.test(navigator.userAgent))
function viewport(){
 const vv=window.visualViewport
 const w=Math.floor(Math.min(innerWidth,vv?.scale===1?vv.width:innerWidth))
 const h=Math.floor(Math.min(innerHeight,document.documentElement.clientHeight||innerHeight,vv?.scale===1?vv.height:innerHeight))
 if(w<3||h<3)return
 const guard=embedded&&h>w&&(!full()||fallbackFull)?Math.max(10,limit(Math.round((h-1.68*w)*.50),82)):0
 roomEl.style.height=h+'px'
 roomEl.style.width=w+'px'
 roomEl.style.setProperty('--guard',guard+'px')
}
const view={w:0,h:0,aperture:''}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let rate=1,volume=1,muted=false,raf=0
let wanted=false,started=false,changing=false,scrub=false,wasPlaying=false,keyboard=false
let pendingTime=0,serial=0,quietID=0,rotateID=0
let switching=false,hoverBar=false,desired=0,fallbackFull=false
let movieWatch=0,recovery=0
const playhead=()=>scrub?desired:changing?pendingTime:movie.currentTime||0
function mode(){
 return roomEl.clientWidth/Math.max(1,roomEl.clientHeight)<.962?'phone':'wide'
}
function sizeStage(){
 const width=roomEl.clientWidth,height=roomEl.clientHeight,ar=view.aperture==='phone'?9/16:1920/914
 view.w=fallbackFull?Math.min(Math.max(width,height*ar),Math.min(width,height*ar)*1.24):Math.min(width,height*ar)
 stage.style.left=stage.style.right=fallbackFull?'-100%':'0px'
 stage.style.top=stage.style.bottom=fallbackFull?'-100%':'0px'
 view.h=view.w/ar
 stage.style.width=view.w+'px';stage.style.height=view.h+'px'
 roomEl.style.setProperty('--bars',Math.max(0,(height-view.h)/2)+'px')
 roomEl.style.setProperty('--film-width',view.w+'px')
 roomEl.style.setProperty('--film-height',view.h+'px')
 roomEl.dataset.aperture=view.aperture
}
function resize(){
 viewport();sizeStage()
 clearTimeout(rotateID)
 if(mode()!==view.aperture)rotateID=setTimeout(()=>{if(mode()!==view.aperture)source(mode())},210)
}
function setName(btn,label,graphic){
 btn.setAttribute('aria-label',label)
 if(graphic)btn.querySelector('svg').innerHTML=graphic
}
function showState(){
 const isOn=started&&wanted&&!scrub
 roomEl.dataset.state=!started?'cover':isOn?'playing':'paused'
 roomEl.classList.toggle('playing',!!isOn)
 setName(play,isOn?'Pause':'Play',isOn?icon.pause:icon.play)
 if(!isOn&&started)reveal()
}
function conceal(){
 clearTimeout(quietID)
 if(scrub||!rates.hidden||keyboard&&bar.contains(document.activeElement)||!wanted)return
 roomEl.classList.add('quiet')
}
function reveal(ms=2510){
 clearTimeout(quietID);roomEl.classList.remove('quiet')
 quietID=setTimeout(()=>{if(!hoverBar)conceal()},ms)
}
function meter(field,fraction){
 field.style.setProperty('--amount',(limit(fraction)*100).toFixed(3)+'%')
}
function slider(t,force=false){
 if(scrub&&!force)return
 const p=limit(t/DURATION)
 seek.value=p*DURATION
 const total=Math.floor(p*DURATION)
 if(seek.savedSecond!==total){
   seek.savedSecond=total
   seek.setAttribute('aria-valuetext',Math.floor(total/60)+' min '+total%60+' sec of 3 min 36 sec')
 }
 meter(seek,p)
}
function buffer(){
 let edge=0
 try{for(let i=0;i<movie.buffered.length;i++)if(movie.buffered.start(i)<=movie.currentTime+.08)edge=movie.buffered.end(i)}catch{}
 seek.style.setProperty('--buffer',limit(edge/DURATION)*100+'%')
}
function setAudio(){
 const quiet=muted||volume===0
 movie.muted=quiet
 try{movie.volume=volume}catch{}
 loud.value=quiet?0:volume
 meter(loud,Number(loud.value))
 setName(speaker,quiet?'Unmute':'Mute',icon.speaker+(quiet?icon.muted:icon.wave))
}
function toggleMute(){
 if(volume===0){muted=false;volume=1}else muted=!muted
 setAudio()
}
function setSpeed(v){
 movie.defaultPlaybackRate=rate=v
 movie.playbackRate=v
 speed.textContent=String(v)+'×'
 speed.setAttribute('aria-label','Playback speed, '+v+' times')
 for(let b of rates.children)b.setAttribute('aria-pressed',b.value===String(v)?'true':'false')
}
function menu(open){
 if(open)hidePeek()
 rates.hidden=!open;speed.setAttribute('aria-expanded',String(open));reveal()
}
// Pick one matching print. Never inspect the network or switch quality
// in the portable edition, which already contains both camera angles.
const webCopy=!inline&&!localFolder
// Network estimates include the user's internet connection even when the
// bytes are on this machine. Honor an explicit Lite selection locally.
const loopback=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const connectionHint=webCopy&&!loopback?navigator.connection:null
const qualityHint=new URLSearchParams(location.search).get('quality')
const leanNetwork=!!connectionHint&&(connectionHint.saveData||['slow-2g','2g','3g'].includes(connectionHint.effectiveType))
let lightPrint=webCopy&&(qualityHint==='lite'||qualityHint!=='full'&&leanNetwork)
let triedBackup=false,networkWatch=0
function tryBackup(allowFull=false){
 if(!webCopy||triedBackup||lightPrint&&!allowFull||!allowFull&&qualityHint==='full'||!fault.hidden)return false
 const at=playhead()
 triedBackup=true;lightPrint=!lightPrint
 source(view.aperture,at)
 return true
}
function bufferedLater(){
 clearTimeout(networkWatch)
 if(!webCopy||!started||document.hidden||scrub||!wanted||movie.paused)return
 const from=playhead()
 networkWatch=setTimeout(()=>{
  if(started&&wanted&&!document.hidden&&!scrub&&!movie.paused&&movie.readyState<3&&Math.abs(playhead()-from)<.35){
    if(!tryBackup()&&movie.networkState===3)fail('The film could not load. Try again to resume.')
  }
 },6000)
}
function guardLoading(){
 clearTimeout(movieWatch)
 if(!started||!changing)return
 movieWatch=setTimeout(()=>{
   if(changing&&started&&!document.hidden&&!tryBackup())fail('Tap to load the film at the same moment.')
 },11000)
}
function fail(reason){
 hidePeek()
 if(!started)return
 clearTimeout(movieWatch)
 recovery=playhead()
 wanted=false;changing=false;movie.pause()
 get('message').textContent=reason
 fault.hidden=false;spinner.hidden=true
 bar.setAttribute('inert','')
 get('retry').focus({preventScroll:true})
 showState()
}
// Keep the previous photographed frame on screen during an orientation
// change. A blank video element can otherwise flash until the new seek lands.
const continuity=get('continuity')
function saveContinuity(){
 if(movie.readyState<2||!movie.videoWidth||!continuity.hidden)return
 const ratio=Math.min(1,1060/Math.max(movie.videoWidth,movie.videoHeight))
 try{
   continuity.width=Math.ceil(movie.videoWidth*ratio)
   continuity.height=Math.ceil(movie.videoHeight*ratio)
   continuity.getContext('2d').drawImage(movie,0,0,continuity.width,continuity.height)
   continuity.hidden=false
 }catch{}
}
function uncover(){
 if(continuity.hidden||changing||movie.seeking||movie.readyState<2)return
 continuity.hidden=true
 continuity.width=continuity.height=1
}
function source(name,t){
 hidePeek()
 const position=t??(started?playhead():0)
 ++serial;clearTimeout(networkWatch)
 if(scrub){
   stopScrub(false)
 }
 switching=!!view.aperture&&started
 if(switching){
   saveContinuity()
 }
 view.aperture=name
 sizeStage()
 pendingTime=position
 changing=true
 if(started)spinner.hidden=false
 movie.pause()
 try{movie.src=asset(name+(lightPrint?'-lite':'')+(narrated?'-voice':'')+'.mp4')}catch{return fail('Could not open this copy of the film.')}
 movie.defaultPlaybackRate=rate
 setAudio()
 movie.preload=started?'auto':'metadata'
 movie.load()
 guardLoading()
}
movie.addEventListener('loadedmetadata',()=>{
 if(!changing)return
 clearTimeout(movieWatch)
 setAudio();movie.playbackRate=rate
 changing=false
 if(pendingTime>0)movie.currentTime=pendingTime
 if(!wanted&&!pendingTime)switching=false
 if(wanted&&started&&movie.paused)playMovie()
 else if(!wanted)spinner.hidden=true
 if(continuity.hidden||!started)return
 requestAnimationFrame(uncover)
})
movie.addEventListener('error',()=>{
 if(movie.error?.code===1||tryBackup(true))return
 fail(movie.error?.code===2?'The connection was interrupted. Try resuming the film.':'The film could not load. Try a browser that supports MP4 video.')
})
get('retry').onclick=()=>{
 fault.hidden=true;bar.removeAttribute('inert')
 wanted=true
 source(view.aperture,recovery)
 playMovie()
}
let lastUI=0
function clock(){
 if(!raf&&!document.hidden)raf=requestAnimationFrame(watch)
}
const finishCard=get('finishCard')
// Retain the closing still when the playback controls return.
function holdTitle(t){
 const hide=t<214.542
 if(finishCard.hidden!==hide)finishCard.hidden=hide
}
function watch(){
 raf=0
 if(!started||document.hidden)return
 const t=now(),pos=movie.currentTime
 if(!changing&&!scrub){
   if(!movie.seeking)holdTitle(pos)
   if(t-lastUI>.049||!wanted){
     if(!roomEl.classList.contains('quiet'))slider(pos)
     if(textOn)updateCaption(pos)
     lastUI=t
   }
 }
 if(!movie.paused&&wanted)clock()
}
function playMovie(){
 if(scrub||!started||!fault.hidden)return
 if(changing)guardLoading()
 wanted=true;showState()
 let id=++serial
 movie.playbackRate=rate
 let response=movie.play()
 if(response)response.catch(e=>{
  if(id!==serial||!wanted||!started)return
  wanted=false;spinner.hidden=true
  showState()
  if(e.name!=='NotAllowedError'&&e.name!=='AbortError'){
    wanted=true
    if(!tryBackup(true))fail('Playback stopped. Try resuming the film.')
  }
 })
 clock()
}
function pauseMovie(){
 ++serial
 wanted=false;movie.pause();spinner.hidden=true
 slider(playhead());showState()
}
function toggle(){
 if(!started){startFilm();return}
 if(!rates.hidden){menu(false);return}
 if(scrub)return
 if(wanted)pauseMovie()
 else{
   if(!changing&&(movie.ended||movie.currentTime>=DURATION-.05))jump(0,true)
   else playMovie()
   reveal(1370)
 }
}
movie.addEventListener('loadeddata',uncover)
movie.addEventListener('playing',()=>{
 clearTimeout(networkWatch);uncover()
 if(!started||!wanted){movie.pause();return}
 switching=false;spinner.hidden=true
 clock()
})
movie.addEventListener('play',()=>{if(!started)movie.pause()})
movie.addEventListener('waiting',()=>{if(wanted&&!scrub){spinner.hidden=false;bufferedLater()}})
movie.addEventListener('canplay',()=>{uncover();if(!movie.seeking)spinner.hidden=true})
movie.addEventListener('pause',()=>{
 if(!started||scrub||changing||switching||!movie.paused||movie.ended)return
 if(wanted){wanted=false;showState()}
})
movie.addEventListener('progress',buffer)
movie.addEventListener('timeupdate',()=>{
 if(!started||changing||scrub)return
 slider(movie.currentTime)
 if(textOn)updateCaption(movie.currentTime)
})
movie.addEventListener('seeked',()=>{
 spinner.hidden=true
 if(changing)return
 switching=false;buffer();uncover()
 if(wanted)clock()
})
movie.addEventListener('ended',()=>{
 if(scrub||changing||!started)return
 wanted=false;started=false;pendingTime=0
 menu(false);hoverBar=false
 bar.hidden=true;spinner.hidden=true
 hidePeek();holdTitle(DURATION)
 get('announce').textContent='Time is all we have left.'
 updateCaption(-1);showState()
 setCover(true)
})
function setCover(end){
 cover.classList.toggle('again',end)
 cover.hidden=false;cover.removeAttribute('inert')
 get('editions').setAttribute('aria-label',end?'Watch again or return to the title screen':'Watch the film')
 get('start').hidden=end
 get('replay').hidden=get('home').hidden=!end
 get('narration').hidden=end||!hasNarration
 roomEl.dataset.state=end?'finished':'cover'
 requestAnimationFrame(()=>{if(!started)cover.classList.remove('out')})
 if(keyboard)get(end?'replay':'start').focus({preventScroll:true})
 if(!end)titleLight()
}
function showTitle(){
 if(started)return
 get('announce').textContent='Between Ticks'
 setCover(false)
 if(!changing)movie.currentTime=0
 else pendingTime=0
 slider(0);holdTitle(0)
}
function startFilm(){
 if(started)return
 holdTitle(0);get('announce').textContent=''
 started=true;bar.hidden=false
 if(movie.error){source(view.aperture,0)}
 if(changing)guardLoading()
 if(!changing&&(movie.ended||movie.currentTime))movie.currentTime=0
 else pendingTime=0
 cover.setAttribute('inert','')
 cover.classList.add('out')
 setTimeout(()=>{if(started)cover.hidden=true},810)
 if(!keyboard&&document.activeElement?.blur)document.activeElement.blur()
 playMovie();conceal()
}
function jump(seconds,resume){
 const t=limit(seconds,DURATION-.13)
 ++serial
 wanted=false
 if(changing)pendingTime=t
 else movie.currentTime=t
 holdTitle(t);slider(t);updateCaption(t)
 if(resume)playMovie()
 else pauseMovie()
 reveal(1360)
}
function startScrub(){
 if(scrub||!started)return
 wasPlaying=wanted
 scrub=true
 desired=changing?pendingTime:movie.currentTime
 ++serial;wanted=false
 movie.pause()
 spinner.hidden=true
 reveal()
}
function stopScrub(commit=true){
 hidePeek()
 if(!scrub)return
 scrub=false
 if(commit)jump(desired,wasPlaying)
 else{wanted=wasPlaying;showState()}
}
// Show an angle-matched contact print while scrubbing. No network video
// seeks are made in a drag until the viewer settles on one image.
const printBox=get('peek'),printCtx=printBox.getContext('2d',{alpha:false})
let atlas=null,stripView='',peekAt=-1,peekX=0,fadePeek=0,peekTile=-1
function hidePeek(){
 clearTimeout(fadePeek)
 peekAt=-1;printBox.hidden=true
 roomEl.classList.remove('skimming')
}
function drawPeek(){
 if(peekAt<0||!printCtx||!started||!atlas?.naturalWidth||stripView!==view.aperture)return
 const frame=Math.floor(limit(peekAt,DURATION-.01))
 if(peekTile!==frame){
   const w=atlas.naturalWidth/12,h=atlas.naturalHeight/18
   if(printBox.width!==w||printBox.height!==h){printBox.width=w;printBox.height=h}
   printCtx.drawImage(atlas,(frame%12)*w,Math.floor(frame/12)*h,w,h,0,0,w,h)
   peekTile=frame
 }
 printBox.hidden=false
 const rail=seek.getBoundingClientRect(),half=printBox.offsetWidth*.5
 const x=Math.min(rail.width-half,Math.max(half,peekX))
 printBox.style.transform='translateX('+Math.round(x-half)+'px)'
 roomEl.classList.add('skimming')
}
function warmStrip(){
 if(!printCtx||!view.aperture||stripView===view.aperture)return
 stripView=view.aperture;peekTile=-1
 const img=new Image()
 atlas=img
 img.decoding='async'
 img.onload=()=>{if(img===atlas)drawPeek()}
 img.onerror=()=>{if(img===atlas){hidePeek();stripView=''}}
 try{img.src=asset('strip-'+stripView+'.jpg')}catch{atlas=null}
}
function followSeek(e){
 if(!started||changing||!fault.hidden||!rates.hidden)return
 const drag=scrub&&e.pointerType!=='mouse'
 if(!scrub&&e.pointerType!=='mouse')return
 const rect=seek.getBoundingClientRect()
 peekX=e.clientX-rect.left
 peekAt=limit((peekX-5.5)/Math.max(1,rect.width-11))*DURATION
 printBox.classList.toggle('raised',drag)
 clearTimeout(fadePeek)
 if(!scrub)fadePeek=setTimeout(hidePeek,2150)
 warmStrip();drawPeek()
}
seek.addEventListener('pointermove',followSeek)
seek.addEventListener('pointerenter',followSeek)
seek.addEventListener('pointerleave',()=>{if(!scrub)hidePeek()})
seek.addEventListener('blur',hidePeek)
window.addEventListener('blur',hidePeek)
seek.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){startScrub();followSeek(e)}})
seek.addEventListener('input',()=>{
 const resume=wanted
 const v=Number(seek.value)
 if(!scrub){jump(v,resume);return}
 desired=v;slider(desired,true)
 updateCaption(desired)
 if(peekAt>=0){peekAt=desired;drawPeek()}
 if(!webCopy&&!changing&&!movie.seeking)movie.currentTime=Math.min(desired,DURATION-.13)
})
seek.addEventListener('change',()=>stopScrub())
seek.addEventListener('blur',()=>stopScrub())
window.addEventListener('pointerup',()=>{if(scrub)setTimeout(()=>stopScrub(),0)})
window.addEventListener('pointercancel',()=>stopScrub())
