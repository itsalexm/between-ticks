'use strict'
const fs=require('node:fs')
const path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,name),'utf8').replace(/^\uFEFF/,'')
const face=name=>'data:font/woff2;base64,'+fs.readFileSync(path.resolve(__dirname,'../../'+name+'.woff2')).toString('base64')
const data=o=>JSON.stringify(o).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029')
const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')
function captions(){
  // Split the long readings at the recorded breaths, keeping every spoken word.
  const breaks={10:[37.07,6],17:[72.32,6],29:[139.31,7],30:[146.12,5],35:[173.20,4],36:[180.74,5]}
  return JSON.parse(read('../sound/spoken.json')).flatMap((cue,i)=>{
    const [start,end,text,actor]=cue
    if(!breaks[i+1])return [cue]
    const [at,n]=breaks[i+1],words=text.split(' ')
    return at>start&&at<end?[[start,at,words.slice(0,n).join(' '),actor],[at,end,words.slice(n).join(' '),actor]]:[cue]
  })
}
function buildPage({tags='',js='',host=false,mux,wide,tall,cover,vertical,knock}){
  if(!mux||!knock)throw new TypeError('The film needs a mux and a knock sound.')
  const native=!!(host&&wide&&tall)
  const embedded=/^data:video\/mp4(?:;[^,]*)?;base64,/i.test(mux)
  const base={host:native,mux:embedded?'':mux,wide:native?wide:'',tall:native?tall:'',knock,cues:captions()}
  const fields={
    STYLE:read('house.css').replace('@sans@',face('dm-sans-latin-500-normal')).replace('@serif@',face('fraunces-latin-400-normal')).replace('@italic@',face('fraunces-latin-400-italic')),
    CREDIT:['dm-sans-license.txt','fraunces-license.txt'].map(n=>read('../../'+n)).join('\n').replace(/-->/g,'-- >'),
    SOCIAL:host&&cover&&!String(cover).startsWith('data:')?'<meta property="og:image" content="'+attr(cover)+'"><meta name="twitter:image" content="'+attr(cover)+'">':'',
    COVER:attr(cover||vertical||''),VERTICAL:attr(vertical||cover||''),
    TAGS:tags,
    ENGINE:js.replace(/<\/script/gi,'<\\/script'),
    CONFIG:data(base),
    PLAYER:read('projection.js'),
    REEL:embedded?'<script type="application/octet-stream" id="reel">'+mux.slice(mux.indexOf(',')+1)+'</script>':''
  }
  return read('theatre.html').replace(/@@(\w+)@@/g,(m,k)=>fields[k]??m)
}
module.exports=buildPage
module.exports.buildPage=buildPage
module.exports.captions=captions
