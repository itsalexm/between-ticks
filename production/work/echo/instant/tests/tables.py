import struct, glob, os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
for f in sorted(glob.glob('renders/check-wide*.mp4')):
 with open(f,'rb') as s:b=s.read(600000)
 i=b.find(b'stss');j=b.find(b'stts')
 if i<0: continue
 n=int.from_bytes(b[i+8:i+12],'big')
 if n>720:continue
 ix=struct.unpack_from('>'+str(n)+'I',b,i+12)
 d=sorted(set(a-c for a,c in zip(ix[1:],ix)))
 if not any(y in f for y in ['lucent','plug','winder','gesture','storm','river','chamber']): continue
 print(f.split('914-')[-1],d[:6],','.join(str((t-1)//24) for t in ix if (t-1)%24==0)[:280])
