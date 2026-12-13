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
 
 in vec2 uv;
 uniform sampler2D frameMap,depth;
 out vec4 frag;
 void main(){
  vec2 pixel=vec2(1./ratio,1.);
  vec3 c=texture(frameMap,uv).rgb;
  float z=clipDist/max(.000001,1.000002-texture(depth,uv).r);
  float passing=smoothstep(5.46,7.51,T)*(1.-smoothstep(8.21,9.76,T))*(1.-smoothstep(.37,.99,z/focus));
  float bokeh=min(.013,.0049*abs(1.-focus/z))*(1.-mid);
  float distanceSoftness=mid*smoothstep(795.,1360.,z);
  float blur=max((1.08+.58*distanceSoftness)/resolution.y,bokeh);
  float streak=.009*passing;
  float flicker=rnd(gl_FragCoord.xy+fract(T)*84.41)-.5;
  vec2 p=vec2(.0,1.);
  vec3 acc=vec3(.0);
  float weight=.0;
  for(int i=0;i<8;i++){
   p=mat2(-.7374,.6755,-.6755,-.7374)*p;
   float f=(float(i)+.5+flicker*passing)/8.;
   vec2 delta=p*blur*sqrt(f)+vec2((f-.5)*streak,0.);
   vec3 t=texture(frameMap,uv+delta*pixel).rgb;
   float gain=1.+smoothstep(.48,1.,max(t.r,t.b));
   weight+=gain;
   acc+=gain*t;
  }
  c=mix(c,acc/weight,mix(.43,.92,max(.52*distanceSoftness,smoothstep(.0,.007,bokeh+streak)))*(1.-smoothstep(20.61,20.94,T)));
  float haze=exp(-12.*abs(uv.y-.5))*exp(-length((uv-.5)/pixel)*3.);
  c+=sunset*(.022*hot+.072*release)*haze;
  c+=sunset*release*.074*exp(-8.*abs(uv.x-.5)*ratio);
  if(T>5.&&T<11.88){
   vec4 origin=project(coach+vec3(.789,.103,0.)*(1.-smoothstep(8.,9.42,T)));
   vec2 d=(uv-(.5+.5*origin.xy/origin.w))/pixel;
   float radius=length(d);
   float power=ignition()*smoothstep(5.63,8.23,T)*(.49+.51*smoothstep(8.17,9.41,T));
   float glow=.133*exp(-radius*9.)+.51*exp(-radius*44.);
   float glint=exp(-abs(d.y)*283.-abs(d.x)*12.3);
   c+=vec3(1.,.543,.198)*power*(glow+glint*.154);
  }
  if(mid>.001){
   vec3 toward=beaconDir();
   vec2 lamp=.5+vec2(dot(toward,X)/ratio,dot(toward,Y))/(max(.01,dot(toward,F))*zoom*2.);
   vec2 ray=lamp-uv;
   float r=length(ray/pixel);
   float tap=rnd(floor(gl_FragCoord.xy));
   vec3 shafts=vec3(0.);
   for(int i=0;i<14;i++){
    float f=(float(i)+tap)/14.;
    vec3 v=texture(frameMap,uv+ray*(.67*f)).rgb;
    shafts+=v*max(.0,v.r+v.g*.48-.51)*(1.-f*.6);
   }
   shafts/=14.;
   c+=shafts*mid*(.144+burst*.211)*vec3(.963,.743,.582);
   c+=vec3(1.,.678,.361)*mid*burst*exp(-19.*r)*.11;
   c+=vec3(.714,.742,.93)*mid*burst*exp(-493.*abs(ray.y)-2.78*r)*.14;
  }
  frag=vec4(c,1.);
 }