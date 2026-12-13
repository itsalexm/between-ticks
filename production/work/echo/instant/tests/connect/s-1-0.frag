#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;

 uniform vec3 eye,fw,rt,up,A,B,C,D1;
 uniform float amp1,amp2;
 uniform float t,ar,zoom,clipNear,env,power,cut,group,hit,veil;
 uniform float shift,press,live,portraitLight;
 uniform vec2 resolution;
 const vec3 fire=vec3(1.,.427,.096),frost=vec3(.341,.689,1.);
 const float tau=6.283185307;
 float sq(float x){return x*x;}
 float sat(float x){return clamp(x,0.,1.);}
 float bell(float x){return exp(-x*x);}
 float rnd(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1099,.1387));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec4 project(vec3 p){
  vec3 v=p-eye;
  float w=dot(v,fw);
  return vec4(vec2(dot(v,rt)/ar,dot(v,up))/zoom,w-clipNear*2.,w);
 }
 
 in vec2 st;
 flat in vec4 clocking;
 flat in float len;
 out vec4 frag;
 void main(){
   float birth=clocking.x,ready=clocking.y,rank=clocking.z,phi=clocking.w;
   if(t<birth-.16)discard;
   float s=clamp(st.x,.0,1.);
   float duration=ready-birth,age=t-mix(birth,ready,s);
   float spread=.156*pow(.789,rank)+.022;
   float through=len/spread;
   vec2 u=vec2(through*(st.x-s),st.y);
   float r=length(u),aa=clamp(fwidth(st.y)*.487,.016,.499);
   float etched=(1.-smoothstep(.031,.089+aa,r))*.089/(.089+.41*aa);
   float head=(t-birth)/duration;
   float track=length(vec2(through*(st.x-head),st.y));
   float joint=length(vec2(through*(st.x-1.),st.y));
   float tip=bell(track/.222)+.269*bell(track/.53);
   float twinkle=bell((t-ready)/(.193-.0113*rank));
   float dotlight=bell(joint/.201);
   float light=smoothstep(-.027,.005,age);
   float young=exp(-max(0.,age)*(3.93+rank*.193));
   float returning=23.728-(mix(birth,ready,s)-19.733)*.53;
   float echo=bell((returning-t)/.127);
   float stream=light*young*bell(r/.264);
   float remain=(.872+.319*phi)*(1.-smoothstep(22.39,23.87,t));
   float amplitude=1.50+.034*rank;
   vec3 c=fire*(light*(remain+young+echo*1.161)*etched+stream*.431);
   c+=fire*((.419+.323*twinkle)*dotlight+(.227*young+.228*echo)*bell(r/.61))*light*(1.-smoothstep(22.43,23.88,t));
   c+=mix(fire,vec3(1.,.924,.633),.54)*(tip*1.79+twinkle*dotlight*2.32);
   c+=frost*echo*(.131*bell(r/.337)+.676*dotlight);
   c+=fire*(.64*dotlight+.29*bell(r/.3))*bell((t-22.236)/.246);
   float fade=1.-smoothstep(23.58,23.972,t);
   frag=vec4(c*amplitude*fade,1.);
 }