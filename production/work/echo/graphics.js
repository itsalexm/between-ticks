
function paint(w,h){
 let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
}
function graphics(){
 let scale=small?.5:1;const c=paint(4096*scale,4096*scale),ink='#0b1016',chalk='#f3f2df',gold='#ffc052',red='#e44320'
 c.scale(scale,scale)
 function region(k,x,y,w,h,f){
  c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
  slices[k]=[(x+2)/4096,(y+2)/4096,(x+w-2)/4096,(y+h-2)/4096]
  c.fillStyle=ink;c.fillRect(0,0,w,h);f(w,h);c.restore()
 }
 const text=(s,x,y,size,color=chalk,align='left',weight=600,font='Arial')=>{
  c.font=weight+' '+size+'px '+font;c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y)
 }
 function badge(x,y,r){
   c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=red;c.fill()
   c.strokeStyle='#fff2d8';c.lineWidth=r*.145;c.beginPath()
   for(let i=0;i<=140;i++){let t=i*TAU/140;c.lineTo(x+.727*r*cos(t),y+.36*r*sin(2*t))}
   c.stroke()
 }
 function led(s,x,y,size,clr,w,h){
  c.shadowColor=clr;c.shadowBlur=12;text(s,x,y,size,clr,'left',700,'monospace')
  c.shadowBlur=0;c.fillStyle='rgba(9,4,0,.44)'
  for(let i=0;i<w;i+=6)c.fillRect(i,0,1.6,h)
  for(let j=0;j<h;j+=6)c.fillRect(0,j,w,1.6)
 }
 region('mark',0,0,256,256,()=>badge(128,128,124))
 region('service',264,0,1024,202,(w,h)=>led('NIGHT LINE',50,150,152,'#ffad37',w,h))
 region('start',0,280,2048,476,(w,h)=>{
  badge(162,145,116)
  text('Singularity',334,210,188)
  text('→',1712,212,234)
  c.fillStyle='#647580';c.fillRect(8,290,w-16,4)
  text('Night Line',63,420,92,'#ced4d8')
  led('APPROACHING',1190,424,116,'#ffab24',w,h)
 })
 region('end',0,768,2048,476,(w,h)=>{
  badge(162,145,116)
  text('Singularity',334,210,188);text('→',1712,212,234)
  c.fillStyle='#647580';c.fillRect(8,290,w-16,4);text('Arrival',63,420,92)
  led('YESTERDAY',1210,424,136,'#ffaf29',w,h)
 })
 region('name',0,1252,1700,421,(w,h)=>{
  c.fillStyle=chalk;c.fillRect(0,0,w,h);c.fillStyle='#132339';c.fillRect(0,366,w,55)
  c.fillStyle=red;c.fillRect(0,367,340,54)
  badge(183,183,124);text('The Present',391,254,202,ink)
 })
 region('direction',1708,1252,1344,385,()=>{
  text('↑',44,279,296,gold);text('Way out',277,255,198,gold)
  text('↗',1058,255,205)
 })
 region('gap',0,1680,1970,174,()=>{
   c.fillStyle='#ffbc38';c.fillRect(0,0,1970,174);text('STAND BEHIND THE YELLOW LINE',983,123,100,ink,'center',800)
 })
 region('board',2060,2,1940,590,(w,h)=>{
  text('NIGHT LINE',53,104,73);badge(1818,76,56)
  c.fillStyle='#354250';c.fillRect(53,151,1820,4)
  led('Last train',74,326,151,'#ffa623',w,h);led('Do not board',74,506,137,'#ffc060',w,h)
 })
 region('logo',2060,610,1910,600,(w,h)=>{
   c.fillStyle='#cd371c';c.fillRect(0,0,w,h);text('NIGHT LINE',960,423,305,'#f6debb','center',900)
 })
 for(let i=0;i<6;i++)region('ad'+i,i*527,1910,512,768,()=>{if(typeof drawPoster==='function')drawPoster(c,i)})
 const ads=[['ECHO','#fc7e41'],['MOTEL','#ff466b'],['KIRI','#71fefe'],['ON AIR','#ffcb45'],['OPEN','#e2ffbd'],['FUTURE','#ffae8c']]
 for(let i=0;i<6;i++)region('neon'+i,i*606,2714,588,200,(w,h)=>{
  c.shadowBlur=21;c.shadowColor=ads[i][1];text(ads[i][0],294,151,i===5||i===3?124:157,ads[i][1],'center',700)
 })
 region('vert',3480,1284,459,1680,()=>{
   for(let [j,t] of Array.from('HOTEL').entries())text(t,229,286+j*315,285,'#ff584e','center')
 })
 region('caution',0,2960,1740,288,(w,h)=>{
  c.fillStyle='#aaa688';c.fillRect(0,0,w,h);c.fillStyle=red;c.fillRect(8,8,1724,93)
  text('DANGER     HIGH VOLTAGE',870,83,82,'#fffade','center',800)
  text('DO NOT ENTER',870,253,159,'#1b1e1f','center',800)
 })
 maps.pages=tex(c.canvas);c.canvas.width=c.canvas.height=1
 let r=rng(76878),j=paint(2048*scale,2048*scale);j.scale(scale,scale)
 for(let k=0;k<256;k++){
  let x=(k%16)*128,y=(k>>4)*128
  j.save();j.translate(x,y);j.beginPath();j.rect(0,0,128,128);j.clip()
  let f=(x,y,w,h,c)=>{j.fillStyle=c;j.fillRect(x,y,w,h)}
  let gr=j.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#a99988');gr.addColorStop(.15,'#faf3eb');gr.addColorStop(.81,'#777573');gr.addColorStop(1,'#23252b')
  f(0,0,128,128,gr);f(0,0,128,r()*23,'#3e3c38')
  let cols=1+floor(r()*3)
  for(let b=0;b<cols;b++){
   let l=r()*128
   f(l,11+r()*26,11+r()*37,4,'#ffffff')
   f(l,32,3.3,74,'#474645')
  }
  for(let n=0;n<11;n++){
   let w=7+r()*29,h=r()**2*64,a=r()*128
   f(a,118-h,w,h+12,r()>.43?'#403f40':'#282932')
   if(r()>.5)f(a,115-h,11,2,'#fffde0')
  }
  if(r()<.49){let h=24+r()*102
   for(let t=0;t<h;t+=4)f(0,t,128,2.4,'rgba(18,19,25,.7)')
  }
  f(0,0,128,6,'#101010');f(0,115,128,13,'#17171b')
  for(let i=0;i<128;i+=64)f(i,0,5,128,'#161719')
  j.restore()
 }
 maps.rooms=tex(j.canvas);j.canvas.width=j.canvas.height=1
}





