'use strict'
const fs=require('node:fs'),path=require('node:path')
const negative=JSON.parse(fs.readFileSync('instant/shots.json','utf8').replace(/^\uFEFF/,''))
const takes=negative.map(s=>s[0])
const content={'.bin':'application/octet-stream','.m4a':'audio/mp4','.mp4':'video/mp4','.html':'text/html;charset=utf-8','.jpg':'image/jpeg','.txt':'text/plain','.webp':'image/webp','.css':'text/css','.js':'text/javascript','.wav':'audio/wav','.woff2':'font/woff2','.vtt':'text/vtt','.png':'image/png'}
function frame(name,fr,approx){
 if(!takes.includes(name)&&name!=='meridian'&&name!=='redline')return ''
 if(name==='redline'&&approx){
   const exact='bakes/redline/f'+String(fr).padStart(4,'0')+'.jpg'
   if(fs.existsSync(exact)&&fs.statSync(exact).size>1024)return exact
   let closest,dist=Infinity
   for(const x of fs.readdirSync('review')){
     if(!/^floor[BC]-[\d.]+\.jpg$/.test(x))continue
     const d=Math.abs(fr-1-24*Number(x.slice(7,-4)))+Number(x[5]==='B')*.62
     if(d<dist){closest='review/'+x;dist=d}
   }
   if(closest)return closest
 }
 if(name==='after'&&fr>=89&&fr<=131){
   const shot='bakes/answer/f'+String(fr).padStart(4,'0')+'.jpg'
   if(!fs.existsSync(shot)&&!approx)throw Error('The answer is incomplete')
   if(fs.existsSync(shot))return shot
 }
 if(name==='terminal'&&fr>=97){
   const fixed='bakes/enamel/f'+String(fr).padStart(4,'0')+'.jpg'
   if(!approx||fs.existsSync(fixed))return fixed
 }
 if(name==='meridian'&&approx){
   const exact='bakes/meridian/f'+String(fr).padStart(4,'0')+'.jpg'
   if(fs.existsSync(exact)&&fs.statSync(exact).size>1024)return exact
   let closest=null,dist=1e6
   for(const x of fs.readdirSync('review')){
    if(!/^meridian-[\d.]+\.jpg$/.test(x))continue
    const d=Math.abs(fr-1-24*Number(x.slice(9,-4)))
    if(d<dist||(d===dist&&fs.statSync('review/'+x).size>fs.statSync(closest).size)){closest='review/'+x;dist=d}
   }
   if(closest)return closest
 }
 const root='bakes/'+name+'/',f=root+'f'+String(fr).padStart(4,'0')+'.jpg'
 if(fs.existsSync(f)&&fs.statSync(f).size>1024||!approx)return f
 let nearest=null,best=1e6
 function test(file,dist){
  if(dist<best&&fs.statSync(file).size>1024){best=dist;nearest=file}
 }
 if(fs.existsSync(root))
 for(let x of fs.readdirSync(root))if(/^f\d{4}\.jpg$/.test(x))test(root+x,Math.abs(Number(x.slice(1,5))-fr))
 const proxy='rushes/'+name+'/'
 if(fs.existsSync(proxy))for(let x of fs.readdirSync(proxy))if(/^f\d{4}\.jpg$/.test(x))test(proxy+x,Math.abs(Number(x.slice(1,5))-fr))
 if(best<=2)return nearest
 if(name==='after'||name==='goodbye'){
  for(let tier of (name==='after'?['departureEarth','departureArc']:['departureCurl','departureDew','departureFit'])){
   for(let x of fs.readdirSync('review'))if(x.startsWith(tier+'-')&&/^[a-zA-Z]+-[.0-9]+\.jpg$/.test(x)){
    test('review/'+x,Math.abs(24*Number(x.slice(tier.length+1,-4))+1-fr))
   }
  }
 }
 const current={room:'0,0.626,1.465,2.2,2.932,3.537,4.426,5.014,5.51,6.41,6.918,7.75,8.375,9.35,10.167,10.958',answer:'0.012,1.35,2.38,3.42,4.816,5.615,6.92,7.25,8.79,9.25,10.991,11.783,12.31,13.542,14.04,15.436',lost:'0,0.621,1.421,2.438,3.59,4.36,4.854,5.41,6.126,6.831,7.33,7.958'}
 for(let x of fs.readdirSync('review'))if((!current[name]||current[name].split(',').includes(x.slice(name.length+1,-4)))&&x.startsWith(name+'-')&&/^[a-z]+-[.\d]+\.jpg$/.test(x))test('review/'+x,Math.abs(24*Number(x.slice(name.length+1,-4))+1-fr))
 return nearest||''
}
function get(req,res,url,file){
 const key=url.pathname.slice(6)
 if(!file){
  const shot=/^source\/([a-z]+)\/(\d{1,4})\.jpg$/.exec(key)
  if(key==="source/cast.bin")file="instant/work/cast.bin"
  else if(shot)file=frame(shot[1],Number(shot[2]),url.searchParams.has('draft'))
  else if(key==='Narration.html')file='instant/voice/Narration.html'
  else if(!key||/^[a-z0-9_-]+\.[A-Za-z0-9]{1,5}$/i.test(key))file='instant/site/'+(key||'index.html')
  else if(/^site\/(?:wide\.mp4|phone\.mp4|opening(?:-p)?\.jpg)$/.test(key))file='instant/'+key
  else if(key==='preview/portable.html')file='../../outputs/Between Ticks - New Cut/Between Ticks.html'
  else if(key==='preview/dailies-wide.mp4')file='../../outputs/Between Ticks - New Cut/Between Ticks.mp4'
  else if(key==='preview/dailies-phone.mp4')file='../../outputs/Between Ticks - New Cut/Between Ticks - Portrait.mp4'
  else if(/^preview\/[a-z0-9_-]+\.(html|mp4|jpg|wav)$/i.test(key))file='instant/'+key
  else if(/^render\/[a-z0-9_-]+\.(html|mp4|jpg|wav)$/i.test(key))file='instant/renders/'+key.slice(7)
 }
 const ext=path.extname(file||'').toLowerCase()
 if(!file||!content[ext]||!fs.existsSync(file)){res.writeHead(404);res.end('Missing film element');return}
 const size=fs.statSync(file).size, range=req.headers.range
 let from=0,to=size-1,code=200
 let hdr={'Content-Type':content[ext],'Accept-Ranges':'bytes','Cache-Control':'no-store'}
 if(range){
  let m=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(!m||!m[1]&&!m[2])from=size
  else if(!m[1])from=Math.max(0,size-Number(m[2]))
  else{from=Number(m[1]);if(m[2])to=Math.min(to,Number(m[2]))}
  if(from<0||from>=size||to<from){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
  code=206;hdr['Content-Range']='bytes '+from+'-'+to+'/'+size
 }
 hdr['Content-Length']=to-from+1
 res.writeHead(code,hdr)
 if(req.method==='HEAD')return res.end()
 const stream=fs.createReadStream(file,{start:from,end:to})
 res.once('close',()=>stream.destroy())
 stream.once('error',()=>res.destroy())
 stream.pipe(res)
}
get.frame=frame
module.exports=get
