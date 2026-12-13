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
 
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 n;
 layout(location=2) in vec3 pigment;
 layout(location=3) in float material;
 layout(location=4) in vec2 uv;
 out vec3 P,N;
 out vec3 local;
 flat out vec3 color;
 flat out float mat;
 out vec2 uv0;
 void main(){
  float j=float(gl_InstanceID);
  P=pos;N=n;local=pos;uv0=uv;color=pigment;mat=material;
  if(group==1.)P.z+=j*600.;
   if(group==5.){
    P.z+=shift*(1.-smoothstep(12.25,41.8,pos.z));
    if(material==29.)P.y-=press*.561*smoothstep(-4.793,.914,pos.z);
   }
   if(group>=2.&&group<=4.){
     float width=group==2.?15.:group==3.?9.:5.;
     float rows=group==2.?9.:group==3.?7.:3.;
     P.xy+=(vec2(mod(j,width),floor(j/width))-.5*(vec2(width,rows)-1.))*vec2(17.8,16.8);
   }
  gl_Position=project(P);
 }