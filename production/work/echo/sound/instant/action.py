"""Physical action. All timing in seconds from first picture."""
from stage import *

class Room(Stage):
    def __init__(self,start,stop,seed):
        super().__init__(start,stop,seed,room=6431)
    def terminal(self,a,d,vol):
        # A room full of people, built entirely out of moving resonances,
        # footsteps and cases. No talk tracks or announcements.
        for i in range(16):
            pan=self.U(-.94,.94)
            lo=self.U(119,239)
            t=time(d)
            state=slow(self.rng,d,self.U(2.7,6.2))
            f=lo*(1+state*.18+.021*sin(t*29.39))
            phase=np.cumsum(f*(T/S))
            t3=sin(phase)*.86+.58*sin(2*phase)+.293*sin(3*phase+.44)+.145*sin(5*phase+.55)
            flutter=slow(self.rng,d,self.U(1.7,3.22))
            level=(.7+.2*state)*(.46+.42*flutter)
            murmur=t3+.326*butter_noise(self.rng,d,557,1.53)
            self.add(a,murmur*level*env(t,self.U(.61,1.),d,self.U(.7,1.49)),.0081*vol,pan,.731,1.12)
        for i in range(round(d*1.86)):
            offset=self.U(.01,d-.83)
            pan=self.U(-.92,.91)
            direction=self.U(-.091,.08)
            pace=self.U(.338,.651)
            heel=self.U(.034,.139)*vol
            for j in range(7):
                pos=offset+j*pace+self.U(-.027,.029)
                if pos>d-.139:break
                self.foot(a+pos,np.clip(pan+j*direction,-.91,.93),heel*(.896+.319*cos(1.37*j)))
        for pan in (-.81,.66):
            for f,v,q in [(97,.013,2.62),(344,.0095,1.42),(761,.0067,.77),(1587,.0034,.61)]:
                self.noise(a,d,f,v*vol,pan,q,.311,.716,.46,.39,lambda t:.746+.219*cos(1.933*t+pan)+.084*sin(t*5.3))
    def fabric(self,a,d,v,p):
        for f,g,q in [(318,.53,1.23),(759,.29,.71),(2200,.155,.81),(6380,.048,.619)]:
            self.noise(a,d,f,v*g,p,q,d*.39,d*.461,.119,.139,lambda t:1+.17*cos(31.2*t)+.13*sin(19.31*t))
    def thunder(self,flash,d,v,pan=.31,delay=.26):
        at=flash+delay
        for j in range(7):
            dt=d*(.074*j+.093*(j%2))
            pos=pan+.398*cos(2.17*j)
            f=self.U(51,84)
            level=v/(1+.309*j)
            size=(d-dt)*self.U(.71,.99)
            self.noise(at+dt,size,f,.086*level,pos,1.57,.027+.071*j,size*.827,.31,.413,lambda t:exp(-2.68*t/size))
            self.noise(at+dt,size,2.61*f,.042*level,pos,.91,.037+.068*j,size*.847,.53,.214,lambda t:exp(-3.72*t/size))
        for s in (-1,1):
            self.noise(at+.054*s,.52,465,.018*v,.72*s,.82,.019,.491,.36,.231,lambda t:exp(-3.69*t))
            self.noise(at+.071*s,.23,1499,.009*v,.69*s,1.12,.016,.197,.41,.292,lambda t:exp(-9.51*t))
    def jet(self,a,d,v,side=1,high=.72,tone=.73):
        # Apparent pressure wave arriving before the source itself.
        t=time(d)
        q=(t/d-.578)*2.36
        near=1/(1+(q/.242)**2)
        path=side*.967*np.tanh(q*3.24)
        for f,g,n,h in [(81,.145,1.17,.72),(311,.103,.76,.53),(1231,.057,.82,.36),(5917,.021*high,.62,.29)]:
            y=butter_noise(self.rng,d,f,n)*env(t,d*.33,d,d*.219)/(1+(q/h)**2)
            self.motion(a-.578*d,y,v*g,path,.207,.281)
        u=2*pi*93.2/S*(1-side*.127*path+.007*cos(t*7.31))
        phase=np.cumsum(u)
        y=(sin(phase)+.66*sin(1.978*phase))*env(t,d*.21,d,d*.34)*near
        self.motion(a-.578*d,y,v*.156*tone,path,.143,.19)
    def ring(self,a,f,v,d=1.13,p=.13,hard=.66):
        t=time(d)
        w=T*f*(t+.00053*(1-exp(-t*216)))
        y=sin(w)+.406*sin(w*2.033+.251)+hard*.214*sin(w*3.765+.55)+hard*.119*sin(w*5.193+.66)
        self.add(a,y*env(t,.0013,d,.12)*exp(-t*5.461/d),v,p,.472,.494)
        self.noise(a,.082,1759,.32*v,p,1.31,.0011,.076,.186,.114,lambda t:exp(-t*61))
    def clock(self,a,v,side=1,final=False):
        # One gear tooth, the catch, the soft body behind the dial.
        self.tick(a,v*.876,side<0,-.037*side)
        self.ring(a+.002,411 if side>0 else 377,.225*v,.44,.12*side,.58)
        self.ring(a+.029,195,.141*v,.48,-.116*side,.51)
        self.noise(a+.024,.152,672,v*.136,.26*side,.87,.0023,.113,.257,.44,lambda t:exp(-t*36))
        if final:
            self.ring(a+.059,246.751,.123*v,1.913,-.08,.27)
            self.noise(a-.047,.086,3617,.05*v,.115,1.15,.042,.044,.139,.314)
    def relay(self,a,v,p=0):
        self.noise(a,.18,89,v*.23,p,1.692,.003,.158,.146,.266,lambda t:exp(-16.4*t))
        self.noise(a+.002,.091,374,v*.31,p,1.34,.0011,.083,.083,.219,lambda t:exp(-42*t))
        self.noise(a+.011,.109,1812,v*.109,p,.886,.0027,.098,.181,.341,lambda t:exp(-44*t))
        self.ring(a+.012,283,v*.214,.197,p,.31)
        self.ring(a+.032,736,v*.094,.267,-p,.23)
    def twine(self,a,d,f1,f2,v,p,dist=.1,diff=.066):
        t=time(d)
        f=f1*(f2/f1)**smooth(t/d)
        phase=np.cumsum(f*T/S*(1+.0018*sin(39.6*t)))
        y=sin(phase)+.23*sin(2.004*phase+.139)+.19*sin(phase*1.009+.68)+.106*sin(3.037*phase)
        self.add(a,y*env(t,dist,d,diff),v,p,.32,.274)
    def signal(self,a,n,v,p):
        # A luminous wave rushing along a strand; a second pulse catches up.
        for j in (0,1):
            at=a+j*(.39 if a<46 else .33)
            pan=p if not j else -.81*p
            note=n+j*7
            self.shard(at,note,v*(1-.16*j),.871,pan,-.00241)
            self.mallet(at+.027,note+12,v*.452,.322,-pan,.78,.139)
            self.twine(at-.127,.19,hz(note-21),hz(note),.169*v,-pan,.109,.072)
            self.noise(at-.047,.163,1170,v*.198,pan,1.31,.05,.11,.274,.184)
            self.noise(at-.013,.171,187,v*.282,pan,.89,.011,.151,.18,.27)
            self.strike(at,note-31,.514*v,False)

