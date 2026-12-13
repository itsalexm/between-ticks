// In the time it takes the second hand to skip one tooth.
// All distances inside the package are metropolitan metres (300 per chip unit).
function makeMicro(){
 const R=rng(187411),N=small?13:18,M=small?18:24
 const boxes=[],walk=[],motors=[],express=[]
 let buildings=boxes,spin=0,axis=0,rate=0,phase=0
 function box(x,y,z,w,h,d,kind=1,id=R(),material=0,cant=spin){
    buildings.push(x,y,z,w,h,d,kind,id,material,cant,axis,phase,rate)
 }
 const V=(m,k)=>k+.51+R()*(m-k-1.02)
 function spike(x,y,z,w,d,key,strong){
    let h=y,s=w,p=d
    for(let i=1;i<=6;i++){
     let l=s*.83,m=p*.83,a=1.8+4.11*(i%2)
     box(x,h+a*.5,z,l,a,m,i%2?4:6,key)
     h+=a;s=l;p=m
    }
    box(x,h+5,z,6.2,12,6.2,6,key);h+=11
    box(x,h+9,z,2.6,21,2.6,4,key)
    box(x,h+26,z,.828,51,.828,6,key)
    box(x,h+50.2,z,1.237,1.89,1.237,10,key)
 }
 // Block massing, setbacks, illuminated cornices, roof plant and elevator houses.
 function tower(x,z,w,d,h,special=0){
   const key=R(),mat=floor(R()*6),near=abs(x)<406&&abs(z)<743
   const shaft=mat===2?3:mat===4?2:1
   if(special)h=special===1?330:special===2?309:special===3?245:194
   let setback=special?4:h>145&&R()>.28?2:h>67&&R()>.63?1:0
   let sx=w,sz=d,height=0
   for(let i=0;i<=setback;i++){
    let top=i===setback?h:special?h*[.129,.346,.689,.924][i]:h*(.266+i*.52+.075*R())
    box(x,(height+top)/2,z,sx,top-height,sz,special?2:shaft,key,mat)
    if(i||near||h>99)box(x,top-.376,z,sx+.42,1.328,sz+.426,4,key)
    if((h>160&&i===setback&&key>.278)||special){
      box(x,top-.96,z,sx+.45,.552,sz+.45,6,key)
      if(special&&i===setback){
        for(let j=-3;j<=3;j++)for(let side of [-1,1]){
          box(x+j*sx*.136,top-(top-height)*.5,z+side*sz*.504,1.209,top-height,1.259,6,key)
          box(x+side*sx*.504,top-(top-height)*.5,z+j*sz*.136,1.36,top-height,.96,6,key)
        }
      }
    }
    sx*=special?.833:.76+.12*R();sz*=special?.834:.745+.134*R();height=top
   }
   if(special===1||special===3)spike(x,h,z,sx,sz,key,1)
   if(special===2){
     for(let i=0;i<9;i++){
      box(x,h+3.42,z,sx+2,7,sz+2,6,key,0,.785)
      box(x,h+5.35,z,sx+2.15,.88,sz+2.15,4,key,0,.785)
      sx*=.85;sz*=.85;h+=6.51
     }
     box(x,h+19,z,.775,39,.775,6,key)
   }
   if(special)return
   if(near||h>126||key>.638){
     let roofN=1+(near?floor(R()*6):0)
     for(let j=0;j<roofN;j++){
      let u=min(.26*sx,3.8+R()*6.4),v=min(.29*sz,5.61+R()*8.77),b=1.2+R()**2*5.852
      let X=x+sx*(R()-.5)*.661,Z=z+sz*(R()-.5)*.66
      box(X,h+b*.5,Z,u,b,v,4,key)
      if(near&&j===0&&h>55){
       box(X,h+b+7.3,Z,.355,14.6,.355,4,key)
       box(X,h+b+14.52,Z,.67,.834,.673,10,key)
      }
     }
   }
   if(near&&(abs(x)<102||h>201)){
    box(x,2.937,z,w+.44,5.614,d+.44,5,key,mat)
    box(x,5.764,z,w+1.,.385,d+.945,4,key)
    for(let i=0;i<3;i++)for(let s of [-1,1]){
      box(x+s*(w*.5+.614),5.23,z+(i-1)*d*.289,1.26,.597,d*.194,11,key+i*.19)
    }
    for(let side of [-1,1]){
     box(x+side*(w*.5+.034),h*.241,z-.37*d,.186,h*.482,.398,4,key)
     box(x+side*(w*.5+.034),h*.241,z+.37*d,.186,h*.482,.398,4,key)
    }
   }
 }
 for(let i=-N;i<N;i++)for(let j=-M;j<M;j++){
    const near=i===0||i===-1,core=abs(i)<12&&abs(j)<14
    if(!core&&R()<.245)continue
    const x=i*120+60,z=j*88+44
    const big= i===-2&&j===-5?1:i===2&&j===-9?2:i===-5&&j===-12?3:i===4&&j===2?4:0
    let nx=big||(!core&&R()<.59)?1:2,nz=big||!core||R()<.41?1:2
    let a=near?74.3:91.7,b=65.73
    for(let u=0;u<nx;u++)for(let v=0;v<nz;v++){
     let X=x+a*((u+.5)/nx-.5),Z=z+b*((v+.5)/nz-.5)
     let focus=exp(-((X+98)**2/990000+(Z+311)**2/493000))
     let h=13+R()**2.67*115+focus*(16+R()**3.53*146)
     if(near&&Z>0)h*=.5
     if(near&&abs(Z)<201)h=21+79*R()**1.46
     if(abs(X)<127&&Z<0&&Z>-440)h*=.56
     if(near&&Z<-441)h*=.728
     if(!core)h*=.84
     let w=a/nx-(2+R()*5),d=b/nz-(2+R()*4)
     if(near)X-=Math.sign(X)*1.452
     tower(X,Z,w,d,h,big)
    }
 }
 // Extra massing just beyond the snow, so the avenues vanish gradually into haze.
 for(let j=0;j<(small?1246:2397);j++){
   let a=R()*TAU,r=1524+R()*1623
   let x=r*cos(a),z=r*sin(a)
   if(abs(x)<N*120-37&&abs(z)<M*88-38)continue
   let w=49+81*R(),d=54+R()*73,h=49+R()**2*188
   box(x,h*.5,z,w,h,d,2,R(),3)
 }
 const slabCount=boxes.length/13
 // Insignia and fine structure on the inner run of commercial blocks.
 for(let i=-3;i<6;i++)for(let side of [-1,1]){
   let z=i*88+44
   for(let j=0;j<8;j++){
     let X=21.845*side
     box(X,6.143,z+(j-3.5)*6,1.37,.467,5.778,7)
     box(X,5.74,z+(j-3.5)*6,1.542,.332,4.308,11)
     box(X,3,z+(j-3.5)*6,.443,5.435,.369,4)
     if(j===3||j===7){
      box(X-.889*side,12.48,z+(j-3.5)*6,1.5,9.371,.576,7)
      box(X-.889*side,12.48,z+(j-3.5)*6,1.26,9.135,.579,11)
     }
   }
 }
 // Wrought steel cross-street viaducts. The railway keeps its stripe and lanterns.
 for(let [zi,track] of [[1,1],[-5,-1],[6,-1],[-8,1]]){
   let z=zi*88,y=8.3
   box(0,y-.62,z,3210,1.16,10.73,7)
   for(let s of [-1,1]){
    box(0,y-.437,z+s*5.23,3214,1.859,.347,7)
    box(0,y+.357,z+s*5.247,3214,.17,.565,4)
    box(0,y-1.31,z+s*5.247,3214,.218,.565,4)
    box(0,y+.766,z+s*5.247,3214,.109,.111,4)
    for(let k=-65;k<=65;k++){
     let x=k*21.42
     if(k!==0){
       box(x,3.446,z+s*4.2,1.055,6.892,.976,7)
       box(x,6.253,z+s*4.2,2.623,1.136,1.054,7)
     }
     box(x,y-.476,z+s*5.416,.422,1.765,.214,4)
     box(x,y-.381,z+s*5.567,.42,.343,.18,8)
    }
    for(let a of [-1,1]) box(0,y+.058,z+2.41*s+.786*a,3214,.206,.195,4)
   }
   buildings=express
   axis=1;rate=track*17.2;phase=z*1.284
   for(let k=0;k<16;k++){
    let u=k*20.4-161.42,Z=z+2.41*track
    box(u,y+2.189,Z,19.74,3.23,3.261,12,R())
    box(u,y+3.912,Z,16.58,.377,2.51,4)
    box(u,y+.67,Z,20.43,.964,2.633,7)
    box(u,y+1.434,Z,19.727,.315,3.281,14)
    if(k===0||k===15)for(let s of [-1,1])box(u+(k===0?-9.886:9.886),y+1.533,Z+.945*s,.147,.328,.376,8)
   }
   buildings=boxes;axis=0;phase=0;rate=0
 }

 // Pavements, traffic lights and catenary.
 for(let k=-10;k<11;k++){
  let z=k*88
  for(let s of [-1,1]){
   let x=s*15.31
   box(s*19.56,.109,z+44,7.41,.224,70,9)
   for(let i=-1;i<=1;i++){
    let q=z+44+i*29
    box(x,3.4,q,.146,6.8,.152,7)
    box(x-s*1.6,6.784,q,3.449,.121,.185,4)
    box(x-s*3.06,6.632,q,1.238,.194,.492,8)
    if(i===s){
     box(x-s*4.37,5.523,q+3*s,9.624,.155,.157,7)
     box(x,2.743,q+3*s,.21,5.489,.215,7)
     for(let j=0;j<3;j++){
       let X=x-s*(1.8+3.326*j)
       box(X,5.032,q+3*s,.56,1.226,.492,7)
       box(X,5.25,q+3*s+.255,.29,.26,.076,j%2===1?10:16)
     }
    }
   }
   for(let i=0;i<11;i++){
     let X=s*(16.44+R()),q=z+14+R()*61
     if(R()<.5)box(X,.61,q,.599,1.22,.481,7)
     else {
      box(X,1.118,q,.119,2.236,.134,4)
      box(X,2.26,q,.285,.422,.084,11)
     }
   }
  }
 }
 buildings=motors
 // Space commands in queue, all motion is parametric and seekable.
 for(let i=-8;i<=8;i++)for(let side of [-1,1])for(let k=0;k<(i===0?3:1);k++){
   if(small&&abs(i)>4)continue
   axis=2;rate=-side*(10.763+R()*4.265)
   for(let j=0;j<62;j++){
    let x=i*120+side*(2.89+3.549*k),u=(j+.38*R())*35.48-1099
    if(i!==0&&R()<.553)continue
    phase=u
    let id=R()
    box(x,.713,0,1.873,.917,4.63,13,id)
    if(!i){
     box(x,1.279,-.181*side,1.71,.643,2.56,15,id)
     box(x,1.601,-.193*side,1.637,.104,2.187,13,id)
    }
    for(let s of [-1,1]){
     box(x+.642*s,.76,2.324*side,.442,.222,.082,10)
     box(x+.614*s,.745,-2.327*side,.49,.243,.093,8)
     if(i===0&&id>.66){
      for(let q of [-1,1])box(x+s*.864,.395,q*1.39,.23,.728,.678,7)
     }
    }
   }
 }
 // Crossflow and a moving river of warm and cool headlamps on side streets.
 for(let j=-9;j<=9;j++)for(let s of [-1,1]){
  axis=4;rate=s*(10.128+R()*4.81)
  for(let k=0;k<43;k++){
    let z=j*88+s*2.647
    phase=(k+.44*R())*56.51-1220
    if(R()<.26)continue
    box(0,.766,z,4.453,1.08,1.91,13)
    box(s*2.236,.76,z,.16,.174,1.416,8)
    box(-s*2.236,.76,z,.16,.14,1.284,10)
  }
 }
 // Silhouettes on both pavements at the foot of the towers.
 buildings=walk
 for(let i=0;i<(small?370:734);i++){
   let s=R()<.5?-1:1
   axis=3;rate=s*(.952+R()*.622)
   let f=R(),sz=.865+R()*.198
   let x=(R()<.5?-1:1)*(16.22+R()*3.793)
   phase=(R()-.5)*842
   let y=.224
   box(x,y+1.083*sz,0,.499,.797*sz,.34,17,f)
   box(x,y+1.593*sz,0,.249,.321,.232,17,f)
   for(let k of [-1,1])box(x+.126*k,y+.432*sz,0,.155,.826,.155,18,f,k)
 }
 function collection(data){
  // normal quad with local edge; 24 unique vertices per instanced building.
  let verts=[],idx=[]
  for(let j=0;j<6;j++){
    let n=[0,0,0],a=[0,0,0];n[j%3]=j>2?-1:1;a[(j+1)%3]=1
    let b=cross(n,a)
    for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])
      verts.push(...mul(add(n,add(mul(a,x),mul(b,y))),.5),...n)
    let i=j*4;idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  let vao=gl.createVertexArray();gl.bindVertexArray(vao)
  const put=(v,layout,base,divisor=0)=>{
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW)
   let stride=layout.reduce((a,b)=>a+b),offset=0
   for(let size of layout){
     gl.vertexAttribPointer(base,size,gl.FLOAT,false,stride*4,offset*4)
     gl.enableVertexAttribArray(base)
     if(divisor)gl.vertexAttribDivisor(base,1)
     offset+=size;base++
   }
  }
  put(verts,[3,3],0);put(data,[3,3,4,3],2,1)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW)
  gl.bindVertexArray(null)
  let count=data.length/13
  data.length=0
  return (n=count)=>{
    gl.bindVertexArray(vao)
    gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_SHORT,0,n)
    gl.bindVertexArray(null)
  }
 }
 const town=collection(boxes),passengers=collection(walk),traffic=collection(motors),nightLine=collection(express)
 const space=`
 uniform vec3 eye,fw,rt,up,sun,sunX,sunY;
 uniform float t,ar,zoom,aspect0,mode,day,dawn,blue,ice,sweep,land,trains,clock,fly,morning,cityTime,blurTime,lightPhase,focus,lens;
 float rnd(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
 }
 vec3 shadowPoint(vec3 p){
   return vec3(dot(p,sunX)/1900.,dot(p,sunY)/1420.,-dot(p,sun)/3610.);
 }
 float growth(vec2 p){
   return .296+length(p/vec2(1350.,1170.))*1.254 + .396*rnd(floor(p/vec2(120.,88.)));
 }
 `
 const vert=space+`
 layout(location=0)in vec3 v;
 layout(location=1)in vec3 n;
 layout(location=2)in vec3 origin;
 layout(location=3)in vec3 dim;
 layout(location=4)in vec4 attrs;
 layout(location=5)in vec3 motion;
 out vec3 p;flat out vec3 N;
 out vec3 local;flat out vec3 ext;flat out vec4 surface;
 out vec3 proj;out vec2 grow;
 void main(){
   vec3 c=origin;
   float b=attrs.x,key=attrs.y;
   float move=motion.y+motion.z*clock;
   if(motion.x==1.)c.x+=mod(motion.y+motion.z*trains+1780.,3560.)-1780.;
   if(motion.x==2.)c.z+=mod(move+1100.,2200.)-1100.;
   if(motion.x==3.){
     c.z+=mod(move+421.,842.)-421.;
     float cycle=sin(6.3*key+clock*6.142);
     if(b==18.)c.z-=attrs.z*cycle*.26*(.5-v.y);
     c.y+=.025*cycle*cycle;
   }
   if(motion.x==4.)c.x+=mod(move+1220.,2440.)-1220.;
   float a=attrs.w;float co=cos(a),si=sin(a);
   mat2 turn=mat2(co,si,-si,co);
   local=v*dim;N=n;N.xz=turn*N.xz;ext=dim;
   surface=attrs;
   vec3 q=local;q.xz=turn*q.xz;
   p=q+c;
   float on=.729+growth(c.xz)*1.181+(key-.5)*.16;
   bool inside=abs(c.x)<1480.&&abs(c.z)<1174.;
   float f=cityTime-on;
   float rise=inside?smoothstep(0.,.899+key*.758,f):smoothstep(2.67,4.531,cityTime);
   if(b>=7.||motion.x!=0.)rise=smoothstep(1.9,2.87,cityTime);
   if(b==10.&&motion.x==0.)rise=1.;
   if(rise<.0003||(b==10.&&motion.x==0.&&cityTime<3.31)){
    grow=vec2(0.);proj=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);return;
   }
   p.y*=rise;
   grow=vec2(rise,f);
   proj=shadowPoint(p);
   if(mode==2.){gl_Position=vec4(proj,1.);return;}
   vec3 pos=p;
   if(mode==1.)pos.y*=-1.;
   vec3 d=pos-eye;
   float z=dot(d,fw);
   gl_Position=vec4(dot(d,rt)/(zoom*ar),dot(d,up)/zoom,z*1.000028-.392,z);
 }`

 // Each office gets a ceiling, a back wall, plant silhouettes and partially drawn blinds.
 // The atlas is only the detail inside a room; its tint, wall, fins, lights and glass
 // reflections change with the building, hour and viewing angle.
 function offices(){
   const c=paint(1024,1024),tile=64
   c.fillStyle='#111';c.fillRect(0,0,1024,1024)
   for(let i=0;i<256;i++){
     c.save();c.translate(i%16*tile,floor(i/16)*tile)
     c.beginPath();c.rect(0,0,64,64);c.clip()
     let k=R(),v=c.createLinearGradient(0,0,7,64)
     v.addColorStop(0,'#1e1d16');v.addColorStop(.32,k<.72?'#817f7a':'#33312e');v.addColorStop(.79,k<.72?'#bcb7ac':'#88857a');v.addColorStop(1,'#5a5853')
     c.fillStyle=v;c.fillRect(2,0,60,64)
     c.fillStyle='#ddddcf';c.fillRect(4,41,56,13)
     c.fillStyle='#655f50';c.fillRect(4,40,56,1)
     for(let j=0;j<4;j++){
       c.fillStyle=j%2?'#fff':'#e3decd'
       c.fillRect(5+R()*25,42+R()*9,13+R()*19,1.76)
     }
     c.fillStyle='rgba(15,15,19,.46)';c.fillRect(4+R()*38,10,2+R()*18,31)
     for(let j=0;j<7;j++){
       c.fillStyle='rgba(7,8,12,'+(.41+.35*R())+')'
       let x=R()*63,y=R()*14+4,h=R()*18
       c.fillRect(x,y,7+R()*12,h)
       if(R()<.27){c.fillRect(x+3,y+h,4,9);c.fillRect(x+3,y+h+11,4,4)}
     }
     if(k<.48){
       c.fillStyle='rgba(96,90,77,.741)'
       c.fillRect(1,54-k*105,62,k*105+4)
       for(let z=52;z>54-k*105;z-=2.39)c.fillRect(2,z,60,1.36)
     }
     c.fillStyle='#332f2b';c.fillRect(30,2,1.652,56)
     c.fillStyle='#0b0c10';c.fillRect(0,55,64,9);c.fillRect(0,0,64,4)
     c.restore()
   }
   return tex(c.canvas,1,1,1)
 }
 const rooms=offices()
 const light=space+atmosphereSource+districtSource+`
 uniform sampler2D shadow,sky,metal,asphalt;
 float shade(vec3 q,float bias){
  vec3 uv=.5*q+.5;
  vec2 actual=uv.xy;
  if(abs(q.x)>.999||abs(q.y)>.999)return 1.;
  vec2 size=1./vec2(textureSize(shadow,0));
  vec2 a=uv.xy/size-.5,f=fract(a);
  vec2 b=(floor(a)+.5)*size;
  vec4 z=vec4(texture(shadow,b).r,texture(shadow,b+vec2(size.x,0.)).r,texture(shadow,b+vec2(0.,size.y)).r,texture(shadow,b+size).r);
  vec4 r=step(vec4(uv.z-bias),z);
  return mix(mix(r.x,r.y,f.x),mix(r.z,r.w,f.x),f.y);
 }
 vec3 coldHorizon(){return mix(vec3(.117,.17,.226),vec3(.398,.461,.517),day)+vec3(.209,.117,.061)*dawn;}
 vec3 sunCol(){return mix(vec3(.698,.794,.887),vec3(1.,.602,.246),dawn);}
 vec3 airCol(vec3 v){
   float f=max(.0,dot(v,sun));
   return coldHorizon()+sunCol()*(pow(f,8.)*(.146*day+.293*dawn)+pow(f,32.)*.375*dawn);
 }
 vec3 haze(vec3 c,vec3 w,vec3 v,float dist){
   vec3 sky=airCol(v);
   float altitude=1.-.551*smoothstep(0.,1246.,eye.y);
   float amount=.000414+.000047*day+.000089*ice+.000815*dawn;
   float h=exp(-max(0.,w.y+eye.y)*.002426);
   float fog=1.-exp(-max(0.,dist-20.)*amount*(.597+.574*h)*altitude*land);
   return mix(c,sky,max(fog,smoothstep(1414.,2926.,dist)*.964*land));
 }
 vec3 skyline(vec3 ray){
   float yaw=.558-smoothstep(11.06,14.57,t)*1.068-.052*sin(clock*.024);
   float charge=boltGlow(t,14.143)*.83;
   vec3 c=cloudscape(ray,yaw,t*.079+.0051*clock,day,dawn,charge);
   c=mix(c,airCol(ray),.049+.716*(1.-smoothstep(-.041,.161,ray.y)));
   c+=summerStorm(ray,vec2(-.366,.118),t-14.143,4.316);
   float s=max(.001,dot(ray,sun));
   c+=sunCol()*day*(pow(s,256.)*.558+pow(s,3098.)+2.9*pow(s,27580.));
   return c;
 }`
 const solid=program(vert,light+`
 uniform sampler2D offices;
 in vec3 p;flat in vec3 N;
 in vec3 local;flat in vec3 ext;flat in vec4 surface;
 in vec3 proj;in vec2 grow;
 out vec4 finalCol;
 float between(float v,float a,float b,float w){
   return smoothstep(a-w,a+w,v)*(1.-smoothstep(b-w,b+w,v));
 }
 void main(){
   vec3 diff=p-eye;if(mode==1.)diff.y=p.y+eye.y;
   float dist=length(diff);vec3 V=diff/dist,R=reflect(V,N);
   float style=surface.x,k=surface.y,mat=surface.z;
   float ndl=clamp(dot(N,sun),.0,1.);
   float lit=ndl>0.&&day>.01?shade(proj,.00039):0.;
   float north=smoothstep(0.,236.,p.y);
   float exposure=.322+.591*day+.187*north;
   vec3 amb=vec3(.41,.526,.695)*exposure*(.37+.125*N.x+.165*N.z+.15*north+.324*N.y);
   amb*=1.11-.3*dawn;
   vec3 light=amb+sunCol()*(.282+1.308*ndl)*lit*day;
   float fres=pow(1.-abs(dot(N,V)),3.);
   vec2 plane=abs(N.z)>.57?vec2(local.x,local.y):vec2(local.z,local.y);
   vec2 size=vec2(abs(N.z)>.57?ext.x:ext.z,ext.y);
   vec2 wall=plane+size*.5;
   vec3 base=vec3(.33,.389,.464);
   vec3 paint=mix(vec3(.237,.29,.321),vec3(.495,.467,.43),fract(k*4.313));
   vec3 c=base*light;
   float flash=0.;
   if(style<4.||style==5.||style==12.){
     float officeH=style==5.?2.21:style==12.?3.213:mix(2.816,3.678,fract(k*56.239));
     float width=style==5.?2.28:style==12.?1.38:mix(1.318,2.786,fract(k*17.516));
     vec2 cells=max(vec2(1.),floor(size/vec2(width,officeH)+.5));
     vec2 id=wall/size*cells;
     vec2 footprint=fwidth(id);
     vec2 cell=floor(id),st=fract(id);
     float seed=rnd(cell+vec2(187.3*k,mat*31.2));
     float house=rnd(floor(id/vec2(3.+mat,1.))+vec2(113.*k,7.61));
     float balcony=step(.866,rnd(vec2(cell.y,k*6.)));
     float mid=style==1.?.043:style==2.?.129:.062;
     float band=style==3.?.092:style==2.?.275:.181;
     if(style==12.){mid=.074;band=.265;}
     float w=between(st.x,mid,1.-mid,min(.49,footprint.x*.61)+.006);
     float h=between(st.y,band,1.-band*.47,min(.5,footprint.y*.61)+.006);
     float glass=w*h;
     if(style==12.)glass*=1.-.926*step(.755,house);
     float lod=max(footprint.x,footprint.y);
     float far=smoothstep(.61,1.451,lod);
     vec2 dir=normalize(vec2(R.x+.17,R.z+.013));
     float tower=rnd(floor((dir+vec2(R.x,p.x*.0001))*23.1)+k);
     vec3 skyTone=airCol(R);
    if(R.y>-.12&&eye.y<516.)skyTone=mix(skyTone,skyline(R),smoothstep(-.12,.2,R.y)*.71*(1.-smoothstep(253.,516.,eye.y)));
     float skylineH=textureLod(asphalt,vec2(R.x+.5,R.z+.5)+p.xz*.00042,2.1).r;
     float horizon=smoothstep(-.041,.053,R.y+north*.35+(.172-tower)*.054+(.26-skylineH)*.296);
     float mullion=1.-smoothstep(.02,.083+min(.12,footprint.x),min(st.x,1.-st.x));
     float ledge=1.-smoothstep(.016,.031+min(.22,footprint.y),abs(st.y-1.+band*.46));
     vec3 glassTone=mix(vec3(.032,.059,.094),skyTone*.624,horizon);
     glassTone*=.76+.18*k+.109*house+.137*seed;
     float spec=max(0.,dot(R,sun));
     float glint=(pow(spec,372.)+3.96*pow(spec,4819.))*day*lit;
     glassTone+=sunCol()*(.198*pow(spec,23.)*day+glint)+lit*day*ndl*sunCol()*(.097+skylineH*.198);
     if(style==3.)glassTone=glassTone*vec3(.763,.92,1.098);
     vec2 pat=vec2(floor(16.*seed),floor(16.*fract(19.313*house)));
     vec2 offset=fract(st+vec2(dot(V.xz,vec2(.064,.125)),V.y*.079));
     float room=textureLod(offices,(pat+.017+.966*offset)/16.,clamp(log2(max(lod,.01)*62.),0.,5.)).r;
     float office=style==2.?.12:style==3.?.799:.309+.613*smoothstep(.126,.719,k);
     float wallKey=k+step(.7,abs(N.x))*.3531;
     vec4 fixtures=tenancies(cell,st,wallKey,office,p.y,mat/6.,clock,lod);
     float night=(1.-.884*day+.048*dawn)*(1.+.156*(1.-day));
     float crown=smoothstep(149.,326.,p.y);
     float district=.5+.5*sin(p.x*.01074+p.z*.01013+1.279);
     vec3 lightInRoom=fixtures.rgb*(.343+room*1.899)*night*(.966+.082*district+.46*crown);
     if(style==5.||style==12.){
       vec3 tint=lampSpectra(.162+.454*house,.42+.338*k);
       float power=style==5.?.39+.912*pow(house,1.8):.925+.31*house;
       lightInRoom=tint*power*(.391+1.36*room)*(.271+.923*(1.-day));
     }
     vec3 floorMean=lampSpectra(.128+.344*office+.27*k,k)*fixtures.a*night*1.239;
     // Glass and walls describe a single dark tower at a distance. Draw
     // individual rooms only as their projected area becomes large enough.
     vec3 rooms=glassTone*(.711+.259*day)+lightInRoom;
     vec3 stone=paint*light*(.674+.231*day);
     if(style==3.)stone*=.61;
     if(style==12.)stone=vec3(.43,.532,.586)*light;
     float slit=between(st.x,.036,.052,min(.645,footprint.x)+.001);
     c=mix(stone,rooms,glass);
     c+=.047*slit*(.22+lit)*vec3(.788,.82,.95);
     c=mix(c,mix(stone,glassTone*.717+floorMean,.437),far*.907);
     c+=.098*skyTone*fres;
     c*=1.-(.58*mullion+.423*ledge)*.851*(1.-far);
     c+=ledge*lit*day*.218*sunCol()*(1.-far);
     float dirt=texture(asphalt,wall*.0221).r;
     c*=.846+.311*dirt;
     if(style==2.||style==3.)c*=1.-.367*between(fract(id.x*.277),.24,.291,.036)*(1.-far);
     if(style!=12.&&k<.247)c*=vec3(1.09,.924,.837);
     if(style==12.)c*=.639;
     if(style!=12.&&style!=5.){
       float base=1.-smoothstep(0.,41.+54.*k,p.y);
       c*=1.-base*.25;
       c+=base*vec3(.118,.054,.022)*(.27+.917*house)*(1.-.74*day);
     }
   } else if(style==4.||style==7.)c=(style==4.?vec3(.498,.475,.439):vec3(.143,.176,.203))*light;
   else if(style==6.)c=vec3(.894,.702,.419)*(.44+light)+vec3(.934,.756,.437)*(.324+.379*(1.-day));
   else if(style==8.)c=vec3(1.98,1.416,.814);
   else if(style==9.)c=vec3(.39,.368,.361)*light;
   else if(style==10.)c=vec3(1.41,.167,.021);
   else if(style==11.)c=mix(vec3(.922,.395,.137),vec3(.371,.651,.795),step(.5,fract(k)));
   else if(style==13.)c=(k>.694?vec3(.891,.503,.069):vec3(.112+.573*k))*light;
   else if(style==14.)c=vec3(.631,.143,.067)*light;
   else if(style==15.)c=skyline(R)*.435;
   else if(style==16.)c=vec3(.037,1.41,.624);
   else c=(style==17.?paint*.633:vec3(.066,.058,.074))*light;
   if(N.y>.5&&style<7.){
     vec3 dark=texture(metal,p.xz*.0193).rgb;
     float roof=texture(asphalt,p.zx*.0293).r;
     vec3 stain=.266+.69*dark+.39*roof;
     c=mix(paint*stain,vec3(.764,.812,.824),ice*.827)*light;
     c+=vec3(.089,.108,.141)*(.23+ice*.791);
     float h=dot(V,-sun);
     c+=sunCol()*lit*pow(max(0.,dot(R,sun)),96.)*.46;
     if(style<4.){
      float edge=min(ext.x*.5-abs(local.x),ext.z*.5-abs(local.z));
      c+=(1.-smoothstep(.85,1.25,edge))*vec3(.107,.128,.143);
     }
     if(style==6.)c+=vec3(.63,.443,.262);
   }
   // Wind moves clouds across the light. The damp roofs take a long highlight as they pass through it.
   float sweepU=sin(.00326*p.x+.00426*p.z+sweep*.459)*.37+sin(.00108*p.x-.00416*p.z+sweep)*.57;
   if(style<7.){
      vec3 warm=vec3(1.,.656,.321)*lit*day;
      float stripe=smoothstep(-.373,.379,sweepU);
      c*=mix(vec3(1.),vec3(.67,.764,.84),day*(1.-stripe)*.821);
      c+=stripe*warm*(.093+.205*north);
      c+=vec3(1.,.529,.221)*(.1+.57*day)*.213*(1.-smoothstep(.22,1.31,abs(sweepU-.229)))*smoothstep(137.,256.,p.y);
      c+=vec3(.19,.298,.381)*smoothstep(8.,106.,p.y)*fres*.218;
      if(style<4.){
        float top=smoothstep(152.,359.,p.y);
        float glint=clamp((.11+.69*smoothstep(-.77,.74,sweepU))*(1.-day),.0,1.);
        c+=vec3(.068,.127,.171)*top*(.526+.764*glint)*(.56+.36*abs(N.x));
      }
   }
   c=haze(c,p,V,dist);
   float spring=smoothstep(.015,.275,grow.x)*(1.-smoothstep(.887,1.,grow.x));
   c=mix(c,vec3(.078,.136,.187),.724*(1.-land));
   if(style<7.){
    float light=exp(-abs(grow.y-1.062)*2.62);
    float sunr=clamp(dot(N,vec3(.216,.673,.639)),0.,1.);
    c+=vec3(.645,.293,.103)*light*(.376+sunr);
   }
   vec3 e=max(vec3(0.),ext*.5-abs(local));
   float border=min(max(e.x,e.y),min(max(e.z,e.y),max(e.x,e.z)));
   float pin=1.-smoothstep(.19,2.12,border);
   c+=vec3(1.,.677,.249)*spring*(.121+.84*pin);
   c+=vec3(1.,.789,.516)*(.577+.92*pin)*exp(-abs(grow.x-.445)*6.65)*(1.-land);
   if(mode==1.)c*=exp(-.007*p.y);
   finalCol=vec4(c,1.);
 }`,'Metropolis')

 const floorVS=`out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,.999997,1.);}`
 const pavement=program(floorVS,light+`
 in vec2 uv;
 uniform sampler2D silicon,reflection;
 uniform float seeGlass;
 out vec4 frag;
 float strip(float x,float q,float w){return (1.-smoothstep(max(.0,q-w),q+w,x))*min(1.,(q+.22)/max(w,.011));}
 void main(){
   vec2 sub=(uv-.5)*vec2(ar,1.)*(2.*zoom);
   vec3 ray=normalize(fw+sub.x*rt+sub.y*up);
   float dist=min(48000.,eye.y/max(.00047,-ray.y));
   if((ray.y>-.0001||dist>4460.)&&land>.996){frag=vec4(skyline(ray),1.);return;}
   vec3 p=eye+ray*dist;
   vec2 axis=p.xz,q=axis/300.;
   vec2 blocks=vec2(120.,88.);
   vec2 id=floor(axis/blocks),lane=mod(axis+blocks*.5,blocks)-blocks*.5;
   vec2 d=abs(lane);
   vec2 footprint=fwidth(axis);
   vec2 aa=min(footprint*.633+.02,vec2(12.));
   vec2 tape=vec2(.5)+vec2(q.x/ar,-q.y)/(2.*aspect0);
   vec3 chip=texture(silicon,tape).rgb;
   vec3 c=chip;
   float die=(1.-smoothstep(4.922,4.973,abs(q.x)))*(1.-smoothstep(3.94,3.98,abs(q.y)));
   float boulevard=1.-step(37.,abs(p.x));
   float width=mix(9.122,15.87,boulevard);
   if(cityTime<4.7){
     // A pair of binary copper traces spiral out of adjacent contacts. 
     float a=(4.-q.y)*.177+abs(q.x)*.152;
     float dist=abs(q.x)*.184+abs(q.y)*.179;
     float front=mix(a,dist,smoothstep(.022,1.42,cityTime));
     float node=rnd(id);
     float tech=cityTime-(front+.199*node+sin(q.x*17.)*.041);
     float pins=strip(abs(d.x-5.1),1.017,aa.x)+strip(abs(d.y-5.27),1.063,aa.y);
     float route=strip(abs(d.x-2.38),.517,aa.x)+strip(abs(d.y-2.34),.581,aa.y);
     float road=strip(d.x,7.9,aa.x)+strip(d.y,7.11,aa.y);
     float lamp=exp(-abs(tech-.147)*10.)*smoothstep(-.024,.148,tech);
     float after=smoothstep(-.05,.126,tech);
     float grid=after*(.014+.168*pins+.163*route+.193*road)*(.52+.62*node);
     float bus=exp(-abs(q.x)*22.)*exp(-18.*abs((4.-q.y)*.126-cityTime));
     float blink=smoothstep(.035,.166,tech)*(1.-smoothstep(.02,.394,tech));
     float residual=strip(abs(d.x-21.),.69,aa.x)+strip(abs(d.y-21.),.69,aa.y);
     vec3 spark=vec3(1.,.615,.213);
     c+=die*(spark*(grid+(pins+route+.29*road)*blink*1.54+bus*4.1+(residual+.071)*.37*after)
       +vec3(.893,.957,1.)*lamp*(.613*route+.32*pins+.11*road));
     c+=die*vec3(.094,.32,.626)*after*(.13+.21*node+.123*residual)*(1.-smoothstep(.0,.31,abs(tech-.448)));
   }
   if(cityTime>1.72){
     float fine=texture(asphalt,axis*.048).r;
     float dark=texture(metal,axis*.008).r;
     float uvx=strip(d.x,width,aa.x),uvy=strip(d.y,6.941,aa.y);
     float street=max(uvx,uvy);
     float vis=shade(shadowPoint(p),.00031);
     vec3 shadeC=vec3(.113,.144,.205)*(.45+day)+sunCol()*vis*day*(.17+.66*sun.y);
     vec3 mineral=mix(vec3(.34,.376,.402),vec3(.184,.207,.219),street)*(.49+fine*.53+dark*.41);
     vec3 col=mineral*shadeC;
     float snowCover=ice*smoothstep(.12,.7,fine+.244*dark-.427*street);
     col+=snowCover*vec3(.52,.615,.782);
     // Painted crossing ladders, broken lane lines, curb cuts and stop bars.
     float med=strip(abs(d.x-.16),.125,aa.x)*smoothstep(6.2,9.6,d.y);
     col+=vec3(.838,.503,.09)*med*(.18+.99*vis*day);
     float lanes=strip(abs(mod(d.x-1.85,3.47)-1.732),.069,aa.x)*uvx;
     float dash=step(5.36,mod(axis.y,8.81));
     float marks=lanes*dash*step(12.,d.y);
     marks+=strip(abs(d.y-11.778),.163,aa.y)*uvx;
     float zebra=strip(abs(d.y-9.286),1.51,aa.y)*uvx*strip(abs(mod(p.x+.43,.872)-.436),.212,aa.x);
     marks+=zebra;
     col+=vec3(.676,.701,.722)*shadeC*marks*(.768+fine);
     if(seeGlass>.0){
        vec2 distort=uv+((vec2(fine,dark)-.482)*vec2(.00141,.0131))*(2.-dark);
        vec3 r=texture(reflection,distort).rgb;
        float f=.039+.966*pow(1.+min(.0,ray.y),3.2);
        vec3 sr=skyline(reflect(ray,vec3(0,1,0)));
        float wet=smoothstep(.167,.71,fine+.17*dark);
        vec3 reflected=r+sr*(.092+.37*wet);
        col+=reflected*seeGlass*(.24+.76*wet)*(.69*f+.169)*(1.-.44*marks);
     }
     float flecks=rnd(floor(axis/vec2(1.87,3.51)));
     float lines=max(strip(abs(d.x-width*.49),1.316,max(aa.x,1.87)),strip(abs(d.y-3.),1.04,max(1.47,aa.y)));
     float path=d.x<width?p.z:p.x;
     float side=sign(d.x<width?lane.x:lane.y);
     float intersection=rnd(id+vec2(17.2,5.9));
     float queue=textureLod(asphalt,vec2((path-side*clock*2.632)*.0039,id.x*.36+id.y*.51),1.381).r;
     float flow=fract(.0428*path+clock*side*.398+intersection*.734);
     vec3 color=side<0.?vec3(.986,.21,.064):vec3(1.,.816,.59);
     float head=smoothstep(.258,.901,flow)*smoothstep(3.436,4.18,cityTime);
     float streetLight=exp(-.047*min(d.x,d.y));
     float stripe=pow(max(.0,1.-abs(d.x-4.68)*.083),3.);
     float cue=smoothstep(3.33,4.765,cityTime);
     float crowd=smoothstep(.236,.692,queue*.63+intersection*.37);
     float bunch=.159+.691*crowd+.191*intersection;
     vec3 bulbs=color*(1.36*lines+.104*stripe+.035*streetLight);
     col+=bulbs*(.337+.683*flecks)*(.414+.781*head)*(.934-day*.551)*smoothstep(13.,217.,eye.y)*cue*bunch;
     col+=vec3(1.,.516,.173)*streetLight*strip(abs(d.x-width*.78),1.94,aa.x)*.216*(1.-.648*day)*smoothstep(27.,117.,eye.y)*cue*(.096+.9*crowd);
     col+=mix(vec3(.284,.156,.079),vec3(.152,.239,.318),smoothstep(.451,.84,intersection))*streetLight*bunch*(1.-day)*.419*cue;
     // The distant grid dissolves under a layer of low cloud and another city in the distance.
     float veil=smoothstep(1092.,2546.,length(axis));
     col=haze(col,p,ray,dist);
     float fogNoise=textureLod(asphalt,ray.xz*1.561+axis*.000227+vec2(.027*sweep,.0),2.71).r;
     
     col=mix(col,skyline(ray)*(.967+fogNoise*.052),veil*.956);
     col=mix(col,skyline(ray),smoothstep(2107.,4037.,dist));
     c=mix(c,col,mix(die,1.,smoothstep(2.31,4.072,cityTime))*smoothstep(2.674,4.25,cityTime));
   }
   frag=vec4(c,1.);
 }`,'Conductors')
 const sunDepth=program(vert,`out vec4 col;void main(){col=vec4(1.);}`,'City shadows')
 // Shoot individual ice grains between the skyline and the camera. The
 // passing squall thins as the lens settles into the first hexagonal face.
 const flurry=program(space+`
 out vec2 uvf;
 flat out vec4 radiant;
 flat out float focusLoss;
 flat out vec2 orient;
 void main(){
   int id=gl_VertexID;
   vec2 corner=vec2((id==1||id==2||id==4)?1.:-1.,(id==2||id==4||id==5)?1.:-1.);
   uvf=corner;
   float j=float(gl_InstanceID)+1.437;
   float a=rnd(vec2(j,14.791)),b=rnd(vec2(j,92.19)),k=rnd(vec2(40.1,j)),m=rnd(vec2(j,33.51));
   float s=t-17.82;
   float pool=rnd(vec2(j,5.991));
   float z0=mix(.69,31.,pow(k,.594));
   // Freeze the scale of the city but allow the camera to finish its move
   // through the drift. The apparent wind changes as the dolly banks.
   vec3 parallax=(eye-vec3(376.18,192.97,710.44))*.0207;
   vec3 F=vec3(.302,0.,-.9533),R=vec3(.9533,0.,.302);
   vec2 start=(vec2(a,b)-.5)*vec2(1.72,1.07);
   float r=rnd(vec2(j,318.36));
   float band=sin(8.3*start.y-6.1*start.x+1.76*s+.071*z0);
   float wind=.539+.316*band+.327*cos(start.x*16.71+s*1.091-.12*z0);
   float settle=.453+1.78*m*m;
   float twirl=s*(1.29+4.23*pool)+r*69.356;
   float eddy=wind*s+.505*sin(s*1.47+.41*z0+start.y*5.71);
   vec3 last=F*z0+vec3(0.,start.y*z0-settle*s+.105*sin(twirl),0.)+R*(start.x*z0+eddy+.146*cos(twirl*.719));
   vec3 p=last-parallax+F*(s*.24*sin(7.37*r));
   float along=dot(p,fw),depth=max(.23,along);
   vec2 centre=vec2(dot(p,rt),dot(p,up))/(depth*zoom);
   float size=.0027+.019*pow(pool,3.57)+.016*r*m;
   float aperture=.0127+.037*smoothstep(17.226,18.478,t);
   float loss=aperture*abs(1.-depth/20.7);
   float disc=(size+loss)/depth;
   focusLoss=loss/(loss+size);
   float theta=r*6.283185307+twirl*(.13+.781*r);
   orient=vec2(cos(theta),sin(theta));
   vec2 fall=normalize(vec2(wind+.45*cos(twirl),-settle+.5*cos(6.*m)));
   float tail=.006*(.81+r+.815*settle)/depth;
   vec2 delta=vec2(fall.y,-fall.x)*disc*corner.x+fall*(disc+tail)*corner.y;
   centre+=delta/zoom;
   centre.x/=ar;
   gl_Position=vec4(centre,0.,1.);
   float window=smoothstep(.3,.91,along)*smoothstep(15.716,17.62,t)*(1.-smoothstep(18.94,19.34,t));
   // Flakes catch an orange glint as they tumble above the warm windows.
   float facing=dot(orient,vec2(.632,.775));
   float angle=.271+.729*facing*facing;
   float energy=min(1.,pow(size/(.65*loss+size),1.48)+.058);
   float group=smoothstep(-1.8,.51,band+.587*sin(k*31.76+start.x*13.42)-.241*r);
   vec3 tone=mix(vec3(.63,.827,1.08),vec3(1.14,.714,.35),smoothstep(.86,1.,r)*(.9-.37*start.y));
   radiant=vec4(tone,window*energy*angle*(.24+.934*group)*(.43+.639*m));
 }`,`
 in vec2 uvf;
 flat in vec4 radiant;
 flat in float focusLoss;
 flat in vec2 orient;
 out vec4 frag;
 void main(){
   float d=dot(uvf,orient);
   float r=length(uvf+orient*d*(1.-focusLoss)*.47);
   float b=1.-smoothstep(.13,.964,r);
   float rim=(.451+.438*smoothstep(.31,.844,r))*(1.-smoothstep(.672,.991,r));
   float a=clamp(mix(b,rim,focusLoss)*radiant.a,0.,.815);
   frag=vec4(radiant.rgb*a,a);
 }`,'City • falling ice')
 const last=program(quadShader,space+atmosphereSource+wetWeatherSource+`
 in vec2 uv;out vec4 frag;
 uniform sampler2D image,zbuf,depthLight;
 uniform vec2 source;
 float snowLayer(vec2 p,float layer){
   float r=fract(layer*.613);
   float mag=7.+r*23.;
   p*=mag;
   p+=vec2(t*(-.64-.413*layer)+sin(t+layer),t*(1.75+.221*layer));
   vec2 id=floor(p);
   float seed=rnd(id+layer);
   vec2 ofs=vec2(.271*sin(layer+seed*23.41+t),.314*sin(seed*75.1+t*.78));
   vec2 d=fract(p)-.5+ofs;d.y*=.75;
   float b=(.023+.144*pow(seed,3.8))*(.44+.621*r);
   return (1.-smoothstep(b*.06,b,length(d)))*(.274+.61*seed);
 }
 void main(){
   vec2 q=(uv-.5)*vec2(ar,1.);
   vec3 rd=normalize(fw+(rt*q.x+up*q.y)*(2.*zoom));
   float z=texture(zbuf,uv).r;
   float range=.196/(1.000014-z);
   if(z>.999995)range=eye.y/max(.003,-rd.y);
   vec3 c=texture(image,uv).rgb;
   float distanceBlur=(.000376+.000807*smoothstep(338.,1450.,range))*smoothstep(114.,632.,range);
   float bokeh=clamp(abs(1.-focus/max(5.,range))*.0086*lens+land*distanceBlur,.0,.0144);
   float r=rnd(gl_FragCoord.xy);
   if(bokeh>.00042){
     vec4 sum=vec4(c,1.);
     for(int i=0;i<8;i++){
       float j=float(i)+r;
       vec2 u=vec2(cos(2.40*j)/ar,sin(2.4*j))*bokeh*sqrt(j*.125);
       vec3 col=texture(image,uv+u).rgb;
       float weight=.737+max(col.x,col.y)*.806;
       sum+=vec4(col,1.)*weight;
     }
     c=mix(c,sum.rgb/sum.w,.816);
   }
   // Lens glints and amber aerial perspective.
   float streak=exp(-abs(t-5.841)*2.31)+.834*exp(-abs(t-11.131)*1.678);
   if(streak>.013){
     vec3 radiance=vec3(0.);
     for(int i=0;i<6;i++){
      vec2 d=(uv-.5)*streak*vec2(.052,.081)*(.31+.71*smoothstep(0.,.74,length(q)));
      radiance+=texture(image,uv+d*((float(i)+r)/6.-.5)).rgb;
     }
     c=mix(c,radiance/6.,.841);
   }
   float f=max(.001,dot(rd,sun));
   float face=dot(sun,fw);
   float vis=0.;
   vec2 spot=vec2(dot(sun,rt),dot(sun,up))/(max(.001,face)*2.*zoom);
   if(face>.0&&abs(spot.x)<ar*.512&&abs(spot.y)<.52){
     for(int i=0;i<8;i++){
       vec2 d=vec2(cos(2.4*float(i)),sin(2.4*float(i)))*(.005+.0025*float(i));
       vec2 st=(spot+d)/vec2(ar,1.)+.5;
       vis+=smoothstep(.99931,.99999,texture(zbuf,st).r)*.125;
     }
     vec3 hue=vec3(1.,.626,.287);
     vec2 d=q-spot;
     c+=hue*vis*day*(.169*exp(-3.*length(d))+.23*exp(-214.*abs(d.y)-2.1*abs(d.x))+.233*pow(f,27.));
   }
   if(dawn>.01&&land>.9){
    float scatter=0.;
    float end=min(617.,range);
    for(int i=0;i<12;i++){
       vec3 pt=eye+rd*(end/12.)*(r+float(i));
       vec3 st=shadowPoint(pt)*.5+.5;
       float sh=step(st.z-.000173,texture(depthLight,st.xy).r);
       scatter+=sh*exp(-max(0.,pt.y)*.0091);
    }
    c+=vec3(.731,.417,.184)*dawn*(.17+.91*pow(f,4.))*scatter*(end*.00011);
   }
   c+=vec3(.124,.073,.055)*pow(f,7.)*dawn*land;
   // Light from a hundred little windows blooms through cold air at street level.
   float cloud=exp(-abs(eye.y+rd.y*min(2010.,range)-72.)*.0062);
   float rim=cloud*smoothstep(224.,984.,range)*land;
   c+=rim*(1.-day)*vec3(.054,.048,.043);
   if(land>.015){
    float airspeed=14.*t+.81*clock;
    float front=smoothstep(11.07,13.81,t)*(1.-smoothstep(15.7,17.47,t));
    float uprush=smoothstep(2.48,3.71,t)*(1.-smoothstep(4.73,5.92,t));
    float charge=boltGlow(t,14.143)*.67;
    float mist=land*(.129+.157*ice+.271*front+.467*uprush);
    float elevation=215.+108.*uprush+17.*front-47.*ice;
    float path=min(2870.,range/max(.23,dot(rd,fw)));
    c=condensate(c,eye,rd,path,sun,mist,day,dawn,charge,r,airspeed,elevation);
    float cityRain=land*(.212+.108*front+.05*ice-.023*day)*(1.+.391*uprush);
    c=streetMist(c,eye,rd,path,cityRain,day,dawn,charge,airspeed*.68,r,0.);
    c+=charge*vec3(.047,.091,.142)*(1.-exp(-path*.00098));
    float hazeTexture=plumeNoise((eye+rd*min(1274.,path))*.000727+vec3(-airspeed*.0017,.13,.1));
    float fogBank=smoothstep(1053.,2794.,path)*land*(.172+.484*hazeTexture);
    float hot=pow(max(.0,dot(sun,rd)),13.);
    vec3 farColor=mix(vec3(.126,.156,.202),vec3(.435,.497,.57),day);
    farColor+=vec3(.277,.124,.039)*dawn*(.564+hot);
    c=mix(c,farColor,fogBank*(1.-smoothstep(.034,.234,rd.y))*.68);
    // Tie the coloured scatter to the height of the air above the distant
    // streets, including when the camera lifts above the rooftops.
    float shelf=89.+157.*(hazeTexture-.48);
    float height=eye.y+rd.y*min(path,2165.)-shelf;
    float scatterHeight=exp(-abs(height)*.00638);
    float leak=scatterHeight*(1.-day)*land*smoothstep(382.,1937.,path);
    vec3 runoff=mix(vec3(.017,.026,.049),vec3(.101,.042,.026),smoothstep(.264,.758,hazeTexture));
    c+=runoff*leak*(.285+.694*hazeTexture);
    // Droplets scatter a small amount of the brightest lights over the fog.
    // Work in reflected scene space, before halation and film exposure.
    if(day<.99){
      vec3 lobe=vec3(0.);
      for(int j=0;j<10;j++){
       float a=float(j)+r,b=.003+.011*a/10.;
       vec2 stepUV=vec2(cos(a*2.4)/ar,sin(a*2.4))*b;
       vec3 bright=texture(image,uv+stepUV).rgb;
       lobe+=max(bright-vec3(.311,.288,.269),vec3(0.));
      }
      c+=lobe*(1.-day)*.0291*(.42+.58*hazeTexture);
    }
    if(front>.029){
     float sprinkle=0.;
     for(int i=0;i<3;i++){
       float s=float(i);
       vec2 layer=vec2(q.x+.23*q.y,q.y)*vec2(290.+145.*s,26.+10.*s);
       layer.y+=t*(86.+s*37.);
       float n=rnd(floor(layer)+s*21.36);
       vec2 cell=fract(layer)-vec2(.5,.515);
       float taper=max(.0,.5-abs(cell.y))*1.173;
       sprinkle+=smoothstep(.91,.999,n)*(1.-smoothstep(.057,.43,abs(cell.x)))*taper;
     }
     c+=vec3(.47,.684,.896)*front*sprinkle*.162;
    }
   }
   if(ice>.01){
    float snow=0.;
    for(int i=0;i<5;i++)snow+=snowLayer(q,float(i));
    float drift=smoothstep(15.68,16.93,t)*(1.-smoothstep(18.94,19.34,t));
    c=mix(c,vec3(.887,.94,1.),min(.83,snow*ice*(.639-.441*drift)));
   }
   frag=vec4(c,1.);
 }`,'Canyon light')

 const journey=[
   // offset x, height, along street, down angle, pan, bank, focal ratio
   [0, 0,4571.4286,0,90,0,0,.42],
   [.75, 0,4368,35,89.5,.0,.4,.416],
   [1.53, 34,3410,372,84.14,-4.48,2.4,.405],
   [2.375,154,2202,973,65.54,-8.84,6.83,.426],
   [3.25, 188,1294,1103,47.95,-11.4,5.13,.381],
   [4.14, 95,668,853,36.64,-7.011,2.2,.358],
   [4.98,4,321,539,32.1,.27,-1.34,.398],
   [5.52,-3,139,327,21.7,1.21,-1.214,.401],
   [6,-.04,32.,188,9.34,.08,-.276,.369],
   [6.263,.01,12.1,156,5.716,-.3,0,.35],
   [6.811,.213,4.87,111,-.96,-.6,0,.344]
 ]
 const rush=[
   [9.62,.073,2.81,152,-3.71,-.42,0,.341],
   [10,.024,3.72,141,-3.54,-.05,0,.363],
   [10.5,-.13,7.464,134,-1.12,.174,.137,.377],
   [11,0,32.,188.,9.345,0,0,.368],
   [11.68,-2.61,125.13,348,11.243,-.76,2.131,.367],
   [12.55,-8.26,271.76,544,13.43,-.305,1.343,.395],
   [13.32,-11.13,468,818,11.878,-1.161,.37,.369],
   [14.35,284.25,559.52,976.2,7.629,-12.763,-1.67,.352],
   [15.448,503,488.62,846,7.38,-21.969,-.248,.319],
   [16.527,466.62,321.76,800.46,3.71,-21.45,.563,.291],
   [17.7,382.1,196.171,716.24,.4,-18.113,.35,.263],
   [18.52,354.63,177.67,683.86,-.378,-16.631,.11,.258],
   [19.5,347.94,176.1,678.47,-.585,-16.423,0,.257]
 ]
 // Hermite tracks use derivatives in seconds, so speed stays continuous at the keys.
 function value(track,t){
  let i=1
  while(i<track.length-1&&t>track[i][0])i++
  let a=track[max(0,i-2)],b=track[i-1],c=track[i],d=track[min(i+1,track.length-1)]
  let len=c[0]-b[0],u=sat((t-b[0])/len),v=1-u
  return b.map((x,j)=>{
    let l=(c[j]-a[j])*len/(c[0]-a[0]),m=(d[j]-b[j])*len/(d[0]-b[0])
    if((c[j]-x)*(x-a[j])<=0)l=0
    if((d[j]-c[j])*(c[j]-x)<=0)m=0
    return v*v*((1+2*u)*x+u*l)+u*u*((1+2*v)*c[j]-v*m)
  })
 }
 function settings(t,ar){
  let [_,x,y,z,pitch,pan,roll,zoom]=value(t<9?journey:rush,t)
  pan-=sm(1.36,.5625,ar)*sm(14.35,18.3,t)*10.118
  let D=PI/180,p=pitch*D,c=pan*D,a=roll*D
  let aspect0=max(6.4,6/ar)
  y*=mix(aspect0/6.4,1,sm(1.77,5.053,t))
  let fw=[sin(c)*cos(p),-sin(p),-cos(p)*cos(c)],side=[cos(c),0,sin(c)]
  let rt=add(mul(side,cos(a)),mul(cross(side,fw),sin(a))),up=cross(rt,fw)
  let isPhone=sm(1.79,.561,ar)
  zoom*=1+isPhone*(.315*sm(2.71,5.288,t)+.211*sm(11.7,17.811,t))
  let land=sm(2.414,4.581,t),blue=sm(14.37,17.7,t),ice=sm(15.617,18.17,t)
  let v=max(t-10.,0),clock=t+v*v*(1.994+v*.387)
  let phase=(t<11?.146+.113*sm(3.46,5.881,t):.259+.928*(v-1.)+.094*(v-1.)*(v-1.))
  let sw=sm(11.33,13.32,t)
  phase+=sw*.0391*(v-1.)*(v-1.)
  let day=sm(-.178,.428,sin(phase))*(1.-.96*sm(15.916,17.863,t))*sm(3.331,5.2,t)
  let dawn=(1-sm(.114,.742,abs(sin(phase))))*day
  let angle=(-.028+.034*sw+sw*(-1.15+phase*1.539)-.216*(1.-sm(4.55,5.886,t)))
  let sun=norm([sin(angle),max(.058,(.303+.42*sw)*sin(phase)+.016),-cos(angle)])
  let sunX=norm(cross([0,1,0],sun)),sunY=cross(sun,sunX)
  let trainDrug=v+v*v*.186
  return {t,ar,eye:[x,y,z],zoom,aspect0,fw,rt,up,mode:0,land,ice,blue,day,dawn,sun,sunX,sunY,clock,sweep:t+v*v*.19,
     trains:t<9?t-6.137:.631+trainDrug,cityTime:t,seeGlass:sm(114,27,y),focus:max(21.,y*1.075),lens:sm(.17,1.98,t)*(1-sm(4.778,6.792,t))*.417+.201*sm(17.94,19.298,t)}
 }
 const limit=small?1248:2048,shadows=fb(limit,limit)
 let target,mirror,silicon,ready=false,old
 return (time,ar,g)=>{
   let stamp=W+','+H
   if(stamp!==old){
    old=stamp;ready=false
    if(target){target.free();mirror.free();gl.deleteTexture(silicon)}
    target=fb(W,H);mirror=fb(max(2,round(W*.516)),max(2,round(H*.516)))
    silicon=tex(null,W,H)
   }
   const u=settings(time,ar)
   if(time<4.821&&!ready){
     scene.bind()
     if(!shots.optic)shots.optic=buildShot('optic')
     shots.optic(24,ar,{...g},'optic')
     scene.bind()
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,silicon)
     gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H)
     ready=true
   }
   const v={shadow:shadows.d,sky:maps.skyMap,storm:maps.storm,vapor:maps.vapor,metal:maps.metal,asphalt:maps.concrete,offices:rooms}
   let height=u.eye[1]
   function draw(pass){
     u.mode=pass
     if(pass===2)sunDepth(u)
     else solid(u,v)
     town(pass===2?slabCount:undefined)
     if(time>2.03){
       nightLine()
       if(height<142)passengers()
       if(pass!==2||height<98)traffic()
     }
   }
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true)
   gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)
   gl.clearColor(0,0,0,1)
   if(u.day>.009){
    shadows.bind()
    gl.colorMask(false,false,false,false)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    draw(2)
    gl.colorMask(true,true,true,true)
   }
   if(u.seeGlass>.001){
     mirror.bind()
     gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
     gl.cullFace(gl.FRONT)
     draw(1)
     gl.cullFace(gl.BACK)
   }
   target.bind()
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   if(time>.599)draw(0)
   gl.disable(gl.CULL_FACE)
   u.mode=0
   pavement(u,{...v,silicon,reflection:mirror.t});full()
   gl.disable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS)
   scene.bind()
   last(u,{vapor:maps.vapor,image:target.t,zbuf:target.d,depthLight:shadows.d});full()
   if(time>15.716&&time<19.34){
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
     gl.bindVertexArray(null)
     flurry(u)
     gl.drawArraysInstanced(gl.TRIANGLES,0,6,4297)
     gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
   }
   g.halation=.325+.166*sm(.19,1.48,time)*(1-sm(3.2,4.75,time))+.033*u.dawn
   g.edge=.48-.112*u.land;g.exposure=1.+.091*u.land-.138*u.dawn
 }
}
