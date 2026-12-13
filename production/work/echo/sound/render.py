"""Parallel orchestration. Render score and effects tracks then both film mixes."""
from pathlib import Path
import concurrent.futures,os,subprocess,sys
root=Path(__file__).resolve().parent
def run(name):
    subprocess.run([sys.executable,'-B',name+'.py'],cwd=root,check=True)
if __name__=='__main__':
    args=sys.argv[1:]
    tasks=args or ['foley','carriage','winter','memory','answer','knocks','station']
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(run,tasks))
    if not args:run('mix')

