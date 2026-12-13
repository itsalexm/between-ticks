
const {shapes}=require('./trial.cjs')
const fs=require('fs'),zlib=require('zlib')
const [W,H]=[1450,900], B=Buffer.alloc(H*(W*3+1)), Z=new Float32Array(W*H)
let cam=[-3.5,2.59,4.49], eye=[.04,1.91,-1.83], fov=1.02
if(process.argv[2]==='front'){cam=[-.6,2.31,4.58]; eye=[0,1.97,0]; fov=.67}
if(process.argv[2]==='side'){cam=[-3.67,2.43,-2.91];eye=[-1.51,2.22,-3.92];fov=.55}
if(process.argv[2]==='side2'){cam=[-2.25,2.45,-2.33];eye=[-1.49,2.22,-3.72];fov=.45}
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const norm=a=>a.map(x=>x/Math.hypot(...a))
let F=norm(sub(eye,cam)),R=norm(cross(F,[0,1,0])),U=cross(R,F)
function project(p){
 const d=sub(p,cam), f=1/dot(F,d)
 return [W*.5+W*fov*dot(R,d)*f,H*.5-W*fov*dot(U,d)*f,f]
}
function triangle(a,b,c,rgb){
 if(Math.min(a[2],b[2],c[2])<0)return
 const [x,y,z]=a,[p,q,r]=sub(b,a),[u,v,w]=sub(c,a)
 let t=p*v-q*u
 if(!t)return
 const xb=Math.max(0,Math.ceil(Math.min(x,x+p,x+u))), xe=Math.min(W-1,Math.floor(Math.max(x,x+p,x+u)))
 const yb=Math.max(0,Math.ceil(Math.min(y,y+q,y+v))), ye=Math.min(H-1,Math.floor(Math.max(y,y+q,y+v)))
 for(let j=yb;j<=ye;j++)for(let i=xb;i<=xe;i++){
  const s=((i-x)*v-(j-y)*u)/t,h=(p*(j-y)-q*(i-x))/t
  if(s<0||h<0||s+h>1)continue
  const d=z+s*r+h*w,l=j*W+i
  if(d<Z[l])continue
  Z[l]=d
  for(let k=0;k<3;k++)B[3*l+j+1+k]=rgb[k]
 }
}
let bad=0,lo=[999,999,999],hi=[-999,-999,-999]
for(let [a,b,c,d,k,m,t,e] of shapes){
 const N=norm(cross(sub(b,a),sub(c,a)))
 if(!Number.isFinite(N[0]))bad++
 for(let p of [a,b,c,d])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}
 const light=norm([-.82,1,.77]),eye=norm(sub(cam,a)),incidence=dot(N,light)
 let sat=.33+.66*Math.max(0,incidence)+Math.sqrt(e)
 let gloss=(1-t)*Math.max(0,(dot(N,eye)*2*incidence-dot(eye,light)))**(6+60*(1-t))
 let col=[16,8,0].map(u=>Math.min(255,Math.round(((k>>u)&255)*sat+gloss*179)))
 ;[a,b,c,d]=[a,b,c,d].map(project)
 triangle(a,b,c,col);triangle(a,c,d,col)
}
console.log('Bounds',lo,hi,'invalid normals',bad)
function u32(i){const b=Buffer.alloc(4);b.writeUInt32BE(i>>>0);return b}
function chunk(n,b){
 let p=Buffer.concat([Buffer.from(n),b]),crc=-1
 for(let v of p){crc^=v;for(let j=0;j<8;j++)crc=crc>>>1^(crc&1?0xedb88320:0)}
 return Buffer.concat([u32(b.length),p,u32(~crc)])
}
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(W),u32(H),Buffer.from([8,2,0,0,0])])),chunk('IDAT',zlib.deflateSync(B)),chunk('IEND',Buffer.alloc(0))])
fs.writeFileSync(__dirname+'/preview.png',png)

