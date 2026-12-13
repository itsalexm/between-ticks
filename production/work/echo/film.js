const shots={},DURATION=224
let grade,blur
async function develop(){
 let source=k=>$(k).textContent
 grade=program(quadShader,source('grade'),'Color')
 blur=program(quadShader,source('blur'),'Halation')
 async function acquire(k){
  let img=await bitmap(assets[k])
  if(small&&Math.max(img.width,img.height)>1500&&k!=='star'){
   let c=paint(img.width>>1,img.height>>1);c.drawImage(img,0,0,c.canvas.width,c.canvas.height);img=c.canvas
  }
  maps[k]=tex(img,1,1,1)
  if(img instanceof HTMLCanvasElement)img.width=img.height=1
 }
 const keys=Object.keys(assets)
 if(small){for(let k of keys)await acquire(k)}
 else for(let i=0;i<keys.length;i+=4)await Promise.all(keys.slice(i,i+4).map(acquire))
 graphics()
}
function which(t){
 return t<9?'pane':t<21?'desk':t<26?'pane':t<32?'rail':t<42?'sprint':t<60?'clock':t<84?'optic':t<90?'micro':t<95?'commute':t<102?'micro':t<114?'crystal':t<144?'story':t<154?'needle':t<165?'copies':t<170?'echo':t<191?'parallel':t<212.5?'return':t<214.5?'reopen':t<220?'home':'resume'
}
function buildShot(k){
 if(k==='clock'||k==='resume')return shots.clock||(shots.clock=makeClock())
 if(k==='optic')return makeOptic()
 if(k==='sprint')return makeSprint()
 if(k==='needle')return makeNeedle()
 if(k==='parallel'||k==='reopen')return shots.parallel||(shots.parallel=makeParallel())
 if(['pane','return','echo','home','desk','story','commute','rail'].includes(k))return shots.plates||(shots.plates=makePlates())
 if(k==='crystal')return makeCrystal()
 if(k==='micro')return makeMicro()
 if(k==='copies'||k==='cascade')return shots.copies||(shots.copies=makeCopies())
 throw Error('Unknown scene '+k)
}
function photograph(t,force=null,params={}){
 let sceneID=force||which(t)
 let start={pane:t>=21?21:0,desk:9,rail:26,sprint:32,clock:42,optic:60,micro:84,commute:90,crystal:102,story:114,needle:144,copies:154,echo:165,reopen:212.5,home:214.5,parallel:170,return:191,resume:220}[sceneID]
 let local=t-start
 if(!shots[sceneID])shots[sceneID]=buildShot(sceneID)
 let g={reopen:sceneID==='reopen',aspect:ratio,when:t,edge:.527,exposure:1.,halation:.248,whiteout:0,stretch:0,centre:[.5,.5],kick:0,lamps:[0,0,0,0],brightness:1,...params}
 scene.bind();gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
 gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 if(sceneID==='resume'||sceneID==='clock')shots[sceneID](local,ratio,sceneID==='resume'?'resume':'main')
 else shots[sceneID](local,ratio,g,sceneID)
 gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
 gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
 glowA.bind();blur({dir:[3.8/W,0]},{picture:scene.t});full()
 glowB.bind();blur({dir:[0,3.8/H]},{picture:glowA.t});full()
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H)
 grade(g,{imageMap:scene.t,hazeMap:glowB.t});full()
}