def station():
    p=Room(0,28,771741)
    p.terminal(-.811,6.783,1.37)
    p.rain(-.72,5.66,.37)
    p.wind(-.93,6.982,.591)
    # A traveller and a single rattling wheel come by on our left.
    for j,(a,l) in enumerate(((.331,.31),(.748,.44),(1.139,.501),(1.604,.421),(2.11,.267),(2.791,.161))):
        p.foot(a,-.908+.092*j,l)
        p.noise(a+.046,.112,2718,.019*l,-.791+.069*j,1.21,.007,.094,.131,.319)
    for j in range(13):
        a=.673+j*.133+j*j*.00232
        p.noise(a,.111,486,.019,-.721+.044*j,2.27,.0021,.102,.27,.35,lambda t:exp(-23*t))
        if j%3==0:p.wheel(a+.011,.041,-.616)
    p.noise(.574,2.423,429,.0098,-.591,1.581,.439,.721,.216,.392,lambda t:.71+.21*cos(48*t)+.114*sin(73.89*t))
    p.fabric(1.449,.359,.071,-.682)
    # The arriving train passes the crowd at 3.86 and reaches the camera at 4.31.
    for h,v,q in [(69,.081,1.61),(138,.073,1.44),(308,.057,.77),(916,.041,.82),(3986,.019,.93)]:
        for pan in (-.17,.44):
            def approach(t):
                x=t-3.959
                return .051+.216*smooth((x+3.21)/3.31)+.834/(1+(x/.491)**2)
            p.noise(.165,4.623,h,v,pan,q,.812,.628,.239,.32,approach)
    for f,g,pan in [(73.86,.083,.217),(147.04,.062,.023),(219.17,.031,-.219),(426.7,.016,.347),(968,.014,.431),(1519.8,.009,.519)]:
        t=time(5.948)
        r=t-3.83
        phase=np.cumsum((1-.144*r/sqrt(.033+r*r)+.003*cos(18*t))*T*f/S)
        y=(sin(phase)+.214*sin(1.998*phase))*env(t,1.337,5.948,1.667)/sqrt(1+3.14*r*r)
        p.add(.371,y,g,pan,.215,.28)
    p.jet(4.159,2.186,.793)
    p.rush(4.115,1.947,.553,.141)
    for i,pan in enumerate((-.36,.68,.89)):
        q=4.048+.075*i
        p.noise(q-.124,.341,180,.093,pan,.72,.123,.215,.24,.21)
        p.noise(q-.083,.259,1372,.061,pan,.66,.083,.174,.18,.24)
        p.noise(q-.091,.274,4516,.019,pan,.78,.086,.187,.17,.19)
    for a,g in [(4.335,.97),(4.619,.75),(4.891,.84),(5.164,.81),(5.43,.88),(5.71,.77)]:
        p.wheel(a,.156*g,.688)
        p.wheel(a+.049,.091*g,.815)
        p.noise(a-.056,.188,184,.101*g,.77,1.31,.064,.117,.18,.23)
        p.noise(a-.041,.157,896,.054*g,.88,.71,.046,.111,.14,.26)
        p.noise(a+.047,.119,3004,.031*g,.83,.77,.034,.083,.19,.216)
        for offset in [.009,.139]:p.noise(a+offset,.103,628,.036*g,.935,1.18,.039,.067,.11,.14)
    p.noise(4.202,1.889,168,.056,.811,.77,.115,.241,.12,.149)
    p.noise(4.239,1.871,1257,.026,.842,.83,.086,.22,.17,.19)
    # The other side of the glass. Snow, the idling train and cloth.
    p.terminal(5.641,10.489,1.086)
    p.wind(5.427,10.71,.448)
    p.twine(5.848,8.633,74.067,73.96,.022,.29,.437,.818)
    p.twine(5.982,8.19,219.316,218.871,.0091,-.46,.52,.639)
    p.noise(6.011,1.26,2361,.011,.41,.74,.076,1.079,.286,.39)
    for a,d,v,pn in [(6.701,.664,.057,-.24),(7.376,.481,.045,-.147),(7.969,.508,.034,-.091),(8.536,.498,.025,.187),(9.401,.427,.019,.231),(10.18,.568,.015,.171)]:
        p.fabric(a,d,v*.754,pn)
    for j in range(5):
        p.foot(6.324+.404*j,-.873+.071*j,.248-.042*j)
    # Warning, dual motors, rubber contact and lock.
    p.bell(10.952,78,.121,2.763,-.138,.528)
    p.bell(11.244,73,.103,2.566,-.109,.431)
    p.ring(10.958,1479,.021,.698,-.075,.37)
    p.ring(11.249,1109,.022,.581,-.069,.292)
    p.relay(11.453,.243,.41)
    for s in (-1,1):
        shift=s*.011
        t=time(1.683)
        pos=s*(.677-.604*smooth(t/1.533))
        for h,q,g in [(193,1.311,.036),(611,1.88,.025),(2663,1.384,.012),(5881,.914,.0064)]:
            y=butter_noise(p.rng,1.683,h,q)*env(t,.19,1.683,.147)*(.846+.162*sin(38*t)+.149*cos(81.3*t))
            p.motion(11.435+shift,y,g,pos,.18,.293)
        p.twine(11.466+shift,1.586,118+s,286+.23*s,.019,.429*s,.171,.347)
        p.noise(11.489+shift,.733,2221,.018,.417*s,.81,.083,.624,.287,.387)
        p.wheel(13.107+shift,.141,.182*s)
    p.noise(13.117,.214,133,.117,.041,1.07,.0032,.179,.149,.318,lambda t:exp(-17*t))
    p.relay(13.302,.411,.067)
    p.twine(13.348,.568,213,59,.031,-.043,.047,.249)
    # The first movement to the right. Rail spacing shrinks with velocity.
    p.relay(14.168,.236,.375)
    for j in range(13):
        a=14.36+3.629*(j/13)**.676
        p.wheel(a,.091+.04*j/13,.381+.431*j/13)
        p.wheel(a+.049,.054,.446+.399*j/13)
        p.noise(a-.061,.178,321,.021+j*.0017,.412+.033*j,1.081,.061,.099,.216,.228)
    p.twine(14.09,3.929,69.13,291,.051,.41,.683,.201)
    p.twine(14.167,3.884,213.31,1037,.021,.453,.821,.211)
    p.noise(14.173,4.21,123,.047,.67,.92,2.822,.461,.201,.211)
    p.noise(14.311,3.941,1197,.031,.757,.81,3.178,.316,.26,.13)
    p.jet(17.891,1.23,1.183,tone=.914)
    # Tunnel pressure, then open air over the river.
    p.tracks(17.713,10.012,.871)
    p.whine(17.921,7.854,61,214,.026,-.42,1.35,1.117)
    p.whine(17.996,6.19,216,684,.009,.61,2.37,1.31)
    for pan in (-.78,.79):
        p.noise(17.868,2.565,79,.041,pan,2.44,.167,.147,.21,.181)
        p.noise(17.901,2.594,286,.022,pan,1.39,.143,.187,.17,.34)
        p.noise(17.923,.391,128,.068,pan,.74,.096,.295,.16,.38)
        for j in range(8):
            at=18.16+j*.278-.00177*j*j+pan*.026
            p.noise(at-.058,.14,498,.024,pan,1.06,.059,.077,.21,.29)
        p.noise(20.276,1.23,1370,.023,pan,.76,.174,.956,.346,.31)
        p.noise(20.261,1.65,3490,.012,pan,.63,.223,1.303,.437,.31)
    p.rush(20.344,1.096,.511,.106)
    p.wind(19.613,6.031,.918)
    p.train(23.421,.536,.67)
    p.jet(23.438,.749,.446,-1)
    p.whine(23.982,3.671,451,223,.018,-.29,1.44,.72)
    p.noise(25.177,.473,137,.061,.15,.87,.172,.293,.34,.478)
    p.terminal(25.345,2.621,1.291)
    for j in range(5):p.foot(25.696+.344*j,.719-j*.18,.237)
    p.rush(27.684,1.183,.627,.163)
    p.thunder(21.758,2.18,.77,-.386,.231)
    p.finish('station')

if __name__=='__main__':station()
