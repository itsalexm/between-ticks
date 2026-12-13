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
 
 in vec3 P,local;
 flat in vec4 size;
 flat in vec3 appearance;
 out vec4 frag;
 void main(){
  vec3 view=P-eye;
  float dist=length(view);
  vec3 v=view/dist;
  float seed=appearance.x,style=appearance.y,kind=appearance.z;
  float y=local.y;
  float side=step(abs(local.z),abs(local.x));
  float unit=mix(local.x,local.z,side);
  float dim=mix(size.x,size.z,side);
  float flank=mix(.73,1.,side);
  vec2 st=vec2(unit*dim*(.29+style*.252),y*size.y*(.194+seed*.134));
  if(kind<.314)st.x*=.61;
  vec2 d=fwidth(st);
  vec2 cell=fract(st);
  float floorId=floor(st.y);
  float group=rnd(vec2(floorId,style+.73));
  float lit=rnd(floor(st)+vec2(floor(99.*seed),floor(127.*style)));
  float exposed=step(mix(.774,.343,group),lit);
  float fade=smoothstep(.126,.77,max(d.x,d.y));
  vec2 f=clamp(.46*d,vec2(.034),vec2(.243));
  vec2 opening=smoothstep(vec2(.21,.23)-f,vec2(.21,.23)+f,cell)*(1.-smoothstep(vec2(.933,.854)-f,vec2(.933,.854)+f,cell));
  float pane=opening.x*opening.y;
  float hue=rnd(vec2(floorId,seed));
  float shadow=.32+.68*smoothstep(-.48,.83,y);
  float vertical=step(.49,fract(st.x*.35));
  vec3 body=vec3(.032,.056,.079)*(.54+style*.68)*flank;
  body+=vec3(.013,.024,.033)*vertical*(1.-fade);
  body+=day*.04*step(.948,cell.y)*(1.-fade);
  float cluster=rnd(floor(st*vec2(.36,.292))+seed*157.);
  float lighting=mix(exposed*pane,.127+.067*seed+.041*cluster,fade);
  float amber=step(.29,kind);
  vec3 lamp=mix(vec3(.337,.608,.823),vec3(1.,.57,.274),amber);
  lamp=mix(lamp,vec3(1.,.884,.62),.44*group);
  float flare=.781+.39*hue+.217*cos(T*.831+seed*124.);
  lighting*=mix(flare,.717+.367*seed,fade);
  float answer=.28*exp(-sq((T-14.78-.61*seed)*3.41));
  float life=smoothstep(.63,.998,sin(T*2.73+lit*3.891+style*827.));
  float advance=exp(-sq((fract(T*.228+dot(P,vec3(.0028,.00169,.000611)))-.5)*9.81));
  float lift=exp(-sq((fract(T*(.143+.071*style)+seed*19.3)-y)*15.71));
  float room=step(.82,seed)*smoothstep(.57,.981,style)*life;
  vec3 color=body+lamp*lighting*(1.091+answer+release*.33+.794*advance+.617*life);
  color+=sunset*(.093+.14*lift)*room;
  float shaft=exp(-dim*6.*abs(unit+.469));
  color+=lamp*shaft*(.234+.651*step(.836,style)+2.36*lift);
  color+=mix(day,vec3(1.,.08,.016),step(.54,style))*exp(-size.y*1.981*abs(y-.95))*(.63+.73*advance);
  if(y>=1.){
   color=(body+day*.053)*(1.+.31*kind);
   color+=vec3(1.,.118,.021)*step(1.08,y)*(.54+1.147*smoothstep(.34,.98,sin(T*3.7+seed*30.)));
  }
  float damp=mix(.89,.67,size.w);
  color*=shadow*damp;
  vec3 haze=air(v)*.704+airlight(v)*mix(.437,.897,size.w);
  float t=exp(-.000526*dist);
  vec3 glow=mix(haze,color,t);
  glow+=airlight(v)*(.076+.31*size.w)*(1.-shadow*.37);
  glow+=lamp*lighting*(advance*.169+.107*seed);
  glow=stationMist(glow,v,dist);
  if(hero<1.)glow=mix(hall(v),glow,outside(v));
  frag=vec4(glow,1.);
 }