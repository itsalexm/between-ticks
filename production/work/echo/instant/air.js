// Periodic noise volume. Filtering in hardware gives a continuous moving cross
// section even when the camera is travelling through a cloud at train speed.
function makeAtmosphere(){
 const N=128,N2=N*N,count=N*N2
 let voxels=new Uint8Array(count*2),field=new Float32Array(count),r=rng(756075)
 for(let F=4;F<=N;F*=2){
   let L=F*F,band=Float32Array.from({length:L*F},()=>r()-.5),amp=.81*pow(4/F,.784)
   let offsets=new Uint16Array(N),next=new Uint16Array(N),w=new Float32Array(N)
   for(let i=0;i<N;i++){
    let a=i*F/N
    offsets[i]=a|0;next[i]=(offsets[i]+1)%F;w[i]=smooth(a%1)
   }
   let j=0
   for(let z=0;z<N;z++)for(let y=0;y<N;y++){
     let a=offsets[z]*L+offsets[y]*F,b=offsets[z]*L+next[y]*F
     let c=next[z]*L+offsets[y]*F,d=next[z]*L+next[y]*F
     for(let x=0;x<N;x++){
       let i=offsets[x],k=next[x],f=w[x]
       let u=mix(mix(band[a+i],band[a+k],f),mix(band[b+i],band[b+k],f),w[y])
       let v=mix(mix(band[c+i],band[c+k],f),mix(band[d+i],band[d+k],f),w[y])
       field[j++]+=amp*mix(u,v,w[z])
     }
   }
 }
 for(let i=0;i<count;i++){
   voxels[i*2]=round(sat(.5+field[i])*255)
   voxels[i*2+1]=round(sat(.5+field[(i+(39*N+47)*N+97)%count])*255)
 }
 let v=gl.createTexture(),m=gl.TEXTURE_3D
 gl.bindTexture(m,v)
 gl.texImage3D(m,0,gl.RG8,N,N,N,0,gl.RG,gl.UNSIGNED_BYTE,voxels)
 gl.texParameteri(m,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.texParameteri(m,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.generateMipmap(m)
 return v
}

const atmosphereSource=`
 uniform sampler3D vapor;
 uniform sampler2D storm;
 float plumeNoise(vec3 x){return textureLod(vapor,x,0.).r;}
 float boltGlow(float time,float center){
   float f=time-center;
   return exp(-abs(f)*17.)+.55*exp(-abs(f-.136)*27.)+.11*exp(-abs(f-.3)*6.);
 }
 // Scattered light inside an evening storm. The main leader and each
 // branch share a path before the point where that branch diverges.
 float channelWalk(float y,float phase){
   float z=0.,a=.087;
   for(int i=0;i<6;i++){
     float u=y*11.1+phase;
     z+=a*(fract(sin(floor(u)*24.42+14.7)*465.1)-.5)*(1.-fract(u));
     z+=a*(fract(sin(ceil(u)*24.42+14.7)*465.1)-.5)*fract(u);
     y=y*2.25+31.423;a*=.44;
   }
   return z;
 }
 vec3 summerStorm(vec3 ray,vec2 origin,float delay,float seed){
   if(abs(delay)>.257||ray.z>-.02)return vec3(0.);
   vec2 p=ray.xy/(-ray.z)-origin;
   if(p.y<-.142||p.y>.22||abs(p.x)>.281)return vec3(0.);
   float y=p.y;
   float scatter=channelWalk(y,seed);
   float d=abs(p.x-scatter+.153*y);
   float v=.77*exp(-d*1094.)+.306*exp(-d*211.)+.103*exp(-d*42.);
   for(int i=0;i<3;i++){
    float k=float(i);
    float j=.156-.084*k;
    if(y<j){
      float branch=channelWalk(j,seed)-.153*j+(y-j)*(.69*mod(k,2.)-.44)+channelWalk(y,8.+k)-channelWalk(j,8.+k);
      float dx=abs(p.x-branch);
      v+=(.32*exp(-dx*1360.)+.106*exp(-dx*276.))*exp(-16.*abs(y-j));
    }
   }
   float sh=exp(-abs(delay)*32.)+.459*exp(-abs(delay-.121)*42.);
   float opacity=smoothstep(-.142,-.049,y)*(1.-smoothstep(.014,.218,y));
   return vec3(.73,.837,1.)*v*opacity*sh*1.643;
 }
 // Panorama turns with the camera. Two layers drift at different wind speeds.
 vec3 cloudscape(vec3 ray,float yaw,float roll,float light,float blueHour,float sheet){
   float h=asin(clamp(ray.y,-.999,.999));
   float az=atan(ray.x,-ray.z);
   float u=.49+.433*sin((az-yaw)*1.1);
   vec2 layer=textureLod(vapor,vec3(ray.xz*.83+vec2(roll*.45,.0),ray.y*.72+.13*roll),.18).rg-.5;
   vec2 loc=vec2(clamp(u,.002,.998),clamp(.98-h*1.03,.008,.991));
   loc=clamp(loc+vec2(.043,.063)*layer*min(1.,max(0.,h*6.)),.002,.998);
   vec3 photo=textureLod(storm,loc,.18).rgb;
   vec3 midnight=vec3(.022,.045,.084)+photo*vec3(.32,.437,.548);
   vec3 overcast=photo*vec3(.79,.876,1.013)+vec3(.036,.061,.073);
   vec3 deep=mix(midnight,overcast,light);
   vec3 c=mix(deep,mix(photo*vec3(.841,.743,.678),photo*vec3(.985,.881,.802),light),blueHour*.733);
   float hot=exp(-abs(h-.259)*4.13-abs(az-.41)*2.09);
   vec3 inner=vec3(.28,.49,.751)*hot*sheet;
   c+=inner*(.43+1.1*smoothstep(.049,.29,photo.b));
   float dusk=1.-smoothstep(-.021,.129,h);
   c+=vec3(.11,.081,.06)*dusk*(1.-light);
   float fade=smoothstep(.761,1.36,h);
   return mix(c,vec3(.041,.091,.167)*(.79+light+layer.y),fade);
 }
 // Integrate light through an uneven deck of steam, rain and low clouds.
 // Distances passed here are in metres. The march stops at actual scene depth.
 vec3 condensate(vec3 base,vec3 origin,vec3 ray,float depth,vec3 sunDir,float force,float dayLit,float warmth,float flashSky,float seed,float time,float high){
   if(force<.003||depth<32.)return base;
   float floorY=high-184.,topY=high+239.;
   float dy=abs(ray.y)<.001?.001:ray.y;
   vec2 bound=(vec2(floorY,topY)-origin.y)/dy;
   float entry=max(17.,min(bound.x,bound.y)),end=min(min(2410.,depth),max(bound.x,bound.y));
   if(end<entry)return base;
   float stride=(end-entry)/32.,trans=1.;
   float phase=pow(max(.001,dot(sunDir,ray)),6.);
   float stormLight=exp(-abs(atan(ray.x,-ray.z)-.43)*1.77)*flashSky;
   vec3 amber=vec3(1.,.599,.265),night=vec3(.134,.191,.26);
   vec3 fill=mix(night,vec3(.51,.603,.678),dayLit)+vec3(.141,.207,.36)*stormLight;
   fill=mix(fill,vec3(.666,.44,.299),warmth*.55);
   vec3 key=mix(vec3(.268,.349,.56),mix(vec3(.69,.76,.89),amber,warmth),dayLit);
   vec3 drift=vec3(-.00125*time,.0,-.00017*time);
   vec3 total=vec3(0);
   for(int i=0;i<32;i++){
     float dist=entry+(float(i)+seed)*stride;
     vec3 w=origin+ray*dist;
     float y=(w.y-high)*.0063;
     vec3 p=w*vec3(.00114,.002278,.001481)+drift;
     vec2 coarse=textureLod(vapor,p,.17).rg;
     float shape=coarse.x+.21*coarse.y-.55-.411*y*y;
     if(shape<-.13)continue;
     vec2 curls=textureLod(vapor,3.971*p.zxy+vec3(1.1,2.2,.13)+drift*1.43,.06).rg-.5;
     float density=smoothstep(.021,.37,shape+.28*curls.x+.12*curls.y);
     if(density<.001)continue;
     float lit=clamp(.39+2.534*(coarse.x-plumeNoise(p+sunDir*.062))+.396*y+.361*curls.x,.025,1.);
     float lum=lit*(.214+.16*dayLit+.35*phase+.57*stormLight);
     vec3 light=fill*(.93-.262*density)+lum*key;
     light+=vec3(.109,.047,.012)*max(.0,-y)*(1.-dayLit);
     float extinction=exp(-density*stride*force*.00537*smoothstep(17.,125.,dist));
     total+=light*(trans*(1.-extinction));
     trans*=extinction;
     if(trans<.022)break;
   }
   return total+trans*base;
 }
`

/* An apartment is one source, a tenancy can occupy several bays, and an
   office tower is lit floor by floor. Service cores and unleased floors
   interrupt the façade. Keep the sources attached to the block, never to
   the film or the sampling grid. */
const districtSource=`
 float tenantSeed(vec2 p){
   vec3 q=fract(p.xyx*vec3(.132731,.15347,.112731));
   q+=dot(q,q.yxz+21.935);return fract((q.x+q.z)*q.y);
 }
 vec3 lampSpectra(float warmth,float age){
   // Approximate camera RGB for filament, soft white, office and daylight.
   vec3 amber=mix(vec3(1.,.377,.124),vec3(1.,.729,.436),smoothstep(.025,.43,warmth));
   vec3 pearl=mix(vec3(.992,.862,.696),vec3(.731,.888,1.),smoothstep(.52,.856,warmth));
   vec3 c=mix(amber,pearl,smoothstep(.272,.571,warmth));
   c=mix(c,vec3(.496,.752,.962),smoothstep(.842,1.071,warmth));
   return c*mix(vec3(1.,.941,1.),vec3(.917,1.,.938),smoothstep(.239,.84,age));
 }
 // rgb is lamp emission and a is mean unresolved luminance for distant floors.
 vec4 tenancies(vec2 cell,vec2 pane,float key,float office,float floorHeight,float era,float hour,float footprint){
   float block=key*237.641;
   float period=tenantSeed(vec2(39.263,block)),circuit=tenantSeed(vec2(42.51,block));
   float arrangement=tenantSeed(vec2(cell.y,block));
   float width=1.+floor(mix(2.91,6.73,office)*(.23+.77*arrangement));
   float offset=floor(width*tenantSeed(vec2(block+.45,cell.y)));
   vec2 suite=vec2(floor((cell.x+offset)/width),cell.y);
   float bulb=tenantSeed(cell+vec2(block,13.1));
   float room=tenantSeed(suite+vec2(31.4,block)),paint=tenantSeed(suite+block*.587);
   float current=tenantSeed(vec2(cell.y+42.3,block));
   float lease=tenantSeed(vec2(floor((cell.y+offset*.24)/3.51),block+27.22));
   float shaft=tenantSeed(vec2(floor(cell.x*.636+period),block-12.9));
   float dark=smoothstep(.821,.938,shaft);
   float vacancy=1.-smoothstep(.826,.983,lease);
   float live=.196+.407*pow(circuit,1.47)+.088*era+.077*exp(-abs(floorHeight-11.)*.073);
   float shift=mix(.15,.604,office)*(current-.496);
   float unit=mix(room,bulb,.116+.093*(1.-office));
   float opening=1.-live-shift+.018-.104*(lease-.5);
   // Individual appointments turn off once at nightfall. Avoid pulsing
   // whole rows or alternating warm and cold bulbs within a single office.
   float late=smoothstep(37.+86.*paint,91.+112.*paint,hour);
   float schedule=.046*late*(office+.45);
   float moving=smoothstep(opening-.068,opening+.051,unit-schedule);
   float shutter=tenantSeed(vec2(block*1.357,cell.y+8.71));
   float lean=mix(.195+.206*period,.522+.296*period,office);
   float white=lean+(.498-paint)*mix(.683,.256,office)+.078*(bulb-.5)+.165*(shutter-.5);
   vec3 tint=lampSpectra(white,period*.54+.46*paint);
   float lamp=tenantSeed(suite+vec2(block,179.555));
   float watt=.34+.96*pow(lamp,1.78)+.43*pow(bulb,5.);
   float exposure=(.539+.521*circuit+.182*arrangement)*(.73+.36*bulb);
   float occupied=moving*(1.-.969*dark)*vacancy*(.71+.29*step(.102,bulb));
   float blinds=1.-smoothstep(.105,.142,abs(pane.y-.56+paint*.257));
   float diffusion=mix(1.,.736+.264*blinds,step(.612,lamp)*(1.-smoothstep(.187,.31,footprint)));
   vec3 energy=tint*exposure*watt*occupied*diffusion;
   float lateNews=smoothstep(.974,.996,paint)*(1.-.78*office)*(1.-.68*dark);
   energy+=vec3(.16,.347,.548)*lateNews*(.74+.26*bulb);
   float mean=(.081+.347*live)*(.711+.451*current)*(.466+.533*vacancy);
   return vec4(energy,mean);
 }
`

// The fine veil below the cloud base receives warmer light over streets
// than over water. Beer attenuation is accumulated only in front of a
// surface, so a close roof can break a rolling bank of rain.
const wetWeatherSource=`
 vec3 streetMist(vec3 base,vec3 origin,vec3 ray,float depth,float strength,float daylight,float amber,float charge,float drift,float xi,float bridge){
   float end=min(depth,2150.);
   if(end<37.||strength<.006)return base;
   vec3 shift=vec3(-drift*.00133,.297,drift*.00071);
   vec3 scatter=vec3(0.);
   float visibility=1.;
   float leap=(end-20.)/18.;
   for(int i=0;i<18;i++){
     float dist=20.+(float(i)+xi)*leap;
     vec3 w=origin+dist*ray;
     vec3 s=w*vec3(.000613,.001873,.000747)+shift;
     vec2 weather=textureLod(vapor,s,.59).rg;
     float eddy=textureLod(vapor,s.zyx*3.33+shift*.59,.381).r;
     float filaments=weather.x+.35*(eddy-.49)+.124*(weather.y-.5);
     float ceiling=72.+86.*weather.y+24.*bridge;
     float band=1.-smoothstep(ceiling*.14,ceiling*1.98,w.y);
     float driftwood=.5+.5*smoothstep(.18,.816,weather.y);
     float ground=.487+.618*band;
     float cloud=.262+.76*smoothstep(.303,.821,filaments);
     float bloom=exp(-abs(w.y-24.)*.0124)*smoothstep(.274,.762,weather.y);
     float depthFog=(.000372+.000919*ground*cloud+.00173*band*smoothstep(.544,.89,filaments));
     float opacity=1.-exp(-leap*depthFog*strength*smoothstep(12.,144.,dist));
     vec3 shade=vec3(.104,.141,.191)+vec3(.051,.061,.076)*weather.x;
     vec3 warm=vec3(.169,.071,.019)*bloom*driftwood*(1.-.379*bridge);
     shade+=warm+vec3(.094,.056,.047)*smoothstep(.48,.753,filaments)*band;
     shade=mix(shade,vec3(.379,.451,.523)+.108*filaments,daylight);
     shade+=vec3(.233,.117,.047)*amber*(.46+.54*band);
     shade+=vec3(.069,.118,.19)*charge*weather.x;
     if(bridge<.5&&daylight<.991){
       // Light from an avenue reaches lower stratus by scattering off rain.
       // Treat whole groups of street lamps as sources, dimmed by higher roofs.
       float wide=1.-smoothstep(29.,139.,abs(w.x));
       float district=textureLod(vapor,.000982*w.xzz+vec3(.33,.67,.42),.14).r;
       float led=smoothstep(.27,.773,district);
       float intersection=exp(-abs(w.y-61.)*.0094);
       vec3 groundLight=mix(vec3(.314,.102,.051),vec3(.066,.169,.304),led);
       vec3 runoff=groundLight*(.244+.942*weather.g)+vec3(.294,.107,.043)*wide;
       shade+=runoff*intersection*(1.-daylight)*(.36+.751*filaments);
     }
     scatter+=visibility*opacity*shade;
     visibility*=1.-opacity;
     if(visibility<.033)break;
   }
   return base*visibility+scatter;
 }
`
