import numpy as np,sys
for n in sys.argv[1:]:
    try: b=open(n+'.bin','rb').read()
    except: continue
    V,NI,NH=np.frombuffer(b,'<i4',3); f=np.frombuffer(b,'<f4',offset=12); o=0; parts=[]
    for c in (NI*NH,NH,3*NH,3): parts.append(f[o:o+c]); o+=c
    sc=[max(1e-6,float(abs(p).max()))/32767 for p in parts]
    q=np.concatenate([np.round(p/s).astype('<i2') for p,s in zip(parts,sc)])
    open('web/assets/games/tavla/zeka-%s.bin'%n,'wb').write(np.array([V,NI,NH],'<i4').tobytes()+np.array(sc,'<f4').tobytes()+q.tobytes())
    print(n,V,NI,NH,len(q)*2,[float(abs(p).max()) for p in parts])
