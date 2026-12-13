// Live light on the emulsion. Everything is in thousandths of the short side
// of the projected frame. The video never passes through this canvas.
function makeTouch(canvas){
 const {sin,cos,exp,abs,sqrt,min,max,hypot,round,PI}=Math,turn=2*PI
 const clamp=x=>max(0,min(1,x)),smooth=x=>x*x*(3-2*x)
 const ramp=(a,b,x)=>smooth(clamp((x-a)/(b-a)))
 const fall=x=>exp(-x*x),frac=x=>x-Math.floor(x)
 const ice='#afe3ff',pearl='#fffdf6',gold='#ffc273',honey='#ff9f41',ink='#121c2b'
 const noise=new Float32Array(4096)
 let seed=719933
 for(let i=0;i<noise.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   noise[i]=seed/4294967296
 }
 const rand=i=>noise[i&4095]
 let c,sheet,closed=false,painted=false
 // Take the same inexpensive path with or without a hardware GL context.
 try{c=canvas.getContext('2d',{alpha:true})}catch{}
 if(!c)return {frame(){},clear(){},close(){}}
 const tile=192
 function optics(){
   sheet=canvas.ownerDocument.createElement('canvas')
   sheet.width=tile*3;sheet.height=tile*2
   const a=sheet.getContext('2d')
   if(!a){sheet=null;return}
   // Hot gold, blue glass, clear, amber mist, blue scatter, refracted shadow.
   const hue=['255,166,65','106,193,255','255,253,244','255,192,110','133,191,245','16,26,45']
   for(let i=0;i<6;i++){
     const r=tile/2-2,x=tile*(i%3+.5),y=tile*((i/3|0)+.5)
     const g=a.createRadialGradient(x,y,0,x,y,r)
     for(const [f,v] of (i<3?[[0,1],[.038,.92],[.1,.63],[.195,.365],[.331,.177],[.556,.073],[.76,.022],[1,0]]:
                             [[0,1],[.24,.829],[.48,.447],[.7,.147],[.86,.026],[1,0]])){
       const colour=i<3&&f<.05?'255,252,239':hue[i]
       g.addColorStop(f,'rgba('+colour+','+v+')')
     }
     a.fillStyle=g;a.fillRect(x-r,y-r,2*r,2*r)
   }
 }
 let scale,ox,oy,left,right,top,bottom,ar,t,dt,p,press,launch,still,pulse,alpha,mx,my
 const base=()=>c.setTransform(scale,0,0,scale,ox,oy)
 function light(type,x,y,w,h,a,angle=0){
   if(!(a*alpha>.002&&w>0&&h>0))return
   let pad=w+h
   if(x+pad<left||x-pad>right||y+pad<top||y-pad>bottom)return
   c.globalAlpha=clamp(a*alpha)
   const u=tile*(type%3),v=tile*(type/3|0)
   if(angle){
     let cx=scale*cos(angle),sx=scale*sin(angle)
     c.setTransform(cx,sx,-sx,cx,ox+scale*x,oy+scale*y)
     c.drawImage(sheet,u,v,tile,tile,-w,-h,2*w,2*h)
     base()
   }else c.drawImage(sheet,u,v,tile,tile,x-w,y-h,w*2,h*2)
 }
 function glint(x,y,size,a,cool=false,tilt=0){
   light(cool?1:0,x,y,2.9*size,2.9*size,a*.7)
   light(2,x,y,size,size,a)
   light(cool?1:0,x,y,size*5.7,size*.248,a*.76,tilt)
 }
 function stroke(col,width,a){
   if(!(a*alpha>.002&&width>0))return
   c.strokeStyle=col;c.globalAlpha=clamp(a*alpha)
   c.lineWidth=width;c.stroke()
 }
 function line(x,y,X,Y,col,width,a){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(col,width,a)
 }
 function dust(x,y,rx,ry,count,cool,brilliance){
   for(let i=0;i<count;i++){
     let j=19*i,q=frac(rand(j)+t*(.037+.094*rand(j+1)))
     let X=x+rx*(1.96*rand(j+3)-.98+.089*sin(t*.93+37*i))
     let Y=y+ry*(1.-2*q+.042*sin(.83*t+i))
     let a=brilliance*sin(PI*q)*(.51+.49*cos(7*i+t*(1.31+rand(j+5))))
     let r=2+19*rand(j+7)**5
     light(cool?4:3,X,Y,r,r,a*(.66-.015*r))
   }
 }
 // The brightest things are always part of the subject. The winder follows
 // the jewelled tip. The pulse runs along the ferrule. At the glass
 // the depth comes from actual strained refraction in the layer underneath.
 // Share contact positions with the reduced-motion treatment so that the
 // reflection stays on the moving object even without the travelling cue.
 function handTip(q){
   const a=-.419+.9425*q,r=410+35*q
   return [166+r*sin(a),374-r*cos(a)]
 }
 const plugTip=q=>max(-187,1000*(.1844-.61*q)/(1+.313*q))
 function clock(){
   const [x,y]=handTip(p),[endX,endY]=handTip(1)
   const fire=.42+.45*fall((frac(.426*t+.265)-.46)*6)+.16*p
   light(0,x,y,65,65,fire*(press?.72:.46))
   glint(x,y,9.7,fire*(press?.99:.82),false,.036)
   if(launch){light(0,endX,endY,117,94,.49);return}
   // A reflection travels over the actual minute markers in the direction
   // of the turn. Never move the hand until the viewer takes it.
   const q=frac(.317*t+.091)
   if(!press&&q<.45){
     const t=q/.45,k=p+(1-p)*(1-(1-t)**1.2)
     const [u,v]=handTip(k)
     light(0,u,v,32,32,.30*sin(PI*t))
     light(2,u,v,4,22,.59*sin(PI*t),-.419+.9425*k)
   }
   light(0,endX,endY,53,49,(.19+.09*pulse)*(1-p)+.36*p)
   glint(endX,endY,6,.38+.22*pulse+p*.23,false,.08)
 }
 function socket(){
   // A refracted glint on the polished ferrule moves with the actual plug.
   // After the latch closes, a pulse runs through its translucent key.
   const tip=plugTip(p)
   const s=1-ramp(.49,.755,p),heat=.36+.27*pulse
   if(s>.001){
     light(0,0,tip+19,92,106,heat*s)
     glint(1.4,tip+11,13,heat*s,false,-.01)
   }
   const k=ramp(.612,.988,p)
   light(0,0,-190,99,65,(.06+.05*pulse+.38*k))
   if(launch){
     const r=fall(10.6*(dt-.179)),c=fall(11.6*(dt-.22))
     light(0,0,-228,148,89,.78*r)
     light(2,0,-226,178,5,.81*r)
     light(0,0,-184,31,68,.71*c)
     light(0,0,-139+732*max(0,dt-.206),12,43,.41*c)
   }else if(!press){
     const r=frac(.403*t+.086)
     if(r<.513&&s>.01){
       const k=r/.513
       light(0,0,tip-(tip+186)*k,8,31,.47*sin(PI*k))
     }
   }
 }
 function grid(){
   const x=0,y=-342*p
   if(!launch){
     light(0,x,y,100,57,.49+.24*pulse)
     light(2,x,y,5.8,43,.85)
     glint(x,y,8,.75)
     // Gold travels inside the actual die's switching lines as the spark rises.
     const bloom=ramp(.07,.78,p)
     if(bloom>0)for(let i=-6;i<=6;i++){
       const side=abs(i)*.78
       const h=-y-37*side
       if(h<.1)continue
       const xx=x+i*38.2
       const j=h*frac(.817*t+rand(19+i))
       light(0,xx,-j,4,35,.55*bloom)
       light(2,xx,-j,2.4,4.8,.67*bloom)
     }
   }else{
     const a=fall((dt-.044)*12.83)
     light(0,x,y,251,76,.77*a)
     glint(x,y,21,.67*a)
   }
 }
 function crystal(){
   const v=.35+pulse*.36
   light(1,0,-9,75+54*p,75+54*p,v*.51+.37*p)
   dust(0,-4,436,403,48,true,.45)
   for(let i=0;i<6;i++){
     const a=i*PI/3-.742
     const k=frac(t*.308+rand(i+21))
     const r=133+(p*.81+k*.19)*134
     const glow=(.25+sin(PI*k)*.68)*(.41+.58*p)
     const x=cos(a)*r,y=sin(a)*r-8
     light(4,x,y,30+13*p,9+6*p,glow*.29,a)
     glint(x,y,7,glow,true,a+.21)
     if(p>.15)for(let j=0;j<13;j++){
        const u=rand(33+i*89+j),s=frac(.58*t+rand(73+i*191+j))
        const h=r+25+77*s
        const K=a+(u-.5)*s*.39
        light(2,h*cos(K),h*sin(K)+s*s*19,1.7+u,2.6+u,sin(PI*s)*ramp(.1,.76,p)*.8,K)
     }
   }
 }
 function dawn(){
   const d=1-ramp(.1,.31,dt)*Number(launch)
   const a=(hypot(mx,my)>3&&press)?Math.atan2(my,mx):-.55
   let r=13+p*169
   light(1,0,0,86+195*p,86+195*p,(.47+pulse*.214)*d)
   glint(0,0,11+23*p,.68+p*.32,true,-.112)
   if(p>.04){
     // A tiny light leak around one blade gives way to the white point.
     const b=a+(1-p)*.6
     const x=r*cos(b),y=r*sin(b)
     light(0,x,y,81,33,p*.83,b+PI/2)
     light(2,x,y,27,2,.96*p,b+PI/2)
     light(1,0,0,388*p,4+p*3,.75*p,-.016)
     dust(0,0,r*.67,r*.67,137,true,.65*p)
   }
 }
 function wave(data){
   // Wind shakes a few small drops free of the wet pane at the impact.
   if(!launch){
     const k=fall((frac(t*.327)-.38)*15)+.72*fall((frac(t*.327)-.557)*15)
     light(0,0,0,94,99,.175+.355*k)
     light(2,0,0,19,19,.13+.226*k)
     return
   }
   light(3,mx,my,156,124,fall((dt-.032)*9)*.34)
   for(let j=0;j<46;j++){
     const l=j*17,a=rand(l)*turn
     const velocity=32+82*rand(l+5)
     const r=21+velocity*dt/(.61+dt)
     const x=mx+cos(a)*r,y=my+sin(a)*r+dt*dt*(86+493*rand(l+1))
     const f=fall((dt-rand(l+6)*.216)*6.81)
     const radius=1.3+rand(l+3)**3*4.6
     light(2,x,y,radius,radius+dt*3.8,f*.72)
   }
 }
 function clear(){
   if(!painted||closed)return
   c.setTransform(1,0,0,1,0,0);c.globalAlpha=1
   c.clearRect(0,0,canvas.width,canvas.height)
   painted=false
 }
 function frame(data){
   if(closed)return
   const {width:w,height:h,id}=data
   if(!(w>0&&h>0))return clear()
   const dpr=min(2.5,globalThis.devicePixelRatio||1,1760/max(w,h),sqrt(1580000/(w*h)))
   let W=max(1,round(w*dpr)),H=max(1,round(h*dpr))
   if(canvas.width!==W||canvas.height!==H){
     canvas.width=W;canvas.height=H;painted=false
   }
   clear()
   if(!sheet)optics()
   if(!sheet)return
   ar=W/H;scale=min(W,H)/1000
   ox=(data.cx??.5)*W;oy=(data.cy??.5)*H
   left=-ox/scale;right=(W-ox)/scale;top=-oy/scale;bottom=(H-oy)/scale
   mx=((data.x??data.cx??.5)*W-ox)/scale;my=((data.y??data.cy??.5)*H-oy)/scale
   press=data.phase==='press';launch=data.phase==='launch'
   dt=max(0,data.since||0);still=!!data.reduced
   t=still?0:max(0,data.time||0)
   p=clamp(data.progress||0)
   pulse=.5+.5*sin(3.07*t-.27+.23*sin(.77*t))
   const fade=id==='wave' ? .756 : id==='socket' ? .504 : id==='grid' ? .194 : .275
   alpha=launch ? 1-ramp(.028,fade,dt) : 1
   if(alpha<=.001)return
   base();c.globalCompositeOperation="lighter";c.lineCap='round';c.lineJoin='round'
   painted=true
   if(still){
     const cool=id==='crystal'||id==='dawn',waveTap=id==='wave'&&launch
     const [x,y]=waveTap?[mx,my]:id==='clock'?handTip(p):id==='socket'?[0,plugTip(p)+11]:[0,id==='grid'?-342*p:0]
     light(cool?1:0,x,y,83,83,.387+.46*p)
     glint(x,y,12,.677+p,cool)
   }else if(id==='clock')clock()
   else if(id==='socket')socket()
   else if(id==='grid')grid()
   else if(id==='crystal')crystal()
   else if(id==='dawn')dawn()
   else if(id==='wave')wave(data)
   c.setTransform(1,0,0,1,0,0);c.globalAlpha=1
 }
 function close(){
   if(closed)return
   clear();closed=true
   if(sheet){sheet.width=sheet.height=1;sheet=null}
   canvas.width=canvas.height=1
 }
 return {frame,clear,close}
}
