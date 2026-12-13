function skyline(){
 let r=rng(43242),red=0xff3012,metal=0x434141,neon=[0x65d7ee,0xfe6218,0xffed95,0x669aff,0xec3033]
 let pick=a=>a[floor(r()*a.length)]
 model('city',g=>{
  let b=g.box
  for(let s of [-1,1]){
   for(let j=0,xL=11.67;j<11;j++){
    let w=19+j*2+floor(11*r())
    if(j===1)xL+=8
    if(j===3)xL+=16
    for(let k=0;k<1440;){
     let d=14+floor(r()*17+j*1.5),z=-k-d/2,x=s*(xL+w/2)+2
     k+=d+4+floor(10*r())+17*(r()<.13)
     let bowl=sm(290,366,-z)*sm(734,647,-z)
     if(j<=3&&r()<.65*bowl)continue
     let high=-25+pow(r(),1.55)*(62+j*9)+min(j,6)*5
     if(j>1&&r()<.13)high+=48+r()*58
     if(j===0&&high>22)high*=.64
     high-=28*bowl
     let coat=pick([0x70635e,0x414249,0x625452,0x2d3442,0x3a4657,0x30454a,0x433f45,0x786859])
     let skin=r(),c=pick(neon)
     const tower=(x,z,w,d,from,to)=>b(x,(to+from)*.5,z,w,to-from,d,coat,skin,.19+r()*.6,0,8)
     tower(x,z,w,d,-114,high)
     if(r()<.6){
      let ht=4+r()*12
      tower(x,z,w*.77,d*.82,high,high+ht);high+=ht
     }
     if(j<4||high>65){
      let detail=rng(k*1701+j*13+s)
      if(j<(small?1:3)){
       for(let n=0;n<3;n++){
        let h=1+detail()*3.8,wx=x-w*.38+w*.72*detail(),wz=z+d*.72*(detail()-.5)
        b(wx,high+h*.5,wz,2.56,h,3.2,0x343738)
        b(wx,high+h,wz,2.69,.31,3.21,0x645953)
       }
       if(detail()<.65)for(let k=0;k<4;k++)b(x-w*.48+1*k,high-23,z+d*.501,.32,46,.39,k===0?0x837059:0x332e31)
       if(detail()<.47)for(let k=0;k<(small?6:13);k++)b(x,high-3.82*k,z+d*.5,w,.47,1.29,0x4e4746)
      }
      b(x,high+1,z,w*.38,2,d*.4,metal)
      for(let a of [-1,1]){
       let wx=x+a*w*.42
       b(wx,high+.368,z+d*.456,.42,.75,.42,red,.41,.24,1.91)
       if(r()<.53){
        let h=4+r()*19
        b(wx,high+h*.5,z,.176,h,.148,0x66504b)
        b(wx,high+h,z,.42,.53,.42,red,.33,.22,2.86)
       }
      }
      if(r()<.14){
       b(x,high-1,z,w+.15,.438,d+.12,c,.36,.22,1.66)
       b(x,high-2.1,z,w+.15,.14,d+.12,c,.36,.22,1.55)
      }
      if(r()<.18){
       let h=high+65
       b(x-s*w*.501,high-h*.5,z+d*.504,.3,h,.38,c,.44,.36,1.47)
      }
     }
     if(j===0&&high>1){
      let ht=min(7,high-5),front=z+d*.5+.402,side=x-s*(w*.5+.438)
      if(r()<.63){
       let i=floor(5*r()),w1=11+r()*7
       b(x,ht,front,w1+.4,w1*.351,.75,0x0f1013)
       g.print([x,ht,front+.38],[1,0,0],w1,w1*.34,'neon'+i,1.88)
      }else{
       b(x-s*(w*.5+1),ht-4,z,3.78,14,.82,0x121320)
       g.print([x-s*(w*.5+1),ht-4,z+.42],[1,0,0],3.68,13.7,'vert',1.77)
      }
      b(side,ht-6,z,.744,12.22,8.38,0x262222)
      g.print([side-s*.382,ht-6,z],[0,0,s],8,12,'ad'+floor(r()*6),1.13)
      for(let y=ht-24;y<ht+2;y+=3.31)b(side+s*.45,y,z,.82,.27,d+.1,metal)
     }
    }
    xL+=w+8+r()*12
   }
  }
  for(let n=0;n<72;n++)b(0,-108,-20*n-10,1050,.21,20,0x291b22,.6,.15,0,9)
 })
 model('halo',g=>{
  for(let i=0;i<80;i++){
   let a=i/80*TAU,b=a+TAU/80,f=(a,r,z)=>[cos(a)*r,sin(a)*r,z]
   g.quad(f(a,83,0),f(a,83.8,0),f(b,83.8,0),f(b,83,0),0xff7733,.87,.22,1.9)
   g.quad(f(a,84,0),f(a,84,-3),f(b,84,-3),f(b,84,0),0xcececa,.8,.21,.43)
   if(i%5===0)g.quad(f(a,78,0),f(a,89,0),f(a+.005,89,0),f(a+.005,78,0),0xe6fbff,.1,.1,2)
  }
 })
}


function motion(){
 model('birds',g=>{
  let R=rng(716)
  for(let i=0;i<111;i++){
   let v=R(),x=R()*39-23,y=9+R()*6+.25*x+sin(x*.61)*1.4,z=-62+R()*24-abs(x)*.62
   for(let side of [-1,1])g.quad([x,y,z],[x+side*.51,y+.06,z+.14],[x+side*.59,y+.09,z+.16],[x,y-.03,z+.213],0x332a2a,v,.55,0,12)
  }
 })
}


