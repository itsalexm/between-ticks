const fs=require('fs')
const file=fs.readFileSync('../../car/railcar.js','utf8')
const build=new Function(file+';return buildTrainCar')()
for(let cab of [true,false]){
 let out=[]
 function quad(a,b,c,d,C,m=.4,r=.42,e=0){out.push([[a,b,c,d].map(([x,y,z])=>[x,-z,y]),C,m,r,e])}
 function box(x,y,z,w,h,d,...s){
  let l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,k=z-d*.5,f=z+d*.5
  quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],...s)
  quad([r,b,k],[l,b,k],[l,t,k],[r,t,k],...s)
  quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],...s)
  quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],...s)
  quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],...s)
  quad([l,b,k],[r,b,k],[r,b,f],[l,b,f],...s)
 }
 function disc(x,y,z,r,...s){
  for(let i=0;i<32;i++){
   let a=i*Math.PI/16,b=a+Math.PI/16
   quad([x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],[x,y,z],...s)
  }
 }
 build({quad,box,disc,sign:()=>{}},cab)
 fs.writeFileSync((cab?'cab':'coach')+'.json',JSON.stringify(out))
}
