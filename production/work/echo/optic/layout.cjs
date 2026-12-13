
const fs=require('fs'),zlib=require('zlib')
const core=fs.readFileSync('work/night/core.js','utf8')
const src=fs.readFileSync('work/echo/optic/optic.js','utf8')
const code=core.slice(core.indexOf('const {atan2'),core.indexOf('let W,H'))+core.slice(core.indexOf('const quadShader'),core.indexOf('function full'))+src
const tw=278,th=156
let small=true,u={},W=tw*6,H=th*7,gl=new Proxy({},{get(){return ()=>{}}}),scene={bind(){}},maps={},full=()=>{},fb=()=>scene
const B=Buffer.alloc(H*(W*3+1),0),Z=new Float32Array(W*H)
let cx,cy
function program(v,f,k){return q=>{u={...u,...q}}}
function mesh(v,l,i){return (n=1)=>{
 let {eye,rt,up,fw,zoom,t,ar,clipNear,cut,group}=u
 for(let id=0;id<n;id++)for(let j=0;j<v.length;j+=48){
  if(v[j+9]==5&&v[j+2]>cut)continue
  function project(k){
   let a=v[k]-eye[0],b=v[k+1]-eye[1],z=v[k+2]-eye[2]
   if(group==1)z+=id*600
   if(group>=2){let ww=group==2?15:group==3?9:5;let hh=group==2?9:group==3?7:3;a+=(id%ww-(ww-1)/2)*17.8;b+=(Math.floor(id/ww)-(hh-1)/2)*16.8}
   let dot=e=>e[0]*a+e[1]*b+e[2]*z
   let d=1/dot(fw)
   return [cx+dot(rt)*d*th*.5/zoom,cy-dot(up)*d*th*.5/zoom,d]
  }
  let a=project(j),b=project(j+12),d=project(j+24),e=project(j+36)
  let rgb=v.slice(j+6,j+9).map(x=>Math.min(255,x*255*(.75+.34*v[j+5]+.21*v[j+4])))
  triangle(a,b,d,rgb);triangle(a,d,e,rgb)
 }
}}
const sub=(a,b)=>a.map((x,i)=>x-b[i])
let pv=fs.readFileSync('work/car/preview.cjs','utf8')
let triangle=eval("("+pv.slice(pv.indexOf('function triangle'),pv.indexOf('let bad')).replace("Math.max(0,","Math.max(cx-tw/2+2,").replace("Math.max(0,","Math.max(cy-th/2+2,").replace("Math.min(W-1,","Math.min(cx+tw/2-1,").replace("Math.min(H-1,","Math.min(cy+th/2-1,")+")")
let build=eval("(()=>{"+code+";return makeOptic})()")
let run=build()
let times=Array.from({length:42},(_,k)=>14.13+k*.121)
for(let k=0;k<42;k++){
 cx=(k%6)*tw+tw/2;cy=Math.floor(k/6)*th+th/2
 run(times[k],1.78)
}
eval(pv.slice(pv.indexOf('function u32')).replace('preview.png','layout.png'))

