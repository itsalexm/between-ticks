function frameURL(t,draft=true){
 let a=plateAt(t)
 if(!a)return null
 let [name,start,end]=a
 return '/site/source/'+name+'/'+min(round((end-start)*24),1+floor((t-start)*24+.001))+'.jpg'+(draft?'?draft':'')
}
async function developSource(t,draft=true){
 let url=frameURL(t,draft)
 if(!url)return null
 try{return await bitmap(url)}catch{throw Error('No camera source available at '+url)}
}
// Look through the miniature window from the same position as the passing
// camera. Each shot is sampled in the aperture plane, never screen-aligned.
async function windowView(t,draft){
 if(t<34.46||t>=42.04)return
 const fr=min(144,max(1,1+floor((t-36)*24+.001)))
 const url='/site/source/redline/'+fr+'.jpg'+(draft?'?draft':'')
 let image=await bitmap(url)
 gl.activeTexture(gl.TEXTURE0)
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
 if(maps.cabin)gl.deleteTexture(maps.cabin)
 maps.cabin=tex(image)
 image.removeAttribute('src')
}
async function inspectFilm(){
 let p=new URLSearchParams(location.search),ts=(p.get('t')||'42').split(',').map(Number)
 if(p.has('export'))return exportCut(p)
 let target=$('samples'),status=$('report')
 ratio=+(p.get('a')||(p.has('phone')?9/16:2.1))
 small=p.has('compact')
 await develop(ts)
 let cols=+(p.get('cols')||(ratio<1?ts.length:ts.length>1?2:1))
 let rows=Math.ceil(ts.length/cols)
 let w=+p.get('w')||(small?600:ts.length>1?924:1540)
 resize(w)
 target.style.gridTemplateColumns='repeat('+cols+',1fr)'
 let saved=p.get('save'),n=0
 for(let t of ts){
  await windowView(t,!p.has('exact'))
  if(!p.has('force')&&plateAt(t)){let pic=await developSource(t,!p.has('exact'));expose(pic,round(24*t))}
  let touch=p.get('effect'),isWave=touch&&t>=165
  if(!isWave)photograph(t,p.get('force'))
  let c=paint(W,H);
  if(isWave){
    let pic=await bitmap(assets.standin),sw=pic.width*min(1,ratio*.75),sh=pic.height*min(1,4/(3*ratio))
    c.drawImage(pic,(ratio<1?.49:.5)*pic.width-sw*.5,(ratio<1?.5:.452)*pic.height-sh*.5,sw,sh,0,0,W,H)
  }else c.drawImage(screenGL,0,0)
  if(t>210.33)lastWords(c,t)
  if(touch){
   let beat=BEATS.reduce((a,b)=>abs(t*24-a.at)<abs(t*24-b.at)?a:b)
   let {cx,cy}=gestureAnchor(beat.id,ratio),s=beat.id==='wave'
   let launch=beat.id==='socket'||s&&t>168,mode=launch?'launch':s?'wait':'press'
   let firstX=cx+.027,firstY=cy+.041
   let on={id:beat.id,cx,cy,progress:.74,phase:touch==='wait'?'wait':mode,time:2.93,since:launch?(s?.163:.144):.38,x:s?firstX+.017:cx,y:s?firstY-.05:cy,taps:s?(launch?2:1):0,age:s?(launch?.412:.19):-1,firstX,firstY,width:W,height:H,reduced:false}
   let z=document.createElement('canvas'),f=makeTouch(z);f.frame(on);c.drawImage(z,0,0,W,H);f.close()
  }
  c.canvas.style.maxHeight=(100/rows)+'vh';target.appendChild(c.canvas)
  if(saved){
   let b=await new Promise(r=>c.canvas.toBlob(r,'image/jpeg',.957))
   let a=await fetch('/still?name='+saved+'-'+String(t).replace('.','_'),{method:'POST',body:b})
   if(!a.ok)throw Error('could not write frame '+t)
  }
  let e=gl.getError();if(e)throw Error('GL '+e+' at '+t)
  status.textContent='Frame '+(++n)+' of '+ts.length
 }
 status.textContent='Developed '+n
}
inspectFilm().catch(e=>{$('report').textContent='ERROR '+e+'\n'+String(e.stack).slice(0,850)})

