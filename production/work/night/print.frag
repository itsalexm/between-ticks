uniform float aspect;
in vec2 uv;
out vec4 frag;
uniform sampler2D picture,bloom;
uniform vec2 res;
uniform float nose,speed,aux;uniform sampler2D echo;
vec3 light(vec2 p,float side){
 vec3 delta=vec3(side*1.046,1.48,nose)-eye;
 float d=dot(forward,delta);
 vec2 l=vec2(dot(right,delta),dot(up,delta))/max(.001,d)/zoom*.5;
 vec2 diff=p-l;
 float mag=length(diff)*max(.9,zoom*2.),str=4.6/(5.+max(.1,d)*.25);
 float glow=.006/(.003+mag*mag);
 glow+=.67*exp(-92.*mag)+.043*exp(-3.3*mag);
 glow+=.76*exp(-abs(diff.y)*241.-4.6*mag);
 return vec3(1.,.724,.442)*str*glow*smoothstep(.0,1.2,d);
}
vec3 hyper(vec2 p,vec3 city,float r){
 float f=smoothstep(43.,51.,T);
 float rim=min(.372,aspect*.369)*smoothstep(44.1,48.41,T)+1.91*pow(smoothstep(49.1,52.49,T),4.);
 float theta=atan(p.y,p.x);
 float a=theta+T*.17;
 float off=r-rim;
 vec3 acc=vec3(0.);
 float flank=pow(.51+.49*cos(a*2.1+.41),4.);
 for(int i=0;i<3;i++){
   float m=float(i);
   float n=theta/tau*(388.+284.*m)+m*47.;
   float h=rnd(vec2(floor(n),m));
   float s=fract(.167/log(1.0001+max(.012,r))*(2.+h)+T*(.51+h*.82)+h*67.);
   float streak=exp(-18.*abs(fract(n)-.5))*smoothstep(.6,1.,s)*step(.49,h);
   acc+=mix(vec3(1.,.442,.112),vec3(.308,.632,1.),fract(h*393.))*streak;
 }
 float ribbon=abs(off-.012*sin(2.*a+T)-.017*sin(a*5.));
 float warp=noise(vec2(r*151.+sin(a*2.)*9.-T*5.,cos(a)*4.+T*2.));
 float gas=noise(vec2(sin(a)*13.+r*71.,cos(a)*13.-T*3.));
 vec3 amber=mix(vec3(1.,.358,.106),vec3(.124,.587,1.),smoothstep(-.6,.65,sin(a)));
 vec3 light=amber*(.37+flank)*(.064/(.013+ribbon))*(.25+gas*warp*3.)+vec3(1.,.84,.65)*exp(-112.*ribbon);
 vec3 bg=city*(1.-.82*f)+acc*(.37+r*3.)*f;
 bg+=light*f;
 float horizon=smoothstep(-.016,.0,off);
 vec2 tunnel=p/max(.035,rim);
 float depth=1.-length(tunnel);
 float roll=.35*(1.-smoothstep(48.,51.94,T))-.68*depth;
 vec2 lens=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*tunnel;
 vec2 innerUV=.5+lens/vec2(aspect,1.)*max(.26,aspect*.32)*(1.-.49*depth);
 vec3 memory=texture(echo,innerUV).rgb;
 vec3 portal=memory*smoothstep(47.39,50.32,T)*smoothstep(.003,.51,depth);
 bg=mix(vec3(.004,.008,.022)+light*.012*horizon+portal,bg,horizon);
 return bg;
}
void main(){
 vec2 p=(uv-.5)*vec2(aspect,1.),q=uv-.5;
 float r=length(p);
 float f=smoothstep(43.,49.,T)*(1.-smoothstep(52.28,52.41,T));
 float scale=.96+.03*r*r;
 vec2 u=.5+q*scale*(1.-min(.082,speed*.32));
 if(f>0.)u=.5+q*scale*(1.-.11*f/(.063+r*r));
 float wet=0.;
 if(aux==0.&&T>11.52&&T<29.){
  float rain=smoothstep(11.52,13.4,T)*(1.-smoothstep(24.,29.,T));
  vec2 glass=p*vec2(26.,22.);
  for(int i=0;i<2;i++){
   vec2 g=glass*(1.+float(i)*1.17);
   float column=rnd(vec2(floor(g.x),2.));
   g.y+=T*(.133+column*.296)+.06*sin(T*1.8+column*12.);
   float seed=rnd(floor(g));
   vec2 d=fract(g)-vec2(.24+column*.5,.3+.4*fract(seed*89.));
   d.x+=sin(d.y*7.)*.028;
   float q=length(d*vec2(1.,.778))*(.8+1.26*fract(seed*551.));
   float drop=(1.-smoothstep(.098,.154,q))*step(.814,seed)*rain;
   u+=d*.13*drop;
   wet+=drop*(.144*smoothstep(.041,.104,q)+.77*exp(-1700.*dot(d+vec2(.022,.067),d+vec2(.022,.067))));
  }
 }
 vec3 c=texture(picture,u).rgb;
 vec3 bloomLight=texture(bloom,u).rgb;
 if(speed>0.){
   vec2 delta=(u-.5)*speed*min(1.,r*1.41);
   vec3 total=vec3(0.);
   float j=rnd(gl_FragCoord.xy+T);
   for(int i=0;i<6;i++)total+=texture(picture,u+delta*((float(i)+j)/6.-.42)).rgb;
   c=mix(c,total/6.,.74);
 }
 c.rb=mix(c.rb,vec2(texture(picture,u+q*.003*scale).r,texture(picture,u-q*.003*scale).b),.42);
 c+=bloomLight*(.18+.229*sat(1.-c.g));
 if(station>.5&&T<3.){
  c+=light(p,-1.)+light(p,1.);
 }
 if(f>0.)c=mix(c,hyper(p,c,r),smoothstep(43.,47.,T));
 c+=vec3(.69,.81,1.)*wet*.64;
 c*=1.083-.33*r*r;
 c=max(vec3(.0),c-vec3(.049,.041,.035));
 c=c*(1.15+.063*c)/(1.+.301*c);
 c=mix(vec3(dot(c,vec3(.214,.714,.072))),c,1.097);
 c=pow(max(c,vec3(.0)),vec3(.92,.96,.971));
 c+=vec3(.006,.012,.018);
 c+=.033*(rnd(gl_FragCoord.xy+fract(T)*43.)-.5);
 c+=vec3(.44,.594,.6)*exp(-sq((T-12.06)*3.3))*.376;
 c+=vec3(1.,.802,.69)*smoothstep(51.47,52.31,T)*(1.-step(52.414,T))*1.21;
 if(T>=52.414)c*=smoothstep(53.568,53.814,T);
 frag=vec4(c,1.);
}






