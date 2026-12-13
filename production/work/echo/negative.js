// A 4:3 negative is reframed, not stretched, for every viewing aperture.
// Sensor coordinates have the same origin as the camera in the Blender scenes.
function plateAt(time){
 for(let s of negative)if(time>=s[1]&&time<s[2])return s
 return null
}
let plateMap=null,lastUpload=-1000
function expose(img,f){
 if(!plateMap)plateMap=tex()
 if(lastUpload===f)return
 const m=gl.TEXTURE_2D
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(m,plateMap)
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
 gl.texImage2D(m,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
 lastUpload=f
}
function fitFilm(px,aspect,compact){
 ratio=aspect;small=compact
 if(!scene||W!==round(px/2)*2||H!==round(round(px/2)*2/ratio/2)*2)resize(px)
 lastUpload=-1000
}
function playFrame(t,video){
 let f=min(5375,max(0,floor(t*24+.001)))
 // The mux and virtual camera share one film time. Avoid introducing a frame of
 // black at an edit on browsers that round their mediaTime to milliseconds.
 let time=f/24
 if(plateAt(time))expose(video,f)
 photograph(time)
}
function gate(time,ar){
 let [name,start,end]=plateAt(time),t=time-start
 let mark=tracking[name]?.[min(round(t*24),round(24*(end-start))-1)]||[]
 let o={name,t,mark,shift:[.5,.5],span:[min(1,ar*.75),min(1,4/(3*ar))],fog:0,steam:0,blow:0,air:0,rain:0,shock:[.5,.5,5,0],eye:[.5,.6],snow:0,ghost:0,line:0,portal:0,ev:1.063,edge:.32}
 let x=.5,y=.5
 const knock=(arr,dad=false)=>{
  for(let beat of arr){
   const dt=t-beat
   if(dt<-.026||dt>.58)continue
   let idx=dad?2:0
   const hit=tracking[name][round(beat*24)]
   // The hand has already sprung away by the time the glass settles.
   o.shock=[hit[idx],hit[idx+1],max(dt,0),dad?1.18:.92]
  }
 }
 if(['pane','echo','recall','answer'].includes(name)){
  o.eye=mark.slice(4,6)
  o.fog=.133
  o.rain=1
  if(name==='pane'){
   x=.431+.043*sm(.19,2.78,t)+.053*sm(2.7,4.23,t)-.036*sm(4.75,6.17,t)
   y=.481+.053*sm(.73,3.78,t)
   o.fog=.20+.25*sm(2.08,3.7,t)-.31*sm(4.11,6.81,t)
   knock([1.92,2.25,2.6]);knock([6.25,6.65],true)
  }
  if(name==='recall'){
   x=.476-.068*sm(.22,2.41,t)-.053*sm(2.51,2.993,t)+.112*sm(3.,4.39,t)
   y=.54-.076*sm(.012,1.98,t)+.058*sm(2.364,3.16,t)
   knock([1.76,2.06,2.36]);knock([3.1,3.5],true)
   o.fog=.286
  }
  if(name==='echo'){
   x=.31+.19*sm(-.27,4.25,t);o.fog=.35-.28*sm(1.82,4.88,t)
   knock([4.04,4.38,4.72])
  }
  if(name==='answer'){
   x=.635-.134*sm(0,2.81,t)+.011*sm(5.68,8.12,t)-.011*sm(9.,11.,t)
   y=.525-.024*sm(.11,4.41,t)
   o.line=1-sm(.069,.863,t)
   o.fog=.241+.75*sm(7.85,9.48,t)-.58*sm(9.56,12.84,t)
   knock([13.5,13.84,14.2])
  }
 }
 if(name==='terminal'){
  o.rain=.77;o.ev=1.056
  x=.48+.038*sm(.45,1.78,t)+.018*sm(2.67,3.42,t)-.031*sm(4.48,5.83,t)
  y=.518-.076*sm(.08,1.82,t)+.041*sm(3.69,5.31,t)
 }
 if(name==='desk'){
  x=.51-.012*sm(3.1,5.03,t)+.008*sm(7.1,9.72,t)
  y=.5-.019*sm(.18,2.25,t)+.021*sm(2.71,5.03,t)
  o.steam=sm(4.42,5.32,t)*(1-sm(6.49,7.51,t))
  o.ev=1.034;o.air=.65
 }
 if(name==='first'){
  x=.398+.203*sm(.03,2.735,t)-.107*sm(2.73,4.68,t)
  y=.519
  o.ev=1.055;o.air=1
 }
 if(name==='commute'){o.ev=1.043;o.air=.27}
 if(name==='lift'||name==='swoop'){o.ev=1.059;o.air=.217}
 if(name==='stairs'){
  o.ev=1.048;o.snow=.61;o.air=.518
  y=.51+.012*sm(2.62,3.93,t)+.038*sm(5.44,6.378,t)-.057*sm(6.903,7.81,t)
  x=.517-.025*sm(0.,.97,t)+.014*sm(2.71,3.966,t)+.042*sm(6.39,7.67,t)-.048*sm(7.718,8.23,t)
 }
 if(name==='door'){
  x=.581-.145*sm(.042,.759,t)+.05*sm(.72,1.43,t)+.146*sm(1.95,2.931,t)-.119*sm(2.991,4.298,t)
  y=.52-.021*sm(.132,1.32,t)+.034*sm(1.91,3.171,t)-.022*sm(3.182,5.61,t)
  o.ev=1.042;o.snow=.48
 }
 if(name==='lost'){
  o.blow=sm(1.282,1.832,t)*(1-sm(1.829,2.927,t))
  o.ev=1.038;o.snow=.691*(1-sm(5.99,6.82,t));o.ghost=sm(.763,3.692,t)*(1-sm(4.861,5.655,t))
  x=.492+.021*sm(.55,2.86,t)-.084*sm(3.58,5.28,t)+.208*sm(5.34,5.983,t)-.091*sm(6.02,7.02,t)
  y=.535-.037*sm(2.15,4.845,t);o.portal=sm(7.13,8.071,t)
 }
 if(name==='home'){o.ev=1.048;o.snow=.39}
 o.shift=[x,y].map((v,i)=>mix(.5,v,sm(.998,.59,o.span[i])))
 if(name==='echo'){
  let u=sm(2.879,5.02,t),h=min(.762,1.166/ar),k=sm(.54,1.67,ar)
  o.shift=lerpVec(o.shift,[.5-(.06-.032*k)*.991/2.482,.5+.022*.871/1.635],u)
  o.span=lerpVec(o.span,[2*h*ar*.991/2.482,2*h*.871/1.635],u)
 }
 return o
}
function makePlates(){
 const print=program(quadShader,`
 uniform sampler2D plate,memory;
 in vec2 uv;out vec4 color;
 uniform vec2 shift,span,eye;
 uniform float t,ar,rain,steam,fog,air,blow,snow,ghost,line,portal;
 uniform vec4 shock;
 float rand1(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*vec3(.11369,.13787,.10971));
   p3+=dot(p3,p3.yzx+19.19);
   return fract((p3.x+p3.y)*p3.z);
 }
 float value(vec2 x){
   vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
   return mix(mix(rand1(i),rand1(i+vec2(1,0)),f.x),mix(rand1(i+vec2(0,1)),rand1(i+1.),f.x),f.y);
 }
 vec3 film(vec2 p){return texture(plate,vec2(p.x,1.-p.y)).rgb;}
 float particles(vec2 p,float density,float speed,float wind,float size,float fleck){
   vec2 q=p*density;
   q+=vec2(wind*t,speed*t);
   vec2 cell=floor(q);
   float seed=rand1(cell);
   vec2 center=.15+.7*vec2(rand1(cell+58.1),rand1(cell-7.8));
   vec2 d=fract(q)-center;
   d.x+=.12*sin(t*2.9+seed*63.+p.y*3.71);d.y*=fleck;
   float r=size*(.153+seed*seed);
   return smoothstep(.53,1.,seed)*(1.-smoothstep(.12*r,r,length(d)));
 }
 void main(){
  vec2 p=(uv-.5)*span+shift;
  vec2 T=vec2(1.333333,1.);
  float front=0.;
  if(shock.w>0.){
    vec2 delta=(p-shock.xy)*T;
    float r=length(delta),dist=r-shock.z*1.61;
    float k=9.*shock.z;
    float ring=exp(-k-abs(dist)*38.)*sin(dist*163.);
    float attack=exp(-29.*shock.z)*(1.-smoothstep(.025,.39,r));
    // A short tremor in reflections. No target graphic on the glass.
    p+=shock.w*.00258*(delta/(r+.008))*(ring+.41*attack);
    front=shock.w*(ring*.038+attack*.047);
  }
  vec3 c=film(p);
  if(blow>.001){
   // Cold air escapes into a pane that is already moving away.
   float a=clamp(t-1.29,.0,1.71);
   vec2 plume=(p-vec2(.493+.047*a,.428+.059*a))*vec2(1.333,1.);
   float roll=value(plume*vec2(27.,39.)-a*vec2(3.27,4.33));
   float turbulent=value(plume*25.+roll*2.8-vec2(2.228,4.6)*a);
   float tail=value(plume*54.-vec2(.91,3.61)*a+roll*.55);
   plume.x+=.044*(roll-.537)+.021*cos((plume.y*34.+a*1.19));
   plume.y+=.039*(turbulent-.39);
   float shell=dot(plume*vec2(.78,1.06),plume*vec2(.78,1.06));
   float cloud=blow*exp(-shell/(.0025+.0048*a))*(.087+.101*turbulent+.091*tail);
   c=mix(c,vec3(.758,.836,.854),cloud);
  }
  if(ghost>.0001){
   // In the passing glass, the passenger who would never board.
   float x=.934-.084*t-.114*smoothstep(3.84,5.6,t);
   vec2 place=(p-vec2(x,.531+.013*cos(2.1*t)))*vec2(-.89,.89)+vec2(.455,.516);
   float fringe=value(p*vec2(36.,4.))-.5;
   place+=vec2(.0021*fringe,.00039*sin(12.*p.x));
   vec2 d=(place-vec2(.526,.581))*vec2(2.27,1.682);
   float w=1.-smoothstep(.34,1.,length(d));
   vec2 v=vec2(place.x,1.-place.y);
   vec3 photo=texture(memory,v).rgb*.71+texture(memory,v+vec2(.002,-.003)).rgb*.29;
   vec3 reflection=max(vec3(0),photo-.096);
   c+=ghost*w*(1.-c)*reflection*vec3(.732,.875,1.053);
   c+=ghost*.043*vec3(.491,.671,1.)*exp(-abs(p.x-x-.2)*11.);
  }
  if(line>.0001){
   float k=abs(p.x-.5+.696*(1.-line));
   c*=.15+.85*smoothstep(.01,.38,k+.38*(1.-line));
   c+=vec3(1.,.716,.39)*line*(.26*exp(-38.*k)+.781*exp(-277.*k));
  }
  if(portal>.001){
   float k=length((p-vec2(.547,.554))*T);
   c=mix(c,vec3(.973,.644,.317),.44*portal*exp(-4.7*k));
   c+=vec3(1.,.71,.38)*portal*(.053+.45*exp(-15.*k));
  }
  if(fog>.005){
   vec2 d=(p-eye+vec2(.017,.235))*T;
   float m=value(p*vec2(16.,13.)+vec2(.085,-.33)*t)*.564+value(p*6.-t*.117)*.436;
   float v=fog*(.011+.44*exp(-12.*dot(d,d)-10.*d.y*d.y)*(.33+.73*m));
   c=mix(c,vec3(.571,.678,.728),v);
  }
  if(steam>.001){
   float phase=sin(5.46*t);
   vec2 q=p-vec2(.472+.04*phase,.548);
   float sh=value(vec2(q.x*9.+.27*t,q.y*5.-.82*t));
   q.x+=.211*q.y*(sh-.5)+.033*cos(q.y*13.4-.91*t);
   float shape=exp(-42.*q.x*q.x-4.6*q.y*q.y)*smoothstep(-.03,.143,q.y);
   float lace=value(vec2(q.x*36.+sh*2.43,q.y*9.-t*2.))+.76*value(vec2(q.x*9.+sh*2.,q.y*5.-t));
   c+=vec3(1.,.882,.71)*steam*shape*(.018+.071*smoothstep(.52,1.36,lace));
  }
  vec2 q=p*T;
  if(air>.001){
   float dust=particles(q,14.,-.22,.32,.031,1.)+particles(q,6.3,-.39,.44,.069,1.);
   c+=air*dust*.31*vec3(1.,.825,.552)*smoothstep(.08,.405,c.r);
  }
  if(snow>.01){
   float f=particles(q,16.7,2.948,-1.41,.048,.84);
   f+=particles(q,10.,3.118,-1.253,.066,.71);
   f+=particles(q,6.,2.011,-1.63,.082,.74)*.682;
   f+=particles(q,2.94,2.73,-1.52,.132,.73)*.366;
   c=mix(c,vec3(.886,.91,.963),min(.813,f*.66*snow));
  }
  color=vec4(c+front*vec3(.958,.811,.657),1.);
 }`,'Optical printer')
 return (local,ar,g)=>{
  let o=gate(g.when,ar)
  if(!plateMap)throw Error('Missing source at '+g.when)
  gl.disable(gl.DEPTH_TEST)
  print({...o,ar},{plate:plateMap,memory:maps.child});full()
  g.edge=o.edge;g.exposure=o.ev;g.halation=.215
  if(o.name==='swoop'||o.name==='lift'){
    let k=o.name==='swoop'?1-o.t:o.t
    g.stretch=.123*sm(.44,1.01,k);g.centre=[.501,.551]
  }
  if(o.name==='terminal'){
   let q=o.t
   g.kick=(.059+.073*sm(1.47,4.432,q))*(1-sm(4.2,4.51,q))
   g.lamps=o.mark.map((v,i)=>(v-o.shift[i%2])/o.span[i%2]*(i%2?1:ar))
  }
  if(o.name==='desk')g.halation+=.078*sm(7.51,8.78,o.t)
  if(o.name==='recall'){g.exposure*=.971;g.halation+=.111}
 }
}
