function makeOptic(){
 const HOLD=119/24,CLICK=HOLD+.5,STROKE=13.8
 // Units remain millimetres all the way from the aisle to the polished fiber end.
 const random=rng(40865),sides=[-1,1],nz=[0,0,1],ny=[0,1,0]
 const ink=0x10151a,steel=0x77818a,nickel=0xb3b9b9,bright=0xe4e6dd,black=0x131a22,graph=0x333b43,bronze=0x937047,brass=0xc89c65,gold=0xf5c277,oxide=0x5e3b24,teal=0x226770
 const plastic=0x16398a,blue=0x165acb,white=0xe9e3d7,copper=0xb27142
 let V=[],I=[]
 function surf(a,b,c,d,col,k=0,normals=null,uv=[[0,0],[1,0],[1,1],[0,1]]){
   let n=normals?null:norm(cross(sub(b,a),sub(d,a))),base=V.length/12,rgb=hex(col)
   let j=0
   for(const p of [a,b,c,d]){
     V.push(...p,...(n||normals[j]),...rgb,k,...uv[j]);j++
   }
   I.push(base,base+1,base+2,base,base+2,base+3)
 }
 function bake(){let m=mesh(V,[3,3,3,1,2],I);V=[];I=[];return m}
 function box(x,y,z,w,h,l,c,k=0){
   let p=[]
   for(let j=0;j<8;j++)p.push([x+(j&1?w:-w)*.5,y+(j&2?h:-h)*.5,z+(j&4?l:-l)*.5])
   for(let f of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])surf(...f.map(j=>p[j]),c,k)
 }
 function panel(x,y,z,w,h,c,k=0){
   let l=x-w*.5,r=x+w*.5,d=y-h*.5,u=y+h*.5
   surf([l,d,z],[r,d,z],[r,u,z],[l,u,z],c,k)
 }
 function plate(x,y,z,w,l,c,k=0){
   let a=x-w*.5,b=x+w*.5,f=z+l*.5,d=z-l*.5
   surf([a,y,f],[b,y,f],[b,y,d],[a,y,d],c,k)
 }
 function loft(x,y,rows,steps=44,horiz=false){
   let [r,h]=rows[0]
   for(const [rr,hh,c,k] of rows.slice(1)){
     let dh=hh-h,dr=r-rr,s=1/hypot(dh,dr)
     let edge=(r,h,t)=>horiz?[x+r*cos(t),h,y-r*sin(t)]:[x+r*cos(t),y+r*sin(t),h]
     let normal=t=>horiz?[dh*s*cos(t),dr*s,-dh*s*sin(t)]:[dh*s*cos(t),dh*s*sin(t),dr*s]
     for(let i=0;i<steps;i++){
      let t=TAU*i/steps,u=TAU*(i+1)/steps,n=normal(t),nn=normal(u)
      surf(edge(r,h,t),edge(r,h,u),edge(rr,hh,u),edge(rr,hh,t),c,k,[n,nn,nn,n])
     }
     r=rr;h=hh
   }
 }
 function mold(x,y,w,h,r,z,c,k=0){
   let prev
   for(let [d,pad] of [[z[0],r*.45],[z[0]+r*.52,0],[z[1]-r*.52,0],[z[1],r*.45]]){
    let a=[]
    for(let j=0;j<4;j++)for(let i=0;i<=3;i++){
     let t=(j+i/3)*PI*.5
     a.push([x+(j===0||j===3?1:-1)*(w*.5-r)+(r-pad)*cos(t),y+(j<2?1:-1)*(h*.5-r)+(r-pad)*sin(t),d])
    }
    if(prev)for(let j=0;j<a.length;j++){let l=(j+1)%a.length;surf(prev[j],prev[l],a[l],a[j],c,k)}
    prev=a
   }
   for(let j=1;j<14;j+=2)surf(prev[0],prev[j],prev[j+1],prev[j+2],c,k)
 }
 function tube(points,r,c,k=0,n=7,v0=0){
   let axis=norm(sub(points[1],points[0])),up=abs(axis[1])>.91?nz:ny,prev,prN,prV
   for(let i=0;i<points.length;i++){
     let p=points[i],d=norm(sub(points[min(i+1,points.length-1)],points[max(i-1,0)]))
     let right=norm(cross(up,d));up=cross(d,right)
     let rr=typeof r==='number'?r:r(i/(points.length-1)),ring=[],R=[],value=v0+i/(points.length-1)
     for(let j=0;j<n;j++){
       let a=j/n*TAU,unit=add(mul(right,cos(a)),mul(up,sin(a)))
       ring.push(add(p,mul(unit,rr)));R.push(unit)
     }
     if(prev)for(let j=0;j<n;j++){
       let l=(j+1)%n
       surf(prev[j],prev[l],ring[l],ring[j],c,k,[prN[j],prN[l],R[l],R[j]],[[j/n,prV],[(j+1)/n,prV],[(j+1)/n,value],[j/n,value]])
     }
     prev=ring;prN=R;prV=value
   }
 }
 const curve=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))
 // Slotted steel cabinetry and overhead runways.
 for(const s of sides){
   let x=761*s
   surf([x,-1240,-20],[x,-1240,616],[x,1040,616],[x,1040,-20],graph,2)
   for(let z of [0,33,579])box(x-12*s,-50,z,33,2154,22,steel)
   for(let j=-6;j<6;j++){
     box(s*744,153*j,300,28,10,512,graph)
     box(s*731,j*153+4,317,12,3,324,nickel)
     for(let l=0;l<2;l++){
       let y=j*153+34+l*24,z=101+117*random()
       tube(curve(7,u=>[s*(741-sin(u*PI)*(52+12*l)),y-u*(127+36*l)-51*sin(u*PI),z+(321+23*l)*u]),4,l?0x265061:black,1,6)
     }
   }
   box(377*s,983,300,126,61,598,nickel)
   box(377*s,946,300,83,17,539,0xd2edff,3)
   for(let i=0;i<6;i++)box(s*(486+i*44),870,300,28,36,600,i===2?copper:steel)
   box(s*592,837,0,258,23,43,nickel)
   box(s*731,-1169,300,91,13,599,0xfc9e52,3)
 }
 plate(0,-1200,300,1523,600,graph,21)
 plate(0,1061,300,1523,600,ink,1)
 const aisle=bake()
 panel(0,0,-42,2951,2533,steel,2)
 for(let j of [-2,-1,0,1]){
   let x=290+j*580
   box(x,0,-34,29,2222,45,black)
   box(x+10,0,-9,4,2148,9,steel)
   for(let i=-15;i<15;i++)panel(x,72*i,-9,9,50,ink)
 }
 for(let j=-22;j<=22;j++){
   box(0,43*j,-30,530,41,22,graph)
   panel(0,43*j,-18.95,491,37,steel,2)
   box(0,43*j+19,-18,538,2,4,ink)
 }
 for(let j=0;j<68;j++){
   let x=(j%2?1:-1)*(154+104*random()),y=(random()-.5)*1651
   let end=x*(1.2+.32*random()),c=[0xa5722b,ink,ink,0x176877,0x924335][j%5]
   tube(curve(10,u=>[mix(x,end,u),y-390*u*u,41+42*sin(u*PI)+j%7*7]),2+random()*2,c,1,5)
 }
 const endcap=bake()
 // One duplex module repeated around the live port. The inner sleeves
 // sit in black molded sockets with keyed edges and a folded release latch.
 function port(n){
 box(3.16,0,-14.8,15.57,12.64,4.82,graph)
 box(3.16,0,-12.51,14.88,11.8,1.99,nickel)
 for(let x of [0,6.32]){
   panel(x,0,-11.484,6.054,7.16,black)
   panel(x,3.53,-11.421,3.35,2.21,ink)
   loft(x,0,[[2.37,-11.47],[2.37,-9.61,steel],[2.261,-9.48,bright],[1.909,-9.48,brass],[1.738,-9.659,nickel],[1.72,-11.37,graph],[.68,-11.39,ink],[.02,-11.381,0x183153]],n)
   if(n>20){
    for(let s of sides){
      box(x+s*2.342,2.913,-10.977,.377,1.25,.812,steel)
      box(x+s*1.273,3.254,-10.371,.265,.329,1.46,black)
      box(x+s*2.626,-.5,-10.781,.172,4.716,1.235,graph)
      for(let j=0;j<3;j++)box(x+s*(1.319+j*.502),-3.796,-10.443,.236,.397,1.762,bronze)
    }
    loft(x,0,[[1.551,-11.4],[1.55,-10.439,steel],[1.453,-10.358,bright],[1.263,-10.358,graph],[1.194,-10.495,black],[1.18,-11.412,ink]],n)
   }
   box(x,-4.72,-10.48,4.94,.32,2.25,steel)
   box(x,4.598,-10.44,2.54,.61,2.33,graph)
 }
 for(let s of sides){
   box(3.16+s*6.817,0,-11.1,.58,10.31,4.285,nickel)
   box(3.16+s*6.998,-.61,-9.42,.72,9.22,1.33,plastic,1)
   box(3.16+s*6.997,4.416,-9.1,.8,1.13,.449,steel)
   box(3.16+s*5.582,5.337,-10.12,1.799,.934,1.215,ink)
   box(3.16+s*5.582,5.337,-9.435,1.428,.604,.278,0xacff97,23)
 }
 box(3.16,-5.182,-9.27,13.757,1.096,1.523,plastic,1)
 box(3.16,-5.096,-8.479,10.293,.261,.087,blue,1)
 for(let m=-3;m<=3;m++){
   box(3.16+1.91*m,-7.45,-15.2,1.069,.495,3.303,graph)
   box(3.16+1.91*m,7.23,-15.2,.99,.517,3.303,graph)
 }
 return bake()
 }
 const modules=port(12),nearPorts=port(small?24:44)
 // Populated adjacent ports, asymmetric bundled slack.
 for(let i=-6;i<=6;i++)for(let j=-4;j<=4;j++){
   if(i===0&&j===0||i===-1&&j===0||Math.abs(i)<3&&Math.abs(j)<2||random()<.69)continue
   let x=i*17.8,y=j*16.8,s=i<0?-1:1
   for(let a=0;a<2;a++){
     let px=x+6.32*a,c=random()<.58?blue:graph
     box(px,y,-4,5.77,6.1,11.683,c,1)
     loft(px,y,[[2.381,1.82],[2.38,4.38,c,1],[1.43,8.89,c,1],[1.01,9.32,graph,1]],8)
     let y2=y+(j>0?1:-1)*(116+89*random())
     tube(curve(15,u=>[px+s*146*smooth(u)+6*sin(PI*u),mix(y,y2,u*u),9.+205*u-113*u*u]),1.19,[black,teal,0xdc8c2a,0x1c456b,black][(i+j+a+15)%5],1,7)
   }
 }
 const neighbors=bake()

 // One precision sleeve on the left. Exposed split lip, captive ferrule
 // seat, spring fingers, shaded throat, and a slim link-status light pipe.
 loft(0,0,[[2.476,-9.79],[2.495,-9.317,ink],[2.567,-9.19,steel],[2.576,-8.96,nickel],
  [2.54,-8.928,bright],[2.528,-8.563,graph],[2.528,-8.374,steel],[2.594,-8.327,black],
  [2.598,-7.137,graph],[2.617,-7.101,steel],[2.617,-6.886,steel],[2.571,-6.811,bright],
  [2.483,-6.773,nickel],[2.126,-6.772,bronze],[2.026,-6.77,brass,25],[1.977,-6.809,gold,25],
  [1.911,-6.918,steel],[1.908,-7.21,graph],[1.893,-7.499,black],
  [1.784,-7.567,bronze],[1.673,-7.568,brass],[1.586,-7.633,nickel],
  [1.58,-8.912,black],[.823,-9.119,graph],[.769,-9.172,black],[.683,-9.188,steel],
  [.523,-9.24,ink],[.003,-9.26,0x081922]],small?54:94)
 for(let s of sides){
   box(s*2.696,0,-8.289,.395,3.441,2.956,graph)
   box(s*2.694,0,-6.772,.321,3.094,.093,nickel)
   box(s*2.696,.338,-6.713,.161,1.823,.048,ink)
   for(let j=0;j<3;j++)box(s*2.694,.102+j*.47,-6.676,.131,.23,.037,brass)
   box(s*2.09,2.594,-8.364,.566,.48,2.11,steel)
   box(s*1.817,2.582,-8.303,.21,.57,2.26,black)
 }
 for(let j=0;j<12;j++){
  let a=(j+.5)*TAU/12,s=sin(a),c=cos(a)
  tube([[2.246*c,2.246*s,-6.728],[2.389*c,2.389*s,-6.728]],.021,ink,0,6)
 }
 mold(0,2.907,3.21,.625,.152,[-8.836,-7.023],graph)
 mold(0,2.928,2.541,.341,.084,[-7.093,-6.949],ink)
 mold(0,2.93,2.124,.189,.052,[-6.958,-6.919],0xec922a,26)
 // Protect an idle pair in the row below. The free tip must read as
 // completely clear of any other receptacle from this angle.
 mold(3.16,-16.8,12.56,7.167,.427,[-9.625,-8.16],ink,1)
 mold(3.16,-16.8,12.301,6.871,.486,[-8.243,-7.918],0x1a242c,1)
 for(let s of sides){
  for(let i=0;i<4;i++)box(3.16+s*(4.176+.431*i),-16.8,-7.878,.192,4.512,.093,0x222d34,1)
 }
 const adapter=bake()
 let plug
 for(let x of [0,6.32]){
   let k=x?1:4
   if(!x){
    loft(0,0,[[.002,-11.278],[.697,-11.268,white,27],[.759,-11.22,white,27],
      [.796,-11.103,white,27],[.798,-9.447,white,27],[.889,-9.338,nickel,28],
      [1.238,-9.324,brass,28],[1.296,-9.245,bright,28],[1.302,-8.882,nickel,28],
      [1.284,-8.826,steel,28],[1.239,-8.821,graph,28],[1.247,-8.713,bronze,28],
      [1.314,-8.676,gold,28],[1.314,-8.447,brass,28],[1.276,-8.417,nickel,28],
      [1.273,-7.864,steel,28],[1.398,-7.793,nickel,28],[1.41,-7.161,bright,28],
      [1.441,-7.11,graph,28],[1.492,-7.09,ink,28],[1.501,-6.69,steel,28],
      [1.776,-6.574,brass,28],[1.801,-6.439,bright,28],[1.826,-6.069,nickel,28],
      [1.977,-5.984,graph,28],[2.041,-5.788,ink,28],[2.148,-5.679,steel,28],
      [2.159,-5.268,plastic,1]],small?56:86)
    for(let s of sides){
     box(s*2.265,1.529,-5.47,.634,.497,.631,blue,1)
     box(s*1.991,2.139,-5.42,.443,.608,.527,black)
     box(s*2.3,3.096,-3.523,.673,.107,3.083,blue,1)
     for(let j=0;j<5;j++)box(s*2.301,3.171,-4.674+j*.511,.516,.091,.128,plastic,1)
    }
    mold(0,0,5.466,5.928,.363,[-5.519,-5.191],blue,1)
   }
   mold(x,0,5.79,6.22,.31,[x?-11.154:-5.218,1.41],plastic,k)
   mold(x,0,5.98,5.937,.496,[-3.16,1.659],blue,k)
   mold(x,0,5.788,5.684,.42,[1.411,1.972],0x1955b3,k)
   for(let i=0;i<6;i++)box(x,-2.82,-1.888+i*.494,4.64,.17,.13,plastic,k)
   box(x,3.052,x?-4.921:-3.064,2.984,.67,x?6.79:3.923,plastic,k)
   for(let s of sides){
     tube([[x+s*.58,3.162,x?-7.489:-4.937],[x+s*.58,4.21,-3.173],[x+s*.58,4.671,1.49]],.241,0x3773c2,x?k:29,14)
     box(x+s*.641,4.093,.941,.188,1.11,1.419,blue,x?k:29)
   }
   mold(x,4.67,2.493,.521,.133,[.614,3.165],plastic,x?k:29)
   for(let j=0;j<4;j++)box(x,4.972,1.208+j*.42,2.215,.11,.134,blue,x?k:29)
   if(!x){
    mold(0,4.316,1.793,.439,.086,[-3.548,.973],blue,29)
    box(0,4.553,-1.913,.771,.061,2.452,ink,29)
    box(0,4.59,-1.89,.519,.039,2.064,brass,29)
   }
   let fold=[[2.61,1.851],[2.61,2.497,plastic,k],[2.546,2.594,blue,k]]
   for(let i=0;i<8;i++){
     let z=2.601+i*1.078,r=2.52-i*.128
     fold.push([r,z+.043,blue,k],[r,z+.633,blue,k],[r-.072,z+.723,blue,k],[r-.284,z+.764,plastic,k],[r-.285,z+.935,0x0b2963,k])
   }
   fold.push([1.549,11.427,plastic,k],[1.539,12.045,blue,k],[1.437,12.153,blue,k],[1.033,12.153,graph,k])
   loft(x,0,fold,x?48:92)
   loft(x,0,[[1.495,12.148],[1.472,12.206,blue,k],[1.332,12.219,plastic,k],[1.305,12.233,black,k],[1.272,12.25,nickel,k],[1.238,12.252,steel,k],[1.161,12.203,ink,k]],72)
   for(let s of sides)box(x+s*.664,1.703,5.551,.246,.378,4.661,plastic,k)
   if(!x)plug=bake()
 }
 tube(curve(26,u=>[6.32+178*u*u,-106*u*u,12.071+282*u-139*u*u]),1.054,graph,1,10)
 const wire=z=>[-.084*(z-12.1)*sin(Math.log(z/12.1)*1.79+.5),-.15*(z-12.1),z]
 const patch=bake()
 tube(curve(164,u=>wire(12.1*exp(6*u))),u=>1.137+sm(.251,.93,u)*4.73,black,5,small?15:28)
 const lead=bake()
 // The camera passes through the boot to the ferrule at optical contact.
 loft(0,0,[[1.069,11.418],[1.064,11.797,graph],[1.08,12.026,steel],[1.094,12.095,brass],[1.131,12.142,nickel],[1.203,12.145,graph]],88)
 loft(0,0,[[1.826,.439],[1.812,1.169,ink],[1.773,1.284,brass],[1.694,1.31,nickel],[1.648,1.47,steel],[1.65,2.93,graph],[1.63,3.03,steel],[1.46,3.16,brass],[1.431,3.203,gold],[1.35,3.61,bronze],[1.347,6.63,graph],[1.335,6.74,nickel],[1.247,6.8,steel],[1.205,7.05,brass],[1.198,10.31,ink],[1.189,10.35,bronze],[1.153,10.41,brass],[1.093,11.41,steel],[1.061,11.62,graph]],68)
 loft(0,0,[[3.11,-2.411],[3.11,-.946,steel],[2.951,-.78,nickel],[2.64,-.72,black],[2.56,-.48,graph],[2.421,.21,nickel],[2.263,.341,bright],[2.047,.341,steel],[1.995,.22,graph],[1.979,.068,ink],[1.881,.091,bronze],[1.783,.29,brass],[1.612,.48,nickel],[1.54,.513,bright],[1.323,.507,steel],[1.19,.336,nickel],[1.189,-.541,graph],[.724,-.541,graph]],88)
 loft(0,0,[[1.073,-.51],[1.073,-.253,bronze],[1.011,-.19,gold],[.947,-.19,ink],[.936,-.13,steel],[.859,-.089,bright],[.775,-.089,graph],[.744,-.187,ink],[.624,-.211,steel]],126)
 for(let i=0;i<6;i++){
   let a=i*TAU/6+.416
   loft(1.419*cos(a),1.419*sin(a),[[.037,.493],[.037,.516,bright],[.029,.521,steel],[.024,.521,graph],[.001,.521,ink]],16)
 }
 loft(0,0,[[.642,-.272],[.635,-.128,white,6],[.611,-.042,white,6],[.56,-.015,white,6],[.422,-.006,white,6],[.133,-.001,white,6],[.068,0,white,6],[.06283,0,bronze,6],[.0625,-.00045,black,6],[.0624,-.000472,0x82b3c3,7],[.06021,-.00011,0xb3d3dd,7],[.05931,-.00004,0x91bbca,7],[.0392,0,0x91bbca,7],[.019,.000039,0x9dc4d5,7],[.0047,.000052,0xb5cddd,7],[.00435,.00007,0x29333a,8],[.000001,.000088,0x0e2932,8]],128)
 const inside=bake()
 // Optical package. The last stretch of fiber is continuous with the feed on the die.
 function fiber(z,x=0){
   let u=z-7.8,f=sm(0,2.65,u)
   return [x*(1+.27*f*sin(.48*u))+.31*f*sin(u*1.13+.36),.151+f*(.911+.193*sin(1.47*u+1.27)+x*.189*cos(u*.498))+.14*u,z]
 }
 tube(curve(small?132:210,u=>fiber(7.8+u*34.52)),.119,0x8fb7cf,17,small?19:28)
 const glass=bake()
 for(let i=-6;i<=6;i++)if(i){
   tube(curve(92,u=>fiber(7.8+u*34.57,i*.321)),.116,0x658899,15,small?7:11)
 }
 for(let s of sides){
   for(let j=0;j<9;j++){
    let x=s*(2.95+.77*j)
    tube(curve(58,u=>[x+sin(16*u+j*.19),.62+u*(3.24+.37*j)+.31*cos(9*u),7.87+u*34.73]),.193+j*.016,j===5?brass:steel,15,7)
   }
 }
 // Tapered V-grooves and the clear block at the edge.
 for(let i=-6;i<=6;i++){
   let x=i*.321
   box(x,.041,7.862,.304,.117,.639,graph)
   box(x,.077,7.846,.266,.118,.75,nickel)
   box(x,.107,7.566,.231,.115,.253,bronze)
   box(x,.104,7.335,.189,.102,.238,gold)
   for(let s of sides){
     box(x+s*.136,.097,7.734,.023,.077,.503,brass)
     box(x+s*.078,.145,7.117,.012,.038,.636,gold)
   }
 }
 box(0,-.037,7.82,4.639,.177,.799,black)
 for(let j of [-1,1]){
  box(j*2.354,.035,7.751,.19,.272,.737,nickel)
  box(j*2.37,.169,7.734,.11,.024,.409,steel)
 }
 const bundle=bake()
 // Laminate carrier, dark passivated silicon, concentric milled package reveals.
 box(0,-.441,0,74,.236,79,0x182829,10)
 box(0,-.254,0,19.275,.245,17.95,black,10)
 box(0,-.137,0,16.341,.238,15.49,0x132332,20)
 box(0,-.068,0,10.185,.141,8.196,brass,19)
 box(0,-.008,0,10.074,.0229,8.083,black,20)
 plate(0,.004,0,10,8,0x101f2d,11)
 for(let s of sides){
   for(let z of [-1,1]){
     let x=s*5.172
     box(x,.007,z*4.168,.302,.075,.279,bronze)
     box(x,.052,z*4.168,.228,.037,.217,gold)
     box(x,.079,z*4.168,.092,.021,.113,graph)
   }
   for(let [v,w,c] of [[.152,.053,brass],[.226,.083,steel],[.291,.019,gold],[.368,.082,ink]]){
     box((5+v)*s,.013,0,w,.054,8.29,c)
     box(0,.013,(4+v)*s,10.2,.054,w,c)
   }
   for(let i=0;i<98;i++){
     let z=(i-48.5)*.079
     plate(s*5.61,.006,z,.73,.043,i%4?bronze:nickel,19)
     plate(s*6.37,.008,z,.512,.021,gold,19)
     plate(s*6.4,.009,z+.017,.451,.008,brass,19)
     plate(z*1.189,.015,s*4.471,.046,.234,brass,19)
   }
   for(let i=0;i<45;i++){
     let z=(i-22)*.194
     box(s*7.08,.057,z,.528,.16,.132,graph)
     box(s*7.082,.117,z,.437,.072,.102,copper,18)
     box(s*7.334,.097,z,.051,.097,.127,nickel,18)
   }
 }
 const ground=bake()
 function contact(x,z,w,d){
   box(x,.038,z,w,.074,d,bronze,19)
   plate(x,.078,z,w*.9,d*.906,gold,19)
   plate(x,.079,z,w*.714,d*.723,brass,19)
 }
 // Looped bonds have varying heel, neck and span.
 const wireN=small?9:14
 for(let s of sides){
   for(let i=0;i<52;i++){
     let z=(i-25.5)*.151
     contact(5.341*s,z,.189,.102)
     contact(6.351*s,z*1.105,.251,.124)
     let tension=.28+.126*random(),skew=z*.105
     tube(curve(wireN,u=>[s*(5.341+.988*(u*u*.71+u*.29)),.08+tension*(sin(PI*u)**.78),z+skew*u]),.0145,gold,12,small?5:7)
   }
   for(let i=-29;i<=29;i++){
     let x=i*.163
     if(s>0&&abs(x)<2.24)continue
     contact(x,4.78*s,.137,.218)
     contact(x*1.367,6.47*s,.128,.283)
     let h=.432+.166*random()
     tube(curve(wireN,u=>[x*(1+.37*u),.079+h*pow(sin(PI*u),.83),s*(4.78+1.69*(.66*u*u+.34*u))]),.018,gold,12,small?5:7)
   }
 }
 // Rows of passive components, polished solder and interrupted guard tracks.
 for(let j=0;j<(small?190:360);j++){
   let s=random()>.5?1:-1,x=(random()-.5)*33,z=(random()-.5)*28
   if(abs(x)<8.33&&abs(z)<7.9||abs(x)<2.5&&z>5)continue
   let y=abs(x)<9.64&&abs(z)<8.77?-.122:-.313
   let d=.156+.223*random(),w=d*.64
   box(x,y+.082,z,w,.158,d,random()<.56?graph:0x845735,1)
   for(let a of sides)box(x,y+.088,z+a*.39*d,w*1.06,.184,d*.223,nickel,18)
 }
 for(let j=0;j<36;j++){
   let a=j/36*TAU,x=17.75*cos(a),z=14.36*sin(a)
   for(let k=0;k<5;k++)box(x-.38*k,.152,z,.19,.954,2.791,steel)
 }
 const goldwork=bake()


 const lineX=z=>.105*sin((z-4.23)*2.956)*sm(4.49,5.13,z)*sm(7.41,6.913,z)
 function ribbon(path,w,y,c,k){
   let prev
   for(let i=0;i<path.length;i++){
    let p=path[i],a=path[max(0,i-1)],b=path[min(path.length-1,i+1)]
    let u=b[0]-a[0],v=b[1]-a[1],s=w*.5/hypot(u,v)
    let e=[[p[0]-v*s,y,p[1]+u*s],[p[0]+v*s,y,p[1]-u*s]]
    if(prev)surf(prev[0],prev[1],e[1],e[0],c,k)
    prev=e
   }
 }
 for(let j=-6;j<=6;j++){
   let path=curve(51,u=>{
     let z=7.304-u*2.84,x=.321*j+lineX(z)
     if(j)x+=Math.sign(j)*.247*sm(.15,.38,u)
     x+=j*.094*sm(.37,.87,u)
     return [x,z]
   })
   ribbon(path,.118,.124,0x4d4b41,19)
   ribbon(path,.092,.127,gold,13)
   ribbon(path,.068,.13,0x3b4652,20)
   ribbon(path,.032,.133,j?bronze:0xffc276,j?16:14)
   for(let s of sides){
    ribbon(path.map(([x,z])=>[x+s*.071,z]),.009,.119,nickel,19)
    ribbon(path.map(([x,z])=>[x+s*.086,z]),.007,.121,brass,13)
   }
 }
 for(let s of sides){
   for(let j=0;j<4;j++){
     let z=6.622-j*.522
     let x=lineX(z)+s*(.247+.021*(j%2))
     let r=.151+.016*(j%2)
     loft(x,z,[[r,.019],[r,.102,graph],[r-.015,.124,bright,19],[r-.043,.124,gold,24],[r-.048,.099,brass],[r-.097,.09,black,20],[.039,.089,steel],[.006,.089,ink]],small?24:38,true)
     for(let b of sides)plate(x,.019,z+b*.198,.226,.061,brass,16)
   }
   for(let i=0;i<11;i++){
    let x=1.277+.116*i
    for(let q=0;q<10;q++){
     let z=4.808+.243*q
     plate(x*s,.036,z,.073,.112,i%2?brass:nickel,18)
    }
   }
 }
 for(let b=0;b<3;b++)for(let j=0;j<[5,3,6][b];j++){
   let z=[6.937,6.316,6.024][b]-.087*j,h=[.621,1.13,1.162][b]+[.084,-.084,.079][b]*j
   let dir=b===1?1:-1
   let x0=[.916,1.131,1.313][b]+.083*j,x1=[1.32,1.21,.913][b]-.076*j
   let z0=z-dir*.081,z1=z+dir*.146
   for(let [x,z] of [[-x0,z0],[x1,z1]]){
    contact(x,z,.122,.079)
    loft(x,z,[[.037,.078],[.032,.108,gold,12],[.024,.117,gold,12],[.014,.122,brass,12]],12,true)
   }
   tube(curve(36,u=>{
     let bow=sin(u*PI),lead=smooth(u)*.61+.39*u
     return [mix(-x0,x1,lead)+dir*.076*bow,.107+pow(bow,.784)*h*(1.+dir*(.268+.021*j)*(u-.5)),mix(z0,z1,u)+dir*(.079+.014*j)*bow+.04*sin(u*TAU)]
   }),u=>.0161+.0092*exp(-u*16.),gold,12,small?8:14)
 }
 for(let s of sides)for(let j=0;j<9;j++){
   let x=.524+.118*j,z=5.09+.17*j
   tube(curve(22,u=>[s*(x+.717*smooth(u)),.046+(.19+.041*j)*pow(sin(PI*u),.627),z-.682*u]),.009,gold,12,7)
   contact(s*x,z,.083,.079)
 }
 for(let j=0;j<38;j++){
    let x=.323+j*.048
    for(let s of sides){
      let wid=.041+(j%4===1?.022:0)
      plate(s*x,.019,4.723,wid,.263,brass,16)
    }
 }
 for(let j=0;j<5;j++)for(let s of sides){
   let x=s*(.074+j*.038),z=4.49-j*.027
   let path=curve(23,u=>[x+.549*s*(1.-cos(PI*.5*u)),z-.236*sin(u*PI*.5)])
   path.push([5.01*s,z-.236])
   ribbon(path,.016,.084,brass,16)
 }
 const bus=bake()
 // A daughter catches up along the wall. It passes its parent, then launches
 // another along a gold bridge over the slower route on the carrier.
 function runner(z,i){
   if(z>7.8){
     let p=fiber(z),f=sm(13.62,11.91,z),arc=sin(PI*sm(13.62,8.2,z))
     return [p[0]+f*(.295+.153*arc),p[1]+arc*(.152+.071*sin(z*2.5)),z]
   }
   let u=sat((7.8-z)/.781),x=lineX(z)+.295
   if(i===1){
      let f=sm(7.8,6.793,z)
      return [x+.239*f-.206*sm(5.73,4.3,z),.154+.052*sin(u*PI)+.045*sin((z-4.36)*4.72)*f,z]
   }
   let lo=sm(6.92,5.91,z),hi=sm(5.87,4.44,z)
   return [mix(x+.222,-.358,lo)+.358*hi,.152+.357*sin(PI*lo)+.108*sin(PI*hi),z]
 }
 for(let i=1;i<=2;i++){
   let lo=i===1?13.62:6.893
   tube(curve(116,u=>runner(mix(lo,4.311,u),i)),u=>i===1?.00127+.01037*sm(.104,.61,u):.01164,0xffdb9e,25+i,7)
 }
 const forks=bake()
 // This mesh is an H-tree etched into the same grid as the streets. Every
 // junction can make two more. Their construction time shrinks at each split.
 const dendrite=(()=>{
   let pts=[],indices=[],R=rng(311411)
   function branch(x,z,x1,z1,t0,t1,rank){
     const base=pts.length/10,dx=x1-x,dz=z1-z,L=hypot(dx,dz),span=.156*pow(.789,rank)+.022
     let jitter=R()
     for(let u of [0,1])for(let k of [-1,1]){
       const s=u*(L+span*2)-span
       pts.push(x+(dx*s-dz*span*k)/L,.009,z+(dz*s+dx*span*k)/L,s/L,k,L,t0,t1,rank,jitter)
     }
     indices.push(base,base+1,base+2,base+2,base+1,base+3)
   }
   function fork(x,z,t0,k){
     let horizontal=k%2===0
     let scale=1/2**floor(k/2)
     let delta=scale*(horizontal?2.4:1.76)
     for(let d of [-1,1]){
       let l=delta*d*(1+(.037+.113*sm(2.,8.,k))*(R()-.53)),x1=horizontal?x+l:x,z1=horizontal?z:z+l
       let t1=t0+.507*pow(.813,k)*(.817+R()*.392)
       branch(x,z,x1,z1,t0,t1,k)
       if(k<(small?9:10))fork(x1,z1,t1,k+1)
     }
   }
   branch(0,4.036,0,0,17.914,19.733,0)
   fork(0,0,19.733,0)
   return mesh(pts,[3,2,1,4],indices)
 })()



 const shared=`
 uniform vec3 eye,fw,rt,up,A,B,C,D1;
 uniform float amp1,amp2;
 uniform float t,ar,zoom,clipNear,env,power,cut,group,hit,veil;
 uniform float shift,press,live,portraitLight;
 uniform vec2 resolution;
 const vec3 fire=vec3(1.,.427,.096),frost=vec3(.341,.689,1.);
 const float tau=6.283185307;
 float sq(float x){return x*x;}
 float sat(float x){return clamp(x,0.,1.);}
 float bell(float x){return exp(-x*x);}
 float rnd(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1099,.1387));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec4 project(vec3 p){
  vec3 v=p-eye;
  float w=dot(v,fw);
  return vec4(vec2(dot(v,rt)/ar,dot(v,up))/zoom,w-clipNear*2.,w);
 }
 `
 const multiply=program(shared+`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 coord;
 layout(location=2) in float dist;
 layout(location=3) in vec4 ch;
 out vec2 st;
 flat out float len;
 flat out vec4 clocking;
 void main(){st=coord;clocking=ch;len=dist;gl_Position=project(pos);}
 `,shared+`
 in vec2 st;
 flat in vec4 clocking;
 flat in float len;
 out vec4 frag;
 void main(){
   float birth=clocking.x,ready=clocking.y,rank=clocking.z,phi=clocking.w;
   if(t<birth-.16)discard;
   float s=clamp(st.x,.0,1.);
   float duration=ready-birth,age=t-mix(birth,ready,s);
   float spread=.156*pow(.789,rank)+.022;
   float through=len/spread;
   vec2 u=vec2(through*(st.x-s),st.y);
   float r=length(u),aa=clamp(fwidth(st.y)*.487,.016,.499);
   float etched=(1.-smoothstep(.031,.089+aa,r))*.089/(.089+.41*aa);
   float head=(t-birth)/duration;
   float track=length(vec2(through*(st.x-head),st.y));
   float joint=length(vec2(through*(st.x-1.),st.y));
   float tip=bell(track/.222)+.269*bell(track/.53);
   float twinkle=bell((t-ready)/(.193-.0113*rank));
   float dotlight=bell(joint/.201);
   float light=smoothstep(-.027,.005,age);
   float young=exp(-max(0.,age)*(3.93+rank*.193));
   float returning=23.728-(mix(birth,ready,s)-19.733)*.53;
   float echo=bell((returning-t)/.127);
   float stream=light*young*bell(r/.264);
   float remain=(.872+.319*phi)*(1.-smoothstep(22.39,23.87,t));
   float amplitude=1.50+.034*rank;
   vec3 c=fire*(light*(remain+young+echo*1.161)*etched+stream*.431);
   c+=fire*((.419+.323*twinkle)*dotlight+(.227*young+.228*echo)*bell(r/.61))*light*(1.-smoothstep(22.43,23.88,t));
   c+=mix(fire,vec3(1.,.924,.633),.54)*(tip*1.79+twinkle*dotlight*2.32);
   c+=frost*echo*(.131*bell(r/.337)+.676*dotlight);
   c+=fire*(.64*dotlight+.29*bell(r/.3))*bell((t-22.236)/.246);
   float fade=1.-smoothstep(23.58,23.972,t);
   frag=vec4(c*amplitude*fade,1.);
 }`,'Generations')

 const vs=shared+`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 n;
 layout(location=2) in vec3 pigment;
 layout(location=3) in float material;
 layout(location=4) in vec2 uv;
 out vec3 P,N;
 out vec3 local;
 flat out vec3 color;
 flat out float mat;
 out vec2 uv0;
 void main(){
  float j=float(gl_InstanceID);
  P=pos;N=n;local=pos;uv0=uv;color=pigment;mat=material;
  if(group==1.)P.z+=j*600.;
   if(group==5.){
    P.z+=shift*(1.-smoothstep(12.25,41.8,pos.z));
    if(material==29.)P.y-=press*.561*smoothstep(-4.793,.914,pos.z);
   }
   if(group>=2.&&group<=4.){
     float width=group==2.?15.:group==3.?9.:5.;
     float rows=group==2.?9.:group==3.?7.:3.;
     P.xy+=(vec2(mod(j,width),floor(j/width))-.5*(vec2(width,rows)-1.))*vec2(17.8,16.8);
   }
  gl_Position=project(P);
 }`
 const interfaceF=`
 in vec3 P,N;
 in vec3 local;
 flat in vec3 color;
 flat in float mat;
 in vec2 uv0;
 uniform sampler2D alloy,dust;
 out vec4 frag;
 float lobe(float x,float y,float w){return exp(-abs(x-y)/w);}
 float shine(vec3 R,vec3 light,float hardness){return pow(sat(dot(R,light)),hardness);}
 vec3 envLight(vec3 R,vec3 p,float rough){
   float n=.011+rough*.104;
   float f=.026+.129*rough;
   float x=R.x+.21*R.y+.028*p.x;
   float y=R.y-.13*R.x+.039*p.y;
   float k=smoothstep(-.62,.56,R.y)*.94+.06;
   vec3 c=vec3(.031,.073,.107)+vec3(.112,.151,.194)*k;
   c+=vec3(.8,.93,1.)*(.32*lobe(y,.52,.16)+.94*lobe(y,.619,n)+.39*lobe(y,.511,n*.43));
   c+=vec3(.476,.717,.884)*(.27*lobe(x,-.13,.121)+.76*lobe(x,-.363,n*.46))*(.66+.34*k);
   c+=vec3(1.,.71,.39)*(.75*lobe(x,.561,f)+1.46*lobe(x,.694,n*.7))*(.31+.69*k);
   c+=vec3(.172,.341,.48)*lobe(y,-.611,n*1.37);
   c+=vec3(.67,.805,1.)*lobe(y,.178,f*.25)*smoothstep(.12,.84,R.z)*.87;
   return c;
 }
 `
 const solid=program(vs,shared+interfaceF+`
 vec3 cabinet(vec2 st){
   vec2 v=st/vec2(88.,43.);
   vec2 id=floor(v),uv=fract(v);
   float f=rnd(id);
   vec2 cell=fract(v*vec2(4.,2.));
   vec2 edge=abs(cell-.5);
   vec2 filterW=max(vec2(.003),fwidth(v));
   float fine=1.-smoothstep(.23,1.36,filterW.y);
   float lit=step(.35,f)*step(.29,rnd(id+floor(vec2(3.1*t*f,3.))));
   float slat=step(.357,edge.x)+step(.314,edge.y);
   vec3 c=mix(vec3(.013,.028,.034),vec3(.129,.157,.18),sat(slat))*(.561+f*.314);
   c+=vec3(.39,.52,.62)*exp(-187.*abs(uv.y-.93));
   float r=length(cell-vec2(.678,.82));
   vec3 led=mix(vec3(.211,.774,.812),fire,step(.746,f));
   c+=led*(.046+lit)*(1.61*exp(-r*28.)+exp(-r*6.)*.42);
   float grid=length(fract(st/3.)-.5);
   if(f>.824)c=mix(vec3(.047,.063,.081),vec3(.211,.232,.261),smoothstep(.23,.45,grid))*.81;
   return mix(vec3(.074,.105,.131)+led*lit*.079,c,fine);
 }
 vec3 carrier(vec2 uv,float seed){
   vec2 v=abs(uv)*vec2(1.,1.251);
   if(v.y>v.x)v=v.yx;
   float f=v.x+.193*sin(floor(v.y*3.11)+seed);
   vec2 p=vec2(f,v.y+.213*min(abs(v.x-7.411),1.61));
   vec2 cell=floor(p*vec2(2.,5.));
   float a=rnd(cell);
   vec2 u=fract(p*vec2(2.,5.));
   float rib=abs(fract(p.y*29.)-.5);
   float fine=1.-smoothstep(.006,.066,length(fwidth(p)));
   float trace=smoothstep(.329,.493,rib)*fine;
   float island=step(.26,u.x)*step(.26,u.y);
   vec3 coat=mix(vec3(.014,.056,.059),vec3(.064,.084,.078),island*a);
   return coat+vec3(.216,.189,.118)*trace*(.32+.5*a)+.35*pow(a,6.)*island*vec3(.42,.24,.105);
 }
 float pointLight(vec3 p,float radius){
   vec3 m=(P-p)/radius;
   return 1./(1.+dot(m,m));
 }
 float guide(float z,float r){return bell((P.z-z)/r);}
 float crystal(){
   float r=length(P.xy);
   float a=atan(P.y,P.x);
   float g=1.-smoothstep(0.,.006,length(fwidth(P.xy)));
   return sin(r*16244.+a*.13)*.016*g;
 }
 void main(){
  float k=mat;
  // Leave the moulding outside the largest internal steel retaining ring.
  float bore=1.204+.421*(1.-smoothstep(3.,9.,local.z))+.276*(1.-smoothstep(1.98,3.,local.z));
  float az=length(P.xy);
  if(k==4.&&az<bore)discard;
  vec3 v=eye-P;float D=length(v);v/=max(.00001,D);
  vec3 n=faceforward(normalize(N),-v,normalize(N));
  vec3 anchor=group==5.?local:P;
  vec2 a=abs(n.y)>max(abs(n.z),abs(n.x))?anchor.xz:abs(n.z)>abs(n.x)?anchor.xy:anchor.zy;
  float scale=env>.5?1.34:.107;
  if(k==6.)scale=1.72;
  if(k==7.||k==8.)scale=15.8;
  if(k==21.||k==2.)scale=.007;
  vec2 g=a*scale;
  vec3 m=texture(alloy,g+vec2(.06,.18)).rgb;
  vec3 n0=texture(dust,g*.363+.21).rgb;
  vec3 f=texture(alloy,g*vec2(2.131,.39)).rgb;
  float rough=k==1.||k==4.||k==29.? .39:.18;
  float grit=clamp(m.g-.294,-.19,.31);
  float grain=clamp(n0.g-.537,-.25,.29);
  float wear=abs(m.r-f.g);
  float scuff=smoothstep(.19,.39,wear);
  rough+=.49*wear;
  vec3 p=env>.5?P:log2(1.+abs(P))*sign(P);
  vec3 L=normalize(mix(vec3(-.476,.818,.536),vec3(-.56,.879,-.211),env));
  vec3 L2=normalize(vec3(.86,.32,.51));
  float b=k==11.?.019:k==6.||k==7.?.046:.207;
  n=normalize(n+b*vec3(grit,grain,f.r-.31));
  vec3 r=reflect(-v,n);
  float fr=pow(1.-sat(dot(n,v)),4.);
  float diffuse=sat(dot(n,L))*.52+.19*sat(dot(n,L2));
  vec3 lamp=envLight(r,p,rough);
  float zone=mix(.55+.32*sin(P.y*.16+P.x*.061),.92,env);
  float gloss=.61+.14*fr+.17*zone;
  if(k==1.||k==4.||k==5.||k==29.)gloss=.138+.39*fr;
  vec3 c=color*(vec3(.091,.129,.177)+diffuse*vec3(.683,.753,.805));
  c+=mix(color,vec3(.75,.789,.83),fr*.67+.18)*gloss*lamp;
  c+=vec3(1.,.872,.691)*shine(r,L,93.)*.76;
  c+=vec3(.374,.661,.863)*shine(r,L2,113.)*.66;
  c*=max(.42,1.+.619*grit+.297*grain);
  c+=vec3(.201,.22,.249)*scuff*(.11+fr*.58);
  if(env<.5){
   if(k==2.)c=cabinet(abs(N.x)>.5?P.zy:P.xy)+lamp*.027;
   if(k==3.)c=color*1.44;
   if(k==23.){
     float seed=rnd(floor(P.xy*.13));
     float flashing=.278+.75*step(.49,rnd(vec2(seed,floor(t*seed*11.1))));
     c=mix(color,vec3(1.,.582,.084),step(.84,seed))*flashing*1.67;
   }
   if(k==21.){
    float seam=min(abs(fract(P.x/481.+.5)-.5),abs(fract(P.z/600.)-.5));
    float s=1.-.53*exp(-seam*238.);
    vec3 q=P+r*(2150./max(.02,r.y));
    c=vec3(.049,.074,.089)*s+vec3(.161,.236,.301)*exp(-abs(abs(q.x+grain*230.)-378.)*.005)*fr;
    c+=vec3(.39,.289,.178)*exp(-abs(abs(P.x)-712.)*.046);
   }
   float farAO=1.-.61*smoothstep(9.,17.,-P.z);
   c*=farAO;
   if(portraitLight>0.){
    vec3 base=c;
    float falloff=exp(-.0085*dot(P.xy,P.xy));
    float key=mix(.548,1.,falloff);
    float contact=1.-smoothstep(.38,3.319,shift);
    float flank=bell((P.z+6.91)*1.3);
    float gap=length(vec2(P.x*.82,P.y));
    vec3 warm=mix(vec3(1.,.429,.071),vec3(1.,.786,.404),live);
    vec3 link=mix(vec3(.411,.192,.059),vec3(.948,1.,.523),live);
    if(k==23.)key*=.48;
    if(k==26.)c=link*(1.34+.66*live+.14*cos(5.*t)*(1.-live));
    if(k==25.)c+=warm*((.163+.79*live)*(.667+.29*n.y)+.16*fr);
    if(k==27.){
     c=color*(.677+.214*diffuse+.15*grain)+lamp*.226;
     c+=warm*(.167+.26*fr)*exp(-2.*abs(local.z+11.08));
     c*=.72+.28*smoothstep(-7.733,-6.633,P.z);
    }
    if(k==28.){
     c+=warm*(.275*fr+.103)*(.32+.68*smoothstep(-9.4,-8.1,local.z));
     c+=vec3(.27,.34,.49)*pow(max(.0,n.y),21.);
    }
    if(group==5.){
     c*=.811+.189*smoothstep(-6.749,-5.13,P.z);
     c+=warm*.247*live*exp(-.361*abs(P.z+6.));
     float crest=bell((P.z-A.z)/1.46)+.778*bell((P.z-B.z)/1.186);
     c+=fire*power*crest*(.075+.311*fr);
     if(live>.0&&k==0.&&az<2.62&&P.z>.0){
      // Internal bounce follows the packet passing down the bore, then
      // grazes the circular tool marks in the polished shoulder below.
      float angle=atan(P.y,P.x);
      float lines=sq(cos(2.*angle+.611*P.z-.19*A.z));
      float bounce=exp(-.588*abs(P.z-A.z))+.622*exp(-.616*abs(P.z-B.z));
      float edge=.31+.44*fr+.39*lines+.167*max(.0,n.y);
      c+=vec3(1.,.519,.167)*power*bounce*edge*(.541+.62*gloss);
      c+=vec3(1.,.812,.377)*power*crest*.277*pow(lines,4.);
     }
    }else{
     c*=1.-contact*.66*flank*bell(gap*.321);
     c+=warm*live*.487*exp(-.37*length(P-vec3(0.,1.86,-6.95)));
    }
    c=mix(base,c*key,portraitLight);
   }
   if(k==5.){
     float thread=sin((uv0.x*17.+log(3.+P.z)*11.)*tau);
     c+=.031*thread*(1.-smoothstep(36.,196.,D));
     c+=vec3(.18,.084,.022)*smoothstep(.598,.728,abs(sin(uv0.x*6.28)))*.24;
     float ga=guide(A.z,1.3+.109*A.z)+guide(B.z,1.3+.109*B.z);
     c+=mix(fire,vec3(1.,.889,.587),ga*.59)*ga*power*1.39;
   }
   if(t>2.4&&D<55.&&k!=23.){
     vec2 st=g*1.1;
     if(k==6.||k==7.)st*=.661;
     vec2 cut0=mat2(.707,.707,-.707,.707)*st;
     vec3 pits=texture(dust,st*4.1).rgb;
     float bite=texture(alloy,cut0*vec2(.524,19.)).g;
     float nick=smoothstep(.087,.192,abs(bite-.34))*smoothstep(.371,.524,pits.g);
     float along=abs(sin(az*168.+.093*sin(P.x*22.)));
     float mill=1.-smoothstep(.003,.042,fwidth(az));
     float speck=smoothstep(.591,.814,pits.r)*smoothstep(.071,.135,abs(grit));
     float pock=1.-smoothstep(.151,.282,pits.g);
     float edge=min(1.,.16+.84*fr+.428*wear);
     float surface=smoothstep(.0,.61,.13+.36*abs(grit)+pock+speck);
     c*=.971+grain*.103+grit*.149-.423*pock;
     if(k==0.)c+=vec3(.019,.027,.036)*along*mill;
     if(k==4.||k==1.){
      float seam=exp(-.471*abs(P.x)*78.)*.192;
      c+=vec3(.31,.491,.727)*(seam+edge*along*.041)*mill;
      c+=vec3(.1,.26,.471)*.364*pow(sat(dot(n,normalize(vec3(-.467,.71,.48)))),9.);
     }
     c+=vec3(.711,.817,.847)*(speck*.736+(.052+.12*surface)*nick)*(.417+edge);
   }
   if(k==5.&&live>.0){
    float travel=t-5.771+.012*(P.z-12.1);
    float spread=bell(travel*9.17);
    float rim=exp(-abs(.52-dot(v,n))*17.);
    c+=mix(fire,vec3(1.,.769,.483),.43)*spread*(.22+.68*fr+.218*rim);
   }
   if(k==6.){
     float stains=grit*.16+grain*.087+scuff*.18;
     c=color*(.576+diffuse*.354+stains+crystal())+lamp*.091;
     c-=vec3(.218,.16,.117)*smoothstep(.944,1.,length(P.xy)/.594);
     c+=.049*(texture(dust,P.xy*10.).r-.51);
     c*=.862+.138*sat(.62+P.x);
   }
   if(k==7.||k==8.){
     float r0=length(P.xy);
     vec2 uv=P.xy/.0625;
     float ring=length(uv);
     vec3 Ls=normalize(vec3(uv*.63,1.));
     vec3 h=envLight(reflect(-v,Ls),p,.137);
     c=vec3(.124,.224,.269)+h*.522+.092*bell((r0-.061)*998.);
     c+=.327*vec3(.29,.54,.68)*bell((uv.x+.42)*7.);
     c+=crystal()+grit*.083;
     c+=vec3(.5,.708,.919)*.05*sin(ring*31.+eye.x*11.);
     if(k==8.)c=vec3(.029,.067,.099)+h*.091;
     c+=fire*hit*(.5+exp(-r0*212.)*2.68);
     c+=vec3(1.,.806,.511)*hit*bell(r0*249.);
   }
   float ao=pointLight(A,max(.001,.027*A.z+.006))+pointLight(B,max(.001,.031*B.z+.006));
   c+=fire*power*ao*(.638+.451*gloss);
   c+=fire*hit*.38*exp(-9.*length(P.xy));
   c=mix(c,vec3(.077,.127,.161),1.-exp(-D*.000142));
  }else{
   if(k==10.||k==20.)c=carrier(P.xz,1.)+lamp*.053+grit*.074;
   if(k==11.){
     vec2 uv=P.xz;
     float edge=min(5.-abs(uv.x),4.-abs(uv.y));
     float rim=1.-smoothstep(.014,.34,edge);
     vec3 coat=vec3(.023,.065,.099)+vec3(.013,.032,.051)*exp(-abs(uv.x+.41*uv.y+1.)*.41);
     c=coat+.031*lamp+(.92*grit+.34*grain)*.016;
     c+=vec3(.034,.037,.041)*rim;
     c+=vec3(.15,.27,.44)*fr*.62;
     // Shallow lithography under the moving pulse. These feet become the
     // neighboring buildings at the next camera height.
     vec2 stride=vec2(.4,88./300.),cell=uv/stride;
     vec2 mask=abs(fract(cell-.5)-.5)*stride;
     vec2 aa=min(.066*vec2(1.),fwidth(uv)*.658);
     vec2 bars=1.-smoothstep(.005-aa,.005+aa,mask);
     vec2 stripe=1.-smoothstep(.006-aa,.006+aa,abs(mask-.021));
     float lot=rnd(floor(cell));
     float closeUp=1.-smoothstep(9.,16.,D);
     vec2 memory=step(vec2(.193,.217),fract(cell*vec2(6.,11.)));
     float routes=(bars.x+bars.y+.44*(stripe.x+stripe.y));
     float bus=exp(-sq(uv.x/.052));
     float stage=smoothstep(18.1,18.56,t);
     c+=vec3(.145,.296,.443)*(.041+.268*lot)*routes*stage;
     c+=vec3(.197,.341,.453)*(.053*lot+.037*closeUp*memory.x*memory.y);
     float rush=bell((t-23.564+.062*length(uv))/.196);
     float turn=exp(-length(uv)*.571);
     c+=mix(frost,fire,.61)*rush*routes*.266*turn;
     c+=fire*(.128*turn*bell((t-23.63)/.277)+.023*bus*stage);
   }
   if(k==12.){
     c=color*(.191+.176*diffuse+lamp*.887)+vec3(1.,.834,.535)*shine(r,L,31.)*.83;
     c+=vec3(1.,.617,.181)*pow(sat(.5+.5*dot(n,normalize(vec3(-.51,.49,.64)))),15.)*.73;
     c+=vec3(.393,.717,.932)*fr*.58;
   }
   if(k==15.){
     float u=uv0.x*tau;
     float lens=.074+.132*sq(sin(u*2.3+P.z*.82))+.074*cos(uv0.x*11.);
     c=vec3(.146,.319,.466)*lens+frost*(lamp*.28+.54*fr);
     c+=vec3(.153,.223,.264)*pow(.53+.47*cos(u*12.),6.);
     c+=vec3(.16,.351,.469)*shine(r,L,57.);
   }
   if(k==13.||k==16.||k==19.||k==24.){
     c*=vec3(.96,.826,.773)*(.607+.184*zone);
     c+=frost*.112*shine(r,L,24.);
   }
   if(k==26.||k==27.){
      bool racer=k==27.;
      float srcZ=racer?D1.z:C.z;
      float wake=P.z-srcZ;
      float alpha=racer?amp2:amp1;
      float burn=alpha*smoothstep(-.011,.032,wake)*exp(-max(0.,wake)*1.465);
      float core=alpha*bell(wake/.107);
      if(P.z>7.82&&(alpha<.01||D<.311||wake>1.262||wake<-.12))discard;
      vec3 glow=mix(vec3(1.,.463,.071),vec3(1.,.878,.414),racer?.753:.15);
      c=mix(c*(P.z>7.82?.23:.45),glow,.78*burn)+glow*(4.1*core+.768*burn);
      if(P.z>7.82)c+=glow*(.97+burn);
   }
   float lane=abs(P.x);
   float lead=guide(A.z,.084)+guide(B.z,.084);
   float depth=4.18;
   float perimeter=abs(P.x)+max(0.,depth-abs(P.z));
   float wake=(t-18.21)*6.62-perimeter;
   float trace=(bell(wake/.335)+bell((wake-2.18)/.335))*(1.-smoothstep(19.64,21.,t));
   float signal=(pointLight(A,.129)+pointLight(B,.129))*power;
   float phase=fract(P.x*27.+P.z*8.);
   if(k==14.){
    c=vec3(.183,.109,.043)+.063*lamp;
    c+=lead*power*vec3(2.86,1.34,.46);
    c+=vec3(.41,.172,.029)*smoothstep(15.3,17.7,t);
   }
   if(k==24.||k==16.||k==13.){
    float e=lead*exp(-.97*lane)*power;
    c+=fire*(trace*1.48+e*1.18);
    c+=fire*(.22+.083*phase)*smoothstep(17.,19.4,t);
   }
   if(k==12.||k==15.)c+=fire*lead*power*.488*exp(-lane);
   c+=fire*signal*1.314;
   if(t>11.06&&t<19.19){
     float f1=pointLight(C,.104)*amp1, f2=pointLight(D1,.114)*amp2;
     c+=vec3(1.,.531,.153)*(f1*.93+f2*1.35)+vec3(.89,.811,.421)*f2*.432;
   }
   c+=fire*trace*.284*exp(-abs(P.z-4.23)*2.8);
   c*=1.-.31*smoothstep(6.,11.,length(P.xz));
   c=mix(c,vec3(.019,.047,.071),1.-exp(-.009*D));
  }
  float opacity=1.;
  if(k==5.&&live>.0){
   // The visible wave clears the jacket progressively. Keep a thin
   // refracted rim in the light until the camera has crossed the wall.
   float travel=t-5.771+.012*clamp(P.z-12.1,.0,8.);
   opacity=1.-smoothstep(-.104,.082,travel-.026*fr+.017*grit);
  }
  frag=vec4(max(c,vec3(.0)),opacity);
 }`,'Ferrule')


 // Reflections and light transport are evaluated in a moving frame on the fiber.
 const silica=program(vs,shared+interfaceF+`
 vec3 fringe(float x,float width){
   vec3 u=(x+vec3(-.021,.0,.034))/width;
   return 1./(1.+u*u);
 }
 void main(){
  vec3 v=normalize(eye-P),n=normalize(N);
  float ndv=dot(n,v);
  bool inner=ndv<0.;
  float d=length(eye-P),z=P.z;
  float a=uv0.x*tau,z0=z*.311;
  vec3 r=reflect(-v,n);
  float wall=pow(1.-sat(abs(ndv)),2.7);
  float ripple=sin(a*3.+z*.654)*.47+.19*sin(1.47*z+1.5*a);
  float fall=abs(cos(a-.171*z+ripple*.38));
  float rim=pow(fall,98.)+.224*pow(fall,16.);
  float refr=pow(abs(sin(a*2.+z0*.52+sin(z0*2.2))),32.);
  float l1=z-A.z,l2=z-B.z;
  float light=bell(l1/.121)+bell(l2/.117);
  float frame=1.-smoothstep(8.,14.,t);
  vec2 g=vec2(z*.245,a*.661);
  float m=texture(dust,g).r;
  float var=sin(2.57*z+.814*sin(a*3.))*.21+.147*cos(a*4.+.617*z)+.14*refr;
  float wave=.523*sin(a*3.-.496*z+var)+.355*sin(4.*a+z*.467)+.413*cos(a*2.+.789*z);
  float caustic2=sin(3.*a+.292*z+1.67*wave)+sin(a*2.-z*.792)*.579;
  float caustic3=sin(5.*a-.57*z+.391*sin(a*9.-z*.162))+.413*cos(2.*a+z*.811+var*.65);
  float minWidth=max(.031,fwidth(wave));
  vec3 path=fringe(wave,minWidth)*vec3(.286,.554,.76);
  path+=fringe(caustic2,.054)*vec3(.314,.408,.612)*(.613+.391*sin(a*3.+.62*z));
  path+=fringe(caustic3,.039)*vec3(.492,.324,.226)*(.571+.38*cos(a-.31*z));
  path+=pow(sat(1.-abs(var)*1.67),6.8)*vec3(.037,.079,.148);
  path*=.45+.57*m;
  vec3 card=envLight(r,vec3(sin(z*.6),cos(z),0.),.16);
  vec3 c=vec3(.019,.063,.095)+(.302*wall+.12)*card;
  c+=vec3(.243,.641,.949)*(.52*rim+.163*refr+.064*ripple);
  c*=.731+.339*m;
  c+=vec3(.804,.801,.653)*shine(r,normalize(vec3(.729,.511,.637)),72.);
  float caustic=sin(a*3.+4.87*z+ripple)+sin(a*5.-z*1.53);
  float focus=1./(1.+148.*sq(caustic));
  float amber=bell((z-A.z)*2.1)+.71*bell((z-B.z)*2.21);
  float lantern=light*1.11+amber*(.193+.711*focus+.15*refr);
  c+=fire*lantern+vec3(1.,.832,.521)*light*rim*.88;
  c+=vec3(.128,.243,.372)*focus*.49;
  c+=path*(.91+.18*frame)*(.58+wall*.47);
  c+=vec3(.86,.447,.13)*fringe(caustic2,.096)*exp(-abs(l1)*1.3);
  c+=fire*.18*pow(abs(sin(a+z0*.519)),24.)*(.4+frame);
  float opacity=(inner?.67:.411)+wall*.231;
  opacity+=light*.281;
  opacity*=smoothstep(.011,.061,d);
  c=mix(c,vec3(.017,.051,.083),smoothstep(1.73,7.1,d)*.85);
  frag=vec4(max(c,vec3(.0)),sat(opacity));
 }`,'Silica')
 const opticLens=program(quadShader,shared+`
 in vec2 uv;
 out vec4 frag;
 uniform sampler2D film,zbuf;
 uniform float focus,iris,smear;
 float depth(vec2 p){return clipNear/max(1.e-8,1.-texture(zbuf,p).r);}
 vec3 glare(vec3 src,float pump){
  vec4 q=project(src);
  if(q.w<clipNear)return vec3(0.);
  vec2 delta=(uv-.5-q.xy/q.w*.5)*vec2(ar,1.);
  float size=env<.5?.021:.039;
  if(t>19.)size=.069;
  float radius=length(delta)/size;
  float crosshair=exp(-abs(delta.y)*371.-abs(delta.x)*7.3);
  vec3 c=fire*(.297*crosshair+.57/(1.+radius*radius*.45)+.184*exp(-radius*.21));
  c+=vec3(.872,.744,.473)*bell(radius*1.59);
  float occlude=smoothstep(1.012,1.57,q.w/max(.0001,depth(uv)));
  return c*power*pump*(1.-.87*occlude)*smoothstep(.001,.053,q.w);
 }
 void main(){
   vec2 q=uv-.5,st=q*vec2(ar,1.);
   float d=depth(uv);
   float coc=clamp(abs(1.-focus/d)*iris,0.,.018);
   float rad=max(.26/resolution.y,coc);
   // Prefilter the projected bokeh disk to keep subpixel bond highlights stable.
   float lod=max(0.,log2(rad*resolution.y*${small?'.57':'.418'}));
   float edge=dot(st,st);
   float grain=rnd(floor(gl_FragCoord.xy*.5));
   vec3 c=textureLod(film,uv,lod).rgb;
   float wt=1.;
   if(coc*resolution.y>.53||smear>.0007){
     vec2 p=vec2(cos(grain*.257),sin(grain*.257));
     for(int i=0;i<${small?7:15};i++){
       float u=(float(i)+.52)/${small?'7.':'15.'};
       p=mat2(-.73737,.67549,-.67549,-.73737)*p;
       vec2 idx=uv+rad*p*sqrt(u)/vec2(ar,1.)+q*(u-.5)*smear;
       vec3 b=textureLod(film,idx,lod).rgb;
       float gain=.77+3.11*b.g*b.g;
       c+=b*gain;
       wt+=gain;
     }
     c/=wt;
   }
   float sh=.128*exp(-sq((t-3.61)*1.67))+.14*hit;
   c+=glare(A,.95)+glare(B,.846);
   if(amp1>.006)c+=glare(C,amp1/max(power,.018))*vec3(1.,.967,.992);
   if(amp2>.006)c+=glare(D1,amp2/max(power,.018))*vec3(1.,1.36,1.83);
   float r=length(st);
   c+=fire*(.051*hit/(.023+r)+.164*sh*exp(-abs(st.y)*68.));
   c+=vec3(.228,.382,.531)*exp(-3.*dot(st-vec2(-.43,.61),st-vec2(-.43,.61)))*(.191+.48*(1.-env));
   c+=vec3(1.,.801,.56)*veil*(.48+.59/(.073+2.36*r));
   frag=vec4(c,1.);
 }`,'Optical depth')
 const glint=(t,at,w)=>exp(-((t-at)**2)/(w*w))
 const frame=t=>3900*exp(-1.12*t-.396*max(0,t-4.7)**2)
 function center(t){
   if(t<10.93)return 14.191+2.276*(10.93-t)**2
   if(t<11.26)return 14.191
   if(t<14.6){
    let u=sat((t-11.26)/3.34)
    return mix(14.191,7.72,smooth(u))+3.34*1.05*u*u*(1-u)
   }
   return 7.72-1.05*(t-14.6)+.083*(t-14.6)**2
 }
 function pulse(t){
   if(t<7.84){
     let k=3.56-t
     if(k>0)return wire(12.1*exp(1.33*k))
     return [0,0,12.1*exp(k*3.04)]
   }
   let k=14.36-t
   if(k>0)return fiber(7.8+.944*k+.268*k*k)
   let z=7.8+.944*k
   return [lineX(z),.148,z]
 }
 function view(t,ar,connection){
   let eye,aim,bank=0,zoom,focus,iris,smear,fw,rt,up
   let env=+(t>=7.84),clipNear,hit=glint(t,7.16,.075)+glint(t,7.49,.088)
   let veil=glint(t,7.84,.129),power=0,cut=1e6,portrait=max(1,.8/ar)
   if(!env){
     let d=frame(t),bend=sm(.14,2.18,t),entry=sm(3.66,5.96,t),close=sm(6.24,7.48,t)
     let align=sm(4.013,4.89,t)
     let x=-d*(.132+.117*sin(1.27*t+.73)+.19*sm(2.07,3.77,t))*bend*(1-.941*align)
     let y=d*(.101-.153*cos(t*1.36))*bend*(1-.902*align)
     eye=[x,y,d]
     aim=[0,0,sm(.68,3.56,t)*7.471*(1-sm(3.9,5.09,t))]
     bank=.067*sin(1.62*t)-.079*sm(2.85,4.35,t)+.141*entry
     zoom=(.411-.093*sm(1.,4.73,t)+.094*sm(5.2,7.69,t))*portrait
     clipNear=max(.000002,d*.0037)
     iris=.00073+.0039*sm(.48,2.54,t)+.0078*sm(3.09,4.96,t)-.0092*entry
     iris*=1-.65*glint(t,4.734,.361)
     smear=.057*(1-sm(1.05,3.55,t))+.029*sm(5.87,7.79,t)
     focus=hypot(...sub(eye,aim))*(.72+.28*sm(.3,2.72,t))
     cut=t<3.86?1e6:mix(94.,11.,sm(3.86,4.834,t))
     power=(1-sm(4.14,5.17,t))*(.89+.163*sm(.06,2.6,t))+.53*hit
     if(t>2.6&&t<6.35){
       // Settle onto a plane perpendicular to the motion of the plug.
       // The held geometry occupies identical short-side coordinates on
       // both gates. No cut or camera move while a finger seats the plug.
       const arrive=sm(2.6,HOLD,t),rise=sm(2.62,4.796,t)
       const u=sat((t-CLICK)/(5.952-CLICK)),r=.244
       const fly=(u<r?.5*u*u/r:u>1-r?1-r-.5*(1-u)*(1-u)/r:u-.5*r)/(1-r)
       const dive=sm(5.773,6.35,t)
       const angle=.867*(1.-fly),Z=mix(-1.65,8.,fly)
       const distance=mix(31.263,13.24,fly)
       const track=mix(d,Z+distance*cos(angle),sm(2.95,HOLD,t))
       const z=exp(mix(Math.log(track),Math.log(d),dive))
       const y=distance*sin(angle)
       const aimZ=mix(aim[2],Z,arrive)
       const pitch=mix(atan2(eye[1],eye[2]-aim[2]),angle,rise)
       const left=eye[0]*(1-rise)-1.317*sin(PI*arrive)
       const orbit=mix((track-aimZ)*tan(pitch),y,arrive)
       eye=[mix(left,eye[0],dive),mix(orbit*z/track,eye[1],dive),z]
       aim=[0,0,mix(aimZ*z/track,aim[2],dive)]
       bank=mix(bank,0.,rise*(1.-dive))-.069*sin(PI*fly)
       zoom=mix(zoom,.302/min(ar,1.),rise*(1.-dive))
       focus=hypot(...sub(eye,aim))
       clipNear=max(.000002,z*.0037)
       const stage=arrive*(1.-dive)
       iris=mix(iris,.00944+.00143*sm(CLICK,5.827,t),stage)
       smear*=1.-rise*(1.-dive)
       power=mix(power,.37+.041*cos(6.3*t),sm(3.79,4.71,t))
       power=mix(power,.0,sm(.43,.862,connection))
       power+=.79*sm(5.513,5.788,t)*(1.-sm(5.91,6.32,t))
       power*=1.-sm(6.27,6.35,t)
     }
   }else{
     let z=center(t)+.69*sm(12.733,14.54,t)*(1-sm(16.138,18.319,t)),u=t-7.84,p=fiber(z)
     let angle=.42+.81*u+.463*sin(2.13*u),exit=sm(11.67,13.61,t)
     let rad=.067+.017*sin(u*3.)+.47*exit
     let inside=[p[0]+rad*cos(angle),p[1]+rad*sin(angle),z]
     let out=[p[0]-.264*(1-sm(13.16,14.72,t)),p[1]+.32-.151*sm(13.32,14.59,t),z]
     eye=lerpVec(inside,out,exit)
     let look=fiber(z-.523-.273*exit)
     if(look[2]<7.81)look=[lineX(look[2]),.142,look[2]]
     aim=look
     bank=-.11+.452*sin(2.06*u)*(1.-exit)+.17*exit
     zoom=(.551+.067*cos(u*2.1)-.069*exit)*portrait
     iris=.0037+.009*exit
     smear=.032*(1.-sm(9.7,10.9,t))+.024*sm(11.,11.54,t)*(1.-exit)
     power=sm(8.,9.78,t)*(1.-sm(13.016,15.146,t)*.423)*(1.-.942*sm(16.09,17.34,t))*(1.-.673*sm(18.88,19.52,t))
     if(t>13.91){
       let e=sm(13.91,14.65,t),w=sm(15.62,18.97,t),xi=lineX(z)
       let target=max(4.316,z-.709-.24*w)
       let h=sm(14.1,14.82,t)*(1-sm(16.72,17.47,t))
       let ease=sm(13.921,15.348,t)*(1-sm(16.546,18.49,t))
       let c=[xi-.053*cos((t-14.24)*3.)+.179*ease,.296+.05*cos(t*2.19)+w*.714+.223*sm(15.41,14.13,t)+.166*ease,z+.44*w+.357*ease]
       let dest=[lineX(target)+.143*ease,.131+.119*h,target]
       eye=lerpVec(eye,c,e);aim=lerpVec(aim,dest,e)
       bank=mix(bank,.083*sin(t*3.12),e)
       iris=.014-.0037*w
       zoom=(.478-.059*sm(14.77,16.47,t)+.129*w+.067*h)*portrait
     }
     if(t>=18.12){
       let e=sm(18.12,22,t),u=e,a=max(6.4,6/ar)
       let altitude=(a/.42)*(1+.168*(1.-sm(21.412,24.,t)))
       eye=lerpVec(eye,[1.87*sin(PI*u),altitude,0],e)
       aim=lerpVec(aim,[0,0,0],e)
       bank=bank*(1-e)-.214*sin(PI*u)
       zoom=mix(zoom,.42,e)
       iris*=1-sm(18.22,21.66,t)
     }
     focus=hypot(...sub(eye,aim))
     clipNear=.006+.124*sm(18.71,22.,t)
   }
   fw=norm(sub(aim,eye))
   let X=hypot(fw[0],fw[2])<.00001?[1,0,0]:norm(cross(fw,ny))
   if(t>17.5)X=norm(cross(fw,lerpVec(ny,[0,0,-1],sm(17.5,21.,t))))
   let Y=cross(X,fw)
   rt=add(mul(X,cos(bank)),mul(Y,sin(bank)));up=cross(rt,fw)
   let u=max(0,t-11.36),zC=13.62-3.103*u+.358*u*u
   if(t>14.)zC=7.925-1.02*(t-14.)
   const C=runner(max(4.311,zC),1)
   let amp1=sm(11.27,11.516,t)*(1.-.79*sm(15.497,16.291,t))*(1-sm(17.04,17.804,t))
   let zD=6.893-1.23*max(0,t-15.759)
   const D1=runner(max(4.311,zD),2)
   const amp2=sm(15.52,15.83,t)*(1-sm(17.844,18.666,t))
   const shift=STROKE*(1.-connection)
   const press=sm(.44,.904,connection)*(1.-sm(.921,1.,connection))
   const live=sm(.954,1.,connection)
   const portraitLight=sm(2.62,4.356,t)*(1.-sm(6.122,6.295,t))
   function photon(lag){
    let time=t-lag
    if(t<=2.6||t>=6.35)return pulse(time)
    if(t<CLICK){
     let p=time<3.56?pulse(time):[0,0,mix(12.1,-10.713,sm(3.56,4.302,time))]
     p[2]+=shift*(1.-sm(12.25,41.8,p[2]))
     return p
    }
    let z=12.1*exp(-(t-5.771-.296*lag)*(4.6+4.8*sm(5.798,6.2,t)))
    let p=z>12.1?wire(z):[0,0,z]
    return lerpVec(p,pulse(time),sm(6.12,6.35,t))
   }
   return {t,ar,eye,fw,rt,up,zoom,focus,clipNear,env,power,hit,veil,cut,iris,smear,A:photon(0),B:photon(.33),C,D1,amp1,amp2,shift,press,live,portraitLight,resolution:[W,H],group:0}
 }
 let target
 return (t,ar,gesture)=>{
   let p=t>2.6&&t<6.35?gesture?.connection:undefined
   let connection=p==null?sat((t-HOLD)*2):sat(p)
   if(p!=null)t=HOLD+.5*connection
   if(!target||target.w!==W||target.h!==H){
    if(target)target.free()
    target=fb(W,H);target.w=W;target.h=H
   }
   const u=view(t,ar,connection)
   target.bind()
   gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)
   gl.depthMask(true);gl.clearColor(.018,.032,.048,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   solid(u,{alloy:maps.metal,dust:maps.concrete})
   if(t<7.84){
     if(t<6.21){patch();adapter();neighbors();endcap()}
     if(t<6.21){
       let frameW=u.eye[2]*u.zoom*max(1.23,ar)
       let m=frameW>51?0:frameW>17||t<5.873?1:2
       solid({group:2+m});(m===2||t>3.54?nearPorts:modules)([135,63,15][m])
     }
     if(t<2.64){solid({group:1});aisle(Math.ceil(u.eye[2]/600))}
     solid({group:5})
     if(t<6.21)plug()
     if(t>3.74)inside()
     if(t<6.06){
       if(t>5.54){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
       lead()
       if(t>5.54){gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);gl.depthMask(true)}
     }
   }else{
     if(t<16.43||t>18.49)bundle()
     if(t>12.4){bus();goldwork()}
     if(t>10.994&&t<18.724)forks()
     ground()
     if(t>17.72&&t<23.972){
       gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
       multiply(u);dendrite()
       gl.depthMask(true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
     }
     if(t<16.28||t>18.46){
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
      gl.depthMask(false)
      silica(u,{alloy:maps.metal,dust:maps.concrete});glass()
      gl.depthMask(true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
     }
   }
   gl.disable(gl.DEPTH_TEST)
   scene.bind()
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,target.t)
   if(u.iris>.00008){
     gl.generateMipmap(gl.TEXTURE_2D)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   }else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
   opticLens(u,{film:target.t,zbuf:target.d});full()
 }
}
