'use strict'
const fs=require('node:fs'),{shots,work}=require('./samples.cjs')
process.chdir(__dirname)
const read=file=>fs.readFileSync(file,'utf8')
const out='../../../outputs/'
const folder=out+'Try the gestures/'
const file='Between Ticks - Interaction Review.html'
const css=read('tests/projector/review.css')
const logic=read('tests/projector/review.js')
const site=read('site/index.html')
fs.mkdirSync(folder,{recursive:true})
const cut=(source,a,b,insert='')=>{
 const i=source.indexOf(a),j=source.indexOf(b,i+1)
 if(i<0||j<i)throw Error(a+' to '+b)
 return source.slice(0,i)+insert+source.slice(j)
}
let base=cut(site,'<picture id="finishCard"','<canvas id="glass"','<div hidden id="finishCard"></div>\n   ')
base=cut(base,'<div id="cover">','<div id="announce"',`<div id="cover" hidden><button hidden id="start"></button><button hidden id="cinema"></button></div>
<nav id="tray" aria-label="Review controls" hidden>
<div><button id="backToWall" type="button"><svg viewBox="0 0 24 24"><path d="M10 5 3 12l7 7m-6-7h17"/></svg>Scenes</button>
<button id="againShot" type="button"><svg viewBox="0 0 24 24"><path d="M4 9a8.5 8.5 0 1 1 .54 7.3M4 3v6h6"/></svg>Replay</button></div>
<div><button type="button" id="printLook" aria-pressed="true">Titles</button><button type="button" id="smallLook" aria-pressed="false">Minimal</button>
<button id="audible" type="button" aria-label="Mute"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3ZM15.6 8.8a5.4 5.4 0 0 1 0 6.4M18.6 5.7a9.6 9.6 0 0 1 0 12.6"/></svg></button></div>
</nav>
@WALL@
`)
base=cut(base,"movie.addEventListener('ended',","function placeBeat(t){")
base=cut(base," if(!started){\n   if([' ','k','enter']", " if(k==='tab')"," if(!started)return\n")
base=base.replace('<body>','<body class="review">').replace('<main id="screen"','<main id="screen" data-direct="@DIRECT@"')
 .replace('const DURATION=216','let DURATION=6.25')
 .replace('max="216"','max="6.25"')
 .replace("function warmStrip(){","function warmStrip(){return;")
 .replace('movie.src=asset(name+', "movie.src=asset(selected+'-'+name+")
 .replace('source(mode(),0)\n',()=>logic+'\n')
 .replace('titleLight()\nsetSpeed(1)','setSpeed(1)')
 .replace('if(started||cover.classList.contains', 'if(cover.hidden||started||cover.classList.contains')
 .replace('function holdBed(id){','function holdBed(id){\n if(!room)return')
 .replace("if(el.tagName==='BUTTON'&&(k===' '||k==='enter')){","if(el.tagName==='BUTTON'&&(k===' '||k==='enter')){")
 .replace('<link href="credits.txt" rel="author">','')
 .replace('</style>',css+'\n</style>')
 .replace(/centre/g,'center').replace(/Keep pressing the center of the ice/g,'Hold the center of the snowflake')
 .replace(/\s*<meta property="og:image"[^>]*>/,'').replace(/\s*<meta name="twitter:image"[^>]*>/,'')
if(!base.includes('const wall=get'))throw Error('Review controls missing')
let cards=''
const actions=['Set time in motion','Make contact','Lift the spark','Melt the snowflake','Open the iris','Answer her taps']
for(const [i,[id,at,title]] of shots.entries()){
 const img=fs.readFileSync(work+'/'+id+'.jpg').toString('base64')
 cards+='<button type="button" data-id="'+id+'"><i style="background-image:url(data:image/jpeg;base64,'+img+')"></i><span><strong>'+title+'</strong><small>'+actions[i]+'</small></span></button>'
}
const wall='<div id="wall"><section><header><h1 aria-label="Between Ticks">'+require('./lettering.cjs').mark+'</h1><p>Choose a scene to try its gesture.</p></header><div id="options">'+cards+'</div></section></div>'
let embeds={}
function data(name,from='site/'+name){
 if(embeds[name])return embeds[name]
 const b=fs.readFileSync(from);let s='<div hidden id="'+name+'">'
 for(let n=0;n<b.length;n+=393216)s+='<script type="application/octet-stream">'+b.subarray(n,n+393216).toString('base64')+'</script>'
 return embeds[name]=s+'</div>'
}
function save(direct,target,label){
 let content=base.replace('@DIRECT@',direct).replace('@WALL@',()=>direct?'<div hidden id="wall"></div>':wall).replace('<title>Between Ticks</title>','<title>Between Ticks · '+label+'</title>')
 const [top,bot]=content.split('<!-- embedded film -->')
 if(!bot)throw Error('No assembly mark')
 new(require('node:vm').Script)(bot.split('<script>')[1].split('</script>')[0])
 const fd=fs.openSync(target,'w')
 let emit=s=>fs.writeFileSync(fd,s)
 emit(top)
 emit('<script type="text/plain" id="captions.vtt">WEBVTT\n\n</script>\n<!--'+read('site/credits.txt').replaceAll('--','—')+'-->')
 for(let [id] of shots){
   if(direct&&id!==direct)continue
   for(let name of ['wide','phone']){
     const clip=id+'-'+name+'.mp4'
     emit(data(clip,work+'/'+clip))
     if(id!=='wave')emit(data('live-'+id+'-'+name+'.jpg'))
   }
   emit(data('hold-'+id+'.wav'))
   if(id==='wave'){emit(data('tap-first.wav'));emit(data('tap-second.wav'))}
 }
 emit(bot);fs.closeSync(fd)
 const dst='preview/'+(direct||'review')+'.html'
 fs.copyFileSync(target,dst)
 console.log(label,Math.round(fs.statSync(target).size/1048576)+' MiB')
}
for(const [id,at,title] of shots)if(process.argv.length<=2||process.argv.includes(id))save(id,folder+title+'.html',title)
if(process.argv.length<=2)save('',out+file,'Choose a scene')
