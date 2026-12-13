// The Foundry. One die width is the unit of length. The exposed wafer lies in
// the XZ plane. The long axis of the optical train runs down negative Z.
function makeForge(){
 const random=rng(741239),signs=[-1,1]
 const black=0x10161d,ink=0x071016,ceramic=0x252832,nickel=0xbac7ce,
       steel=0x788999,tin=0x434d56,pearl=0xf5eee0,brass=0xb69053,
       gilt=0xf6c45a,copper=0xc57143,amber=0xffab42,ice=0x9ddeff,
       aqua=0x77ccd0,blue=0x305684,gasket=0x161016,oxide=0x9d3619
 const height=3.10*2.5/tan(PI/20)
 const pitch=3.10,lead=-60
 // Etched masks. Draw the silicon floor plan once so that sub-pixel bus lines
 // filter naturally into the colour of the material as we leave the surface.
 function etch(){
  const d=paint(2048,2048),R=rng(13331)
  function rect(x,y,w,h,color){d.fillStyle=color;d.fillRect(x,y,w,h)}
  function frame(x,y,w,h,color,edge){
    d.lineWidth=edge;d.strokeStyle=color;d.strokeRect(x,y,w,h)
  }
  function trace(x,y,u,v,color,w=1){
    d.lineWidth=w;d.strokeStyle=color;d.beginPath();d.moveTo(x,y)
    let step=min(abs(v-y),abs(u-x))
    d.lineTo(x+step*Math.sign(u-x),y+step*Math.sign(v-y))
    d.lineTo(u,v);d.stroke()
  }
  rect(0,0,2048,2048,'#1a212e')
  for(let pair=0;pair<2;pair++){
   d.save()
   if(pair){d.translate(2048,2048);d.rotate(PI)}
   for(let row=0;row<5;row++){
    let y=136+row*358
    for(let tile=0;tile<4;tile++){
     let x=142+tile*213
     let hue=R()
     rect(x,y,208,352,'#626567')
     rect(x+1,y+1,205,349,'#161d29')
     rect(x+5,y+4,199,59,'#958171')
     for(let i=0;i<16;i++)rect(x+7+i*12.28,y+5,9,56,i%4===0?'#494e57':'#323033')
     for(let i=0;i<4;i++)for(let j=0;j<6;j++){
      let px=x+4+i*50,py=y+69+j*45
      rect(px,py,48,43,hue<.39?'#837354':'#566772')
      rect(px+2,py+2,44,39,hue>.6?'#423f40':'#2b343f')
      for(let k=0;k<5;k++)rect(px+4,py+4+k*7,38,4,R()>.82?'#b2a477':'#666876')
      if(R()>.72)rect(px+5,py+28,19,11,'#222531')
     }
     for(let i=0;i<6;i++)rect(x+7,y+339+i*1.64,193,.87,'#eac38f')
    }
   }
   for(let i=0;i<22;i++){
    let x=995+i*2.36
    rect(x,127,1.35,1793,i%4?'#eab37f':'#797581')
    rect(128,73+i*2.19,1784,1.32,i%4?'#c08a50':'#5f624d')
   }
   for(let j=0;j<72;j++){
    let x=125+j*25
    rect(x,33,18,28,'#b89560');rect(x+2,36,14,19,'#6f6656')
    rect(x+3,37,11,17,'#eace88')
    rect(33,x,28,18,'#b89560');rect(36,x+1,22,15,'#f1d088')
   }
   d.restore()
  }
  for(let i=0;i<16;i++){
   let x=R()*1554+91,y=157+R()*1601
   for(let j=0;j<8;j++)trace(x,y+2*j,x+281,y+2*j+121,'#d5a97888',.74)
  }
  rect(638,638,772,772,'#151f2b')
  for(let j=0;j<37;j++){
   let z=639+j*1.714
   frame(z,z,2048-2*z,2048-2*z,j%3===1?'#a58d62':'#364051',.91)
  }
  for(let i=0;i<4;i++){
   d.save();d.translate(1024,1024);d.rotate(i*PI/2)
   for(let j=0;j<40;j++){
    let a=4.19*j
    trace(-327+a,-323,16+a,-256,'#536269',1.68)
    trace(184+a,-329,242+a,-247,'#906644',1)
   }
   d.restore()
  }
  for(let i=0;i<17;i++){
   let z=i*1.5+1
   frame(z,z,2048-2*z,2048-2*z,i%4===0?'#c9b181':'#585356',.67)
  }
  for(let i=0;i<14300;i++){
   let x=R()*2046,y=R()*2046
   rect(x,y,R()*2.7,R()*1.9,R()>.65?'#fff2dc5d':'#060e19bd')
  }
  let bitmap=tex(d.canvas);d.canvas.width=d.canvas.height=1
  return bitmap
 }
 function dendrite(){
  const c=paint(1536,1536),R=rng(851672)
  c.fillStyle='#000';c.fillRect(0,0,1536,1536)
  c.translate(768,768)
  const point=(p,len,a)=>[p[0]+len*cos(a),p[1]+len*sin(a)]
  function poly(a,tint){
   c.fillStyle=tint;c.beginPath();c.moveTo(...a[0])
   for(let i=1;i<a.length;i++)c.lineTo(...a[i])
   c.closePath();c.fill()
  }
  function grow(p,a,l,w,n){
   let tip=point(p,l,a),k=point(p,.682*l,a)
   for(let s of signs){
    let b=point(p,.133*l,a)
    poly([p,point(b,w,a+PI*.5*s),point(k,.737*w,a+PI*.5*s),tip],s<0?'#3567bb':'#83bde4')
    poly([point(p,l*.083,a),point(k,.47*w,a+PI*.5*s),tip],s<0?'#c7efff':'#6cbeca')
   }
   if(n>0){
    let sequence=n===2?[[.216,.347],[.337,.25],[.43,.24],[.5,.184],[.568,.151],[.71,.235],[.79,.129],[.865,.082]]:
                           [[.27,.26],[.36,.238],[.451,.307],[.617,.191],[.742,.176]]
    for(let [f,b] of sequence){
     let start=point(p,l*f,a)
     for(let s of signs)grow(start,a+s*PI/3,l*b*(.946+.095*R()),w*(.231+1.01*b),n-1)
    }
   }
   let count=n>0?41:6
   for(let i=0;i<count;i++){
    let q=point(p,(i+.12)*l/count,a)
    poly([q,point(q,.028*l,a),point(q,(.317+R()*.67)*w,a+PI*.31*(i%2?1:-1))],i%3?'#f9fcff':'#72a8bb')
   }
  }
  for(let j=0;j<6;j++){
   grow([0,0],j*PI/3,698,32,2)
   grow([0,0],j*PI/3+PI/6,271,17,1)
  }
  for(let [r,k] of [[172,'#6aa1c6'],[163,'#eefaff'],[157,'#6ba5c1'],[143,'#5795b1'],[124,'#516a93'],[116,'#bfedff'],[107,'#344776'],[96,'#66a6d9'],[71,'#bdfdff'],[63,'#287ec0'],[27,'#edfaff']]){
   poly(Array.from({length:6},(_,j)=>point([0,0],r,j*PI/3)),k)
  }
  for(let j=0;j<6;j++){
   let a=j*PI/3
   poly([[0,0],point([0,0],149,a-.049),point([0,0],149,a+.049)],'#b0ebfe')
  }
  let bitmap=tex(c.canvas);c.canvas.width=c.canvas.height=1
  return bitmap
 }
 const silicon=etch(),crystal=dendrite()
 // Geometry with interpolated, turned normals. Faces store the BRDF, surface
 // function and a local UV for the plated edges of individual parts.
 function model(){
   let verts=[],index=[]
   function face(a,b,c,d,k,m=.68,r=.29,e=0,kind=0,normals=null,coords=null){
    let id=verts.length/15
    let n=norm(cross(sub(b,a),sub(d,a))),t=hex(k),points=[a,b,c,d]
    for(let i=0;i<4;i++){
     let uv=coords?coords[i]:[(i===1||i===2)?1:0,i>1?0:1]
     verts.push(...points[i],...(normals?normals[i]:n),...t,m,r,e,kind,...uv)
    }
    index.push(id,id+1,id+2,id,id+2,id+3)
   }
   function box(x,y,z,w,h,d,k,m,r,e,kind,theta=0){
    const c=cos(theta),s=sin(theta)
    const p=(a,b,u)=>[x+.5*(w*a*c+d*u*s),y+h*b*.5,z+.5*(d*u*c-w*a*s)]
    const A=p(-1,-1,1),B=p(1,-1,1),C=p(1,1,1),D=p(-1,1,1)
    const E=p(-1,-1,-1),F=p(1,-1,-1),G=p(1,1,-1),H=p(-1,1,-1)
    for(let q of [[A,B,C,D],[F,E,H,G],[B,F,G,C],[E,A,D,H],[D,C,G,H],[E,F,B,A]])face(...q,k,m,r,e,kind)
   }
   function turn(profile,n=96,x=0,y=0,z=0,axis=1,a0=0,a1=TAU){
    const pt=(r,h,a)=>axis===1?[x+r*cos(a),y+h,z+r*sin(a)]:[x+r*cos(a),y+r*sin(a),z+h]
    for(let j=1;j<profile.length;j++){
      let [r,h]=profile[j-1],[u,v,k,m,g,e,kind]=profile[j]
      if(h===v&&r===u)continue
      let s=norm([v-h,r-u])
      const N=a=>axis===1?[s[0]*cos(a),s[1],s[0]*sin(a)]:[s[0]*cos(a),s[0]*sin(a),s[1]]
      for(let i=0;i<n;i++){
       let a=mix(a0,a1,i/n),b=mix(a0,a1,(i+1)/n)
       let na=N(a),nb=N(b)
       face(pt(r,h,a),pt(r,h,b),pt(u,v,b),pt(u,v,a),k,m,g,e,kind,[na,nb,nb,na])
      }
    }
   }
   function tube(path,radius,style,n=8){
    let prev=null
    for(let j=0;j<path.length;j++){
     let p=path[j],t=norm(sub(path[min(j+1,path.length-1)],path[max(0,j-1)]))
     let a=prev?norm(cross(t,prev.b)):norm(cross(t,abs(t[1])>.98?[1,0,0]:[0,1,0])),b=cross(a,t)
     let vp=[],vn=[]
     for(let i=0;i<n;i++){
      let v=add(mul(a,cos(i*TAU/n)),mul(b,sin(i*TAU/n)))
      vp.push(add(p,mul(v,radius)));vn.push(v)
     }
     if(prev)for(let i=0;i<n;i++){
      let h=(i+1)%n,v=j/(path.length-1),u=(j-1)/(path.length-1)
      let [k,m,r,e,kind]=style
      face(prev.vp[i],prev.vp[h],vp[h],vp[i],k,m,r,e,kind,[prev.vn[i],prev.vn[h],vn[h],vn[i]],[[u,i/n],[u,(i+1)/n],[v,(i+1)/n],[v,i/n]])
     }
     prev={vp,vn,b}
    }
   }
   function finish(){let m=mesh(verts,[3,3,3,4,2],index);verts=[];index=[];return m}
   return {face,box,turn,tube,finish}
 }
 const m=model()
 // Wafer carrier. The registration cut is at the front. Tiny steel vacuum
 // valves remain visible under the sockets as the die lattice lifts clear.
 m.turn([[0,-.28],[8.534,-.28,black],[8.552,-.269,brass],[8.56,-.167,steel],
  [8.482,-.162,nickel],[8.481,-.082,ceramic],[8.435,-.067,brass],
  [8.435,-.021,black],[8.428,-.011,copper],[8.416,0,nickel,.9,.16],[0,0,tin,.72,.19,0,2]],256)
 m.turn([[0,-.373],[8.24,-.373,black,.2,.6,0,19],[8.46,-.368,tin],[8.69,-.319,steel],
  [8.72,-.266,nickel],[8.75,-.261,tin],[8.75,-.361,gasket],[8.977,-.361,tin],
  [8.979,-.267,black],[9.019,-.256,brass],[9.019,-.137,ceramic],
  [9.053,-.088,nickel],[9.56,-.088,tin],[9.59,-.137,steel],[9.59,-.248,black],[9.96,-.248,ceramic],
  [10,-.305,steel],[10,-.61,tin],[10.009,-.64,nickel],[10.035,-.738,ice,.31,.263,.76,7],
  [10.036,-.777,black],[10.091,-.794,brass],[10.091,-1.13,steel],[9.928,-1.33,black],
  [9.66,-1.42,gasket],[9.66,-2.68,tin,.83,.37,0,4],[10.07,-2.747,steel],
  [10.11,-3.12,black],[10.38,-3.18,brass],[10.38,-4.75,tin],[0,-4.75,black]],192)
 for(let j=0;j<24;j++){
  let a=j*TAU/24
  m.turn([[8.79,-.259],[8.94,-.259,j%6===1?amber:ice,.07,.31,j%6===1?1.47:.57,7]],7,0,0,0,1,a,a+.193)
  m.turn([[0,-.077],[.071,-.077,gasket],[.077,-.071,nickel],[.136,-.071,steel],
    [.136,-.087,black]],10,9.336*cos(a),0,9.336*sin(a))
 }
 const wafer=m.finish()
 // Glass is a shallow asphere. The retaining ring nests outside its edge.
 let glass=[[0,0]]
 for(let i=1;i<=20;i++)glass.push([i*.036,.117*(i/20)**2+.014*(i/20)**4,blue,.74,.054,0,3])
 m.turn([...glass,[.734,.131,gilt,.87,.183],[.744,.132,black],[.753,.047,ceramic],
  [.772,.029,brass],[.795,.024,nickel],[.82,.024,black],[.82,.091,black],[.831,.088,gilt],
  [.84,.067,amber,.23,.268,.7,7],[.877,.075,black],[.906,.062,tin],[.928,.11,nickel,.91,.112],
  [.971,.109,ceramic],[.978,.19,steel],[.991,.193,nickel],[1.027,.242,tin],[1.031,.274,brass],
  [1.095,.297,black],[1.125,.342,steel],[1.125,.397,brass],[1.134,.411,nickel],[1.134,.721,ceramic,.67,.27,0,4],
  [1.123,.743,steel],[1.119,.784,black],[1.171,.813,brass],[1.271,.814,nickel],
  [1.274,.947,tin],[1.252,1.028,ceramic],[1.252,1.167,black],[1.344,1.166,steel],
  [1.344,1.22,nickel],[1.417,1.291,ceramic],[1.417,1.386,tin],[1.421,1.432,black],
  [1.421,1.77,steel,.76,.25,0,4],[1.45,1.799,nickel],[1.591,1.799,black],
  [1.643,1.866,nickel],[1.643,1.915,steel],[1.627,1.956,gasket],[1.694,2.006,copper],
  [2.035,2.254,ceramic],[2.266,2.299,steel],[2.338,2.42,nickel],
  [2.338,2.517,black],[2.309,2.565,brass],[2.308,2.921,ceramic,.74,.252,0,4],
  [2.346,2.953,tin],[2.346,3.021,black],[2.504,3.03,steel],[2.568,3.109,nickel],
  [2.642,3.331,black],[2.642,3.363,gilt],[2.642,4.53,ceramic],[2.758,4.551,nickel],
  [2.768,4.603,gasket],[2.937,4.772,black],[3.1,4.845,steel],
  [3.1,5.803,tin,.78,.22,0,4],[2.884,5.94,nickel],[2.82,13.,black]],148)
 for(let j=0;j<12;j++){
  let a=j*TAU/12
  for(let [r,h,w,c] of [[.847,.057,.014,amber],[1.269,1.095,.032,ice],[2.659,3.376,.083,amber]]){
   m.turn([[r,h],[r,h+w,c,.18,.28,.94,7]],10,0,0,0,1,a,a+.441)
  }
  m.turn([[0,1.778],[.061,1.778,ink],[.076,1.764,tin],[.119,1.766,steel],
    [.121,1.812,nickel]],10,1.532*cos(a),0,1.532*sin(a))
  m.turn([[0,3.71],[.146,3.71,gasket],[.193,3.81,brass],[.193,4.536,steel],
    [.213,4.582,nickel],[.213,6.649,ceramic],[.24,6.791,brass],[.24,8.83,nickel]],18,3.184*cos(a),0,3.184*sin(a))
  for(let i=0;i<6;i++){
   let b=a+i*.035
   m.box(2.674*cos(b),3.965,2.674*sin(b),.049,.949,.057,i===2?steel:tin,.81,.31,0,0,-b)
  }
  for(let i=0;i<2;i++){
   let b=a+.298+i*.083
   m.tube(Array.from({length:17},(_,k)=>{
    let u=k/16,r=2.365+1.965*sin(PI*.929*u)+.272*u,phi=b+.38*u
    return [r*cos(phi),2.739+8.17*u,r*sin(phi)]
   }),.086,[i===0?black:brass,.61,.238],9)
  }
 }
 const objective=m.finish()
 // Three-jaw kinematic wafer holder with an independently retractable lip.
 m.box(.0,-.154,9.083,1.042,.26,1.173,black)
 m.box(.0,-.027,8.986,.931,.195,.992,steel)
 m.box(0,.029,8.784,.841,.139,.82,ceramic)
 m.box(0,.103,8.746,.793,.046,.799,nickel)
 m.box(0,.131,8.723,.605,.031,.626,black)
 for(let s of signs){
  m.box(.294*s,-.277,9.958,.162,.617,1.37,tin)
  m.turn([[0,.134],[.034,.134,gasket],[.062,.146,brass],[.066,.088,black]],8,.337*s,0,8.871)
 }
 const grip=m.finish()
 // A small number of real room panels give the reflections on the glass
 // and wafer a source. The larger chamber drops away behind this one.
 for(let s of signs){
  for(let j=0;j<12;j++){
   let z=12-j*3.771,d=3.729,r=13.95+max(0,j-7)*1.597
   m.box(s*r,5,z,.31,26,d,ceramic)
   m.box(s*(r-.234),5,z-.483,.4,26,.326,tin)
   m.box(s*(r-.478),7.713,z-.476,.14,20,.079,brass)
   for(let k=0;k<5;k++){
    m.box(s*(r-.174),1.812,z+.126+k*.296,.048,7.619,.143,steel)
   }
   m.box(s*(r-.273),1.218,z-.764,.089,6.45,.098,j%3?ice:amber,.32,.25,1.8,7)
   m.box(s*(r-.268),8.639,z-.768,.091,4.81,.096,pearl,.35,.18,.76,7)
   for(let y of [-1.68,2.464,10.71]){
     m.box(s*(r-.692),y,z,.424,.511,d,black)
     m.box(s*(r-.931),y+.087,z,.071,.079,d-.12,y>9?ice:amber,.25,.254,.631,7)
   }
  }
  for(let i=0;i<8;i++){
   let x=s*(2.21+1.586*i)
   m.box(x,19.16,-5.57,1.525,.3,35.8,ceramic)
   m.box(x,18.968,-6.19,.112,.092,30.7,i%2?ice:pearl,.47,.23,1.36,7)
   m.box(x,-3.46,-8.92,.691,1.64,38,black)
   m.box(x,-2.593,-8.92,.085,.08,38,brass)
  }
 }
 for(let i=0;i<14;i++){
  let x=i*2-13
  m.box(x,15.48,-24,1.96,7.08,.61,ceramic)
  m.box(x,15.29,-23.53,.17,6.1,.47,i%4?ice:amber,.17,.46,1.54,7)
  m.box(x,11.94,-23.933,1.617,.444,.481,black)
 }
 // Portal above and below the moving lattice. Keep the flight path open.
 m.box(0,11.6,-23.55,26.63,.61,2.12,black)
 const chamber=m.finish()
 // A diced wafer has a polished kerf, two buried strata, and a copper base.
 // Local origin is on the top surface, right at the centre of the etched ice.
 function die(simple=false){
   const half=.494
   m.face([-half,0,half],[half,0,half],[half,0,-half],[-half,0,-half],tin,.78,.154,0,1)
   for(let i=0;i<4;i++){
     let a=PI*.5*i,c=cos(a),s=sin(a)
     const p=(x,y,z)=>[x*c+z*s,y,z*c-x*s]
     function rim(w,y,h,l,k){m.face(p(-w,y,w),p(w,y,w),p(h,l,h),p(-h,l,h),k,.79,.243)}
     if(!simple){
      rim(.494,0,.498,-.004,nickel)
      rim(.498,-.004,.498,-.018,black)
      rim(.498,-.018,.498,-.024,brass)
      rim(.498,-.024,.498,-.059,blue)
      rim(.498,-.059,.482,-.066,gilt)
     }else rim(.494,0,.494,-.066,brass)
   }
   if(!simple){
    m.box(0,-.068,0,.955,.017,.955,ceramic)
    for(let i=0;i<9;i++)for(let j=0;j<9;j++)m.box((i-4)*.099,-.084,(j-4)*.099,.048,.027,.048,gilt,.854,.185)
   }
 }
 die()
 const shard=m.finish()
 die(true)
 const distantShard=m.finish()
 // At each magnification the board has the same socket and bus topology.
 // Flat details fuse into the circuit image at the two distant levels.
 function board(level){
  m.box(0,-.354,0,3.063,.691,3.063,ink,.381,.407)
  m.face([-1.495,0,1.495],[1.495,0,1.495],[1.495,0,-1.495],[-1.495,0,-1.495],0x1c3c43,.47,.283,0,6)
  m.box(0,.057,0,1.743,.109,1.743,ceramic)
  m.box(0,.119,0,1.616,.014,1.616,tin,.71,.383)
  m.box(0,.132,0,1.491,.014,1.491,black)
  m.box(0,.144,0,1.016,.017,1.016,brass,.72,.32)
  if(level===2){
   for(let i of signs){
    m.box(i*1.342,.148,-.051,.246,.305,2.53,tin,.61,.227,0,9)
    m.box(i*1.127,.143,0,.041,.066,2.889,amber,.48,.235,.77,13)
    m.box(0,.136,i*1.193,1.88,.253,.473,ceramic,.751,.256,0,9)
    m.box(0,.205,i*1.432,1.911,.056,.036,brass)
   }
   return
  }
  m.box(0,.14,0,.997,.014,.997,black)
  for(let i=0;i<4;i++){
   let theta=i*PI/2,c=cos(theta),s=sin(theta)
   function rail(x,y,z,w,h,d,k,m0=.667,r=.264,e=0,kind=0){
    m.box(x*c+z*s,y,z*c-x*s,w,h,d,k,m0,r,e,kind,theta)
   }
   rail(0,.113,.839,1.682,.061,.037,brass)
   rail(.026,.145,.742,1.218,.037,.116,ceramic)
   rail(.003,.162,.74,1.167,.012,.071,gilt)
   rail(.032,.084,.943,1.813,.073,.097,black)
   rail(.019,.128,.941,1.781,.017,.058,amber,.43,.231,.64,13)
   rail(1.453,.022,-.176,.062,.079,2.613,nickel)
   rail(1.399,.026,-.139,.012,.082,2.112,copper)
   for(let j=0;j<3;j++){
    let x=(j-1)*.638
    rail(x,.123,1.196,.56,.207,.337,black)
    rail(x,.233,1.196,.536,.032,.301,tin,.696,.354,0,9)
    rail(x,.147,1.018,.43,.167,.021,copper)
    if(!level){
     for(let n=0;n<8;n++){
      rail(x+(n-3.5)*.062,.269,1.196,.034,.047,.292,steel,.84,.253)
      rail(x+(n-3.5)*.062,.073,1.395,.018,.027,.07,gilt)
     }
    }
   }
   rail(1.159,.041,1.15,.383,.061,.434,ceramic)
   if(level){
    rail(1.159,.101,1.15,.241,.127,.307,nickel)
    rail(.001,.157,.69,1.141,.04,.13,gilt,.773,.301,0,9)
    continue
   }
   for(let j=0;j<36;j++){
    let x=(j-17.5)*.032
    rail(x,.174,.744,.0234,.013,.062,gilt,.84,.214)
    rail(x,.159,.803,.012,.01,.049,brass)
   }
   for(let j=0;j<11;j++){
    let x=(j-5.)*.157
    rail(x,.021,.897,.116,.033,.071,steel)
    rail(x,.04,.897,.081,.012,.069,j%3?ceramic:0x8e563b)
   }
   for(let j=0;j<6;j++){
    let x=(j-2.5)*.162
    rail(x,.141,.623,.112,.029,.062,steel)
    rail(x,.156,.623,.087,.018,.061,gasket)
   }
   for(let side of [.596,.795]){
    for(let j=0;j<4;j++){
     let z=.579+j*.052
     rail(side,.163,z,.108,.059,.031,nickel)
     rail(side,.198,z,.035,.01,.027,ceramic)
    }
   }
   let px=1.151*(s+c),pz=1.151*(c-s)
   m.turn([[0,.083],[.159,.083,black],[.161,.109,nickel],
    [.124,.139,ceramic],[.123,.296,0x39424b],[.122,.313,brass],
    [.12,.325,nickel],[0,.325,steel]],20,px,0,pz)
   rail(1.151,.326,1.151,.008,.003,.183,ink)
   rail(1.151,.327,1.151,.181,.003,.006,tin)
   for(let f=0;f<3;f++){
    rail(.623+f*.061,.121,.827,.029,.016,.023,f===2?ice:amber,.18,.23,1.49,13)
   }
  }
 }
 board(0)
 const boards=m.finish()
 board(1)
 const cards=m.finish()
 board(2)
 const rack=m.finish()
 // Side supports grow up, then the copper heat spreaders index forward.
 for(let s of signs){
   m.box(1.35*s,.112,0,.239,.249,2.714,black)
   for(let j=0;j<4;j++){
    let z=(j-1.5)*.677
    m.box(1.353*s,.448,z,.292,.669,.651,tin,.79,.314,0,9)
    m.box(1.352*s,.789,z,.293,.027,.659,copper)
    m.box(1.352*s,.808,z,.236,.022,.572,steel,.81,.263,0,9)
    m.box(1.196*s,.697,z,.034,.053,.389,ice,.154,.267,.71,13)
   }
 }
 const sinks=m.finish()
 // One drawn wire for each bond. A travelling meniscus forms at its tip.
 m.tube(Array.from({length:33},(_,i)=>{
   let t=i/32
   return [.436+.307*t,.224-.041*t+.131*sin(t*PI)**.823+.029*sin(t*TAU),0]
 }),.0035,[gilt,.934,.186,0,8],10)
 for(let k of [16,17]){
  m.turn([[0,-.0057],[.0053,-.004,gilt,.91,.149,0,k],[.0071,-.002,gilt,.91,.156,0,k],
    [.0072,.001,gilt,.91,.14,0,k],[.0051,.0046,gilt,.91,.136,0,k],
    [0,.0059,gilt,.91,.153,0,k]],10)
 }
 const whisker=m.finish()
 m.tube(Array.from({length:13},(_,i)=>{
   let t=i/12
   return [.436+.307*t,.224-.041*t+.131*sin(t*PI)**.823+.029*sin(t*TAU),0]
 }),.0047,[gilt,.93,.183,0,18],5)
 const bond=m.finish()
 // Twenty longitudinal equipment spines enclose the train of optics.
 // The narrow gaps between circuit boards carry deeper service runs.
 const section=pitch*2.5
 for(let i=0;i<12;i++){
   let z=-30.62-i*15.5
   m.box(section,-.63,z,.897,1.14,15.49,black)
   m.box(section,.291,z,.621,.714,15.462,ceramic)
   m.box(section,.685,z,.57,.094,15.464,nickel)
   m.box(section,.773,z,.557,.078,15.448,ink)
   m.box(section,.822,z,.188,.049,15.356,amber,.41,.373,.62,13)
   for(let j=0;j<4;j++){
    m.box(section+.157,.938,z-j*3.873+5.821,.075,.267,.572,tin)
   }
   for(let s of signs){
    m.tube([[section+.35*s,.412,z-7.745],[section+.35*s,.412,z+7.745]],.098,[s>0?brass:steel,.84,.185],8)
    m.box(section+.308*s,.776,z,.034,.012,15.499,gilt)
   }
 }
 // Alternating transfer manifolds project off the wall like flying buttresses.
 for(let i=0;i<5;i++){
  let z=-78.6-i*27.9
  m.box(0,.433,z,15.5,1.312,.63,black)
  m.box(0,1.091,z,15.47,.13,.647,nickel)
  m.box(0,1.221,z,15.49,.144,.568,tin,.79,.335,0,9)
  m.box(0,1.305,z+.089,15.46,.049,.107,i%2?amber:ice,.283,.263,1.17,13)
  for(let j=-2;j<=2;j++){
   m.box(pitch*j,1.559,z,.882,1.283,1.146,ceramic)
   m.box(pitch*j,2.24,z,.883,.12,1.179,steel)
   m.box(pitch*j,2.48,z,.416,.472,.629,black)
   m.box(pitch*j,2.699,z,.317,.178,.409,brass)
   m.box(pitch*j,2.334,z+.583,.442,.067,.09,ice,.24,.39,.91,13)
  }
  for(let side of signs){
   m.box(section*side,2.412,z,1.27,4.83,1.77,tin,.91,.24,0,9)
   m.box(section*side,4.788,z,1.357,.228,1.894,steel)
   m.box(section*side,4.969,z,.989,.126,1.579,black)
   for(let j=0;j<3;j++){
    let d=(j-1)*.312
    m.box(section*side+d,5.19,z,.178,.439,1.28,copper)
   }
   for(let j=0;j<7;j++){
    let d=(j-3)*.11
    m.tube(Array.from({length:16},(_,k)=>{
      let u=k/15
      return [side*(section-.319*u)+d,4.716-4.26*u+.762*sin(PI*u),z+13.281*u]
    }),.049,[j%3?steel:brass,.83,.197],5)
   }
  }
 }
 const spines=m.finish()
 // A reducing train of concentric lenses is mounted at the end of the bore.
 function lathe(profile,n=140,z=0){
   m.turn(profile,n,0,height,z,2)
 }
 lathe([[0,-22.9],[33,-22.9,ink],[33,-23.5,tin],[37.1,-23.5,black]])
 // Panel cover at the far end of the sleeve. Light catches the inside
 // bevels first, then the moving iris becomes visible.
 lathe([[54,-211],[49,-211,black],[47,-209.92,nickel],[46.23,-209.91,ceramic],
  [46.04,-209.82,ice,.412,.26,1.52,7],[45.61,-209.81,ceramic],[44.93,-210.68,steel],
  [44.87,-211.52,tin,.83,.26,0,4],[44.24,-211.89,nickel],[43.04,-211.96,copper],
  [42.37,-211.996,black],[42.05,-212.77,steel],[41.0,-212.92,amber,.17,.26,1.2,7],
  [40.71,-212.93,tin],[40.47,-213.36,black],[39.56,-213.39,nickel],[39.31,-213.46,brass],
  [39.17,-213.81,black],[35.1,-213.95,tin,.78,.39,0,9],[34.72,-214.62,nickel],
  [34.43,-214.63,ceramic],[34.26,-214.78,steel],[32.03,-214.78,black],
  [31.97,-214.779,ice,.35,.23,1.14,7],[31.67,-214.82,nickel],[31.36,-215.29,tin],
  [30.12,-215.73,gasket],[29.78,-216.09,nickel],[29.56,-216.17,brass],[28.87,-216.19,black],
  [28.5,-216.27,amber,.289,.362,.765,7],[27.93,-216.38,ceramic],
  [27.3,-216.39,steel],[27.04,-216.63,nickel],[26.52,-216.75,black],
  [26.26,-216.92,gilt],[26.17,-217.89,tin],[27.27,-221.19,black],
  [22.89,-226.26,steel],[22.54,-226.46,ice,.31,.227,1.059,7],[22.49,-226.68,black],
  [22.05,-227.21,nickel],[22.034,-228.33,tin],[25.02,-228.71,black]],240)
 for(let j=0;j<48;j++){
  let a=j*TAU/48
  m.turn([[27.52,0],[28.56,.093,j%3?brass:amber,.54,.291,j%3?.33:1.36,7]],
       8,0,height,-216.296,2,a,a+.078)
  m.turn([[0,.18],[.26,.18,gasket],[.27,.24,nickel],[.44,.24,steel],[.49,.0,black]],
       8,31.06*cos(a),height+31.06*sin(a),-215.29,2)
 }
 const vestibule=m.finish()
 // Overlapping shutter leaves. A polished edge follows each spiral.
 for(let j=0;j<22;j++){
  const blade=(u,v,dz=0)=>{
   let a=-.732*u+.394*v,r=.656+26.92*u
   return [r*cos(a),r*sin(a),.32*v-.264*u+dz]
  }
  let u=j/22,b=(j+1)/22
  for(let [x,y,c] of [[0,.031,black],[.031,.042,brass],[.042,.873,tin],[.873,.944,steel],[.944,.973,nickel],[.973,1,black]]){
   m.face(blade(u,x),blade(b,x),blade(b,y),blade(u,y),c,.726,.279,0,15)
  }
  if(j===0)m.face(blade(0,0),blade(0,1),blade(.022,1,.018),blade(.022,0,.018),gilt,.872,.14)
 }
 const blade=m.finish()
 // Sections of the glass chamber. Ring repeats use different bearing depths.
 for(let j=0;j<18;j++){
  let z=-230-22.83*j
  let k=j%3,f=j/17
  lathe([[28,1],[26,.97,black],[25.8,.83,steel],[25.66,.56,nickel],[25.51,.331,tin],
   [25.51,-1.46,ceramic],[25.47,-1.82,brass],[24.674,-1.831,nickel],[23.582,-2.016,black],
   [23.46,-2.258,k===0?amber:ice,.33,.31,1.216,7],[22.916,-2.347,tin],
   [22.516,-2.59,nickel],[22.509,-3.018,black],[22.414,-3.734,steel],[23.03,-4.488,ceramic],
   [23.63,-5.673,blue,.418,.213,0,9],[23.631,-11.718,black],[23.57,-12.27,tin],
   [23.167,-12.37,nickel],[23.164,-12.511,ice,.283,.221,.85,7],
   [23.612,-12.711,steel],[25.57,-14.173,ink],[25.562,-21.883,tin,.76,.25,0,4]],100,z)
  if(j%3!==0)continue
  for(let i=0;i<23;i++){
   let a=i*TAU/23+f*.522
   m.turn([[16.38,-4.021],[18.32,-4.214,tin],[18.35,-3.913,nickel],[22.79,-3.41,black],
    [22.78,-4.182,steel],[16.83,-4.757,tin]],7,0,height,z,2,a,a+.118)
  }
 }
 lathe([[24,0],[17,.317,ink],[16,.424,nickel],[15,.14,black],[14.931,-1.33,steel],
  [14.881,-1.479,ice,.321,.239,1.238,7],[14.78,-1.781,black],[14.38,-2.028,nickel],
  [13.951,-2.517,tin],[13.873,-3.013,black],[13.172,-3.817,copper],[12.93,-4.041,gasket],
  [12.72,-4.12,ice,.33,.29,1.743,7],[12.61,-4.38,tin],[12.459,-5.773,ceramic],
  [12.329,-6.938,black],[12.045,-7.282,nickel],[11.364,-7.482,ink]],136,-640)
 const sleeve=m.finish()
 // Parametric tubes. The corresponding frames in the vertex shader sweep
 // these in bundles along the inside of the chamber.
 function sweepMesh(N,rings){
   for(let i=0;i<rings;i++)for(let j=0;j<N;j++){
    let p=(r,s)=>[cos(TAU*r/N),sin(TAU*r/N),s/rings]
    m.face(p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1),steel,.71,.176,0,10)
   }
 }
 sweepMesh(9,168)
 const glassFibres=m.finish()
 // Small copper arteries between ranks on adjacent boards.
 sweepMesh(6,24)
 const links=m.finish()
 const camera=`
 uniform vec3 eye,F,X,U;
 uniform vec2 res;
 uniform float ar,zoom,T,clipNear,focus,aperture,headY,glide,lift,mode;
 uniform vec3 lightU,lightV,lightW,lightCenter;
 uniform float span,renderPass,reflectionY,shine,shadowEase;
 const float pi=3.14159265359,tau=6.28318530718;
 const float R=${height.toFixed(9)},pitch=3.1,lead=-60.;
 const vec3 warm=vec3(1.,.55,.188),cold=vec3(.353,.693,1.),chalk=vec3(.944,.926,.863);
 float sat(float x){return clamp(x,0.,1.);}
 float sq(float x){return x*x;}
 mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 float hash(vec2 p){
  vec3 v=fract(vec3(p.xyx)*vec3(.1273,.1174,.1531));
  v+=dot(v,v.zxy+24.71);
  return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1.)),f.x),f.y);
 }
 vec4 project(vec3 p){
   vec3 d=p-eye;
   float w=dot(d,F);
   return vec4(dot(d,X)/(zoom*ar),dot(d,U)/zoom,w*1.000005-clipNear*2.,w);
 }
 vec3 projector(vec3 p){
   vec3 d=p-lightCenter;
   return vec3(dot(d,lightU),dot(d,lightV),.414*dot(d,lightW))/span;
 }
 vec3 ray(vec2 q){return normalize(F+zoom*((2.*q.x-1.)*ar*X+(2.*q.y-1.)*U));}
 float cradle(vec2 k){return 13.61+length(k*vec2(.587,1.))*.113;}
 float write(float radius){return exp(-abs(radius-(T-4.76)*10.42)*1.827);}
 float firstRing(){return smoothstep(18.397,19.773,T);}
 float lastRing(){return smoothstep(24.583333,25.113,T);}
 // Resolve each train of light in the same optical coordinates as its
 // miniature lens ghosts. Adjacent strands share a clock and differ in phase.
 float transit(float id){
  float row=id>=216.?floor((id-216.)/5.)+24.:floor(id/9.);
  float first=hash(vec2(row,12.819));
  float jitter=hash(vec2(id,1.336));
  float speed=164.+31.*hash(vec2(row,3.663));
  return (T-19.016-.584*first)*speed-jitter*16.;
 }
 vec3 sparks(float id){
   float seed=hash(vec2(id,4.661));
   vec3 honey=mix(vec3(1.,.258,.043),vec3(1.,.628,.174),seed);
   vec3 blue=mix(vec3(.099,.448,1.),vec3(.356,.923,1.),seed);
   float coldness=smoothstep(21.,23.278,T);
   return mix(honey,blue,mix(step(.917,seed),step(.157,seed),coldness));
 }
 float energy(float id){
   float a=hash(vec2(id,7.717));
   float b=hash(vec2(id,3.659));
   float activeRow=.173+1.267*smoothstep(.376,.731,a);
   float onset=smoothstep(18.883,19.581,T);
   float retreat=1.-smoothstep(23.526+b*.43,24.497,T);
   return activeRow*onset*retreat;
 }
 vec3 filament(float id,float u){
  bool liner=id>=216.;
  float lane=liner?mod(id-216.,5.):mod(id,9.);
  float bundle=liner?floor((id-216.)/5.):floor(id/9.);
  float seed=hash(vec2(bundle,8.839));
  float s=1.+.337*smoothstep(.857,1.,u);
  float count=liner?17.:24.;
  float a=bundle*tau/count;
  float bend=4.364*u-.601*sin(11.227*u)+.732*cos(4.738*u)-.37;
  a+=liner?-bend*.72:bend;
  float radial=liner?9.97+.441*cos(31.03*u+5.*seed):
     14.1+.91*sin(16.2*u+.89*bundle)+.58*cos(26.*u-16.*seed)+.51*(floor(lane/3.)-1.);
  radial*=(1.-.22*sq(sin(5.91*u)))*s;
  a+=.638*(liner?(lane-2.)*.71:mod(lane,3.)-1.)*s/max(radial,2.);
  a+=.018*sin(26.*u+bundle);
  return vec3(vec2(.0,R)+vec2(cos(a),sin(a))*radial,-227.-409.*u);
 }
 `
 const surface=program(camera+`
 layout(location=0)in vec3 vertex;
 layout(location=1)in vec3 normal;
 layout(location=2)in vec3 pigment;
 layout(location=3)in vec4 finish;
 layout(location=4)in vec2 uv;
 out vec3 P,N,A;
 out vec2 local;
 flat out vec3 color;
 flat out vec4 details;
 flat out vec4 tag;
 vec2 grid(float id,float w){return vec2(mod(id,w),floor(id/w))-floor(w*.5);}
 vec2 wallGrid(float id){return vec2(mod(id,100.)-50.,floor(id/100.)-48.);}
 bool dieSlot(vec2 q){vec2 a=abs(q)+.498;return dot(a,a)<70.41;}
 vec3 place(vec2 q,inout vec3 n,vec3 p,float blend){
  float a=floor((q.x+2.)*.2)*tau/20.;
  float col=mod(q.x+2.,5.)-2.;
  vec2 endpoint=turn(a)*vec2(col*pitch,-R)+vec2(.0,R);
  n.xy=turn(blend*a)*n.xy;
  p.xy=turn(blend*a)*p.xy;
  return p+mix(vec3(q.x,0.,q.y),vec3(endpoint,lead+pitch*q.y),blend);
 }
 void main(){
  float id=float(gl_InstanceID);
  vec3 p=vertex,n=normal;
  color=pigment;details=finish;tag=vec4(.0);
  local=uv;A=vertex;
  if(mode==1.){
    p.y+=headY;
    float a=.136*T+.221*smoothstep(3.07,4.64,T);
    p.xz=turn(a)*p.xz;
    n.xz=turn(a)*n.xz;
  }
  if(mode==2.){
    float a=(id+.25)*tau/6.;
    float h=smoothstep(5.114,5.47,T);
    p.y+=.196*h;
    p.z+=1.19*smoothstep(5.321,5.867,T);
    p.xz=turn(a)*p.xz;
    n.xz=turn(a)*n.xz;
  }
  if(mode==3.||mode==13.){
    bool first=mode==3.;
    vec2 q=first?grid(id,17.):wallGrid(id);
    if(first!=dieSlot(q)){gl_Position=vec4(0.,0.,2.,1.);return;}
    float r=length(q),seed=hash(q+vec2(.8,11.74));
    tag=vec4(q,seed,0.);
    if(first){
     float lag=.033*r+.139*seed;
     float up=smoothstep(5.49+lag,7.59+lag,T);
     float down=1.-smoothstep(8.88+lag,10.32+lag,T);
     float side=1.-exp(-.221*r*r);
     float flight=mix(lift,up*down,side);
     float bank=flight*side*(.67*seed-.279);
     float curl=.367*flight*side*sin(seed*23.+T*1.932);
     p.xy=turn(bank)*p.xy;n.xy=turn(bank)*n.xy;
     p.yz=turn(curl)*p.yz;n.yz=turn(curl)*n.yz;
     p=place(q,n,p+vec3(.0,.224*glide,.0),glide);
     p.y+=flight*mix(4.17,1.663+.944*seed+.47*sin(r*1.72-T*1.376),side);
    }else{
     float on=smoothstep(-1.017,-.113,T-cradle(q)+.167*seed);
     float a=.648*(1.-on);
     p.xy=turn(a)*p.xy;n.xy=turn(a)*n.xy;
     p.y+=.224+(1.-on)*(.647+.49*seed);
     p=place(q,n,p,1.);
    }
  }
  if(mode==4.||mode==5.||mode==6.||mode==8.){
   vec2 q=mode==4.?grid(id,7.):mode==5.?grid(id,17.):mode==8.?grid(id,19.):wallGrid(id);
   vec2 az=abs(q);
   if((mode==5.&&max(az.x,az.y)<3.5)||(mode==6.&&max(az.x,az.y)<8.5)){
     gl_Position=vec4(0.,0.,2.,1.);return;
   }
   float seed=hash(q+vec2(.8,11.74));
   tag=vec4(q,seed,0.);
   if(mode==8.){
     float rise=smoothstep(.129,.663,T-cradle(q)+.071*seed);
     p.y-=.895*(1.-rise);
   }
   p=place(q,n,p,1.);
  }
  if(mode==7.){
   if(finish.w==18.){id+=144.;details.w=8.;}
   float j=mod(id,36.),s=mod(floor(id/36.),4.);
   vec2 q=grid(mod(floor(id/144.)+12.,25.),5.);
   float along=(j-17.5)/17.5;
   float start=10.557+(s==0.?0.:s==1.?1.364:.32)+.71*(1.+along)*.5;
   if(length(q)>.0)start=10.734+.47*length(q)+hash(q)*.632+.134*along;
   float travel=smoothstep(start,start+.492,T);
   if(travel<.00001){gl_Position=vec4(0.,0.,2.,1.);return;}
   tag=vec4(q,travel,along);
   float seed=hash(vec2(j,s+3.431));
   if(finish.w==16.||finish.w==17.){
    float t=finish.w==16.?travel:0.;
    p+=vec3(.436+.307*t,.224-.041*t+.131*pow(max(.0,sin(t*pi)),.823)+.029*sin(t*tau),.0);
    local.x=t;
   }
   float w=sin(pi*local.x);
   p.z+=mix(.377,.56,smoothstep(.0,1.,local.x))*along+w*(seed-.5)*.0074;
   p.y+=w*(.014*cos(7.3*along)+.0023*sin(34.*along)+.0091*(seed-.5));
   p.xz=turn(s*pi*.5)*p.xz;
   n.xz=turn(s*pi*.5)*n.xz;
   p=place(q,n,p,1.);
  }
  if(mode==9.){
   float a=id*tau/20.;
   p.xy=turn(a)*(p.xy-vec2(0.,R))+vec2(0.,R);
   n.xy=turn(a)*n.xy;
  }
  if(mode==10.||mode==14.){
   bool exitIris=mode==14.;
   float amount=exitIris?lastRing():firstRing();
   float a=id*tau/18.+.847*amount-.251;
   float radius=exitIris?.471:1.;
   p.xy*=radius*(1.+23.79*amount/length(p.xy));
   p.xy=turn(a)*p.xy+vec2(.0,R);
   p.z+=exitIris?-645.96:-219.31;
   n.xy=turn(a)*n.xy;
   tag=vec4(id,0.,amount,0.);
  }
  if(mode==11.){
    float u=p.z,seed=hash(vec2(id,1.336));
    vec3 r=filament(id,u),tangent=normalize(filament(id,u+.0003)-r);
    vec3 left=normalize(cross(tangent,vec3(0.,1.,0.))),up=cross(left,tangent);
    n=left*p.x+up*p.y;
    float radius=id>=216.?.09+.081*seed:.173+.102*seed;
    p=r+radius*n;A=tangent;
    tag=vec4(id,seed,.0,.0);local=vec2(u,vertex.y);
  }
  if(mode==12.){
    vec2 q=vec2(mod(floor(id/3.),23.)-11.,-floor(id/69.)+4.);
    float lane=mod(id,3.)-1.,u=p.z;
    float travel=smoothstep(-.076,.442,T-cradle(q));
    if(travel<.0001){gl_Position=vec4(0.,0.,2.,1.);return;}
    float seed=hash(q+1.28);
    float amp=.53+seed*.91;
    vec3 tangent=normalize(vec3(.0,amp*pi*cos(u*pi),-1.77));
    vec3 left=vec3(1.,0.,0.),up=cross(tangent,left);
    n=left*p.x+up*p.y;
    p=vec3(lane*.083,.162+amp*sin(pi*u),-.697-1.706*u)+(.027+.004*lane)*n;
    p=place(q,n,p,1.);
    tag=vec4(q,travel,seed);local=vec2(u,lane);
    color=lane==0.?vec3(.88,.67,.319):vec3(.548,.623,.692);
    details=vec4(.79,.141,0.,8.);
  }
  P=p;N=n;gl_Position=renderPass==2.?vec4(projector(p),1.):project(p);
 }`,camera+`
 in vec3 P,N,A;
 in vec2 local;
 flat in vec3 color;
 flat in vec4 details;
 flat in vec4 tag;
 uniform sampler2D metal,concrete,silicon,crystal,sunMap,mirrorMap;
 out vec4 frag;
 float band(float d,float width){return 1.-smoothstep(width*.67,width+fwidth(d),abs(d));}
 float lobe(float cosine,float sharp){return pow(sat(cosine),sharp);}
 vec3 wheel(float phase){return .5+.5*cos(phase+vec3(.0,2.094,4.189));}
 float visibility(vec3 n){
   if(shadowEase<.003||renderPass==2.)return 1.;
   vec3 q=projector(P);
   float inField=1.-smoothstep(.773,.996,max(max(abs(q.x),abs(q.y)),abs(q.z)));
   if(inField==0.)return 1.;
   vec3 st=q*.5+.5;
   float tilt=1.-abs(dot(n,lightW));
   float refZ=st.z-.000219-.000533*tilt;
   float opaque=.0;
   vec2 u=vec2(.384,.923);
   for(int i=0;i<13;i++){
    u=mat2(-.7373688,.67549,-.67549,-.7373688)*u;
    float depth=textureLod(sunMap,st.xy+u*sqrt(float(i)+.057)*.000307,.0).r;
    opaque+=smoothstep(.0,.00018,refZ-depth);
   }
   return 1.-inField*shadowEase*opaque/13.;
 }
 vec3 chamberLight(vec3 h,float r){
   // Rectangular softboxes. The two longer lamps are broken at the joints.
   float f=.012+.26*r*r;
   float a=abs(dot(h,vec3(.149,.943,-.298))-.425);
   float b=abs(dot(h,vec3(-.691,.557,.461))-.23);
   float d=abs(dot(h,vec3(.591,.324,.739))-.68);
   float u=atan(h.x,h.z);
   float joint=smoothstep(.036,.213,abs(fract(3.7*u)-.5));
   vec3 c=mix(vec3(.009,.017,.022),vec3(.087,.126,.146),smoothstep(-.8,.744,h.y));
   c+=vec3(.542,.762,1.)*(1.72*exp(-a/(f+.018))+.79*exp(-abs(a-.103)/(f*.31)))*(.281+.719*joint);
   c+=vec3(.87,.918,1.)*(.53*exp(-b/(f+.023))+.98*exp(-abs(b-.213)/(f*.37)));
   c+=vec3(1.,.631,.263)*(1.343*exp(-d/(f+.032))+.846*exp(-abs(d-.17)/(f*.27)));
   c+=vec3(.44,.61,.833)*lobe(dot(h,vec3(-.693,.679,-.242)),18.);
   return c;
 }
 vec3 reflectedHead(vec3 q,float roughness){
   vec2 p=q.xz+P.xz;
   float r=length(p);
   float iris=1.-smoothstep(.677,.76,r);
   float w=.007+roughness*.13+min(.051,.34*fwidth(r));
   float beyond=1.-smoothstep(.93,1.24,r);
   float groove=exp(-abs(r-.739)/w)+.36*exp(-abs(r-.478)/w);
   float key=exp(-abs(r-.812)/(w*2.));
   float ramp=.5+.5*cos(4.*atan(p.y,p.x)+1.67);
   vec3 c=vec3(.023,.039,.063)+vec3(.036,.062,.121)*iris;
   c+=cold*(.42*groove+.31*ramp*iris*exp(-r*1.74));
   c+=warm*(.479*key+.31*exp(-abs(r-.984)/w));
   return c*beyond;
 }
 vec3 surfaceOfDie(vec3 v,vec3 n,vec3 h,float brushed,float frost,float edge){
   bool intact=details.w==2.;
   vec2 cell=intact?floor(A.xz+.5):tag.xy;
   vec2 q=intact?A.xz-cell:A.xz;
   vec2 address=q+.5;
   float radius=length(P.xz);
   float crystalRadius=length(q);
   float distanceCell=length(cell);
   float activeTime=T-cradle(cell);
   vec3 etch=texture(silicon,address,-.18).rgb;
   vec3 flake=texture(crystal,clamp(q/.33+.5,.001,.999),-.22).rgb;
   float scale=fwidth(q.x)+fwidth(q.y);
   float grain=mix(.5,brushed,1.-smoothstep(.004,.08,scale));
   float marble=(frost-.43)*.052+(grain-.46)*.019;
   float phase=-1.297+.242*P.x-.097*P.z+.086*radius+1.31*sq(1.-v.y);
   phase+=.79*sin(P.z*.79+.24*P.x)+1.012*sat(1.-v.y)+marble;
   phase+=.271*hash(cell+1.728);
   vec3 film=.037+.554*wheel(2.716*phase+v.x*.379);
   vec3 circuitry=etch*(.663+film);
   float fade=smoothstep(5.65,9.541,T);
   vec3 env=chamberLight(h,.066);
   vec3 c=vec3(.018,.029,.052)+.391*film+.557*circuitry;
   c*=.697+.413*sqrt(sat(n.y))+.19*grain;
   c+=env*(.134+.457*edge+.19*etch.g);
   if(T<7.22){
    vec3 glass=reflectedHead(h*headY/max(.04,h.y),.096);
    c=mix(c,c*.72+glass*.413,1.-smoothstep(5.31,6.99,T));
    float diffraction=abs(h.y-.231+.011*radius);
    c+=film*exp(-diffraction*19.7)*.511;
   }
   vec3 plated=etch*vec3(.273,.422,.513)+vec3(.008,.019,.043);
   plated+=env*vec3(.192,.269,.319)*(.394+.606*edge);
   plated+=vec3(.771,.406,.084)*smoothstep(.372,.69,etch.r)*(.49+grain*.498);
   c=mix(c,plated,fade*.89);
   if(renderPass==0.&&shine>.001){
     float facing=smoothstep(.94,1.,n.y);
     float level=(1.-smoothstep(.034,.168,abs(P.y-reflectionY)))*facing;
     vec2 polish=gl_FragCoord.xy/res+n.xz*.068+.000366*(brushed-.48);
     float mip=.013+.563*frost+1.086*smoothstep(.0,.015,scale);
     vec3 reflection=textureLod(mirrorMap,polish,mip).rgb;
     c=mix(c,c*.702+reflection*vec3(.568,.651,.718)*(.82+edge*.28),level*shine);
   }
   float border=max(abs(q.x),abs(q.y));
   float seam=band(.497-border,.0066);
   float pad=band(.476-border,.011);
   c*=1.-seam*.829;
   c+=vec3(.486,.293,.116)*pad*(.257+.95*etch.r);
   float cut=abs(sin(7.1*q.y-.311*q.x-T*4.71));
   float sheen=exp(-33.*cut)*(.073+.862*pad);
   c+=vec3(.691,.837,1.)*sheen;
   c+=vec3(.249,.302,.353)*band(.488-border,.0013);
   float anneal=write(radius);
   float blue=exp(-radius*.947)*smoothstep(.21,.857,T)*(1.-smoothstep(4.71,5.771,T));
   c+=cold*(anneal*(1.387+.627*seam)+blue*(.143+.256*edge));
   c+=warm*exp(-abs(radius-(T-4.868)*10.42)*.785)*.452;
   float cutting=exp(-sq((radius-(T-5.017)*10.44)*1.526));
   c+=warm*cutting*(.215+1.203*seam);
   float power=exp(-abs(activeTime)*4.29);
   float after=smoothstep(-.413,.131,activeTime);
   c+=warm*(.783*power+.273*after)*(.067+etch.r+pad*.811);
   // Dendrites are lost-wax channels in the polished passivation layer.
   float size=1.-smoothstep(.148,.165,crystalRadius);
   float leadIce=smoothstep(-.048,.0,(T-.097)*.249-crystalRadius);
   vec3 mask=flake*size*leadIce;
   float depth=exp(-abs((T-.127)*.228-crystalRadius)*82.);
   vec3 glass=vec3(.861,.898,.982)+vec3(.348,.561,.634)*depth;
   glass=mix(glass,vec3(1.,.671,.172),after);
   float showIce=distanceCell<.5?1.:.451*smoothstep(4.72,5.19,T);
   c+=glass*mask*(.707+.681*depth+.623*power)*showIce;
   c+=cold*depth*size*.144*showIce;
   return c;
 }
 vec3 headGlass(vec3 h,vec3 n,float fr){
   float r=length(A.xz);
   float a=atan(A.z,A.x);
   vec3 c=vec3(.014,.032,.068)+.136*wheel(r*13.+h.x*1.853+.9);
   c+=chamberLight(h,.105)*(.19+.351*fr);
   float v=abs(.161-.117*n.x-r);
   float u=abs(.388+.094*h.z-r);
   float b=abs(.642-r);
   c+=cold*(.12*exp(-u*162.)+.364*exp(-v*177.)+.47*exp(-b*147.));
   c+=vec3(.29,.46,.926)*(.254+sin(9.*a)*.073)*exp(-b*16.);
   c+=vec3(.473,.792,1.)*(.84*exp(-r*6.6)+.821*exp(-r*32.))*(1.-smoothstep(5.242,5.99,T));
   return c;
 }
 vec3 conduit(vec3 n,vec3 h,vec3 v,float edge,float brushed){
   float u=local.x,id=tag.x,seed=tag.y;
   float cool=smoothstep(21.03,23.316,T);
   float liner=step(216.,id);
   vec3 nAxis=normalize(A);
   vec3 across=v-dot(v,nAxis)*nAxis;
   float facing=sat(dot(n,across/max(.0001,length(across))));
   float lip=1.-facing;
   vec3 alloy=mix(vec3(.98,.56,.209),vec3(.537,.688,.905),step(.209,seed));
   vec3 tint=mix(alloy,cold,cool*.674);
   float wave=(P.z+227.)*.068+atan(n.y,n.x);
   float angle=atan(h.y,h.x);
   float r=abs(fract(.787*angle+.032*P.z)-.5);
   float rings=abs(fract((P.z+h.z*19.)/22.83)-.327);
   vec3 c=tint*(.026+.027*brushed);
   vec3 room=chamberLight(h,.038);
   c+=room*(.047+.239*lip)*tint;
   c+=vec3(.641,.839,1.)*exp(-108.*r)*(.157+.374*lip);
   c+=tint*(.146+.491*lip)*exp(-56.*rings);
   c+=tint*exp(-76.*abs(.36-facing))*.44;
   c+=cold*.319*sq(lip)+cold*exp(-67.*abs(.828-facing))*.119;
   // A small group of fibres leads each cascade. Its hot core has a
   // short, near-white front and a longer, saturated phosphor tail.
   float z=u*409.;
   float stagger=transit(id);
   float pulse=mod(z-stagger+67.5,135.)-67.5;
   float arrival=exp(-.747*abs(pulse))+.38*exp(-.29*abs(pulse-4.82));
   float tail=exp(-max(.0,-pulse)*.079)*exp(-max(.0,pulse)*.442);
   float fade=energy(id);
   float core=.128+.872*sq(sq(facing));
   vec3 signal=sparks(id);
   c+=signal*(.113+core*.088)*fade;
   c+=signal*fade*(1.807*tail+.851*arrival)*(.287+.846*core);
   c+=vec3(.993,.938,.793)*arrival*core*fade*.868;
   c+=signal*lip*(.046+.664*tail)*fade;
   c+=.013*liner*abs(sin(wave));
   c*=1.-.816*smoothstep(23.966,24.57,T);
   c+=cold*lastRing()*.31*core;
   return c;
 }
 void main(){
   vec3 delta=eye-P;
   float distanceHere=length(delta);
   vec3 v=delta/distanceHere;
   vec3 n=normalize(N);
   if(dot(n,v)<0.)n=-n;
   float material=details.w;
   if(material==2.){
    if(P.z>8.29&&abs(P.x)<.134)discard;
    if(T>=5.45){
     vec2 c=abs(floor(A.xz+.5))+.498;
     if(dot(c,c)<70.41)discard;
    }
   }
   if(mode==7.||mode==12.){
    if(local.x>tag.z+.00001)discard;
   }
   if(mode==10.||mode==14.){
     float r=length(P.xy-vec2(0.,R));
     if(r>(mode==14.?12.413:26.94))discard;
   }
   if(renderPass==2.){frag=vec4(1.);return;}
   if(renderPass==1.&&P.y<reflectionY+.0004)discard;
   vec2 st=abs(n.y)>.699?A.xz:abs(n.x)>.694?A.zy:A.xy;
   if(mode==11.)st=P.zy;
   if(material==4.)st=mode==1.?vec2(atan(A.z,A.x),A.y):vec2(atan(P.y-R,P.x),P.z);
   if(material==15.)st=P.xy;
   float spread=mode==1.?1.169:mode==0.?.211:mode==11.?.142:.937;
   vec3 roughPatch=texture(metal,st*spread).rgb;
   float brushed=texture(metal,st*vec2(.59,10.18)*spread).r;
   float frost=texture(concrete,st*spread*.67).g;
   float blemish=.433*brushed+.349*frost+.218*roughPatch.g;
   float fine=1.-smoothstep(.18,.72,length(fwidth(st))*spread);
   float steelness=details.x;
   float rough=clamp(details.y+.136*(roughPatch.g-.521),.02,.873);
   float reflectivity=1.-rough;
   float weather=material==1.||material==2.||material==3.?.011:.039;
   n=normalize(n+(roughPatch-.514)*weather*fine);
   vec3 h=reflect(-v,n);
   float grazing=1.-sat(dot(n,v));
   float edge=sq(sq(grazing))*.924+.076;
   vec3 sky=chamberLight(h,rough);
   vec3 light=-lightW,fill=normalize(vec3(-.533,.422,-.742));
   float key=sat(dot(n,light)),cool=sat(dot(n,fill));
   vec3 base=color*mix(vec3(.056,.083,.131),vec3(.687,.601,.462),key)*(.618+.797*blemish);
   base+=color*vec3(.132,.227,.318)*cool;
   float gloss=lobe(dot(light,h),15.+187.*reflectivity)+lobe(dot(fill,h),30.+68.*reflectivity);
   vec3 tint=mix(vec3(1.),.067+.977*color,steelness);
   vec3 c=base*(1.-.519*steelness)+tint*sky*(.089+.568*steelness+.819*edge)*reflectivity;
   c+=vec3(1.,.917,.817)*tint*gloss*(.344+reflectivity*.577);
   if(material==1.||material==2.)c=surfaceOfDie(v,n,h,brushed,frost,edge);
   if(material==3.)c=headGlass(h,n,edge);
   if(material==4.){
     float w=abs(fract(st.x*41.)-.5);
     float tooth=band(w,.141);
     c*=.591+.327*tooth+.149*brushed;
     c+=vec3(.314,.341,.349)*band(w-.183,.057)*reflectivity;
   }
   if(material==6.){
     vec2 addr=fract(A.xz*.547+.5);
     vec3 buses=texture(silicon,addr,.13).rgb;
     c=c*.46+buses*vec3(.293,.366,.478);
     c+=vec3(.487,.341,.096)*smoothstep(.517,.62,buses.r);
     c*=.791+.437*blemish;
   }
   if(material==9.){
    float divisions=mode==8.?14.:mode==0.?113.:13.;
    float v=abs(fract(local.x*divisions)-.5);
    float channel=band(v,.183);
    float enable=1.-smoothstep(.037,.134,fwidth(local.x));
    c*=1.-enable*channel*.734;
    c+=vec3(.321,.377,.392)*enable*band(v-.236,.043);
   }
   if(material==15.){
    float r=length(A.xy);
    float u=abs(fract(r*2.15)-.5);
    float theta=atan(A.y,A.x)+.732*(r-.656)/26.92;
    float line=exp(-abs(theta-.337)*93.);
    float angular=atan(P.y-R,P.x);
    float shine=.18+.82*sq(sq(.5+.5*cos(2.*angular+1.368-.427*T)));
    c*=.226+.23*tag.z+.061*band(u,.069);
    c+=vec3(.593,.786,.94)*(.053+.141*tag.z+.061*shine)*lobe(dot(v,vec3(.0,.0,1.)),21.);
    c+=mix(cold,chalk,.37)*shine*pow(max(0.,theta*2.57),2.)*.276;
    c+=mix(cold,warm,sat(sin(angular+T*.5)))*line*(.167+.411*shine);
    c+=cold*exp(-abs(r-.66)*.476)*.323;
    c+=warm*.107*shine*exp(-abs(r-24.51)*.238);
   }
   if(material==19.){
    vec2 uv=fract(P.xz*8.)-.5;
    float pit=length(uv);
    c*=1.-.817*band(pit,.32);
    c+=vec3(.241,.361,.419)*band(pit-.322,.068);
   }
   float emission=details.z;
   if(material==7.)emission*=.756+.31*sq(sin(3.627*T+P.z*.211+P.x*.382));
   if(material==13.){
    float delay=mode==9.?13.357+abs(P.z-lead)*.0376:cradle(tag.xy);
    float elapsed=T-delay;
    float core=exp(-abs(elapsed)*5.28);
    float flare=exp(-abs(elapsed-.311)*6.17);
    emission*=.169+.647*smoothstep(-.02,.128,elapsed)+2.91*core+.891*flare;
   }
   c+=emission*color;
   if(material==8.||material==16.||material==17.){
    float power=exp(-abs(T-cradle(tag.xy)-.18*local.x)*7.86);
    float tip=tag.z<.999?exp(-57.*abs(local.x-tag.z)):0.;
    float mirror=lobe(dot(h,normalize(vec3(.84,.456,-.411))),23.);
    float run=exp(-61.*abs(h.x-.201*h.z));
    float flank=lobe(dot(h,normalize(vec3(-.639,.194,.627))),12.);
    float kick=exp(-91.*abs(h.z+.185*h.x-.138));
    vec3 gold=vec3(1.,.648,.182);
    vec3 filament=vec3(.081,.032,.006)+gold*(.33*edge+.139*key*key);
    filament+=gold*(mirror*1.88+run*.964+flank*1.53+kick*1.233);
    filament+=gold*chamberLight(h,.025)*(.672+.346*edge);
    c=mix(c,filament,mode==7.?.93:.46);
    c+=warm*(.788*power+.872*tip)+chalk*tip*.861;
    c+=vec3(1.,.951,.791)*pow(mirror,3.)*.91;
   }
   if(material==10.)c=conduit(n,h,v,edge,brushed);
   if(mode==1.||mode==0.||mode==2.){
    float beam=exp(-.66*length(P.xz));
    float violet=exp(-.179*max(.0,P.y));
    if(material!=2.&&material!=3.){
     c+=cold*(beam*.269+violet*.08)*sat(-n.y+.26)*(1.-smoothstep(5.21,6.662,T));
    }
    if(mode==1.)c*=.923+.166*sat(-n.y);
   }
   if(mode>=4.&&mode<=8.||mode==13.){
     float elapsed=T-cradle(tag.xy);
     float potential=smoothstep(-.217,.331,elapsed);
     float cascade=exp(-abs(elapsed)*4.017);
     c+=warm*cascade*(.132+.397*edge);
     if(material!=8.)c*=.648+.352*potential;
     if(mode!=7.&&mode!=13.)c*=.747+.253*smoothstep(.02,.175,A.y);
   }
   if(mode<=9.||mode==12.||mode==13.){
     // A delivery carriage briefly crosses a bank of overhead lamps.
     float d=abs(P.z-lead);
     float travel=abs(P.z-4.6*P.x+.34*T);
     float daylight=pow(max(.0,sin(.297*travel+.346)),7.);
     float pool=exp(-.286*d-.114*abs(P.x));
     float target=smoothstep(4.639,7.263,T)*(1.-smoothstep(16.69,18.789,T));
     float space=1.-smoothstep(.3,1.458,length(tag.xy));
     if(mode!=3.&&mode!=7.&&mode!=4.)space=0.;
     float lightField=max(.349+.442*daylight+.349*pool,.84*space+.101);
     c*=mix(vec3(1.),vec3(.95,1.,1.047)*lightField,target);
     float field=exp(-sq((P.x+.238*P.z+11.97)*.561));
     vec3 rake=normalize(vec3(.236,.419,.886));
     c+=vec3(.496,.694,.93)*lobe(dot(rake,h),17.+97.*reflectivity)*field*.418;
     if(details.z<.041){
       float shadow=visibility(n);
       vec3 shade=mix(vec3(.189,.236,.297),vec3(1.),shadow);
       bool wafer=material==1.||material==2.;
       if(wafer)shade=mix(shade,vec3(1.),.38);
       if(material==8.||material==16.||material==17.)shade=mix(shade,vec3(1.),.426);
       c*=shade;
     }
     if(mode==6.||mode==5.||mode==8.||mode==13.){
       float signal=cradle(tag.xy);
       float beat=T-signal-.34*tag.z;
       float arrival=exp(-abs(beat-.146)*7.21);
       c*=mix(.493+.516*hash(floor(tag.xy*.354)+.74),1.,arrival);
       c+=vec3(.962,.418,.098)*arrival*(.331+.493*edge);
       c+=vec3(.433,.64,1.)*exp(-abs(beat-1.172)*7.11)*.211;
     }
     // Reflected amber from the first illuminated collar as the rows bank away.
     if(material==1.){
       float returnLight=smoothstep(14.54,15.82,T)*(1.-smoothstep(16.92,17.65,T));
       c+=vec3(.082,.059,.036)*returnLight*(.48+.32*daylight+.2*hash(tag.xy));
     }
     // Tangential polishing marks and the occasional edge sparkle.
     float fleck=smoothstep(.692,.819,roughPatch.g*.387+brushed*.613);
     float glint=exp(-94.*abs(h.x-.605*h.y+.432*brushed-.137*P.x));
     c+=vec3(.82,.904,1.)*glint*fleck*fine*.711;
   }
   if(mode==0.&&P.z< -200.){
     c*=1.-.654*smoothstep(23.93,24.58,T);
     c+=cold*lastRing()*.511;
   }
   float atmosphere=1.-exp(-max(.0,distanceHere-3.)*mix(.018,.0067,smoothstep(6.,12.,T)));
   vec3 mist=mix(vec3(.024,.047,.086),vec3(.017,.052,.088),smoothstep(4.6,9.,T));
   mist+=warm*.038*exp(-abs(P.z-lead+.814)*.017);
   if(T>18.)mist*=1.-.937*smoothstep(18.,23.921,T);
   c=mix(c,mist,atmosphere*.636);
   frag=vec4(max(vec3(.0),c),1.);
 }`,'Interference coatings')
 const back=program(quadShader,camera+`
 in vec2 uv;
 out vec4 frag;
 void main(){
   vec3 dir=ray(uv);
   float y=smoothstep(-.761,.224,dir.y);
   vec3 c=vec3(.006,.013,.023)+y*vec3(.036,.067,.089);
   c+=vec3(.081,.142,.199)*pow(max(0.,dot(dir,normalize(vec3(.157,.444,-1.)))),17.);
   c*=1.-smoothstep(13.,18.,T);
   vec2 q=(uv-.5)*vec2(max(ar,1.),max(1.,1./ar));
   float r=length(q);
   vec3 pin=vec3(.005,.009,.019)+vec3(.043,.107,.22)*exp(-10.*r)+vec3(.281,.58,1.)*exp(-68.*r);
   pin+=vec3(1.,1.,.99)*(1.-smoothstep(.0037,.0077,r));
   c+=pin*smoothstep(18.317,19.442,T);
   frag=vec4(c,1.);
 }`,'Cold room')
 const dust=program(camera+`
 out vec2 uv;
 flat out vec3 radiance;
 flat out float optical;
 void main(){
   int j=gl_VertexID;
   uv=vec2((j==1||j==2||j==4)?1.:-1.,(j==2||j==4||j==5)?1.:-1.);
   float id=float(gl_InstanceID);
   float a=hash(vec2(id,.512)),b=hash(vec2(id,.718)),c=hash(vec2(id,.878)),e=hash(vec2(id,1.921));
   optical=mode;
   if(mode==1.){
    float fibre=mod(id,301.);
    float u=(mod(transit(fibre),135.)+floor(id/301.)*135.)/409.;
    if(u>1.){gl_Position=vec4(.0,.0,2.,1.);return;}
    vec3 place=filament(fibre,u);
    vec3 towards=normalize(eye-place);
    float d=dot(F,place-eye);
    float r=1.21+.93*a;
    // The flare is on the surface facing the camera. Its core remains
    // embedded in the rod and respects the real cylinder's depth.
    vec4 clip=project(place+.389*towards);
    float size=r*min(1.,d*.079);
    clip.xy+=uv*size/(zoom*vec2(ar,1.));
    gl_Position=clip;
    float limit=smoothstep(.0,.006,u)*(1.-smoothstep(.99,1.,u));
    float fade=energy(fibre)*limit*smoothstep(2.5,13.,d)*(1.-smoothstep(63.,177.,d));
    radiance=sparks(fibre)*fade*(.311+.671*sq(b));
    return;
   }
   if(mode==2.){
    float j=floor(id/4.),corner=mod(id,4.);
    vec2 q=vec2(mod(j,17.),floor(j/17.))-8.;
    vec2 cornerXY=turn(.5*pi*corner)*vec2(.493,.488);
    if(length(abs(q)+.498)>=8.39){gl_Position=vec4(.0,.0,2.,1.);return;}
    float seed=hash(q+vec2(.8,11.74));
    float lag=.033*length(q)+.139*seed;
    float side=1.-exp(-.221*dot(q,q));
    float up=smoothstep(5.49+lag,7.59+lag,T);
    float down=1.-smoothstep(8.88+lag,10.32+lag,T);
    float flight=mix(lift,up*down,side);
    float bank=flight*side*(.67*seed-.279),curl=.367*flight*side*sin(seed*23.+T*1.932);
    vec3 p=vec3(cornerXY.x,.001,cornerXY.y);
    p.xy=turn(bank)*p.xy;p.yz=turn(curl)*p.yz;
    float angle=floor((q.x+2.)*.2)*tau/20.;
    vec2 slot=turn(angle)*vec2((mod(q.x+2.,5.)-2.)*pitch,-R)+vec2(0.,R);
    p.y+=.224*glide;
    p.xy=turn(angle*glide)*p.xy;
    p+=mix(vec3(q.x,0.,q.y),vec3(slot,lead+pitch*q.y),glide);
    p.y+=flight*mix(4.17,1.663+.944*seed+.47*sin(length(q)*1.72-T*1.376),side);
    vec4 clip=project(p+.006*normalize(eye-p));
    clip.xy+=uv*vec2(.208,.081)/(zoom*vec2(ar,1.));
    gl_Position=clip;
    float pulse=exp(-sq(14.*(T-6.22-a*3.78)))+.68*exp(-sq(18.*(T-10.341-lag)));
    radiance=mix(vec3(.433,.758,1.),vec3(1.,.693,.396),step(.593,e))*pulse;
    return;
   }
   vec3 place=vec3(a-.5,b,c-.5);
   float size=.00139+.0068*e*e;
   if(id<710.){
     place*=vec3(2.589,3.187,2.489);
     place+=vec3(.274*sin(T*.67+id),-.21*sin(T*.494+12.*c),.079*cos(T+18.*a));
     size*=.226;
   }else if(id<1460.){
     place*=vec3(21.5,8.9,28.);
     place+=vec3(1.179*sin(T*.368+id),-.428*sin(T*.613+11.*b),.783*cos(T*.426+16.*a));
   }else if(id<2470.){
     place*=vec3(3.29,1.73,3.17);
     place+=vec3(.269*sin(T*.517+id),.196*sin(T*.393+8.*c),lead+.334*cos(.263*T+7.*b));
     size*=.184;
   }else{
     place*=vec3(58.,42.,179.);
     place+=vec3(2.116*sin(.41*T+id),1.77*sin(T*.72+e),-115.+3.147*cos(T*.862+13.*c));
     size*=4.38;
   }
   vec4 clip=project(place);
   float coc=aperture*abs(clip.w-focus)/max(.0001,clip.w);
   float radius=max(size,min(.026,coc)*clip.w*zoom);
   clip.xy+=uv*radius/(zoom*vec2(ar,1.));
   gl_Position=clip;
   float hot=exp(-length(place.xz)*4.34)*smoothstep(1.439,2.577,T)*(1.-smoothstep(4.823,6.043,T));
   float glint=sq(sin(T*(.836+.533*a)+id));
   float visible=(.387+.613*glint)*smoothstep(.31,.68,T)*(1.-smoothstep(19.,20.,T));
   float k=sat(size/max(radius,.00001));
   radiance=visible*mix(cold,warm,step(.78,b))*(1.07+hot*5.8)*k*(.231+.711*e);
 }`,`
 in vec2 uv;
 flat in vec3 radiance;
 flat in float optical;
 out vec4 frag;
 void main(){
   float r=length(uv);
   if(optical>.5){
    float iris=.26*exp(-4.21*r)+.86*exp(-13.376*r);
    float axis=.251*exp(-37.61*abs(uv.y)-4.26*abs(uv.x));
    frag=vec4(radiance*(iris+axis)+vec3(.869,.751,.628)*length(radiance)*exp(-r*33.),1.);
    return;
   }
   frag=vec4(radiance*(1.-smoothstep(.69,.986,r))*(.626+.529*exp(-5.431*r)),1.);
 }`,'Clean-room dust')
 const lens=program(quadShader,camera+`
 in vec2 uv;
 uniform sampler2D stock,depth;
 out vec4 frag;
 float distanceAt(vec2 p){
   return clipNear/max(.00000001,1.0000025-textureLod(depth,p,.0).r);
 }
 vec3 flare(vec2 q,float size){
   float r=length(q)/size;
   float blade=abs(q.y)/size;
   float tip=exp(-568.*blade-9.*r);
   return cold*(.682*exp(-56.*r)+.211*exp(-6.6*r))+.243*tip*vec3(.637,.864,.968);
 }
 vec3 beam(vec3 dir,float until){
   // Integrate through a very narrow volume near the exposure axis. Limit
   // the interval by the physical glass above and solid silicon below.
   float v=max(.00001,dot(dir.xz,dir.xz));
   float axis=-dot(dir.xz,eye.xz)/v;
   float distanceHere=clamp(axis,.0,until);
   vec3 p=eye+dir*distanceHere;
   float width=.009+.013*max(.0,p.y);
   float d=length(p.xz);
   float beam=exp(-d/(width*.631))*.917;
   beam+=exp(-d/(width*6.28))*.17;
   beam+=exp(-d/(width*24.93))*.053;
   float cover=(1.-smoothstep(headY-.095,headY+.029,p.y))*smoothstep(-.035,.047,p.y);
   float glow=smoothstep(1.24,2.398,T)*(1.-smoothstep(5.142,5.71,T));
   float bright=exp(-sq((T-4.83)*4.96));
   return vec3(.404,.715,1.)*beam*cover*glow*(.94+2.113*bright);
 }
 vec3 vapour(vec3 dir,float until){
   // Grazing shafts behind the moving silicon come from slots in the
   // chamber. Integrate only in air, ending on the first solid surface.
   vec3 c=vec3(.0);
   float end=min(28.,until);
   float stepSize=end/12.;
   for(int j=0;j<12;j++){
    vec3 p=eye+dir*(float(j)+.51)*stepSize;
    vec3 lane=p;
    lane.x+=.338*p.y;
    lane.z-=.374*p.y;
    float slit=abs(mod(lane.z-.171*lane.x+5.272,10.544)-5.272);
    float lit=exp(-1.974*slit)*exp(-.117*abs(lane.x));
    float gate=.216+.784*noise(lane.xz*.317+vec2(T*.268,.096*T));
    c+=mix(cold,warm,.211+.131*sin(.139*p.z))*lit*gate*stepSize*.038;
   }
   return c*smoothstep(5.659,7.67,T)*(1.-smoothstep(9.316,10.698,T));
 }
 vec3 focusGlass(vec2 q,float d){
   vec2 basis=vec2(1./ar,1.);
   float blur=min(.041,aperture*abs(1.-focus/d));
   vec3 centre=textureLod(stock,q,.0).rgb;
   vec3 c=centre;
   if(blur*res.y>.523){
     float weight=.694;
     vec3 total=centre*weight;
     vec2 u=vec2(.428,.903);
     float lod=max(.0,log2(max(.586,res.y*blur*.417)));
     for(int j=0;j<19;j++){
        u=mat2(-.7373688,.67549,-.67549,-.7373688)*u;
        float r=sqrt((float(j)+.389)/19.);
        vec2 h=q+u*basis*(r*blur);
        vec3 color=textureLod(stock,h,lod).rgb;
        float gate=distanceAt(h);
        float guard=smoothstep(.431,.947,gate/d);
        float w=(.2+.8*guard)*(1.+1.536*dot(color,color)+.131*r);
        total+=w*color;weight+=w;
     }
     c=total/weight;
   }else{
     vec3 avg=textureOffset(stock,q,ivec2(1,0)).rgb+textureOffset(stock,q,ivec2(-1,0)).rgb
       +textureOffset(stock,q,ivec2(0,1)).rgb+textureOffset(stock,q,ivec2(0,-1)).rgb;
     c=mix(c,avg*.25,.281*smoothstep(.118,.719,length(c-avg*.25)));
   }
   if(d<focus*2.351&&T<23.966){
    // Fine contact shadows between the nested layers. Symmetric depth
    // samples preserve smooth planes at grazing incidence.
    float occlusion=.0;
    vec2 dir=vec2(.734,.679);
    for(int i=0;i<5;i++){
      float size=.00417+.00369*float(i);
      vec2 off=dir*size*basis;
      float a=(d-distanceAt(q+off))/d,b=(d-distanceAt(q-off))/d;
      float radius=size*zoom*2.;
      float weight=exp(-.146*(abs(a)+abs(b))/radius);
      occlusion+=weight*smoothstep(.096,.786,(a+b)/radius);
      dir=mat2(.425,-.905,.905,.425)*dir;
    }
    c*=1.-.127*occlusion;
   }
   return c;
 }
 void main(){
   vec2 q=(uv-.5)*vec2(max(ar,1.),max(1.,1./ar));
   float r=length(q),d=distanceAt(uv);
   vec3 dir=ray(uv);
   vec3 c=focusGlass(uv,d);
   if(T>5.659&&T<10.698)c+=vapour(dir,d/max(.1,dot(F,dir)));
   if(T>5.87&&T<24.529){
     float gate=smoothstep(5.87,7.495,T)*(1.-smoothstep(23.849,24.529,T));
     float ring=smoothstep(17.85,19.456,T);
     vec3 diffuse=textureLod(stock,uv,4.682).rgb;
     vec3 mist=textureLod(stock,uv,6.963).rgb;
     c+=sq(length(max(diffuse-.263,.0)))*gate*(.076+.118*ring)*diffuse;
     c+=gate*(.084+.138*ring)*max(mist-.118,.0);
     c=mix(c,c*vec3(1.147,1.119,1.113)-vec3(.026,.024,.019),gate);
     // Open the shadows during the wafer lift and again beneath the arch.
     float flight=smoothstep(5.92,6.51,T)*(1.-smoothstep(7.53,8.34,T));
     float arch=smoothstep(14.26,15.72,T)*(1.-smoothstep(16.88,17.74,T));
     vec3 shade=max(c,vec3(0.));
     float level=dot(shade,vec3(.213,.715,.072));
     c+=(.167*flight+.54*arch)*(.026+shade)*(1.-smoothstep(.143,.584,level));
   }
   if(T<6.34){
    vec4 front=project(vec3(0.));
    vec4 lamp=project(vec3(0.,headY,0.));
    vec2 ratio=vec2(max(ar,1.),max(1.,1./ar));
    vec2 a=.5*ratio*front.xy/max(.0001,front.w),b=.5*ratio*lamp.xy/max(.0001,lamp.w);
    float signal=exp(-sq((T-4.847)*6.1));
    float activeTime=smoothstep(.311,.887,T)*(1.-smoothstep(4.992,5.766,T));
    c+=beam(dir,d/max(.031,dot(dir,F)));
    c+=flare(q-a,mix(.33,.71,smoothstep(1.884,3.74,T)))*(.456+1.44*signal)*activeTime;
    if(lamp.w>.01)c+=flare(q-b,.869)*(.497+1.304*signal)*activeTime;
    c+=cold*exp(-abs(r-.321)*21.)*signal*.046;
    vec2 ghost=q+.52*b;
    c+=vec3(.144,.228,.57)*(.063*exp(-abs(length(ghost)-.147)*146.)+.166*exp(-6.192*length(ghost)))*activeTime;
    float u=smoothstep(.0,.783,T);
    float k=r*(1.+u*2.2);
    vec3 start=vec3(.008,.016,.036)+vec3(.061,.174,.317)*exp(-4.8*k)+vec3(.317,.639,1.)*exp(-25.*k*k);
    start+=vec3(1.,.987,.946)*(1.-smoothstep(.073,.169,k));
    c=mix(start,c,u);
   }
   if(T>8.4&&T<14.93){
    vec4 focal=project(vec3(0.,.224,lead));
    vec2 point=.5*vec2(max(ar,1.),max(1.,1./ar))*focal.xy/max(.01,focal.w);
    float impact=exp(-sq((T-10.36)*14.1)),swell=exp(-sq((T-13.675)*5.76));
    c+=vec3(1.,.656,.38)*(.34*impact+.459*swell)*exp(-length(q-point)*4.321);
    c+=vec3(1.,.574,.217)*swell*exp(-abs(q.y-point.y)*377.-3.29*abs(q.x-point.x))*.719;
   }
   if(T>=18.){
    float iris=exp(-sq((T-19.899)*2.71));
    c+=flare(q,.86)*iris*.416;
    float follow=smoothstep(23.781,24.416,T)*(1.-smoothstep(24.591,24.944,T));
    float burst=exp(-sq((T-24.943)*9.84));
    vec3 last=vec3(.005,.009,.019)+vec3(.043,.107,.22)*exp(-10.*r)+vec3(.281,.58,1.)*exp(-68.*r);
    last+=vec3(1.,1.,.99)*(1.-smoothstep(.0037,.0077,r));
    c=mix(c,last,follow*(1.-smoothstep(.007,.058,r)));
    c+=flare(q,2.86)*burst*1.69;
    c+=vec3(.237,.456,.596)*exp(-sq((r-.416*lastRing())*27.))*burst;
    c=mix(c,last,smoothstep(25.347,25.884,T));
   }
   frag=vec4(c,1.);
 }`,'Foundry optics')
 // Camera offsets relative to the one die we never lose sight of. The
 // target, roll and entrance pupil are cut on the same Hermite spline.
 // time   dolly XYZ            look XYZ             FoV    roll   iris
 const H0=height-.224
 const track=[
   [0,.057,.107,.09,              0,0,0,                .439,-.238,.028],
   [.683,.079,.339,.113,          0,0,0,                .44,-.167,.026],
   [1.245,.149,.462,.179,         0,0,0,                .439,-.082,.024],
   [1.83,.533,.506,.325,          0,.004,0,             .421,-.014,.021],
   [2.434,1.774,.568,.826,        0,.132,0,             .403,.034,.019],
   [3.418,6.436,1.569,4.268,      0,.919,0,             .422,.047,.014],
   [4.137,9.683,5.197,10.7,       0,1.414,0,            .437,.032,.011],
   [4.966,7.189,12.518,18.821,    0,1.328,0,            .472,.017,.008],
   [5.443,4.323,12.941,19.883,    0,1.125,0,            .476,.005,.009],
   [6.526,-3.561,7.483,14.33,     0,.097,0,             .445,-.059,.011],
   [7.18,-4.246,3.927,7.84,       0,0,0,                .431,-.14,.014],
   [8.215,-1.512,1.046,2.34,      0,.043,0,             .413,-.088,.023],
   [9.32,.073,.919,1.827,         0,.021,0,             .407,.047,.023],
   [10.32,1.046,.653,1.413,       0,.034,0,             .397,.094,.018],
   [11.356,1.264,.388,.647,       .343,.082,.067,       .377,.047,.023],
   [12.36,.852,.282,.579,         .462,.108,.268,       .346,.007,.027],
   [12.919,.324,.261,.901,        .202,.11,.471,        .338,-.04,.029],
   [13.465,-.152,.296,1.098,      0,.074,.425,          .359,-.061,.026],
   [14.042,-.941,.633,1.867,      0,.053,.014,          .398,-.098,.019],
   [14.654,-1.78,2.312,3.31,      .18,.098,-1.058,      .437,-.131,.015],
   [15.671,-3.779,5.36,4.174,     1.973,.534,-6.977,    .487,-.143,.012],
   [16.466,-5.871,13.43,-1.64,    4.17,.921,-22.119,    .526,-.094,.009],
   [17.41,-7.57,31.79,-20.57,     4.549,14.244,-77.113, .551,.052,.005],
   [18.45,-6.982,H0-2.467,-60.73, 1,H0-.81,-147.123,    .528,.17,.007],
   [19.42,-2.763,H0-.117,-114.73, .0,H0,-161.55,        .496,.174,.008],
   [20.29,.0,H0,-149.853,         .0,H0,-214.768,       .447,.149,.006],
   [21.25,1.351,H0-.328,-206,     -.874,H0+.532,-268,   .431,-.132,.005],
   [22.25,-.497,H0+1.763,-290,    .723,H0-.317,-362,    .464,-.537,.005],
   [23.38,-.831,H0-.787,-403,     .581,H0+.726,-472,    .487,-.413,.006],
   [24.3,0,H0,-502,               .0,H0,-586,           .452,-.176,.005],
   [24.583333,0,H0,-530,          .0,H0,-586,           .44,-.115,.004],
   [25.18,0,H0,-590,              .0,H0,-649,           .422,-.021,.004],
   [25.7,0,H0,-646,               .0,H0,-739,           .413,0,.004],
   [26,0,H0,-679,                 .0,H0,-754,           .413,0,.004]
 ]
 function interpolate(t){
  let i=1
  while(i<track.length-1&&track[i][0]<t)i++
  let a=track[max(0,i-2)],b=track[i-1],c=track[i],d=track[min(track.length-1,i+1)]
  let step=c[0]-b[0],u=sat((t-b[0])/step)
  return b.map((x,j)=>{
    let s=(x-a[j])/(b[0]-a[0]||1),v=(c[j]-x)/step,e=(d[j]-c[j])/(d[0]-c[0]||1)
    let slope=s*v<=0?0:2*s*v/(s+v),exit=e*v<=0?0:2*e*v/(e+v)
    if(i===1)slope=v
    if(i===track.length-1)exit=v
    return mix(x,c[j],smooth(u))+step*u*(1-u)*(slope*(1-u)-exit*u)
  })
 }
 function cameraAt(T,ar){
  const glide=sm(6.55,10.06,T)
  const lift=sm(5.49,7.59,T)*(1-sm(8.88,10.32,T))
  const headY=1.072+.763*sm(2.384,4.548,T)+14.57*sm(5.192,7.79,T)
  const [,x,y,z,j,k,l,lens,roll,iris]=interpolate(T)
  const origin=[0,.224*glide+4.17*lift,lead*glide]
  const remember=sm(7.14,8.62,T)*(1-sm(10.51,11.65,T))
  const eye=add(origin,[x,y,z]),target=add(origin,[j*(1-.53*remember),k+.518*remember,l])
  const F=norm(sub(target,eye)),right=norm(cross(F,[0,1,0])),up=cross(right,F)
  const X=add(mul(right,cos(roll)),mul(up,sin(roll))),U=cross(X,F)
  const nearGlass=sm(19.85,20.76,T)*(1-sm(23.84,24.39,T))
  const focus=mix(hypot(...sub(eye,target)),34.6,nearGlass)
  const clipNear=min(.181,max(.00046,focus*.0053))
  const opening=sm(.703,1.782,ar)
  const zoom=lens*(1.+.136*remember)*max(1,.937/ar)*(1.-.169*opening*sm(3.554,4.956,T)*(1.-sm(5.414,7.113,T)))
  return {T,ar,zoom,eye,X,U,F,focus,clipNear,headY,glide,lift,aperture:iris*min(1,ar)*(1-.331*nearGlass),res:[W,H]}
 }
 // During the pullback the racks, boards and end optics all sit above
 // the sightline through the bottom of the portal. Test the highest
 // corner ray, including roll, before skipping that whole part of the set.
 function boreInView({eye,F,X,U,zoom,ar}){
   if(eye[2]<=0)return true
   const slope=(eye[1]+2.25)/(eye[2]+22)
   const clearance=axis=>axis[1]-slope*axis[2]
   return clearance(F)+zoom*(ar*abs(clearance(X))+abs(clearance(U)))>=0
 }
 const remember=makeMemory(camera)
 let plate,mirror,shade
 function mip(texture){
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture)
   gl.generateMipmap(gl.TEXTURE_2D)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 }
 return(t,aspect,g={})=>{
  const T=min(26,max(0,t)),v=cameraAt(T,aspect)
  const showBore=T<20.879&&boreInView(v)
  v.shine=(1-sm(5.79,7.719,T))+sm(9.487,10.283,T)*(1-sm(13.55,14.719,T))
  v.reflectionY=.224*v.glide+4.17*v.lift
  v.shadowEase=sm(.71,1.44,T)*(1-sm(16.27,17.834,T))
  v.lightW=norm([-.651-.061*sin(T*.376),-.736,-.363-.141*cos(T*.927)])
  v.lightU=norm(cross(v.lightW,[0,1,0]))
  v.lightV=cross(v.lightU,v.lightW)
  v.lightCenter=[0,.2*v.glide+1.17*v.lift,lead*v.glide-19.836*sm(14.,17.7,T)]
  v.span=3.516+11.288*sm(1.6,4.83,T)-13.416*sm(7.517,10.3,T)+37.71*sm(13.507,17.639,T)
  if(!plate||plate.w!==W||plate.h!==H){
    if(plate)plate.free()
    if(mirror){mirror.free();mirror=null}
    plate=fb(W,H);plate.w=W;plate.h=H
  }
  if(v.shine>.0&&!mirror)mirror=fb(W,H)
  if(v.shadowEase>.0&&!shade)shade=fb(2048,2048)
  if(T>17.84&&shade){shade.free();shade=null}
  if(T>14.76&&mirror){mirror.free();mirror=null}
  function pass(target,renderPass){
    let shadow=renderPass===2,reflection=renderPass===1,main=renderPass===0
    target.bind()
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    const opts={...v,mode:0,renderPass}
    if(reflection){
      opts.eye=[v.eye[0],2*v.reflectionY-v.eye[1],v.eye[2]]
      for(let k of ['X','U','F'])opts[k]=[v[k][0],-v[k][1],v[k][2]]
    }
    if(!shadow){back(opts);full()}
    gl.enable(gl.DEPTH_TEST)
    surface(opts,{silicon,crystal,metal:maps.metal,concrete:maps.concrete,
      mirrorMap:(!main||!mirror)?maps.metal:mirror.t,sunMap:shadow||!shade?maps.metal:shade.d})
    function draw(mode,part,count=1){surface({mode});part(count)}
    if(T<10.24){
     draw(0,wafer)
     draw(1,objective)
     draw(2,grip,6)
     if(!shadow)draw(0,chamber)
    }
    if(T>=5.45&&T<18.195)draw(3,shard,289)
    if(main&&showBore){
     draw(0,vestibule)
     draw(10,blade,18)
     draw(6,rack,5800)
     draw(13,distantShard,5800)
     draw(9,spines,20)
    }
    if(main?showBore:T>=7.624&&T<20.879){
     draw(4,boards,49)
     if(main||T>14.73)draw(5,cards,289)
     if(T>10.55&&T<16.41){
       draw(7,whisker,144)
       if(main||T>13.5)draw(7,bond,24*144)
     }
     if(T>13.526){
       draw(8,sinks,19*19)
       if(main)draw(12,links,69*53)
     }
    }
    if(main&&T>17.613&&T<25.664){
     draw(14,blade,18)
     draw(11,glassFibres,301)
     draw(0,sleeve)
    }
  }
  if(v.shadowEase>.0)pass(shade,2)
  if(v.shine>.0){
    pass(mirror,1)
    plate.bind()
    mip(mirror.t)
  }
  pass(plate,0)
  remember(v)
  if(T<24.54){
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
    dust({...v,mode:0});gl.bindVertexArray(null)
    if(T<19.99)gl.drawArraysInstanced(gl.TRIANGLES,0,6,T<6.67?1460:3440)
    if(T>18.882){
     dust({mode:1})
     gl.drawArraysInstanced(gl.TRIANGLES,0,6,301*4)
    }
    if(T>5.78&&T<11.08){
     dust({mode:2})
     gl.drawArraysInstanced(gl.TRIANGLES,0,6,289*4)
    }
    gl.depthMask(true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
  }
  gl.disable(gl.DEPTH_TEST)
  scene.bind()
  mip(plate.t)
  lens(v,{stock:plate.t,depth:plate.d});full()
  remember(v,true)
  g.halation=.28;g.edge=.5;g.exposure=1
 }
}
