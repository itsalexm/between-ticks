'use strict'
const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const book=JSON.parse(fs.readFileSync('book.json','utf8'))
const {fonts,mark}=require('../../lettering.cjs')
const out='../../../../../outputs/Between Ticks - Narration Review/'
fs.mkdirSync(out,{recursive:true})
const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const still=i=>'data:image/jpeg;base64,'+fs.readFileSync('ref-'+i+'.jpg').toString('base64')
const cuts=[
  {id:'station',still:0,scene:0,name:'The station',length:'0:16',captions:[
    [.1,3.25,'[Piano, footsteps and a muffled radio]'],[3.44,5.21,'[Train rushes past]'],
    [5.31,8.42,'On the morning the Earth was copied\na million times,'],[9.46,11.46,'the forecast was for snow.'],[11.61,13.98,'[Chime and closing doors]'],[14.2,15.91,'[Train pulls away]']
  ]},
  {id:'earths',still:4,scene:4,name:'Other Earths',length:'0:42',captions:[
    [.4,2.22,'[Strings swell]'],[2.46,4.7,'A hurricane has only one past.'],[6.42,8.08,'To forecast its future,'],
    [8.10,11.98,'a machine can simulate a thousand\nversions of the Earth’s atmosphere.'],
    [14.8,16.74,'In the winter of 2041,'],[16.86,20.36,'researchers tried the same idea\non human civilisation.'],
    [22.59,25.77,'A million Earths took shape\ninside a computer.'],[27.68,29.7,'This time, we were in them.'],
    [31.97,33.61,'On every one of those worlds,'],[33.86,35.95,'a little girl raised her hand.'],[36.31,39.84,'[Rain against glass]'],[40.04,41.76,'[Two soft taps]']
  ]}
]
const cueClock=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23)
const players=cuts.map(({id,still:i,scene,name,length,captions})=>{
 const clip=fs.readFileSync('previews/'+id+'.mp4').toString('base64')
 const vtt='WEBVTT\n\n'+captions.map(([a,b,caption])=>cueClock(a)+' --> '+cueClock(b)+'\n'+caption+'\n\n').join('')
 return '<div class="sample"><video playsinline controls preload="none" width="900" height="428" aria-label="'+name+' with George’s narration" poster="'+still(i)+'" src="data:video/mp4;base64,'+clip+'"><track kind="captions" label="English" srclang="en" src="data:text/vtt;charset=utf-8;base64,'+Buffer.from(vtt).toString('base64')+'"></video><div class="key"><a href="#part-'+scene+'">'+name+' ↓</a><span>'+length+'</span></div></div>'
}).join('')
let words=0,prev=0
let plain='BETWEEN TICKS\nTHE MORNING IT SNOWED   /   A FICTIONAL DOCUMENTARY\n\nDraft for review     •     03:36\n\nGeorge is the sole narrator. Nobody in the film speaks. The 2041 experiment is fictional. The historical research is sourced below. Leave the notes in brackets unspoken.\n'
const flow=book.sections.map((sec,i)=>{
 plain+='\n'+sec.head.toUpperCase()+'\n'
 let lines=sec.lines.map(([a,b,t,links,sound,voice])=>{
   if(a<prev||b<=a||b>216)throw Error('Bad time '+a)
   prev=b
   const l=time(a)+'–'+time(b), role=t?voice||'George':'Sound', isOther=voice&&!voice.startsWith('George')
   const h=links.map(j=>'<a class="note" title="'+escape(book.refs[j][0])+'" href="#source-'+j+'">'+(j+1)+'</a>').join('')
   if(t&&!isOther)words+=t.split(/\s+/).length
   plain+='\n'+l+'    '+role+'\n'+(t||'['+sound+']')+'\n'
   return '<div class="cue'+(t?isOther?' witness':'':' rest')+'" data-in="'+a+'" data-out="'+b+'"><time>'+l+' &nbsp; / &nbsp; '+escape(role)+'</time><div><p>'+escape(t||sound)+h+'</p></div></div>'
 }).join('')
 return '<section id="part-'+i+'"><figure><img alt="" width="748" height="356" src="'+still(i)+'"><figcaption>'+escape(sec.head)+'</figcaption></figure><div class="lines">'+lines+'</div></section>'
}).join('')
plain+='\n\nSOURCES AND CALCULATIONS\n'
const refs=book.refs.map(([name,title,url,note],j)=>{
 plain+='\n'+name+'\n'+title+'\n'+url+'\n'+note+'\n'
 return '<li id="source-'+j+'"><p><b>'+escape(name)+'</b></p><p>'+escape(note)+'</p><a href="'+url+'" target="_blank" rel="noopener noreferrer">'+escape(title)+' ↗</a></li>'
}).join('')
let page='<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Between Ticks · The morning it snowed</title><style>'+fonts+`
*{box-sizing:border-box}
:root{--light:#fff8ec;--cream:#ffbc85;--muted:#a6b3bd;--line:#2c343c;--accent:#fa724f}
html{background:#080c10;color:var(--light);font:500 17px/1.5 "DM Sans",Arial,sans-serif;color-scheme:dark}
body{margin:auto;max-width:1180px;padding:0 clamp(21px,5vw,70px) 7rem}
header,section{display:grid;grid-template-columns:35% 1fr;gap:clamp(22px,4vw,70px);align-items:start}
header{padding:clamp(32px,5vw,76px) 0 44px;align-items:center}
.wordmark{display:block;width:76%;height:auto}
.kicker,figcaption,time{font-variant-numeric:tabular-nums;font-weight:700;font-size:12px;letter-spacing:.13em;text-transform:uppercase;color:var(--cream)}
h1{font-size:clamp(32px,3.8vw,54px);line-height:1.05;margin:.35em 0 .31em;letter-spacing:-.05em}
h2{font-size:clamp(28px,4vw,46px);line-height:1.02;margin:1.45em 0 .5em;letter-spacing:-.04em}
p{margin:0}header p{color:#beccd4;max-width:48ch;font-size:16px}
section{border-top:1px solid var(--line);padding:44px 0 53px}
figure{margin:0;position:sticky;top:1.6rem}
img{display:block;width:100%;height:auto;border-radius:3px}
figcaption{color:#dfe7ec;margin-top:14px;line-height:1.4}
.cue+.cue{margin-top:26px}
.samples{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(20px,3vw,35px);margin-bottom:38px}
.sample{min-width:0}
video{display:block;width:100%;height:auto;aspect-ratio:900/428;object-fit:contain;background:black;border-radius:4px}
.key{display:flex;align-items:baseline;justify-content:space-between;margin-top:9px;font-size:14px}
.key a{color:var(--light);text-decoration:none;font-weight:650}
.key a:hover{color:var(--cream)}
.key span{font-variant-numeric:tabular-nums;color:var(--muted);font-size:13px}
video::cue{font-family:'DM Sans',sans-serif}
@media(max-width:680px){.samples{grid-template-columns:100%;gap:23px;margin-bottom:29px}}
time{display:block;margin:0 0 5px;color:var(--cream);font-weight:500;letter-spacing:.09em}
.cue p{font-size:clamp(19px,1.87vw,25px);line-height:1.32;letter-spacing:-.018em;text-wrap:pretty}
a{color:var(--cream);text-decoration-thickness:1px;text-underline-offset:.24em}
.note{font-size:12px;padding:.27em .3em;margin-left:.31em;vertical-align:super;font-weight:700;color:var(--accent);text-decoration:none}
.note:hover{color:white;text-decoration:underline}
.witness time{color:#9fb7c9}.witness p{color:#bbc9d3;font-size:16px;font-style:italic}section{scroll-margin-top:20px}.hop{display:flex;flex-wrap:wrap;gap:10px 21px;font-size:15px;margin-top:20px}.hop a{white-space:nowrap}.rest{padding:3px 0 3px 16px;border-left:2px solid #495966}
.rest time{color:#98b4c5;font-size:11px}
.rest p{font-size:15px;color:#acbcc7;letter-spacing:0}
aside{border-top:1px solid var(--line)}
ol{columns:2;column-gap:55px;padding-left:23px}
li{font-size:15px;color:#bcc8cf;margin:0 0 28px;break-inside:avoid;scroll-margin-top:24px}
li p{margin-bottom:6px}li b{color:var(--light);font-size:17px}
li::marker,li:target b{color:var(--accent)}
li:target{background:#211e19;box-shadow:0 0 0 10px #211e19}
footer{margin-top:52px;padding-top:22px;border-top:1px solid var(--line);font-size:13px;color:var(--muted)}
@media(max-width:720px){header,section{grid-template-columns:1fr;gap:22px;padding:32px 0}.wordmark{width:125px}figure{position:static}ol{columns:1}figcaption{margin-top:9px}.cue+.cue{margin-top:22px}}
@media print{html{color-scheme:light;background:white;--light:#101010;--cream:#60341b;--line:#d9d9d9;font-size:12pt}body{padding:0}header,section{display:block;padding:10pt 0}figure{position:static}img,.wordmark,footer,.samples{display:none}header p,li,.rest p,figcaption,.rest time{color:#42434a}figcaption{margin-bottom:16px}.cue{break-inside:avoid}.cue p{font-size:13pt}.cue+.cue{margin-top:11pt}aside{break-before:page}ol{columns:1}li{font-size:10pt}}
</style></head><body><header><div>`+mark+`</div><div><div class="kicker">Fictional documentary &nbsp; / &nbsp; 03:36</div><h1>The morning it snowed</h1>
<p>George is the only narrator. The family stays silent. The experiment in 2041 is fictional. The research behind it is sourced below. Blue notes describe sound and picture.</p><nav class="hop"><a href="#part-3">The vortex ↘</a><a href="#part-4">Other Earths ↘</a><a href="#part-6">Ending ↘</a></nav></div></header>
<div class="samples">`+players+`</div>
<script>
const players=document.querySelectorAll('video')
for(const film of players)film.addEventListener('play',()=>{for(const other of players)if(film!==other&&!other.paused)other.pause()})
</script>
<main>`+flow+'</main><aside><h2>Research &amp; fiction</h2><ol>'+refs+'</ol></aside><footer>Between Ticks &nbsp; / &nbsp; Narration draft. Times are proposed windows in the cinematic cut. The final words on screen stay unspoken. Earth textures adapted from <a href="https://www.solarsystemscope.com/textures/">Solar System Scope</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> and NASA Earth Observatory, Black Marble.</footer></body></html>'
fs.writeFileSync(out+'George - Timed Script.html',page)
fs.writeFileSync(out+'George - Timed Script.txt',plain)
fs.writeFileSync('../../preview/script.html',page)
console.log('Prepared '+words+' spoken words in '+book.sections.length+' scenes',out)
