in vec2 uv;
out vec4 frag;
uniform sampler2D imageMap,hazeMap;
uniform float aspect,when,kick,brightness,exposure,halation,wet,edge,stretch,whiteout,bk;
uniform vec2 centre;
uniform vec4 lamps;
uniform float emulsion,gain;
float gnoise(vec2 v){return fract(52.982*fract(dot(v,vec2(.06711056,.00583715))));}
float lamp(vec2 p,vec2 c){
 vec2 q=p-c;
 float d=length(q);
 return .0037/(.0038+d*d)+.39*exp(-70.*d)+.084*exp(-3.3*d)+.83*exp(-abs(q.y)*353.-4.8*d);
}
void main(){
 vec2 p=(uv-.5)*vec2(aspect,1.);
 float d=length(p);
 float edgeD=length((uv-.5)*vec2(1.,.87));
 vec2 q=uv-.5,u=.5+q*(.989+.025*edgeD*edgeD);
 float size=1.-.41*stretch;
 u=.5+(u-.5)*size;
 vec3 col=texture(imageMap,u).rgb;
 if(stretch>.001){
  float r=gnoise(gl_FragCoord.xy+when*83.);
  vec2 dl=(u-centre)*stretch;
  vec3 ca=vec3(0.);
  for(int i=0;i<7;i++)ca+=texture(imageMap,u+dl*((float(i)+r)/7.-.5)).rgb;
  col=mix(col,ca*.142857,.786);
 }
 vec2 off=q*.003*edgeD;
 col.rb=mix(col.rb,vec2(texture(imageMap,u-off).r,texture(imageMap,u+off).b),.39);
 vec3 haze=texture(hazeMap,u).rgb;
 float intensity=length(haze);
 col+=haze*halation*(.82+.18*max(1.-col.g,0.));
 if(kick>.001){
  col+=vec3(1.,.721,.458)*kick*(lamp(p,lamps.xy)+lamp(p,lamps.zw));
 }
 float vig=max(0.,1.-edgeD*edgeD*edge);
 col*=vig*exposure;
 col=max(vec3(0.),col-vec3(.026,.022,.017));
 col*=1.092;
 col=col*(1.12+.041*col)/(1.+.274*col);
 col=mix(vec3(dot(col,vec3(.205,.724,.071))),col,1.076);
 col=pow(max(col,vec3(0.)),vec3(.965,.989,1.));
 col+=vec3(.006,.009,.013);
 float g=gnoise(gl_FragCoord.xy+117.*fract(when*3.129));
 float h=gnoise(gl_FragCoord.yx+29.*fract(when*13.283));
 col+=.031*(g+h-1.)*(.57+.5*col);
 col=mix(col,vec3(1.,.967,.9),whiteout);
 vec3 rgb=clamp(col*brightness,vec3(0.),vec3(1.));
 frag=emulsion>.0?vec4(pow(rgb,vec3(emulsion))*gain,gain):vec4(rgb,1.);
}
