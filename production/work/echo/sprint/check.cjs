
const fs=require('fs'),cp=require('child_process')
const core=fs.readFileSync('work/echo/core.js','utf8')
const src=fs.readFileSync('work/echo/sprint/sprint.js','utf8')
const code=core.slice(core.indexOf('const {atan2'),core.indexOf('let W,H'))+core.slice(core.indexOf('function geom'),core.indexOf('async function bitmap'))+';slices.mark=[0,0,1,1];'+fs.readFileSync('work/car/railcar.js','utf8')+src
let programs=[],meshes=[],small=false,W=1280,H=720,scene={bind(){}},ref=scene,fb=()=>scene,tris=0,shots={clock(){}}
const gl=new Proxy({},{get(){return ()=>{}}})
function program(v,f,k){programs.push([v,f,k]);return q=>{}}
function mesh(v,l,i){meshes.push([v,l,i]);console.log('tris',i.length/3,v.every(Number.isFinite));return (n=1)=>tris+=i.length*n/3}
for(small of [true,false]){
 let build=eval("(()=>{"+code+";return makeSprint})()")
 let run=build()
 for(let [v,f,label] of programs){
  for(let [s,ext] of [[v,'vert'],[f,'frag']]){
   let file='work/echo/sprint/validate.'+ext
   fs.writeFileSync(file,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+s)
   let r=cp.spawnSync('glslangValidator',[file],{encoding:'utf8'})
   if(r.status!==0) console.log(label,r.stdout,r.stderr)
  }
 }
 let arr=[]
 for(let t=0;t<=10;t+=.5){tris=0;run(t,.52,{});arr.push(tris)}
 console.log(arr.join(' '))
 programs=[];meshes=[]
}

