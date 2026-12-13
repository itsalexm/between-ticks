// Each appearance of his screen contains the room in its own image.
// The four tracked glass corners provide a subpixel homography in sensor space.
function makeCopies(){
 const printer=program(quadShader,`
 in vec2 uv;
 out vec4 color;
 uniform sampler2D plate,held,star,echoShot;
 uniform vec2 a,b,c,d,center,span;
 uniform float t,bend,ar,level;
 vec2 toScreen(mat3 k,vec2 p){vec3 z=k*vec3(p,1.);return z.xy/max(z.z,.01);}
 mat3 monitor(){
  vec2 q=inverse(mat2(b-c,d-c))*(a+c-b-d);
  return mat3(vec3(b*(1.+q.x)-a,q.x),vec3(d*(1.+q.y)-a,q.y),vec3(a,1.));
 }
 float bezel(vec2 p){
  vec2 corner=abs(p-.5)-vec2(.491,.488);
  return length(max(corner*vec2(1.33333,1.),vec2(0)))+min(max(corner.x,corner.y),0.)-.0109;
 }
 vec3 room(vec2 p){
  return texture(plate,clamp(vec2(p.x,1.-p.y),0.,1.)).rgb;
 }
 float noise(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1931,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
 }
 const float PI=3.14159265;
 mat2 rotate(float x){return mat2(cos(x),sin(x),-sin(x),cos(x));}
 void main(){
  mat3 K=monitor(),inv=inverse(K);
  float u=fract(level);
  float repeatIndex=floor(level);
  vec2 A=vec2(1.333333,1.);
  float z=smoothstep(6.35,9.73,t);
  float pressure=sin(PI*u);
  vec2 p=(uv-.5)*span;
  // The camera rolls towards each inset pane and levels out on the opposite side.
  p=rotate(bend*pressure)*(p*A)/A;
  p*=1.-z*pressure*.067;
  p+=center;
  vec2 starts=p;
  float r=clamp(length(b-a),.27,.996);
  float frac=(1.-pow(r,u))/(1.-r);
  p=mix(p,toScreen(K,p),frac);
  float volume=1.;
  float depth=0.;
  vec3 glaze=vec3(0.);
  vec3 col=vec3(.01);
  bool here=false;
  float grain=noise(gl_FragCoord.xy+floor(t*24.)*19.233)-.5;
  for(int i=0;i<12;++i){
    vec3 wall=room(p);
    vec2 q=toScreen(inv,p);
    float onGlass=bezel(q);
    float AA=.00157*exp2(min(5.,depth)*.93);
    if(onGlass>=AA){col=wall;here=true;break;}
    float blend=smoothstep(-AA,AA,onGlass);
    glaze+=wall*(blend+.32*(1.-blend)*smoothstep(.021,.951,t))*volume;
    volume*=1.-blend;
    float glow=1.-smoothstep(.0,.032,abs(onGlass));
    float passage=depth+repeatIndex+1.;
    // Light falls on the physical glass independently from the signal behind it.
    float scan=.5+.5*sin(1386.*q.y+7.2*t);
    float pour=q.y+.21*q.x+.064*cos(q.x*3.)+1.58*(t-5.755);
    float iris=smoothstep(-.17,.152,pour);
    float wipes=exp(-abs(pour)*17.);
    vec3 glint=vec3(.025,.078,.123)*.28+vec3(.921,.654,.229)*wipes;
    glint+=vec3(.98,.134,.035)*exp(-abs(q.y+.14*q.x+1.28*(t-1.26))*64.)*.134;
    glaze+=volume*glint*(.65+.19*scan)*smoothstep(.052,.713,t);
    if(passage<1.5&&t<5.992){
     vec3 feed=texture(star,vec2(q.x,1.-q.y)).rgb;
     vec2 photo=(q-.5)/span+.5;
     float x=smoothstep(.006,.643,t);
     vec3 live=texture(held,photo).rgb;
     feed=mix(live,feed,x);
     feed=mix(feed,feed*vec3(.916,.932,1.024)*(.914+.067*scan)+.022*grain,x);
     glaze+=volume*feed*(1.-iris);
     volume*=iris;
     if(volume<.002){col=vec3(0.);here=true;break;}
    }
    if(passage>9.5){
     col=texture(echoShot,vec2(q.x,1.-q.y)).rgb;
     here=true;break;
    }
    float surface=smoothstep(.0,.39,t);
    volume*=1.-surface*.062;
    glaze+=volume*surface*(.043*glow*vec3(.067,.45,.78)+.008*grain);
    p=q;
    depth+=1.;
  }
  if(!here)col=vec3(.86,.56,.31);
  col=glaze+col*volume;
  float inner=clamp(depth-u,0.,5.);
  col*=1.+inner*vec3(-.014,.014,.071);
  float flash=exp(-abs(t-5.324)*9.443);
  col+=.074*flash*vec3(1.,.75,.48);
  // Match the dark carriage behind June after all the recursions.
  vec3 june=texture(echoShot,vec2(starts.x,1.-starts.y)).rgb;
  col=mix(col,june,smoothstep(10.71,10.987,t));
  color=vec4(col,1.);
 }`,'Signals within signals')
 let feed=null,viewW,viewH,viewAspect
 return (t,ar,g)=>{
  let k=min(263,max(0,round(t*24)))
  let data=tracking.room[k]
  if(t<.708&&(!feed||W!==viewW||H!==viewH||viewAspect!==ar)){
   if(feed)gl.deleteTexture(feed)
   if(!shots.needle)shots.needle=makeNeedle()
   shots.needle(10.,ar,{})
   scene.bind()
   feed=tex(null,W,H)
   gl.bindTexture(gl.TEXTURE_2D,feed)
   gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H)
   viewW=W;viewH=H;viewAspect=ar
  }
  let r=sm(1.35,.56,ar)
  let eta=sm(6.268,11.126,t)
  let level=min(10,10.188*pow(eta,1.798))
  let into=sm(9.934,10.989,t)
  let cx=.5-.173*sm(1.029,3.668,t)+.021*sm(3.68,4.598,t)+.179*sm(4.61,6.185,t)
  cx+=.033*sm(6.247,9.,t)
  let center=[mix(.5,mix(cx,.31,into),r),.5+.018*sm(1.938,4.31,t)-.043*sm(5.16,6.995,t)+.025*into]
  let span=[min(1,ar*.75),min(1,4/(3*ar))]
  let bend=(.032+.324*sm(6.115,9.447,t))*(1.-.449*r)
  if(ar>1.3){
   center[1]=mix(.5,center[1],sm(1.3,1.63,ar))
   center[0]=.5
  }
  scene.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND)
  printer({a:data.slice(0,2),b:data.slice(2,4),c:data.slice(4,6),d:data.slice(6,8),center,span,level,bend,t,ar},{plate:plateMap,star:maps.held,held:feed||maps.held,echoShot:maps.echoEntry})
  full()
  g.halation=.301+.14*sm(6.775,9.527,t)-.21*into
  g.edge=.437-.098*into;g.exposure=1.+.089*sm(.17,1.884,t)-.026*into
  g.stretch=.053*sm(6.466,9.277,t)*(1.-into)
  g.centre=[.54,.471]
 }
}
