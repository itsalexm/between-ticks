const fs=require('fs'),path=require('path')
process.chdir(__dirname)
const out='../../outputs/',site=out+'Night Line Site/'
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const data=(file,type='image/jpeg')=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64')
const files={globe:'8k_earth_daymap-small.jpg',night:'8k_earth_nightmap-small.jpg',weather:'2k_earth_clouds-small.jpg',luna:'2k_moon-small.jpg',skyMap:'sky.jpg',concrete:'concrete_wall_007.jpg',metal:'metal_plate_02.jpg'}
const tags=Object.entries({planet:'planet.glsl',common:'common.glsl',vertex:'world.vert',surface:'world.frag',sky:'sky.frag',bloom:'glow.frag',post:'print.frag'}).map(([k,v])=>'<script type="x-shader" id="'+k+'">'+read(v)+'</script>').join('')
const js=['core.js','../advert/posters.js','../car/railcar.js','textures.js','station.js','ride.js','city.js','director.js','orbit.js','infinite.js','../car/clockwork.js','../advert/machine.js'].map(read).join('\n')
const sound='../nightmusic/long.m4a',font='../dm-sans-latin-500-normal.woff2'
const cues=read('captions.js'),shell=read('shell.js')
new Function(cues+'\n'+shell)
function build(host){
 let assets={}
 for(let [k,f] of Object.entries(files)){
  assets[k]=host?k+'.jpg':data(f)
  if(host)fs.copyFileSync(f,site+k+'.jpg')
 }
 const src='window.makeFilm=function(){\n'+js+'\nconst assets='+JSON.stringify(assets)+',satelliteData='+JSON.stringify(fs.readFileSync('relay.bin').toString('base64'))+';\n'+
 (host?'if(small){for(let k in assets)assets[k]="lite-"+assets[k];assets.mobile=true;}':'')+
 'return {init:setup,paint:draw,size(w,a){if(W===Math.round(w/2)*2&&ratio===a)return;ratio=a;resize(w)}}\n};'
 new Function(src)
 if(host)fs.writeFileSync(site+'night.js',src)
 const settings={host,sound:host?'score.m4a':data(sound,'audio/mp4'),wide:host?'cover.jpg':data('cover.jpg'),phone:host?'cover-phone.jpg':data('cover-phone.jpg')}
 let html=read('page.html').replace('@engine@',()=>tags+(host?'':'<script>'+src+'</script>')).replace('@shell@',()=>shell).replace('@settings@',()=>JSON.stringify(settings)).replace('@cues@',()=>cues).replace('@font@',()=>host?'dm.woff2':data(font,'font/woff2')).replace('@license@',()=>read('../dm-sans-license.txt'))
 if(host)fs.writeFileSync('guard.html',html.replace('window.nightSettings={','window.nightSettings={"guard":true,').replace('<head>','<head><base href="/site/">'))
 if(host&&process.argv[2]){
  const url=new URL(process.argv[2])
  if(url.protocol!=='https:')throw Error('Use a public HTTPS address')
  const coverURL=new URL('share.jpg',url).href
  html=html.replaceAll('content="share.jpg"','content="'+coverURL+'"')
 }
 fs.writeFileSync(host?site+'index.html':out+'Night Line.html',html)
}
fs.mkdirSync(site,{recursive:true})
for(let file of ['cover.jpg','cover-phone.jpg'])fs.copyFileSync(file,site+file)
fs.copyFileSync(font,site+'dm.woff2');fs.copyFileSync(sound,site+'score.m4a')
build(true);build(false)




