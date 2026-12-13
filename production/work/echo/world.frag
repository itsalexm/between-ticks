in vec3 P,N,Q;in float localZ;
flat in vec3 base;
flat in vec4 m;
in vec2 tc;
in float dist;
uniform sampler2D concrete,metal,pages,rooms,refl;
uniform vec2 res;
uniform float flip,nose,travel,train,city;
out vec4 frag;
vec2 wallUV(vec3 n){
 vec3 a=abs(n);
 vec3 p=Q;if(train>.5)p.z=localZ;
 return a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;
}
float joint(vec2 uv,float w){
 vec2 edge=abs(fract(uv+.5)-.5),pix=clamp(fwidth(uv),.001,.42);
 vec2 g=1.-smoothstep(vec2(w)-.52*pix,vec2(w)+pix,edge);
 return max(g.x,g.y);
}
vec3 building(vec3 n,vec3 v,float D){
 float seed=m.x*107.4;
 bool side=abs(N.x)>abs(N.z);
 vec2 p=vec2(side?Q.z:Q.x,Q.y);
 float office=step(.51,m.y),hz=2.9+fract(seed)*1.19;
 vec2 f=p/vec2(2.72+1.76*fract(seed*43.),hz)+seed;
 vec2 id=floor(f);
 float row=rnd(vec2(id.y,seed)),u=rnd(id);
 vec2 rim=abs(fract(f)-.5);
 vec2 threshold=mix(vec2(.344,.309),vec2(.494,.409),office);
 vec2 width=clamp(fwidth(f),.0001,.52);
 vec2 d=1.-smoothstep(threshold-width*.55,threshold+width*.55,rim);
 float win=d.x*d.y;
 float line=smoothstep(.417,.451,rim.x)*(1.-smoothstep(.458,.486,rim.x));
 float fins=smoothstep(.379,.407,rim.y)*(1.-smoothstep(.425,.487,rim.y));
 float light=step(.63-.18*office+.22*fract(seed*4.13),u*.68+row*.32);
 float sampleID=floor(256.*fract(u*334.3));
 vec2 atlas=(vec2(mod(sampleID,16.),floor(sampleID/16.))+vec2(fract(f.x),1.-fract(f.y)))/16.;
 vec3 room=textureLod(rooms,atlas,clamp(log2(max(width.x,width.y)*95.),0.,6.)).rgb;
 vec3 tint=mix(vec3(1.,.588,.267),vec3(1.,.813,.581),fract(u*24.));
 tint=mix(tint,mix(vec3(.4,.867,.985),vec3(.874,.94,1.),fract(u*20.)),step(.58,fract(seed*.88+row*.25+.2*u)));
 vec3 lamp=room*tint*light*(1.1+1.3*fract(u*13.));
 vec3 sky=environment(reflect(-v,n),4.5);
 float outside=smoothstep(-19.,69.,Q.y)*(.53+.47*sat(n.z+n.x*.3));
 vec3 c=base*(.229+.39*outside)*vec3(.674,.8,1.)*(.66+.34*row);
 vec3 glass=vec3(.015,.039,.059)+sky*vec3(.33,.46,.55)*(.16+.84*outside);
 c=mix(c,glass+lamp*.877,win);
 c*=.81+.25*texture(concrete,p*.032).r;
 c+=vec3(.41,.478,.538)*(fins*.22+line*.18)*smoothstep(-4.,13.,Q.y);
 c*=1.-.48*sat((rim.y-.354)*7.)*step(.24,row);
 c+=vec3(.95,.45,.12)*pow(max(0.,dot(normalize(vec3(-.6,.1,.8)),n)),4.)*twilight*outside*.42;
 if(abs(N.y)>.82)c=base*(.19+.46*twilight)*(.54+texture(concrete,Q.xz*.11).r*.54);
 c*=mix(.19,1.,smoothstep(-115.,-22.,Q.y));
 return c;
}
void main(){
 if(flip>.5&&P.y<1.11)discard;
 vec3 surfaceEye=eye;if(flip>.5)surfaceEye.y=2.2-eye.y;
 vec3 v=surfaceEye-P;float D=length(v);v/=max(D,.0001);
 vec3 n=normalize(N);
 if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n);
 float fr=pow(1.-max(0.,dot(n,v)),3.);
 float z=Q.z;
 vec2 p=wallUV(n);
 float k=m.w;
 vec3 c=base;
 float tunnel=station>.5?0.:1.-smoothstep(-16.,2.,-z);
 float outside=station>.5?0.:1.-tunnel;
 vec3 h=texture(metal,p*.239).rgb;
 float grime=texture(concrete,p*.186).r;
 float block=mod(z+3.89+3.,6.)-3.;
 float pool=.47+.53*exp(-block*block*.43);
 vec3 light=vec3(.22,.271,.299);
 if(station>.5){
  float isWarm=smoothstep(6.,9.,-P.x);
  float x=min(abs(P.x+2.24),min(abs(P.x+5.42),abs(P.x-2.21)));
  float L=pool*exp(-x*x*.23);
  light+=mix(vec3(.663,.952,.95),vec3(1.,.64,.35),isWarm)*(.13+L*.94)*(.66+.33*n.y);
  light+=vec3(.914,.303,.064)*exp(-.16*sq(P.z)-.51*sq(P.x+4.72)-.23*sq(P.y-4.21));
  light+=vec3(.58,.25,.108)*exp(-.55*sq(P.x-3.25))*pool;
  light*=.22+.78*smoothstep(-.26,1.66,P.y);
  light*=1.-.6*smoothstep(5.11,5.63,P.y);
  float lamp=exp(-.075*sq(P.z-nose-3.))*.77+exp(-.11*max(P.z-nose,0.))*step(nose,P.z);
  light+=vec3(.87,.491,.231)*lamp*exp(-.13*P.x*P.x);
  if(train>.5)light+=vec3(.4,.38,.31)*(.37+pool*.45);
 }else{
  float gap=mod(z+1.+6.,12.)-6.,gap2=mod(z+6.+6.,12.)-6.;
  float a=exp(-.32*gap*gap-.088*sq(P.x+3.21));
  float b=exp(-.32*gap2*gap2-.063*sq(P.x-7.21));
  vec3 torch=vec3(1.,.522,.163)*(a*1.58+b*1.45)+vec3(.336,.71,.92)*exp(-.23*sq(mod(z+10.,12.)-6.)-.052*sq(P.x))*.77;
  light=mix(vec3(.117,.16,.2)+torch,vec3(.478,.589,.711)+vec3(.461,.264,.138)*twilight,outside);
  light*=.78+.216*n.y+.14*n.z;
  light+=vec3(.193,.235,.274)*exp(-.00043*D*D)*sat(.89-.07*abs(P.x));
  light+=vec3(.61,.229,.091)*smoothstep(328.,379.,-z)*(1.-smoothstep(626.,690.,-z))*.46;
 }
 c*=mix(1.,.45+h.r*.92,.2+m.x*.67)*(.85+.3*grime);
 if(k==2.)c*=grime*1.55;
 if(k==3.){
  vec2 tile=p/vec2(.328,.167);tile.x+=.5*mod(floor(tile.y),2.);
  c*=.895+.22*rnd(floor(tile));c*=1.-.3*joint(tile,.018);
 }
 if(k==4.)c*=.66+h.r*.53;
 if(k==10.||k==6.){
  vec2 fv=Q.xz;
  float run=abs(mod(Q.x+2.19,4.38)-2.19);
  float scruff=texture(concrete,fv*1.16).r;
  float ballast=noise(fv*29.)*.58+.19+scruff*.43;
  float tied=abs(fract(z/.631)-.5);
  float strip=1.-smoothstep(.156,.234,tied);
  float s=clamp(fwidth(z)*.91,0.,1.);
  strip=mix(strip,.394,s);
  c=base*ballast*ballast*(.67+1.05*grime);
  if(k==6.){
   vec3 slat=vec3(.4,.305,.218)*(.51+grime*.48+.305*rnd(vec2(floor(z/.631),.28)))*(.59+scruff*.51);
   c=mix(c,slat,strip);
   float clip=1.-smoothstep(.092,.142,abs(run-.75));
   c=mix(c,vec3(.122,.092,.078),strip*clip);
   c*=.46+.44*smoothstep(.0,.27,abs(run-.75));
  }
 }

 c*=light;
 float shine=m.x*(1.-m.y*.81)*(.32+.68*fr);
 if(station>.5){
  vec3 b=vec3(.054,.104,.116);
  float y=max(r.y,.001);
  vec3 hit=P+r*((4.92-P.y)/y);
  float l=abs(mod(hit.z+3.89+3.,6.)-3.);
  float w=min(abs(hit.x+2.24),min(abs(hit.x+5.42),abs(hit.x-2.21)));
  b+=vec3(.886,.981,.94)*exp(-w*w*8.)*(1.-smoothstep(1.73,2.5,l))*smoothstep(.08,.23,y)*2.;
  b+=vec3(1.,.58,.159)*exp(-1.38*abs(hit.z)-.38*abs(hit.x+4.));
  c+=b*shine;
  if(k==1.){
   vec2 tile=P.xz/.754;
   float grout=joint(tile,.004);
   float puddle=texture(concrete,P.xz*.088).r;
   vec2 relief=vec2(grime-.49,h.r-.51);
   vec2 pixel=gl_FragCoord.xy/res;
   vec2 d=(relief*.021+.002*vec2(sin(P.x*74.),cos(P.z*76.)))*vec2(.34,1.)*(.31+sat(D*.086));
   vec3 mirror=texture(refl,pixel+d).rgb;
   vec3 slab=vec3(.23,.251,.258)*(.74+.43*grime+.29*rnd(floor(tile)));
   float wet=smoothstep(.34,.65,puddle+.128*grime);
   float edge=-P.x-1.632;
   if(edge<.495){
     vec2 pts=fract(P.xz/.063)-.5;
     float bump=1.-smoothstep(.14,.29,length(pts));
     slab=vec3(1.,.624,.077)*(.89+.12*bump+.33*pts.y*bump)*(.76+.41*grime);wet*=.42;
   }
   if(edge<.056||abs(edge-.555)<.032)slab=vec3(.79,.73,.568);
   c=mix(slab*light,mirror,.164+fr*.359+wet*.317);
   c*=1.-.44*grout;
   c*=1.-.65*exp(-2.*sq(P.x+6.36)-1.65*sq(mod(P.z+2.64+3.,6.)-3.));
  }
 }else{
  vec3 sky=environment(r,3.5);
  c+=shine*mix(vec3(.164,.142,.12),sky,outside)*.78;
  if(k==5.)c+=mix(vec3(.52,.382,.15),sky,outside)*.265;
 }
 if(station<.5&&k!=7.&&k!=8.&&city==0.){
   float lightBand=mod(z+.21*Q.x,24.);
   float shadow=.61+.39*smoothstep(0.,1.64,abs(lightBand-11.56));
   float arch=abs(mod(z+.66*Q.x,16.)-8.);
   shadow*=1.-.62*(1.-smoothstep(.71,1.9,arch))*step(362.,-z)*step(-z,682.);
   shadow*=.69+.31*smoothstep(.12,.88,noise(vec2(-z*.033,.13*Q.x)));
   c*=shadow;
   if(k==5.)c+=vec3(.77,.576,.301)*smoothstep(.04,.91,twilight)*exp(-.17*sq(Q.x))*(.234+grime);
   if(train>.5)c*=.64+.33*pool;
 }
 c+=base*m.z;
 if(k==7.){
  vec3 face=texture(pages,tc).rgb;
  c=face*m.z*(.84+light*.22);
 }
 if(k==8.)c=building(n,v,D);
 if(k==9.){
  vec2 street=fract(Q.xz/vec2(62.,41.));
  float s=min(abs(street.x-.5),abs(street.y-.5));
  c=mix(vec3(.047,.064,.088),vec3(1.,.433,.146)*(.518+grime),exp(-s*66.));
 }
 if(station>.5){
  float fog=1.-exp(-.022*D);
  vec3 air=vec3(.048,.091,.114)+vec3(.17,.11,.055)*exp(-.002*sq(P.z-nose));
  c=mix(c,air,fog);
 }else{
  vec3 air=mix(vec3(.06,.071,.078),fogColor(-v),outside);
  float fog=1.-exp(-D*mix(.012,mix(.00298,.00123,smoothstep(27.,37.,T)),outside));
  c=mix(c,air,fog);
 }
 if(k==12.)c=mix(vec3(.056,.044,.047),fogColor(-v),sat(D*.0014));
 frag=vec4(max(vec3(0.),c),1.);
}







