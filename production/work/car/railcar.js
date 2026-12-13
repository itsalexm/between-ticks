function buildTrainCar(G, cab=true) {
  const {sin,cos,sqrt,abs,PI}=Math, sides=[-1,1], len=17.65;
  const ink=0x101619, rubber=0x151a1d, charcoal=0x23292b, dark=0x383e3e, shadow=0x0b0e12;
  const steel=0xafafa7, silver=0xdcdad0, buff=0xc9c4b5, brushed=0xa59f90, steel2=0x777c7a;
  const red=0xd7381e, oxide=0x902719, amber=0xffb353;
  const box=(x,y,d,w,h,l,c,m=.54,r=.39,e=0)=>G.box(x,y,-d,w,h,l,c,m,r,e);
  const quad=(a,b,c,d,k,m=.52,r=.38,e=0)=>G.quad(a,b,c,d,k,m,r,e);
  const face=(x,y,d,w,h,c,m=.58,r=.36,e=0)=>quad([x-w/2,y-h/2,-d],[x+w/2,y-h/2,-d],[x+w/2,y+h/2,-d],[x-w/2,y+h/2,-d],c,m,r,e);
  const side=(s,x,y,d,h,l,c,m=.5,r=.36,e=0)=>{
    const t=s*l/2;
    quad([x*s,y-h/2,-d+t],[x*s,y-h/2,-d-t],[x*s,y+h/2,-d-t],[x*s,y+h/2,-d+t],c,m,r,e);
  };
  const round=(x,y,w,h,r,steps=2)=>{
    let p=[];
    for(let k=0;k<4;k++){
      const u=x+(k===0||k===3?1:-1)*(w/2-r), v=y+(k<2?1:-1)*(h/2-r);
      for(let i=0;i<=steps;i++){
        let a=(k+i/steps)*PI/2;
        p.push([u+r*cos(a),v+r*sin(a)]);
      }
    }
    return p;
  };
  const link=(aa,bb,k,m=.48,r=.32,e=0,reverse=false)=>{
    for(let i=0;i<aa.length;i++){
      const j=(i+1)%aa.length;
      if(reverse)quad(aa[i],bb[i],bb[j],aa[j],k,m,r,e);
      else quad(aa[i],aa[j],bb[j],bb[i],k,m,r,e);
    }
  };
  const center=(u,v)=>(u+v)/2;
  const distStart=cab?.57:.195,distEnd=len-.195;
  const mid=center(distStart,distEnd),span=distEnd-distStart;
  // Chassis and rolled stainless-steel side returns.
  box(0,.9,mid,2.725,.38,span,dark);
  box(0,1.032,mid,2.868,.118,span,rubber);
  box(0,.648,mid,2.06,.173,span-.2,ink);
  const roof=[[1.497,3.258],[1.495,3.384],[1.48,3.524],[1.439,3.633],[1.376,3.723],[1.281,3.791],[1.162,3.837],[1.02,3.865],[.576,3.9],[0,3.916]];
  const sill=[[1.336,.715],[1.415,.769],[1.474,.869],[1.492,.952],[1.497,1.095]];
  function rolled(s,list,top){
    for(let j=1;j<list.length;j++){
      const [a,b]=list[j-1],[c,d]=list[j], p=[s*a,b,-distStart],q=[s*c,d,-distStart],r=[s*c,d,-distEnd],t=[s*a,b,-distEnd];
      const color=top?(j<6?buff:steel2):(j<2?dark:brushed);
      if(s>0)quad(p,t,r,q,color,.68,.32);
      else quad(p,q,r,t,color,.68,.32);
    }
  }
  for(const s of sides){
    rolled(s,roof,true);rolled(s,sill,false);
    for(let [x,y,h,c] of [[1.498,1.012,.033,dark],[1.499,1.062,.025,silver],[1.498,3.319,.082,red],[1.499,3.377,.014,oxide]]){
      side(s,x,y,mid,h,span,c,.46,.27);
    }
    box(s*1.477,3.531,mid,.042,.032,span,steel2,.74,.25);
    box(s*1.445,.843,mid,.025,.023,span,dark,.6,.26);
    box(s*.858,3.897,mid,.043,.034,span-.15,dark);
  }
  for(let i of [.65,5.3,9.78,13.82]){
    box(0,3.915,i+1.55,1.47,.043,3.04,dark);
    for(let k=0;k<6;k++)box(0,3.942,i+.38+.476*k,1.29,.016,.316,steel2);
  }
  // Light wells, seat backs, ceiling panels, wall posters and grab rails.
  box(0,2.253,mid,.04,2.31,span,0xd3c6ad,.05,.76,.43);
  box(0,3.232,mid,2.91,.15,span,0xdec9a7,.08,.65,.43);
  box(0,1.111,mid,2.93,.064,span,0x635a4e,.12,.7,.12);
  const doors=[2.803,6.827,10.851,14.875], half=.776;
  const bays=[];
  for(let i=0;i<=doors.length;i++){
    const a=i===0?distStart:doors[i-1]+half,b=i===doors.length?distEnd:doors[i]-half;
    bays.push([a,b]);
  }
  // Screen-printed landscape posters, with staggered skylines and a setting sun.
  function print(s,d,w,i){
    const size=w-.48, u=t=>d+size*(t-.5),g=(v,h,t,l,z,k,e)=>side(s,z,v,u(t),h,l*size,k,.08,.66,e);
    const gold=0xffdd93, dusk=0x433e40, moss=0x304043;
    const centerU=[.241,.619,.338,.508,.73][i];
    const y=2.645,r=.159;
    const disc=Array.from({length:24},(_,j)=>[s*.049,y+r*sin(j*PI/12),-u(centerU)-r*cos(j*PI/12)]);
    if(s<0)disc.reverse();
    for(let j=1;j<22;j+=2)quad(disc[0],disc[j],disc[j+1],disc[j+2],gold,.1,.62,.98);
    for(let n=0;n<3;n++)g(2.622-.032*n,.017,centerU,.228,.051,0xe98f5a,.71);
    for(let n=0;n<17;n++){
      const x=n/17,edge=(x-.41)**2;
      const row=.11+.227*Math.pow(sin((i+1.7)*n*4.1),4)+edge*.13;
      g(2.263+row*.5,row,x+.5/17,1/17,.054,i%2?moss:dusk,.51);
      if(row>.23){
        g(2.269+row,.089,x+.37/17,.006,.056,dusk,.34);
        for(let k=0;k<3;k++)g(2.231+row-.025*k,.009,x+.4/17,.026,.057,gold,.67);
      }
    }
    g(2.222,.168,.5,1,.059,0x242e31,.41);
    g(2.286,.015,.5,1,.061,gold,.58);
    const p=i%2?.24:.62;
    for(let n=0;n<4;n++)g(2.246-.021*n,.008,p,.296+.073*sin(n*3.4),.062,0xcbb793,.59);
    for(let j=0;j<4;j++)g(2.208,.048,1-p+(j-1.5)*.025,.015,.062,0xdd7942,.61);
  }
  for(const s of sides){
    box(.791*s,3.143,mid,.148,.047,span-.1,0xffe4bd,.04,.24,3.05);
    box(.34*s,3.097,mid,.031,.031,span-.1,0xfde5c4,.58,.23,.8);
    box(1.19*s,2.987,mid,.032,.032,span-.075,0xddc4a3,.65,.24,.56);
    side(s,.032,2.952,mid,.046,span,0x854a31,.16,.81,.47);
    for(let i=0;i<bays.length;i++){
      let [a,b]=bays[i],d=center(a,b),w=b-a;
      const poster=[0xc66547,0x50696e,0x8b7e58,0x517c77,0xbf7641][i];
      side(s,.035,2.386,d,1.045,w-.28,0x514b42,.13,.75,.42);
      side(s,.039,2.53,d,.846,w-.35,0xdbcaab,.12,.54,.87);
      side(s,.045,2.496,d,.753,w-.48,poster,.05,.59,.6);
        print(s,d,w,i);
      box(s*.181,1.782,d,.192,.581,w-.29,i%3===1?0x814b3c:0x4a645f,.08,.68,.22);
      box(s*.232,2.073,d,.168,.031,w-.31,0xc4905c,.54,.3,.38);
      for(let j of [-1,1]){
        let edge=d+j*(w*.5-.133);
        box(s*.648,2.146,edge,.043,2.035,.046,0x967859,.77,.21,.33);
        side(s,.671,2.111,edge+.012,1.971,.009,0xffd9a4,.61,.19,1.07);
        box(s*.648,3.147,edge,.078,.048,.081,0x644e3b,.64,.28,.4);
        box(s*.648,2.872,edge,.058,.039,.056,0x86614c,.68,.26,.34);
        let rail=d+j*.396;
        box(s*.849,3.044,rail,.018,.165,.031,0x624739,.16,.62,.24);
        box(s*.849,2.966,rail,.029,.031,.052,0xad7c51,.3,.28,.44);
        let hoop=(r)=>round(rail,2.891,.122+r,.113+r,.036+r*.5,3).map(([p,y])=>[s*.85,y,-p]);
        link(hoop(.022),hoop(-.018),0xffcc81,.15,.33,.63,s<0);
      }
    }
    for(let d of doors){
      side(s,.036,2.16,d,1.923,1.44,0x968777,.12,.73,.46);
      side(s,.045,2.171,d,1.93,.033,0x524b47,.18,.6,.36);
      for(let j of [-1,1]){
        side(s,.048,2.441,d+j*.349,.88,.553,0x3c392f,.15,.46,.44);
        side(s,.052,2.453,d+j*.349,.76,.471,0xe3c7a1,.16,.51,.92);
      }
      box(.834*s,2.159,d,.043,2.016,.038,0xd1b18b,.72,.28,.37);
      side(s,.857,2.138,d+.009,1.914,.01,0xffdda2,.6,.21,.93);
    }
  }


  // Inset windows. The hard outer rectangle transitions through a polished rubber lip.
  function surround(s,d,y,w,h,level,skin,isDoor=false,closed=false){
    let prev;
    const edge=(inset,radius,x,color,m,r)=>{
      const p=round(d,y,w-2*inset,h-2*inset,radius,3).map(([u,v])=>[s*(level+x),v,-u]);
      if(prev)link(prev,p,color,m,r,0,s<0);
      prev=p;
    };
    edge(.0,.001,0);
    edge(.056,.122,0,skin,.46,.36);
    edge(.069,.11,.009,steel2,.82,.2);
    edge(.095,.092,-.007,shadow,.17,.35);
    edge(.099,.089,-.077,0x4a4841,.2,.32);
    if(closed){
      side(s,level-.079,y,d,h-.07,w-.07,0x263b44,.83,.08);
    }else{
      let high=y+h/2-.146;
      side(s,level-.073,high,d,.075,w-.198,0xfce1ac,.1,.33,.95);
      side(s,level-.071,y-h/2+.113,d,.032,w-.214,0xa1917d,.26,.46,.27);
      if(!isDoor){
        box(s*(level-.026),high-.161,d,.055,.033,w-.195,steel2,.64,.24);
        box(s*(level-.027),y,d,.062,h-.185,.049,ink,.36,.33);
        side(s,level+.005,y,d,h-.187,.012,steel2,.68,.28);
      }
    }
  }
  for(const s of sides){
    // Continuous sidewall between door pockets
    for(let i=0;i<bays.length;i++){
      const [a,b]=bays[i], w=b-a, d=center(a,b), x=1.497;
      let operator=cab&&i===0;
      for(let [low,high,c] of [[1.095,1.346,steel],[1.346,1.39,oxide],[1.39,1.623,red],[1.623,1.645,oxide],[1.645,1.746,buff],[3.122,3.258,buff]]){
        side(s,x,(low+high)/2,d,high-low,w,c,c===red?.24:.58,.31);
      }
      for(let y of [1.154,1.225,1.296]){
        side(s,x+.001,y,d,.017,w,brushed,.6,.37);
        side(s,x+.002,y+.012,d,.006,w,silver,.67,.28);
      }
      const pad=operator?.162:.139;
      side(s,x,2.434,a+pad/2,1.376,pad,charcoal);
      side(s,x,2.434,b-pad/2,1.376,pad,charcoal);
      surround(s,d,2.434,w-pad*2,1.376,x,charcoal,false,operator);
      for(let t of [a+.056,b-.056]){
        side(s,x+.004,2.156,t,2.079,.012,steel2);
        side(s,x+.005,2.164,t+.011,2.05,.006,brushed);
      }
      if(operator){
        box(s*1.453,2.475,d+.029,.078,1.283,.042,steel,.76,.17);
        side(s,1.499,1.533,d+.011,.108,.372,ink);
        for(let u=-2;u<=2;u++)side(s,1.5,1.532,d+u*.065,.047,.042,0xffbe73,.11,.32,u===0?1.8:.43);
      }else{
        side(s,1.499,1.602,d,.017,w-.08,0xff6b48,.25,.29,.08);
        side(s,1.499,1.488,d+.37,.153,.31,oxide);
        for(let k=0;k<3;k++)side(s,1.5,1.488,d+.308+k*.055,.083,.024,silver,.28,.33);
      }
    }
    for(let i=0;i<doors.length;i++){
      let d=doors[i];
      side(s,1.455,3.178,d,.16,1.55,dark);
      box(s*1.461,3.205,d,.058,.106,1.56,brushed);
      side(s,1.492,3.237,d,.014,1.54,silver);
      side(s,1.493,3.184,d,.037,1.323,dark);
      side(s,1.494,3.185,d,.011,1.199,ink);
      box(s*1.455,1.127,d,.084,.071,1.552,0x575957);
      side(s,1.498,1.151,d,.022,1.552,silver);
      side(s,1.498,1.109,d,.017,1.552,rubber);
      // Warning lamps and release recesses
      side(s,1.5,3.308,d,.133,.249,ink);
      side(s,1.501,3.307,d,.079,.17,oxide);
      side(s,1.502,3.311,d,.05,.146,0xff5a22,.08,.26,1.42);
      for(let j of sides){
        const rail=d+j*.758,door=d+j*.369;
        box(1.453*s,2.137,rail,.086,2.003,.036,ink,.23,.42);
        side(s,1.499,2.151,rail+j*.012,1.94,.009,silver,.75,.19);
        const x=1.454;
        for(let [lo,hi,c] of [[1.162,1.319,steel2],[1.319,1.383,steel],[1.383,1.625,red],[1.625,1.772,buff],[3.07,3.156,steel]]){
          side(s,x,(lo+hi)/2,door,hi-lo,.738,c,c===red?.23:.62,.33);
        }
        surround(s,door,2.421,.738,1.298,x,buff,true);
        side(s,1.456,1.251,door,.066,.595,brushed);
        side(s,1.457,1.282,door,.007,.582,silver);
        side(s,1.459,1.702,door,.042,.456,0x605a52);
        side(s,1.46,1.703,door,.016,.404,buff,.2,.5);
        side(s,1.463,1.497,d+j*.153,.135,.169,oxide);
        side(s,1.464,1.497,d+j*.151,.081,.113,0x67221a);
        side(s,1.465,1.507,d+j*.151,.014,.082,0xe36336);
        side(s,1.458,3.116,door,.034,.445,0x766d56);
        side(s,1.459,3.12,door,.012,.379,0xffd7a2,.3,.25,.35);
        side(s,1.471,2.156,d+j*.034,1.965,.015,steel2);
        side(s,1.472,2.162,d+j*.052,1.956,.011,0xd9ae57);
      }
      box(s*1.441,2.161,d,.056,2.011,.038,rubber,.2,.48);
    }
  }
  // Bogie frames, suspension bellows, axleboxes and underfloor converters
  function wheel(s,d){
    const N=12;
    let ring=(x,r)=>Array.from({length:N},(_,i)=>[s*x,.366+r*sin(2*PI*i/N),-d-r*cos(2*PI*i/N)]);
    const rim=ring(.834,.366),hub=ring(.858,.272);
    link(rim,ring(.723,.366),steel2,.73,.33,0,s<0);
    link(rim,hub,dark,.62,.41,0,s<0);
    for(let j=1;j<N-2;j+=2){
      const f=[hub[0],hub[j],hub[j+1],hub[j+2]];
      if(s<0)f.reverse();
      quad(...f,charcoal,.54,.45);
    }
    box(.939*s,.371,d,.209,.259,.294,rubber,.29,.39);
    box(1.103*s,.389,d,.266,.195,.192,dark,.61,.31);
  }
  for(let d of [2.579,15.071]){
    box(0,.398,d,2.11,.221,2.321,shadow);
    for(let s of sides){
      box(s*1.132,.538,d,.177,.286,2.65,ink);
      side(s,1.224,.562,d,.026,2.42,dark);
      for(let j of sides){
        const at=d+j*.949;
        wheel(s,at);
        box(1.198*s,.382,at,.126,.206,.225,charcoal);
        side(s,1.264,.415,at,.037,.127,steel2);
        box(s*1.164,.605,d+j*.505,.161,.202,.294,rubber);
        side(s,1.247,.564,d+j*.505,.021,.294,dark);
      }
    }
  }
  for(let i=0;i<5;i++){
    const d=5.163+1.86*i;
    box(0,.488,d,2.326,.442,1.724,i%2?charcoal:dark);
    for(let s of sides){
      side(s,1.164,.47,d,.308,1.509,ink);
      for(let k=0;k<5;k++)side(s,1.165,.35+.057*k,d,.022,1.375,0x414645);
      box(s*1.171,.484,d+.709,.092,.406,.039,0x54554f);
    }
  }
  // Flexible bellows between cars, coupler head and anti-climber.
  function end(d,point){
    box(0,2.171,d,2.938,2.127,.176,dark);
    box(0,3.357,d,2.862,.35,.176,steel2);
    box(0,3.683,d,2.571,.342,.176,steel2);
    box(0,3.84,d,2.038,.105,.176,steel2);
    box(0,2.209,d-point*.048,2.249,2.769,.124,rubber);
    for(let j=0;j<5;j++)box(0,2.197,d-point*(.016+j*.02),2.451,2.846,.013,dark);
    box(0,.613,d-point*.065,.534,.347,.094,dark);
  }
  end(distEnd+.081,-1);
  if(!cab){end(distStart-.081,1);return;}


  // Rounded cab skin, built on the exact same cross section as the roof.
  const noseD=y=>y<1.082?.036+Math.max(0,1.082-y)*.32:y<=1.733?.036:y<=3.384?.036+(y-1.733)*.069:.149919+Math.pow((y-3.384)/.532,1.84)*.385;
  const roundD=(x,y)=>{
    let u=Math.max(0,Math.abs(x)-1.171);
    return noseD(y)+.326-sqrt(Math.max(0,.326*.326-u*u));
  };
  const profile=(x,y,joinY)=>{
    let out=[],l=Math.min(.326,x*.79,(distStart-noseD(y))*.94);
    for(let i=0;i<=10;i++){
      let a=i*PI/20, t=Math.max(0,(i-2)/12);
      out.push([x-l+l*sin(a),y+(joinY-y)*t*t*(3-2*t),-noseD(y)-l*(1-cos(a))]);
    }
    out.push([x,joinY,-distStart]);
    return out.slice().reverse().map(([u,v,w])=>[-u,v,w]).concat(out);
  };
  let prev;
  function row(x,y,c,m=.55,r=.32,joinY=y){
    const a=profile(x,y,joinY);
    if(prev)for(let i=1;i<a.length;i++)quad(prev[i-1],prev[i],a[i],a[i-1],c,m,r);
    prev=a
  }
  for(let i=0;i<sill.length;i++)row(...sill[i],i<=1?rubber:steel2);
  row(1.497,1.126,silver,.71,.24);
  row(1.497,1.214,dark,.55,.32,1.346);
  row(1.497,1.239,oxide,.37,.36,1.39);
  row(1.497,1.651,red,.29,.25,1.623);
  row(1.497,1.674,oxide,.55,.32,1.645);
  row(1.497,1.771,buff,.55,.32,1.718);
  row(1.497,1.809,brushed,.55,.32,1.746);
  row(1.497,1.837,ink,.55,.32,1.771);
  row(1.497,3.22,rubber,.32,.27);
  row(1.497,3.258,rubber);
  row(1.496,3.345,rubber);
  row(1.495,3.384,ink);
  row(1.48,3.524,ink);
  row(1.439,3.633,charcoal);
  for(let i=4;i<roof.length-1;i++)row(...roof[i],i===4?brushed:buff);
  row(.003,3.916,steel);
  for(let s of sides){
    side(s,1.498,2.168,distStart,2.156,.029,ink,.2,.36);
    side(s,1.499,2.168,distStart+.009,2.156,.007,brushed,.62,.3);
  }
  // Swept glazing. The highlights roll from the center into the nose returns.
  function glassBand(w,lo,hi,r,pad,k,m,rough){
    const out=[],n=80;
    for(let i=-n;i<=n;i++){
      let u=i/n,x=w*sin(u*PI/2);
      let rnd=abs(x)<w-r?0:r-sqrt(Math.max(0,r*r-(abs(x)-w+r)**2));
      const lower=lo+rnd+.051*u*u,upper=hi-rnd-.029*u*u;
      let d=y=>roundD(x,y)-pad+.012*(x/w)**2;
      out.push([[x,lower,-d(lower)],[x,upper,-d(upper)]]);
    }
    for(let i=1;i<out.length;i++)quad(out[i-1][0],out[i][0],out[i][1],out[i-1][1],k,m,rough);
  }
  glassBand(1.399,1.864,3.181,.164,.019,0x596262,.68,.21);
  glassBand(1.384,1.879,3.166,.152,.022,shadow,.09,.51);
  glassBand(1.357,1.904,3.141,.135,.024,0x294152,.83,.08);
  // Center mullion and demister louvers
  const cD=y=>noseD(y)-.032;
  const flat=(x0,x1,y0,y1,pad,c,m=.6,r=.37,e=0)=>quad(
    [x0,y0,-cD(y0)+pad],[x1,y0,-cD(y0)+pad],[x1,y1,-cD(y1)+pad],[x0,y1,-cD(y1)+pad],c,m,r,e);
  flat(-.049,.049,1.884,3.162,0,rubber,.28,.31);
  flat(-.025,.025,1.885,3.158,.002,0x434c4c,.8,.27);
  flat(-.019,.005,1.89,3.158,.003,0x1b2426,.58,.2);
  for(let k=0;k<27;k++){
    const x=(k-13)*.076;
    flat(x-.021,x+.021,1.789,1.807,-.027,shadow);
  }
  // Extruded matte wipers, arm and raised blade channels.
  const rod=(a,b,w,l,k,m,r)=>{
    let dx=b[0]-a[0],dy=b[1]-a[1],p=.5*w/Math.hypot(dx,dy);
    const aa=[a[0]+dy*p,a[1]-dx*p],ab=[a[0]-dy*p,a[1]+dx*p],ba=[b[0]+dy*p,b[1]-dx*p],bb=[b[0]-dy*p,b[1]+dx*p];
    let v=([x,y],z)=>[x,y,-cD(y)+z];
    quad(v(aa,l),v(ba,l),v(bb,l),v(ab,l),k,m,r);
    quad(v(ab,l-.012),v(aa,l-.012),v(aa,l),v(ab,l),k,m,r);
    quad(v(aa,l),v(aa,l-.012),v(ba,l-.012),v(ba,l),k,m,r);
    quad(v(ba,l),v(ba,l-.012),v(bb,l-.012),v(bb,l),k,m,r);
    quad(v(bb,l),v(bb,l-.012),v(ab,l-.012),v(ab,l),k,m,r);
  };
  for(const s of sides){
    const arm=s<0?-.96:.402;
    box(arm,1.884,.012,.136,.078,.053,ink,.4,.34);
    G.disc(arm,1.893,.018,.029,steel2,.63,.24,0);
    rod([arm,1.893],[arm+.264,2.305],.023,.025,ink,.25,.29);
    rod([arm-.018,1.894],[arm+.232,2.319],.008,.024,steel2,.6,.24);
    rod([arm+.025,1.973],[arm+.545,2.689],.032,.014,rubber,.16,.45);
    rod([arm+.051,2.021],[arm+.51,2.646],.011,.017,dark,.6,.29);
    rod([arm+.243,2.276],[arm+.304,2.356],.042,.031,charcoal,.58,.29);
  }


  const plate=(x,y,w,h,r,d)=>round(x,y,w,h,r,4).map(([u,v])=>[u,v,-d]);
  function fill(a,c,m,r,e=0) {
    for(let j=1;j<a.length-2;j+=2) quad(a[0],a[j],a[j+1],a[j+2],c,m,r,e);
  }
  function inset(x,y,w,h,r,d,mat) {
    let f=plate(x,y,w,h,r,d+.046),lip=plate(x,y,w-.018,h-.018,r-.009,d);
    let inner=plate(x,y,w-.049,h-.049,r-.0245,d+.005);
    link(f,lip,mat,.66,.27);
    link(lip,inner,steel2,.71,.22);
    fill(inner,shadow,.24,.33);
  }
  // Porcelain route plate, amber headboard and clearance lamps
  box(0,3.366,.197,1.77,.406,.111,ink,.25,.39);
  inset(0,3.366,1.818,.434,.064,.108,charcoal);
  G.sign(0,3.366,-.104,1.69,.33,'service');
  inset(0,1.409,.395,.395,.06,.008,charcoal);
  G.sign(0,1.409,-.006,.31,.31,'mark');
  for(let s of sides){
    inset(s*1.042,3.368,.196,.122,.051,.127,dark);
    face(s*1.042,3.368,.125,.117,.047,0xff9650,.09,.26,2.63);
    // Paired headlamp and smaller pilot light in a single cast socket
    inset(.957*s,1.48,.565,.373,.165,.02,dark);
    const ring=(r,z)=>Array.from({length:32},(_,j)=>[s*1.046+r*cos(j*PI/16),1.48+r*sin(j*PI/16),z]);
    let a=ring(.154,-.021);
    for(const [r,z,c,m,t] of [[.143,-.012,steel2,.83,.18],[.141,.006,brushed,.81,.19],[.135,.009,silver,.95,.13],[.125,.009,steel2,.9,.21],[.117,.004,ink,.58,.22]]){
      const b=ring(r,z);link(a,b,c,m,t);a=b;
    }
    G.disc(1.046*s,1.48,.005,.118,0xffebcb,.04,.15,7.8);
    G.disc(.796*s,1.48,-.014,.071,steel2,.8,.17,0);
    G.disc(.796*s,1.48,-.009,.063,ink,.32,.31,0);
    G.disc(.796*s,1.48,-.005,.049,0xff7e2c,.11,.21,1.65);
    for(let y of [1.377,1.583])G.disc(.817*s,y,-.018,.011,steel2,.85,.3,0);
    for(let y of [1.278,1.607])G.disc(.221*s,y,-.029,.011,steel,.7,.29,0);
    // Flush service hatches and catches under the glass
    face(s*.467,1.44,.031,.339,.243,oxide,.4,.37);
    face(s*.467,1.441,.029,.323,.227,0xcd351d,.36,.32);
    face(s*.463,1.518,.028,.094,.019,0x521e15,.53,.3);
    face(s*.463,1.516,.027,.072,.009,0xbf7760,.78,.21);
    for(let j=0;j<4;j++)face(s*.459,1.383+.021*j,.027,.188,.01,0x6e1f14,.28,.41);
  }
  // Deep front skirt, louvers and projecting anti-climber ribs
  box(0,.679,.423,2.295,.342,.461,charcoal,.56,.44);
  box(0,.4,.486,1.876,.23,.393,rubber,.18,.45);
  box(0,.96,.115,2.347,.215,.132,dark,.65,.26);
  face(0,.969,.044,2.192,.133,ink,.43,.31);
  for(let i=0;i<3;i++)box(0,.919+.051*i,.048,2.241,.018,.086,steel2,.74,.19);
  for(let s of sides){
    for(let j of [.342,.813,1.083])box(s*j,.969,.034,.032,.156,.059,charcoal,.31,.38);
    box(.824*s,.603,.31,.822,.33,.296,steel2);
    face(s*.83,.612,.152,.673,.189,ink);
    for(let i=0;i<4;i++)box(s*.831,.543+.045*i,.146,.653,.019,.039,dark);
    box(s*.846,.41,.292,.84,.101,.227,dark);
    box(s*.823,.368,.194,.881,.039,.084,rubber);
    box(s*1.232,.696,.447,.114,.383,.348,charcoal);
    box(s*1.244,.757,.316,.082,.037,.173,steel2);
    box(.37*s,.634,.186,.081,.31,.131,ink);
    box(.371*s,.58,.123,.095,.112,.056,oxide);
    G.disc(s*.37,.586,-.092,.031,steel2,.68,.31,0);
    for(let y of [.476,.736])G.disc(1.197*s,y,-.153,.014,silver,.75,.33,0);
  }
  box(0,.615,.263,.649,.427,.423,rubber,.21,.44);
  box(0,.642,.104,.508,.311,.153,0x3c3b35,.6,.37);
  face(0,.648,.024,.438,.25,shadow);
  box(-.139,.64,.042,.136,.142,.103,steel2,.55,.31);
  box(.052,.667,.035,.196,.041,.081,brushed,.63,.34);
  G.disc(.124,.609,-.017,.049,0x6b6a61,.6,.34,0);
  G.disc(.124,.609,-.014,.035,shadow,.21,.46,0);
  box(0,.43,.124,.289,.086,.151,dark);
  for(let i=-2;i<=2;i++)face(i*.046,.434,.045,.022,.048,ink);
}

