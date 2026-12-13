function makeOrbit(){
 const frag=$('common').textContent+[
  'in vec2 uv;out vec4 frag;',
  'uniform sampler2D globe,night,weather,luna;',
  'uniform float age,aspect;',
  $('planet').textContent
 ].join('\n')
 let render=program(quadShader,frag,'Orbit')
 let bin=atob(satelliteData),bytes=new Uint8Array(bin.length)
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i)
 let v=new DataView(bytes.buffer),verts=[]
 for(let i=0;i<bytes.length;i+=10){
  for(let j=0;j<6;j+=2)verts.push(v.getInt16(i+j,true)/4096)
  for(let j=6;j<9;j++)verts.push(v.getInt8(i+j)/127)
  verts.push(v.getUint8(i+9))
 }
 let relay=mesh(verts,[3,3,1])
 let orbit=program(
 'layout(location=0)in vec3 pos;layout(location=1)in vec3 N;layout(location=2)in float id;uniform float aspect,age;out vec3 n,p,q;flat out int kind;'+
 'mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}'+
 'void main(){float t=age-11.35;float tall=1.-smoothstep(.6,1.6,aspect);p=pos;n=N;q=pos;kind=int(id);'+
 'mat2 roll=spin(-.41+.19*t-.48*tall),pitch=spin(-.126+.18*t),yaw=spin(.23*t-.43);'+
 'p.xz=yaw*p.xz;n.xz=yaw*n.xz;p.yz=pitch*p.yz;n.yz=pitch*n.yz;p.xy=roll*p.xy;n.xy=roll*n.xy;'+
 'float x=1.61*t-.47*t*t+.181*t*t*t;float depth=6.69+1.79*t*t+1.8*tall;'+
 'p+=vec3(x,-.062-.36*t+.142*t*t,-depth);float z=-p.z;'+
 'gl_Position=vec4(p.xy/(vec2(aspect,1.)*(.51+.16*tall)),z-.06,z);}',
 'in vec3 n,p,q;flat in int kind;out vec4 frag;uniform float age;uniform sampler2D metal;'+
 'void main(){vec3 N=normalize(n),V=normalize(-p);if(dot(N,V)<0.)N=-N;vec3 sun=normalize(vec3(-.84,.32,.71));'+
 'vec3 c[8]=vec3[8](vec3(.94,.53,.084),vec3(.55,.56,.594),vec3(.087,.084,.082),vec3(.83,.866,.795),vec3(.062,.142,.261),vec3(.68,.22,.03),vec3(.88,.619,.13),vec3(.67,.704,.74));'+
 'vec3 a=c[kind];vec3 r=reflect(-V,N);float diff=clamp(dot(sun,N),0.,1.);'+
 'vec3 base=a*(vec3(.067,.113,.171)+vec3(.146,.302,.558)*max(0.,-N.y)+vec3(1.25,1.01,.75)*diff);'+
 'float grain=texture(metal,q.xy*1.6).r;base*=.816+.32*grain;'+
 'if(kind==4){vec2 d=abs(fract(q.xy*vec2(22.,15.))-.5);base+=vec3(.08,.149,.27)*smoothstep(.45,.49,max(d.x,d.y));}'+
 'base+=a*vec3(.42,.621,.728)*exp(-6.*abs(r.y+.41));base+=vec3(1.,.71,.392)*pow(max(0.,dot(r,sun)),kind==0?12.:53.)*2.4;'+
 'base+=vec3(.36,.53,.73)*pow(1.-abs(dot(N,V)),4.);frag=vec4(base,1.);}','Relay')
 return(t,a)=>{
   gl.disable(gl.DEPTH_TEST)
   render({aspect:a,age:t},{globe:maps.globe,night:maps.night,weather:maps.weather,luna:maps.luna})
   full();if(t>5.6&&t<21.99){gl.enable(gl.DEPTH_TEST);orbit({aspect:a,age:t},{metal:maps.metal});relay();gl.disable(gl.DEPTH_TEST)}
 }
}




