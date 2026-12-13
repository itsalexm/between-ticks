'use strict'
const $=s=>document.getElementById(s), view=$('view'), g=view.getContext('2d')
const still=$('still'), roll=$('roll'), variants=$('variants'), scenes=$('scenes')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const scenesData=[
 ['Clock',['Sweep','Drag the red tip clockwise.'],['Counterweight','Pull the red loop left, then let go.']],
 ['Pulse',['Spark','Tap the light at the center.'],['Focus','Draw the blue spark into the center.']],
 ['Circuit',['Climb','Draw upward from the ember.'],['Split','Pull the ember toward either edge.']],
 ['Crystal',['Thaw','Hold the crystal until its center melts.']],
 ['Iris',['Aperture','Pull the pin of light out to the rim.']],
 ['Window',['Echo','Tap the star on her mitten twice.']]
]
const images=atlas.map(s=>{const img=new Image();img.src=s;return img})
const {sin,cos,hypot,PI,atan2,min,max,abs,exp}=Math, TAU=PI*2
const clamp=x=>max(0,min(x,1)), easing=x=>clamp(x)**2*(3-2*clamp(x))
const amber='#ffc780', blue='#9cddff', pearl='#fff8e0', red='#b83620'
const origin=[0,0],tip=[.146,-.362], pivot=[-.0325,.038], loop=[-.086,.160], spark=[-.127,-.133], ember=[0,.087], star=[.221,.211]
let idx=-1,choice=0,drag=null,p=0,effect=0,videoStarted=false,first=null,echo=null,begin=0,phase=0,miss=0,preview=0
let width,height,u=1,dpr=1,t=0,last=0,hover=false,fade=1
let fork=[.29,-.125],offset=0
const now=()=>performance.now()/1000
const anchor=()=>[choice?loop:tip,choice?spark:origin,ember,origin,origin,star][idx]
function resize(){
 const rect=view.getBoundingClientRect()
 width=rect.width;height=rect.height;u=max(height,width*914/1920)
 dpr=min(2,2300/max(width,height))
 view.width=Math.round(width*dpr);view.height=Math.round(height*dpr)
}
function clearHand(){
 if(drag&&view.hasPointerCapture(drag.id))view.releasePointerCapture(drag.id)
 drag=null
}
function reset(){
 clearHand();p=effect=begin=miss=preview=offset=0;first=echo=null;videoStarted=false
 fork=[.29,-.125];hover=false
 roll.pause();roll.style.opacity=0
 if(roll.readyState>0)roll.currentTime=0
 view.style.cursor='default'
 $('feedback').textContent=''
}
function choose(n,k=0){
 reset()
 if(n!==idx){
  still.src=shots[n][0];roll.muted=true;roll.src=shots[n][1];roll.load()
  variants.replaceChildren()
  if(scenesData[n].length>2)scenesData[n].slice(1).forEach(([name],i)=>{
   const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(n,i);variants.appendChild(b)
  })
 }
 idx=n;choice=k
 const idea=scenesData[n][k+1]
 document.querySelectorAll('#scenes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 Array.from(variants.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
 $('hint').textContent=idea[1]
 view.setAttribute('aria-label',scenesData[n][0]+'. '+idea[1]+' Press Space or Enter to preview.')
}
for(const [n,[name]] of scenesData.entries()){
 const b=document.createElement('button'),img=document.createElement('img')
 img.alt='';img.draggable=false;img.src=shots[n][0];b.append(img,name);b.onclick=()=>choose(n)
 scenes.appendChild(b)
}
$('reset').onclick=reset
function point(e){
 const b=view.getBoundingClientRect()
 return [(e.clientX-b.left-b.width/2)/u,(e.clientY-b.top-b.height/2)/u]
}
function dist(a,b){return hypot(a[0]-b[0],a[1]-b[1])}
function hit(q){
 const tol=max(.044,26/u)
 if(idx===2)return abs(q[0])<=max(.082,tol)&&q[1]>=-.027&&q[1]<=.312
 if(idx===0&&!choice){
  const [x,y]=q, a=clamp(((x-pivot[0])*.179-(y-pivot[1])*.400)/.192)
  return a>.21&&dist(q,[pivot[0]+.179*a,pivot[1]-.400*a])<tol+.014
 }
 return dist(q,anchor())<=max(tol,[.069,choice?.067:.105,.08,.174,.084,.078][idx])
}
function finish(){
 if(begin)return
 begin=now();clearHand();p=1;preview=0
 view.style.cursor='default';roll.muted=true
 // The first twelve frames of the chip are controlled by hand. The same
 // photographed frame starts the moving shot when the gesture is released.
 offset=idx===2?.5:0
 if(offset)try{roll.currentTime=offset}catch{offset=0}
 const play=roll.play()
 if(play)play.catch(()=>{})
 $('feedback').textContent='Motion preview playing.'
}
function tapStar(){
 if(first){echo=now();finish()}
 else{first=now();clearHand();$('feedback').textContent='Tap once more.'}
}
function move(e){
 const q=point(e)
 if(!drag){
  hover=hit(q)
  view.style.cursor=begin?'default':hover?(idx===5||idx===3||idx===1&&!choice?'pointer':'grab'):'default'
  return
 }
 if(e.pointerId!==drag.id)return
 const dx=q[0]-drag.q[0],dy=q[1]-drag.q[1]
 drag.pos=q
 if(idx===0){
  const vx=drag.q[0]-pivot[0],vy=drag.q[1]-pivot[1]
  p=choice?clamp((-dx-.32*dy)/.102):clamp(atan2(vx*dy-vy*dx,vx*(vx+dx)+vy*(vy+dy))/.095)
 }else if(idx===1)p=choice?clamp(1-dist(q,origin)/dist(drag.q,origin)):clamp(1-dist(q,origin)/.15)
 else if(idx===2){
  if(choice){
   const span=hypot(dx,max(0,-dy)*.94)
   p=clamp(span/.255)
   if(span>.004){
    const angle=min(1.255,max(-.49,atan2(-dy,abs(dx))))
    fork=[.314*cos(angle),-.314*sin(angle)]
   }
  }else p=clamp(-dy/.346)
 }
 else if(idx===3&&dist(q,origin)>.26){clearHand();p=0}
 else if(idx===4)p=clamp(hypot(dx,dy)/.26)
}
view.onpointerdown=e=>{
 if(!e.isPrimary||e.button>0||drag||begin||preview)return
 e.preventDefault()
 const q=point(e)
 if(!hit(q)){miss=now();return}
 drag={id:e.pointerId,q,pos:q,at:now()};view.setPointerCapture(e.pointerId)
 view.style.cursor='grabbing'
 if(idx===1&&!choice)p=.6
}
view.onpointermove=move
view.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 move(e);if(!drag)return
 const within=dist(drag.pos,anchor())
 const ready=idx===1?(choice?dist(drag.pos,origin)<.07:within<.138):idx===3?p>.96:p>=(idx===2&&choice?.66:.78)
 if(idx===5&&within<.12)tapStar()
 else if(ready)finish()
 else clearHand()
}
function cancel(e){if(drag&&(!e||drag.id===e.pointerId))clearHand()}
view.onpointercancel=view.onlostpointercapture=cancel
view.onpointerleave=()=>{hover=false}
view.oncontextmenu=e=>e.preventDefault()
view.onkeydown=e=>{
 if(e.key==='Escape'){reset();return}
 if(e.key!=='Enter'&&e.key!==' ')return
 e.preventDefault()
 if(!e.repeat)demonstrate()
}
function demonstrate(){
 if(begin||drag||preview)return
 if(idx===5)tapStar()
 else preview=now()
}
view.onclick=e=>{if(e.detail===0)demonstrate()}
window.addEventListener('resize',resize)
window.addEventListener('blur',()=>cancel())
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()})
function stroke(col,w,opacity=1){
 g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=clamp(opacity*fade);g.stroke()
}
function ring(x,y,r,col,w,a=1,start=0,end=TAU){
 g.beginPath();g.arc(x,y,max(0,r),start,end);stroke(col,w,a)
}
function line(points,col,w,a=1){
 g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));stroke(col,w,a)
}
function glow(x,y,r,c=amber,a=1){
 if(r<.001||a<=0)return
 const b=g.createRadialGradient(x,y,0,x,y,r)
 b.addColorStop(0,'#fffffa');b.addColorStop(.09,c);b.addColorStop(.29,c+'80');b.addColorStop(1,c+'00')
 g.globalAlpha=clamp(a*fade);g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2)
}
function guide(x,y,X,Y,c){
 const dx=X-x,dy=Y-y,d=hypot(dx,dy),a=atan2(dy,dx)
 const z=max(.014,7/u)
 const sw=max(.002,1.25/u)
 g.save();g.translate(x,y);g.rotate(a)
 const L=d+.01*sin(t*3)
 const arrow=[[L-z,-z*.69],[L,0],[L-z,z*.69]]
 line([[0,0],[L,0]],'#07090e',sw*2.7,.49);line(arrow,'#07090e',sw*2.7,.49)
 line([[0,0],[L,0]],c,sw,.93);line(arrow,c,sw,.93)
 g.restore()
}
function atlasPose(hand,q,a){
 const img=images[hand?0:1]
 if(!img.naturalWidth||q<.004)return
 const W=hand?320:480,H=hand?512:480,M=hand?5:4
 const k=clamp(q)*(hand?19:15),n=Math.floor(k)
 const dim=hand?.4:480/670
 const rect=hand?[-.17,-.43,.4,.64]:[-dim/2,-dim/2,dim,dim]
 function cell(i,strength){
  g.globalAlpha=clamp(strength)
  g.drawImage(img,i%M*W,Math.floor(i/M)*H,W,H,...rect)
 }
 cell(n,a)
 if(k>n)cell(n+1,a*(k-n))
}
function dial(idle,age){
 const pos=begin?1:p
 atlasPose(true,pos,begin?1-easing((age-.075)/.055):clamp(8*p))
 const x=tip[0]+.038*pos,y=tip[1]+.014*pos
 const [cx,cy]=choice?[loop[0]-.011*pos,loop[1]-.006*pos]:[x,y]
 glow(cx,cy,.056,red,.19+effect*.35)
 ring(cx,cy,choice?.049:.024,red,max(.002,1.1/u),.95)
 if(idle){
  if(choice)guide(cx-.064,cy-.012,cx-.18,cy-.066,pearl)
  else guide(cx+.035,cy+.01,cx+.126,cy+.059,pearl)
 }else if(!begin){
  ring(...pivot,.446,red,.005,.69,-1.147,-1.147+.096*pos)
  glow(x,y,.04,amber,.77)
 }
}
function socket(idle,age){
 const q=begin?1:p
 const x=choice?spark[0]*(1-q):0,y=choice?spark[1]*(1-q):0
 glow(x,y,.086+.047*q,blue,.77+.22*effect)
 ring(x,y,.022,pearl,.003,.79)
 if(idle&&choice)guide(x+.03,y+.032,-.027,-.027,blue)
 if(idle&&!choice)ring(0,0,.071+.009*effect,blue,.004,.62)
 if(!idle){
  for(let i=0;i<16;i++){
   const a=i*2.399,r=.18-.115*q+.014*sin(i+t*4)
   line([[r*cos(a),r*sin(a)],[(r-.032*q)*cos(a),(r-.032*q)*sin(a)]],pearl,.0023,.3+.28*q)
  }
  ring(0,0,.185-.11*q,blue,.006,.56)
  if(begin){
   ring(0,0,.03+age*1.33,pearl,.006,.8)
   glow(0,0,.1+age,blue,.96)
  }
 }
}
function circuit(idle,age){
 const y=ember[1],img=images[2]
 if(idle){
  glow(0,y,.074,amber,.49+.26*effect)
  ring(0,y,.028,pearl,.0026,.83)
  if(choice){guide(-.034,y-.012,-.16,y-.109,amber);guide(.034,y-.012,.16,y-.109,amber)}
  else guide(0,y-.04,0,y-.187,amber)
  return
 }
 if(!p)return
 const phase=12*p,b=Math.floor(phase)
 function cell(n,a){
  if(n<1||!img.naturalWidth||a<=0)return
  const w=1920/914
  g.globalAlpha=clamp(a)
  g.drawImage(img,((n-1)%3)*1280,Math.floor((n-1)/3)*610,1280,610,-w*.5,-.5,w,1)
 }
 cell(b,videoStarted?1-easing(age/.046):1)
 if(b<12)cell(b+1,phase-b)
 const top=y-.345*p
 glow(0,top,.052,amber,.7)
 if(!choice)return
 const d=fork[0]*p,h=fork[1]*p
 for(let s of [-1,1]){
  const step=.03115,dy=.02285
  const pts=[[0,y]]
  for(let n=1;n<=11;n++){
   const x=min(d,n*step)
   const level=y+Math.round(h*x/max(.001,d)/dy)*dy
   pts.push([s*x,pts[pts.length-1][1]],[s*x,level])
   if(x<d){
    const voltage=clamp((d-x)/.048)
    const reach=level-dy*(1+n%4)*voltage
    const end=s*(x+step*voltage)
    const branch=[[s*x,level],[s*x,reach],[end,reach]]
    line(branch,amber,.0025,.6);glow(end,reach,.029,amber,.73)
   }else break
  }
  pts.push([s*d,y+h])
  line(pts,amber,.016,.18);line(pts,amber,.006,.83);line(pts,pearl,.002,.99)
  glow(s*d,y+h,.083,amber,.95)
 }
}
function extra(idle,age){
 if(idx===3){
  glow(0,.01,.074+p*.24,amber,.5+p*.42)
  ring(0,.01,.122,pearl,.003,.38)
  ring(0,.01,.122,amber,.008,.99,-PI/2,-PI/2+TAU*p)
  for(let j=0;j<6;j++){
   const r=.14+.29*p,a=j*PI/3-.28
   glow(r*cos(a),r*sin(a),.074,amber,.88*p)
  }
 }else if(idx===4){
  atlasPose(false,p,begin?1-easing((age-.08)/.1):clamp(8*p))
  glow(0,0,.068,blue,.88);if(idle)guide(.033,-.033,.146,-.146,blue)
 }else{
  const [x,y]=star
  glow(x,y,.046,amber,.69+.31*effect)
  if(!first)ring(x,y,.033+.009*effect,amber,.003,.7)
  for(let when of [first,echo]){
   if(!when)continue
   const age=now()-when
   for(let n=0;n<3;n++)ring(x,y,.009+age*.59+.018*n,pearl,.002,.83*exp(-age*3-n*.44))
  }
 }
}
function paint(timestamp){
 const stamp=timestamp/1000,dt=min(.05,max(0,stamp-last));last=stamp
 t=reduce.matches?0:stamp
 if(preview){
  p=easing((stamp-preview)/.61)
  if(p>=1)finish()
 }else if(drag&&idx===3){
  p=clamp((stamp-drag.at)/.65)
  if(p>=1)finish()
 }else if(!drag&&!begin)p*=exp(-dt*18)
 const elapsed=begin?stamp-begin:0
 if(begin&&roll.readyState>=2&&!roll.seeking&&roll.currentTime>offset+.008)videoStarted=true
 if(begin&&(elapsed>3.2||videoStarted&&roll.currentTime>1.87))reset()
 const age=begin?(videoStarted?max(0,roll.currentTime-offset):min(.072,elapsed)):0
 roll.style.opacity=videoStarted?String(1-easing((roll.currentTime-1.53)/.33)):'0'
 const idle=!begin&&!drag&&!preview&&p<.02
 fade=begin?1-easing((age-.08)/.26):1
 effect=.54+.44*sin(t*3)
 view.style.opacity=fade<.004?'0':'1'
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,view.width,view.height)
 g.setTransform(u*dpr,0,0,u*dpr,width*.5*dpr,height*.5*dpr)
 g.lineCap='round';g.lineJoin='round'
 if(fade>.004){
  if(idx===0)dial(idle,age)
  else if(idx===1)socket(idle,age)
  else if(idx===2)circuit(idle,age)
  else extra(idle,age)
  if(idle&&(hover||stamp-miss<.85)){
   const [x,y]=anchor()
   ring(x,y,.056+.009*effect,idx===0?red:pearl,max(.002,1.2/u),.72)
  }
 }
 requestAnimationFrame(paint)
}
resize();choose(0);requestAnimationFrame(paint)
