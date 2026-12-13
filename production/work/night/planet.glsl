mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
vec2 sphereUV(vec3 pt){return vec2(.5+atan(pt.x,pt.z)/tau,.5-asin(clamp(pt.y,-1.,1.))/pi);}
vec3 space(vec3 dir){
 vec2 uv=sphereUV(dir);
 vec3 c=vec3(.006,.012,.025);
 float star=0.;
 for(int i=1;i<=3;i++){
  vec2 p=uv*vec2(574.,287.)*float(i);
  float k=rnd(floor(p));
  vec2 u=fract(p)-.5;
  star+=smoothstep(.964,1.,k)*exp(-dot(u,u)*(213.-float(i)*49.));
 }
 float mist=noise(uv*63.)*.35+noise(uv*137.)*.29+noise(uv*412.)*.22+noise(uv*810.)*.14;
 float band=exp(-sq(dot(dir,normalize(vec3(.73,.14,.25)))*5.6));
 c+=vec3(.22,.29,.43)*pow(mist,2.)*band+vec3(.012,.015,.035)*mist;
 return c+vec3(.88,.95,1.)*star;
}
float hit(vec3 o,vec3 d,float R){
 float a=dot(o,d),b=dot(o,o)-R*R,h=a*a-b;
 if(h<.0)return -1.;
 return -a-sqrt(h);
}
vec3 rings(vec3 p,float t){
 vec3 trails=vec3(0.);
 float width=.00157;
 for(int i=0;i<9;i++){
  float f=float(i);
  vec3 q=p;
  q.xy=turn(f*1.1293)*q.xy;q.yz=turn(.36*sin(f*71.+t*.03))*q.yz;
  if(abs(q.y)>.08)continue;float angle=atan(q.x,q.z)/tau;
  float u=fract(angle-.035*t*(2.+sin(f*3.47))+f*.316);
  float w=abs(q.y);
  float light=exp(-323.*w)*(.2+.8*pow(u,7.));
  light+=exp(-87.*w)*pow(u,95.);
  light+=exp(-170.*w)*pow(u,542.)*2.;
  trails+=light*mix(vec3(1.,.602,.197),vec3(.189,.726,1.),step(.5,sin(f)));
 }
 return trails;
}
void main(){
 float t=age,tall=1.-smoothstep(.7,1.44,aspect);
 vec2 st=(uv-.5)*vec2(aspect,1.);
 vec3 rd=normalize(vec3(st*(1.12+.52*tall),-1.));
 float ascend=smoothstep(0.,14.,t),orbit=smoothstep(11.,22.,t),lunation=smoothstep(21.5,32.,t);
 float pull=smoothstep(.0,11.8,t);
 float high=.139+pow(pull,3.15)*.288+pow(ascend,4.)*.26+orbit*(1.18+.52*tall);
 float incline=mix(.377,1.279,smoothstep(0.,8.75,t))-.67*ascend-.736*orbit;
 float roll=.71-.882*ascend-.42*orbit;
 vec3 ro=vec3(0.,0.,1.+high);
 float farAway=smoothstep(22.,34.94,t);
 if(t>=22.){
  float time=t-22.;
  ro=vec3(0.,0.,3.84+time*.211);
  incline=-.223+.167*farAway;
  roll=-.18+.21*farAway;
 }
 rd.xy=turn(roll)*rd.xy;
 rd.yz=turn(incline)*rd.yz;
 vec3 spin=rd;spin.yz=turn(.19)*spin.yz;spin.xz=turn(t*.034)*spin.xz;
 vec3 col=vec3(0.);
 vec3 sun=normalize(vec3(-.86+1.34*orbit,.167+.401*ascend,-.38-.404*ascend));
 if(t>=22.)sun=normalize(vec3(1.27,.54,.28-.5*farAway));
 float d=hit(ro,rd,1.);if(d<0.)col=space(spin);
 float rad=length(cross(rd,ro));
 float glow=pow(max(0.,dot(sun,rd)),13.);
 float lit=dot(sun,normalize(ro+rd*max(0.,-dot(ro,rd))));
 vec3 blue=vec3(.112,.412,.963);
 if(d>0.){
  vec3 n=normalize(ro+d*rd);
  vec3 s=n;
  s.yz=turn(-.654+.356*ascend-.24*orbit)*s.yz;
  s.xz=turn(1.623-t*.047-.621*orbit)*s.xz;
  if(t>22.)s.xz=turn(-2.4)*s.xz;
  vec2 uv=sphereUV(s);
  float mu=dot(n,sun),ndv=max(0.,dot(n,-rd));
  float daylight=smoothstep(-.124,.182,mu),rim=1.-ndv;
  vec3 surf=texture(globe,uv).rgb;
  vec3 street=texture(night,uv).rgb;
  float water=smoothstep(.019,.083,surf.b-surf.r);
  vec2 shift=vec2(t*.00034,.0);
  float cloud=texture(weather,uv+shift).r;
  float shadows=texture(weather,uv+shift+vec2(.002,.001)).r;
  float cities=max(.0,street.r-.054);
  float grain=rnd(floor(uv*vec2(25600.,12800.)));
  cities*=mix(.116+1.26*grain*grain,1.,smoothstep(.35,.84,d));
  float highlight=pow(max(dot(reflect(rd,n),sun),0.),54.);
  vec3 day=surf*(.43+.77*pow(max(mu,0.),.43))*(1.-.65*shadows);
  day+=vec3(.862,.619,.356)*highlight*water;
  day=mix(day,vec3(.98,.96,.936)*(.234+.7*sqrt(max(.0,mu))),pow(cloud,.86)*.98);
  day=day*vec3(1.08,1.22,1.36);
  vec3 dark=surf*.147*vec3(.64,.79,1.33)+vec3(.041,.072,.101)*cloud;
  float activation=smoothstep(1.22,3.4,t+.48*sin(s.x*87.));
  vec3 lights=vec3(1.,.552,.162)*2.12*pow(cities,1.18)+street*vec3(.34,.39,.53);
  dark+=lights*(.71+.76*activation)*(1.-cloud*.492);
  col=mix(dark,day,daylight);
  float scattered=pow(rim,2.7);
  col=mix(col,blue*.79+vec3(.26,.326,.48),scattered*(.09+.83*daylight));
  col+=vec3(.07,.176,.332)*pow(rim,1.7)*(.54+.45*mu);
  col+=vec3(1.,.344,.07)*exp(-abs(mu)*10.)*pow(rim,2.8);
 }
 if(dot(rd,ro)<0.){
   vec3 atm=mix(vec3(1.,.341,.111),vec3(.189,.553,1.),smoothstep(-.083,.165,lit));
   float sunrise=smoothstep(-.76,.15,lit);
   float dist=rad-1.;
   float glow=exp(-abs(dist)*243.)*.69+exp(-abs(dist)*53.)*.25;
   col+=atm*glow*(.38+.84*sunrise);
 }
 if(t>11.&&t<22.){
   float d1=hit(ro,rd,1.097);
   if(d1>0.)col+=rings((ro+d1*rd)/1.097,t)*smoothstep(11.,16.,t);
 }
 if(t>=22.){
   vec3 origin=vec3(-.02+sin(t*.15)*.048,1.134+.078*farAway,.361-.276*farAway);
   float ray=hit(origin,rd,1.);
   if(ray>0.){
    vec3 n=normalize(origin+rd*ray);
    vec3 s=n;s.xz=turn(t*.064)*s.xz;s.yz=turn(.61)*s.yz;
    vec2 uv=sphereUV(s);
    float a=texture(luna,uv).r;
    float nx=texture(luna,uv+vec2(.00059,0.)).r-a;
    float ny=texture(luna,uv+vec2(0.,.00093)).r-a;
    vec3 hill=normalize(n+vec3(-nx,.0,ny)*1.9);
    float light=dot(hill,sun);
    float k=smoothstep(-.07,.3,light);
    col=vec3(.91,.906,.882)*a*(.15+k*(.78+1.33*light));
    col+=vec3(.067,.104,.184)*a;
   }
 }
 float align=max(dot(rd,sun),0.);
 if(d<0.)col+=vec3(1.,.66,.366)*pow(align,340.)*1.67;
 col+=vec3(1.,.68,.369)*.36*glow;
 if(t>31.){
   float u=smoothstep(31.,35.,t);
   col*=1.-u;
   col+=vec3(.68,.828,1.)*.058/(.018+length(st))*sin(pi*u);
 }
 frag=vec4(col,1.);
}






