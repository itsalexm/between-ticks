// The Rehearsal — a continuous rack focus from the platform clock into its hand.
// Model coordinates are millimetres. The second hand defines the moving frame:
// local Y points at its tip, local Z points out through the crystal.
function makeClock(){
 const R=rng(62997),black=0x121918,ink=0x0f1517,charcoal=0x26302d,bronze=0x987043,
       gilt=0xefba75,bronzed=0x734822,nickel=0xb8b1a3,darkSteel=0x484744,coral=0xe51c09,
       scarlet=0xc71105,crimson=0x850e04,amber=0xff9136,frost=0xffdba2
 const cabScale=1.72,trackHeight=51.27
 const hands=[-1.0344,1.6975]
 let g=geom(),lensTarget
 // Turned metal profiles. The clock, winding collet and terminal share a brass casting.
 function spin(k,r,a,z,x=0,y=0){
  return k===0?[x+r*cos(a),y+r*sin(a),z]:k===1?[x+r*cos(a),z,y+r*sin(a)]:[x+r*cos(a),y+r*sin(a),z]
 }
 function turn(profile,segments=96,x=0,y=0,axis=0){
  for(let i=0;i<segments;i++){
   let a=i/segments*TAU,b=(i+1)/segments*TAU
   for(let j=1;j<profile.length;j++){
    let [r,z]=profile[j-1],[s,v,color,m=.78,rough=.24,glow=0,type=0]=profile[j]
    if(!s&&!r)continue
    let A=spin(axis,r,a,z,x,y),B=spin(axis,r,b,z,x,y),C=spin(axis,s,b,v,x,y),D=spin(axis,s,a,v,x,y)
    if(!r)g.quad(D,C,B,A,color,m,rough,glow,type)
    else g.quad(A,B,C,D,color,m,rough,glow,type)
   }
  }
 }
 // A riveted bracket above the clock. Stepped enamel drum with thin copper beads.
 for(let s of [-1,1]){
  let x=156*s
  g.box(x,1232,-95,74,510,139,black)
  g.box(x,1252,-22,38,480,11,charcoal)
  g.box(x,1045,-92,99,71,194,ink)
  g.box(x,1083,-91,102,5,197,bronze)
  g.box(x,1371,-91,86,19,189,black)
  g.box(x,1383,-91,93,4,196,gilt)
 }
 g.box(0,1238,-92,254,35,72,black)
 g.box(0,1179,-92,254,12,38,bronze)
 g.box(0,1517,-108,808,124,346,charcoal)
 g.box(0,1821,-164,3817,554,615,black)
 g.box(0,1568,-116,2084,93,494,charcoal)
 g.box(0,1532,116,1859,18,11,bronze)
 turn([[982,-303],[1020,-290,black],[1032,-277,charcoal],[1036,-259,black],[1036,-214,ink],[1039,-207,gilt],
       [1039,-202,bronze],[1036,-195,black],[1036,51,black],[1039,54,darkSteel],[1039,59,bronze],[1035,62,ink],
       [1035,75,charcoal],[1033,81,charcoal],[1029,88,black],[1022,94,black],[1014,97,ink],[1009,98,bronze],
       [1006,99,gilt],[1001,99,bronze],[995,98,ink],[956,98,black],[949,97,charcoal],[943,95,charcoal],[939,91,bronze],
       [937,88,gilt],[934,85,nickel],[932,82,bronzed],[929,76,ink],[929,68,black],[929,66,bronze],[927,64,gilt],
       [925,62,bronze],[925,57,ink],[926,44,charcoal],[928,43,bronze],[930,40,gilt],[935,2,bronze],[935,-5,charcoal]],small?160:256)
 // Pale dial. The ink and shadows are evaluated in dial space, separate from the embossed indices.
 turn([[939,0],[0,0,0xefe3c5,.06,.57,0,1]],160)
 const fastener=[[.96,0],[1,.13,darkSteel],[.91,.48,nickel],[.78,.59,bronze],[0,.59,bronze]]
 function head(x,y,z,r){
  turn(fastener.map(([a,b,c])=>[a*r,z+b*r,c]),12,x,y)
  g.box(x,y,z+r*.6,1.24*r,.18*r,.051*r,ink)
 }
 for(let j=0;j<12;j++){
  let a=(j+.5)*TAU/12
  head(976*cos(a),976*sin(a),98,9.61)
 }
 // Prism-shaped dial furniture with narrow polished chamfers.
 function baton(a,b,d,w1,w2,z,h,bevel,face,edge){
  let ca=cos(a),sa=sin(a)
  let xyz=(x,y,f)=>[ca*x+sa*y,ca*y-sa*x,f]
  let loop=(m,f)=>[
   xyz(-w1+m,b+m,f),xyz(w1-m,b+m,f),xyz(w2-m,d-m,f),xyz(-w2+m,d-m,f)
  ]
  let base=loop(0,z),lip=loop(0,z+h-bevel),cap=loop(bevel,z+h)
  for(let i=0;i<4;i++){
   let j=(i+1)%4
   g.quad(base[i],base[j],lip[j],lip[i],edge,.51,.31)
   g.quad(lip[i],lip[j],cap[j],cap[i],edge,.67,.23)
  }
  g.quad(...cap,face,.39,.34)
  g.quad(...base,edge,.48,.37)
 }
 for(let i=0;i<60;i++){
  let a=i*TAU/60,major=!(i%5)
  let w=major?21.2:6.29
  baton(a,major?726:825,891,w,w,0,major?5:3.1,major?1.35:.73,ink,charcoal)
 }
 for(let i=0;i<2;i++){
  let a=hands[i],b=i?707:493,h=i?29:13
  baton(a,i?-129:-108,b,i?29:43,i?22:37,h,10,2.5,black,darkSteel)
  baton(a,-82,b-6,i?25:39,i?18:33,h+9,2,.63,ink,charcoal)
  baton(a,91,b-54,1.28,1.28,h+11,.32,.11,charcoal,bronze)
 }
 turn([[0,1],[71,1,black],[71,10,darkSteel],[64,12,bronze],[62,24,black],[54,25,gilt],[51,42,bronze],[48,44,black],[0,44,bronze]])
 const dial=g.finish()
 // Red counterpoise with an open centre. The forward arm is an extruded channel.
 g=geom()
 g.box(0,-97,47,38.2,196,9.5,scarlet,.4,.29)
 turn([[73,42],[77,43,crimson],[79,45,scarlet],[79,50,coral],[76,53,coral],
       [53,53,scarlet],[51,51,coral],[50,50,gilt],[50,43,bronzed],[52,42,crimson],[73,42,crimson]],112,0,-251)
 turn([[49,42],[57,44,crimson],[57,50,coral],[55,53,coral],[48,56,scarlet],
       [42,56,scarlet],[38,59,bronze],[36,62,gilt],[34,63,bronze],[29,63,ink],[28,64,charcoal],
       [26,66,bronze],[23,68,gilt],[18,69,gilt],[12,69.3,bronze],[0,69.3,bronze]])
 g.box(0,0,69.5,23.8,3.4,.8,black)
 g.box(.33,.42,69.98,21.3,.61,.16,bronzed)
 // Rolled edge gives the lacquer a long continuous glint. Lower web kept visible.
 function extrusion(section,b,d){
  for(let j=1;j<section.length;j++){
   let [x,z]=section[j-1],[y,h,c,m=.42,r=.25,k=0]=section[j]
   g.quad([x,b,z],[x,d,z],[y,d,h],[y,b,h],c,m,r,0,k)
  }
 }
 for(let s of [-1,1]){
  extrusion([[0,42],[17.5,42,crimson],[18.1,42.22,crimson],[18.65,42.8,scarlet],[18.92,43.4,coral],
     [19,48.2,scarlet],[18.96,49.62,coral],[18.71,50.4,coral],[18.24,50.88,coral],[17.72,51.09,coral],
     [17.21,51.16,coral],[16.86,51.18,coral],[16.66,51.19,gilt,.77,.19],[15.85,51.2,coral],
     [7.34,51.23,scarlet,.29,.26,2],[6.97,51.15,coral],[6.92,51.09,crimson],[6.8,50.97,gilt],
     [5.9,50.96,scarlet],[5.64,50.78,coral],[5.47,50.54,crimson],[5.41,49.65,crimson],[5.24,49.55,bronzed],
     [0,49.55,black,.19,.72,3]].map(([x,...a])=>[s*x,...a]),28,846)
  // Etched fillets and crimson lap joint underneath.
  g.box(10.7*s,437,41.64,7.8,812,.82,crimson)
  g.box(18.988*s,437,46.15,.085,810,.29,gilt,.9,.19)
  g.box(18.99*s,437,44.65,.066,810,.29,crimson,.65,.27)
  // Continuously welded running rail with foot, web and polished head.
  let x=1.264*s
  g.box(x,445,50.47,.37,810,.32,darkSteel,.84,.34)
  g.box(x,445,50.86,.147,810,.58,bronze,.71,.31)
  g.box(x,445,51.14,.299,810,.26,nickel,.79,.2)
  g.box(x+s*.126,445,51.149,.053,810,.225,bronze,.65,.22)
  g.box(4.19*s,445,49.99,.28,810,.53,darkSteel)
  g.box(4.19*s,445,50.267,.201,810,.15,bronze)
  g.box(3.5*s,445,49.865,.126,810,.32,amber,.54,.29,.14,4)
  g.box(5.07*s,445,50.262,.212,810,.154,crimson)
 }
 // The needle's terminal doubles as a jewel and the optical coupler.
 turn([[0,39.8],[29,39.8,crimson],[32,40.8,crimson],[33,41.75,scarlet],[33.4,43.25,scarlet],
       [33.4,48.47,coral],[33,49.71,coral],[31.8,51,coral],[28.5,51,scarlet],[27.5,51.1,bronze],
       [26.9,51.1,gilt],[26.6,51,crimson],[23,51,scarlet],[20,50.15,crimson],[0,50.15,black]],80,0,871)
 const pointer=g.finish()
 g=geom()
 for(let s of [-1,1]){
  let x=1.264*s
  g.box(x,.03,50.34,.65,.281,.18,bronzed)
  g.box(x+s*.29,.03,50.54,.108,.177,.25,bronze)
  g.box(x-s*.262,.03,50.54,.094,.15,.21,darkSteel)
 }
 g.box(0,0,50.01,4.94,.377,.57,0x4c392c,.16,.57)
 const sleeper=g.finish()
 g=geom()
 // Copper bus rails, splines, drain covers and cable catches, repeated along the arm.
 for(let s of [-1,1]){
  head(12.4*s,0,51.27,.664)
  g.box(4.2*s,0,50.26,.71,.46,.68,ink)
  g.box(4.2*s,.02,50.632,.57,.19,.07,frost,.36,.25,1.37)
  g.box(5.061*s,0,50.29,.342,.479,.51,bronzed)
  g.box(7.451*s,.4,51.26,.109,7.28,.061,bronzed)
  g.box(5.076*s,4.28,50.35,.461,.194,.218,nickel)
  g.box(5.076*s,4.62,50.35,.461,.194,.218,bronzed)
  for(let j=0;j<7;j++){
   g.box(s*8.324,2.57+j*.32,51.34,.67,.143,.244,crimson)
   g.box(s*8.324,2.61+j*.32,51.472,.67,.073,.029,bronze)
  }
 }
 const studs=g.finish()
 g=geom()
 // Asymmetrical stanchions keep the approaching side of the miniature train clear.
 g.box(-5.11,0,55.4,.294,.331,11.16,black)
 g.box(-5.11,0,51.61,.745,.652,3.46,crimson)
 g.box(-5.11,0,53.39,.811,.733,.122,bronze)
 g.box(-5.11,0,60.96,.553,.566,.228,gilt)
 g.box(-1.56,0,60.545,7.4,.216,.217,darkSteel)
 g.box(-1.56,0,60.68,7.4,.124,.068,nickel)
 g.pipe([-5.117,.065,57.102],[-1.67,.065,60.49],.108,darkSteel,.63,.31,0,6)
 g.box(-2.226,0,60.204,1.084,.255,.453,ink)
 g.box(-2.226,0,59.976,.864,.21,.116,frost,.18,.25,2.41)
 g.box(.16,0,60.227,.115,.138,.642,bronze)
 for(let j=0;j<4;j++)g.box(-4.8+j*.137,0,60.52,.077,.39,.458,nickel)
 g.box(-5.11,.01,61.23,.124,.171,.424,amber,.43,.267,2.)
 g.box(.13,0,59.803,.089,32,.084,bronze,.78,.27)
 g.box(-4.99,.01,58.6,.061,32,.067,black)
 const masts=g.finish()
 g=geom()
 // Tip. A live pair of fine optical contacts sits in a stepped, knurled bronze socket.
 turn([[6.89,848],[7.26,848,black],[7.49,848.55,charcoal],[7.49,857.8,bronze],[7.82,858.1,gilt],
     [7.92,858.5,bronze],[7.92,882,black],[0,882,darkSteel]],96,0,54.69,1)
 turn([[6.92,849.2],[7.236,848.6,bronze],[7.44,847.59,gilt],[7.37,846.9,nickel],[7.23,846.29,gilt],
     [6.85,846.15,bronze],[6.72,846.15,black],[6.58,846.15,gilt],[6.42,846.17,bronzed],[6.04,846.27,bronze],
     [5.962,846.485,gilt],[5.83,846.62,ink],[5.62,846.71,amber,.31,.18,2.2,5],
     [5.48,846.67,black],[5.42,846.89,darkSteel],[4.67,847.12,bronze],
     [4.49,847.21,nickel],[4.423,847.59,black],[4.42,848.41,bronze],[4.28,848.6,gilt],
     [4.22,848.61,amber,.27,.25,2,5],[4.088,848.8,black],[3.78,849.01,bronzed],
     [3.54,849.15,gilt],[3.34,849.27,amber,.29,.25,1,5],[3.31,849.86,ink],[0,849.92,black,.46,.23,0,6]],96,0,54.69,1)
 for(let i=0;i<38;i++){
  let a=i*TAU/38,x=6.65*cos(a),z=54.69+6.65*sin(a)
  g.box(x,846.093,z,.12,.14,.131,i%2?black:gilt)
 }
 for(let s of [-1,1]){
  // A ceramic termination bed. Both luminous conductors enter the split ferrule.
  g.box(2.47*s,844.52,49.99,4.92,5.72,1.29,black)
  g.box(4.72*s,841.34,50.7,.47,8.99,.87,nickel)
  g.box(4.72*s,841.34,51.17,.258,8.99,.075,bronze)
  for(let i=0;i<5;i++)g.box(s*4.38,838.7+i*1.42,51.12,.38,.231,.41,R()>.72?bronze:gilt)
 }
 const socket=g.finish()
 // The very same silver train and carriage interiors as those on the platform.
 function passenger(shell){
  // Cut a relief from the actual frame we will meet again at the window.
  // The rows follow the silhouette on the 1056 x 792 gate, including the
  // curls, the cuff of her hat and the thumb, leaving the cabin visible.
  const outline=[
   [22,503,508],[34,460,507],[43,440,512],[52,395,532],[69,355,569],
   [80,341,590],[94,328,616],[111,322,633],[134,314,640],[158,304,635],
   [174,302,624],[186,304,620],[191,318,619],[209,310,615],[227,302,615],
   [239,312,626],[249,298,620],[257,301,634],[272,286,631],[282,272,639],
   [294,274,644],[303,261,639],[318,268,654],[328,277,669],[337,267,673],
   [352,281,680],[364,271,683],[379,281,686],[394,277,687],[410,286,690],
   [418,270,692],[422,279,706],[436,292,718],[445,280,721],[459,284,718],
   [472,272,717],[484,269,714],[494,225,711],[504,212,709],[522,206,706],
   [540,199,727],[555,198,751],[569,183,764],[580,174,786],[590,164,818],
   [599,138,829],[612,115,837],[633,98,854],[654,84,857],[690,82,862],
   [724,79,867],[758,72,879],[790,67,885],[962,65,896]
  ]
  let prev
  for(let [v,left,right] of outline){
   let row=[]
   for(let j=0;j<=24;j++){
    let f=j/24,u=mix(left,right,f)
    let jaw=sm(455,533,v),dome=sqrt(max(0,1-(2*f-1)**2))
    let x=mix(1.104,1.01,jaw)+dome*mix(.154,.18,jaw)
    x+=.039*exp(-((u-436)**2/1849+(v-393)**2/3800))
    x+=.038*exp(-((v-557)**2)/7280)
    // Roll the wool forward to meet the inside of the wet window.
    let dx=(u-595)/(99+18*sm(390,480,v))
    let hand=sm(277,369,v)*sm(0,1,1.41-abs(dx))*mix(1,.42,sm(595,805,v))
    x=mix(x,1.41-.032*dx*dx-.065*((v-422)/255)**2,hand)
    row.push([x,2.684-.001164*v,-4.392+.001164*(u-436)])
    if(prev&&j)shell.quad(row[j-1],row[j],prev[j],prev[j-1],0xffffff,.02,.86,0,8)
   }
   prev=row
  }
 }
 function rollingStock(first){
  let shell=geom()
  shell.sign=(x,y,z,w,h,key)=>{
   if(key==='service'){
    for(let j=0;j<14;j++)for(let k=0;k<3;k++)if(R()<.64)
     shell.box(x+j*.068-.433,y+.049*k-.05,z,.045,.029,.01,amber,.3,.33,1.27)
   }else shell.disc(x,y,z,.134,scarlet,.53,.29)
  }
  buildTrainCar(shell,first)
  if(first)passenger(shell)
  // Capped grab seams and the two corner bolts in each kick plate.
  for(let j=0;j<4;j++)for(let s of [-1,1]){
   let d=2.803+j*4.024+s*.69
   shell.box(1.457,1.212,-d,.009,.026,.021,darkSteel,.72,.34)
   shell.box(1.458,1.218,-d,.0095,.006,.013,nickel,.84,.29)
   shell.box(1.466,1.744,-d,.027,.017,.067,ink,.43,.42)
  }
  return shell.finish()
 }
 const cab=rollingStock(true),carriage=rollingStock(false)
 const common=`
 uniform float aspect,fov,tick,T,lead,clipNear,focus,lock,depthOfField;
 uniform vec3 eye,F,U,X;
 uniform vec2 res;
 uniform sampler2D metal,paper,station,june;
 const float pi=3.14159265359,tau=6.28318530718;
 const vec3 apricot=vec3(1.,.571,.229),salt=vec3(.48,.65,.76),cream=vec3(1.,.881,.689);
 float sq(float a){return a*a;}
 float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1099,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 vec3 absolute(vec3 d){return vec3(rot(-tick)*d.xy,d.z);}
 vec3 ray(vec2 st){return normalize(F+fov*((2.*st.x-1.)*aspect*X+(2.*st.y-1.)*U));}
 // A curved glazed ceiling, a low reflected train, and two long fluorescent lamps.
 vec3 reflection(vec3 h,float roughness){
  vec3 d=absolute(h);
  vec2 uv=clamp(vec2(.533,.57)+vec2(-.535,-.784)*d.xy,.018,.982);
  vec3 photo=textureLod(station,uv,1.5+5.*roughness).rgb;
  vec3 c=photo*vec3(.76,.81,.87)*(.21+.74*max(.0,d.z));
  float rail=abs(abs(d.y-d.x*.29)-.38);
  float lum=exp(-rail/(.013+.096*roughness));
  c+=mix(cream,salt,smoothstep(-.62,.4,d.x))*(.24+1.14*lum)*max(.0,d.z);
  float warm=pow(max(.0,dot(d,normalize(vec3(-.71,.44,.52)))),84.);
  return c+apricot*4.2*warm;
 }
 float pulse(float y){
  float a=(T-15.24)*127.5+535.,b=(T-15.63)*123.4+579.;
  return exp(-.091*abs(y-a))*smoothstep(15.23,15.31,T)+exp(-.095*abs(y-b))*smoothstep(15.62,15.75,T);
 }
 `
 const room=program(quadShader,common+`
 in vec2 uv;
 out vec4 frag;
 void main(){
  vec3 dir=ray(uv),v=absolute(dir);
  vec2 p=v.xy/max(.32,-v.z),q=p;
  q.x+=q.y*.28;
  float b=abs(fract(q.x*2.54+.21)-.5);
  vec3 color=vec3(.038,.063,.074)+vec3(.043,.07,.086)*smoothstep(.12,.39,b);
  color*=.4+.69*noise(q*8.);
  for(int k=0;k<15;k++){
   float j=float(k),side=mod(j,2.)*2.-1.;
   vec2 light=vec2(side*(.422+.066*j),.315-.055*j);
   vec2 o=p-light;
   float r=length(o),sz=.024+.013*hash(vec2(j,7.));
   color+=mix(apricot,salt,step(.68,hash(vec2(66.,j))))*(.67*(1.-smoothstep(sz*.86,sz,r))+.29*exp(-13.*r)+.27*exp(-260.*abs(sz-r)));
  }
  color+=vec3(.344,.22,.139)*exp(-4.42*length(p-vec2(-.47,.36)));
  if(v.z>-.69){
    vec2 r=vec2(v.x*.79+.43,.5-v.z*.49);
    vec3 env=textureLod(station,clamp(r,vec2(.01),vec2(.99)),5.64).rgb*vec3(.52,.53,.56);
    color=mix(color,env,smoothstep(-.69,-.37,v.z));
  }
  frag=vec4(color,1.);
 }`,'Station air')
 const paint=program(common+`
 layout(location=0)in vec3 position;
 layout(location=1)in vec3 normal;
 layout(location=2)in vec3 pigment;
 layout(location=3)in vec4 material;
 layout(location=4)in vec2 tex;
 uniform float object,delta,stepY;
 out vec3 P,N,A;
 out vec2 uv;
 flat out vec3 color;
 flat out vec4 mat;
 void main(){
  vec3 p=position,n=normal;
  float positionY=delta+float(gl_InstanceID)*stepY;
  if(object==0.){
   p.xy=rot(tick)*p.xy;
   n.xy=rot(tick)*n.xy;
  }else if(object==2.){
   p=p.xzy*1.72+vec3(0.,lead,51.27);
   n=n.xzy;
  }else if(position.z>51.26&&abs(position.x)>11.5&&abs(position.x)<13.24&&stepY==12.){
   vec2 centre=vec2(sign(p.x)*12.4,0.);
   float a=hash(vec2(positionY,centre.x))*3.14;
   p.xy=centre+rot(a)*(p.xy-centre);
   n.xy=rot(a)*n.xy;
  }
  p.y+=positionY;
  P=p;A=position;N=n;uv=tex;color=pigment;mat=material;
  vec3 d=p-eye;
  float dist=dot(d,F);
  gl_Position=vec4(dot(X,d)/(aspect*fov),dot(U,d)/fov,dist*1.000004-clipNear*2.,dist);
 }`,common+`
 in vec3 P,N,A;
 in vec2 uv;
 flat in vec3 color;
 flat in vec4 mat;
 uniform float object;
 out vec4 frag;
 // Surface water on the actual glass plane, so the trails do not slide
 // with the posters, passengers or the highlights behind the window.
 vec3 rain(vec3 c,vec2 p,float pool){
  vec2 g=p*vec2(68.,31.);
  vec2 id=floor(g);
  float a=hash(id),b=hash(id+1.8);
  vec2 q=(fract(g)-vec2(.16+.68*a,.09+.79*b))*vec2(1.,2.05);
  float bead=mix(.046,.206,a*a);
  float wet=1.-smoothstep(.0,2.76,fwidth(g.x));
  float d=length(q+vec2(q.y*.103,.0))/bead;
  float drop=(1.-smoothstep(.66,1.08,d))*step(.29,b)*wet;
  float glint=exp(-4.*length(q/bead-vec2(.12,-.446)))*drop;
  float xg=p.x*36.+.069*sin(p.y*21.+hash(vec2(floor(p.x*36.),1.))*5.);
  float streak=exp(-39.*abs(fract(xg)-.5))*smoothstep(.63,.94,hash(vec2(floor(xg),3.)));
  float reflected=.19*exp(-abs(p.y-2.849)*27.)+.13*exp(-abs(p.y-2.759)*91.);
  c=mix(c,c*.48+.079*salt,drop*.82);
  c+=salt*(.14*streak*wet+.025*drop);
  c+=cream*(glint*1.1+reflected+.077*pool);
  return c;
 }
 float stripShadow(vec2 p,float a,float b,float h,float w,float penumbra){
  p=rot(a)*p;
  return (1.-smoothstep(w-penumbra,w+penumbra,abs(p.x)))*smoothstep(b-penumbra,b+penumbra,p.y)*(1.-smoothstep(h-penumbra,h+penumbra,p.y));
 }
 vec3 enamel(){
  vec2 p=A.xy;
  float r=length(p);
  float angle=atan(p.x,p.y);
  float j=floor(angle*60./tau+.5);
  float large=1.-step(.25,mod(abs(j),5.));
  vec2 nearIndex=rot(j*tau/60.)*(p+vec2(-3.45,2.61)*(1.+large*.79));
  vec2 shadow=abs(nearIndex-vec2(0.,858.-large*49.5))-vec2(6.35+15.1*large,33.+49.5*large);
  float edge=length(max(shadow,0.));
  float penumbra=.37*exp(-edge*.254)+.15*exp(-edge*.096);
  float ao=exp(-.0133*max(.0,923.-r));
  float hub=exp(-.019*max(.0,length(p-vec2(18.,-14.))-57.));
  float minShadow=stripShadow(p-vec2(24.,-13.),1.6975,-129.,716.,26.,10.5);
  float hrShadow=stripShadow(p-vec2(11.,-6.),-1.0344,-108.,502.,43.,6.2);
  vec2 s=P.xy-rot(tick)*vec2(34.,-18.);
  float hand=stripShadow(s,0.,-185.,882.,19.,14.6);
  hand=max(hand,1.-smoothstep(6.,27.,abs(length(s+vec2(.0,251.))-65.)));
  hand=max(hand,1.-smoothstep(18.,46.,length(s-vec2(.0,871.))));
  float l=.956-.064*pow(r/965.,2.)+.047*p.y/900.-.062*p.x/900.;
  float hot=1.-smoothstep(.12,1.54,length(p/940.-vec2(-.38,.59)));
  vec3 light=mix(vec3(.699,.728,.75),vec3(1.06,.95,.807),hot);
  vec3 grain=texture(paper,p*.00046).rgb;
  float freckle=texture(metal,p*.0032).r;
  float foxing=(.075+.083*ao)*(grain.g-.48)+.039*(freckle-.49);
  vec3 base=light*l+foxing;
  base*=1.-.54*ao-.29*hub;
  base*=1.-.45*max(minShadow,hrShadow)-.256*hand;
  base*=1.-penumbra;
  base+=apricot*.077*hot;
  base-=vec3(.083,.074,.065)*exp(-.41*abs(r-903.));
  base-=vec3(.082,.081,.072)*exp(-.7*abs(r-906.));
  base-=vec3(.082,.081,.072)*exp(-.27*abs(r-705.));
  base-=vec3(.043,.041,.038)*exp(-.38*abs(r-138.));
  float spot=hash(floor(p*.3));
  base-=vec3(.29,.27,.24)*step(.986,spot)*exp(-12.*length(fract(p*.3)-.42));
  return base;
 }
 void main(){
  vec3 d=P-eye;
  float distanceToCamera=length(d);
  vec3 v=d/distanceToCamera,n=faceforward(N,v,N);
  float m=mat.x,rough=mat.y,emission=mat.z,kind=mat.w;
  if(object==2.&&P.y<43.)discard;
  if(kind==1.){
   frag=vec4(enamel(),1.);return;
  }
  float scale=object==0.?.00105:(object==2.?.061:.034);
  vec2 st=abs(n.z)>.69?A.xy:abs(n.y)>.69?A.xz:A.yz;
  if(object==2.)st=abs(n.z)>.69?A.xz:abs(n.y)>.69?A.xy:A.zy;
  vec3 grain=texture(metal,st*scale).rgb;
  float brush=texture(metal,st*scale*vec2(23.,.91)).g;
  float coat=object==0.?.213:.148;
  float dif=1.+coat*(grain.r-.58)+.146*(brush-.55);
  float wear=smoothstep(.712,.94,grain.g*.54+brush*.46);
  vec3 tint=mix(color,vec3(.75,.646,.48),wear*.54);
  vec3 lamp=normalize(vec3(rot(tick)*vec2(-.66,.44),.78));
  vec3 h=reflect(v,n);
  float ln=max(.0,dot(n,lamp)),fr=1.-clamp(-dot(v,n),0.,1.);
  float spec=pow(max(.0,dot(h,lamp)),mix(.0,369.,sq(1.-rough))+2.);
  float fres=.07+.113*m+.61*pow(fr,4.);
  vec3 sky=reflection(h,rough);
  vec3 l=mix(vec3(.216,.285,.334),vec3(1.07,.92,.72),ln*.93);
  l+=.25*vec3(1.,.764,.576)*max(.0,-n.z);
  vec3 col=tint*dif*l;
  col+=mix(vec3(.93),color,.83*m)*(sky*fres+cream*spec*.94)*dif;
  if(object==0.){
   float shadow=stripShadow(P.xy-rot(tick)*vec2(14.,-9.),0.,-160.,856.,19.,6.6);
   col*=1.-.36*shadow*float(P.z<41.);
   float r=length(A.xy);
   col+=apricot*.27*pow(max(.0,dot(normalize(A.xy+.0001),vec2(-.76,.645))),26.)*smoothstep(920.,945.,r);
  }else{
   float relative=P.y-lead;
   float contact=(1.-smoothstep(1.64,4.4,abs(P.x)))*smoothstep(-123.,-114.,relative)*(1.-smoothstep(0.,3.27,relative));
   float power=pulse(P.y);
   vec3 signal=vec3(1.,.453,.087)*power;
   if(object==1.){
    col*=1.-.686*contact*(1.-smoothstep(51.28,52.23,P.z));
    if(kind==2.){
     // A shadow at every screw and a faint reflection of the carriage lighting.
     vec2 q=vec2(abs(P.x)-12.4,mod(P.y-58.,12.)-6.);
     float au=exp(-1.92*max(.0,length(q-vec2(.31,-.24))-.48));
     float shoulder=exp(-1.94*abs(abs(P.x)-7.29));
     float varnish=.74+.31*grain.g+.165*brush;
     float windowLight=exp(-sq((abs(P.x)-8.7)*.66))*smoothstep(-114.,-101.,relative)*(1.-smoothstep(-4.,1.2,relative));
     float plate=abs(fract((P.y-21.6)/36.+.5)-.5)*36.;
     col*=varnish*(1.-.6*au-.24*shoulder-.24*exp(-17.*plate));
     col+=vec3(.172,.057,.026)*pow(.5+.5*cos(P.x*.915),7.)+.023*cream*max(.0,brush-.56);
     col+=cream*windowLight*(.16+.106*cos(relative*.91));
     float chip=texture(metal,P.xy*.58).r;
     col+=vec3(.39,.4,.35)*smoothstep(.847,.98,chip)*smoothstep(.52,.63,brush);
    }
    if(kind==3.)col*=.57;
    float spread=.55+max(0.,relative)*.14;
    col+=cream*.56*smoothstep(-.91,2.2,relative)*exp(-.036*abs(relative)-sq((abs(P.x)-1.86)/spread));
    if(P.z<51.43){
     float stand=length(vec2(P.x+5.02,mod(P.y+16.,32.)-16.));
     col*=1.-.43*exp(-1.74*stand)-.18*exp(-abs(P.x)*.43);
    }
    col+=signal*.68*exp(-abs(abs(P.x)-3.39)*.496);
    if(kind==4.)col+=signal*3.2;
    if(kind==5.)emission*=.18+power*.88+smoothstep(16.38,17.69,T)*.89;
    if(kind==6.){
      vec2 z=(P.xz-vec2(.0,54.69))/3.3;
      float r=length(z);
      float at=atan(z.y,z.x);
      float s=exp(-18.*abs(r-.68));
      float angle=pow(.5+.5*cos(34.*at+4.*r),4.);
      col=vec3(.025,.043,.063)+apricot*(.12+.67*s)*(.36+angle);
      col+=apricot*.47*exp(-abs(.41-r)*49.);
      col+=vec3(1.,.574,.175)*smoothstep(17.21,17.82,T)*1.42*exp(-sq(r)*2.9);
    }
   }else{
    col*=.39+.711*smoothstep(51.54,56.33,P.z);
    col+=vec3(.156,.109,.066)*max(0.,n.x);
    float pooled=exp(-sq((mod(P.y+15.8,32.)-16.)*.347));
    float railReflection=pow(.5+.5*cos(P.y*.477+.22*P.z),3.);
    col+=vec3(1.,.728,.394)*(.112*railReflection+.423*pooled)*m;
    col+=vec3(.143,.063,.047)*exp(-sq((P.z-52.937)*1.18))*max(.0,n.x);
    if(abs(A.x)>1.27&&A.y>1.87&&A.y<3.23)col+=.072*salt*sky;
    col+=signal*.24;
    float patina=smoothstep(.28,.87,grain.g*.38+brush*.62);
    col*=.883+.192*patina;
    if(abs(A.x)<1.425){
     emission*=.566;
     col*=vec3(.743,.692,.628);
     if(kind==8.){
      vec2 p=vec2(436.,0.)+vec2(A.z+4.392,2.684-A.y)/.001164;
      vec3 printColor=texture(june,vec2(p.x,min(789.,p.y))/vec2(1056.,792.),-.46).rgb;
      float hat=1.-smoothstep(174.,241.,p.y);
      float coat=smoothstep(505.,638.,p.y);
      float mitten=smoothstep(475.,529.,p.x)*smoothstep(294.,352.,p.y)*(1.-smoothstep(707.,737.,p.x));
      vec2 point=p-vec2(597.,425.);
      float embroidery=(1.-smoothstep(43.,60.,length(point)))*smoothstep(.177,.396,printColor.g);
      col=printColor*vec3(1.138,1.148,1.131);
      col*=mix(vec3(1.),vec3(.676,1.182,1.657),hat);
      col+=vec3(.004,.024,.063)*hat;
      col+=vec3(.143,.008,.004)*(coat+mitten);
      col*=.45+.55*smoothstep(1.68,1.97,A.y);
      col+=apricot*.069*pow(fr,3.);
      // The warm glint from the overhead light catches the gold thread.
      col+=vec3(1.,.763,.223)*embroidery*(.28+.58*pooled);
      col+=apricot*.156*pooled*exp(-length(point)*.016);
     }
     if(A.x>.0&&eye.x>2.58&&A.y>1.64){
      float span=(2.451-eye.x)/(P.x-eye.x);
      vec3 glass=eye+span*d;
      vec2 st=vec2(glass.y-lead,glass.z-51.27)/1.72;
      col=rain(col,st,pooled);
      if(st.x> -4.815&&st.x< -2.04){
       // An oblique reflection skims across her mitten, then along the
       // leading doors. Both pulses travel with the glass, ahead of her.
       vec2 hit=st-vec2(-4.204,2.19);
       float sweep=hit.x-3.846*(T-11.61);
       float line=abs(hit.y+.024*hit.x);
       float glow=exp(-5.7*abs(sweep))+exp(-9.3*abs(sweep+.446))*.536;
       col+=apricot*glow*(.53*exp(-34.*line)+.135*exp(-6.17*line));
      }
     }
    }
    if(A.x>1.427&&A.y<1.395){
     float weather=noise(A.zy*vec2(162.,3.));
     col*=.786+.19*weather+.16*min(.74,A.y);
    }
   }
  }
  col+=color*emission;
  frag=vec4(col,1.);
 }`,'Clockmaker')
 // Specks and luminous fibres are depth tested against the actual mechanism.
 const airborne=program(common+`
 layout(location=0)in vec4 pos;
 layout(location=1)in vec4 props;
 out vec2 uv;
 out float lum;
 flat out float source;
 void main(){
  source=props.z;
  uv=props.xy;
  vec3 p=pos.xyz;
  float radius=pos.w;
  float opacity=.09+.28*props.w;
  if(source==0.){
   float phase=props.w*12.566+lock*.29;
   p.xy+=radius*vec2(4.*cos(phase),-4.81*lock+2.*sin(phase));
   // The air is still when the second hand jumps. Counter the moving frame.
   p.xy=rot(tick-5.*tau/60.)*p.xy;
  }else if(source==1.){
   p.y+=lead;
   opacity=1.11*smoothstep(-.21,.34,(eye.y-p.y)/length(eye-p));
  }else if(source==2.)opacity=.54;
  else if(source==3.){
   p.y+=127.5*(T-15.24);
   opacity=2.21*smoothstep(15.23,15.31,T);
  }else if(source==4.){
   p.y+=123.4*(T-15.63);
   opacity=2.27*smoothstep(15.62,15.75,T);
  }else if(source==5.){
   p.y=182.+93.*sin(.39*T);
   opacity=exp(-sq((T-4.7)*1.88))*1.21;
  }else if(source==6.)opacity=.58+exp(-sq((T-17.66)*10.));
  vec3 q=p-eye;
  float depth=dot(q,F);
  float size=radius/max(.01,depth*fov);
  if(source==0.){
   float blur=abs(1.-focus/max(.01,depth));
   opacity*=min(1.,size*res.y*.5)*(1.-smoothstep(.03,.121,size));
   float scatter=min(.014,depthOfField*blur*.38);
   opacity*=.24+.76*size/(size+scatter);
   size+=scatter;
  }else{
   opacity*=min(1.,size*res.y*.073);
   size=min(size,.51);
  }
  lum=opacity;
  vec2 ext=uv*max(4.5/res.y,size)*depth;
  if(source==1.||source==5.)ext.x*=1.59;
  gl_Position=vec4((vec2(dot(q,X),dot(q,U))/fov+ext)/vec2(aspect,1.),depth*1.000004-clipNear*2.,depth);
 }`,`
 in vec2 uv;
 in float lum;
 flat in float source;
 out vec4 frag;
 void main(){
  float r=length(uv);
  vec3 c=vec3(1.,.697,.385);
  float q=0.;
  if(source==0.){
   q=(1.-smoothstep(.27,.92,r))+.13*exp(-21.*abs(r-.75));
   c=vec3(1.,.869,.617);
  }else{
   q=.46*exp(-4.*r)+2.06*exp(-19.*r);
   if(source==1.||source==5.){
    q+=.56*exp(-128.*abs(uv.y)-3.9*abs(uv.x));
    c=vec3(1.,.741,.435);
   }
   if(source>2.&&source!=5.)c=vec3(1.,.356,.047);
  }
  frag=vec4(c*lum*q,0.);
 }`,'Suspended dust')
 let motes=[],order=[]
 function mote(p,r,k){
  let n=motes.length/8,a=R()
  for(let x of [-1,1])for(let y of [-1,1])motes.push(...p,r,x,y,k,a)
  order.push(n,n+1,n+2,n+2,n+1,n+3)
 }
 for(let i=0;i<704;i++)mote([(R()-.5)*3720,(R()-.5)*2380,66+R()*2430],.82+R()**4*6.3,0)
 for(let i=0;i<414;i++)mote([(R()-.5)*687,(R()-.1)*512,54+R()*316],.142+R()**5*.72,0)
 for(let i=0;i<824;i++)mote([(R()-.5)*96,88+R()*777,51.27+R()*38],.016+.11*R()**4,0)
 for(let s of [-1,1]){
  mote([s*1.046*cabScale,.12,trackHeight+1.48*cabScale],3.62,1)
  for(let j=64;j<852;j+=12)mote([s*4.2,j,50.816],1.46,2)
  mote([s*3.35,535,50.98],5.9,3)
  mote([s*3.35,579,50.98],5.7,4)
 }
 mote([16.8,0,51.54],112,5)
 mote([0,846,54.69],14,6)
 const moteField=mesh(motes,[4,4],order)
 motes=[];order=[]
 const lens=program(quadShader,common+`
 uniform sampler2D picture,depth;
 uniform float livePort;
 in vec2 uv;
 out vec4 frag;
 vec3 crystal(vec3 image,vec3 d,float depthNow){
  // Front surface of a convex watch glass. Entering the glass changes the focus.
  vec3 centre=vec3(0.,0.,-6495.);
  vec3 origin=eye-centre;
  float b=dot(d,origin);
  float disc=b*b-dot(origin,origin)+6630.*6630.;
  if(disc<0.)return image;
  float k=-b-sqrt(disc);
  vec3 hit=eye+d*k;
  if(k<=0.||length(hit.xy)>929.||k*dot(d,F)>depthNow+4.)return image;
  vec3 n=normalize(hit-centre),h=absolute(reflect(d,n));
  vec2 q=absolute(hit).xy;
  vec2 st=clamp(vec2(.543,.47)+vec2(.887,-1.26)*h.xy+vec2((lock-1.17)*.11,.0),vec2(.004),vec2(.996));
  vec3 carriage=textureLod(station,st,1.42+2.09*smoothstep(4.,6.1,T)).rgb;
  float grime=textureLod(metal,q*.0039,1.27).r-.49;
  float rim=pow(length(hit.xy)/928.,7.);
  float sweep=abs(h.x+.37*h.y+.18);
  float arc=exp(-31.*sweep)+.24*exp(-126.*abs(sweep-.042));
  float polish=.109+.089*rim+.089*grime+.053*(1.-abs(n.z));
  float dust=step(.968,hash(floor(q*.114)))*exp(-13.*length(fract(q*.114)-.5));
  vec3 col=image*(.959-.045*rim)+.022*grime+carriage*polish;
  col+=vec3(.741,.874,.973)*(.073*arc+.182*rim*rim+.15*dust);
  col+=apricot*exp(-65.*length(h.xy-vec2(-.15,.187)))*.43;
  return mix(image,col,smoothstep(2.,164.,k));
 }
 void main(){
  float inv=1.000002-texture(depth,uv).r;
  float distanceNow=clipNear/max(inv,.000001);
  float coc=depthOfField*min(1.146,abs(1.-focus/distanceNow));
  vec3 image=texture(picture,uv).rgb;
  if(coc*res.y>.91){
    vec2 pixel=vec2(1./aspect,1.);
    vec2 p=vec2(coc,0.);
    float sum=1.3;
    image*=sum;
    for(int i=0;i<${small?8:13};i++){
     p=mat2(-.737369,.675490,-.675490,-.737369)*p;
     vec2 st=uv+pixel*p*sqrt((float(i)+.45)/${small?'8.':'13.'});
     vec3 rgb=texture(picture,st).rgb;
     float w=1.+1.28*smoothstep(.54,1.,max(rgb.g,rgb.r));
     image+=rgb*w;sum+=w;
    }
    image/=sum;
  }else{
    vec3 a=textureOffset(picture,uv,ivec2(1,0)).rgb;
    vec3 b=textureOffset(picture,uv,ivec2(-1,0)).rgb;
    vec3 c=textureOffset(picture,uv,ivec2(0,1)).rgb;
    vec3 d=textureOffset(picture,uv,ivec2(0,-1)).rgb;
    vec3 avg=.25*(a+b+c+d);
    float contrast=length(image-avg);
    image=mix(image,avg,.34*smoothstep(.024,.476,contrast));
  }
  vec3 d=ray(uv);
  if(eye.z>55.)image=crystal(image,d,distanceNow);
  float flash=exp(-sq((T-17.714)*16.));
  vec2 z=(uv-.5)*vec2(aspect,1.)*max(1.,.8/aspect);
  image+=apricot*flash*exp(-length(z)*3.88);
  if(livePort>.5){
   // See the real server room through the socket rather than cutting to it.
   float radial=length(z)*max(.0,849.90-eye.y)*.822/3.24;
   float aperture=smoothstep(17.49,17.913,T)*(1.-smoothstep(.43,1.04,radial));
   aperture=mix(aperture,1.,smoothstep(17.927,17.994,T));
   vec3 bloom=apricot*(.194*exp(-6.4*length(z))+.64*exp(-10.*abs(.829-radial)));
   frag=vec4(image*(1.-aperture)+bloom*aperture*(1.-smoothstep(17.792,17.978,T)),1.-aperture);
   return;
  }
  // The lens at the needle's tip resolves into the live pair of the next shot.
  if(T>17.898){
   vec3 c=vec3(.031,.048,.067);
   float a=abs(z.x-.038+.065*sin(z.y*10.+2.45));
   c+=vec3(.164,.207,.264)*exp(-45.*a);
   vec2 shift=vec2(.0,.68*(T-18.));
   float e=length(z-vec2(-.024,-.09877)-shift),f=length(z-vec2(.0406,-.21982)-shift);
   c+=vec3(1.,.561,.132)*(exp(-e*33.)+exp(-f*31.))*2.1;
   image=mix(image,c,smoothstep(17.904,18.,T));
  }
  frag=vec4(image,1.);
 }`,'Crystal')
 // Monotone cubic rails for position and look-at. No handheld noise, no cuts.
 // Each row is time, camera XYZ, focal point XYZ and vertical half-angle tangent.
 const dolly=[
  [0,867,-210,3385,-67,34,43,.369],
  [1.42,772,-197,3008,-29,56,43,.368],
  [2.42,655,-152,2586,15,94,43,.366],
  [3.52,491,-92,1791,29,131,43,.357],
  [4.79,307,29,864,18,189,47,.349],
  [6.06,191,112,365,6,211,50,.334],
  [7.07,107,174,164,1,193,52,.327],
  [8,57.1,228,92.1,0,202,54,.336],
  [8.96,31.8,255.9,68.9,0,232.4,54.43,.361],
  [9.88,18.36,281.3,61.6,0,268.05,54.81,.388],
  [10.69,12.98,300.2,57.7,0,295.85,54.79,.396],
  [11.56,10.72,319.5,55.83,0,321.96,54.42,.411],
  [12.31,9.24,339.8,55.49,0,347.79,54.43,.441],
  [13.15,8.24,367.5,55.1,.54,385.66,54.51,.468],
  [13.91,6.02,407.3,54.86,1.43,436.8,54.23,.471],
  [14.72,2.19,462.4,54.73,.61,498.6,53.54,.451],
  [15.48,.37,530.4,54.62,.31,569,53.61,.417],
  [16.49,-.13,649.2,54.81,0,687,54.21,.412],
  [17.33,.018,767,54.69,0,799,54.65,.411],
  [17.59,0,813,54.69,0,848.7,54.69,.411],
  [17.72,0,834.3,54.69,0,849.9,54.69,.411],
  [17.91,0,847.6,54.69,0,849.9,54.69,.411],
  [18,0,849.43,54.69,0,849.9,54.69,.411]
 ]
 function keyframes(path,t){
  let i=1
  while(i<path.length-1&&path[i][0]<t)i++
  let a=path[max(0,i-2)],b=path[i-1],c=path[i],d=path[min(i+1,path.length-1)]
  let duration=c[0]-b[0],u=sat((t-b[0])/duration),v=1-u
  return b.map((x,j)=>{
   let left=(b[j]-a[j])/(b[0]-a[0]||1),mid=(c[j]-b[j])/duration,right=(d[j]-c[j])/(d[0]-c[0]||1)
   let incoming=mid*left<=0?0:2*left*mid/(left+mid)
   let outgoing=mid*right<=0?0:2*right*mid/(right+mid)
   if(i===1)incoming=mid
   return mix(x,c[j],smooth(u))+duration*u*v*(v*incoming-u*outgoing)
  })
 }
 function advance(t){
  if(t<0)return 0
  return sm(0,.126,t)+.112*sin(38.2*(t-.109))*exp(-13.7*max(0,t-.109))*sm(.074,.129,t)
 }
 const spin2=(p,a)=>[p[0]*cos(a)-p[1]*sin(a),p[0]*sin(a)+p[1]*cos(a),p[2]]
 return (seconds,aspect,mode)=>{
  let resume=mode==='resume',u=max(0,seconds),T=resume?2.757+.52*sm(0,4,u):min(u,18)
  let lock=resume?2.62+max(0,u-2.24):min(T,2.62)
  let on=resume?3+advance(u-2.24):advance(T-.42)+advance(T-1.42)+advance(T-2.42)
  let tick=(2+on)*TAU/60,a=tick-5*TAU/60
  let [,x,y,z,b,c,d,fov]=keyframes(dolly,T)
  if(resume){
   let k=sm(0,4,u)
   x=mix(262,581,k);y=mix(-171,-244,k);z=mix(1737,3027,k)
   b=mix(72,-9,k);c=mix(218,52,k);d=43;fov=.373
  }
  let eye=spin2([x,y,z],a),point=spin2([b,c,d],a)
  let bay=sm(9.46,11.31,T)*(1-sm(12.12,13.87,T))*(aspect<1?.84:.66)
  point=lerpVec(point,[2.36,32*T-51.24,55.28],bay)
  const staging=mode&&typeof mode==='object'
  if(staging){eye=spin2(mode.eye,tick);point=spin2(mode.aim,tick)}
  let F=norm(sub(point,eye))
  let axis=lerpVec([-sin(tick),cos(tick),0],[0,0,1],sm(3.48,8.68,T))
  let X=norm(cross(F,axis)),U=cross(X,F)
  if(staging&&mode.bank){
   X=add(mul(X,cos(mode.bank)),mul(U,sin(mode.bank)))
   U=cross(X,F)
  }
  let focus=hypot(...sub(point,eye))
  if(T>13.)focus=mix(focus,min(focus,23.),sm(13,15,T)*(1-sm(17.3,17.9,T)))
  let depthOfField=.0062+.0053*sm(3.7,8.4,T)-.0046*sm(11.25,14.8,T)
  let lead=resume?49:max(49,32*T-44)
  fov=staging?mode.zoom:fov*max(1,mix(.999,.80,sm(3.92,10.54,T))/aspect)
  let clipNear=min(2.1,max(.024,.006*focus))
  if(!lensTarget||lensTarget.width!==W||lensTarget.height!==H){
   if(lensTarget)lensTarget.free()
   lensTarget=fb(W,H)
   lensTarget.width=W;lensTarget.height=H
  }
  const uniforms={aspect,fov,tick,T,lead,clipNear,focus,lock,depthOfField,eye,F,U,X,res:[W,H]}
  const textures={station:maps.clockStation||maps.metal,metal:maps.metal,paper:maps.concrete,june:maps.june||maps.metal}
  lensTarget.bind()
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND)
  gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST)
  room(uniforms,textures);full()
  gl.enable(gl.DEPTH_TEST)
  paint({...uniforms,object:0,delta:0,stepY:0},textures)
  dial()
  paint({object:1})
  pointer()
  socket()
  if(T>2.78){
   let cutoff=T<13.5?48:eye[1]-113
   let first=max(0,floor((cutoff-64)/12))
   paint({stepY:32,delta:64});masts(25)
   paint({stepY:12,delta:64+first*12});studs(66-first)
   let before=48+max(0,floor((eye[1]-165)/1.32))*1.32
   let n=max(1,floor((845-before)/1.32))
   paint({stepY:1.32,delta:before});sleeper(n)
  }
  if(T>2.78&&T<14.38){
   paint({object:2,stepY:0,delta:0})
   cab()
   let pitch=-17.875*cabScale
   let cars=min(3,floor((lead-42)/(-pitch)))
   if(cars>0){paint({stepY:pitch,delta:pitch});carriage(cars)}
  }
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
  airborne(uniforms);moteField()
  gl.depthMask(true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
  gl.disable(gl.DEPTH_TEST)
  scene.bind()
  const livePort=T>17.49&&typeof shots!=='undefined'&&typeof buildShot==='function'&&typeof makeOptic==='function'
  if(livePort){
   if(!shots.optic)shots.optic=buildShot('optic')
   shots.optic(T-18,aspect)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  }
  lens({...uniforms,livePort:+livePort},{...textures,picture:lensTarget.t,depth:lensTarget.d})
  full()
  if(livePort){gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)}
 }
}
