// A compact indexed copy of the actual coat, curls, hat and mitt from the
// platform, at the instant when the doors meet. Units in the file are 0.1 mm.
let waveModel
function watchPassenger(){
 const binary=waveModel,header=new Uint32Array(binary,0,2)
 const nv=header[0],ni=header[1]
 const i16=new Int16Array(binary,8,nv*8),u8=new Uint8Array(binary,8,nv*16)
 const indices=new Uint32Array(binary,8+nv*16,ni),v=new Float32Array(nv*15)
 for(let i=0;i<nv;i++){
   let a=i*8,b=i*16,k=i*15
   v[k]=1.751-1.207*i16[a+1]*.0001
   v[k+1]=.553+1.463*i16[a+2]*.0001
   v[k+2]=-4.953+1.463*i16[a]*.0001
   v[k+3]=-i16[a+4]/27000
   v[k+4]=i16[a+5]/32760
   v[k+5]=i16[a+3]/32760
   v[k+6]=u8[b+12]/255
   v[k+7]=u8[b+13]/255
   v[k+8]=u8[b+14]/255
   v[k+9]=.03;v[k+10]=.63
   v[k+12]=8;v[k+13]=u8[b+15]
 }
 return mesh(v,[3,3,3,4,2],indices)
}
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
 const actor=watchPassenger()
 // Separate the three platform commuters from the same indexed Blender
 // negative used for the central bay. Each part has its own local pivot.
 // The ranges are half-open vertex ranges from real/watch_cast.py.
 function boarding(){
   if(!waveModel)return null
   const header=new Uint32Array(waveModel,0,2),nv=header[0],ni=header[1]
   if(nv!==84305||ni!==498948)return null
   const packed=new Int16Array(waveModel,8,nv*8)
   const index=new Uint32Array(waveModel,8+nv*16,ni)
   const source=[
     // first, end, Blender origin and yaw, scarf, head, hair, boots, arms, legs
     [72715,76881,-.941,.762,-.672,73334,73460,73962,74986,75364,75847,76329],
     [76881,80702,-.576,1.38,1.927,77437,77563,78063,78803,79186,79668,80150],
     [80702,84305,-1.591,1.18,1.217,81258,81454,81957,82400,82788,83270,83753]
   ]
   const parts=source.map(([first,last])=>{
     const tris=[]
     for(let i=0;i<ni;i+=3)if(index[i]>=first&&index[i]<last){
       for(let k=0;k<3;k++)tris.push(index[i+k]-first)
     }
     return tris
   })
   const slate=[
     // model, depth, height, distance from cab, orientation, scale, coat,
     // scarf, cue time, turn, action (1 phone, 2 walking, 3 driver, 4 seated).
     [2,-.822,.813,.934,1.426,1.013,0x1c2d3d,0x3b3329,9.553,-.237,3],
     [0,.697,1.129,2.467,.587,1.077,0x284747,0x925834,11.243,-.852,1],
     [1,.438,1.133,3.373,-1.053,1.038,0x473333,0xb59168,10.661,.578,0],
     [2,.475,1.128,6.591,.449,1.008,0x604a34,0x493737,10.897,-1.043,0],
     [1,1.081,1.135,7.993,1.565,1.021,0x1a2838,0x7b4728,10.29,-.318,2],
     [0,.315,.766,8.343,.348,1.087,0x454355,0xa16d49,9.375,.691,1],
     [2,.359,.711,9.194,-.371,.976,0x283130,0x344b44,9.51,-.514,4],
     [1,.79,1.141,9.776,-2.727,1.067,0x765745,0x303842,8.932,.615,0],
     [2,.512,1.134,11.181,1.31,1.04,0x26252a,0x804524,10.449,-1.241,0],
     [1,.326,.763,12.467,.122,1.079,0x243c44,0xba9257,9.946,-.94,4],
     [0,.945,1.137,13.236,-.69,1.109,0x31252b,0x544c53,8.746,.773,1],
     [1,.622,1.14,14.374,-1.18,1.016,0x423a33,0x974536,9.519,.67,0],
     [2,.37,.761,16.33,.474,.999,0x4d2826,0xa69276,9.129,-.722,4]
   ]
   const vertices=new Float32Array(slate.reduce((s,[m])=>s+source[m][1]-source[m][0],0)*23)
   const triangles=new Uint32Array(slate.reduce((s,[m])=>s+parts[m].length,0))
   let cursor=0,at=0
   for(let id=0;id<slate.length;id++){
     const [model,depth,floorY,along,yaw,scale,coat,scarf,start,turn,action]=slate[id]
     const [first,last,ox,oy,angle,wrap,head,hair,feet,lArm,rArm,legs]=source[model]
     const base=cursor/23,c=cos(angle),s=sin(angle)
     const skin=[0x99593c,0x78482f,0xc58e66][model]
     for(let i=first;i<last;i++){
       const k=i*8
       const x=packed[k]*.0001-ox,y=packed[k+1]*.0001-oy,z=packed[k+2]*.0001
       const nx=packed[k+3]/32760,ny=packed[k+4]/32760,nz=packed[k+5]/32760
       const phone=model===0&&i<72778
       const part=phone?5:i>=head&&i<feet?1:i>=lArm&&i<legs?(i<rArm?3:4):i>=wrap&&i<head?2:0
       let dye=coat
       if(phone)dye=i>=72770?0xaab8b8:0x17171e
       else if(part===1){
         dye=i<hair||(i>=[74350,78446,82344][model]&&i<[74406,78502,82400][model])?skin:0x251813
         if(model===0&&i>=74684||model===1&&i>=78502)dye=id%2?scarf:0x282734
         if(action===3&&z>1.633)dye=0x172036
       }else if(part===2)dye=scarf
       else if(i>=feet&&i<lArm||i>=legs)dye=0x28272b
       else if(part>2&&i>=(part===3?lArm:rArm)+300)dye=0x281d1a
       vertices.set([x*s-y*c,z,x*c+y*s,nx*s-ny*c,nz,nx*c+ny*s,
         ...hex(dye),action,scale,0,10,part,model,depth,floorY,-along,yaw,
         start,turn,id*.877+.4,model===0?1.238:model===1?1.318:1.443],cursor)
       cursor+=23
     }
     for(const j of parts[model])triangles[at++]=j+base
   }
   return mesh(vertices,[3,3,3,4,2,4,4],triangles)
 }
 const passengers=boarding()
 // The driving position is a real compartment behind both panes. Draw it
 // once from the moving camera before rendering the two layers of glass.
 let booth
 const guardRoom=geom().type(11)
 const fit=(x,y,z,w,h,d,c,m=.15,r=.58,l=0)=>guardRoom.box(x,y,z,w,h,d,c,m,r,l)
 const coal=0x182225,leadGrey=0x455153,lint=0x998471
 fit(0,2.176,-2.036,3.02,2.39,.094,0x57554e)
 fit(0,3.218,-.981,3.11,.077,2.42,0x332f2c)
 fit(0,1.052,-.938,3.09,.133,2.52,0x2a2625)
 fit(-1.458,2.166,-.96,.092,2.37,2.34,leadGrey)
 // The small operator door to the saloon, with a sunlit upper window.
 fit(-.39,2.08,-1.963,.867,1.97,.057,0x21272a,.56,.36)
 fit(-.39,2.08,-1.924,.812,1.91,.031,0x74726a,.55,.4)
 fit(-.39,2.469,-1.904,.658,.807,.043,0x101924)
 fit(-.39,2.469,-1.876,.583,.735,.025,0x845332,.06,.29,.34)
 for(let x of [-.661,-.509,-.036]){
   fit(x,2.471,-1.857,.014,.72,.017,0x472f21)
 }
 fit(-.403,2.734,-1.858,.532,.036,.015,0xf3c792,.22,.3,1.01)
 fit(-.309,2.641,-1.853,.224,.016,.014,0xffebc2,.1,.4,.665)
 fit(-.693,2.012,-1.84,.109,.023,.084,0xdcb580,.79,.2)
 // Receding ribs, work lamp, visor and the edge of a pinned schedule.
 for(let x of [-1.27,.128,1.231])fit(x,2.201,-1.938,.049,2.075,.127,0x383b3d,.461,.34)
 fit(.831,2.708,-1.965,.427,.507,.061,coal)
 fit(.831,2.734,-1.928,.314,.367,.009,0xaca794)
 for(let j=0;j<5;j++)fit(.817,2.841-j*.033,-1.918,.211,.011,.008,0x615d56)
 fit(0,3.059,-1.884,2.86,.09,.104,0x211e1b)
 fit(.342,3.026,-1.828,1.465,.031,.027,0xffc98c,.41,.26,.84)
 fit(.57,3.075,-.221,1.174,.159,.052,0x151a1c)
 fit(-1.406,2.381,-1.243,.056,1.01,1.21,0x11181d)
 fit(-1.364,2.392,-1.213,.029,.907,1.056,0x5a6e76,.1,.21,.25)
 fit(-1.337,2.423,-1.341,.027,.951,.057,coal,.46,.35)
 fit(-1.329,2.742,-1.22,.042,.031,.97,0xdbc79f,.58,.34,.22)
 // Desk, angled binnacle, individual cowlings and subdued instruments.
 fit(0,1.46,-.383,2.914,.945,.781,0x2d3635)
 fit(.036,1.904,-.453,2.737,.165,.695,coal)
 fit(.046,2.017,-.381,2.638,.077,.581,0x394342)
 fit(0,2.051,-.113,2.719,.027,.078,0x141819)
 for(let j=0;j<4;j++){
   let x=-.905+j*.602
   fit(x,2.07,-.43,.529,.176,.315,0x1e2323)
   fit(x,2.145,-.429,.554,.039,.333,0x11191b)
   fit(x,2.099,-.259,.447,.022,.023,0x6c7168,.66,.3)
   for(let k=0;k<5;k++)fit(x-.183+.053*k,2.082,-.264,.026,.015,.03,k===j?0xff934d:0x88bdc4,.4,.2,k===j?.73:.095)
 }
 fit(.893,2.205,-.744,.239,.073,.081,0x302f31)
 guardRoom.pipe([.977,2.013,-.45],[.929,2.18,-.706],.022,0xa09b8f)
 // Upholstered seat and head rest are set behind the operator.
 fit(-.762,1.752,-1.211,.537,.921,.134,0x1e2425)
 fit(-.762,2.135,-1.198,.347,.251,.129,0x28292a)
 fit(-.743,1.449,-1.087,.51,.116,.584,0x29282b)
 for(let x of [-1.003,-.483])fit(x,1.935,-1.122,.068,.069,.405,0x222522)
 fit(-.5,2.147,-.618,.27,.052,.066,0x233137)
 guardRoom.pipe([-.574,1.99,-.542],[-.564,2.156,-.61],.021,0x8b8678)
 const guardWall=guardRoom.finish()

 const bayGlass=geom()
 // The auxiliary camera's optical axis is perpendicular to this aperture.
 // Its shift and focus change at each frame, using the same world position.
 bayGlass.quad([1.414,1.816,-5.839],[1.414,3.054,-5.839],[1.414,3.054,-3.791],[1.414,1.816,-3.791],0xffffff,.23,.146,0,9)
 const carLight=bayGlass.finish()
 function rollingStock(first){
  let shell=geom()
  shell.sign=(x,y,z,w,h,key)=>{
   if(key==='service'){
    for(let j=0;j<14;j++)for(let k=0;k<3;k++)if(R()<.64)
     shell.box(x+j*.068-.433,y+.049*k-.05,z,.045,.029,.01,amber,.3,.33,1.27)
   }else shell.disc(x,y,z,.134,scarlet,.53,.29)
  }
  buildTrainCar(shell,first)
  // A single laminated print across the far pair of leaves and adjoining
  // partition. In front of the original relief art, behind every rail and seat.
  if(first)shell.quad([.075,2.095,-6.038],[.075,2.095,-1.961],
     [.075,2.931,-1.961],[.075,2.931,-6.038],0xffffff,.04,.64,0,12)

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
 uniform sampler2D metal,paper,station,meridian,boothMap;
 uniform float boothPass;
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
 layout(location=5)in vec4 berth;
 layout(location=6)in vec4 performance;
 // Each mesh is in a neutral, feet-on-the-floor frame. A small shared
 // lateral acceleration passes from the hips into the coat, then the head.
 void ride(inout vec3 p,inout vec3 n,float car){
   float phase=performance.z+car*2.168;
   float t=T+car*.298;
   float role=material.x;
   float beat=t-performance.x;
   float look=smoothstep(.0,.54,beat)-.75*smoothstep(.97,1.72,beat);
   float answer=smoothstep(.156,.878,beat)-.96*smoothstep(1.11,1.835,beat);
   float follow=performance.y;
   float stepCycle=t*5.836+phase;
   float breath=sin(t*2.49+phase);
   float accel=.021*sin(4.73*T-.52*phase)+.043*sin(2.336*T-car*.5);
   float motion=.026*cos(t*3.516+phase)+accel;
   float walk=float(role==2.);
   float balance=smoothstep(.19,1.27,p.y);
   float nod=.024*sin(t*4.171+phase)-.091*exp(-sq((beat-.44)*6.3));
   float bend=-.079*answer+.037*breath;
   float turn=follow*look+.074*sin(2.107*t+phase);
   if(role==1.){
     // A reader lowers the handset and looks up before the turn of the head.
     float lift=smoothstep(-.212,.314,beat)-smoothstep(.935,1.55,beat);
     nod+=-.384+.514*lift;
     turn-=.481;
     if(tex.x>=3.){
       float reach=tex.x==5.?1.:1.-smoothstep(1.028,1.211,p.y);
       float angle=reach*(.294-.594*answer+.051*breath);
       vec2 joint=vec2(.033,1.037);
       p.xy=joint+rot(angle)*(p.xy-joint);
       n.xy=rot(angle)*n.xy;
     }
   }else if(role==3.){
     // Glance from the front glass up to the mirror and back to the track.
     nod+=.151*look-.122;
     bend-=.079;
     if(tex.x==3.||tex.x==4.){
       vec2 swivel=vec2(.032,1.351);
       float pull=tex.x==3.?.835+.141*answer:.968+.067*breath;
       p.xy=swivel+rot(pull)*(p.xy-swivel);n.xy=rot(pull)*n.xy;
     }
   }else if(role==4.){
     bend-=.135*(1.-answer);
     nod+=-.196+.216*look;
   }else if(walk>.5){
     bend-=.095;
     if(tex.x==3.||tex.x==4.){
       float swing=(tex.x==3.?1.:-1.)*.313*sin(stepCycle);
       vec2 shoulder=vec2(.018,1.291);
       p.xy=shoulder+rot(swing)*(p.xy-shoulder);
       n.xy=rot(swing)*n.xy;
     }
   }
   if(tex.x==1.){
     vec3 neck=vec3(tex.y==0.?.051:.022,performance.w,0.);
     p-=neck;
     p.xy=rot(nod)*p.xy;
     n.xy=rot(nod)*n.xy;
     p.xz=rot(turn)*p.xz;
     n.xz=rot(turn)*n.xz;
     p+=neck;
   }
   vec2 waist=vec2(0.,.849);
   float tilt=bend*balance;
   p.xy=waist+rot(tilt)*(p.xy-waist);
   n.xy=rot(tilt)*n.xy;
   float yaw=berth.w+balance*(.181*follow*answer+.033*breath+.097*walk*sin(stepCycle));
   p.xz=rot(yaw)*p.xz;
   n.xz=rot(yaw)*n.xz;
   p*=material.y;
   p.x*=1.-walk*.142;
   p.z+=balance*(motion+.116*answer*follow);
   p.x+=balance*(.019*breath+.039*answer+.018*walk*cos(stepCycle));
   p.y+=balance*.008*breath;
   if(role==2.){
     p.y+=.032*cos(2.*stepCycle);
     p.z+=clamp((t-10.08)*1.052,-2.768,3.188);
   }
   p+=berth.xyz;
   if(car>.5){
     if(role==3.)p.x+=1.28;
     if(abs(berth.z+3.373)<.003)p.z-=1.337;
     if(mod(car,2.)>.5){p.z=-17.65-p.z;n.z=-n.z;}
   }
 }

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
   if(material.w==8.&&tex.x>.5){
     vec2 joint=vec2(-4.651,1.987);
     float w=sin(T*4.893-.44)*.092*smoothstep(1.993,2.32,p.y);
     p.zy=joint+rot(w)*(p.zy-joint);
     n.zy=rot(w)*n.zy;
    }
    if(material.w==10.){
     if(boothPass>.5&&material.x!=3.||boothPass<.5&&material.x==3.&&positionY==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
     ride(p,n,-positionY/30.745);
    }
    p=p.xzy*1.72+vec3(0.,lead,51.27);
   n=n.xzy;
  }else if(position.z>51.26&&abs(position.x)>11.5&&abs(position.x)<13.24&&stepY==12.){
   vec2 centre=vec2(sign(p.x)*12.4,0.);
   float a=hash(vec2(positionY,centre.x))*3.14;
   p.xy=centre+rot(a)*(p.xy-centre);
   n.xy=rot(a)*n.xy;
  }
  A=material.w==10.?vec3(p.x,p.z-51.27,p.y-lead)/1.72:position;
  p.y+=positionY;
  P=p;N=n;uv=tex;color=pigment;mat=material;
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
 // Signed distances on the original carriage section. The rounded rubber
 // gasket is backed by a 7 cm deep cutout. All offsets below are in metres.
 float curvedBox(vec2 p, vec2 b, float r) {
   vec2 q=abs(p)-b+r;
   return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
 }
 float jamb(float x) {
   return x-2.803-4.024*clamp(floor((x-2.803)/4.024+.5),0.,3.);
 }
 float aperture(vec2 p) {
   float j=jamb(p.x);
   if(abs(j)<.776)return curvedBox(vec2(abs(j)-.369,p.y-2.421),vec2(.274,.554),.098);
   if(p.x<2.027)return curvedBox(p-vec2(1.2985,2.434),vec2(.4715,.593),.092);
   if(p.x>15.651)return curvedBox(p-vec2(16.553,2.434),vec2(.668,.593),.092);
   return curvedBox(vec2(abs(j)-2.012,p.y-2.434),vec2(1.002,.593),.092);
 }
 float carPixel(){
   // Projected coverage at the window, independent of the depth of the
   // interior scenery. Use the same footprint on either side of a mullion.
   vec3 d=P-eye;
   float ratio=clamp((eye.x-2.445)/max(.1,eye.x-P.x),.45,1.08);
   return max(.00038,1.163*fov*dot(d,F)*ratio/res.y);
 }
 // A single rain field, in carriage coordinates. Drops read as little dark
 // lenses with a broken low rim, a sharp roof reflection and a fading wake.
 vec3 wetLenses(vec3 col,vec2 st,float px,float light,float size){
   vec2 p=st*size;
   vec2 id=floor(p),s=fract(p)-.5;
   float a=hash(id+6.78),b=hash(id-19.28),b2=hash(id+vec2(11.5,-6.));
   vec2 xy=s-.64*vec2(a-.5,b-.5);
   float r=.026+.093*b2*b2, aa=min(.24,px*size*.62);
   // Moisture collects in little islands beside larger wiped areas. Vary
   // density and brightness separately to keep beads out of a regular grid.
   float cluster=noise(id*vec2(.277,.236)+1.733);
   float cover=(1.-smoothstep(.038,.231,aa))*smoothstep(.684,.908,hash(id+4.753)+.63*(cluster-.467));
   cover*=.346+.497*hash(id+9.29);
   xy.x+=.115*xy.y-.32*xy.y*xy.y;
   xy.y*=.89-.2*a;
   vec2 v=xy/r;
   float d=length(v),fade=aa/r;
   float lens=(1.-smoothstep(.79-fade,1.05+fade,d))*cover;
   float lensShade=.426+.20*v.y;
   float edge=exp(-sq((d-.741)/(.143+.64*fade)))*max(0.,-.68*v.y+.32*v.x);
   float gleam=exp(-dot(v-vec2(-.215,.392),v-vec2(-.215,.392))/(.078+sq(fade)));
   float refraction=light*min(1.,r/(aa+.01))*(.081+.71*edge+1.57*gleam);
   return col*(1.-lens*clamp(lensShade,.08,.74))+lens*refraction*vec3(1.,.796,.549);
 }
 vec3 glassWater(vec3 col,vec2 st,float px,float light){
   if(px>.031)return col;
   // Water collecting in unequal paths. Fine dust fills the evaporated edges.
   float cell=floor(7.37*st.x),k=hash(vec2(cell,5.387));
   float y=st.y-(1.939+1.142*hash(vec2(cell,7.33)));
   float x=fract(7.37*st.x)-.239-.446*k+.014*sin(24.*st.y+8.*k)+.038*sin(8.77*st.y-19.*k);
   x*=.1357;
   float w=.0016+.0027*k*k;
   float a=w/(w+px*.62);
   float path=exp(-sq(x/(w+.66*px)))*a*smoothstep(-.019,.012,y)*exp(-4.5*max(0.,y))*smoothstep(.17,.62,k);
   float glint=exp(-sq(x/(.002+px*.81))-sq(y/(.008+px)))*a*smoothstep(.17,.62,k);
   col*=1.-.25*path;
   col+=cream*light*(.289*path+.427*glint);
   col=wetLenses(col,st,px,light,14.1);
   if(px<.012)col=wetLenses(col,st+5.72,px,light*.59,25.5);
   return col;
 }
 // Looking almost square-on through the boarding doors, the image of the
 // far platform is amber. The second, dimmer reflection is in the inner lite.
 vec3 plateHue(vec3 col,vec2 st,float pooled){
   float px=carPixel();
   vec3 v=normalize(P-eye);
   float grazing=pow(clamp(1.+v.x,0.,1.),3.);
   vec2 p=vec2(-st.x,st.y);
   float edge=max(0.,-aperture(p));
   float grime=textureLod(metal,st*vec2(.644,.241),max(0.,log2(px*612.))).g-.315;
   float cloud=exp(-edge*12.)*(.72+1.67*grime+.39*noise(st*6.4));
   float lip=exp(-edge*48.);
   float y=st.y+.766*v.z+.0032*noise(st*18.64)+.021*v.y;
   float l=eye.y+(2.445-eye.x)*v.y/min(-.01,v.x)+6.13*v.y+.16*st.y;
   float pulse=exp(-sq((mod(l+16.,32.)-16.)*.26));
   float returnStrip=exp(-sq((y-2.944)/(.013+px)))+.37*exp(-sq((y-2.905)/(.007+px)));
   float streak=exp(-sq((y-2.91)*6.2));
   float ribs=exp(-sq((mod(l+5.3,8.34)-4.17)*1.65));
   float sky=textureLod(station,clamp(vec2(.312+.283*v.y,.53-.629*v.z),.019,.981),3.58).g;
   // Fresnel lifts the reflections at the far ends of the pass.
   vec3 canopy=vec3(.35,.583,.683)*(.026+.075*sky+.037*ribs+.21*grazing);
   canopy+=vec3(1.,.744,.432)*(.098*pulse+.018*streak+(.052+.172*pulse)*returnStrip);
   col*=max(.27,.955-.26*lip-.22*cloud-.35*grazing);
   col+=canopy*(.58+.38*sky+grime*.47)+salt*(.023*cloud);
   vec2 clearSpot=(st+vec2(4.331,-2.338))*vec2(2.11,2.69);
   float wiped=.726*exp(-dot(clearSpot,clearSpot));
   col=mix(glassWater(col,st,px,.521+.39*pooled+.196*pulse),col,wiped);
   // An oblique reflection skims across her mitten then the leading doors.
   if(st.x> -4.815&&st.x< -2.04&&abs(P.y-lead)<13.){
     vec2 hit=st-vec2(-4.536,2.348);
     float sweep=hit.x-3.846*(T-11.61);
     float line=abs(hit.y+.024*hit.x);
     float glow=exp(-5.7*abs(sweep))+exp(-9.3*abs(sweep+.446))*.536;
     col+=apricot*glow*(.53*exp(-34.*line)+.135*exp(-6.17*line));
   }
   return col;
 }
 // Lighting locked to the clock. The shoulder of the car catches the long
 // blue canopy, then the separate, closer pools of light under the wire.
 vec3 carFinish(vec3 n,vec3 v,float pooled){
   float px=max(.00045,1.163*fov*dot(P-eye,F)/res.y);
   float side=smoothstep(.564,.962,abs(n.x));
   float front=smoothstep(.588,.905,abs(n.y));
   float top=max(0.,n.z);
   float x=-A.z,y=A.y;
   vec2 p=vec2(x,y);
   vec2 uvw=front>.5?A.xy:(abs(n.z)>.7?A.zx:p);
   float logSize=log2(px*1024.);
   float grit=textureLod(metal,uvw*vec2(.16,.198)+.253,logSize-2.38).g-.312;
   float scuff=textureLod(paper,uvw*vec2(.31,.267)+.361,logSize-1.71).r-.536;
   float finish=noise(uvw*vec2(2.67,1.36))-.5;
   float stain=noise(uvw*vec2(10.58,2.376)+.43)-.5;
   float grime=noise(uvw*vec2(35.47,4.56))-.5;
   float closeup=1.-smoothstep(.007,.036,px);
   // The rolled stock has horizontal brush marks, and the rain drains across
   // them in the other direction. Fade out fine detail at a distance.
   float brushed=closeup*(noise(uvw*vec2(5.52,112.12))-.5);
   float cut=textureLod(metal,uvw*vec2(.027,1.86)+.17,logSize-.71).g-.31;
   float tarnish=clamp(.819*grit+.854*scuff+.239*finish+.071*stain+.047*grime,-.378,.35);
   float grain=.136*brushed+.67*cut+.764*tarnish;
   float enamel=smoothstep(.101,.389,color.r-color.g);
   float lustre=smoothstep(.17,.52,color.g);
   float roughness=clamp(mat.y-.36*tarnish+.071*finish+.053*grime,.144,.655);
   float specMask=clamp(.175+.746*mat.x+.213*lustre-.261*enamel,.12,1.);
   vec3 paint=mix(color*vec3(.978,.987,1.013),color*vec3(.906,.642,.648),enamel);
   paint*=max(.451,1.+(.83-.51*enamel)*grain);
   // Very slight deflection of the reflected canopy between formed ribs.
   vec3 dent=vec3(0.,.022*finish+.021*stain+.008*grime,.017*finish+.012*stain+.015*brushed+.062*cut);
   vec3 h=reflect(v,normalize(n+dent*side));
   float rim=pow(1.-clamp(-dot(n,v),0.,1.),3.);
   float blue=smoothstep(.884,3.637,y);
   float white=smoothstep(-.238,.54,h.z);
   float l=P.y+6.36*h.y+.6*P.z-.33*P.x;
   float sideLight=exp(-sq((mod(l+16.,32.)-16.)*.246));
   float rafters=.5+.5*cos(.849*l+.409*sin(.393*l));
   float shadow=1.-.41*pow(rafters,3.);
   vec3 env=textureLod(station,clamp(vec2(.374-.392*h.y,.55-.693*h.z),.019,.981),3.51+5.3*roughness).rgb;
   // Two spectral lobes, largely independent of the pigmentation. Narrow lamp
   // cores run in an elongated, hazier reflection on the brushed sections.
   float beam=h.z-.175-.052*h.y;
   float tube=exp(-sq(beam/(.024+.102*roughness)))+.35*exp(-sq((beam+.044)/.176));
   float softbox=exp(-sq((h.z+.223-.068*h.y)/(.046+.187*roughness)));
   float key=exp(-sq((mod(P.y+16.,32.)-16.)*.148));
   float nearLight=exp(-sq((mod(P.y+5.1+2.11*h.y,14.2)-7.1)*.76));
   float baffle=1.-.28*exp(-sq((mod(P.y+y*.61,9.65)-2.0)*1.81));
   vec3 fill=mix(vec3(.151,.135,.126),vec3(.273,.364,.436),blue);
   fill+=top*vec3(.137,.266,.352)*(.59+.41*shadow);
   fill+=vec3(.363,.226,.117)*(.316+.684*blue)*key;
   fill+=vec3(.117,.128,.15)*max(0.,dot(n,vec3(.43,-.68,.53)))*shadow;
   vec3 col=paint*fill*baffle;
   vec3 bounce=mix(vec3(.218,.124,.097),vec3(.217,.322,.408),white);
   bounce*=.327+.662*env;
   bounce+=vec3(.176,.251,.301)*tube*(.39+.64*rafters);
   bounce+=vec3(.143,.092,.069)*softbox*baffle;
   bounce+=vec3(.758,.472,.229)*(.162*sideLight+.034*nearLight+.049*key+.195*tube*sideLight);
   bounce+=cream*(.06+.16*white)*nearLight*sideLight;
   // The painted red arm of the clock contributes a bounce low on the skirt.
   bounce+=vec3(.251,.054,.027)*exp(-sq(2.82*(y-.93)))*(.53+.41*key);
   vec3 glints=bounce*clamp(1.+.966*grain,.39,1.54);
   col+=glints*(specMask+.46*rim)*(.78+.22*blue);
   col+=vec3(.098,.142,.188)*rim*(.32+.68*top);
   float depth=abs(A.x);
   float edge=aperture(p);
   float j=abs(jamb(x));
   float wall=smoothstep(.493,.608,x)*smoothstep(1.299,1.42,depth);
   if(wall>0.){
     // The thick rubber surround, crimped brightwork and joint between
     // door leaves have different depths and therefore different occlusion.
     float band=smoothstep(1.054,1.172,y)*(1.-smoothstep(3.096,3.221,y));
     float door=(1.-smoothstep(.738,.793,j))*band;
     float seam=abs(j-.758);
     float border=exp(-seam*22.);
     float crack=exp(-j*27.);
     float crown=exp(-abs(y-3.147)*32.);
     float skirt=exp(-abs(y-1.155)*37.);
     float ash=exp(-abs(edge-.012)*32.);
     float gasket=exp(-abs(edge+.004)*95.);
     float lip=exp(-abs(edge-.035)*109.);
     float shade=1.-.815*gasket-.316*ash;
     shade*=1.-.656*band*border;
     shade*=1.-door*(.088+.626*crack+.386*crown+.353*skirt);
     shade*=1.-.331*exp(-abs(y-3.506)*37.);
     shade*=1.-.257*exp(-abs(y-1.032)*29.);
     shade*=1.-.381*exp(-abs(.571-x)*27.)*band;
     shade*=1.-.159*exp(-abs(j-.838)*102.)*band;
     col*=mix(1.,clamp(shade,.068,1.),wall);
     // An edge of warm light survives on the polished strip by the seal.
     float bright=clamp(1.+2.1*stain+grit*2.,.18,1.8);
     col+=wall*vec3(.306,.221,.136)*bright*(.246+.754*key)*lip;
     col+=wall*vec3(.211,.301,.343)*exp(-abs(seam-.026)*183.)*band*(.572+stain);
     col+=wall*vec3(.297,.171,.048)*exp(-abs(j-.049)*159.)*door*(.53+.47*key);
     // Amber light over each door bleeds into the edges of the plate.
     vec2 bulb=vec2(max(0.,j-.071),y-3.31);
     float amberLamp=exp(-length(bulb*vec2(15.,27.)));
     col+=vec3(1.,.448,.103)*(.587*amberLamp+.085*exp(-length(bulb)*6.6));
     // Drainage below the glass and ingrained soot on the kickplate.
     float down=(1.-smoothstep(1.712,1.93,y))*smoothstep(.86,1.519,y);
     float dust=clamp(.36-1.79*grit-.74*stain-.66*grime,0.,1.);
     float road=clamp(3.53*(1.266-y)+.91*grime+.48*stain,0.,1.);
     col*=1.-wall*(.121*dust*down+.346*road+.062*road*dust);
     col+=vec3(.096,.054,.036)*road*dust;
     col+=vec3(.089,.051,.018)*exp(-abs(y-1.824)*11.)*step(.786,j)*(1.-smoothstep(.918,1.071,abs(j-2.012)));
     // Passivation at the three rolled ribs. Their reflections sit above a
     // darker return, instead of a row of evenly coloured lines.
     float ridge=y-1.154-.071*clamp(floor((y-1.154)/.071+.5),0.,2.);
     float relief=wall*step(.779,j)*closeup;
     col*=1.-.328*relief*exp(-abs(ridge+.008)*112.);
     col+=relief*vec3(.193,.176,.146)*exp(-abs(ridge-.012)*182.)*(.459+.381*key+.276*bright);
     // Sporadic rain on the enamel shows mostly in the moving highlights.
     if(px<.015&&y>1.18)col=wetLenses(col,p+.516,px,.17*(.51+key),17.3);
   }
   col*=1.-.119*smoothstep(3.32,3.82,y);
   if(y>3.67){
     float duct=1.-smoothstep(.704,.874,abs(A.x));
     float run=exp(-sq((abs(A.x)-.86)*21.));
     col*=1.-.265*run;
     col*=1.-.28*duct*smoothstep(3.862,3.929,y);
     col+=vec3(.153,.176,.181)*pow(max(0.,dot(h,normalize(vec3(-.26,-.6,.75)))),12.);
   }
   // Underfloor housings and bogies live almost entirely in reflected light.
   if(y<1.053){
     float occlusion=smoothstep(.708,1.027,y)*smoothstep(1.04,1.411,depth);
     float radius=length(vec2(abs(abs(x-8.825)-6.246)-.949,y-.366));
     float flange=exp(-abs(radius-.346)*58.)*(1.-smoothstep(.855,.941,depth));
     float lift=.079+.314*top+.151*smoothstep(1.16,1.284,depth);
     vec3 base=paint*(vec3(.064,.097,.136)+lift*vec3(.657,.697,.711));
     base+=glints*(.081+.124*top+.06*pooled);
     base+=vec3(.106,.068,.042)*(.37+.63*key)*exp(-sq(8.8*(y-.14)));
     base+=vec3(.176,.186,.192)*flange*(.42+.51*key);
     col=mix(base,col,occlusion);
   }
   return col;
 }
 // Behind the front panes, the far platform light falls through the slots
 // in the opposite doors. The steel and dark posts catch the ceiling lamps.
 // Warm spill from the vestibule, a thin back edge on wool and the
 // dimmer return from the opposite window. The passing poles interrupt both.
 vec3 passengerLight(vec3 n,vec3 v,float pooled){
   float side=exp(-sq((mod(P.y+6.4,13.73)-6.865)*.443));
   float high=smoothstep(1.57,2.862,A.y);
   float skylight=max(0.,dot(n,normalize(vec3(.228,-.571,.894))));
   float warm=max(0.,dot(n,normalize(vec3(-.377,.725,.623))));
   float edge=pow(1.-max(.0,min(1.,-dot(v,n))),2.37);
   float shadow=.242+.758*high;
   float screen=mat.x==1.?1.:0.;
   float skin=uv.x==1.?smoothstep(.19,.397,color.r):0.;
   float spill=exp(-sq((A.y-2.479)*5.6))*screen;
   vec3 key=vec3(1.,.617,.313);
   vec3 cold=vec3(.412,.604,.831);
   vec3 fill=vec3(.172,.177,.206)+cold*(.056+.159*side+.264*spill);
   fill+=key*(.098+.512*skylight+.71*warm+.127*pooled);
   vec3 c=color*fill;
   c+=skin*(key*.054+cold*spill*.127)*max(.0,-n.z);
   c+=edge*(key*(.102+.364*warm+.113*side)+cold*.117*skylight);
   c+=key*pow(warm,5.)*(.038+.115*high);
   c*=shadow*(.961+.065*noise(A.zy*121.));
   if(uv.x==5.&&color.g>.42)c+=vec3(.111,.161,.227);
   if(mat.x==3.)c=c*vec3(.448,.657,.85)+cold*(.051+.235*edge)*max(.0,-n.z);
   return c;
 }
 vec3 guardLight(){
   float y=A.y;
   float hue=exp(-sq((y-2.74)*2.87))*(.564+.436*sin(P.y*.418));
   vec3 c=vec3(.021,.046,.073)+vec3(.148,.218,.249)*hue;
   c*=1.-.674*exp(-sq((A.z+1.018)*17.));
   c+=vec3(.394,.246,.124)*exp(-sq(35.*(y-2.878)));
   if(y<2.139)c=.185*color+.196*color*smoothstep(2.082,2.123,y);
   return c;
 }

 // Evening crossing, printed in carriage coordinates. The amber disc,
 // two tiers of skyline and lit viaduct all share a single physical plane.
 vec3 posterSkyline(vec3 v){
   float x=-A.z,h=A.y-2.095;
   float aa=clamp(carPixel()*1.18/max(.37,abs(v.x)),.001,.043);
   float border=min(min(x-1.961,6.038-x),min(h,.836-h));
   float seam=abs(x-2.803);
   vec3 saffron=vec3(1.,.659,.253);
   vec3 c=mix(vec3(.847,.393,.156),vec3(.097,.261,.273),smoothstep(.28,.822,h));
   float sun=length(vec2(x-3.178,h-.507));
   c+=vec3(.161,.062,.021)*exp(-sun*3.8);
   c=mix(c,vec3(1.,.804,.389),1.-smoothstep(.145-aa,.145+aa,sun));
   float ridge=.388+.063*sin(6.43*x)+.018*sin(22.4*x)+.036*cos(11.36*x);
   c=mix(c,vec3(.213,.294,.288),smoothstep(h-aa,h+aa,ridge));
   for(int i=0;i<2;i++){
     float f=float(i),k=x*(10.391-3.12*f)+.736*f;
     float id=floor(k),u=fract(k)-.5,b=hash(vec2(id,7.91+f));
     float roof=.163+.235*b+.078*(1.-f)+.097*step(.93,b);
     float edge=max(h-roof,abs(u)*.117-.053+.017*hash(vec2(id,2.)));
     float windows=abs(fract(29.*(h-roof))-.5)*.034;
     float lit=(1.-smoothstep(.004,.009+aa,windows))*(1.-smoothstep(.024,.033+aa,abs(u)*.15));
     vec3 dusk=mix(vec3(.111,.206,.199),vec3(.052,.127,.133),f);
     dusk+=saffron*lit*step(.67,b)*(.396+.241*f)*(1.-smoothstep(.009,.026,aa));
     c=mix(c,dusk,1.-smoothstep(-aa,aa,edge));
   }
   c=mix(c,vec3(.046,.108,.123),1.-smoothstep(.188-aa,.188+aa,h));
   float river=abs(fract((x-.127)*3.837)-.5);
   float truss=abs(h-.097-.065*river*2.);
   float track=min(abs(h-.185),abs(h-.158));
   c+=saffron*(.413*exp(-sq(truss/(.004+aa)))+.75*exp(-sq(track/(.006+aa))))*min(1.,.0075/aa);
   c=mix(vec3(.844,.612,.359),c,smoothstep(.028-aa,.028+aa,border));
   c=mix(vec3(.095,.078,.063),c,smoothstep(.014-aa,.014+aa,min(seam,border)));
   c+=saffron*.245*exp(-sq((x-2.784)/(.004+aa)));
   float sheet=textureLod(paper,A.zy*.516,max(.0,log2(aa*533.))).r-.54;
   float lamp=exp(-sq((mod(P.y+11.3,21.24)-10.62)*.297));
   c*=vec3(.853,.786,.711)*(.92+.129*lamp+.276*sheet+.064*h);
   return c+vec3(.081,.059,.033)*lamp;
 }
 vec3 saloon(vec3 n,vec3 v,float pooled){
   if(mat.w==12.)return posterSkyline(v);
   float z=-A.z,y=A.y;
   float j=jamb(z);
   float high=smoothstep(1.78,3.12,y);
   float r=abs(A.x);
   float seam=exp(-sq((abs(j)-.776)*19.));
   float sun=exp(-sq((mod(P.y+.07*P.z,16.)-8.)*.203));
   float tube=exp(-sq((y-2.99)*7.6));
   float hatch=.68+.24*noise(vec2(z*1.38,2.123))+.22*sun;
   vec3 lamp=vec3(1.,.59,.283);
   vec3 c=color*(vec3(.061,.052,.053)+lamp*(.172+.438*high+.118*pooled)*hatch);
   c*=.74+.244*max(.0,n.x)-.24*seam;
   c+=mat.z*color*(vec3(.586,.34,.182)+tube*vec3(.102,.121,.094))*hatch;
   c+=vec3(.123,.047,.017)*tube;
   // Rounded falloff through the far door panes. A reflected strip of tiled
   // station wall and mullions has parallax independent of the near pane.
   if(r<.083&&abs(j)<.766){
     vec2 frame=vec2(abs(j)-.349,y-2.453);
     float distanceToFrame=curvedBox(frame,vec2(.236,.38),.053);
     float through=1.-smoothstep(-.042,.011,distanceToFrame);
     float q=z-.514*v.y+1.364*sin(.164*P.y+.477*z);
     float z2=mod(q+1.076,1.47)-.735;
     float py=y+.387*v.z;
     float far=exp(-sq((py-2.445)*2.78));
     float post=1.-.51*exp(-sq((z2-.211)*13.))-.34*exp(-sq((z2+.17)*26.));
     float lamps=exp(-sq((py-2.684)*30.))*(.32+.68*sun);
     float lo=exp(-sq((py-2.202)*74.));
     float coat=textureLod(station,vec2(.185+.194*sin(q*1.961),.579-.412*frame.y),4.218).r;
     vec3 farWall=vec3(.095,.057,.047)+vec3(.957,.514,.217)*(.22+.37*far+.312*coat);
     farWall+=cream*(.39*lamps+.095*lo+.069*far);
     float passing=exp(-sq((mod(P.y+3.43*v.y,14.14)-7.07)*.772));
     farWall*=post*(.766+.326*sun-.395*passing);
     c=mix(c*.699+lamp*.026,farWall,through);
   }
   if(r>.17&&r<1.32){
     float shine=pow(max(0.,dot(reflect(v,n),normalize(vec3(.746,.442,.214)))),18.);
     c+=mat.x*cream*(.244*shine+.131*sun);
     c*=.867+.133*high;
   }
   if(r>1.32&&r<1.43){
     c*=.59;
     c+=lamp*(.103+.12*sun)*high;
     if(mat.z>.89)c+=cream*(.356+.145*sun);
   }
   return c*(.958+.078*noise(A.zy*vec2(3.81,2.84)));
 }
 // Cab lighting has its own depth and moves independently of reflections.
 vec3 drivingRoom(vec3 n,vec3 v,float pooled){
   float x=A.x,y=A.y,z=A.z;
   float lane=(mod(lead+3.8,13.3)-6.65);
   float side=exp(-sq(lane*.426));
   float wash=exp(-sq((mod(lead+.71*x+2.71*z,34.)-17.)*.194));
   float spill=exp(-sq((y-2.327)*6.04));
   vec3 cold=vec3(.636,.812,.936), warm=vec3(1.,.624,.334);
   float rim=pow(clamp(1.+dot(v,n),.0,1.),2.1);
   vec3 platform=normalize(vec3(.751,.296,.632));
   float light=max(.0,dot(n,platform));
   if(mat.w==10.){
     float cabKey=max(.0,dot(n,normalize(vec3(.642,.691,.387))));
     float back=max(0.,dot(n,normalize(vec3(-.43,-.872,.332))));
     float skin=uv.x==1.?smoothstep(.156,.361,color.r):0.;
     vec3 c=color*(vec3(.286,.324,.345)+warm*cabKey*(.68+.44*side)+cold*.576*light);
     c+=color*warm*(.196+.322*wash)*skin;
     c*=mix(.85,.548,skin)*(.87+.13*sin(lead*.472));
     c*=1.-.3*exp(-sq((y-2.443)*32.))*skin;
     c+=warm*(rim*.258+.08*skin)*(.337+.528*back+.209*side);
     c+=cold*spill*(.031+.178*max(.0,-n.z));
     c+=vec3(.15,.24,.278)*light*.116;
     return c*(.173+.712*smoothstep(1.76,2.45,y));
   }
   float steel=mat.x*pow(max(.0,dot(reflect(v,n),platform)),7.);
   float overhead=exp(-sq((3.08-y)*2.97));
   float band=exp(-sq((x-.574+.372*z)*8.07));
   vec3 c=color*(vec3(.139,.173,.193)+cold*light*(.068+.197*side)+warm*(.064*wash+.144*overhead));
   c*=.578+.59*smoothstep(1.622,2.818,y);
   c*=1.-.451*band;
   c+=cream*steel*.331;
   c+=color*mat.z*(.64+.321*wash);
   if(z< -1.86&&x>-.702&&x<-.096&&abs(y-2.474)<.378&&mat.z>.22){
     c*=.769+.225*cos(19.*x+3.142*noise(vec2(x*8.,y*2.)));
     c+=warm*(.165+.286*exp(-sq((y-2.717)*8.044))+.116*side);
   }
   if(x< -1.322&&z<-.548&&mat.z>.19){
     vec3 through=textureLod(station,vec2(.477+.296*v.y+.128*sin(lead*.41+z*.974),clamp(.621-(y-2.249)*.41+v.z*.371,.081,.9)),3.138).rgb;
     float post=exp(-sq((mod(lead+2.376*z-3.783*v.y,7.82)-3.91)*1.85));
     float tunnel=exp(-sq((y-2.731-v.z*.721)*9.71));
     c=through*vec3(.207,.249,.271)+cold*(.087+.054*side+.0335*tunnel);
     c+=warm*(.082+.126*side)*exp(-sq((y-2.543-v.z*.551)*23.91));
     c*=1.-.594*post;
   }
   return c;
 }
 // Both windows look into one depth-tested space. The edge turns around the
 // nose continuously, including the inside reflection of the outer laminate.
 vec3 cabGlass(vec3 n,vec3 v,float pooled){
   bool side=A.z<-.52;
   vec2 st=side?vec2(-A.z-1.2985,A.y-2.434):A.xy-vec2(.0,2.507);
   float px=clamp(fov*dot(P-eye,F)/res.y,.00055,.087);
   float turn=clamp(max(.0,abs(A.x)-1.171)/.326,.0,.941);
   float bow=.107*st.x+sign(A.x)*turn;
   vec3 g=side?vec3(sign(A.x),.017*st.x,.01*st.y):normalize(vec3(bow,sqrt(max(.02,1.-bow*bow)),.068+.057*st.y));
   float smudge=textureLod(metal,st*vec2(.456,.52)+.281,clamp(log2(px*511.),0.,7.)).g-.315;
   float frost=noise(st*vec2(3.86,4.286))-.5;
   g=normalize(g+vec3(.004*frost,.0045*smudge,.007*smudge+.0021*frost));
   float facing=clamp(-dot(g,v),.0,1.);
   float fr=.044+.955*pow(1.-facing,4.43);
   vec3 h=reflect(v,g);
   vec2 uvw=vec2(.51-.41*h.x+.089*h.y+.036*sin(P.y*.263),.527-.625*h.z);
   if(side)uvw.x=.51-.39*h.y;
   vec3 env=textureLod(station,clamp(uvw,.02,.98),clamp(log2(px*588.)-.43,1.,6.)).rgb;
   // The passing rails, roof supports and lamp housings follow different
   // reflection paths. The reflected strip is doubled by the inner pane.
   float crossbar=st.y+.929*h.z+.126*h.y+.057*st.x-.168;
   float track=P.y+4.612*h.y-5.593*h.x+.51*st.y;
   float lamp=exp(-sq((mod(track+2.74,18.14)-9.07)*.364));
   float joist=exp(-sq((mod(track+2.74,5.96)-2.98)*2.89));
   float post=exp(-sq((mod(track-1.64,13.867)-6.933)*3.334));
   float warm=exp(-sq((mod(track-3.41,32.)-16.)*.238));
   vec3 sky=vec3(.331,.528,.683)*(.69+.27*h.x);
   vec3 signal=vec3(.99,.589,.238);
   float shadow=1.-.688*joist-.21*post;
   float band=exp(-sq(crossbar/(.018+px)))+.26*exp(-sq((crossbar+.057)/(.013+px)));
   float soft=exp(-sq((crossbar+.021)*7.63));
   float beam=exp(-sq((st.y+.66*h.z+.19*h.x+.102)/(.044+px)));
   vec3 canopy=env*vec3(.484,.576,.641)*(.43+.691*smoothstep(-.62,.18,crossbar));
   canopy+=sky*(.165+.34*smoothstep(-.223,.416,st.y)+.18*soft);
   canopy+=signal*.171*warm;
   canopy*=max(.11,shadow);
   canopy+=mix(sky,cream,.72)*(.066+.444*lamp+.331*warm)*band;
   canopy+=signal*(.288*beam+.143*soft)*lamp;
   // Rubber reveal, sun strip and faint untouched rain outside wiper sweep.
   vec2 extent=side?vec2(.466,.588):vec2(1.356,.608);
   float lip=max(.0,-curvedBox(st,extent,.105));
   vec2 glassUV=gl_FragCoord.xy/res;
   vec2 shift=(.22+.17*fr)*vec2(h.x,.5*h.z)/res;
   vec3 behind=texture(boothMap,glassUV+shift).rgb;
   vec3 returnRay=texture(boothMap,glassUV+shift*3.+vec2(.558,.816)/res).rgb;
   behind=mix(behind,returnRay,.168);
   behind*=vec3(.836,.924,.933)*(.92+.091*frost)*(1.-.927*fr);
   behind*=1.-.56*smoothstep(.383,.632,st.y);
   float reflectance=(side?.165:.201)+.617*fr+.048*smudge;
   vec3 col=behind+canopy*reflectance;
   col+=vec3(.027,.038,.046)*(.376+.571*fr);
   col*=clamp(.983-.51*exp(-47.*lip)-.267*exp(-13.4*lip)+.061*smudge,.207,1.);
   col+=cream*.13*exp(-sq((lip-.016)/(.004+px)))*(.151+.737*lamp);
   float wiped=side?0.:1.-smoothstep(.64,.91,length(vec2(abs(st.x)-.661,st.y+.327)));
   return mix(glassWater(col,st+vec2(0.,2.467),px,.517+.36*lamp),col,wiped*.719);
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
  if(boothPass>.5){frag=vec4(drivingRoom(n,v,.0),1.);return;}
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
         if(A.z>55.751&&length(A.xy)<47.1){
       vec2 q=A.xy;
       float r=length(q);
       float angle=atan(q.y,q.x);
       vec2 uvw=vec2(angle*.627,r*.443);
       float s=texture(metal,uvw*.041).r;
       float engrave=texture(metal,vec2(.19*angle,2.*r)).g;
       float metalGrain=noise(q*14.147)-.5;
       float groove=sin(42.*r+.713*engrave)*.5+.5;
       float feather=exp(-sq((r-22.84)*2.34))+.45*exp(-sq((r-16.855)*4.2));
       float radial=.86+.156*sin(76.*angle+.6*r)+.145*s;
       float patina=smoothstep(.604,.871,noise(q*.73)*.31+.69*noise(q*4.116));
       float roulette=.5+.5*cos(2.*angle-.84-1.137*v.x);
       float lustre=.43*pow(roulette,3.23)+.29*pow(roulette,27.);
       vec3 champagne=vec3(1.,.704,.324);
       float pit=1.-smoothstep(.0,.764,length(max(vec2(.0),abs(q)-vec2(11.904,1.701))));
       float bevel=exp(-abs(abs(q.y)-1.739)*5.17)*(1.-smoothstep(11.671,12.,abs(q.x)));
       float steel=exp(-abs(r-28.7)*6.1);
       col*=.918+.214*metalGrain+.267*(s-.5)+.092*groove;
       col*=1.-.64*patina-.383*feather-.69*pit;
       float lip=1.-smoothstep(26.92,27.97,r);
       col+=champagne*(lustre*radial*(.52+groove*.39)*(.54+.46*lip))*(1.-.931*pit);
       col+=champagne*bevel*(.089+.436*step(q.y,.0));
       col+=vec3(.722,.849,1.)*(.082*steel+.11*pow(1.-roulette,7.)*lip)*(1.-pit);
       col+=cream*.233*pow(.5+.5*cos(angle*97.),12.)*exp(-sq((r-37.87)*1.69));
     }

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
    float pooled=exp(-sq((mod(P.y+15.8,32.)-16.)*.347));
    if(kind==9.){
      // WINDOW PLATE. The texture arrives gamma-encoded like the other images.
      vec2 st=A.zy;
      col=texture(meridian,vec2((st.x+4.815)/2.075+.5,.5-(st.y-2.434)/1.245)).rgb;
      frag=vec4(plateHue(col,st,pooled),1.);
      return;
    }
    bool cabin=abs(A.x)<1.425&&A.y>1.072&&A.y<3.323&&A.z<-.57;
    if(m>.81&&rough<.102){
      col=cabGlass(n,v,pooled);
    }else if(cabin||kind==8.||kind==10.||kind==11.){
      if(kind==10.){
       col=passengerLight(n,v,pooled);
      }else if(kind==11.){
       col=guardLight();
      }else if(kind==8.){
      vec3 normal=normalize(n);
      float key=max(.0,dot(normal,normalize(vec3(.48,-.631,.67))));
      float rim=max(.0,dot(normal,normalize(vec3(-.66,.55,.42))));
      float sky=max(.0,dot(normal,normalize(vec3(.32,.79,.618))));
      float kind=uv.x;
      float highlight=pow(fr,2.13);
      float felt=step(2.5,kind);
      float sleeve=step(1.82,kind);
      float height=(A.y-1.7)*1.16;
      float shadow=(.436+.564*smoothstep(-.1,.388,height))*(.674+.326*smoothstep(.914,1.391,A.x));
      shadow*=.51+.49*smoothstep(2.18,2.465,A.y)+sleeve*.61;
      vec3 fiber=color*(.348+vec3(1.,.67,.428)*(.799*key+.26*pooled)+sky*vec3(.27,.46,.68));
      fiber+=apricot*(.134+.731*highlight)*rim;
      fiber+=salt*.13*sky*highlight;
      fiber*=.859+.21*noise(A.yz*436.);
      col=fiber*shadow+felt*vec3(.981,.625,.156)*(.51+.47*pooled);
      col+=vec3(.682,.281,.094)*exp(-14.58*length(A-vec3(1.36,2.354,-4.604)))*(.13+.42*pooled);
      col+=apricot*.039*highlight;
      }else{
       col=saloon(n,v,pooled);
       emission=0.;
      }
      if(A.x>.0&&eye.x>2.58&&A.y>1.64){
        // Recover the glass position, including the door's recessed track,
        // rather than letting the droplets move with the interior scenery.
        float span=(2.451-eye.x)/(P.x-eye.x);
        vec3 glass=eye+span*d;
        float carY=P.y-1.72*A.z;
        if(abs(jamb((carY-glass.y)/1.72))<.776)glass=eye+d*((2.375-eye.x)/(P.x-eye.x));
        vec2 st=vec2(glass.y-carY,glass.z-51.27)/1.72;
        if(st.x> -2.025&&abs(lead-carY)<1.){
          col=col*vec3(.647,.757,.843)+vec3(.013,.034,.057)+salt*(.017+.05*pooled);
        }
        col=plateHue(col,st,pooled);
      }
    }else{
      col=carFinish(n,v,pooled);
      col+=signal*.24;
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
   opacity=.758*smoothstep(.003,.538,(eye.y-p.y)/length(eye-p));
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
  // Headlight scatter occurs in the lens. Intersecting the luminous
  // field with the body used to carve a triangle out of the windscreen.
  if(source==1.)gl_Position.z=-.721*depth;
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
  if(source==1.)q*=1.-smoothstep(.57,1.,r);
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
 uniform float livePort,recovery;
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
     if(recovery<-.001){
     // The very last orbit is a turn of light on the solid brass pin.
     vec3 plate=eye+d*((66.871-eye.z)/min(d.z,-.001));
     vec2 bary=plate.xy;
     float radius=length(bary);
     float polar=atan(bary.y,bary.x);
     float theta=polar+.021*radius;
     float sweep=smoothstep(-5.761,-3.22,recovery);
     float align=smoothstep(-4.49,-2.43,recovery);
     float returnLight=smoothstep(-4.439,-1.392,recovery);
     float twist=4.23+3.696*sweep+.72*align;
     float arc=length(bary-vec2(26.4*cos(twist),26.4*sin(twist)));
     float nearEdge=radius-26.4;
     float outerRing=abs(radius-35.44);
     float speck=noise(plate.xy*3.16+.017);
     float wool=noise(plate.xy*.071+noise(plate.xy*.387)*.731);
     float flare=exp(-arc*.189);
     float rim=exp(-abs(nearEdge)*5.74)*(.612+.199*sin(3.*theta)+.341*wool);
     float lower=exp(-abs(nearEdge)*1.057)*(.284+.771*speck+.429*wool);
     float veil=exp(-abs(nearEdge)*.221);
     float spark=pow(.5+.5*cos(polar-twist),24.)*(.316+1.97*rim);
     float shine=.71*rim+.233*lower+.092*veil;
     float corona=pow(max(.0,wool),1.267)*exp(-outerRing*.516);
     float arrival=smoothstep(-6.414,-5.396,recovery)*(1.-smoothstep(-3.716,-1.823,recovery));
     float glint=smoothstep(-5.861,-3.96,recovery);
     float glimmer=exp(-.052*abs(nearEdge))*.87;
     vec3 gold=vec3(1.,.569,.173);
     vec3 reflection=gold*shine+vec3(.749,.801,.853)*.061*corona;
     reflection+=gold*.087*glimmer*sweep;
     reflection+=vec3(1.,.886,.631)*(.677*spark*veil+flare*1.11)*(1.-.412*align);
     reflection+=vec3(1.,.827,.451)*.33*exp(-abs(bary.y-26.4*sin(twist))*3.-arc*.051);
     float thin=smoothstep(-6.15,-3.871,recovery);
     float light=returnLight+(1.-returnLight)*(.413*thin*glimmer+.44*thin*flare);
     float detail=smoothstep(-5.74,-4.339,recovery)*(1.-smoothstep(-3.87,-2.72,recovery));
     vec2 room=(uv-.5)*vec2(aspect,1.);
     float r=length(room);
     image=image*light+reflection*arrival*(.17+1.076*sweep+1.01*glint);
     image+=vec3(.211,.32,.477)*.127*detail*exp(-4.639*r);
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
  // Ease through the socket so the rails stay legible as they become light.
  if(!resume&&T>13.76){
    if(u<16.32)T+=.942*sm(13.76,16.32,u)
    else {
      let a=sat((u-16.32)/1.68),b=1-a
      T=mix(17.262,18,smooth(a))+a*b*1.68*(b-.231*a)
    }
  }
  // The third beat is a single clockwise sweep. Pause the dolly just long
  // enough to seat the train in the track the viewer has set for it.
  let on=resume?3+advance(min(u,5.84)-2.24):-8+advance(T-.42)+advance(T-1.42)+9*sm(2.417,2.688,T)
  if(!resume&&T>2.13&&T<3.633){
   const gate=58/24
   if(T<gate){
    const f=(T-2.13)/(gate-2.13)
    T+=(gate-2.13)*f*f*(1-f)
   }else if(T<2.733)T=gate
   else {
    const r=(T-2.733)/.9
    T=mix(gate,3.633,smooth(r))-.9*r*r*(1-r)
   }
  }
  let lock=resume?2.62+max(0,min(u,5.84)-2.24):min(T,2.62)
  let tick=(2+on)*TAU/60,a=tick-5*TAU/60
  let [,x,y,z,b,c,d,fov]=keyframes(dolly,T)
  if(resume){
   // Recover the station and lose the parallax before time comes to rest.
   // The dial frames two different placements of the same end line.
   const k=sm(0,4.65,u),settle=sm(1.735,4.68,u)
   const shift=aspect<1?0:235*settle
   x=mix(262,181,k)+.8660254*shift;y=mix(-171,-65,k)+.5*shift
   z=mix(1737,3027,k)+(aspect<1?1050:1855)*settle
   b=mix(72,0,k)+.8660254*shift;c=mix(218,0,k)+.5*shift;d=43;fov=.373
    if(seconds<0){
      let path=[
       [-6.671,-.487,.872,153.67,.0,.0,66.872,.377],
       [-5.039,-1.73,1.843,167.17,.0,.0,66.89,.377],
       [-4.171,2.268,2.987,181.12,.0,.0,67.04,.366],
       [-3.438,16.94,-8.79,237.13,1.316,1.987,66.31,.36],
       [-2.355,61.481,-41.12,411.771,5.86,29.921,61.2,.366],
       [-1.241,148.33,-102.667,921.792,33.617,116.33,49.616,.374],
       [0,262,-171,1737,72,218,43,.373],
       [.051,262,-171,1737,72,218,43,.373]]
      ;[,x,y,z,b,c,d,fov]=trackingSpline(path,seconds)
    }
  }
  let eye=spin2([x,y,z],a),point=spin2([b,c,d],a)
  let bay=sm(9.46,11.31,T)*(1-sm(12.12,13.87,T))*(aspect<1?.84:.66)
  point=lerpVec(point,[2.36,32*T-51.24,55.28],bay)
  // For a moment, keep exactly the same speed as the girl. The original
  // vector is recovered as the train falls away and the rail takes over.
  const sit=resume?0:sm(8.98,11.39,T)*(1.-sm(12.147,13.808,T))
  const palm=[2.432,32*T-51.904,55.33]
  point=lerpVec(point,palm,sit*.893)
  fov*=1.-sit*(aspect<1?.239:.379)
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
  if(sit>0)focus=mix(focus,dot(sub(palm,eye),F),sm(.024,.68,sit))
  if(T>13.)focus=mix(focus,min(focus,23.),sm(13,15,T)*(1-sm(17.3,17.9,T)))
  let depthOfField=.0062+.0053*sm(3.7,8.4,T)-.0046*sm(11.25,14.8,T)
  // The driver comes into focus just before the camera draws level.
  if(!resume){
    let cabEye=sm(8.517,9.441,T)*(1-sm(10.06,10.604,T))
    let desk=[-.81*cabScale,32*T-44-.93*cabScale,trackHeight+2.401*cabScale]
    focus=mix(focus,dot(sub(desk,eye),F),.674*cabEye)
    depthOfField*=1.-.28*cabEye
  }
  if(resume&&seconds<0)depthOfField+=.033*(1-sm(-4.761,-2.418,seconds))
  let lead=resume?49:max(49,32*T-44)
  fov=staging?mode.zoom:fov*max(1,mix(.999,.80,sm(3.92,10.54,T))/aspect)
  let clipNear=min(2.1,max(.024,.006*focus))
  if(!lensTarget||lensTarget.width!==W||lensTarget.height!==H){
   if(lensTarget)lensTarget.free()
   lensTarget=fb(W,H)
   lensTarget.width=W;lensTarget.height=H
  }
  const uniforms={aspect,fov,tick,T,lead,clipNear,focus,lock,depthOfField,eye,F,U,X,res:[W,H]}
  const textures={station:maps.clockStation||maps.metal,metal:maps.metal,paper:maps.concrete,meridian:maps.cabin||maps.metal}
  if(T>2.78&&T<14.38){
   if(!booth||booth.w!==W||booth.h!==H){
    if(booth)booth.free()
    booth=fb(W,H);booth.w=W;booth.h=H
   }
   booth.bind()
   gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
   gl.depthMask(true);gl.enable(gl.DEPTH_TEST)
   gl.clearBufferfv(gl.COLOR,0,[.032,.042,.054,1])
   gl.clear(gl.DEPTH_BUFFER_BIT)
   paint({...uniforms,object:2,boothPass:1,delta:0,stepY:0},{...textures,boothMap:maps.metal})
   guardWall()
   if(passengers&&T>5.58)passengers()
   textures.boothMap=booth.t
  }else textures.boothMap=maps.metal
  lensTarget.bind()
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND)
  gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST)
  room(uniforms,textures);full()
  gl.enable(gl.DEPTH_TEST)
  paint({...uniforms,object:0,boothPass:0,delta:0,stepY:0},textures)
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
   if(T>5.58&&passengers)passengers()
   if(T>6.63&&T<14.06){if(maps.cabin)carLight();else actor()}
   let pitch=-17.875*cabScale
   let cars=min(3,floor((lead-42)/(-pitch)))
   if(cars>0){paint({stepY:pitch,delta:pitch});carriage(cars);if(T>5.58&&T<12.717&&passengers)passengers(cars)}
  }
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
  airborne(uniforms);moteField()
  gl.depthMask(true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
  gl.disable(gl.DEPTH_TEST)
  scene.bind()
  const livePort=T>17.49&&typeof shots!=='undefined'&&typeof buildShot==='function'&&typeof makeOptic==='function'
  if(livePort){
   if(!shots.optic)shots.optic=buildShot('optic')
   shots.optic(.669*Math.tanh((u-18)/.669),aspect)
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  }
  lens({...uniforms,livePort:+livePort,recovery:resume?seconds:0},{...textures,picture:lensTarget.t,depth:lensTarget.d})
  full()
  if(livePort){gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)}
 }
}
