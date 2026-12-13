const wall=get('wall'),tray=get('tray'),members=BEATS.slice()
let selected=null,quietTitles=false,direct=roomEl.dataset.direct
const updateLook=v=>{
  quietTitles=v
  roomEl.dataset.look=v?'quiet':'type'
  get('printLook').setAttribute('aria-pressed',String(!v))
  get('smallLook').setAttribute('aria-pressed',String(v))
}
function resetReview(){
  ++serial;clearTimeout(waitTimer);menu(false)
  wanted=started=false;changing=false;switching=false
  movie.pause();forget()
  cover.hidden=true;spinner.hidden=true;fault.hidden=true;bar.hidden=true
  continuity.hidden=true;hoverBar=false;tap=null;tray.hidden=true
  hidePeek()
  roomEl.classList.remove('playing')
  roomEl.dataset.state='cover'
  updateCaption(-1)
}
function indexReview(){
 resetReview()
 wall.hidden=false
 if(selected)wall.querySelector('[data-id="'+selected+'"]')?.focus({preventScroll:true})
}
function tryOne(id,lead=true){
 resetReview()
 const member=members.find(x=>x.id===id)
 if(!member)return indexReview()
 selected=id
 DURATION=id==='clock'?12.25:6.25;seek.max=String(DURATION)
 BEATS.splice(0,BEATS.length,{...member,at:60})
 SECOND_KNOCK.at=86
 wall.hidden=true;tray.hidden=false;cover.hidden=true;bar.hidden=true
 interactive=true;nextBeat=0;pendingTime=0
 if(lead)prime()
 source(mode(),0)
 started=true;roomEl.dataset.edition='interactive'
 if(lead){playMovie();conceal()}
 else{wanted=false;pendingTime=2.504;spinner.hidden=false}
}
movie.addEventListener('seeked',()=>{
 if(started&&!active&&!wanted&&!changing&&Math.abs(movie.currentTime-2.504)<.039){
   spinner.hidden=true;waitFor(BEATS[0])
 }
})
movie.addEventListener('ended',()=>{if(started)tryOne(selected,false)})
get('printLook').onclick=()=>updateLook(false)
get('smallLook').onclick=()=>updateLook(true)
get('againShot').onclick=()=>tryOne(selected)
get('backToWall').onclick=()=>indexReview()
get('audible').onclick=()=>{
 prime();toggleMute();get('audible').setAttribute('aria-label',muted?'Unmute':'Mute')
 get('audible').querySelector('svg').innerHTML=icon.speaker+(muted?icon.muted:icon.wave)
}
for(const btn of wall.querySelectorAll('[data-id]'))btn.onclick=()=>tryOne(btn.dataset.id)
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&started&&!direct){e.preventDefault();indexReview()}
},true)
updateLook(false)
if(direct){get('backToWall').hidden=true;tryOne(direct,false)}
else indexReview()
