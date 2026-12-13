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
 
 in vec3 P,N,q;
 flat in vec3 label;
 out vec4 frag;
 void main(){
  float k=label.x-1.,part=label.y,seed=label.z;
  vec3 v=P-eye;
  float dist=length(v);
  v/=dist;
  vec3 n=faceforward(normalize(N),v,N);
  float flank=pow(1.-abs(dot(n,v)),3.);
  vec3 h=reflect(v,n);
  float pulse=reply(k,q.z);
  float flight=T-7.;
  float dir=seed>.45?1.:-1.;
  float speed=8.+17.*seed;
  float along=q.x+(part==6.?0.:k<.5?-travel:37.*k+flight*dir*speed);
  float run=mod(along+2.14,75.28);
  float car=floor((along+2.14)/17.12);
  float stop=abs(run-71.86);
  float cell=floor((along+2.14)/4.28);
  float id=rnd(vec2(cell,k+5.));
  float hotSpot=rnd(vec2(car,k+43.));
  float w=max(.0001,fwidth(along));
  float farSide=smoothstep(.611,3.68,w);
  float edge=abs(fract((along+2.14)/4.28)-.5);
  float y=q.y;
  float shine=exp(-12.*abs(h.y-.438))+.37*pow(max(.0,h.z),12.);
  vec3 c=vec3(.082,.118,.138)+day*(.021+.151*shine+.029*flank);
  if(part==1.||part==5.){
   float wall=abs(y+.01);
   float window=1.-smoothstep(.719,.837,wall);
   float pane=1.-smoothstep(.266,.302,edge);
   float door=smoothstep(.321,.358,edge)*(1.-smoothstep(.455,.478,edge));
   float midline=smoothstep(.002,.017,abs(edge));
   float bars=1.-smoothstep(.36,.473,edge);
   float lamp=window*(pane*midline+door*.56);
   float top=exp(-abs(y-.964)*9.21);
   float low=exp(-abs(y+1.142)*7.91);
   c+=vec3(.144,.067,.039)*bars*(1.-window);
   c+=mix(vec3(.21,.026,.009),vec3(.492,.087,.037),seed)*low;
   c+=.093*day*top;
   c+=day*.066*exp(-abs(y+1.54)*17.);
   float warm=.21+.66*id+.247*hotSpot;
   vec3 temple=mix(vec3(1.,.376,.096),vec3(1.,.827,.563),id);
   if(seed<.157)temple=mix(temple,vec3(.538,.754,.91),.59);
   float lit=mix(lamp,.623*window,farSide);
   lit=mix(lit,.307,.33*farSide);
   float resting=.387+.21*seed;
   float current=resting+hot*.173+pulse;
   vec3 passenger=temple*(warm*current)*(.393+.61*(1.-farSide));
   passenger=mix(passenger,temple*(.75+pulse)*1.17,.83*farSide);
   c+=passenger*lit;
   c+=vec3(1.,.068,.008)*exp(-8.*abs(y-.96))*step(.76,id)*step(.302,edge);
   float knot=exp(-abs(run-68.39)*1.37)+exp(-1.02*run);
   c+=mix(vec3(1.,.982,.814),vec3(1.,.089,.014),step(37.,run))*knot*(.92+pulse);
   c*=.27+.73*smoothstep(2.21,3.41,stop);
   float gap=abs(fract((along+2.14)/17.12)-.5);
   c*=1.-.528*smoothstep(.478,.499,gap)*(1.-farSide);
   c+=gold*.438*pulse*window;
   c+=sunset*exp(-8.5*abs(y-.7))*(.064+pulse*.41);
   if(k<.5){
    c=mix(c,carriage(along,y,h,pulse),(1.-smoothstep(57.,161.,abs(q.x)))*(1.-mid)*(1.-farSide));
    c+=coachLight(along,y)*(.073+.186*pane);
   }
  }else if(part==3.){
   float edge=abs(fract(along*.128)-.5);
   c+=day*(.102+.099*flank+.137*shine);
   c*=.719+.27*smoothstep(.126,.211,edge);
   float vent=(1.-smoothstep(.2,.245,abs(y-.50)))*(1.-smoothstep(.25,.42,edge));
   c*=1.-vent*(.5+.12*cos(31.*along)*(1.-farSide));
   c+=day*.072*exp(-77.*abs(y-.76))+.11*gold*exp(-91.*abs(y-.97));
   c+=sunset*.26*step(.899,id)*exp(-95.*abs(y-.144)-27.*edge);
   c+=vec3(.172,.131,.123)*pulse;
   c+=sunset*.42*exp(-33.*abs(y-.18))*pulse;
   c+=gold*(.34+.48*hot)*exp(-36.*abs(y-.888));
   c*=1.-.49*smoothstep(.399,.5,abs(fract(along*.034)-.5));
  }else if(part==6.){
   float track=abs(abs(y-.5)-.238);
   float sleeper=exp(-21.*abs(fract(along*1.42)-.5));
   c*=.29;
   c+=day*(.21*exp(-73.*track)+.094*mix(sleeper,.13,farSide));
   c+=sunset*.49*exp(-16.*abs(fract(along*.143)-.50)-56.*abs(y-.868));
  }else if(part==2.||part==4.){
   c+=day*(.32+.192*shine)+.34*sunset*(pulse+.125);
   if(k<.5)c=mix(c,vec3(.414,.353,.277)+.092*day*shine,(1.-smoothstep(64.,151.,abs(q.x)))*(1.-mid));
  }else{
   c*=.59;
   c+=sunset*exp(-13.*abs(y-.21))*(.18+.57*pulse);
  }
  float transmission=exp(-.00084*max(.0,dist-67.)-.00104*max(.0,-P.z-132.));
  vec3 haze=airlight(v)*.33*hero;
  c=mix(air(v)*.48+haze,c,transmission);
  c+=haze*pow(flank,.33)*.174;
  c+=vec3(1.,.689,.343)*pow(max(.0,dot(h,-beaconDir())),24.)*(.149+burst*.418);
  // Gold grazing light travels along the interior of the braid. Limit the
  // strongest reflections to the headroom left by the emissive windows.
  float rim=.52+.48*cos(q.z*31.416-T*.963+k*.042);
  float envelope=exp(-.031*k)*mid*(.49+.51*flash);
  vec3 warmth=vec3(1.,.589,.163)*envelope*(.133+.229*rim+.124*flank);
  c+=warmth*(1.-clamp(c,vec3(.0),vec3(.99)));
  c+=sunset*.124*exp(-3.58*abs(h.y-.419))*pulse*transmission;
  c=stationMist(c,v,dist);
  if(hero<1.){
   float endOfHall=outside(v);
   // At the widest gate we can see the far return of this same loop
   // long before we see the bend. Let it emerge with the district.
   if(k<.5)endOfHall=max(endOfHall,smoothstep(4.87,5.53,T)*(1.-smoothstep(56.,112.,abs(q.x))));
   c=mix(hall(v),c,endOfHall);
  }
  frag=vec4(c,1.);
 }