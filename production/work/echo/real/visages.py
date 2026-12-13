"""Station casting, drawing on the continuous face model from our Tower of Jewels."""
from shop import *
from functools import lru_cache
@lru_cache(None)
def ring(n,a=0):
 return [(cos(a+tau*i/n),sin(a+tau*i/n)) for i in range(n)]
@lru_cache(None)
def grid(n,k,closed=True,cap=True):
 f=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n-(not closed))]
 if cap:f.extend((tuple(reversed(range(n))),tuple(range((k-1)*n,k*n))))
 return f
def geo(m,p,f):
 _group.emit([(x,y,z-1.409) for x,y,z in p],f,_colors.get(m,m))
def ball(m,x,y,z,r,q=1,h=1,n=10,k=6):
 geo(m,[(x+c*r*cos(pi*(j/k-.5)),y+s*r*q*cos(pi*(j/k-.5)),z+r*h*sin(pi*(j/k-.5))) for j in range(k+1) for c,s in ring(n)],grid(n,k+1,True,False))
def sculpt(b,p,s,h,f,c,o,r):
 global _group,_colors
 _group,_colors=b,p
 portrait(s,h,f,c,o,r)

def _add(p,q):return tuple(x+y for x,y in zip(p,q))
def _sub(p,q):return tuple(x-y for x,y in zip(p,q))
def _mul(p,k):return tuple(x*k for x in p)
def _cross(p,q):return p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]
def _unit(p):return _mul(p,1/max(.0000001,sqrt(sum(t*t for t in p))))
def mix(p,q,t):return _add(p,_mul(_sub(q,p),t))
def tube(mat,profile,n=8,axis=(1,0,0),fold=0):
 # Parallel transport a local section along the seam, retaining its orientation at the elbow.
 points=[]
 for j,(o,r,d) in enumerate(profile):
  D=_unit(_sub(profile[min(j+1,len(profile)-1)][0],profile[max(0,j-1)][0]))
  B=_cross(D,axis)
  if sum(t*t for t in B)<1.e-7:B=_cross(D,(0,1,0))
  B=_unit(B);axis=_unit(_cross(B,D))
  for k,(c,s) in enumerate(ring(n)):
   wrinkle=1+fold*sin(j*2.37+k*2.88)
   points.append(tuple(o[i]+wrinkle*(c*r*axis[i]+s*d*B[i])for i in range(3)))
 geo(mat,points,grid(n,len(profile)))

def portrait(skin,hair,female,child,older,rng):
 # Front half meridians are concentrated at the bridge and corners of the eyes.
 # The nose, cheekbone, muzzle and orbital recess are part of a continuous skin.
 u=rng.uniform
 width=u(.936,1.018)
 jaw=width*(u(.914,.975) if female else u(.961,1.052))
 tip=(.78 if child else .91 if female else 1.)*u(.89,1.086)
 brow=u(-.0015,.0015)
 arc=u(-.001,.0034)
 contour=[
 # height,half-width,face plane,occiput,bridge,cheek
 (1.465,.024*jaw,-.103,-.065,0,0),
 (1.471,.039*jaw,-.111,-.022,0,0),
 (1.482,.052*jaw,-.114,.028,0,0),
 (1.491,.061*jaw,-.111,.042,0,0),
 (1.499,.065*jaw,-.115,.054,0,.001),
 (1.506,.068*jaw,-.117,.061,0,.002),
 (1.513,.07*jaw,-.116,.067,0,.003),
 (1.522,.072*width,-.113,.074,.003,.004),
 (1.529,.074*width,-.111,.079,.02,.005),
 (1.535,.075*width,-.11,.082,.029,.006),
 (1.543,.077*width,-.108,.085,.024,.008),
 (1.554,.078*width,-.106,.087,.016,.007),
 (1.565,.078*width,-.104,.089,.011,.002),
 (1.572,.078*width,-.103,.091,.009,.002),
 (1.581,.078*width,-.108,.093,.006,.005),
 (1.589,.079*width,-.11,.094,.003,.004),
 (1.607,.078*width,-.108,.092,0,.002),
 (1.625,.077*width,-.103,.087,0,0),
 (1.648,.07*width,-.091,.069,0,0),
 (1.671,.051*width,-.059,.043,0,0),
 (1.679,.023*width,-.031,.019,0,0)]
 angles=[0,.092,.167,.272,.413,.574,.752,.978,1.249,1.571,2.,2.56,pi]
 angles+=list(tau-t for t in reversed(angles[1:-1]))
 pts=[]
 for z,w,front,back,bridge,cheek in contour:
  for t in angles:
   co,si=cos(t),sin(t)
   x=w*si
   y=(front+back)*.5-co*(back-front)*.5
   if co>0:
    r=abs(x)
    y-=tip*bridge*math.exp(-(r/.0107)**2)+cheek*math.exp(-((r-.041)/.025)**2)
    if 1.522<z<1.538:y-=.009*math.exp(-((r-.013)/.0067)**2)
   pts.append((x,y,z))
 geo(skin,pts,grid(len(angles),len(contour)))
 # Natural hairline with shaped temples, crown, and a narrower nape.
 locks=[]
 for q in (0,.074,.194,.338,.52,.68,.815,.926,.996):
  for co,si in ring(20):
   front=max(0,-si)
   z0=1.563+.062*front-.063*max(0,si)+.004*co+.004*sin(8*co)
   if older:z0+=.014*front
   if female:z0-=.007
   sweep=q*pi*.5
   z=z0+(1.692-z0)*sin(sweep)
   taper=cos(sweep)**.595
   volume=(.918+.099*sin(pi*q)+.079*min(1,9*q))*(1+.019*sin(12*co+4*q))
   w=(.089 if female else .084)*width
   locks.append((w*co*taper*volume+.005*q,-.006+si*.109*taper*volume,z))
 geo(hair,locks,grid(20,9,True,False))
 for side in (-1,1):
  # Curved lids and small dark irises sit under the brow ridge.
  sl=u(-.0012,.0014)
  shade='chocolate' if hair in ('flax','chalk','flannel') else hair
  tube('rosewood',[((side*.018,-.1022,1.568),.0014,.001),
   ((side*.029,-.1004,1.57+sl),.0034,.002),
   ((side*.042,-.094,1.569+sl),.0012,.001)],5,(0,0,1))
  ball('umberhair',side*.03,-.1005,1.569,.0035,.632,1.02,5,3)
  tube(shade,[((side*.013,-.111,1.584+brow),.002,.001),
   ((side*.035,-.105,1.587+brow),.003,.0024),
   ((side*.052,-.092,1.582+brow),.0011,.001)],5,(0,0,1))
  tube('rosewood',[((0,-.1175,1.506),.0015,.002),
   ((side*.009,-.1174,1.507),.0026,.0015),
   ((side*.021,-.1143,1.506+arc),.001,.001)],5,(0,0,1))
  ball(skin,side*.077*width,-.005,1.546,.0115,1.31,2.33,7,4)
  ball('cinnamon' if skin in ('porcelain','almond') else 'rosewood',side*.086*width,-.006,1.547,.0031,2.81,4.17,5,3)
  tube(hair,[((side*.077*width,-.02,1.553),.004,.005),
    ((side*.078*width,-.026,1.583),.008,.012),
    ((side*.068*width,-.058,1.615),.012,.026),
    ((side*.042*width,-.074,1.645),.009,.023)],7)
