const {spawn}=require('child_process'),fs=require('fs')
const jobs={}
module.exports=function(req,res,url){
 if(req.method!=='POST'||req.headers.origin!=='http://127.0.0.1:5483'){res.writeHead(403);res.end();return}
 let name=url.searchParams.has('phone')?'portrait':'wide',i=+url.searchParams.get('frame')
 if(i===0){
  if(jobs[name])return res.end('Already encoding')
  let ff=spawn('../package/ffmpeg.exe',['-hide_banner','-loglevel','warning','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-i','../nightmusic/long.m4a','-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-threads','6','-preset','veryfast','-crf','18','-g','48','-c:a','copy','-movflags','+faststart',name+'.mp4'],{windowsHide:true,stdio:['pipe','ignore','pipe']})
  ff.stderr.on('data',data=>{if(!/deprecated pixel format/.test(String(data)))fs.appendFileSync(name+'.txt',data)})
  jobs[name]=ff
  ff.stdin.on('error',e=>fs.appendFileSync(name+'.txt',String(e)))
  ff.on('exit',code=>{fs.appendFileSync(name+'.txt','Finished '+code);delete jobs[name]})
 }
 const ff=jobs[name]
 if(!ff)return res.end('Missing job')
 let buffers=[]
 req.on('data',b=>buffers.push(b))
 req.on('end',()=>{
  let data=Buffer.concat(buffers)
  fs.writeFileSync(name+'.stat',String(i))
  if(i>=4800){ff.once('exit',code=>res.end(code?'Failed':'ok'));ff.stdin.end();return}
  if(data[0]!==255||data[1]!==216)return res.end('Bad frame')
  if(i===0)fs.writeFileSync('poster-'+name+'.jpg',data.subarray(0,data.indexOf(Buffer.from([255,217]))+2))
  ff.stdin.write(data,()=>res.end('ok'))
 })
}
