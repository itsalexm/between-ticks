// The gesture exposes the next fraction of the take without seeking video.
// Motion compensation turns the actual photographed hand between exposures.
// The aperture and hand are small mesh studies. The tracks and ice take over
// the whole picture, then converge with the running negative before a second.
function projection(canvas){
 let gl,shader,u,texture,opened=false,available=false,bad=false,img=null,key='',fallback
 const vert=`#version 300 es
 out vec2 uv;
 void main(){
   vec2 xy=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
   uv=vec2(xy.x,1.-xy.y);gl_Position=vec4(xy*2.-1.,0.,1.);
 }`
 const frag=`#version 300 es
 precision highp float;
 precision highp sampler2D;
 uniform sampler2D film;
 uniform vec4 mode,action;
 uniform vec2 size;
 in vec2 uv;out vec4 col;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float bell(float v){return exp(-v*v);}
 vec3 expose(vec2 at,float number,vec2 tiles){
   vec2 page=vec2(mod(number,tiles.x),floor(number/tiles.x));
   if(mode.x==0.){
     // Advance only the mechanical part between poses. Its shadow shares
     // its movement. The numeral ring never moves under the second hand.
     vec2 pivot=vec2(.532,.697);
     vec2 h=at-pivot;
     float a=-.419+.943*mode.y/35.;
     vec2 p=rot(-a)*h;
     float b=(number-mode.y)*.943/35.;
     float k=(1.-smoothstep(.05,.105,abs(p.x)))*(1.-smoothstep(.55,.594,-p.y))*(1.-smoothstep(.205,.249,p.y));
     at=mix(at,pivot+rot(b)*h,k);
   }
   if(mode.x==2.){
     // Reproject the opaque boot and ferrule between real mesh poses.
     // For constant axial motion, the inverse depth is linear in the offset.
     float unit=tiles.y==4.?756.:864.;
     vec2 sz=(size/tiles)/unit;
     vec2 d=vec2((at.x-.5)*sz.x,.5*action.z+(at.y-1.)*sz.y);
     float p=action.x;
     float tip=max(-.187,(.1844-.61*p)/(1.+.313*p));
     float boot=(.426-.681*p)/(1.+.347*p);
     float r=mix(.065,.177,smoothstep(boot-.063,boot-.002,d.y));
     float f=smoothstep(tip-.026,tip+.02,d.y)*(1.-smoothstep(r-.025,r+.039,abs(d.x)));
     f*=1.-smoothstep(.78,.966,p)*(1.-smoothstep(-.21,-.158,d.y));
     float dy=(mode.y-number)/(tiles.x*tiles.y-1.);
     float z=(1.+.513*d.y)*dy;
     at+=vec2(d.x*.286*z,.557*(1.+.513*d.y)*z)*f/sz;
   }
   return texture(film,(page+clamp(at,.51*tiles/size,1.-.51*tiles/size))/tiles).rgb;
 }
 void main(){
   vec2 tiles=mode.zw;
   if(mode.x==4.){
     // Strain in two coupled sheets of rain-wet glass. No drawn circle.
     vec2 d=(uv-action.xy)*tiles;
     float age=action.z;
     float r=length(d)+.002*sin(d.x*43.+d.y*72.);
     vec2 n=d/max(.001,r);
     float w=(r-.977*age-.013);
     float e=(r-.563*age-.015);
     float wave=bell(w*18.)*cos(107.*w)+.73*bell(e*26.)*sin(138.*e+.81);
     wave*=exp(-3.82*age)*smoothstep(.0,.032,age);
     vec2 slope=n*wave*.022/tiles;
     vec3 pane=vec3(texture(film,uv-slope*1.055).r,texture(film,uv-slope).g,texture(film,uv-slope*.948).b);
     pane+=vec3(1.,.758,.467)*max(0.,dot(n,vec2(-.47,.87))*wave)*.21;
     float a=action.w*min(1.,abs(wave)*7.73);
     col=vec4(pane*a,a);return;
   }
   float k=clamp(mode.y,0.,tiles.x*tiles.y-1.);
   float lo=floor(k),hi=min(lo+1.,tiles.x*tiles.y-1.);
   vec2 st=uv;
   float veil=1.,p=action.x;
   vec2 side=min(st,1.-st);
   if(mode.x==0.)veil=smoothstep(.004,.068,min(side.x,side.y));
   if(mode.x==1.)veil=1.-smoothstep(.408,.487,length(st-.5));
   vec3 c=mix(expose(st,lo,tiles),expose(st,hi,tiles),fract(k));
   if(mode.x==2.)veil=smoothstep(.001,.075,side.x)*smoothstep(.0,.065,uv.y);
   float w=veil*action.w;col=vec4(c*w,w);
 }`
 function hide(){
   if(opened)canvas.hidden=true
   opened=false
 }
 function useFallback(){
   bad=true
   if(gl){
     let other=canvas.cloneNode(false)
     canvas.replaceWith(other);canvas=other
   }
   gl=null;fallback=canvas.getContext('2d',{alpha:true})
 }
 function init(){
   if(gl||bad)return
   try{
     gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power',preserveDrawingBuffer:false})
     if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)throw Error()
     shader=gl.createProgram()
     for(const [kind,code] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
       const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s)
       gl.attachShader(shader,s);gl.deleteShader(s)
     }
     gl.linkProgram(shader)
     if(!gl.getProgramParameter(shader,gl.LINK_STATUS))throw Error()
     gl.useProgram(shader)
     const target=gl.TEXTURE_2D
     texture=gl.createTexture();gl.bindTexture(target,texture)
     for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(target,v,gl.CLAMP_TO_EDGE)
     for(const v of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(target,v,gl.LINEAR)
     gl.bindVertexArray(gl.createVertexArray())
     u=Object.fromEntries(['mode','action','size'].map(k=>[k,gl.getUniformLocation(shader,k)]))
     canvas.addEventListener('webglcontextlost',e=>{
       e.preventDefault();hide();useFallback()
       if(active){key='';prepare(active.id)}
     },{once:true})
   }catch{useFallback()}
 }
 function feed(el){
   if(!gl)return false
   try{
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,el)
     return gl.getError()===gl.NO_ERROR
   }catch{return false}
 }
 function prepare(id){
   const name=id+'-'+view.aperture
   if(key===name)return
   key=name;hide();available=false;img=null
   init()
   if(id==='wave')return
   let plate=new Image()
   plate.decoding='async'
   plate.onload=()=>{
     if(key!==name)return
     if(!gl||!feed(plate)){
       if(gl)useFallback()
       img=plate
     }
     available=!!(gl||fallback)
   }
   plate.onerror=()=>{if(key===name)key=''}
   try{plate.src=asset('live-'+name+'.jpg')}catch{key=''}
 }
 function rect(x,y,w,h,sw,sh){
   if(!opened){canvas.hidden=false;opened=true}
   if(canvas.width!==sw||canvas.height!==sh){
     canvas.width=sw;canvas.height=sh
     if(gl)gl.viewport(0,0,sw,sh)
   }
   canvas.style.width=w+'px';canvas.style.height=h+'px'
   canvas.style.left=x+'px';canvas.style.top=y+'px'
 }
 function clear(){
   hide();available=false;key='';img=null
   if(gl&&!gl.isContextLost()){
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   }
   canvas.width=canvas.height=1
 }
 function draw(f,pos){
   const {id,width:w,height:h}=f
   if(key!==id+'-'+view.aperture)return hide()
   const active= f.phase!=='launch',unit=Math.min(w,h)
   const limit01=x=>Math.max(0,Math.min(1,x))
   if(id==='wave'){
     if(!gl||f.reduced||active||movie.readyState<2||movie.seeking||f.since>.45)return hide()
     if(!feed(movie))return hide()
     const s=Math.min(1.55,Math.sqrt(1036800/(w*h)))
     rect(0,0,w,h,Math.ceil(w*s),Math.ceil(h*s))
     gl.uniform4f(u.mode,4,0,w/unit,h/unit)
     gl.uniform4f(u.action,f.x,f.y,f.since,limit01((.45-f.since)*8))
     gl.drawArrays(gl.TRIANGLES,0,3)
     return
   }
   if(!available)return hide()
   let code,sample,fade=1,cols,rows,sw,sh,p=f.progress
   if(id==='clock'){
     code=0;cols=6;rows=6;sw=644;sh=648
     sample=p*35;fade=limit01(p*24)
     if(!active)fade*=limit01((.344-pos)*14)
     if(fade<.004)return hide()
     const d=unit/864
     rect(w/2-371*d,h/2-419*d,sw*d,sh*d,sw,sh)
   }else if(id==='socket'){
     const tall=w<h
     code=2;cols=8;rows=tall?4:5;sw=512;sh=tall?1008:810
     sample=p*(cols*rows-1);fade=limit01(p*30)
     if(!active)fade*=limit01((.522-pos)*42)
     if(fade<.002)return hide()
     const d=unit/(tall?756:864)
     rect((w-sw*d)/2,h-sh*d,sw*d,sh*d,sw,sh)
   }else if(id==='dawn'){
     code=1;cols=5;rows=4;sw=sh=600
     if(!active){
       const e=limit01(pos/.355)
       p+=(1-p)*e
       fade=limit01((.338-pos)/.132)
     }
     fade*=limit01(p*18);sample=p*19
     if(fade<.003)return hide()
     const scale=unit*600/812/(1-2.01*Math.min(.295,pos))
     rect((w-scale)/2,(h-scale)/2,scale,scale,sw,sh)
   }else{
     const tall=w<h
     code=3
     cols=tall?6:4;rows=tall?4:6;sw=tall?540:1008;sh=tall?960:480
     // Frequency of the negative never changes. Our lead decays continuously
     // to zero, with matching slope at the splice. This preserves every note.
     const lead=p*(id==='grid'?12.1:7.1)
     const t=active?0:Math.max(0,pos*24)
     const u=limit01(t/22.9)
     sample=t+lead*Math.pow(1-u,1.82)
     fade=limit01(lead*1.9)*limit01((22.95-t)/3.68)
     if(fade<.004)return hide()
     rect(0,0,w,h,sw,sh)
   }
   if(gl){
     gl.uniform2f(u.size,sw*cols,sh*rows)
     gl.uniform4f(u.mode,code,sample,cols,rows)
     gl.uniform4f(u.action,p,w/unit,h/unit,fade)
     gl.drawArrays(gl.TRIANGLES,0,3)
   }else if(fallback&&img){
     const s=Math.min(cols*rows-1,Math.max(0,Math.round(sample)))
     fallback.clearRect(0,0,sw,sh)
     fallback.globalAlpha=fade
     fallback.drawImage(img,(s%cols)*sw,Math.floor(s/cols)*sh,sw,sh,0,0,sw,sh)
   }else hide()
 }
 return {clear,prepare,draw}
}
const glass=projection(get('glass'))
