"""VII. The same wave, once in each window. VIII. The clock returns."""
from stage import *
from action import Room
from wafer import loom
from orbit import radiance

def braid():
    p=Stage(168,189,176212,room=3489)
    # A tiny motion in the pane. Let the answer come in music alone.
    p.note(168.071,47,4.963,'organ',.047,.147,1.166,1.646,3,.316,.687)
    p.hum(168.399,35,4.356,.096,.243,.763,.99)
    p.note(168.463,62,4.41,'viola',.039,-.21,1.03,1.342,3,.56,.534)
    p.chord(168.843,[47,54],.162,4.381,.081,.716)
    for a,n,v in [(169.041,66,.233),(169.583,71,.217),(170.074,69,.157),(170.631,74,.244),(171.193,73,.197)]:
        p.piano(a,n,v,3.216,wet=.459)
        p.shard(a+.076,n+12,.026,1.96,.363*cos(4.71*a))
    p.line([(169.569,54,1.062,.61),(170.631,59,1.08,.83),(171.711,57,.791),(172.502,62,1.161),
            (173.663,61,1.783,.91)],'cello',.086,.231,.391,.772,3,.699,.587)
    p.backwards(171.643,62,.114,1.693,-.479)
    rows=[
        (171.661,173.532,31,[43,50,59,66],[59,62,66,71,69],8),
        (173.532,175.162,30,[42,50,57,64],[57,62,66,69,73],9),
        (175.162,176.727,28,[40,47,55,62],[59,64,67,71,74],12),
        (176.727,178.088,33,[45,52,61,64],[61,64,69,73,76],12),
        (178.088,179.288,35,[47,54,62,69],[59,66,71,74,78],12),
        (179.288,180.369,31,[43,50,59,66],[59,66,69,74,78],13),
        (180.369,181.313,32,[44,52,59,64],[59,64,68,71,76],13),
        (181.313,182.169,33,[45,52,61,67],[61,64,69,73,79],14),
        (182.169,182.916,30,[42,49,58,64],[58,61,67,70,76],15)]
    # Broader notes keep crossing the accelerating subdivision. Emphasize
    # a different slot in each revolution; let the fast details move out.
    for i,(a,b,n,tones,pattern,num) in enumerate(rows):
        d=b-a
        rise=min(1,i/5)
        p.hum(a,n,d+.189,.131+.029*rise,.48+.341*rise,.052,.298)
        p.arch(a-.11,tones,d+.569,.049+.003*rise,.231,.646,.46+.431*rise,i in (2,4,7))
        p.note(a-.025,tones[0],d+.42,'bass',.061+.031*rise,.14,.164,.566,3,.741,.443)
        if not i%2:p.chord(a+.051,[tones[1],tones[3],pattern[3]],.132,min(2.73,d+.831),.019,.631)
        p.drum(a,n,.334+.078*rise,i in (0,2,4,7))
        loom(p,a,d,pattern,num,.094+.037*rise,.72,.987+.067*(i%2),.658+.41*rise)
        for j in range(8):
            u=a+d*j/8
            on=j in (0,3,6)
            t=tones[(j+i)%4]
            p.drive(u,t,min(.317,d*.231),.088 if on else .057,.331*sin(i+j*2.331),1.41)
            if on or i>=2:
                p.spiccato(u+.014,t,.079 if on else .052,min(.347,d*.167),.36*cos(j*2.17),.81)
            if j in (2,4,6):p.drum(u,n+7*(j!=4),.201 if j==4 else .157,False,.19*cos(1.412*j))
            if j==4 or (j in (2,6) and i in (2,3)):p.snare(u,.106,.218,min(.431,.47*d))
            if j in (1,3,5,7):
                p.noise(u,.128,3388,.021+.012*rise,.619*sin(j*1.986),.917,.0017,.123,.28,.31,lambda q:exp(-q*32))
            if on and i>=2:
                p.mallet(u+.041,pattern[j%5]+12,.061,.262,.846*cos(j*2.136),.853)
    song=[(171.488,66,1.094,.69),(172.582,71,.963,.793),(173.545,69,1.606),
          (175.151,74,1.587,1.148),(176.738,73,.927),(177.665,69,.429),
          (178.094,71,1.203),(179.297,74,1.068),(180.365,76,.949),
          (181.314,81,.861,1.113),(182.175,82,.738,.913),(182.913,83,2.856,1.131)]
    p.line(song,'violin',.094,-.122,.571,1.011,6,.861,.568)
    p.line([(a,n-12,d,vel[0] if vel else 1.)for a,n,d,*vel in song],
           'brass',.083,.171,.381,.957,4,.819,.472)
    p.arc(173.743,9.07,.029,4.189,23,5.727,True)
    p.cymbal(175.168,1.931,.031,True)
    p.cymbal(182.903,2.741,.051,True)
    # The star. One more rising semitone, this time in the bass.
    p.drum(182.929,35,.526,True)
    p.hum(182.911,35,3.079,.183,.566,.069,.973)
    p.arch(182.82,[43,52,55,62,67,71],3.716,.062,.237,1.161,.864,True)
    p.note(182.738,60,3.719,'organ',.072,.327,.557,1.17,4,.713,.728)
    p.chord(182.938,[47,55,62,71,78],.181,4.029,.026,.596)
    radiance(p,182.583,3.332,[59,66,71,78],.019)
    p.cymbal(182.961,2.41,.038)
    # The arms of the star bend. The top of the orchestra sinks through
    # the alto register, the speed remains in the floor of the sound.
    p.hum(184.854,36,4.677,.144,.741,.419,.863)
    p.note(184.651,43,5.172,'bass',.101,.157,.749,1.837,4,.827,.413)
    p.note(184.94,54,4.851,'organ',.069,-.161,.933,1.419,3,.481,.614)
    p.line([(184.767,71,1.054),(185.821,70,.854),(186.675,67,.837),
            (187.512,64,.781),(188.293,60,1.597)],'viola',.076,-.17,.286,.788,4,.673,.506)
    p.arc(184.643,4.233,.019,-4.168,63,6.84,True)
    p.backwards(188.874,47,.121,1.941,.17)
    p.finish('braid')

