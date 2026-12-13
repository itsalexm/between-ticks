async function inspect(){
 let p=new URLSearchParams(location.search),times=(p.get('t')||'0').split(',').map(Number)
 let img=$('img')
 ratio=p.has('phone')?.52:2.16
 small=p.has('phone')
 await setup()
 if(p.has('encode'))return outputMovie(p)
 resize(+p.get('w')||(small?520:times.length===1?1500:859))
 img.textContent=''
 img.style.gridTemplateColumns='repeat('+(small?times.length:times.length>1?2:1)+',1fr)'
 for(let t of times){
  draw(t);let c=paint(W,H);c.drawImage(screenGL,0,0);img.append(c.canvas)
 }
 let e=gl.getError()
 img.setAttribute('aria-label',e?'Error '+e:'Complete')
}
inspect().catch(e=>{$('img').textContent='Error '+e+' '+e.stack})
async function outputMovie(p){
 let mobile=p.has('phone')
 ratio=mobile?9/16:2.16
 resize(mobile?720:1440)
 let c=paint(W,H)
 let img=$('img'),msg=document.createElement('p')
 img.textContent='';img.append(msg);img.append(c.canvas)
 let begin=performance.now()
 async function send(i,body){
   let r=await fetch('/encode?frame='+i+(mobile?'&phone':''),{method:'POST',body})
   let m=await r.text()
   if(m!=='ok')throw Error(m)
 }
 for(let i=0;i<4800;i+=12){
  let out=[]
  for(let j=0;j<12;j++){
   draw((i+j)/24)
   c.drawImage(screenGL,0,0)
   if(gl.isContextLost())throw Error('Context lost')
   out.push(await new Promise(done=>c.canvas.toBlob(done,'image/jpeg',.948)))
  }
  await send(i,new Blob(out))
  msg.textContent='Rendering '+i+' / 4800 at '+((i+12)/((performance.now()-begin)/1000)).toFixed(1)+' fps'
 }
 await send(4800,'');msg.textContent='Master ready'
}
