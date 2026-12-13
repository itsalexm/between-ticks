"""Window-side animation for Meridian. Call perform(parent, girl) after retiming."""
from math import sin, cos
from shop import Euler, V, key, sm
from thread import hermite
from extras import bend, setBone
from departure_cast import girlPose, orient


def _parts(root, label):
    # Paired limbs are built left upper, left lower, right upper, right lower.
    return sorted((o for o in root.children if o.name.startswith(label)),
                  key=lambda o: o.name)


def _take(*parts):
    for part in parts:
        part.animation_data_clear()


def _pose(ob, p, e, frame):
    ob.location=p
    ob.rotation_euler=e
    key(ob,'location','rotation_euler',f=frame)


def _reach(arms, index, shoulder, target, pole, frame, fingers=False):
    # The extras' gloves extend 7 cm beyond the end of the sleeve.
    length=.364 if fingers else .294
    joint=bend(shoulder,target,.318,length,pole)
    end=joint+(target-joint)*(.294/length)
    setBone((arms[index],.318),shoulder,joint,frame)
    setBone((arms[index+1],.294),joint,end,frame)


def _window(cabin, girl):
    face,=_parts(girl,'June')
    mitten,=_parts(girl,'The star')
    upper,lower=_parts(girl,'Small sleeve')[:2]
    coat,=_parts(cabin,'Her guardian')
    mother,=_parts(cabin,'Mother • in profile')
    touch,=_parts(cabin,'A hand on the coat')
    arms=_parts(cabin,'Guardian • sleeves')
    _take(girl,face,mitten,upper,lower,coat,mother,touch,*arms)
    # Two greetings, a catch of breath, then a quicker last reply.
    # Columns are time, lateral reach, elevation of the elbow.
    wave=[(-.2,-.16,-.14),(.79,.17,-.05),(1.36,-.46,.08),
          (1.79,.31,.025),(2.24,-.39,.127),(2.72,.26,.015),
          (3.05,-.11,-.096),(3.28,-.18,-.079),(3.57,.31,.099),
          (3.925,-.456,.171),(4.256,.203,.062),(4.622,-.41,.151),
          (5.067,.064,-.034),(5.46,-.136,-.162),(6.2,-.082,-.28)]
    for fr in range(-1,149):
        t=(fr-1)/24
        old=4.99+.664*t
        w,rise=hermite(wave,t)
        loose=hermite(wave,t-.058)[0]
        anticipate=hermite(wave,t+.086)[0]
        surge=sm(2.94,3.48,t)-sm(4.68,5.246,t)
        follow=sm(3.548,4.823,t)
        # Keep the original footprint and the unraised hand. A weight
        # transfer at the ankles precedes the two larger arcs at the window.
        p,e=girlPose(old)
        e.x+=.019*surge+.033*rise
        e.y+=.034*anticipate-.012*surge
        e.z+=.049*sm(1.936,2.544,t)-.084*follow
        _pose(girl,p,e,fr)
        gaze=hermite([(-.2,-.148),(.984,-.302),(1.923,-.545),
                      (2.61,-.462),(3.162,-.593),(3.711,-.354),
                      (4.134,-.236),(4.927,-.579),(6.19,-.73)],t)[0]
        face.rotation_euler=(-.182-.068*surge+.046*sin(t*3.33)+.074*follow,
                             -.063+.138*anticipate+.094*follow,gaze)
        face.location=V((0,0,1.018))+face.rotation_euler.to_matrix()@V((0,-.076,.141))
        key(face,'location','rotation_euler',f=fr)
        a=1.642+rise+.016*sin(t*4.52)
        angle=1.192+.111*rise+.057*cos(t*3.811)
        shoulder=V((-.13,-.004,.967))
        elbow=shoulder+.206*V((-.232+.23*anticipate-.109*follow,-sin(a),-cos(a))).normalized()
        wrist=elbow+.206*V((.164+.551*w-.107*follow,-cos(angle),sin(angle))).normalized()
        setBone((upper,.206),shoulder,elbow,fr)
        setBone((lower,.206),elbow,wrist,fr)
        palm=Euler((.041+.061*cos(4.87*t),1.119*loose,.282+.144*w),'ZXY')
        orient(mitten,wrist,palm.to_matrix(),fr)

        # She leans to see what June has spotted, looks outside, and then
        # bends back down. The contact point always rides the girl's coat.
        lift=sm(2.228,3.322,t)-sm(3.762,4.554,t)
        settle=sm(3.704,4.611,t)-sm(5.047,5.73,t)
        weight=sm(1.5,2.478,t)-sm(4.69,5.43,t)
        base=V((.878-.029*weight,.837-.046*weight,.919+.005*sin(t*2.53)))
        rot=Euler((.214-.126*lift+.09*settle,-.042+.04*lift,-1.076+.167*lift-.081*settle))
        _pose(coat,base,rot,fr)
        R=rot.to_matrix()
        glance=sm(2.031,2.807,t)-sm(3.605,4.19,t)
        _pose(mother,base+R@V((0,-.037,.503)),
              (.509-.381*glance+.059*settle+.032*sin(t*2.817),.076-.121*glance,
               -1.641+.621*glance-.128*settle),fr)
        clasp=p+e.to_matrix()@V((.173,.062,.995))
        orient(touch,clasp,e.to_matrix()@Euler((1.491,-.434,-.548)).to_matrix(),fr)
        for i,s in [(0,-1),(2,1)]:
            joint=base+R@V((s*.173,-.019,.414))
            target=clasp if s==1 else joint+V((-.133,.054-.048*lift,-.566))
            _reach(arms,i,joint,target,(.523,-.451,-.671),fr)


