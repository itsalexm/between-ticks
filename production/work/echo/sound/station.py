"""Picture-synced perspective through the concourse, tunnel and river.
The independent acoustic pass leaves dialogue, earlier gestures and subsequent scenes untouched.
"""
from timbre import *
from foley import Place

def line(i,rate):
    with wave.open(str(ROOT/'concourse'/('concourse%d.wav'%i))) as f:
        x=np.frombuffer(f.readframes(f.getnframes()),'<i2').astype('f')/32768
        return np.interp(np.arange(0,len(x),rate*f.getframerate()/S),np.arange(len(x)),x)
def passengers(p,at,d,level):
    # Randomly offset overlapping conversations. No individually intelligible lines.
    for i in range(23):
        x=line(1+i%11,p.U(.92,1.12))
        x=norm(table_shape(x,[(34,-41),(138,-19),(298,-3),(621,.31),(1334,.58),(2257,-2),(3443,-8),(6001,-22)]))
        x=np.tile(np.pad(x,(0,sec(p.U(.077,.78)))),3)
        n=sec(d)
        offset=int(p.U(0,min(sec(2.6),len(x)-n-1)))
        t=time(d)
        y=x[offset:offset+n]*env(t,p.U(.14,.62),d,p.U(.41,.95))
        pan=p.U(-.98,-.36) if i%2 else p.U(.27,.91)
        p.add(at,y,level*p.U(.00247,.0048),pan,.366,.487)
    for i in range(9):
        pan=p.U(-.92,.91)
        f=p.U(2.18,3.28)
        for j in range(6):
            a=at+p.U(.22,.51)+j/f
            if a<at+d-.26:p.foot(a,pan,p.U(.025,.114)*level)
def speaker(p,at,offset,d,v,pan):
    x=line(0,.954)[sec(offset):sec(offset+d)]
    x=norm(table_shape(x,[(10,-80),(178,-51),(371,-9),(556,-2),(773,3),(1143,-1),(1542,-7),(2340,-17),(4634,-48)]))
    t=time(d);x*=env(t,.276,d,.52)
    p.add(at,x,v*.37,pan,.95,2.7)
    p.add(at+.112,x,v*.31,-pan,.81,1.63)
    p.add(at+.197,x,v*.16,.07,.47,1.34)
