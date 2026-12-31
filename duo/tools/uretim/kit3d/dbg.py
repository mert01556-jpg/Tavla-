import sys; src=open('sculpt.py').read().split("# ───────── üret")[0]; sys.argv=['x','boy']; import re; src=re.sub(r"HAIR=\{.*", 'HAIR={}', src); exec(src)
x=[o for o in O if o[0]=='top:tisort'][2]; f=x[2]
P=np.array([SH+ADIR*s for s in np.linspace(.05,.13,9)],np.float32); print(f(P)); print(x[3:]); V=Vol(f,*x[3:6]); v,F,_,_=marching_cubes(V.d,0,spacing=(V.h,)*3); v+=V.lo; print(len(F),v.min(0),v.max(0)); 

for steps in ([160],[1500,400,160],[3000,1500,800,400,240],[400],[260]):
    a,b=v.astype(np.float32),F[:,::-1]
    for t in steps: a,b=decimate(a,b,t)
    e=np.stack([a[b[:,(i+1)%3]]-a[b[:,i]] for i in range(3)],1); ar=np.linalg.norm(np.cross(e[:,0],-e[:,2]),axis=1); print(steps,len(b),np.median(np.linalg.norm(e,axis=2)),'alan',ar.sum()/2, a.min(0),a.max(0))
e=np.stack([v[F[:,(i+1)%3]]-v[F[:,i]] for i in range(3)],1); print('gercek alan',np.linalg.norm(np.cross(e[:,0],-e[:,2]),axis=1).sum()/2)
