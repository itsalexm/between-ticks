#version 300 es
precision highp float;precision highp int;precision highp sampler2D;

 uniform vec3 eye,rt,up,fw;
 uniform float t,sec,dial,ratio,fov,burst,mode,space;
 const float tau=6.283185307;
 float rnd(float n){return fract(52.982*fract(n*.06711+n*n*.00000317));}
 float rnd2(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 float sq(float u){return u*u;}
 mat2 rot(float a){vec2 q=vec2(cos(a),sin(a));return mat2(q.x,q.y,-q.y,q.x);}
 vec4 project(vec3 p){
   vec3 d=p-eye;
   float w=dot(d,fw);
   return vec4(vec2(dot(d,rt)/ratio,dot(d,up))/fov,w*1.00026-.040005,w);
 }
 const vec3 amber=vec3(1.,.623,.29),ice=vec3(.31,.663,.87);
 vec3 galaxy(float id){
   float j=mod(id,5.);
   float n=floor(id*.2);
   float radius=6.47+n*1.029;
   float a=j*tau*.2+log(radius)*2.49+t*.186+sq(rnd(id+3.))*.237;
   return vec3(cos(a)*radius,sin(a)*radius,(rnd(id+17.)-.48)*(.3+radius*.62)-3.5);
 }
 
 in vec2 uv;
 out vec4 frag;
 uniform vec2 pixel;
 uniform float focus,iris,glide;
 uniform sampler2D picture,depthTex;
 float depthAt(vec2 st){
   return .0200025/(1.00013-texture(depthTex,st).x);
 }
 void main(){
   vec2 q=uv-.5;
   float d=depthAt(uv);
   float coc=clamp(abs(1.-focus/d)*iris,0.,.018);
   float rad=max(coc,pixel.y*.48);
   vec3 c=texture(picture,uv).rgb;
   float total=1.;
   vec2 spiral=vec2(1.,0.);
   float j=rnd2(floor(gl_FragCoord.xy));
   if(coc>pixel.y*.44||glide>.001){
    for(int i=0;i<13;i++){
     float f=(float(i)+j)/13.;
     spiral=mat2(-.73737,.67549,-.67549,-.73737)*spiral;
     vec2 u=uv+spiral*sqrt(f)*rad/vec2(ratio,1.)+q*(f-.5)*glide;
     vec3 sampleC=texture(picture,u).rgb;
     float k=.67+2.7*sampleC.y*sampleC.y;
     total+=k;c+=k*sampleC;
    }
    c/=total;
   }
   if(mode<.5&&t<23.){
    vec2 beam=q*vec2(ratio,1.)+vec2(.51+.06*sin(t*.4),-.72);
    float a=atan(beam.y,beam.x);
    float scat=.49+.18*sin(a*27.)+.123*sin(a*57.+t*.2)+.137*sin(a*114.);
    c+=scat*vec3(.329,.212,.117)*exp(-dot(beam,beam)*1.34);
   }
   if(t>29.5){
     float r=length(q*vec2(ratio,1.));
     float pulse=exp(-sq((t-30.095)*4.));
     float ring=exp(-abs(r-(t-30.)*.47)*52.);
     c+=vec3(1.,.838,.573)*(pulse*.71+ring*.45);
     c+=amber*(.24*pulse+.033*burst)*exp(-r*9.)/(.023+r);
     c*=1.-smoothstep(33.33,35.,t);
   }
   frag=vec4(c,1.);
 }