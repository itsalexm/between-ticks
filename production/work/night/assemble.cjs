const fs=require("fs"),http=require("http"),path=require("path")
process.chdir(__dirname)
const read=k=>fs.readFileSync(k,"utf8").replace(/^\uFEFF/,"")
const data=(file,type='image/jpeg')=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64')
function engine(){
 let tags=Object.entries({planet:'planet.glsl',common:'common.glsl',vertex:'world.vert',surface:'world.frag',sky:'sky.frag',bloom:'glow.frag',post:'print.frag'}).map(([k,v])=>'<script type="x-shader" id="'+k+'">'+read(v)+'</script>').join('')
 let assets={globe:data('8k_earth_daymap-small.jpg'),night:data('8k_earth_nightmap-small.jpg'),weather:data('2k_earth_clouds-small.jpg'),luna:data('2k_moon-small.jpg'),skyMap:data('sky.jpg'),concrete:data('concrete_wall_007.jpg'),metal:data('metal_plate_02.jpg')}
 const js=['core.js','../advert/posters.js','../car/railcar.js','textures.js','station.js','ride.js','city.js','director.js','orbit.js','infinite.js','../car/clockwork.js','../advert/machine.js','captions.js'].filter(k=>{try{new Function(read(k));return true}catch{return false}}).map(read).join('\n')
 new Function(js)
 return tags+'<script>const satelliteData="'+fs.readFileSync('relay.bin').toString('base64')+'";const assets='+JSON.stringify(assets)+';\n'+js+'\n</script>'
}
function proof(){
 return '<!doctype html><meta charset=utf-8><style>body{margin:0;background:#161719;color:white;font:15px monospace;white-space:pre-wrap}#film{position:fixed;top:120%}#img{display:grid;height:100vh;align-content:center}#img canvas{width:100%;max-height:100vh;object-fit:contain}</style><canvas id="film"></canvas><div id="img">Developing</div><script>window.onerror=(s,u,l,c)=>document.getElementById("img").innerText=s+" "+l+":"+c</script>'+engine()+'<script>'+read('proof.js')+'</script>'
}
function make(){return read('../../outputs/Night Line.html')}
if(process.argv[2]==='serve')http.createServer((req,res)=>{
 try{
 let url=new URL(req.url,'http://localhost')
 if(url.pathname==='/encode')return require('./encode.cjs')(req,res,url)
 let page=url.pathname==='/proof'?proof():url.pathname==='/'?make():null
 if(!page){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'})
 res.end(page)
 }catch(e){res.end(String(e.stack))}
}).listen(5481,'127.0.0.1',()=>console.log('Ready'))
else make()












