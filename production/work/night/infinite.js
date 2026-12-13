function makeInfinite(){
 const shader=program(quadShader,$('common').textContent+`
 in vec2 uv;
 uniform float aspect,age;
 out vec4 frag;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float box(vec3 p,vec3 b){vec3 d=abs(p)-b;return min(0.,max(max(d.x,d.y),d.z))+length(max(d,0.));}
 mat2 a,b,c;vec3 off;float stepSize,frame,rep,shrink;int shot;
 vec4 map(vec3 p){
  vec3 init=p;
  if(shot==1){
   p=mod(p+4.,8.)-4.;
  }else if(shot==3){
   p.z=mod(p.z+3.,6.)-3.;
   p.xy=abs(p.xy)-2.718;
  }
  p.xz=c*p.xz;
  vec3 seed=p;
  float track=9.,orbit=9.,dist=1.;
  for(int i=0;i<5;i++){
   p=abs(p);
   if(p.y>p.x)p.xy=p.yx;
   if(p.z>p.y)p.yz=p.zy;
   if(p.y>p.x)p.xy=p.yx;
   p.xy=a*p.xy;p.xz=b*p.xz;
   p=p*stepSize-off;
   dist*=shrink;
   if(i==2)orbit=abs(length(p)-1.5);
   track=min(track,abs(p.x*p.y)*.59);
  }
  float d=(box(p,vec3(1.74,1.16,1.21))-.079)*dist;
  return vec4(d,orbit,track,p.z);
 }
 vec3 sky(vec3 rd){
  float h=sat(rd.y*.78+.5);
  vec3 c=mix(vec3(.072,.043,.068),vec3(.014,.065,.111),h);
  float k=sq(1.-abs(rd.y+.17)*.8);
  c+=vec3(.068,.042,.022)*k;
  c+=vec3(.57,.231,.112)*pow(sat(dot(rd,normalize(vec3(.425,.22,-1.)))),17.);
  return c;
 }
 void main(){
  float t=age;
  float tall=1.-smoothstep(.58,1.4,aspect);
  vec2 p=(uv-.5)*vec2(aspect,1.);
  shot=t<8.?0:t<16.?1:t<26.?2:3;
  stepSize=2.141;off=vec3(1.75,1.138,.73);
  a=rot(.204+.09*cos(.55*t));b=rot(.053*t);c=rot(t*.163);frame=t;
  vec3 ro=vec3(0.,.247*sin(.6*t),5.96+2.49*tall-3.46*smoothstep(0.,8.,t));
  vec3 rd=normalize(vec3(p*(1.38+.615*tall),-1.));
  if(shot==1){
   float u=t-8.;
   a=rot(.57+.18*sin(.516*u));b=rot(.216+.06*u);c=rot(-t*.135);
   ro=vec3(2.33-.24*sin(u*.77),1.113*cos(u*.84),3.-u*2.11);
   rd.xy=rot(.28*u)*rd.xy;rd.xz=rot(-.42+.87*sin(u*.67))*rd.xz;
  }
  if(shot==2){
   float u=t-16.;
   stepSize=2.31;off=vec3(2.12,1.67,.08+1.27*smoothstep(2.,8.,u));
   a=rot(-.19+u*.046);b=rot(-.351+.096*u);c=rot(-t*.5);
   ro=vec3(.1,.12,3.24+1.82*sin(u*.39)+tall*.726);
   ro.z+=.67*smoothstep(8.,10.,u);
   rd.xy=rot(u*.638)*rd.xy;
   mat2 R=rot(.177*u);
   rd.yz=R*rd.yz;ro.yz=R*ro.yz;
  }
  if(shot==3){
   float u=t-26.;
   a=rot(-.29+.27*sin(.4*u));b=rot(-.231);c=rot(.37*sin(.74*u));
   off=vec3(2.45,1.34,1.09);
   ro=vec3(.19*sin(.6*u),.154*cos(.8*u),-1.66*u-.396*u*u);
   rd.xy=rot(2.4*sin(.592*u))*rd.xy;
  }
  shrink=1./stepSize;
  float d=.02,ao=1.,haze=0.,steps=0.;
  vec3 pos;
  vec4 surf;
  for(int i=0;i<53;i++){
   pos=ro+rd*d;surf=map(pos);
   float e=surf.x;
   haze+=.005/(.023+abs(e));
   if(e<.0008*d+.00014||d>19.)break;
   d+=e*.86;
   steps+=1.;
  }
  vec3 col=sky(rd);
  vec3 ember=shot<2?vec3(1.,.354,.072):vec3(.207,.814,1.);
  vec3 frost=shot<2?vec3(.13,.54,.807):vec3(.789,.395,.175);
  if(d<19.&&steps<53.){
   float delta=max(.00098,d*.00065);
   vec2 k=vec2(1.,-1.)*delta;
   vec3 n=normalize(k.xyy*map(pos+k.xyy).x+k.yyx*map(pos+k.yyx).x+k.yxy*map(pos+k.yxy).x+k.xxx*map(pos+k.xxx).x);
   vec3 r=reflect(rd,n);
   float occ=clamp(1.-.021*steps,.06,1.);
   float dif=max(0.,dot(n,normalize(vec3(.41,.77,.311))));
   vec3 pigment=mix(vec3(.21,.259,.322),vec3(.689,.488,.253),sat(surf.z*14.));
   float hot=exp(-surf.y*14.);
   float sun=pow(max(.0,dot(r,normalize(vec3(.426,.38,-.7)))),27.);
   col=pigment*(.36+dif)*occ+sky(r)*(.11+occ*.48);
   col+=frost*pow(1.-abs(dot(rd,n)),3.)*occ*1.23;
   col+=vec3(1.,.81,.59)*sun*2.5*occ;
   float activeLine=.72+.28*sin(7.*length(pos)-5.69*t);
   col+=ember*hot*activeLine*2.;
   col+=ember*exp(-abs(surf.w)*8.)*occ;
   col=mix(col,sky(rd),smoothstep(6.,21.,d));
  }
  col+=haze*.009*ember;
  if(shot==3){
   float u=smoothstep(26.,35.,t);
   col+=vec3(.912,.694,.37)*(.027+.058*u)/(.069+length(p));
  }
  col*=smoothstep(.0,.51,t);
  col+=smoothstep(34.21,35.,t)*vec3(.86,.613,.352);
  frag=vec4(col,1.);
 }`,'Recursion')
 let target=null
 const up=program(quadShader,'in vec2 uv;out vec4 frag;uniform sampler2D frame;void main(){frag=texture(frame,uv);}','Scale')
 return(t,a)=>{
  gl.disable(gl.DEPTH_TEST)
  let factor=min(1,sqrt((small?168000:674000)/(W*H)))
  if(factor<1){
   if(!target||target.wh!==W+H*16384){
     if(target)target.free();target=fb(round(W*factor),round(H*factor),false);target.wh=W+H*16384
   }
   target.bind()
  }
  shader({age:t,aspect:a});full()
  if(factor<1){scene.bind();up({},{frame:target.t});full()}
 }
}




