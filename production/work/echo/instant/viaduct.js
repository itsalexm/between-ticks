// Steel over the East River. X is distance along the railway, Y is height
// above the water and Z is offset from the single track. The rotation to
// the river, and the changing gravity field, both happen after assembly.
function makeViaduct(common){
 const R=rng(209771),span=96,origin=18,sides=[-1,1],cars=8
 const steel=0x697579,lead=0x414b52,black=0x1a2029,pale=0xa7afb2
 const rust=0x865542,brass=0xba8e60,granite=0x827f7c
 const sodium=0xffaf56,bulb=0xffdfac,red=0xff2612
 const sinter=[steel,.71,.358],flange=[lead,.677,.373],soot=[black,.4,.47]
 const gild=[brass,.831,.29],stone=[granite,.123,.756,0,1]
 let g=geom(),filaments=[],sparkles=[],triangles=[],glints=[]
 // Four sides plus the ends of an arbitrarily oriented rectangular member.
 function beam(a,b,w,d,style=sinter){
   const u=norm(sub(b,a)),v=norm(cross(abs(u[2])>.938?[0,1,0]:[0,0,1],u))
   const h=mul(v,w*.5),j=mul(cross(u,v),d*.5)
   const p=t=>[add(add(t,h),j),add(sub(t,h),j),sub(sub(t,h),j),sub(add(t,h),j)]
   const A=p(a),B=p(b)
   for(let k=0;k<4;k++){
     const m=(k+1)%4
     g.quad(A[k],A[m],B[m],B[k],...style)
   }
   g.quad(A[3],A[2],A[1],A[0],...style)
   g.quad(...B,...style)
 }
 function girder(a,b,width,depth){
   // Narrow web, separately riveted upper and lower flanges.
   let h=mul(norm(cross([0,0,1],sub(b,a))),width*.466)
   beam(a,b,width,.103,flange)
   beam(add(a,h),add(b,h),.07,depth,sinter)
   beam(sub(a,h),sub(b,h),.081,depth,sinter)
 }
 function block(x,y,z,w,h,d,mat=sinter){g.box(x,y,z,w,h,d,...mat)}
 function wire(a,b,width=.041,c=steel,k=.68){
   // Independent, analytically antialiased strands. The two endpoints can
   // have very different projected widths as the bridge peels away.
   let index=filaments.length/13
   const rgb=hex(c)
   for(let i of [0,1])for(let s of sides)filaments.push(...a,...b,...rgb,i,s,width*.5,k)
   triangles.push(index,index+1,index+2,index+2,index+1,index+3)
 }
 function lamp(x,y,z,c,r,power,kind=0){
   const n=sparkles.length/10
   let rgb=hex(c)
   for(let i of sides)for(let j of sides)sparkles.push(x,y,z,...rgb,i,j,r,kind+power*.1)
   glints.push(n,n+1,n+2,n+2,n+1,n+3)
 }
 function finish(){
   let item={surface:g.finish(),
     cables:filaments.length?mesh(filaments,[3,3,3,4],triangles):null,
     halos:sparkles.length?mesh(sparkles,[3,3,4],glints):null}
   g=geom();filaments=[];sparkles=[];triangles=[];glints=[]
   return item
 }
 function course(cx,cz,y0,y1,x0,z0,x1,z1,style=stone){
   const ring=(x,y,z)=>[[cx+x,y,cz+z],[cx-x,y,cz+z],[cx-x,y,cz-z],[cx+x,y,cz-z]]
   let a=ring(x0,y0,z0),b=ring(x1,y1,z1)
   for(let j=0;j<4;j++)g.quad(a[j],b[j],b[(j+1)%4],a[(j+1)%4],...style)
   g.quad(b[3],b[2],b[1],b[0],...style)
 }
 // Granite cutwaters, banded plinths, battered piers and steel rocker bearings.
 function pier(x){
   course(x,0,-2.2,.94,3.41,8.2,3.22,7.9)
   course(x,0,.94,1.44,3.37,8.05,3.37,8.05)
   course(x,0,1.44,1.72,3.37,8.05,2.746,7.33)
   course(x,0,1.72,6.34,2.746,7.33,2.16,6.78)
   course(x,0,6.34,6.79,2.35,6.95,2.68,7.174)
   course(x,0,6.79,6.99,2.68,7.174,2.68,7.174)
   course(x,0,6.99,7.34,2.5,7.03,2.5,7.03)
   // Staggered dressed stones form the face of the battered cutwater.
   // The bottom row actually extends through the water plane.
   for(let k=0;k<3;k++){
     let y=.158+.551*k,b=y-.282,h=y+.251
     const joints=k%2?[0,.215,.459,.708,.929,1]:[0,.106,.318,.522,.797,1]
     const z=v=>8.054-.099*v
     for(let j=0;j<joints.length-1;j++){
       let l=x-3.315+6.63*joints[j]+.014,r=x-3.315+6.63*joints[j+1]-.013
       let recess=.074+.03*sin(5*j+7*k)
       let face=v=>z(v)+recess+(k===2 ? .166 : 0)
       let c=[j%2?0x858179:0x687376,.313,.354,0,1]
       for(let s of sides){
         let A=[l,b,s*face(b)],B=[r,b,s*face(b)],C=[r,h,s*face(h)],D=[l,h,s*face(h)]
         g.quad(A,B,C,D,...c)
         g.quad(D,C,[r,h+.051,s*(face(h)-.045)],[l,h+.051,s*(face(h)-.045)],...c)
         for(let side of [l,r])g.quad([side,b,s*face(b)],[side,h,s*face(h)],[side,h,s*(face(h)-.25)],[side,b,s*(face(b)-.25)],...c)
       }
     }
   }
   for(let s of sides){
     let z=4.483*s
     course(x,z,7.34,13.37,2.18,2.16,1.782,1.776)
     course(x,z,13.37,13.77,1.97,1.964,2.147,2.11)
     course(x,z,13.77,14.12,2.194,2.183,2.194,2.183)
     block(x,14.224,z,3.17,.212,2.35,flange)
     for(let t of sides){
       block(x+1.36*t,14.51,z,.362,.748,1.74)
       block(x+1.36*t,14.82,z,.92,.136,1.94,flange)
       block(x+t*2.46,5.424,z,.166,2.847,.229,[rust])
       beam([x+t*1.9,4.03,z],[x+t*4.32,6.38,z],.346,.4)
     }
     // Boxed navigation markers face shipping from both directions.
     block(x,6.319,7.09*s,.84,1.386,.523,soot)
     block(x,6.932,7.174*s,1.013,.139,.737)
     block(x,6.361,7.372*s,.244,.446,.076,[red,.4,.39,1.36,5])
     lamp(x,6.361,7.477*s,red,2.77,.747)
   }
   for(let z of [-2.18,2.18]){
     block(x,12.964,z,3.286,.517,.377)
     beam([x,10.744,z],[x,13.142,.08*Math.sign(z)],.279,.426)
   }
 }
 // Each bearing supports a tall openwork portal. Cross lacing continues
 // through the iron lanterns at the upper cable saddles.
 function portal(x){
   for(let s of sides){
     const Z=y=>s*(4.438-.0166*(y-15))
     const half=y=>1.87-.0452*(y-15)
     const P=(j,y)=>[x+j*half(y),y,Z(y)]
     for(let j of sides){
       let a=P(j,14.1),b=P(j,33.345)
       beam(a,b,.336,.907)
       for(let k of sides){
         let offset=[k*.193,0,0]
         beam(add(a,offset),add(b,offset),.072,1.059)
       }
       let p=P(j,32.61)
       block(...p,.625,1.022,1.1,flange)
       block(p[0],33.016,p[2],.793,.22,1.243,gild)
       course(p[0],p[2],33.114,33.923,.303,.317,.206,.225,sinter)
       block(p[0],33.926,p[2],.463,.093,.488,gild)
     }
     for(let n=0;n<7;n++){
       const y=15.1+n*2.484,h=y+2.484
       beam(P(-1,y),P(1,y),.233,.522,flange)
       for(let j of sides){
         let dz=[0,0,.255*j]
         beam(add(P(j,y),dz),add(P(-j,h),dz),.179,.214)
         let p=P(j,h)
         block(...p,.612,.418,1.15,flange)
         for(let k of sides){
           wire(add(P(j,y),[.155,0,.466*k]),add(P(j,h),[-.147,0,.466*k]),.06,pale)
         }
       }
     }
     let z=Z(33)
     block(x,32.838,z,3.083,.382,1.58)
     block(x,33.229,z,1.524,.659,1.835,flange)
     course(x,z,33.536,34.289,.79,.89,.348,.512,sinter)
     block(x,34.318,z,.892,.147,1.134,gild)
     block(x,34.625,z,.61,.539,.775,[bulb,.237,.23,.687,5])
     for(let j of sides)for(let k of sides)block(x+.287*j,34.632,z+k*.373,.076,.645,.079,soot)
     block(x,34.944,z,.94,.096,1.178,sinter)
     course(x,z,34.98,35.56,.461,.586,.079,.103,flange)
     g.pipe([x,35.53,z],[x,36.369,z],.068,brass,.71,.26,0,6)
     block(x,36.38,z,.17,.279,.17,[red,.21,.19,2.2,5])
     lamp(x,36.38,z+.19,red,1.89,.821,1)
     lamp(x,34.651,z+.427,sodium,2.67,.582)
     // Maintenance walk and handline along the outer bearing.
     let y=26.12,L=Z(y)
     block(x,y,L,4.612,.168,2.36,sinter)
     for(let j of sides){
       let end=x+2.141*j
       beam([x+1.038*j,y-1.397,L],[end,y,L],.124,.13)
       wire([end,y,L+s*1.13],[end,y+.977,L+s*1.13],.062)
     }
     for(let h of [.533,.951])wire([x-2.163,y+h,L+s*1.13],[x+2.163,y+h,L+s*1.13],.047)
   }
   // Open arch and two latticed transverse girders clear the contact line.
   for(let j of sides){
     let dx=x+1.035*j
     for(let y of [26.02,27.198,31.503,32.771])block(dx,y,0,.304,.17,8.417)
     for(let k=0;k<12;k++){
       const h=k%2, z=-4.085+k*.681
       for(let y of [26.01,31.529])beam([dx,y+1.191*h,z],[dx,y+1.191*(1-h),z+.681],.112,.126)
     }
     let p=[dx,23.46,-4.17]
     for(let n=1;n<=14;n++){
       const a=n*PI/14,q=[dx,23.46+2.471*sin(a),-4.17*cos(a)]
       beam(p,q,.212,.237)
       if(n%2===1)beam(q,[dx,26.01,q[2]],.093,.121)
       p=q
     }
   }
 }
 // Shallow deck arch. The middle bay has almost no steel below the
 // running rails, leaving an unbroken sliver of water and skyline.
 function deck(){
   const y=x=>14.455-7.361*pow(abs(x)/48,2.491)
   const arch=(x,z)=>[x,y(x),z]
   for(let j=0;j<24;j++){
     let x=-48+4*j,e=x+4
     block(x+2,16.081,0,4,.39,7.228,soot)
     block(x,15.538,0,.29,.394,8.54)
     block(x,15.72,0,.137,.652,8.196,flange)
     for(let s of sides){
       const z=s*3.442
       girder(arch(x,z),arch(e,z),.445,.482)
       girder([x,15.667,z],[e,15.667,z],.857,.522)
       for(let h of [15.171,15.374,16.328]){
         let d=[0,h,s*3.802]
         wire(add([x,0,0],d),add([e,0,0],d),h<16 ? .129 : .075,lead)
       }
       block(x,(y(x)+15.56)/2,z,.241,15.672-y(x),.339)
       if(abs(x+2)>6){
         let a=arch(j%2?x:e,z),b=[j%2?e:x,15.416,z]
         beam(a,b,.206,.154,flange)
         if(abs(x+2)>21){
           let c=[b[0],y(b[0]),z+.18*s],d=[a[0],15.46,z+.18*s]
           beam(c,d,.109,.113,flange)
           wire(add(a,[.137,0,.082*s]),add(b,[.137,0,.082*s]),.067,pale)
         }
       }
       block(x,15.412,z,.651,.73,.484,flange)
       block(x,y(x)+.132,z,.581,.523,.526,sinter)
       if(!(j%2))beam([x,y(x),z],[e,15.26,-z],.126,.111,flange)
       // Catwalk rail, loose power lines, cable trays, stay brackets.
       block(x+2,16.396,s*3.57,4,.135,.971)
       for(let n=0;n<2;n++){
         const X=x+n*2
         wire([X,16.391,s*3.971],[X,17.508,s*3.971],.069)
         wire([X,16.911,s*3.971],[X+2,16.911,s*3.971],.037)
         wire([X,17.485,s*3.971],[X+2,17.485,s*3.971],.052)
       }
       let rail=s*.854
       block(x+2,16.718,rail,4,.246,.14,flange)
       block(x+2,16.946,rail,4,.108,.19,[pale,.861,.132,0,3])
       block(x+2,16.614,s*1.735,4,.201,.169,soot)
       beam([x,15.719,3.21*s],[x,16.343,4.071*s],.102,.131)
     }
     for(let m=0;m<6;m++)block(x+m*.66667+.333,16.44,.0,.261,.339,3.331,[0x574138,.14,.783,0,4])
     if(j%2===0){
       let q=a=>[a,14.958-.389*sin((a-x)*PI/8),3.791]
       for(let i=0;i<8;i++)wire(q(x+i),q(x+i+1),.073,black)
       block(x,14.885,3.621,.19,.67,.43,flange)
     }
   }
 }
 function rig(){
   // Twin locked-coil strands run over each saddle.
   for(let s of sides){
     const cable=(x,k=0)=>[x,23.375+9.991*(x/48)**2+k*.291,s*(4.006+.13*(x/48)**2)]
     for(let j=0;j<48;j++){
       let x=-48+2*j
       wire(cable(x),cable(x+2),.243,steel,.87)
       wire(cable(x,1),cable(x+2,1),.109,pale,.961)
       if(j%3===0&&j){
         const [a,v,w]=cable(x)
         block(a,v+.076,w,.256,.529,.278,flange)
         block(a,v-.222,w,.391,.113,.319,[rust])
         for(let k of sides)wire([a+.063*k,v,w],[a+.103*k,16.366,s*3.928],.083,lead,.637)
         block(a,16.213,3.961*s,.393,.667,.248,sinter)
       }
     }
     // Short stays between each tower and the outer suspenders.
     for(let x of sides)for(let k=0;k<2;k++){
       let a=[x*(46.92-k*.26),28.67-4.41*k,4.138*s]
       let b=[x*(30+6*k),16.023,s*3.741]
       wire(a,b,.124,lead)
       wire(add(a,[.211*x,0,0]),add(b,[.211*x,0,0]),.072)
       beam(a,lerpVec(a,b,.114),.251,.28)
       beam(b,lerpVec(b,a,.078),.272,.316)
     }
   }
   for(let j=0;j<4;j++){
     let x=-48+24*j,wobble=j%2 ? .246 : -.246
     const contact=t=>[x+24*t,22.303,wobble*(1-2*t)]
     const stay=t=>add(contact(t),[0,.189+.811*(2*t-1)**2,0])
     for(let k=0;k<8;k++){
       wire(stay(k/8),stay((k+1)/8),.043)
       wire(contact(k/8),contact((k+1)/8),.052)
       wire(contact(k/8),stay(k/8),.024)
     }
     if(j){
       // Cantilever bars sit on the far side of the carriage.
       block(x,20.047,-3.04,.173,7.894,.234,flange)
       block(x,16.885,-3.04,.494,1.291,.521)
       block(x,23.802,-3.04,.304,.28,.349,sinter)
       beam([x,23.548,-3.121],[x,23.396,.517],.101,.134)
       beam([x,21.508,-3.04],[x,23.412,-.618],.119,.157)
       wire([x,22.331,wobble], [x,23.5,wobble],.065)
       wire([x,22.77,-3.041], [x,22.318,wobble],.051)
       for(let m=0;m<5;m++)block(x,23.528,-2.47+m*.108,.316,.266,.071,[granite,.45,.23])
     }
   }
   // Cast gooseneck maintenance lamps.
   for(let j=0;j<4;j++){
     let x=-36+24*j,s=j%2===1?-1:1,z=3.712*s,y=21.637
     block(x,16.602,z,.376,.509,.366,flange)
     g.pipe([x,16.617,z],[x,y-.611,z],.076,steel,.64,.24,0,6)
     g.pipe([x,16.617,z],[x,17.637,z],.129,lead,.67,.39,0,6)
     let bend=a=>[x+.555*(1-cos(a)),y-.616+.555*sin(a),z]
     for(let n=0;n<8;n++)wire(bend(n*PI/8),bend((n+1)*PI/8),.099)
     const X=x+1.11
     course(X,z,y-.816,y-.572,.32,.347,.084,.077,flange)
     block(X,y-.821,z,.732,.06,.77)
     block(X,y-.894,z,.393,.133,.389,[bulb,.2,.281,1.78,5])
     lamp(X,y-.984,z+.128,sodium,3.42,.823,0)
     lamp(X,y-.991,z+.122,bulb,.872,.842,0)
     if(s>0){
       block(x,15.063,3.58,.482,.251,.431)
       block(x,14.914,3.58,.274,.159,.226,[sodium,.2,.33,.87,5])
       lamp(x,14.786,3.771,sodium,1.994,.496)
     }
   }
   let x=-27.76,z=3.052
   block(x,18.328,z,.165,3.662,.161,flange)
   block(x,19.653,z,.392,1.547,.559,soot)
   block(x+.239,19.692,z,.19,1.169,.387,flange)
   for(let i=0;i<3;i++){
     block(x-.186,20.112-i*.454,z,.471,.121,.541,sinter)
     block(x-.204,19.931-i*.454,z,.198,.215,.291,[i?lead:red,.35,.31,i?0:1.72,5])
   }
   lamp(x-.32,19.936,z+.161,red,1.79,.804)
   block(x,18.204,z+.319,1.13,.097,1.413,flange)
   for(let s of sides)wire([x+.333*s,16.436,z+.913],[x+.333*s,18.33,z+.913],.064)
   for(let i=0;i<6;i++)wire([x-.329,16.612+.287*i,z+.913],[x+.329,16.612+.287*i,z+.913],.055)
 }
 deck();pier(-48);portal(-48);rig()
 const ironwork=finish()
 // The same pressed-steel car bodies as the train in the clock. A few
 // passengers stand by the doors, others sit or hold a strap overhead.
 function occupants(first){
   let id=0
   for(let bay=0;bay<9;bay++){
     if(!bay&&first)continue
     const door=bay%2===1,count=door?1:2
     for(let seated=0;seated<count;seated++){
       const sit=!door&&R()<.64
       let d=door?2.803+4.024*((bay-1)/2)+(R()<.5?-.347:.347):
         (bay===0?1.102:bay===8?16.66:4.815+4.024*(bay/2-1))+(seated?-.456:.424)
       const z=-d,x=-(sit ? .617 : .818)-R()*.258
       const crown=(sit?2.378:2.805)+(R()-.33)*.177
       const side=R()<.5?-1:1
       const wool=[0x312936,0x3a4a52,0x181821,0x3d2a28,0x3e3834,0x2e333b][floor(R()*6)]
       const scarf=R()<.5?0x724b36:0x42443e
       let who=id++,coat=[wool,who,d,0,8],skin=[0x986a51,who,d,0,8],hair=[black,who,d,0,8]
       function profile(X,Y,Z,rows){
         let last
         for(let [v,a,b,t,m] of rows){
           const ring=Array.from({length:8},(_,i)=>[X+a*cos(i*PI/4),Y+v,Z+t*side+b*sin(i*PI/4)])
           if(last)for(let j=0;j<8;j++)g.quad(last[j],ring[j],ring[(j+1)%8],last[(j+1)%8],...m)
           last=ring
         }
       }
       let neck=crown-.251
       profile(x,neck,z,[[-.934,.151,.221,0],[-.58,.147,.203,0,coat],[-.22,.157,.22,.027,coat],
        [-.086,.168,.234,.035,coat],[-.028,.111,.154,.053,coat],[.037,.089,.116,.057,[scarf,who,d,0,8]]])
       profile(x,neck,z,[[-.033,.086,.083,.064],[.037,.067,.086,.092,skin],[.122,.099,.119,.067,skin],
         [.185,.117,.12,.049,hair],[.231,.091,.102,.043,hair],[.257,.025,.039,.038,hair]])
       if(R()<.444)profile(x,neck,z,[[.143,.118,.12,.055],[.163,.134,.132,.057,hair],
         [.191,.131,.132,.054,hair],[.261,.088,.101,.057,hair],[.318,.014,.039,.019,hair]])
       if(!sit&&R()<.721){
         const elbow=[x-.127,neck+.039,z+.304*side]
         beam([x-.09,neck-.19,z+.154*side],elbow,.106,.113,coat)
         beam(elbow,[x-.114,2.907,z+.333*side],.084,.091,coat)
         block(x-.112,2.953,z+.333*side,.067,.104,.092,skin)
       }else{
         const elbow=[x-.074,neck-.435,z+.177*side]
         beam([x-.065,neck-.128,z+.192*side],elbow,.134,.139,coat)
         beam(elbow,[x-.162,neck-.249,z+.278*side],.104,.094,coat)
       }
     }
   }
 }
 function stock(first){
   g.sign=(x,y,z,w,h,k)=>{
     if(k==='service')block(x,y,z,w*.52,.049,.008,[sodium,.51,.256,1.34])
     else g.disc(x,y,z,.136,lead)
   }
   buildTrainCar(g,first)
   occupants(first)
   if(first){
     for(let s of sides){
       lamp(s*1.046,1.48,.106,bulb,2.599,1.384,2)
       lamp(s*1.371,1.508,-.016,bulb,.729,.686,2)
     }
     // A momentary shoe contact at the expansion gap, then the much
     // cooler flash high up where the collector passes an insulator.
     lamp(-1.613,.46,-2.59,0xffad5a,1.48,.89,3)
     lamp(.0,4.939,-11.331,0xacd9ff,1.443,.91,4)
   }
   // Ventilator cowls and sprung diamond pantograph. The contact bar
   // runs immediately under the staggered span wire at 22.303 m.
   for(let s of sides){
     block(.411*s,4.011,-11.22,.157,.136,1.39,soot)
     for(let k of sides){
       let a=[.374*s,4.075,-11.331],b=[.374*s,4.507,-11.331+k*.779]
       beam(a,b,.061,.043,flange)
       beam(b,[.353*s,4.865,-11.331],.044,.046,flange)
     }
   }
   block(0,4.899,-11.331,1.28,.036,.113)
   for(let j=0;j<2;j++){
     block(0,3.974,-4.4-9.8*j,1.211,.143,1.944)
     for(let l=0;l<6;l++)block(0,4.053,-5.151-9.8*j+.271*l,1.046,.046,.193,soot)
   }
   return finish()
 }
 const cab=stock(true),carriage=stock(false)
 // Light in the spray ahead of the driver. This is drawn in real metres
 // so the steel ribs can break the light from the leading lamp.
 for(let j=0;j<12;j++){
   let x=-1.039,z=j*1.25+.064,d=z+1.25
   g.quad([x,-.25,z],[x,-.25,d],[x,3.57,d],[x,3.57,z],bulb)
 }
 const headlight=g.finish()
 const space=common+`
 uniform float part,firstSpan,deckPixels;
 const vec3 eastBound=vec3(.990341747,0.,.138647845);
 const vec3 across=vec3(-.138647845,0.,.990341747);
 const vec3 highSun=vec3(1.,.684,.431),coldSteel=vec3(.481,.674,.848);
 const float carLength=17.923,railScale=1.07813,halfSpan=48.,stride=96.;
 float nose(){return 19.1853*(seconds-195.24);}
 float contact(){
   float t=(seconds-196.343)*19.;
   return exp(-t*t)+.43*exp(-4.1*(t-1.7)*(t-1.7));
 }
 float arc(){
   float t=(seconds-195.568)*21.;
   return exp(-t*t)+.377*exp(-2.9*(t-.971)*(t-.971));
 }
 vec3 trackFrame(vec3 p){return p.x*eastBound+vec3(0.,p.y,0.)+across*p.z;}
 float rv(float x){return fract(sin(x*32.77+19.19)*4737.537);}
 vec3 observer(){return vec3(eye.x,eye.y*(1.-2.*isMirror),eye.z);}
 vec3 positionOnDeck(vec3 a,float id){
   if(part<.5)return a+vec3(18.+(id+firstSpan)*stride,0.,0.);
   bool tail=part>2.5;
   float car=part==1.?0.:tail?7.:id+1.;
   float right=tail?-1.:1.;
   float travel=nose()-railScale*(carLength*car+(tail?17.65:0.));
   vec3 p=railScale*vec3(a.z*right,a.y,-a.x*right);
   float rocking=.008*sin(seconds*16.333+.24*travel)+.007*sin(.842*travel+.36*a.z);
   p.z+=rocking*p.y;
   p.y+=.0094*smoothstep(.6,2.3,p.y)*sin(travel*.575+.13*p.x);
   return p+vec3(travel,17.,0.);
 }
 `
 const surface=program(space+`
 layout(location=0)in vec3 vertex;
 layout(location=1)in vec3 normal;
 layout(location=2)in vec3 pigment;
 layout(location=3)in vec4 finish;
 out vec3 P,N,C,A,J;
 flat out vec4 M;
 flat out float vehicle;
 void main(){
   float id=float(gl_InstanceID);
   vec3 a=vertex;
   if(finish.w==8.){
     float seed=rv(id*16.934+finish.x+part*73.);
     if(seed<.239){gl_Position=vec4(0.,0.,2.,1.);return;}
     a.z+=.207*(seed-.5)+.046*(a.y-1.3)*sin(seconds*2.37+seed*6.28);
     a.y+=.19*(fract(91.*seed)-.5);
     a.x+=.066*cos(a.y*1.64+.82+4.3*seed);
   }
   A=a;
   C=pigment;
   M=finish;
   vec3 n=normal;
   if(part>.5)n=part<2.5?vec3(normal.z,normal.y,-normal.x):vec3(-normal.z,normal.y,normal.x);
   N=trackFrame(n);
   J=positionOnDeck(a,id);
   P=trackFrame(J);
   vehicle=part==1.?0.:part==3.?7.:id+1.;
   vec3 bent=tide(P);
   if(part==.0)bent=mix(P,bent,smoothstep(.04,5.72,P.y));
   gl_Position=projectWorld(bent);
 }`,space+`
 uniform sampler2D rolled,granite;
 in vec3 P,N,C,A,J;
 flat in vec4 M;
 flat in float vehicle;
 out vec4 frag;
 float sqrV(float x){return x*x;}
 float bellV(float x){return exp(-x*x);}
 float periodic(float x,float s){return mod(x+.5*s,s)-.5*s;}
 float paintLine(float x,float w,float aa){return 1.-smoothstep(max(.0,w-aa),w+aa,abs(x));}
 void main(){
   vec3 v=normalize(observer()-P);
   vec3 n=normalize(N);
   if(dot(n,v)<.0)n=-n;
   vec3 h=reflect(-v,n);
   float glancing=1.-clamp(dot(n,v),.0,1.);
   float lambert=max(.0,dot(n,source));
   float sunDot=max(.0,dot(h,source));
   float spec=pow(sunDot,22.+114.*(1.-min(M.y,1.)));
   float kind=M.w;
   float range=length(eye-P);
   float fade=smoothstep(198.24,199.6,seconds);
   vec3 c;
   // The overcast sky runs as a thin reflection over the edge of the
   // steel. The water throws cold, broken fill up into the soffit.
   float key=lambert*.143+.35*spec+.067*pow(sunDot,7.);
   float blue=.064*(.43+.57*abs(n.y))+.134*bellV((h.y-.031)*9.);
   float wet=.047*pow(glancing,2.7);
   float lampSpan=periodic(J.x+16.89,24.);
   float pool=exp(-abs(lampSpan)*.714);
   float along=J.x-nose();
   float frontLight=exp(-abs(along)*.23)*smoothstep(-1.,.76,along);
   float beneath=smoothstep(-156.,-148.,along)*(1.-smoothstep(-1.,.5,along));
   float rhythm=.57+.43*cos(1.42*along+sin(.84*along));
   float shaft=abs(dot(h,normalize(vec3(.531,.249,.814))));
   if(part<.5){
     if(isMirror>.5&&J.y<.0)discard;
     vec2 uv=vec2(dot(J,vec3(.61,.074,-.544)),dot(J,vec3(.082,.625,.481)));
     vec3 brushed=texture(rolled,uv).rgb;
     float streak=texture(rolled,uv*vec2(.71,.153)).g;
     float dirt=.741+.427*brushed.b;
     float sweep=pow(shaft,88.)*(.341+.659*streak);
     float ao=.58+.42*smoothstep(.11,2.346,abs(J.y-15.84));
     float shade=1.-.61*beneath*exp(-abs(J.y-16.22)*.685);
     c=vec3(.013,.02,.028)+C*(coldSteel*(blue+wet)+highSun*key)*dirt*ao*shade;
     c+=vec3(.232,.116,.061)*max(.0,.41-streak)*ao*C;
     c+=highSun*C*pow(glancing,4.)*.046;
     c+=coldSteel*.115*sweep*max(.02,M.x);
     // The bright lip of the disc catches the return flange, not the front
     // face of the web. Keep the open trusses in silhouette against the sky.
     vec3 lip=normalize(source+vec3(.131,-.021,.012));
     float edgeLight=pow(max(.0,dot(lip,-v)),17.);
     float graze=pow(glancing,2.43)*(.34+.66*abs(n.y));
     float saltSun=.67*brushed.r+.33*streak;
     float profile=(.071+.187*edgeLight)*graze*min(1.,M.x*1.27);
     c+=highSun*profile*(.37+.842*saltSun)*shade;
     c+=vec3(.263,.132,.047)*edgeLight*exp(-abs(J.y-16.553)*5.04)*(.487+saltSun);
     float fogLamp=pool*exp(-abs(J.y-18.811)*.521);
     c+=highSun*fogLamp*.076*(1.-.643*beneath);
     if(kind==1.){
       vec2 p=vec2(J.x+J.z*.88,J.y);
       float patina=texture(granite,p*.183).r;
       float salt=texture(granite,p*vec2(.47,.052)).b;
       vec2 blocks=vec2(p.x+.716*floor(p.y/.54),p.y);
       vec2 joints=abs(fract(blocks/vec2(1.436,.54)+.5)-.5);
       vec2 aa=max(fwidth(blocks/vec2(1.436,.54))*.52,vec2(.0008));
       vec2 edge=1.-smoothstep(vec2(.0),vec2(.016,.046)+aa,joints);
       float mortar=max(edge.x,edge.y);
       c=mix(c,vec3(.053,.073,.095)*(.541+patina),.32);
       c*=.734+.36*patina+.166*salt-.367*mortar;
       c*=.51+.49*smoothstep(.5,4.8,J.y+salt*.83);
       c+=coldSteel*.056*bellV((J.y-1.58+salt*.533)*1.18)*patina;
       // A flickering, narrow wash at the waterline, darker stone below
       // the high tide mark and broken red reflections under the beacons.
       if(J.y<4.7){
         float u=seconds-195.;
         float wetLine=1.068+.31*salt+.28*patina;
         float damp=1.-smoothstep(.13,wetLine,J.y);
         vec2 shift=p*vec2(.357,.781)+vec2(.22*u-.18*salt,.2*u);
         float river=texture(granite,shift).b;
         float caustic=sin(p.x*3.53+u*6.2+3.32*river+sin(.5*p.x-u*1.71));
         float wave=.049+.071*caustic+.051*river;
         float band=exp(-abs(J.y-wave)*7.1);
         float spill=exp(-abs(periodic(J.x+30.,96.))*.976);
         c*=1.-.257*damp;
         c+=coldSteel*band*(.061+.142*river)*(.65+.35*caustic);
         c+=coldSteel*.14*bellV((J.y-wetLine)*5.)*smoothstep(.271,.778,river);
         c+=vec3(.163,.022,.008)*spill*damp*(.287+.713*river)*(.517+.48*caustic);
       }
     }
     float yellow=pool*exp(-abs(J.y-20.67)*.382);
     c+=highSun*(.37*yellow+.11*frontLight*bellV((J.y-18.19)*.474));
     c+=vec3(.887,.836,.713)*frontLight*.17*bellV((J.y-17.061)*1.46);
     c+=highSun*.61*contact()*bellV((J.y-17.29)*.937)*exp(-abs(along+2.961));
     c+=vec3(1.,.455,.142)*(.024+.035*rhythm)*beneath*bellV((J.y-16.59)*1.314);
     c+=highSun*exp(-abs(J.y-14.766)*1.5-abs(periodic(J.x+18.,48.))*1.11)*.157;
     float floorWash=exp(-abs(J.y-14.724)*.778-abs(periodic(J.x+18.,48.))*.54);
     c+=highSun*floorWash*(.061+.101*streak);
     float returnLight=bellV((J.y-12.1)*.49)*edgeLight;
     c+=vec3(.17,.118,.079)*returnLight*(.152+.34*saltSun)*max(.0,-n.y);
     if(kind==3.)c+=highSun*(frontLight*.58+pool*.19);
     if(kind==5.)c+=C*M.z;
   }else{
     // The same windows as the platform train. Interior pools differ from
     // car to car, broken up by handrails, seated riders and standing coats.
     vec2 panel=vec2(A.z+.841*A.x,A.y+.41*A.x);
     vec3 steel=texture(rolled,panel*vec2(.284,.637)).rgb;
     float grime=texture(rolled,panel*vec2(.654,.064)).b;
     float edge=smoothstep(.657,.926,abs(n.y));
     float roof=smoothstep(3.242,3.896,A.y);
     float belt=bellV((A.y-3.445)*17.);
     float lightwell=.824+.171*rv(vehicle*18.81+.001);
     float shadow=1.-.49*bellV((A.y-.41)*1.82);
     float flicker=sin(.64*J.x+1.71*sin(.217*J.x));
     c=vec3(.016,.021,.027)+C*(.034+.873*blue*coldSteel+highSun*(key*.957+wet));
     c+=highSun*(.046+.067*edge+.184*belt+.136*roof)*(.744+.562*flicker)*C;
     c+=highSun*C*(.127+.268*edge)*pool;
     c+=coldSteel*(.062+.17*edge)*(.35+.65*flicker)*roof;
     c*=shadow*(.816+.213*steel.r+.146*grime);
     float lacquer=smoothstep(.093,.399,C.r-C.g);
     c+=vec3(.24,.035,.012)*lacquer*(.39+.44*pool+.193*flicker);
     c+=vec3(.123,.144,.159)*bellV((A.y-1.254)*5.9)*(.45+.42*flicker)*C;
     c+=highSun*.084*belt*(.57+.43*cos(.633*J.x));
     if(part==1.){
       c+=coldSteel*.616*arc()*roof*exp(-abs(A.z+11.331)*.46);
       c+=highSun*.64*contact()*exp(-abs(A.y-.43)*1.871-abs(A.z+2.59)*1.326);
     }
     if(abs(A.x)<1.412&&A.y>1.683&&A.y<3.307&&A.z<-.188){
       float cell=periodic(A.z+.815,4.024);
       float sky=.873+.151*cos(2.867*cell+.247)+.081*sin(7.*cell+vehicle);
       float intensity=lightwell*sky*(.552+.49*smoothstep(1.743,3.017,A.y));
       float warmth=.36+.64*rv(vehicle*22.23+13.);
       vec3 cabin=mix(vec3(1.,.526,.203),vec3(1.,.774,.474),warmth);
       c=cabin*(.521+.56*C+.314*M.z)*intensity;
       if(abs(A.x)>.105&&abs(A.x)<1.224)c*=.29+.62*min(1.,M.z);
       if(kind==8.){
         float rim=pow(glancing,1.29)*.354+.084*lambert;
         c=vec3(.038,.027,.029)+C*.139+cabin*(rim+.079*pool);
       }
       // Rain streaks and reflections stay on the glazing plane.
       vec3 glass=P+v*(1.583-abs(A.x)*railScale)/max(.273,abs(dot(v,across)));
       float wx=dot(glass,eastBound),dy=glass.y-19.782;
       float reflections=exp(-2.17*abs(periodic(wx+.151*dy+16.89,24.)));
       c+=highSun*.37*reflections;
       c+=vec3(.053,.081,.117)*bellV((dy-.133*wx+1.22)*2.);
       c+=coldSteel*.072*smoothstep(.59,.88,grime);
     }else if(M.z>.0){
       vec3 lampColor=part==3.&&M.z>6.?vec3(1.,.061,.028):C;
       c+=lampColor*min(1.49,M.z*.646);
     }
   }
   float mist=(1.-exp(-range*.00122))*.576;
   c=mix(c,vec3(.111,.143,.179)+vec3(.068,.044,.029)*max(.0,n.y),mist);
   c+=fade*(.081+key)*highSun;
   frag=vec4(c,1.);
 }`,'Cables and cantilevers')
 const strand=program(space+`
 layout(location=0)in vec3 start;
 layout(location=1)in vec3 end;
 layout(location=2)in vec3 colour;
 layout(location=3)in vec4 attributes;
 out vec3 lightColor;
 out vec2 radial;
 void main(){
   float id=float(gl_InstanceID);
   vec3 A=trackFrame(positionOnDeck(start,id)),B=trackFrame(positionOnDeck(end,id));
   vec4 a=projectWorld(tide(A)),b=projectWorld(tide(B));
   vec2 scale=vec2(ar,1.);
   vec2 len=(b.xy/max(b.w,.241)-a.xy/max(a.w,.241))*scale;
   float l=length(len);
   vec2 normal=vec2(-len.y,len.x)/max(.00001,l);
   vec4 q=mix(a,b,attributes.x);
   float px=.5*deckPixels*l;
   float thick=attributes.z*deckPixels*.5/(zoom*max(.215,q.w));
   float sag=smoothstep(.021,.94,px);
   float halfWidth=thick+.692;
   q.xy+=normal*attributes.y*halfWidth*2.*q.w/(scale*deckPixels);
   vec3 h=mix(A,B,attributes.x);
   vec3 tangent=normalize(B-A);
   float back=pow(max(.0,dot(source,normalize(h-observer()))),11.);
   float facing=abs(dot(tangent,normalize(h-observer())));
   lightColor=vec3(.008,.014,.022)+colour*(coldSteel*.049+highSun*(.03+.072*back)*attributes.w);
   lightColor+=highSun*.092*facing*facing*attributes.w;
   lightColor+=highSun*.066*back*back*attributes.w*max(.0,1.-facing);
   radial=vec2(attributes.y*halfWidth,thick*sag);
   gl_Position=q;
 }`,`
 in vec2 radial;
 in vec3 lightColor;
 uniform float wireCore;
 out vec4 frag;
 void main(){
   float edge=abs(radial.x),width=radial.y;
   float core=clamp(width+.5-edge,.0,1.)-clamp(.5-width-edge,.0,1.);
   vec3 coat=lightColor+vec3(.077,.049,.031)*smoothstep(.14,.76,radial.x);
   if(wireCore>.5){
     if(core<.949)discard;
     frag=vec4(coat,1.);
   }else{
     if(core>=.949)discard;
     frag=vec4(coat*core,core);
   }
 }`,'Filigree')
 const glow=program(space+`
 layout(location=0)in vec3 local;
 layout(location=1)in vec3 pigment;
 layout(location=2)in vec4 shape;
 out vec2 aperture;
 out vec3 lightColor;
 flat out float kind;
 void main(){
   float id=float(gl_InstanceID);
   vec3 p=trackFrame(positionOnDeck(local,id));
   vec4 q=projectWorld(tide(p));
   kind=floor(shape.w);
   float energy=fract(shape.w)*10.;
   float g=1.-smoothstep(.54,.977,gravity);
   float radius=shape.z*(.45+.55*g);
   // The marker caps retain a small apparent size even at long distance.
   radius=max(radius,q.w*zoom*14./deckPixels);
   q.xy+=radius*shape.xy/(zoom*vec2(ar,1.));
   q.z-=.000027*q.w;
   lightColor=pigment;
    if(part<.5&&kind<.5){
      float tint=.5+.5*sin(.731*p.x+.813*p.y);
      float mist=sin(.121*p.x+.79*seconds)*sin(.082*p.x-.63*seconds);
      energy*=1.179+.347*tint+.106*mist;
      lightColor*=mix(vec3(1.,.921,.816),vec3(.987,1.,1.123),tint);
    }
   if(kind==1.){
     energy*=.41+.59*pow(.5+.5*cos(4.61*seconds+.033*p.x),5.);
   }
   if(kind==2.){
     vec3 axis=part==3.?-eastBound:eastBound;
     float cosine=dot(normalize(observer()-p),axis);
     if(part==3.)lightColor=vec3(1.,.084,.021);
     energy*=smoothstep(-.12,.133,cosine);
   }
   if(kind>2.5)energy*=part==1.?(kind<3.5?contact():arc()):.0;
   lightColor*=energy*g;
   gl_Position=q;
   aperture=shape.xy;
 }`,`
 in vec2 aperture;
 in vec3 lightColor;
 flat in float kind;
 out vec4 frag;
 void main(){
   float r=length(aperture),x=abs(aperture.x),y=abs(aperture.y);
   float blaze=exp(-60.*r)+.396*exp(-16.*r)+.137*exp(-4.44*r);
   float spike=exp(-52.*y-3.43*x);
   blaze+=spike*(kind>=2.?.49:.12);
   blaze*=1.-smoothstep(.694,.991,r);
   frag=vec4(lightColor*blaze,0.);
 }`,'Bridge lamps')
 const spill=program(space+`
 layout(location=0)in vec3 a;
 out vec2 rayPosition;
 void main(){
   rayPosition=vec2(a.z,a.y-1.48);
   gl_Position=projectWorld(tide(trackFrame(positionOnDeck(a,.0))));
 }`,space+`
 uniform sampler2D vapour;
 in vec2 rayPosition;
 out vec4 frag;
 void main(){
   float x=rayPosition.x,y=rayPosition.y+.056*x;
   float smoke=texture(vapour,rayPosition*vec2(.223,.74)+vec2(.414,.032)*seconds).r;
   float thickness=.126+.073*x;
   float d=y/thickness;
   float beam=exp(-2.18*d*d-x*.21)*(.151+.167*smoke);
   float bloom=exp(-.667*abs(y)/(thickness+.214)-x*.472)*.086;
   float tail=1.-smoothstep(9.4,14.5,x);
   frag=vec4(vec3(1.,.826,.612)*(beam+bloom)*tail,0.);
 }`,'Headlight in the rain')
 // Two short trails of incandescent droplets separate from the contact
 // shoe. The camera sees the parabolic trajectories nearly side-on.
 const embers=program(space+`
 out vec2 uvSpark;
 out vec3 spillCol;
 void main(){
   float id=float(gl_InstanceID);
   float s=rv(id+1.7),f=rv(id+6.43),k=rv(id+1.19);
   float birth=196.325+.047*s+(id>9.?.093:.0);
   float age=seconds-birth;
   float life=.068+.122*rv(id+2.71);
   vec2 corner=vec2((gl_VertexID&1)==0?-1.:1.,gl_VertexID<2?-1.:1.);
   uvSpark=corner;
   if(age<.0||age>life){
     gl_Position=vec4(.0,.0,2.,1.);
     spillCol=vec3(.0);
     return;
   }
   float vy=(k-.367)*3.68,vx=(f-.61)*12.61;
   vec3 p=vec3(nose()-2.799+(vx-19.1853)*age,17.463+age*(vy-4.905*age),1.589+s*(.253+2.554*age));
   vec4 q=projectWorld(tide(trackFrame(p)));
   vec4 q1=projectWorld(tide(trackFrame(p+vec3(vx,vy-9.81*age,2.554*s)*.021)));
   vec2 lens=vec2(ar,1.);
   vec2 trail=(q1.xy/q1.w-q.xy/q.w)*lens;
   float l=max(.001,length(trail));
   vec2 tangent=trail/l;
   vec2 offset=tangent*corner.x*(.5*l+2.76/deckPixels)+vec2(-tangent.y,tangent.x)*corner.y*2.9/deckPixels;
   q.xy+=q.w*offset/lens;
   gl_Position=q;
   spillCol=mix(vec3(1.,.881,.517),vec3(1.,.219,.043),age/life)*(.67+s*.57)*(1.-smoothstep(life*.31,life,age));
 }`,`
 in vec2 uvSpark;
 in vec3 spillCol;
 out vec4 frag;
 void main(){
   float bright=exp(-7.32*uvSpark.y*uvSpark.y-2.34*uvSpark.x*uvSpark.x);
   frag=vec4(spillCol*bright,0.);
 }`,'Expansion joint')
 const bindings={rolled:maps.metal,granite:maps.concrete}
 return function drawViaduct(u){
   const deckPixels=u.res[1]*(u.isMirror>.5 ? .708 : 1)
   // Before the collapse, exclude sections well outside either edge.
   // During it even remote spans can curl into the camera's view.
   const extent=u.eye[2]*(.462+u.zoom*u.ar*1.442)+87
   let first=u.gravity>0?-7:max(-7,floor((u.eye[0]-extent-origin)/span))
   let last=u.gravity>0?7:min(7,Math.ceil((u.eye[0]+extent-origin)/span))
   const commonData={...u,part:0,firstSpan:first,deckPixels}
   const batch=(object,count,part)=>{
     surface({...commonData,part},bindings)
     object.surface(count)
   }
   batch(ironwork,last-first+1,0)
   batch(cab,1,1)
   batch(carriage,cars-2,2)
   batch(cab,1,3)
   strand({...commonData,wireCore:1})
   ironwork.cables(last-first+1)
   gl.enable(gl.BLEND)
   gl.depthMask(false)
   gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
   strand({...commonData,wireCore:0})
   ironwork.cables(last-first+1)
   gl.blendFunc(gl.ONE,gl.ONE)
   spill({...commonData,part:1},{vapour:maps.concrete});headlight()
   if(u.seconds>196.32&&u.seconds<196.67){
     embers(commonData)
     gl.bindVertexArray(null)
     gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,15)
   }
   glow(commonData);ironwork.halos(last-first+1)
   glow({...commonData,part:1});cab.halos()
   glow({...commonData,part:3});cab.halos()
   gl.blendFunc(gl.ONE,gl.ZERO)
   gl.depthMask(true)
   gl.disable(gl.BLEND)
 }
}
