'use strict'
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const site=path.resolve(__dirname,'../../../../../outputs/Between Ticks - George/site')
process.chdir(path.resolve(__dirname,'../../..'))
const serve=require('../../site.cjs'),port=Number(process.argv[2]||5526)
const root=path.dirname(site)
const safe=new Set(fs.readdirSync(site))
const server=http.createServer((req,res)=>{
   try {
     const url=new URL(req.url,'http://127.0.0.1:'+port)
     const name=url.pathname.substring(1)||'index.html'
     const p= name==='offline.html' ? path.join(root,'Between Ticks - George.html') : safe.has(name) ? path.join(site,name) : null
     if(!p || !['GET','HEAD'].includes(req.method)){
       res.writeHead(404);res.end();return
     }
     return serve(req,res,url,p)
   } catch(e){res.writeHead(500);res.end()}
})
server.listen(port,'127.0.0.1',()=>console.log('Between Ticks / George at http://127.0.0.1:'+port+'/'))
