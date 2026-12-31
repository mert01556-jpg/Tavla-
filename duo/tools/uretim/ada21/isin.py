# Işın izleme (numba): bütün sahne için ortam gölgesi ve dört güneş yönünde görünürlük
import numpy as np, numba as nb, math
@nb.njit(cache=True)
def _izgara(T,lo,cs,dim):
    n=len(T); cnt=np.zeros(dim[0]*dim[1]*dim[2]+1,np.int64)
    for p in range(2):
        if p==1:
            cnt=np.cumsum(cnt); st=cnt.copy(); items=np.empty(st[-1],np.int32); pos=np.concatenate((np.zeros(1,np.int64),st[:-1]))
        for i in range(n):
            a=np.empty(3,np.int64); b=np.empty(3,np.int64)
            for k in range(3):
                mn=min(T[i,0,k],T[i,1,k],T[i,2,k]); mx=max(T[i,0,k],T[i,1,k],T[i,2,k]); a[k]=max(0,min(dim[k]-1,int((mn-lo[k])/cs))); b[k]=max(0,min(dim[k]-1,int((mx-lo[k])/cs)))
            for z in range(a[2],b[2]+1):
                for y in range(a[1],b[1]+1):
                    for x in range(a[0],b[0]+1):
                        c=x+dim[0]*(y+dim[1]*z)
                        if p==0: cnt[c]+=1
                        else: items[pos[c]]=i; pos[c]+=1
    start=np.concatenate((np.zeros(1,np.int64),st)); return start,items
@nb.njit(fastmath=True,cache=True)
def _vur(o,d,mx,T,E1,E2,W,lo,cs,dim,start,items,tohum):
    """ilk opak çarpma uzaklığı (yoksa mx). W<1 yaprak: olasılıkla geçirir"""
    c=np.empty(3,np.int64); st=np.empty(3,np.int64); tM=np.empty(3); tD=np.empty(3); t0=0.
    for k in range(3): # kutuya gir
        if abs(d[k])<1e-9: continue
    for k in range(3):
        g=(o[k]-lo[k])/cs; c[k]=int(math.floor(g)); st[k]=1 if d[k]>0 else -1
        if abs(d[k])<1e-9: tM[k]=1e18; tD[k]=1e18
        else: tD[k]=cs/abs(d[k]); tM[k]=((c[k]+(1 if d[k]>0 else 0))*cs+lo[k]-o[k])/d[k]
    best=mx; t=0.
    while t<best:
        if c[1]>=dim[1] and d[1]>0: break
        if 0<=c[0]<dim[0] and 0<=c[1]<dim[1] and 0<=c[2]<dim[2]:
            q=c[0]+dim[0]*(c[1]+dim[1]*c[2])
            for a in range(start[q],start[q+1]):
                f=items[a]; e1=E1[f]; e2=E2[f]; px=d[1]*e2[2]-d[2]*e2[1]; py=d[2]*e2[0]-d[0]*e2[2]; pz=d[0]*e2[1]-d[1]*e2[0]; de=e1[0]*px+e1[1]*py+e1[2]*pz
                if abs(de)<1e-12: continue
                iv=1/de; tx=o[0]-T[f,0,0]; ty=o[1]-T[f,0,1]; tz=o[2]-T[f,0,2]; u=(tx*px+ty*py+tz*pz)*iv
                if u<0 or u>1: continue
                qx=ty*e1[2]-tz*e1[1]; qy=tz*e1[0]-tx*e1[2]; qz=tx*e1[1]-ty*e1[0]; v=(d[0]*qx+d[1]*qy+d[2]*qz)*iv
                if v<0 or u+v>1: continue
                h=(e2[0]*qx+e2[1]*qy+e2[2]*qz)*iv
                if h>1e-3 and h<best:
                    if W[f]<1.:
                        s=math.sin(f*12.9898+tohum*78.233+a*.11)*43758.5453; s-=math.floor(s)
                        # kartın köşeleri saydam: ortası dolu
                        if s>W[f]: continue
                    best=h
        else:
            out=False
            for k in range(3):
                if (c[k]<0 and st[k]<0) or (c[k]>=dim[k] and st[k]>0): out=True
            if out: break
        k=0 if tM[0]<tM[1] and tM[0]<tM[2] else (1 if tM[1]<tM[2] else 2); t=tM[k]; tM[k]+=tD[k]; c[k]+=st[k]
    return best
@nb.njit(parallel=True,fastmath=True,cache=True)
def _pisir(P,N,T,E1,E2,W,lo,cs,dim,start,items,D,dist,S,yum,eps):
    n=len(P); nr=len(D); out=np.zeros((n,1+len(S)))
    for i in nb.prange(n):
        nn=N[i]; a=np.array([0.,1.,0.]) if abs(nn[1])<.9 else np.array([1.,0.,0.]); t=np.cross(a,nn); t/=np.sqrt((t*t).sum())+1e-12; b=np.cross(nn,t); o=P[i]+nn*eps; o[1]+=eps*.5; occ=0.
        for r in range(nr):
            d=t*D[r,0]+b*D[r,1]+nn*D[r,2]; h=_vur(o,d,dist,T,E1,E2,W,lo,cs,dim,start,items,float(r)+i*.37); 
            if h<dist: occ+=(1-h/dist)**.8
        out[i,0]=1-occ/max(nr,1)
        for k in range(len(S)):
            m=S.shape[1]; v=0.
            for j in range(m): v+=1. if _vur(o,S[k,j],60.,T,E1,E2,W,lo,cs,dim,start,items,float(j)*3.1+i*.71+k)>=60. else 0.
            out[i,1+k]=v/m
    return out
class Sahne:
    def __init__(s,T,W,cs=.8):
        s.T=np.ascontiguousarray(T,float); s.W=np.ascontiguousarray(W,float); s.lo=T.min((0,1))-.05; hi=T.max((0,1))+.05; s.cs=cs; s.dim=np.maximum(1,np.ceil((hi-s.lo)/cs)).astype(np.int64); s.start,s.items=_izgara(s.T,s.lo,cs,s.dim); s.E1=s.T[:,1]-s.T[:,0]; s.E2=s.T[:,2]-s.T[:,0]
    def pisir(s,P,N,gunes,isin=24,dist=2.2,ornek=4,yari=.03,eps=.02):
        """dönen: ao, güneş1..k (0..1)"""
        u=(np.arange(isin)+.5)/isin; ph=np.arange(isin)*2.39996; r=np.sqrt(u); D=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-u)],1); g=np.random.default_rng(2); S=[]
        for d in gunes: d=np.asarray(d,float); d/=np.linalg.norm(d); q=d+g.normal(size=(ornek,3))*yari; q[0]=d; S.append(q/np.linalg.norm(q,axis=1)[:,None])
        return _pisir(np.ascontiguousarray(P,float),np.ascontiguousarray(N,float),s.T,s.E1,s.E2,s.W,s.lo,s.cs,s.dim,s.start,s.items,D,dist,np.array(S).reshape(len(gunes),ornek,3),yari,eps)
