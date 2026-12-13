const fs=require('node:fs'),path=require('node:path')
const dir=__dirname
process.chdir(dir)
const read=k=>fs.readFileSync(k,'utf8').replace(/^\uFEFF/,'')
const data=(k,type='image/jpeg')=>'data:'+type+';base64,'+fs.readFileSync(k).toString('base64')
let pictures={seam:'assets/seam.jpg',again:'assets/again.jpg',held:'assets/held.jpg',echoEntry:'assets/echoEntry.jpg',lastDoor:'assets/lastDoor.jpg',june:'assets/june.jpg',child:'assets/child.jpg',star:'assets/star.jpg',platform:'assets/platform.jpg',clockStation:'assets/clockStation.jpg',metal:'../night/metal_plate_02.jpg',concrete:'../night/concrete_wall_007.jpg',skyMap:'../night/sky.jpg'}
let shaders={grade:'grade.frag',blur:'../night/glow.frag',common:'common.glsl',vertex:'world.vert',surface:'world.frag',sky:'sky.frag'}
let modules=['core.js','../advert/posters.js','../car/railcar.js','graphics.js','station.js','road.js','city.js','negative.js','sprint/sprint.js','parallel/parallel.js','clock/clock.js','optic/optic.js','micro.js','crystal/crystal.js','needle/needle.js','copies.js','film.js']
function engine({test=true,host=false,skip=[]}={}){
 const tags=Object.entries(shaders).map(([key,file])=>'<script type="x-shader" id="'+key+'">'+read(file)+'</script>').join('\n')
 const images=Object.fromEntries(Object.entries(pictures).map(([k,f])=>[k,host?k+'.jpg':data(f)]))
 let code=modules.filter(k=>!skip.includes(k)).map(k=>{
  if(test)try{new Function(read(k))}catch{return ''}
  return read(k)
 }).join('\n')
 const cut=JSON.parse(read('negative.json'))
 let tracking={}
 for(let [part] of cut){
  let file='real/'+(part==='terminal'?'lamps':part+'-marks')+'.json'
  if(fs.existsSync(file))tracking[part]=JSON.parse(read(file))
 }
 let js='const assets='+JSON.stringify(images)+',negative='+JSON.stringify(cut)+',tracking='+JSON.stringify(tracking)+';\n'+code
 new Function(js)
 return {tags,js}
}
function lab(p){
 delete require.cache[require.resolve('./site.cjs')]
 let {tags,js}=engine()
 return '<!doctype html><html><head><meta charset=utf-8><title>Screening room</title><style>body{margin:0;background:#101113;color:#f6efe5;font:14px monospace}#film{position:fixed;top:120%;left:0}#samples{display:grid;align-content:center;height:100vh}#samples canvas{width:100%;max-height:100vh;object-fit:contain}#report{position:fixed;right:0;bottom:0;white-space:pre-wrap;background:#08070586;padding:8px;z-index:2;max-width:90vw}</style></head><body><canvas id="film"></canvas><main id="samples"></main><div id="report">Opening</div><script>window.onerror=(s,v,l,c)=>document.getElementById("report").textContent="ERROR "+s+" at "+l+":"+c;</script>'+tags+'<script>'+js+'\n'+read('screening.js')+'</script></body></html>'
}
module.exports={read,dir,lab,engine,data,shaders,pictures}
