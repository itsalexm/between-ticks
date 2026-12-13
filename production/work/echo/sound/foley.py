"""Diegetic track. Rain, traction and brakes, hands, shutters, pulse pairs, glass and doors."""
from timbre import *
from knocks import impact
from copy import copy


def stair_at(i):
    # real/father.py touchdown(i), with 2.5 s of clock and approach at the head.
    if i<19:return 116.5+4.467*i/18+.042*sin(pi*i/18)+.007*sin(i*pi*4/9)
    return 116.5+4.467+.307*(i-18)+.0051*sin((i-18)*1.42)

def breath(p,at,d,v,catch=False):
    # Air through an opening mouth. The resonances separate on the intake,
    # then close abruptly when he sees her. On glass there is just an exhale.
    t=time(d);u=t/d
    def swell(points):
        y=np.full_like(t,points[0][1])
        for (a,b),(c,e) in zip(points,points[1:]):
            y+=(e-b)*smooth((u-a)/(c-a))
        return y
    if catch:
        pressure=swell([(0,0),(.113,.22),(.24,.75),(.31,.51),(.456,.91),(.637,1),(.766,.69),(.827,.12),(.89,.176),(1,0)])
        opening=smooth(u/.76)*(1-smooth((u-.71)/.22))
    else:
        pressure=swell([(0,0),(.114,.43),(.21,.39),(.326,.96),(.48,.82),(.691,.54),(.86,.16),(1,0)])
        opening=smooth(u/.335)*(1-smooth((u-.375)/.529))
    throat=butter_noise(p.rng,d,9,.62)
    flutter=butter_noise(p.rng,d,27,.73)
    phase=np.cumsum(T*(121+11*opening+4.3*flutter+8*throat)/S)
    air=np.zeros_like(t)
    for lo,hi,gain,q in [(244,382,.23,1.2),(454,704,.58,2.7),(974,1378,.55,2.4),(1908,2696,.35,1.34),(3634,5872,.16,.91)]:
        a=butter_noise(p.rng,d,lo,q)
        b=butter_noise(p.rng,d,hi,q)
        air+=gain*(a*sqrt(1-opening)+b*sqrt(opening))
    air*=1+.071*throat+.091*flutter+.115*sin(phase)
    air+=.115*(sin(phase)+.39*sin(phase*2.01))*exp(-((u-.46)/.23)**2)
    p.add(at,air*pressure,v,.088 if catch else -.065,.094,.163)

def performance(main):
    # Share the three mix buses, but keep the original room, train and rain seeds
    # intact. In particular, adding footfalls must not change the reverb impulse.
    p=copy(main)
    p.rng=np.random.default_rng(186293)
    p.U=p.rng.uniform
    for i in range(-1,22):
        a=stair_at(i)
        impact_side=(-1)**i
        near=smooth((i+1)/21)
        pan=.044*impact_side-.11+.17*near
        landing=i>=18
        heft=(.25+.51*near)*p.U(.87,1.07)
        if i==18:heft*=1.25
        if i>=16:p.foot(a,pan,heft)
        # The more resonant stone landing follows the shallower wooden treads.
        h=(94 if landing else 138)+p.U(-8,6)
        p.noise(a,.123,h,.061*heft,pan,2.25,.0037,.089,.13,.42,lambda t:exp(-t*21))
        p.noise(a+.004,.053,p.U(453,672),.044*heft,pan,1.4,.0012,.041,.136,.34,lambda t:exp(-t*49))
        if i<5:continue
        # Wool brushes the bag as the hip swings through. The strap takes the
        # weight a fraction later, especially on the first flat stride.
        gain=heft*(.71 if impact_side<0 else 1.)
        brush=a-p.U(.111,.153)
        p.noise(brush,.198,p.U(476,762),.014*gain,pan+.18,.78,.081,.097,.081,.107)
        p.noise(brush+.037,.128,p.U(1931,2680),.007*gain,pan+.2,.88,.052,.07,.11,.092)
        if i in (11,15,18,20):
            p.noise(a+.051,.187,318,.031*gain,.31,1.73,.014,.143,.17,.146)
            p.noise(a+.082,.123,1177,.013*gain,.31,2.27,.039,.074,.091,.146)
            t=time(.139)
            brass=sin(T*t*1685)+.59*sin(T*t*3729)+.28*sin(T*t*4839)
            p.add(a+.064,brass*env(t,.0013,.139,.084)*exp(-t*67),.018*gain,.33,.21,.32)
    breath(p,121.213,.557,.036,True)
    breath(p,137.276,.824,.031)
    # A different father, just ahead of us. Keep the weight of the leather
    # glove and tuck the first pair underneath "From the next window".
    for j,(at,gain,pan,far) in enumerate([(171.72,.551,.738,False),(172.113,.596,.704,False),
                                          (179.866,.268,-.56,True),(180.26,.228,-.47,True)]):
        x=impact(False,j%2)
        x=np.interp(np.arange(0,len(x),.943),np.arange(len(x)),x)
        x=table_shape(x,[(26,-23),(109,1.46),(216,1.1),(467,-.42),(1291,-4 if far else -.72),(3508,-14 if far else -2.2),(7216,-23)])
        p.add(at,x,gain,pan,.53 if far else .213,.45 if far else .32)


