// Celestial coordinates shared by the two long orbital camera moves.
const stellarField=`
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
`
function astronomyPoint(latitude,longitude){
 const k=PI/180,a=latitude*k,b=longitude*k
 return [cos(a)*sin(b),sin(a),cos(a)*cos(b)]
}
// Monotonic Catmull interpolation keeps continuity of speed through the
// low pass and stops camera drift at each optical handoff.
function trackingSpline(keys,t){
 let j=1
 while(j+1<keys.length&&t>keys[j][0])j++
 let a=keys[max(0,j-2)],b=keys[j-1],c=keys[j],d=keys[min(j+1,keys.length-1)]
 let duration=c[0]-b[0],u=sat((t-b[0])/duration),v=1-u
 return b.map((z,i)=>{
  let beta=(c[i]-a[i])/(c[0]-a[0]),gamma=(d[i]-b[i])/(d[0]-b[0])
  let dy=(c[i]-z)/duration
  if(dy*(z-a[i])<=0)beta=0
  if(dy*(d[i]-c[i])<=0)gamma=0
  beta=Math.sign(beta)*min(abs(beta),2.15*abs(dy));gamma=Math.sign(gamma)*min(abs(gamma),2.15*abs(dy))
  return mix(z,c[i],smooth(u))+u*v*duration*(v*beta-u*gamma)
 })
}
function makeRevolutions(){
 const station=astronomyPoint(40.752,-73.977)
 const journey=[
  // Time, altitude in radii, latitude, longitude, bearing, elevation from
  // nadir, roll, lens tangent, sun distance above limb, sun azimuth.
  [0,.068,42.38,-108,76,69.5,0,.26,-.074,0],
  [2.18,.061,42.12,-103,79,70.38,-2,.26,-.034,.02],
  [3.6,.051,41.78,-98.2,82,72.,-4.9,.279,.002,.044],
  [4.53,.047,41.43,-94.3,84.8,71.83,-7.74,.29,.035,.087],
  [6.49,.0435,41.04,-85.9,87.5,64.14,-12.82,.338,.061,.242],
  [8.615,.052,40.806,-77.52,81,38.61,-7.46,.406,.015,.548],
  [9.6,.079,42.47,-73,49.51,60.14,-12.04,.423,-.064,.622],
  [10.6,.106,44.34,-68,52.6,62.27,-11.31,.431,-.108,.884],
  [12.54,.14,48.253,-48.6,69.91,62.16,9.238,.408,-.27,1.224],
  [14.6,.294,44.25,-25.4,60,42.51,18.6,.402,-.125,1.957],
  [16.85,.561,37.74,8.81,31,29.,14.27,.447,.194,2.541],
  [19.71,1.07,21.83,76.,10,10.73,1.64,.465,.364,3.94],
  [21.26,1.478,15.02,137.,4.3,4.152,-3.4,.459,.176,5.96],
  [23.56,2.09,4.36,294.,-3,1.104,-7.88,.446,.254,8.782],
  [25.66,3.11,15.02,534.,-9.82,.081,-4.33,.458,.19,10.72],
  [28.,5.68,33.86,764.,-6.62,0,0,.481,.118,11.757],
  [31.24,16.28,48.15,901.,-2.14,0,0,.51,.016,11.896],
  [35.,53.72,50.91,940.,0,0,0,.534,.074,12.275],
  [38.,164.5,50.91,960,0,0,0,.55,.074,12.32]
 ]
 function navigation(t,ar){
   let [_,h,lat,lon,br,pitch,roll,lens,el,az]=trackingSpline(journey,t)
   const rad=PI/180
   let vertical=astronomyPoint(lat,lon),east=astronomyPoint(0,lon+90),north=cross(vertical,east)
   let track=add(mul(north,cos(br*rad)),mul(east,sin(br*rad))),lateral=cross(track,vertical)
   let forward=add(mul(track,sin(pitch*rad)),mul(vertical,-cos(pitch*rad))),Y=cross(lateral,forward)
   let X=add(mul(lateral,cos(roll*rad)),mul(Y,sin(roll*rad))),up=cross(X,forward)
   let beta=Math.asin(1/(1+h))+el
   let ray=add(mul(track,cos(az)),mul(lateral,sin(az)))
   let sun=norm(add(mul(ray,sin(beta)),mul(vertical,-cos(beta))))
   let sustain=sm(7.77,13.81,t)*(1-sm(18.67,24.82,t))
   // A second sunrise catches the Atlantic as the camera climbs.
   if(t>=10.6){
     let aft=sm(10.6,16.95,t),cycle=sm(16.97,23.611,t)
     let dawn=norm(add(mul(vertical,mix(-.28,.63,sm(12.83,17.46,t))),add(mul(lateral,-.98),mul(track,.28))))
     let light=norm(add(mul(vertical,.199+.437*cos(t*1.747)),add(mul(lateral,-.949),mul(track,.346))))
     sun=norm(lerpVec(sun,norm(lerpVec(dawn,light,cycle)),aft))
     // The network outruns the terminator, visibly passing into night.
     sun=norm(add(sun,mul(vertical,-1.147*sm(15.885,20.41,t))))
   }
   let eye=mul(vertical,1+h)
   let zoom=lens*max(1,mix(.747,1.,sm(10.484,20.725,t))/ar)
   return {t,ar,eye,sun,fw:forward,rt:X,up,home:station,alt:h,zoom,res:[W,H],tall:sm(1.34,.69,ar)}
 }
 const common=stellarField+`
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
 `

 const terrestrial=program(quadShader,common+`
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
   // Keep dense downtown light below the much hotter optical wave.
   streets/=1.+.306*crossing*max(0.,streets-.286);
   float lit=1.-.992*sky;
   color+=light*lit*streets*(.908+.229*on);
   color+=vec3(.986,.547,.212)*lit*(.218*max(.0,suburb-.024)+.148*max(.0,mist-.028));
   color+=vec3(1.,.715,.327)*awake*(.302*on+.819*ring)*pow(mass,.82);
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
   float level=clamp(log2(max(.001,foot*.204))-.271,.0,7.)+1.941*grazing+.367*(1.-smoothstep(.193,.347,view));
   // Locally linear projection across the shell avoids repeated spherical
   // projection in the ray march. The first moment locates the lit surface.
   vec2 map0=stormMap(normalize(eye+ray*march0));
   vec2 travel=stormMap(normalize(eye+ray*march1))-map0;
   travel.x-=floor(travel.x+.5);
   int samples=alt<.28?16:alt<.94?10:6;
   float dt=span/float(samples),trans=1.;
   vec3 moment=vec3(.0);
   float jitter=(seed-.5)*mix(.073,.34,smoothstep(.007,.044,span));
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
 `,'One orbit above the platform')

 // The current starts at the station, crosses the Atlantic, then reaches
 // the next continent before the camera does. Each span is a 3D ribbon.
 const fibre=program(common+`
  layout(location=0)in vec3 fromP;
  layout(location=1)in vec3 endP;
  layout(location=2)in vec4 schedule;
  layout(location=3)in vec4 attributes;
  out vec3 pos;
  out vec4 details;
  out vec4 temperament;
  vec3 point(float u){
    if(attributes.y>1.){
      float phase=attributes.y+u*Pi*1.751+.141*t;
      vec3 axis=normalize(cross(fromP,endP));
      float jitter=sin(phase*2.+3.416*schedule.w+.331*t);
      float ringScale=attributes.x*(.062+.938*smoothstep(schedule.x-.81,schedule.x+1.68,t));
      float r=1.003+ringScale*(1.+.031*jitter-.071*cos(phase+attributes.y*2.));
      vec3 p=fromP*cos(phase)+endP*sin(phase);
      p+=axis*(.022*jitter+.017*sin(phase*3.+schedule.w*6.261));
      return r*normalize(p);
    }
    vec3 dir=normalize(mix(fromP,endP,u));
    float q=4.*u*(1.-u);
    float w=attributes.x;
    float f=schedule.w;
    float elliptic=sin((5.+6.*f)*u+6.283*f)+.237*sin(36.*u+11.*f+t*.56);
    float drift=sin(t*.477+12.*f)*.038;
    vec3 binormal=normalize(cross(fromP,endP));
    float displacement=(elliptic*.036+drift+attributes.y)*q*w;
    float r=1.00027+w*q*(1.+.069*(elliptic+attributes.z));
    return normalize(dir+binormal*displacement)*r;
  }
  vec3 view(vec3 pt){
    vec3 v=pt-eye;
    float d=dot(v,fw);
    return vec3(dot(v,rt)/(ar*zoom),dot(v,up)/zoom,d);
  }
  void main(){
    float elapsed=t-schedule.x;
    if(elapsed<-.021||t>schedule.x+schedule.z+.166){
      gl_Position=vec4(-3.,0.,0.,1.);return;
    }
    float a=float(gl_VertexID/2)/80.,s=2.*float(gl_VertexID%2)-1.;
    vec3 p=point(a);pos=p;
    vec3 g=view(p);
    vec3 n1=view(point(a+.00076)),n2=view(point(a-.00076));
    vec2 dir=normalize((n1.xy*n2.z-n2.xy*n1.z)*res+vec2(.000000001));
    vec2 X=vec2(-dir.y,dir.x);
    float width=schedule.w*.47+.397;
    float w=width*clamp(.91/(.047+g.z),.12,1.6);
    float radius=(.00441+.026*w)*min(res.x,res.y)*.198;
    float nearFade=smoothstep(.002,.038,g.z);
    float intensity=attributes.w;
    float arrival=a*schedule.y;
    float d=elapsed-arrival;
    float amp=smoothstep(-.076,.014,d)*(1.-smoothstep(schedule.z-.891,schedule.z+.09,elapsed));
    vec2 screen=g.xy+g.z*s*X*2.*max(3.,radius)/res;
    gl_Position=vec4(screen,.0,g.z);
    details=vec4(d,amp*intensity*nearFade*(1.-smoothstep(29.,33.,t)),schedule.w,a);
    temperament=vec4(s,w,max(3.,radius),attributes.z);
  }
 `,common+`
  in vec3 pos;
  in vec4 details;
  in vec4 temperament;
  out vec4 frag;
  void main(){
    vec3 rd=normalize(pos-eye);
    if(dot(rd,eye)<.0){
     float b=dot(cross(rd,eye),cross(rd,eye));
     if(b<1.&&dot(rd,pos)>-sqrt(1.-b)+.00002)discard;
    }
    float dist=abs(temperament.x)*temperament.z;
    float stepWidth=.00106*min(res.x,res.y)*(.319+temperament.y*.579);
    float thin=max(.661,stepWidth);
    float core=exp(-sqr(dist/thin))*min(1.,stepWidth*1.882);
    float halation=exp(-dist/(thin+.518));
    float d=details.x,f=details.z;
    float behind=1.-smoothstep(.084,.47,d);
    float head=exp(-44.*abs(d));
    float beam=pow(max(.0,1.-abs(2.*fract(d*(1.611+f*.793)+.5)-1.)),25.);
    float strobe=(.33+.912*beam+.714*behind+head*3.341);
    float heel=exp(-abs(1.-details.w)*23.);
    vec3 ice=vec3(.244,.624,.998),softGold=vec3(1.,.552,.179);
    float hue=smoothstep(.683,.815,f)+.413*smoothstep(18.,23.6,t);
    vec3 rgb=mix(softGold,ice,min(.93,hue));
    rgb=mix(rgb,vec3(1.,.884,.668),.54*head);
    float fog=smoothstep(.043,.336,abs(dot(rd,normalize(pos))));
    float energy=(core+halation*.243)*strobe+halation*head*.574+heel*head*.431;
    frag=vec4(rgb*details.y*energy*(.672+.328*fog),0.);
  }
 `,'Power from the point of departure')
 const places=[[40.752,-73.977],[51.505,-.08],[42.36,-71.07],[43.65,-79.34],[38.88,-77.04],[40.,-75.18],[41.84,-87.67],[45.52,-73.56],[47.57,-52.7],[44.65,-63.57],[53.35,-6.25],[51.9,4.48],[48.84,2.35],[50.1,8.68],[52.53,13.41],[59.31,18.05],[45.45,9.19],[40.42,-3.72],[41.91,12.5],[55.7,37.69],[41.01,28.94],[30.04,31.23],[25.19,55.25],[19.09,72.84],[28.61,77.23],[12.92,77.55],[1.32,103.84],[22.26,114.13],[31.22,121.47],[39.92,116.4],[35.66,139.74],[37.55,127.043],[24.98,121.6],[47.6,-122.4],[37.78,-122.4],[34,-118.41],[32.76,-96.79],[25.77,-80.19],[19.44,-99.12],[37.35,-121.81],[39.7,-104.91],[-6.23,106.88],[13.75,100.51],[-33.84,151.23],[14.62,120.98],[-37.82,144.963],[-36.85,174.77],[21.32,-157.88],[49.27,-123.12],[4.68,-74.08],[-23.57,-46.64],[-34.59,-58.3],[-33.43,-70.7],[-12.08,-77.1],[6.46,3.41],[5.57,-.2],[-1.28,36.83],[-26.22,28.06],[-33.91,18.45],[32.5,-7.63],[35.65,51.45],[55.02,82.9],[64.14,-21.93],[50.45,30.55],[60.17,24.96],[55.7,12.6],[59.91,10.77],[37.96,23.73],[48.21,16.37],[31.78,35.19],[23.82,90.42],[21.036,105.86],[30.65,104.07],[34.27,108.9],[43.06,141.35],[34.71,135.5],[-22.9,-43.16],[39.048,-77.46],[62.48,-114.38],[51.17,-114.09],[37.56,-77.45],[33.74,-84.44],[47,-1.497],[38.72,-9.14],[48.14,11.586],[43.62,1.44],[51.49,-3.1],[51.04,3.71]].map(([x,y])=>astronomyPoint(x,y))
 const circuit=[],gen=rng(653114)
 function lay(a,b,start,travel,height,level,tail=6.58,offset=0,hue=gen()){
  circuit.push(...a,...b,start,travel,tail,hue,height,offset,gen(),level)
 }
 for(let i=2;i<9;i++){
  let dist=hypot(...sub(places[0],places[i]))
  lay(station,places[i],8.46+(i-2)*.042,.68+dist,.002+.018*dist,.92,3.34)
 }
 // Each slight change in curvature splits a bundle into its individual fibres.
 for(let i=0;i<24;i++){
  let destination=[1,10,1,12,13,11,10,15,14,17,66,64,83,82,1,86,10,87,11,1,62,65,10,66][i]
  let start=[0,0,2,4,0,2,9,7,8,0,6,7,4,0,2,8,9,3,8,7,8,0,5,2][i]
  let h=i<2?.051:.031+gen()*.034
  let at=8.62+i*.048
  let length=i<1?4.95:3.86+gen()*1.754
  lay(places[start],places[destination],at,length,h,i<5?2.41:1.343,7.19,gen()*.161-.071,i<3?.062:gen())
  for(let j=0;j<2;j++)lay(places[start],places[destination],at+gen()*.398,length*.87,h*(.817+gen()*.31),.216,6.7,-gen()*.17,gen())
 }
 for(let i=0;i<places.length;i++){
  let p=places[i],index=places.map((v,j)=>[hypot(...sub(v,p)),j]).sort((a,b)=>a[0]-b[0])
  let wave=Math.acos(min(1.,dot(p,station)))
  let start=9.83+3.028*wave
  for(let j=1;j<16;j++){
   let [d,k]=index[j]
   let when=start+gen()*(1.75+.2*j)+.067*j
   let spill=(.009+.174*gen()*gen())*d
   lay(p,places[k],when,.44+.671*d+gen()*.282,spill,.182+gen()*.484,9.01+gen()*4.46,gen()*.16-.08)
  }
 }
 for(let i=0;i<847;i++){
   let a=places[floor(places.length*gen())],b=places[floor(places.length*gen())]
   let q=hypot(...sub(a,b))
   if(q<.43||q>1.78)continue
   let height=.047+.19*pow(gen(),1.9)*q
   lay(a,b,15.96+gen()*8.417,.537+.686*gen()+q*.28,height,.285+gen()*.51,9.44+gen()*3.351,.18*(gen()-.5))
 }
 function makeCableArray(data){
   let vao=gl.createVertexArray()
   gl.bindVertexArray(vao)
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
   let off=0
   for(let [i,w] of [3,3,4,4].entries()){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,w,gl.FLOAT,false,14*4,off*4)
    gl.vertexAttribDivisor(i,1)
    off+=w
   }
   gl.bindVertexArray(null)
   return (spark=false)=>{
     gl.bindVertexArray(vao)
     gl.drawArraysInstanced(spark?gl.TRIANGLES:gl.TRIANGLE_STRIP,0,spark?18:162,data.length/14)
     gl.bindVertexArray(null)
   }
 }
 const terrestrialCount=circuit.length/14
 for(let j=0;j<16;j++){
   let longitude=gen()*360,latitude=j<4? -6.48+6.*j:j*21.321-103.84
   let count=j<5?10:5
   let lane=gen()*.311+.208,at=17.72+j*.328
   for(let i=0;i<count;i++){
    let a=astronomyPoint(.14*(gen()-.5),longitude+gen()*2.7)
    let b=astronomyPoint(latitude+gen()*2.86,longitude+90.)
    let y=j<4?.247+.358*gen():.52+.422*gen()
    let upper=(i+.18)*.053
    let start=at+.35*gen()+i*.075
    lay(a,b,start,4.86+gen()*2.36,lane*(1.+.071*gen()+upper),.187+.254*gen(),11.4,3.2+gen()*6.283,y)
   }
 }
 const drawLinks=makeCableArray(circuit)

 // Light driven at the actual tip of the travelling pulse. Draw the
 // lead packet only once even on a long arc that leaves the viewing volume.
 const relay=program(common+`
  layout(location=0) in vec3 fromP;
  layout(location=1) in vec3 endP;
  layout(location=2) in vec4 schedule;
  layout(location=3) in vec4 attributes;
  out vec3 intensity;
  out vec2 local;
  void main(){
    float age=t-schedule.x;
    int kind=gl_VertexID/6;
    float lead=kind==0?.0:.21+.21*float(kind)+.062*schedule.w;
    float u=(age-lead)/schedule.y;
    if(u<.0||u>1.||t>32.){
     gl_Position=vec4(2.,2.,0.,1.);return;
    }
    float f=schedule.w;
    float sh=sin((5.+6.*f)*u+6.283*f)+.237*sin(36.*u+11.*f+t*.56);
    float q=u*4.*(1.-u),w=attributes.x;
    vec3 n=normalize(mix(fromP,endP,u));
    vec3 p=normalize(n+normalize(cross(fromP,endP))*(sh*.036+sin(t*.477+12.*f)*.038+attributes.y)*q*w);
    p*=1.00027+w*q*(1.+.069*(sh+attributes.z));
    if(attributes.y>1.){
      float phase=attributes.y+u*Pi*1.751+.141*t;
      vec3 axis=normalize(cross(fromP,endP));
      float j=sin(phase*2.+3.416*schedule.w+.331*t);
      float r0=attributes.x*(.062+.938*smoothstep(schedule.x-.81,schedule.x+1.68,t));
      float r=1.003+r0*(1.+.031*j-.071*cos(phase+attributes.y*2.));
      p=fromP*cos(phase)+endP*sin(phase);
      p+=axis*(.022*j+.017*sin(phase*3.+schedule.w*6.261));
      p*=r/length(p);
    }
    vec3 v=p-eye;
    float d=dot(v,fw);
    vec3 ray=normalize(v);
    vec2 cut=chord(eye,ray,1.);
    if(d<.007||(cut.x>.0&&cut.x+.00006<length(v))){
     gl_Position=vec4(2.,2.,0.,1.);return;
    }
    vec2 dirs[6]=vec2[6](vec2(-1.,-1.),vec2(1.,-1.),vec2(1.,1.),vec2(-1.,-1.),vec2(1.,1.),vec2(-1.,1.));
    local=dirs[gl_VertexID%6];
    float aura=kind==0?1.:.487;
    float power=attributes.w*aura;
    float size=max(2.,min(res.x,res.y)*.0181*clamp(power,.36,2.47)*clamp(.497/d,.68,1.89));
    if(attributes.y>1.)size*=1.88;
    vec2 center=vec2(dot(v,rt)/(ar*zoom),dot(v,up)/zoom);
    gl_Position=vec4(center+2.*local*vec2(1.44,1.)*size*d/res,0.,d);
    intensity=mix(vec3(1.,.553,.207),vec3(.27,.683,.97),smoothstep(.629,.858,f));
    intensity*=power*(.48+.51*smoothstep(.0,.376,d))*smoothstep(.0,.02,u)*(1.-smoothstep(.965,1.,u));
  }
 `,`
  in vec2 local;
  in vec3 intensity;
  out vec4 frag;
  void main(){
   float radius=length(local*vec2(1.44,1.));
   float v=exp(-radius*7.)*.45+.005/(.0023+radius*radius)+.371*exp(-abs(local.y)*122.-abs(local.x)*4.16);
   frag=vec4(intensity*v*(1.-smoothstep(.658,1.,radius)),0.);
  }
 `,'The handoff')

 // The first globe is one droplet in another world. Growth is a seeded
 // branching volume rather than a repeated screen-space pattern.
 const sprout=rng(34995013),nodes=[],synapses=[]
 let buds=[{p:[0,0,0],birth:24.18,r:1,seed:0}]
 function plant(P,source,clock,radius,layer){
   const birth=clock+.28+sprout()*.537,seed=sprout()
   let target={p:P,r:radius,seed,birth}
   nodes.push(target)
   let num=layer<2?13:layer===2?6:layer<5?3:2
   let bend=norm([sprout()-.5,sprout()-.5,sprout()-.5])
   for(let j=0;j<num;j++){
    let phase=sprout(),twist=(sprout()-.5)*.44,climb=sprout()*.167
    let a=norm(sub(P,source.p))
    let A=add(source.p,mul(a,source.r*.819)),B=add(P,mul(a,-radius*.881))
    synapses.push(...A,...B,...bend,clock+climb,birth+climb,phase,twist,(j?(.153+.311*sprout()):.91)*(layer>4?.62:1.))
   }
   return target
 }
 for(let i=0;i<7;i++){
   let children=[]
   for(let bud of buds){
    let number=i===0?11:i===1?4:2+(sprout()>.59?1:0)
    for(let j=0;j<number;j++){
     let theta=(j+sprout()*.67)*TAU/number
     if(i>0)theta+=atan2(bud.p[1],bud.p[0])+sprout()*1.274
     let r=(3.19+sprout()*4.54)*pow(1.426,i)
     let z=i===0?(sprout()-.58)*.86:(sprout()-.295)*1.69
     let growth=[r*cos(theta),r*sin(theta),r*z]
     let p=add(mul(bud.p,i>0?1.53:1.),growth)
     if(hypot(p[0],p[1])<2.27)continue
     if(i>2&&p[2]<-38.)continue
     let time=bud.birth+.632*sprout()+.437+(i===0?.31:0.)
     let radius=(.553+sprout()*.62)*pow(.949,i)
     children.push(plant(p,bud,time,radius,i))
    }
   }
   buds=children
 }
 nodes.sort((a,b)=>a.p[2]-b.p[2])
 const kernels=[]
 for(let c of nodes)kernels.push(...c.p,c.r,c.birth,c.seed)
 const vineyard=common+`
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
 `
 const threads=program(vineyard+`
  layout(location=0)in vec3 parent;
  layout(location=1)in vec3 bud;
  layout(location=2)in vec3 tangent;
  layout(location=3)in vec4 dna;
  layout(location=4)in float watt;
  out vec4 energy;
  out vec4 material;
  vec3 wire(float s){
    vec3 axis=normalize(bud-parent);
    vec3 n=normalize(cross(tangent,axis));
    vec3 b=cross(axis,n);
    float lengthAB=length(bud-parent),v=s*(1.-s);
    float wave=sin(s*16.97+dna.z*3.+t*.679)+.21*sin(s*42.+dna.w*37.21);
    float amount=sin(3.14159*s)*(.221+wave*.0097);
    float angle=s*7.362+t*.24+dna.z*7.631;
    vec3 curl=cos(angle)*n+sin(angle)*b;
    vec3 p=mix(parent,bud,s)+lengthAB*amount*(n*.72+b*wave*.112+curl*dna.w);
    return place(p);
  }
  void main(){
    float u=float(gl_VertexID/2)/36.;
    float s=2.*float(gl_VertexID%2)-1.;
    float tick=t-dna.x;
    if(tick<-.022){
      gl_Position=vec4(2.,0.,0.,1.);return;
    }
    vec3 p=lens(wire(u));
    vec3 a=lens(wire(u-.0053)),b=lens(wire(u+.0053));
    vec2 tanDir=normalize((b.xy*a.z-a.xy*b.z)*res);
    vec2 x=vec2(-tanDir.y,tanDir.x);
    float st=clamp(.091*min(res.x,res.y)/(.11+abs(p.z)),1.65,23.);
    gl_Position=vec4(p.xy+s*2.*x*st*p.z/res,0.,p.z);
    energy=vec4(tick-u*(dna.y-dna.x),s*st,watt,dna.z);
    material=vec4(p.z,u,dna.w,st);
  }
 `,vineyard+`
  in vec4 energy;
  in vec4 material;
  out vec4 frag;
  void main(){
    float delay=energy.x;
    vec2 q=(gl_FragCoord.xy/res-.5)*vec2(ar,1.);
    if(material.x>alt-.1&&length(q)<.5/(zoom*sqrt(alt*(2.+alt))))discard;
    float width=.157+.124*energy.z;
    float d=abs(energy.y);
    float run=smoothstep(-.028,.041,delay);
    float trace=pow(1.-abs(fract(delay*.893+energy.w*.11)-.5)*2.,14.);
    float lit=exp(-21.*abs(delay));
    float key=smoothstep(.338,2.249,material.x)*(1.-smoothstep(31.,167.,material.x));
    float core=exp(-d*(2.014+.638*energy.w))+.236*exp(-.67*d);
    vec3 tint=mix(vec3(1.,.602,.237),vec3(.145,.579,1.),smoothstep(.371,.884,energy.w));
    float bloom=exp(-d*1.448/material.w)*(.6*lit+.16*trace);
    float racing=exp(-sqr((t-34.852)*1.9+.054*material.x+2.37*material.z));
    vec3 col=mix(tint,vec3(1.,.954,.843),.78*lit)*energy.z;
    col*=key*run*min(1.,.282*material.w)*(.75+.26*energy.w);
    col*=core*(.368+1.18*trace+1.79*lit)+bloom+.342*racing;
    frag=vec4(col,0.);
  }
 `,'Worlds that call other worlds')
 const orbs=program(vineyard+`
 layout(location=0)in vec3 position;
 layout(location=1)in vec3 genes;
 out vec4 orb;
 out vec4 stage;
 void main(){
   float age=t-genes.y;
   vec3 p=place(position);
   float power=smoothstep(-.044,.712,age);
   if(age<-.103||p.z<.36||p.z>248.){
     gl_Position=vec4(-2.,0.,0.,1.);return;
   }
   float r=genes.x*(.031+.969*power);
   float s=max(r,.00213*p.z);
   vec2 u=corner(gl_VertexID%6);
   vec3 base=lens(p);
   // Tangent-bounded projected quad of the sphere and its corona.
   vec2 scale=s*1.733*(vec2(1.)+abs(p.xy)/p.z)/(vec2(ar,1.)*zoom);
   gl_Position=vec4(base.xy+scale*u,0.,base.z);
   orb=vec4(p,r);
   stage=vec4(age,genes.z,power,p.z);
 }
 `,vineyard+`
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
 `,'An inhabited sky')
 function instanceScene(data,layout,count,kind=gl.TRIANGLES){
  const vao=gl.createVertexArray(),n=layout.reduce((a,x)=>a+x,0)
  let v=gl.createBuffer()
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
  let offset=0
  for(let [index,size] of layout.entries()){
    gl.enableVertexAttribArray(index)
    gl.vertexAttribPointer(index,size,gl.FLOAT,false,n*4,offset*4);gl.vertexAttribDivisor(index,1)
    offset+=size
  }
  gl.bindVertexArray(null)
  return ()=>{gl.bindVertexArray(vao);gl.drawArraysInstanced(kind,0,count,data.length/n);gl.bindVertexArray(null)}
 }
 const strands=instanceScene(synapses,[3,3,3,4,1],74,gl.TRIANGLE_STRIP)
 const crystals=instanceScene(kernels,[3,3],6)
 const droplets=[[0.5,0.5,0.21429],[0.5,0.49979,0.21196],[0.5,0.49974,0.20946],[0.5,0.49978,0.20679],[0.5,0.49988,0.204],[0.5,0.49996,0.20111],[0.5,0.5,0.19813],[0.5,0.5,0.19508],[0.5,0.5,0.19199],[0.5,0.5,0.18887],[0.49999,0.50001,0.18575],[0.49889,0.5019,0.18262],[0.49489,0.50635,0.17818],[0.48457,0.51221,0.17162],[0.46565,0.51824,0.16369],[0.43868,0.52354,0.15514],[0.4062,0.5276,0.14655],[0.3714,0.53022,0.13838],[0.33726,0.53139,0.13088],[0.30622,0.53118,0.12419],[0.27732,0.52961,0.11788],[0.24978,0.52683,0.11171],[0.2249,0.52316,0.10585],[0.20376,0.51893,0.10035],[0.18728,0.51445,0.09523],[0.17617,0.51003,0.09047],[0.17104,0.50596,0.08605]]
 function bead(t){
   let f=max(0,min(25.999,(t-36.5)*24)),i=floor(f)
   let m=lerpVec(droplets[i],droplets[i+1],f-i)
   let a=max(0,36.5-t)
   let projection=1.+.228*a+3.243*a*a+2.68*pow(a,4.)
   return [m[0],m[1],m[2]*.4825,projection]
 }
 // Follow the actual macro lens on the other side of the glass. The
 // caustic at the moving rim guides the eye back to the yellow thread.
 const phial=program(quadShader,common+`
  uniform vec4 bead;
  uniform sampler2D memory,rain;
  in vec2 uv;out vec4 frag;
  void main(){
    vec2 dim=vec2(ar,1.);
    vec2 xy=(uv-.5)*dim;
    float warp=smoothstep(31.846,35.397,t);
    float whorl=smoothstep(32.071,35.71,t);
    float whirl=exp(-sqr((t-34.8)*1.308));
    float fire=exp(-sqr((t-35.742)*6.83));
    float vanish=smoothstep(36.863,37.51,t);
    vec2 gate=vec2(min(1.,.75*ar),min(1.,4./(3.*ar)));
    vec2 glassUV=.5+(uv-.5)*vec2(1.,-1.)*gate/bead.w;
    vec2 fromCenter=(glassUV-bead.xy)*vec2(1.,-.75);
    vec2 local=fromCenter/bead.z;
    float roundness=length(local);
    float theta=atan(local.y,local.x);
    float r=roundness*(1.+.024*cos(3.*theta-.145)+.038*cos(4.*theta+.501));
    float inGlass=1.-smoothstep(.801,.966,r);
    float ao=1.-smoothstep(.768,.951,r);
    float area=1.-smoothstep(.669,.989,r);
    float returnTime=smoothstep(35.279,36.031,t);
    float w=smoothstep(34.94,36.285,t);
    vec2 behind=xy;
    float mag=.792+1.736*smoothstep(34.481,36.184,t);
    vec2 gather=local*(1.-.396*sqrt(max(.0,1.-r*r)))*.491;
    // The field changes projection from rectilinear to a water lens.
    vec2 st=mix(behind,gather,returnTime);
    st=twirl(.12*whirl*length(st)*2.61)*st;
    float d=length(st);
    vec2 view=.5+st/dim;
    float coc=6.39*vanish;
    vec3 base=textureLod(memory,view,coc).rgb;
    if(t>30.332&&t<36.041){
      float twist=whirl*.211+warp*.018;
      float burst=smoothstep(33.23,35.521,t)*(1.-smoothstep(35.69,36.41,t));
      vec3 trace=vec3(.0);
      vec2 dir=st/dim;
      float j=rand2(gl_FragCoord.xy+vec2(t,3.08));
      float a=0.;
      for(int k=0;k<16;k++){
        float n=(float(k)+j)/16.;
        vec2 p=.5+dir*(1.-twist*n*(.3+.641*d));
        vec3 c=textureLod(memory,p,.39*n+1.774*burst*n).rgb;
        float weight=1.+2.09*c.g;
        trace+=weight*c;
        a+=weight;
      }
      base=mix(base,trace/a*(1.+burst*1.038),smoothstep(32.19,34.43,t)*.759);
      base+=vec3(1.,.635,.374)*whirl*.117*exp(-4.*d);
    }
    float field=exp(-2.11*r*r);
    float snow=exp(-sqr(24.*(r-.928)));
    vec3 gold=vec3(1.,.644,.221);
    if(t>34.57){
      vec3 film=texture(rain,glassUV).rgb;
      float release=smoothstep(35.08,35.91,t);
      float echo=1.-smoothstep(36.297,37.526,t);
      // The final wave runs across the cap, never across the girl.
      vec3 tint=mix(vec3(.981,.937,.968),vec3(1.46,.791,.419),smoothstep(34.67,36.47,t));
      base*=mix(vec3(1.),tint,warp);
      base+=gold*whirl*.106*field;
      float goldBand=exp(-sqr((r-.89)*26.))*whirl;
      vec3 outside=film*(1.-.189*fire);
      vec3 inBead=mix(film,base*(1.-.331*r)+.237*film,echo*area);
      float gleam=clamp(.573*film.r+.817*film.g+.42*film.b-.341,0.,1.);
      inBead+=film*gleam*.41*echo*area;
      base=mix(base,inBead,release);
      base+=gold*.186*goldBand;
    }
    vec3 pulse=vec3(1.,.773,.471);
    base+=pulse*fire*(.34+.76*exp(-sqr(length(xy)*3.418))+.37*exp(-abs(xy.y)*85.));
    frag=vec4(base,1.);
  }
 `,'A world in a bead of water')
 let vessel=null

 return(t,ar,g)=>{
    let v=navigation(t,ar)
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
    if(t>30.332){
     if(!vessel||vessel.width!==W||vessel.height!==H){
        if(vessel)vessel.free()
        vessel=fb(W,H,false);vessel.width=W;vessel.height=H
     }
     vessel.bind()
    }
    terrestrial(v,{...maps,high:maps.high||maps.cloud});full()
    if(t>=8.405&&t<33.92){
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
     fibre(v);drawLinks();relay(v);drawLinks(true)
     gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
    }
    if(t>=24.592){
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
      threads(v);strands()
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
      orbs(v,maps);crystals()
      gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
    }
    g.edge=.5-.068*sm(1.,4.,t)
    g.halation=.28+.098*sm(1.5,3.11,t)-.116*sm(4.17,7.58,t)
    g.exposure=1.
    if(t>30.332){
      scene.bind()
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D,vessel.t)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      phial({...v,bead:bead(t)},{memory:vessel.t,rain:t>=36.5?plateMap:maps.rain});full()
      let entered=sm(35.73,37.394,t)
      g.edge=mix(g.edge,.32,entered)
      g.halation=mix(g.halation,.215,entered)
      g.exposure=mix(g.exposure,1.028,entered)
    }
 }
}
