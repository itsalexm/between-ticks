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
 
 in vec2 uv;
 out vec4 frag;
 uniform sampler2D film,zbuf;
 uniform float focus,iris,smear;
 float depth(vec2 p){return clipNear/max(1.e-8,1.-texture(zbuf,p).r);}
 vec3 glare(vec3 src,float pump){
  vec4 q=project(src);
  if(q.w<clipNear)return vec3(0.);
  vec2 delta=(uv-.5-q.xy/q.w*.5)*vec2(ar,1.);
  float size=env<.5?.021:.039;
  if(t>19.)size=.069;
  float radius=length(delta)/size;
  float crosshair=exp(-abs(delta.y)*371.-abs(delta.x)*7.3);
  vec3 c=fire*(.297*crosshair+.57/(1.+radius*radius*.45)+.184*exp(-radius*.21));
  c+=vec3(.872,.744,.473)*bell(radius*1.59);
  float occlude=smoothstep(1.012,1.57,q.w/max(.0001,depth(uv)));
  return c*power*pump*(1.-.87*occlude)*smoothstep(.001,.053,q.w);
 }
 void main(){
   vec2 q=uv-.5,st=q*vec2(ar,1.);
   float d=depth(uv);
   float coc=clamp(abs(1.-focus/d)*iris,0.,.018);
   float rad=max(.26/resolution.y,coc);
   // Prefilter the projected bokeh disk to keep subpixel bond highlights stable.
   float lod=max(0.,log2(rad*resolution.y*.418));
   float edge=dot(st,st);
   float grain=rnd(floor(gl_FragCoord.xy*.5));
   vec3 c=textureLod(film,uv,lod).rgb;
   float wt=1.;
   if(coc*resolution.y>.53||smear>.0007){
     vec2 p=vec2(cos(grain*.257),sin(grain*.257));
     for(int i=0;i<15;i++){
       float u=(float(i)+.52)/15.;
       p=mat2(-.73737,.67549,-.67549,-.73737)*p;
       vec2 idx=uv+rad*p*sqrt(u)/vec2(ar,1.)+q*(u-.5)*smear;
       vec3 b=textureLod(film,idx,lod).rgb;
       float gain=.77+3.11*b.g*b.g;
       c+=b*gain;
       wt+=gain;
     }
     c/=wt;
   }
   float sh=.128*exp(-sq((t-3.61)*1.67))+.14*hit;
   c+=glare(A,.95)+glare(B,.846);
   if(amp1>.006)c+=glare(C,amp1/max(power,.018))*vec3(1.,.967,.992);
   if(amp2>.006)c+=glare(D1,amp2/max(power,.018))*vec3(1.,1.36,1.83);
   float r=length(st);
   c+=fire*(.051*hit/(.023+r)+.164*sh*exp(-abs(st.y)*68.));
   c+=vec3(.228,.382,.531)*exp(-3.*dot(st-vec2(-.43,.61),st-vec2(-.43,.61)))*(.191+.48*(1.-env));
   c+=vec3(1.,.801,.56)*veil*(.48+.59/(.073+2.36*r));
   frag=vec4(c,1.);
 }