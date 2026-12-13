#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;

 in vec2 uv;
 in vec3 color;
 out vec4 frag;
 void main(){
  float r=length(uv);
  float glow=1.46*exp(-23.*r)+.285*exp(-5.*r)+.212*exp(-53.*abs(uv.y)-5.36*abs(uv.x));
  frag=vec4(glow*color,0.);
 }