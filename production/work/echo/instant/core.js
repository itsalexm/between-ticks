'use strict'
const $=id=>document.getElementById(id), screenGL=$('film'), gl=screenGL.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
if(!gl)throw Error("Please open Between Ticks in a WebGL 2 browser with hardware acceleration.")
const {atan2,atan,pow,min,max,abs,floor,sin,cos,tan,hypot,exp,round,sqrt,PI}=Math,TAU=2*PI
const sat=x=>min(max(x,0),1),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x),sm=(a,b,t)=>smooth(sat((t-a)/(b-a))),mod=(x,y)=>x-y*floor(x/y)
const add=(p,q)=>p.map((x,i)=>x+q[i]),sub=(p,q)=>p.map((x,i)=>x-q[i]),mul=(a,b)=>a.map(x=>x*b),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),norm=a=>mul(a,1/(hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerpVec=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const rng=seed=>()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
const hex=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]
let W,H,scene,ref,glowA,glowB
function tex(data=null,w=1,h=1,mode=0){
 const t=gl.createTexture(),m=gl.TEXTURE_2D
 gl.bindTexture(m,t)
 if(data)gl.texImage2D(m,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,data)
 else gl.texImage2D(m,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
 gl.texParameteri(m,gl.TEXTURE_MIN_FILTER,data?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
 gl.texParameteri(m,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(m,k,mode?gl.REPEAT:gl.CLAMP_TO_EDGE)
 if(data)gl.generateMipmap(m)
 return t
}
function fb(w,h,depth=true){
 let t=tex(null,w,h),frame=gl.createFramebuffer(),d
 gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)
 if(depth){
  d=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,d);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0)
 }
 return {t,d,bind(){gl.bindFramebuffer(gl.FRAMEBUFFER,frame);gl.viewport(0,0,w,h)},free(){gl.deleteFramebuffer(frame);gl.deleteTexture(t);if(d)gl.deleteTexture(d)}}
}
let ratio=2.16,small=matchMedia("(pointer:coarse)").matches||innerWidth<800
function resize(w){
 W=round(w/2)*2;H=round(W/ratio/2)*2;screenGL.width=W;screenGL.height=H
 for(let f of [scene,ref,glowA,glowB])if(f)f.free()
 scene=fb(W,H);ref=fb(round(W*.62),round(H*.62));glowA=fb(W>>2,H>>2,false);glowB=fb(W>>2,H>>2,false)
}
function program(v,f,label){
 const p=gl.createProgram()
 for(let [type,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;\n'+code)
  gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(label+' '+gl.getShaderInfoLog(s))
  gl.attachShader(p,s)
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(label+' '+gl.getProgramInfoLog(p))
 const uni={},samplers=new Map()
 for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){let k=gl.getActiveUniform(p,i).name;uni[k]=gl.getUniformLocation(p,k);let type=gl.getActiveUniform(p,i).type;if(type===gl.SAMPLER_2D||type===gl.SAMPLER_3D)samplers.set(k,type===gl.SAMPLER_3D?gl.TEXTURE_3D:gl.TEXTURE_2D)}
 return (data,bindings={})=>{
  gl.useProgram(p)
  for(let k in data){let l=uni[k],val=data[k];if(l==null)continue
    if(typeof val==='number')gl.uniform1f(l,val);else gl['uniform'+val.length+'fv'](l,val)}
  let i=0
  for(let k in bindings){if(!samplers.has(k))continue
   gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(samplers.get(k),bindings[k])
   gl.uniform1i(uni[k],i++)}
 }
}
function mesh(arr,layout,index=null){
 let vao=gl.createVertexArray();gl.bindVertexArray(vao)
 const stride=layout.reduce((x,y)=>x+y),count=index?index.length:arr.length/stride
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW)
 let at=0
 layout.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,at*4);at+=n})
 if(index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(index),gl.STATIC_DRAW)}
 gl.bindVertexArray(null)
 return(inst=1)=>{
  gl.bindVertexArray(vao)
  if(index)gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_INT,0,inst)
  else gl.drawArraysInstanced(gl.TRIANGLES,0,count,inst)
  gl.bindVertexArray(null)
 }
}
function geom(){
 let vertices=[],indices=[],code=0
 const api={type(x){code=x;return api},quad,box,sign,disc,pipe,print,finish(){let m=mesh(vertices,[3,3,3,4,2],indices);vertices=[];indices=[];return m}}
 function quad(a,b,c,d,color,metal=.45,rough=.4,em=0,kind=code,uv=[0,0,1,1]){
  let n=norm(cross(sub(b,a),sub(d,a))),id=vertices.length/15,co=hex(color)
  let j=0
  for(let p of [a,b,c,d]){vertices.push(...p,...n,...co,metal,rough,em,kind,uv[(j===1||j===2)?2:0],uv[j<2?3:1]);j++}
  indices.push(id,id+1,id+2,id,id+2,id+3)
 }
 function box(x,y,z,w,h,d,...style){
  let l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,k=z-d*.5,f=z+d*.5
  quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],...style)
  quad([r,b,k],[l,b,k],[l,t,k],[r,t,k],...style)
  quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],...style)
  quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],...style)
  quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],...style)
  quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],...style)
 }
 function print(center,axis,width,height,key,luma=1){
  let [x,y,z]=center,u=mul(axis,width*.5),A=[x,y-height*.5,z],B=[x,y+height*.5,z]
  let [l,t,r,b]=slices[key]||slices.mark
  quad(sub(A,u),add(A,u),add(B,u),sub(B,u),0xffffff,.14,.46,luma,7,[l,t,r,b])
 }
 function sign(x,y,z,w,h,k){print([x,y,z],[1,0,0],w,h,k,k==='service'?1.8:1)}
 function disc(x,y,z,r,...st){
  for(let i=0;i<24;i++){let a=TAU*i/24,b=a+TAU/24
   quad([x,y,z],[x+r*cos(a),y+r*sin(a),z],[x+r*cos(b),y+r*sin(b),z],[x+r*cos(b),y+r*sin(b),z],...st)}
 }
 function pipe(a,b,r,color,metal=.65,rough=.28,em=0,steps=8){
  let D=norm(sub(b,a)),X=norm(cross(D,abs(D[1])>.9?[1,0,0]:[0,1,0])),Y=cross(D,X)
  let edge=k=>add(mul(X,r*cos(k)),mul(Y,r*sin(k)))
  for(let i=0;i<steps;i++){let u=edge(i*TAU/steps),v=edge((i+1)*TAU/steps)
    quad(add(a,u),add(a,v),add(b,v),add(b,u),color,metal,rough,em)}
 }
 return api
}
const quadShader='out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}'
function full(){gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}
let maps={},slices={}
async function bitmap(uri){
 const i=new Image();i.src=uri;await i.decode();return i
}
