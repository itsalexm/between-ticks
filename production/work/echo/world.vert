uniform float aspect;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 pigment;
layout(location=3) in vec4 attr;
layout(location=4) in vec2 texcoord;
uniform vec3 eye,right,up,forward,offset;
uniform float T,zoom,station,flip,travel,gap,lift,bend,twist,lane,city;
out vec3 P,N,Q;out float localZ;
flat out vec3 base;
flat out vec4 m;
out vec2 tc;
out float dist;
mat2 rotor(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float path(float d){return 11.*sin(d*.0124)+4.*cos(d*.0241)+8.*sin(d*.005);}
void main(){
 vec3 p=position+offset,n=normal;
 p.z-=gap*float(gl_InstanceID);
 Q=p;tc=texcoord;m=attr;base=pigment;
 dist=-p.z;
 if(attr.w==12.){
  float u=T-30.;
  float wing=sin(T*12.+attr.x*33.);
  p=vec3(position.x+3.*u,position.y+sin(u*1.37+attr.x*3.)*.63,position.z+u*17.);
  if(tc.x>0.)p.y+=wing*.48;
  Q=p;
 }else if(station<.5){
  float s=-p.z;
  float along=travel+s;
  Q.z-=travel;
  p.y-=lift*city;
  float rise=smoothstep(23.,36.,T);
  float tx=(path(along)-path(travel))*(1.-rise);
  float ty=6.2*(cos(along*.012)-cos(travel*.012))*(1.-rise);
  p.x+=tx;
  p.y+=ty;
  if(bend>.000001){
   float a=min(5.86,s*bend);
   float R=1./bend;
   if(lane!=0.){
    float theta=lane+s*.003;
    p.xy+=vec2(1.,1.)*(lane>0.?27.:48.)*(1.+19.*(1.-smoothstep(37.82,40.8,T)));
    p.xy=rotor(theta)*p.xy;
    n.xy=rotor(theta)*n.xy;
   }
   mat2 roll=rotor(twist*s*.32);
   if(city<.5){p.xy=roll*p.xy;n.xy=roll*n.xy;}
   float rad=R-p.y;
   p.y=R-rad*cos(a);
   p.z=-rad*sin(a);
   n.yz=rotor(a)*n.yz;
   mat2 helix=rotor(-twist*s*.7);
   p.xy=helix*p.xy;n.xy=helix*n.xy;
  }
 }
 P=p;N=n;localZ=position.z;
 if(flip>.5)p.y=2.2-p.y;
 vec3 v=p-eye;
 float depth=dot(v,forward);
 gl_Position=vec4(dot(v,right)/(aspect*zoom),dot(v,up)/zoom,depth*1.000012-.092,depth);
}






