'use strict'
// Print the two editions of the film from the same player and master timeline.
// Run from anywhere with node work/echo/instant/build.cjs [--standalone] [--root https://example.org/]
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
process.chdir(__dirname)
const args=process.argv.slice(2)
const read=k=>fs.readFileSync(k,'utf8').replace(/^\uFEFF/,'')
const audio='../sound/cinema/'
const root=args.includes('--root')?new URL(args[args.indexOf('--root')+1]).href:''
if(root&&(!root.startsWith('https://')||!root.endsWith('/')||/[<>"']/.test(root)))throw Error('Use the final HTTPS address, ending with a slash.')
fs.mkdirSync('site',{recursive:true})
const sheets=['strip-wide.jpg','strip-phone.jpg']
function copy(from,to){fs.copyFileSync(from,'site/'+to)}
copy(audio+'atmosphere.vtt','captions.vtt')
copy('../review/theodora-13_57.jpg','opening.jpg')
copy('../review/theodorap-10_27.jpg','opening-p.jpg')
if(fs.existsSync('press/share.jpg'))copy('press/share.jpg','share.jpg')
copy('press/credits.txt','credits.txt')
const captions=read('site/captions.vtt')
const js='const backupCaptions='+JSON.stringify(captions)+';\n'+['io','film','controls'].map(f=>read('player/'+f+'.js')).join('\n')
const {fonts,mark}=require('./lettering.cjs')
const css=fonts+read('player/style.css')
new vm.Script("(()=>{'use strict'\n"+js+"\n})();")
const html=read('player/index.html').replace('@WORDMARK@',()=>mark)
const ending=k=>'data:image/jpeg;base64,'+fs.readFileSync('press/title-'+k+'.jpg').toString('base64')
const full=(s,src)=>s.replace('@LASTPHONE@',()=>ending('phone')).replace('@LASTWIDE@',()=>ending('wide')).replace('@WIDE@',()=>src('opening.jpg')).replace('@NARROW@',()=>src('opening-p.jpg')).replace('@CSS@',()=>css).replace('@JS@',()=>js.replace(/<\/script/gi,'<\\/script')).replaceAll('@ROOT@',root)
const key='@FILM@'
fs.writeFileSync('site/index.html',full(html,x=>x).replace(key,'<!-- embedded film -->'))
function packed(target,dir){
 fs.mkdirSync(path.dirname(target),{recursive:true})
 const file=fs.openSync(target,'w')
 const emit=s=>fs.writeFileSync(file,s)
 let [begin,end]=full(html,n=>'data:image/jpeg;base64,'+fs.readFileSync('site/'+n).toString('base64')).replace('<link href="credits.txt" rel="author">','').split(key)
 emit(begin)
 emit('<script type="text/plain" id="captions.vtt">'+captions.replace(/<\/script/g,'&lt;/script')+'</script>\n')
 emit('<!--\n'+read('site/credits.txt').replaceAll('--','—')+'-->\n')
 for(const name of [...sheets,'wide.mp4','phone.mp4']){
   const f=name.endsWith('mp4')?dir+'/'+name:'site/'+name
   const input=fs.openSync(f,'r'),bytes=Buffer.alloc(384*1024)
   emit('<div hidden id="'+name+'">')
   let count
   while(count=fs.readSync(input,bytes,0,bytes.length,null))
     emit('<script type="application/octet-stream">'+bytes.toString('base64',0,count)+'</script>\n')
   emit('</div>\n')
   fs.closeSync(input)
 }
 emit(end);fs.closeSync(file)
 console.log(target,fs.statSync(target).size)
}
if(args.includes('--proof'))packed('preview/film.html','site')
if(args.includes('--standalone'))packed(path.join(process.env.BT_OUTPUT||'../../../outputs/Between Ticks - New Cut','Between Ticks.html'),'portable')
console.log('Between Ticks · player built',root||'(relative URLs)')
