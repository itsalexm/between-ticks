function makeClockwork(){
 const gold=0xe8b065,polish=0xffdd91,brass=0xa97749,blue=0x293e49,iron=0x43535a,silver=0xe6dfc7,black=0x171d24,ruby=0xe32e13
 let v=[],idx=[],pivot=[0,0,0,0]
 function group(x=0,y=0,r=0,ph=0){pivot=[x,y,r,ph]}
 function q(a,b,c,d,col,e=0){
  let n=norm(cross(sub(b,a),sub(d,a))),id=v.length/14,rgb=hex(col)
  for(let p of [a,b,c,d])v.push(...p,...n,...rgb,e,...pivot)
  idx.push(id,id+1,id+2,id,id+2,id+3)
 }
 function save(){let m=mesh(v,[3,3,4,4],idx);v=[];idx=[];group();return m}
 function bar(x,y,z,w,h,l,c,a=0,e=0){
  let P=(u,t,k)=>[x+.5*(w*u*cos(a)-h*t*sin(a)),y+.5*(w*u*sin(a)+h*t*cos(a)),z+l*k*.5]
  let A=P(-1,-1,1),B=P(1,-1,1),C=P(1,1,1),D=P(-1,1,1),E=P(-1,-1,-1),F=P(1,-1,-1),G=P(1,1,-1),H=P(-1,1,-1)
  q(A,B,C,D,c,e);q(E,A,D,H,c,e);q(B,F,G,C,c,e);q(D,C,G,H,c,e);q(E,F,B,A,c,e);q(F,E,H,G,c,e)
 }
 function ring(x,y,z,r,w,h,col,n=64,e=0,arc=TAU){
  let b=Math.min(.22*w,.4*h)
  for(let i=0;i<n;i++){
   let a=i*arc/n,d=(i+1)*arc/n
   function strip(j,k,l,m,c){
    const p=(r,z0,t)=>[x+cos(t)*r,y+sin(t)*r,z+z0]
    q(p(j,k,a),p(j,k,d),p(l,m,d),p(l,m,a),c,e)
   }
   strip(r,-h,r,-b,col);strip(r,-b,r-b,0,col);strip(r-b,0,r-w,0,col)
   if(r>w)strip(r-w,0,r-w,-h,col)
  }
 }
 function spoke(x,y,z,a,r,len,w,depth,c,e=0){
   bar(x+r*cos(a),y+r*sin(a),z,len,w,depth,c,a,e)
 }
 function gear(x,y,z,r,n,rate,c,phase=0,cheap=false){
   group(x,y,rate,phase)
   ring(x,y,z,r*.975,.154*r,.135*r,c,n)
   for(let i=0;i<n;i++)spoke(x,y,z-.061*r,TAU*i/n,.992*r,.123*r,2.87*r/n,.108*r,c)
   ring(x,y,z+.023*r,r*.248,r*.248,.17*r,brass,cheap?8:24)
   for(let i=0;i<6;i++)spoke(x,y,z-.062*r,TAU*i/6,.5*r,.74*r,r*.111,.096*r,c)
   if(!cheap){
    ring(x,y,z+.002*r,.864*r,.028*r,.03*r,polish,n)
    ring(x,y,z+.076*r,.161*r,.161*r,.11*r,blue,20)
    ring(x,y,z+.099*r,.105*r,.105*r,.06*r,gold,20)
    bar(x,y,z+.1*r,.133*r,.018*r,.006*r,black)
    ring(x,y,z-.133*r,.21*r,.21*r,.65,iron,16)
   }
 }
 function hand(rate,phase,length,width,c,z){
  group(0,0,rate,phase)
  bar(0,length*.41,z,width,length*.94,.05,c)
  bar(0,length*.4,z+.03,width*.337,length*.82,.017,polish,0,.26)
  bar(0,length*.88,z,width*.961,width*.961,.05,c,PI*.25)
  bar(0,length*.944,z,width*.4,length*.133,.04,c)
 }
 // The central movement
 ring(0,0,-.55,3.53,3.53,.21,black,96)
 for(let p of [[3.69,.26,-.09,brass],[3.54,.08,.035,polish],[3.462,1.12,.01,blue],[3.398,.02,.042,gold],[3.079,.028,.028,brass],[2.591,.194,.064,gold],[2.49,.036,.071,black],[2.378,.073,-.02,brass]])ring(0,0,p[2],p[0],p[1],.185,p[3],small?88:152)
 for(let i=0;i<120;i++){
  const a=TAU*i/120
  if(i%10===0){
   spoke(0,0,.104,a,2.955,.668,.122,.119,polish)
   spoke(0,0,.17,a,2.955,.516,.042,.02,silver,.37)
   ring(3.59*cos(a),3.59*sin(a),-.044,.047,.047,.07,iron,12)
  }else spoke(0,0,.037,a,i%2?3.275:3.225,i%2?.111:.195,i%2?.015:.034,.045,i%2?brass:silver,.08)
 }
 gear(-.75,-.62,-.136,1.06,44,.18,gold)
 gear(.89,-.62,-.136,.578,24,-.33,brass,PI/24)
 gear(.172,.829,-.136,.65,27,-.2933,polish)
 gear(-1.342,1.033,-.356,.971,38,-.132,brass)
 gear(1.374,1.081,-.36,.972,38,.16,iron)
 gear(1.386,-1.135,-.389,1.02,44,-.12,gold)
 gear(-.28,-1.619,-.42,.749,32,.247,iron)
 gear(-1.795,.38,-.018,.447,18,-.44,gold)
 gear(.004,-.006,.046,.478,23,-.215,brass)
 hand(-.00088,1.18,2.108,.159,gold,.221)
 hand(-.006,-1,2.853,.104,silver,.305)
 group(0,0,100)
 bar(0,1.117,.41,.039,4.332,.051,ruby,0,.34)
 ring(0,-.837,.457,.181,.079,.087,ruby,28,.17)
 bar(0,3.21,.439,.051,.184,.031,polish,0,.77)
 group()
 ring(0,0,.514,.219,.219,.44,gold,40)
 ring(0,0,.575,.142,.142,.102,black,36)
 ring(0,0,.614,.088,.088,.084,ruby,32,.32)
 const face=save()
 // High nave. Each bay is repeated along the direction of travel.
 for(let s of [-1,1]){
  for(let k=0;k<5;k++){
   bar(s*(5.18+k*.382),.5,0,.267,14,.55,k%2?gold:iron)
   bar(s*(5.18+k*.382),1.27,.286,.026,12,.028,polish,0,.56)
  }
  for(let k=0;k<4;k++)bar(s*5.85,-5.62+k*.221,0,1.93,.178,1.288-k*.16,k%2?blue:brass)
  gear(s*5.16,.276,.655,1.989,28,s*.151,gold,0,true)
  group()
 }
 for(let k=0;k<3;k++)ring(0,2.184,.06,5.39+k*.371,k?.091:.238,.293,k===1?polish:brass,30,k===1?.25:0,PI)
 bar(0,-6.132,0,18,.111,6.1,iron)
 const hall=save()
 group(0,5.8,101)
 for(let x of [-.095,0,.095])bar(x,1.16,0,.054,9.406,.108,x===0?iron:gold)
 ring(0,-3.63,.182,1.002,1.002,.321,brass,40)
 ring(0,-3.63,.239,.923,.084,.071,polish,40)
 ring(0,-3.63,.313,.759,.759,.18,gold,40)
 ring(0,-3.63,.351,.638,.638,.099,brass,40)
 ring(0,-3.63,.402,.123,.123,.117,silver,20)
 const pend=save()
 ring(0,0,0,3.51,.31,.422,gold,32)
 ring(0,0,.077,3.2,.528,.23,blue,32)
 for(let j=0;j<12;j++)spoke(0,0,.128,TAU*j/12,2.935,.564,.164,.145,polish,.46)
 gear(0,0,0,2.48,20,.08,brass,0,true)
 hand(-.09,.8,2.62,.147,silver,.17)
 hand(-.731,-.6,2.135,.134,ruby,.282)
 const clocks=save()


 const common=`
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
 `
 const draw=program(common+`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 nor;
 layout(location=2) in vec4 col;
 layout(location=3) in vec4 pivot;
 out vec3 N,P,orig;
 out vec4 tint;
 out float heat;
 void main(){
  float id=float(gl_InstanceID);
  vec3 p=pos,n=nor;
  float a=pivot.z*sec+pivot.w;
  if(pivot.z>99.5)a=-dial;
  if(pivot.z>100.5)a=.58*sin((t*.918+.03*sec)*2.39+id*1.737);
  if(mode>2.5)a+=id*1.782;
  mat2 spin=rot(a);
  p.xy=pivot.xy+spin*(p.xy-pivot.xy);n.xy=spin*n.xy;
  if(mode>.5&&mode<2.5){
   p.z+=id*6.1+(mode>1.5?4.:1.5);
  }
  if(mode>2.5){
    mat2 tilt=rot((rnd(id+19.)-.5)*2.71+sin(t*.613+id)*.7);
    p.xz=tilt*p.xz;n.xz=tilt*n.xz;
    mat2 tilt2=rot((rnd(id+4.)-.5)*1.39+cos(t*.419+id)*.45);
    p.yz=tilt2*p.yz;n.yz=tilt2*n.yz;
    p*=.161+.472*sq(rnd(id+25.));
    p+=galaxy(id);
  }
  heat=0.;
  if(t>29.75){
    float k=mod(floor(float(gl_VertexID)*.25)+id*19.41,7102.);
    float seed=rnd(k+2.1);
    float u=max(0.,(t-29.76-seed*.74));
    vec3 ax=vec3(cos(k*1.65),sin(k*1.65),rnd(k+38.)*2.-1.);
    float b=1.-exp(-u*3.);
    float v=mode<.5?1.:.37;
    vec3 center=mode<.5?vec3(0.):galaxy(id);
    p=mix(p,center+ax*.35,b);
    p+=ax*u*(.33+7.7*seed+.33*u)*v;
    p.xy=rot(u*.779)*p.xy;
    p*=1.+u*(.52+seed*1.37);
    n.yx=rot(u*(k*.037))*n.yx;
    heat=b*(.36+seed);
  }
  N=n;P=p;orig=pos;tint=col;
  gl_Position=project(p);
 }`,common+`
 in vec3 N,P,orig;
 in vec4 tint;
 in float heat;
 out vec4 frag;
 uniform sampler2D alloy,stone;
 vec3 stripLight(vec3 r,vec3 l,float size,vec3 c){
   float w=max(0.,dot(r,l));
   return c*(pow(w,size)+.13*pow(w,size*.08));
 }
 float shadeHand(vec2 p,float phase,float len,float width){
   p=rot(phase)*p;
   p.y-=clamp(p.y,0.,len);
   return 1.-smoothstep(width,width+.077,length(p));
 }
 void main(){
  vec3 E=normalize(eye-P);
  vec3 L=normalize(vec3(-3.+2.*sin(t*.49),4.65,3.3)-P*vec3(.18,.28,.07));
  vec3 n=normalize(N)*mix(-1.,1.,step(0.,dot(E,N)));
  vec2 st=orig.xy+vec2(.53,.91)*orig.z;
  vec3 m=texture(alloy,st*.129+.43).rgb;
  vec3 sc=texture(stone,st*.43).rgb;
  vec3 c=tint.rgb;
  float g=clamp((m.r-.272)*1.7,-.36,.23);
  float g2=(sc.r-.45);
  float brush=sin(length(st)*1358.)*.04*max(0.,1.-length(fwidth(st))*824.);
  n=normalize(n+vec3(sc.g-.55,sc.b-.47,m.r-.35)*.145+vec3(g+brush,g2,brush)*.12);
  vec3 R=reflect(-E,n);
  float fres=pow(1.-max(0.,dot(n,E)),4.);
  float warm=max(0.,dot(n,L));
  float glint=sin(R.x*11.+P.x*.71+t*.37)*.46+.49;
  float sweep=pow(.5+.5*cos(R.x*14.+P.x*.53+R.y*4.+t*.63),10.);
  float stripe=pow(abs(sin(R.y*6.+P.y*.61+t*.43+g)),18.);
  float env=.115+.088*glint+.335*sweep+.107*stripe;
  vec3 lamp=stripLight(R,L,91.,vec3(2.9,2.34,1.38));
  lamp+=stripLight(R,normalize(vec3(2.9,-.37,1.73)),127.,vec3(.6,1.24,1.76));
  lamp+=stripLight(R,normalize(vec3(-1.,1.1,-.241)),25.,vec3(1.53,1.18,.75));
  vec3 body=c*(.09+warm*.288+g*.28+g2*.116+brush);
  body+=mix(ice,vec3(1.,.802,.514),glint)*env*(c+.11);
  body+=lamp*(c*.76+.13+fres*.39);
  body+=vec3(.46,.52,.54)*fres*(.52+glint*.61);
  if(mode<.5){
    vec2 p=P.xy+L.xy*(.36-P.z);
    float shadow=max(shadeHand(p,dial,3.29,.029),shadeHand(p,1.+.006*sec,2.79,.069));
    shadow=max(shadow,shadeHand(p,-1.18+.00088*sec,2.11,.086));
    body*=1.-.71*shadow*(1.-smoothstep(.1,.19,P.z));
    body*=.418+.582*smoothstep(-.49,.026,P.z);
    body+=vec3(.002,.019,.023)*max(0.,-.2-P.z)*3.;
  }
  if(mode>.5&&mode<1.5&&P.y< -6.05){
    float u=abs(P.x)+.28*g+g2*.14;
    body=vec3(.03,.044,.06)+amber*(.16+.29*stripe)*exp(-.62*u)+ice*.18*sweep;
    body+=amber*.083*pow(abs(cos(u*5.)),11.);
  }
  body+=c*tint.a;
  float d=length(eye-P);
  vec3 haze=mix(vec3(.27,.244,.189),vec3(.048,.078,.127),space);
  float dust=1.-exp(-.018*d*mix(1.,.39,space));
  body=mix(body,haze,dust);
  body+=amber*.086*pow(max(0.,-dot(E,normalize(vec3(-.43,.56,-1.)))),9.);
  body+=heat*mix(amber,vec3(1.,.92,.67),heat*.77);
  frag=vec4(body,1.);
 }`,'Escapement')


 const sky=program(quadShader,common+`
 uniform sampler2D cloud;
 in vec2 uv;
 out vec4 frag;
 void main(){
  vec3 ray=fw+((uv.x-.5)*rt*ratio+(uv.y-.5)*up)*2.*fov;
  vec2 p=eye.xy+ray.xy*(eye.z+5.73)/max(.015,-ray.z);
  float r=length(p);
  float a=atan(p.y,p.x);
  vec3 c;
  if(space<.5){
    float window=1.-smoothstep(8.7,9.02,r);
    float beam=pow(abs(cos(a*10.)),.55);
    float strut=1.-smoothstep(.004,.034,abs(sin(a*24.)));
    float gild=1.-smoothstep(.015,.052,abs(sin(a*12.)));
    float rim=1.-smoothstep(.025,.118,abs(mod(r,2.2)-1.1));
    vec2 knot=vec2(r-6.8,asin(sin(a*12.+1.57))*.59);
    float rosette=1.-smoothstep(.023,.074,abs(length(knot)-.879));
    float lit=texture(cloud,.227*p).r;
    vec3 f=mix(vec3(.456,.729,.892),vec3(1.39,1.075,.658),.5+.5*sin(a+.71));
    f*=.55+.37*beam+lit*.46;
    f=mix(f,vec3(.08,.061,.041),max(strut,max(gild,max(rosette,rim)))*.87);
    vec3 wall=vec3(.037,.072,.098)+.074*beam+ice*lit*.108;
    wall+=amber*.35*(1.-smoothstep(.025,.131,abs(r-9.25)));
    c=mix(wall,f,window);
    c+=vec3(.21,.148,.074)*exp(-.53*abs(r-7.38));
  }else{
    vec2 p0=normalize(ray).xy;
    vec2 star=vec2(141.,105.)*p0;
    float s=rnd2(floor(star));
    float dust=smoothstep(.978,1.,s)*exp(-141.*dot(fract(star)-.5,fract(star)-.5));
    vec2 st=rot(.21*t+log(.1+r)*.31)*p*.031;
    float gas=texture(cloud,st).r*texture(cloud,st*3.7).r;
    float spiral=.5+.5*cos(5.*(a-t*.186-log(.5+r)*2.49)+gas*4.);
    vec3 tone=mix(vec3(.077,.292,.415),vec3(.65,.351,.116),.5+.5*sin(a*2.+t*.55));
    c=vec3(.024,.037,.069)+dust*.88+tone*gas*(.19+spiral*.59);
    c+=vec3(.12,.073,.025)*exp(-r*.17);
    c*=1.-smoothstep(32.4,35.,t);
  }
  frag=vec4(c,1.);
 }`,'Rose window')
 const sparks=program(common+`
 out vec2 corner;
 out vec3 color;
 void main(){
  int j=gl_VertexID%6;
  corner=vec2((j==1||j==2||j==4)?1.:-1.,(j==0||j==1||j==3)?-1.:1.);
  float k=float(gl_InstanceID);
  float a=rnd(k+13.),b=rnd(k+31.),c=rnd(k+9.);
  float angle=tau*b;
  vec3 p=vec3(13.*(a-.5),15.*(b-.5),c*max(12.,eye.z+1.7));
  p+=.524*vec3(sin(k+t*.53),cos(angle+t*.71),sin(angle+t*.39));
  p.y+=.911*sin(t*.448+k);
  float size=(.002+.013*pow(c,4.))*(.43+.57*abs(sin(t*.841+k)));
  float hot=smoothstep(29.76,30.12,t);
  if(space>.5){
   float d=mod(k,5.)*tau*.2;
   float radius=1.61+pow(a,1.06)*43.;
   float z=(c-.53)*radius*.81;
   float phi=d+log(radius)*2.49+t*.186+(b-.5)*.69;
   p=vec3(radius*vec2(cos(phi),sin(phi)),z);
   vec3 field=vec3(cos(angle),sin(angle),c-.37);
   float s=max(0.,t-29.64-.39*c);
   p=mix(p,field*(.15+s*(1.+a*5.6)),hot);
   p.xy=rot(s*.53)*p.xy;
   size=.011+.049*sq(c)+hot*.031;
  }
  vec4 proj=project(p);
  float blur=clamp(.041*abs(proj.w-length(eye)),0.,1.);
  size+=blur*.04;
  vec2 axis=normalize(proj.xy+vec2(.001));
  vec2 extra=vec2(corner.x*(1.+hot*1.88),corner.y)*size;
  proj.xy+=mat2(axis.x,axis.y,-axis.y,axis.x)*extra/vec2(ratio,1.)/fov;
  color=mix(amber,ice,step(.69,c)*space)*(.241+1.48*b)*(1.-.884*blur);
  if(space<.5)color*=.69;
  gl_Position=proj;
 }`,`
 in vec2 corner;
 in vec3 color;
 out vec4 frag;
 void main(){
   float r2=dot(corner,corner);
   frag=vec4(color*(.71*exp(-11.*r2)+.16*max(0.,1.-r2)),1.);
 }`,'Gold dust')
 const camera=program(quadShader,common+`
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
    for(int i=0;i<${small?5:13};i++){
     float f=(float(i)+j)/${small?'5.':'13.'};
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
 }`,'Horological lens')


 let target
 return (t,ratio)=>{
   let beat=t+max(0,t-6)+2*max(0,t-12)+4*max(0,t-17)+1.87*pow(max(0,t-23),2)
   let frac=mod(beat,1),dial=(floor(beat)+1.07*(1-exp(-frac*37))-.07*sm(.091,.329,frac))*TAU/60
   let sec=mix(beat*.54,beat*1.27,sm(11,26,t))
   let eye,aim,bank=0,fov=.47,iris=.005,glide=0,space=+(t>=23),burst=sm(29.75,30.18,t)
   const portrait=sm(1.27,.56,ratio)
   if(t<6){
     let u=t/6
     eye=[-1.34*cos(t*.591),-4.57+3.97*u,23.2-u*14.8]
     aim=[.37*sin(t*.69),-.72+.85*u,0]
     fov=.433+.043*cos(t*.61)
     bank=.061*cos(t*.826)
     iris=.0029
   }else if(t<12){
     let u=(t-6)/6
     const a=(beat+.487)*TAU/60,theta=a+.017*sin(PI*u)
     let x=sin(theta),y=cos(theta),radius=3.019-.439*sm(.56,1,u)
     aim=[x*radius,y*radius,.238+.074*sin(u*PI)]
     eye=add(aim,[1.154*y+1.007*x,-1.154*x+1.007*y,.889+u*.41])
     fov=.337-.061*sin(u*PI)
     bank=-.314+u*.78
     iris=.031
   }else if(t<17){
     let u=(t-12)/5
     aim=[mix(-1.068,.94,u),-.67+.37*sin(t*1.416),-.096]
     eye=add(aim,[-.65+.973*u,-.822+.38*u,.888+.293*cos(u*TAU)])
     bank=-.38+u*1.263
     fov=.398+.037*cos(u*TAU)
     iris=.028
   }else if(t<23){
     let u=(t-17)/6,z=66.3-61*pow(u,1.61),rise=sm(.5,1,u)
     eye=[1.557*cos(u*10.)*(1.-rise),-2.24-.904*sin(u*12.6)+1.62*rise,z]
     aim=[.49*sin(t*2.17),-2.93+rise*2.91,z-8.41]
     bank=.157*sin(11.9*u)+.091*cos(u*8.71)
     fov=.52+.137*u
     iris=.0032
     glide=.063*u
   }else{
     let u=t-23,rev=sm(0,7,u)
     let z=5.31+rev*31.41+max(0,u-7)*2.71
     eye=[sin(u*.88)*rev*4.77,-.69+sin(u*.677)*rev*5.31,z]
     aim=[0,0,0]
     bank=-.23*rev+u*.099
     fov=.621-.126*sm(0,5.66,u)
     iris=.0037
     glide=.013*rev+.066*exp(-pow((u-7.34)*1.9,2))
   }
   fov*=mix(1,.732/ratio,portrait)
   const fw=norm(sub(aim,eye)),X=norm(cross(fw,[0,1,0])),Y=cross(X,fw)
   const rt=add(mul(X,cos(bank)),mul(Y,sin(bank))),up=cross(rt,fw)
   let u={eye,rt,up,fw,fov,t,dial,sec,ratio,space,burst,mode:0}
   if(!target||target.width!==W||target.height!==H){
     if(target)target.free()
     target=fb(W,H);target.width=W;target.height=H
   }
   target.bind()
   gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
   gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.disable(gl.DEPTH_TEST);sky(u,{cloud:maps.concrete});full()
   gl.enable(gl.DEPTH_TEST)
   draw(u,{alloy:maps.metal,stone:maps.concrete})
   if(t<33.74)face()
   if(t<6||t>=17&&t<23){
     let count=1+Math.floor(eye[2]/6.1)
     draw({mode:1});hall(count)
     draw({mode:2});pend(count)
   }
   if(t>=23&&t<33.74){
     draw({mode:3});clocks(small?57:165)
   }
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
   sparks(u);gl.bindVertexArray(null)
   gl.drawArraysInstanced(gl.TRIANGLES,0,6,Math.round((small? .53:1)*(space?8720:1196)))
   gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
   gl.depthMask(true);gl.disable(gl.DEPTH_TEST)
   scene.bind()
   camera({...u,pixel:[1/W,1/H],focus:hypot(...sub(eye,aim)),iris,glide},{picture:target.t,depthTex:target.d});full()
 }
}



