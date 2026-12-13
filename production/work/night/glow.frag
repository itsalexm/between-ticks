in vec2 uv;
out vec4 frag;
uniform vec2 dir;
uniform sampler2D picture;
void main(){
 vec3 sum=vec3(0.);
 for(int i=-5;i<=5;i++){
  float w=float(i);
  vec3 a=texture(picture,uv+dir*w).rgb;
  if(dir.x>0.)a*=smoothstep(.48,1.,max(max(a.r,a.g),a.b));
  sum+=a*(6.-abs(w));
 }
 frag=vec4(sum/36.,1.);
}
