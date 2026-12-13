'use strict'
const fs=require('node:fs'),path=require('node:path')
const negative=JSON.parse(fs.readFileSync('negative.json','utf8').replace(/^\uFEFF/,''))
const takes=negative.map(s=>s[0])
const content={'.m4a':'audio/mp4','.mp4':'video/mp4','.html':'text/html;charset=utf-8','.jpg':'image/jpeg','.txt':'text/plain','.webp':'image/webp','.css':'text/css','.js':'text/javascript','.wav':'audio/wav','.woff2':'font/woff2','.vtt':'text/vtt','.png':'image/png'}
function frame(name,fr,approx){
 if(!takes.includes(name))return ''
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
 const current={room:'0,0.626,1.465,2.2,2.932,3.537,4.426,5.014,5.51,6.41,6.918,7.75,8.375,9.35,10.167,10.958',answer:'0.012,1.35,2.38,3.42,4.816,5.615,6.92,7.25,8.79,9.25,10.991,11.783,12.31,13.542,14.04,15.436',lost:'0,0.621,1.421,2.438,3.59,4.36,4.854,5.41,6.126,6.831,7.33,7.958'}
 for(let x of fs.readdirSync('review'))if((!current[name]||current[name].split(',').includes(x.slice(name.length+1,-4)))&&x.startsWith(name+'-')&&/^[a-z]+-[.\d]+\.jpg$/.test(x))test('review/'+x,Math.abs(24*Number(x.slice(name.length+1,-4))+1-fr))
 return nearest||''
}
function get(req,res,url,file){
 const key=url.pathname.slice(6)
 if(!file){
  const shot=/^source\/([a-z]+)\/(\d{1,4})\.jpg$/.exec(key)
  if(shot)file=frame(shot[1],Number(shot[2]),url.searchParams.has('draft'))
  else if(!key||/^[a-z0-9_-]+\.[A-Za-z0-9]{1,5}$/i.test(key))file='exports/site/'+(key||'index.html')
  else if(/^preview\/[a-z0-9_-]+\.(html|mp4|jpg|wav)$/i.test(key))file='exports/'+key
  else if(/^render\/[a-z0-9_-]+\.(html|mp4|jpg|wav)$/i.test(key))file='exports/'+key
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
