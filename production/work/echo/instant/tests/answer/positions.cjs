const fs=require('node:fs')
process.chdir(__dirname)
const data=JSON.parse(fs.readFileSync('star.json','utf8'))
const sm=(a,b,t)=>{let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
const ar=2.1
const rows=data.map(({frame,seconds,star:[x,y],gap})=>{
 let t=seconds-162.5
 let shiftX=.019*sm(1.87,4.94,t)-.019*sm(5.68,6.84,t)
 let shiftY=.048*sm(1.88,4.7,t)-.048*sm(5.65,6.78,t)
 let src=[x/1920,1-y/1440]
 let span=4/(3*ar)
 return {frame,seconds,source:[x,y],shader:src,
  wide:[src[0],.5-(src[1]-.5-shiftY*sm(.998,.59,span))/span],
  phone:[.5+(src[0]-.5-shiftX)/(.75*9/16),1-src[1]],gapMm:gap*1000}
})
console.log(rows.filter(r=>[110,123,133].includes(r.frame)))
fs.writeFileSync('positions.json',JSON.stringify(rows,null,1))
