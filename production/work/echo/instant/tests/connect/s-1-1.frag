#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;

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
 }