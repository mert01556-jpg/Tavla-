import sys,importlib,os
from sahne import *
id=sys.argv[1]; prev=int(sys.argv[2]) if len(sys.argv)>2 else 0
for m in('sc1','sc2','sc3','sc4','sc5','sc6'):
    if not os.path.exists(DD+f'/src/{m}.py'): continue
    M_=importlib.import_module(m)
    if hasattr(M_,id):
        getattr(M_,id)(); kw=getattr(G,'kw',{}); G.kw={}; shoot(spp=(5 if prev else 10),prev=prev,**kw); break
