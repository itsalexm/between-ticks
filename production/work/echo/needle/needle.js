// Thread count. Units on the far side of the transition are millimetres.
function makeNeedle(){
 const rand=rng(40993),rag=()=>rand()*2-1
 const hold=(t,a,b)=>max(a,min(b,t))
 const stages=[],WARP=0,SATIN=1,GIMP=2,WINE=3,BRASS=4,RAIL=5
 let pos=[],idx=[]
 function flush(){
  if(!idx.length)return
  stages.push(mesh(pos,[4,4,4,4],idx))
  pos=[];idx=[]
 }
 function partition(){
  flush();const group=stages.splice(0)
  return ()=>{for(let draw of group)draw()}
 }
 // [position, radius, landing time, stitch coordinate]. A rotating frame travels
 // with the thread. For loose filaments the last ring is camera facing.
 function strand(path,kind,seed,n=0){
  let axial=0,X=[1,0,0],step=n?n+1:2
  for(let i=0;i<path.length;i++){
   let a=path[i],p=path[max(i-1,0)],q=path[min(i+1,path.length-1)]
   let T=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]])
   axial+=hypot(a[0]-p[0],a[1]-p[1],a[2]-p[2])
   let Y
   if(n){
    if(abs(dot(X,T))>.999)X=abs(T[1])>.8?[0,0,1]:[0,1,0]
    Y=norm(cross(T,X));X=cross(Y,T)
   }
   let j=pos.length/16
   for(let k=0;k<step;k++){
    let u=k/(step-1),v=TAU*u,cc=cos(v),ss=sin(v)
    pos.push(a[0],a[1],a[2],a[3],T[0],T[1],T[2],axial,
     n?X[0]*cc+Y[0]*ss:0,n?X[1]*cc+Y[1]*ss:0,n?X[2]*cc+Y[2]*ss:0,u,kind,seed,a[4],a[5])
    if(i&&k)idx.push(j-step-1,j-step,j,j-step-1,j,j-1)
    j++
   }
  }
  if(pos.length>590000)flush()
 }
 const points=[23.87,10.1,22.5,10.8,21.96,9.7,20.67,9.46,23.89,9.28].map((r,i)=>{
  const a=TAU*i/10-.171+(i===2?.04:i===6?-.123:0)
  return [r*sin(a),r*cos(a)]
 })
 const profile=[[-130,32,22,2,6],[-105,32,23,1,4],[-75,31,21,1,2],[-68,34,24,0,1],[-63,34,24,0,1],[-57,31,21,-1,2],[-47,35,22,0,1],[-30,38,23,0,0],[-6,40,24,1,0],[20,39,22,0,1],[37,36,20,-1,1],[48,31,17,-1,0],[56,22,12,-2,1],[60,12,7,-2,1],[62.5,1,1,-1,1]]
 function at(path,t){
  let i=1
  while(i<path.length-1&&path[i][0]<t)i++
  let a=path[max(i-2,0)],b=path[i-1],c=path[i],d=path[min(path.length-1,i+1)]
  let dt=c[0]-b[0],q=sat((t-b[0])/dt)
  return b.map((v,k)=>mix(v,c[k],smooth(q))+dt*q*(1-q)*((1-q)*(c[k]-a[k])/(c[0]-a[0])-q*(d[k]-v)/(d[0]-b[0])))
 }
 function surface(a,Y,pad,thumb){
  let y=Y+63.88
  if(thumb){
   let t=sat((y-6)/65),w=12.9*(.94+.34*cos(PI*t))*(1-.88*sm(.82,1,t))
   return [21.46+21*t+6.5*sin(PI*.79*t)+(w+pad)*sin(a),Y,(w+pad)*cos(a)-28.-2*t]
  }
  let [,w,d,x,z]=at(profile,Y)
  let r=.29*sin(a*7+y*.064)+.32*cos(3*a+.208*y)+.126*sin(a*8-y*.116)
  if(y<1)r+=.41*sin(21*a)
  return [x-2.54+(w+r+pad)*sin(a),Y,(d+.8*r+pad)*cos(a)-23-z-.22*sin(2*a)]
 }
 function lifted(p,h){
  let a=Math.asin((p[0]+2.54)/41)
  return [p[0],p[1],surface(a,p[1],h,false)[2]]
 }
 const pin=lifted(points[6],3.415)
 function fuzz(p,kind,seed,axis){
  let [x,y,z,r,s,b]=p,dx=rag(),dy=rag(),dz=.16+rand(),h=.35+1.14*rand()**3
  let f=.017+.022*rand(),arc=.15+.54*rand(),l=rag(),m=rag()
  let path=[]
  for(let j=0;j<5;j++){
   let t=j/4,a=t*t*arc,w=r*.87
   path.push([x+w*axis[0]+h*t*dx+l*a,y+h*t*dy+m*a,z+w*axis[2]+h*t*dz-.67*a,f*(1-.91*t*t),s,b])
  }
  strand(path,kind,seed)
 }
 // A continuous strand makes each row. The crest is buried beneath the next
 // two legs while the loop in front catches the window light.
 const pat=[[-.50,-.43,.08],[-.289,-.344,.52],[-.222,.031,.98],[-.289,.38,.98],[-.32,.6,.32],[-.185,.806,.04],[0,.877,-.09],[.228,.772,.084],[.342,.54,.36],[.235,.302,.83],[.224,-.018,1.04],[.318,-.378,.58]]
 function knit(thumb){
  let n=thumb?17:44,h=thumb?5.:61.,lo=thumb?-58:-111,step=3.35,end=thumb?6:15
  for(let y=lo;y<h+.5;y+=step){
   let path=[],seed=rand()
   for(let j=-end;j<=end;j++){
    let off=.102*rag()+.11*cos(.067*y+3.35*j),Y=y+.344*rag()+.293*sin(TAU*j*3/n+y*.173)
    for(let k=0;k<pat.length;k++){
     let [x,d,w]=pat[k],a=TAU*(j+x+off)/n
     let p=surface(a,min(h,Y+d*step),.15+w*1.52+.08*rag(),thumb)
     let land=5.34+p[1]*.016+.008*p[0]+.143*sin(.43*p[0]+.2*Y)+.13*seed
     let v=[...p,step*.355*(1+.041*rag()),land,0]
     path.push(v)
     if(w>.5&&rand()<(small?.32:.69))fuzz(v,WARP,seed,[sin(a),0,cos(a)])
    }
   }
   strand(path,WARP,seed,small?5:7)
  }
  // Shadowed lining through the holes of the knit.
  let last
  for(let d=lo;d<h+2;d+=2){
   let y=min(h,d),row=[],m=thumb?17:41
   for(let j=0;j<m;j++){
    let a=4.1*(j/(m-1)-.5),p=surface(a,y,-.32,thumb)
    row.push(pos.length/16)
    pos.push(...p,0,0,1,0,y,sin(a),0,cos(a),j/m,-1,.49,5.3+.016*y,0)
    if(j&&last)idx.push(last[j-1],last[j],row[j],last[j-1],row[j],row[j-1])
   }
   last=row
  }
  flush()
 }
 knit(false);knit(true)
 const glove=partition()
 // Staggered hand-worked satin. Each stitch has its own draw-up time.
 for(let i=0;i<5;i++){
  const u=(i*2+6)%10,p=points[u]
  for(let side of [-1,1]){
   let edge=points[mod(u+side,10)]
   for(let j=0;j<17;j++){
    let t=(j+.28+.159*rag())/16.38,w=1-t
    let a=lerpVec(p,edge,t),c=add(mul(p,w*.955),[.26*rag(),.26*rag()])
    let seed=rand(),path=[],landing=5.46+i*.497+.421*(side<0?1-t:t)+.064*seed
    for(let k=0;k<=13;k++){
     let f=k/13,h=lerpVec(a,c,f)
     let q=lifted(h,3.19+(.38+t*.572)*sin(f*PI)+.46*f+.54*t+.129*rag())
     let v=[...q,(.732+.086*rag())*(.75+.25*sm(0,.13,t)),landing+.188*f,f]
     path.push(v)
     if(rand()<.295)fuzz(v,SATIN,seed,[0,0,1])
    }
    // Both ends enter the wool. Sink two further knots under the lining to
    // avoid leaving a cut surface when the midpoint first arches into view.
    for(let end of [0,1]){
     let q=path[end?path.length-1:0]
     for(let i=1;i<=2;i++){
      let p=[q[0],q[1],q[2]-(i===1?.86:3.92),q[3]*(1.-.14*i),q[4],q[5]]
      if(end)path.push(p);else path.unshift(p)
     }
    }
    strand(path,SATIN,seed,small?6:8)
   }
  }
 }
 // Three-ply twisted edging. The first binding shares its position with the track.
 for(let k=0;k<3;k++){
  let path=[],seed=rand()
  for(let i=0;i<10;i++){
   let j=(6+i)%10,p=points[j],q=points[(j+1)%10]
   for(let n=0;n<=(i===9?46:45);n++){
    let t=n/46,h=lerpVec(p,q,t),a=TAU*((i+t)*4.8+k/3)
    let u=add(h,[.49*cos(a),.33*cos(a)])
    let v=[...lifted(u,3.41+.49*sin(a)),.58+.021*rag(),5.17+.253*(i+t),t]
    if(rand()<.17)fuzz(v,GIMP,seed,[0,0,1])
    path.push(v)
   }
  }
  strand(path,GIMP,seed,small?6:8)
 }
 const gold=partition()
 // The last tracks split and wrap round each other. Outer wefts pass
 // overhead and run into the very same stitch at the bottom of the patch.
 function track(y){
  let l=sm(-69,pin[1],y),k=y+194
  return [mix(4.1*sin(.065*k-.81)+2.7*sin(.039*k-.95),pin[0],l),y,mix(2.8+.82*cos(.093*k),pin[2],l)]
 }
 function rail(y,s){
  let p=track(y),k=sm(-162,-110,y),fall=1-sm(-72,pin[1],y)
  let a=.66*k*sin((y+119)*.094)+.76*k*sm(-95,-48,y)
  return [p[0]+2.75*s*fall*cos(a),y,p[2]+s*2.75*fall*sin(a)]
 }
 for(let side of [-1,1]){
  for(let j=0;j<(small?22:37);j++){
   let seed=rand(),path=[],a=TAU*rand(),b=rag(),r=rand(),weight=j<3?.202:j<8?.084:.013+.020*rand()
   let m=j<3?439:281
   for(let i=0;i<=m;i++){
    let y=mix(j<3?-220:-172,pin[1],i/m),k=sm(-166,-119,y)
    let [x,,z]=rail(y,side)
    let d=j<3?.158:j<8?.29:.27+1.33*r*r*(.52+.5*sin(.365*y+a))
    let phase=(j<3?TAU*j/3:a)+k*(.014*y+.09*b*sin(.5*y+a))+(y+158)*.695
    let height=(j<3?.03:.25)*sin(.39*y+a)*k
    path.push([x+d*k*cos(phase),y,z+k*d*sin(phase)+height,weight*(j<3?1.47-.47*k:k),0,j<3?1:0])
   }
   strand(path,j<3?RAIL:BRASS,seed,j<3?8:0)
  }
 }
 const spine=partition()
 let groups=small?22:32
 for(let i=0;i<groups;i++){
  let red=i%3===0||rand()<.34,origin=TAU*rand(),r=i<8?8.4+3.8*rand():13+31*rand()**1.23
  let spin=(.023+rand()*.059)*(i%3===0?-1:1),bend=rag(),tempo=rag()*.44
  let gauge=.22+rand()**2*1.78,y0=-164+rand()*32
  let tail=small?10:17
  for(let b=0;b<tail;b++){
   let a=(b<3?b/3:rand())*TAU,seed=rand(),w=(b<3?.47:b<6?.14:.01+.036*rand())*gauge
   let path=[],loose=rand()**2,phase=TAU*rand(),jitter=rag()*.41
   const steps=small?113:177
   for(let j=0;j<=steps;j++){
    let y=mix(y0,pin[1],j/steps),k=sm(y0,y0+28,y),rate=sm(-86,pin[1],y)
    let [x,,z]=track(y)
    let weave=origin+spin*(y+90)+bend*sin(.117*y+origin)
    let wide=r*(1.+.124*sin(.172*y+origin))*(1.-.976*rate)
    let turns=a+y*.438+jitter*(b<3?0:1)*sin(.387*y+phase),swirl=gauge*(b<3?.39:b<6?.72:.68+loose*(1.6+1.3*sin(.246*y+phase)))
    swirl*=1.-.959*rate
    let dx=cos(weave)*wide+swirl*cos(turns),dz=sin(weave)*wide+swirl*sin(turns)
    path.push([x+dx,y,z+dz+(1-rate)*4,w*k*(1-rate*.934),tempo,r])
   }
   strand(path,red?WINE:BRASS,seed)
  }
 }
 const vault=partition()
 const steel=geom()
 for(let y=-217;y< -139;y+=2.46){
  let [x,,z]=track(y),t=1-sm(-164,-138,y)
  steel.box(x,y,z-1,9.1,.758*t,.478*t,0x3c3531,.21)
  for(let side of [-1,1]){
   let d=x+2.75*side
   steel.box(d,y,z-.704,1.41,.80*t,.14*t,0x494647,.82)
   for(let b of [-1,1])steel.box(d+b*.53,y,z-.56,.22,.246*t,.25*t,0x958780,.79)
  }
 }
 for(let y=-216;y< -138;y+=1)for(let s of [-1,1]){
  let [x,,z]=rail(y,s),t=1-sm(-165,-138,y)
  steel.box(x,y,z-.45,.198*t,1.19,.61*t,0x736664,.92)
 }
 const ties=steel.finish()
 const shared=`
 uniform float T,aspect,zoom,focus,clipDist,pull,glimpse;
 uniform vec2 size;
 uniform vec3 eye,X,Y,F;
 const vec3 amber=vec3(1.,.639,.292),mist=vec3(.112,.158,.22);
 const vec3 L=vec3(.7405,.301,.601),R=vec3(-.846,.456,.277);
 float sq(float a){return a*a;}
 float hash(float x){return fract(sin(x*8.735)*4783.321);}
 vec4 projection(vec3 p){
  vec3 a=p-eye;float d=dot(a,F);
  return vec4(dot(a,X)/(zoom*aspect),dot(a,Y)/zoom,d*1.000004-2.*clipDist,d);
 }
 vec3 track(float y){
  float l=smoothstep(-69.,${pin[1].toFixed(6)},y),k=y+194.;
  return vec3(mix(4.1*sin(.065*k-.81)+2.7*sin(.039*k-.95),${pin[0].toFixed(6)},l),y,mix(2.8+.82*cos(.093*k),${pin[2].toFixed(6)},l));
 }
 vec3 atmosphere(vec3 color,float d){
  float f=exp(-max(d-5.,0.)*(.035-.0343*pull));
  return mix(mist*(.56+.17*pull),color,f);
 }`
 const clothV=shared+`
 layout(location=0)in vec4 base;
 layout(location=1)in vec4 tangent;
 layout(location=2)in vec4 radial;
 layout(location=3)in vec4 style;
 out vec3 P,N,A;
 out vec4 fibre;
 out vec4 state;
 void main(){
  float type=style.x,b=style.y,v=style.w,lag=T-style.z,w=base.w;
  vec3 p=base.xyz,n=radial.xyz,axis=tangent.xyz;
  bool foil=dot(n,n)<.2;
  float gleam=0.;
  if(type<.5){
   float loose=1.-smoothstep(-.81,.08,lag);
   float s=.46*p.x+.18*p.y+2.96*T+3.*b;
   p+=loose*vec3(1.97*cos(s),1.79*sin(s)-1.,-8.+5.96*cos(.26*p.x+2.*b+3.*T));
   gleam=.67*exp(-15.*sq(lag+.105));
  }else if(type<2.5){
   float loose=1.-smoothstep(-.64,-.12,lag);
   float arch=exp(-17.*sq(lag+.12));
   float dock=type<1.5?1.:smoothstep(.41,4.65,length(p.xy-vec2(${pin[0].toFixed(6)},${pin[1].toFixed(6)})));
   float arc=type<1.5?max(0.,sin(3.14159*v)):dock;
   p.z-=loose*(9.+4.*b);
   p.z+=arch*(.26*dock+arc*(type<1.5?5.1+3.5*b:2.6))-.52*(1.-dock);
   p.xy+=arch*arc*vec2(1.81-.079*p.x,1.7+1.24*b-.089*p.y);
   gleam=exp(-29.*sq(lag+.063));
  }else if(type<4.5&&v>1.2){
   vec3 center=track(p.y);
   float gather=smoothstep(-86.,-19.,p.y),twist=(T-2.81)*style.z;
   float s=sin(twist),c=cos(twist);
   mat2 turn=mat2(c,s,-s,c);
   p.xz=center.xz+vec2(0.,4.*(1.-gather))+turn*(p.xz-center.xz-vec2(0.,4.*(1.-gather)));
   axis.xz=turn*axis.xz;
   float age=T-(5.41+.021*(p.y+20.));
   float collapse=smoothstep(-.59,.02,age);
   p.xz=mix(p.xz,center.xz,collapse);
   w*=1.-collapse;
   gleam=exp(-28.*sq(age+.21));
  }else{
   w*=1.-smoothstep(5.11+.023*(p.y+20.),5.56+.023*(p.y+20.),T);
  }
  // Carry the folded hand up out of the deep haze before landing. At the
  // first cloth draw the whole silhouette still lies beneath the frustum.
  if(type<2.5)p.z-=245.*pow(1.-smoothstep(3.39,4.67,T),3.);
  vec3 V=eye-p;
  float d=dot(-V,F),px=max(.00001,d*2.*zoom/size.y);
  if(foil){
   n=normalize(cross(axis,V)+vec3(1.e-7,0.,0.))*(2.*radial.w-1.);
   p+=n*max(.40*px,w);
  }else p+=w*n;
  gl_Position=projection(p);
  P=p;N=n;A=axis;
  fibre=vec4(tangent.w,radial.w,w,foil?1.:0.);
  state=vec4(type,b,gleam,foil?min(w/(px*.40),1.):1.);
 }`
 // With the light raking across the fabric, the knot throws a real moving
 // shadow onto the stitches under it. A shear preserves the UVs of the glove.
 const shadowShift=`vec2 shadowXY(vec3 p){return (p.xy-p.z*(L.xy/L.z))/vec2(71.,84.);}`
 const shadowP=program(clothV.replace('void main()',shadowShift+'void main()').replace('gl_Position=projection(p);','gl_Position=vec4(shadowXY(p),-p.z/65.,1.);'),`
 out vec4 frag;
 void main(){frag=vec4(1.);}`,'Filament shadow')
 const yarn=program(clothV,shared+shadowShift+`
 uniform sampler2D wool,occlusion,iron;
 in vec3 N,P,A;
 in vec4 fibre,state;
 out vec4 frag;
 float shade(vec3 p,float nx){
  vec2 st=.5+.5*shadowXY(p);
  float oc=0.;
  for(int n=0;n<6;n++){
   float a=float(n)*2.4,r=.00053+.000308*float(n);
   float d=130.*(.5-texture(occlusion,st+r*vec2(sin(a),cos(a))).r);
   oc+=smoothstep(.097+.18*(1.-nx),.46,d-p.z);
  }
  return 1.-.133*oc;
 }
 void main(){
  vec3 V=normalize(eye-P),axis=normalize(A),n=normalize(N);
  float type=state.x,b=state.y,hot=state.z,rad=fibre.z;
  float d=dot(P-eye,F);
  float u=fibre.x,s=fibre.y;
  bool yarnGold=(type>.5&&type<2.5)||type>3.5;
  bool longThread=type>2.5;
  float depth=d;
  if(fibre.w>.5){
   vec3 B=normalize(V-dot(V,axis)*axis);
   float z=sqrt(max(0.,1.-sq(s*2.-1.)));
   n=normalize(N+B*z);
   depth-=rad*z*dot(B,F);
   s=asin(clamp(s*2.-1.,-.999,.999))*.15916;
  }
  gl_FragDepth=clamp(1.000002-clipDist/max(clipDist,depth),0.,1.);
  float glint=state.w;
  float warp=yarnGold?.203:.121;
  float x=u+(longThread?-T*7.4:0.);
  float q=s+warp*x+.005*sin(4.21*x+23.*b);
  vec2 uv=vec2(.066*x+.871*b,q);
  vec3 fn=texture(wool,uv*vec2(.541,1.)).rgb-.5;
  vec3 kn=texture(wool,uv.yx*vec2(.125,.834)).rgb-.5;
  float hairs=fn.r+.4*fn.b;
  float spin=cos(q*18.85+1.55*kn.g+7.*b);
  float dip=pow(max(-spin,0.),4.);
  float hair=1.+hairs*.76+kn.g*.28-.162*dip;
  vec3 a=normalize(axis-dot(axis,n)*n);
  vec3 across=cross(a,n);
  n=normalize(n+across*(.133*sin(q*18.85)+hairs*.49)+a*.24*fn.g);
  float ndl=max(0.,dot(n,L)),ndv=max(0.,dot(n,V));
  float dark=longThread?1.:shade(P,ndl);
  float key=.14+.86*sqrt(ndl);
  float rim=pow(1.-ndv,3.);
  float silver=pow(max(0.,dot(n,R)),.85);
  float line=dot(a,normalize(L+V));
  float flash=exp(-44.*line*line)*(.45+.55*ndl);
  float reflection=pow(max(0.,dot(n,normalize(L+V))),23.);
  vec3 dye=yarnGold?mix(vec3(.889,.537,.137),vec3(1.,.77,.351),b):mix(vec3(.403,.032,.037),vec3(.713,.068,.061),b);
  if(type<-.5)dye=vec3(.253,.025,.027);
  vec3 color;
  if(!longThread){
   float right=smoothstep(-39.,24.,P.x+13.*cos(.9*T)+.11*P.y);
   float lift=mix(.68,1.,right);
   float fade=exp(-.022*max(0.,abs(P.y)-35.));
   float warmth=1.-.12*right;
   vec3 keyColor=vec3(1.,.88,.691)*(.55+.49*right);
   vec3 fillColor=vec3(.364,.423,.508)*(.74+.33*silver);
   float scarlet=yarnGold?.917:.769;
   color=dye*hair*(fillColor*warmth+dark*key*keyColor)*scarlet;
   color+=(.54*flash+.65*reflection)*(.47+fn.r)*dark*(yarnGold?vec3(.713,.594,.341):vec3(.197,.116,.065));
   color+=rim*(silver*vec3(.083,.108,.135)+dark*amber*.29)*(.68+fn.r);
   color*=fade*lift;
   color+=hot*(yarnGold?vec3(.38,.27,.119):vec3(.25,.014,.006))*(.68+.38*hair);
   if(type<-.5)color*=.79;
   if(yarnGold){
    float x=max(color.r-.679,0.);
    color*=(min(.679,color.r)+.34*(1.-exp(-2.94*x)))/max(.001,color.r);
   }
   color*=mix(.33,1.,smoothstep(4.27,5.67,T));
  }else{
   float rail=type>4.5?1.-smoothstep(-165.,-114.,P.y):0.;
   vec3 steel=texture(iron,vec2(s*1.2,u*.071)).rgb;
   float amberKey=.26+.74*max(0.,dot(n,normalize(vec3(-.4,.74,.21))));
   float light=fract((P.y-T*(24.+39.*b))*.029+31.36*b)-.5;
   float pulse=exp(-114.*light*light);
   float spark=exp(-9200.*light*light);
   float neck=exp(-.048*abs(P.y-eye.y-19.));
   float fuzz=.029/max(.016,rad);
   color=dye*(hair*(.207+.458*ndl+.17*silver)+.317*flash);
   color+=(amber*.31+vec3(.185,.222,.264)*silver)*rim*(.53+hairs);
   color+=dye*amber*(.295*hot+.406*pulse);
   color+=vec3(1.,.79,.56)*spark*(.16+1.012*fuzz);
   color+=amber*reflection*(.72+fn.g);
   if(type>4.5){
    vec3 metal=vec3(.139,.16,.19)*(.49+.89*silver+.59*steel.r);
    float strip=pow(max(0.,dot(n,normalize(vec3(-.41,-.06,.91)))),16.);
    metal+=amber*(.064+1.57*strip+.32*rim)*(.67+steel.r);
    metal+=vec3(.22,.35,.51)*silver;
    color=mix(color,metal,rail);
    color+=amber*(.147+.367*neck)*(1.-.78*rail)*hair;
   }
   color*=.84+neck*.13;
  }
  if(fibre.w>.5&&rad<.06&&!longThread)color+=dye*(.15+.42*max(0.,dot(V,L)))+.083*amber;
  float rnd=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(glint<.995&&glint<rnd)discard;
  frag=vec4(atmosphere(max(vec3(0.),color),d),1.);
 }`,'Three-ply')
 const sleep=program(shared+`
 layout(location=0)in vec3 p;
 layout(location=1)in vec3 n;
 layout(location=2)in vec3 c;
 out vec3 P,N,C;
 void main(){P=p;N=n;C=c;gl_Position=projection(p);}`,shared+`
 in vec3 P,N,C;uniform sampler2D iron;
 out vec4 frag;
 void main(){
  vec3 v=normalize(eye-P),h=normalize(v+L);
  float m=texture(iron,P.xy*vec2(.29,.411)).r;
  float shine=pow(max(0.,dot(N,h)),7.)*(1.+m);
  vec3 c=C*(vec3(.22,.29,.39)+.35*amber*max(dot(N,L),0.))*(.45+m);
  c+=.17*amber*shine;
  frag=vec4(atmosphere(c,dot(P-eye,F)),1.);
 }`,'Rail web')
 const back=program(quadShader,shared+`
 in vec2 uv;out vec4 frag;uniform sampler2D child;
 void main(){
  vec2 q=(uv-.5)*vec2(aspect,1.);
  vec3 ray=normalize(F+(q.x*X+q.y*Y)*2.*zoom);
  float light=smoothstep(-.31,-.097,ray.z);
  vec3 col=mix(vec3(.012,.017,.024),mist*.96,light);
  col+=vec3(.082,.043,.018)*exp(-3.01*length(q-vec2(.16,.16)));
  col+=vec3(.151,.077,.014)*exp(-5.7*length(q-vec2(.01,.08)));
  if(glimpse>.001){
   // The photographed child sits just behind the curved surface of the
   // physical glove. Register on the edges so the two knits share one outline.
   vec2 p=eye.xy-ray.xy*(eye.z+22.)/min(ray.z,-.001);
   vec2 ext=max(p-vec2(49.,103.),vec2(0.));
   p-=ext-ext/(1.+ext*vec2(.024,.025));
   if(p.y< -44.)p.y=-44.-(-44.-p.y)/(1.+.037*(-44.-p.y));
   vec2 u=(vec2(847.,591.)+vec2(4.14,-4.14)*p)/vec2(1192.,894.);
   u=clamp(u,vec2(.003),vec2(.997));
   vec3 girl=textureLod(child,u,2.35-2.35*smoothstep(8.59,9.53,T)).rgb;
   col=mix(col,girl,glimpse);
  }
  frag=vec4(col,1.);
 }`,'Waking up')
 const dust=program(shared+`
 out vec2 uv;
 out vec3 light;
 out float blur;
 void main(){
  float i=float(gl_InstanceID);
  int c=gl_VertexID;
  uv=vec2(c==0||c==3||c==5?-1.:1.,c==0||c==1||c==3?-1.:1.);
  float a=hash(i+.13),b=hash(i+.31),k=hash(i+.67),h=hash(i+5.71);
  float y=-218.+267.*b;
  vec3 p=track(y);
  p.x+=(a-.5)*84.+sin(1.44*T+i)*.73;
  p.z+=30.-mod(k*46.+2.14*T,46.);
  vec3 col=mix(vec3(.7,.83,1.),amber,.47*h);
  float radius=.029+.121*h*h*h*h;
  if(i<2.){
   float v=-160.+T*42.;
   p=track(v)+vec3((i-.5)*4.22,0.,1.1);
   radius=.87;
   col=vec3(2.63,.289,.047)*(1.-smoothstep(.3,1.67,T));
  }else if(i<274.){
   p=vec3((a-.5)*144.,(b-.5)*127.,k*87.+3.);
   p.xy+=vec2(.82*sin(T+i),-1.9*T);
   col*=smoothstep(4.81,6.77,T)*.69;
   radius*=1.32;
  }else if(i<361.){
   float s=i<317.?1.:-1.;
   p=track(-204.+mod(i,44.)*3.6)+vec3(s*(.78*a+4.8),0.,.27+1.9*b);
   col=amber*(.98+1.22*k)*(1.-smoothstep(1.,3.14,T));
   radius=.174;
  }else if(i<998.){
   float q=T*(1.9+k)+i*1.47+.056*y;
   p=track(y)+vec3(sin(q)*(.74+5.*a),0.,4.+cos(q)*(1.76+5.*a));
   col=amber*(.34+k)*(1.-smoothstep(4.68,5.69,T))*smoothstep(-174.,-146.,y);
   radius=.018+.039*h;
  }
  gl_Position=projection(p);
  float d=gl_Position.w;
  float f=smoothstep(.8,4.2,d)*exp(-(.026-.019*pull)*max(0.,d-12.));
  float r=radius/(2.*zoom*max(1.,d));
  blur=clamp(.009*abs(1.-focus/max(1.,d)),.00034,.029);
  float v=max(r,blur);
  light=col*min(1.,r/(v*.44))*f;
  blur=clamp(blur/(r+.0001),.0,1.);
  gl_Position.xy+=uv*vec2(1./aspect,1.)*3.1*v*d;
 }`,`
 in vec2 uv;
 in vec3 light;
 in float blur;
 out vec4 frag;
 void main(){
  float r=length(uv);
  float disc=(1.-smoothstep(.523,.698,r))*(.65+.31*r);
  float spark=.905*exp(-25.*r*r)+.14*exp(-3.3*r);
  frag=vec4(light*mix(spark,.39*disc,blur),1.);
 }`,'Motes in the sun')
 const lens=program(quadShader,shared+`
 in vec2 uv;out vec4 frag;
 uniform sampler2D imageMap,distanceMap;
 float z(vec2 p){return clipDist/max(.000001,1.000002-texture(distanceMap,p).r);}
 float grain(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
 void main(){
  vec2 q=(uv-.5)*vec2(aspect,1.);
  float off=length(q);
  float d=z(uv);
  float farField=smoothstep(420.,530.,d);
  float rack=smoothstep(8.67,9.47,T);
  float aperture=mix(.011,.019,pull);
  float blur=abs(1.-focus/d)*aperture;
  if(glimpse>.5)blur=mix(blur,.012*(1.-rack),farField);
  blur=clamp(blur,.78/size.y,.023);
  float n=grain(gl_FragCoord.xy);
  vec2 wp=vec2(sin(n*6.283),cos(n*6.283));
  vec3 c=texture(imageMap,uv).rgb;
  vec3 acc=vec3(0.);
  float w=0.;
  float nearMute=0.;
  for(int j=0;j<${small?10:16};j++){
   float a=(float(j)+.31+.38*n)/${small?'10.':'16.'};
   wp=mat2(-.7374,.6755,-.6755,-.7374)*wp;
   vec2 u=uv+wp*sqrt(a)*blur*vec2(1./aspect,1.);
   vec3 rgb=texture(imageMap,u).rgb;
   float dd=z(u);
   float k=1.+1.87*pow(max(rgb.r,rgb.g),3.);
   k*=.115+.885*smoothstep(.51,.86,dd/d);
   nearMute+=smoothstep(.12,1.78,d-dd)*smoothstep(.42,.88,dd/d);
   acc+=rgb*k;
   w+=k;
  }
  c=mix(c,acc/w,mix(.337,.983,smoothstep(.0003,.0043,blur))*(1.-farField*rack*.976));
  c*=1.-.39*nearMute/${small?'10.':'16.'};
  vec3 ray=normalize(F+2.*zoom*(X*q.x+Y*q.y));
  float l=clamp(dot(ray,L),0.,1.);
  float dust=mix(.113,.037,pull)*pow(l,2.);
  c+=amber*dust;
  vec2 lamp=q-vec2(.138*sin(T*1.68),.119-.043*sin(.637*T));
  float star=length(lamp);
  float point=exp(-8.*star)+.049*exp(-146.*abs(lamp.y)-1.48*abs(lamp.x));
  float beam=exp(-2.6*star);
  c+=amber*(point*.48+.29*beam)*(1.-smoothstep(3.97,5.06,T))*smoothstep(5.,29.,d);
  c+=amber*exp(-2.67*length(q-vec2(.43,.28)))*.132*smoothstep(4.0,5.9,T);
  frag=vec4(c,1.);
 }`,'Pull focus')
 // A small tile of anisotropic noise lays down finer fibres on each ply.
 const N=256,pixels=new Uint8Array(N*N*4)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let f=4*(i+j*N)
  for(let k=0;k<4;k++)pixels[f+k]=floor(rand()*256)
 }
 const wool=gl.createTexture(),target=gl.TEXTURE_2D
 gl.bindTexture(target,wool);gl.texImage2D(target,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.generateMipmap(target)
 const shadow=fb(small?768:1152,small?768:1152)
 let negative
 // Hero shot. The axis of travel is preserved until the camera cranes up and
 // the thread of a disappearing railway becomes the bottom tip of a star.
 const dolly=[
  // time, y, height, look ahead, elevation at aim, roll, tangent, lateral, focus
  [0,-202,4.46,19,1.13,.009,.416,.58,18.3],
  [1.14,-167,3.39,16.3,.71,-.058,.457,-.11,14.5],
  [2.37,-119,4.04,16.4,1.11,.144,.507,-.342,15.2],
  [3.21,-85.4,4.79,16.,2.14,-.22,.55,.06,16.5],
  [4.28,-48.6,4.2,15.,.17,.143,.526,-.313,15.32],
  [4.95,-33.2,4.83,13.,.04,.204,.452,.13,13.96],
  [5.61,-25.5,8.53,11.3,1.13,.091,.423,3.6,14.12],
  [6.21,-20.9,16.49,11.87,2.,-.14,.437,7.8,19.06],
  [7.13,-17.81,35.5,12.8,1.36,-.186,.423,6.1,38.2],
  [7.98,-12.62,59.5,12.09,.45,-.091,.426,.74,61.1],
  [8.64,-9.14,88.7,11.93,.39,-.048,.417,.12,89.3],
  [9.28,-7.35,116.3,11.09,.15,.006,.421,0,116.88],
  [10,-.3,128.1,10.31,.15,.024,.423,0,128.72]
 ]
 return (time,aspect,g={})=>{
  let T=hold(time,0,10)
  let [,y,height,look,elev,roll,zoom,offset,focus]=at(dolly,T)
  let up=sm(4.51,7.1,T),pull=sm(3.94,6.33,T),glimpse=sm(7.23,8.56,T)
  let a=track(y),b=track(y+look),end=sm(8.03,10.19,T)
  let portrait=1-sm(.61,1.72,aspect)
  let shift=-(35.1-8.8*portrait)*end
  let eye=[mix(a[0],-.81,up)+offset+shift,y+end*(11.2+5.4*portrait),a[2]+height]
  // Drift above the braid as the open twist closes around the rail.
  let rise=2.5*sm(3.88,4.49,T)*(1-sm(4.72,5.48,T))
  eye[0]+=rise;eye[2]+=rise
  let aim=[mix(b[0],.07,up)+shift,eye[1]+look,b[2]+elev]
  let F=norm(sub(aim,eye)),X=norm(cross(F,[0,up,1-up])),Y=cross(X,F)
  X=add(mul(X,cos(roll)),mul(Y,sin(roll)));Y=cross(X,F)
  zoom*=mix(max(1,.48/aspect),max(1,mix(.873,1.02,end)/aspect),sm(4.22,7.9,T))
  focus*=1.+.189*sm(8.91,9.57,T)
  let u={T,eye,F,X,Y,aspect,zoom,focus,size:[W,H],pull,glimpse,clipDist:.071+.12*pull}
  let texs={iron:maps.metal,occlusion:shadow.d,wool}
  if(!negative||negative.w!==W||negative.h!==H){
   if(negative)negative.free()
   negative=fb(W,H);negative.w=W;negative.h=H
  }
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true)
  if(T>3.48){
   shadow.bind();gl.clear(gl.DEPTH_BUFFER_BIT)
   shadowP(u)
   glove();gold()
  }
  negative.bind();gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.disable(gl.DEPTH_TEST);back(u,{child:maps.child||maps.star});full()
  gl.enable(gl.DEPTH_TEST)
  if(T<2.64){sleep(u,texs);ties()}
  yarn(u,texs)
  if(T<5.71){spine();vault()}
  if(T>3.48){gold();glove()}
  gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE)
  dust(u);gl.bindVertexArray(null);gl.drawArraysInstanced(gl.TRIANGLES,0,6,small?1577:2762)
  gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);gl.depthMask(true)
  gl.disable(gl.DEPTH_TEST)
  scene.bind();lens(u,{imageMap:negative.t,distanceMap:negative.d});full()
  g.halation=.35+.219*(1-pull)
  g.edge=.525
  g.stretch=.012*sm(.16,1.94,T)*(1-sm(3.71,4.83,T))
 }
}

