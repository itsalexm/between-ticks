import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from vestibule import *
from adults import Performer
sky(0x3d6094,.245)
scene.view_settings.exposure=-1.031
scene.render.motion_blur_shutter=.37
scene.cycles.max_bounces=5
camData.dof.aperture_ratio=1.18
carriage()
L,R=slider(-1),slider(1)
coat,upper,fore=northpier()
woman=Performer('mother','door',6)
hand=hold()
for i,(x,y,a,k) in enumerate([
 (-.588,1.514,.713,'phone'),(.776,1.234,-1.197,'wait'),(-.916,.893,-1.49,'wait'),
 (-.21,2.363,.279,'seat'),(.587,2.348,-.308,'seat'),(-1.107,2.311,.11,'seat'),
 (.368,1.898,2.23,'phone'),(1.11,1.21,.248,'wait')]):
  makeExtra(x,y,0,a,k,timer=6,seed=196+i,turn=(1.41+.43*i,.424),coat=[0x171a27,0x4d3332,0x273643,0x191925,0x7d4732,0x19142a,0x30343c,0x5b4a39][i])
light('Vestibule',(.12,1.374,2.11),0xffbd71,34,2.5,(0,1.231,.36),.517)
light('Frosted window',(-1.887,2.37,1.51),0xff9d47,22,.31,(.026,.22,1.),1.44)
light('Light on the siding',(-1.52,-1.14,2.21),0x77b7fe,44,.27,(.23,.137,1.38),2.037)
light('Roof',(.849,-.72,2.54),0xffb65a,41,.278,(.063,.523,1.38),1.7)
light('Key',(-.453,-.108,1.934),0xffd58c,7.328,.324,(.126,.356,1.36))
light('A look',(-.31,-.76,1.56),0xa6d3ff,10.64,.327,(.098,.374,1.521))
light('First snow',(.072,-.175,1.537),0xfbd4a3,1.518,.124)
light('Rim',(-.31,.735,1.917),0xffb34b,21.14,.187,(.242,.24,1.372))
light('Carriage bulb',(.529,.614,1.962),0xffb443,8.14,.12,(0,.319,1.427))
# Fractured practicals reflected in the wet brushed metal on either leaf.
for i in range(12):
 x=i*.632-3.71
 box(choice([tungsten,milk,lamp]),x,-4.131,2.716,.09,.273,.144)
 box(iron,x-.251,-4.14,1.482,.062,.081,3.944)
def passage(t,f):
 motion=sm(.13,.863,t)
 open=sm(1.852,3.928,t)
 gap=.696-.567*motion+.558*open-.0096*exp(-16*max(0.,t-.83))*sm(.77,.832,t)
 for obj,x in [(L,-gap),(R,gap)]:
  obj.location.x=x
  key(obj,'location',f=f)
 # Her palm meets the edge while it still moves. Shift the weight, then let the doors part around her.
 reach=sm(-.143,.692,t)
 hold0=sm(.74,1.32,t)
 lean=sm(1.44,4.01,t)
 response=sm(3.48,5.613,t)
 release=sm(4.492,5.981,t)
 hx=-gap+.311*(1.-reach)+.463*release
 hy=.343*(1.-reach)+.282*release
 hz=.92+.428*reach+.023*hold0+.061*open-.492*release
 hand.location=(hx,hy,hz)
 hand.rotation_euler=(.17*(1.-reach)-.144*release,.14*release,-.72*(1.-reach)-.55*release)
 key(hand,'location','rotation_euler',f=f)
 center=V((.119-.026*hold0-.118*lean+.033*release,.531-.159*reach-.066*lean+.006*sin(t*2.567),1.539-.019*hold0+.033*open+.0046*sin(2.74*t)))
 woman.lead.location=center+V((-.012+.017*hold0,-.026*lean-.0038*response,0))
 woman.lead.rotation_euler=(.122-.166*hold0+.013*cos(3.11*t)+.028*response,.031-.128*response+.014*sin(3.917*t),-.384+.259*hold0+.102*open+.048*sin(1.74*t))
 key(woman.lead,'location','rotation_euler',f=f)
 coat.location=center
 coat.rotation_euler=(.008-.017*response,-.098*lean+.107*release,-.064-.103*reach+.018*sin(2*t))
 key(coat,'location','rotation_euler',f=f)
 shoulder=center+coat.rotation_euler.to_matrix()@V((-.174,.058,-.216))
 wrist=hand.location+hand.rotation_euler.to_matrix()@V((.089,.11,.0))
 sleevePose(upper,fore,shoulder,wrist,(-.68,.36,-1.13),f)
 # Begin at a man's shoulder height, reach the interrupted door, then shift from the thumb to the eyes.
 first=sm(.0,1.859,t)
 second=sm(1.47,4.511,t)
 meet=sm(3.116,6.46,t)
 pos=V((-.342+.271*first-.062*second+.131*meet,-2.259+1.268*first-.206*second+.397*meet,1.586-.257*first+.171*second+.093*meet))
 aim=V((-.046-.084*first+.081*second+.051*meet,0+.29*second,1.414-.04*first+.118*second+.068*meet))
 dist=lerp((pos-V((-.161,-.072,1.39))).length,(pos-woman.lead.location).length,sm(1.81,2.532,t))
 shot(pos,aim,50.5+7.*first+6.2*second+2.141*meet,dist,1.69+.61*first-.84*second+.53*meet,.019-.037*second+.015*meet)
render('door',6,passage)