// Export from the same camera and grade as playback. The portrait master uses
// the full WebGL detail budget, with only its aperture changed.
async function exportCut(p){
 const status=$('report'),target=$('samples'),portrait=p.has('phone')||p.get('export')==='portrait'
 const fps=24,total=DURATION*fps
 const test=p.has('test')||p.get('export')==='test'
 const timed=test||p.has('from')||p.has('duration')||p.has('end')||p.has('frames')
 const start=round(fps*Number(p.get('from')??(test?p.get('t'):0)))
 const end=p.has('frames')?start+Number(p.get('frames')):
  p.has('end')?round(fps*Number(p.get('end'))):
  p.has('duration')?start+round(fps*Number(p.get('duration'))):
  timed?min(start+fps*2,total):total
 if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>total)
  throw Error('Expected a nonempty range within this film')
 ratio=portrait?9/16:2.1
 small=false
 const width=Number(p.get('w')??(portrait?1080:1920))
 if(!Number.isFinite(width)||width<64||width>4096||width/ratio>4096.5)
  throw Error('Output dimensions out of range')
 status.textContent='Preparing camera and textures'
 await develop([start/24,end/24,(start+end)/48,...(end>3024&&start<4992?[126]:[])])
 const ss=+(p.get('ss')||(test?1.25:1.5)),shutter=+(p.get('shutter')||.463),count=+(p.get('samples')||(test?3:5))
 if(!Number.isInteger(count)||count<1||count>11||!(ss>=1&&ss<=2.1)||!(shutter>=0&&shutter<=1))throw Error('Invalid exposure settings')
 const outW=round(width/2)*2,outH=round(outW/ratio/2)*2
 resize(outW*ss)
 if(gl.drawingBufferWidth!==W||gl.drawingBufferHeight!==H)throw Error('WebGL output resolution unavailable')
 let c=paint(outW,outH),capture=cinemaCamera(outW,outH,count,shutter)
 c.canvas.style.maxHeight='100vh';target.replaceChildren(c.canvas)
 const bytes=new TextEncoder().encode(Array.from(document.scripts,s=>s.textContent).join('\n')+JSON.stringify([ss,count,shutter]))
 const digest=await crypto.subtle.digest('SHA-256',bytes)
 const revision=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
 const cuts=[start]
 let before=''
 for(let f=start;f<end;f++){
  let t=f/fps,take=plateAt(t),shot=take?'plate/'+take[0]:which(t)
  if((before&&shot!==before)||f-cuts.at(-1)>=fps*12)cuts.push(f)
  before=shot
 }
 cuts.push(end)
 let credentials='',closed=false
 async function post(op,body){
  let res=await fetch('/encode?op='+op+credentials,{method:'POST',body,cache:'no-store'})
  let data=await res.json()
  if(!res.ok)throw Error(data.error||'Encoder returned '+res.status)
  return data
 }
 function stop(){
  if(!closed&&credentials)navigator.sendBeacon('/encode?op=abort'+credentials)
 }
 let job=await post('start',JSON.stringify({w:outW,h:outH,start,end,portrait,cuts,revision,
  tag:p.get('tag')||'',replace:p.has('replace')}))
 credentials='&job='+job.job+'&key='+job.key
 window.addEventListener('pagehide',stop,{once:true})
 const startTime=performance.now()
 function progress(){
  let rate=job.received*1000/max(1,performance.now()-startTime)
  let done=job.next-start
  status.textContent=job.job+'\n'+done+' / '+(end-start)+' frames, '+job.partsDone+' / '+job.partsTotal+' sections'+
   (job.reused?'\n'+job.reused+' frames recovered':'')+
   (job.received?'\n'+rate.toFixed(1)+' fps':'')
 }
 try{
  progress()
  while(job.next<end){
   let i=job.next,t=i/fps
   await windowView(t,false)
   if(plateAt(t)){
    let img=await developSource(t,false)
    try{expose(img,i)}
    finally{img.removeAttribute('src')}
   }
   capture(t,c)
   let e=gl.getError()
   if(e||gl.isContextLost())throw Error('WebGL error '+e+' at frame '+i)
   let jpeg=await new Promise(done=>c.canvas.toBlob(done,'image/jpeg',.985))
   if(!jpeg||jpeg.type!=='image/jpeg')throw Error('JPEG failed at frame '+i)
   let next
   for(let n=0;;n++){
    try{next=await post('frame&frame='+i,jpeg);break}
    catch(e){if(n===2||!(e instanceof TypeError))throw e}
   }
   if(next.next<=i||next.next>end)throw Error('Unexpected encoder cursor after frame '+i)
   job=next
   progress()
  }
  status.textContent='Joining and checking '+job.job
  job=await post('finish')
  if(job.state!=='complete')throw Error('Encoder did not finish')
  closed=true
  let a=document.createElement('a')
  a.href='/site/render/'+job.job+'.mp4'
  a.style.color='#ffe0ac'
  a.textContent=job.output
  status.textContent='Complete · '+(end-start)+' frames · '+outW+' × '+outH+'\n'
  status.append(a)
 }catch(e){
  try{await post('abort&reason='+encodeURIComponent(String(e.message||e).slice(0,320)))}catch{}
  throw Error(job.job+' stopped at frame '+job.next+'. Reopen this URL to resume. '+e.message)
 }finally{
  closed=true
  window.removeEventListener('pagehide',stop)
 }
}


