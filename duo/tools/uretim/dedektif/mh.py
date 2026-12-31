# MakeHuman CC0 temel ağ + hedefler (numpy)
import numpy as np,os,glob,gzip,json
from pack import head as phead, A
X=glob.glob('/tmp/duo-uretim/dedektif/dl/pypi/x12/*/makehuman/data/')[0]
C='/tmp/duo-uretim/dedektif/cache/'; os.makedirs(C,exist_ok=True)
_t={}
def target(n):
    if n in _t: return _t[n]
    c=C+n.replace('/','__')+'.npz'
    if not os.path.exists(c):
        p=X+'targets/'+n+'.target'
        r=[l.split() for l in open(p) if l.strip() and l[0]!='#']
        np.savez(c,i=np.array([int(a[0]) for a in r],np.int64),d=np.array([[float(x) for x in a[1:4]] for a in r],np.float32).reshape(-1,3))
    z=np.load(c); _t[n]=(z['i'],z['d']); return _t[n]
def pack(f):
    h,b,o=phead(f); a={x['name']:np.frombuffer(b,{'Uint32Array':np.uint32,'Uint16Array':np.uint16,'Uint8Array':np.uint8,'Float32Array':np.float32}[x['type']],x['length'],o+x['offset']) for x in h['arrays']}; return h['meta'],a
_b=None
def base():
    global _b
    if _b is None: m,a=pack('base.pack'); _b=(a['positions'].reshape(-1,3).copy(),a['faceVerts'].reshape(-1,4),a['faceUVs'].reshape(-1,4),a['uvs'].reshape(-1,2),a['regions'],m)
    return _b
def macro(sex,age,muscle=.5,weight=.5,prop=.5,race='caucasian'):
    s={'e':'male','k':'female'}[sex]; R={}
    a=(('young',1-max(0,(age-25)/65)),('old',max(0,(age-25)/65)))
    M=(('minmuscle',max(0,1-2*muscle)),('averagemuscle',1-abs(2*muscle-1)),('maxmuscle',max(0,2*muscle-1)))
    W=(('minweight',max(0,1-2*weight)),('averageweight',1-abs(2*weight-1)),('maxweight',max(0,2*weight-1)))
    for an,av in a:
        if av<=0: continue
        R[f'macrodetails/{race}-{s}-{an}']=av
        for mn,mv in M:
            for wn,wv in W:
                if mv*wv*av>0:
                    R[f'macrodetails/universal-{s}-{an}-{mn}-{wn}']=av*mv*wv
                    R[f'macrodetails/proportions/{s}-{an}-{mn}-{wn}-idealproportions']=av*mv*wv*prop
    return R
def apply(P,T):
    P=P.copy()
    for n,w in T.items():
        if abs(w)<1e-4: continue
        i,d=target(n); P[i]+=d*w
    return P
def proxy(f,P):
    m,a=pack(f); r=a['refs'].reshape(-1,3); w=a['weights'].reshape(-1,3); of=a['offsets'].reshape(-1,3)
    s=[abs(P[q[0],k]-P[q[1],k])/q[2] if q else 1. for k,q in enumerate(m['scale'])]
    V=(P[r]*w[:,:,None]).sum(1)+of*np.array(s,np.float32)
    fs=a['faceSizes'].astype(int); o=np.r_[0,np.cumsum(fs)]
    def pad(x):
        if not len(x): return None
        if (fs==4).all(): return x.reshape(-1,4)
        q=np.zeros((len(fs),4),x.dtype)
        for i,(n,k) in enumerate(zip(fs,o)): q[i,:min(n,4)]=x[k:k+min(n,4)]; q[i,n:]=x[k+n-1]
        return q
    fv=pad(a['faceVerts']); fu=pad(a['faceUVs'])
    return dict(V=V,F=fv,FS=fs,FU=fu,UV=a['uvs'].reshape(-1,2),dele=a['deleteVerts'],meta=m)
