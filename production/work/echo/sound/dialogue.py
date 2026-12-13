"""Assemble the approved narration takes. Keep all sample-accurate fades before bed and score."""
import sys,json,wave
from pathlib import Path
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from speak import SR,shape,fade,output
import numpy as np
script=json.loads((HERE.parent/'voicebook.json').read_text(encoding='utf8'))
picks={2:'02',5:'05b',6:'06',7:'07',8:'08',10:'10',20:'20',21:'21',25:'25',28:'28',29:'29',35:'35c',37:'37',40:'40e',41:'41',42:'42c'}
# Whole-line trims in dB, riding the soft consonants and the reprise.
levels={1:-1.2,2:-.6,3:-.7,5:-.4,6:-.64,7:-.9,8:.2,9:.55,10:.52,11:.3,14:.51,15:.43,16:.63,17:.95,18:.96,19:.8,20:-1.18,21:.48,22:.73,23:.84,24:.29,25:-.15,28:-.53,29:-.18,30:.69,31:.64,32:.65,33:.76,34:.6,35:1.14,36:1.46,37:1.04,38:-.31,39:-.57,40:-2.53,41:-3.21,42:-.86}
dry=np.zeros(SR*224)
captions=[]
for i,cue in enumerate(script,1):
    start,deadline,text,*who=cue
    take=('alternates/line'+picks[i] if i in picks else 'dialogue/line%02d'%i)+'.wav'
    with wave.open(str(HERE/take)) as f:
        assert f.getframerate()==SR and f.getnchannels()==1 and f.getsampwidth()==2
        s=np.frombuffer(f.readframes(f.getnframes()),'<i2')/32768
    if i==40:s=s[round(SR*1.482):]
    if i==35: # a delayed repetition on the window line
        cut=round(1.71*SR)
        s=np.concatenate([s[:cut],np.zeros(round(.43*SR)),s[cut:]])
    # Detect word-length intervals at a much lower level than average speech.
    hop=SR//100
    env=np.mean(s[:len(s)//hop*hop].reshape(-1,hop)**2,axis=1)**.5
    spans=np.flatnonzero(env>.0034)
    first,last=spans[0],spans[-1]
    clip=s[max(0,first*hop-2*hop):round((deadline-start)*SR)+max(0,first*hop-2*hop)]
    speech_end=start+(last+3-first)*.01
    if speech_end>deadline:raise RuntimeError((i,'overlong',speech_end,deadline))
    cap_end=min(deadline,round(speech_end+.138,3))
    captions.append([start,cap_end,text,*who])
    # Short, broad HF relief for whispers and gentle presence in larger scenes.
    if who:
        clip=shape(clip,[(30,-15),(100,-2),(230,2.2),(430,.9),(1600,.1),(3400,-1.3),(8100,-2.1)])
    else:
        clip=shape(clip,[(20,-38),(61,-8),(97,-.23),(160,.12),(373,-.36),(820,-.2),(2000,1.04),(3600,.61),(6800,-.55)])
    loud=np.sqrt(np.mean(env[env>.029]**2))
    clip*=.146/loud*10**(levels.get(i,0)/20)
    # Compress only the peaks so the low, fragile syllables retain detail.
    clip=.922*np.tanh(clip/.922)
    onset=round(SR*start)
    dry[onset:onset+len(clip)]+=fade(clip,.004,.04)
    print('%02d %8.3f  %8.3f  %6.3f  %s'%(i,start,cap_end,max(abs(clip)),take))
output(HERE/'dialogue.wav',dry)
(HERE/'spoken.json').write_text(json.dumps(captions,indent=1,ensure_ascii=False)+'\n',encoding='utf8')