def windows():
    p=Room(168,189,161811)
    p.rain(168.099,5.112,.417)
    p.wind(168.018,7.849,.511)
    p.terminal(168.239,5.026,.423)
    p.twine(168.141,4.837,73.816,74.112,.017,.283,.828,1.66)
    # Reflections pass behind, then above. All impacts in this passage
    # come from rails, traction and the moving air.
    for i,(a,d,v) in enumerate([(169.559,1.419,.171),(170.587,1.119,.197),(171.54,1.069,.247),
                                (172.517,.891,.254),(173.32,.916,.276),(174.057,.726,.298)]):
        side=(-1)**i
        p.jet(a,d,v,side,.767,.163)
        p.shard(a+.032,[78,83,81,86,85,81][i],.017,.817,.781*side,.0007)
    p.tracks(171.489,7.491,.596)
    # Stay with the car instead of sounding a head-on passing train.
    p.train(176.261,.422,1.899)
    p.jet(175.396,1.965,.426,-1,.871,.284)
    p.wind(174.296,11.079,.918)
    p.twine(175.971,6.711,122,369,.021,.419,1.617,.714)
    for i in range(29):
        f=i/29
        a=175.91+6.81*(1-(1-f)**1.8)
        u=.381-.286*f
        t=time(u)
        y=butter_noise(p.rng,u,p.U(384,2471),p.U(.74,2.519))*env(t,u*.54,u,u*.459)
        axis=.931*(-1)**i*sin(pi*(t/u-.5))
        p.motion(a,y,.039+.026*f,axis,.348,.111)
        if i%2==0:p.wheel(a+.012,.061,.723*(-1)**(i//2))
    p.rush(182.834,1.871,1.06,.129)
    p.noise(182.927,2.317,69,.071,.029,1.84,.021,2.21,.361,.217)
    p.ring(182.933,493,.067,2.419,.391,.456)
    p.ring(182.994,739,.049,2.78,-.217,.469)
    # Carriages stretch into arcs. Their transit sounds are now continuous.
    for i in range(8):
        a=184.557+.397*i
        d=1.821-.069*i
        t=time(d)
        y=butter_noise(p.rng,d,p.U(198,672),p.U(1.179,2.737))*env(t,.67*d,d,.312*d)
        p.motion(a,y,.044,.88*cos(t*4.857+i*.633),.511,.326)
    p.jet(188.74,1.628,.728,1,.463,.386)
    p.finish('windows')

def descent(p,a,d,root,drop,v):
    # The same descending line played as warped metal, with sympathetic
    # modes that bend more slowly as the city's foundations give way.
    t=time(d);u=t/d
    for j,n in enumerate((root,root+7,root+12,root+19)):
        side=(-1)**j
        f=hz(n)*np.exp2(-drop*(.21*u+.79*u*u)/12)
        f*=1+.0031*sin(t*(7.62+j)+j)+.0012*slow(p.rng,d,9)
        phase=np.cumsum(T/S*f)
        y=sin(phase)+.437*sin(phase*1.998+j+.67*sin(t*17))
        y+=.293*sin(phase*3.012+j*1.24)+.179*sin(phase*4.008+j*.08)
        y+=smooth(u/.67)*(.18*sin(phase*6.705)+.088*sin(phase*8.418))
        y=np.tanh(y*1.29)*env(t,.13+.053*j,d,.897+.141*j)
        p.add(a+.041*j,y,v/(1+.26*j),side*(.076+.095*j),.316,.107)

def halo():
    p=Stage(189,216,43716,room=8456)
    # Orbiting at the edge of a deep, out-of-tune interval.
    p.hum(188.893,35,4.441,.161,.694,.164,1.179)
    p.note(188.747,54,5.717,'aura',.059,.213,1.227,1.496,4,.519,.779)
    p.note(188.576,48,5.713,'bass',.091,-.131,.953,1.619,4,.817,.671)
    p.note(189.176,59,5.032,'viola',.067,-.33,1.181,1.641,4,.747,.594)
    p.note(190.072,66,4.516,'violin',.056,-.091,.916,1.064,4,.841,.739)
    p.piano(189.442,47,.137,4.531,wet=.69)
    p.piano(189.716,54,.118,4.151,wet=.736)
    p.backwards(191.911,47,.124,1.963,.317)
    # Full horizon. The isolated note against the chord bends away.
    p.drum(191.913,28,.379,True)
    p.hum(191.874,28,5.264,.184,.741,.276,.681)
    p.arch(191.736,[40,47,55,59,66],5.444,.063,.571,.793,.863,True)
    p.note(191.813,52,5.617,'organ',.084,.251,.279,1.087,4,.76,.613)
    p.line([(191.037,71,1.441,.64),(192.478,69,1.433),(193.911,67,1.111),
            (195.022,66,.879),(195.901,65,1.891,1.139)],'violin',.082,-.227,.919,.871,5,.76,.557)
    p.line([(192.42,47,1.433),(193.853,52,1.146),(194.999,54,.876),(195.875,55,1.799)],
           'brass',.101,.134,.438,.723,4,.914,.571)
    radiance(p,191.871,5.183,[59,66,71,74],.023)
    # An immense tide. Pull the spectrum down as the arc races up.
    p.cymbal(196.79,2.71,.039,True)
    p.drum(196.836,35,.623,True)
    p.drum(196.912,30,.391,True)
    p.hum(196.812,35,3.568,.227,.968,.029,.256)
    descent(p,196.776,3.582,47,17.36,.153)
    p.note(196.673,42,3.841,'bass',.141,.073,.097,.48,5,.964,.411)
    p.arch(196.69,[47,54,57,60,66],3.684,.059,.218,.421,.936,True)
    p.arc(193.234,7.068,.028,4.843,11,6.878,True)
    p.arc(196.919,3.403,.023,-5.341,69,5.153,True)
    p.cymbal(200.302,2.497,.052,True)
    p.finish('gravity')
    # Silence has an edge. Kill all the reflections with the light.
    part=np.load(TMP/'gravity.npy')
    end=sec(200.368-p.origin)
    start=sec(200.301-p.origin)
    part[:,start:end]*=smooth(np.linspace(1.,0.,end-start))
    part[:,end:]=0
    np.save(TMP/'gravity.npy',part)
    p=Stage(189,216,6617,room=701)
    # A little of the announcement chime hangs in the void.
    p.backwards(204.014,66,.104,2.563,-.317)
    p.note(201.971,54,5.814,'aura',.043,.21,1.893,1.981,3,.367,.711)
    p.note(202.481,61,5.93,'organ',.038,-.216,1.414,1.594,3,.193,.661)
    p.shard(204.014,78,.054,2.918,-.279)
    p.shard(204.784,73,.037,2.976,.273)
    # The wave returns, for the first time in a major key on the piano.
    p.chord(204.034,[35,42,51],.181,5.57,.063,.721)
    for a,n,v in [(204.113,66,.218),(204.694,71,.182),(205.341,70,.156),(205.941,75,.18),
                  (206.667,73,.137),(207.907,71,.129)]:
        p.piano(a,n,v,3.544 if a<206.6 else 2.474,wet=.613)
    p.hum(203.867,35,5.908,.107,.217,.569,1.943)
    p.arch(203.72,[47,54,58,63,66],5.317,.034,.974,1.61,.427)
    p.line([(203.892,54,1.307,.77),(205.199,59,1.449),(206.648,58,1.026,.83),(207.674,59,1.669,.74)],
           'cello',.065,.119,.621,1.141,2,.411,.637)
    # Leave the final tick alone. The title is a shadow of the first frame.
    p.hum(211.987,35,3.813,.073,.119,.32,2.417)
    p.note(211.848,54,3.938,'organ',.031,.148,.689,2.047,3,.317,.671)
    p.piano(212.083,78,.143,3.818,wet=.773)
    p.piano(212.786,73,.112,3.107,wet=.812)
    p.shard(212.133,78,.033,2.79,-.247)
    p.shard(212.823,73,.021,2.96,.241)
    p.finish('return')
    soft=np.load(TMP/'return.npy')
    a,b=sec(208.963-p.origin),sec(210.037-p.origin)
    soft[:,a:b]*=smooth(np.linspace(1.,0.,b-a))
    soft[:,b:sec(211.842-p.origin)]=0
    np.save(TMP/'halo.npy',part+soft)

def collapse():
    p=Room(189,216,691073)
    for s in (-1,1):
        p.noise(188.697,8.761,81,.028,s*.731,1.636,1.138,1.616,.36,.371)
        p.noise(189.263,7.523,239,.024,s*.761,1.317,2.356,1.186,.41,.36)
        p.twine(189.411,6.461,141+s,61.735+.267*s,.021,s*.631,1.823,1.293)
    # Orbital motion. A resonating object swings from one side to the
    # other, passing more frequently with every turn.
    for j in range(12):
        u=j/12
        d=2.714-1.897*u
        a=189.112+7.617*(1-(1-u)**1.519)
        t=time(d)
        axis=.934*(-1)**j*cos(pi*t/d)
        fr=p.U(197,761)
        y=butter_noise(p.rng,d,fr,1.77)+.42*butter_noise(p.rng,d,fr*3.82,.941)
        y*=env(t,d*.589,d,d*.394)
        p.motion(a,y,.026+.026*u,axis,.469,.373)
    p.noise(191.791,3.907,57,.061,.078,1.734,.611,2.992,.293,.227)
    p.rush(196.76,1.878,.937,.071)
    p.thunder(196.761,3.101,1.421,.19,.072)
    p.thunder(196.813,2.037,.821,-.36,.183)
    for i in range(17):
        a=196.836+p.U(.021,2.914)
        f=p.U(74,329)
        pos=p.U(-.89,.89)
        d=p.U(.477,1.017)
        t=time(d)
        phase=np.cumsum(T/S*f*(1-.23*t/d+.034*slow(p.rng,d,14.96)))
        y=(sin(phase)+.317*sin(phase*2.023)+.26*sin(phase*4.146))*env(t,.141,d,d*.674)
        p.add(a,y,.028,pos,.446,.337)
        p.noise(a,d,f*2.71,.024,pos,1.271,.083,d*.729,.391,.226)
    p.noise(196.852,3.49,91,.066,.011,1.374,.044,.14,.216,.221,lambda t:1+.246*sin(t*(16.791+17.124*t)))
    p.jet(199.72,1.381,1.123,-1,.831,.517)
    p.rush(200.286,1.914,1.164,.073)
    p.finish('tide')
    y=np.load(TMP/'tide.npy')
    a,b=sec(200.292-p.origin),sec(200.37-p.origin)
    y[:,a:b]*=smooth(np.linspace(1.,0.,b-a))
    y[:,b:]=0
    p=Room(189,216,78371)
    p.noise(201.471,3.703,168,.008,-.294,1.146,1.21,1.813,.519,.146)
    p.noise(202.129,4.081,2171,.006,.531,.69,2.117,1.811,.612,.416)
    p.frost(203.987,3.72,.37)
    p.wind(204.939,4.668,.297)
    p.clock(210.17,.33,1,True)
    p.finish('last')
    np.save(TMP/'collapse.npy',y+np.load(TMP/'last.npy'))

if __name__=='__main__':
    if 'effects' in sys.argv:
        windows()
        collapse()
    else:
        braid()
        halo()
