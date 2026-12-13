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
 
 layout(location=0)in vec3 position;
 uniform float blocks;
 out vec3 P,local;
 flat out vec4 size;
 flat out vec3 appearance;
 void main(){
  float j=float(gl_InstanceID);
  float sector=mod(j,4.);
  float n=floor(j/4.),row=floor(n/blocks),col=mod(n,blocks);
  float a=sector*tau*.25;
  float rx=rnd(vec2(j,17.)),ry=rnd(vec2(j,23.)),rz=rnd(vec2(j,33.));
  float choice=rnd(vec2(j,63.)),kind=rnd(vec2(j,83.));
  float longSide=mod(sector,2.);
  float spacing=mix(1531.,1271.,longSide)/blocks;
  float x=(col-.5*blocks+rx*.83)*spacing;
  float z=-104.-row*72.-42.*rz;
  float h=45.+94.*pow(ry,2.63)+28.*rx;
  float inner=step(9.5,row);
  float r=mix(327.,514.,longSide)+61.*sin(.733*row+sector)+28.*cos(x*.008+row);
  r+=row*4.;
  if(row<1.){
    r+=31.*cos(x*.013+sector*2.101);
    h*=.72;
  }
  if(inner>.5){
    z-=1110.+68.*(row-10.);
    h*=.81;
    float lane=cos(sector+row*4.3);
    r=mix(198.,311.,longSide)+32.*lane;
    if(sector==0.)r-=32.;
    x*=.784;
    spacing*=.784;
  }else if(row>6.)r-=42.;
  float H=max(.01,h);
  float D=spacing*(.79+rz*.754);
  float W=spacing*(.642+.43*rx);
  float factor=(627.-z)/627.;
  // Small local lean, most visible when flying between the parallel trains.
  float bank=.047*sin(sector*2.3)+.063*cos(row*2.38+sector*.64);
  a+=bank;
  vec2 axis=vec2(cos(a),sin(a)),up=vec2(-axis.y,axis.x);
  vec3 p=position*vec3(W,H,D);
  if(p.y>H+1.&&kind<.41)p.y=mix(H,p.y,.42);
  vec2 rooted=axis*(x+p.x)+up*(p.y-r);
  p=vec3(rooted*factor+vec2(0.,112.),p.z*factor+z);
  P=p;local=position;
  size=vec4(W,H,D,inner);appearance=vec3(rx,ry,kind);
  gl_Position=project(p);
 }