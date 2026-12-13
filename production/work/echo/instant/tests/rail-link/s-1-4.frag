#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;

 const float tau=6.28318530718;
 uniform float T,ratio,zoom,clipDist,focus,hero,burst,hot,flash,mid,release,bend;
 uniform float travel;
 uniform vec3 coach;
 uniform vec2 resolution;
 uniform vec3 eye,X,Y,F;
 uniform vec4 beatA,beatB,beatC;
 uniform sampler2D iron,wall,env;
 const vec3 day=vec3(.39,.615,.827),sunset=vec3(1.,.531,.163),gold=vec3(1.,.346,.063);
 float sq(float x){return x*x;}
 float sat(float f){return clamp(f,0.,1.);}
 float rnd(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1099,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
  vec2 q=floor(p),t=fract(p);
  t=t*t*(3.-2.*t);
  return mix(mix(rnd(q),rnd(q+vec2(1,0)),t.x),mix(rnd(q+vec2(0,1)),rnd(q+1.),t.x),t.y);
 }
 vec4 project(vec3 p){
   if(bend>.0){
     vec2 dp=p.xy-vec2(.0,112.18);
     float r=max(.02,length(dp));
     float depth=-p.z;
     float orb=181.+.186*abs(depth)+.066*r;
     float phase=bend*bend*(4.4+1.49*exp(-.0031*r))-.000538*depth*bend;
     vec2 orbit=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*dp;
     float q=mix(r,orb,bend);
     p.xy=orbit*(q/r)+vec2(.0,112.18);
     p.z+=bend*(.4*depth+5.*sin(r*.0078));
   }
   vec3 v=p-eye;
  float d=dot(v,F);
  return vec4(dot(v,X)/(ratio*zoom),dot(v,Y)/zoom,d*1.000004-2.*clipDist,d);
 }
 vec3 ray(vec2 uv){
  return normalize(F+(X*(uv.x-.5)*ratio+Y*(uv.y-.5))*(zoom*2.));
 }
 vec3 air(vec3 v){
  float sky=max(0.,dot(v,normalize(vec3(-.23,.37,-1.))));
  return vec3(.031,.053,.079)+vec3(.104,.167,.222)*pow(sky,6.)+vec3(.048,.067,.075)*exp(-4.*abs(v.y));
 }
 // Spill through the far end of the platform. Every surface beyond the
 // train shares this world-space boundary as the camera draws out of it.
 float platformDrift(){return 3.6*sq(max(.0,T-6.18));}
 float outside(vec3 d){
  float station=eye.x+(eye.z+5.3)*d.x/max(.05,-d.z)+platformDrift();
  return hero+(1.-hero)*smoothstep(4.87,6.41,T)*smoothstep(13.,32.,station);
 }
 vec3 hall(vec3 d){
  vec2 p=d.xy/max(.11,-d.z);
  float r=abs(fract((p.x+p.y*.79)*1.19)-.5);
  vec3 b=air(d)*(.52+.36*smoothstep(.015,.1,r))+.08*day*noise(p*4.);
  float arch=abs(fract((p.y+.407*p.x*p.x)*3.9)-.5);
  b*=.59+.35*smoothstep(.05,.136,arch);
  for(int j=0;j<7;j++){
   float k=float(j);
   vec2 delta=p-vec2(-1.176+.411*k,.179+.038*k);
   b+=sunset*(.83*exp(-48.*length(delta))+.24*exp(-8.3*length(delta)));
  }
  return b;
 }
 float ignition(){return smoothstep(5.,7.57,T)*(1.-smoothstep(10.04,11.88,T));}
 vec3 coachLight(float longitudinal,float y){
  float d=longitudinal-12.84;
  float core=exp(-.78*d*d);
  float spill=exp(-.057*d*d);
  return ignition()*(vec3(1.,.554,.167)*(.38*spill+1.68*core)*(1.+hot*.18)+
   vec3(1.,.789,.42)*1.86*core*exp(-3.81*abs(y-.09)));
 }
 vec3 stationMist(vec3 c,vec3 v,float depth){
  if(T<=5.32||T>=11.45)return c;
  float rush=smoothstep(5.32,7.82,T)*(1.-smoothstep(9.13,11.45,T));
  float central=pow(max(.0,dot(v,normalize(coach-eye))),17.);
  float horizon=exp(-3.1*abs(v.y+.084));
  float haze=rush*smoothstep(16.,181.,depth)*(.08+.155*horizon+.136*central);
  return mix(c,vec3(.195,.277,.374)+vec3(.246,.121,.032)*central,haze);
 }
 // A continuous finish from the bolted carriages to their lighter
 // curved geometry. All detail is in metres along the moving train.
 vec3 carriage(float x,float y,vec3 reflected,float pulse){
  float bay=floor((x+2.14)/4.28);
  float gap=abs(x-4.28*bay);
  float seed=rnd(vec2(bay,5.));
  float salt=rnd(vec2(bay,183.));
  float shine=exp(-12.*abs(reflected.y-.438))+.37*pow(max(.0,reflected.z),12.);
  float clear=(1.-smoothstep(1.182,1.277,gap))*(1.-smoothstep(.767,.857,abs(y)));
  float leaf=(1.-smoothstep(.182,.258,abs(gap-1.758)))*(1.-smoothstep(.584,.706,abs(y+.087)));
  float stripe=1.-smoothstep(.092,.154,abs(y+1.094));
  float cap=smoothstep(1.006,1.054,y);
  vec3 cold=vec3(.158,.148,.132)+day*(.021+.105*shine);
  cold*=.49+.51*smoothstep(-1.92,-1.27,y);
  cold*=1.-.78*(1.-smoothstep(.005,.065,abs(gap-2.14)));
  vec3 shell=mix(cold,vec3(.37,.056,.019),max(stripe,cap));
  shell*=1.-.74*step(abs(y),.914);
  shell+=vec3(.094,.066,.033)*exp(-24.*abs(y+1.369));
  shell+=sunset*.564*exp(-10.*abs(gap-2.08)-21.*abs(y-1.046));
  vec3 room=mix(vec3(1.,.493,.179),vec3(1.,.628,.301),salt)*(.397+.218*seed+.087*salt+.144*pulse);
  room+=vec3(1.,.701,.372)*exp(-12.*abs(y-.632))*.29;
  room*=.873+.23*smoothstep(-.81,.416,y);
  float head=abs(gap-1.749-.047*cos(bay+.72*T));
  float commuter=.44*(1.-smoothstep(.127,.203,head))*smoothstep(-.147,.091,.16*salt-y);
  vec3 c=mix(shell,room,clear+leaf*(.826-commuter));
  return c+coachLight(x,y)*(.044+.446*clear+.14*leaf);
 }
 vec3 reflectRoom(vec3 h,float rough){
  vec3 c=textureLod(env,clamp(vec2(.49,.5)+vec2(-.46,-.68)*h.xy,vec2(.025),vec2(.975)),3.+rough*3.4).rgb;
  float lamp=exp(-abs(h.y-.577)*29.)+.64*exp(-abs(h.y-.472)*36.);
  return c*vec3(.64,.708,.782)+lamp*vec3(.67,.751,.87)+sunset*.44*max(0.,h.y);
 }
 vec3 horizon(){
  float swing=smoothstep(9.67,17.881,T);
  return vec3(mix(523.,-513.,swing),mix(331.,-61.,swing),-2150.);
 }
 vec3 beaconDir(){return normalize(horizon()-eye);}
 vec3 airlight(vec3 v){
  float wave=max(0.,dot(beaconDir(),v));
  return mix(vec3(.46,.719,1.),vec3(1.,.598,.216),max(burst,mid*.76))*(.074*pow(wave,12.)+.092*pow(wave,61.)+.129*burst*pow(wave,367.));
 }
 float reply(float lane,float t){
  // Each neighbouring train is slightly ahead of the preceding one.
  float d=abs(t-.5);
  float contact=abs(.5-d);
  float time=T+lane*.012;
  float dusk=smoothstep(8.12,13.26,time);
  float sweep=time-8.2-lane*.043-contact*2.1;
  float a=step(.02,sweep)*exp(-2.65*abs(fract(sweep*.82)-.42));
  float strike=exp(-sq(10.*(T-14.832+.0017*lane-.14*contact)));
  float wave=exp(-sq((T-14.49-.014*lane-.66*contact)*3.7));
   return hero*(.124+.39*a+hot*.34)+dusk*(.71*strike+.38*flash+.93*wave)+bend*.286;
 }
 
 in vec3 P,N,A;
 in vec2 uv;
 flat in vec4 m;
 flat in vec3 paint;
 flat in float instance;
 uniform float style;
 out vec4 frag;
 
