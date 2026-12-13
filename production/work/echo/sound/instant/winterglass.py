"""IV. A town at the scale of a snowflake. An ordinary crossing inside it."""
from stage import *
from action import Room

def crystal():
    p=Stage(70,100,251881)
    # The first daylight chord. Let the entire city rise out of it.
    p.hum(70.413,38,6.132,.166,.367,.516,1.47)
    p.drum(71.026,38,.323,True)
    p.chord(70.967,[38,45,59,64,66],.167,5.817,.058,.694)
    p.note(70.377,50,6.472,'organ',.081,.214,.691,1.761,4,.328,.692)
    p.note(70.491,57,6.771,'organ',.067,-.251,1.12,2.313,3,.581,.682)
    p.arch(70.602,[45,54,59,64,69],4.616,.052,.937,1.22,.69,True)
    p.arch(73.976,[43,50,59,62,66],3.419,.052,.719,1.439,.84,True)
    p.line([(70.672,66,1.483,.77),(72.155,69,1.27),(73.425,71,1.416),(74.841,74,2.777,.94)],
            'violin',.091,-.07,.569,1.655,5,.717,.561)
    p.note(73.361,35,3.388,'bass',.107,-.223,.874,1.457,4,.851,.423)
    p.cymbal(74.033,2.398,.019)
    # A descending answer in the window of a taxi.
    for a,n,v in [(74.551,74,.133),(75.072,71,.131),(75.528,69,.118),(76.211,66,.156),
                  (77.146,59,.168),(78.271,62,.137),(79.143,66,.116),(79.701,64,.098),(80.463,62,.143)]:
        p.piano(a,n,v,3.73,wet=.573)
    p.chord(76.953,[43,50],.142,4.927,.082,.567)
    p.line([(75.718,54,1.67,.68),(77.388,55,1.547,.88),(78.935,59,1.482),(80.417,57,1.414)],
             'cello',.062,.14,.728,.77,2,.552,.384)
    p.backwards(80.962,62,.112,1.531,-.31)
    # The day is gone almost before we recognise the street. Each new
    # winter is shorter. The piano draws the outline of the frozen world.
    rows=[
        (80.894,82.959,35,[47,54,59,62],[59,62,66,71,73,69],8),
        (82.959,84.728,31,[43,50,59,66],[59,62,66,69,71,74],9),
        (84.728,86.078,28,[40,47,55,62],[59,64,67,71,74,78],10),
        (86.078,87.092,33,[45,52,61,64],[57,64,69,73,76,81],11),
        (87.092,87.912,38,[45,50,54,61],[62,66,69,74,78,81],12)]
    for i,(a,b,root,ns,fig,count) in enumerate(rows):
        d=b-a
        p.hum(a,root,d+.317,.159,.501,.081,.417)
        p.drum(a,root,.344,i in (0,2))
        p.arch(a-.136,ns,d+.787,.061,.393,.879,.744,i in (0,1,4))
        for k in range(count):
            n=fig[k%6]
            t=a+d*k/count
            if k%3==0:
                p.spiccato(t,n-12,.091,.27,-.269,.817)
            p.mallet(t,n,.071 if k%2==0 else .048,.36,.566*sin(k*1.691),.83,d/count)
            if k%2==0:p.mallet(t+d/count*.4,n+12,.038,.181,-.711*cos(1.877*k),.39)
        p.piano(a+.096,fig[4],.132,min(3.14,d+.86),wet=.491,hard=True)
    p.line([(80.798,66,.929),(81.727,71,.652),(82.379,69,.58),(82.959,74,.879,1.127),
            (83.838,73,.89),(84.728,71,.812),(85.54,74,.538),(86.078,76,1.014),(87.092,78,2.61)],
           'violin',.084,-.217,.192,1.54,4,.81,.551)
    p.arc(82.41,5.438,.021,2.626,23,5.74)
    p.cymbal(87.903,1.817,.033,True)
    # Six arms radiate from the same centre. Each train changes the harmony
    # beneath its chime without altering the three stationary top notes.
    p.note(87.682,66,9.868,'aura',.052,.13,1.17,1.796,4,.536,.951)
    p.note(87.923,73,9.314,'aura',.034,-.218,1.762,1.417,4,.366,.811)
    p.note(87.625,54,9.991,'organ',.047,.09,1.243,1.781,3,.32,.72)
    p.hum(87.848,38,5.689,.083,.12,1.061,1.937)
    p.chord(88.21,[50,57,62,69],.108,5.341,.085,.731)
    for i,(a,pitches,u,v) in enumerate([
        (88.306,[66,71,69,74,73,78],.438,.93),
        (90.652,[62,66,69,73,76,81],.32,.83),
        (92.367,[59,62,66,71,74,78],.294,.94),
        (93.911,[62,66,69,73,78,81],.236,1.06),
        (95.282,[64,69,73,76,81,85],.21,.823)]):
        for j,n in enumerate(pitches):
            t=a+j*u+p.U(-.021,.019)
            pos=sin(j*pi/3+i*1.417)*.814
            gain=.054*v*p.U(.77,1.06)
            p.shard(t,n+12,gain,1.649,pos,.00039)
            p.shard(t+u*1.37,n+19,gain*.273,.793,-.89*pos,-.0017)
            if j in (0,3):p.piano(t+.013,n,.104*v,2.86,wet=.713)
    p.line([(91.364,50,2.137),(93.501,47,2.003),(95.504,45,2.531)],'cello',.068,.177,1.077,1.116,3,.391,.613)
    p.note(95.51,62,2.47,'viola',.049,-.217,.36,1.094,3,.36,.689)
    p.backwards(99.852,69,.147,1.563,-.314)
    p.shard(99.211,78,.056,1.573,.194)
    p.shard(99.578,85,.031,1.34,-.221)
    p.finish('crystal')

