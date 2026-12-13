// The pattern on the die is a memory of the same goodbye, sampled directly
// over the clothing and glove meshes of the passenger inside the clock.
function makeMemory(camera){
 const data=waveModel,[n,entries]=new Uint32Array(data,0,2)
 const v=new DataView(data,8,n*16),idx=new Uint32Array(data,8+n*16,entries)
 function point(i){
   let start=i*16
   return [v.getInt16(start,true)*.0001,v.getInt16(start+2,true)*.0001,v.getInt16(start+4,true)*.0001]
 }
 function normal(i){
   let start=i*16+6
   return [v.getInt16(start,true)/32760,v.getInt16(start+2,true)/32760,v.getInt16(start+4,true)/32760]
 }
 const types=new Map([
  [0x182038,1],[0x21334a,1],[0x2d3442,1],
  [0x251414,2],[0x562813,2],[0x1a0d09,2],
  [0x633432,3],[0x936337,3],
  [0x805243,4],[0x6d382a,4],[0xd4bd9d,4],
  [0xac201d,5],[0x631f1a,6],
  [0xba1911,7],[0xe22c0f,7],[0xf33313,7],[0xffcf4a,8]])
 const seeds=[],geometry=[],random=rng(47219)
 for(let i=0;i<entries;i+=3){
   let ia=idx[i],ib=idx[i+1],ic=idx[i+2]
   let attr=v.getUint32(ia*16+12,false)
   let kind=types.get(attr>>>8)
   if(!kind)continue
   let a=point(ia),b=point(ib),c=point(ic)
   if(kind===3&&(a[0]<.13||a[0]>.648||a[2]>1.17))continue
   for(let [id,p] of [[ia,a],[ib,b],[ic,c]]){
     const nm=normal(id)
     geometry.push(p[0]-.397,p[2],.556-p[1],nm[0],nm[2],-nm[1],kind,.5,.5,.5)
   }
   let area=.5*hypot(...cross(sub(b,a),sub(c,a)))
   let density=kind===8?600000:kind===7?74700:kind===2?9680:kind===4?69300:33100
   let samples=floor(area*density+random())
   if(!samples)continue
   let na=normal(ia),nb=normal(ib),nc=normal(ic)
   for(let j=0;j<samples;j++){
     let r=sqrt(random()),s=random()
     let f=(a,b,c)=>a.map((v,i)=>v*(1-r)+r*(b[i]*(1-s)+c[i]*s))
     let p=f(a,b,c),q=f(na,nb,nc)
     seeds.push(p[0]-.397,p[2],.556-p[1],q[0],q[2],-q[1],kind,random(),random(),random())
   }
 }
 // Six capillaries begin at the six branches of the etched crystal.
 for(let j=0;j<11318;j++)seeds.push(0,0,0,0,1,0,9,random(),random(),random())
 const dots=seeds.length/10
 const vao=gl.createVertexArray();gl.bindVertexArray(vao)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(seeds),gl.STATIC_DRAW)
 for(let i=0;i<3;i++){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,i*12)
 }
 gl.bindVertexArray(null)
 const surface=mesh(geometry,[3,3,4])
 const burn=program(camera+`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec4 info;
 out vec3 lamp;
 uniform float radiance,hidden,substrate;
 flat out float solid;
 void main(){
   float fabric=info.x,seed=info.y,b=info.z,s=info.w;
   vec3 p=position;
   solid=hidden;
   float sleeve=1.-smoothstep(.241,.348,p.x+.397);
   float wrist=sin((T-8.621)*4.416+.182*sin(T*1.38));
   float move=.196*wrist*(.37+.63*wrist*wrist)*smoothstep(8.08,8.92,T);
   float wave=sleeve*smoothstep(.93,1.107,p.y);
   p.xy=vec2(-.197,1.018)+turn(move*wave)*(p.xy-vec2(-.197,1.018));
   float face=float(fabric<2.5||fabric==4.);
   float look=.182*sin(3.122*T+.221)+.09;
   p.xz=mix(p.xz,vec2(.033,.0)+turn(look)*(p.xz-vec2(.033,.0)),face);
   p.xy=mix(p.xy,vec2(.033,1.042)+turn(.096*sin(4.516*T-.32))*(p.xy-vec2(.033,1.042)),face);
   p.x+=.023*sin(3.15*T+.44)*smoothstep(.45,1.21,p.y);
   float phase=7.028+.571*p.y+.571*seed;
   float form=smoothstep(phase,phase+.486,T);
   float reverse=10.558-.047*p.y+.382*b;
   float disperse=smoothstep(reverse,reverse+.748,T);
   if(hidden>.5){form=1.;disperse=0.;}
   float build=form*(1.-disperse);
   float a=.042-.314*smoothstep(8.67,11.2,T);
   p.xz=turn(a)*p.xz;
   vec3 norm=normal;norm.xz=turn(a)*norm.xz;
   p*=.772;
   float below=(1.-smoothstep(.043,.527,p.y))*build;
   if(hidden<.5){
     float leak=below*(.36+s*s*.986);
     p.xz+=leak*vec2(.38*(b-.5),.38*(seed-.5));
     p.y+=leak*.053*sin(4.7*T+51.*seed);
     if(fabric==6.&&position.y>.448)p.y=.071*s;
   }
   p.y=max(p.y,.004);
   vec3 trace=vec3(.87*(seed-.5),.007,.87*(s-.5));
   trace.xz=floor(43.*trace.xz)/43.;
   p=mix(trace,p,form);
   float direction=step(0.,p.x);
   vec3 wires=vec3((direction-.5)*.895,.023,.85*(b-.5));
   p=mix(p,wires,disperse);
   float flux=1.-build;
   p+=vec3(.138*sin(21.*b+T*2.),.097*b,.158*cos(11.*seed-2.877*T))*flux*build*2.;
   float threadLight=0.;
   if(fabric==9.){
      float level=fract(s+(T-7.2)*(.481+seed*.724));
      float branch=floor(6.*seed);
      float knot=fract(seed*6.);
      float radius=.157-.126*sin(2.865*level)+.05*level;
      float angle=branch*1.04719755+.69+.741*level+1.46*sin(1.831*T+branch*4.5+level*3.67)*level;
      float swirl=angle+.17*sin(T*5.43+level*11.17+branch)+.34*knot;
      vec2 delta=vec2(cos(swirl),sin(swirl))*radius;
      vec2 scatter=vec2(b-.5,knot-.5)*(.031+.056*level+.038*sin(T*1.51+branch*2.+15.*level));
      p=vec3(delta.x+scatter.x,.012+.665*level,delta.y+scatter.y);
      threadLight=(.167+.439*pow(sin(18.531*level-9.446*T+branch*3.7)*.5+.5,2.))*(1.-smoothstep(.136,.94,level));
      threadLight*=smoothstep(7.041,7.782,T)*(1.-smoothstep(10.67,11.487,T));
   }
   if(substrate>.5){
     float height=p.y;
     p.y=.01;
     p.xz=p.xz*.781+.167*height*vec2(sin(31.*seed),cos(30.*b));
   }
   p+=vec3(0.,.224*glide+4.17*lift+.011,lead*glide);
   float highlight=abs(dot(norm,normalize(eye-p)));
   float edge=pow(1.-min(highlight,.9999),2.);
   float glow=smoothstep(phase-.011,phase+.324,T)*(1.-smoothstep(reverse+.332,reverse+.754,T));
   float red=float(fabric==5.||fabric==7.);
   vec3 dye=mix(vec3(.216,.418,.683),vec3(1.,.162,.027),red);
   if(fabric==2.)dye=vec3(.79,.433,.17)*.81;
   if(fabric==3.)dye=vec3(.37,.175,.063);
   if(fabric==4.)dye=vec3(.722,.435,.232);
   if(fabric==6.)dye=vec3(.442,.426,.47);
   if(fabric==8.)dye=vec3(1.,.856,.291)*1.86;
   if(fabric==7.)dye*=.54;
   float flicker=.783+.208*cos(6.*T+seed*19.);
   float bright=.31+.421*s*s+.42*edge;
   bright*=.58+.413*max(0.,dot(norm,normalize(vec3(-.51,.816,.428))));
   bright*=1.-.61*below;
   if(fabric==4.)bright*=.89;
   if(fabric==8.)bright*=1.1+.47*sin(6.6*T);
   if(substrate>.5)bright*=.73;
   lamp=glow*mix(dye*bright*flicker,warm*(.056+seed*.18),flux);
   if(fabric==9.)lamp=mix(vec3(.415,.721,1.),vec3(1.,.617,.191),smoothstep(.0,.29,p.y-(.224*glide+4.17*lift)))*threadLight*(.641+b*b);
   lamp*=radiance;
   float size=res.y/zoom*(fabric==9.?.00221:.00199);
   gl_Position=project(p);
   if(hidden>.5){
      float sharp=smoothstep(8.38,8.568,T)*(1.-smoothstep(10.41,10.90,T));
      gl_Position.z+=(.000125+.012*(1.-sharp))*gl_Position.w;
   }
   gl_PointSize=clamp(size*(.64+.91*b)/gl_Position.w,1.28,6.2);
 }`,`
 in vec3 lamp;
 flat in float solid;
 out vec4 frag;
 void main(){
   if(solid>.5){frag=vec4(0.);return;}
   vec2 s=gl_PointCoord*2.-1.;
   float q=dot(s,s);
   if(q>.885||max(lamp.r,lamp.b)<.002)discard;
   frag=vec4(lamp*(.195+.805*exp(-3.838*q)),1.);
 }`,'Remember')
 return (v,detail=false)=>{
   if(v.T<7.005||v.T>11.85)return
   if(detail){
     gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT)
     if(v.T>8.38&&v.T<10.9){
       gl.colorMask(false,false,false,false)
       burn({...v,radiance:1,hidden:1,substrate:0});surface()
       gl.colorMask(true,true,true,true)
     }
   }
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
   gl.depthMask(false)
   gl.bindVertexArray(vao);burn({...v,radiance:detail?.82:.137,hidden:0,substrate:0})
   gl.drawArrays(gl.POINTS,0,dots)
   if(!detail){
     burn({radiance:.024,substrate:1});gl.drawArrays(gl.POINTS,0,dots)
   }
   gl.bindVertexArray(null);gl.depthMask(true);gl.blendFunc(gl.ONE,gl.ZERO);gl.disable(gl.BLEND)
   if(detail)gl.disable(gl.DEPTH_TEST)
 }
}