const float Pi=3.141592654;
const vec3 polarBlue=vec3(.117,.447,1.),embers=vec3(1.,.47,.127);
float sqr(float a){return a*a;}
float sat1(float a){return clamp(a,0.,1.);}
float rand2(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
mat2 twirl(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec2 sphere(vec3 p){
 return vec2(.5+atan(p.x,p.z)/(2.*Pi),.5-asin(clamp(p.y,-.999999,.999999))/Pi);
}
vec2 chord(vec3 ro,vec3 rd,float radius){
 float c=dot(ro,rd);
 float h=radius*radius-dot(cross(ro,rd),cross(ro,rd));
 return h<0.?vec2(-1.):vec2(-c-sqrt(h),-c+sqrt(h));
}
uniform sampler2D orbit;
uniform sampler3D vapor;
float clouds3(vec3 p){return textureLod(vapor,p,0.).r;}
vec3 starfield(vec3 p,float pixel){
 vec3 sky=p;
 sky.xy=twirl(.5233)*sky.xy;sky.yz=twirl(.148)*sky.yz;
 vec2 st=sphere(sky);
 vec3 dust=textureLod(orbit,st,.062).rgb;
 vec3 color=vec3(.006,.009,.017)+dust*1.548;
 float glow=0.;
 for(int i=0;i<3;i++){
   float m=float(i),density=282.+473.*m;
   vec2 cell=st*vec2(2.,1.)*density+17.079*m;
   vec2 tile=floor(cell);
   float z=rand2(tile);
   if(z>.932){
    vec2 offset=fract(cell)-.5+.531*(vec2(rand2(tile+7.51),rand2(tile+4.552))-.5);
    float power=rand2(tile+9.41);
    float blur=clamp(.693*pixel*density,.034,.242);
    float r=length(offset);
    float size=.028+.037*power*power;
    float a=sqrt(blur*blur+size*size);
    float energy=exp(-sqr(r/a))*sqr(size/a)+.0136*exp(-4.*r);
    float op=(z-.932)*18.5*(.084+.867*pow(power,6.))*(1.-.314*m);
    color+=mix(vec3(.513,.729,1.),vec3(1.,.876,.717),rand2(tile+41.964))*energy*op;
   }
 }
 return color;
}

 // Each island of glass sees a different world. Reconstruct the changing
 // view in that bay's own metres, so its atmosphere holds behind the rain.
 uniform sampler2D land,night,weather,twilight;
 vec3 worlds(vec2 glass,float j,vec3 v,float signal){
   float seed=rnd(vec2(j,7.617)),other=rnd(vec2(-j,257.38));
   float h=abs(j);
   vec2 p=glass+v.xy*(.129+.187*min(1.,h));
   p.x-=.244*min(1.,h);
   bool first=h<.5;
   float zoomOut=smoothstep(-.22,2.236,T);
   float radius=first?.472+2.633*exp(-2.04*T):.368+.393*seed;
   vec2 center=first?vec2(-.012+.064*zoomOut,radius*(-1.+zoomOut)-.049):vec2((other-.5)*.42,(seed-.5)*.18-.011);
   vec2 q=(p-center)/radius;
   float d=length(q),hull=abs(d-1.);
   float footprint=max(.0003,fwidth(d));
   float longitude=first?-.158-.093*T:j==1.?.118-.026*T:j*.237+.039*T;
   float tilt=first?-.252+.147*zoomOut:1.377*other-.613;
   vec3 sun=normalize(vec3(first?-.018-.371*smoothstep(.336,1.86,T):cos(j*2.197),first?.44:.11+.36*seed,first?-.86:-.301-.552*other));
   vec2 axis=normalize(sun.xy);
   vec3 wash=mix(vec3(.54,.689,.894),vec3(1.,.56,.204),first?.75:seed);
   vec2 light=first?center+axis*radius*(1.016-.009*sin(T)):center+axis*radius*1.049;
   vec2 dr=p-light;
   float r=length(dr),occlude=1.-smoothstep(.998,1.018,d);
   vec3 space=vec3(.007,.013,.032);
   vec3 st=normalize(vec3(p*.526+v.xy*.098,1.));
   st.xz=twirl(j*1.54+.19)*st.xz;
   st.yz=twirl(j*.57+.16)*st.yz;
   space+=starfield(st,max(.00014,footprint*.17))*.7;
   float clouds=clouds3(st*.86+.17);
   space+=wash*(.024+.033*clouds)*(.239+.704*seed);
   float glow=pow(max(.0,dot(q/max(.0001,d),axis)),5.);
   vec3 scatter=mix(vec3(.137,.45,.861),vec3(1.,.543,.18),glow);
   float da=mix(-d+1.,d-1.,step(1.,d));
   vec3 air=scatter*(.39*exp(-25.*max(0.,da))+.17*exp(-6.*abs(da)))*(.328+.89*glow);
   vec3 world=vec3(.0);
   if(d<1.+footprint){
     vec3 n=normalize(vec3(q,sqrt(max(.0,1.-dot(q,q)))));
     vec3 map=n;
     map.xy=twirl(tilt)*map.xy;
     map.yz=twirl((first?-.644:j==1.?-.741:seed-1.026))*map.yz;
     vec2 s=sphere(map)+vec2(longitude,0.);
     float lod=max(.2,log2(589.*footprint)+.2);
     float lit=dot(sun,n);
     vec3 tex=textureLod(land,s,lod).rgb;
     vec3 street=textureLod(night,s,lod).rgb;
     float cloud=textureLod(weather,s+vec2(.0035*T,0.),lod).r;
     float city=max(0.,street.r-.087*street.b-.027);
     float spread=textureLod(night,s,lod+2.4).r;
     float noon=smoothstep(-.17,.281,lit);
     float plane=1.-smoothstep(2.683,4.78,T);
     float signalCover=.0;
     vec3 highTop=vec3(0.);
     if(plane>.0){
       // Resolve the city grid from the same high-resolution mosaic used
       // on the first orbit. It recedes on the far side of the hemisphere.
       float km=12742.*footprint/max(.36,sqrt(n.z));
       vec2 region=(vec2(fract(s.x),s.y)*vec2(360.,180.)-vec2(81.,40.))/vec2(34.,18.);
       vec2 pad=min(region,1.-region);
       float texel=clamp(log2(max(.5,km))-.24,.0,6.);
       float areaMask=smoothstep(.0,.086,min(pad.x,pad.y))*(1.-smoothstep(42.,167.,km));
       if(areaMask>.001){
          vec3 grid=textureLod(twilight,region,texel).rgb;
          vec3 haze=textureLod(twilight,region,texel+1.29).rgb;
          float core=max(0.,grid.r-.47*grid.b-.022);
          city=mix(city,.612*max(0.,core*1.48-.466*max(0.,haze.r-.46*haze.b)),areaMask*plane);
          spread=mix(spread,haze.r*.68,plane*areaMask);
       }
       // A second surface above the limb casts shadows across illuminated
       // districts. Project both light and view directions in world space.
       vec3 bank=vec3(q,sqrt(max(.0,1.00439-dot(q,q))))/1.002193;
       vec3 up=normalize(bank+sun*.0067);
       bank.xy=twirl(tilt)*bank.xy;up.xy=twirl(tilt)*up.xy;
       float ax=first?-.644:j==1.?-.741:seed-1.026;
       bank.yz=twirl(ax)*bank.yz;up.yz=twirl(ax)*up.yz;
       vec2 drift=vec2(longitude+.0035*T,.0);
       float a0=textureLod(weather,sphere(bank)+drift,lod+.071).r;
       float a1=textureLod(weather,sphere(up)+drift,lod+.362).r;
       float shape=.175*(clouds3(bank*32.56)-.5)+.136*(clouds3(bank*74.68)-.5);
       float bankLevel=smoothstep(.057,.823,a0+shape)*.91;
       float cap=smoothstep(-.17,.088,lit+.037+.025*shape);
       float edge=smoothstep(-.18,.367,a0-a1+shape);
       signalCover=plane*bankLevel;
       highTop=vec3(.044,.086,.165)*(.564+.484*edge)+vec3(1.,.54,.206)*.427*spread;
       highTop+=cap*mix(vec3(.716,.298,.148),vec3(.931,.966,1.),smoothstep(-.033,.278,lit))*(.657+.384*edge);
       cloud*=1.-.851*plane;
     }
     world=vec3(.007,.014,.031)+vec3(.018,.041,.088)*(1.-n.z);
     vec3 day=tex*(.52+vec3(.78,.66,.58)*max(.0,lit));
     day=mix(day,vec3(.82,.874,.904),cloud*.837);
     world+=day*noon*(.84+.26*sun.y);
     world+=mix(vec3(1.,.537,.164),vec3(.47,.795,1.04),j==1.?.85:0.)*(.245*spread+2.18*city*city+2.145*city)*(.73+.39*signal)*(1.-.914*noon);
     world+=.05*cloud*vec3(.34,.549,.858);
     world+=wash*pow(max(.0,dot(reflect(vec3(.0,.0,-1.),n),sun)),23.)*.148;
     world+=vec3(.207,.467,.854)*pow(1.-n.z,3.)*.78*noon;
     world+=vec3(.14,.067,.021)*exp(-8.*abs(lit));
     float wave=abs(length(map.xz+vec2(.06,.37))-.63-.11*sin(j+T));
     world+=vec3(.67,.325,.146)*exp(-82.*wave)*spread*1.58;
     world=mix(world,highTop,signalCover*.874);
     world+=plane*pow(1.-n.z,4.56)*vec3(.073,.198,.602)*(.167+.577*noon);
   }
   float a=1.-smoothstep(1.-footprint*.73,1.+footprint*.73,d);
   vec3 env=mix(space,world,a)+air;
   float limb=1.-smoothstep(.011,.014,da);
   env+=scatter*(limb*.147+.23*exp(-44.*da))*glow;
   // A brilliant gold filament passes from the wool to the first sunrise.
   vec3 hue=mix(wash,vec3(1.,.659,.267),.73);
   float lead=first?1.-smoothstep(.04,1.61,T):0.;
   float cone=pow(abs(cos(atan(dr.y+.0002,dr.x)*2.5+.949)),19.);
   float corona=.061/(.054+r*r*21.)+.33*exp(-3.37*r);
   float beam=exp(-151.*abs(dr.y)-1.931*abs(dr.x));
   float spark=exp(-55.*r)*3.5+exp(-201.*r)*7.;
   env+=hue*((.54+.26*signal+1.63*lead)*corona*(1.-.429*occlude)+spark+.262*beam*(.64+lead));
   env+=vec3(1.,.895,.624)*exp(-3.87*r)*cone*(.179+.349*lead);
   env+=vec3(.261,.405,.537)*exp(-203.*abs(dr.y+.003)-.736*abs(dr.x))*(.327+lead*.873);
   env+=vec3(.94,.693,.341)*lead*exp(-1.38*r)*.37;
   env+=sunset*(.022+.24*signal)*smoothstep(.0,.317,h);
   if(j==3.){
    // Keep an umbra and the texture of the limb until the whole Earth
    // is just a pin of light. The flare grows out of the existing dawn.
    float turn=ignition()*(1.-smoothstep(8.41,9.56,T));
    float rim=exp(-26.*da);
    env*=1.-.26*a*turn;
    env+=vec3(1.,.537,.204)*turn*((.153+.39*exp(-1.49*r))*(1.-.958*a)+rim*(.324+.248*glow));
    env+=vec3(1.,.781,.469)*turn*exp(-13.*r)*.824;
   }
   if(j==1.){
     vec2 moon=p-vec2(-.736,.156+.042*sin(T))+.097*v.xy;
     float size=.113;
     float h=length(moon)/size;
     vec3 n=normalize(vec3(moon/size,sqrt(max(0.,1.-h*h))));
     float r=clouds3(n*.052+j*.313)*.64+clouds3(n*.265)*.36;
     float l=max(0.,dot(n,normalize(vec3(.83,.372,-.681))));
     env=mix(env,vec3(.017,.026,.043)+vec3(.654,.601,.497)*(.41+1.14*r)*l,1.-smoothstep(.968,1.029,h));
    }
    return env;
 }

 float tap(float j){
  float glow=0.;
  vec4 labels=vec4(1.,2.,3.,4.);
  vec4 a=abs(vec4(j)-labels);
  glow+=dot(beatA,exp(-1.63*a));
  glow+=dot(beatB,exp(-.73*abs(vec4(j)-labels-4.)));
  return glow+.13*hot;
 }
 vec3 travellers(vec2 st,float i){
  float grain=noise(vec2(st.x*226.,st.y*46.));
  float stripe=.5+.5*sin(st.x*61.);
  float overhead=exp(-12.*abs(st.y-.093));
  float light=rnd(vec2(i,18.36));
  return vec3(.619,.415,.243)*(.64+.148*grain+.172*stripe+.185*light)+vec3(.683,.483,.213)*overhead;
 }
 vec3 glass(vec3 c,vec2 p,vec3 h,float response){
   vec2 grid=p*vec2(87.,57.)+vec2(sin(p.y*9.6+p.x*2.7),cos(p.x*19.37+p.y*4.7))*1.27;
   grid=mat2(.909,.417,-.417,.909)*grid;
   vec2 id=floor(grid);
   float a=rnd(id),b=rnd(id+714.2);
   float drag=fract(p.x*31.+.087*sin(p.y*13.73)+.017*sin((p.y+.12)*43.));
   float line=exp(-57.*abs(drag-.5))*step(.71,rnd(vec2(floor(p.x*31.),13.)));
   vec2 d=(fract(grid)-vec2(.064+.873*a,.09+.819*b))*vec2(1.,1.49);
   float size=.027+.19*pow(a,1.91);
   float width=length(d)/size;
   float bead=step(.553,b)*(1.-smoothstep(.6,1.1,width));
   float coverage=1.-smoothstep(.62,2.,fwidth(grid.x));
   float glint=exp(-4.*length(d/size-vec2(.21,-.49)));
   vec3 shine=reflectRoom(h,.246);
   float iron=exp(-.71*abs(fract(p.x*.8+.981*h.x)-.5));
   float flare=exp(-42.*abs(h.y-.32*h.x-.19))+.54*exp(-26.*abs(h.y-.32*h.x-.268));
   c*=.965-.34*coverage*bead;
   c+=(vec3(.857,.691,.517)*glint*step(.553,b)*(.894+response)+.077*line*day)*coverage;
   c+=.079*iron*shine+day*.081*flare;
   return c;
 }
 void main(){
  if(abs(P.x)>53.5)discard;
  vec3 skin=P-vec3(m.w==9.?0.:travel,0.,0.);
  vec3 d=P-eye;
  vec3 v=normalize(d),n=faceforward(N,v,N),h=reflect(v,n);
  float facing=max(.0,-dot(v,n)),edge=pow(1.-facing,4.);
  float j=instance;
  float knock=tap(j);
  float drift=.62+.38*rnd(vec2(j,6.));
  float width=abs(A.x);
  float ceiling=exp(-sq((P.y-.895)*1.81));
  float pooled=.18+.82*exp(-sq(mod(P.x+4.34,8.56)-4.28)*.31);
  vec2 st=abs(n.x)>.68?skin.zy:abs(n.y)>.62?skin.xz:skin.xy;
  vec3 textureColor=texture(iron,st*.37).rgb;
  float brushing=texture(iron,st*vec2(.98,7.67)).g;
  float weather=.822+.186*textureColor.r+.108*brushing;
  float ambient=.68+.32*smoothstep(-2.31,-.54,P.y);
  vec3 source=reflectRoom(h,m.y);
  vec3 light=mix(vec3(.187,.228,.291),vec3(.668,.73,.768),max(.0,n.y));
  light+=vec3(.97,.589,.241)*(.17+.32*ceiling)*pooled;
  vec3 col=paint*light*ambient*weather;
  col+=source*(.12+.21*m.x+.39*edge)*mix(vec3(.58),paint,m.x)*weather;
  col+=paint*m.z;
  if(style==0.){
   if(m.w==1.){
    vec2 tex=uv;
    vec3 cosmos=worlds(A.xy,j,v,knock);
    vec2 edgeDist=min(uv,1.-uv);
    float border=1.-smoothstep(.003,.064,min(edgeDist.x,edgeDist.y));
    col=cosmos*(1.027-.571*border);
    col+=sunset*(knock*(.117+.21*exp(-4.19*length(uv-vec2(.53,.617))))+.19*exp(-31.*uv.y));
    col=glass(col,skin.xy,h,knock);
    float fade=smoothstep(7.92,9.41,T);
    float distanceFade=smoothstep(12.,43.,length(d));
    float lamp=max(fade,distanceFade);
    vec3 light=vec3(1.,.531,.217)*(.465+.26*drift+.13*knock+.167*hot);
    light+=vec3(1.,.701,.372)*exp(-12.*abs(A.y-.632))*.31;
    col=mix(col,light,lamp*.95);
    col+=coachLight(skin.x,P.y)*(.023+.425*smoothstep(7.73,9.24,T));
   }else if(abs(m.w)==8.){
    col=travellers(uv,j)*(.57+.19*knock+.26*drift);
    col+=vec3(.4,.264,.14)*exp(-36.*abs(uv.y-.062));
    col=glass(col,skin.xy,h,knock)+.21*coachLight(skin.x,P.y);
   }else{
    float rust=smoothstep(.56,.846,textureColor.g);
    float run=texture(iron,st*vec2(3.98,.379)).r;
    col*=1.-.21*rust;
    col*=.89+.224*run;
    float wash=.26*exp(-5.*abs(abs(A.x)-1.36))+.37*exp(-7.*abs(A.y+.942));
    col+=paint*sunset*(.12+knock*.46)*wash;
    col+=sunset*.15*exp(-127.*abs(A.y-1.04));
    col+=vec3(.249,.071,.016)*exp(-71.*abs(A.y+1.011));
    if(m.w==3.)col+=sunset*(.28+.54*knock);
    if(m.w!=9.)col+=coachLight(skin.x,P.y)*(.042+.078*edge);
   }
   float frame=abs(abs(skin.x-2.14)-.718);
   col+=vec3(1.,.756,.42)*release*(.72*exp(-frame*121.)+.24*exp(-frame*7.8))*(1.-smoothstep(1.,1.67,abs(P.y)));
   col+=sunset*.157*release*exp(-4.1*frame);
  }else if(style==2.){
   col=paint*(.084+.065*max(0.,n.x+.47*n.z))*vec3(.91,.739,.52);
   col+=vec3(.891,.542,.247)*(pow(1.-facing,3.)*.181+max(0.,n.y)*.087);
   col+=sunset*.033*pooled;
   col=glass(col,skin.xy,h,0.)*.673;
   col=mix(col,travellers(vec2(.47,.34),j)*.729,smoothstep(7.88,9.32,T));
  }
  col+=vec3(.867,.482,.167)*reply(0.,0.)*.256;
  if(abs(P.x)>34.&&P.y<1.11&&P.y>-1.94&&P.z>-.94){
   vec3 strip=carriage(skin.x,P.y,h,reply(0.,0.));
   col=mix(col,strip,smoothstep(34.,53.,abs(P.x))*(1.-mid));
  }
  float dist=length(d);
  col=mix(col,air(v)*.57,1.-exp(-.0013*dist));
  frag=vec4(col,1.);
 }