// Photograph the share card from a new viewing aperture of the train shot.
async function printCard(){
 const status=$('report'),target=$('samples')
 let page=new URLSearchParams(location.search)
 const D=2,w=1200,h=630
 const t=+(page.get('time')||'13.58')
 ratio=w/h;small=false;await develop([t])
 let a=paint(w*D,h*D)
 resize(w*D)
 let plate=await developSource(t,false)
 expose(plate,round(24*t));photograph(t)
 a.drawImage(screenGL,0,0)
 a.scale(D,D)
 const l=a.createLinearGradient(0,0,735,0)
 l.addColorStop(0,'rgba(2,5,12,.59)')
 l.addColorStop(.71,'rgba(2,6,15,.15)')
 l.addColorStop(1,'rgba(2,6,15,0)')
 a.fillStyle=l;a.fillRect(0,0,w,h)
 const edge=a.createRadialGradient(644,296,230,644,296,680)
 edge.addColorStop(0,'rgba(1,3,6,0)')
 edge.addColorStop(1,'rgba(1,3,9,.38)')
 a.fillStyle=edge;a.fillRect(0,0,w,h)
 const graphic=wordmark.replace('fill="currentColor"','width="1588" height="628" fill="#fffaf1"')
 const svg='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(graphic)
 const mark=await bitmap(svg)
 a.shadowColor='rgba(2,3,7,.49)';a.shadowBlur=29
 a.drawImage(mark,86,296,394,394*157/397)
 a.shadowBlur=0
 const c=paint(w,h)
 c.imageSmoothingQuality='high'
 c.drawImage(a.canvas,0,0,w,h)
 target.replaceChildren(c.canvas)
 for(let [name,ctx] of [['share',c],['keyart',a]]){
   let b=await new Promise(y=>ctx.canvas.toBlob(y,'image/jpeg',.963))
   let reply=await fetch('/still?name=wordmark-'+name,{method:'POST',body:b})
   if(!reply.ok)throw Error('Failed '+name)
 }
 status.textContent='Printed'
}
printCard().catch(err=>$('report').textContent='Error '+err)