def ambience():
    p=Place(0,224,6901102)
    p.rain(-.78,27.65,.81)
    p.wind(-.48,9.72,.51)
    p.whine(-.81,10.3,72.8,73.64,.023,-.53,.42,2.18)
    p.whine(-.91,8.7,219.3,220.04,.013,.41,.47,1.04)
    p.chime(8.855,.073,-.44)
    for j,at in enumerate([1.92,2.25,2.6]):p.glass(at,True,j,[.84,1,.92][j],.211)
    for j,at in enumerate([6.25,6.65]):p.glass(at,False,j,[.91,.84][j],-.23)
    for a in [9.46,13.11,16.67,20.34]:
        p.noise(a,.472,1673,.017,-.48,.78,.093,.32,.13,.32)
        p.noise(a+.07,.215,536,.018,-.38,1.51,.021,.184,.11,.42)
    p.tick(20.68,.101)
    p.whine(20.68,.57,571,123,.027,.31,.071,.24)
    for j,at in enumerate([22.76,23.06,23.36]):p.glass(at,True,j,[.81,.94,.85][j],.12,True)
    for j,at in enumerate([24.10,24.50]):p.glass(at,False,j,[.81,.76][j],-.15,True)
    p.train(28.056,.92,1.73)
    p.tracks(29.33,12.8,.86)
    p.whine(28.88,9.2,61,214,.022,-.41,1.5,1.49)
    p.whine(30.29,8.12,216,684,.011,.64,2.39,1.29)
    p.whine(37.21,4.84,541,217,.017,-.35,1.67,.84)
    p.rush(41.63,1.36,.69)
    for k in range(3):p.tick(42.42+k,.291 if k<2 else .184,k==1)
    p.tick(44.451,.087,True,-.28)
    p.whine(44.48,2.21,618,81,.011,-.38,.047,1.17)
    p.tracks(47.1,12.42,.47,True)
    p.train(54.73,.57,1.14)
    p.pulses(57.24,62,.13,.61,.47)
    p.rush(59.97,1.84,.83)
    for a,n,v,j in [(63.56,62,.158,.78),(67.16,65,.172,-.56),(70.93,69,.183,.51),(74.36,65,.176,-.74),(78.21,67,.221,.67)]:
        p.pulses(a,n,v,.77,j)
        p.rush(a-.03,.48,.54)
    p.whine(60.07,13.41,108,148,.018,-.31,1.59,3)
    p.whine(64.31,17.09,219,292,.015,.57,3.71,1.6)
    p.wind(60,24,.52)
    for k in range(41):
        a=78.77+4.82*(1-(1-k/41)**1.76)
        n=[62,69,74,77,81,84][k%6]
        p.key(a,n,.037,.176,.89*cos(2.3*k),.92)
    p.rush(83.48,2.17,1.15)
    p.wind(84.17,8.57,.17)
    for a,hz0 in [(88.64,2181),(89.11,1932),(89.42,2523)]:
        p.whine(a,.294,hz0,hz0*1.36,.005,-.48,.063,.217)
    p.tick(93.88,.144,True)
    p.wind(93.72,21.63,.81)
    p.tracks(95.38,6.58,.59,True)
    p.train(100.11,.56,.89)
    p.frost(101.39,10.51,.74)
    p.whine(102,9.34,483,1273,.009,.62,3.01,4.07)
    p.rush(111.52,2.29,.83)
    p.rain(114.92,29.4,.45)
    p.wind(115.87,12.46,.67)
    for i in range(-1,16):
        p.foot(stair_at(i),-.17+.014*i+.068*(-1)**i,.193+.41*smooth((i+1)/17))
    p.slide(122.24,.61)
    p.chime(126.45,.046,.51)
    p.tracks(127.28,14.37,.34)
    p.rush(143.74,2.46,1.04)
    p.train(149.97,.67,.99)
    p.tracks(147.31,17.1,.69)
    p.whine(149.33,14.31,138,493,.018,.47,2.3,3.59)
    for j,a in enumerate([151.16,154.08,157.31,160.28,163.29]):
        p.tick(a,.112,j%2==1,.5*cos(j*2))
        p.rush(a,1.13,.64)
    p.rush(164.92,2.43,1.16)
    p.wind(165,22,.81)
    for j,a in enumerate([169.04,169.38,169.72]):
        p.glass(a,True,j,[.79,.88,.67][j],.44,False,True)
        p.glass(a+.243,True,j,.26,-.76,True,True)
    for i,(a,v) in enumerate([(172.61,.53),(174.22,.43),(175.37,.38),(176.27,.38),(177.02,.31),(177.48,.24),(178.04,.22),(180.74,.31),(181.97,.22),(182.72,.21),(183.61,.19),(184.04,.19)]):
        pan=.81*cos(i*4.2)
        for j in range(3):p.glass(a+j*.287,True,j,v*(1-.12*j),pan,True,True)
    p.train(177.18,.68,1.39)
    p.rush(184.78,2.31,1.84)
    p.chime(191.04,.104,.12)
    p.rain(191.21,30.71,.42)
    p.noise(191.16,1.66,2148,.026,-.51,.84,.074,1.37,.31,.27)
    p.whine(191.22,1.52,218,82,.021,.27,.123,.721)
    for j,a in enumerate([210.5,210.84,211.2]):p.glass(a,True,j,[.93,1,.92][j],.16)
    p.slide(212.6,1.22)
    p.tick(222.24,.143,True,.08)
    performance(p)
    p.finish('environment')
