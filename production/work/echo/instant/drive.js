// Author live control points from the exact geometry of the held master.
// One atlas per aperture, with no browser-side scene compilation or readback.
let cameraPull=0
async function printControl(p){
 const which=p.get('poses'),isClock=which==='clock',plug=which==='socket',portrait=p.has('phone')
 if(!['clock','dawn','socket'].includes(which))throw Error('Unknown pose')
 const status=$('report'),target=$('samples')
 const hold=BEATS.find(b=>b.id===which).at/24
 ratio=portrait?9/16:2.1
 small=false;await develop([hold])
 const size=isClock?864:plug?(portrait?756:864):812
 const tileW=isClock?644:plug?512:600,tileH=isClock?648:plug?(portrait?1008:810):600
 const cols=isClock?6:plug?8:5,rows=isClock?6:plug?(portrait?4:5):4,count=rows*cols
 const outW=portrait?size:round(ratio*size*.5)*2,outH=portrait?round(size*.5/ratio)*2:size
 let result=paint(tileW*cols,tileH*rows),unit=paint(outW,outH)
 resize(outW*1.74)
 let compose=cinemaCamera(outW,outH,1,.01)
 result.canvas.style.maxHeight='100vh';target.replaceChildren(result.canvas)
 for(let i=0;i<count;i++){
  cameraPull=i/(count-1)
  compose(hold+(plug?.5*cameraPull:0),unit)
  let x=outW/2+(isClock?-371:plug?-256:-300),y=plug?outH-tileH:outH/2+(isClock?-419:-300)
  result.drawImage(unit.canvas,x,y,tileW,tileH,i%cols*tileW,floor(i/cols)*tileH,tileW,tileH)
  status.textContent='Exposing '+(i+1)+' of '+count
  await new Promise(r=>setTimeout(r,17))
 }
 let name='live-'+which+'-'+(portrait?'phone':'wide')
 let jpeg=await new Promise(r=>result.canvas.toBlob(r,'image/jpeg',.947))
 const write=await fetch('/still?name='+name,{method:'POST',body:jpeg})
 if(!write.ok)throw Error('check pose '+name)
 status.textContent='Ready · '+name
}
printControl(new URLSearchParams(location.search)).catch(e=>$('report').textContent='Error '+e+' '+String(e.stack).slice(0,550))
