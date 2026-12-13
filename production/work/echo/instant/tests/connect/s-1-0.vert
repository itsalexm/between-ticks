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
 layout(location=1) in vec2 coord;
 layout(location=2) in float dist;
 layout(location=3) in vec4 ch;
 out vec2 st;
 flat out float len;
 flat out vec4 clocking;
 void main(){st=coord;clocking=ch;len=dist;gl_Position=project(pos);}
 