def street():
    p=Room(70,100,21137)
    # Subterranean bass rises into the rooftops. Thread the wind through
    # tall buildings, then set the feet down on a wet street.
    p.wind(70.634,6.432,1.114)
    p.noise(70.596,5.88,63,.043,-.233,2.71,.91,.936,.181,.171,lambda t:.73+.22*sin(t*13.19))
    p.twine(70.879,4.816,72,131,.029,.287,.712,1.193)
    for j in range(13):
        a=71.079+4.583*(1-(1-j/13)**1.29)
        p.jet(a,p.U(.64,1.056),p.U(.091,.217),-1 if j%2 else 1,tone=.237)
    p.jet(75.931,1.796,.619,-1,tone=.294)
    p.rush(76.879,.924,.523,.07)
    p.terminal(75.792,5.483,1.491)
    p.tracks(76.094,4.906,.571)
    p.train(76.88,.239,1.792)
    # Air brakes and a taxi horn, then the click of crossing shoes.
    p.noise(77.263,.739,1864,.017,.591,.731,.063,.66,.421,.331)
    for a,d,v,pn in [(77.638,.285,.037,.627),(78.073,.183,.029,.471),(79.438,.491,.018,-.641)]:
        for f,g in [(371.42,1),(463.7,.879),(741.361,.32),(928.06,.138)]:
            t=time(d)
            q=f*T*(t+.00088*(1-exp(-t*49))-.0041*t*t/d)
            p.add(a,sin(q)*env(t,.037,d,.083),g*v,pn,.371,.47)
    for j in range(7):
        a=77.171+.412*j+.011*cos(j*3.119)
        pan=-.661+.223*j
        p.foot(a,pan,.366+.102*cos(j*1.893))
        p.noise(a+.03,.091,2889,.017,pan,.77,.021,.067,.171,.216)
        if j%2==1:p.fabric(a-.111,.197,.026,pan)
    for a,d,side in [(77.281,1.389,1),(78.431,1.922,-1)]:
        t=time(d)
        axis=.928*side*np.tanh(4.67*(t/d-.5))
        h=butter_noise(p.rng,d,1296,.68)+.873*butter_noise(p.rng,d,497,1.07)
        p.motion(a,h*env(t,.611,d,.693),.015,axis,.201,.319)
    p.jet(80.839,1.983,.746,1,tone=.381)
    p.wind(79.799,8.691,1.034)
    p.tracks(80.946,6.163,.633,True)
    p.train(85.219,.343,.843)
    p.rain(82.487,4.878,.59)
    for a,k in [(81.782,.287),(82.954,.371),(84.702,.521),(86.113,.576),(87.132,.647)]:
        p.jet(a,.719,k,(-1)**int(10*a),1.149,.293)
    p.rush(87.842,1.643,.835,.163)
    # A real train on a branch of the crystal. The first slides above us,
    # the second below; the suspended ice catches far-off wheel sounds.
    p.frost(86.023,10.788,.799)
    p.wind(87.731,10.457,.476)
    p.twine(88.172,3.19,1191,416,.012,-.376,.627,.634)
    p.twine(88.363,3.387,619,233,.017,.237,.417,.416)
    p.ring(91.111,1177,.026,.719,.41,.247)
    for a,side,pitch in ((93.54,1,743),(95.568,-1,1113)):
        d=1.18+.147*side
        p.jet(a,d,.674,side,1.396,.146)
        t=time(d)
        diff=t-d*.47
        pos=side*.919*np.tanh(diff/.328)
        f=pitch*(1-.112*side*pos)
        y=np.cumsum(f*T/S)
        z=(sin(y)+.47*sin(y*1.991)+.26*sin(y*3.036))*(.669+.27*cos(22.714*diff))
        z+=1.166*butter_noise(p.rng,d,pitch,2.68)
        p.motion(a-d*.47,z*env(t,.516,d,.436),.019,pos,.577,.113)
        for j in range(6):
            p.wheel(a+.044+.075*j,.068,side*(.168+.133*j))
    p.noise(96.034,1.333,5274,.008,.364,.743,.179,.941,.514,.383)
    p.ring(97.112,1664,.019,.837,-.144,.511)
    p.rush(99.959,1.314,.667,.085)
    p.thunder(84.143,1.851,.794,.299,.124)
    p.finish('street')

if __name__=='__main__':
    if 'effects' in sys.argv:street()
    else:crystal()
