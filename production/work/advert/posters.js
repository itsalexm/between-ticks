// Original platform prints. Everything, including the registration speckle,
// is deterministic so the same artwork can be exposed on many lightboxes.
function drawPoster(ctx,index) {
 const c=ctx, k=((index%6)+6)%6, W=512,H=768
 let state=3221763*(k+1)
 const R=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const {PI,sin,cos,pow}=Math
 const paper='#fff0ce',ink='#071939'
 c.save()
 c.beginPath(); c.rect(0,0,W,H); c.clip()
 c.globalAlpha=1
 c.globalCompositeOperation='source-over'
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
 function line(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function path(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
 function band(x,y,u,v,...colors){
   let g=c.createLinearGradient(x,y,u,v)
   colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
   return g
 }
 function title(s,x,y,w,size,col,font='Arial',style='900'){
   c.save()
   c.fillStyle=col;c.textAlign='left';c.textBaseline='alphabetic';c.font=style+' '+size+'px '+font
   let m=c.measureText(s).width;c.translate(x,y);c.scale(w/m,1);c.fillText(s,0,0);c.restore()
 }
 function orbit(x,y,a,b,r,col,w){
   c.beginPath();c.ellipse(x,y,a,b,r,0,2*PI);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function sparkle(x,y,r,col){
   c.save();c.translate(x,y);c.scale(r,r)
   path('M0 -1 Q.05 -.07 .77 0 Q.07 .05 0 1 Q-.05 .06 -.77 0 Q-.05 -.07 0 -1',col)
   c.restore()
 }
 function sun(x,y,r,g){dot(x,y,r,g);for(let i=0;i<14;i++){
    let dy=r*(.13+i*.065),a=Math.sqrt(r*r-dy*dy)
    box(x-a,y+dy,a*2,.6+i*.32,'#ffdddd44')
 }}
 if(k===0){
  // Cliff railway overlooking a cove.
  const pine='#004444',deep='#032f39',verm='#f4381d'
  box(0,0,W,H,band(0,0,0,439,'#f2b985','#ffdeb0','#fff0ca'))
  sun(354,286,134,band(0,141,0,418,'#ed1f12','#ff6231','#ffb34f'))
  for(let i=0;i<25;i++){let x=R()*512,y=205+R()*188;box(x,y,11+R()*125,1+R()**3*3,'#fff9cf79')}
  title('KITA',19,127,377,149,deep)
  title('THE  COAST  LINE',29,166,192,21,deep)
  for(let j=0;j<3;j++)line(30,180+5*j,198-j*23,180+5*j,deep,2)
  path('M0 413L0 376L90 310L145 321L241 230L258 231L277 253L291 259L358 330L432 343L487 380L512 375V430Z','#70a299')
  path('M157 310L241 230L258 231L277 253L291 259L312 284L281 266L286 279L255 255L248 271L236 262L196 294L210 273Z',paper)
  path('M0 360L53 355L100 333L142 364L190 348L246 374L313 366L350 393L395 420H0Z','#347e77')
  box(0,407,512,361,band(0,402,0,701,'#62c9ba','#00a89b','#147983'))
  for(let j=0;j<218;j++){
   let y=408+R()*191,x=R()*W
   box(x,y,2+R()*35,R()*2,y<445||R()<.5?'#ffedb570':'#06576364')
  }
  for(let j=0;j<110;j++){
   let y=R(),m=R()*38+2
   box(355+(.5-R())*(46+137*y)-m/2,410+y*152,m,1+2*R(),'#ffedafaa')
  }
  path('M512 273L471 331L445 335L405 402L381 404L368 419L350 423L348 427L452 435L409 448L497 469L471 482L512 484Z','#18595b')
  path('M0 264L56 340L79 348L105 399L145 408L164 432L219 448L165 452L97 453L163 467L243 473L142 488L116 521L0 558Z',pine)
  for(let j=0;j<210;j++){
   let y=R()*110,x=R()*y*.94
   line(x,y+301,x+10,y+318,'#388763aa',1.9)
  }
  for(let j=0;j<6;j++){
    let x=R()*138+292,y=R()*45+328,l=3+R()*10
    line(x-l,y-3,x,y,deep,2);line(x,y,x+l,y-4,deep,2)
  }
  c.save();c.translate(-12,586);c.rotate(-.094)
  for(let j=0;j<7;j++){let x=100*j
   box(x,0,13,133,deep);line(x,0,x+100,52,deep,5);line(x+100,0,x,52,deep,5)
  }
  box(0,0,590,13,deep)
  for(let j=0;j<4;j++){
   let x=122*j;box(x,-33,119,30,verm);box(x,-37,117,5,paper);box(x,-12,119,3,paper)
   for(let i=0;i<8;i++)box(x+5+14*i,-29,10,12,deep)
  }
  c.restore()
  path('M0 489L81 550L112 622L195 629L226 653L297 664L407 612L464 477L512 433V768H0Z',deep)
  title('The sea is calling.',23,716,365,44,paper,'Georgia','italic')
  title('K I T A   /   R A I L W A Y S',26,745,173,14,paper)
  for(let j=0;j<3;j++)line(431,731-j*12,483,723-j*12,verm,6)
 }
 if(k===1){
  // Neon harbour at the end of the night.
  box(0,0,W,H,band(0,0,0,484,'#120f37','#422079','#b13575','#ff9561'))
  for(let i=0;i<85;i++)dot(R()*512,R()*327,.22+R(),paper)
  sun(347,336,113,band(0,225,0,457,'#fff7b2','#ffd480','#ff3568'))
  title('AFTER',24,108,461,122,'#ffcec2')
  title('DARK',24,209,380,120,'#ffcec2')
  title('THE   CITY    NEVER    SLEEPS',30,245,189,15,'#ffbc8e')
  box(0,531,512,274,band(0,530,0,764,'#753377','#1d214a','#0e153b'))
  for(let j=0;j<4;j++){
   let x=-17,bottom=431+j*45
   while(x<512){
    let w=9+R()*(12+j*9),h=22+R()*138
    if(j===2&&x>193&&x<235)h+=77
    let y=bottom-h,col=['#8a3d73','#58235f','#2a2054','#111a3b'][j]
    box(x,y,w,h,col);box(x+w*.17,y-7,w*.52,7,col)
    line(x+w*.24,y-23,x+w*.24,y,col,2)
    let lit=R()>.5?'#ffb297':'#75eaea'
    if(R()<.48)box(x+w-3,y+1,2,h*.89,lit)
    for(let v=y+5;v<bottom-3;v+=7)for(let u=x+3;u<x+w-6;u+=6)
      if(R()>.58)box(u,v,3,2,R()<.4?lit:'#fe6974')
    if(j===3)for(let i=0;i<103;i++){
     let d=R(),x0=x+R()*w+(R()-.5)*d*41
     box(x0,bottom+d*154,1+R()*11,.6+R()*2,R()>.77?lit+'84':col+'83')
    }
    x+=w+R()*4
   }
  }
  let x=137
  for(let side of [-1,1])for(let j=0;j<2;j++){
    line(x+side*(43-j*7),490,x,274,'#120f37',5)
    line(x+side*(43-j*7),490,x,274,'#ff557a',2)
  }
  box(x-3,264,6,55,'#ffd29b')
  for(let y=310;y<472;y+=13){let r=(y-272)*.2;line(x-r,y,x+r,y,'#ff8385',3)}
  for(let y of [323,366]){box(x-21,y,42,12,ink);box(x-21,y,42,5,paper)}
  sparkle(x,263,12,'#fff3ba')
  title('H A R B O U R    C L U B',26,734,287,24,'#fff1d8')
  sparkle(445,703,38,'#fcb0c9')
 }
 if(k===2){
  // Off-centre record with a striped sleeve.
  box(0,0,512,768,'#f3daaa')
  for(let j=-16;j<34;j++){
   let x=j*41;line(x,634,x+392,126,['#e44f29','#11577c','#ea9141'][(j+18)%3],26)
  }
  let x=185,y=379;dot(x,y,255,'#080f23')
  for(let i=0;i<53;i++)orbit(x,y,96+3*i,96+3*i,0,i%14===0?'#776c70':'#273751',.93)
  c.save();c.translate(x,y);c.rotate(-.44)
  for(let j=0;j<2;j++){
   for(let i=0;i<28;i++){
    let a=i*.016-.24;line(97*sin(a),97*cos(a),251*sin(a),251*cos(a),'#9ab1c635',1+2*sin(i*.109))
   }
   c.rotate(PI)
  }
  c.restore()
  dot(x,y,97,'#ff5138')
  for(let j=0;j<5;j++)orbit(x,y,74+j*4,74+j*4,0,'#8b3023',1)
  dot(x,y,13,paper);dot(x,y,8,ink)
  title('STEREO',126,350,120,22,paper)
  line(488,150,405,431,ink,20);line(488,150,405,431,paper,9)
  path('M407 386L446 406L368 504L338 470Z',paper)
  path('M407 388L431 403L360 490L336 469Z','#00749a')
  dot(406,412,6,ink)
  title('ECHO',14,110,415,124,'#101531')
  title('RECORDS',20,741,470,87,'#111632')
  box(23,651,465,5,ink);sparkle(461,66,33,'#e44f29')
 }
 if(k===3){
  // A comet crossing the rings.
  box(0,0,W,H,band(0,0,410,717,'#193556','#003257','#090c28','#141d37'))
  for(let i=0;i<310;i++)dot(R()*512,R()*768,.19+R()**3*1.4,R()<.8?'#ffeac6':'#5790bd')
  let x=168,y=400,a=-.57
  for(let j=0;j<15;j++)orbit(x,y,278+7*j,54+1.9*j,a,j%4===0?'#ffe9bf':'#d29978',R()*4+.2)
  c.save();c.translate(x,y);c.rotate(-.37);c.beginPath();c.arc(0,0,212,0,2*PI);c.clip()
  box(-222,-224,444,448,band(0,-211,0,211,'#fff8dc','#a0eaea','#2f9fcb','#3261a3','#070737'))
  for(let j=0;j<152;j++){
   let h=410*R()-205
   c.beginPath();c.ellipse(0,h,268,9+h*.025,0,0,PI)
   c.lineWidth=R()**4*11+.3;c.strokeStyle=R()>.43?'#18388937':'#fff4db32';c.stroke()
  }
  dot(-81,19,232,'#000827aa')
  c.restore()
  for(let j=0;j<15;j++){
   c.beginPath();c.ellipse(x,y,278+7*j,54+1.9*j,a,0,PI)
   c.strokeStyle=j%4===0?'#fff2c6':'#d4997a';c.lineWidth=1.6+R()*2;c.stroke()
  }
  path('M-24 750L388 474L-5 786Z','#f45837')
  path('M-24 782L388 474L28 768Z','#ffb452')
  sparkle(388,474,46,paper)
  dot(391,237,21,'#fd7844');dot(386,241,19,'#b73944')
  title('ORBIT',14,130,466,138,paper)
  title('B E Y O N D    T H E    H O R I Z O N',23,165,294,16,paper)
  title('SPACE     MUSEUM',226,726,251,23,'#f6bf8c')
 }
 if(k===4){
  // Architectural silhouette of a thinking machine.
  const acid='#ecec3b', black='#151b27'
  box(0,0,W,H,acid)
  for(let i=0;i<16;i++){
   line(0,31+i*47,512,31+i*47,'#999c204d')
   line(29+i*46,0,29+i*46,768,'#999c204d')
  }
  c.save()
  const silhouette=new Path2D('M72 588L129 478Q39 364 79 257C102 176 216 136 312 167Q423 201 409 302L397 322Q395 337 449 383Q454 394 406 403L406 426L393 434L405 447L392 459L390 491Q384 510 347 503L297 499L289 588Z')
  c.clip(silhouette)
  box(0,0,W,H,black)
  for(let j=0;j<67;j++){
   let y=154+j*6.6
   let x=75+R()*228
   box(-15,y,x,1+R()*5,acid)
   for(let i=0;i<6;i++)box(x+R()*55,y,R()*8,4,acid)
  }
  for(let i=0;i<13;i++)orbit(268,325,13+12*i,13+12*i,0,acid,i%3===0?4:1)
  dot(268,325,40,acid);dot(268,325,28,'#ed4237');dot(268,325,10,ink)
  c.restore()
  for(let j=0;j<27;j++)box(8+R()*114,167+R()*241,9+R()*35,2+R()*4,black)
  line(295,326,476,326,'#e33f25',5)
  dot(476,326,7,'#e33f25')
  title('AXIOM',16,719,476,131,black)
  title('L A B O R A T O R I E S',24,746,180,16,black)
  title('THINKING',25,68,245,45,black)
  title('MACHINES',25,110,245,45,black)
  for(let i=0;i<5;i++){line(385,27+i*16,461,27+i*16,black,9);line(468,27+i*16,485,27+i*16,'#e33f25',9)}
 }
 if(k===5){
  // Botanical perfume print.
  box(0,0,W,H,band(0,0,0,768,'#02292d','#0a5754','#003038'))
  function frond(x,y,a,size){
    c.save();c.translate(x,y);c.rotate(a);c.scale(size,size)
    path('M0 0Q-113 -142 0 -256Q114 -149 0 0','#4b9965')
    path('M0 0Q-113 -142 0 -256Z','#aec967')
    line(0,22,0,-245,'#035034',2)
    for(let j=0;j<10;j++){
     let yy=-51-j*17,w=pow(sin(PI*(j+1)/11),.62)*51
     line(0,yy,w,yy-21,'#144f39',1.2);line(0,yy,-w,yy-21,'#709844',1.3)
    }
    c.restore()
  }
  frond(146,642,-.58,1.38);frond(194,465,.12,1.17);frond(342,703,.71,1.45)
  frond(371,480,.54,1.5);frond(87,372,-.63,1.11)
  function flower(x,y,size){
   c.save();c.translate(x,y);c.scale(size,size)
   for(let j=0;j<11;j++){
    c.save();c.rotate((j/11)*PI*2+.12)
    c.scale(.86+.25*R(),.76+.31*R())
    path('M0 0Q-89 -122 -42 -173Q-21 -199 0 -178Q47 -207 65 -142Q72 -116 0 0',band(0,0,0,-196,'#d40850','#ff5c6f','#ffb4b0'))
    for(let i=-4;i<=4;i++)line(0,-10,i*12,-148+R()*34,'#e62f5d9a',1.46)
    c.restore()
   }
   dot(0,0,42,'#780831')
   for(let j=0;j<62;j++){
    let a=R()*PI*2,r=41+R()*42
    line(0,0,r*cos(a),r*sin(a),'#ffd272',1.15)
    dot(r*cos(a),r*sin(a),1.9+R()*2.55,'#ffcb46')
   }
   dot(0,0,17,'#ad172d')
   c.restore()
  }
  flower(392,452,.81);flower(104,310,1.29)
  title('wild',316,118,167,112,'#ffc8ae','Georgia','italic')
  title('Bloom',17,705,464,169,paper,'Georgia','italic')
  title('B O T A N I C A L    P E R F U M E',40,743,324,16,'#ffd1ab')
 }
 // Flecks of wear in the printed ink.
 for(let i=0;i<5250;i++){
   box(R()*W,R()*H,.56+R()*1.63,.41+R()*1.41,i%2===0?'#fff4ce22':'#1117291b')
 }
 c.restore()
}

