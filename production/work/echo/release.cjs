'use strict'
// Packages the live picture and the hosted version from the same script and sound.
// node release.cjs draft         personal screening room
// node release.cjs preview       additionally archive a viewing copy
// node release.cjs offline       high-resolution standalone
// node release.cjs site          static website, including finished mobile edits
// node release.cjs release       offline + website + transcripts
const fs=require('node:fs'),path=require('node:path')
const kit=require('./assemble.cjs'),house=require('./player/house.cjs')
const out=path.resolve('../../outputs')
const cmd=process.argv[2]
const publish='The Rehearsal'
const page=path.join(out,publish+'.html'),site=path.resolve('exports/site')
fs.mkdirSync(out,{recursive:true})
function valid(file,low=500){
 if(!fs.existsSync(file)||fs.statSync(file).size<low)throw Error('Missing '+file)
 return file
}
function write(file,text){
 const tmp=file+'.'+process.pid+'.tmp'
 fs.writeFileSync(tmp,text)
 fs.renameSync(tmp,file)
 console.log('Packaged',path.basename(file),fs.statSync(file).size)
}
function check(html){
 if(/@@[A-Z]+@@/.test(html))throw Error('unresolved template')
 for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1])
}
function offline(real){
 const cut=valid(real?'master/plates.mp4':'master/preview.mp4',3e6)
 let html=house({...kit.engine({test:false,host:false}),
   mux:kit.data(cut,'video/mp4'),cover:kit.data('assets/cover.jpg'),
   vertical:kit.data('assets/vertical.jpg'),knock:kit.data('sound/knock.wav','audio/wav')})
 check(html)
 write(page,html)
 if(cmd==='preview')write(path.join(out,publish+' - Preview.html'),html)
}
function stamp(t,comma=false){
 const ms=Math.round(t*1000)
 const pad=(n,z=2)=>String(n).padStart(z,'0')
 return pad(Math.floor(ms/3600000))+':'+pad(Math.floor(ms/60000)%60)+':'+pad(Math.floor(ms/1000)%60)+(comma?',':'.')+pad(ms%1000,3)
}
function subtitles(comma){
 const cues=house.captions()
 const signs=[[1.91,2.94,'[Three soft knocks]'],[6.23,7.2,'[Two knocks]'],[22.74,23.88,'[Three soft knocks]'],[24.08,24.97,'[Two knocks]'],[169.04,170.54,'[Three soft knocks]'],[208.4,209.85,'[Two knocks]'],[210.48,212,'[Three soft knocks]'],[212.62,214.97,'[Train doors slide open]'],[222.21,223.18,'[A clock ticks]']]
 for(const sign of signs){
   for(const c of cues){if(c[1]>sign[0]&&c[0]<sign[1]){
     if(c[0]>=sign[0])sign[1]=c[0]-.06
     else sign[0]=c[1]+.06
   }}
   if(sign[1]-sign[0]>.48)cues.push(sign)
 }
 return (comma?'':'WEBVTT\n\n')+cues.sort((a,b)=>a[0]-b[0]).map(([a,b,s],i)=>(comma?(i+1)+'\n':'')+stamp(a,comma)+' --> '+stamp(b,comma)+'\n'+s+'\n').join('\n')
}
function stage(){
 fs.mkdirSync(site,{recursive:true})
 const copy=(src,dst)=>fs.copyFileSync(valid(src),path.join(site,dst))
 for(const [key,v] of Object.entries(kit.pictures))copy(v,key+'.jpg')
 copy('assets/cover.jpg','cover.jpg')
 copy('assets/vertical.jpg','portrait.jpg')
 copy('sound/knock.wav','knock.wav')
 copy('master/plates.mp4','plates.mp4')
 copy('master/wide.mp4','wide.mp4')
 copy('master/portrait.mp4','portrait.mp4')
 const html=house({...kit.engine({test:false,host:true}),host:true,
    mux:'plates.mp4',wide:'wide.mp4',tall:'portrait.mp4',cover:'cover.jpg',vertical:'portrait.jpg',knock:'knock.wav'})
 check(html)
 for(const f of ['wide.mp4','portrait.mp4','plates.mp4','knock.wav'])if(!html.includes(f))throw Error('Missing '+f+' reference')
 write(path.join(site,'index.html'),html)
}
function tracks(){
 const cc=subtitles(true),web=subtitles(false)
 write(path.join(out,publish+'.srt'),cc)
 write(path.join(out,publish+' - Portrait.srt'),cc)
 write('master/english.vtt',web)
}
switch(cmd){
 case 'draft':case 'preview':offline(false);break
 case 'offline':offline(true);break
 case 'site':stage();break
 case 'subs':tracks();break
 case 'release':offline(true);stage();tracks();break
 default:throw Error('Use draft, preview, offline, site, subs, or release')
}
