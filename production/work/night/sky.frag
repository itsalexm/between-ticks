uniform float aspect;
in vec2 uv;
out vec4 frag;
void main(){
 vec2 a=(uv*2.-1.)*vec2(aspect,1.)*zoom;
 vec3 d=normalize(forward+right*a.x+up*a.y);
 vec3 col=environment(d,0.);
 col=mix(col,fogColor(d),.28*exp(-7.*abs(d.y)));
 vec2 grid=vec2(atan(d.x,-d.z),asin(d.y))*262.;
 float pt=rnd(floor(grid));
 col+=vec3(.5,.78,1.)*smoothstep(34.,43.,T)*smoothstep(.96,1.,pt)*exp(-28.*dot(fract(grid)-.5,fract(grid)-.5));
 frag=vec4(col,1.);
}