class Place(Field):
    def rain(self,at,d,level):
        for p in [-.84,.83]:
            for f,v,q in [(108,.021,1.16),(357,.0091,.82),(1059,.0078,.6),(3520,.0064,.72),(6211,.0047,.8)]:
                ph=self.U(-3,3)
                self.noise(at,d,f,v*level,p,q,.71,1.07,.21,.24,lambda t:.76+.18*cos(ph+t*1.17)+.12*sin(t*.57+ph))
        for j in range(round(d*48)):
            a=at+self.U(0,d-.25);p=self.U(-.93,.93)
            f=921+self.U()**2*6091
            self.noise(a,.062,f,self.U(.002,.022)*level,p,2.78,.00045,.051,.11,.22,lambda t:exp(-123*t))
        for j in range(round(2.8*d)):
            p=self.U(-.93,.93);a=at+self.U(.12,d-.62)
            f=self.U(382,1332);t=time(.171)
            x=sin(T*f*t*(1+.46*(1-exp(-t*46))))*exp(-t*57)*env(t,.002,.171,.07)
            self.add(a,x,level*self.U(.006,.028),p,.32,.28)
    def glass(self,at,child,index,vol,p,phone=False,far=False):
        y=impact(child,index,phone)
        self.add(at,y,vol,p,.29 if far else .094,.39 if far else .192)
        if child and not far:
            self.noise(at-.063,.134,1001,.012*vol,p,1.38,.052,.081,.061,.17)
    def tick(self,at,vol,flip=False,p=.11):
        t=time(.47)
        hz=923 if not flip else 748
        x=(sin(T*t*hz)+.56*sin(T*t*hz*2.418)+.41*cos(T*t*hz*3.614))*exp(-t*125)
        x+=.39*sin(T*t*hz*.31)*exp(-t*68)+.11*sin(T*t*hz*1.67)*exp(-t*24)
        x+=self.rng.normal(size=len(t))*.39*exp(-t*246)
        self.add(at,x*env(t,.00049,.47,.23),vol,p,.34,.63)
        self.noise(at+.016,.061,1033,vol*.43,p,1.5,.002,.059,.35,.29,lambda t:exp(-t*71))
    def chime(self,at,v,p=.31):
        self.bell(at,74,v,3.97,p,.42)
        self.bell(at+.412,69,v*.83,3.49,p*.43,.36)
    def wheel(self,a,v,p):
        t=time(.268)
        f=self.U(108,131)*T
        y=(sin(t*f)+.36*sin(t*f*3.16)+.21*sin(t*f*5.49))*exp(-t*26)*env(t,.00168,.268,.077)
        self.add(a,y,v,p,.114,.392)
        self.noise(a,.103,723,v*.57,p,1.46,.001,.089,.21,.19,lambda t:exp(-t*37))
        self.noise(a,.073,3546,v*.17,p,1.71,.001,.059,.18,.33,lambda t:exp(-t*42))
    def train(self,a,v,d=1.62):
        for p in [-.74,.74]:
            for f,q,g,b in [(91,1.66,.131,.619),(231,.87,.089,.47),(933,.65,.078,.289),(2703,1.24,.042,.211),(6210,.66,.018,.149)]:
                diff=.095*p
                def distant(t):
                    x=t-diff-2.19
                    return (1/(1+(x/b)**2)+.52*smooth(x*12)*(.84+.16*sin(27*x)+.19*cos(13.5*x)))*(1+.42*p*sin(5.61*x))
                self.noise(a-2.19,2.19+d,f,v*g,p,q,.58,min(.78,d*.64),.21,.36,distant)
            self.noise(a-.16+p*.069,.44,606,v*.095,p,.82,.169,.26,.28,.31)
        for f,g,p in [(73.4,.116,-.31),(146.8,.073,.27),(220.3,.044,-.13),(773,.028,.36),(1684,.0098,-.61)]:
            t=time(1.97+d)
            q=t-1.97
            phase=np.cumsum((1-.157*q/sqrt(q*q+.032)+.003*sin(17*t))*T*f/S)
            y=(sin(phase)+.26*sin(phase*2.012))*env(t,.67,1.97+d,.72)/sqrt(1+q*q*4.14)
            self.add(a-1.97,y,v*g,p,.21,.47)
        for k in range(max(1,round(d/.352)-1)):
            self.wheel(a+k*.352,.149*v,-.47)
            self.wheel(a+.078+k*.352,.09*v,.53)
    def tracks(self,at,d,v,rapid=False):
        for p in [-.79,.79]:
            for f,q,g in [(102,1.36,.039),(281,2.12,.019),(780,.82,.011),(4671,.73,.0051)]:
                phase=self.U(-3,3)
                self.noise(at,d,f,g*v,p,q,.52,.79,.18,.22,lambda t:.72+.23*cos(t*9.13+phase)+.17*sin(t*19.8))
        k=0;tm=at+.29
        while tm<at+d-.31:
            interval=(.498 if not rapid else .269)*(1-.41*(tm-at)/d)
            p=.41 if k%2 else -.42
            self.wheel(tm,v*.073,p)
            self.wheel(tm+.065,.051*v,-p)
            k+=1;tm+=interval
    def whine(self,at,d,f1,f2,v,p,a=.76,r=.87):
        t=time(d)
        f=f1*(f2/f1)**(1-(1-t/d)**1.54)
        phase=np.cumsum(f*T/S*(1+.0017*sin(t*19.7)))
        y=sin(phase)+.26*sin(phase*2.003)+.29*sin(phase*1.007)+.093*sin(phase*4.47)
        self.add(at,y*env(t,a,d,r),v,p,.344,.29)
    def pulses(self,at,base,v,size,p):
        for j in range(2):
            a=at+j*(.39 if at<60 else .33)
            n=base+7*j
            position=(p if not j else -.73*p)
            x=time(size+.21)
            hz0=hz(n)
            q=T*hz0*(x+.000647*(1-exp(-x*183)))
            y=(sin(q)+.29*sin(2.008*q)+.14*sin(3.02*q)+.06*sin(5.12*q))*exp(-7*x/size)*env(x,.0017,size+.21,.11)
            self.add(a,y,v,position,.41,.31)
            self.noise(a-.066,.174,2111,.126*v,position,1.14,.064,.109,.27,.21)
            self.key(a+.019,n+12,v*.57,.279,-position,.89)
            self.key(a+.042,n+19,v*.31,.197,position,.69)
            self.strike(a,n-36,.59*v,False)
    def slide(self,at,v):
        d=1.37
        for p in [-.68,.68]:
            self.noise(at-.093,d,128,.061*v,p,1.18,.211,.28,.31,.37)
            self.noise(at+.043,d,1047,.029*v,p,.97,.077,.62,.26,.31)
            self.noise(at+.029,.706,3293,.019*v,p,.78,.053,.619,.219,.35)
            self.whine(at+.09,1.19,98,217,.021*v,p,.081,.767)
            self.wheel(at,v*.127,p)
            self.wheel(at+.049,v*.092,-p)
            self.wheel(at+1.237+.008*p,v*.141,-p)
    def wind(self,at,d,v):
        for p in [-.79,.74]:
            for f,g in [(103,.026),(256,.018),(714,.009),(1621,.007)]:
                ph=self.U(-3,3)
                self.noise(at,d,f,v*g,p,1.17,1.54,1.84,.46,.11,lambda t:.71+.22*sin(t*1.49+ph)+.21*cos(t*.72+ph))
    def foot(self,at,p,v):
        self.noise(at,.129,158,.17*v,p,1.22,.008,.117,.17,.31,lambda t:exp(-t*12))
        self.noise(at+.026,.146,1128,.047*v,p,.76,.006,.129,.17,.31,lambda t:exp(-t*14))
        self.noise(at+.063,.125,3438,.024*v,p,1.72,.013,.109,.19,.31)
    def frost(self,at,d,v):
        for j in range(round(d*14)):
            t0=at+self.U(0,d-.11)
            t=time(.229)
            F=self.U(1634,6412)
            y=(sin(T*F*t)+.51*sin(T*F*t*1.731))*exp(-t*self.U(41,121))*smooth(t/.001)
            self.add(t0,y,self.U(.003,.021)*v,self.U(-.89,.89),.62,.37)

if __name__=='__main__':ambience()

