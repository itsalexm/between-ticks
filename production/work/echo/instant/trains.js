// A sunrise in the palm of her hand.
// One carriage at human scale. Beyond it, the carriage windows are the threads
// of a crooked star. The camera can only see that shape from the right place.
function makeParallel(){
 const R=rng(3371382368),bay=4.28 // Keep the original city's lighting seed.
 const ink=0x101619,charcoal=0x2a3030,silver=0xbdb8ab,bright=0xe0dbc7,steel=0x6b7371,
       red=0xc63c1c,oxide=0x792719,black=0x0a0f12,honey=0xffbd72,lemon=0xffedca
 let G=geom(),lensBuffer,leaf=0
 // Rounded castings on the doors and the main glazing.
 function rectangle(x,y,z,w,h,r,n=5){
  let points=[]
  for(let i=0;i<4;i++){
   let cx=x+(i===0||i===3?1:-1)*(w/2-r),cy=y+(i<2?1:-1)*(h/2-r)
   for(let k=0;k<=n;k++){
    let a=PI*.5*(i+k/n)
    points.push([cx+r*cos(a),cy+r*sin(a),z])
   }
  }
  return points
 }
 function link(A,B,c,m=.56,r=.29,e=0,k=leaf){
  for(let j=0;j<A.length;j++){
   let i=(j+1)%A.length
   G.quad(A[j],A[i],B[i],B[j],c,m,r,e,k)
  }
 }
 function plate(x,y,z,w,h,c,m=.43,r=.33,e=0,k=leaf){
  let a=x-w*.5,b=x+w*.5,u=y-h*.5,v=y+h*.5
  G.quad([a,u,z],[b,u,z],[b,v,z],[a,v,z],c,m,r,e,k)
 }
 function trim(x,y,z,w,h,door){
  let last
  for(let [v,rad,z0,c,m=.48,r=.23] of [
   [0,.001,0],[.042,.094,0,door?steel:charcoal],[.079,.101,.005,door?charcoal:ink],
   [.091,.109,.012,steel,.77],[.098,.106,.014,bright,.82],[.113,.104,.006,ink],
   [.121,.1,-.004,black],[.122,.095,-.046,charcoal],[.129,.089,-.048,black]]){
   let next=rectangle(x,y,z+z0,w-2*v,h-2*v,rad,door?3:6)
   if(last)link(last,next,c,m,r)
   last=next
  }
 }
 // A wide centre pane, two half doors, rounded roof and ribbed stainless return.
 const bw=2.72,bh=1.876
 trim(0,0,0,bw,bh,false)
 plate(0,0,-.079,bw-.238,bh-.241,black,.03,.1,0,1)
 G.box(0,.993,-.059,bw,.11,.116,silver)
 G.box(0,-1.374,-.073,bw,.874,.144,silver)
 G.box(0,-1.826,-.119,bw,.147,.173,steel)
 plate(0,-1.092,.001,bw,.245,red)
 plate(0,-1.202,.002,bw,.022,oxide)
 plate(0,-.981,.002,bw,.014,0xff6b45,.16,.3,.09)
 for(let j=0;j<4;j++){
  let y=-1.437-.064*j
  G.box(0,y,-.011,bw,.031,.038,steel)
  plate(0,y+.011,.009,bw,.007,bright,.84,.22)
 }
 for(let s of [-1,1]){
  let x=s*1.758
  G.box(s*1.376,-.36,-.035,.032,2.797,.069,ink)
  G.box(s*1.405,-.36,-.066,.028,2.797,.079,charcoal)
  // A handed pair of leaves. The cabin behind each pane stays put.
  G.type(leaf=6*s)
  trim(x,-.087,-.042,.681,1.586,true)
  plate(x,-.087,-.858,2.702,1.976,0x967549,.11,.56,.15,8*s)
  G.box(x,.879,-.088,.683,.348,.091,silver)
  G.box(x,-1.331,-.087,.683,.899,.09,silver)
  plate(x,-1.098,-.04,.681,.24,red)
  plate(x,-1.206,-.038,.681,.023,oxide)
  G.box(2.124*s,-.352,-.099,.036,2.82,.126,black)
  G.box(2.099*s,-.342,-.066,.012,2.844,.068,bright)
  G.box(2.114*s,-.343,-.048,.012,2.816,.043,steel)
  plate(x,-1.657,-.039,.656,.038,steel)
  plate(x,-1.591,-.04,.632,.012,bright)
  plate(2.034*s,-1.09,-.037,.095,.105,oxide)
  plate(2.034*s,-1.086,-.035,.031,.057,red,.44,.21,.56)
  for(let j of [-1,1])for(let y of [-1.679,.883]){
   G.disc(x+j*.291,y,-.039,.011,steel)
   G.disc(x+j*.291,y+.003,-.037,.006,ink)
  }
  G.type(leaf=0)
  G.box(x,.996,-.035,.724,.056,.072,steel)
  plate(x,1.002,.003,.701,.013,bright)
  G.box(x,-1.853,-.139,.761,.154,.292,ink)
  G.box(x,-1.81,-.041,.773,.026,.148,steel)
  G.box(x,-1.788,-.002,.773,.008,.081,bright)
  G.box(s*1.349,-.34,-.008,.014,2.715,.06,steel)
  plate(1.349*s,-.34,.024,.004,2.715,bright,.85,.19)
  G.box(s*2.055,1.084,.021,.172,.111,.044,black)
  plate(s*2.083,1.087,.046,.084,.032,0xff6b24,.27,.25,1.61,3)
 }
 G.box(0,1.087,-.071,bay,.104,.146,red)
 G.box(0,1.146,-.102,bay,.037,.184,ink)
 let edge=[[1.16,-.01],[1.218,-.027],[1.267,-.058],[1.324,-.11],[1.379,-.19],
  [1.421,-.311],[1.459,-.543],[1.492,-1.51],[1.459,-2.47],[1.39,-2.842],[1.27,-2.95],[1.11,-3.]]
 for(let j=1;j<edge.length;j++){
  let [y,z]=edge[j-1],[v,k]=edge[j]
  G.quad([-bay/2,y,z],[bay/2,y,z],[bay/2,v,k],[-bay/2,v,k],silver,.63,.31)
 }
 G.box(0,-.361,-2.973,bay,2.95,.058,steel)
 G.box(0,-1.947,-1.5,bay,.179,2.814,ink)
 G.box(0,-2.22,-1.54,bay-.22,.477,1.917,charcoal)
 G.box(0,-2.508,-1.446,bay,.136,2.752,ink)
 G.box(0,-2.453,-.213,bay,.101,.162,steel)
 for(let j=0;j<9;j++){
  let x=j*.471-1.928
  G.box(x,-2.206,-.388,.127,.461,.124,black)
  G.box(x,-2.189,-.307,.047,.325,.044,steel)
  G.box(x,-2.443,-.241,.166,.029,.092,j===2?honey:charcoal,.46,.27,j===2?.76:.04)
 }
 for(let j=0;j<6;j++){
   G.box(0,-2.221-.038*j,-.547,bay-.23,.014,.089,ink)
   G.box(.09,1.514,-1.22-.217*j,3.46,.054,.167,steel)
 }
 G.type(leaf=9)
 for(let s of [-1,1]){
  G.box(0,-2.568,-1.498+s*.78,bay,.119,.118,0x878579)
  G.box(0,-2.696,-1.498+s*1.35,bay,.176,.141,ink)
  G.box(0,-2.706,-1.498+s*1.35,bay,.043,.145,steel)
 }
 for(let j=0;j<6;j++)G.box(-1.72+j*.715,-2.628,-1.453,.208,.078,2.68,charcoal)
 const shell=G.finish()
 G.type(leaf=0)

 // A row of commuters beyond the near panes. Their head and clothing
 // movement is phase delayed between cars.
 function traveller(style){
  let dark=[0x192028,0x211d1b,0x112727][style],scarf=[0x9b3822,0x695235,0x792828][style]
  function loop(y,dx,dz,rx,rz){
   let v=[]
   for(let j=0;j<12;j++){
    let a=TAU*j/12
    v.push([dx+rx*sin(a),y,dz+rz*cos(a)])
   }
   return v
  }
  function turn(c,rows){
   let last
   for(let r of rows){
    let pts=loop(...r)
    if(last)link(last,pts,c,.059,.72)
    last=pts
   }
  }
  turn(dark,[[-1.41,0,-.05,.254,.127],[-.774,.007,0,.237,.149],[-.459,0,0,.265,.179],
   [-.406,-.003,0,.264,.181],[-.361,-.008,0,.262,.181],[-.32,-.011,0,.255,.174],
   [-.291,-.01,0,.239,.169],[-.267,-.009,0,.212,.153],[-.252,-.008,0,.184,.144],
   [-.232,-.007,.012,.149,.121],[-.214,-.007,.014,.123,.103],[-.201,0,.011,.092,.088]])
  turn(scarf,[[-.309,0,0,.169,.193],[-.258,-.011,.013,.174,.19],[-.194,-.004,.014,.15,.144],[-.151,-.007,.014,.092,.092]])
  turn(0x795443,[[-.205,-.004,.021,.064,.068],[-.167,-.012,.031,.068,.096],[-.112,-.011,.039,.102,.106],
   [-.044,-.006,.043,.113,.118],[.018,0,.041,.113,.106],[.096,0,.045,.083,.083],[.124,0,.051,.028,.018]])
  turn(0x161415,[[-.189,.015,-.038,.083,.043],[-.124,.012,-.01,.114,.084],
   [.007,-.003,.018,.122,.139],[.096,.005,.018,.098,.108],[.13,0,.014,.05,.053],[.134,0,.014,.01,.009]])
  if(style===1)turn(charcoal,[[-.006,0,.036,.145,.171],[.017,-.012,.037,.143,.179],[.047,-.021,.03,.131,.149],[.099,-.032,.021,.09,.111],[.132,-.046,.012,.021,.018]])
  if(style===0)turn(dark,[[.019,0,.041,.127,.143],[.064,0,.04,.131,.149],[.071,0,.039,.123,.141],[.127,.009,.051,.114,.123],[.162,.026,.057,.051,.048],[.171,.031,.053,.013,.012]])
  if(style===2)turn(0x201c16,[[-.422,.124,-.019,.038,.04],[-.329,.084,-.033,.047,.036],[-.195,.107,-.036,.043,.072],[-.136,.072,-.032,.031,.056]])
  return G.finish()
 }
 const people=[0,1,2].map(traveller)
 // Cubic guide for the rail bundle. It shares the tilt and the uneven points
 // of June's embroidery. The lower inner arc passes through the hero train.
 const outline=[[0,-.438],[.657,-.784],[.438,-.146],[1.03,.338],[.247,.352],
  [-.129,.995],[-.301,.267],[-.946,.149],[-.408,-.176],[-.584,-.851]]
 const centre=.438*256,count=small?112:161
 const extent=bay*12.5
 function guide(t){
  t=mod(t,10)
  let i=floor(t),u=t-i,p=outline[mod(i-1,10)],q=outline[i],r=outline[(i+1)%10],s=outline[(i+2)%10]
  let w=.397
  return q.map((v,j)=>mix(v,r[j],smooth(u))+u*(1-u)*w*((r[j]-p[j])*(1-u)-u*(s[j]-q[j])))
 }
 // Fill the GPU buffers directly. A transient array of boxed coordinates is
 // prohibitively large when all the city districts have been loaded on mobile.
 const detail=j=>small?(j<20?140:j<69?94:72):(j<17?210:j<31?164:j<65?132:j<107?98:74)
 const simple=j=>j>0&&(small||j>51)
 let faces=0,loops=0
 for(let j=0;j<count;j++){
  let f=simple(j)?5:7
  faces+=f*detail(j);loops+=f
 }
 let data=new Float32Array((faces+loops)*24)
 let indices=new Uint32Array(faces*6)
 let di=0,ii=0
 const beads=[],connections=[],route=[]
 // The same narrow pane carries the sunrise from the platform through
 // the first bend. Sample the actual track, including its bank and turn.
 function coachAt(s){
  let i=1
  while(i<route.length-1&&s>route[i][0])i++
  const [from,a]=route[i-1],[to,b]=route[i]
  return lerpVec(a,b,sat((s-from)/(to-from)))
 }
 function beacon(p,scale,k,phase,seed){
  let n=beads.length/9
  for(let a of [-1,1])for(let b of [-1,1])beads.push(...p,a,b,scale,k,phase,seed)
  connections.push(n,n+1,n+2,n+1,n+2,n+3)
 }
 function braid(j){
  const N=detail(j)
  let group=floor(j/8),lane=j%8,seed=R()
  let h=lane*5.12+group*(small?65.2:55.2)
  let roll=group*.83, magnitude=sm(0,107,h)
  let phase=group*2.431
  let dist=.41*group*group
  let angle=magnitude*(.128*sin(roll*1.3)+.114*sin(roll*.82)+.00108*h)
  let size=(j===0?1:1+.18*sin(group*1.53))
  let drift=sin(phase)
  function path(t){
   let a=t*TAU/10,v=guide(t),L=min(t,10-t),boot=1-sm(.32,.783,L)
   let depth=-.472*h-7.1*group-dist-14*(1.-cos(2*a))-27*(1.-cos(3*a))
   depth-=magnitude*(64.+39.*cos(roll+3.*a)+25.*cos(a*4.+.14*group))
   depth+=sin(.61*lane+phase)*6.17*magnitude
   let offset=h*(1.+.044*sin(3.*a+group))
   let x=v[0]*256.+offset*sin(a)
   let y=v[1]*256.-offset*cos(a)
   let c=cos(angle),s=sin(angle)
   let p=[(x*c-y*s),centre+(x*s+y*c),depth-1.5]
   let w=boot*(1-sm(1,11,j))
   p[0]=mix(p[0],(t<=5?t:t-10)*200.,w)
   p[1]=mix(p[1],-h*.69,w)
   p[2]=mix(p[2],-1.5-j*6.31,w)
   return p
  }
  let curve=[],lengths=[0],prior
  for(let i=0;i<=N;i++){
   let p=path(i*10/N)
   if(j===0){
    if(i===Math.ceil(N*extent/2000))p=[extent,0,-1.5]
    if(i===N-Math.ceil(N*extent/2000))p=[-extent,0,-1.5]
   }
   curve.push(p)
   if(prior)lengths.push(lengths[i-1]+hypot(...sub(p,prior)))
   prior=p
  }
  let total=lengths[N],crossSection=[[-2.69,1.15],[-1.97,1.51],[1.08,1.51],[1.48,1.07],[1.48,-1.02],[1.12,-1.51],[-2.59,-1.51],[-2.69,1.15]]
  // Each strip has a complete chassis, side, rolled shoulder and roof. Distant
  // windows are resolved analytically in the shader to avoid millions of meshes.
  let strips=simple(j)?[0,1,3,5,6]:[0,1,2,3,4,5,6]
  let section=(q,roll)=>{
   let [u,v]=q
   return [(u*cos(roll)+v*sin(roll))*size,(v*cos(roll)-u*sin(roll))*size]
  }
  let prev=[]
  for(let i=0;i<=N;i++){
   let t=i/N,a=t*TAU,p=curve[i]
   let tangent=norm(sub(curve[(i+1)%N],curve[(i+N-1)%N]))
   if(j===0&&abs(p[0])===extent&&p[1]===0)tangent=[1,0,0]
   let side=norm(cross([0,0,1],tangent)),front=cross(tangent,side)
   let twist=(.37*sin(2.*a+roll)+.47*sin(3*a-phase)+.178*drift)*min(1,h*.09+sm(.029,.086,min(t,1-t)))
   let verts=crossSection.map(q=>{
    let [u,v]=section(q,twist)
    return add(p,add(mul(side,u),mul(front,v)))
   })
   let s=lengths[i]
   if(j===0)route.push([s,lerpVec(verts[1],verts[2],1.97/3.05)])
   if(j===0&&i===0||j===1&&i===0)beacon(add(p,mul(front,1.56)),2.1,j,t,seed)
   if(i<N&&i%(small?8:5)===0&&(j>0||min(t,1-t)>.045)){
    let q=add(verts[2],mul(front,.61))
    beacon(q,3.38+R()*5.31,j,t,R())
   }
   for(let b of strips){
    let m=simple(j)&&b===1?3:simple(j)&&b===3?5:b+1
    let normal=norm(cross(tangent,sub(verts[m],verts[b])))
    let start=di/12
    for(let f of [b,m]){
     let coord=b===1||b===5?crossSection[f][0]:[b,m].indexOf(f)
     let d=j===0&&t>.82?s-total:s
     data.set([...verts[f],...normal,d,coord,t,j+1,b,seed],di);di+=12
    }
    let inside=j===0&&(i<=Math.ceil(N*extent/2000)||i>N-Math.ceil(N*extent/2000))
    if(i&&!inside){
      let a0=prev[b]
      indices.set([a0,a0+1,start,start,a0+1,start+1],ii);ii+=6
    }
    prev[b]=start
   }
  }
 }
 for(let i=0;i<count;i++)braid(i)
 const world=mesh(data,[3,3,3,3],indices.subarray(0,ii))
 data=null;indices=null
 const embers=mesh(beads,[3,3,3],connections)
 beads.length=0;connections.length=0
 // The answering rhythm propagates from the adjacent bay into the strands.
 const knocks=[2.57,3.81,5.06,6.01,6.91,7.84,8.54,10.49,11.91,12.8,13.45,14.218]
 function triple(t,start){
  let q=t-start
  if(q<-.081||q>1.62)return 0
   return sm(-.16,.025,q)*exp(-3.11*max(0,q))
 }
 const shared=`
 const float tau=6.28318530718;
 uniform float T,ratio,zoom,clipDist,focus,hero,burst,hot,flash,mid,release,bend;
 uniform float travel;
 uniform vec3 coach;
 uniform vec2 resolution;
 uniform vec3 eye,X,Y,F;
 uniform vec4 beatA,beatB,beatC;
 uniform sampler2D iron,wall,env;
 const vec3 day=vec3(.39,.615,.827),sunset=vec3(1.,.531,.163),gold=vec3(1.,.346,.063);
 float sq(float x){return x*x;}
 float sat(float f){return clamp(f,0.,1.);}
 float rnd(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1099,.13787));
  q+=dot(q,q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
  vec2 q=floor(p),t=fract(p);
  t=t*t*(3.-2.*t);
  return mix(mix(rnd(q),rnd(q+vec2(1,0)),t.x),mix(rnd(q+vec2(0,1)),rnd(q+1.),t.x),t.y);
 }
 vec4 project(vec3 p){
   if(bend>.0){
     vec2 dp=p.xy-vec2(.0,112.18);
     float r=max(.02,length(dp));
     float depth=-p.z;
     float orb=181.+.186*abs(depth)+.066*r;
     float phase=bend*bend*(4.4+1.49*exp(-.0031*r))-.000538*depth*bend;
     vec2 orbit=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*dp;
     float q=mix(r,orb,bend);
     p.xy=orbit*(q/r)+vec2(.0,112.18);
     p.z+=bend*(.4*depth+5.*sin(r*.0078));
   }
   vec3 v=p-eye;
  float d=dot(v,F);
  return vec4(dot(v,X)/(ratio*zoom),dot(v,Y)/zoom,d*1.000004-2.*clipDist,d);
 }
 vec3 ray(vec2 uv){
  return normalize(F+(X*(uv.x-.5)*ratio+Y*(uv.y-.5))*(zoom*2.));
 }
 vec3 air(vec3 v){
  float sky=max(0.,dot(v,normalize(vec3(-.23,.37,-1.))));
  return vec3(.031,.053,.079)+vec3(.104,.167,.222)*pow(sky,6.)+vec3(.048,.067,.075)*exp(-4.*abs(v.y));
 }
 // Spill through the far end of the platform. Every surface beyond the
 // train shares this world-space boundary as the camera draws out of it.
 float platformDrift(){return 3.6*sq(max(.0,T-6.18));}
 float outside(vec3 d){
  float station=eye.x+(eye.z+5.3)*d.x/max(.05,-d.z)+platformDrift();
  return hero+(1.-hero)*smoothstep(4.87,6.41,T)*smoothstep(13.,32.,station);
 }
 vec3 hall(vec3 d){
  vec2 p=d.xy/max(.11,-d.z);
  float r=abs(fract((p.x+p.y*.79)*1.19)-.5);
  vec3 b=air(d)*(.52+.36*smoothstep(.015,.1,r))+.08*day*noise(p*4.);
  float arch=abs(fract((p.y+.407*p.x*p.x)*3.9)-.5);
  b*=.59+.35*smoothstep(.05,.136,arch);
  for(int j=0;j<7;j++){
   float k=float(j);
   vec2 delta=p-vec2(-1.176+.411*k,.179+.038*k);
   b+=sunset*(.83*exp(-48.*length(delta))+.24*exp(-8.3*length(delta)));
  }
  return b;
 }
 float ignition(){return smoothstep(5.,7.57,T)*(1.-smoothstep(10.04,11.88,T));}
 vec3 coachLight(float longitudinal,float y){
  float d=longitudinal-12.84;
  float core=exp(-.78*d*d);
  float spill=exp(-.057*d*d);
  return ignition()*(vec3(1.,.554,.167)*(.38*spill+1.68*core)*(1.+hot*.18)+
   vec3(1.,.789,.42)*1.86*core*exp(-3.81*abs(y-.09)));
 }
 vec3 stationMist(vec3 c,vec3 v,float depth){
  if(T<=5.32||T>=11.45)return c;
  float rush=smoothstep(5.32,7.82,T)*(1.-smoothstep(9.13,11.45,T));
  float central=pow(max(.0,dot(v,normalize(coach-eye))),17.);
  float horizon=exp(-3.1*abs(v.y+.084));
  float haze=rush*smoothstep(16.,181.,depth)*(.08+.155*horizon+.136*central);
  return mix(c,vec3(.195,.277,.374)+vec3(.246,.121,.032)*central,haze);
 }
 // A continuous finish from the bolted carriages to their lighter
 // curved geometry. All detail is in metres along the moving train.
 vec3 carriage(float x,float y,vec3 reflected,float pulse){
  float bay=floor((x+2.14)/4.28);
  float gap=abs(x-4.28*bay);
  float seed=rnd(vec2(bay,5.));
  float salt=rnd(vec2(bay,183.));
  float shine=exp(-12.*abs(reflected.y-.438))+.37*pow(max(.0,reflected.z),12.);
  float clear=(1.-smoothstep(1.182,1.277,gap))*(1.-smoothstep(.767,.857,abs(y)));
  float leaf=(1.-smoothstep(.182,.258,abs(gap-1.758)))*(1.-smoothstep(.584,.706,abs(y+.087)));
  float stripe=1.-smoothstep(.092,.154,abs(y+1.094));
  float cap=smoothstep(1.006,1.054,y);
  vec3 cold=vec3(.158,.148,.132)+day*(.021+.105*shine);
  cold*=.49+.51*smoothstep(-1.92,-1.27,y);
  cold*=1.-.78*(1.-smoothstep(.005,.065,abs(gap-2.14)));
  vec3 shell=mix(cold,vec3(.37,.056,.019),max(stripe,cap));
  shell*=1.-.74*step(abs(y),.914);
  shell+=vec3(.094,.066,.033)*exp(-24.*abs(y+1.369));
  shell+=sunset*.564*exp(-10.*abs(gap-2.08)-21.*abs(y-1.046));
  vec3 room=mix(vec3(1.,.493,.179),vec3(1.,.628,.301),salt)*(.397+.218*seed+.087*salt+.144*pulse);
  room+=vec3(1.,.701,.372)*exp(-12.*abs(y-.632))*.29;
  room*=.873+.23*smoothstep(-.81,.416,y);
  float head=abs(gap-1.749-.047*cos(bay+.72*T));
  float commuter=.44*(1.-smoothstep(.127,.203,head))*smoothstep(-.147,.091,.16*salt-y);
  vec3 c=mix(shell,room,clear+leaf*(.826-commuter));
  return c+coachLight(x,y)*(.044+.446*clear+.14*leaf);
 }
 vec3 reflectRoom(vec3 h,float rough){
  vec3 c=textureLod(env,clamp(vec2(.49,.5)+vec2(-.46,-.68)*h.xy,vec2(.025),vec2(.975)),3.+rough*3.4).rgb;
  float lamp=exp(-abs(h.y-.577)*29.)+.64*exp(-abs(h.y-.472)*36.);
  return c*vec3(.64,.708,.782)+lamp*vec3(.67,.751,.87)+sunset*.44*max(0.,h.y);
 }
 vec3 horizon(){
  float swing=smoothstep(9.67,17.881,T);
  return vec3(mix(523.,-513.,swing),mix(331.,-61.,swing),-2150.);
 }
 vec3 beaconDir(){return normalize(horizon()-eye);}
 vec3 airlight(vec3 v){
  float wave=max(0.,dot(beaconDir(),v));
  return mix(vec3(.46,.719,1.),vec3(1.,.598,.216),max(burst,mid*.76))*(.074*pow(wave,12.)+.092*pow(wave,61.)+.129*burst*pow(wave,367.));
 }
 float reply(float lane,float t){
  // Each neighbouring train is slightly ahead of the preceding one.
  float d=abs(t-.5);
  float contact=abs(.5-d);
  float time=T+lane*.012;
  float dusk=smoothstep(8.12,13.26,time);
  float sweep=time-8.2-lane*.043-contact*2.1;
  float a=step(.02,sweep)*exp(-2.65*abs(fract(sweep*.82)-.42));
  float strike=exp(-sq(10.*(T-14.832+.0017*lane-.14*contact)));
  float wave=exp(-sq((T-14.49-.014*lane-.66*contact)*3.7));
   return hero*(.124+.39*a+hot*.34)+dusk*(.71*strike+.38*flash+.93*wave)+bend*.286;
 }
 `
 // Apartments, plant rooms, rooftop lanterns and lift shafts. The upper and
 // lower districts have opposite gravity. A second, distant skyline lives
 // in the opening between them. Depth gives each witness a different horizon.
 const skyline=(()=>{
  let vertices=[],indices=[]
  function layer(y,x,z){
   let B=vertices.length/3
   for(let [u,v] of [[-x,z],[x,z],[x,-z],[-x,-z]])vertices.push(u,y,v)
   if(B>0)for(let j=0;j<4;j++){
    let a=B+j,b=B+(j+1)%4
    indices.push(a-4,b-4,b,b,a,a-4)
   }
  }
  layer(-2.1,.51,.51)
  layer(1,.5,.5)
  layer(1,.342,.341)
  layer(1.047,.342,.341)
  layer(1.047,.071,.087)
  layer(1.131,.071,.087)
  return mesh(vertices,[3],indices)
 })()
 const towers=program(shared+`
 layout(location=0)in vec3 position;
 uniform float blocks;
 out vec3 P,local;
 flat out vec4 size;
 flat out vec3 appearance;
 void main(){
  float j=float(gl_InstanceID);
  float sector=mod(j,4.);
  float n=floor(j/4.),row=floor(n/blocks),col=mod(n,blocks);
  float a=sector*tau*.25;
  float rx=rnd(vec2(j,17.)),ry=rnd(vec2(j,23.)),rz=rnd(vec2(j,33.));
  float choice=rnd(vec2(j,63.)),kind=rnd(vec2(j,83.));
  float longSide=mod(sector,2.);
  float spacing=mix(1531.,1271.,longSide)/blocks;
  float x=(col-.5*blocks+rx*.83)*spacing;
  float z=-104.-row*72.-42.*rz;
  float h=45.+94.*pow(ry,2.63)+28.*rx;
  float inner=step(9.5,row);
  float r=mix(327.,514.,longSide)+61.*sin(.733*row+sector)+28.*cos(x*.008+row);
  r+=row*4.;
  if(row<1.){
    r+=31.*cos(x*.013+sector*2.101);
    h*=.72;
  }
  if(inner>.5){
    z-=1110.+68.*(row-10.);
    h*=.81;
    float lane=cos(sector+row*4.3);
    r=mix(198.,311.,longSide)+32.*lane;
    if(sector==0.)r-=32.;
    x*=.784;
    spacing*=.784;
  }else if(row>6.)r-=42.;
  float H=max(.01,h);
  float D=spacing*(.79+rz*.754);
  float W=spacing*(.642+.43*rx);
  float factor=(627.-z)/627.;
  // Small local lean, most visible when flying between the parallel trains.
  float bank=.047*sin(sector*2.3)+.063*cos(row*2.38+sector*.64);
  a+=bank;
  vec2 axis=vec2(cos(a),sin(a)),up=vec2(-axis.y,axis.x);
  vec3 p=position*vec3(W,H,D);
  if(p.y>H+1.&&kind<.41)p.y=mix(H,p.y,.42);
  vec2 rooted=axis*(x+p.x)+up*(p.y-r);
  p=vec3(rooted*factor+vec2(0.,112.),p.z*factor+z);
  P=p;local=position;
  size=vec4(W,H,D,inner);appearance=vec3(rx,ry,kind);
  gl_Position=project(p);
 }`,shared+`
 in vec3 P,local;
 flat in vec4 size;
 flat in vec3 appearance;
 out vec4 frag;
 void main(){
  vec3 view=P-eye;
  float dist=length(view);
  vec3 v=view/dist;
  float seed=appearance.x,style=appearance.y,kind=appearance.z;
  float y=local.y;
  float side=step(abs(local.z),abs(local.x));
  float unit=mix(local.x,local.z,side);
  float dim=mix(size.x,size.z,side);
  float flank=mix(.73,1.,side);
  vec2 st=vec2(unit*dim*(.29+style*.252),y*size.y*(.194+seed*.134));
  if(kind<.314)st.x*=.61;
  vec2 d=fwidth(st);
  vec2 cell=fract(st);
  float floorId=floor(st.y);
  float group=rnd(vec2(floorId,style+.73));
  float lit=rnd(floor(st)+vec2(floor(99.*seed),floor(127.*style)));
  float exposed=step(mix(.774,.343,group),lit);
  float fade=smoothstep(.126,.77,max(d.x,d.y));
  vec2 f=clamp(.46*d,vec2(.034),vec2(.243));
  vec2 opening=smoothstep(vec2(.21,.23)-f,vec2(.21,.23)+f,cell)*(1.-smoothstep(vec2(.933,.854)-f,vec2(.933,.854)+f,cell));
  float pane=opening.x*opening.y;
  float hue=rnd(vec2(floorId,seed));
  float shadow=.32+.68*smoothstep(-.48,.83,y);
  float vertical=step(.49,fract(st.x*.35));
  vec3 body=vec3(.032,.056,.079)*(.54+style*.68)*flank;
  body+=vec3(.013,.024,.033)*vertical*(1.-fade);
  body+=day*.04*step(.948,cell.y)*(1.-fade);
  float cluster=rnd(floor(st*vec2(.36,.292))+seed*157.);
  float lighting=mix(exposed*pane,.127+.067*seed+.041*cluster,fade);
  float amber=step(.29,kind);
  vec3 lamp=mix(vec3(.337,.608,.823),vec3(1.,.57,.274),amber);
  lamp=mix(lamp,vec3(1.,.884,.62),.44*group);
  float flare=.781+.39*hue+.217*cos(T*.831+seed*124.);
  lighting*=mix(flare,.717+.367*seed,fade);
  float answer=.28*exp(-sq((T-14.78-.61*seed)*3.41));
  float life=smoothstep(.63,.998,sin(T*2.73+lit*3.891+style*827.));
  float advance=exp(-sq((fract(T*.228+dot(P,vec3(.0028,.00169,.000611)))-.5)*9.81));
  float lift=exp(-sq((fract(T*(.143+.071*style)+seed*19.3)-y)*15.71));
  float room=step(.82,seed)*smoothstep(.57,.981,style)*life;
  vec3 color=body+lamp*lighting*(1.091+answer+release*.33+.794*advance+.617*life);
  color+=sunset*(.093+.14*lift)*room;
  float shaft=exp(-dim*6.*abs(unit+.469));
  color+=lamp*shaft*(.234+.651*step(.836,style)+2.36*lift);
  color+=mix(day,vec3(1.,.08,.016),step(.54,style))*exp(-size.y*1.981*abs(y-.95))*(.63+.73*advance);
  if(y>=1.){
   color=(body+day*.053)*(1.+.31*kind);
   color+=vec3(1.,.118,.021)*step(1.08,y)*(.54+1.147*smoothstep(.34,.98,sin(T*3.7+seed*30.)));
  }
  float damp=mix(.89,.67,size.w);
  color*=shadow*damp;
  vec3 haze=air(v)*.704+airlight(v)*mix(.437,.897,size.w);
  float t=exp(-.000526*dist);
  vec3 glow=mix(haze,color,t);
  glow+=airlight(v)*(.076+.31*size.w)*(1.-shadow*.37);
  glow+=lamp*lighting*(advance*.169+.107*seed);
  glow=stationMist(glow,v,dist);
  if(hero<1.)glow=mix(hall(v),glow,outside(v));
  frag=vec4(glow,1.);
 }`,'Winter districts')
 const sky=program(quadShader,shared+`
 in vec2 uv;
 out vec4 frag;
 void main(){
  vec3 d=ray(uv);
  vec3 c=air(d);
  vec2 p=d.xy/max(.11,-d.z);
  if(T>4.87){
   vec2 q=p*.91+vec2(T*.0013,.1);
   float vapour=.39*noise(q*3.6)+.28*noise(q*7.46)+.21*noise(q*20.4)+.1*noise(q*44.);
   float level=exp(-1.49*length(p-vec2(-.38,.28)));
   c=vec3(.046,.083,.133)+vec3(.223,.319,.387)*(vapour*.76+.36)*level;
   c+=day*.064*exp(-5.*abs(p.y+.037*sin(9.*p.x)))*vapour;
   float sun=max(0.,dot(beaconDir(),d));
   vec2 q2=p-vec2(.025,-.016);
   float gas=.222*noise(q2*86.)+.78*vapour;
   vec3 sunlight=airlight(d)*(.91+.49*gas)+vec3(1.,.592,.262)*burst*pow(sun,691.)*.213;
   c+=sunlight;
   c+=mix(day,vec3(1.,.731,.401),max(burst,.87*mid))*pow(sun,1610.)*(.285+.254*burst);
   c+=mid*vec3(.121,.047,-.034)*pow(sun,26.)*(.82+.278*gas);
   c+=vec3(.32,.44,.58)*gas*.26;
  }
  c=stationMist(c,d,999.);
  if(hero<1.)c=mix(hall(d),c,outside(d));
  frag=vec4(c,1.);
 }`,'Platform mist')
 const strands=program(shared+`
 layout(location=0)in vec3 pos;
 layout(location=1)in vec3 n;
 layout(location=2)in vec3 coords;
 layout(location=3)in vec3 tag;
 out vec3 P,N,q;
 flat out vec3 label;
 void main(){
  P=pos;N=n;q=coords;label=tag;
  gl_Position=project(P);
 }`,shared+`
 in vec3 P,N,q;
 flat in vec3 label;
 out vec4 frag;
 void main(){
  float k=label.x-1.,part=label.y,seed=label.z;
  vec3 v=P-eye;
  float dist=length(v);
  v/=dist;
  vec3 n=faceforward(normalize(N),v,N);
  float flank=pow(1.-abs(dot(n,v)),3.);
  vec3 h=reflect(v,n);
  float pulse=reply(k,q.z);
  float flight=T-7.;
  float dir=seed>.45?1.:-1.;
  float speed=8.+17.*seed;
  float along=q.x+(part==6.?0.:k<.5?-travel:37.*k+flight*dir*speed);
  float run=mod(along+2.14,75.28);
  float car=floor((along+2.14)/17.12);
  float stop=abs(run-71.86);
  float cell=floor((along+2.14)/4.28);
  float id=rnd(vec2(cell,k+5.));
  float hotSpot=rnd(vec2(car,k+43.));
  float w=max(.0001,fwidth(along));
  float farSide=smoothstep(.611,3.68,w);
  float edge=abs(fract((along+2.14)/4.28)-.5);
  float y=q.y;
  float shine=exp(-12.*abs(h.y-.438))+.37*pow(max(.0,h.z),12.);
  vec3 c=vec3(.082,.118,.138)+day*(.021+.151*shine+.029*flank);
  if(part==1.||part==5.){
   float wall=abs(y+.01);
   float window=1.-smoothstep(.719,.837,wall);
   float pane=1.-smoothstep(.266,.302,edge);
   float door=smoothstep(.321,.358,edge)*(1.-smoothstep(.455,.478,edge));
   float midline=smoothstep(.002,.017,abs(edge));
   float bars=1.-smoothstep(.36,.473,edge);
   float lamp=window*(pane*midline+door*.56);
   float top=exp(-abs(y-.964)*9.21);
   float low=exp(-abs(y+1.142)*7.91);
   c+=vec3(.144,.067,.039)*bars*(1.-window);
   c+=mix(vec3(.21,.026,.009),vec3(.492,.087,.037),seed)*low;
   c+=.093*day*top;
   c+=day*.066*exp(-abs(y+1.54)*17.);
   float warm=.21+.66*id+.247*hotSpot;
   vec3 temple=mix(vec3(1.,.376,.096),vec3(1.,.827,.563),id);
   if(seed<.157)temple=mix(temple,vec3(.538,.754,.91),.59);
   float lit=mix(lamp,.623*window,farSide);
   lit=mix(lit,.307,.33*farSide);
   float resting=.387+.21*seed;
   float current=resting+hot*.173+pulse;
   vec3 passenger=temple*(warm*current)*(.393+.61*(1.-farSide));
   passenger=mix(passenger,temple*(.75+pulse)*1.17,.83*farSide);
   c+=passenger*lit;
   c+=vec3(1.,.068,.008)*exp(-8.*abs(y-.96))*step(.76,id)*step(.302,edge);
   float knot=exp(-abs(run-68.39)*1.37)+exp(-1.02*run);
   c+=mix(vec3(1.,.982,.814),vec3(1.,.089,.014),step(37.,run))*knot*(.92+pulse);
   c*=.27+.73*smoothstep(2.21,3.41,stop);
   float gap=abs(fract((along+2.14)/17.12)-.5);
   c*=1.-.528*smoothstep(.478,.499,gap)*(1.-farSide);
   c+=gold*.438*pulse*window;
   c+=sunset*exp(-8.5*abs(y-.7))*(.064+pulse*.41);
   if(k<.5){
    c=mix(c,carriage(along,y,h,pulse),(1.-smoothstep(57.,161.,abs(q.x)))*(1.-mid)*(1.-farSide));
    c+=coachLight(along,y)*(.073+.186*pane);
   }
  }else if(part==3.){
   float edge=abs(fract(along*.128)-.5);
   c+=day*(.102+.099*flank+.137*shine);
   c*=.719+.27*smoothstep(.126,.211,edge);
   float vent=(1.-smoothstep(.2,.245,abs(y-.50)))*(1.-smoothstep(.25,.42,edge));
   c*=1.-vent*(.5+.12*cos(31.*along)*(1.-farSide));
   c+=day*.072*exp(-77.*abs(y-.76))+.11*gold*exp(-91.*abs(y-.97));
   c+=sunset*.26*step(.899,id)*exp(-95.*abs(y-.144)-27.*edge);
   c+=vec3(.172,.131,.123)*pulse;
   c+=sunset*.42*exp(-33.*abs(y-.18))*pulse;
   c+=gold*(.34+.48*hot)*exp(-36.*abs(y-.888));
   c*=1.-.49*smoothstep(.399,.5,abs(fract(along*.034)-.5));
  }else if(part==6.){
   float track=abs(abs(y-.5)-.238);
   float sleeper=exp(-21.*abs(fract(along*1.42)-.5));
   c*=.29;
   c+=day*(.21*exp(-73.*track)+.094*mix(sleeper,.13,farSide));
   c+=sunset*.49*exp(-16.*abs(fract(along*.143)-.50)-56.*abs(y-.868));
  }else if(part==2.||part==4.){
   c+=day*(.32+.192*shine)+.34*sunset*(pulse+.125);
   if(k<.5)c=mix(c,vec3(.414,.353,.277)+.092*day*shine,(1.-smoothstep(64.,151.,abs(q.x)))*(1.-mid));
  }else{
   c*=.59;
   c+=sunset*exp(-13.*abs(y-.21))*(.18+.57*pulse);
  }
  float transmission=exp(-.00084*max(.0,dist-67.)-.00104*max(.0,-P.z-132.));
  vec3 haze=airlight(v)*.33*hero;
  c=mix(air(v)*.48+haze,c,transmission);
  c+=haze*pow(flank,.33)*.174;
  c+=vec3(1.,.689,.343)*pow(max(.0,dot(h,-beaconDir())),24.)*(.149+burst*.418);
  // Gold grazing light travels along the interior of the braid. Limit the
  // strongest reflections to the headroom left by the emissive windows.
  float rim=.52+.48*cos(q.z*31.416-T*.963+k*.042);
  float envelope=exp(-.031*k)*mid*(.49+.51*flash);
  vec3 warmth=vec3(1.,.589,.163)*envelope*(.133+.229*rim+.124*flank);
  c+=warmth*(1.-clamp(c,vec3(.0),vec3(.99)));
  c+=sunset*.124*exp(-3.58*abs(h.y-.419))*pulse*transmission;
  c=stationMist(c,v,dist);
  if(hero<1.){
   float endOfHall=outside(v);
   // At the widest gate we can see the far return of this same loop
   // long before we see the bend. Let it emerge with the district.
   if(k<.5)endOfHall=max(endOfHall,smoothstep(4.87,5.53,T)*(1.-smoothstep(56.,112.,abs(q.x))));
   c=mix(hall(v),c,endOfHall);
  }
  frag=vec4(c,1.);
 }`,'A city of trains')
 const jewels=program(shared+`
 layout(location=0)in vec3 p;
 layout(location=1)in vec3 coord;
 layout(location=2)in vec3 pulse;
 out vec2 uv;
 out vec3 color;
 void main(){
  float k=pulse.x,t=pulse.y,a=pulse.z;
  vec3 q=p-eye;
  float z=dot(q,F);
  float h=reply(k,t);
  float size=max(coord.z,z*zoom*.013);
  uv=coord.xy;
  vec3 point=p+size*(X*uv.x+Y*uv.y);
  float d=abs(fract(T*.39+a+.23*k+3.*t)-.5);
  float b=exp(-23.*d);
  color=mix(vec3(1.,.089,.006),vec3(1.,.708,.376),step(.24,a));
  color*=exp(-.00111*max(0.,z))*(.38+.936*b+1.52*h)*smoothstep(15.,42.,z);
  color*=outside(normalize(q));
  gl_Position=project(point);
 }`,`
 in vec2 uv;
 in vec3 color;
 out vec4 frag;
 void main(){
  float r=length(uv);
  float glow=1.46*exp(-23.*r)+.285*exp(-5.*r)+.212*exp(-53.*abs(uv.y)-5.36*abs(uv.x));
  frag=vec4(glow*color,0.);
 }`,'Running lights')
 const near=program(shared+`
 layout(location=0)in vec3 pos;
 layout(location=1)in vec3 norm;
 layout(location=2)in vec3 pigment;
 layout(location=3)in vec4 mat;
 layout(location=4)in vec2 tex;
 uniform float start,spacing,style,side;
 out vec3 P,N,A;
 out vec2 uv;
 flat out vec4 m;
 flat out vec3 paint;
 flat out float instance;
 void main(){
  float j=start+float(gl_InstanceID)*spacing;
  vec3 p=pos,n=norm;
  if(style==2.){
   float a=.93*j+side*1.93;
   float head=smoothstep(-.31,-.1,p.y);
   float reaction=smoothstep(4.89,6.06,T+.24*cos(a));
   float turn=(.784*sin(a)+.24*sin(.718*T+a)-.57*reaction*cos(a*.67))*head;
   float lean=(.271*side+.147*cos(a+.864*T))*head;
   p.y+=.205;
   p.xy=mat2(cos(lean),sin(lean),-sin(lean),cos(lean))*p.xy;
   p.y-=.205+.037*head;
   n.xy=mat2(cos(lean),sin(lean),-sin(lean),cos(lean))*n.xy;
   float c=cos(turn),s=sin(turn);
   p.xz=mat2(c,s,-s,c)*p.xz;
   n.xz=mat2(c,s,-s,c)*n.xz;
   p.x+=j*4.28+side*1.739+.063*cos(1.72*a)+sin(.619*T+a)*(.012+.029*head)+travel;
   p.x-=reaction*(.061+.015*sin(3.*T+a))*(.76+p.y);
   p.z-=.377+.076*cos(j);
   p.y+=.138*cos(a)+.029*sin(T*.8+a)+.051;
  }else{
   if(mat.w==9.)p.x+=j*4.28;
   else{
    j-=floor((travel+2.14)/4.28);
    p.x+=j*4.28+travel;
   }
  }
  P=p;N=n;A=pos;uv=tex;m=mat;paint=pigment;instance=j;
  gl_Position=project(p);
 }`,shared+`
 in vec3 P,N,A;
 in vec2 uv;
 flat in vec4 m;
 flat in vec3 paint;
 flat in float instance;
 uniform float style;
 out vec4 frag;
 ${stellarField}
 // Each island of glass sees a different world. Reconstruct the changing
 // view in that bay's own metres, so its atmosphere holds behind the rain.
 uniform sampler2D land,night,weather,twilight;
 vec3 worlds(vec2 glass,float j,vec3 v,float signal){
   float seed=rnd(vec2(j,7.617)),other=rnd(vec2(-j,257.38));
   float h=abs(j);
   vec2 p=glass+v.xy*(.129+.187*min(1.,h));
   p.x-=.244*min(1.,h);
   bool first=h<.5;
   float zoomOut=smoothstep(-.22,2.236,T);
   float radius=first?.472+2.633*exp(-2.04*T):.368+.393*seed;
   vec2 center=first?vec2(-.012+.064*zoomOut,radius*(-1.+zoomOut)-.049):vec2((other-.5)*.42,(seed-.5)*.18-.011);
   vec2 q=(p-center)/radius;
   float d=length(q),hull=abs(d-1.);
   float footprint=max(.0003,fwidth(d));
   float longitude=first?-.158-.093*T:j==1.?.118-.026*T:j*.237+.039*T;
   float tilt=first?-.252+.147*zoomOut:1.377*other-.613;
   vec3 sun=normalize(vec3(first?-.018-.371*smoothstep(.336,1.86,T):cos(j*2.197),first?.44:.11+.36*seed,first?-.86:-.301-.552*other));
   vec2 axis=normalize(sun.xy);
   vec3 wash=mix(vec3(.54,.689,.894),vec3(1.,.56,.204),first?.75:seed);
   vec2 light=first?center+axis*radius*(1.016-.009*sin(T)):center+axis*radius*1.049;
   vec2 dr=p-light;
   float r=length(dr),occlude=1.-smoothstep(.998,1.018,d);
   vec3 space=vec3(.007,.013,.032);
   vec3 st=normalize(vec3(p*.526+v.xy*.098,1.));
   st.xz=twirl(j*1.54+.19)*st.xz;
   st.yz=twirl(j*.57+.16)*st.yz;
   space+=starfield(st,max(.00014,footprint*.17))*.7;
   float clouds=clouds3(st*.86+.17);
   space+=wash*(.024+.033*clouds)*(.239+.704*seed);
   float glow=pow(max(.0,dot(q/max(.0001,d),axis)),5.);
   vec3 scatter=mix(vec3(.137,.45,.861),vec3(1.,.543,.18),glow);
   float da=mix(-d+1.,d-1.,step(1.,d));
   vec3 air=scatter*(.39*exp(-25.*max(0.,da))+.17*exp(-6.*abs(da)))*(.328+.89*glow);
   vec3 world=vec3(.0);
   if(d<1.+footprint){
     vec3 n=normalize(vec3(q,sqrt(max(.0,1.-dot(q,q)))));
     vec3 map=n;
     map.xy=twirl(tilt)*map.xy;
     map.yz=twirl((first?-.644:j==1.?-.741:seed-1.026))*map.yz;
     vec2 s=sphere(map)+vec2(longitude,0.);
     float lod=max(.2,log2(589.*footprint)+.2);
     float lit=dot(sun,n);
     vec3 tex=textureLod(land,s,lod).rgb;
     vec3 street=textureLod(night,s,lod).rgb;
     float cloud=textureLod(weather,s+vec2(.0035*T,0.),lod).r;
     float city=max(0.,street.r-.087*street.b-.027);
     float spread=textureLod(night,s,lod+2.4).r;
     float noon=smoothstep(-.17,.281,lit);
     float plane=1.-smoothstep(2.683,4.78,T);
     float signalCover=.0;
     vec3 highTop=vec3(0.);
     if(plane>.0){
       // Resolve the city grid from the same high-resolution mosaic used
       // on the first orbit. It recedes on the far side of the hemisphere.
       float km=12742.*footprint/max(.36,sqrt(n.z));
       vec2 region=(vec2(fract(s.x),s.y)*vec2(360.,180.)-vec2(81.,40.))/vec2(34.,18.);
       vec2 pad=min(region,1.-region);
       float texel=clamp(log2(max(.5,km))-.24,.0,6.);
       float areaMask=smoothstep(.0,.086,min(pad.x,pad.y))*(1.-smoothstep(42.,167.,km));
       if(areaMask>.001){
          vec3 grid=textureLod(twilight,region,texel).rgb;
          vec3 haze=textureLod(twilight,region,texel+1.29).rgb;
          float core=max(0.,grid.r-.47*grid.b-.022);
          city=mix(city,.612*max(0.,core*1.48-.466*max(0.,haze.r-.46*haze.b)),areaMask*plane);
          spread=mix(spread,haze.r*.68,plane*areaMask);
       }
       // A second surface above the limb casts shadows across illuminated
       // districts. Project both light and view directions in world space.
       vec3 bank=vec3(q,sqrt(max(.0,1.00439-dot(q,q))))/1.002193;
       vec3 up=normalize(bank+sun*.0067);
       bank.xy=twirl(tilt)*bank.xy;up.xy=twirl(tilt)*up.xy;
       float ax=first?-.644:j==1.?-.741:seed-1.026;
       bank.yz=twirl(ax)*bank.yz;up.yz=twirl(ax)*up.yz;
       vec2 drift=vec2(longitude+.0035*T,.0);
       float a0=textureLod(weather,sphere(bank)+drift,lod+.071).r;
       float a1=textureLod(weather,sphere(up)+drift,lod+.362).r;
       float shape=.175*(clouds3(bank*32.56)-.5)+.136*(clouds3(bank*74.68)-.5);
       float bankLevel=smoothstep(.057,.823,a0+shape)*.91;
       float cap=smoothstep(-.17,.088,lit+.037+.025*shape);
       float edge=smoothstep(-.18,.367,a0-a1+shape);
       signalCover=plane*bankLevel;
       highTop=vec3(.044,.086,.165)*(.564+.484*edge)+vec3(1.,.54,.206)*.427*spread;
       highTop+=cap*mix(vec3(.716,.298,.148),vec3(.931,.966,1.),smoothstep(-.033,.278,lit))*(.657+.384*edge);
       cloud*=1.-.851*plane;
     }
     world=vec3(.007,.014,.031)+vec3(.018,.041,.088)*(1.-n.z);
     vec3 day=tex*(.52+vec3(.78,.66,.58)*max(.0,lit));
     day=mix(day,vec3(.82,.874,.904),cloud*.837);
     world+=day*noon*(.84+.26*sun.y);
     world+=mix(vec3(1.,.537,.164),vec3(.47,.795,1.04),j==1.?.85:0.)*(.245*spread+2.18*city*city+2.145*city)*(.73+.39*signal)*(1.-.914*noon);
     world+=.05*cloud*vec3(.34,.549,.858);
     world+=wash*pow(max(.0,dot(reflect(vec3(.0,.0,-1.),n),sun)),23.)*.148;
     world+=vec3(.207,.467,.854)*pow(1.-n.z,3.)*.78*noon;
     world+=vec3(.14,.067,.021)*exp(-8.*abs(lit));
     float wave=abs(length(map.xz+vec2(.06,.37))-.63-.11*sin(j+T));
     world+=vec3(.67,.325,.146)*exp(-82.*wave)*spread*1.58;
     world=mix(world,highTop,signalCover*.874);
     world+=plane*pow(1.-n.z,4.56)*vec3(.073,.198,.602)*(.167+.577*noon);
   }
   float a=1.-smoothstep(1.-footprint*.73,1.+footprint*.73,d);
   vec3 env=mix(space,world,a)+air;
   float limb=1.-smoothstep(.011,.014,da);
   env+=scatter*(limb*.147+.23*exp(-44.*da))*glow;
   // A brilliant gold filament passes from the wool to the first sunrise.
   vec3 hue=mix(wash,vec3(1.,.659,.267),.73);
   float lead=first?1.-smoothstep(.04,1.61,T):0.;
   float cone=pow(abs(cos(atan(dr.y+.0002,dr.x)*2.5+.949)),19.);
   float corona=.061/(.054+r*r*21.)+.33*exp(-3.37*r);
   float beam=exp(-151.*abs(dr.y)-1.931*abs(dr.x));
   float spark=exp(-55.*r)*3.5+exp(-201.*r)*7.;
   env+=hue*((.54+.26*signal+1.63*lead)*corona*(1.-.429*occlude)+spark+.262*beam*(.64+lead));
   env+=vec3(1.,.895,.624)*exp(-3.87*r)*cone*(.179+.349*lead);
   env+=vec3(.261,.405,.537)*exp(-203.*abs(dr.y+.003)-.736*abs(dr.x))*(.327+lead*.873);
   env+=vec3(.94,.693,.341)*lead*exp(-1.38*r)*.37;
   env+=sunset*(.022+.24*signal)*smoothstep(.0,.317,h);
   if(j==3.){
    // Keep an umbra and the texture of the limb until the whole Earth
    // is just a pin of light. The flare grows out of the existing dawn.
    float turn=ignition()*(1.-smoothstep(8.41,9.56,T));
    float rim=exp(-26.*da);
    env*=1.-.26*a*turn;
    env+=vec3(1.,.537,.204)*turn*((.153+.39*exp(-1.49*r))*(1.-.958*a)+rim*(.324+.248*glow));
    env+=vec3(1.,.781,.469)*turn*exp(-13.*r)*.824;
   }
   if(j==1.){
     vec2 moon=p-vec2(-.736,.156+.042*sin(T))+.097*v.xy;
     float size=.113;
     float h=length(moon)/size;
     vec3 n=normalize(vec3(moon/size,sqrt(max(0.,1.-h*h))));
     float r=clouds3(n*.052+j*.313)*.64+clouds3(n*.265)*.36;
     float l=max(0.,dot(n,normalize(vec3(.83,.372,-.681))));
     env=mix(env,vec3(.017,.026,.043)+vec3(.654,.601,.497)*(.41+1.14*r)*l,1.-smoothstep(.968,1.029,h));
    }
    return env;
 }

 float tap(float j){
  float glow=0.;
  vec4 labels=vec4(1.,2.,3.,4.);
  vec4 a=abs(vec4(j)-labels);
  glow+=dot(beatA,exp(-1.63*a));
  glow+=dot(beatB,exp(-.73*abs(vec4(j)-labels-4.)));
  return glow+.13*hot;
 }
 vec3 travellers(vec2 st,float i){
  float grain=noise(vec2(st.x*226.,st.y*46.));
  float stripe=.5+.5*sin(st.x*61.);
  float overhead=exp(-12.*abs(st.y-.093));
  float light=rnd(vec2(i,18.36));
  return vec3(.619,.415,.243)*(.64+.148*grain+.172*stripe+.185*light)+vec3(.683,.483,.213)*overhead;
 }
 vec3 glass(vec3 c,vec2 p,vec3 h,float response){
   vec2 grid=p*vec2(87.,57.)+vec2(sin(p.y*9.6+p.x*2.7),cos(p.x*19.37+p.y*4.7))*1.27;
   grid=mat2(.909,.417,-.417,.909)*grid;
   vec2 id=floor(grid);
   float a=rnd(id),b=rnd(id+714.2);
   float drag=fract(p.x*31.+.087*sin(p.y*13.73)+.017*sin((p.y+.12)*43.));
   float line=exp(-57.*abs(drag-.5))*step(.71,rnd(vec2(floor(p.x*31.),13.)));
   vec2 d=(fract(grid)-vec2(.064+.873*a,.09+.819*b))*vec2(1.,1.49);
   float size=.027+.19*pow(a,1.91);
   float width=length(d)/size;
   float bead=step(.553,b)*(1.-smoothstep(.6,1.1,width));
   float coverage=1.-smoothstep(.62,2.,fwidth(grid.x));
   float glint=exp(-4.*length(d/size-vec2(.21,-.49)));
   vec3 shine=reflectRoom(h,.246);
   float iron=exp(-.71*abs(fract(p.x*.8+.981*h.x)-.5));
   float flare=exp(-42.*abs(h.y-.32*h.x-.19))+.54*exp(-26.*abs(h.y-.32*h.x-.268));
   c*=.965-.34*coverage*bead;
   c+=(vec3(.857,.691,.517)*glint*step(.553,b)*(.894+response)+.077*line*day)*coverage;
   c+=.079*iron*shine+day*.081*flare;
   return c;
 }
 void main(){
  if(abs(P.x)>53.5)discard;
  vec3 skin=P-vec3(m.w==9.?0.:travel,0.,0.);
  vec3 d=P-eye;
  vec3 v=normalize(d),n=faceforward(N,v,N),h=reflect(v,n);
  float facing=max(.0,-dot(v,n)),edge=pow(1.-facing,4.);
  float j=instance;
  float knock=tap(j);
  float drift=.62+.38*rnd(vec2(j,6.));
  float width=abs(A.x);
  float ceiling=exp(-sq((P.y-.895)*1.81));
  float pooled=.18+.82*exp(-sq(mod(P.x+4.34,8.56)-4.28)*.31);
  vec2 st=abs(n.x)>.68?skin.zy:abs(n.y)>.62?skin.xz:skin.xy;
  vec3 textureColor=texture(iron,st*.37).rgb;
  float brushing=texture(iron,st*vec2(.98,7.67)).g;
  float weather=.822+.186*textureColor.r+.108*brushing;
  float ambient=.68+.32*smoothstep(-2.31,-.54,P.y);
  vec3 source=reflectRoom(h,m.y);
  vec3 light=mix(vec3(.187,.228,.291),vec3(.668,.73,.768),max(.0,n.y));
  light+=vec3(.97,.589,.241)*(.17+.32*ceiling)*pooled;
  vec3 col=paint*light*ambient*weather;
  col+=source*(.12+.21*m.x+.39*edge)*mix(vec3(.58),paint,m.x)*weather;
  col+=paint*m.z;
  if(style==0.){
   if(m.w==1.){
    vec2 tex=uv;
    vec3 cosmos=worlds(A.xy,j,v,knock);
    vec2 edgeDist=min(uv,1.-uv);
    float border=1.-smoothstep(.003,.064,min(edgeDist.x,edgeDist.y));
    col=cosmos*(1.027-.571*border);
    col+=sunset*(knock*(.117+.21*exp(-4.19*length(uv-vec2(.53,.617))))+.19*exp(-31.*uv.y));
    col=glass(col,skin.xy,h,knock);
    float fade=smoothstep(7.92,9.41,T);
    float distanceFade=smoothstep(12.,43.,length(d));
    float lamp=max(fade,distanceFade);
    vec3 light=vec3(1.,.531,.217)*(.465+.26*drift+.13*knock+.167*hot);
    light+=vec3(1.,.701,.372)*exp(-12.*abs(A.y-.632))*.31;
    col=mix(col,light,lamp*.95);
    col+=coachLight(skin.x,P.y)*(.023+.425*smoothstep(7.73,9.24,T));
   }else if(abs(m.w)==8.){
    col=travellers(uv,j)*(.57+.19*knock+.26*drift);
    col+=vec3(.4,.264,.14)*exp(-36.*abs(uv.y-.062));
    col=glass(col,skin.xy,h,knock)+.21*coachLight(skin.x,P.y);
   }else{
    float rust=smoothstep(.56,.846,textureColor.g);
    float run=texture(iron,st*vec2(3.98,.379)).r;
    col*=1.-.21*rust;
    col*=.89+.224*run;
    float wash=.26*exp(-5.*abs(abs(A.x)-1.36))+.37*exp(-7.*abs(A.y+.942));
    col+=paint*sunset*(.12+knock*.46)*wash;
    col+=sunset*.15*exp(-127.*abs(A.y-1.04));
    col+=vec3(.249,.071,.016)*exp(-71.*abs(A.y+1.011));
    if(m.w==3.)col+=sunset*(.28+.54*knock);
    if(m.w!=9.)col+=coachLight(skin.x,P.y)*(.042+.078*edge);
   }
   float frame=abs(abs(skin.x-2.14)-.718);
   col+=vec3(1.,.756,.42)*release*(.72*exp(-frame*121.)+.24*exp(-frame*7.8))*(1.-smoothstep(1.,1.67,abs(P.y)));
   col+=sunset*.157*release*exp(-4.1*frame);
  }else if(style==2.){
   col=paint*(.084+.065*max(0.,n.x+.47*n.z))*vec3(.91,.739,.52);
   col+=vec3(.891,.542,.247)*(pow(1.-facing,3.)*.181+max(0.,n.y)*.087);
   col+=sunset*.033*pooled;
   col=glass(col,skin.xy,h,0.)*.673;
   col=mix(col,travellers(vec2(.47,.34),j)*.729,smoothstep(7.88,9.32,T));
  }
  col+=vec3(.867,.482,.167)*reply(0.,0.)*.256;
  if(abs(P.x)>34.&&P.y<1.11&&P.y>-1.94&&P.z>-.94){
   vec3 strip=carriage(skin.x,P.y,h,reply(0.,0.));
   col=mix(col,strip,smoothstep(34.,53.,abs(P.x))*(1.-mid));
  }
  float dist=length(d);
  col=mix(col,air(v)*.57,1.-exp(-.0013*dist));
  frag=vec4(col,1.);
 }`,'The next window')
 // Wet platform coping below the film of reflections.
 G.quad([-92,-2.37,12],[19,-2.37,12],[19,-2.37,.388],[-92,-2.37,.388],charcoal)
 G.box(-36.5,-2.413,.441,111,.143,.21,steel)
 G.box(18.883,-2.535,6.19,.234,.35,11.62,steel)
 const deck=G.finish()
 const tiles=program(shared+`
 layout(location=0)in vec3 pos;
 out vec3 p;
 void main(){p=pos;gl_Position=project(pos-vec3(platformDrift(),0.,0.));}
 `,shared+`
 in vec3 p;
 out vec4 frag;
 void main(){
  vec2 st=p.xz;
  vec3 grain=texture(wall,st*.25).rgb;
  vec2 tile=abs(fract(st*vec2(1.419,1.761))-.5);
  vec3 color=.16*grain*vec3(.48,.69,.79);
  vec3 world=p-vec3(platformDrift(),0.,0.);
  vec3 v=normalize(world-eye);
  vec3 r=reflect(v,vec3(.0,1.,.0));
  vec3 P=world+r*(-p.z/r.z);
  float a=abs(fract((P.x-travel)/4.28+.5)-.5);
  color+=vec3(.568,.255,.104)*exp(-1.879*abs(P.y))*(.5+.5*exp(-5.*a))*(.44+grain.r);
  color+=coachLight(P.x-travel,P.y)*exp(-.955*abs(P.y))*(.113+.22*grain.r);
  color*=1.-.56*smoothstep(.478,.5,max(tile.x,tile.y));
  if(abs(p.z-.741)<.128||abs(p.x-18.639)<.128)color+=sunset*.377;
  if(p.x>18.76)color*=.49;
  frag=vec4(color,1.);
 }`,'Platform stone')
 const lens=program(quadShader,shared+`
 in vec2 uv;
 uniform sampler2D frameMap,depth;
 out vec4 frag;
 void main(){
  vec2 pixel=vec2(1./ratio,1.);
  vec3 c=texture(frameMap,uv).rgb;
  float z=clipDist/max(.000001,1.000002-texture(depth,uv).r);
  float passing=smoothstep(5.46,7.51,T)*(1.-smoothstep(8.21,9.76,T))*(1.-smoothstep(.37,.99,z/focus));
  float bokeh=min(.013,.0049*abs(1.-focus/z))*(1.-mid);
  float distanceSoftness=mid*smoothstep(795.,1360.,z);
  float blur=max((1.08+.58*distanceSoftness)/resolution.y,bokeh);
  float streak=.009*passing;
  float flicker=rnd(gl_FragCoord.xy+fract(T)*84.41)-.5;
  vec2 p=vec2(.0,1.);
  vec3 acc=vec3(.0);
  float weight=.0;
  for(int i=0;i<${small?5:8};i++){
   p=mat2(-.7374,.6755,-.6755,-.7374)*p;
   float f=(float(i)+.5+flicker*passing)/${small?'5.':'8.'};
   vec2 delta=p*blur*sqrt(f)+vec2((f-.5)*streak,0.);
   vec3 t=texture(frameMap,uv+delta*pixel).rgb;
   float gain=1.+smoothstep(.48,1.,max(t.r,t.b));
   weight+=gain;
   acc+=gain*t;
  }
  c=mix(c,acc/weight,mix(.43,.92,max(.52*distanceSoftness,smoothstep(.0,.007,bokeh+streak)))*(1.-smoothstep(20.61,20.94,T)));
  float haze=exp(-12.*abs(uv.y-.5))*exp(-length((uv-.5)/pixel)*3.);
  c+=sunset*(.022*hot+.072*release)*haze;
  c+=sunset*release*.074*exp(-8.*abs(uv.x-.5)*ratio);
  if(T>5.&&T<11.88){
   vec4 origin=project(coach+vec3(.789,.103,0.)*(1.-smoothstep(8.,9.42,T)));
   vec2 d=(uv-(.5+.5*origin.xy/origin.w))/pixel;
   float radius=length(d);
   float power=ignition()*smoothstep(5.63,8.23,T)*(.49+.51*smoothstep(8.17,9.41,T));
   float glow=.133*exp(-radius*9.)+.51*exp(-radius*44.);
   float glint=exp(-abs(d.y)*283.-abs(d.x)*12.3);
   c+=vec3(1.,.543,.198)*power*(glow+glint*.154);
  }
  if(mid>.001){
   vec3 toward=beaconDir();
   vec2 lamp=.5+vec2(dot(toward,X)/ratio,dot(toward,Y))/(max(.01,dot(toward,F))*zoom*2.);
   vec2 ray=lamp-uv;
   float r=length(ray/pixel);
   float tap=rnd(floor(gl_FragCoord.xy));
   vec3 shafts=vec3(0.);
   for(int i=0;i<${small?7:14};i++){
    float f=(float(i)+tap)/${small?'7.':'14.'};
    vec3 v=texture(frameMap,uv+ray*(.67*f)).rgb;
    shafts+=v*max(.0,v.r+v.g*.48-.51)*(1.-f*.6);
   }
   shafts/=${small?'7.':'14.'};
   c+=shafts*mid*(.144+burst*.211)*vec3(.963,.743,.582);
   c+=vec3(1.,.678,.361)*mid*burst*exp(-19.*r)*.11;
   c+=vec3(.714,.742,.93)*mid*burst*exp(-493.*abs(ray.y)-2.78*r)*.14;
  }
  frag=vec4(c,1.);
 }`,'Through the carriage glass')
 const path=[
 // Time, eye, aim point, lens and roll. Follow the same carriage as
 // the camera leaves the platform and begins its flight over the city.
 [0,-.028,.022,1.29,-.028,.022,-.079,.377,.0],
  [1.19,.091,.097,1.683,.041,.15,-.08,.367,.0],
 [1.8,.23,.014,2.106,.38,.0,-.079,.359,-.008],
 [2.63,1.944,.011,2.57,3.81,.0,-.08,.374,-.016],
 [3.24,3.28,.046,2.894,4.423,.01,-.08,.364,-.014],
 [4.21,5.4,.074,3.764,8.26,.021,-.087,.377,.004],
 [4.83,6.9,.012,4.477,9.19,.0,-.09,.38,.006],
 [5.51,8.43,-.12,5.75,12.68,-.12,-.12,.4,.014],
 [6.61,10.781,-.061,8.27,15.971,-.126,-.24,.41,.018],
 [7.18,12.19,.063,9.43,18.295,-.1,-.28,.42,.011],
 [7.74,14.62,.651,12.8,23.682,-.081,-1.421,.433,-.027],
 [8.47,20.652,3.8,23.41,44.37,-.42,-11.52,.429,-.078],
 [9.53,39.718,12.5,54.93,84.12,-12.87,-34.72,.433,-.153],
 [10.63,113.6,31.79,108.76,85.321,1.463,-68.1,.434,-.138],
 [11.72,202.8,78.7,179.25,39.81,42.42,-109.37,.441,-.092],
 [13.03,181.3,144.5,317.62,-1.37,83.6,-91.29,.47,.053],
 [14.76,83.06,155.4,704.71,9.36,115.,-45.,.466,-.084],
  [16.07,-52.24,114.45,763.63,2.78,112.16,-38.4,.463,-.119],
  [17.16,-76.,95.,784.,-4.,101.3,-24.,.47,-.041],
  [18.78,-38.,98.,877.,-8.,108.,-32.,.48,.263],
  [20.15,-9.7,111.,1048.,-3.,112.,-52.,.474,.617],
  [21.18,.5,111.46,1239.,.37,112.,-55.,.459,1.198]
 ]
 function at(t){
  let i=1
  while(i<path.length-1&&t>path[i][0])i++
  let p=path[max(i-2,0)],q=path[i-1],r=path[i],s=path[min(i+1,path.length-1)]
  let len=r[0]-q[0],u=sat((t-q[0])/len)
  return q.map((a,j)=>{
   let before=(a-p[j])/(q[0]-p[0]||1),slope=(r[j]-a)/len,after=(s[j]-r[j])/(s[0]-r[0]||1)
   let x=slope*before>0?2*slope*before/(slope+before):i===1?slope:0
   let y=slope*after>0?2*slope*after/(slope+after):i===path.length-1?slope*.613:0
   return mix(a,r[j],smooth(u))+u*(1-u)*len*((1-u)*x-u*y)
  })
 }
 return (seconds,aspect,g={})=>{
   let T=seconds+1.413*sm(.3,5.36,seconds)+.594*sm(6.7,12.84,seconds)
   let cue=T+.273*sm(.309,2.49,T)*(1-sm(2.73,4.34,T))
  let [,x,y,z,a,b,c,zoom,angle]=at(cue)
  let eye=[x,y,z],aim=[a,b,c]
   let hero=sm(6.18,8.23,T)
   let mid=sm(9.06,13.56,T)
  // Integrate one continuous launch. Ease the apparent rate down once
  // most bays are sub-pixel so the distant train won't strobe backwards.
  const coast=min(4,max(0,T-9.8))
  const travel=1.12*pow(max(0,min(T,13.8)-5-coast*coast*.125),2.55)
  const coach=coachAt(3*bay+travel)
  let wide=sm(.54,1.67,aspect)
  if(aspect<1.01){
   let extent=sm(.0,1.53,T)*(1-sm(4.29,7.18,T))
    zoom*=max(1,mix(.628,.967,mid)/aspect)
   eye[0]=mix(x,a,extent*.18)
   aim[0]+=extent*(.11*sin(T*2.437))
    {
    let first=sm(1.092,1.718,T)*(1.-sm(1.74,2.14,T))
    let pan=sm(1.03,1.771,T)*(1.-sm(4.29,7.106,T))
    aim[0]+=.244*first-.158*sm(2.321,2.852,T)*(1-sm(3.11,3.64,T))
    zoom*=1.+.151*pan
   }
  }
  if(T<1.61){
   // Match the crop through the window at the preceding cut.
   const settle=1-sm(0,1.61,T)
   zoom*=mix(1,min(.762,1.166/aspect)/(1.369*.377*max(1,.628/aspect)),settle)
   eye[0]-=.032*settle*(1-wide)
   aim[0]-=.032*settle*(1-wide)
  }
  if(T>4.02&&T<12.86){
   // Travel alongside the carriage, then let it outrun us on the turn.
   // Interpolate angles rather than moving a target across a near plane.
   let hold=sm(4.5,6.48,T)*(1-sm(8.52,9.95,T))
   let yaw=.464+.121*sm(4.81,6.56,T)+.087*sm(6.56,8.67,T)-1.24*sm(8.391,11.92,T)
   let pitch=-.017-.216*sm(7.,9.79,T)+.122*sm(9.78,11.85,T)
   let chase=sm(4.02,5.72,T)*(1-sm(11.37,12.86,T))
   let distance=hypot(...sub(aim,eye))
   eye[0]=mix(eye[0],coach[0]-(z-coach[2])*tan(yaw),hold)
   aim=lerpVec(aim,add(eye,mul([sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)],distance)),chase)
  }
  let F=norm(sub(aim,eye)),X=norm(cross(F,[0,1,0])),Y=cross(X,F)
  X=add(mul(X,cos(angle)),mul(Y,sin(angle)));Y=cross(X,F)
  let focus=hypot(...sub(aim,eye))
  let clipDist=max(.012,min(.005*focus,2.09))
  let beat=knocks.map(k=>triple(T,k))
  let hot=min(1.27,beat.reduce((a,b)=>a+b,0))
  let burst=.34*sm(13.68,14.82,T)*(1-sm(15.02,16.26,T))+.66*exp(-((T-14.923)**2)*16.34)
  let flash=sm(14.38,14.91,T)*(1-sm(15.33,17.12,T))
   let release=0,bend=sm(15.54,20.884,T)
   let uniforms={T,ratio:aspect,zoom,clipDist,focus,hero,burst,hot,flash,mid,release,bend,travel,coach,
        resolution:[W,H],eye,X,Y,F,beatA:beat.slice(0,4),beatB:beat.slice(4,8),beatC:beat.slice(8,12)}
   let textures={iron:maps.metal,wall:maps.concrete,env:maps.clockStation||maps.metal,
      land:maps.earth,night:maps.earthNight,twilight:maps.twilight,weather:maps.high||maps.cloud,vapor:maps.vapor,orbit:maps.orbit}
  if(!lensBuffer||lensBuffer.w!==W||lensBuffer.h!==H){
   if(lensBuffer)lensBuffer.free()
   lensBuffer=fb(W,H);lensBuffer.w=W;lensBuffer.h=H
  }
  lensBuffer.bind();gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST)
  gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT)
  sky(uniforms);full()
  gl.enable(gl.DEPTH_TEST)
  if(T<9.7){tiles(uniforms,textures);deck()}
  let half=T<2?2:T<4?6:13
  near({...uniforms,style:0,start:-half,spacing:1,side:1},textures)
  shell(half*2+1)
  if(T<9.32){
   let base=3*floor(travel/(3*bay))
   for(let j=0;j<3;j++){
    near({style:2,side:1,start:j-18-base,spacing:3});people[j](11)
    near({side:-1,start:1-j-15-base,spacing:3});people[(j+2)%3](11)
   }
  }
  if(T>4.87){
   strands(uniforms);world()
   let blocks=small?59:92
   towers({...uniforms,blocks});skyline(blocks*4*14)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
   jewels(uniforms);embers()
   gl.disable(gl.BLEND);gl.depthMask(true);gl.blendFunc(gl.ONE,gl.ZERO)
  }
  gl.disable(gl.DEPTH_TEST);scene.bind()
   lens(uniforms,{frameMap:lensBuffer.t,depth:lensBuffer.d});full()
   g.halation=.319+.193*mid+.124*flash
   g.stretch=.022*sm(8.17,10.2,T)*(1-sm(11.2,12.53,T))+.007*bend
   g.exposure=1.+mid*.087+hot*.019
   g.edge=.482+.116*mid
   g.whiteout=1-sm(-.05,.576,seconds)
 }
}
