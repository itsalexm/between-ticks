"""Measure print alignment and registration of the embroidered star.
Run from any folder. Non-destructive, requires the assembled station segments.
"""
from pathlib import Path
import subprocess
import numpy as np
import json
ROOT=Path(__file__).resolve().parent.parent
FF=ROOT.parent.parent/'package'/'ffmpeg.exe'
def frames(src,t,length,size):
    w,h=size
    f=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-threads','2','-ss',str(t),'-i',src,
        '-frames:v',str(length),'-threads','1','-vf',f'scale={w}:{h}:flags=bilinear','-pix_fmt','rgb24','-f','rawvideo','-'])
    return np.frombuffer(f,'u1').reshape(length,h,w,3)
def find(a,center,r,rx,ry,ref):
    x,y=np.round(center).astype(int)
    left=max(0,x-rx-r)
    top=max(0,y-ry-r)
    zone=a[top:y+ry+r+1,left:x+rx+r+1].astype('f')
    picks=np.lib.stride_tricks.sliding_window_view(zone,(r*2+1,r*2+1),axis=(0,1))
    mask=(np.arange(r*2+1)-r)**2
    valid=(mask[None,:]+mask[:,None]<(r+.25)**2)
    picks=picks[:,:,:,valid]
    pat=ref[:,valid][None,None,:,:]
    # Match local chroma and edges independently of passing sodium light.
    u=picks-picks.mean((-1,-2),keepdims=True)
    v=pat-pat.mean((-1,-2),keepdims=True)
    corr=(u*v).sum((-1,-2))/np.sqrt(1.+(u*u).sum((-1,-2))*(v*v).sum((-1,-2)))
    j,i=np.unravel_index(corr.argmax(),corr.shape)
    def approx(line,pos):
        if pos<=0 or pos>=len(line)-1:return 0.
        a,b,c=line[pos-1:pos+2]
        return .5*(c-a)/max(1e-6,2*b-a-c)
    return np.array([i+r+left+approx(corr[j],i),j+r+top+approx(corr[:,i],j)]),float(corr[j,i])
def track(phone,key=''):
    w,h=(396,704) if phone else (864,412)
    x,y,r=(167,317,7) if phone else (394,169,7)
    base=('phone' if phone else 'wide')+'-station.mp4'
    source=ROOT/'cut'/(key+base)
    frameset=frames(source,39.125,42,(w,h))
    c=16
    ref=frameset[c,y-r:y+r+1,x-r:x+r+1].transpose(2,0,1).astype('f')
    # The near window stile crosses the mitten twice while she waves. Give the
    # matcher broad, hand-logged image regions taken from the wide cut so it
    # reacquires the embroidery after the post crosses it. Retain low scores.
    landmarks=[(0,419,181),(5,420,177),(10,429,174),(13,417,172),(16,394,169),
               (19,377,171),(21,379,172),(24,391,171),(26,395,171),(29,380,172),
               (32,344,169),(36,292,167),(39,252,165),(41,219,163)]
    xs,ys,zs=np.array(landmarks).T
    offsets=np.array([x-394,y-169])
    est=np.stack([np.interp(np.arange(42),xs,z) for z in (ys,zs)],axis=-1)+offsets
    if phone:est[:,0]=np.maximum(est[:,0],2*r+1)
    keys={i:find(frame,est[i],r,14,7,ref) for i,frame in enumerate(frameset)}
    route=np.array([keys[i][0] for i in range(len(frameset))])
    score=np.array([keys[i][1] for i in range(len(frameset))])
    jerk=np.linalg.norm(np.diff(route,n=3,axis=0),axis=-1)
    post=(((np.arange(42)>=18)&(np.arange(42)<=22))|((np.arange(42)>=30)&(np.arange(42)<=32)))
    exposed=~post&(score>.72)
    j_valid=np.convolve(exposed.astype(int),np.ones(4),'valid')==4
    d=dict(reference=source.name,dimensions=[w,h],position=route.round(2).tolist(),score=score.round(3).tolist(),
           post=np.flatnonzero(post).tolist(),exposed=exposed.tolist(),
           residual90=round(float(np.percentile(jerk,90)),3),
           clear90=round(float(np.percentile(jerk[j_valid],90)),3) if j_valid.any() else None)
    print(source.name,'path',route[::10].round(1).tolist(),'visible matches',int(exposed.sum()),'/',int((~post).sum()),
          '90th percentile jerk',d['residual90'],'unobstructed',d['clear90'])
    return d
if __name__=='__main__':
    record={}
    for p in (False,True):
        for prefix in ('','site-','portable-','lite-'):
            k=track(p,prefix)
            if prefix:
                master=record[('phone' if p else 'wide')+'-station.mp4']
                delta=np.linalg.norm(np.asarray(k['position'])-np.asarray(master['position']),axis=-1)
                k['matchError']=delta.round(3).tolist()
                k['visibleError90']=round(float(np.percentile(delta[np.array(master['exposed'])],90)),3)
            record[k['reference']]=k
    (ROOT/'audit'/'star-track.json').write_text(json.dumps(record,indent=1))
