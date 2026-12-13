"""End-to-end validation of timing and audio in each delivered video."""
import hashlib, json, subprocess, os, argparse, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import numpy as np
from finish import BASE, R, OUT, FF, A, ensure
from release import FIN, FRAMES, sha
AUDIT=BASE/'audit'

def inspection(label,path):
    name=str(path.resolve())
    log=AUDIT/('review-'+label+'.log')
    args=['node','audit/check.cjs','--file',name,'--strict']
    proc=subprocess.run(args,cwd=BASE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    log.write_bytes(proc.stdout)
    digest=hashlib.sha256(name.encode()).hexdigest()[:10]
    records=list(AUDIT.glob('final-*-'+digest+'.json'))
    if not records: raise ValueError(proc.stdout.decode(errors='ignore')[-530:])
    report=json.loads(records[0].read_text(encoding='utf-8'))
    stats=report['media']
    ensure(report['total']==FRAMES and not report['missing'] and stats['fps']==24,'coverage or cadence gap in '+name)
    ensure(report['source'].lower()==name.lower(),'invalid audit path')
    summary=dict(report=records[0].name,width=stats['width'],height=stats['height'],frames=report['total'],
                 duration=stats['duration'],duplicates=report['exact'],unexpected=report['unexpected'],
                 audio=stats['audio'],review=len(report['findings']),warnings=stats['warnings'],status=proc.returncode)
    if proc.returncode:
        print(label,'Needs inspection',proc.stdout.decode(errors='ignore')[-340:],flush=True)
    return summary

def listen(file):
    cmd=[str(FF),'-loglevel','error','-xerror','-nostdin','-threads','2','-i',str(file),
         '-map','0:a:0','-ar','48000','-ac','2','-f','f32le','-']
    a=np.frombuffer(subprocess.check_output(cmd),dtype='<f4').reshape(-1,2)
    ensure(a.shape==(216*48000,2),'incorrect audio frames '+str((file,a.shape)))
    ensure(np.isfinite(a).all(),'invalid decoded samples')
    return a

def audio_pass(entries):
    results={}
    reference=listen(A/'instant.wav')
    anchors=[(int(mark['masterSample']),mark['id']) for mark in json.loads((A.parent/'instant'/'gates.json').read_bytes())['gates']]
    for tag,file in entries:
        if tag.startswith('source'):continue
        clip=listen(file)
        peak=float(np.max(np.abs(clip)))
        ensure(.2<peak<1.,'suspect output peak '+str(peak)+' in '+tag)
        err=clip-reference
        snr=float(20*np.log10(reference.std()/max(err.std(),1e-8)))
        err_hold=max(float(np.std(err[at-1104:at+960])) for at,kind in anchors)
        silent=float(np.max(np.abs(clip[int(200.54*48000):int(201.34*48000)])))
        ensure(snr>13 and err_hold<.0065 and silent<.0006, 'lost sync or disturbed hold on '+tag+' '+str((snr,err_hold,silent)))
        h=hashlib.sha256(clip.tobytes()).hexdigest()
        results[tag]=dict(samples=len(clip),peak=round(peak,5),hold=round(err_hold,6),snr=round(snr,2),silence=silent,hash=h)
        print('Audio OK',tag,'peak',round(peak,3),'hold error',round(err_hold,6),flush=True)
        del clip,err
    for tier in ('site','portable','master','lite'):
        if tier+'-wide' in results and tier+'-phone' in results:
            ensure(results[tier+'-wide']['hash']==results[tier+'-phone']['hash'],tier+' audio differs by angle')
    (AUDIT/'delivery-sound.json').write_text(json.dumps(results,indent=2))

def worklist():
    jobs=[]
    for short,suffix,negative in (('wide','','wide'),('phone',' - Portrait','portrait')):
        jobs.extend([('source-'+short,R/('instant-'+negative+'.mp4')),
                     ('master-'+short,OUT/(FIN+suffix+'.mp4')),
                     ('site-'+short,BASE/'site'/(short+'.mp4')),
                     ('portable-'+short,BASE/'portable'/(short+'.mp4')),
                     ('lite-'+short,BASE/'site'/(short+'-lite.mp4'))])
    return jobs

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--jobs',type=int,default=2)
    parser.add_argument('--audio-only',action='store_true')
    parser.add_argument('--video-only',action='store_true')
    parser.add_argument('--select',nargs='+')
    opts=parser.parse_args()
    jobs=[(a,p) for a,p in worklist() if not opts.select or a in opts.select]
    ensure(bool(jobs),'empty review')
    report={}
    if not opts.audio_only:
        with ThreadPoolExecutor(max_workers=max(1,min(3,opts.jobs))) as pool:
            futures={pool.submit(inspection,label,f):label for label,f in jobs}
            for task in as_completed(futures):
                key=futures[task]
                try:
                    info=task.result()
                    report[key]=info
                    print('Video',key,info['frames'],'frames',info['unexpected'],'unexpected holds',flush=True)
                except Exception as e:
                    report[key]={'status':2,'error':str(e)}
                    print('ERROR',key,str(e)[:280],flush=True)
        (AUDIT/'delivery.json').write_text(json.dumps(report,indent=2))
    if not opts.video_only:audio_pass(jobs)
    ensure(all(r.get('status',1)==0 for r in report.values()),'Inspect the audit report before delivery.')
