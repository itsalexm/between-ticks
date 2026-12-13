'use strict'
// A portable check of the opening artwork and both launch behaviours.
// Both buttons run the same clock-to-rail excerpt. It returns to the artwork.
const fs=require('node:fs'),vm=require('node:vm')
process.chdir(__dirname)
const output='../../../outputs/Try the gestures/Opening.html'
const footage='tests/projector/clock-'
const still=k=>'data:image/jpeg;base64,'+fs.readFileSync('site/'+k).toString('base64')
let copy=fs.readFileSync('site/index.html','utf8')
 .replace(/<picture id="finishCard"[^]*?<\/picture>/,'<div id="finishCard" hidden></div>')
 .replace('<link href="credits.txt" rel="author">','')
 .replace(/<meta (?:name="twitter:image"|property="og:image")[^>]*>/g,'')
 .replace('srcset="opening-p.jpg"','srcset="'+still('opening-p.jpg')+'"').replace('src="opening.jpg"','src="'+still('opening.jpg')+'"')
 .replace('const DURATION=216','const DURATION=12.25').replace('max="216"','max="12.25"')
 .replace('function warmStrip(){','function warmStrip(){return;')
 .replace("cover.classList.add('again')","cover.classList.remove('again')")
 .replace("holdTitle(DURATION)","holdTitle(0)")
 .replace("get('announce').textContent='Time is all we have left.'","get('announce').textContent='End of preview.'")
 .replace("'Replay the film'","'Replay the preview'")
 .replace('source(mode(),0)\n','BEATS.splice(1);BEATS[0].at=60;\nsource(mode(),0)\n')
 .replace('<title>Between Ticks</title>','<title>Between Ticks · Opening preview</title>')
let [head,tail]=copy.split('<!-- embedded film -->')
if(!tail||!tail.includes('BEATS[0].at=60'))throw Error('Missing opening')
new vm.Script(tail.split('<script>')[1].split('</script>')[0])
let out=fs.openSync(output,'w')
const emit=s=>fs.writeFileSync(out,s)
emit(head)
emit('<script type="text/plain" id="captions.vtt">WEBVTT\n\n00:00:00.500 --> 00:00:02.333\n[A clock ticks]\n\n00:00:06.041 --> 00:00:08.667\n[Chiming notes quicken]\n\n</script>\n<!--'+fs.readFileSync('site/credits.txt','utf8').replaceAll('--','—')+'-->')
for(let k of ['hold-clock.wav','live-clock-wide.jpg','live-clock-phone.jpg','wide.mp4','phone.mp4']){
 const film=fs.readFileSync(k.endsWith('.mp4')?footage+k:'site/'+k)
 emit('<div hidden id="'+k+'">')
 for(let i=0;i<film.length;i+=393216)emit('<script type="application/octet-stream">'+film.subarray(i,i+393216).toString('base64')+'</script>')
 emit('</div>')
}
emit(tail)
fs.closeSync(out)
fs.copyFileSync(output,'preview/opening.html')
console.log('Opening review ready')
