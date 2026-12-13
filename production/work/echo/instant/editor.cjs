'use strict'
const fs=require('node:fs'),path=require('node:path')
const dir=path.resolve(__dirname,'..')
process.chdir(dir)
const read=k=>fs.readFileSync(k,'utf8').replace(/^\uFEFF/,'')
const b64=(k,type='image/jpeg')=>'data:'+type+';base64,'+fs.readFileSync(k).toString('base64')
const lenses={grade:'instant/print.frag',blur:'../night/glow.frag',common:'common.glsl',vertex:'world.vert',surface:'world.frag',sky:'sky.frag'}
const stills={rain:'review/departureEarth-0.jpg',standin:'review/departureArc-5.5.jpg',geoid:'instant/work/geoid.png',clockStation:'assets/clockStation.jpg',metal:'../night/metal_plate_02.jpg',concrete:'../night/concrete_wall_007.jpg',skyMap:'../night/sky.jpg',earth:'../night/8k_earth_daymap.jpg',earthNight:'../night/8k_earth_nightmap.jpg',cloud:'../night/2k_earth_clouds.jpg'}
const modules=['instant/core.js','../advert/posters.js','../car/railcar.js','graphics.js','station.js','road.js','city.js','instant/negative.js','instant/air.js','instant/bridge.js','instant/trains.js','instant/clock.js','instant/connector.js','instant/city.js','instant/winter.js','instant/memory.js','instant/foundry.js','instant/revolutions.js','instant/viaduct.js','instant/horizon.js','instant/picture.js','instant/player/actions.js','instant/player/touch.js']
function materials(){
 let pictures={...stills}
 for(let k of ['again','pane','window','vanish','open','glass','link','theDoors','hold','storm','high','twilight','rain','orbit','cream','topography','roofs','panorama']){
   let u='instant/work/'+k+'.jpg'
   if(fs.existsSync(u))pictures[k]=u
 }
 if(fs.existsSync('bakes/after/f0001.jpg'))pictures.rain='bakes/after/f0001.jpg'
 return pictures
}
function engine(){
 const tags=Object.entries(lenses).map(([key,file])=>'<script type="x-shader" id="'+key+'">'+read(file)+'</script>').join('\n')
 const pictures=materials()
 const images=Object.fromEntries(Object.keys(pictures).map(k=>[k,'/art/'+k+'.jpg']))
 const cut=JSON.parse(read('instant/shots.json'))
 const tracking={terminal:JSON.parse(read('real/lamps.json'))}
 const code=modules.map(k=>{
  const source=read(k)
  return source
 }).join('\n')
 const js='const assets='+JSON.stringify(images)+',negative='+JSON.stringify(cut)+',tracking='+JSON.stringify(tracking)+';\n'+code
 new (require('node:vm').Script)(js)
 return {tags,js,pictures}
}
function lab(params){
 let {tags,js}=engine()
 let view=read('instant/view.js')
 if(params?.has('cover')){
    view=view.replace(/inspectFilm\(\)\.catch[^\n]+/,'')+'\n const wordmark='+JSON.stringify(require('./lettering.cjs').mark)+';\n'+read('instant/promo.js')
 }
 if(params?.has('poses')){
    js=js.replace('let tick=(2+on)*TAU/60','on=-6+9*cameraPull;let tick=(2+on)*TAU/60')
      .replace('float lastRing(){return smoothstep(24.583333,25.113,T);}', 'uniform float pullAngle;float lastRing(){return pullAngle;}')
      .replace('v.shine=(1-sm(5.79','v.pullAngle=.739*cameraPull;v.shine=(1-sm(5.79')
    view=view.replace(/inspectFilm\(\)\.catch[^\n]+/,'')+'\n'+read('instant/drive.js')
 }
 return '<!doctype html><html><head><meta charset=utf-8><title>Between Ticks • screening</title><style>'+require('./lettering.cjs').fonts+'body{margin:0;background:#0b0d13;color:#eee;font:14px monospace}#film{position:fixed;top:120%;left:0}#samples{display:grid;align-content:center;height:100vh}#samples canvas{width:100%;max-height:100vh;object-fit:contain}#report{position:fixed;right:0;bottom:0;white-space:pre-wrap;background:#08070586;padding:8px;z-index:2;max-width:90vw}</style></head><body><canvas id="film"></canvas><main id="samples"></main><div id="report">Opening</div><script>window.onerror=(s,v,l,c)=>document.getElementById("report").textContent="ERROR "+s+" at "+l+":"+c;</script>'+tags+'<script>'+js+'\n' +view+'</script></body></html>'
}
module.exports={modules,lenses,read,dir,lab,engine,b64,stills,materials}
