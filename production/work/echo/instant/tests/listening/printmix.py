"""Print the approved George mix, preserving every picture and the unvoiced master."""
from dynamics import *
import hashlib
TOTAL=216
S=D/'final'
S.mkdir(exist_ok=True)
book=json.loads((D/'book.json').read_text(encoding='utf-8'))
script=[(l[0],l[1],l[2]) for s in book["sections"] for l in s["lines"] if l[2]]
# source file · edit in · edit out · place at · active RMS target
# The proposed cue ranges are recording windows, not strict line lengths.
placements=[
('WinterVoice',0,6.80,5.3,-17.50),
('Eniac',0,7.08,18.90,-17.40),
('Eniac',7.32,9.72,28.38,-18.15),
('Eniac',9.99,18.15,43.94,-16.95),
('Eniac',18.51,28.35,54.99,-16.80),
('Eniac',28.63,35.17,67.08,-16.95),
('Cyclone',0,8.03,76.88,-17.05),
('Cyclone',8.21,12.74,86.65,-17.12),
('Cyclone',12.89,18.95,99.98,-17.10),
('Cyclone',19.10,23.64,107.72,-17.25),
('Cyclone',23.82,32.08,112.74,-16.85),
('Cyclone',32.22,36.61,122.58,-17.48),
('WinterArc',0,2.83,129.43,-17.10),
('WinterArc',3,9.32,133.08,-16.90),
('WinterVoice',7.04,13.32,141.35,-16.75),
('WinterVoice',13.52,17.32,149.23,-16.85),
('WinterVoice',17.45,19.72,154.36,-16.80),
('WinterArc',9.81,14.38,158.65,-17.60),
('Still',0,3.69,169.25,-17.35),
('Still',3.87,8.52,173.91,-17.05),
('Still',9.04,15.95,179.97,-16.80),
('Still',16.05,21.42,188.21,-16.85),
('Still',21.71,25.29,194.63,-16.50),
('Still',25.91,32.52,202.18,-18.20),
('Still',32.91,36.01,209.02,-19.60)
]
assert len(placements)==len(script)
# Manually ride the two stems across each scene. Do not attenuate the two knocks or the final fade.
MGRID=[(0,0),(4.21,0),(5.55,-4),(7.8,-6.8),(10.9,-6),(12.64,0),
 (17.6,0),(19.2,-7.6),(20.7,-10.2),(23.7,-8.4),(25.6,-7.1),(27.5,-1.7),(28.6,-2.7),(29.8,-2),(31.45,0),
 (42.6,0),(44.25,-8),(46.55,-9.8),(48.83,-7.85),(51.60,-2.2),(52.98,-1.8),(55.10,-7.45),
 (59,-8.75),(62,-8.65),(64.8,-9.1),(65.7,-6.85),(67.2,-9.65),(69.7,-9.45),(70.6,-8.35),(71.64,-9.85),(72.6,-7.9),(74.64,-1.05),
 (76.45,-3.5),(78,-2.96),(80,-4),(81.65,-8),(83.45,-9.25),(85.5,-6.8),(87.06,-8.24),(89.4,-4.36),(91.85,0),
 (99,0),(100.45,-5.1),(102.5,-7.85),(105.60,-9.05),(107.38,-6.9),(109.7,-8.17),(111.63,-6.95),(114.62,-9.6),(118.47,-10.36),
 (120.53,-8.35),(121.74,-6.85),(123.5,-7.5),(125,-2.12),(126.95,0),
 (127,0),(128,0),(129.45,-7.4),(131.95,-7.8),(134,-8.1),(137,-9),(140,-10),(144.8,-9.8),(146.5,-10.2),(148,-8),(149.65,-10.9),(152.5,-10),(153.5,-7.5),(154.83,-9),(157.5,-9.55),(161.25,-10.7),(162.63,-1),(163.8,0),
 (168.6,0),(169.83,-6.65),(171.76,-8.29),(174.2,-7.63),(177,-8.2),(178.54,-7.0),(180.5,-9.9),(183.6,-10.62),
 (186.24,-8.35),(187.51,-5.2),(189.52,-7.15),(191.23,-8.65),(192.8,-10.14),(194.08,-7.32),(195.46,-9.66),(197.47,-10.96),(199.36,0),
 (203,0),(204.6,-5.87),(206.28,-6.69),(207.9,-5.83),(209.9,0),(216,0)]
