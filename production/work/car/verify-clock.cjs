
const fs=require('fs'),cp=require('child_process')
const core=fs.readFileSync('work/night/core.js','utf8')
const src=fs.readFileSync('work/car/clockwork.js','utf8')
const code=core.slice(core.indexOf('const {atan2'),core.indexOf('let W,H'))+core.slice(core.indexOf('const quadShader'),core.indexOf('function full'))+src
let programs=[],meshes=[],small=false
function program(v,f,k){programs.push([v,f,k]);return ()=>{}}
function mesh(v,l,i){meshes.push([v,l,i]);console.log('tris',i.length/3,v.every(Number.isFinite),Math.max(...i.slice(-20))<v.length/14);return ()=>{}}
for(small of [true,false]){
 let build=eval("(()=>{"+code+";return makeClockwork})()")
 let run=build()
 for(let [v,f,label] of programs){
  for(let [s,ext] of [[v,'vert'],[f,'frag']]){
   let file='work/car/validate.'+ext
   fs.writeFileSync(file,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n'+s)
   let r=cp.spawnSync('glslangValidator',[file],{encoding:'utf8'})
   if(r.status!==0) console.log(label,r.stdout,r.stderr)
  }
 }
 programs=[];meshes=[]
}

