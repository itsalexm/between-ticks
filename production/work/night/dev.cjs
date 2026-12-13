const fs=require('fs'),http=require('http')
process.chdir(__dirname)
http.createServer((req,res)=>{
 let u=new URL(req.url,'http://localhost')
 if(u.pathname==='/encode')return require('./encode.cjs')(req,res,u)
 if(u.pathname.startsWith('/site/')){
  const file=u.pathname.substring(6)||'index.html'
  if(!/^[a-zA-Z0-9_.-]+$/.test(file))return res.end()
  const f='../../outputs/Night Line Site/'+file
  if(!fs.existsSync(f)){res.writeHead(404);return res.end()}
  let size=fs.statSync(f).size,type=({html:'text/html; charset=utf-8',js:'text/javascript',jpg:'image/jpeg',mp4:'video/mp4',m4a:'audio/mp4',woff2:'font/woff2'})[file.split('.').pop()]||'application/octet-stream'
  let headers={'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':size}
  let start=0,end=size-1
  if(req.headers.range){let m=req.headers.range.match(/bytes=(\d+)-(\d*)/);if(m){start=+m[1];end=+m[2]||end;headers['Content-Range']='bytes '+start+'-'+end+'/'+size;headers['Content-Length']=end-start+1}}
  res.writeHead(req.headers.range?206:200,headers)
  return fs.createReadStream(f,{start,end}).pipe(res)
 }
 try{
 const script=fs.readFileSync('assemble.cjs','utf8').split('if(process.argv')[0]+'\nreturn {proof,make}'
 const kit=new Function('require','__dirname',script)(require,__dirname)
 let page=u.pathname==='/proof'?kit.proof():u.pathname==='/'?kit.make():null
 if(!page){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
 res.end(page)
 }catch(e){res.end(String(e.stack))}
}).listen(5483,'127.0.0.1',()=>console.log('Ready'))
