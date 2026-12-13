'use strict'
// Lightweight offline harness. No browser APIs or native codecs are exercised here.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const {buildPage}=require('./house.cjs')
class Element{
 constructor(tag){
   this.tagName=tag.toUpperCase();this.attrs={};this.listeners={};this.dataset={};this.children=[];this.value=0
   this.style={setProperty(k,v){this[k]=v}};this.hidden=false
   const set=new Set()
   this.classList={add:k=>set.add(k),remove:k=>set.delete(k),contains:k=>set.has(k),toggle:(k,on)=>on?set.add(k):set.delete(k)}
 }
 setAttribute(k,v){this.attrs[k]=v}
 contains(c){return c===this||this.children.some(k=>k.contains(c))}
 addEventListener(k,f){(this.listeners[k]||=[]).push(f)}
 fire(k,e={}){
   const event={button:0,pointerType:'mouse',clientX:325,clientY:231,target:this,preventDefault(){this.cancelled=true},...e}
   this['on'+k]?.(event)
   for(const f of this.listeners[k]||[])f(event)
   if(this.parent&&['click','pointerdown','pointerup','focusin','keydown'].includes(k))this.parent.fire(k,event)
 }
 getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight}}
 get clientHeight(){return parseInt(this.style.height)||this._h||30}
 get clientWidth(){return parseInt(this.style.width)||this._w||300}
 get offsetHeight(){return this.clientHeight}
 get offsetWidth(){return this.clientWidth}
 append(e){e.parent=this;this.children.push(e)}
 remove(){this.removed=true}
 replaceChildren(){this.children=[]}
 click(){if(!this.disabled){this.fire('pointerdown');this.fire('pointerup');this.fire('click')}}
 matches(){return false}
 focus(){this.focused=true;if(this.owner)this.owner.activeElement=this}
 getContext(){return {}}
}
const later=()=>new Promise(done=>setImmediate(done))
async function mock({host=true,search='',portrait=false,broken=false,rvfc=true,ios=false,referrer='',lazy=false,engine=null,userAgent}={}){
 const stub='function develop(){ count.init++; if(count.broken) throw Error("no graphics") } function playFrame(t,v){ count.paints.push([t,v]) } function fitFilm(w,r,s){count.fit=[w,r,s]}'
 const html=buildPage({host,wide:'wide.mp4',tall:'tall.mp4',mux:host?'plates.mp4':'data:video/mp4;base64,AA==',cover:'still.jpg',vertical:'vertical.jpg',
    knock:'data:audio/wav;base64,AA==',tags:engine?.tags||'<script type="x-shader" id="surface">void main(){}</script>',
    js:engine?.js||stub})
 assert.match(html,/<video [^>]*\bplaysinline webkit-playsinline\b/)
 if(!host)assert.ok(!html.includes('plates.mp4')&&!html.includes('wide.mp4')&&!html.includes('tall.mp4'))
 const program=html.split('<script>').at(-1).split('</script>')[0]
 const opt=JSON.parse(program.match(/const options=([^\n]+);/)[1])
 const raw=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../sound/spoken.json')))
 assert.equal(opt.cues.map(c=>c[2]).join(' '),raw.map(c=>c[2]).join(' '))
 assert.ok(!html.includes('@@'))
 const doc=new Element('document'),win=new Element('window')
 const nodes={}
 for(const m of html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"[^>]*>/g)){
    const item=nodes[m[2]]=new Element(m[1])
    item.owner=doc
    item.hidden=m[0].includes(' hidden')
 }
 doc.getElementById=k=>nodes[k]
 doc.activeElement=new Element('body')
 doc.createElement=k=>Object.assign(new Element(k),{owner:doc})
 doc.documentElement=new Element('html')
 doc.referrer=referrer
 doc.hidden=false
 const a=nodes,house=a.house,v=a.movie
 house.dataset.view='front'
 a.pips.append(new Element('i'));a.pips.append(new Element('i'))
 house.append(a.stage);house.append(a.curtain);house.append(a.dock);house.append(a.notice)
 a.curtain.append(a.begin);a.stage.append(a.film);a.stage.append(v);a.notice.append(a.retry)
 for(const key of ['previous','next','play','rate','sound','full','scenes','cc','seek','popup'])a.dock.append(a[key])
 a.popup.append(a.chapters);a.popup.append(a.speeds)
 if(a.reel)a.reel.textContent='AA=='
 let now=0,counter=0,raf=new Map(),video=new Map(),timers=new Map()
 const count={init:0,paints:[],frames:[],uploads:[],sound:0,broken}
 Object.assign(v,{readyState:0,paused:true,ended:false,seeking:false,currentTime:0,volume:1,muted:false,
    play(){
      if(this.blocked)return Promise.reject(Object.assign(Error('policy'),{name:'NotAllowedError'}))
      this.paused=false;this.ended=false
      if(this.readyState>=3){this.fire('playing');return Promise.resolve()}
      return new Promise(done=>{this.pending=done})
    },
    pause(){this.paused=true;this.fire('pause')},
    load(){this.currentTime=0;this.readyState=0;this.playbackRate=this.defaultPlaybackRate||1;this.error=null;if(!lazy)this.ready()},
    ready(){
      this.readyState=1;this.fire('loadedmetadata')
      this.readyState=4;this.fire('loadeddata');this.fire('canplay')
      if(!this.paused){this.fire('playing');this.pending?.()}
    }
 })
 if(rvfc){v.requestVideoFrameCallback=f=>{video.set(++counter,f);return counter};v.cancelVideoFrameCallback=id=>video.delete(id)}
 class AC{
    constructor(){this.state='running';this.destination={}}
    decodeAudioData(_,done){done({})}
    createBufferSource(){return {start(){count.sound++},connect(){}}}
    createGain(){return {gain:{value:0},connect(){}}}
 }
 function rotate(tall){
    win.innerWidth=tall?390:1366;win.innerHeight=tall?844:768;doc.documentElement._h=win.innerHeight
    win.fire('resize')
 }
 function step(t,delta=39,pts){
    now+=delta
    if(t!=null)v.currentTime=t
    const currentVideo=video,currentRaf=raf;video=new Map();raf=new Map()
    for(const f of currentVideo.values())f(now,{mediaTime:pts??v.currentTime})
    for(const f of currentRaf.values())f(now)
    for(const [id,timer] of [...timers])if(now>=timer.at){timers.delete(id);timer.f()}
 }
 const key=(k,options={})=>doc.fire('keydown',{key:k,...options})
 Object.assign(win,{window:win,document:doc,count,location:{search},navigator:{userAgent:userAgent||(ios?'iPhone Version/17 Mobile Safari/605.1.15':'Browser'),deviceMemory:16,hardwareConcurrency:8,maxTouchPoints:ios?5:0},devicePixelRatio:ios?3:1,
    matchMedia:q=>({matches:ios&&q==='(pointer:coarse)'}),URLSearchParams,Blob,URL,atob,AudioContext:AC,
    performance:{now:()=>now},requestAnimationFrame:f=>{raf.set(++counter,f);return counter},cancelAnimationFrame:id=>raf.delete(id),
    setTimeout:(f,d)=>{timers.set(++counter,{at:now+d,f});return counter},clearTimeout:id=>timers.delete(id)})
 rotate(portrait)
 vm.runInNewContext(program,win)
 await later()
 return {win,doc,count,step,key,a,v,rotate,house,opt}
}
async function check(){
 for(const params of [{host:false},{search:'?mode=webgl'},{search:'?mode=video'},{search:'?inapp=x',portrait:true},{broken:true},{rvfc:false}]){
    const {house,v,a,count,step,doc,key,rotate}=await mock(params)
    const direct=params.broken||params.search?.includes('video')||params.search?.includes('inapp')
    assert.equal(house.dataset.mode,direct?'video':'webgl')
    assert.ok(v.paused)
    assert.equal(a.begin.disabled,false)
    a.begin.click();await later();step(.9)
    assert.equal(v.paused,false)
    assert.equal(a.caption.textContent,'Listen.')
    assert.equal(a.caption.hidden,false)
    if(direct){assert.equal(v.src,params.portrait?'tall.mp4':'wide.mp4')}
    else{assert.equal(count.paints.at(-1)[1],v);assert.equal(count.paints.at(-1)[0],21/24)}
    a.cc.click();assert.equal(a.caption.hidden,true);a.cc.click()
    a.next.click();assert.equal(v.currentTime,9)
    a.previous.click();assert.equal(v.currentTime,0)
    a.rate.click();a.speeds.children[3].click();assert.equal(v.playbackRate,1.5)
    a.scenes.click();a.chapters.children[3].click();assert.equal(v.currentTime,42)
    a.play.click();assert.equal(v.paused,true)
    a.seek.fire('pointerdown');a.seek.value='66';a.seek.fire('input');a.seek.fire('change')
    assert.equal(v.currentTime,66);assert.equal(v.paused,true)
    rotate(!params.portrait);step();await later()
    assert.equal(v.currentTime,66);assert.equal(v.paused,true)
    a.play.click();step(124);assert.equal(v.paused,false)
    rotate(!!params.portrait);step();await later()
    assert.equal(v.paused,false);assert.equal(v.currentTime,124)
    assert.equal(v.playbackRate,1.5)
    a.seek.fire('pointerdown');a.seek.value='202.9';a.seek.fire('input');a.seek.fire('change');await later()
    assert.equal(v.paused,false);step(203.1);assert.equal(a.caption.textContent,'Yours.')
    step(206.95);assert.equal(a.call.hidden,false)
    a.stage.click();step(207.40,200);a.stage.click()
    assert.equal(count.sound,2);assert.equal(v.paused,false);assert.equal(a.call.hidden,true)
    step(209.26);step(209.69);assert.equal(count.sound,2)
    step(211.4);step(206.71);step(209.29);step(209.67)
    assert.equal(count.sound,4)
    step(207.31);key(' ');step(209.46);step(209.91);assert.equal(count.sound,6)
    a.sound.click();step(205.2);step(209.3);step(209.8);assert.equal(count.sound,6)
    step(224);v.ended=true;v.fire('ended')
    assert.equal(house.dataset.view,'end')
    a.begin.click();await later()
    assert.equal(v.paused,false);assert.equal(v.currentTime,0)
    doc.hidden=true;doc.fire('visibilitychange');assert.equal(v.paused,true)
 }
 const trial=await mock({search:'?mode=video'})
 trial.v.error={code:2};trial.v.fire('error');await later();assert.equal(trial.house.dataset.mode,'webgl')
 trial.v.error={code:2};trial.v.fire('error');await later();assert.equal(trial.a.notice.hidden,false)
 trial.a.retry.click();await later();assert.equal(trial.a.notice.hidden,true);assert.equal(trial.v.paused,true)
 await devices()
 await resilience()
 await timeline()
 console.log('Player transport, interaction and timeline mocks passed')
}
async function devices(){
 for(const [params,direct] of [
    [{ios:true},true],[{ios:true,search:'?mode=webgl'},false],
    [{userAgent:'TwitterAndroid'},true],[{referrer:'https://mobile.x.com/film'},true],
    [{search:'?inapp=x&mode=webgl'},false],[{host:false,ios:true,search:'?inapp=x&mode=video'},false]
 ]){
   const {a,house,count,v,step,key,rotate,opt,doc,win}=await mock({...params,lazy:true})
   assert.equal(v.playsInline,true)
   assert.equal(house.dataset.mode,direct?'video':'webgl')
   assert.equal(count.init,direct?0:1)
   if(params.host===false){
     assert.ok(a.reel.removed&&v.src.startsWith('blob:'))
     assert.equal((await (await fetch(v.src)).blob()).type,'video/mp4')
   }
   v.blocked=true;a.begin.click();await later()
   assert.equal(house.dataset.view,'front');assert.equal(v.paused,true)
   v.blocked=false;a.begin.click()
   a.scenes.click();a.chapters.children[5].click()
   assert.equal(v.currentTime,0)
   v.ready();await later()
   assert.equal(v.currentTime,83.55)
   for(const b of a.chapters.children){
     a.scenes.click();b.click()
     const start=v.currentTime
     assert.ok(!opt.cues.some(([from,to])=>from<start+.12&&to>start),'Each chapter needs a clean voice entrance')
   }
   a.rate.click();key('end');assert.equal(doc.activeElement,a.speeds.children.at(-1));doc.activeElement.click()
   assert.equal(v.playbackRate,2)
   key('ArrowLeft',{shiftKey:true});assert.equal(v.currentTime,187.64)
   key('ArrowRight');assert.equal(v.currentTime,192.64)
   a.seek.fire('pointerdown');a.seek.value='194';a.seek.fire('input')
   rotate(true);step();await later()
   if(direct){
     assert.equal(v.src,'tall.mp4');assert.equal(v.preload,'auto');v.ready();await later()
   }else{
     assert.equal(count.fit[1],9/16)
     a.seek.fire('change')
   }
   assert.equal(v.currentTime,194);assert.equal(v.playbackRate,2);assert.equal(v.paused,false)
   win.visualViewport=Object.assign(new Element('viewport'),{width:390,height:628,scale:1})
   win.fire('resize');step()
   assert.equal(house.clientHeight,628);assert.ok(a.stage.clientHeight<=628)
   step(206.27);assert.equal(a.call.hidden,true);assert.ok(a.caption.classList.contains('child'))
   step(206.89);assert.equal(a.call.hidden,false);assert.equal(a.caption.hidden,true)
   a.play.click();assert.equal(v.paused,true)
   a.stage.fire('pointerdown',{pointerType:'touch'});a.stage.fire('click')
   assert.equal(v.paused,false);assert.equal(count.sound,1)
   assert.ok(a.pips.children[0].classList.contains('lit'))
   step(207.4,251)
   a.stage.fire('pointerdown',{pointerType:'touch'});a.stage.fire('click')
   assert.equal(count.sound,2);assert.equal(a.glass.children.length,2);assert.equal(a.call.hidden,true)
   a.play.click();key(' ');assert.equal(v.paused,false)
   step(209.27);step(209.79,255);step(210.52);a.stage.click()
   assert.equal(count.sound,2);assert.equal(v.paused,false)
   key('n');assert.equal(v.currentTime,210.52)
   step(211.5);key('arrowleft');step(209.24)
   assert.equal(count.sound,2)
   step(209.25);step(209.65,200);assert.equal(count.sound,4)
   if(params.host===false)URL.revokeObjectURL(v.src)
 }
 const slow=await mock()
 slow.a.begin.click()
 for(let i=1;i<84;i++)slow.step(i*.11,110)
 await later()
 assert.equal(slow.house.dataset.mode,'video');assert.equal(slow.v.paused,false)
 const blocked=await mock({ios:true,portrait:true,search:'?inapp=x'})
 blocked.v.blocked=true
 blocked.a.begin.click();await later();blocked.a.begin.click();await later()
 assert.equal(blocked.a.notice.hidden,false);assert.equal(blocked.a.direct.href,'tall.mp4')
 blocked.rotate(false);blocked.step();assert.equal(blocked.a.direct.href,'wide.mp4')
 blocked.v.blocked=false;blocked.a.retry.click();await later();blocked.a.begin.click();await later()
 assert.equal(blocked.v.paused,false);assert.equal(blocked.v.src,'wide.mp4')
 const lost=await mock({host:false})
 lost.a.begin.click();lost.step(142.2);lost.a.film.fire('webglcontextlost')
 assert.equal(lost.a.notice.hidden,false);assert.equal(lost.v.paused,true)
 lost.a.film.fire('webglcontextrestored');await later()
 assert.equal(lost.v.currentTime,142.2);assert.ok(lost.a.notice.hidden);assert.equal(lost.v.paused,true)
 URL.revokeObjectURL(lost.v.src)
}
async function resilience(){
 const rotateSlow=await mock({lazy:true,search:'?mode=video'})
 {
  const {a,rotate,step,v}=rotateSlow
  v.ready();a.begin.click();await later()
  step(50);a.play.click();rotate(true);step();await later()
  assert.equal(v.paused,true);assert.equal(v.readyState,0)
  step(null,1600);assert.equal(a.busy.hidden,false,'rotation should show a loading indicator')
  step(null,24000);assert.equal(a.notice.hidden,false,'timeout for a paused replacement source')
 }
 for(const cached of [true,false]){
  const {v,step,a}=await mock({search:'?mode=video'})
  a.begin.click();await later();step(.5)
  let writes=0,pos=.5
  v.buffered={start:()=>0,end:()=>cached?224:1,length:1}
  Object.defineProperty(v,'currentTime',{get:()=>pos,set:t=>{writes++;pos=t;v.seeking=true}})
  a.seek.fire('pointerdown')
  for(let i=0;i<60;i++){
    a.seek.value=String(6+3*i)
    a.seek.fire('input');step(null,16.7)
  }
  assert.equal(writes,cached?1:0,'scrubbing must not flood the decoder')
  a.seek.fire('change');await later()
  assert.equal(writes,cached?2:1);assert.equal(pos,183)
  v.pause();v.seeking=false;v.fire('seeked')
  assert.equal(a.play.title,'Play','pause delivered by platform while seeking')
  a.play.click();assert.equal(v.paused,false)
 }
 for(const [delay,fast] of [[660,false],[62,true]]){
   const {a,step,house}=await mock()
   a.begin.click();await later()
   if(fast){a.rate.click();a.speeds.children.at(-1).click()}
   for(let i=1;i<=156;i++)step(i*delay/1000*(fast?2:1),delay)
   await later()
   assert.equal(house.dataset.mode,'video','very low delivery rate '+delay)
 }
}
async function timeline(){
 const strict=process.argv.includes('--release'),missing=new Set(),cwd=process.cwd()
 const {engine}=require('../assemble.cjs')
 try{
   // Run the real cut selection, negative exposure and frame quantization. Replace
   // only texture upload, GL allocation and drawing. No videos or exports are made.
   for(const host of [true,false]){
     const body=engine({host,test:true})
     const handlers=vm.runInNewContext(body.js+';({which,gate,plateAt,negative,tracking,hasCopies:typeof makeCopies==="function",DURATION})',
       {window:{},innerWidth:1024,matchMedia:()=>({matches:false}),document:{getElementById:()=>({getContext:()=>({})})}})
     assert.equal(handlers.DURATION,224)
     if(!handlers.hasCopies)missing.add('copies.js / makeCopies')
     for(const [name,start,end] of handlers.negative){
       if(!['pane','recall','echo','terminal','answer'].includes(name))continue
       const table=handlers.tracking[name]
       if(!table){missing.add('real/'+(name==='terminal'?'lamps':name+'-marks')+'.json');continue}
       assert.equal(table.length,(end-start)*24,name+' marker count')
       assert.ok(table.every(row=>row.length>=(name==='terminal'?4:6)&&row.every(Number.isFinite)),name+' projection markers')
     }
     body.js+='\n'+`
       const checkFit=fitFilm
       develop=()=>{count.init++}
       resize=w=>{scene={};W=round(w/2)*2;H=round(W/ratio/2)*2}
       fitFilm=(w,ar,s)=>{checkFit(w,ar,s);count.fit=[W,ratio,small]}
       expose=(video,frame)=>{if(video!==document.getElementById('movie'))throw Error('unexpected video');count.uploads.push(frame)}
       photograph=t=>count.frames.push([t,which(t)])
     `
     const {a,count,step,house,v}=await mock({engine:body,host,search:'?mode=webgl',portrait:!host,rvfc:host})
     a.begin.click();await later()
     assert.equal(count.fit[1],host?2.1:9/16)
     const last=224*24,expected=[]
     for(let i=0;i<last;i++){
       const t=i/24
       step(t,1000/24,Math.floor(t*1000)/1000)
       if(!host)step(t+.009,9)
       const frame=count.frames.at(-1)
       assert.equal(frame[0],t,'frame '+i)
       assert.equal(frame[1],handlers.which(t))
       const plate=handlers.plateAt(t)
       if(['pane','desk','rail','story','commute','echo','return','home'].includes(frame[1]))assert.ok(plate,'missing negative at '+t)
       if(plate){
         expected.push(i)
         if(!handlers.tracking[plate[0]]&&['pane','echo','recall','answer'].includes(plate[0]))continue
         const p=handlers.gate(t,count.fit[1])
         assert.equal(p.eye.length,2,'eye position '+plate[0])
         assert.ok([...p.eye,...p.span,...p.shift,...p.shock].every(Number.isFinite),plate[0]+' optical data')
       }
     }
     assert.equal(house.dataset.mode,'webgl')
     assert.equal(count.frames.length,last,'single render per exposure')
     assert.deepEqual(count.uploads,expected,'plate uploads')
     if(!host)URL.revokeObjectURL(v.src)
   }
   if(missing.size){
     const message='Pending before release: '+[...missing].join(', ')
     if(strict)assert.fail(message)
     console.warn(message)
   }
   if(strict)engine({host:true,test:false})
 }finally{process.chdir(cwd)}
}
check().catch(err=>{console.error(err);process.exitCode=1})
