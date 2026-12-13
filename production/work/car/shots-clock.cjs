
const fs=require('fs'),zlib=require('zlib')
const core=fs.readFileSync('work/night/core.js','utf8')
const src=fs.readFileSync('work/car/clockwork.js','utf8')
const code=core.slice(core.indexOf('const {atan2'),core.indexOf('let W,H'))+core.slice(core.indexOf('const quadShader'),core.indexOf('function full'))+src
let small=true,u={},W=1260,H=1180,gl=new Proxy({},{get(){return ()=>{}}}),scene={bind(){}},maps={},full=()=>{},fb=()=>scene
const B=Buffer.alloc(H*(W*3+1),0),Z=new Float32Array(W*H)
let cx,cy
function program(v,f,k){return q=>{u={...u,...q}}}
function mesh(v,l,i){return n=>{
 let {eye,rt,up,fw,fov,t,dial,sec,ratio,space,burst,mode}=u
 if(mode>2.5)return
 let {sin,cos,pow,max}=Math
 for(let id=0;id<(n||1);id++)for(let j=0;j<v.length;j+=56){
  let angle=v[j+12]*sec+v[j+13]
  if(v[j+12]>99.5)angle=-dial
  if(v[j+12]>100.5)angle=.58*sin((t*.918+.03*sec)*2.39+id*1.737)
  let c=cos(angle),s=sin(angle),piv=v[j+10],p=v[j+11]
  function project(k){
   let x=v[k]-piv,y=v[k+1]-p,z=v[k+2]-eye[2]
   if(mode>.5)z+=id*6.1+(mode>1.5?4:1.5)
   let a=x*c-y*s+piv-eye[0],b=x*s+y*c+p-eye[1],dot=e=>e[0]*a+e[1]*b+e[2]*z
   let d=1/dot(fw)
   return [cx+dot(rt)*d*59/fov,cy-dot(up)*d*59/fov,d]
  }
  let a=project(j),b=project(j+14),d=project(j+28),e=project(j+42)
  let rgb=v.slice(j+6,j+9).map(x=>Math.min(255,x*255*(.54+.5*v[j+5]+v[j+9])))
  triangle(a,b,d,rgb);triangle(a,d,e,rgb)
 }
}}
const sub=(a,b)=>a.map((x,i)=>x-b[i])
let pv=fs.readFileSync('work/car/preview.cjs','utf8')
let triangle=eval("("+pv.slice(pv.indexOf('function triangle'),pv.indexOf('let bad')).replace("Math.max(0,","Math.max(cx-104,").replace("Math.max(0,","Math.max(cy-58,").replace("Math.min(W-1,","Math.min(cx+104,").replace("Math.min(H-1,","Math.min(cy+58,")+")")
let build=eval("(()=>{"+code+";return makeClockwork})()")
let run=build()
for(let k=0;k<60;k++){
 cx=(k%6)*210+105;cy=Math.floor(k/6)*118+59
 run(k*.4,1.78)
}
eval(pv.slice(pv.indexOf('function u32')).replace('preview.png','test-shots.png'))


