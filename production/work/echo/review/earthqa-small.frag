#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;

const float Pi=3.141592654;
const vec3 polarBlue=vec3(.117,.447,1.),embers=vec3(1.,.47,.127);
float sqr(float a){return a*a;}
float sat1(float a){return clamp(a,0.,1.);}
float rand2(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
mat2 twirl(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec2 sphere(vec3 p){
 return vec2(.5+atan(p.x,p.z)/(2.*Pi),.5-asin(clamp(p.y,-.999999,.999999))/Pi);
}
vec2 chord(vec3 ro,vec3 rd,float radius){
 float c=dot(ro,rd);
 float h=radius*radius-dot(cross(ro,rd),cross(ro,rd));
 return h<0.?vec2(-1.):vec2(-c-sqrt(h),-c+sqrt(h));
}
uniform sampler2D orbit;
uniform sampler3D vapor;
float clouds3(vec3 p){return textureLod(vapor,p,0.).r;}
vec3 starfield(vec3 p,float pixel){
 vec3 sky=p;
 sky.xy=twirl(.5233)*sky.xy;sky.yz=twirl(.148)*sky.yz;
 vec2 st=sphere(sky);
 vec3 dust=textureLod(orbit,st,.062).rgb;
 vec3 color=vec3(.006,.009,.017)+dust*1.548;
 float glow=0.;
 for(int i=0;i<3;i++){
   float m=float(i),density=282.+473.*m;
   vec2 cell=st*vec2(2.,1.)*density+17.079*m;
   vec2 tile=floor(cell);
   float z=rand2(tile);
   if(z>.932){
    vec2 offset=fract(cell)-.5+.531*(vec2(rand2(tile+7.51),rand2(tile+4.552))-.5);
    float power=rand2(tile+9.41);
    float blur=clamp(.693*pixel*density,.034,.242);
    float r=length(offset);
    float size=.028+.037*power*power;
    float a=sqrt(blur*blur+size*size);
    float energy=exp(-sqr(r/a))*sqr(size/a)+.0136*exp(-4.*r);
    float op=(z-.932)*18.5*(.084+.867*pow(power,6.))*(1.-.314*m);
    color+=mix(vec3(.513,.729,1.),vec3(1.,.876,.717),rand2(tile+41.964))*energy*op;
   }
 }
 return color;
}

  uniform float t,ar,zoom,alt,tall;
  uniform vec2 res;
  uniform vec3 eye,fw,rt,up,sun,home;
  vec3 primary(vec2 uv){
   vec2 s=(uv*2.-1.)*vec2(ar,1.)*zoom;
   return normalize(fw+rt*s.x+up*s.y);
  }
  vec3 pin(vec2 uv){
    vec2 q=(uv-.5)*vec2(max(ar,1.),max(1./ar,1.));
    float r=length(q);
    return vec3(.005,.009,.019)+vec3(.043,.107,.22)*exp(-10.*r)+vec3(.281,.58,1.)*exp(-68.*r)+vec3(1.,1.,.99)*(1.-smoothstep(.0037,.0077,r));
  }
 
  vec3 place(vec3 p){
    p.xy=twirl(.65*smoothstep(24.,35.,t)+.257*smoothstep(33.,36.57,t))*p.xy;
    return vec3(p.xy,1.+alt-p.z);
  }
  vec3 lens(vec3 p){return vec3(p.x/(ar*zoom),p.y/zoom,p.z);}
  vec2 corner(int index){
    if(index==0||index==3)return vec2(-1.);
    if(index==1)return vec2(1.,-1.);
    if(index==2||index==4)return vec2(1.);
    return vec2(-1.,1.);
  }
 
 uniform sampler2D earth,earthNight,high;
 in vec4 orb;
 in vec4 stage;
 out vec4 frag;
 void main(){
   vec2 xy=(gl_FragCoord.xy/res-.5)*vec2(ar,1.);
   vec3 ray=normalize(vec3(xy*2.*zoom,1.));
   float distanceR=length(cross(ray,orb.xyz))/orb.w;
   if(distanceR>1.695||orb.w<.003)discard;
   float life=smoothstep(-.082,.31,stage.x)*smoothstep(.565,2.86,stage.w);
   float farFog=1.-smoothstep(31.,198.,stage.w);
   float seed=stage.y;
   float burn=exp(-abs(stage.x-.246)*5.11);
   float bright=(1.-smoothstep(.0,.036,orb.w/stage.w));
   float total=life*(.136+.864*farFog);
   float size=orb.w*res.y/(zoom*stage.w);
   float a=clamp(1.32/max(size,.3),.007,.4);
   float ring=exp(-abs(distanceR-.993)*35.);
   float luminous=exp(-abs(distanceR-1.032)*3.49);
   float facing=dot(ray,orb.xyz);
   vec3 n=normalize(ray*(facing-orb.w*sqrt(max(.0,1.-distanceR*distanceR)))-orb.xyz);
   vec3 point=vec3(n.x,n.y,-n.z);
   point.xy=twirl(seed*2.6)*point.xy;
   point.yz=twirl(.54*sin(seed*12.53+t*.13))*point.yz;
   point.xz=twirl(seed*6.283+t*(.148+.936*seed))*point.xz;
   vec2 st=sphere(point);
   float lod=clamp(log2(1942./max(1.,size)),.0,9.);
   float angle=6.2831*(seed+.031*t);
   vec3 star=normalize(vec3(cos(angle),sin(angle),.676*seed-.229));
   float lighting=dot(star,n);
   vec3 terrain=textureLod(earth,st,lod).rgb;
   vec3 city=textureLod(earthNight,st,lod-.13).rgb;
   // Smaller Earths resolve a collapsed version of the same atmospheric
   // layers. Reproject the incoming light in each planet's rotating basis.
   vec2 drift=vec2(.004*t,.0);
   float sky=textureLod(high,st+drift,lod-.26).r;
   float shadow=sky;
   if(size>29.&&distanceR<1.){
     vec3 source=vec3(star.xy,-star.z);
     source.xy=twirl(seed*2.6)*source.xy;
     source.yz=twirl(.54*sin(seed*12.53+t*.13))*source.yz;
     source.xz=twirl(seed*6.283+t*(.148+.936*seed))*source.xz;
     vec3 occluder=normalize(point+source*(.00253/max(.085,lighting)));
     shadow=textureLod(high,sphere(occluder)+drift,lod+.19).r;
   }
   float day=smoothstep(-.094,.148,lighting);
   float facingSun=sqrt(sat1(lighting));
   float face=sat1(-dot(n,ray));
   float sea=smoothstep(.072,.183,terrain.b-terrain.g);
   float bank=smoothstep(.081,.792,sky);
   float diffuse=1.-.643*smoothstep(.149,.771,shadow);
   vec3 albedo=mix(terrain*vec3(.697,.751,.795),vec3(.024,.099,.222)+.134*terrain,sea);
   vec3 ground=albedo*(.27+.823*facingSun)*diffuse;
   vec3 cloud=vec3(.517,.676,.891)*(.439+.443*facingSun)+vec3(.48,.386,.269)*(.361+.613*diffuse);
   vec3 surface=mix(ground,cloud,bank);
   vec3 night=vec3(.015,.029,.061)+.123*albedo+vec3(.044,.092,.164)*bank;
   vec3 world=mix(night,surface,day);
   float cityLight=max(.0,city.r-.035);
   vec3 tone=mix(vec3(.176,.493,.939),vec3(.983,.551,.229),smoothstep(.517,.868,seed));
   vec3 haze=(.047+.247*day)*tone;
   world+=sqr(1.-face)*haze*.72;
   world+=vec3(1.,.68,.326)*cityLight*(1.87-1.74*day)*(1.-.69*bank);
   world+=vec3(1.,.429,.147)*exp(-sqr((lighting+.014)*10.))*(.21*bank+.048);
   float spark=pow(sat1(dot(reflect(ray,n),star)),52.);
   world+=spark*vec3(1.,.863,.678)*.83*sea*diffuse*day*(1.-.831*bank);
   float opacity=1.-smoothstep(1.-a,1.+a,distanceR);
   vec3 limb=(.201+.653*day)*tone*ring;
   vec3 radiance=limb+.12*luminous*tone+burn*vec3(1.,.764,.49)*exp(-distanceR*6.)*(1.-smoothstep(.61,1.52,distanceR));
   float cold=exp(-sqr(.55*orb.z-5.));
   vec3 c=world*opacity+radiance;
   c+=vec3(.204,.482,.731)*bright*.47*opacity;
   float flash=smoothstep(.06,.31,stage.x)*(1.-smoothstep(.29,.651,stage.x));
   float gap=length(vec2(1.)-vec2(distanceR));
   float grazing=pow(max(.0,dot(ray,-n)),.22);
   c+=.28*flash*vec3(.94,.92,.82)*exp(-20.*gap);
   float sweep=smoothstep(28.7,34.36,t);
   vec3 send=vec3(1.,.566,.197)*exp(-abs(stage.x-.23)*3.185);
   c+=send*ring;
   float bokeh=clamp(1.-smoothstep(.0,4.,stage.w),.0,.439);
   c=mix(c,.484*tone*exp(-2.1*distanceR),bokeh);
   c.rg*=vec2(.954,.926);
   c*=1.-.428*sweep;
   frag=vec4(c*total,opacity*min(1.,total*2.1));
 }
 