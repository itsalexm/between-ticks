function full(){
 return !!(document.fullscreenElement||document.webkitFullscreenElement||fallbackFull)
}
const nativeFull=Boolean((roomEl.requestFullscreen&&document.fullscreenEnabled)||(roomEl.webkitRequestFullscreen&&document.webkitFullscreenEnabled))
function sizeIcon(){
 setName(expand,full()?(fallbackFull?'Fit image':'Exit full screen'):(nativeFull?'Full screen':'Fill screen'),full()?icon.back:icon.full)
 viewport();sizeStage()
}
async function fullScreen(){
 // Fullscreen the container so the captions and controls remain usable.
 try{
   if(fallbackFull)fallbackFull=false
   else if(full())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
   else if(nativeFull)await (roomEl.requestFullscreen||roomEl.webkitRequestFullscreen).call(roomEl)
   else fallbackFull=true
 }catch{fallbackFull=!full()}
 sizeIcon();reveal(1550)
}
document.addEventListener('fullscreenchange',sizeIcon)
document.addEventListener('webkitfullscreenchange',sizeIcon)
function captions(){
 textOn=!textOn
 if(textOn&&captionFetchFailed)cueSource=loadCaptions()
 cc.setAttribute('aria-pressed',String(textOn))
 updateCaption(movie.currentTime)
 cueSource.then(()=>updateCaption(movie.currentTime))
}
for(let v of [.75,1,1.25,1.5,1.75,2]){
 const b=document.createElement('button')
 b.value=String(v);b.textContent=v+'×'
 b.addEventListener('click',()=>{
  setSpeed(v);menu(false)
  if(keyboard)speed.focus()
 })
 rates.append(b)
}
speed.onclick=()=>{menu(rates.hidden);if(keyboard&&!rates.hidden)rates.querySelector('[aria-pressed=true]')?.focus()}
play.onclick=toggle;speaker.onclick=toggleMute;expand.onclick=fullScreen;cc.onclick=captions
loud.oninput=()=>{volume=Number(loud.value);muted=volume===0;setAudio()}
get('start').onclick=startFilm
get('replay').onclick=startFilm
get('home').onclick=showTitle
function narrationButton(){
 const button=get('narration')
 button.hidden=!hasNarration||cover.classList.contains('again')
 button.setAttribute('aria-pressed',String(narrated))
 button.querySelector('small').textContent=narrated?'On':'Off'
}
narrationButton()
get('narration').onclick=()=>{
 if(!hasNarration||started)return
 narrated=!narrated
 narrationButton()
 cueSource=loadCaptions()
 source(view.aperture,0)
}
bar.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hoverBar=true;reveal()}})
bar.addEventListener('pointerleave',()=>{hoverBar=false;reveal(1540)})
bar.addEventListener('click',e=>{
 if(!get('pace').contains(e.target))menu(false)
 if(!keyboard)e.target.closest('button')?.blur()
 reveal()
})
bar.addEventListener('focusin',()=>{if(keyboard)reveal()})
bar.addEventListener('focusout',()=>{if(keyboard)reveal(1800)})
document.addEventListener('pointerdown',()=>{keyboard=false},true)
let tap=null
surface.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button>0||!started)return
 if(!rates.hidden){menu(false);return}
 if(!fault.hidden)return
 const hidden=roomEl.classList.contains('quiet')
 tap={px:e.clientX,py:e.clientY,id:e.pointerId,expose:e.pointerType!=='mouse'&&hidden&&wanted}
 if(tap.expose){reveal();if(!leanNetwork)warmStrip()}
})
surface.addEventListener('pointerup',e=>{
 const old=tap;tap=null
 if(!old||e.pointerId!==old.id||old.expose||Math.hypot(old.px-e.clientX,old.py-e.clientY)>14)return
 toggle()
})
surface.addEventListener('pointercancel',()=>{tap=null})
surface.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!started)return
 reveal(2300)
})
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return
 keyboard=true
 const k=e.key.toLowerCase(),el=e.target
 if(k==='escape'){
   if(!rates.hidden){menu(false);speed.focus()}
   else if(fallbackFull)fullScreen()
   else if(!started&&cover.classList.contains('again'))showTitle()
   return
 }
 if(!fault.hidden)return
 if(!started){
   if([' ','k','enter'].includes(k)&&!e.repeat){
     if(el.tagName==='BUTTON'&&k!=='k')return
     e.preventDefault();startFilm()
   }
   return
 }
 if(k==='tab'){reveal();return}
 if(!rates.hidden&&(k==='arrowup'||k==='arrowdown')&&get('pace').contains(el)){
   e.preventDefault()
   const choices=Array.from(rates.children)
   const current=Math.max(0,choices.indexOf(el))
   choices[(current+(k==='arrowup'?-1:1)+choices.length)%choices.length].focus()
   return
 }
 if(el.tagName==='BUTTON'&&(k===' '||k==='enter')){
   if(e.repeat)e.preventDefault()
   return
 }
 if(el.tagName==='INPUT'&&['arrowleft','arrowright','arrowup','arrowdown','home','end'].includes(k)){
   if(el!==seek||k==='arrowup'||k==='arrowdown')return
 }
 if(k===' '||k==='k'||k==='enter'){
   if(!e.repeat)toggle()
 }else if(k==='m'){if(!e.repeat)toggleMute();reveal()}
 else if(k==='f'){if(!e.repeat)fullScreen()}
 else if(k==='c'){if(!e.repeat)captions();reveal()}
 else if(k==='arrowleft'||k==='arrowright'||k==='j'||k==='l'){
   jump(playhead()+(['arrowleft','j'].includes(k)?-10:10),wanted)
 }else if(k==='home')jump(0,wanted)
 else if(k==='arrowup'||k==='arrowdown'){
   muted=false;volume=limit(Math.round((volume+(k==='arrowup'?.1:-.1))*10)/10)
   setAudio();reveal()
 }else return
 e.preventDefault()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
   hidePeek()
   if(scrub)stopScrub()
   if(started&&wanted)pauseMovie()
 }else if(started){
   if(changing)guardLoading()
   if(!wanted)reveal()
 }else titleLight()
})
addEventListener('pageshow',()=>{if(started&&!document.hidden){resize();if(changing)guardLoading()}})
window.addEventListener('resize',resize)
window.visualViewport?.addEventListener('resize',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(roomEl)
function titleLight(){
 if(started||cover.classList.contains('again')||motion.matches||document.hidden)return
 const c=get('cinders'),g=c.getContext('2d')
 if(!g||c.frame)return
 const grains=Array.from({length:85},()=>[
  Math.random(),Math.random(),Math.random(),Math.random(),Math.random()
 ])
 let last=-1
 function draw(t){
  c.frame=0
  if(started||document.hidden||motion.matches){g.clearRect(0,0,c.width,c.height);return}
  c.frame=requestAnimationFrame(draw)
  if(t-last<33)return
  last=t
  let w=Math.min(1480,Math.round(roomEl.clientWidth*1.3)),h=Math.round(roomEl.clientHeight*w/Math.max(1,roomEl.clientWidth))
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  g.clearRect(0,0,w,h)
  t*=.001
  g.fillStyle='#ffdeb9'
  for(let [a,b,s,z,u] of grains){
   const d=s*s
   let x=((a+Math.sin(t*.5+u*23)*.013+(u-.58)*.03*t)%1+1)%1
   let y=(b+t*(.011+.079*d)+.003*Math.sin(a+z+3*t))%1
   const r=(.0007+.0013*d+.001*z*z)*Math.min(w,h)
   g.globalAlpha=(.14+.41*z)*(.6+.4*Math.cos(t*(.9+u)+b*19))*Math.min(1,x*20,(1-x)*20,y*18,(1-y)*18)
   g.beginPath();g.ellipse(x*w,y*h,r*.66,r,.72*u-.42,0,Math.PI*2);g.fill()
  }
 }
 c.frame=requestAnimationFrame(draw)
}
try{
 movie.volume=.64
 if(Math.abs(movie.volume-.64)>.05)loud.hidden=true
 movie.volume=1
}catch{loud.hidden=true}
titleLight()
setSpeed(1);setAudio();sizeIcon()
source(mode(),0)
