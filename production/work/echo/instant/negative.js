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
 let f=min(5183,max(0,floor(t*24+.001)))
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
 if(name==='terminal'){
  o.rain=.77;o.ev=1.056
  x=.48+.038*sm(.45,1.78,t)+.018*sm(2.67,3.42,t)-.031*sm(4.48,5.83,t)
  y=.518-.076*sm(.08,1.82,t)+.041*sm(3.69,5.31,t)
 }
 if(name==='goodbye'){
  o.ev=1.038
  x=.5-.004*sm(2.,4.,t)-.022*sm(4.3,7.37,t)+.035*sm(8.16,9.33,t)-.009*sm(10.,11.63,t)
  x+=.033*sm(2.41,7.01,t)*(1-sm(8.34,9.83,t))
  y=.489+.032*sm(2.3,4.69,t)+.037*sm(4.7,7.37,t)-.058*sm(9.25,11.63,t)
  o.snow=.413*(1-sm(8.51,10.962,t))
  o.air=.141
  o.rain=.167+.184*sm(5.41,7.39,t)
 }
 if(name==='after'){
   x=.5+.019*sm(1.87,4.94,t)-.019*sm(5.68,6.84,t)
   y=.5+.048*sm(1.88,4.7,t)-.048*sm(5.65,6.78,t)
   o.air=.216*sm(1.21,4.07,t)*(1-sm(5.7,7.,t))
   // Timed to the actual compression of the felt against the pane in
   // Blender. Measured on the untrimmed negative, before either crop.
   const contact=t<4.94?[.57077676,.43717062,109/24,.923]:[.59823024,.43197694,122/24,1.051]
   const age=t-contact[2]
   if(age>=-.011&&age<.378)o.shock=[contact[0],contact[1],max(0,age),contact[3]]
   o.ev=1.028
 }
 if(name==='commute'){o.ev=1.049;o.air=.3;o.rain=.111}
 if(name==='lift'||name==='ascent'||name==='swoop'){o.ev=1.059;o.air=.213;o.rain=.111}
 o.shift=[x,y].map((v,i)=>mix(.5,v,sm(.998,.59,o.span[i])))
 return o
}
function makePlates(){
 let alternative
 const print=program(quadShader,`
 uniform sampler2D plate,memory,crossover;
 uniform float nearPost,trainGap,cityGap,goBack;
 float sq(float x){return x*x;}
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
  if(nearPost>-2.){
    // A blackened iron post passes very close to the lens at the turn
    // onto the platform. The brass edges are just out of focus.
    float q=nearPost;
    float tilt=(uv.y-.53)*.065;
    float travel=3.56*q+.934*q*q;
    float dist=(uv.x-.492)-travel+tilt;
    float boundary=abs(dist)-.615;
    float cover=1.-smoothstep(-.103,.128,boundary);
    float grain=value(vec2(dist*27.7,uv.y*2.11));
    float reflected=value(vec2(dist*12.1,uv.y*1.413));
    float light=exp(-34.*abs(boundary+.046));
    vec3 post=vec3(.021,.027,.035)+vec3(.041,.047,.071)*reflected*grain;
    post+=vec3(.219,.119,.052)*light*(.42+.58*grain);
    post+=vec3(.084,.063,.046)*exp(-7.*abs(dist-.325))*(.38+.62*reflected);
    post+=vec3(.526,.311,.146)*exp(-abs(dist+.561)*25.-sq((uv.y-.793)*3.793));
    vec3 fogged=vec3(.0);
    float blur=.143*exp(-sq(7.91*q));
    for(int i=0;i<11;i++){
     float f=(float(i)/10.-.5);
     fogged+=film(p+vec2(blur*f,.0));
    }
    c=mix(c,fogged/11.,clamp(blur*8.,.0,1.));
    c=mix(c,post,cover);
  }
  if(trainGap>-.481){
    // The last piece of window glass catches the new rails. The two
    // polished sides of the carriage leave the frame at different times.
    float f=smoothstep(-.429,-.009,trainGap);
    float u=smoothstep(-.46,-.16,trainGap);
    float lift=smoothstep(-.13,.0,trainGap);
    vec2 st=(uv-.5)*vec2(ar,1.);
    float x=mix(-.666,.426,u)*(1.-f);
    vec2 coord=(st-vec2(x,.017*(1.-f)))*mix(.697,1.,f);
    vec2 eye=.5+coord/vec2(ar,1.);
    vec2 wall=abs(st-vec2(x,.0));
    vec2 d=wall-vec2((.074+.691*f)*max(1.,ar),.338+.401*f)+.091;
    float space=length(max(d,vec2(0.)))+min(max(d.x,d.y),.0)-.091;
    float hot=exp(-32.*abs(space));
    float reveal=(1.-smoothstep(-.058,.064,space))*smoothstep(-.434,-.143,trainGap);
    vec3 tunnel=textureLod(crossover,eye,.0).rgb;
    vec3 reflected=c*(1.-lift)*(.319+.36*f);
    tunnel+=reflected*(.34+.61*(1.-f));
    float glimmer=exp(-24.*abs(st.y-.267+.027*st.x));
    tunnel+=vec3(.931,.472,.119)*glimmer*(1.-lift)*.14;
    c=mix(c,tunnel,reveal);
    c+=vec3(.985,.552,.212)*hot*(.62+.38*glimmer)*(1.-lift)*u*.54;
  }
  if(cityGap>-.002){
    // The camera has two exposures for the brief moment that the
    // elevated train fills the width of the avenue.
    float p0=cityGap;
    vec2 delta=(uv-vec2(.501,.41));
    vec2 fromCity=uv+vec2(.0,goBack*.036*(1.-p0));
    vec3 towers=textureLod(crossover,fromCity,.0).rgb;
    float blend=p0;
    if(goBack>.5)blend=1.-p0;
    vec2 s=(uv-.5)*vec2(ar,1.);
    float overlap=blend*(1.-blend)*4.;
    float wedge=smoothstep(.017,.971,abs(delta.x*ar));
    float reach=blend+.114*overlap*(wedge-.47);
    c=mix(towers,c,smoothstep(.0,1.,reach));
    float beam=exp(-3.91*abs(s.x)-1.02*abs(s.y-.132));
    c+=vec3(1.,.656,.281)*overlap*(.17*beam+.041+.061*exp(-16.*abs(s.x)));
  }
  color=vec4(c+front*vec3(.958,.811,.657),1.);
 }`,'Optical printer')
 return (local,ar,g)=>{
  let o=gate(g.when,ar)
  if(!plateMap)throw Error('Missing source at '+g.when)
  gl.disable(gl.DEPTH_TEST)
  let when=g.when,nearPost=abs(when-6.)<.434?when-6.:-3.
  let trainGap=when>17.53&&when<18.?when-18.:-2.
  let cityGap=when>=76&&when<76.25?sat((when-76)/.25):
        when>80.75&&when<81?sat((when-80.75)/.25):-1.
  let goBack=+(when>80),crossover=maps.metal
  if(trainGap>-.481||cityGap>=0.){
    const main=scene
    if(!alternative||alternative.width!==W||alternative.height!==H){
      if(alternative)alternative.free()
      alternative=fb(W,H);alternative.width=W;alternative.height=H
    }
    scene=alternative
    let key=cityGap<0?'sprint':'micro'
    if(!shots[key])shots[key]=buildShot(key)
    shots[key](cityGap<0?trainGap:when-70,ar,{...g})
    scene=main;scene.bind()
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE)
    crossover=alternative.t
  }
  print({...o,ar,nearPost,trainGap,cityGap,goBack},{plate:plateMap,memory:maps.metal,crossover});full()
  g.edge=o.edge;g.exposure=o.ev;g.halation=.215
  if(o.name==='swoop'||o.name==='lift'||o.name==='ascent'){
    let k=o.name==='swoop'?1-o.t:o.t
    g.stretch=.118*sm(.37,1.03,k);g.centre=[.501,.403]
  }
  if(trainGap>-.481){
   let into=sm(-.434,.0,trainGap)
   g.edge=mix(g.edge,.527,into);g.exposure=mix(g.exposure,1.,into);g.halation=mix(.215,.357,into)
   g.stretch=.131*4*into*(1.-into)
  }
  if(o.name==='terminal'){
   let q=o.t
   g.kick=(.059+.073*sm(1.47,4.432,q))*(1-sm(4.2,4.51,q))
   g.lamps=o.mark.map((v,i)=>(v-o.shift[i%2])/o.span[i%2]*(i%2?1:ar))
  }

 }
}
