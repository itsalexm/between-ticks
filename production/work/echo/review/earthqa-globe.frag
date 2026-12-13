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
 
  uniform sampler2D earth,earthNight,high,geoid,twilight;
  in vec2 uv;
  out vec4 frag;
  const vec3 scatterK=vec3(36.3,85.8,213.);
  const vec3 lunar=vec3(.234,.765,-.600);
  vec2 stormMap(vec3 n){
    vec2 u=sphere(n);
    float drift=.000068*t+.00146*pow(max(.0,t-12.),1.35);
    u.x+=drift*(.13+.164*cos(11.*n.y)+.471*cos(5.52*n.y));
    u+=vec2(.00341,.0016)*sin(n.yx*38.+vec2(t*.19,n.z*21.17+t*.136));
    return u;
  }
  float vapour(vec3 n,float lod){return textureLod(high,stormMap(n),lod).r;}
  vec3 globe(vec3 n,vec3 ray,float lod){
   vec2 atlas=sphere(n);
   vec3 surface=textureLod(earth,atlas,lod).rgb;
   vec3 relief=textureLod(geoid,atlas,max(.0,lod-1.)).rgb;
   vec3 east=normalize(vec3(n.z,0.,-n.x));
   vec3 mountain=normalize(n+5.81*((relief.r-.502)*east+(relief.g-.502)*cross(n,east)));
   float sunSide=dot(sun,n);
   float sky=smoothstep(-.081,.138,sunSide);
   float sea=relief.b,face=sat1(dot(n,-ray)),phase=sat1(dot(lunar,n));
   float sunLight=sat1(.024+.976*dot(mountain,sun));
   float dusk=exp(-sqr((sunSide-.015)*7.95));
   // The low marine deck casts a sharp contact shadow. Storm anvils
   // are more detached, sometimes tens of kilometres down-sun at dawn.
   vec3 stepSun=sun/max(.064,sunSide);
   float low=vapour(normalize(n+.00054*stepSun),lod);
   float highDeck=vapour(normalize(n+.00161*stepSun),lod+.34);
   float shadow=exp(-1.93*smoothstep(.128,.679,low)-1.39*smoothstep(.456,.895,highDeck));
   vec3 direct=mix(vec3(1.,.978,.95),vec3(1.,.524,.245),dusk);
   float rim=sqr(1.-face);
   float coast=abs(sea-textureLod(geoid,atlas,lod+2.94).b);
   vec2 wind=textureLod(vapor,n*2.21,1.).rg;
   vec2 gyre=textureLod(vapor,n*10.53+.371*wind.xyx,1.).rg;
   float front=sat1(wind.r+.412*(gyre.g-.5)+.127*(clouds3(n*38.14)-.5));
   float shelf=1.-textureLod(geoid,atlas,4.23+.34*lod).b;
   vec3 ocean=mix(vec3(.003,.025,.081),vec3(.019,.162,.286),front);
   ocean+=vec3(.017,.163,.13)*(coast+.547*shelf)*(.41+wind.y)+.106*surface*surface;
   vec3 terrain=textureLod(earth,atlas,lod+1.98).rgb;
   vec3 ground=mix(surface,vec3(dot(surface,vec3(.23,.62,.15))),.182)*vec3(.921,.946,.897);
   ground=max(vec3(.0),ground+.64*(surface-terrain));
   vec3 pigment=mix(ground,ocean,sea);
   vec3 night=vec3(.014,.024,.052)+pigment*vec3(.094,.141,.203)*(.435+phase);
   vec3 bounce=vec3(.083,.17,.335)*(.315+.685*face)*(.53+.47*shadow);
   vec3 color=mix(night,pigment*(bounce+sqrt(sunLight)*direct*(.13+.837*shadow)),sky);
   color+=vec3(.019,.041,.091)*rim*(.43+.57*sky);
   // A broad wind-ruffled sun path with a fine, interrupted hot core.
   float nh=sat1(dot(n,normalize(sun-ray)));
   float wave=.58*gyre.r+.42*textureLod(vapor,n*77.21,1.33).r;
   float slope=pow(nh,8.+21.*front);
   float shine=pow(nh,38.+84.*front)*.794+pow(nh,268.+610.*front)*1.897+pow(nh,1168.)*.831;
   float skyReturn=sat1(.152+.527*rim+.458*slope)*sky;
   vec3 backlight=mix(vec3(.064,.219,.381),vec3(.375,.635,.731),1.-front);
   color+=sea*backlight*skyReturn*(.403+.677*wave)*(.081+.919*shadow);
   float moon=pow(sat1(dot(n,normalize(lunar-ray))),76.)*phase;
   color+=sea*(direct*shine*(.352+.723*rim)*shadow*sky*(.363+1.276*wave)
              +vec3(.097,.178,.272)*moon*(1.-sky)*(.278+1.342*wave));
   vec3 nmap=textureLod(earthNight,atlas,lod).rgb;
   // Half-kilometre Black Marble tile registered on the coarse global image.
   vec2 region=(atlas*vec2(360.,180.)-vec2(81.,40.))/vec2(34.,18.);
   vec2 margin=min(region,1.-region);
   float crossing=smoothstep(.0,.071,min(margin.x,margin.y))*(1.-smoothstep(.104,.4,alt));
   float footprint=length(eye-n)*(2.*zoom/res.y)*6371./max(.14,sqrt(face));
   float tint=.5,structure=1.;
   float suburb=textureLod(earthNight,atlas,lod+2.234).r;
   float mist=textureLod(earthNight,atlas,lod+4.12).r;
   if(crossing>.0){
     float level=clamp(log2(max(.5,footprint*2.15))-.33,.0,5.);
     vec3 ec=textureLod(twilight,region,level).rgb;
     vec3 halo=textureLod(twilight,region,level+1.841).rgb;
     float roads=max(.0,ec.r-.471*ec.b-.008);
     float light=max(.0,1.73*roads-.47*max(.0,halo.r-.479*halo.b));
     nmap=mix(nmap,vec3(.019,.022,.048)+vec3(1.,.821,.541)*light,crossing);
     suburb=mix(suburb,halo.r,crossing);
     mist=mix(mist,textureLod(twilight,region,level+4.).r,crossing);
   }
   // Subdivide only resolved light pools. Inside the NASA mosaic these
   // lots disappear below the footprint as we cross the coast.
   float closeView=1.-smoothstep(.226,2.17,footprint);
   if(closeView>.0&&nmap.r>.029){
     vec2 district=textureLod(vapor,n*162.,1.).rg;
     vec2 street=textureLod(vapor,n*861.,1.).rg;
     vec2 blocks=twirl(.394)*(atlas-vec2(.295,.26))*vec2(35240.,23820.);
     blocks+=1.163*district+.247*street;
     vec2 lane=abs(fract(blocks)-.5);
     float avenue=1.-smoothstep(.032,.11+min(.237,footprint*.45),min(lane.x,lane.y));
     float local=.89*(district.g-.5)+.768*(street.x-.5);
     float windows=rand2(floor(blocks));
     structure=1.+closeView*(local+(.39*avenue-.21+.79*(windows-.5))*(1.-smoothstep(.139,.676,footprint)));
     structure=clamp(structure,.095,1.81);
     tint=mix(.5,.68*district.r+.32*street.y,closeView);
   }
   float lights=max(.0,nmap.r-.028);
   float mass=clamp(nmap.r*.847+nmap.g*.28-nmap.b*.4-.019,0.,1.);
   float line=acos(clamp(dot(n,home),-.999999,.999999));
   float reach=.091*max(.0,t-8.68)+.027*sqr(max(.0,t-9.));
   float on=smoothstep(.0,.016,reach-line);
   float ring=exp(-abs(line-reach)*42.)*smoothstep(8.62,8.98,t);
   vec3 light=mix(vec3(1.,.431,.138),vec3(1.,.872,.624),smoothstep(.047,.938,nmap.g+.72*(tint-.5)));
   light=mix(light,vec3(.701,.886,1.),smoothstep(.624,.927,tint)*.678);
   float awake=smoothstep(8.42,8.93,t)*(1.-smoothstep(22.73,29.6,t));
   float streets=max(.0,lights*1.093-.198*suburb)*structure;
   float lit=1.-.992*sky;
   color+=light*lit*streets*(.908+.229*on);
   color+=vec3(.986,.547,.212)*lit*(.218*max(.0,suburb-.024)+.148*max(.0,mist-.028));
   color+=vec3(1.,.715,.327)*awake*(.329*on+.934*ring)*pow(mass,.82);
   color+=vec3(.887,.518,.163)*awake*exp(-abs(line-reach)*323.)*min(1.,mass*62.)*1.52;
   return color;
  }
  // The weather chart supplies the synoptic systems. Resolve their tops in
  // Earth coordinates so that smaller cells have real parallax on the low pass.
  // The two channels on the volume are independent, continuous noise fields.
  vec3 columnAt(vec3 p,vec2 uvw,float lod,float fine,float closeView){
    float cover=textureLod(high,uvw,lod+.5*fine).r;
    if(cover<.022)return vec3(.043,0.,0.);
    vec2 swell=vec2(.0),cell=vec2(.0);
    float grain=.0;
    if(fine>.0){
      vec3 x=p*39.7+vec3(.012*t,.0,-.004*t);
      swell=fine*(textureLod(vapor,x,.63).rg-.5);
      cell=fine*(textureLod(vapor,x*3.832+swell.xyx*.231,1.144).rg-.5);
      if(closeView>.0){
        vec2 detail=textureLod(vapor,x*12.625+.289*cell.yxy,1.431).rg-.5;
        grain=(detail.x+.297*detail.y)*closeView;
      }
    }
    float humid=cover+.449*swell.r+.261*cell.r+.119*grain;
    float bank=smoothstep(.036,.716,humid);
    float tower=smoothstep(.286,.962,humid+.334*swell.g);
    float top=.119+.211*bank+tower*(.447+.415*swell.g)+.119*cell.g+.071*grain;
    float depth=smoothstep(.021,.24,cover)*(.078*cover+bank*(.393+.864*cover));
    float strat=.124+.123*swell.g+.046*cell.r;
    return vec3(clamp(top,.061,.966),depth,strat);
  }
  // Compare the visible cloud crest with successive columns on the
  // segment towards the light. The shadow softens with distance.
  float cloudShade(vec3 n,vec3 L,float slope,float h,float dx,float lod,float fine,float nearView,float cone){
    vec3 n1=normalize(n+L*dx);
    float depth=h+dx*(slope+.5*dx)*377.36;
    vec3 block=columnAt(n1*(1.00013+.00265*depth),stormMap(n1),lod+cone,fine,nearView);
    float delta=block.x-depth;
    return smoothstep(-.104-.134*cone,.174+.257*cone,delta)*min(1.,block.y*2.74);
  }
  vec3 cloudField(vec3 col,vec3 ray,vec2 solid,float seed,float lod,float happen){
   vec2 top=chord(eye,ray,1.00278);
   if(top.x<.0)return col;
   vec2 bottom=chord(eye,ray,1.00013);
   float march0=top.x,march1=bottom.x>0.?bottom.x:top.y;
   float mid=.5*(march0+march1),span=march1-march0;
   float pixel=mid*2.*zoom/res.y;
   float view=clamp(.00265/span,.02,1.);
   float foot=pixel*6371./max(.327,sqrt(view));
   float grazing=1.-smoothstep(.017,.188,view);
   float fine=(1.-smoothstep(2.43,7.68,foot))*(1.-.79*grazing);
   float closeView=(1.-smoothstep(.362,1.93,foot))*(1.-grazing);
   float level=clamp(log2(max(.001,foot*.204))-.271,.0,7.)+1.455*grazing;
   // Locally linear projection across the shell avoids repeated spherical
   // projection in the ray march. The first moment locates the lit surface.
   vec2 map0=stormMap(normalize(eye+ray*march0));
   vec2 travel=stormMap(normalize(eye+ray*march1))-map0;
   travel.x-=floor(travel.x+.5);
   int samples=alt<.28?16:alt<.94?10:6;
   float dt=span/float(samples),trans=1.;
   vec3 moment=vec3(.0);
   float jitter=(seed-.5)*mix(.073,.206,smoothstep(.007,.044,span));
   for(int i=0;i<16;i++){
     if(i>=samples)break;
     float f=(float(i)+.5+jitter)/float(samples);
     vec3 p=eye+(march0+span*f)*ray;
     float h=clamp((length(p)-1.00013)*377.36,.0,1.);
     vec2 shear=vec2(.000183,-.000077)*h;
     vec3 sky=columnAt(p,map0+travel*f+shear,level,fine,closeView);
     if(sky.y<.002)continue;
     float base=smoothstep(.0,.094,h);
     float body=1.-smoothstep(sky.x-.17,sky.x+.113,h);
     float core=1.-.493*smoothstep(sky.z,sky.z+.271,h);
     float density=sky.y*base*body*core;
     if(density<.002)continue;
     float scatter=1.-exp(-dt*density*2931.);
     moment+=trans*scatter*vec3(f,sky.x,sky.y);
     trans*=1.-scatter;
     if(trans<.014)break;
   }
   // Wind-sheared cirrus are higher and much thinner, so their glancing
   // illumination survives after the lower decks fall into shadow.
   vec3 ice=normalize(eye+ray*(march0+.174*span));
   vec2 iceMap=map0+.174*travel+vec2(.00271-.000034*t,.00082);
   float crystals=textureLod(high,iceMap,level+.87).r;
   if(crystals>.126&&fine>.0){
     vec2 wisps=textureLod(vapor,ice*vec3(41.,268.,113.)+vec3(.038*t,.0,.0),1.).rg;
     crystals+=fine*(.297*wisps.x+.144*wisps.y-.219);
   }
   float veil=smoothstep(.112,.737,crystals)*(.164+.098*(1.-view));
   float opacity=1.-trans;
   if(opacity+veil<.001)return col;
   vec3 mean=moment/max(opacity,.001);
   vec3 n=normalize(eye+ray*(march0+span*mean.x));
   float sunSide=dot(n,sun);
   float day=smoothstep(-.099,.161,sunSide);
   float sunlit=smoothstep(-.071,.023,sunSide+.048*mean.y);
   float warm=exp(-sqr((sunSide+.048)*7.614));
   float forwardScatter=pow(sat1(dot(ray,sun)),28.);
   float moonSide=dot(n,lunar);
   vec3 L=normalize(mix(lunar,sun,smoothstep(-.153,-.017,sunSide)));
   float slope=max(.0,dot(n,L));
   float lit=1.;
   if(opacity>.017){
     float range=clamp(.000158+.689*pixel,.000182,.00113);
     float h=mean.y;
     float nearShade=cloudShade(n,L,slope,h,range,level,fine,closeView,.0);
     float backShade=cloudShade(n,L,slope,h,range*3.79,level,fine,.0,.316);
     float deepShade=.0;
     if(slope<.32){
       deepShade=cloudShade(n,L,slope,h,max(.00354,range*6.),level,.0,.0,.93)*(1.-smoothstep(.09,.32,slope));
     }
     lit=exp(-1.46*nearShade-1.18*backShade-.921*deepShade);
     lit=mix(lit,.752+.208*h,.85*grazing);
   }
   float height=smoothstep(.097,.849,mean.y);
   float ambient=.57+.39*height+.142*trans;
   float skyLight=.352+.648*lit;
   vec3 nocturne=vec3(.033,.053,.099)*ambient+vec3(.092,.146,.229)*skyLight*(.574+.426*height)*(.41+.74*sat1(moonSide+.22));
   vec3 dayMist=vec3(.233,.35,.551)*ambient+skyLight*vec3(.613,.577,.503)*(.646+.41*height);
   vec3 illumination=mix(nocturne,dayMist,day);
   vec3 horizon=mix(vec3(1.,.341,.107),vec3(1.,.774,.514),sat1(.218+sunSide*2.4+.473*height));
   float sunpath=warm*(.64+1.13*forwardScatter)*(.49+.508*sunlit);
   illumination+=horizon*sunpath*(.216+.784*lit)*(.439+.585*height);
   if(alt<1.65){
     float flash=pow(max(.0,sin(n.z*32.11+sin(71.*n.x+.3)+cos(98.*n.y))),8.);
     illumination+=vec3(.524,.822,1.)*happen*(flash*.556+.129)*1.55*(.712+.376*height);
     vec2 pos=sphere(n);
     float city=.59*textureLod(earthNight,pos,min(6.5,lod+1.76)).r+.41*textureLod(earthNight,pos,min(7.,lod+3.46)).r;
     illumination+=vec3(1.,.496,.172)*city*(1.-day)*(.201+.718*trans+.174*(1.-height));
   }
   vec3 result=trans*col+opacity*illumination;
   vec3 whorl=mix(vec3(.097,.158,.247),vec3(.887,.938,.997),day);
   whorl+=vec3(1.,.562,.286)*warm*(.475+.751*forwardScatter);
   return mix(result,whorl,veil+.183*grazing*(1.-veil));
  }
  // Exponential density along the actual limb, with optical depth to
  // the sun re-evaluated at each point in the day/night terminator.
  vec3 air(vec3 col,vec3 ray,vec2 floorHit,float noise){
    vec2 outer=chord(eye,ray,1.0245);
    if(outer.x<.0)return col;
    float a=outer.x,b=floorHit.x>0.?floorHit.x:outer.y;
    vec3 sum=vec3(.0),trans=vec3(1.);
    float mu=clamp(dot(ray,sun),-1.,1.);
    float phase=.05968*(1.+mu*mu);
    float g=.881;
    float mie=(1.-g*g)/(4.*Pi*pow(max(.012,1.+g*g-2.*g*mu),1.5));
    float delta=(b-a)/20.;
    for(int i=0;i<20;i++){
     vec3 p=eye+ray*(a+delta*(float(i)+.527+.167*(noise-.5)));
     float h=max(.0,length(p)-1.);
     vec3 n=normalize(p);
     float mu0=dot(n,sun);
     float r=exp(-h*694.);
     float m=exp(-h*3438.);
     float high=exp(-sqr((h-.0051)*495.));
     float sampleRay=r*delta;
     float sampleMie=m*delta;
     float descent=max(.0,-mu0);
     float sunDepth=max(.0,h-.5*descent*descent);
     float penumbra=smoothstep(-.028,.029,mu0+sqrt(2.*h));
     float solar=exp(-sunDepth*694.)*.00144/(.02367+max(.0,mu0));
     vec3 amber=exp(-scatterK*solar)*penumbra;
     vec3 w=(sampleRay*scatterK+sampleMie*vec3(29.,29.,32.));
     vec3 light=(amber*(sampleRay*scatterK*phase+sampleMie*26.4*mie))*3.418;
     light+=vec3(.006,.021,.047)*high*delta*(.146+.934*penumbra)*9.18;
     light+=vec3(.013,.041,.073)*r*delta*1.331;
     sum+=light*trans;
     trans*=exp(-w);
    }
    vec3 c=sqrt(max(vec3(.0),col*col*trans+sum));
    return c;
  }

  float electric(float k,float seed){
    float x=t-k;
    return exp(-abs(x)*16.)+.547*exp(-abs(x-.174)*24.)+.192*exp(-abs(x-.246)*9.);
  }
  vec3 ionosphere(vec3 ray,float tangent){
    vec2 center=chord(eye,ray,1.015);
    if(center.x<=.0||t<6.57||t>19.361)return vec3(0.);
    vec3 color=vec3(.0);
    float rnd=rand2(gl_FragCoord.xy);
    for(int i=0;i<17;i++){
      float f=(float(i)+rnd)/17.;
      vec2 band=chord(eye,ray,1.0127+.031*f);
      vec3 P=normalize(eye+band.x*ray);
      float drape=.786+.031*sin(4.88*P.z+8.21*P.x+.387*t)+.02*sin(27.*P.z+.571*t)+.0067*sin(96.*P.x-.841*t);
      float arc=exp(-abs(P.y-drape)*411.)+.45*exp(-abs(P.y-drape-.021)*87.);
      float shimmer=clouds3(P*vec3(41.,1.,23.)+vec3(.0,.0,t*.141));
      float rayGlow=clouds3(P*vec3(158.,.1,78.)+vec3(.03*t,.04,.0));
      float beam=shimmer*(.366+rayGlow);
      float spark=arc*beam*exp(-f*3.)*(1.-smoothstep(-.204,.049,dot(sun,P)));
      color+=mix(vec3(.051,.87,.511),vec3(.288,.033,.619),smoothstep(.263,.716,f))*spark;
    }
    return color*.47*smoothstep(1.045,1.014,tangent);
  }
  vec3 aperture(vec2 xy,vec2 c,float a){
    vec2 v=xy-c;
    float r=length(v);
    float az=atan(v.y,v.x);
    float star=pow(.5+.5*cos(az*12.),48.);
    vec3 gold=vec3(1.,.551,.226);
    vec3 first=gold*(.843*exp(-r*15.)+1.24*exp(-abs(v.y)*324.-abs(v.x)*3.3));
    first+=vec3(1.,.863,.582)*(exp(-r*94.)*1.48+.000092/(.000066+dot(v,v)));
    first+=star*exp(-r*20.)*vec3(.94,.572,.314);
    for(int i=0;i<5;i++){
      float k=float(i),s=.561*k-.62;
      vec2 p=xy+c*s;
      float rad=.013+.006*k;
      float w=length(p)/rad;
      first+=(.087+.035*k)*(1.-smoothstep(.74,1.,w))*mix(vec3(.343,.607,.873),vec3(1.,.561,.198),fract(k*.479));
    }
    return a*first;
  }
  void main(){
    vec3 ray=primary(uv);
    vec2 q=(uv-.5)*vec2(ar,1.);
    vec3 pinLight=pin(uv);
    float pixel=2.*zoom/res.y;
    vec3 stars=starfield(ray,pixel);
    vec2 floorHit=chord(eye,ray,1.);
    float v=clamp(dot(ray,sun),-1.,1.);
    float angle=asin(1./(1.+alt));
    float dawn=acos(clamp(-dot(normalize(eye),sun),-1.,1.))-angle;
    float sunrise=smoothstep(-.012,.007,dawn);
    float sunInSky=smoothstep(.0,.35,dot(fw,sun));
    float glare=sunrise*sunInSky;
    vec3 col=stars*(.437+.176*smoothstep(6.,15.,t))*(1.-.862*glare);
    float noise=rand2(gl_FragCoord.xy+vec2(.81,t*5.9));
    float dist=length(cross(eye,ray));
    float border=smoothstep(1.027,1.09,dist);
    float lod=clamp(log2(1311.*max(.00001,floorHit.x)*pixel),0.,7.);
    float thunder=(electric(6.783,.293)*.727+electric(11.78,.451)*1.32+electric(12.596,.984)*1.11+electric(13.54,.071)*.67);
    if(floorHit.x>.0){
      vec3 n=normalize(eye+ray*floorHit.x);
      col=globe(n,ray,lod);
    }else{
      col+=mix(vec3(1.,.721,.374),vec3(1.,.997,.97),smoothstep(.004,.081,dawn))*(1.-smoothstep(.0034,.00633,length(ray-sun)))*2.85;
    }
    if(dist<1.027){
      col=cloudField(col,ray,floorHit,noise,lod,thunder);
      col=air(col,ray,floorHit,noise);
      col+=ionosphere(ray,dist)*smoothstep(6.61,9.53,t)*(1.-smoothstep(14.66,19.361,t));
    }
    if(floorHit.x<.0){
      vec3 point=normalize(eye-dot(eye,ray)*ray);
      float face=smoothstep(-.22,.31,dot(point,sun));
      float outerGlow=exp(-abs(dist-1.005)*75.);
      col+=outerGlow*polarBlue*(.086+.32*face);
      col+=vec3(.079,.107,.163)*exp(-abs(dist-1.003)*18.)*face;
      col+=vec3(.051,.278,.743)*exp(-abs(dist-1.012)*1096.)*(.113+.45*face);
    }
    vec2 spot=.5*vec2(dot(sun,rt),dot(sun,up))/(max(.004,dot(fw,sun))*zoom);
    float hide=(1.-smoothstep(.15,.83,length(spot/vec2(ar,1.))));
    float streak=glare*(.66+1.431*exp(-sqr((t-3.726)*1.44)))*hide;
    col+=aperture(q,spot,streak);
    col+=vec3(1.,.512,.281)*exp(-length(q-spot)*2.816)*glare*.063;
    col+=vec3(.138,.285,.467)*exp(-5.65*length(q-spot))*exp(-abs(dawn)*51.);
    float sleep=smoothstep(.013,2.734,t);
    col*=.377+.623*sleep;
    col=mix(pinLight,col,smoothstep(.007,1.028,t));
    col+=pinLight*(.53+.29*exp(-length(q)*11.))*smoothstep(.041,1.89,t)*(1.-smoothstep(2.29,3.826,t));
    frag=vec4(col,1.);
  }
 