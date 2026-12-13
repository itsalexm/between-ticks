// One invitation per shot. The pane has a second stopping point if the
// viewer leaves a long space between the two taps. A quick pair plays through.
const invitation=get('invitation'),cue=get('cue'),promptText=get('prompt'),guide=get('guide')
let active=null,launch=null,hand=null,raf=0,lastPaint=-1,inReply=false
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const coarse=matchMedia('(pointer:coarse)')
const touchMode=()=>coarse.matches||(embedded&&Math.min(roomEl.clientWidth,roomEl.clientHeight)<530)
const live=makeTouch(get('light'))
const lines={
 clock:['Set time','in motion'],socket:['Make','contact'],grid:['Wake','the city'],
 crystal:['Melt','the ice'],dawn:['Open','the iris'],wave:['Tap back','twice']
}
const sign={
 clock:'<path class="direct" d="M4 14A9 9 0 0 1 21.7 10.8M17.5 9l4.7 2.7 1.5-5.2"/><path d="M8 19.7A9 9 0 0 0 21.2 16"/><path d="M13 13L10.5 7.8M13 13l4 1.9"/><circle cx="13" cy="13" r="1"/>',
 socket:'<path d="M8 9V6H5V2H21V6H18V9M11 15V11M15 15V11M9 15H17V21H9ZM13 21V25"/><path class="direct" d="M2 19V10M.1 12.5L2 10l2.2 2.5"/>',
 grid:'<path d="M13 15C12.5 19 11.2 20 7 20.6C11.2 21 12.4 22 13 26C13.6 22 14.8 21 19 20.6C14.8 20 13.6 19 13 15Z" fill="currentColor" stroke="none"/><path class="direct" d="M13 13V2M7 8l6-6 6 6"/>',
 crystal:'<circle cx="13" cy="13" r="6.5"/><circle cx="13" cy="13" r="2.3" fill="currentColor" stroke="none"/><path class="direct" d="M3 14A10 10 0 1 1 7 21"/>',
 dawn:'<path class="direct" d="M10 16 21 5M14 5h7v7"/><path d="M11 9a7 7 0 1 0 6 6"/>',
 wave:'<path class="direct" d="M4 10.5A9.3 9.3 0 0 1 17.8 4M7.5 11a5.5 5.5 0 0 1 8.1-3.5"/><path d="M13.8 17v-5.5a1.8 1.8 0 0 0-3.6 0V19l-2.9-2a1.6 1.6 0 0 0-2 2.4L11 25h9.3l1.4-6.9c.6-2-4-3.6-7.9-4"/>'
}
function currentPrompt(){
 if(!active)return
 const rule=active.rule,second=!!rule.echo
 get("pictogram").innerHTML=sign[rule.id]
 const [a,b]=second?['Once','more']:lines[rule.id]
 const first=document.createElement('span'),last=document.createElement('em')
 first.textContent=a;last.textContent=b
 promptText.replaceChildren(first,' ',last)
 guide.textContent=second?'Tap the glass again':rule.guide
 const label=second?'Tap the glass again':rule.guide
 cue.setAttribute('aria-label',label)
 play.setAttribute('aria-label',label)
 get('announce').textContent=label
 invitation.dataset.act=rule.id
 invitation.dataset.busy='no'
 invitation.dataset.help='no'
}
function stopContact(){
 const old=hand
 hand=null
 if(old?.node?.hasPointerCapture(old.pointer))old.node.releasePointerCapture(old.pointer)
 if(active){
   active.press=false
   // The dial and the plug are mechanical. A partial turn or push stays put.
   if(active.id!=='clock'&&active.id!=='socket')active.target=0
   active.since=now()
   invitation.dataset.busy='no'
   surface.dataset.hover=''
 }
}
function forget(){
 stopContact();endBed()
 active=launch=null;inReply=false;invitation.hidden=true;heldCaption=''
 get('announce').textContent=''
 live.clear();glass.clear()
}
function waitFor(beat){
 if(active||scrub||changing||!started||!interactive)return
 if(!rates.hidden)menu(false)
 hidePeek();tap=null
 wanted=false;movie.pause()
 const t=beat.at/24+.004
 if(Math.abs(t-movie.currentTime)>.002)movie.currentTime=t
 launch=null;live.clear();heldCaption=''
 active={id:beat.id,rule:beat,since:now(),born:now(),progress:0,target:0,press:false,hover:false,help:0,remind:false}
 if(beat.echo)inReply=false
 currentPrompt();showState();holdBed(beat.id);glass.prepare(beat.id)
 invitation.hidden=false
 if(keyboard)cue.focus({preventScroll:true})
 conceal();clock()
}
function position(e){
 const r=stage.getBoundingClientRect()
 return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
}
function relative(x,y){
 const unit=Math.min(view.w,view.h)
 return [(x-.5)*view.w/unit,(y-.5)*view.h/unit]
}
function target(x,y){
 if(x<0||x>1||y<0||y>1||!active)return false
 const [u,v]=relative(x,y)
 const slack=Math.max(touchMode()?.069:.036,23/Math.min(view.w,view.h))
 switch(active.id){
 case 'clock':{
   const a=-.41888+.94248*active.progress
   const dr=.410+.035*active.progress
   const x=dr*Math.sin(a),y=-dr*Math.cos(a)
   const k=Math.max(-.323,Math.min(1.026,((u+.033)*x+(v-.038)*y)/(dr*dr)))
   return Math.hypot(u+.033-k*x,v-.038-k*y)<slack+(k<0?.061:.044)
 }
 case 'socket':{
   const p=active.progress
   // The white tip moves along a line in perspective until it disappears
   // into the port. The blue boot remains a handle all the way to the latch.
   const tip=Math.max(-.187,(.1844-.61*p)/(1+.313*p))
   return Math.abs(u)<slack+(v<tip+.19?.096:.193)&&v>tip-slack-.065&&v<.71+slack
 }
 case 'grid':return Math.abs(u)<slack+.102&&v>-.095-slack&&v<.334+slack
 case 'crystal':return Math.hypot(u,v-.011)<slack+.305
 case 'dawn':return Math.hypot(u,v)<slack+.279
 case 'wave':return true
 }
}
function hoverGesture(e){
 if(!active||hand)return
 const {x,y}=position(e)
 active.hover=target(x,y)
 surface.dataset.hover=active.hover?(['wave','crystal'].includes(active.id)?'action':'drag'):''
}
function hint(){
 if(!active)return
 active.help=now()
 invitation.dataset.help='yes'
}
function beginGesture(e){
 if(!active||!e.isPrimary||e.button>0||hand)return
 e.preventDefault()
 prime();holdBed(active.id)
 const {x,y}=position(e)
 if(!target(x,y)){hint();return}
 const [u,v]=relative(x,y)
 active.press=true;active.since=now()
 hand={pointer:e.pointerId,node:e.currentTarget,x,y,sx:e.clientX,sy:e.clientY,down:now(),travel:0,
   angle:Math.atan2(u+.033,.038-v),radius:Math.hypot(u+.033,.038-v),start:active.progress}
 active.target=active.progress
 invitation.dataset.busy='yes'
 surface.dataset.hover=active.id==='wave'?'action':'grip'
 try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}
}
function continueGesture(e){
 if(!hand||!active||e.pointerId!==hand.pointer)return
 const {x,y}=position(e)
 hand.x=limit(x);hand.y=limit(y)
 const dx=e.clientX-hand.sx,dy=e.clientY-hand.sy,travel=Math.hypot(dx,dy)
 hand.travel=Math.max(hand.travel,travel)
 const s=Math.min(view.w,view.h)
 const r=active.rule,range=r.distance*Math.min(900,s)
 let p=0
 if(r.cue==='wind'){
   const [u,v]=relative(x,y)
   const arc=Math.atan2(u+.033,.038-v)-hand.angle
   const move=Math.atan2(Math.sin(arc),Math.cos(arc))/.942
   const correct=hand.radius>.091&&Math.hypot(u+.033,v-.038)>.056
   const sign=Math.abs(hand.angle)>1.74?-1:1
   p=hand.start+(correct?move:sign*dx/range)
   if(correct&&p<0&&active.target>.8&&Math.abs(move)>2)p=1
 }else if(r.cue==='connect'){
   const v=(hand.sy-stage.getBoundingClientRect().top-view.h/2)/s
   const h=Math.max(-.26,Math.min(.47,v))
   const j=Math.min(.8,Math.max(-.373,h+dy/s))
   // Invert the perspective projection to keep the grasp under the finger.
   p=hand.start+(h-j)/(.557*(1+.513*h)*(1+.513*j))
 }else if(r.cue==='lift')p=hand.start-dy/range
 else if(r.cue==='iris'){
   const [u,v]=relative(x,y)
   const dist=Math.hypot(u,v)
   p=hand.start+Math.max(travel/range,(dist-.065)/.251*Math.min(1,travel/(s*.177)))
 }else return
 active.target=limit(p)
}
function endGesture(e){
 if(!hand||!active||e.pointerId!==hand.pointer)return
 continueGesture(e)
 const mode=active.rule.cue
 if(mode==='thaw')active.target=limit((now()-hand.down)/active.rule.duration)
 if(mode==='reply'?hand.travel<=32:active.target>=(mode==='thaw'?.937:mode==='wind'?.765:mode==='connect'?.619:.718))accept(hand.x,hand.y)
 else{stopContact();hint()}
}
function shortcut(){
 if(!active)return
 if(active.id==='wave'){accept();return}
 if(active.auto)return
 active.autoFrom=active.progress;active.auto=now();active.since=active.auto;active.press=true
 invitation.dataset.busy='yes'
 clock()
}
function accept(x,y){
 if(!active)return
 const when=now(),rule=active.rule
 const {cx,cy}=gestureAnchor(active.id,view.w/view.h,rule.echo)
 if(active.id==='wave'){
   knock(!!rule.echo)
   heldCaption=rule.echo?'[A second tap]':'[A tap on the glass]'
   updateCaption(playhead())
   inReply=!rule.echo
 }
 launch={...active,since:when,x:x??cx,y:y??cy,progress:Math.max(active.target,active.progress)}
 if(!inReply)++nextBeat
 active=null;stopContact();invitation.hidden=true
 ignoreMove=when+.72;hoverBar=false;surface.dataset.hover=''
 get('announce').textContent=''
 endBed();playMovie();conceal();clock()
}
function reply(e){
 if(!inReply)return
 const spot=e?position(e):gestureAnchor('wave',view.w/view.h,true)
 if(e&&(spot.x<0||spot.x>1||spot.y<0||spot.y>1))return
 inReply=false;++nextBeat
 knock(true);heldCaption='[A second tap]';updateCaption(playhead())
 launch={id:'wave',rule:SECOND_KNOCK,since:now(),born:now(),x:spot.x??spot.cx,y:spot.y??spot.cy,progress:1}
 if(!wanted)playMovie()
 ignoreMove=now()+.55;conceal();clock()
}
function lightFrame(t){
 const elapsed=lastPaint>=0?Math.min(.085,t-lastPaint):.04
 if(active&&active.auto){
   const q=limit((t-active.auto)/(motion.matches?.075:.622))
   active.target=active.autoFrom+(1-active.autoFrom)*q*q*(3-2*q)
   if(q>=1)accept()
 }
 if(active?.rule.cue==='thaw'&&hand){
   active.target=limit((t-hand.down)/active.rule.duration)
   if(active.target>=1)accept(hand.x,hand.y)
 }
 if(heldCaption&&launch&&t-launch.since>.659){heldCaption='';updateCaption(playhead())}
 const item=active||launch
 if(!item)return
 const at=launch?Math.max(0,movie.currentTime-launch.rule.at/24):0
 if(launch&&(at>1.013||t-launch.since>2.33||item.id==='wave'&&t-item.since>.883)){
   live.clear();glass.clear();launch=null;return
 }
 if(active&&!hand&&!item.auto&&elapsed<1/31)return
 lastPaint=t
 const {cx,cy}=gestureAnchor(item.id,view.w/view.h,item.rule.echo)
 const since=t-item.since
 let p=item.progress
 if(active){
   const sinceHelp=item.help>0?t-item.help:999
   const idle=t-item.born
   const demo=sinceHelp<1.18?sinceHelp:idle>3.34?(idle-3.34)%6.53:999
   const guide=!motion.matches&&!item.press&&since>.3&&demo<1.08&&!['clock','socket','wave'].includes(item.id)
   let target=guide?.224*Math.sin(2.909*demo)**2:item.target
   item.progress=p+=(target-p)*(1-Math.exp(-elapsed*(item.press?53:17)))
   if(p<.001)p=item.progress=0
 }else if(item.id==='clock'||item.id==='socket'){
   const k=limit(Math.max(since,at)/(item.id==='socket'?.166:.128))
   p+=(1-p)*k*k*(3-2*k)
 }
 const frame={id:item.id,cx,cy,phase:launch?'launch':item.press?'press':'wait',hover:item.hover,
   progress:p,time:t-item.born,since,x:hand?.x??item.x??cx,y:hand?.y??item.y??cy,
   echo:!!item.rule.echo,width:view.w,height:view.h,reduced:motion.matches}
 glass.draw(frame,at)
 live.frame(frame)
}
function handlers(node){
 node.addEventListener('pointermove',continueGesture)
 node.addEventListener('pointerup',endGesture)
 node.addEventListener('pointercancel',stopContact)
 node.addEventListener('lostpointercapture',e=>{if(hand?.pointer===e.pointerId)stopContact()})
 node.addEventListener('contextmenu',e=>e.preventDefault())
}
cue.addEventListener('click',e=>{if(e.detail===0&&active)shortcut()})
