const shots={},DURATION=216
let grade,blur
const CUTS=[[0,'platform'],[6,'goodbye'],[18,'sprint'],[28,'clock'],[46,'optic'],[70,'micro'],[76,'crossing'],[81,'micro'],[88,'crystal'],[100,'forge'],[126,'earth'],[154,'recursion'],[163.584,'after'],[170,'parallel'],[184,'event'],[201.375,'resume']]
function which(t){return CUTS.reduce((k,[s,v])=>t>=s?v:k,'platform')}
async function develop(times){
 if(times.some(t=>t>=210.33)){
   const set=await document.fonts.load('700 160px "DM Sans"')
   if(!set.length)throw Error('The title font failed to load')
 }
 grade=program(quadShader,$('grade').textContent,'Color')
 blur=program(quadShader,$('blur').textContent,'Halation')
 async function acquire(k){
  let img=await bitmap(assets[k])
  let w=img.width,h=img.height
  let limit=gl.getParameter(gl.MAX_TEXTURE_SIZE)
  let tw=Math.min(w,limit),th=Math.round(tw*h/w)
  if(tw!==w){
    let c=paint(tw,th);c.drawImage(img,0,0,tw,th);img=c.canvas
  }
  maps[k]=tex(img,1,1,1)
  if(img instanceof HTMLCanvasElement)img.width=img.height=1
  else img.removeAttribute('src')
 }
 let orbital=times.some(t=>t>=126&&t<208)
 let list=Object.keys(assets).filter(k=>orbital||!['earth','earthNight','geoid','twilight','high','orbit','cloud'].includes(k))
 for(let i=0;i<list.length;i+=3)await Promise.all(list.slice(i,i+3).map(acquire))
 const cast=await fetch('/site/source/cast.bin')
 if(!cast.ok)throw Error('Missing miniature')
 waveModel=await cast.arrayBuffer()
 maps.vapor=makeAtmosphere()
 graphics()
}
function buildShot(k){
 if(k==='clock'||k==='resume')return shots.clock||(shots.clock=makeClock())
 if(k==='optic')return makeOptic()
 if(k==='sprint')return makeSprint()
 if(k==='parallel')return makeParallel()
 if(['platform','goodbye','crossing','after'].includes(k))return shots.plates||(shots.plates=makePlates())
 if(k==='crystal')return makeCrystal()
 if(k==='micro')return makeMicro()
 if(k==='forge')return makeForge()
 if(k==='earth'||k==='recursion')return shots.earth||(shots.earth=makeRevolutions())
 if(k==='event')return makeHorizon()
 throw Error('Unknown scene '+k)
}
function photograph(t,force=null,params={},output=null){
 let sceneID=force||which(t)
 let start=CUTS.find(x=>x[1]===sceneID)[0]
 if(sceneID==='recursion')start=126
 if(sceneID==='resume')start=207.93
 let local=t-start
 if(!shots[sceneID])shots[sceneID]=buildShot(sceneID)
 let g={reopen:false,aspect:ratio,when:t,edge:.527,exposure:1.,halation:.248,whiteout:0,stretch:0,centre:[.5,.5],kick:0,lamps:[0,0,0,0],brightness:1,...params}
 scene.bind();gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
 gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 if(sceneID==='resume'||sceneID==='clock')shots[sceneID](local,ratio,sceneID==='resume'?'resume':'main')
 else shots[sceneID](local,ratio,g,sceneID)
 gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
 gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
 if(t>75.64&&t<76.514||t>80.451&&t<81.397){
   let d=abs(t-(t<80.?76.079:80.934))
   let m=1-sm(.014,.344,d)
   let overlap=t<80.?sm(76.,76.25,t):1.-sm(80.75,81.,t)
   g.halation=mix(.357,.224,overlap)
   g.edge=mix(.368,.32,overlap)
   g.exposure=mix(.975,1.057,overlap)
   g.stretch=max(g.stretch,.183*m)
   g.centre=[.5,.452]
 }
 if(t<.33)g.brightness*=.32+.68*sm(-.08,.31,t)
 if(t>=201.375&&t<203.07)g.brightness*=sm(201.553,202.746,t)
 if(t>210.44)g.brightness*=1-.074*sm(210.48,212.582,t)
 glowA.bind();blur({dir:[3.8/W,0]},{picture:scene.t});full()
 glowB.bind();blur({dir:[0,3.8/H]},{picture:glowA.t});full()
 if(output){
    output.take.bind()
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
    g.emulsion=output.gamma;g.gain=output.gain
 }else{
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H)
    g.emulsion=0;g.gain=1
 }
 grade(g,{imageMap:scene.t,hazeMap:glowB.t});full()
 if(output){gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)}
}

function lastWords(ctx,t){
 const w=ctx.canvas.width,h=ctx.canvas.height,unit=min(w,h),tall=w<h
 const dusk=sm(210.54,212.57,t)
 ctx.save()
 // Keep the gold bevel and the hands. Dim the practicals behind the type.
 const pin=w/2-(tall?0:.065*unit*sm(209.67,212.61,t))
 const halo=ctx.createRadialGradient(pin,h/2,.206*unit,pin,h/2,(tall?.61:.663)*unit)
 for(const [s,a] of [[0,.001],[.24,.065],[.59,.49],[1,.766]])halo.addColorStop(s,'rgba(3,6,10,'+a*dusk+')')
 ctx.fillStyle=halo;ctx.fillRect(0,0,w,h)
 function line(phrase,cx,cy,delay){
   const k=sm(delay,delay+.963,t),p=1-k
   if(!k)return
   ctx.save()
   ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fontKerning='normal'
   const size=unit*(tall?.128:.111),track=(-.056+.026*p)*size
   ctx.font='700 '+size+'px "DM Sans"'
   ctx.letterSpacing=track+'px'
   const run=ctx.measureText(phrase),y=cy+.358*size+p*p*.026*unit
   let x=cx-.5*(run.width-track)
   ctx.globalAlpha=k;ctx.fillStyle='#fff8ec';ctx.shadowColor='rgba(1,3,7,0.54)';ctx.shadowBlur=size*.27
   ctx.fillText(phrase.endsWith('.')?phrase.slice(0,-1):phrase,x,y)
   if(phrase.endsWith('.')){
     ctx.fillStyle='#ff764f'
     ctx.fillText('.',x+ctx.measureText(phrase.slice(0,-1)).width,y)
   }
   ctx.restore()
 }
 if(tall){
    line('Time is all',w*.5,h*.5-.51*unit,211.437)
    line('we have left.',w*.5,h*.5+.493*unit,212.309)
 }else{
    line('Time is all',w*.5-.699*unit,h*.5,211.437)
    line('we have left.',w*.5+.632*unit,h*.5,212.309)
 }
 ctx.restore()
}
