const float pi=3.14159265, tau=6.2831853;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float rnd(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1099,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),f.x),mix(rnd(i+vec2(0.,1.)),rnd(i+1.),f.x),f.y);
}
uniform vec3 eye,right,up,forward;
uniform float T,zoom,station,twilight;
uniform sampler2D skyMap;
vec3 environment(vec3 d,float lod){
 vec2 s=vec2(.606+atan(d.x,-d.z)/tau,.5-asin(clamp(d.y,-1.,1.))/pi);
 vec3 c=textureLod(skyMap,s,lod).rgb;
 float blaze=twilight;
 vec3 fire=mix(c*vec3(.23,.43,.7)+pow(c,vec3(6.))*vec3(.95,.43,.22),pow(c,vec3(.85,1.,1.1))*vec3(1.08,.87,.82),blaze);
 fire+=vec3(1.,.35,.09)*blaze*.206*exp(-6.*abs(d.y));
 fire*=mix(vec3(1.),vec3(.36,.52,.66),smoothstep(35.,42.,T));
 return fire;
}
vec3 fogColor(vec3 d){
 vec3 zen=mix(vec3(.102,.185,.273),vec3(.59,.445,.435),twilight);
 vec3 fog=mix(vec3(.27,.366,.429),vec3(.906,.598,.401),twilight);
 return mix(fog,zen,smoothstep(.0,.54,abs(d.y)))*mix(1.,.39,smoothstep(35.,43.,T));
}


