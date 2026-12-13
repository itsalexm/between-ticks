function makeCrystal(){
 // A single dendrite in a moving frame. Distances are in radii of the
 // specimen, +Z toward the camera. The city occupies the basal plane.
 const PI6=PI/6,turn=PI/3,signs=[-1,1],surface=.033
 function grow(level,variant){
  const R=rng(7361+variant*97),verts=[],idx=[]
  function facet(a,b,c,d,style,seed,v0=0,v1=1,u0=0,u1=1){
   let n=norm(cross(sub(b,a),sub(c,a))),id=verts.length/10
   let put=(pt,u,v)=>verts.push(...pt,...n,u,v,style,seed)
   put(a,u0,v0);put(b,u1,v0);put(c,u1,v1);put(d,u0,v1)
   idx.push(id,id+1,id+2,id,id+2,id+3)
  }
  function ring(r,h,w,z,style,s=0){
    let outline=style===0||level?[[0,0],[1,0]]:
      [[0,.044],[.059,.027],[.13,.014],[.192,.025],[.274,.009],[.35,.004],[.394,.012],[.456,-.003],
       [.5,.028],[.541,.004],[.596,.009],[.654,.006],[.722,.013],[.809,.031],[.867,.012],[.942,.028],[1,.044]]
    for(let j=0;j<6;j++){
      let a=turn*j,b=a+turn
      function p(rad,H,i){
       let [t,d]=outline[i]
       let edge=sm(.283,.356,rad)
       let l=rad+edge*d
       return [l*mix(cos(a),cos(b),t),l*mix(sin(a),sin(b),t),H+.367*d*edge]
      }
      for(let i=1;i<outline.length;i++)facet(p(r,h,i-1),p(w,z,i-1),p(w,z,i),p(r,h,i),style,s)
    }
  }
  function plate(x,y,r,z,s){
   let width=r*.197
   for(let j=0;j<6;j++){
    let p=(w,h,t)=>[x+w*cos(t),y+w*sin(t),h]
    let a=turn*j,b=a+turn
    facet(p(0,z,a),p(r-width,z,a),p(r-width,z,b),p(0,z,b),2,s)
    if(!level)facet(p(r-width,z,a),p(r,z-width*.78,a),p(r,z-width*.78,b),p(r-width,z,b),3,s)
   }
  }
  // Hollow prism ribs. Successive growth fronts leave long grooves and
  // sloping facets on either side of the narrow channel at the crown.
  function rib(x,y,a,len,w,z,order,seed){
    const ux=cos(a),uy=sin(a)
    if(level===2||order===3){
     let p=(t,v)=>[x+ux*len*t-uy*w*v,y+uy*len*t+ux*w*v,z+w*(v===0?.69:.08)]
     facet(p(0,-.36),p(.71,-.8),p(1,0),p(.47,1.),2,seed)
     return
    }
    let h=w*(.428+.362*seed)
    let rows=order===0?[[0,.78,.31],[.059,1.74,.87],[.112,1.257,.773],[.182,.882,.852],[.225,1.326,.729],
      [.274,.829,.902],[.446,.668,1],[.506,1.116,.84],[.612,.692,.97],[.749,.538,.783],[.829,.794,.59],[.903,.458,.64],[.949,.516,.51],[1,.028,.03]]:
      order===1?[[0,.706,.441],[.134,1.026,.64],[.332,.793,.889],[.573,1.069,.817],[.833,.51+.297*seed,.661],[1,.027,.054]]:
      [[0,.861,.397],[.48+.324*seed,.953,.697],[1,.033,.074]]
    let section=order===0?[[-1,-.088],[-.941,.37],[-.637,.73],[-.553,.46],[-.171,1],[0,.444],[.192,.93],[.528,.48],[.681,.76],[.914,.297],[1,-.124]]:
      order===1?[[-1,-.119],[-.761,.491],[-.1,1],[.641,.451],[1,-.113]]:[[-1,.0],[0,1],[1,.0]]
    if(level===1){
     rows=[[0,.657,.13],[.547+seed*.23,1,.937],[1,.04,.171]]
     section=[[-1,.03],[0,1],[1,.03]]
    }
    const point=(i,j)=>{
     let [t,r,height]=rows[i],[v,yh]=section[j]
     let lean=sin(seed*14.489+t*18.17)*.087
     let run=t*len,across=(v+lean)*r*w
     return [x+ux*run-uy*across,y+uy*run+ux*across,z+h*(height+yh-1)+len*.009*lean]
    }
    for(let i=1;i<rows.length;i++)for(let j=1;j<section.length;j++){
      let edge=j===1||j===section.length-1
      facet(point(i-1,j-1),point(i,j-1),point(i,j),point(i-1,j),edge?3:2,seed,
        section[j-1][0],section[j][0],rows[i-1][0],rows[i][0])
    }
  }
  let layers=level?[[0,surface],[.291,surface],[.359,.002]]:
    [[0,surface],[.283,surface],[.287,.027],[.299,.032],[.305,.029],[.314,.038],[.33,.026],[.349,.029],[.357,.018],[.361,.009]]
  for(let i=1;i<layers.length;i++)ring(...layers[i-1],...layers[i],i===1?0:1,i*.149)
  for(let j=0;j<6;j++){
    let a=j*turn,u=cos(a),v=sin(a),end=.987+R()*.028
    let wide=[.032,.062,.03,.041,.046,.031,.06,.027][variant]
    rib(.298*u,.298*v,a,end-.298,wide,.017,0,.236+.35*R())
    // The widths follow the weather history shared by all six arms.
    // Minor fractures and peripheral growth are independent per branch.
    const fern=[[.342,.113],[.381,.178],[.421,.354],[.488,.119],[.533,.068],[.581,.288],
      [.628,.209],[.678,.077],[.715,.192],[.758,.135],[.801,.052],[.833,.095],[.886,.056],[.924,.034]]
    const rows=[
     fern,
     [[.34,.137],[.427,.389],[.496,.246],[.541,.173],[.636,.061],[.737,.169],[.816,.08]],
     [[.373,.162],[.479,.224],[.574,.079],[.639,.138],[.836,.146]],
     [[.375,.176],[.558,.253],[.713,.091],[.873,.036]],
     [[.34,.149],[.427,.262],[.488,.379],[.538,.293],[.608,.171],[.738,.144],[.826,.115],[.887,.052]],
     [[.362,.221],[.417,.344],[.487,.056],[.519,.247],[.592,.16],[.664,.288],[.757,.077],[.807,.116],[.892,.044]],
     [[.341,.219],[.464,.384],[.684,.172]],
     [[.374,.135],[.675,.221]]
    ][variant]
    let count=rows.length
    for(let k=0;k<count;k++){
      let r=rows[k][0]+(R()-.5)*.013
      let length=rows[k][1]
      for(let s of signs){
       let b=a+s*turn,ext=length*(.875+.221*R())
       let w=(.0068+length*.038)*(.847+R()*.391)*wide/.032
       let x=r*u,y=r*v
       rib(x,y,b,ext,w,.011+R()*.008,1,R())
       if(level===0){
        let twigs=round(ext*18)
        for(let m=0;m<twigs;m++){
         let f=.201+(.761*(m+.63*R())/twigs)
         let xx=x+ext*f*cos(b),yy=y+ext*f*sin(b)
         for(let d of [-1,1]){
          let tip=(.032+.281*ext)*(.613+.77*R())*(1.-.617*f)
          if(d===-1)tip*=min(1,(r-ext)*7.837)
          if(tip<.014||R()<.079)continue
          const dir=b-d*s*turn
          rib(xx,yy,dir,tip,.0024+.044*tip,.0113,2,R())
          if(tip>.051)for(let jj of [.349,.677]){
            let tx=xx+tip*jj*cos(dir),ty=yy+tip*jj*sin(dir)
            rib(tx,ty,b,tip*(.144+R()*.238),.0029,.01,3,R())
          }
         }
        }
        if(R()>.57)plate(x+.812*ext*cos(b),y+.812*ext*sin(b),w*(.517+R()*.47),.024+R()*.008,R())
       }else if(level===1&&length>.164){
        for(let m=0;m<(variant>3?4:2);m++){
         let f=.31+m*(variant>3?.156:.368)
         let xx=x+ext*f*cos(b),yy=y+ext*f*sin(b)
         rib(xx,yy,a,ext*(.531+.113*R())*(1.-.683*f),w*.58,.008,3,R())
         if(variant>3)rib(xx,yy,b+s*turn,ext*.267,w*.412,.008,3,R())
        }
       }
      }
    }
    if(level===0){
     let b=a+PI6
     rib(.22*cos(b),.22*sin(b),b,.182,.012,.027,1,R())
     for(let i=0;i<3;i++){
      let r=.301+i*.038
      for(let s of signs)rib(r*cos(b),r*sin(b),b+turn*s,.057-i*.011,.004,.026,2,R())
     }
     for(let i=0;i<5;i++){
      let d=.405+R()*.491,w=.01*(R()-.5)
      plate(d*u-w*v,d*v+w*u,.0018+R()**2*.006,.027+R()*.004,R())
     }
     for(let i=0;i<22;i++){
      let d=.373+R()*.593,s=R()<.5?-1:1
      rib(d*u,d*v,a+turn*s,.032+R()*.052,.0026+R()*.0038,.0128,2,R())
     }
    }else if(variant===1||variant===4){
     plate(.864*u,.864*v,variant===4?.097:.123,.047,R())
    }
  }
  return mesh(verts,[3,3,4],idx)
 }
 const queen=grow(0,0),needles=grow(1,2),petals=grow(1,1),cloud=grow(2,3)
 const dawn=grow(1,4),rime=grow(1,5),stars=grow(2,6),needlets=grow(2,7)
 const shared=`
 uniform float t,ar,zoom,focus,iris,door,melt,land,storm,turnX,turnY,spin,stage;
 uniform vec2 res,hub;
 const vec3 gold=vec3(1.,.608,.217),moon=vec3(.481,.754,1.);
 const float tau=6.28318530718;
 float sat(float f){return clamp(f,0.,1.);}
 float sq(float f){return f*f;}
 float hash(vec2 p){
   vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1099,.1387));
   v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
 }
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 orient(vec3 a,vec3 e){
   a.xy=turn(e.z)*a.xy;
   a.yz=turn(e.x)*a.yz;
   a.xz=turn(e.y)*a.xz;
   return a;
 }
 vec3 rotation(){return vec3(turnX,turnY,spin);}
 vec4 project(vec3 p){
   float d=focus-p.z;
   return vec4(p.xy/(zoom*vec2(ar,1.)),d-.061,d);
 }
 vec3 etchPin(vec2 u){
    vec2 q=(u-.5)*vec2(max(ar,1.),max(1./ar,1.));
    float r=length(q);
    return vec3(.008,.016,.036)+vec3(.061,.174,.317)*exp(-4.8*r)+vec3(.317,.639,1.)*exp(-25.*r*r)+vec3(1.,.987,.946)*(1.-smoothstep(.073,.169,r));
 }
 vec2 stationUV(vec2 uv){
   float s=smoothstep(8.22,11.235,t);
   vec2 center=mix(vec2(.414,.558),vec2(.393,.415),s);
   center+=vec2(-.011,.062)*smoothstep(11.027,12.21,t);
   float travel=.473-.182*s;
   return center+(uv-.5)*vec2(ar*.75,-1.)*travel*min(1.,2.15/ar);
 }
 `
 const environment=program(quadShader,shared+`
 in vec2 uv;
 uniform sampler2D platform,skyMap,concrete;
 out vec4 frag;
 void main(){
   if(t>=11.751){
    frag=vec4(etchPin(uv),1.);
    return;
   }
   vec2 p=(uv-.5)*vec2(ar,1.);
   vec2 skyuv=vec2(.45,.273)+p*vec2(.211,-.187)+vec2(.018*sin(t*.32),-.018*t);
   vec3 sky=textureLod(skyMap,skyuv,4.7).rgb;
   float cloud=textureLod(concrete,p*.29+vec2(t*-.012,-t*.074),3.16).r;
   vec2 diagonal=p+vec2(.247+.39*sin(t*.466),.113+.26*cos(.669*t));
   float shaft=exp(-4.78*sq(diagonal.x-.36*diagonal.y));
   vec3 c=vec3(.012,.033,.067)+vec3(.062,.099,.134)*sky;
   c+=vec3(.079,.154,.21)*shaft*(.37+cloud*.86);
   c+=vec3(.048,.029,.027)*exp(-sq(p.y+.31)*7.171);
   vec2 gate=(uv-.5)*vec2(max(ar,1.),max(1./ar,1.));
   float r=length(gate);
   vec3 violet=vec3(.016,.021,.041)+vec3(.048,.091,.149)*exp(-2.74*r);
   float glint=exp(-11.*abs(gate.x-.227*gate.y+.41))*exp(-2.*r);
   violet+=vec3(.374,.181,.061)*(.35+cloud)*glint;
   c=mix(c,violet,smoothstep(7.855,10.371,t));
   frag=vec4(c,1.);
 }`,'December air')
 const crystal=program(shared+`
 layout(location=0) in vec3 position;
 layout(location=1) in vec3 normal;
 layout(location=2) in vec4 traits;
 uniform float group;
 out vec3 L,N,P;
 out vec2 uv;
 flat out vec4 attr;
 void main(){
   float i=float(gl_InstanceID),id=i+group*131.;
   vec3 p=position,offset=vec3(hub,0.),angles=rotation();
   float scale=1.,theme=0.;
   if(group==4.||group==5.){
    float wide=smoothstep(.59,1.834,ar);
    if(group==4.){
      float dt=t-5.585;
      offset=vec3(-1.479-.248*wide-.742*dt-.581*sq(max(.0,dt)),.288+dt*.937,11.214+.663*sin(dt*1.29));
      scale=.926+.118*wide;
      angles=vec3(.154-.386*dt,-.194+.513*dt,.091+.318*dt);
      theme=.753;
    }else{
      float dt=t-7.588;
      offset=vec3(1.671+.168*wide+.352*dt,-.205+.899*dt,15.956-.275*dt);
      scale=.917+.156*wide;
      angles=vec3(.214+.566*dt,.145-.273*dt,-.192-.471*dt);
      theme=.121;
    }
    // Keep the two close passes above and below the subject on a phone.
    float wideFrame=smoothstep(.71,1.766,ar);
    offset.xy=turn(-1.5707963*(1.-wideFrame))*offset.xy;
    offset.x*=min(1.,ar/1.778);
    offset.y*=mix(group==4.?.683:.607,1.,wideFrame);
    offset.z*=min(1.,ar);
    scale*=.744+.256*wideFrame;
   }else if(group>.5){
    float a=hash(vec2(id,1.73)),b=hash(vec2(id,4.102)),c=hash(vec2(id,9.23)),f=hash(vec2(id,2.27));
    float far=step(2.5,group);
    float ang=tau*fract(id*.61803)+.343*c;
    float r=mix(1.931+8.02*b,3.859+16.523*b,far);
    float dt=t-6.654;
    vec2 start=vec2(cos(ang),sin(ang))*r;
    vec2 sway=vec2(1.11*sin(dt*.74+c*12.)+.19*sin(dt*2.553+id),.813*cos(dt*1.26+b*8.));
    vec2 drift=vec2(dt*(a-.425),dt*(f-.561)*1.484);
    vec2 relative=start+sway+drift;
    float hole=1.851-.313*storm;
    relative+=normalize(relative+vec2(.0001))*max(.0,hole-length(relative));
    float depth=mix((a-.51)*13.84,-3.5-c*21.83,far);
    relative+=(1.-smoothstep(1.84,4.398,t))*start*2.3;
    relative.y+=9.318*smoothstep(8.057,10.476,t);
    offset=vec3(relative,depth+1.31*sin(.667*dt+6.*c));
    scale=mix(.494+.716*f,.211+.726*a,far);
    angles=vec3(.18+1.084*sin(dt*.822+a*14.),1.23*cos(dt*(.841+.276*b)+c*18.),id+dt*(b-.5)*2.02);
    theme=.021+.979*hash(vec2(id,27.421));
    // Each winter has its own ratio of basal plate to needle growth.
    float localR=length(p.xy),growth=.663+.848*theme;
    float sector=floor(atan(p.y+.000001,p.x+.000001)*.95493+.5);
    float whorl=hash(vec2(sector*.127,id));
    p.xy*=mix(.71+.627*c,growth+.162*whorl,smoothstep(.333,.931,localR));
    p.z+=.051*(whorl-.5)*localR;
   }
   L=p;uv=traits.xy;
   if(group==4.||group==5.)p.xy*=1.+.497*(1.-smoothstep(.322,1.08,length(p.xy)));
   attr=vec4(traits.zw,theme,group);
   P=offset+orient(scale*p,angles);
   N=orient(normal,angles);
   gl_Position=project(P);
 }`,shared+`
 in vec3 L,N,P;
 in vec2 uv;
 flat in vec4 attr;
 uniform sampler2D city,platform,skyMap,metal,concrete,backdrop;
 out vec4 frag;
 vec3 winter(vec2 u,float f){
   if(f>.5)u.x=1.-u.x;
   if(f>0.)u+=vec2(.094*(f-.5),.052*(f-.5));
   bool passing=attr.w==4.||attr.w==5.;
   vec3 c=texture(city,clamp(u,.001,.999),passing?-.518:0.).rgb;
   if(passing){
    vec3 hue=attr.w==4.?vec3(1.418,.871,.543):vec3(.681,1.011,1.277);
    vec3 air=attr.w==4.?vec3(.159,.051,.017):vec3(.016,.054,.082);
    return max(vec3(.0),c*1.347-.032)*hue+air*smoothstep(.519,.97,u.y);
   }
   if(f>0.){
    vec3 hue=mix(vec3(.481,1.198,1.562),vec3(1.693,.819,.28),f);
    if(f>.867)hue=vec3(1.48,.841,.937);
    c=pow(c+vec3(.006),vec3(.911-.418*f))*hue;
    c+=vec3(.299,.102,.061)*f*smoothstep(.461,.839,u.y);
    c+=moon*(1.-f)*(.058+.061*smoothstep(.513,.922,u.y));
   }
   return c;
 }
 // A single bent viaduct runs at a different time in each winter. Work
 // in train heights on the basal plane so the headlights do not swim as
 // the ice rotates. Compress distance toward the far end of the track.
 float edgeMask(float d,float aa){return 1.-smoothstep(-aa,aa,d);}
 float cabMask(vec2 p,vec2 b,float r,float aa){
   vec2 q=abs(p)-b+r;
   return edgeMask(length(max(q,vec2(.0)))+min(max(q.x,q.y),.0)-r,aa);
 }
 vec3 viaduct(vec3 cityColor,vec2 p,float theme,float grain){
   bool held=attr.w==0.;
   bool nearPass=attr.w==4.||attr.w==5.;
   p/=.056;
   if(theme>.5)p.x=-p.x;
   float scale=1.+.104*p.x;
   float s=log(scale)/.104;
   float h=(p.y+2.146+.274*p.x+.024*p.x*p.x)/scale;
   float aa=clamp(.528*max(fwidth(s),fwidth(h)),.003,.56);
   float open=smoothstep(.977,1.783,t)*(1.-smoothstep(.193,.528,aa));
   if(open<.001||h>2.767)return cityColor;
   // The two close encounters cross the window on their respective
   // beats. Our own train brakes to a stop and never moves again.
   float head=mod(t*(3.89+2.37*theme)+theme*17.937,20.)-7.;
   if(nearPass)head=attr.w==4.?(t-5.54)*7.645:(t-7.568)*8.48;
   if(held)head=-.33-2.839*sq(max(0.,3.117-t));
   float x=s-head;
   vec3 c=cityColor;
   vec3 steel=vec3(.026,.055,.078),snow=vec3(.516,.681,.79);
   vec3 air=mix(vec3(.127,.223,.323),vec3(.543,.311,.198),theme);
   vec3 amber=vec3(1.,.536,.148);
   float lit=exp(-.875*abs(x));

   // Flared supports, cast girders and the two snow-lined railheads.
   if(h<.159){
    float pier=abs(mod(s+.322,2.21)-1.105);
    float support=edgeMask(pier-.124-.499*exp(-4.9*abs(h+.305)),aa);
    float beam=edgeMask(abs(h+.147)-.174,aa);
    float rib=edgeMask(abs(mod(s,.353)-.176)-.024,aa);
    vec3 bridge=steel*(.57+support*.407+rib*beam*.26);
    bridge+=vec3(.081,.137,.166)*edgeMask(abs(h+.246)-.016,aa);
    bridge+=snow*edgeMask(abs(h+.024)-.032,aa)*(.47+.37*grain);
    bridge+=amber*(.17+lit*.77)*exp(-24.*abs(h-.027));
    c=mix(c,bridge,max(support,beam));
   }

   // Behind the cab, articulated coaches follow the same perspective
   // curve. Seat silhouettes interrupt the lit windows and the red belt.
   if(x<-.238&&x> -11.36&&h>-.13&&h<1.64){
    float u=mod(-x-.322,3.66);
    float joint=edgeMask(abs(u-1.83)-1.783,aa);
    float row=edgeMask(abs(h-.663)-.562,aa);
    float top=edgeMask(abs(h-1.247)-.072,aa);
    float base=edgeMask(abs(h-.137)-.093,aa);
    float pane=mod(u,.366)-.183;
    float glass=cabMask(vec2(pane,h-.818),vec2(.136,.202),.043,aa);
    float strip=edgeMask(abs(h-.425)-.084,aa);
    float seat=hash(vec2(floor(u/.366),floor(x/3.66)));
    vec3 lamp=mix(vec3(.45,.282,.147),vec3(1.32,1.019,.637),seat);
    lamp*=.544+.456*smoothstep(.593+.16*seat,.87,h);
    vec3 body=steel+joint*(vec3(.251,.274,.284)*(.713+.077*grain)+.044*lit);
    body=mix(body,vec3(.579,.064,.037),strip*joint);
    body=mix(body,snow*(.518+.157*grain),top*joint);
    body=mix(body,lamp,glass*joint);
    body+=amber*joint*.271*exp(-14.*abs(h-1.109));
    body*=1.-.84*base;
    c=mix(c,body,max(max(base,row),top)*edgeMask(x+.347,aa));
   }

   // The same cab we'll see under the platform clock. Perspective-
   // correct the plate separately from the side of the train.
   vec2 nose=vec2(x,h+.143*x);
   if(abs(x)<.78&&h>-.33&&h<1.63){
    vec2 q=nose-vec2(.0,.696);
    float body=cabMask(q,vec2(.482,.615),.119,aa);
    vec2 gate=vec2(571.,484.)+q*vec2(107.,-111.);
    vec3 front=textureLod(platform,gate/vec2(1024.,768.),max(.0,log2(aa*164.))).rgb;
    front=front*vec3(.787,.91,1.016)+vec3(.003,.01,.023);
    front+=snow*.441*edgeMask(abs(q.y-.592)-.029,aa);
    front+=amber*.333*cabMask(q-vec2(.0,.446),vec2(.246,.047),.028,aa);
    c=mix(c,front,body);
   }
   // Reflections underneath and flares on the two brass headlamps.
   vec2 beam=vec2(abs(nose.x)-.322,nose.y-.431);
   float r=length(beam);
   float lamp=edgeMask(r-.077,aa);
   float trail=exp(-5.13*abs(beam.x)-1.45*abs(beam.y))*smoothstep(.0,.63,-beam.y);
   c+=amber*(exp(-3.53*r)*.79+exp(-6.2*abs(beam.y)-1.375*abs(x))*.374+trail*.59);
   c+=vec3(1.78,1.51,1.17)*lamp;

   // The one fixed red lamp next to June's train is visible long after
   // the passing carriages in the other winters clear their signals.
   vec2 signal=vec2(s-1.421,h-1.518);
   float post=edgeMask(abs(signal.x)-.047,aa)*edgeMask(abs(h-.761)-.799,aa);
   float housing=cabMask(signal+vec2(0.,.129),vec2(.181,.327),.141,aa);
   c=mix(c,steel*.496,max(housing,post));
   vec3 color=held?vec3(1.,.053,.021):vec3(.089,.827,.553);
   float d=length(signal);
   c+=color*(1.14*edgeMask(d-.081,aa)+.69*exp(-5.65*d));
   float veil=clamp(.159-.029*s,.063,.313)*(1.-smoothstep(.129,2.74,h));
   c=mix(c,air,veil);
   return mix(cityColor,c,open);
 }
 void main(){
   vec2 screen=gl_FragCoord.xy/res;
   vec3 V=normalize(vec3(.0,.0,focus)-P);
   vec3 n=normalize(N);if(dot(n,V)<0.)n=-n;
   float k=attr.x,seed=attr.y,theme=attr.z;
   float growth=smoothstep(.412,1.839,t);
   float cloud=step(.5,attr.w);
   float depth=focus-P.z;
   float az=atan(L.y,L.x);
   float hex=length(L.xy)*cos(mod(az,tau/6.)-tau/12.);
   vec2 tooth=L.xy*vec2(4.51,4.27);
   float stria=texture(metal,tooth*.619+seed).g;
   float frost=texture(concrete,L.xy*2.75+seed).r;
   float pebble=cloud>.5?frost:texture(concrete,L.xy*5.612+seed*.123).r;
   if(k>.5&&cloud<.5){
     float bend=(stria-.278)*.102;
     n=normalize(n+vec3(bend,(pebble-.44)*.236,(frost-.481)*.181));
   }
   float hl=1.-sat(dot(n,V));
   float fres=sq(sq(hl));
   vec3 rv=reflect(-V,n);
   vec3 ray=refract(-V,n,.762);
   vec2 roof=vec2(.477+atan(rv.x,-rv.z)/tau,.461-asin(clamp(rv.y,-1.,1.))*.313);
   vec3 env=textureLod(skyMap,roof,2.31+stria*3.16).rgb;
   vec3 cityLight=winter(fract(.5+ray.xy*.339+L.xy*.319),theme);
   vec3 wall=textureLod(platform,fract(vec2(.49,.526)+rv.xy*.43),2.58).rgb;
   vec3 pearl=.5+.5*cos(vec3(.2,2.6,4.6)+22.*hl+stria*8.633+seed*17.+hex*16.51);
   vec3 rim=mix(moon,gold,smoothstep(.481,.901,theme)+land*(1.-cloud)*.674);
   vec3 sheen=vec3(.549,.639,.723)+pearl*vec3(.611,.574,.539);
   float arc=exp(-sq((rv.x+.414*rv.y-.376)*17.77));
   float slit=exp(-sq((rv.y-.37*rv.x+.279)*23.81));
   float high=pow(sat(dot(rv,normalize(vec3(.534,.278,.721)))),59.);
   float pulse=pow(sat(dot(rv,normalize(vec3(-.678,.552,.542)))),114.);
   vec3 spec=(arc*.784+slit*.69+high*1.56)*sheen+gold*pulse*1.56;
   vec3 c;
   if(k<.5){
     vec2 opening=vec2(ar,1.)*.192/max(1.,ar);
     vec2 frame=mix(opening,vec2(.303)*pow(vec2(max(.83,ar),max(1./ar,.83)),vec2(.46)),smoothstep(.077,1.632,t));
     float bent=sq(hex/.27);
     vec2 shift=vec2(.067,.043)*ray.xy+vec2(.041*theme,0.);
     vec2 u=.5+L.xy/(frame*2.)*(1.+.062*growth*bent)+shift*growth;
     vec3 sky=winter(u,theme);
     float ring=smoothstep(.182,.251,hex);
     vec2 fringe=.013*bent*L.xy;
     sky.rb=mix(sky.rb,vec2(winter(u+fringe,theme).r,winter(u-fringe,theme).b),growth);
     vec3 echo=winter(.5+(u-.5)*(.71+.291*stria),theme);
     sky=mix(sky,echo,growth*ring*.256);
     sky=viaduct(sky,L.xy,theme,frost);
     float edge=pow(sat(hex/.25),8.);
     vec3 glow=rim*(.087+.19*stria)+sheen*.086;
     float cracks=smoothstep(.209,.237,hex)*smoothstep(.51,.627,pebble);
     c=sky+growth*(spec*.039+edge*glow+.047*wall*fres+cracks*.094);
     c+=edge*growth*gold*.194*land;
   }else{
     float flutes=uv.y+(.431-frost)*.095;
     float groove=exp(-sq(flutes*18.))+exp(-sq((abs(flutes)-.729)*23.));
     float dots=smoothstep(.518,.732,pebble+frost*.196);
     float lip=smoothstep(.827,.982,abs(uv.y));
     if(k<1.5)lip=1.-smoothstep(.013,.113,min(uv.x,1.-uv.x));
     float bright=.593+.243*frost+.469*dots;
     vec3 through=vec3(.031,.077,.113)+cityLight*(.147+.124*hl);
     if(cloud<.5){
      float scale=.027/(depth*zoom);
      vec2 shift=(ray.xy+.238*n.xy)*scale/vec2(ar,1.);
      vec2 fringe=.103*shift;
      through=texture(backdrop,screen+shift).rgb;
      through.rb=vec2(texture(backdrop,screen+shift+fringe).r,texture(backdrop,screen+shift-fringe).b);
      through*=vec3(.843,.94,1.046);
      through+=cityLight*(.081+.076*hl);
     }
     float silver=.1+.638*fres+.256*lip;
     c=through*(1.-.611*silver);
     c+=env*vec3(.211,.297,.368)*(bright+fres*.57)+rim*.093;
     c+=sheen*(.079*groove+.219*lip+.066*dots+.369*fres);
     c+=wall*(.019+.268*fres+.136*land);
     c+=spec*(.417+.483*stria);
     c+=gold*(.327*land+.186*theme)*(.433+hl)*bright;
     if(k>2.5)c+=rim*(.163+.127*dots)*hl;
     if(k<1.5)c+=cityLight*(.321+.239*dots)+(.056+.081*dots)*sheen;
     c*=.767+.392*stria+.194*frost;
   }
   if(cloud>.5){
    float haze=1.-exp(-max(.0,depth-4.)*.039);
    c=mix(c,vec3(.061,.126,.194),haze);
    if((attr.w==4.||attr.w==5.)&&k>.5)c*=1.047;
   }
   // Alpha carries a focus priority for the two close passes. Their cores
   // resolve first, followed by the frost between the branches.
   float mark=attr.w==4.||attr.w==5.?(k<.5?.063:.308):1.;
   frag=vec4(c,mark);
 }`,'Basal facets')
 // Individual focus discs are projected from the lamps on the station
 // plate. Smaller grains follow independent paths through the cold air.
 const motes=program(shared+`
 uniform float pass;
 out vec2 corner;
 flat out vec3 tint;
 flat out float kind;
 void main(){
   int v=gl_VertexID;
   corner=vec2((v==1||v==2||v==4)?1.:-1.,(v==2||v==4||v==5)?1.:-1.);
   float id=float(gl_InstanceID);
   float a=hash(vec2(id,2.42)),b=hash(vec2(id,1.42)),c=hash(vec2(id,3.42)),s=hash(vec2(id,9.42));
   if(pass<.5){
    float dt=t-6.176;
    float z=.073+18.*b;
    vec2 start=vec2((a-.5)*36.,(c-.5)*27.);
    float relativeSpeed=-.266-2.25*s;
    float fall=dt*relativeSpeed+3.13*storm+7.26*smoothstep(7.81,10.11,t);
    vec2 wind=vec2(dt*.591+.561*sin(dt+c*16.27)+.23*cos(dt*2.7+b*9.12),fall+.21*sin(2.31*dt+a*31.));
    vec2 pos=mod(start+wind+vec2(18.,13.5),vec2(36.,27.))-vec2(18.,13.5);
    vec3 p=vec3(pos,3.32-z);
    vec4 clip=project(p);
    float coc=abs(focus-clip.w)/max(.3,clip.w);
    float width=.0028+.037*c*c;
    float r=width+clip.w*zoom*min(.123,.015*coc);
    vec2 stretch=vec2(1.,1.+storm*.877);
    clip.xy+=r*turn(.173*sin(dt*.86+c*1.42))*(corner*stretch)/(zoom*vec2(ar,1.));
    gl_Position=clip;
    float glimmer=.323+.677*sq(sin(2.176*t+id*2.22));
    float size=sat(width/max(.00001,r));
    float weight=smoothstep(1.024,2.617,t)*(1.-smoothstep(9.631,11.47,t));
    tint=mix(moon,gold,.134+.681*step(.87,a))*glimmer*size*weight*(.482+.726*s);
    kind=0.;
   }else if(pass<1.5){
    int j=gl_InstanceID;
    vec2 loc[12]=vec2[12](vec2(.422,.303),vec2(.249,.299),vec2(.319,.423),vec2(.44,.424),
       vec2(.527,.656),vec2(.598,.667),vec2(.696,.542),vec2(.897,.491),
       vec2(.735,.606),vec2(.771,.557),vec2(.681,.594),vec2(.168,.331));
    vec2 center=stationUV(vec2(.5));
    vec2 point=(loc[j]-center)/(stationUV(vec2(1.))-center);
    float intensity=smoothstep(7.326,9.782,t)*(1.-smoothstep(10.533,11.777,t));
    float size=(.026+.097*a*a)*(1.-.931*smoothstep(10.531,11.871,t));
    gl_Position=vec4(point+size*corner/vec2(ar,1.),.9997,1.);
    tint=gold*intensity*(.614+.512*c);
    kind=1.;
   }else{
    float row=floor(id/6.),sector=mod(id,6.);
    float angle=sector*tau/6.;
    vec2 d=turn(angle)*vec2(1.,0.);
    vec2 xy;
    if(row<.5)xy=.918*d;
    else if(row<1.5)xy=.347*d;
    else xy=.521*d+.31*turn((row<2.5?1.:-1.)*tau/6.)*d;
    vec3 p=orient(vec3(xy,.058),rotation())+vec3(hub,.008);
    vec4 clip=project(p);
    float flash=pow(sat(.5+.5*cos(3.813*t+id*23.717+2.*p.z)),51.);
    float stop=smoothstep(1.219,2.535,t)*(1.-smoothstep(10.194,11.596,t));
    float halo=.137+.18*c;
    if(row==1.&&sector==1.){
     flash+=.751*exp(-sq((t-9.98)*3.716));
     halo=.465;
    }
    clip.xy+=corner*halo/(zoom*vec2(ar,1.));
    gl_Position=clip;
    tint=mix(vec3(.784,.921,1.),gold,.824*land+.141*c)*stop*flash*(.626+.57*s);
    kind=2.;
   }
 }`,`
 in vec2 corner;
 flat in vec3 tint;
 flat in float kind;
 out vec4 frag;
 void main(){
   float r=length(corner);
   float value;
   if(kind<.5){
     value=.881*exp(-4.3*r*r)+.103*(1.-smoothstep(.757,.968,r));
   }else if(kind<1.5){
     value=.427*(1.-smoothstep(.739,.958,r))+.226*exp(-28.*abs(r-.826))+.231*exp(-3.*r*r);
   }else{
     vec2 q=abs(corner);
     value=1.941*exp(-21.53*r)+.538*exp(-88.*q.y-3.56*q.x)+.581*exp(-93.*q.x-6.842*q.y);
     value+=.176*exp(-4.31*r*r)+.361*exp(-78.*abs(q.x-q.y)-6.*r);
   }
   frag=vec4(tint*value,0.);
 }`,'Floating frost')
 const lens=program(quadShader,shared+`
 uniform sampler2D plate,depthMap,platform,concrete;
 in vec2 uv;
 out vec4 frag;
 void main(){
   float d=.0305/max(.00001,1.-texture(depthMap,uv).x);
   float blur=abs(focus-d)/max(.01,d);
   float coc=min(.041,iris*blur);
   if(d>100.)coc*=.337;
   float end=smoothstep(10.465,11.576,t);
   if(d<50.)coc+=.033*end;
   vec2 dims=vec2(ar,1.);
   vec4 field=textureLod(plate,uv,0.);
   vec3 c=field.rgb;
   float isolated=1.-smoothstep(.102,.552,field.a);
   float rack=smoothstep(5.063,5.39,t)*(1.-smoothstep(7.749,8.11,t));
   coc*=1.-isolated*rack;
   if(coc*res.y>.364){
    vec3 sum=c;
    float wt=1.;
    vec2 blade=turn(hash(gl_FragCoord.xy)*tau)*vec2(1.,0.);
    float lod=max(.0,log2(max(.31,coc*res.y*.489)));
    for(int i=0;i<${small?5:9};i++){
     float a=(.529+float(i))/${small?'5.':'9.'};
     blade=mat2(-.73737,.67549,-.67549,-.73737)*blade;
     vec3 sampleCol=textureLod(plate,uv+blade*sqrt(a)*coc/dims,lod).rgb;
     float w=1.+3.13*sq(sampleCol.g);
     sum+=w*sampleCol;wt+=w;
    }
    c=sum/wt;
   }
   if(t>10.08333){
    float lapse=t-10.08333;
    float release=smoothstep(.0,.23,lapse);
    float power=smoothstep(.14,1.57,lapse);
    vec2 normScreen=(uv-.5)*vec2(max(ar,1.),max(1./ar,1.));
    vec2 q=normScreen-vec2(.0,-.021*(1.-power));
    q*=1.-.436*power;
    float r=length(q),angle=atan(q.y,q.x)+.237;
    float hexagon=r*cos(mod(angle,tau/6.)-tau/12.);
    float frost=textureLod(concrete,q*2.431,1.61).r;
    float ablate=hexagon+.024*(frost-.47);
    float front=pow(max(.0,lapse),1.79)*.494;
    float wake=ablate-front;
    float thin=1.-smoothstep(-.009,.007,hexagon-front);
    float flow=1.-smoothstep(-.09,.06,wake);
    float corona=exp(-166.*abs(wake))+.32*exp(-26.*abs(wake));
    vec2 l=q*turn(.337);
    vec2 sprout=vec2(length(l)*cos(mod(angle,tau/6.)-tau/12.),length(l)*sin(mod(angle,tau/6.)-tau/12.));
    float primary=exp(-380.*abs(sprout.y));
    vec2 grid=vec2(sprout.x-.57735*abs(sprout.y),abs(sprout.y)*1.1547);
    vec2 cell=grid*23.7;
    float seed=hash(floor(cell));
    vec2 w=abs(fract(cell+.5)-.5);
    float path=min(w.x,w.y);
    float edge=1.-smoothstep(.012,.096,path);
    float wire=exp(-abs(wake+.022+seed*.112)*17.6)*edge;
    float pinpoint=exp(-137.*dot(w,w));
    float core=exp(-21.*r)*1.206+.33*exp(-r*4.);
    float wakeGlow=exp(-29.*abs(wake-.06));
    vec3 ink=vec3(.042,.079,.129)*(.39+.75*frost)*(.63+seed*.53);
    vec3 blue=vec3(.253,.562,1.),gold=vec3(1.,.47,.087);
    vec3 net=ink+mix(blue,gold,.177+.512*seed)*(wire*.912+edge*.125+(1.53*wire+.173)*pinpoint);
    net+=blue*(.714+.65*frost)*primary*(.372+1.874*wakeGlow);
    float ripple=.011*sin(73.*wake-1.)*exp(-16.*abs(wake-.053));
    c=mix(c,textureLod(plate,uv+q*ripple,1.3).rgb,wakeGlow*release);
    c=mix(c,net,flow*release);
    c+=release*(corona*vec3(.561,.821,1.11)*(.68+1.38*frost)+vec3(.268,.64,1.)*(.46*primary+core));
    c+=gold*release*exp(-345.*abs(q.y)-8.*abs(q.x))*(1.-power);
    float outflow=1.-smoothstep(.017,.813,r-power*1.48+.728);
    float blend=max(outflow*smoothstep(.37,1.59,lapse),smoothstep(1.34,1.666,lapse));
    c=mix(c,etchPin(uv),blend);
   }
   frag=vec4(c,1.);
 }`,'Focus through the glass')

 // The first frame maps one output pixel to one pixel of the preceding
 // renderer. Subsequent frames draw that view right inside the ice.
 let film=null,city=null,sampled=-1
 function capture(time,ar,grade){
   let frame=min(1.35,max(0,time))
   if(sampled===frame&&frame===1.35)return
   scene.bind()
   if(typeof makeMicro==='function'){
     if(!shots.micro)shots.micro=buildShot('micro')
     shots.micro(18+frame,ar,grade,'micro')
   }else{
     if(!shots.sprint)shots.sprint=buildShot('sprint')
     shots.sprint(4.654+.137*frame,ar,grade)
   }
   scene.bind()
   gl.activeTexture(gl.TEXTURE0)
   gl.bindTexture(gl.TEXTURE_2D,city)
   gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H)
   gl.generateMipmap(gl.TEXTURE_2D)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   sampled=frame
 }
 function view(t,ar){
   const storm=sm(3.617,6.774,t)*(1-sm(7.311,9.97,t))
   const land=sm(7.776,9.974,t),melt=sm(10.361,11.704,t)
   const door=sm(.26,3.617,t),stuck=max(0,t-9.974)
   const zoom=.309*max(1,1/ar),span=.192/max(1,ar)
   const macro=span*pow(1.246/span,door)
   const focus=surface+(macro*(1.+4.218*storm)-.134*land-.361*melt)/zoom
   let slip=1.-land
   let sway=.079*sin(stuck*16.818)*exp(-stuck*5.578)
   let flutter=sm(.863,3.79,t)*slip
   let turnX=flutter*(-.413*sin(1.68*t-.718)-.356*storm)+.126*land+sway
   let turnY=flutter*(.719*sin(t*1.521+1.848))-.181*land
   // Let the spin finish its turn so the delayed train settles upright.
   let spin=door*(.177*t+.281*sin(t*1.823))+.388*t*sm(3.617,6.774,t)
   spin=mix(spin,6.521+.025*exp(-stuck*7.)*sin(19.*stuck),sm(7.235,9.974,t))
   let hub=[flutter*(.106*sin(2.627*t)+storm*1.014*cos(t*1.133)),
     flutter*(.081*sin(3.21*t)+.913*storm*sin(1.49*t))-.031*land-.057*sm(.117,1.61,stuck)]
   let iris=(.0151-.0121*storm)*sm(.77,2.91,t)
   return {t,ar,res:[W,H],zoom,focus,iris,storm,hub,turnX,turnY,spin,door,land,melt}
 }
 return(t,ar,g={})=>{
   let timing=view(t,ar)
   if(t>=11.751){
    if(film){
      film.free();gl.deleteTexture(city)
      film=null;city=null;sampled=-1
    }
    scene.bind()
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST)
    environment(timing,maps);full()
    g.halation=.28;g.edge=.5
    return
   }
   if(!film||film.w!==W||film.h!==H){
    if(film){film.free();gl.deleteTexture(city)}
    film=fb(W,H);film.w=W;film.h=H
    city=tex(null,W,H);sampled=-1
   }
   const before={...g}
   capture(t,ar,g)
   if(t<=.077)return
   // Retire the departing shot's exposure and lens settings before
   // caching its last view, including on a seek directly into the storm.
   for(let name of ['whiteout','kick','stretch','brightness','edge','halation','exposure']){
    if(typeof before[name]==='number'&&typeof g[name]==='number')g[name]=mix(g[name],before[name],sm(.067,1.291,t))
   }
   gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)
   film.bind()
   gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.disable(gl.DEPTH_TEST)
   environment(timing,maps);full()
   gl.enable(gl.DEPTH_TEST)
   crystal({...timing,group:0},{...maps,city,backdrop:scene.t})
   if(t>1.327&&t<11.721){
    crystal({group:1});needles(small?14:23)
    crystal({group:2});petals(small?13:22)
    crystal({group:3});cloud(small?65:114)
    crystal({group:6});stars(small?54:83)
    crystal({group:7});needlets(small?43:76)
    if(t>4.3&&t<9.24){
     crystal({group:4});dawn()
     crystal({group:5});rime()
    }
   }
   // Copy the field behind the hero into the currently unused scene
   // texture. Its refracted image bends differently in every facet.
   if(t>.56){
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D,scene.t)
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,W,H)
   }
   crystal({...timing,group:0},{...maps,city,backdrop:scene.t});queen()
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE)
   gl.depthMask(false);gl.bindVertexArray(null)
   function scatter(n){gl.drawArraysInstanced(gl.TRIANGLES,0,6,n)}
   motes({...timing,pass:0});scatter(small?981:1814)
   if(t>7.31){motes({pass:1});scatter(12)}
   motes({pass:2});scatter(24)
   gl.depthMask(true);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ZERO)
   scene.bind()
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,film.t)
   gl.generateMipmap(gl.TEXTURE_2D)
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
   lens(timing,{...maps,plate:film.t,depthMap:film.d});full()
   let open=sm(.0,1.831,t)
   g.halation=mix(g.halation??.248,.321-.041*timing.melt,open)
   g.edge=mix(g.edge??.527,mix(.677,.5,timing.melt),open)
 }
}
