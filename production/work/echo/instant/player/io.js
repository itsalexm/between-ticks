// The downloadable edition carries the same cut, without requiring a server.
const get=id=>document.getElementById(id)
const inline=!!get('captions.vtt'),urls=new Map()
function unpack(name){
 const s=get(name)
 if(!s)throw Error('Missing asset')
 const parts=[]
 for(let tag of s.children){
   const q=atob(tag.textContent),b=new Uint8Array(q.length)
   for(let i=0;i<q.length;i++)b[i]=q.charCodeAt(i)
   parts.push(b)
 }
 const result=new Blob(parts,{type:name.endsWith('.mp4')?'video/mp4':'image/jpeg'})
 s.remove()
 return result
}
function asset(name){
 if(!inline)return name
 if(!urls.has(name))urls.set(name,URL.createObjectURL(unpack(name)))
 return urls.get(name)
}
const localFolder=!inline&&location.protocol==='file:'
const hasNarration=false
const voiceCaptions=null
let narrated=hasNarration
const subtitles=get('caption')
let cues=[],textOn=false,lastCaption=''
function decodeCues(raw){
 const time=s=>s.split(':').reduce((v,p)=>60*v+Number(p),0)
 return raw.replace(/\r/g,'').trim().split(/\n\s*\n/g).flatMap(part=>{
  const lines=part.split('\n'),i=lines.findIndex(l=>l.includes(' --> '))
  if(i<0)return []
  const [from,to]=lines[i].trim().split(/\s+-->\s+/).map(p=>time(p.split(' ')[0]))
  const content=lines.slice(i+1).join('\n').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')
  return [{from,to,content}]
 })
}
let captionFetchFailed=false,captionRequest=0
async function loadCaptions(){
 const request=++captionRequest
 captionFetchFailed=false
 try{
  if(narrated&&voiceCaptions){cues=decodeCues(voiceCaptions);return}
  if(localFolder){cues=decodeCues(backupCaptions);return}
  const r=inline?null:await fetch('captions.vtt',{cache:'no-cache'})
  if(!inline&&!r.ok)throw Error('Caption file unavailable')
  const raw=inline?get('captions.vtt').textContent:await r.text()
  if(request!==captionRequest)return
  cues=decodeCues(raw)
  captionFetchFailed=!cues.length
 }catch{if(request!==captionRequest)return;captionFetchFailed=true}
 if(!cues.length)cues=decodeCues(backupCaptions)
}
let cueSource=loadCaptions()
function updateCaption(t){
 const text=textOn?(cues.find(c=>t>=c.from&&t<c.to)?.content||''):''
 if(text!==lastCaption){
  subtitles.textContent=text;subtitles.hidden=!text;lastCaption=text
 }
}
