'use strict'
// This mini screening room is a separate page for reviewing the actual
// interactions. Its navigation never ships with the finished cut.
const fs=require('node:fs')
process.chdir(__dirname)
const styles=`
#room{display:flex;align-items:center;justify-content:space-between;position:absolute;top:0;left:0;right:0;z-index:7;padding:max(8px,env(safe-area-inset-top)) var(--control) 33px;background:linear-gradient(#0303058a,transparent);pointer-events:none;transition:opacity .35s}
#room div{display:flex;align-items:center;gap:8px}
#room button,#room select{pointer-events:auto;color:#eee6d9;background:none;border:0;font:500 12px/1.1 var(--type);letter-spacing:.045em;padding:6px 8px;height:42px;text-shadow:0 1px 6px #030409;cursor:pointer}
#room button[aria-pressed=false]{color:#cac1b1a9}
#room button[aria-pressed=true]{color:#ffdda4;text-decoration:underline;text-underline-offset:7px;text-decoration-thickness:1px}
#room select{width:auto;color:#fff1dc;appearance:auto;border:none}
#room #look{gap:8px}
#room option{background:#181719;color:#fff3de}
#room :is(#earlier,#later){font:400 26px/1 var(--type);min-width:35px}
#room:has(button:focus-visible){opacity:1}
#screen:not([data-state=waiting]).quiet #room{opacity:0}
#screen:not([data-state=waiting]).quiet #room:hover{opacity:1}
#screen[data-state=cover] #room,#screen[data-edition=cinematic] #room{display:none}
#screen:has(#invitation[data-busy=yes]) #room{opacity:0}
@media(max-width:540px){#room{padding-left:7px;padding-right:8px}#room div,#room #look{gap:0}#room button,#room select{font-size:11px;padding:5px}#room select{max-width:102px}}
#screen[data-look=quiet] #invitation:before{background:linear-gradient(0deg,#010207ce,transparent 26%)}
#screen[data-look=quiet] #invitation #cue{inset:auto 0 max(6.9%,calc(16px + var(--safe)));text-align:center;transform:none;max-width:none}
#screen[data-look=quiet]:not(.quiet) #invitation #cue{bottom:max(10.7%,calc(var(--safe) + 79px))}
#screen[data-look=quiet] #prompt{display:none}
#screen[data-look=quiet] #detail{font:500 clamp(15px,calc(var(--film-width)*.0176),36px)/1.17 var(--type);color:#fff8ea;letter-spacing:-.023em;justify-content:center;max-width:95%;margin:0 auto;animation-delay:.06s;text-shadow:0 1px 8px #000,0 0 32px #0008}
`
const bar=`<div id="room" aria-label="Preview tools" role="group">
<div><button type="button" id="earlier" aria-label="Previous scene">‹</button>
<select id="act" aria-label="Try a scene"><option>Clock</option><option>Light</option><option>City</option><option>Ice</option><option>Iris</option><option>Window</option></select>
<button type="button" id="later" aria-label="Next scene">›</button></div>
<div id="look"><button id="type" type="button" aria-pressed="true">Titles</button><button id="minimal" type="button" aria-pressed="false">Minimal</button></div></div>`
const plan=`
const tour=get('act')
const previewArgs=new URLSearchParams(location.search)
const switchLook=which=>{
 roomEl.dataset.look=which
 get('type').setAttribute('aria-pressed',String(which==='type'))
 get('minimal').setAttribute('aria-pressed',String(which==='quiet'))
}
get('type').onclick=()=>switchLook('type')
get('minimal').onclick=()=>switchLook('quiet')
switchLook(previewArgs.has('minimal')?'quiet':'type')
let chosen=Math.max(0,BEATS.findIndex(b=>b.id===previewArgs.get('scene')))
const entry=[1.36,1.47,1.384,1.63,1.67,3.33],exit=[4.85,3.84,4.46,2.48,3.94,5.0]
let seekingStudy=false
function previewMoment(num){
 if(!started||!interactive)return
 chosen=(num+BEATS.length)%BEATS.length
 tour.selectedIndex=chosen
 seekingStudy=true
 jump(BEATS[chosen].at/24-entry[chosen],true)
 conceal()
}
get('earlier').onclick=()=>previewMoment(chosen-1)
get('later').onclick=()=>previewMoment(chosen+1)
tour.onchange=()=>previewMoment(tour.selectedIndex)
movie.addEventListener('seeked',()=>{seekingStudy=false})
movie.addEventListener('timeupdate',()=>{
 if(!started||!interactive||active||!wanted||scrub||changing||movie.seeking||seekingStudy)return
 if(movie.currentTime>BEATS[chosen].at/24+exit[chosen])previewMoment(chosen+1)
})
`
let final=fs.readFileSync('site/index.html','utf8')
 .replace('<head>','<head><base href="../">')
 .replace('<title>Between Ticks</title>','<title>Between Ticks · The gestures</title>')
 .replace('</style>',styles+'</style>')
 .replace('<div id="cover">',bar+'<div id="cover">')
 .replace('Guide the story','Try the gestures')
 .replace('playMovie();conceal()\n}\nfunction placeBeat(t){','if(interactive)previewMoment(chosen);else{playMovie();conceal()}\n}\nfunction placeBeat(t){')
 .replace('source(mode(),0)\n','source(mode(),0)\n'+plan+'\n')
if(!final.includes('if(interactive)previewMoment')||!final.includes('const tour='))throw Error('Preview splice failed')
fs.mkdirSync('preview',{recursive:true})
fs.writeFileSync('preview/gestures.html',final)
