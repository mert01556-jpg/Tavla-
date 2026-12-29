import fcntl,subprocess,sys,time
Q='../cache/kuyruk.txt'
def al():
    with open(Q,'r+') as f:
        fcntl.flock(f,fcntl.LOCK_EX); L=f.read().split(); 
        if not L: return None
        f.seek(0); f.truncate(); f.write('\n'.join(L[1:])); return L[0]
bek=sys.argv[1:]
import os
while any(os.path.exists(f'/proc/{b}') for b in bek): time.sleep(5)
while (i:=al()): subprocess.run([sys.executable,'run.py',i,'0'])
