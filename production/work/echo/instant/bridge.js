function makeSprint(){
 // Single route in metres, +Z toward the tunnel, station clock at Z=0.
 const R=rng(638195),sides=[-1,1],pick=a=>a[floor(R()*a.length)]
 const steel=0x7d858c,iron=0x28323a,soot=0x151b1f,slate=0x3f484d,wet=0x3f4142,
       copper=0x975139,ochre=0xb49761,amber=0xffab54,enamel=0xd4cec2,red=0x9a2416
 const CX=-3.42,CY=4.335
 let g=geom()
 const b=(x,y,z,w,h,d,c,k=0,e=0,a=.41,r=.24)=>g.box(x,y,z,w,h,d,c,a,r,e,k)
 const q=(a,b,c,d,col,k=0,e=0,m=.43,r=.31)=>g.quad(a,b,c,d,col,m,r,e,k)
 const pipe=(a,z,r,c,k=0,e=0,n=6)=>g.type(k).pipe(a,z,r,c,.63,.27,e,n)
 const floorPanel=(x,y,z,w,d,c,k)=>q([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],c,k)
 const face=(x,y,z,w,h,c,k=0,e=0)=>q([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,k,e)
 const side=(x,y,z,h,d,c,k=0,e=0)=>q([x,y-h/2,z-d/2],[x,y-h/2,z+d/2],[x,y+h/2,z+d/2],[x,y+h/2,z-d/2],c,k,e)
 function meshOf(){let m=g.finish();g=geom();return m}
 // A dark, damp horseshoe tunnel. The floor and track are drawn separately.
 function arch(x,y,r,a,z){return [x+r*cos(a),y+r*sin(a),z]}
 const radius=6.177,mouth=375.8
 for(let j=0;j<29;j++){
   let A=(j/29*1.28-.14)*PI,B=((j+1)/29*1.28-.14)*PI
   let p=(t,r,z)=>arch(2.19,1.32,r,t,z)
   q(p(A,radius,0),p(B,radius,0),p(B,radius,12),p(A,radius,12),0x63594f,2)
   for(let z of [0,6]){
     q(p(A,6.03,z),p(B,6.03,z),p(B,6.03,z+.22),p(A,6.03,z+.22),steel)
     q(p(A,6.03,z+.22),p(B,6.03,z+.22),p(B,6.19,z+.22),p(A,6.19,z+.22),iron)
   }
 }
 for(let s of sides){
   let x=2.19+s*5.681
   b(x,.259,6,.484,.61,12,wet,2)
   for(let j=0;j<6;j++)b(x,1.877-j*.172,6,.229,.102,12,j===4?copper:iron)
   for(let i of [1.22,5.22,9.22]){
     b(x-s*.11,1.476,i,.316,1.468,.087,steel)
     b(x-s*.19,2.634,i,.38,.238,2.011,soot)
     b(x-s*.381,2.595,i,.045,.099,1.917,s>0?0xa7dfff:amber,3,2.27)
     b(x-s*.42,.676,i,.096,.076,.263,amber,3,1.63)
   }
   b(x-s*.187,3.36,6,.123,.156,12,steel)
   b(x-s*.275,3.626,6,.123,.149,12,copper)
   b(x-s*.67,-.118,6,1.299,.389,12,slate)
 }
 for(let i of [0,6]){
   b(-.1,6.669,i+2,.45,.357,2.556,soot)
   b(-.1,6.467,i+2,.246,.048,2.401,0xffd6a3,3,1.86)
 }
 b(2.19,1.37,4,.122,4.89,.349,steel)
 b(2.19,2.361,4,.246,.735,.441,soot)
 face(2.19,2.482,4.227,.092,.095,0xeb4526,3,2.5)
 floorPanel(2.19,-.17,6,11.47,12,wet,4)
 const tube=meshOf()
 // Different sleepers and patches of reflected water are sampled in continuous track space.
 for(let j=0;j<4;j++){
   let z=1.5+3*j
   b(2.19,-.462,z,8.781,.535,3.008,iron)
   for(let x of [0,4.38]){
     floorPanel(x,-.148,z,2.479,3.003,0x675c4d,5)
     for(let s of sides){
       let wx=x+s*.746
       b(wx,-.047,z,.082,.097,3.004,steel,6)
       // Crown and chamfers catch thin wet highlights at a grazing angle.
       let profile=[[-.057,-.009],[-.058,.026],[-.044,.042],[.004,.047],[.046,.041],[.058,.029],[.057,-.009]]
       let r=(j,a)=>[wx+profile[j][0],profile[j][1],z+a*1.503]
       for(let j=1;j<profile.length;j++)q(r(j-1,1),r(j,1),r(j,-1),r(j-1,-1),j>2&&j<5?enamel:steel,6)
       b(wx,-.118,z,.193,.044,3.01,0x725e4c)
       b(x+s*1.329,-.031,z,.12,.157,3.009,slate)
     }
   }
 }
 for(let s of sides){
   let x=2.19+s*4.342
   b(x,-.424,6,.258,1.12,12,iron)
   b(x,.197,6,.242,.131,12,steel)
   b(x,.754,6,.039,.044,12,steel)
   pipe([x,1.075,0],[x,1.075,12],.042,steel)
   for(let j=0;j<6;j++){
     let z=2*j+.547
     b(x,.579,z,.056,1.031,.059,iron)
     b(x,.284,z,.138,.149,.177,0x614538)
     b(x,1.075,z,.098,.102,.116,slate)
   }
   b(x,.608,.447,.29,.143,.147,amber,3,1.62)
   floorPanel(2.19+s*3.826,-.117,6,.968,12,wet,4)
 }
 floorPanel(2.19,-.151,6,1.671,12,wet,4)
 const road=meshOf()
 for(let x of [0,4.38]){
  for(let s of sides)b(x+.74*s,0,6,.157,.129,12,steel,6)
 }
 b(2.19,-.518,6,8.78,.763,12,iron)
 const farRoad=meshOf()
 // Catenary towers and a short section of riveted over-bridge.
 for(let s of sides){
   let x=2.19+4.422*s
   b(x,2.886,0,.138,7.766,.142,iron)
   b(x,4.037,0,.255,.292,.244,steel)
   pipe([x,4.46,0],[x-s*1.97,6.484,0],.064,iron)
   b(x,1.05,0,.27,.245,.184,0xff9145,3,1.91)
 }
 for(let x of [0,4.38]){
   b(x,6.143,0,.088,.793,.113,steel)
   b(x,5.641,0,1.287,.085,.082,steel)
   b(x,5.418,0,.144,.308,.092,iron)
   for(let j=0;j<4;j++){
     let z=j*6
     b(x,5.3,z+3,.021,.018,6.011,steel)
   }
 }
 b(2.19,6.476,0,9.15,.191,.256,iron)
 const poles=meshOf()
 for(let s of sides){
   let x=2.19+5.98*s
   for(let j=0;j<2;j++){
     let z=j*9
     b(x,6.52,z,.619,17.62,.742,0x754236)
     for(let o of sides)b(x,6.549,z+.392*o,1.024,17.72,.117,copper)
     pipe([x,.91,z],[x,14.02,z+9],.22,0x773e33)
     pipe([x,13.99,z],[x,.89,z+9],.167,0x743932)
     b(x,.946,z,.695,1.31,.831,iron)
     b(x-.578*s,2.273,z,.144,.915,.637,amber,3,1.69)
     pipe([x-s*.46,10.09,z],[x-s*3.833,14.213,z],.16,copper)
     b(2.19,14.61,z,12.751,.843,.79,copper)
   }
   b(x,14.03,9,.888,.473,18,copper)
   b(x,.891,9,.681,.697,18,iron)
   b(x,14.948,0,.563,.766,.46,0xff3521,3,1.881)
   pipe([x,14.431,0],[x-11.96*s,14.431,18],.144,iron)
 }
 const truss=meshOf()
 // Paired piers and suspended city services above the river.
 for(let s of sides){
   let x=2.19+3.127*s
   b(x,-8.911,0,1.359,15.61,2.462,slate)
   b(x,-1.426,0,2.51,1.637,3.517,iron)
   b(x,-15.71,0,2.948,1.656,4.363,iron)
 }
 const pier=meshOf()
 floorPanel(0,-15.6,133,2320,810,0x263438,7)
 const river=meshOf()


 // Train shed with glazed barrel vault, pierced lattice ribs and hanging milk-glass lamps.
 function turn(x,y,z,rows,n=10){
  for(let j=0;j<n;j++){
    let a=j*TAU/n,d=(j+1)*TAU/n
    const p=(r,h,t)=>[x+r*cos(t),y+h,z+r*sin(t)]
    for(let i=1;i<rows.length;i++){
      let [u,v]=rows[i-1],[r,h,col,k,e]=rows[i]
      q(p(u,v,a),p(u,v,d),p(r,h,d),p(r,h,a),col,k,e)
    }
  }
 }
 for(let s of sides){
  let x=2.19+s*7.306
  let xp=2.19+s*8.407
  floorPanel(xp,1.1,4,9.54,8,0x8d8171,9)
  b(xp,.593,4,9.541,.974,8,iron)
  b(2.19+3.842*s,.968,4,.118,.14,8,steel)
  b(2.19+4.236*s,1.109,4,.187,.013,7.991,ochre)
  let wall=2.19+s*12.938
  side(wall,2.957,4,3.822,8,0x9a8a75,2)
  side(wall,7.275,4,4.816,8,0x7499af,10)
  for(let i=0;i<5;i++)b(wall-.118*s,7.316,i*1.6,.159,5.086,.074,iron)
  b(wall-.173*s,4.68,4,.295,.332,8,iron)
  turn(x,0,0,[[.516,1.093],[.516,1.362,iron],[.429,1.452,slate],[.411,2.645,iron],[.444,2.727,ochre],[.305,2.769,copper],[.217,6.707,iron],[.269,6.784,ochre],[.426,6.862,slate],[.481,7.181,soot]],12)
  b(x,7.168,3.984,.694,.473,8.037,iron)
  for(let o of sides){
    let w=x+o*1.847
    b(w,6.613,0,.092,1.064,.081,iron)
    b(x+.87*o,7.01,0,2.3,.159,.135,iron)
    pipe([x,5.23,0],[x+o*1.705,7.,0],.087,iron)
    turn(w,6.199,0,[[.069,.32],[.123,.126,iron],[.443,-.177,iron],[.449,-.246,ochre],[.346,-.275,0xffd39d,3,1.86],[.235,-.426,0xffe9c4,3,1.96],[.01,-.519,0xffd9b3,3,1.91]],10)
  }
  // Wooden platform benches with arched steel frames.
  for(let j=0;j<5;j++)b(x+s*(.747+.095*j),1.586,3.084,.081,.086,2.919,0x854830)
  for(let z of [2.04,4.08])b(x+s*.987,1.342,z,.485,.481,.082,iron)
  for(let j=0;j<3;j++)b(x+s*1.179,1.816+.129*j,3.084,.061,.112,2.919,copper)
  // Lit mezzanine glazing, ticket windows and a deep awning behind the crowd.
  let ww=2.19+s*12.739
  side(ww,2.889,4,2.512,7.953,0xedd1a2,13)
  for(let j=0;j<8;j++){
   b(ww-.112*s,2.884,j,.118,2.549,.047,iron)
   b(ww-.263*s,3.755,j+.5,.144,.081,.877,0xffc67d,3,.877)
  }
  for(let j=0;j<4;j++)b(ww-.158*s,1.596+j*.789,4,.278,.126,7.976,iron)
  b(ww-.51*s,4.239,4,1.627,.191,8,iron)
  b(ww-1.19*s,4.142,4,.137,.109,7.791,0xffb96a,3,.739)
  b(ww-1.19*s,4.321,4,.166,.042,7.991,ochre)
  for(let y of [5.811,7.051,8.266])b(wall-.154*s,y,4,.084,.061,8,iron)
  b(x,3.829,0,.693,1.241,.558,soot)
  b(x,4.418,0,.724,.063,.601,ochre)
  face(x,4.146,.284,.321,.176,0xffc277,3,.972)
  for(let j=0;j<6;j++)face(x,3.469+j*.079,.284,.376,.024,0xc79369,3,.126)
  for(let j=0;j<3;j++){
   let y=6.818+j*.137
   b(x,y,0,.947+j*.17,.067,.886,iron)
  }
  // Suspension boards sit beyond the clock's line of sight.
  let signX=x+1.39*s
  b(signX,4.417,-1.186,3.34,.862,.168,soot)
  b(signX,4.825,-1.186,3.382,.029,.22,ochre)
  for(let j=0;j<2;j++)b(signX+(j-.5)*2.96,5.951,-1.186,.061,2.33,.061,iron)
  for(let j=0;j<4;j++){
   let y=4.132+j*.151
   face(signX-.716,y,-1.098,.664+j*.123,.058,0xf9bb76,14,.643)
   face(signX+.861,y,-1.098,.431+j*.052,.056,0xf5b97a,14,.531)
  }
  b(2.19+3.627*s,.819,5,.032,.046,1.212,0xffb552,3,1.29)
 }
 const platformMesh=meshOf()
 for(let i=0;i<32;i++){
  let a=PI*i/32,d=PI*(i+1)/32
  let p=(r,t,z)=>arch(2.19,7.111,r,t,z)
  q(p(12.914,a,0),p(12.914,d,0),p(12.914,d,8),p(12.914,a,8),0x7899ac,10)
  for(let r of [11.861,12.713]){
    q(p(r,a,-.121),p(r,d,-.121),p(r,d,.166),p(r,a,.166),iron)
    q(p(r,a,.166),p(r,d,.166),p(r+.132,d,.166),p(r+.132,a,.166),soot)
  }
  q(p(12.802,a-.006,0),p(12.802,a+.006,0),p(12.802,a+.006,8),p(12.802,a-.006,8),iron)
  for(let z of [2,4,6])q(p(12.807,a,z),p(12.807,d,z),p(12.807,d,z+.074),p(12.807,a,z+.074),iron)
  let r=11.972,l=12.697,n=12.335,t=(a+d)*.5
  let h=i%2?a:d,j=i%2?d:a
  q(p(r,h,0),p(r,h+.006,0),p(l,j+.006,0),p(l,j,0),iron)
  for(let u of [a+.026,d-.026]){
    let [x,y]=p(n,u,.018),count=small?5:8
    for(let m=0;m<count;m++){
      let w=m/count*TAU,v=w+TAU/count
      q(arch(x,y,.213,w,.032),arch(x,y,.251,w,.032),arch(x,y,.251,v,.032),arch(x,y,.213,v,.032),iron)
    }
  }
 }
 b(2.19,8.464,0,25.63,.111,.136,iron)
 for(let j of [-1,1])pipe([2.19+j*7.289,7.186,0],[2.19+j*10.441,14.64,0],.241,iron)
 const station=meshOf()
 // Volumetric amber pools on the platform, tapered from the dome lamps.
 for(let s of sides){
  for(let o of sides){
   let x=2.19+s*7.306+o*1.847
   face(x,5.842,.45,5.616,5.616,0xff994a,48)
   face(x,3.519,.286,6.656,4.827,0xffad59,49)
  }
  let x=2.19+s*11.43
  face(x,4.032,.292,9.183,10.311,0xff8839,48)
  if(s<0)face(1.42,11.712,1.481,22.459,19.789,0x52b9ee,50)
 }
 const haze=meshOf()
 // Open-work, cast bronze station clock support. Its little ribbon is also
 // the emblem inset on the front of the arriving train.
 b(CX,6.012,-.112,3.632,.137,.281,iron)
 b(CX,5.927,-.112,3.678,.041,.36,ochre,17)
 b(CX,5.858,-.112,.973,.091,.353,iron)
 b(CX,6.526,-.112,3.919,.107,.296,iron)
 b(CX,6.59,-.112,3.947,.041,.323,ochre,17)
 for(let [r,z,c,k] of [[.438,.139,iron,0],[.393,.146,ochre,17],[.354,.152,soot,0],[.319,.159,iron,0]]){
  g.disc(CX,6.306,z,r,c,.78,.16,0,k)
 }
 for(let j=0;j<48;j++){
   let h=j*TAU/48
   const pt=(a,side)=>{
     let x=cos(2*a),y=sin(a),m=side/hypot(x,y)
     return [CX+.246*cos(a)+m*x,6.307+.245*sin(a)*cos(a)+m*y,.168]
   }
   let d=h+TAU/48
   q(pt(h,-.029),pt(d,-.029),pt(d,.029),pt(h,.029),0xffca75,17,.34)
 }
 for(let s of sides){
  b(CX+s*1.729,6.24,-.11,.094,.662,.133,iron)
  for(let i=0;i<3;i++){
   let w=CX+s*(.578+.441*i)
   for(let j=0;j<16;j++){
    let a=TAU*j/16,d=a+TAU/16
    const pt=(r,h)=>arch(w,6.278,r,h,-.071)
    q(pt(.211,a),pt(.211,d),pt(.159,d),pt(.159,a),0x493322,17)
   }
   for(let y of [6.012,6.526])g.disc(w,y,.046,.037,ochre,.85,.18,0,17)
  }
  pipe([CX+s*1.671,6.537,-.17],[CX,7.436,-.17],.052,iron)
  turn(CX+s*1.751,5.835,-.108,[[.018,.011],[.101,.083,ochre,17],[.041,.201,iron]],8)
 }
 b(CX,.5*(6.48+8.48),-.11,.186,2.11,.241,iron)
 // The station clock is part of the shed from the first view through the
 // tunnel. Its drum, rods and indices write real depth into both cameras.
 // The macro camera's millimetre model takes over behind the SAME silhouette.
 for(let s of sides){
   b(CX+.156*s,CY+1.232,-.095,.074,.51,.139,iron)
   b(CX+.156*s,CY+1.073,-.090,.102,.068,.202,ochre,17)
 }
 b(CX,CY+1.237,-.09,.251,.034,.074,iron)
 b(CX,CY+1.517,-.108,.808,.124,.346,iron)
 for(let j=0;j<104;j++){
   const a=j*TAU/104,d=(j+1)*TAU/104
   const edge=(rad,z,u)=>arch(CX,CY,rad,u,z)
   const bevel=(r,v,f,w,tone,k=0)=>q(edge(r,v,a),edge(r,v,d),edge(f,w,d),edge(f,w,a),tone,k)
   bevel(1.019,-.295,1.036,-.259,soot)
   bevel(1.036,-.259,1.036,.071,iron)
   bevel(1.036,.071,1.007,.099,soot)
   bevel(1.007,.099,.996,.099,ochre,17)
   bevel(.996,.099,.94,.091,soot)
   bevel(.94,.091,.929,.068,ochre,17)
   bevel(.929,.068,.929,-.003,iron)
   bevel(.93,0,0,0,enamel,41)
 }
 const bracket=meshOf()


 // Each commuter has a profile and a gait. Clothes and stance vary per instance.
 function body(rows,k,which=0,n=7,color=steel){
   if(small)n=max(4,n-2)
   for(let i=0;i<n;i++){
     const face=(a,j)=>{
       let [y,x,w,h,z=0]=rows[j]
       return [x+w*cos(a),y,z+h*sin(a)]
     }
     let a=i/n*TAU,c=a+TAU/n
     for(let j=1;j<rows.length;j++)q(face(a,j-1),face(c,j-1),face(c,j),face(a,j),color,k,0,which)
   }
 }
 body([[.628,0,.201,.139],[.907,0,.171,.118],[1.033,0,.157,.113],[1.309,0,.197,.132],[1.393,0,.206,.129],[1.466,0,.072,.069]],30)
 body([[1.382,0,.064,.064],[1.477,0,.059,.068],[1.503,0,.057,.066,.048],[1.561,0,.082,.098,.019],[1.629,0,.086,.106,.014],[1.695,0,.071,.087]],31)
 body([[1.514,0,.076,.066,-.049],[1.607,0,.094,.096,-.015],[1.66,0,.103,.119,-.003],[1.722,0,.084,.101],[1.749,0,.059,.068],[1.763,0,.012,.019]],32)
 body([[1.373,0,.086,.084],[1.449,0,.135,.105],[1.493,0,.117,.104]],36,0,5)
 if(!small){
  q([-.018,1.571,.114],[0,1.576,.144],[0,1.622,.109],[-.018,1.592,.116],steel,31)
  q([.018,1.571,.114],[0,1.576,.144],[0,1.622,.109],[.018,1.592,.116],steel,31)
 }
 for(let s of sides){
   let x=.094*s
   body([[.087,x,.058,.061],[.444,x,.065,.078],[.917,x,.089,.094]],33,s,5)
   b(x,.058,.048,.133,.093,.222,soot,33,0,s)
   body([[.848,x*2.51,.056,.061],[1.123,x*2.55,.071,.078],[1.373,x*2.05,.058,.094],[1.413,x*1.76,.037,.066]],34,s,5)
   body([[.761,x*2.51,.031,.046],[.884,x*2.51,.052,.054]],35,s,5)
 }
 b(-.261,.572,.016,.178,.371,.332,steel,37)
 b(-.261,.774,.016,.093,.143,.171,steel,37)
 const people=meshOf()
 // The pair returning in the doorway. Tall rust scarf, hands in pockets.
 // His companion cradles a small light and lifts her face towards him.
 for(let who of [0,1]){
   const coat=who?0x435264:0x1b293b,scarf=who?0xd3903c:0xca4922,hat=who?0xb9823f:0x68262a
   const knit=(rows,col,k=21,n=10)=>body(rows,k,who,n,col)
   const trim=(a,d,r,col,k=21)=>g.type(k).pipe(a,d,r,col,who,.48,0,6)
   const hem=who?.439:.508
   knit([[hem,.003,.184,.132,-.031],[hem+.013,0,.227,.168,-.033],[.87,-.011,.192,.141],[1.061,-.015,.166,.127,.012],[1.285,.003,.202,.153,.013],[1.39,0,.208,.133,.011],[1.462,0,.103,.085,.02]],coat)
   knit([[1.396,0,.074,.076],[1.492,0,.065,.071,.041],[1.517,0,.052,.08,.058],[1.577,0,.083,.1,.027],[1.629,0,.085,.102,.023],[1.68,0,.078,.092,.019]],who?0xdb9b71:0xb47a59,22)
   knit([[1.544,0,.063,.081,-.025],[1.607,0,.093,.091,-.016],[1.643,0,.099,.113,.01]],0x2d201d,22)
   knit([[1.607,0,.088,.101,.013],[1.625,0,.116,.133,.014],[1.669,0,.112,.135,.014],[1.673,0,.103,.125,.013],[1.726,-.003,.1,.113,-.008],[1.773,-.011,.056,.081,-.029],[1.79,-.016,.006,.007,-.039]],hat,22)
   if(who){
     knit([[1.753,-.022,.027,.024,-.04],[1.813,-.024,.063,.067,-.055],[1.858,-.028,.039,.043,-.059],[1.869,-.028,.003,.004,-.06]],0xeab884,22,8)
     // A few locks tucked behind the folded hat brim.
     knit([[1.348,-.013,.067,.071,-.062],[1.412,0,.116,.097,-.062],[1.538,0,.097,.084,-.052],[1.632,0,.102,.085,-.024]],0x5a3021,22)
   }
   knit([[1.37,0,.108,.116,.044],[1.417,.003,.148,.141,.027],[1.444,.002,.141,.143,.019],[1.479,0,.158,.132,.033],[1.514,.009,.139,.12,.03],[1.52,0,.074,.073,.029]],scarf)
   knit([[1.012,.065,.051,.018,.147],[1.095,.052,.062,.021,.154],[1.296,.044,.054,.022,.172],[1.436,.018,.069,.046,.139]],scarf,23,6)
   for(let s of sides){
     const x=s*.099,z=s*(who?.04:-.092)
     knit([[.086,x,.071,.084,z],[.251,x,.063,.073,z],[.47,x,.079,.088,z*.5],[.77,x,.091,.102]],0x24262a,21,7)
     knit([[.002,x,.064,.117,z+.048],[.051,x,.07,.135,z+.046],[.087,x,.061,.116,z+.044],[.155,x,.064,.069,z]],0x2c201b,21,7)
     const arm=[.236*s,1.107,.07],wrist=who?[s*.07,1.181,.296+s*.018]:[s*.141,.934,.114]
     knit([[1.036,s*.226,.065,.072,.075],[1.119,s*.236,.073,.085,.058],[1.335,s*.21,.081,.098,.012],[1.406,s*.178,.066,.074,.017],[1.429,s*.142,.032,.052,.015]],coat,21,8)
     trim(arm,wrist,.069,coat)
     if(who){
       trim(wrist,[s*.046,1.228,.339],.049,0x51453a)
       trim([s*.059,1.228,.334],[s*.031,1.268,.318],.016,0x67564a)
     }
     q([s*.012,1.569,.124],[0,1.57,.151],[0,1.612,.13],[s*.016,1.592,.125],0xbd8363,22,0,who)
   }
   if(who){
     trim([.164,1.398,.097],[-.161,.924,.116],.016,0x593628)
     knit([[.677,-.186,.064,.083],[.72,-.196,.092,.118],[.908,-.195,.084,.127],[.952,-.18,.053,.106]],0x713c25,21,7)
     q([-.043,1.199,.306],[.043,1.199,.306],[.043,1.326,.366],[-.043,1.326,.366],0xffdfb9,25,.576,who)
   }
 }
 const pair=meshOf()
 g.type(11)
 buildTrainCar(g,true)
 const train=meshOf()
 // Following coaches with recessed vestibules, poles and backlit windows.
 b(0,.828,-8.807,2.86,.557,17.53,slate)
 b(0,1.619,-8.807,2.969,1.104,17.55,0xc2bca7)
 b(0,1.593,-8.807,2.979,.346,17.56,0xcd321a)
 b(0,3.488,-8.807,2.959,.61,17.55,steel)
 b(0,3.861,-8.807,2.517,.159,17.493,steel)
 b(-.292,2.675,-8.807,.082,1.088,17.39,0xffc580,42,0)
 b(-.696,3.189,-8.807,.178,.108,17.492,0xffe0af,3,1.61)
 for(let i=0;i<8;i++){
   let z=-1.129-i*2.18
   b(-1.44,2.664,z+1.047,.076,1.085,.296,iron)
   b(-1.465,2.673,z,.061,.044,.048,steel)
   b(-1.482,2.91,z,.03,.043,1.876,steel)
   b(-.746,2.359,z+.638,.033,1.664,.032,0xb28750)
   b(-.351,2.591,z,.039,.691,.691,i%2?0xa97950:0x637676,3,.55)
   if(i%2===1)for(let s of sides){
     b(-1.461,2.18,z+s*.089,.071,2.031,.139,steel)
     b(-1.49,2.18,z+s*.762,.039,2.031,.079,steel)
   }
 }
 for(let z of [-2.874,-14.481]){
   b(0,.46,z,2.322,.656,2.47,soot)
   b(0,2.376,z< -10?-17.57:-.058,2.601,2.637,.406,iron)
 }
 const cars=meshOf()


 // East River skyline. Three street depths with intermittent setbacks, water
 // towers, lit stone crowns and the silver scallops of the Chrysler spire.
 function tower(x,y,z,w,d,h,k=12,f=R(),tone=null){
   let tint=tone||pick([0x73695b,0x525153,0x41424a,0x374149,0x61717b,0x726259,0x6c645c])
   b(x,y+h*.5,z,w,h,d,tint,k,0,f,.13+R()*.64)
 }
 for(let i=0;i<13;i++){
   let z=-92-74*i
   for(let x=-926;x<924;){
    let w=12+R()*31,d=15.+R()*32,h=8+pow(R(),1.47)*(65+min(7,i)*27)
    let cx=x+w*.5,pz=z+R()*36
    x+=w+3+R()*14
    if(i<3&&abs(cx)<52)continue
    if(i<6&&abs(cx+87)<47)h*=.49
    if(i<4&&abs(cx-105)<49)h*=.54
    if(i>3&&R()<.11)h+=112.
    tower(cx,-19,pz,w,d,h+19)
    if(R()>.54){let cap=4.+R()*22;tower(cx,h,pz,w*.727,d*.686,cap);h+=cap}
    if(i<6||h>162){
      b(cx,h+1.7,pz,w*.43,3.4,d*.447,slate)
      if(R()<.728){
        let mast=R()*21+3
        b(cx+w*.31,h+mast*.5,pz,.433,mast,.389,iron)
        b(cx+w*.31,h+mast,pz,.831,.778,.825,0xff3611,3,1.43)
      }
      if(R()<.35)b(cx,h-.37,pz,w+.1,.76,d+.1,R()<.66?0xfed5a4:0x83b8c8,3,.51)
    }
   }
 }
 for(let s of sides){
   for(let j=0;j<88;j++){
     let z=24+R()*350,x=(149+R()*341)*s,w=14+R()*43,h=21+R()**2*154
     tower(x,-17,z,w,18+R()*28,h+17)
     b(x,h+1,z,w*.53,2.5,17,slate)
   }
   for(let j=0;j<24;j++){
    let x=(64+j*11)*s,z=-41-j*.14
    b(x,-14,z,11.001,11.1,35,slate)
    b(x,-5,z+17,.243,9.06,.22,iron)
    b(x,-.41,z+17,.721,.546,.489,amber,3,2.36)
   }
 }
 const city=meshOf()
 // The old limestone tower has three shoulder steps and a split crown.
 let ex=-86,ez=-312
 for(let [h,end,w,d] of [[-24,58,83,68],[58,83,68,54],[83,215,55,51],[215,241,49,46],[241,267,43,37],[267,282,33,31],[282,291,27,24],[291,302,21,18]]){
   tower(ex,h,ez,w,d,end-h,12,.41,0xad967a)
   b(ex,end,ez,w+.43,1.16,d+.45,h>=241?0xffdb9e:steel,h>=241?3:0,h>=241?.881:.003)
   for(let i=-4;i<=4;i++){
     let x=ex+i*w*.109
     b(x,(h+end)*.5,ez+d*.5,.88,end-h,.87,h>=241?0xffd697:0x90826d,h>=241?3:0,h>=241?.694:0)
   }
 }
 turn(ex,302,ez,[[10,0],[10,6,0xffe7bb,3,1.17],[5,12,0xddbd92,3,.77],[4,31,0xffebba,3,1.34],[3.74,34,steel],[2.2,35,0xffeac2,3,1.17],[1.27,59,steel],[.49,74,0xffe2b8,3,.987]],14)
 b(ex,376,ez,1.47,1.89,1.31,0xff3212,3,1.9)
 let cx=105,cz=-295
 for(let [h,end,w] of [[-18,81,63],[81,116,53],[116,181,43],[181,201,37]]){
    tower(cx,h,cz,w,w,end-h,12,.317,0xa9988c)
    b(cx,end,cz,w+1,.86,w+.5,0xdfd4bb,3,.447)
 }
 for(let s=0;s<7;s++){
    let r=23-s*2.716,y=199+s*10.066
    b(cx,y,cz,r*1.7,12,r*1.625,0x868887)
    for(let i=0;i<20;i++){
      let a=PI*i/20,f=a+PI/20
      const pt=(r,t)=>[cx+cos(t)*r,y+sin(t)*r*1.214,cz+26.-s*2.331]
      q(pt(r-1.09,a),pt(r-1.09,f),pt(0,f),pt(0,a),0x5b6368,3,.31)
      q(pt(r,a),pt(r,f),pt(r-1.11,f),pt(r-1.11,a),0xf6ece1,3,1.28)
      if(i%2===0){
        let ww=t=>[t[0],t[1],t[2]+.11]
        q(ww(pt(r*.9,a)),ww(pt(r*.9,f)),ww(pt(r*.619,(a+f)*.5)),ww(pt(r*.619,(a+f)*.5)),0xffedcc,3,1.03)
      }
    }
 }
 b(cx,281,cz,1.21,35,1.21,0xfff1cb,3,1.052)
 b(cx,301,cz,.603,7,.599,0xefdcae,3,.71)
 // A neighboring stepped glass slab with a sloping crown.
 tower(-235,-17,-267,68,59,243,12,.862,0x485f6b)
 for(let i=0;i<5;i++)tower(-239+i*4,226+i*11,-267,53-8*i,43-6*i,11,12,.862,0x5d7888)
 b(-211,291,-267,.96,28,.94,0xbfcede,3,.91)
 const landmarks=meshOf()
 // Three different river boats. A broad commuter ferry, a launch and a tug.
 // Each hull narrows towards its own local +X, reversed on the return trip.
 const marine=rng(56124)
 for(let j=0;j<3;j++){
   const L=[33,27,17][j],B=[3.81,3.21,2.782][j],deck=[-14.07,-14.318,-13.79][j]
   const metal=[0xc8c4ab,0xd5dbd6,0x9d4c33][j],paint=[0x203747,0x184047,0x2d3131][j]
   const block=(x,y,z,w,h,d,c,k=20,e=0)=>b(x,y,z,w,h,d,c,k,e,j)
   const rail=(a,d,r,c)=>g.type(20).pipe(a,d,r,c,j,.21,0,4)
   function loft(contour,rows,lid){
     const at=([x,z],[y,w,span],s)=>[L*x*span,y,B*z*w*s]
     for(let i=1;i<contour.length;i++){
       let a=contour[i-1],d=contour[i]
       for(let m=1;m<rows.length;m++){
         let lo=rows[m-1],hi=rows[m],c=hi[3]
         for(let s of sides)q(at(a,lo,s),at(d,lo,s),at(d,hi,s),at(a,hi,s),c,20,0,j)
         for(let end of [i===1?a:null,i===contour.length-1?d:null])if(end)q(at(end,lo,1),at(end,lo,-1),at(end,hi,-1),at(end,hi,1),c,20,0,j)
       }
       let r=rows[rows.length-1]
       q(at(a,r,1),at(d,r,1),at(d,r,-1),at(a,r,-1),lid,20,0,j)
     }
   }
   loft([[-.5,.69],[-.424,.93],[-.323,1],[.164,1],[.312,.864],[.437,.472],[.5,.011]],
     [[-15.875,.818,.91],[-15.28,.918,.958,0x802f21],[deck-.243,1,1,paint],[deck-.126,1.016,1,metal],[deck,1,1,soot]],slate)
   let stern=j===2?-.122:-.392,bow=j===2?.236:.283
   loft([[stern,.705],[stern+.022,.824],[bow,.824],[bow+.052,.611],[bow+.092,.103]],
     [[deck,.999,1],[deck+.68,1,1,metal],[deck+1.839,.937,.963,0x24373e],[deck+1.986,1.049,1.013,metal]],0x788084)
   const cells=[12,9,4][j]
   for(let i=0;i<cells;i++){
     let width=L*(bow-stern-.043)/cells,x=(stern+.032)*L+i*width
     let shade=marine(),c=shade<.19?0x425467:shade<.94?0xffc277:0xc3e6ec
     let p=(u,v)=>[x*(1.-.037*v)+u*width,deck+.763+v*.982,B*(.825-.049*v)]
     q(p(.034,0),p(.917,0),p(.917,1),p(.034,1),c,3,shade<.19?.01:.38+marine()*.637,j)
   }
   let y=deck+1.985,x=L*(j===0?.146:.097)
   if(j===0){
     block(-3.367,y+.885,0,12.36,1.77,4.97,0x283b45)
     block(-3.367,y+1.832,0,13.316,.176,5.491,metal)
     for(let i=0;i<6;i++)block(i*1.872-8.,y+.887,2.49,1.461,.846,.04,0xf8bd72,3,.119+marine()*.716)
   }
   block(x,y+1.028,0,4.92,2.144,B*1.4,metal)
   block(x,y+1.416,0,5.04,1.033,B*1.402,0x24313a)
   block(x,y+2.176,0,5.737,.15,B*1.612,metal)
   for(let s of [-1,0,1])block(x+s*1.484,y+1.394,B*.711,1.326,.826,.053,0xffd495,3,s===1?.737:.326)
   rail([x-.644,y+2.21,0],[x-.644,y+4.948,0],.075,iron)
   rail([x-1.716,y+3.673,0],[x+.311,y+3.673,0],.062,iron)
   block(x-.644,y+4.982,0,.226,.268,.267,0xff5434,3,1.927)
   block(x+2.611,y+2.176,B*.768,.196,.175,.247,0xffddae,3,1.66)
   if(j===2)block(-4.231,deck+.875,0,1.537,1.798,2.036,iron)
   for(let s of sides){
     const z=s*B*.952
     rail([-.403*L,deck+.766,z],[.251*L,deck+.766,z],.036,steel)
     for(let i=0;i<=6;i++){
       let x=(-.403+.109*i)*L
       rail([x,deck-.151,z],[x,deck+.766,z],.032,steel)
     }
   }
 }
 const ferries=meshOf()
 // Retaining walls stand at the end of the crossing. Sodium street lighting
 // traces the esplanade and a dark row of warehouses behind the terminal.
 b(2.19,-8.59,-51,28.41,15.6,191,slate,2)
 b(2.19,-11.92,-28,320,11.983,86,slate,18)
 b(2.19,-6.34,-28,320,.813,88,iron,18)
 for(let s of sides){
   b(2.19+s*8.23,-.271,-46,10.293,.867,180,iron)
   for(let y of [-5.314,-5.041,-7.674,-12.731])b(2.19+s*83,y,16.139,139,.079,.191,iron,18)
   for(let j=0;j<5;j++){
    let x=2.19+s*(3.872+j*2.354)
    b(x,-8.62,44.413,.539,15.78,.747,iron)
    b(x,-2.771,44.517,.526,.241,.807,amber,3,1.287)
   }
   for(let j=0;j<12;j++){
    let x=2.19+s*(19+j*12),z=12.041
    b(x,-2.987,z,.168,6.321,.161,iron,18)
    b(x,.122,z,1.418,.172,.671,0xff8e33,19,.886)
    b(x,-10.744,z+3.61,1.378,9.484,1.091,iron,18)
    face(x+4.12,-6.442,z+4.006,2.46,.197,0xffbd7a,19,1.081)
    for(let m=0;m<4;m++)b(x+m*3*s,-5.631,16.107,.047,1.29,.048,steel,18)
    for(let m=0;m<3;m++){
      let tx=x+s*(m*3.78+.54),tz=m===1?1.45:11.31
      let h=3.836+R()*3.28,r=3.12+R()*2.714
      b(tx,-5.87+h*.5,tz,.183,h,.182,soot,18)
      face(tx,-5.87+h,tz,r,r*(.81+R()*.5),0x1f2d29,16)
      face(tx+r*.239,-6.89+h,tz+.52,r*.617,r*.562,0x202b24,16)
      face(tx-r*.219,-6.81+h,tz-.41,r*.713,r*.611,0x2b251e,16)
    }
   }
  for(let i=0;i<6;i++){
    let x=2.19+s*(31.14+22.86*i),h=9+R()*25,z=-18-R()*15
    tower(x,-6.172,z,18.58,36,h)
    b(x,h-6.172,z,19.241,.622,37,iron)
    b(x,h-5.136,z-7.,6.71,4.28,6.722,slate)
    if((i+(s<0?2:0))%3===0){
      // Timber rooftop cistern on an iron trestle.
      let ax=x+s*3.29,y=h-6.1,az=z+7.21
      turn(ax,y,az,[[2.1,1.89],[2.38,2.17,iron],[2.38,2.316,steel],[2.36,6.131,0x5a4332],[2.481,6.21,iron],[.06,7.621,slate]],small?7:10)
      for(let a of sides)for(let d of sides){
        let px=ax+a*1.337,pz=az+d*1.337
        b(px,y+.98,pz,.157,2.24,.129,iron)
        pipe([px,y,pz],[px,y+2.16,az-d*1.337],.056,iron,0,0,4)
      }
    }
    for(let j=0;j<5;j++)b(x+j*4.415-8.83,h*.5-6.172,z+18.117,.271,h,.281,iron)
    face(x,h-6.876,z+18.113,16.362,.281,0xffc383,3,.454)
   }
 }
 const wharf=meshOf()
 // Seen obliquely above the wharf, traffic leaves short red and ivory trails.
 b(0,.526,0,4.486,.784,1.74,0x434e56,18)
 b(-.22,1.116,0,2.84,.616,1.612,0x1b2936,18)
 b(-.22,1.42,0,2.917,.071,1.673,0x526376,18)
 for(let s of sides){
   b(s*1.41,.339,0,.632,.605,1.816,soot,18)
   b(s*2.036,.733,0,.374,.277,1.799,s===1?0xffcc8f:0xff3211,19,1.456)
   face(s*1.651,.779,.937,.955,.097,s===1?0xffbc76:0xff2f0a,19,1.006)
 }
 const taxi=meshOf()
 // Glazed end of the station beyond the clock. The train line disappears
 // into an unlit double portal below the rose window.
 // A continuous outer shell closes the distant bays before the ironwork
 // resolves as individual arches on approach.
 for(let j=0;j<32;j++){
   let p=(u,z)=>arch(2.19,7.111,12.965,u*PI/32,z)
   q(p(j,-52),p(j+1,-52),p(j+1,20),p(j,20),0x7899ac,10)
 }
 for(let s of sides)side(2.19+s*13.019,3.577,-16,7.111,72,0x7899ac,10)
 face(2.19,8.87,-51.91,25.91,24.11,0x8bbacc,15)
 for(let j=-10;j<=10;j++)b(2.19+j*1.2,11.447,-51.836,.118,19.624,.177,iron)
 for(let j=0;j<15;j++)b(2.19,2.25+j*1.225,-51.834,25.66,.157,.224,iron)
 for(let j=0;j<36;j++){
   let p=(r,u)=>arch(2.19,11.235,r,u,-51.675),a=j*TAU/36,d=a+TAU/36
   q(p(4.3,a),p(4.3,d),p(4.566,d),p(4.566,a),soot)
   q(p(.718,a),p(.718,a+.054),p(4.41,a+.014),p(4.41,a),iron)
 }
 b(2.19,2.761,-51.274,26.15,7.554,1.064,iron)
 b(2.19,2.522,-50.707,7.66,6.247,1.196,soot)
 for(let i of [-2.24,6.67])face(i,2.981,-50.724,.22,.22,0xff4912,3,1.463)
 const depotEnd=meshOf()


 const common=`
 uniform vec3 eye,fw,rt,up;
 uniform float t,ar,zoom,mirror,plane,phase,train,camz,dusk;
 const vec3 warm=vec3(1.,.64,.311),cool=vec3(.339,.618,.861);
 const float tau=6.283185307;
 float sat(float x){return clamp(x,.0,1.);}
 float sq(float x){return x*x;}
 float hash(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1099,.1387));
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec2 ferryTrack(float id){
   return id<.5?vec2(-38.1-2.19*(t-5.),31.8):
          id<1.5?vec2(64.8+3.11*(t-5.),87.):vec2(-71.-1.51*(t-5.),156.);
 }
 float roadX(float z){
   return -52.*smoothstep(181.,495.,z)+9.*smoothstep(46.,219.,z);
 }
 float roadY(float z){return 4.*(1.-smoothstep(214.,336.,z))*smoothstep(54.,200.,z);}
 vec4 project(vec3 p){
   if(mirror>.5)p.y=2.*plane-p.y;
   vec3 v=p-eye;
   float d=dot(fw,v);
   return vec4(dot(rt,v)/(ar*zoom),dot(up,v)/zoom,d*1.000023-.081,d);
 }
 vec3 horizon(vec3 V){
   float k=smoothstep(-.052,.697,V.y);
   float cloud=exp(-sq((V.x+.389)*2.87));
   return mix(vec3(.141,.211,.279)+vec3(.167,.088,.051)*cloud,vec3(.067,.11,.162),k);
 }
 `
 const sky=program(quadShader,common+atmosphereSource+`
 uniform sampler2D skyMap,concrete;
 in vec2 uv;
 out vec4 frag;
 void main(){
   vec2 q=(uv*2.-1.)*vec2(ar,1.)*zoom;
   vec3 d=normalize(fw+rt*q.x+up*q.y);
   if(mirror>.5)d.y*=-1.;
   float yy=max(.0,d.y);
    float charge=boltGlow(t,3.758);
    vec3 c=cloudscape(d,.135+.008*t,t*.022,.123,.295,charge*.77);
    c=mix(c,horizon(d),.034+.51*(1.-smoothstep(.018,.182,yy)));
    c+=vec3(.391,.154,.049)*pow(sat(dot(d,normalize(vec3(-.625,.098,-1.)))),41.)*.372;
    c+=summerStorm(d,vec2(.347,.173),t-3.758,1.);
    c+=vec3(.071,.135,.207)*charge*exp(-abs(d.x-.497)*2.12);

   if(phase>1.5)c=mix(c,vec3(.093,.158,.209),smoothstep(6.55,7.95,t));
   frag=vec4(c,1.);
 }`,'Rain front')
 const render=program(common+`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec3 pigment;
 layout(location=3) in vec4 mtl;
 layout(location=4) in vec2 texcoord;
 uniform float mode,origin,gap;
 out vec3 P,Q,N;
 flat out vec3 tint;
 flat out vec4 attr;
 out vec2 uv;
 void main(){
  float i=float(gl_InstanceID);
  vec3 p=position,n=normal;
  Q=p;tint=pigment;attr=mtl;uv=texcoord;
  if(mode==3.||mode==4.){
    i+=origin;
    bool rider=mode>3.5;
    float side=2.*mod(i,2.)-1.,lane=mod(floor(i*.5),3.);
    float seed=hash(vec2(i,1.21)),shade=hash(vec2(2.31,i)),face=hash(vec2(4.23,i));
    float gait=hash(vec2(i,11.146)),hair=hash(vec2(i,9.139)),coat=hash(vec2(i,7.311));
    // Counterflow on opposite sides of the seats. Leave a sight line to the pair.
    float z=39.3-floor(i/6.)*2.391+gait*1.016;
    bool ticket=!rider&&side<0.&&((lane==0.&&z>-1.8&&z<17.9)||(lane==1.&&z>-1.6&&z<7.67));
    if(ticket)z+=lane*1.181;
    float walking=rider||ticket?0.:step(.5,lane);
    float dir=side*(lane<1.5?-1.:1.);
    float cycle=t*(4.39+.934*seed)+i*7.793;
    float beat=sin(cycle)*walking;
    float k=mtl.w,part=mtl.x;
    float bent=step(.675,hair);
    if(k==33.){
      p.z+=beat*part*.302*sat(1.-p.y*1.12);
      p.z+=(1.-walking)*.201*part*(gait-.5);
      p.y+=.129*max(0.,part*cos(cycle))*walking*sat(1.-p.y*2.12);
    }
    if(k==34.||k==35.){
      float raised=bent*step(.0,part);
      p.z-=beat*part*(.257-.187*raised)*sat((1.45-p.y)*1.87);
      float elbow=sat((1.121-p.y)*3.786)*raised;
      p.z+=elbow*.296;p.x-=elbow*.138;
      p.y+=elbow*(.344+.161*gait);
    }
    if(k==30.){
      float hem=sat((1.-p.y)*4.49);
      p.y+=(coat-.661)*.348*hem;
      p.xz*=1.+hem*(.201-.226*coat);
      p.z+=hem*(abs(beat)*.046-.037);
    }
    float hat=step(.723,gait);
    if(k==31.||k==32.){
      if(k==32.){
       float locks=smoothstep(.574,.868,hair);
       p.x*=.94+.318*locks;
       p.y-=locks*.233*sat((1.629-p.y)*11.);
       p.xz*=1.+.174*hat;
       p.y+=hat*.053*smoothstep(1.608,1.738,p.y);
       if(hair<.2)p.y+=.073*sat((1.626-p.y)*11.);
      }
      float yaw=.297*sin(1.124*t+14.04*coat)+.815*(face-.5);
      float bow=.487*bent+.211*(gait-.397);
      p.xz=rot(yaw)*p.xz;n.xz=rot(yaw)*n.xz;
      p.yz=rot(bow)*(p.yz-vec2(1.46,0.))+vec2(1.46,0.);n.yz=rot(bow)*n.yz;
    }
    if(k==37.){
     if(face>.35)p=vec3(0.,.771,.0);
     p.z+=beat*.249;
    }
    tint=mix(vec3(.031,.053,.081),vec3(.379,.383,.391),coat*coat);
    if(coat>.92)tint=vec3(.531,.193,.093);
    if(coat<.067)tint=vec3(.619,.536,.434);
    if(hair>.83)tint=vec3(.138,.223,.179);
    if(gait<.09)tint=vec3(.281,.072,.092);
    if(k==31.||k==35.)tint=mix(vec3(.326,.184,.121),vec3(.896,.648,.462),shade);
    if(k==32.)tint=mix(vec3(.076,.057,.043)+.391*pow(shade,4.),tint*1.33+.039,hat);
    if(k==33.)tint=vec3(.071,.097,.131)*(.551+face);
    if(k==36.){
      p.xz*=.86+.34*face;
      tint=mix(vec3(.062,.102,.131),vec3(.73,.251,.082),face*face);
    }
    if(k==37.)tint=vec3(.229,.121,.076);
    p.xz*=.754+.467*face;
    p.y*=.853+.239*seed;
    p.y+=abs(beat)*.031*sat(p.y*1.37);
    p.x+=(.016*sin(2.32*t+i)+.034*(gait-.5))*p.y;
    p.z+=.179*sat(p.y-.714)*gait;
    float angle=(dir<0.?3.1416:0.)+.251*(face-.5);
    if(walking<.5)angle=side*(ticket?-1.457:1.311)+2.49*(seed-.5);
    if(rider)angle=2.3*face;
    p.xz=rot(angle)*p.xz;n.xz=rot(angle)*n.xz;
    if(rider){
      float slot=mod(i,8.),coach=floor(i/8.);
      p+=vec3(3.31+.136*shade,1.124,train-1.05-slot*2.18-coach*17.96+face*.547-.232);
    }else{
      float x=lane==0.?4.781+.281*hair:lane==1.?5.916+.297*hair:9.586+.535*hair;
      if(ticket)x=11.01+.21*hair+lane*.856;
      p+=vec3(2.19+side*x,1.109,z+dir*walking*(1.14+seed*.154)*(t-8.));
    }
    attr=vec4(0.,rider?1.:0.,.0,30.);
    Q=p;
  }else if(mode==7.){
    float who=mtl.x;
    if(mtl.w==22.){
      float turn=smoothstep(8.27,9.111,t);
      float yaw=mix(.208,-.036-.331*turn,who)+.024*sin(2.08*t);
      float bow=mix(.21,.46-.244*turn,who)+.018*sin(t*2.41);
      p.yz=rot(bow)*(p.yz-vec2(1.46,0.))+vec2(1.46,0.);
      p.xz=rot(yaw)*p.xz;n.yz=rot(bow)*n.yz;n.xz=rot(yaw)*n.xz;
    }
    if(mtl.w==23.)p.x+=.026*sin(4.16*t+who)*sat((1.38-p.y)*3.);
    p.y+=.006*sin(3.*t-1.27*who)*sat(p.y-.5);
    p.z+=(.031+.014*cos(1.92*t+who))*sat(p.y-.51);
    p.y*=mix(1.057,.894,who);p.xz*=mix(1.02,.913,who);
    float yaw=mix(.892,-.748,who);
    p.xz=rot(yaw)*p.xz;n.xz=rot(yaw)*n.xz;
    p+=mix(vec3(-2.87,1.109,1.735),vec3(-3.55,1.109,1.84),who);
    Q=p;attr=vec4(2.+who,0.,mtl.z,30.);
  }else if(mode==5.){
   float dir=mtl.x==1.?1.:-1.;
   p.x*=dir;n.x*=dir;
   p.xz+=ferryTrack(mtl.x);
   p.y+=.057*sin(t*1.94+mtl.x*3.21+.061*Q.x);
   attr.x=.314;
  }else if(mode==6.){
   float s=mod(i,2.)*2.-1.;
   float lane=mod(floor(i*.5),2.);
   float seed=hash(vec2(i,2.7182));
   float distance=mod(floor(i*.25)*13.7+seed*5.4+(lane-.5)*(20.+.96*seed)*t,142.);
   p.x*=s*(2.*lane-1.);
   p+=vec3(2.19+s*(17.72+distance),-5.899,4.22+lane*3.16);
   if(seed<.39&&mtl.w==18.&&p.y>-5.53)tint=vec3(.918,.546,.086);
   if(seed>.83&&mtl.w==18.&&p.y>-5.53)tint=vec3(.814,.787,.708);
  }else{
   p.z+=origin+i*gap;
   if(mode==2.){p.x+=4.38;if(mtl.w==7.)attr.w=39.;}
   if(mode!=2.)Q=p;
  }
  if(mode==1.||mode==2.||mode==4.){
   p.x+=roadX(p.z);p.y+=roadY(p.z);
   n.xz=rot(roadX(p.z+.5)-roadX(p.z-.5))*n.xz;
  }
  P=p;N=n;
  gl_Position=project(P);
 }`,common+districtSource+`
 uniform sampler2D skyMap,metal,concrete,rooms,pages,reflection;
 uniform vec2 res;
 in vec3 P,Q,N;
 flat in vec3 tint;
 flat in vec4 attr;
 in vec2 uv;
 out vec4 frag;
 vec3 windows(vec3 V,vec3 n,float D){
   float seed=attr.x*162.73;
   bool flank=abs(N.x)>.57;
   vec2 s=vec2(flank?Q.z:Q.x,Q.y);
   // Keep floor heights aligned around corners. Group office lights across
   // multiple bays, apartments in pairs, and let a few lobbies stay luminous.
   float glass=step(.591,attr.x);
   float loft=1.-step(.232,attr.x);
   float bronze=step(.783,attr.x);
   vec2 scale=vec2(2.09+1.211*fract(seed)-.317*glass+1.226*loft,
                   2.936+.631*fract(seed*61.19)+.368*glass+.582*loft);
   vec2 p=s/scale+seed;
   vec2 id=floor(p),f=fract(p),rim=abs(f-.5);
   vec2 aa=clamp(fwidth(p),.001,.81);
   float row=hash(vec2(id.y,seed));
   float bay=mod(id.x,2.);
   float k=hash(id+seed);
   float unit=hash(vec2(floor((id.x+floor(3.*row))/(2.+glass*(1.+floor(attr.y*4.)))),id.y)+seed*.297);
   float office=glass*(.551+.449*smoothstep(.211,.745,attr.y));
   vec4 lamps=tenancies(id,f,attr.x+step(.6,abs(n.z))*.413,office,P.y,attr.y,0.,max(aa.x,aa.y));
   vec2 opening=mix(vec2(.309+.074*loft,.346),vec2(.464,.411-.063*bronze),glass);
   rim.x=abs(f.x-.5+(.5-bay)*.153*(1.-glass-loft));
   vec2 mask=1.-smoothstep(opening-.47*aa,opening+.47*aa,rim);
   float win=mask.x*mask.y;
   float roomID=floor(fract(k*177.1)*256.);
   vec2 atlas=(vec2(mod(roomID,16.),floor(roomID/16.))+vec2(f.x,1.-f.y))/16.;
   vec3 wall=textureLod(rooms,atlas,clamp(log2(124.*max(aa.x,aa.y)),0.,5.)).rgb;
   // Shadow of sash and blinds in the nearby warehouses, filtered out far away.
   float near=1.-smoothstep(74.,231.,D);
   float bar=1.-smoothstep(.008,.018+aa.x*.42,abs(f.x-.5));
   float shade=smoothstep(.598+unit*.198,.648+unit*.198,f.y);
   wall*=1.-near*(.556*bar+.342*shade*step(.46,k))*(1.-glass);
   float fade=smoothstep(-19.,21.,P.y);
   vec3 lamp=lamps.rgb*(.161+.976*wall);
   // The warm area of a distant room survives the aperture, but distinct
   // pinpoints and high-frequency checks lose contrast in the wet air.
   float smallPane=smoothstep(.388,1.337,max(aa.x,aa.y));
   vec3 oldGlass=lampSpectra(.284+.328*glass+.132*row,unit);
   lamp=mix(lamp,oldGlass*lamps.a*.947,smallPane*.943);
   lamp*=1.+.153*glass*smoothstep(.544,.719,f.y)*(1.-smallPane);
   vec3 R=reflect(-V,n);
   vec3 sky=textureLod(skyMap,vec2(.412+atan(R.x,-R.z)/tau,.5-asin(clamp(R.y,-1.,1.))/3.1416),4.3).rgb;
   float side=.38+.62*max(0.,n.z+.83*n.x);
   float high=smoothstep(12.,179.,P.y);
   vec3 cement=tint*vec3(.201,.28,.347)*(.368+high*.47)*side;
   float band=(1.-smoothstep(.0,.052+aa.y*.193,abs(rim.y-.458)))*(.21+.79*loft+.361*bronze);
   cement+=vec3(.046,.052,.061)*band;
   float reflection=.43+high*.57;
   vec3 pane=vec3(.016,.033,.064)+vec3(.071,.126,.181)*sky*reflection*(.71+glass*.759);
   pane*=.637+.251*unit+.139*attr.x;
   vec3 c=mix(cement,pane+lamp*(.605+.708*fade),win);
   c*=.68+.43*texture(concrete,s*.022).r;
   if(abs(n.y)>.7)c=tint*.319;
   float fres=pow(sat(1.-abs(dot(V,n))),4.);
   c+=vec3(.061,.11,.157)*fres*reflection;
   return c;
 }
 vec3 wave(vec2 p,float rough){
   float scale=.043+rough*.11;
   vec2 wind=vec2(t*.037,t*.013);
   vec2 a=texture(concrete,p*scale*.68+wind*.31).rg-.5;
   vec2 b=texture(metal,p*vec2(.081,.257)+wind+a*.06).rg-.31;
   vec2 c=texture(concrete,p*.291-wind+b*.282).rg-.5;
   return vec3(a.x*.31+b.y*.67+c.x*.38,a.y*.39+b.x*.41+c.y*.77,a.x);
 }
 float noise2(vec2 p){
   vec2 f=fract(p),b=floor(p);
   f=f*f*(3.-2.*f);
   return mix(mix(hash(b),hash(b+vec2(1.,0.)),f.x),mix(hash(b+vec2(0.,1.)),hash(b+vec2(1.,1.)),f.x),f.y);
 }
 vec3 floorLight(float x,float z,float y){
   float side=abs(abs(abs(x-2.19)-7.306)-1.847);
   float w=abs(mod(z,8.)-4.);
   float pools=exp(-.243*side*side-.211*w*w);
   float point=exp(-1.19*side*side-.92*w*w-1.063*sq(y-5.846));
   float carriage=exp(-.609*sq(abs(x-2.19)-11.943)-.319*sq(y-3.881));
   return vec3(1.,.548,.203)*(pools*.79+point*3.86+carriage*.94);
 }
 void main(){
   float k=attr.w;
   if(k>=48.){
     vec2 v=uv*2.-1.;
     float r=dot(v,v),z=length(eye-P);
     float a=.231*exp(-r*4.)+.279*exp(-r*29.);
     if(k==49.)a=(.118-.071*uv.y)*exp(-sq(v.x*(4.851-uv.y*3.1)))*smoothstep(0.,.17,uv.y)*(1.-smoothstep(.746,1.,uv.y));
     if(k==50.)a=.093*exp(-r*3.1)*(.398+.602*smoothstep(.42,.73,texture(concrete,vec2(.047*(P.x-.44*P.y),.019*P.z)).r));
     frag=vec4(tint*a*exp(-z*.027),1.);
     return;
   }
   if(mirror>.5&&(P.y<plane+.024||k==4.||k==9.||k==7.))discard;
   vec3 e=eye;if(mirror>.5)e.y=2.*plane-e.y;
   vec3 V=e-P;
   float D=length(V);V/=max(.001,D);
   vec3 n=normalize(N);
   if(dot(V,n)<0.)n=-n;
   float fres=pow(1.-sat(dot(V,n)),4.);
   vec3 r=reflect(-V,n);
   float tunnel=smoothstep(373.1,387.,P.z);
   float depot=1.-smoothstep(39.,48.,P.z);
   float wet=1.-max(depot,tunnel);
   float z=P.z;
   vec2 st=abs(n.y)>.71?Q.xz:abs(n.x)>.71?Q.zy:Q.xy;
   vec3 c;
   if(k==12.)c=windows(V,n,D);
   else{
    float tone=texture(concrete,st*.34).r;
    vec3 scuff=texture(metal,st*.241).rgb;
    float roughness=attr.y*.42+.63*scuff.r;
    float pool=exp(-.442*sq(mod(z-1.031,4.)-2.));
    float bar=1.-smoothstep(.226,.491,abs(mod(z+.023,6.)-3.));
    float tx=Q.x-2.19;
    vec3 railLamp=mix(warm,cool,step(.0,tx))*(.19+pool*.82)*exp(-.071*sq(abs(tx)-5.23));
    vec3 stationLight=vec3(.139,.224,.311)+vec3(.127,.084,.056)*(1.-smoothstep(.0,8.,P.y));
    stationLight+=floorLight(Q.x,z,P.y);
    stationLight+=vec3(.19,.14,.105)*exp(-.048*sq(P.z)-.083*sq(P.x+3.42));
    vec3 skyLight=vec3(.266,.379,.488)*(.64+.35*n.y)+vec3(.191,.111,.048)*max(0.,n.x);
    vec3 lum=skyLight*wet+stationLight*depot+(vec3(.104,.153,.18)+railLamp+vec3(.327,.249,.189)*bar)*tunnel;
    float cross=exp(-6.*abs(mod(z-.46,12.)-6.));
    lum*=1.-.46*cross;
    float lamp=min(abs(P.x-roadX(train)-3.334),abs(P.x-roadX(train)-5.426));
    lum+=warm*exp(-.026*sq(lamp)-.043*abs(z-train))*step(train,z)*1.43;
    c=tint*lum*(.36+.39*tone+.918*scuff.g);
    vec3 env=textureLod(skyMap,vec2(.63+atan(r.x,-r.z)/tau,.5-asin(clamp(r.y,-1.,1.))/3.1416),3.+4.*roughness).rgb;
    float glint=pow(sat(.41+.58*sin(r.y*7.2+r.x*4.1)),7.);
    c+=mix(vec3(.08,.13,.181),env*.771,wet)*(.11+.69*fres+.28*glint)*attr.x;
    if(k==41.){
      // A diffusing clock face behind the rim. Project the hand lengths
      // and tick widths in metres, including their attenuation at distance.
      vec2 dial=P.xy-vec2(-3.42,4.335);
      float radius=length(dial);
      float aa=max(.00085,.55*max(fwidth(dial.x),fwidth(dial.y)));
      float hour=atan(dial.x,dial.y)/tau;
      float index=abs(fract(hour*12.+.5)-.5)*radius*tau/12.;
      float minute=abs(fract(hour*60.+.5)-.5)*radius*tau/60.;
      float ink=(1.-smoothstep(.016-aa,.016+aa,index))*smoothstep(.725-aa,.725+aa,radius);
      ink=max(ink,(1.-smoothstep(.005-aa,.005+aa,minute))*smoothstep(.827-aa,.827+aa,radius)*.73);
      ink*=1.-smoothstep(.887-aa,.887+aa,radius);
      vec2 h=rot(-1.0344)*dial, m=rot(1.6975)*dial, arm=rot(-.62831853)*dial;
      float hands=min(max(abs(h.x)-.038,abs(h.y-.19)-.303),max(abs(m.x)-.024,abs(m.y-.289)-.418));
      ink=max(ink,1.-smoothstep(-aa,aa,hands));
      vec3 paper=vec3(1.,.911,.768)*(.952-.103*radius*radius)+vec3(.025,.05,.087)*dial.x;
      c=mix(paper,vec3(.026,.029,.032),.926*ink);
      float red=max(abs(arm.x)-.017,abs(arm.y-.327)-.519);
      c=mix(c,vec3(.689,.127,.025),1.-smoothstep(-aa,aa,min(red,radius-.054)));
      c+=vec3(.31,.198,.087)*exp(-75.*radius*radius);
    }
    if(k==2.){
     vec2 seam=abs(fract(st*vec2(.91,.48))-.5);
     c*=.64+.46*tone-.271*exp(-min(seam.x,seam.y)*87.);
    }
    if(k==3.)c=tint*(.51+attr.z);
    if(k==16.){
      vec2 v=uv*2.-1.;
      vec2 key=P.xy+vec2(P.z);
      float h=noise2(key*3.44)*.56+noise2(key*1.31)*.44;
      if(dot(v,v)>.329+.989*h)discard;
      float cone=exp(-.31*sq(mod(abs(P.x-2.19)-1.,12.)-6.));
      c=vec3(.018,.031,.033)+vec3(.247,.109,.026)*cone*h*h+vec3(.057,.069,.066)*h*h;
    }
    if(k==17.){
      float patina=textureLod(metal,P.xy*1.811,1.072).r;
      float glint=.578+.331*cos(P.x*5.221-.873*eye.z);
      c=tint*(.394+.413*patina+.21*glint)+vec3(.39,.214,.071)*glint*fres;
    }
    if(k==18.){
      float signP=abs(P.x-2.19);
      float pool=exp(-.231*sq(mod(signP-1.,12.)-6.)-.068*sq(P.y+5.896));
      float sodium=exp(-.179*sq(mod(signP-5.121,12.)-6.)-.211*sq(P.y+6.732));
      vec2 stones=abs(fract(st*vec2(.76,1.33))-.5);
      float wet=.549+.89*tone-.241*exp(-min(stones.x,stones.y)*29.);
      c=tint*wet*(vec3(.133,.228,.286)+vec3(.548,.304,.121)*pool);
      c+=warm*.233*sodium;
      c*=.41+.59*smoothstep(-15.61,-8.36,P.y);
    }
    if(k==19.)c=tint*1.302;
    if(k==20.){
      float h=smoothstep(-15.61,-12.98,P.y);
      c=tint*(vec3(.186,.259,.333)+h*vec3(.101,.113,.122)+.116*n.y)*(.627+.631*tone);
      c+=vec3(.073,.131,.178)*fres+vec3(.086,.047,.018)*max(.0,n.x)*h;
    }
    if(k==13.){
      vec2 cell=vec2(P.z*1.331,P.y*.713);
      float f=hash(floor(cell));
      c=vec3(1.,.588,.263)*(.312+.498*tone)*(.393+.519*smoothstep(1.94,3.546,P.y))*(.523+.618*f);
      if(fract(cell.x)<.038||fract(cell.y)<.033)c*=.21;
    }
    if(k==14.){
      float mask=step(.374,hash(floor(vec2(P.x*28.,P.y*6.624))));
      c=vec3(.961,.579,.285)*(.18+.618*mask);
    }
    if(k==15.)c=mix(vec3(.293,.414,.518),vec3(.658,.377,.222),exp(-.031*sq(P.y-4.871)))*(.664+.575*tone);
    if(k==10.){
      vec2 f=vec2(atan(P.x-2.19,P.y-7.14)*20.,z*.5);
      float m=hash(floor(f));
      vec3 roof=vec3(.141,.219,.283)*(.48+.44*m);
      roof+=vec3(.081,.129,.166)*smoothstep(8.,19.,P.y);
      roof+=vec3(.411,.192,.094)*exp(-sq((abs(P.x-2.19)-12.717)*.89)-.039*sq(P.y-6.774));
      c=roof*(.54+.889*tone)*(.78+.52*scuff.r)+env*.089;
    }
    if(k==6.){
     c*=.528;
     c+=max(0.,n.y)*(.33*skyLight*wet+railLamp*tunnel*1.21+floorLight(Q.x,z,P.y)*depot*.41);
     c+=vec3(.395,.458,.483)*glint*.43;
     c+=warm*exp(-abs(z-train)*.071)*.728;
    }
    if(k==30.){
      float rider=attr.y;
      float shoulder=smoothstep(1.917,2.86,P.y);
      float edge=pow(1.-sat(dot(n,V)),2.);
      float towards=sat((P.x<2.19?-1.:1.)*n.x+.71*n.y);
      float pool=exp(-.241*sq(mod(z,8.)-4.));
      vec3 rim=warm*(.071+.134*pool)+cool*.04;
      c=tint*(vec3(.086,.126,.171)+vec3(.209,.109,.073)*pool*shoulder)*(.68+.511*tone);
      c+=tint*warm*(.14+.524*pool)*towards*shoulder;
      c+=rim*shoulder*(.236+.84*towards)*edge;
      if(attr.x>1.5){
        float key=sat(.54*n.z+.21*n.x+.82*n.y);
        c+=tint*(vec3(.12,.092,.066)+vec3(.51,.328,.174)*key)*(.48+.52*shoulder);
        c+=warm*(.063+.129*max(.0,-n.x))*shoulder*edge;
        if(attr.x>2.5)c+=vec3(.15,.126,.081)*exp(-18.*sq(P.y-2.34)-17.*sq(P.z-2.04));
      }
      if(rider>.5)c=tint*.164+.059*warm*edge;
    }
    if(k==11.)c+=vec3(.168,.163,.143)*(.45+.55*tone);
    if(k==42.){
      float bay=floor(-(Q.z+.012)/2.18);
      float coach=floor((train-z+.013)/17.96);
      float id=hash(vec2(bay+13.16,coach));
      vec2 window=vec2(fract(-Q.z/2.18),Q.y-2.136);
      float chamfer=smoothstep(.0,.223,min(window.x,1.-window.x));
      float soffit=exp(-abs(window.y-.893)*12.);
      float wall=texture(concrete,Q.zy*vec2(1.,.5)).r;
      vec3 temp=mix(vec3(1.,.564,.241),vec3(.932,.786,.581),hash(vec2(coach,2.29))*.78+.21*id);
      c=temp*(.274+.711*smoothstep(.14,.933,window.y)+.433*soffit)*(.65+.36*wall);
      c*=mix(.377,1.,chamfer)*(.47+.54*id);
      float trim=1.-smoothstep(.01,.076,abs(window.y-.237));
      c+=vec3(.152,.082,.053)*trim;
      c+=env*(.146+.183*fres);
    }
    if(k==39.)c=texture(pages,uv).rgb*attr.z;
    if(k==7.){
      vec2 p=gl_FragCoord.xy/res;
      vec2 f=P.xz*vec2(.396,1.116);
      float tide=noise2(f*.351-t*.261)-.5;
      float chop=noise2(f+vec2(0.,t*.889)+tide*2.27)-.5;
      float wave=noise2(f*2.171+vec2(t*.691,tide*3.47))-.5;
      float r=chop*.61+wave*.31+tide*.32;
      vec2 d=vec2(.011*tide+.009*chop,.118*r)*(.48+.52*sat(41./D));
      vec3 city=texture(reflection,p+d).rgb;
      ${small?'':'city=mix(city,texture(reflection,p+d*1.37+vec2(.002*wave,.025*chop)).rgb,.273);'}
      c=mix(vec3(.031,.083,.134),city*vec3(.874,.968,1.055),.659+.209*fres);
      c+=vec3(.013,.028,.046)*(.814+tide*.72)+r*.031;
      float crest=smoothstep(.194,.476,r);
      c+=vec3(.122,.189,.231)*crest*(.479+.722*fres);
      float sodium=exp(-2.71*sq(mod(abs(P.x-2.19)-1.+chop,12.)-6.));
      c+=warm*sodium*(.373+.427*r)*smoothstep(.01,.317,r)*exp(-.017*abs(P.z-21.));
      // A broken wake from each moving stern. The nearest ferry is seen
      // against the sodium lamps and leaves a thinner stripe of cabin gold.
      float id=step(59.,P.z)+step(122.,P.z);
      vec2 dp=P.xz-ferryTrack(id);
      dp.x*=id==1.?1.:-1.;
      float width=id==0.?3.81:id==1.?3.21:2.782;
      float halfL=id==0.?16.5:id==1.?13.5:8.5;
      float tail=max(.0,-dp.x-.47*halfL);
      float fade=(1.-smoothstep(halfL*.58,halfL+.4,dp.x))*(1.-smoothstep(7.,44.,tail));
      float line=abs(dp.y)-width-.187*tail+.74*tide+.361*wave;
      float foam=exp(-sq(line/(.419+tail*.036)))+.73*exp(-.197*sq(dp.y+.81*chop))*smoothstep(.0,.46*halfL,tail);
      c+=vec3(.266,.348,.399)*fade*foam*(.561+.574*r+.55*wave);
      float cabin=exp(-.017*sq(dp.x+chop*2.))*step(.0,dp.y)*exp(-.109*abs(dp.y-width));
      c+=warm*.341*cabin*smoothstep(.085,.291,r);
    }
    if(k==4.||k==5.||k==9.){
      vec3 w=wave(P.xz,.78);
      vec2 pt=gl_FragCoord.xy/res;
      vec3 img=texture(reflection,pt+w.xy*vec2(.034,.067)).rgb;
      float wetness=smoothstep(.361,.59,.34*scuff.g+.62*tone+w.z*.273);
      float strength=.119+.38*fres+.338*wetness;
      float outside=1.-max(tunnel,depot);
      vec3 reflectance=mix(img,env*.592,outside);
      c*=.59+.46*tone;
      if(k==5.){
        float gap=abs(fract(P.z/.613)-.5);
        float sleeper=mix(1.-smoothstep(.148,.219,gap),.376,sat(fwidth(P.z)*.874));
        vec3 ballast=vec3(.404,.394,.377)*tone*texture(concrete,P.xz*2.1).r;
        c=mix(ballast*lum,c*vec3(1.,.85,.81),sleeper);
        strength*=.39;
      }
      if(k==9.){
       float near=abs(P.x-2.19)-3.638;
       vec2 block=abs(fract(P.xz*vec2(1.34,1.01))-.5);
       float joint=exp(-min(block.x,block.y)*124.);
       c=vec3(.241,.221,.201)*lum*(.53+.629*tone-.332*joint);
       if(near<.48){
        vec2 nub=abs(fract(P.xz*18.)-.5);
        float bump=1.-smoothstep(.223,.342,length(nub));
        c=mix(c,vec3(.989,.673,.211)*lum*(.881+.231*bump),.84);
       }
       if(near<.07)c=vec3(.83,.73,.545)*lum;
       strength*=1.023;
      }
      c=mix(c,reflectance,sat(strength));
      if(k==9.){
        c+=vec3(1.,.573,.275)*sat(.23+w.z*.394)*floorLight(P.x,P.z,1.1);
        vec2 a=P.xz+vec2(2.87,-1.735),b=P.xz+vec2(3.55,-1.84);
        c*=1.-.639*exp(-8.46*min(dot(a,a),dot(b,b)));
      }
      c+=tunnel*pool*.167*warm*(.52+.47*w.y);
    }
    if(k!=3.&&k!=39.)c+=tint*attr.z;
   }
   float farCity=k==12.||P.z< -75.||abs(P.x)>76.?1.:0.;
   vec3 air=mix(vec3(.047,.087,.115),horizon(-V),smoothstep(1.13,2.64,t));
   air=mix(air,vec3(.187,.242,.276),smoothstep(6.31,7.461,t));
   float h=1.-smoothstep(.0,161.,P.y);
   float density=mix(.00405,mix(.000761,.001531,h),farCity);
   if(t<2.61)density+=.0036*(1.-smoothstep(1.59,2.549,t));
   density+=.009*depot*(1.-farCity);
   if(k==7.)density*=.091;
   if(k==16.||k==18.||k==19.)density=.00189;
   if(k==41.)density=.00387;
   float fog=1.-exp(-density*D);
   c=mix(c,air,fog);
   if(k==12.)c+=vec3(.036,.021,.016)*exp(-D*.00134)*h;
   if(attr.w==11.&&attr.z>0.)c+=tint*.19;
   frag=vec4(max(vec3(0.),c),1.);
 }`,'Midtown')


 const lens=program(quadShader,common+atmosphereSource+wetWeatherSource+`
 in vec2 uv;
 out vec4 frag;
 uniform float wet,blur,fade;
 uniform vec2 centre;
 uniform vec3 lampA,lampB;
 uniform sampler2D film,depthMap;
 uniform vec2 res;
 vec3 flare(vec2 p,vec3 w,float force){
  vec4 v=project(w);
  if(v.w<1.)return vec3(0.);
  vec2 e=(p-.5-.5*v.xy/v.w)*vec2(ar,1.);
  float r=length(e);
  float spread=.00067/(.00074+r*r)+.38*exp(-r*16.)+.653*exp(-abs(e.y)*230.-abs(e.x)*8.);
  float s=(.103+.753*exp(-v.w*.045))*(1.-smoothstep(43.,143.,v.w));
  return vec3(1.,.669,.354)*force*spread*s;
 }
 vec3 trail(vec2 p,float n){
   float d=length(p);
   float theta=atan(p.y,p.x)/tau;
   float j=theta*(968.+421.*n);
   vec2 seed=vec2(floor(j),n);
   float v=hash(seed),f=fract(log(.012+d)*1.79-t*(2.4+5.56*v)+v*7.47);
   float lobe=smoothstep(.687,.941,f)*(1.-smoothstep(.951,1.,f));
   float w=exp(-abs(fract(j)-.54)*6.91);
   vec3 col=mix(vec3(.554,.723,.897),vec3(.996,.712,.521),step(.919,v));
   return col*w*lobe*smoothstep(.807,1.,v)*sat(d*3.143);
 }
 void main(){
   vec2 scaled=vec2(ar,1.),p=(uv-.5)*scaled;
   vec2 u=uv;
   float rain=0.,spec=0.;
   for(int j=0;j<3;j++){
    float n=float(j),scale=15.+n*21.;
    vec2 sheet=p*vec2(scale,scale*.818);
    float a=hash(vec2(floor(sheet.x),n+3.61));
    sheet.y+=t*(.229+a*a*.879)+.138*sin(2.1*t+a*39.);
    vec2 cell=floor(sheet);
    float b=hash(cell+3.*n),u1=fract(b*283.);
    vec2 dif=fract(sheet)-vec2(.231+.538*a,.262+.449*u1);
    dif.x+=sin(dif.y*6.+1.)*.037;
    dif.y*=.951-.426*a;
    float r=length(dif);
    float radius=.069+.154*u1*u1;
    float edge=r/radius;
    float mask=(1.-smoothstep(.686,1.063,edge))*step(.752,b);
    vec2 shape=dif/radius;
    u+=dif*wet*mask*.21/scaled;
    rain+=mask*smoothstep(.123,.941,edge)*.216;
    spec+=mask*(.889*exp(-28.*dot(shape+vec2(.26,.53),shape+vec2(.26,.53)))+.47*exp(-29.*abs(edge-.794)));
   }
   float d=.0405/max(.000001,1.0000115-texture(depthMap,u).x);
   float depthBlur=1.-smoothstep(3.,30.,d);
   vec2 vel=(u-centre)*blur*(.026+.974*depthBlur);
   vec3 c=texture(film,u).rgb;
   float focal=abs(d-camz)/max(.1,d);
   float iris=(.0071+.020*smoothstep(8.31,9.713,t))*smoothstep(7.08,8.60,t);
   float farBlur=.000946*smoothstep(91.,480.,d)*smoothstep(1.1,2.21,t)*(1.-smoothstep(5.57,7.33,t));
   float coc=min(.039,iris*focal+farBlur);
   float lod=max(0.,log2(max(.31,res.y*coc*.529)));
   vec2 q=vec2(1.,0.);
   float j=hash(gl_FragCoord.xy+fract(t)*22.);
   float sum=1.;
   for(int i=0;i<${small?5:9};i++){
     float a=(float(i)+j)/${small?'5.':'9.'};
     q=mat2(-.73737,.67549,-.67549,-.73737)*q;
     vec2 v=u+(a-.472)*vel+q*sqrt(a)*coc/scaled;
     vec3 col=textureLod(film,v,lod).rgb;
     float w=1.+4.72*sq(col.g)*smoothstep(8.,9.6,t);
     sum+=w;c+=col*w;
   }
   c/=sum;
   if(t>1.2&&t<7.2){
     vec3 ray=normalize(fw+rt*(u.x-.5)*2.*ar*zoom+up*(u.y-.5)*zoom*2.);
     float fogLight=boltGlow(t,3.758);
     float rainWind=smoothstep(1.2,2.32,t)*(1.-smoothstep(5.513,7.2,t));
     float Z=min(2540.,d/max(.23,dot(ray,fw)));
     vec3 sun=normalize(vec3(-.61,.274,-1.));
     c=condensate(c,eye,ray,Z,sun,1.01*rainWind,.051,.118,.874*fogLight,j,t*4.4,155.);
     c=streetMist(c,eye,ray,Z,.793*rainWind,.032,.017,fogLight,t*3.7,j,1.);
     float rumble=(.039+.061*pow(sat(ray.x+.13),2.))*rainWind;
     c+=vec3(.411,.628,.998)*rumble*fogLight*smoothstep(4.,100.,Z);
     vec3 riverAir=eye+ray*min(246.,Z*.84);
     float riverMist=plumeNoise(.003*riverAir+vec3(-.033*t,.145,.043));
     float lift=exp(-abs(riverAir.y+11.)*.061)*smoothstep(63.,249.,Z);
     c+=vec3(.096,.129,.163)*lift*rainWind*smoothstep(.31,.855,riverMist);
     if(Z>48.&&t>2.25&&t<4.88)for(int f=0;f<13;f++){
       float k=float(f),u0=hash(vec2(k*4.61,.152)),v0=hash(vec2(k+.419,5.73));
       vec3 pos=vec3(-51.2+22.1*(t-2.6)+26.3*(u0-.5),25.7+6.*sin(t*.81+u0)-9.6*v0,169.+47.*u0-31.*v0);
       vec4 gate=project(pos);
       if(gate.w>5.&&gate.w<d){
         vec2 dx=((uv*2.-1.)-gate.xy/gate.w)*scaled*gate.w*zoom;
         if(abs(dx.x)<.98){
           dx=rot(-.322+.241*cos(t*2.178+k))*dx;
           float wing=sin((t+4.*v0)*(9.641+u0*2.513));
           float wid=abs(dx.x);
           float line=abs(dx.y-(.7*wid-wid*wid*1.14)*.47-.52*wing*wid);
           float a0=1.-smoothstep(.06,.106+gate.w*.0014,line+.104*wid);
           c=mix(c,mix(vec3(.071,.081,.086),vec3(.642,.682,.685),u0),a0*.823*smoothstep(5.,22.,gate.w)*(1.-smoothstep(.59,.79,wid))*smoothstep(2.25,2.71,t));
         }
       }
     }
   }
   vec2 flow=(uv-centre)*scaled+vec2(.026,-.048);
   c+=wet*(trail(flow,1.)+trail(flow,2.))*.207;
   c+=flare(uv,lampA,.849)+flare(uv,lampB,.849);
   c+=vec3(1.,.847,.681)*.204*exp(-sq((t-2.37)*4.7));
   if(t>7.13){
    vec2 edge=p-vec2(-.47,.231);
    c+=warm*.138*exp(-dot(edge,edge)*8.86)*smoothstep(7.13,7.646,t);
   }
   c=mix(c,c*.53+vec3(.013,.037,.059),sat(rain*wet));
   c+=vec3(.81,.892,1.)*spec*wet*(.156+.512*c.g);
   float alpha=1.;
   if(t>=7.08){
    vec3 dir=fw+rt*p.x*zoom*2.+up*p.y*zoom*2.;
    vec2 front=(eye+dir*(.092-eye.z)/dir.z).xy-vec2(-3.42,4.335);
    vec2 rear=(eye+dir*(-.295-eye.z)/dir.z).xy-vec2(-3.42,4.335);
    vec2 u1=rear-front;
    float f=clamp(-dot(front,u1)/max(.00001,dot(u1,u1)),0.,1.);
    float dist=length(mix(front,rear,f))-1.035;
    float bar=max(abs(abs(front.x)-.154)-.048,abs(front.y-1.27)-.25);
    float shim=max(abs(front.x)-.405,abs(front.y-1.51)-.058);
    float trim=min(dist,min(bar,shim));
    float stepSize=max(.003,.68*fwidth(trim));
    float Z=.0405/max(.000001,1.0000115-texture(depthMap,uv).r);
    float faceD=(.092-eye.z)/dir.z;
    float admitted=smoothstep(-.116,-.019,Z-faceD);
    float macro=(1.-smoothstep(-stepSize,stepSize,trim))*admitted*smoothstep(7.08,8.404,t);
    alpha=(1.-macro)*(1.-fade);
   }
   frag=vec4(c,alpha);
 }`,'Windshield')
 const path=z=>-52*sm(181,495,z)+9*sm(46,219,z)
 const slope=z=>4*(1-sm(214,336,z))*sm(54,200,z)
 // Time, camera distance from the clock, signed velocity, eye height above
 // the line, pitch and vertical field of view. C1 joins avoid camera kicks.
 const stops=[
  [0,512,-46.5,.962,-.071,.436],
  [1,462,-55,1.074,-.023,.413],
  [2.32,378,-73,1.93,.079,.439],
  [3.8,260,-91,3.08,.228,.52],
  [5.51,121,-69,2.79,.221,.539],
  [6.93,57,-36,1.797,.088,.441],
  [7.7,31.6,-26,2.186,.072,.429],
  [8.6,14.4,-14,2.93,.113,.396],
  [9.3,6.96,-7.1,3.458,.166,.376],
  [9.87,3.62,-3.2,3.701,.19,.369],
  [10,3.385,-.267,3.71963,.2,.369]
 ]
 function shot(t,ar){
   let i=1;while(i<stops.length-1&&stops[i][0]<t)i++
   let a=stops[i-1],b=stops[i],s=b[0]-a[0],u=t<0?t/s:sat((t-a[0])/s),v=1-u
   let z=mix(a[1],b[1],smooth(u))+s*u*v*(v*a[2]-u*b[2])
   function ease(j){
    const l=stops[max(0,i-2)],r=stops[min(i+1,stops.length-1)]
    let m0=(b[j]-l[j])/(b[0]-l[0]),m1=(r[j]-a[j])/(r[0]-a[0])
    return mix(a[j],b[j],smooth(u))+s*u*v*(v*m0-u*m1)
   }
   let bank=.023*sin(t*1.33)*(1.-sm(5.9,7.72,t))
   let blend=sm(5.86,8.86,t)
   let platform=sm(6.625,9.76,t)
   let x=path(z)+mix(.129*sin(.53*t),CX+.645844,platform)
   let y=slope(z)+ease(3)
   let eye=[x,y,z]
   let target=[x+path(z-24)-path(z),y+ease(4)*24,z-24]
   let aim=lerpVec(target,[CX-.041024,CY+.062945,.043],blend)
   let fw=norm(sub(aim,eye)),X=norm(cross(fw,[0,1,0])),Y=cross(X,fw)
   let rt=add(mul(X,cos(bank)),mul(Y,sin(bank))),up=cross(rt,fw)
   let zoom=ease(5)*max(1,mix(.873,.999,sm(5.28,8.11,t))/ar)
   let train=120.+22*(t-5.48)
   let lamp=s=>[path(train)+4.38+s*1.046,1.48+slope(train),train+.01]
   let ahead=sub([path(z-41.),slope(z-41.)+1.7,z-41.],eye)
   let centre=[.5+.5*dot(ahead,rt)/dot(ahead,fw)/zoom/ar,.5+.5*dot(ahead,up)/dot(ahead,fw)/zoom]
   let wet=(.71+.374*sm(1.89,2.45,t))*(1-sm(6.893,8.814,t))
   let blur=(.107+.056*sm(1.37,3.434,t))*(1-sm(5.119,8.991,t))
   let phase=t<2.35?0:t<7.29?1:2
   return {eye,fw,rt,up,zoom,ar,t,train,aim,bank,camz:z,mirror:0,res:[W,H],centre,lampA:lamp(-1),lampB:lamp(1),phase,plane:[-.166,-15.6,1.1][phase],wet,blur,fade:sm(8.918,9.932,t)}
 }


 let target=null
 return(t,ar,grade)=>{
   if(!target||target.w!==W||target.h!==H){
    if(target)target.free()
    target=fb(W,H);target.w=W;target.h=H
   }
   const u=shot(t,ar)
   gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true)
   function pass(flip){
    let data={...u,mirror:flip}
    gl.clearColor(.064,.113,.167,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.DEPTH_TEST)
    sky(data,{storm:maps.storm,vapor:maps.vapor,skyMap:maps.skyMap,concrete:maps.concrete});full()
    gl.enable(gl.DEPTH_TEST)
    render({...data,mode:0,origin:0,gap:0,res:flip?[round(W*.62),round(H*.62)]:[W,H]},{...maps,reflection:flip?maps.metal:ref.t})
    function draw(m,mode=0,origin=0,gap=0,n=1){
     render({mode,origin,gap})
     m(n)
    }
    let z=u.camz,p=u.phase,D=z-u.train
    let room=!flip||p===2
    let skyline=t<9.9&&(!flip||p!==2)
    let first=max(0,floor((36-z)/8))
    let count=12-first
    if(!flip){
     let end=Math.floor(z/12)*12
     let count=small?7:10
     draw(road,1,end,-12,count)
     draw(farRoad,1,end-count*12,-12,31)
     if(z>47.)draw(poles,1,48,24,20)
    }
    if(z>mouth&&(!flip||p===0))draw(tube,1,mouth,12,Math.ceil((z-mouth)/12))
    // The portal is visible long before the camera exits the tunnel.
    if(z>281.4)draw(truss,1,282,18,3)
    if(D> -116&&!flip){
     if(D>-18)draw(train,2,u.train)
     if(D<516){
       draw(cars,2,u.train-17.96,-17.96,5)
       draw(people,4,0,0,48)
     }
    }
    if(room){
     draw(bracket)
     draw(depotEnd)
     draw(platformMesh,0,36-first*8,-8,count)
     if(!flip)draw(station,0,36-first*8,-8,count)
     if(t>4.29){
       let start=max(0,floor((37-z)/2.391)*6)
       let n=flip?small?38:53:t<6.1?41:t<7.16?small?83:131:(small?141:187)-start
       draw(people,3,start,0,n)
       draw(pair,7)
     }
    }
    if(skyline){
     draw(landmarks)
     draw(city)
     {
      draw(wharf)
      draw(taxi,6,0,0,44)
     }
     draw(ferries,5)
     if(!flip){
      draw(pier,1,44,24,14)
      draw(river)
     }
    }
    if(room&&t>4.23){
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
     gl.depthMask(false)
     draw(haze,0,36-first*8,-8,count)
     gl.disable(gl.BLEND);gl.depthMask(true)
    }
   }
   ref.bind();pass(1);gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
   target.bind();pass(0);gl.disable(gl.DEPTH_TEST)
   if(t>=7.08){
    if(!shots.clock)shots.clock=buildShot('clock')
    const relative=p=>mul(sub(p,[CX,CY,0]),1000)
    shots.clock(0,ar,{eye:relative(u.eye),aim:relative(u.aim),zoom:u.zoom,bank:u.bank})
   }
   scene.bind()
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,target.t)
   if(t>7.11){
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   }else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   if(t>=7.08){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
   lens(u,{vapor:maps.vapor,film:target.t,depthMap:target.d});full()
   gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
   if(grade)grade.halation=.248+.109*(1.-sm(7.55,9.79,t))
 }
}