// Exposure integration is only used for the offline camera. The delivered
// film does not require half-float rendering support or a WebGL context.
function cinemaCamera(outW,outH,count,shutter){
  const wide=!!gl.getExtension('EXT_color_buffer_float')
  const take=fb(W,H,false)
  gl.bindTexture(gl.TEXTURE_2D,take.t)
  if(wide)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,W,H,0,gl.RGBA,gl.HALF_FLOAT,null)
  take.bind()
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cannot integrate this shutter on the GPU')
  const transfer=program(quadShader,`
    uniform sampler2D stock;
    uniform vec2 size;
    uniform float gamma,grain;
    in vec2 uv;out vec4 color;
    float gnoise(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
    float cubic(float x){
       // Mitchell-Netravali with a slightly narrower core, including
       // the weak negative lobes which retain small point lights.
       float y=abs(x),c=.384,b=.213;
       if(y<1.)return ((12.-9.*b-6.*c)*y*y*y+(-18.+12.*b+6.*c)*y*y+6.-2.*b)/6.;
       if(y<2.)return ((-b-6.*c)*y*y*y+(6.*b+30.*c)*y*y+(-12.*b-48.*c)*y+(8.*b+24.*c))/6.;
       return .0;
    }
    void main(){
       vec2 factor=vec2(textureSize(stock,0))/size;
       vec2 p=uv*vec2(textureSize(stock,0))-.5;
       ivec2 top=textureSize(stock,0)-1;
       if(max(factor.x,factor.y)<=1.001){
         vec3 v=textureLod(stock,uv,.0).rgb;
         color=vec4(pow(max(vec3(.0),v),vec3(1./gamma)),1.);
         return;
       }
       vec3 c=vec3(.0);
       float weight=.0;
       for(int j=-2;j<=3;j++){
         float wy=cubic((float(j)-fract(p.y))/factor.y);
         for(int i=-2;i<=3;i++){
           float w=wy*cubic((float(i)-fract(p.x))/factor.x);
           vec3 v=texelFetch(stock,clamp(ivec2(floor(p))+ivec2(i,j),ivec2(0),top),0).rgb;
           weight+=w;c+=v*w;
         }
       }
       c=pow(max(vec3(.0),c/max(.01,weight)),vec3(1./gamma));
       float grainValue=gnoise(gl_FragCoord.xy+vec2(179.3,311.7)*grain)+gnoise(gl_FragCoord.yx+vec2(37.8,19.32)*grain)-1.;
       c+=.011*grainValue*(.52+.581*c)*smoothstep(.0,.147,c.r);
       color=vec4(c,1.);
    }`,'Film transfer')
  return(t,canvas)=>{
   const slate=which(t),plate=plateAt(t)
   const crossing=plate&&(t>17.53&&t<18||t>=76.&&t<76.25||t>80.75&&t<81.)
   // Cycles has its own shutter. Preserve the film grain and focus of
   // the physical negative. Re-sample the CG elements used at the joins.
   let taps=plate&&!crossing?1:count
   let fast=slate==='micro'||slate==='sprint'||slate==='parallel'||slate==='forge'
   if(!fast&&(slate==='end'||slate==='resume'))taps=Math.min(2,count)
   let gamma=wide?1.88:1.
   let width=shutter*(fast?1.036:1.)/24
   if(t>=170.&&t<174.){
     // A rapid retreat from a backlit Earth moves the brightest city lights
     // many pixels between samples. Close the shutter and increase samples.
     const surge=1-sm(171.57,173.94,t)
     width=mix(width,.172/24.,surge)
     taps=Math.max(taps,round(count+8*surge))
   }
   if(t>=126&&t<154){
     // Resolve the near cloud tops and clusters of harbour lights during
     // the fast move, then return to the standard shutter above the planet.
     const low=sm(126.,128.42,t)*(1.-sm(136.2,142.88,t))
     width=mix(width,.205/24.,low)
   }
   // The very close tunnel lights otherwise move almost exactly half a bay
   // per exposure. Integrate two overlapping shutters along the actual path.
   if(t>17.53&&t<19.81){
     let exposure=sm(17.56,17.892,t)*(1-sm(18.89,19.81,t))
     width=mix(width,1.59/24,exposure)
     taps=Math.max(taps,round(6+11*exposure))
   }
   let stage={take,gamma,gain:1/taps}
   take.bind();gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)
   for(let j=0;j<taps;j++){
     let moment=t+((j+.5)/taps-.5)*width
     if(which(moment)!==slate||plateAt(moment)!==plate||moment<0)moment=t
     photograph(moment,null,{},stage)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,outW,outH)
   gl.disable(gl.BLEND)
   transfer({size:[outW,outH],gamma,grain:(t*42.689079)%1},{stock:take.t});full()
   canvas.drawImage(screenGL,0,H-outH,outW,outH,0,0,outW,outH)
   if(t>210.33)lastWords(canvas,t)
  }
}