FGRID=[(0,0),(4.55,0),(5.27,-2.6),(10.45,-2),(11.05,-5),(12.78,0),
 (17.51,0),(18.96,-4.8),(22.2,-3.95),(23.43,-8.95),(25.2,-4.33),(27.3,0),(29.1,-1.2),(31.2,0),
 (42.65,0),(44.56,-3.32),(49.65,-5.15),(51.4,0),(53.9,0),(55.3,-4.55),(57.3,-6.2),(61,-4.6),(64.8,-4.32),(67.2,-3.28),
 (69,-5.6),(72.5,-3.9),(74.5,-.82),(76.84,-5.4),(80.76,-6.46),(83.78,-5.8),(87.23,-5.15),(88.8,-2.4),(91,0),
 (99,0),(101.43,-3.1),(105.55,-5.97),(108.6,-4.69),(111.55,-3.92),(113.7,-5.65),(116.4,-3.25),(119.76,-5.06),(122.12,-1.92),(125,0),
 (127,0),(129.4,-3.45),(137.8,-3.7),(138.85,-5.5),(141,-4.2),(146,-5),(149,-4.6),(154,-3.8),(159.8,-4.5),(161.35,-6.7),(162.25,0),
 (168.64,0),(169.55,-2.82),(173.84,-3.6),(176.51,-7.67),(178.6,-3.45),(182.5,-5.75),(184.6,-3.31),(186.95,-3.05),
 (189.12,-5.26),(192.61,-4.74),(195.3,-4.83),(197.2,-8.5),(199.35,0),(216,0)]
def mixtrack():
    cache={}
    readings=[]
    voice=np.zeros((sm(TOTAL),1),dtype='float64')
    last=0
    for i,(name,a,b,where,level) in enumerate(placements):
        if name not in cache:cache[name]=wav(D/('takes/'+name+'.mp3'),af=EQ)
        sample=cache[name]
        assert sm(b)<=len(sample) and where>=last and where+b-a<TOTAL
        phrase=fades(sample[sm(a):sm(b)],.006,.032)
        leveler=db(level)/active(phrase)
        phrase*=leveler
        idx=sm(where)
        voice[idx:idx+len(phrase)]+=phrase
        last=where+b-a
        shape=phrase[:len(phrase)//960*960].reshape(-1,960)
        sounds=np.flatnonzero((shape**2).mean(axis=1)>db(-49)**2)
        first,final=where+sounds[0]*.02,where+(sounds[-1]+1)*.02
        readings.append(dict(line=i+1,inSec=round(first,2),outSec=round(final,2),text=script[i][2],src=name+'.mp3',clipIn=a,clipOut=b,start=where,trim=round(todb(leveler),3)))
    (S/'edit.json').write_text(json.dumps(readings,ensure_ascii=False,indent=2),encoding='utf-8')
    base=wav(M/'instant.wav',2,0,TOTAL)
    rest=base.copy()
    music=wav(M/'music.wav',2,0,TOTAL)
    effects=base-music
    radio=distant_radio()
    effects[sm(.41):sm(.41)+len(radio)] += radio
    assert all(a[0]<b[0] for p in (MGRID,FGRID) for a,b in zip(p,p[1:]))
    # Avoid a second limiter pass on any untouched sound. Cross at unity.
    for a,b in [(0,12.91),(17.45,31.56),(42.54,91.97),(98.95,126.99),(127,164.10),(168.52,199.41),(202.16,212.16)]:
        r=slice(sm(a),sm(b))
        t=np.arange(r.start,r.stop)/HZ
        final=music[r]*db(curve(t,MGRID))+effects[r]*db(curve(t,FGRID))+voice[r]
        cap=film_ceiling(final)
        w=np.minimum(np.minimum(np.clip((t-a)*16,0,1),np.clip((b-t)*16,0,1)),1)[:,None]
        rest[r]=w*cap+(1-w)*base[r]
    assert np.max(abs(rest))<.85
    for a,b in [(12.99,17.4),(32,42.5),(92,98.95),(164.11,168.50),(199.42,202.15),(212.18,216)]:
        r=slice(sm(a),sm(b))
        assert not np.any(voice[r]) and np.array_equal(rest[r],base[r])
    soundfile(S/'Narrated.wav',rest)
    soundfile(S/'George.wav',voice)
    print('Rendered',len(readings),'spoken passages. Peak',round(todb(np.max(np.abs(rest))),2),'dBFS')
    print('Wheels, crystal, two taps, collapse, final notes preserved.')
if __name__=='__main__':mixtrack()