def start():
    p=Place(26,42,14405)
    p.rain(25.471,5.06,.46)
    p.wind(25.012,6.012,.64)
    passengers(p,26.026,4.39,1.44)
    speaker(p,26.849,.391,3.07,.021,.716)
    p.bell(26.28,72,.016,1.49,.68,.34)
    p.bell(26.625,77,.014,1.36,.68,.28)
    # A traveller passes the near bench and slows. The caster hits each joint in the floor.
    for i,(a,l) in enumerate([(26.336,.36),(26.73,.45),(27.146,.54),(27.614,.46),(28.135,.35),(28.795,.19)]):
        p.foot(a,-.917+.089*i,l*1.18)
        p.noise(a+.047,.108,2660,.018*l,-.772+.071*i,1.37,.006,.099,.14,.33)
    for j in range(13):
        a=26.682+j*.134+j*j*.00197
        p.noise(a,.109,487,.024,-.71+.032*j,2.31,.002,.093,.27,.35,lambda t:exp(-t*23))
        if j%3==0:p.wheel(a+.015,.038,-.656)
    p.noise(26.56,2.412,431,.009,-.587,1.64,.441,.761,.23,.31,lambda t:.74+.2*cos(44*t)+.13*sin(76.1*t))
    p.noise(27.437,.344,969,.032,-.694,.71,.124,.216,.16,.27)
    # Perspective change. The front of the train is almost head-on until it clears the line.
    for h,v,q in [(69,.104,1.61),(138,.096,1.44),(308,.063,.77),(916,.047,.82),(3986,.021,.93)]:
        for pan in [-.17,.44]:
            def approach(t):
                x=t-3.958
                return .054+.229*smooth((x+3.19)/3.31)+.827/(1+(x/.459)**2)
            p.noise(26.159,4.61,h,v,pan,q,.81,.627,.22,.327,approach)
    for f,g,pan in [(74.1,.079,.21),(147.67,.062,.03),(219.6,.033,-.211),(426,.018,.34),(962,.019,.41),(1520,.009,.519)]:
        t=time(5.948)
        r=t-3.83
        phase=np.cumsum((1-.144*r/sqrt(.033+r*r)+.003*cos(18*t))*T*f/S)
        y=(sin(phase)+.214*sin(1.998*phase))*env(t,1.337,5.948,1.667)/sqrt(1+3.14*r*r)
        p.add(26.371,y,g,pan,.215,.28)
    p.rush(30.115,1.96,.724,.128)
    for i,pan in enumerate([-.36,.68,.89]):
        q=30.048+.075*i
        p.noise(q-.124,.341,180,.147,pan,.72,.123,.215,.24,.21)
        p.noise(q-.083,.259,1372,.077,pan,.66,.083,.174,.18,.24)
        p.noise(q-.091,.274,4516,.023,pan,.78,.086,.187,.17,.19)
    # Separate panels cut wind, then the next pair of axles carries the weight.
    for a,g in [(30.335,.97),(30.619,.75),(30.891,.84),(31.164,.81),(31.43,.88),(31.71,.77)]:
        p.wheel(a,.171*g,.688)
        p.wheel(a+.049,.097*g,.815)
        p.noise(a-.056,.188,184,.118*g,.77,1.31,.064,.117,.18,.23)
        p.noise(a-.041,.157,896,.069*g,.88,.71,.046,.111,.14,.26)
        p.noise(a+.047,.119,3004,.034*g,.83,.77,.034,.083,.19,.216)
        for offset in [.009,.139]:
            p.noise(a+offset,.107,624,.043*g,.93,1.18,.039,.067,.11,.14)
    p.noise(30.202,1.889,168,.065,.813,.77,.115,.241,.12,.14)
    p.noise(30.239,1.871,1257,.026,.842,.83,.086,.22,.17,.19)
    p.tracks(30.96,10.71,.83)
    p.whine(31.51,7.85,61,214,.022,-.41,1.5,1.49)
    p.whine(31.78,6.23,216,684,.011,.64,2.39,1.29)
    # Tunnel wall pressure, stanchion taps and a burst of open air.
    for pan in [-.78,.79]:
        p.noise(31.868,2.565,79,.038,pan,2.44,.167,.147,.21,.181)
        p.noise(31.901,2.594,286,.022,pan,1.39,.143,.187,.17,.34)
        p.noise(31.923,.391,128,.068,pan,.74,.096,.295,.16,.38)
        for j in range(8):
            at=32.16+j*.278-.00177*j*j+pan*.026
            p.noise(at-.058,.14,498,.024,pan,1.06,.059,.077,.21,.29)
        p.noise(34.276,1.23,1370,.027,pan,.76,.174,.956,.346,.31)
        p.noise(34.261,1.65,3490,.012,pan,.63,.223,1.303,.437,.31)
    p.rush(34.344,1.056,.46,.081)
    p.wind(33.61,6.02,.88)
    p.bell(34.41,76,.026,3.51,-.527,.19)
    p.bell(34.77,72,.021,2.94,.61,.32)
    # A brief train in the opposite direction. Dip underneath the sentence.
    p.train(37.421,.393,.67)
    p.noise(37.282,.26,272,.072,-.77,.83,.108,.132,.17,.237)
    p.noise(37.31,.22,1374,.035,-.79,.67,.081,.139,.229,.231)
    p.whine(37.982,3.671,451,223,.018,-.29,1.44,.72)
    # Passing inside the second station roof. The clock pull begins in this reverberation.
    p.noise(39.177,.473,137,.061,.15,.87,.172,.293,.34,.478)
    passengers(p,39.399,2.54,1.331)
    speaker(p,39.68,1.509,1.962,.012,-.631)
    for j in range(5):
        p.foot(39.696+.344*j,.719-j*.18,.188)
    p.rush(41.647,1.137,.43)
    p.finish('concourse')
def splice(music,fx,duck):
    n,m=sec(25),sec(42.25)
    t=np.arange(n,m)/S
    new=np.load(ROOT/'concourse.npy',mmap_mode='r')[:,:m-n]
    fader=env(t-25.93,.337,42.217-25.93,.602)
    def ride(points):
        a,b=np.array(points).T
        return amp(np.interp(t,a,b)).astype('f')
    level=ride([(25,0),(29.54,-.9),(30.03,-1.98),(30.23,-2.21),(30.48,-1.67),(31.84,-.36),(32.52,-.66),(34.49,.14),(35.47,-.89),(37.42,-1.57),(37.94,-.92),(39.61,.74),(40.8,.83),(42.1,-.45)])
    hold=1-smooth((t-29.9)/.211)*smooth((30.54-t)/.167)
    fx[:,n:m]=fx[:,n:m]*(1-fader)+new*(fader*level*amp(-2.96*duck[n:m]*hold))
    music[:,n:m]*=ride([(25,0),(26.37,0),(27.16,-6.81),(27.73,-21),(28.06,-19),(28.67,-6.43),(29.83,-2.84),(30.221,-2.94),(31.41,0),(33.91,-.9),(34.337,1.91),(34.973,1.636),(35.63,0),(39.79,-.12),(40.79,-1.37),(42.08,0)])
if __name__=='__main__':start()