def _traveller(root):
    head,=_parts(root,'Passenger')
    coat,=_parts(root,'Overcoat')
    arms=_parts(root,'Sleeve')
    phone=next((o for o in root.children if o.children),None) if 'phone' in root.name else None
    x,y,_=root.location
    near=y<1.1
    scarf=near and -.8<x<-.24
    phase=abs(3.781*x+1.143*y)
    facing=root.rotation_euler.z
    width=abs((coat.rotation_euler.to_matrix().transposed()@(arms[0].location-coat.location)).x)
    if not .145<width<.225:width=.185
    _take(head,coat,*arms)
    if phone is not None:_take(phone)
    # Legs and shoes retain the floor contact from the original take.
    for fr in range(-1,149,2):
        t=(fr-1)/24
        k=t+.48*phase
        start=1.624+.703*(1.+sin(phase*3.14))
        look=sm(start,start+.619,t)-sm(start+1.046,start+1.882,t)
        lag=.048+.079*(.5+.5*sin(phase*4.52))
        roll=sm(2.28+lag,2.89+lag,t)-1.42*sm(3.075+lag,3.74+lag,t)+.42*sm(4.16,4.923,t)
        shift=.061*roll+.017*sin(k*2.24)
        pitch=.028+.027*sin(k*1.9)-sin(facing)*shift
        tilt=.018*cos(k*2.37)+cos(facing)*shift
        twist=.039*cos(k*1.633)
        yaw=.147*sin(phase*2.81)+(.817 if cos(phase*2.94)>0 else -.711)*look
        nod=.038+.112*look+.051*sin(2.914*k)
        hand=.0
        if scarf:
            # The woman at the left adjusts her collar, hears the child,
            # turns and lowers her hand again as we pass.
            hand=sm(1.796,2.662,t)-sm(3.435,4.202,t)
            look=sm(2.534,3.427,t)-sm(4.333,5.026,t)
            yaw=.059-1.023*look
            nod=.087+.164*hand+.188*look
            twist-=.255*look
            tilt+=.075*look
        elif phone is not None:
            start=1.553 if near and x<0 else 2.813+.667*sin(phase*2.31)
            hand=sm(start,start+.841,t)-sm(start+1.326,start+2.177,t)
            pitch+=.059+.038*hand
            yaw=.155*sin(phase)+.477*(1.-hand)*look
            nod=.524-.279*hand-.23*look*(1.-hand)
        else:
            twist+=.239*yaw
        base=V((.017*sin(k*1.94),.0,.964+.004*sin(3.3*k)))
        rot=Euler((pitch,tilt,twist))
        R=rot.to_matrix()
        _pose(coat,base,rot,fr)
        _pose(head,base+R@V((0,-.011,.512)),(nod,.025*sin(2.91*k)+tilt,yaw+twist),fr)
        if phone is not None:
            center=base+R@V((.007+.024*sin(k*1.733),-.293-.063*hand,.196+.257*hand))
            phoneRotation=Euler((-.61+.432*hand,.078*sin(k*2.36),twist))
            _pose(phone,center,phoneRotation,fr)
        for i,s in [(0,-1),(2,1)]:
            shoulder=base+R@V((width*s,-.012,.442))
            if phone is not None:
                target=center+phoneRotation.to_matrix()@V((s*.053,.002,-.012+s*.017+.004*sin(k*5.14)))
                pole=(s*.382,-.073,-1.)
            else:
                target=V((s*.232,-.137+.042*s+.021*sin(k*2.46),.742+.018*cos(3.312*k)))
                if scarf and s==-1:
                    target=target.lerp(base+R@V((-.114,-.192,.471)),hand)
                    target.y-=.184*4.*hand*(1.-hand)
                pole=(s*.47,.847,-.173-.973*hand) if scarf and s==-1 else (s*.375,1.,-.25)
            _reach(arms,i,shoulder,target,pole,fr,True)


def perform(parent,girl):
    """Install the six-second performance after the original global retime."""
    _window(parent,girl)
    for actor in _parts(parent,'Travellers • '):
        _traveller(actor)
