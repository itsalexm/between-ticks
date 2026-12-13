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
 
 in vec3 P,N;
 in vec3 local;
 flat in vec3 color;
 flat in float mat;
 in vec2 uv0;
 uniform sampler2D alloy,dust;
 out vec4 frag;
 float lobe(float x,float y,float w){return exp(-abs(x-y)/w);}
 float shine(vec3 R,vec3 light,float hardness){return pow(sat(dot(R,light)),hardness);}
 vec3 envLight(vec3 R,vec3 p,float rough){
   float n=.011+rough*.104;
   float f=.026+.129*rough;
   float x=R.x+.21*R.y+.028*p.x;
   float y=R.y-.13*R.x+.039*p.y;
   float k=smoothstep(-.62,.56,R.y)*.94+.06;
   vec3 c=vec3(.031,.073,.107)+vec3(.112,.151,.194)*k;
   c+=vec3(.8,.93,1.)*(.32*lobe(y,.52,.16)+.94*lobe(y,.619,n)+.39*lobe(y,.511,n*.43));
   c+=vec3(.476,.717,.884)*(.27*lobe(x,-.13,.121)+.76*lobe(x,-.363,n*.46))*(.66+.34*k);
   c+=vec3(1.,.71,.39)*(.75*lobe(x,.561,f)+1.46*lobe(x,.694,n*.7))*(.31+.69*k);
   c+=vec3(.172,.341,.48)*lobe(y,-.611,n*1.37);
   c+=vec3(.67,.805,1.)*lobe(y,.178,f*.25)*smoothstep(.12,.84,R.z)*.87;
   return c;
 }
 
 vec3 fringe(float x,float width){
   vec3 u=(x+vec3(-.021,.0,.034))/width;
   return 1./(1.+u*u);
 }
 void main(){
  vec3 v=normalize(eye-P),n=normalize(N);
  float ndv=dot(n,v);
  bool inner=ndv<0.;
  float d=length(eye-P),z=P.z;
  float a=uv0.x*tau,z0=z*.311;
  vec3 r=reflect(-v,n);
  float wall=pow(1.-sat(abs(ndv)),2.7);
  float ripple=sin(a*3.+z*.654)*.47+.19*sin(1.47*z+1.5*a);
  float fall=abs(cos(a-.171*z+ripple*.38));
  float rim=pow(fall,98.)+.224*pow(fall,16.);
  float refr=pow(abs(sin(a*2.+z0*.52+sin(z0*2.2))),32.);
  float l1=z-A.z,l2=z-B.z;
  float light=bell(l1/.121)+bell(l2/.117);
  float frame=1.-smoothstep(8.,14.,t);
  vec2 g=vec2(z*.245,a*.661);
  float m=texture(dust,g).r;
  float var=sin(2.57*z+.814*sin(a*3.))*.21+.147*cos(a*4.+.617*z)+.14*refr;
  float wave=.523*sin(a*3.-.496*z+var)+.355*sin(4.*a+z*.467)+.413*cos(a*2.+.789*z);
  float caustic2=sin(3.*a+.292*z+1.67*wave)+sin(a*2.-z*.792)*.579;
  float caustic3=sin(5.*a-.57*z+.391*sin(a*9.-z*.162))+.413*cos(2.*a+z*.811+var*.65);
  float minWidth=max(.031,fwidth(wave));
  vec3 path=fringe(wave,minWidth)*vec3(.286,.554,.76);
  path+=fringe(caustic2,.054)*vec3(.314,.408,.612)*(.613+.391*sin(a*3.+.62*z));
  path+=fringe(caustic3,.039)*vec3(.492,.324,.226)*(.571+.38*cos(a-.31*z));
  path+=pow(sat(1.-abs(var)*1.67),6.8)*vec3(.037,.079,.148);
  path*=.45+.57*m;
  vec3 card=envLight(r,vec3(sin(z*.6),cos(z),0.),.16);
  vec3 c=vec3(.019,.063,.095)+(.302*wall+.12)*card;
  c+=vec3(.243,.641,.949)*(.52*rim+.163*refr+.064*ripple);
  c*=.731+.339*m;
  c+=vec3(.804,.801,.653)*shine(r,normalize(vec3(.729,.511,.637)),72.);
  float caustic=sin(a*3.+4.87*z+ripple)+sin(a*5.-z*1.53);
  float focus=1./(1.+148.*sq(caustic));
  float amber=bell((z-A.z)*2.1)+.71*bell((z-B.z)*2.21);
  float lantern=light*1.11+amber*(.193+.711*focus+.15*refr);
  c+=fire*lantern+vec3(1.,.832,.521)*light*rim*.88;
  c+=vec3(.128,.243,.372)*focus*.49;
  c+=path*(.91+.18*frame)*(.58+wall*.47);
  c+=vec3(.86,.447,.13)*fringe(caustic2,.096)*exp(-abs(l1)*1.3);
  c+=fire*.18*pow(abs(sin(a+z0*.519)),24.)*(.4+frame);
  float opacity=(inner?.67:.411)+wall*.231;
  opacity+=light*.281;
  opacity*=smoothstep(.011,.061,d);
  c=mix(c,vec3(.017,.051,.083),smoothstep(1.73,7.1,d)*.85);
  frag=vec4(max(c,vec3(.0)),sat(opacity));
 }