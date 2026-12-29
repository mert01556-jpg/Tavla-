import sys,time,traceback,pickle,os
from mk import *; import crops,kur
ALL={**crops.ALL,**kur.ALL}
only=sys.argv[1:]; I=pickle.load(open('out/all2.pkl','rb')) if os.path.exists('out/all2.pkl') else {}
import re
for n,f in ALL.items():
    if (only and not any(re.fullmatch(p,n) for p in only)) or (not only and n in I): continue
    t=time.time()
    try: I[n]=f(); print(n,round(time.time()-t,1),sum(len(v[5]) for v in I[n]['geo'].values()),flush=True)
    except Exception: print('HATA',n); traceback.print_exc()
I={n:I[n] for n in ALL if n in I}; pickle.dump(I,open('out/all2.pkl','wb')); pack(I,'out/ada2.bin')
