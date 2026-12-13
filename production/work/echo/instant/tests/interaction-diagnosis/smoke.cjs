'use strict'
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert').strict
process.chdir(__dirname)
const noop=()=>{}
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get(obj,k){return obj[k]??noop}})
const markup=fs.readFileSync(process.argv.includes('--proof')?'proof.html':'../../../../../outputs/Between Ticks - Interaction Studies.html','utf8')
const code=markup.match(/<script>([\s\S]*?)<\/script>/)[1]
for(let [w,h] of [[1320,629],[343,317],[600,246]]){
 let time=10
 function fake(){
  return {style:{},readyState:3,currentTime:0,naturalWidth:1600,children:[],append(...kids){this.children.push(...kids)},appendChild(k){this.children.push(k)},
   replaceChildren(...kids){this.children=kids},setAttribute(k,v){this[k]=v},setPointerCapture(id){this.id=id},hasPointerCapture(id){return id===this.id},releasePointerCapture(){this.id=null},
   getBoundingClientRect(){return {width:w,height:h,left:0,top:0}},getContext(){return ctx},
   play:()=>Promise.resolve(),pause:noop,load:noop}
 }
 const items={}
 const doc={createElement:fake,getElementById:id=>items[id]??=fake(),querySelectorAll:()=>items.scenes.children,addEventListener:noop,hidden:false}
 const context=vm.createContext({document:doc,window:{addEventListener:noop},Image:fake,devicePixelRatio:2,performance:{now:()=>time*1000},matchMedia:()=>({matches:false}),requestAnimationFrame:noop})
 const js=s=>vm.runInContext(s,context)
 js(code)
 const draw=(life=.016)=>{time+=life;js('paint('+time*1000+')')}
 const point=(method,x,y)=>{
  let u=Math.max(w*914/1920,h)
  items.view['onpointer'+method]({isPrimary:true,button:0,pointerId:31,clientX:w/2+x*u,clientY:h/2+y*u,preventDefault:noop})
  draw()
 }
 const gesture=(a,b)=>{point('down',...a);point('move',...b);point('up',...b)}
 const choices=[
 [0,0,[.146,-.362],[.186,-.344]],
 [0,1,[-.086,.16],[-.188,.115]],
 [1,0,[0,0],[0,0]],
 [1,1,[-.127,-.133],[0,0]],
 [2,0,[0,.087],[0,-.235]],
 [2,1,[0,.087],[-.32,.087]],
 [2,1,[0,.087],[.123,-.059]],
 [2,1,[0,.238],[.105,.015]],
 [2,1,[0,.076],[-.136,-.115]],
 [3,0,[0,0],[0,0]],
 [4,0,[0,0],[.24,.11]],
 [5,0,[.22,.21],[.22,.21]]
 ]
 for(let [index,variation,a,b] of choices){
  js('choose('+index+','+variation+')');draw()
  gesture([-.48,.37],[-.48,.37])
  assert(!js('begin'))
  if(index===3){point('down',...a);draw(.7);point('up',...b)}
  else if(index===5){gesture(a,b);assert(js('first&&!begin'));gesture(a,b)}
  else gesture(a,b)
  assert(js('begin>0'),String([index,variation]))
  if(index===2)assert.equal(items.roll.currentTime,.5)
  items.roll.currentTime+=.13;draw(.13)
  items.roll.currentTime=1.88;draw(1.75)
  assert(!js('begin||drag'))
  const e={key:' ',preventDefault:noop}
  items.view.onkeydown(e)
  if(index===5)items.view.onkeydown(e)
  draw(.68)
  assert(js('begin>0'),'keyboard '+String([index,variation]))
 }
 js('choose(0)');point('down',.146,-.362);point('move',.187,-.34);point('move',.146,-.362);point('up',.146,-.362)
 assert(!js('begin||drag'))
 js('choose(2)');point('down',0,.087);point('move',0,-.246);assert(js('p>.9'));point('move',0,.083);assert(js('p<.02'));point('up',0,.083)
 assert(!js('begin||drag'))
 js('choose(2,1)');point('down',0,.087);point('move',.1,-.16);point('cancel',.1,-.16);assert(!js('begin||drag'))
 console.log(w,h,'all pointer and key paths passed')
}
