// The choir. A rack, a vault, and a machine that has learned to look back.
function makeMachine(){
 const R=rng(651684), black=0x1c2732,gun=0x465967,ice=0xadf6ff,amber=0xff8841
 const uniforms=`
uniform vec3 eye,right,up,forward;
uniform float zoom,aspect,t,rise,awake,high;
const vec3 gold=vec3(1.,.435,.136),blue=vec3(.19,.82,1.);
const float tau=6.2831853;
float sq(float a){return a*a;}
float rnd(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1099,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
vec3 air(vec3 d){
 float sun=max(0.,dot(d,normalize(vec3(-.23,.37,-1.))));
 vec3 c=vec3(.075,.163,.21)+vec3(.11,.16,.175)*exp(-3.5*abs(d.y))+.47*pow(sun,13.)*vec3(.78,.91,1.);
 return c*(.6+.4*rise)*(1.-.69*awake);
}
vec4 project(vec3 p){
 vec3 d=p-eye;
 float z=dot(forward,d);
 return vec4(dot(right,d)/(aspect*zoom),dot(up,d)/zoom,z*1.000017-mix(.04,.62,rise),z);
}
float wave(vec2 p){
 float a=length(p*vec2(1.,.82));
 return t-10.8-sqrt(a)*.81;
}
`
 const background=program(quadShader,uniforms+`
 in vec2 uv;
 out vec4 frag;
 void main(){
  vec2 p=(uv*2.-1.)*vec2(aspect,1.)*zoom;
  vec3 d=normalize(forward+right*p.x+up*p.y);
  vec3 col=air(d);
  if(d.y>.0){
   vec2 roof=(eye.xz+d.xz*(153.-eye.y)/max(.001,d.y))*.024;
   float s=abs(fract(roof.x)-.5);
   float a=exp(-14.*s)*(.14+.78*step(.44,fract(roof.y)));
   col+=smoothstep(.07,.58,d.y)*vec3(.5,.76,.84)*a;
  }
  frag=vec4(col,1.);
 }`,'Vault')
 const render=program(uniforms+`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 pigment;
 layout(location=3) in vec4 attr;
 layout(location=4) in vec2 texcoord;
 uniform vec3 stepBy,start;
 uniform float cols,scaleZ;
 out vec3 P,N;
 out vec2 uv;
 flat out vec3 ink;
 flat out float kind;
 void main(){
  float j=float(gl_InstanceID);
  vec3 shift=start+vec3(mod(j,cols)*stepBy.x,0.,floor(j/cols)*stepBy.z);
  vec3 p=position+shift;
  if(scaleZ==1. && abs(shift.x)<1. && abs(shift.z+16.)<17.)p.y-=55.;
  if(scaleZ==2. && abs(shift.x)<${small?52:84}. && abs(shift.z+16.)<113.)p.y-=55.;
  if(scaleZ==3. && length(shift.xz+vec2(0.,64.))<116.)p.y-=163.;
  P=p;N=normal;uv=texcoord;ink=pigment;kind=attr.w;
  gl_Position=project(p);
 }`,uniforms+`
 in vec3 P,N;
 in vec2 uv;
 flat in vec3 ink;
 flat in float kind;
 uniform sampler2D panel,cement;
 out vec4 frag;
 float spindle(vec2 q,float phase,float blur){
  vec2 m=q-.5;
  float r=length(m);
  float a=atan(m.y,m.x);
  float blades=sin(a*11.+r*14.-phase);
  float fan=.093+mix(.028*blades,.0,blur);
  fan+=.26*exp(-270.*abs(r-.453))+.14*exp(-240.*abs(r-.418));
  fan+=.095*exp(-140.*abs(r-.139))-.054*step(.47,r);
  fan+=.063*sin(188.*r)*(1.-blur);
  return fan;
 }
 vec3 rack(vec2 loc,float soft){
  vec2 b=(loc+vec2(.4,-.14))/vec2(.8,.138);
  vec2 f=fract(b),id=floor(b);
  float seed=rnd(id);
  float pix=max(fwidth(b.y),fwidth(b.x)*6.)+soft;
  float fine=1.-smoothstep(.17,.83,pix);
  float edge=min(f.y,1.-f.y);
  float hinge=abs(f.x-.5);
  float vents=smoothstep(.018,.07,edge)*(1.-step(.41,hinge));
  float dotmask=length(fract(b*vec2(59.,9.))-.5);
  float v=.087+seed*.037-.051*vents;
  v+=fine*(.072*exp(-abs(f.y-.916)*73.)+.15*exp(-abs(hinge-.435)*344.)-.057*(1.-step(.35,dotmask))*vents);
  v*=.61+.39*smoothstep(.0,.066,edge);
  vec3 led=mix(blue,gold,step(.81,seed));
  vec2 l=vec2(f.x-.17,f.y-.56);
  float bulb=floor(l.x*31.);
  float pick=rnd(id+bulb*vec2(17.,3.));
  float lit=step(.38,rnd(vec2(pick,floor(t*mix(3.,14.,pick)))))*.73+.27;
  float d=length(vec2((fract(l.x*31.)-.5)*.19,l.y));
  float halo=(exp(-d*18.)+.17*exp(-d*5.))*step(0.,bulb)*step(bulb,4.);
  float strip=exp(-abs(f.x-.79)*270.-abs(f.y-.47)*6.);
  float emit=mix(.038+seed*.034,lit*halo*2.5+strip*2.,fine);
  vec3 c=vec3(.73,.94,1.)*v+led*emit;
  c+=blue*(.014+.37*exp(-abs(f.x-.956)*350.))*(.4+.6*sin(t*3.+id.x));
  if(loc.y>2.28){
    vec2 w=vec2(fract((loc.x+.4)*2.5), (loc.y-2.28)*2.5);
    if(w.y<1.)c=vec3(.6,.86,1.)*spindle(w,t*32.+id.x,1.-fine);
    else c*=.34;
  }
  return c;
 }
 void main(){
  vec3 q=P-eye,v=normalize(q),n=faceforward(N,v,N);
  float dist=length(q),pulse=wave(P.xz);
  vec3 h=reflect(v,n);
  vec2 uvw=abs(n.y)>.6?P.xz:(abs(n.x)>.6?P.zy:P.xy);
  vec3 brushed=texture(panel,uvw*.41).rgb;
  float detail=.56+brushed.g*.99;
  float light=.32+.34*max(0.,dot(n,normalize(vec3(-.32,.6,-.9))))+.28*abs(n.y);
  vec3 col=ink*light*detail*vec3(.7,.93,1.);
  float sheen=.62*pow(max(0.,h.y),17.)+.41*pow(1.-abs(dot(v,n)),5.);
  sheen+=.51*pow(max(0.,dot(h,normalize(vec3(-.34,.37,-1.)))),15.);
  col+=vec3(.55,.88,1.)*sheen*detail*.46;
  float flow=smoothstep(-.4,.18,pulse)*(.6+.44*exp(-max(pulse,0.)*.38));
  float jitter=rnd(floor(P.xz/vec2(1.6,4.)));
  float intensity=flow*(.29+jitter*.83)+.09;
  if(kind==1.){
   col=rack(P.zy,0.)*detail+vec3(.58,.89,1.)*sheen*.15;
   float pool=exp(-abs(P.y-2.76)*2.4)*exp(-.48*abs(mod(P.z+1.6,3.2)-1.6));
   col+=vec3(.29,.52,.72)*pool*.34;
  }else if(kind==2.){
   vec3 texel=texture(cement,P.xz*.38).rgb;
   vec2 seam=abs(fract(P.xz/.64+.5)-.5);
   float tile=1.-.34*exp(-min(seam.x,seam.y)*114.);
   float tint=1.-.51*smoothstep(.68,1.26,abs(P.x));
   vec3 r=h;r.xz+=(texel.rg-.47)*.024;
   float ds=(sign(r.x)*1.28-P.x)/(abs(r.x)>.001?r.x:.001);
   vec3 rp=P+r*ds;
   float sy=min(ds,3.26/max(.005,r.y));
   vec3 hi=P+r*sy;
   float led=exp(-19.*abs(abs(hi.x)-.66))*smoothstep(2.9,3.25,hi.y);
   col=(.047+texel*.108)*vec3(.68,.83,1.)+rack(rp.zy,.126)*.79*(1.-smoothstep(2.6,3.,rp.y));
   col+=vec3(.54,.81,1.)*(led*.71+exp(-4.*abs(abs(hi.x)-.66))*.155);
   col*=tile*tint;
   col+=gold*.33*exp(-abs(abs(P.x)-.97)*74.);
  }else if(kind==3.)col=ink*1.68;
  else if(kind==4.)col=ink*(intensity*1.56+.19);
  else if(kind==5.){
   vec2 cells=uv*vec2(2.,13.);
   float blur=smoothstep(.015,.28,fwidth(cells.y));
   float vent=spindle(fract(cells),t*18.+jitter,blur);
   col+=vec3(.64,.8,1.)*mix(vent,.084,blur);
   col+=gold*intensity*(.08+.7*exp(-abs(uv.x-.89)*35.));
  }else if(kind==6.){
   vec2 loc=uv*vec2(33.,8.);
   float bright=rnd(floor(loc));
   float windows=step(.44,bright)*step(.31,fract(loc.y))*step(.3,fract(loc.x));
   col+=mix(blue,gold,step(.45,jitter))*mix(windows,.19,smoothstep(.2,.85,fwidth(loc.x)))*(.41+.48*bright)*intensity;
  }else if(kind==7.){
   vec2 loc=P.xz/vec2(6.4,16.);
   vec2 cell=abs(fract(loc+.5)-.5);
   col=vec3(.062,.081,.11)*detail+gold*intensity*step(.43,cell.x)*.5;
   col+=vec3(.01,.047,.08)*step(.4,cell.y);
  }else if(kind==8.){
   col=ink*(.22+sheen+max(0.,n.y)*.32)*detail;
   col+=blue*.42*pow(1.-abs(dot(v,n)),4.);
  }
  float fog=1.-exp(-dist*mix(.023,.00367,rise));
  col=mix(col*(1.-.48*awake),air(v),fog);
  float shaft=pow(max(0.,dot(v,normalize(vec3(-.29,.33,-1.)))),9.);
  col+=vec3(.53,.86,1.)*shaft*(.11+.24*fog)*(1.-awake);
  frag=vec4(col,1.);
 }`,'Silicon')
 // Alternate a dense hero rack and an economical field of remote cabinets.
 let g=geom()
 const rackFace=(s,x,z,w,y,h,col,type)=>{
  let a=z-s*w*.5,b=z+s*w*.5
  g.quad([x,y,a],[x,y,b],[x,y+h,b],[x,y+h,a],col,.4,.2,0,type)
 }
 const shadow=0x0b141d
 for(let s of [-1,1]){
  let b=(x,y,z,w,h,d,c=black,k=0)=>g.type(k).box(x*s,y,z,w,h,d,c)
  b(1.97,1.45,0,1.37,2.86,3.18,black)
  b(1.96,2.89,0,1.39,.076,3.196,gun)
  b(1.88,.101,0,1.48,.19,3.19,shadow)
  for(let j=-2;j<=1;j++){
   let z=.8*j
   rackFace(s,1.282*s,z+.4,.79,.16,2.63,shadow,1)
   b(1.25,1.44,z,.085,2.74,.048,black)
   b(1.185,1.176,z,.053,1.89,.022,gun)
   for(let v of [.27,1.14,2.23,2.72])b(1.242,v,z+.39,.067,.024,.743,gun)
   for(let v of [.17,.58,1.06,1.53,2.07,2.3,2.77])b(1.19,v,z,.083,.028,.062,shadow)
   b(1.236,2.727,z+.201,.019,.028,.222,ice,3)
   b(1.245,.123,z+.384,.036,.019,.65,j===1?amber:ice,3)
  }
  b(.66,3.272,0,.212,.116,3.13,gun)
  b(.66,3.2,0,.115,.04,2.975,ice,3)
  b(.775,3.321,0,.025,.14,3.15,black)
  b(1.648,3.092,0,.811,.172,3.196,black)
  b(1.635,3.196,0,.85,.057,3.198,gun)
  for(let j=0;j<7;j++)g.type(0).pipe([s*(.998+j*.177),3.418,-1.6],[s*(.998+j*.177),3.418,1.6],.072,j%3?gun:0xb26035,.8,.27,0,9)
  for(let j=0;j<8;j++)b(1.548,3.287,-1.54+j*.4,1.364,.092,.024,gun)
  b(2.732,1.67,-1.42,.2,3.3,.21,gun)
  b(2.757,1.29,.25,.056,2.381,2.57,black,6)
  b(1.99,2.014,-1.416,1.481,.145,.124,gun)
  for(let j=0;j<4;j++){
   let x=1.29+j*.323
   b(x,3.46,-1.404,.11,.326,.13,black)
   b(x,3.641,0,.173,.061,3.18,j%2===0?gun:shadow)
  }
 }
 g.type(0).box(0,3.632,-1.41,5.5,.12,.19,gun)
 g.type(2).quad([-1.32,.023,1.6],[1.32,.023,1.6],[1.32,.023,-1.6],[-1.32,.023,-1.6],gun)
 const hero=g.finish()
 // Cables bend away from the connectors, sag under gravity, and gather in combs.
 g=geom()
 function wire(path,r,c,n=5){
  let last=null,binormal=[0,0,1]
  for(let j=0;j<path.length;j++){
   let p=path[j],dir=norm(sub(path[min(j+1,path.length-1)],path[max(j-1,0)]))
   let tangent=norm(cross(dir,binormal));binormal=norm(cross(tangent,dir))
   let ring=[]
   for(let i=0;i<n;i++){
    let a=TAU*i/n
    ring.push(add(p,add(mul(tangent,r*cos(a)),mul(binormal,r*sin(a)))))
   }
   if(last)for(let i=0;i<n;i++)g.quad(last[i],last[(i+1)%n],ring[(i+1)%n],ring[i],c,.34,.38,0,8)
   last=ring
  }
 }
 for(let s of [-1,1])for(let j=-2;j<=1;j++){
  let z=.8*j,rand=R(),top=R()>.61
  for(let i=0;i<(small?4:6);i++){
   let x=s*1.283,y=.149+(1+floor(rand*10)+i*.47)*.138
   let start=[x,y,z+.468+.028*i],end=[s*1.229,top?2.79:.195,z+.038+.019*i]
   let camber=.194+rand*.121+.026*i,slack=.252+.078*R()
   let path=[]
   for(let k=0;k<=12;k++){
    let u=k/12,v=1-u, a=sin(PI*u)
    let p=lerpVec(start,end,smooth(u))
    p[0]-=s*camber*a*(.928+.296*cos(PI*u));p[1]-=slack*a*v;p[2]-=.184*a
    path.push(p)
   }
   let col=[0x05587c,0x097398,0x102538,0xc35821,0x1b2b35,0x171c2c][(j+2+i)%6]
   wire(path,.0088+.0034*R(),col)
   g.type(0).box(s*1.241,y,start[2],.111,.028,.032,shadow)
   g.type(3).box(s*1.187,y+.012,start[2],.009,.008,.019,i===1?amber:ice)
  }
 }
 const fibers=g.finish()
 g=geom()
 for(let s of [-1,1]){
  let x=1.94*s
  g.type(0).box(x,1.49,0,1.62,2.97,12.81,black)
  g.type(5).quad([x-.782,2.986,6.4],[x+.782,2.986,6.4],[x+.782,2.986,-6.4],[x-.782,2.986,-6.4],black)
  rackFace(1,x+.827*s,0,12.49,.22,2.54,shadow,6)
  rackFace(-1,x-.827*s,0,12.52,.217,2.57,black,6)
  g.type(4).box(s*.67,3.26,0,.132,.111,12.64,ice)
  g.type(0).box(s*1.58,3.36,0,.254,.183,12.67,gun)
  g.type(4).box(x+s*.683,3.022,0,.18,.062,12.73,amber)
  for(let k of [-5.98,5.98])g.type(0).box(x,1.61,k,.13,3.341,.13,gun)
 }
 for(let k of [-5.98,5.98])g.type(0).box(0,3.551,k,5.43,.18,.139,gun)
 g.type(4).box(0,2.612,6.427,5.36,.122,.087,amber)
 const module=g.finish()
 g=geom()
 for(let s of [-1,1]){
  let x=1.96*s
  // Only the top and camera-facing walls can be read at this distance.
  g.type(0).quad([x-.91,3.2,6.4],[x+.91,3.2,6.4],[x+.91,3.2,-6.4],[x-.91,3.2,-6.4],black)
  g.quad([x-.91,0,6.4],[x+.91,0,6.4],[x+.91,3.2,6.4],[x-.91,3.2,6.4],black)
  rackFace(s,x+.91*s,0,12.8,0,3.2,black,6)
  g.type(4).quad([x-.08,3.217,6.35],[x+.08,3.217,6.35],[x+.08,3.217,-6.35],[x-.08,3.217,-6.35],s===1?amber:ice)
 }
 const distant=g.finish()
 g=geom()
 g.type(7).quad([-1600,0,1600],[1600,0,1600],[1600,0,-1600],[-1600,0,-1600],black)
 const floorPlane=g.finish()
 g=geom()
 for(let s of [-1,1]){
  g.type(0).box(s*2.646,39,0,1.54,78,5.864,gun)
  g.type(4).box(s*3.446,26,.08,.124,52,.354,ice)
  g.type(4).box(s*2.785,27,3.001,.222,54,.19,amber)
  g.type(0).box(s*1.66,38,1.89,.39,77,.672,black)
  for(let i=0;i<6;i++)g.type(0).box(s*2.48,13*i,.067,2.89,.93,6.56,gun)
  for(let j=0;j<4;j++){
   let a=[2.8,5.39,10.95,19.41,32.12],h=[22.6,42.2,54,61.6,64.5]
   g.type(0).pipe([s*a[j],h[j],0],[s*a[j+1],h[j+1],0],1.079,black,.46,.31,0,5)
   g.type(0).pipe([s*a[j],h[j]-.71,0],[s*a[j+1],h[j+1]-.71,0],.16,ice,.46,.31,0,4)
  }
 }
 g.type(6).box(0,38,0,3.5,76,5.72,black)
 const pillar=g.finish()
 // Fibre and axon use the same shape. Each ribbon carries its own firing delay.
 const stream=program(uniforms+`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 axis;
 layout(location=2) in vec4 data;
 layout(location=3) in vec2 edges;
 uniform float pixel;
 out vec2 f;
 out vec3 shade;
 out float tracer;
 flat out float bead;
 void main(){
  vec3 p=pos;
  float s=data.x,a=data.y,k=data.z,b=data.w;
  bead=step(2.,k);
  float iris=mod(k,2.);
  float ignite=smoothstep(.0,1.2,t-(iris>.5?24.6+1.32*a+3.4*s:13.5+sqrt(length(p.xz))*.7+1.4*a));
  float lift=smoothstep(16.+a*1.8,23.7+a*3.,t);
  if(iris>.5)lift=smoothstep(24.7,29.8,t);
  p.y=3.46+(p.y-3.46)*lift;
  p.y+=lift*.54*sin(.16*p.x+.12*p.z+.72*t);
  vec3 d=p-eye;
  float z=dot(d,forward);
  float width=max(b,pixel*z*(bead>.5?5.1:1.62));
  vec3 tangent=vec3(axis.x,axis.y*lift,axis.z);
  vec3 side=normalize(cross(d,tangent)+vec3(.00001));
  if(bead>.5)p+=width*(edges.x*right+edges.y*up);
  else p+=width*side*edges.x;
  f=edges;
  float energy=ignite*smoothstep(.24,1.6,z)*exp(-.0037*length(d));
  if(iris<.5)energy*=1.-.64*awake;
  shade=energy*mix(vec3(1.,.389,.097),vec3(.19,.78,1.),smoothstep(.58,.87,a));
  if(iris>.5)shade=mix(shade,energy*vec3(.35,.74,.96),.39*s);
  tracer=s*(1.03+.53*a)-t*(.31+.82*a)+a*87.;
  gl_Position=project(p);
 }`,`
 in vec2 f;
 in vec3 shade;
 in float tracer;
 flat in float bead;
 out vec4 frag;
 void main(){
  float h=bead>.5?length(f):abs(f.x);
  float d=abs(fract(tracer)-.5);
  float pulse=exp(-d*36.);
  float light=bead>.5?(exp(-h*5.)*1.3+exp(-h*21.)*3.5):(.167*exp(-h*2.)+.57*exp(-h*8.));
  frag=vec4((shade+.39*shade.g*pulse)*light*(.69+5.*pulse),0.);
 }`,'Axons')
 let vert=[],idx=[]
 function strand(points,seed,iris,width){
  let j=vert.length/12
  for(let i=0;i<points.length;i++,j+=2){
   let n=points.length-1,axis=norm(sub(points[min(n,i+1)],points[max(0,i-1)]))
   for(let side of [-1,1])vert.push(...points[i],...axis,i/n,seed,iris,width,side,0)
   if(i!==n)idx.push(j,j+1,j+2,j+2,j+1,j+3)
  }
 }
 function knot(p,r){
  let j=vert.length/12,a=R()
  for(let x of [-1,1])for(let y of [-1,1])vert.push(...p,0,1,0,0,a,2,r,x,y)
  idx.push(j,j+1,j+2,j+2,j+1,j+3)
 }
 let nodes=[]
 for(let i=0;i<(small?296:491);i++){
  let a=R()*TAU,r=176*pow(R(),.665)
  let p=[r*cos(a),7+R()**2*40,r*sin(a)-29]
  let low=[round(p[0]/6.4)*6.4+.682,3.29,round(p[2]/16)*16+R()*9-4.5]
  nodes.push(p)
  knot(p,.8+R()*3.1)
  let others=nodes.slice(0,-1).map(v=>[hypot(...sub(v,p)),v]).sort((a,b)=>a[0]-b[0])
  for(let end of [low,...others.slice(0,2+round(R())).filter(v=>v[0]<45).map(v=>v[1])]){
   let path=[],dir=mul(norm([R()-.5,R()-.61,R()-.5]),1+R()*5)
   for(let k=0;k<=8;k++){
    let u=k/8
    path.push(add(lerpVec(p,end,u),mul(dir,sin(PI*u))))
   }
   strand(path,R(),0,.065+.14*R())
  }
 }
 for(let i=0;i<(small?360:628);i++){
  let a=TAU*R(),s=R(),r0=16+R()*46,r1=71+R()**2*149,h=6*R()
  let twist=.3+.45*R(),path=[]
  for(let j=0;j<=16;j++){
   let u=j/16,r=mix(r1,r0,u),theta=a+twist*u*u+.023*sin(19.*u+7*s)
   let y=3.56+(32+9*s)*smooth(u)+h*sin(u*3.5)+.64*sin(21.*u)
   path.push([r*cos(theta),y,r*sin(theta)-64])
  }
  strand(path,s,1,.113+.24*R())
 }
 const web=mesh(vert,[3,3,4,2],idx)
 vert=[];idx=[]
 // Thin-film interference, radial crypts and pupil shadow on the focal surface.
 const aperture=program(uniforms+`
 out vec2 plane;
 void main(){
  vec2 u=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.)*2.-1.;
  plane=u*1.27;
  gl_Position=project(vec3(plane.x*79.,40.1,plane.y*79.-64.));
 }`,uniforms+`
 in vec2 plane;
 out vec4 frag;
 float noise(vec2 p){
  vec2 i=floor(p),a=smoothstep(vec2(0.),vec2(1.),fract(p));
  return mix(mix(rnd(i),rnd(i+vec2(1,0)),a.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),a.x),a.y);
 }
 void main(){
  vec2 q=plane;
  float r=length(q);
  if(r>1.236)discard;
  float a=atan(q.y,q.x)/tau+.5;
  float dilation=.408-.142*smoothstep(29.6,32.9,t)+.032*sin(2.9*t);
  float s=(r-dilation)/(1.-dilation);
  float j=noise(vec2(a*41.,r*7.-.24*t));
  float bend=a+.036*r+.005*j+.006*sin(38.*a+4.*s);
  vec2 p=vec2(bend*338.,s*5.-.87*t);
  float b=noise(p*.31),c=noise(p),d=noise(p*vec2(2.7,1.62));
  float y=b*.43+c*.37+d*.2;
  float ring=exp(-24.*abs(s-.21-.151*b));
  float edge=exp(-168.*abs(s));
  float fade=1.-smoothstep(.71,1.18,s+.13*j);
  vec3 ir=mix(vec3(.09,.42,.58),vec3(1.,.446,.182),1.-smoothstep(.1,.62,s+.14*b));
  ir*=.076+2.97*pow(y,3.)+.32*ring;
  ir+=vec3(.77,.91,1.)*pow(c,8.)*.58;
  ir+=vec3(.67,.94,1.)*exp(-65.*abs(s-.742-.076*b))*.28;
  vec3 col=mix(vec3(.022,.031,.045),ir,smoothstep(-.019,.065,s+.054*y));
  col+=edge*vec3(1.,.51,.23)*(.7+j);
  col+=vec3(.27,.51,.69)*exp(-10.*length(q-vec2(-.13,-.21)));
  col+=vec3(.8,.96,1.)*exp(-117.*length(q-vec2(-.12,-.193)));
  float opacity=smoothstep(27.,29.7,t)*fade;
  frag=vec4(col,opacity);
 }`,'Pupil')
 return (t,aspect)=>{
  const rise=sm(9.8,16.85,t),awake=sm(24.,31.,t)
  let eye,forward,bank,zoom
  if(t<4.65){
   let u=t/4.65
   eye=[.681+.057*sin(t),1.09+.842*u+.046*sin(t*1.63),1.27-2.63*u]
   forward=norm([.648-.28*u,.092-.16*u,-.59])
   zoom=.452+.037*u
   bank=-.124+.154*sm(0.,4.64,t)
  }else if(t<18.85){
   let a=max(0,t-9.77),b=t-4.65
   eye=[.046*sin(b*1.27)+.156*a*a,1.347+.143*sin(b*.621)+5.2*(a-1+exp(-a)),-4.54+2.067*b+.568*a*a]
   forward=norm([-.014*sin(b*1.41)-.096*rise,.041+.092*sin(b*.84)-.404*rise,-1])
   zoom=.447+.079*rise
   bank=.008*sin(b*1.15)-.049*rise
  }else{
   let u=t-18.85,turn=sm(18.85,27.4,t),level=sm(24,31.93,t),dive=pow(sm(31.88,35.,t),2.48)
   let a=.131+.743*sin(PI*sm(17.76,32.4,t))-.38*level
   let r=mix(116.,.13,sm(17.22,31.97,t))
   let y=mix(9.4+2.49*u+146*sm(20.56,31.66,t),41.5,dive)
   eye=[r*sin(a),y,r*cos(a)-64]
   forward=norm([-max(.01,r)*sin(a),mix(13.2,40.1,turn)-y,-max(.01,r)*cos(a)])
   bank=.138*sin(.631*u)-.166*level
   zoom=.513+.088*turn-.105*dive
  }
  let X=norm(cross(forward,[0,1,0])),Y=cross(X,forward)
  let right=add(mul(X,cos(bank)),mul(Y,sin(bank))),up=cross(right,forward)
  zoom*=1.+(1./min(1.,aspect)-1.)*mix(.53,1.,awake)
  let u={eye,forward,right,up,zoom,aspect,t,rise,awake,high:eye[1],pixel:2*zoom/H}
  gl.disable(gl.CULL_FACE)
  gl.disable(gl.DEPTH_TEST)
  gl.disable(gl.BLEND)
  gl.depthMask(true)
  background(u);full()
  gl.enable(gl.DEPTH_TEST)
  render({...u,scaleZ:0,stepBy:[0,0,0],start:[0,0,0],cols:1},{panel:maps.metal,cement:maps.concrete})
  const grid=(m,x,z,w,h,dx,dz,scaleZ=0)=>{
   render({start:[x,0,z],stepBy:[dx,0,dz],cols:w,scaleZ})
   m(w*h)
  }
  grid(hero,0,-36.8,1,14,0,3.2)
  if(t<14.5)grid(fibers,0,-4.8,1,4,0,3.2)
  if(t<9.84){
   grid(module,-6.4,-128,3,6,6.4,16,1)
  }else{
   let nx=small?8:13
   grid(module,-6.4*nx,-128,2*nx+1,15,6.4,16,1)
   let nz=small?16:24,n=small?37:57
   grid(distant,-6.4*n,-16*nz,2*n+1,2*nz+1,6.4,16,2)
  }
  grid(pillar,-288,-456,10,7,64,96,3)
  grid(floorPlane,0,0,1,1,0,0)
  if(t>13.5){
   gl.depthMask(false);gl.enable(gl.BLEND)
   gl.blendFunc(gl.ONE,gl.ONE)
   stream(u);web()
   if(t>27.){
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    aperture(u);full()
   }
   gl.disable(gl.BLEND);gl.depthMask(true)
  }
  gl.disable(gl.DEPTH_TEST)
 }
}
