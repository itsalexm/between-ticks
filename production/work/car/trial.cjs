const fs=require("fs")
let src=fs.readFileSync(__dirname+"/railcar.js","utf8").replace(/^\ufeff/,'')
const build=eval("(()=>{"+src+"; return buildTrainCar})()")
let shapes=[]
let budget=0,error=0,flats=0
function quad(a,b,c,d,col,m,r,e){
 shapes.push([a,b,c,d,col,m,r,e]);budget+=2
 const ok=v=>v.every(Number.isFinite)
 if(!ok([...a,...b,...c,...d,col,m,r,e]))error++
 const area=(v,w)=>{
   const [x,y,z]=v.map((x,i)=>x-a[i]),[X,Y,Z]=w.map((x,i)=>x-a[i]);
   return Math.hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)
 }
 if(area(b,c)<1e-12||area(c,d)<1e-12)flats++
}
function box(x,y,z,w,h,d,...args){
 const p=[]
 for(let j=0;j<8;j++)p.push([x+(j&1?w:-w)/2,y+(j&2?h:-h)/2,z+(j&4?d:-d)/2])
 for(let f of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])quad(...f.map(i=>p[i]),...args)
}
function disc(x,y,z,r,...args){
 let q=i=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16),z]
 for(let k=1;k<31;k+=2)quad(q(0),q(k),q(k+1),q(k+2),...args)
}
let sign=(x,y,z,w,h,key)=>box(x,y,z,w,h,.001,key==='mark'?0xffefd1:0xfa9832,.1,.9,1)
let A={box,quad,disc,sign}
for(let cab of [false,true]){
 shapes=[];error=flats=budget=0
 build(A,cab)
 console.log(cab?"Cab":"Follow",budget,error,flats)
 if(budget>(cab?24000:15000)||error||flats)throw Error("Train mesh check failed")
}
module.exports={build,A,shapes}
