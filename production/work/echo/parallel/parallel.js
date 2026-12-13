// The Rehearsal. The train in the next window.
// One carriage at human scale. Beyond it, the carriage windows are the threads
// of a crooked star. The camera can only see that shape from the right place.
function makeParallel(){
 const R=rng(974124),bay=4.28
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
 for(let s of [-1,1]){
  G.box(0,-2.568,-1.498+s*.78,bay,.119,.118,0x878579)
  G.box(0,-2.696,-1.498+s*1.35,bay,.176,.141,ink)
  G.box(0,-2.706,-1.498+s*1.35,bay,.043,.145,steel)
 }
 for(let j=0;j<6;j++)G.box(-1.72+j*.715,-2.628,-1.453,.208,.078,2.68,charcoal)
 const shell=G.finish()
 // Walk through one open vestibule. Trims and the two rows of grab poles
 // frame the far platform as the camera travels across the threshold.
 const portalX=bay*.5,portalY=-.06,backZ=-2.932,stopZ=-.371
 plate(portalX,-.425,backZ,7.88,2.89,black,.3,.5,0,9)
 G.box(portalX,-1.787,-1.52,6.2,.042,2.727,0x3f3934,.13,.34,0,10)
 G.box(portalX,.978,-1.492,6.1,.09,2.776,0x736d63)
 for(let j=0;j<13;j++){
  G.box(portalX,-1.762,-.141-j*.0218,1.466,.021,.007,steel)
  G.box(portalX,-1.75,-.14-j*.0218,1.466,.003,.004,bright)
 }
 const blue=0x94cceb,bronze=0xa37956
 for(let side of [-1,1]){
  let at=x=>portalX+side*x
  G.box(at(.739),-.403,-.138,.088,2.703,.136,steel)
  G.box(at(.701),-.404,-.122,.022,2.708,.116,ink)
  G.box(at(.697),-.403,-.065,.016,2.692,.024,bright)
  G.box(at(.69),-.405,-.106,.008,2.69,.018,honey,.71,.25,.26)
  G.box(at(.737),-.366,-.209,.024,2.61,.017,bright)
  G.box(at(.865),-.408,-.248,.262,2.67,.081,0x35404a)
  for(let k=0;k<4;k++){
   let y=.84-.792*k
   G.box(at(.759),y,-.095,.039,.106,.08,steel)
   G.disc(at(.744),y,-.051,.011,bright)
  }
  G.box(at(1.411),-.401,-2.906,.231,2.652,.084,0x29363a)
  G.box(at(1.295),-.4,-2.846,.017,2.617,.017,blue,.6,.25,.19)
  G.box(at(1.899),-.404,-2.846,.752,2.656,.138,0x35302d)
  G.box(at(1.862),-.021,-2.774,.641,1.576,.033,0x27353d)
  for(let k=0;k<2;k++){
   let x=at(k?1.228:1.089),z=k?-2.496:-.784
   G.pipe([x,-1.786,z],[x,.926,z],.023,steel,.91,.19,.0,16)
   for(let y of [.79,-1.684]){
    G.pipe([x,y-.033,z],[x,y+.033,z],.038,bronze,.74,.28,.0,12)
    G.pipe([x,y-.014,z],[x,y+.014,z],.04,bright,.74,.28,.0,12)
   }
   G.pipe([x,.614,z],[at(2.62),.614,z],.021,steel,.83,.23,.0,10)
   for(let j=0;j<4;j++){
    let a=at(1.272+j*.302)
    G.box(a,.524,z,.031,.18,.012,bronze)
    G.pipe([a,.448,z],[a+.088,.306,z],.013,bright)
    G.pipe([a,.448,z],[a-.088,.306,z],.013,bright)
    G.pipe([a-.088,.306,z],[a+.088,.306,z],.013,bright)
   }
  }
  G.box(at(2.07),-1.41,-2.329,1.723,.511,.626,charcoal)
  G.box(at(2.11),-1.115,-2.361,1.78,.115,.59,0x293e49)
  G.box(at(2.11),-.719,-2.628,1.789,.716,.122,0x3d484d)
  for(let j=0;j<3;j++)G.box(at(1.29+j*.58),-.683,-2.544,.03,.624,.014,black)
  G.box(at(1.547),.922,-1.49,.184,.046,2.29,blue,.38,.42,.629)
  G.box(at(.687),.917,-.29,.051,.046,.169,honey,.23,.3,1.21)
 }
 G.box(portalX,.948,-.311,1.589,.081,.267,steel)
 G.box(portalX,.91,-.187,1.129,.033,.031,honey,.53,.22,.86)
 G.box(portalX,.928,-1.718,3.83,.119,.288,0x72767a)
 G.box(portalX,.854,-1.716,3.72,.03,.134,0xffeacc,.26,.49,.926)
 const interior=G.finish()
 // The opposing commuter flashes past before the camera clears the roof.
 function commuter(front){
  let body=geom()
  body.sign=(x,y,z,w,h,key)=>{
   if(key==='service'){
    for(let j=0;j<17;j++)for(let k=0;k<4;k++)if(R()<.53)body.box(x+.041*(j-8),y+.031*(k-1.5),z,.033,.019,.008,honey,.3,.35,1.13)
   }
  }
  buildTrainCar(body,front)
  if(!front){
   body.box(0,2.01,-17.672,1.046,2.48,.064,ink)
   body.box(0,2.071,-17.71,.936,2.224,.036,steel)
   body.box(0,2.41,-17.735,.769,1.147,.023,black)
   body.box(0,2.41,-17.747,.682,1.078,.019,0x465458)
   for(let s of [-1,1]){
    body.box(.543*s,2.013,-17.706,.06,2.21,.063,bright)
    body.box(.987*s,1.482,-17.683,.878,.27,.053,red)
    body.box(1.083*s,1.49,-17.729,.279,.201,.043,ink)
    body.box(1.083*s,1.49,-17.76,.194,.123,.052,0xf73511,.23,.24,1.79)
    for(let i=0;i<4;i++)body.box(.981*s,1.032+i*.04,-17.696,.324,.019,.016,black)
   }
  }
  return body.finish()
 }
 const engine=commuter(true),coach=commuter(false)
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
 const simple=j=>small||j>51
 let faces=0,loops=0
 for(let j=0;j<count;j++){
  let f=simple(j)?5:7
  faces+=f*detail(j);loops+=f
 }
 let data=new Float32Array((faces+loops)*24)
 let indices=new Uint32Array(faces*6)
 let di=0,ii=0
 const beads=[],connections=[]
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
   let side=norm(cross([0,0,1],tangent)),front=cross(tangent,side)
   let twist=(.37*sin(2.*a+roll)+.47*sin(3*a-phase)+.178*drift)*min(1,h*.09+sm(.029,.086,min(t,1-t)))
   let verts=crossSection.map(q=>{
    let [u,v]=section(q,twist)
    return add(p,add(mul(side,u),mul(front,v)))
   })
   let s=lengths[i]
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
 const knocks=[2.61,4.22,5.37,6.27,7.02,7.48,8.04,10.74,11.97,12.72,13.61,14.04]
 function triple(t,start){
  let q=t-start
  if(q<-.081||q>1.62)return 0
  return [0,.287,.574].reduce((sum,k)=>sum+sm(k-.056,k+.022,q)*exp(-6.87*max(0,q-k)),0)
 }
 const shared=`
 const float tau=6.28318530718;
 uniform float T,ratio,zoom,clipDist,reopen,focus,hero,burst,photo,hot,flash,mid,release,opening;
 uniform vec2 resolution;
 uniform vec3 eye,X,Y,F;
 uniform vec4 beatA,beatB,beatC;
 uniform sampler2D iron,wall,june,env,lastDoor,again,seam;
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
  float releaseWave=exp(-sq(2.8*(opening-.056-.009*lane-.58*contact)));
  return hero*(.124+.39*a+hot*.34)+dusk*(.71*strike+.38*flash+.93*wave)+reopen*(2.31*releaseWave+.83*smoothstep(.12,1.21,opening));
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
  frag=vec4(glow,1.);
 }`,'Winter districts')
 const sky=program(quadShader,shared+`
 in vec2 uv;
 out vec4 frag;
 void main(){
  vec3 d=ray(uv);
  vec3 c=air(d);
  vec2 p=d.xy/max(.11,-d.z);
  if(hero<1.){
    float r=abs(fract((p.x+p.y*.79)*1.19)-.5);
    vec3 b=c*(.52+.36*smoothstep(.015,.1,r))+.08*day*noise(p*4.);
    float arch=abs(fract((p.y+.407*p.x*p.x)*3.9)-.5);
    b*=.59+.35*smoothstep(.05,.136,arch);
    for(int j=0;j<7;j++){
     float k=float(j);
     vec2 delta=p-vec2(-1.176+.411*k,.179+.038*k);
     b+=sunset*(.83*exp(-48.*length(delta))+.24*exp(-8.3*length(delta)));
    }
    c=mix(b,c,hero);
  }
  if(hero>0.){
   vec2 q=p*.91+vec2(T*.0013,.1);
   float vapour=.39*noise(q*3.6)+.28*noise(q*7.46)+.21*noise(q*20.4)+.1*noise(q*44.);
   float level=exp(-1.49*length(p-vec2(-.38,.28)));
   c=mix(c,vec3(.046,.083,.133)+vec3(.223,.319,.387)*(vapour*.76+.36)*level,hero);
   c+=hero*day*.064*exp(-5.*abs(p.y+.037*sin(9.*p.x)))*vapour;
   float sun=max(0.,dot(beaconDir(),d));
   vec2 q2=p-vec2(.025,-.016);
   float gas=.222*noise(q2*86.)+.78*vapour;
   vec3 sunlight=airlight(d)*(.91+.49*gas)+vec3(1.,.592,.262)*burst*pow(sun,691.)*.213;
   c+=hero*sunlight;
   c+=hero*mix(day,vec3(1.,.731,.401),max(burst,.87*mid))*pow(sun,1610.)*(.285+.254*burst);
   c+=hero*mid*vec3(.121,.047,-.034)*pow(sun,26.)*(.82+.278*gas);
   c+=hero*vec3(.32,.44,.58)*gas*.26;
  }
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
  float along=q.x+(k<.5?0.:37.*k+flight*dir*speed);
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
   if(k<.5&&dist<164.&&pane>.0&&window>.0){
    vec2 st=vec2((fract((q.x+2.14)/4.28)-.5)*1.72+.5,.5-y*.618);
    if(photo<.5)st=st*vec2(.648,.634)+vec2(.349,.147);
    vec3 girl=textureLod(june,clamp(st,vec2(.002),vec2(.998)),4.46).rgb;
    c=mix(c,girl*.78+sunset*.141,pane*window*(1.-smoothstep(77.,164.,dist)));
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
  bool hidden=false;
  if(style==2.){
   hidden=T>16.8&&((j==0.&&side>0.)||(j==1.&&side<0.));
   float a=.93*j+side*1.93;
   float head=smoothstep(-.31,-.1,p.y);
   float turn=(.784*sin(a)+.24*sin(.718*T+a))*head;
   float lean=(.271*side+.147*cos(a+.864*T))*head;
   p.y+=.205;
   p.xy=mat2(cos(lean),sin(lean),-sin(lean),cos(lean))*p.xy;
   p.y-=.205+.037*head;
   n.xy=mat2(cos(lean),sin(lean),-sin(lean),cos(lean))*n.xy;
   float c=cos(turn),s=sin(turn);
   p.xz=mat2(c,s,-s,c)*p.xz;
   n.xz=mat2(c,s,-s,c)*n.xz;
   p.x+=j*4.28+side*1.739+.063*cos(1.72*a)+sin(.619*T+a)*(.012+.029*head);
   p.z-=.377+.076*cos(j);
   p.y+=.138*cos(a)+.029*sin(T*.8+a)+.051;
  }else if(style==1.){
   p=p.zyx+vec3(42.+94.*(T-7.18)+j,-2.18,5.96);
   n=n.zyx;
  }else if(style==0.){
   p.x+=j*4.28;
   if(T>16.8&&((j==0.&&mat.w>5.)||(j==1.&&mat.w< -5.))){
    hidden=abs(mat.w)>7.;
    p.x-=.717*sign(mat.w);
    p.z-=.109;
   }
  }
  P=p;N=n;A=pos;uv=tex;m=mat;paint=pigment;instance=j;
  gl_Position=hidden?vec4(2.,2.,2.,1.):project(p);
 }`,shared+`
 in vec3 P,N,A;
 in vec2 uv;
 flat in vec4 m;
 flat in vec3 paint;
 flat in float instance;
 uniform float style;
 out vec4 frag;
 float moment(float id){
  int j=int(round(abs(id)))-1;
  if(j<0)return .0;
  if(j<4)return vec4(2.61,4.22,5.37,6.27)[j];
  if(j<8)return vec4(7.02,7.48,8.04,10.74)[j-4];
  return vec4(11.97,12.72,13.61,14.04)[(j-8)%4];
 }
 vec3 boxcar(vec2 st,float seat){
  vec2 address=vec2(mod(seat,8.),floor(seat/8.));
  vec2 box=vec2(8.,6.);
  vec2 pad=min(.097*vec2(1.),.0045+max(fwidth(st)*1.43,vec2(.002)));
  vec2 q=(address+clamp(st,pad,1.-pad))/box;
  return texture(again,q).rgb;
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
 vec3 vestibule(vec2 xz){
   float x=xz.x-2.14;
   vec3 tex=texture(iron,xz*vec2(.42,.21)).rgb;
   float front=smoothstep(-2.93,-.24,xz.y);
   float shaft=exp(-10.*x*x);
   float blue=exp(-4.9*abs(abs(x)-1.14));
   vec3 colour=mix(vec3(.034,.041,.056),vec3(.177,.201,.226),front);
   colour+=vec3(.243,.139,.061)*shaft*(.41+.59*front);
   colour+=day*.125*blue;
   return colour*(.583+.52*tex.r);
 }
 void main(){
  vec3 d=P-eye;
  vec3 v=normalize(d),n=faceforward(N,v,N),h=reflect(v,n);
  float facing=max(.0,-dot(v,n)),edge=pow(1.-facing,4.);
  float j=instance;
  float knock=tap(j);
  float drift=.62+.38*rnd(vec2(j,6.));
  float width=abs(A.x);
  if(style==3.&&m.w==10.){
   frag=vec4(vestibule(P.xz),1.);
   return;
  }
  if(style==3.&&m.w==9.){
   // Continue all the way into June's camera gate. The first image of
   // the next shot is projected on the far side of the carriage.
   vec2 q=(P.xy-vec2(2.14,-.06))*vec2(1./2.56,-1./1.92);
   vec2 ext=max(vec2(0.),abs(q)-.399);
   vec2 guard=sign(q)*(min(vec2(.399),abs(q))+.10*(1.-exp(-ext*10.)));
   guard.y=max(guard.y,min(.499,q.y));
   float settle=smoothstep(20.53,20.94,T);
   vec2 st=clamp(.5+mix(guard,q,settle),vec2(.0005),vec2(.9995));
   float dist=max(abs(q.x),abs(q.y));
   vec3 c=texture(lastDoor,st).rgb;
   float surround=smoothstep(.488,.747,dist)*(1.-settle);
   c=mix(c,vec3(.023,.031,.041),surround*.976);
   // Below the original camera gate, polished metal catches a short,
   // inverted reflection of the platform instead of extending the picture.
   if(q.y>.306){
    float shade=smoothstep(.306,.508,q.y)*(1.-smoothstep(20.719,20.951,T));
    c=mix(c,textureLod(lastDoor,st,2.69).rgb,sq(shade)*.84);
    c=mix(c,vec3(.014,.017,.023),.81*shade);
    float f=max(0.,q.y-.494);
    float gate=1.-smoothstep(.257,.301,abs(q.x));
    float shine=exp(-6.3*f);
    vec3 scratch=texture(iron,q*vec2(1.61,6.94)).rgb;
    vec2 foot=vec2(st.x+f*.11*(scratch.r-.42),.994-.79*f);
    vec3 reflection=textureLod(lastDoor,foot,2.53+min(4.,f*33.)).rgb;
    vec3 lino=vec3(.061,.077,.095)*(.161+scratch.rrr);
    lino+=vec3(.099,.066,.034)*exp(-sq(8.*q.x));
    lino+=reflection*(.164+.376*shine)*(.71+.52*scratch.r);
    float strip=smoothstep(-.012,.012,q.y-.494)*(1.-smoothstep(.042,.069,f));
    float ribs=.5+.5*cos(f*489.);
    float fine=(1.-smoothstep(.003,.018,fwidth(q.y)))*ribs;
    vec3 steel=vec3(.066,.079,.097)*(.78+.22*scratch.g+.24*fine);
    steel+=reflection*(.082+.054*fine);
    steel+=vec3(.39,.294,.172)*(.3*exp(-178.*abs(f-.004))+.21*exp(-176.*abs(f-.047)));
    lino=mix(lino*.51,steel,strip)*(1.-.47*exp(-136.*abs(f-.053)));
    float footEdge=smoothstep(.476,.507,q.y)*(1.-smoothstep(20.869,20.946,T));
    c=mix(c,lino*gate+vec3(.023,.031,.041)*(1.-gate),footEdge);
    c=mix(c,vestibule(vec2(P.x,-3.1)),smoothstep(.113,.374,f));
   }
   c*=1.-.134*(1.-settle);
   frag=vec4(c,1.);return;
  }
  float ceiling=exp(-sq((P.y-.895)*1.81));
  float pooled=.18+.82*exp(-sq(mod(P.x+4.34,8.56)-4.28)*.31);
  vec2 st=abs(n.x)>.68?P.zy:abs(n.y)>.62?P.xz:P.xy;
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
    // Every iteration has the same girl, at a different moment in the light.
    float offset=.017*sin(1.3*j);
    tex=(tex-.5)*vec2(.991,photo>.5?.871:.992)+.5+vec2(offset*.43,.006*sin(j*1.79));
    if(photo<.5)tex=tex*vec2(.648,.634)+vec2(.349,.147);
    vec3 girl=texture(june,clamp(tex,vec2(.001),vec2(.999))).rgb;
    // The father beside us has already struck the glass. June answers
    // him, and her reply runs from one carriage to the next.
    if(abs(j)>.5){
     float beat=moment(j);
     float past=clamp((T-beat+1.75)*12.,0.,46.994);
     if(j<0.)past=clamp(17.+past,0.,46.994);
     vec2 image=tex;
     float strike=exp(-sq((past-10.31)*.93))+exp(-sq((past-15.042)*.937));
     float dist=length((tex-vec2(.31,.52))*vec2(1.,.71));
     float rad=.133*sin(138.*dist-14.*past)*strike*exp(-8.*dist);
     image+=(tex-vec2(.31,.52))*rad;
     vec3 here=boxcar(image,floor(past));
     vec3 next=boxcar(image,floor(past)+1.);
     girl=mix(here,next,fract(past));
     girl+=sunset*(.172*exp(-dist*9.25)+.047)*strike;
     knock+=strike*.27;
    }
    vec2 edgeDist=min(uv,1.-uv);
    float border=1.-smoothstep(.003,.065,min(edgeDist.x,edgeDist.y));
    float power=.91+.098*cos(j*4.)+.172*knock;
    if(j==0.)power=1.;
    col=girl*vec3(1.016,.979,.932)*power*(1.-.523*border);
    col+=sunset*(knock*(.115+.354*exp(-4.19*length(uv-vec2(.726,.519))))+.13*exp(-17.*uv.y));
    col=glass(col,P.xy,h,knock);
    col=mix(col,sunset*(.81+knock*.44),smoothstep(15.,48.,length(d))*.41);
   }else if(abs(m.w)==8.){
    col=travellers(uv,j)*(.57+.19*knock+.26*drift);
    col+=vec3(.4,.264,.14)*exp(-36.*abs(uv.y-.062));
    col=glass(col,P.xy,h,knock);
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
   }
   float frame=abs(abs(P.x-2.14)-.718);
   col+=vec3(1.,.756,.42)*release*(.72*exp(-frame*121.)+.24*exp(-frame*7.8))*(1.-smoothstep(1.,1.67,abs(P.y)));
   col+=sunset*.157*release*exp(-4.1*frame);
  }else if(style==3.){
   float warm=smoothstep(-2.31,-.37,P.z);
   float rim=abs(abs(P.x-2.14)-.71);
   float slot=smoothstep(.31,.89,P.y);
   col*=vec3(.59,.68,.755);
   col+=source*vec3(.29,.42,.54)*(.462+.538*edge);
   col+=sunset*(.225+.19*slot)*warm*exp(-6.23*rim);
   col+=vec3(.313,.497,.661)*(1.-warm)*(.126+.347*slot);
   col+=paint*m.z*.52;
  }else if(style==2.){
   col=paint*(.084+.065*max(0.,n.x+.47*n.z))*vec3(.91,.739,.52);
   col+=vec3(.891,.542,.247)*(pow(1.-facing,3.)*.181+max(0.,n.y)*.087);
   col+=sunset*.033*pooled;
   col=glass(col,P.xy,h,0.)*.673;
  }else{
   col+=.176*day*max(.0,n.y);
   col=mix(col,vec3(.083,.117,.153),.146);
   float end=abs(A.z+17.3);
   col+=vec3(.784,.037,.002)*exp(-3.92*end)*exp(-11.*abs(A.y-1.46));
  }
  col+=vec3(.867,.482,.167)*reply(0.,0.)*.256;
  float dist=length(d);
  col=mix(col,air(v)*.57,1.-exp(-.0013*dist));
  frag=vec4(col,1.);
 }`,'The next window')
 // Wet platform coping below the film of reflections.
 G.quad([-248,-2.37,12],[247,-2.37,12],[247,-2.37,.388],[-248,-2.37,.388],charcoal)
 G.box(0,-2.413,.441,474,.143,.21,steel)
 const deck=G.finish()
 const tiles=program(shared+`
 layout(location=0)in vec3 pos;
 out vec3 p;
 void main(){p=pos;gl_Position=project(p);}
 `,shared+`
 in vec3 p;
 out vec4 frag;
 void main(){
  vec2 st=p.xz;
  vec3 grain=texture(wall,st*.25).rgb;
  vec2 tile=abs(fract(st*vec2(1.419,1.761))-.5);
  vec3 color=.16*grain*vec3(.48,.69,.79);
  vec3 v=normalize(p-eye);
  vec3 r=reflect(v,vec3(.0,1.,.0));
  vec3 P=p+r*(-p.z/r.z);
  float a=abs(fract(P.x/4.28+.5)-.5);
  color+=vec3(.568,.255,.104)*exp(-1.879*abs(P.y))*(.5+.5*exp(-5.*a))*(.44+grain.r);
  color*=1.-.56*smoothstep(.478,.5,max(tile.x,tile.y));
  if(abs(p.z-.741)<.128)color+=sunset*.377;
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
  float passing=smoothstep(6.15,6.86,T)*(1.-smoothstep(7.71,8.33,T))*(1.-smoothstep(8.41,14.,z));
  float bokeh=min(.013,.0049*abs(1.-focus/z))*(1.-mid);
  float distanceSoftness=mid*smoothstep(795.,1360.,z);
  float blur=max((1.08+.58*distanceSoftness)/resolution.y,bokeh);
  float streak=.071*passing;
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
  // Return to the real seam of the carriage doors. Two leaves part
  // independently. The glass catches the passing skyline and low sun.
  if(reopen>.5&&opening<.978){
    float side=sign(uv.x-.5);
    float travel=opening-(side>0.?.018:.004);
    float D=smoothstep(.065,.936,travel);
    float lift=.023*smoothstep(.036,.164,travel);
    float shift=.59*D+lift;
    float ripple=sin(21.*travel)*.0021*smoothstep(.02,.34,travel);
    float s=abs(uv.x-.5)-shift-ripple;
    float aperture=ratio<1.?.75*ratio:1.;
    float gap=s*aperture;
    float hotEdge=exp(-sq(gap/.034));
    float trans=exp(-abs(gap)*7.81);
    float bleed=smoothstep(.016,.164,opening)*(1.-smoothstep(.695,.937,opening));
    float sweep=sin(3.23*D)*.0141;
    vec3 reflected=c;
    vec2 pos=vec2(.5+side*gap,.5-(uv.y-.5)*min(1.,1.33333/ratio));
    pos=(pos-.5)*(1.-.041*D)+.5;
    vec3 panel=textureLod(seam,pos,.02).rgb;
    if(sweep>.0007){
     vec3 smear=vec3(.0);
     for(int i=0;i<6;i++){
       float du=((float(i)+.5)/6.-.5)*sweep;
       smear+=textureLod(seam,pos+vec2(du,0.),.44).rgb;
     }
     panel=mix(panel,smear/6.,.826);
    }
    float mirror=smoothstep(.112,.142,gap);
    panel+=.16*mirror*reflected*(.32+.68*bleed);
    float spec=exp(-sq((gap-.033)*260.))+.89*exp(-sq((gap-.064)*347.));
    panel+=sunset*bleed*(.63*hotEdge+.261*trans+.581*spec);
    c=mix(c,panel,smoothstep(-.0013-sweep*.357,.0014+sweep*.357,gap));
    c+=vec3(1.,.657,.334)*bleed*(.18*trans+.79*exp(-abs(gap)*191.));
    c+=vec3(1.,.735,.442)*bleed*.264*exp(-abs(uv.y-.511)*57.);
  }
  frag=vec4(c,1.);
 }`,'Through the carriage glass')
 const path=[
 // time, eye, aim point, lens, roll. The opposing train masks the change of scale.
 [0,-.028,.022,1.29,-.028,.022,-.079,.377,.0],
 [1.09,.168,.036,1.793,.039,.04,-.08,.367,.0],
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
 [16.07,-52.24,114.45,743.6,2.78,112.16,-38.4,.463,-.119],
 [17.41,-97.,72.,513.,-14.6,61.1,-23.,.443,-.062],
 [18.46,-54.16,27.4,203.81,-10.7,6.91,-6.4,.448,-.073],
 [19.34,-12.2,4.6,39.68,.081,.55,-1.5,.444,-.052],
 [20.032,.449,.36,6.91,2.143,-.112,-1.22,.452,-.022],
 [20.283,1.63,.152,3.712,2.179,-.098,-2.311,.435,-.017],
 [20.527,2.043,.016,1.637,2.163,-.077,-2.687,.406,-.009],
 [20.764,2.132,-.049,.097,2.141,-.061,backZ,.383,-.003],
 [20.953,portalX,portalY,stopZ+.003,portalX,portalY,backZ,.96/(stopZ-backZ),0],
 [21,portalX,portalY,stopZ,portalX,portalY,backZ,.96/(stopZ-backZ),0]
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
  let reopen=+!!g.reopen,T=reopen?14.364+seconds*.841:min(21,max(0,seconds))
  const cue=T+.821*sm(.019,1.861,T)*(1-sm(1.973,4.34,T))
  let [,x,y,z,a,b,c,zoom,angle]=at(cue)
  if(reopen){
    let end=sm(.047,1.997,seconds)
    angle+=.252*end
    zoom*=1.-.221*end
  }
  let eye=[x,y,z],aim=[a,b,c]
  let hero=sm(6.96,7.52,T)*(1-sm(19.47,20.37,T))
  let mid=sm(9.06,13.56,T)*(1-sm(17.85,19.9,T))
  let wide=sm(.54,1.67,aspect)
  if(aspect<1.01){
   let extent=sm(.0,1.53,T)*(1-sm(4.29,7.18,T))
   zoom*=mix(max(1,mix(.628,.967,mid)/aspect),1,sm(20.01,20.83,T))
   eye[0]=mix(x,a,extent*.18)
   aim[0]+=extent*(.11*sin(T*2.437))
   if(!reopen){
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
  zoom*=mix(1,min(1,4/(3*aspect)),sm(20.275,20.953,T))
  let F=norm(sub(aim,eye)),X=norm(cross(F,[0,1,0])),Y=cross(X,F)
  X=add(mul(X,cos(angle)),mul(Y,sin(angle)));Y=cross(X,F)
  let focus=hypot(...sub(aim,eye))
  let clipDist=max(.012,min(.005*focus,2.09))
  let beat=knocks.map(k=>triple(T,k))
  let hot=min(1.27,beat.reduce((a,b)=>a+b,0))
  let burst=.34*sm(13.68,14.82,T)*(1-sm(15.02,16.26,T))+.66*exp(-((T-14.923)**2)*16.34)
  let flash=sm(14.38,14.91,T)*(1-sm(15.33,17.12,T))
  let release=sm(19.382,20.234,T)*(1-sm(20.31,20.834,T))
  let uniforms={T,ratio:aspect,zoom,clipDist,reopen,focus,hero,burst,photo:+!!maps.june,hot,flash,mid,release,
       opening:reopen?seconds:-2,resolution:[W,H],eye,X,Y,F,beatA:beat.slice(0,4),beatB:beat.slice(4,8),beatC:beat.slice(8,12)}
  let textures={again:maps.again,iron:maps.metal,wall:maps.concrete,june:maps.june||maps.star,env:maps.clockStation||maps.metal,lastDoor:maps.lastDoor||maps.clockStation}
  if(!lensBuffer||lensBuffer.w!==W||lensBuffer.h!==H){
   if(lensBuffer)lensBuffer.free()
   lensBuffer=fb(W,H);lensBuffer.w=W;lensBuffer.h=H
  }
  lensBuffer.bind();gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST)
  gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT)
  sky(uniforms);full()
  gl.enable(gl.DEPTH_TEST)
  if(T<7.19){tiles(uniforms,textures);deck()}
  let crossTrain=T>6.36&&T<8.31
  near({...uniforms,style:1,start:0,spacing:0,side:1},textures)
  if(crossTrain){
   engine()
   near({start:-17.875,spacing:-17.875});coach(3)
  }
  let half=T<2?2:T<4?6:T>20.01?7:12
  let viewEnd=T>4&&T<7.18?22:half
  near({style:0,start:-half,spacing:1});shell(half+viewEnd+1)
  if(T>16.8){near({style:3,start:0,spacing:0});interior()}
  if(T<9.16||T>18.97){
   for(let j=0;j<3;j++){
    near({style:2,side:1,start:j-3,spacing:3});people[j](4)
    near({side:-1,start:1-j,spacing:3});people[(j+2)%3](3)
   }
  }
  if(T>7.18&&T<20.83){
   strands(uniforms);world()
   let blocks=small?59:92
   towers({...uniforms,blocks});skyline(blocks*4*14)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
   jewels(uniforms);embers()
   gl.disable(gl.BLEND);gl.depthMask(true);gl.blendFunc(gl.ONE,gl.ZERO)
  }
  gl.disable(gl.DEPTH_TEST);scene.bind()
  lens(uniforms,{frameMap:lensBuffer.t,depth:lensBuffer.d,seam:maps.seam});full()
  let gate=sm(20.43,20.941,T)
  g.halation=mix(.312+.22*mid+.147*flash+.25*reopen,.215,gate)
  g.stretch=.019*sm(8.17,10.2,T)*(1-sm(11.2,12.53,T))+.047*sm(17.6,19.1,T)*(1-sm(19.54,20.58,T))
  g.exposure=mix(1.+mid*.109+hot*.023,1.063,gate)
  g.edge=mix(.469+.16*mid,.32,gate)
 }
}
