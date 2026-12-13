// The sky is seen twice. Winding rays cross a different side of the disc
// on every half orbit. Integrate in units of the Schwarzschild radius, once
// per camera build, then let the shader sample where the ray crosses matter.
// See E. Bruneton, Real-time High-Quality Rendering of Non-Rotating Black Holes
// https://arxiv.org/abs/2010.08735 for the idea of tabulating the light paths.
// This implementation uses a single unwrapped phase chart and its own solver.
function lightPathTable(){
 const w=3072,h=896,phase=PI*3.5,del=phase/(h-1),crit=1.5*sqrt(3)
 const bytes=new Uint8Array(w*h*4)
 for(let i=0;i<w;i++){
   let a=5*i/(w-1)-1
   let b=crit*max(.0001,1+a*abs(a))
   let u=0,v=1/b,end=0,alive=true
   for(let j=0;j<h;j++){
     let enc=round(sat(u)*65535)
     let k=(j*w+i)*4
     bytes[k]=enc>>8;bytes[k+1]=enc&255
     if(!alive)continue
     // u = r_s/r, u'' = 3u^2/2-u. Fourth order Runge-Kutta.
     let m0=u*(1.5*u-1),v1=v+.5*del*m0,u1=u+.5*del*v
     let m1=u1*(1.5*u1-1),v2=v+.5*del*m1,u2=u+.5*del*v1
     let m2=u2*(1.5*u2-1),v3=v+del*m2,u3=u+del*v2
     let m3=u3*(1.5*u3-1)
     let next=u+del/6*(v+2*(v1+v2)+v3)
     v+=del/6*(m0+2*(m1+m2)+m3)
     if(next<=0){end=(j+u/(u-next))*del;next=0;alive=false}
     if(next>1){next=1;alive=false}
     u=next
   }
   let exit=round(sat(end/phase)*65535)
   for(let j=i*4;j<bytes.length;j+=w*4){
    bytes[j+2]=exit>>8;bytes[j+3]=exit&255
   }
 }
 const f=gl.TEXTURE_2D,t=gl.createTexture()
 gl.bindTexture(f,t)
 gl.texImage2D(f,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
 for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(f,k,gl.LINEAR)
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(f,k,gl.CLAMP_TO_EDGE)
 return t
}
function makeHorizon(){
 const chart=lightPathTable()
 let cityFilm,mirror,cinema,aftermath,emulsion
 const common=`
 uniform vec3 eye,rt,up,fw,source;
 uniform vec3 mirrorRt,mirrorUp,mirrorFw;
 uniform float mirrorZoom;
 uniform float zoom,ar,seconds,gravity,isMirror;
 uniform vec2 res;
 vec3 tide(vec3 p){
   if(gravity<=0.)return p;
   vec3 to=p-eye;
   float z=max(5.,dot(fw,to)),depth=clamp(-p.z/631.,.0,1.);
   vec3 centre=eye+source*z/max(.31,dot(source,fw));
   vec3 rest=p-centre;
   float x=rest.x/z+rest.y*.031/z;
   float age=gravity*(1.+depth*.497+max(.0,p.y)/1146.);
   float weight=clamp(age*1.391-.366*abs(x)-.058*abs(sin(x*5.+2.*depth)),.0,1.);
   float k=weight*weight*(3.-2.*weight)*.129;
   float angle=pow(k,1.23)*(.947+.873*depth+1.097*abs(x));
   vec2 swirl=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*rest.xy;
   vec3 rem=vec3(swirl,rest.z);
   vec3 pos=centre+rem*(1.-k);
   pos+=source*(k*k*z*.74);
   return pos;
 }
 vec4 projectWorld(vec3 p){
   if(isMirror>.5)p.y=-p.y;
   vec3 delta=p-eye;
   if(isMirror>.5){
     float h=dot(delta,mirrorFw);
     return vec4(dot(delta,mirrorRt)/(mirrorZoom*ar),dot(delta,mirrorUp)/mirrorZoom,h*1.000019-.49,h);
   }
   float z=dot(delta,fw);
   return vec4(dot(delta,rt)/(zoom*ar),dot(delta,up)/zoom,z*1.000019-.49,z);
 }
 `
 const field=stellarField+common+`
 uniform sampler2D orbitTable,past;
 uniform float critical,outer,incline,turn,drift,power,cloudCover,shimmer,overlap;
 uniform vec3 east,north;
 in vec2 uv;out vec4 frag;
 vec3 localView(vec2 tex){
  vec2 d=(tex-.5)*vec2(ar,1.)*(2.*zoom);
  vec3 dir=normalize(fw+d.x*rt+d.y*up);
  if(isMirror>.5){
    dir=normalize(mirrorFw+d.x*mirrorRt+d.y*mirrorUp);
    dir.y=-dir.y;
  }
  return dir;
 }
 // The line of nodes moves continuously from nearly face-on at the rail
 // loop to edge-on above the river. A blade of light stays in front.
 vec2 track(float col,float a){
   vec4 row=textureLod(orbitTable,vec2(col,(.5+895.*a/(3.5*Pi))/896.),0.);
   return vec2(dot(row.rg,vec2(256.,1.)),dot(row.ba,vec2(256.,1.))*(3.5*Pi))/257.;
 }
 float grain3(vec3 p){return textureLod(vapor,p,0.).g;}

 // Orbiting density waves and short strands of hot gas in the local
 // equatorial plane. Cylindrical texture coordinates keep the seam closed.
 vec4 matter(vec3 rayPlane,float phi,float inv,float blue,float yScale,float layer){
   float R=1./max(.0001,inv);
   if(R<2.27||R>36.)return vec4(0.);
   vec3 world=rayPlane*sin(phi)+vec3(.0,.0,cos(phi));
   vec2 v=normalize(vec2(world.x,world.y*incline-world.z*yScale));
   float L=log(R/2.2);
   float moving=drift*pow(3./R,1.34);
   vec2 w=twirl(2.42*L-moving)*v;
   vec3 q=vec3(.27*w,.34*L);
   float vapour=clouds3(q*.8+.7);
   float broad=clouds3(vec3(w*.142,L*.675+.33*grain3(q)+.017*drift));
   float roll=grain3(vec3(q.xy*.893,2.73*L+.081*broad+.004*drift));
   float flicker=clouds3(vec3(.116*w,6.2*L+.187*roll+.04*vapour));
   float thread=grain3(vec3(w*.271,12.6*L+.35*roll));
   float flows=.117+.71*vapour+.468*broad;
   float powerline=.43+.71*roll+.411*flicker+.159*thread;
   float tendril=pow(max(.03,flows*powerline),2.04);
   // Magnetic shear stretches the hotter knots into thin, dissimilar bands.
   vec2 spin=twirl(.216*L-.431*drift)*v;
   vec3 bend=vec3(spin*.447,L*.693);
   float curl=clouds3(bend+.616*broad+vec3(.0,.0141*drift,.0));
   float lace=grain3(vec3(spin*.933,L*3.417)+roll*.849);
   float filamentary=clouds3(vec3(spin*2.946,L*7.13)+lace*.43);
   float ripple=grain3(vec3(spin*6.43,L*16.2)+vec3(0.,.0,.5*curl));
   float knot=smoothstep(.46,.742,.47*curl+.187*thread+.34*lace);
   float x=L+.044*(vapour-.45)+.015*(roll-.5)+.041*(curl-.5)+.019*(lace-.46)+.0043*(filamentary-.5);
   float loop=pow(.5+.5*cos(x*167.+2.05*roll+sin(33.*x)*1.781+drift*.32),5.);
   float ribbons=pow(.5+.5*cos(x*71.+roll+.18*drift),9.);
   float doppler=sqrt(max(.0,1.-1.5/R))/(1.-.817*blue/sqrt(2.*(R-1.)));
   float ease=smoothstep(2.71,3.59,R+.172*(broad-.5))*(1.-smoothstep(15.,32.5,R));
   float zone=pow(3.1/R,.868)*exp(-.089*max(.0,R-3.6));
   float high=mix(1.,1.34,smoothstep(4.,7.,R));
   float glow=ease*zone*pow(doppler,1.56)*high;
   float filament=1.891*exp(-abs(R-3.36+.087*roll)*23.)+.57*exp(-abs(R-5.938+.09*flicker)*15.);
   float turbulence=(.296+.438*tendril+.25*loop+.162*ribbons+filament)*(.39+.69*curl+.467*filamentary+.166*ripple)+1.127*knot*(.46+lace);
   float flux=glow*power*mix(.062+turbulence*.913,turbulence,.43*shimmer);
   float heat=sat1((.189+.892*zone)*(.524+.729*doppler)+.062*roll);
   vec3 col=mix(vec3(.926,.172,.029),vec3(1.,.578,.213),smoothstep(.12,.691,heat));
   col=mix(col,vec3(1.,.979,.837),.832*smoothstep(.637,1.034,heat));
   col=mix(col,vec3(.679,.864,1.),.39*smoothstep(.92,1.213,doppler));
   col*=flux*(1.09+mix(.076,.433,layer));
   float opacity=ease*(.31+.691*smoothstep(.0,.453,flux));
   return vec4(col,opacity);
 }
 vec3 spacetime(vec3 v,vec2 p,float r,float pixel,out float inner){
   float a=atan(p.y,p.x);
   vec2 axis=p/max(.0000001,r);
   vec2 section=twirl(-turn)*axis;
   float b=clamp((1.+sign(r-1.)*sqrt(abs(r-1.)))*.2,.0,1.);
   float col=(.5+3071.*b)/3072.;
   float sine=sqrt(1.-incline*incline);
   float phi=Pi*.5+atan(sine*section.y,incline);
   vec2 rv=track(col,phi);
   float red=section.x*sine;
   vec4 one=matter(vec3(section,.0),phi,rv.x,red,sine,.0);
   vec4 two=vec4(.0),three=vec4(.0);
   if(r>1.&&r<3.9){
    two=matter(vec3(section,.0),phi+Pi,track(col,phi+Pi).x,red,sine,1.);
    if(r<1.32)three=matter(vec3(section,.0),phi+2.*Pi,track(col,phi+2.*Pi).x,red,sine,1.);
   }
   vec3 gas=one.rgb+(two.rgb+(1.-two.a)*three.rgb)*(1.-one.a);
   vec3 ray=east*axis.x+north*axis.y;
   float exitAngle=rv.y-atan(length(p)*critical);
   vec3 ahead=normalize(-cos(exitAngle)*source+sin(exitAngle)*ray);
   if(r>=15.)ahead=normalize(mix(ahead,v,smoothstep(15.,17.,r)));
   float coverage=smoothstep(1.0007,1.012,r);
   vec3 curtain=vec3(0.);
   if(r>1.0007){
     vec3 sky=ahead;
     sky.xy=twirl(.64-.024*drift)*sky.xy;
     sky.yz=twirl(.32+.071*drift)*sky.yz;
     sky.xz=twirl(2.1+.016*drift)*sky.xz;
     vec3 stars=starfield(sky,pixel*clamp(1.+.27/max(.005,r-1.),1.,14.));
     float co=clouds3(sky*.443+vec3(.0,.0,-.015*drift));
     float det=grain3(sky*1.761+co*.09);
     vec3 nebula=vec3(.049,.125,.207)*co*co+vec3(.213,.093,.086)*det*pow(co,3.);
     curtain=(stars*1.096+nebula+.019*polarBlue)*coverage;
     curtain*=(1.-one.a)*(1.-two.a);
   }
   float ring=abs(r-1.);
   float sparkle=grain3(vec3(.14*axis,drift*.027));
   float blueEdge=1.+.531*red;
   float corona=exp(-ring*6.)*smoothstep(.843,1.07,r)*(.12+.26*sparkle);
   float line=exp(-ring*246.)*.873+exp(-ring*51.)*.15+corona;
   vec3 tint=mix(vec3(1.,.498,.136),vec3(1.,.883,.612),.319+.511*incline+.217*red);
   gas+=tint*line*power*blueEdge*(.814+.32*sparkle);
   inner=smoothstep(.938,1.01,r);
   float luminance=max(gas.x,max(gas.y,gas.z));
   vec3 white=vec3(1.,.967,.884)*min(.34,.072*luminance);
   vec3 c=1.-exp(-(gas+white)*.92);
   c+=curtain;
   float rayGlow=pow(abs(dot(section,vec2(.0,1.))),.89);
   float d1=abs(p.y*cos(turn)-p.x*sin(turn));
   float fog=.133*exp(-1.41*abs(r-1.)-.72*rayGlow);
   fog+=.147*exp(-2.36*d1-abs(r-2.)*.832);
   fog*=.609+.371*incline+.249*red;
   c+=tint*power*fog*(.11+.89*inner);
   c*=.947+.053*shimmer;
   return c;
 }

 uniform sampler2D cloudbank;
 vec3 shoreline(vec3 c,vec3 v,vec2 p,float r){
   float span=max(.00001,length(v.xz));
   vec2 d=vec2(atan(v.x,-v.z),atan(v.y,span));
   float track=seconds-192.;
   float high=max(.0,d.y);
   float hot=exp(-1.1*abs(r-1.));
   vec2 st=vec2(.486+.52*d.x-.006*track,.837-.917*d.y);
   vec3 storm=textureLod(cloudbank,clamp(st,vec2(.002),vec2(.997)),.16).rgb;
   vec2 weather=v.xz/(.26+high);
   vec3 a=vec3(weather*.212+vec2(-track*.019,.071),.8);
   float vaporous=clouds3(a+.251*drift*.001);
   float winds=grain3(a*2.87+vaporous*.237);
   float loose=clouds3(a*8.+winds*.1);
   float density=smoothstep(.331,.72,.49*vaporous+.32*winds+.194*loose);
   float back=.176+.494*hot+.33*exp(-3.4*abs(d.x+.042));
   float daylight=dot(storm,vec3(.211,.716,.073));
   vec3 tint=vec3(.26,.395,.624)*(.316+daylight+.223*loose);
   tint=mix(tint,vec3(1.,.509,.206)*(.392+daylight+.227*loose),.124+.674*back);
   vec3 bank=storm*tint*.564+.457*daylight*tint;
   bank+=vec3(1.,.606,.317)*exp(-8.*high-2.6*abs(d.x+.073))*(.116+.211*power+.217*winds);
   float room=smoothstep(.78,2.,r);
   float val=.38*(1.-smoothstep(.04,.426,high));
   val+=.46*exp(-14.*abs(high-.076))*density;
   val+=(.23+.35*density)*exp(-4.*high);
   val+=(.17*density+.11*loose)*smoothstep(.33,.55,daylight);
   bank*=.76+.24*hot;
   float opacity=min(1.,(val+.167*density)*(.066+.934*room));
   float scatter=exp(-abs(d.y)*12.);
   vec3 sunset=vec3(.931,.48,.194)*exp(-2.*abs(d.x+.046))+.217*vec3(.149,.284,.524);
   vec3 skies=mix(c,bank,cloudCover*opacity);
   skies+=sunset*scatter*cloudCover*(.214+.157*power);
   skies+=tint*.18*pow(max(.0,dot(source,v)),8.)*cloudCover*max(.23,room)*density;
   return skies;
 }
 void main(){
   vec3 v=localView(uv);
   vec2 coord=vec2(dot(v,east),dot(v,north))/max(.001,dot(v,source));
   float pixel=2.*zoom/res.y;
   vec2 p=coord/critical;
   float r=length(p);
   float inner;
   vec3 c=spacetime(v,p,r,pixel,inner);
   if(overlap>.00001){
     vec3 station=textureLod(past,uv,0.).rgb;
     float dilation=smoothstep(184.08,187.53,seconds);
     float gap=abs(r-1.);
     float scatter=.46*exp(-1.09*max(.0,r-1.));
     float flight=smoothstep(184.39,186.16,seconds);
     // The illuminated tracks go white-hot first. The shadow grows out
     // of the ten-sided outline in the space they have just vacated.
     vec3 lit=station*vec3(1.,.839,.612);
     float lamp=smoothstep(.248,.629,station.r);
     float side=1.-smoothstep(1.56,2.22,r);
     station=mix(station,station*vec3(.444,.55,.698),dilation*(1.-lamp));
     station+=lit*lamp*flight*1.97;
     float shadow=1.-smoothstep(.937,1.004,r);
     float take=smoothstep(184.25,186.83,seconds)*max(shadow,.31*side);
     float light=1.-smoothstep(1.31,2.71,r);
     float edge=smoothstep(185.07,187.11,seconds)*(1.-lamp*.34);
     float m=max(1.-overlap,max(take,edge));
     c=mix(station,c,m)+lamp*lit*flight*inner*overlap*(.37+1.17*dilation)*smoothstep(.16,.91,m);
     c+=vec3(.82,.372,.128)*flight*overlap*exp(-gap*18.)*.24;
   }
   if(cloudCover>.005)c=shoreline(c,v,p,r);
   frag=vec4(c,1.);
 }`
 const plasma=program(quadShader,field,'The shadow of light')
 const bridge=typeof makeViaduct==='function'?makeViaduct(common):null

 // Far shore. Buildings, water tanks, condensers, roofs and chimneys
 // have world coordinates. The film breaks them apart from the back row.
 const silhouette=geom(),random=rng(37133267)
 const dotCity=[]
 function slab(x,y,z,w,h,d,material,seed,type=0){
    silhouette.box(x,y,z,w,h,d,material,seed,0,0,type)
 }
 function parapet(x,y,z,w,d,seed){
    let h=.531+.527*random()
    slab(x,y+h*.5,z,w+.061,h,d+.143,0x2a2627,seed,1)
    for(let i=0;i<2+random()*2;i++){
      let a=x+(random()-.5)*w*.68,b=z+(random()-.5)*d*.68
      slab(a,y+1.34,b,1.24+2.41*random(),2.41,1.91+1.87*random(),0x22272f,seed,1)
    }
 }
 function mast(x,y,z,h,seed){
   for(let i=0;i<3;i++)slab(x,y+h*(.165+i/3),z,.73-i*.25,h*.335,.73-i*.25,0x171525,seed,1)
   dotCity.push(x,y+h,z,2.71,seed,1)
   if(h>11.)dotCity.push(x,y+h*.53,z,2.14,seed+1.01,1)
 }
 function cantilever(x,y,z,w,d,h,seed){
   let a=w,b=d
   for(let j=0;j<4;j++){
     let k=h*(j===0?.71:j===1?.14:j===2?.092:.058)
     slab(x,y+.5*k,z,a,k,b,0x263b48,seed)
     y+=k
     slab(x,y,z,a*1.017,.846,b*1.017,0x372b27,seed,1)
     if(j<3)
     for(let q of [-1,1])slab(x+.394*q*a,y+.18,z+.435*b,a*.111,.65,.68,0xf1a950,seed,2)
     a*=j>1?.464:.801;b*=.771
   }
   mast(x,y,z,h*(.142+.072*random()),seed)
 }
 for(let row=0;row<13;row++){
   let distance=224+row*81+row*row*1.6
   let maxX=distance*1.74+281
   for(let x=-maxX;x<maxX;){
     let w=(13+random()*27)*(row>8?1.29:1.),d=14+random()*25
     let z=-distance-47*random(),seed=random()
     let h=7.13+11.1*random()+row*1.87
     let area=.427+.49*sm(.1,.48,abs(x/(-z+127)))+.231*sin(.00634*x)
     h+=pow(random(),2.83)*min(221,11+row*27)*area
     let bright=seed>.893
     let bricks=[0x363138,0x302e31,0x474446,0x252d32,0x232833,0x3c373a][floor(random()*6)]
     if(row>4&&h>89&&seed>.618)cantilever(x,0,z,w,d,h,seed)
     else{
       slab(x,.5*h,z,w,h,d,bricks,seed)
       if(row<7||h>73)parapet(x,h,z,w,d,seed)
       if((h>80&&seed<.31)||row===0&&seed>.91)mast(x+.13*w,h,z,h*(.06+.104*random()),seed)
       if(bright||row<6)slab(x,h*.93,z+d*.5,w,.124,.2,0x8b7365,seed,2)
       if(row<4&&seed>.633){
         slab(x+.158*w,h+2.46,z,3.461,4.14,3.778,0x1d1b26,seed,1)
         slab(x+.158*w,h+4.52,z,3.712,.283,3.879,0x2e2421,seed,1)
       }
     }
     x+=w*.509+11+16*random()
   }
 }
 // A working waterfront. Short piers at different depths, overhanging
 // loading bays and huddles of lamps alternate with much darker gaps.
 const dockyard=rng(164692),quayLamps=[]
 for(let start=-683;start<690;){
   let bay=18.3+41.2*dockyard(),x=start+.5*bay,z=-202+18.7*dockyard()
   let deck=1.16+1.28*dockyard(),edge=z+5.81,f=dockyard()
   slab(x,.5*deck-.56,z-9.2,bay+.024,deck+1.12,30.02,0x20202a,f,1)
   slab(x,deck-.11,edge,bay,.23,.71,0x2d3036,f,1)
   let length=bay*(.347+.53*dockyard()),h=3.04+4.12*dockyard()
   let front=edge-4.7-6.1*dockyard(),left=x-length*.5
   if(f>.207){
     slab(x,deck+.5*h,front-6.8,length,h,13.6,0x272834,f,1)
     slab(x,deck+h,front-6.41,length+.48,.38,14.7,0x191923,f,1)
     let canopy=deck+h*.72
     slab(x,canopy,front+1.289,length+.39,.161,3.061,0x1b1b24,f,1)
     let sections=round(length/(3.41+dockyard()*2.671))
     for(let j=0;j<sections;j++){
       let a=left+j*length/sections,w=length/sections
       slab(a,(canopy+deck)*.5,front+2.51,.174,canopy-deck,.21,0x18191f,f,1)
       if(dockyard()>.428){
         let lamp=dockyard(),tint=lamp>.81?0x5992b1:lamp>.27?0xd1813e:0xad4e2b
         let y=canopy-.63-.387*dockyard()
         slab(a+.47*w,y,front+.11,w*.79,.317+.756*dockyard(),.15,tint,lamp,3)
         slab(a+.57*w,y,front+.23,.14,1.321,.099,0x181b24,f,1)
         if(lamp>.507)dotCity.push(a+.43*w,canopy-.35,front+2.36,1.31+2.01*dockyard(),lamp,0)
       }
     }
     if(dockyard()>.477){
       let hub=x+length*.17
       slab(hub,deck+h+1.31,front-3.5,4.19,2.46,3.74,0x23212a,f,1)
       slab(hub,deck+h+2.69,front-3.5,4.33,.31,3.82,0x191924,f,1)
     }
   }
   if(dockyard()>.342){
     let u=x-bay*.377,r=5.2+8.17*dockyard(),w=4.3+7.3*dockyard()
     slab(u,deck-.074,edge+r*.5,w,.59,r,0x201e25,f,1)
     for(let s of [-1,1]){
       let p=u+s*.444*w
       slab(p,deck*.39,edge+r-.14,.412,1.826*deck,.62,0x211921,f,1)
       if(s<0||f>.659)dotCity.push(p,deck*1.37+.251,edge+r+.17,1.961+1.95*f,.17+.731*dockyard(),0)
     }
   }
   if(f<.23||f>.709){
     let u=x+bay*.396,cap=deck+4.1+dockyard()*5.68
     slab(u,.5*(deck+cap),edge-1.,.141,cap-deck,.168,0x15121a,f,1)
     slab(u+.557,cap,edge-1.,1.31,.156,.416,0x161620,f,1)
     let radius=3.28+dockyard()*3.64,heat=.31+.648*dockyard()
     dotCity.push(u+1.,cap-.34,edge-.84,radius,heat,0)
     if(abs(u)<282&&radius>3.62)quayLamps.push([u+1.,cap-.34,edge-.84,heat])
   }
   start+=bay
 }
 const coast=silhouette.finish()
 const shore=program(common+`
 layout(location=0)in vec3 pos;
 layout(location=1)in vec3 n;
 layout(location=2)in vec3 color;
 layout(location=3)in vec4 material;
 out vec3 point,after,normal;
 flat out vec3 tint;
 flat out vec2 block;
 void main(){
   after=tide(pos);
   point=pos;
   normal=n;
   tint=color;
   block=material.xw;
   gl_Position=projectWorld(after);
 }`,common+`
 in vec3 point,after,normal;
 flat in vec3 tint;
 flat in vec2 block;
 uniform sampler3D vapor;
 out vec4 frag;
 float pseudo(vec2 p){
   vec3 x=fract(vec3(p.xyx)*vec3(.13823,.1097,.1131));
   x+=dot(x,x.yzx+21.79);
   return fract((x.x+x.y)*x.z);
 }
 void main(){
   vec3 observed=eye*vec3(1.,1.-2.*isMirror,1.);
   vec3 view=normalize(after-observed);
   float facing=max(.0,dot(normal,source)),seed=block.x;
   float key=pow(max(.0,dot(source,view)),13.);
   vec3 color=tint*(.136+.246*facing+.062*key);
   float z=length(point-observed);
   float haze=1.-exp(-.000462*z);
   vec2 st=vec2(abs(normal.x)>.5?point.z:point.x,point.y);
   float speed=seconds-193.;
   float district=st.x-239.*(speed-1.73)+.079*z;
   float front=exp(-abs(district)/113.);
   float awaken=exp(-abs(point.y-162.*(seconds-196.58)+.113*point.x)/26.)*smoothstep(195.87,196.83,seconds);
   vec3 straw=mix(vec3(1.,.509,.201),vec3(1.,.926,.788),seed);
   if(block.y==.0&&abs(normal.y)<.3){
    vec2 uv=st/vec2(.967+1.845*seed,3.21+.632*seed)+7.183*seed;
    vec2 id=floor(uv);
    vec2 dist=abs(fract(uv)-.5);
    vec2 dd=fwidth(uv);
    float chance=pseudo(id+vec2(4185.*seed,0.));
    // An office floor shares its lamps. Apartments have their own colour
    // temperature, blinds and occasional brighter kitchen window.
    float row=pseudo(vec2(id.y,seed*713.));
    vec2 lot=vec2(floor((id.x+floor(row*5.))/mix(2.,6.,seed)),id.y)+seed*178.;
    float suite=pseudo(lot),lamp=pseudo(lot+17.62);
    float shade=pseudo(id+11.274*seed),glass=pseudo(id+41.6*seed);
    float cool=smoothstep(.58,.69,lamp+.28*(seed-.54));
    vec3 room=mix(straw,vec3(.995,.647,.403),glass*.51);
    room=mix(room,mix(vec3(.415,.697,.969),vec3(.688,.89,.891),suite),cool);
    room=mix(room,vec3(1.,.358,.149),smoothstep(.867,.983,shade)*.756);
    float amount=.116+.169*seed+.37*suite+.131*front+.106*key+.398*awaken;
    float bright=1.-smoothstep(amount-.054,amount+.054,chance);
    float gain=(.156+.583*row+.372*suite)*(.693+.32*glass+.8*pow(shade,9.));
    float blur=smoothstep(.35,1.5,max(dd.x,dd.y));
    vec2 width=clamp(.51*dd,vec2(.025),vec2(.42));
    float blind=smoothstep(.52,.883,glass);
    vec2 edge=vec2(.243+.112*seed,.149+.14*shade+.04*seed);
    dist.y=abs(fract(uv.y)-.5+.094*blind);
    edge.y-=.074*blind;
    vec2 lit=1.-smoothstep(edge-width,edge+width,dist);
    float mullion=1.-smoothstep(.027,.043+width.x,dist.x);
    float panes=1.-mullion*.59*smoothstep(.45,.77,seed)*(1.-smoothstep(.054,.279,dd.x));
    float shape=mix(lit.x*lit.y*panes,.276,blur);
    float dimmer=1.-.21*smoothstep(.96,.99,glass)*(.5+.5*sin(seconds*8.74+36.*shade));
    vec3 radiance=room*bright*gain*dimmer;
    radiance=mix(radiance,mix(straw,vec3(.651,.788,.899),.34)*.704*amount,blur*.86);
    color+=radiance*shape*(.584+.542*front+.83*awaken);
    color+=vec3(.832,.363,.14)*((.09+.384*awaken)*front+awaken*.29)*shape;
    color*=1.-smoothstep(.386,.477,dist.x)*.163*(1.-blur);
   }else if(block.y>2.5){
     color+=tint*(.49+.287*seed+.433*awaken);
   }else if(block.y>1.5)color+=tint*(.351+.267*key+.67*awaken);
   vec3 veil=vec3(.212,.227,.254)+vec3(.657,.31,.109)*key;
   float dusk=exp(-abs(point.y)*.052)*(.227+.371*key);
   color=mix(color,veil,haze*.73);
   color+=veil*dusk*.542;
   color+=vec3(1.,.47,.117)*.21*smoothstep(.13,.61,gravity)*(.31+.53*seed);
   vec3 xyz=point*vec3(.00088,.00371,.00127)+vec3(.48-.017*speed,.472,.771);
   float fog=textureLod(vapor,xyz,.0).r;
   fog=.617*fog+.383*textureLod(vapor,xyz*3.76-.513,.0).g;
   vec3 gild=vec3(.871,.357,.114);
   float shafts=.132+.437*exp(-4.63*abs(view.x+.064));
   float light=shafts*exp(-abs(point.y-23.)*.013);
   float volume=.041+(.053+.218*light)*fog;
   color=mix(color,mix(veil,gild,.587),volume*(.41+.791*haze));
   color+=gild*(.731*light+.219*key)*fog*(.117+.274*haze);
   color+=gild*.094*exp(-abs(9.*view.x+.773));
   // Sea spray carries the last light through the openings in the trusses.
   // Sample along the actual sightline, so foreground wisps slide faster.
   vec3 low=observed+view*min(.78*z,151.);
   vec3 drift=low*vec3(.0035,.011,.0031)+vec3(-.009*speed,.37,.003*speed);
   vec2 hazeNoise=textureLod(vapor,drift,0.).rg;
   float wisps=mix(hazeNoise.x,textureLod(vapor,drift*3.13+hazeNoise.y*.057,0.).g,.327);
   float beam=exp(-4.1*abs(view.x-source.x-.029))*exp(-.025*abs(point.y-12.));
   vec3 ash=mix(vec3(.161,.224,.306),vec3(1.,.469,.17),beam);
   color+=ash*smoothstep(.293,.792,wisps)*(.037+.141*beam)*smoothstep(60.,261.,z);
   frag=vec4(color,1.);
 }`,'Windows along the water')
 const beaconVerts=[]
 for(let i=0;i<dotCity.length;i+=6){
   for(let k of [0,1,2,2,1,3])beaconVerts.push(...dotCity.slice(i,i+6),k%2?1:-1,k>1?1:-1)
 }
 const beaconSet=mesh(beaconVerts,[3,3,2])
 const airLights=program(common+`
  layout(location=0)in vec3 p;
  layout(location=1)in vec3 params;
  layout(location=2)in vec2 offset;
  out vec2 uv;out vec4 c;
  void main(){
    vec4 clip=projectWorld(tide(p));
    float z=max(.001,clip.w);
    float size=max(params.x,2.8*z/res.y);
    clip.xy+=offset*size/vec2(zoom*ar,zoom);
    gl_Position=clip;
    uv=offset;
    float on=smoothstep(-.13,.13,sin(seconds*4.8+params.y*5.03));
    vec3 lightColor=mix(vec3(1.,.411,.109),vec3(1.,.857,.57),params.y);
    lightColor=mix(lightColor,vec3(.514,.792,1.),smoothstep(.727,.815,params.y));
    if(params.z>.5)lightColor=vec3(1.,.035,.012)*on;
    float haze=.472+.079*sin(.217*p.x+seconds*1.34)+.614*params.y;
    c=vec4(lightColor,haze*(.76+.823*smoothstep(.52,.976,fract(params.y*3.741))));
  }`,`
  in vec2 uv;in vec4 c;out vec4 frag;
  void main(){
    float f=length(uv);
    frag=vec4(c.rgb*c.a*(1.433*exp(-14.*f)+.23*exp(-4.4*f)),0.);
  }`,'Lights on the shore')
 function drawSkyline(u){
   shore(u,{vapor:maps.vapor});coast()
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
   airLights(u);beaconSet()
   gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);gl.depthMask(true)
 }

 const river=program(quadShader,stellarField+common+`
  uniform sampler2D quay,shoreDepth;
  uniform float critical,turn,power;
  uniform vec3 east,north;
  uniform vec3 openEye,openRay,openRight,openUp;
  uniform float shutterTime;
  in vec2 uv;
  out vec4 frag;
  const mat2 crossing=mat2(.990341747,-.138647845,.138647845,.990341747);
  const vec3 gold=vec3(1.,.537,.192),cream=vec3(1.,.858,.627);
  // A packet carries height as well as slope. k is angular wavenumber.
  // Integrate the footprint along its direction before adding up slopes,
  // especially important for foreshortened crests at the far shore.
  vec3 wave(vec2 p,vec2 way,float k,float steep,float clock,float phase,vec2 dx,vec2 dy,vec2 travel){
    vec2 dir=normalize(way);
    float omega=sqrt(k*(9.81+.000073*k*k));
    vec3 fd=k*vec3(dot(dir,dx),dot(dir,dy),dot(dir,travel));
    fd.z-=omega*shutterTime;
    float x=k*dot(dir,p)-clock*omega+phase;
    float w=steep*exp(-.043*dot(fd,fd));
    float s=sin(x);
    return vec3(dir*w*cos(x)*(1.+.441*s),w*(s+.22*s*s-.11)/k);
  }
  vec2 grain(vec2 p,vec2 k,float t,float footprint){
    float lod=max(0.,log2(max(.001,58.*footprint*max(k.x,k.y))));
    return textureLod(vapor,vec3(p*k,t),lod).rg-.5;
  }
  vec2 aimMirror(vec3 dir){
    vec2 p=vec2(dot(dir,mirrorRt)/ar,dot(dir,mirrorUp));
    return .5+.5*p/(mirrorZoom*max(.01,dot(dir,mirrorFw)));
  }
  // A ray leaving the surface only accumulates offset over the *remaining*
  // distance to the reflected object. The foot of a pier thus stays attached.
  float travel(vec2 p,float waterZ){
    float d=textureLod(shoreDepth,clamp(p,.001,.999),0.).r;
    return sat1(1.-waterZ*max(.0,1.0000095-d)/.245);
  }
  vec3 glimmer(vec2 p,float lod){
    vec3 c=textureLod(quay,clamp(p,.002,.998),lod).rgb;
    return c*c*(1.+.684*smoothstep(.37,.94,c));
  }
  vec3 bay(vec3 incident,vec3 outgoing,float range,float rough,float nearStone,float pixel){
    vec2 baseAddress=aimMirror(incident);
    vec2 end=aimMirror(vec3(outgoing.x,-outgoing.y,outgoing.z));
    float clipping=smoothstep(.0,.043,min(min(end.x,end.y),min(1.-end.x,1.-end.y)));
    float z=range*dot(incident,mirrorFw);
    float base=travel(baseAddress,z);
    float farSide=travel(end,z);
    float depart=base+max(.0,farSide-base)*.32;
    depart*=1.-.79*nearStone;
    vec2 address=mix(baseAddress,end,depart*clipping);
    vec2 pixelSize=vec2(1./ar,1.)/(2.*mirrorZoom);
    vec2 lobe=vec2(.0016+.029*outgoing.y,.034)*pixelSize*rough*(.14+.86*depart);
    float lod=clamp(.221+.906*pixel+.247*rough,.27,1.4);
    // The cone is long in elevation, narrow in azimuth at a grazing angle.
    // Resolve lamp streaks as separate broken colours, not one amber blur.
    vec3 light=glimmer(address,lod)*.274;
    light+=glimmer(address+lobe*vec2(.173,-.27),lod)*.152;
    light+=glimmer(address+lobe*vec2(-.254,.314),lod)*.144;
    light+=glimmer(address+lobe*vec2(-.693,-.62),lod+.26)*.106;
    light+=glimmer(address+lobe*vec2(.711,.663),lod+.26)*.104;
    light+=glimmer(address+lobe*vec2(.404,-1.162),lod+.57)*.067;
    light+=glimmer(address+lobe*vec2(-.574,1.113),lod+.57)*.073;
    light+=glimmer(address+lobe*vec2(-.213,-1.871),lod+.95)*.039;
    light+=glimmer(address+lobe*vec2(.33,1.902),lod+.95)*.041;
    return sqrt(light);
  }
  // Unresolved, very bright sources. The projection in the main mirror
  // supplies their actual shape. The tails below recover the energy lost
  // when those small highlights clip in the eight-bit reflection buffer.
  float pool(vec3 offset,vec3 ray,float rough,float size){
    float r=max(.5,length(offset));
    vec3 l=offset/r;
    vec2 plane=normalize(ray.xz);
    float lat=dot(l.xz,vec2(-plane.y,plane.x));
    float sx=.0031+(.217+rough*.723)*.055*max(l.y,.061)+size/r;
    float sy=.024+.041*rough+size/r;
    float d=sqr(lat/sx)+sqr((ray.y-l.y)/sy);
    float visible=smoothstep(.32,.904,dot(plane,l.xz));
    return visible*(exp(-.62*d)+.163*exp(-.126*d));
  }
  // Tiny dock bulbs are nearly subpixel in the mirror. Reintegrate the
  // strongest ones from the same world positions as the visible lights.
  const vec4 quayLight[${quayLamps.length}]=vec4[${quayLamps.length}](
    ${quayLamps.map(lamp=>'vec4('+lamp.map(x=>x.toFixed(4)).join(',')+')').join(',\n    ')});
  vec3 dockGlow(vec3 p,vec3 ray,float rough){
    vec3 c=vec3(0.);
    for(int i=0;i<${quayLamps.length};i++){
      vec4 bulb=quayLight[i];
      vec3 l=bulb.xyz-p;
      vec3 tint=mix(vec3(1.,.544,.196),vec3(.537,.796,1.),smoothstep(.72,.81,bulb.w));
      c+=tint*pool(l,ray,.613*rough,.183)*smoothstep(.017,.056,bulb.y/max(1.,length(l)));
    }
    return c*(1.-smoothstep(196.79,197.373,seconds));
  }
  vec3 lamps(vec3 p,vec3 ray,float rough){
    vec3 glint=vec3(0.);
    if(p.z>1.){
      float steer=ray.x/max(.1,-ray.z);
      float marker=floor((p.x+(p.z-7.477)*steer+78.)/96.)*96.-30.;
      float deck=floor((p.x+(p.z-3.771)*steer+42.)/48.)*48.-18.;
      float nose=19.1853*(seconds-195.24);
      float red=pool(vec3(marker,6.361,7.477)-p,ray,rough,.199);
      glint+=vec3(.351,.069,.038)*red;
      glint+=gold*pool(vec3(deck,14.786,3.771)-p,ray,rough,.263)*.423;
      glint+=cream*pool(vec3(deck+1.11,20.653,3.84)-p,ray,rough,.283)*.373;
      float head=pool(vec3(nose+.114,18.596,1.128)-p,ray,rough,.346);
      glint+=cream*head*smoothstep(-.13,.171,-ray.x)*.711;
      // Reflections of compartment lights drift with the actual carriages.
      float line=p.x+(p.z-1.49)*steer;
      float coach=(nose-line)/19.323;
      float panelAt=fract(coach);
      float light=smoothstep(.084,.162,panelAt)*(1.-smoothstep(.814,.915,panelAt));
      float panel=.58+.42*smoothstep(.061,.273,abs(fract(6.*panelAt)-.5));
      float train=smoothstep(.04,.14,coach)*(1.-smoothstep(7.72,7.93,coach));
      float reflection=pool(vec3(line,19.584,1.49)-p,ray,rough,.43);
      glint+=vec3(1.,.727,.381)*reflection*train*panel*light*.183;
    }
    return glint*(1.-smoothstep(.061,.461,gravity));
  }
  float facets(vec3 light,vec3 v,vec3 n,float w){
    vec3 halfWay=normalize(normalize(light)-v);
    vec3 d=halfWay-n;
    return exp(-.5*dot(d,d)/(w*w));
  }
  // The light comes from an asymmetric folded ring. Its centre is black.
  // Trace the lower arc and approaching lip through unresolved capillaries
  // as well as the sharper, directly reflected image of the sky.
  vec3 limbColor(vec3 v,vec3 n,vec3 ray,float rough,float cover){
    vec2 rb=vec2(dot(ray,east),dot(ray,north))/(critical*max(.123,dot(ray,source)));
    vec2 disc=twirl(-turn)*rb;
    float edge=length(disc);
    float brightSide=smoothstep(-.871,1.141,disc.x);
    float rim=exp(-11.27*abs(edge-1.09))*(.271+.729*brightSide);
    float blade=exp(-10.*abs(disc.y)-.67*abs(disc.x-1.12));
    float width=.028+.024*rough;
    vec3 bottom=source+critical*(.192*east-1.37*north);
    vec3 lip=source+1.08*critical*(east*cos(turn)+north*sin(turn));
    float lower=facets(bottom,v,n,width);
    float right=facets(lip,v,n,width*.886);
    float halo=facets(bottom,v,n,.111);
    vec3 c=gold*(.213*lower+.051*halo)+cream*(.274*right+.144*rim+.162*blade);
    return c*cover*power;
  }
  void main(){
    vec2 q=(uv-.5)*vec2(ar,1.)*2.*zoom;
    vec3 cameraRay=fw+q.x*rt+q.y*up;
    vec3 v=normalize(cameraRay);
    if(v.y>-.001)discard;
    float range=eye.y/-v.y;
    if(range*dot(fw,v)>11011.)discard;
    vec2 p=eye.xz+v.xz*range;
    float px=2.*zoom*range/(length(cameraRay)*res.y);
    vec2 dx=px*(rt.xz-v.xz*(rt.y/v.y)),dy=px*(up.xz-v.xz*(up.y/v.y));
    // Include the swept footprint of the same image sample while the camera
    // shutter is open. Only high-frequency motion along the wave is lost.
    vec3 before=openRay+openRight*q.x+openUp*q.y;
    vec2 previous=openEye.xz-before.xz*(openEye.y/min(-.001,before.y));
    vec2 travel=p-previous-vec2(.167,.891)*shutterTime;
    float motion=length(travel);
    travel*=min(1.,2./max(motion,.001));
    float foot=clamp(sqrt(px*length(dy)+sqr(min(.371,.238*motion))),.003,121.);
    float age=seconds-194.;
    vec2 drift=p-vec2(.167,.891)*age;
    vec2 weather=grain(drift,vec2(.00351,.00611),.71+age*.016,foot);
    vec2 gust=grain(drift,vec2(.0143,.01961),.216-age*.027,foot);
    float wind=clamp(.91+.758*weather.x+.711*gust.y,.4,1.49);
    vec2 bend=weather*.49+gust*.137;
    // Cross seas and remnants of a river wake: varying frequencies travel
    // at their own speeds, but the water shared by each packet moves too.
    vec2 field=drift+bend;
    vec3 sea=wave(field,vec2(-.31,.92),.592,.016,age,2.15+weather.x,dx,dy,travel);
    sea+=wave(field,vec2(.611,.71),1.273,.019,age,.611+3.3*weather.y,dx,dy,travel);
    sea+=wave(field,vec2(.047,.914),2.466,.029,age,2.83+4.1*gust.x,dx,dy,travel);
    sea+=wave(field,vec2(-.671,.51),3.753,.017,age,1.2+gust.y*2.94,dx,dy,travel);
    sea+=wave(field,vec2(.417,.716),5.793,.027,age,.3+gust.x*4.36,dx,dy,travel);
    sea+=wave(field,vec2(-.359,.977),9.822,.019,age,5.9+5.71*gust.y,dx,dy,travel);
    sea+=wave(field,vec2(-.781,-.683),14.527,.023,age,4.1+3.3*gust.x,dx,dy,travel);
    sea+=wave(field,vec2(-.03,.721),22.641,.017,age,3.8+5.21*gust.y,dx,dy,travel);
    sea*=wind;
    float top=sea.z*smoothstep(.031,.14,-v.y);
    range=(eye.y-top)/-v.y;
    p=eye.xz+v.xz*range;
    vec2 support=crossing*p;
    float station=mod(support.x+78.,96.)-48.;
    vec2 wall=abs(vec2(station,support.y))-vec2(3.31,8.081);
    float dock=length(max(wall,vec2(0.)));
    float anchor=exp(-.841*dock);
    float after=max(0.,support.y-3.);
    float slide=station-.039*after+.181*gust.x*sqrt(after);
    vec2 chop=grain(p+gust*.31-vec2(.217,.941)*age,vec2(.052,.096),.81+.074*age,foot);
    float curl=.27*sin(.792*support.y-1.695*age+.141*station)+chop.g*1.31;
    float gap=abs(slide)-3.41-.21*after+curl;
    float tail=smoothstep(-4.,7.,support.y)*exp(-.045*after);
    float wake=tail*exp(-abs(gap)/(1.414+.036*after));
    float peel=exp(-dock*.438);
    float turbulence=clamp(.68*peel+wake,.0,1.);
    vec2 capillary=grain(drift+chop*.067,vec2(.147,.316),.237+age*.193,foot);
    vec2 roughSea=grain(drift-chop*.083,vec2(.614,1.03),.44-.16*age,foot);
    float unresolved=smoothstep(.021,.876,foot);
    float steepness=wind+.54*turbulence+.41*gravity;
    float rough=.48+.61*unresolved+.39*turbulence+.253*wind;
    vec2 slope=sea.xy+(.123*chop+.136*capillary+.103*roughSea)*steepness;
    slope+=vec2(sign(slide),-.21)*.062*wake*sin(gap*4.851+age*.861+5.*chop.r);
    slope+=turbulence*vec2(chop.y,-chop.x)*.117;
    slope.y*=1.+.967*gravity;
    vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
    float cosI=dot(n,-v);
    float visibility=smoothstep(-.015,.048,cosI);
    vec3 ray=reflect(v,n);
    ray.y=.5*(ray.y+sqrt(ray.y*ray.y+.00037));
    ray=normalize(ray);
    vec3 reflected=bay(v,ray,range,rough,anchor,unresolved);
    vec2 crossingRay=crossing*ray.xz;
    vec3 localRay=vec3(crossingRay.x,ray.y,crossingRay.y);
    vec3 local=vec3(support.x,top,support.y);
    float deckDistance=max(.0,support.y/max(.11,-localRay.z));
    float height=top+deckDistance*localRay.y;
    float sector=abs(mod(station+deckDistance*localRay.x+48.,96.)-48.);
    float blocked=(1.-smoothstep(1.93,4.98,sector))*(1.-smoothstep(9.,17.,height));
    float shade=smoothstep(11.,16.,height)*(1.-smoothstep(16.,21.5,height));
    float openSky=1.-.894*max(blocked,shade)*smoothstep(.0,7.1,support.y);
    float fresnel=sqrt(.021+.979*pow(1.-sat1(cosI),5.));
    vec3 deep=vec3(.009,.035,.068)*(.84+.453*wind)+vec3(.019,.04,.059)*(.52+.46*chop.y);
    float distant=1.-smoothstep(.016,.061,-v.y);
    float fill=mix(visibility,.419+.581*visibility,distant);
    vec3 color=deep+reflected*mix(.132,.862,fill)*(.281+.711*fresnel);
    float shadow=exp(-.066*abs(support.y+.59));
    color*=1.-.183*shadow-.664*anchor;
    float flicker=clamp(.95+.77*chop.g+.919*capillary.x+.477*roughSea.r,.37,1.617);
    color+=limbColor(v,n,ray,rough,openSky)*visibility*flicker*(1.-.911*anchor);
    color+=lamps(local,localRay,rough)*visibility*(.54+.386*fresnel)*flicker;
    if(ray.y<.32&&seconds<197.373){
      vec3 wharf=dockGlow(vec3(p.x,top,p.y),ray,rough);
      color+=wharf*.169*flicker*fill*(1.-smoothstep(.136,.32,ray.y))*(1.-.98*anchor);
    }
    // Foam sticks to the wet cutwater and breaks away in two thin,
    // incomplete seams. No expanding circles around the piers.
    float ragged=.61*chop.r+.352*roughSea.g+.48*capillary.x;
    float line=abs(dock-.269-.31*curl-.34*ragged);
    float crest=exp(-4.8*line)*smoothstep(-.018,.231,ragged+.069);
    float trail=tail*exp(-abs(gap)*1.646)*smoothstep(.038,.29,ragged);
    vec3 foam=mix(vec3(.316,.461,.557),vec3(.721,.624,.462),.57*openSky);
    float spray=crest*.91+.432*trail+.341*turbulence*smoothstep(.11,.36,ragged);
    color+=foam*spray*(.74+.48*chop.g);
    // The low mist follows the broad channels of the current. Light on
    // the horizon carries into the distant river as the shore dissolves.
    float low=1.-exp(-.000719*range);
    float beam=exp(-6.57*abs(source.x-v.x-.034));
    vec3 haze=mix(vec3(.144,.158,.186),vec3(.548,.276,.131),beam);
    color=mix(color,haze,low*(.849+.316*weather.y));
    color+=gold*beam*smoothstep(71.,379.,range)*(.026+.346*smoothstep(197.,198.27,seconds))*(.74+.471*gust.r);
    gl_FragDepth=clamp(1.0000095-.245/(range*dot(fw,v)),.0,1.);
    frag=vec4(color,1.);
  }`,'East River')
 // Detach the real illuminated surfaces in depth order. Reproject a fixed
 // world-space sample of our geometry at release so the sparks follow each
 // source across camera frames, including the small lights on a moving car.
 const dissolution=common+`
 float lapse(vec3 p){
   float z=clamp((-p.z+14.)/238.,.0,1.);
   float water=1.-smoothstep(.34,1.47,abs(p.y));
   float farSide=smoothstep(64.,376.,-p.z);
   float slope=abs(p.x)/max(60.,95.-p.z);
   float variation=.093*sin(p.x*.121+p.z*.014)+.052*cos(.574*p.x-.24*p.y);
   float distanceWave=clamp(.51*slope,.0,.448)+.086*cos(18.*slope);
   float hours=197.598+distanceWave+.84*water-.547*farSide;
   hours+=variation-.159*smoothstep(13.,102.,p.y);
   return min(198.76,hours);
 }
 vec3 positionAt(vec2 tex,float z,vec3 e,vec3 start,vec3 right,vec3 vertical,float lens){
   vec2 ndc=(tex-.5)*vec2(ar,1.)*(2.*lens);
   return e+(start+right*ndc.x+vertical*ndc.y)*z;
 }
 float rawZ(float d){return .245/max(.00001,1.0000095-d);}
 `
 const release=program(quadShader,stellarField+dissolution+`
 uniform sampler2D back,front,zMap;
 in vec2 uv;
 out vec4 frag;
 void main(){
    vec3 sky=texture(back,uv).rgb;
    vec3 old=texture(front,uv).rgb;
    float z=rawZ(texture(zMap,uv).r);
    if(z>10511.){
       float strength=1.-smoothstep(197.,198.74,seconds);
       frag=vec4(sky*(1.-texture(front,uv).a*strength)+old*strength,1.);
       return;
    }
    vec3 p=positionAt(uv,z,eye,fw,rt,up,zoom);
    float dist=lapse(p);
    vec3 root=p*.0236;
    float grain=clouds3(root*.75)+.42*clouds3(root*5.137)+.18*clouds3(root*22.);
    float phase=seconds-dist-.47*(grain-.786);
    float take=smoothstep(-.267,.493,phase);
    float pulse=exp(-15.*abs(phase-.081));
    vec3 c=mix(old,sky,take);
    c+=vec3(1.,.669,.34)*(.021+old*.721)*pulse;
    c+=vec3(1.,.621,.183)*pulse*.091*grain;
    frag=vec4(c,1.);
 }`,'A light in every window')
 const starsAway=program(dissolution+`
 uniform sampler2D front,zMap;
 uniform vec3 firstEye,firstFw,firstRt,firstUp;
 uniform vec2 grid;
 uniform float firstZoom,critical;
 out vec3 color;
 out vec2 corner;
 out float fade;
 float randomCell(vec2 p){
   vec3 x=fract(vec3(p.xyx)*vec3(.17331,.1097,.1131));
   x+=dot(x,x.yzx+19.118);
   return fract((x.x+x.y)*x.z);
 }
 vec3 flying(vec3 p,float d,float seed,float f,float k,float speed){
   vec3 b=eye+source*d/max(.253,dot(fw,source));
   vec3 dp=p-b;
   float s=abs(dp.x/d);
   float burst=sin(f*3.14159265);
   float h=sin(f*2.4+seed*6.21);
   float offset=.3*dp.x+dp.z*.178;
   float wing=dp.x/max(12.,d);
   float lane=.55+.45*sin(offset*.29);
   float turn=f*f*(.481+3.01*f+1.27*seed+1.7*lane);
   float reach=(1.-f)*(.998+.002*k);
   reach*=1.-.259*smoothstep(.1,.8,f);
   vec3 path=dp;
   float phase=.271*dp.x/d+.514*dp.z/d+.06*offset;
   path+=up*(burst*d)*(.078+.296*seed+.051*sin(.09*offset+1.037*f)+.019*sin(phase*25.483+6.2*f));
   path+=rt*(burst*d)*(.047*h+.146*(lane-.5)+.044*sin(phase+.27)+.023*k);
   path+=source*d*(burst*(.31*(speed-.5)+.216*cos(phase)));
   path.xy=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*path.xy;
   float angle=turn+wing*1.78+lane;
   vec3 around=(rt*cos(angle)+up*sin(angle))*d*critical*(.83+.24*k);
   return b+path*reach+around*(.93*f*f)+source*f*f*d*.36;
 }
 void main(){
   float id=float(gl_InstanceID);
   float w=grid.x;
   vec2 cell=vec2(mod(id,w),floor(id/w));
   float seed=randomCell(cell);
   float a=randomCell(cell+67.98);
   float v=randomCell(cell+9.713);
   vec2 tex=(cell+.5+.926*(vec2(seed,a)-.5))/grid;
   float z=rawZ(textureLod(zMap,tex,.0).r);
   float j=randomCell(cell-9.548);
   if(z>2811.||tex.y>.84){
    gl_Position=vec4(2.,2.,2.,1.);return;
   }
   vec3 point=positionAt(tex,z,firstEye,firstFw,firstRt,firstUp,firstZoom);
   float pass=lapse(point)-(v-.27)*.417;
   float duration=1.49+.26*sin(.137*point.x)+.487*j;
   float f=clamp((seconds-pass)/duration,.0,1.);
   if(f<=0.||f>=1.){
     gl_Position=vec4(2.,2.,2.,1.);return;
   }
   float disc=sin(f*3.14159265);
   float q=min(1.,1.16*f);
   q=q*q*(3.-2.*q);
   float flight=.194*f+.806*q;
   vec3 ember=textureLod(front,tex,0.).rgb;
   float power=clamp(dot(ember,vec3(.43,.57,.121)),.0,1.);
   float start=dot(point-eye,fw);
   float cluster=sin(point.x*.274+point.z*.129)*.5+.5;
   float family=mix(seed,cluster,.56);
   float shutter=(.009+.034*v*v)*(.41+q);
   vec4 at=projectWorld(flying(point,start,family,flight,j,v));
   vec4 was=projectWorld(flying(point,start,family,max(.0,flight-shutter),j,v));
   vec2 ab=(at.xy/at.w-was.xy/was.w)*res*.5;
   float len=length(ab);
   vec2 tangent=len<.001?vec2(.0,1.):ab/len;
   vec2 perp=vec2(tangent.y,-tangent.x);
   corner=vec2(gl_VertexID==1||gl_VertexID==3?1.:-1.,gl_VertexID>=2?1.:-1.);
   float width=.37+pow(a,8.)*.752+power*.896;
   width*=mix(.72,1.27,clamp(res.y/1500.,.0,1.));
   float trailing=min(len,zoom>.65?47.:69.);
   vec2 offset=perp*corner.x*width+tangent*(corner.y*width+min(.0,corner.y)*trailing);
   at.xy+=offset*2.*at.w/res;
   gl_Position=at;
   color=mix(vec3(.942,.446,.132),vec3(1.,.917,.761),v);
   color=mix(color,vec3(.216,.589,1.),.783*step(.937,j));
   color+=ember*.487;
   float brilliance=(.096+.701*power+pow(a,8.)*.28);
   fade=brilliance*(.418+.438*seed)*smoothstep(.0,.122,f)*(1.-smoothstep(.471,.91,f));
   fade*=1.-smoothstep(199.37,200.221,seconds);
   fade*=mix(1.,.26,smoothstep(3.,68.,trailing))*(1.-.69*smoothstep(.33,.743,flight));
 }`,`
 in vec2 corner;
 in vec3 color;
 in float fade;
 out vec4 frag;
 void main(){
   float weight=(1.-abs(corner.x)*.879)*(1.-abs(corner.y)*.891);
   frag=vec4(color*weight*fade,.0);
 }`,'Untethered')

 function settings(t,ar){
    let phone=sm(1.1,.68,ar)
    // seconds, eye XYZ, pitch, yaw, angular radius, cos(i), roll, disc PA,
    // apparent azimuth and altitude of the source, lens, flux.
    let [_,x,y,z,pitch,yaw,size,inc,roll,turn,dx,dy,zf,sun]=trackingSpline([
     [183.8,-12,91,497,.946,-.156,.005,1.,.0,.0,-.156,.946,.465,.12],
     [184.52,-9,83,485,.934,-.148,.024,.999,.0,.038,-.148,.934,.466,.496],
     [185.42,-6.4,77,459,.912,-.142,.104,.988,.0,.17,-.142,.912,.464,.95],
     [186.78,-3,71,427,.89,-.119,.157,.982,.0,.43,-.119,.89,.459,1.14],
     [188.48,-1,64,396,.862,-.117,.192,.907,.002,.743,-.12,.869,.453,1.381],
     [189.43,1,58,368,.842,-.093,.203,.616,-.026,.491,-.102,.841,.437,1.84],
     [190.88,3,51,337,.764,-.072,.198,.191,-.052,.052,-.12,.772,.414,1.56],
     [191.91,4.4,44,308,.677,-.077,.179,.104,-.038,-.073,-.139,.678,.409,1.649],
     [193.4,10,32,267,.35,-.055,.148,.131,-.01,-.046,-.099,.464,.405,1.701],
     [194.61,16,16,193,.228,-.042,.128,.147,.001,.029,-.074,.382,.397,1.452],
     [195.67,21,9,117,.237,-.021,.114,.105,.014,.037,-.072,.358,.398,1.573],
     [196.828,23,6,87,.29,-.018,.129,.081,.003,.014,-.069,.379,.397,2.23],
     [197.629,23.87,5.2,74,.304,-.02,.144,.098,-.015,-.074,-.063,.39,.401,1.82],
     [198.317,22.65,5,61,.329,-.024,.198,.171,-.047,-.163,-.057,.391,.409,2.16],
     [199.312,21.46,12,34,.363,-.028,.322,.273,-.171,-.389,-.042,.397,.406,2.41],
     [199.876,21.1,18.4,26,.39,-.031,.486,.416,-.273,-.435,-.033,.404,.403,2.78],
     [200.271,21,34.8,11,.397,-.029,.994,.777,-.632,-.796,-.029,.399,.411,2.86],
     [200.49,21,44,5,.399,-.028,2.61,.932,-.85,-1.,-.028,.399,.452,2.18]
    ],t)
    let entry=sm(191.74,194.71,t)*(1.-sm(198,199.92,t))
    let zoom=zf*mix(1,mix(1.73,1.847,entry),phone)
    pitch+=.012*entry*phone
    dy+=.064*entry*phone
    size*=1.+.103*phone*entry
    let unit=(a,b)=>[sin(a)*cos(b),sin(b),-cos(a)*cos(b)]
    let fw=unit(yaw,pitch),source=unit(dx,dy),eye=[x,y,z]
    let rt=norm(cross(fw,[0,1,0])),up=cross(rt,fw)
    rt=add(mul(rt,cos(roll)),mul(up,sin(roll)))
    up=cross(rt,fw)
    let east=norm(cross(source,[0,1,0])),north=cross(east,source)
    let seconds=t,gravity=sm(196.777,200.18,t),critical=size
    let overlap=1-sm(185.21,188.949,t),cloudCover=sm(190.32,193.58,t)*(1-sm(198.4,199.964,t))
    let drift=(t-183.98)*2.042+.233*max(0,t-196.186)**3
    let shimmer=.5+.32*sin(1.63*t)+.113*cos(t*4.93)
    // A low, independent lens for the river. The moving camera looks upward,
    // cutting the reflection of the entire accretion disc off its lower edge.
    // Leave the gravitational field in the real camera frame in both passes.
    let mirrorFw=unit(yaw,mix(-.359,-.472,phone)),mirrorRt=norm(cross(mirrorFw,[0,1,0]))
    let mirrorUp=cross(mirrorRt,mirrorFw),mirrorZoom=mix(.507,.944,phone)
    return {eye,rt,up,fw,source,east,north,mirrorFw,mirrorRt,mirrorUp,mirrorZoom,zoom,ar,gravity,isMirror:0,seconds,res:[W,H],
       critical,incline:inc,turn,overlap,cloudCover,drift,shimmer,power:sun}
 }

 function focus(previous,k=1,depth=true){
   let w=round(W*k),h=round(H*k)
   if(!previous||previous.width!==w||previous.height!==h){
    if(previous)previous.free()
    previous=fb(w,h,depth);previous.width=w;previous.height=h
   }
   return previous
 }
 return (local,ar,g)=>{
  let t=g.when
  if(t>=200.375){
    g.brightness=0;return
  }
  const main=scene
  let u=settings(t,ar)
  if(u.overlap>0){
   if(!shots.parallel)shots.parallel=buildShot('parallel')
   cityFilm=focus(cityFilm,1,false)
   scene=cityFilm
   shots.parallel(t-170,ar,{...g})
   scene=main
  }
  function start(v,draw=true){
    gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);gl.depthMask(true)
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    if(draw){
      plasma(v,{past:cityFilm?.t||maps.metal,cloudbank:maps.storm,orbitTable:chart,vapor:maps.vapor,orbit:maps.orbit});full()
    }
  }
  function coastView(v,water){
    gl.enable(gl.DEPTH_TEST)
    if(water){
      const shutterTime=1/78,open=settings(v.seconds-shutterTime,v.ar)
      const openRight=mul(open.rt,open.zoom/v.zoom),openUp=mul(open.up,open.zoom/v.zoom)
      river({...v,shutterTime,openEye:open.eye,openRay:open.fw,openRight,openUp},
            {quay:mirror.t,shoreDepth:mirror.d,vapor:maps.vapor});full()
    }
    drawSkyline(v)
    if(bridge)bridge(v)
    gl.disable(gl.DEPTH_TEST)
  }
  function waterfront(v){
    const water=v.fw[1]/v.up[1]<v.zoom*1.32
    if(water){
      mirror=focus(mirror,.708)
      mirror.bind()
      const flipped={...v,zoom:v.mirrorZoom,isMirror:1}
      start(flipped);coastView(flipped,false)
      gl.bindTexture(gl.TEXTURE_2D,mirror.t)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    }
    return water
  }
  if(t<191.154){main.bind();start(u)}
  else if(t<196.28){
    let water=waterfront(u)
    main.bind();start(u);coastView(u,water)
  }else{
    let first=settings(197.39,ar)
    if(!emulsion||emulsion.width!==W||emulsion.height!==H){
      let water=waterfront(first)
      emulsion=focus(emulsion)
      emulsion.bind();start(first,false);coastView(first,water)
    }
    if(t<199.45){
      let water=waterfront(u)
      cinema=focus(cinema);cinema.bind()
      start(u,false);coastView(u,water)
      aftermath=focus(aftermath,1,false);aftermath.bind()
      start(u)
      main.bind()
      release(u,{back:aftermath.t,front:cinema.t,zMap:cinema.d,vapor:maps.vapor});full()
    }else{main.bind();start(u)}
    if(t>=196.51&&t<200.229){
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)
      let grid=ar<1?[418,743]:[817,389]
      starsAway({...u,firstEye:first.eye,firstFw:first.fw,firstUp:first.up,firstRt:first.rt,firstZoom:first.zoom,grid},
        {front:emulsion.t,zMap:emulsion.d})
      gl.bindVertexArray(null);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,grid[0]*grid[1])
      gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO);gl.depthMask(true)
    }
  }
  g.halation=mix(.421,.371,sm(184.6,188.41,t))
  g.edge=mix(.598,.384,sm(184.5,188.,t))
  g.exposure=mix(1.087,1.039,sm(184.5,187.5,t))
  g.brightness=1-sm(200.19,200.367,t)
 }
}
