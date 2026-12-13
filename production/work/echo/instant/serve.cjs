const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const port=Number(process.argv[2])||5500
for(const folder of ['review','instant/renders','instant/preview'])fs.mkdirSync(folder,{recursive:true})
const server=http.createServer(async (req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1')
  const origin='http://127.0.0.1:'+port
  if(url.pathname==='/'){
    res.writeHead(302,{Location:'/lab?t=3.23,11.25,36.59,196.875&cols=2&w=900&exact'});res.end();return
  }
  if(req.method==='POST'&&req.headers.origin!==origin){res.writeHead(403);res.end();return}
  if(url.pathname==='/still'&&req.method==='POST'){
   let key=url.searchParams.get('name')
   if(!/^[A-Za-z0-9_-]{1,68}$/.test(key)||+req.headers['content-length']>8e6)throw Error('Invalid still')
   let data=[]
   for await(const b of req)data.push(b)
   let buf=Buffer.concat(data)
   if(buf[0]!==255||buf[1]!==216)throw Error('JPEG only')
   fs.writeFileSync('review/'+key+'.jpg',buf);res.end('ok');return
  }
  if(url.pathname==='/encode')return require('./encode.cjs')(req,res,url)
  if(url.pathname.startsWith('/site/')){ delete require.cache[require.resolve('./site.cjs')];return require('./site.cjs')(req,res,url)}
  delete require.cache[require.resolve('./editor.cjs')]
  const kit=require('./editor.cjs')
  if(url.pathname.startsWith('/art/')){
   let key=url.pathname.slice(5).replace(/\.jpg$/,'')
   let files=kit.materials()
   if(!Object.hasOwn(files,key))throw Error('no such image')
   return require('./site.cjs')(req,res,url,files[key])
  }
  if(url.pathname==='/file'){
   let key=url.searchParams.get('name')
   if(!/^[A-Za-z0-9_-]{1,68}\.(mp4|m4a|jpg)$/.test(key))throw Error('not a media file')
   return require('./site.cjs')(req,res,url,'bakes/'+key)
  }
  let page=url.pathname==='/lab'?kit.lab(url.searchParams):null
  if(!page){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
  res.end(page)
 }catch(e){res.end('ERROR '+String(e.stack))}
})
server.listen(port,'127.0.0.1',()=>console.log('Between Ticks • http://127.0.0.1:'+port+'/'))
