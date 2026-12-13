"""The two ways of touching window glass."""
from timbre import *
def impact(child=False,index=0,muted=False):
    R=np.random.default_rng(77613+index+int(child)*911)
    d=.397
    t=time(d)
    # A door-sized laminated pane. Frequencies are not harmonics of one note.
    modes=[(96,.34,15.7),(154,.61,21),(216,.53,33),(309,.59,35),(432,.38,42),(683,.17,38),(951,.142,48),(1378,.068,48),(2389,.031,57)]
    if child:
        modes=[(107,.17,19),(167,.42,24),(273,.65,32),(416,.57,39),(558,.43,45),(751,.201,48),(1045,.122,56),(1473,.051,52),(2381,.027,68)]
    y=np.zeros_like(t)
    for f,g,r in modes:
        base=T*f*(1+R.uniform(-.018,.018))
        p=base*(t+.00077*(1-exp(-t*236)))
        x=sin(p+R.uniform(-.27,.27))+.21*sin(1.017*p+.37)
        y+=x*g*exp(-t*r*R.uniform(.84,1.14))
    for freq,g,dec in [(197,.57,82),(684,.34,63),(1946,.36,117),(3147,.128,176)]:
        y+=butter_noise(R,d,freq,1.37)*g*exp(-dec*t)
    delay=R.uniform(.009,.016)
    # Skin recoil or fabric brushing away; followed by room reflections.
    u=np.maximum(0,t-delay)
    y+=.19*butter_noise(R,d,379,.83)*smooth(u/.002)*exp(-u*81)
    y*=env(t,.00141 if child else .00069,d,.099)
    if child:
        y+=.063*butter_noise(R,d,1118,.64)*env(t,.0023,d,.17)*exp(-t*26)
    for delay,g in [(.021,.13),(.038,-.093),(.064,.059),(.119,.025)]:
        offset=sec(delay+R.uniform(-.003,.003))
        y[offset:]+=y[:-offset]*g
    z=table_shape(y,[(23,-60),(67,-13),(138,-2),(350,0),(583,1.29),(1700,2.61),(3490,-.33),(7801,-18)])
    z+=butter_noise(R,d,433,.72)*.043*env(t,.009,d,.161)*exp(-13*t)
    for h,g in [(846,.081),(1221,.077),(1782,.048),(2482,.051),(4026,.016)]:
        z+=g*sin(T*h*t+.14)*exp(-t*(24+.003*h))*smooth(t/.0016)
    z+=butter_noise(R,d,3172,.74)*(.39 if child else .48)*exp(-t*179)*smooth(t/.00046)
    z=np.tanh(1.41*z/max(abs(z)))
    if muted:z=table_shape(z,[(53,-42),(206,-6),(419,1),(1330,2),(3104,-3),(4590,-14),(8002,-29)])
    return z/max(abs(z))*(.619 if child else .713)*env(t,.0007,d,.052)
if __name__=='__main__':
    wavefile('knock.wav',impact())

