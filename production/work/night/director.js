let world,sky,bloom,finish,gate,gateReady=false
async function setup(){
 let src=k=>$(k).textContent,common=src('common')
 world=program(src('vertex'),common+src('surface'),'Surface')
 sky=program(quadShader,common+src('sky'),'Sky')
 bloom=program(quadShader,src('bloom'),'Bloom')
 finish=program(quadShader,common+src('post'),'Lens')
 let keys=['skyMap','concrete','metal','globe','night','weather','luna']
 async function upload(k){
  let image=await bitmap(assets[k])
  if(small&&!assets.mobile){
   let c=paint(image.width>>1,image.height>>1);c.drawImage(image,0,0,c.canvas.width,c.canvas.height);image=c.canvas
  }
  maps[k]=tex(image,1,1,1)
  if(image instanceof HTMLCanvasElement)image.width=image.height=1
 }
 if(small){for(let k of keys)await upload(k)}else await Promise.all(keys.map(upload))
 graphics();station();rail();skyline();motion()
 if(typeof makeClockwork==='function')acts[0]=makeClockwork()
 if(typeof makeMachine==='function')acts[1]=makeMachine()
 acts[2]=makeOrbit()
 if(typeof makeInfinite==='function')acts[3]=makeInfinite()
}
function distance(t){
 let a=t-12
 if(a<0)return 25*a+.45*a*a
 if(t<=29)return 25*a+.86*a*a
 let k=t-29,F=25*17+.86*289
 if(t<35)return F+54.24*k-4.103*k*k
 k=t-35;return F+177.732+5*k+5.6*k*k+.153*k*k*k
}
function shot(T){
 const t=T,at=T<4.6||T>=52.414,travel=distance(T),tall=ratio<1.1
 let eye,forward,zoom,bank=0,bend=0,lift=0,twist=0,speed=0
 let nose=7.55+32*(t-2.55)
 let shake=(a)=>sin(t*31.61+a)*.55+.23*sin(t*67.72+a*2)+.19*cos(t*52.133-a*.43)
 if(at){
  let end=t>52.41,close=sm(53.64,59.66,t),rush=sm(1.54,2.89,t)
  let bump=.031*sm(1.88,2.6,t)*(1-sm(3.1,4.6,t))
  if(end){
   eye=lerpVec([-3.24,2.65,7.55],[-4.67,3.26,tall?5.7:4.22],close)
   let aim=lerpVec(tall?[-3.13,3.24,.06]:[-2.36,3.14,.08],[-4.72,tall?4.08:4.34,0],sm(53.7,57.4,t))
   forward=norm(sub(aim,eye));zoom=tall?mix(.584,.467,close)/ratio:mix(.451,.368,close)
   nose=-222
  }else{
   eye=[-3.24+.165*sin(t*.82)+bump*shake(2),2.664+.047*sin(t*2)+bump*shake(3),7.55-.446*t]
   forward=norm([(tall?-.025:.159)+rush*(tall?.465:.716)+bump*shake(5),tall?.112-.139*rush:.075-.103*rush,-1])
   bank=-.034*rush+bump*shake(7)*.25
   zoom=tall?(.634-.19*rush)/ratio:.448+.011*cos(t*1.2)
   speed=.056*sm(1.87,2.77,t)+.027*sm(2.69,4.5,t)
  }
 }else{
  let a=travel,rise=sm(23,36,t),open=sm(29,35,t),plunge=sm(35.55,39.75,t),run=sm(37,48,t)
  let x=(.1364*cos(a*.0124)-.0964*sin(a*.0241)+.04*cos(a*.005))*(1-rise)
  let y=-.0744*sin(a*.012)*(1-rise)
  let beat=.005*(1-open+run*1.27)
  bank=.061*sin(a*.013)*(1-rise)+.025*cos(t*1.2)*(1-open)+beat*shake(4)+.32*sin((t-37)*1.08)*plunge+TAU*sm(40,47,t)
  let sway=.074*sin(2*t)+.025*cos(3.1*t)
  let above=sm(29,34.5,t)*(1-sm(35.45,38.71,t))
  eye=[sway+.28*sin(t*.73)+beat*shake(2),2.438+.049*sin(t*2.58)+beat*4*shake(7)+above*1.24,0]
  lift=116*open-58*sm(37,44,t)
  bend=.00415*sm(34.4,39.25,t)*(1-.4*sm(43,48,t))
  twist=.0043*sm(38,46,t)
  let pitch=-.044+.089*sm(11.8,13.76,t)-.076*sm(15,17,t)+.1*sm(21,24,t)-.22*above+.392*sm(35.5,39.72,t)*(1-sm(40,45,t))
  forward=norm([x+.033*sin(t*.87)+.15*sm(15.55,18.73,t)*(1-sm(18.8,19.9,t)),y+pitch+beat*shake(4),-1])
  zoom=.471+.061*sm(10,13.2,t)-.136*above+.146*plunge
  if(tall)zoom=(.463+zoom*.25)/ratio
  speed=.026+.035*(1-sm(10,12,t))-.03*above+.11*run
 }
 let X=norm(cross(forward,[0,1,0])),Y=cross(X,forward)
 let right=add(mul(X,cos(bank)),mul(Y,sin(bank))),up=cross(right,forward)
 return {T,travel,station:+at,zoom,lift,twist,bend,speed,nose,eye,right,up,forward,twilight:sm(15.9,31.2,T)*(1-.732*sm(35.2,42,T)),aspect:ratio,res:[W,H]}
}
let acts=[]
function draw(t,memory=false){
 const act=floor((t-36)/35),inside=act>=0&&act<4,age=t-36-act*35
 if(t>=176)t-=140
 if(!inside&&!memory&&t>43.4&&t<52.415&&(!gateReady||gate.ratio!==ratio)){
  if(gate)gate.free()
  gate=fb(small?468:948,round((small?468:948)/ratio),false);gate.ratio=ratio
  draw(1.06,true);gateReady=true
 }
 let u=shot(t),{travel:a,nose}=u
 function pass(flip){
  let air=u.station?[.043,.082,.106]:[.121,.169,.2]
  gl.clearColor(...air,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  if(!u.station){gl.disable(gl.DEPTH_TEST);sky(u,{skyMap:maps.skyMap});full()}
  gl.enable(gl.DEPTH_TEST)
  world({...u,flip,offset:[0,0,0],train:0,city:0,lane:0,gap:0},{...maps,refl:flip?maps.metal:ref.t})
  function put(k,z=0,count=1,gap=0,x=0,train=0,city=0,lane=0){
   world({offset:[x,0,z],gap,train,city,lane});models[k](count)
  }
  if(u.station){
   if(!flip)put('floor')
   put(t<5?'sign':'final')
   if(t<5){
    put('train',nose,1,0,0,1)
    if(nose>-29)put('car',nose-17.87,5,17.87,0,1)
   }
   put('station')
  }else{
   let z=mod(a,24)
   put('road',z,small?7:10,24)
   if(t<12)put('tunnel',z,max(1,Math.ceil(-a/24)),24)
   if(t>9.2){
    put('far',z-(small?7:10)*24,45,24)
    if(t<29.3)put('span',a-362,10,32)
    if(t>14&&t<21){
     let dz=(t-18.7)*67
     put('train',dz,1,0,4.38,1)
     if(dz>-80)put('car',dz-17.87,5,17.87,4.38,1)
    }
    if(t>37.82){
     for(let lane of [1.07,3.16,5.25,-1.98,-4.71])put('far',z,49,24,0,0,0,lane)
    }
    if(t>41.1)put('halo',mod(a,87),11,87)
    let place=a<0?a:mod(a,1440)
    if(t>18&&t<33.45)put('birds')
    put('city',place,place>(small?684:290)?2:1,1440,0,0,1)
   }
  }
  gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
 }
 if(!inside&&u.station){ref.bind();pass(1)}
 scene.bind()
 if(inside){
  gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  if(acts[act])acts[act](age,ratio)
  gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
  u.T=18+age*.29;u.speed=0;u.station=0;u.aux=act+1
 }else{pass(0);u.aux=0}
 gl.disable(gl.DEPTH_TEST)
 glowA.bind();bloom({dir:[4.3/W,0]},{picture:scene.t});full()
 glowB.bind();bloom({dir:[0,4.3/H]},{picture:glowA.t});full()
 if(memory)gate.bind();else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H)}
 finish(u,{picture:scene.t,bloom:glowB.t,echo:(!memory&&gateReady)?gate.t:maps.metal});full()
}






