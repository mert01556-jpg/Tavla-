import numpy as np, sys, os
os.environ.setdefault('NUMBA_NUM_THREADS','2')
import numba as nb
from skimage.measure import marching_cubes
from scipy import ndimage as ndi
A=lambda *a: np.array(a,dtype=np.float32)
def smin(a,b,k):
    if k<=0: return np.minimum(a,b)
    h=np.clip(k-np.abs(a-b),0,None)/k; return np.minimum(a,b)-h*h*h*k/6
def smax(a,b,k): return -smin(-a,-b,k)
def U(k,*fs):
    def f(P):
        d=fs[0](P)
        for g in fs[1:]: d=smin(d,g(P),k)
        return d
    return f
def Sub(k,a,b): return lambda P: smax(a(P),-b(P),k)
def Int(k,a,b): return lambda P: smax(a(P),b(P),k)
def Off(f,o): return lambda P: f(P)-o
def Shell(f,o,t): return lambda P: np.abs(f(P)-o)-t
def ell(c,r,rot=None):
    c=A(*c); r=A(*r); M=None if rot is None else rotm(rot)
    def f(P):
        q=P-c
        if M is not None: q=q@M
        k0=np.sqrt(((q/r)**2).sum(1))+1e-9; k1=np.sqrt(((q/(r*r))**2).sum(1))+1e-9
        return k0*(k0-1)/k1
    return f
def rotm(e):
    x,y,z=np.radians(e); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return (np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])).astype(np.float32)
def box(c,b,r,rot=None):
    c=A(*c); b=A(*b)-r; M=None if rot is None else rotm(rot)
    def f(P):
        q=P-c
        if M is not None: q=q@M
        q=np.abs(q)-b; return np.sqrt((np.maximum(q,0)**2).sum(1))+np.minimum(q.max(1),0)-r
    return f
def cone(a,b,ra,rb):
    a=A(*a); b=A(*b); ba=b-a; l2=float(ba@ba)
    def f(P):
        h=np.clip(((P-a)@ba)/l2,0,1); return np.sqrt((((P-a)-h[:,None]*ba)**2).sum(1))-(ra+(rb-ra)*h)
    return f
def chain(pts,rs,k=.0): return U(k,*[cone(pts[i],pts[i+1],rs[i],rs[i+1]) for i in range(len(pts)-1)])
def torus(c,R,r,rot=(0,0,0),sy=1,sx=1):
    c=A(*c); M=rotm(rot)
    def f(P):
        q=(P-c)@M; x=q[:,0]/sx; return np.sqrt((np.sqrt(x**2+q[:,2]**2)-R)**2+(q[:,1]/sy)**2)-r
    return f
def plane(n,o):
    n=np.array(n,np.float32); n=n/np.linalg.norm(n); o=A(*o); return lambda P:(P-o)@n
def mirror(f):
    def g(P):
        Q=P.copy(); Q[:,0]=np.abs(Q[:,0]); return f(Q)
    return g
@nb.njit(fastmath=True,cache=True,parallel=True)
def _lock(P,C,N,S,T,w,th,ex,out):
    n=C.shape[0]
    for i in nb.prange(P.shape[0]):
        bx=1e9;bj=0;bt=0.
        for j in range(n-1):
            dx=C[j+1,0]-C[j,0];dy=C[j+1,1]-C[j,1];dz=C[j+1,2]-C[j,2];qx=P[i,0]-C[j,0];qy=P[i,1]-C[j,1];qz=P[i,2]-C[j,2]
            t=(qx*dx+qy*dy+qz*dz)/(dx*dx+dy*dy+dz*dz)
            if t<0:t=0.
            if t>1:t=1.
            d=(qx-dx*t)**2+(qy-dy*t)**2+(qz-dz*t)**2
            if d<bx:bx=d;bj=j;bt=t
        j=bj;t=bt;a=0.;b=0.;c=0.
        for k in range(3):
            q=P[i,k]-(C[j,k]*(1-t)+C[j+1,k]*t); a+=q*(N[j,k]*(1-t)+N[j+1,k]*t); b+=q*(S[j,k]*(1-t)+S[j+1,k]*t); c+=q*(T[j,k]*(1-t)+T[j+1,k]*t)
        W=w[j]*(1-t)+w[j+1]*t;H=th[j]*(1-t)+th[j+1]*t;m=min(W,H)
        r=(abs(a/H)**ex+abs(b/W)**ex+abs(c/m)**ex)**(1/ex)
        out[i]=(r-1)*m
def lock(pts,w,th,center,ex=1.7,tip=.06,root=.55,peak=.4,n=22):
    """pts: kontrol noktaları (Catmull-Rom); w: yarı genişlik; th: yarı kalınlık; ex<2 → sırtlı kesit"""
    p=np.array(pts,float); p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); m=len(pts)-1; C=[]
    for u in np.linspace(0,m-1e-6,n):
        i=int(u);t=u-i;a,b,c,d=p[i:i+4]; C.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    C=np.array(C);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]
    N=C-np.array(center);N-=(N*T).sum(1)[:,None]*T;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;S=np.cross(T,N)
    t=np.linspace(0,1,n); prof=np.where(t<peak,root+(1-root)*np.sin(t/peak*np.pi/2),tip+(1-tip)*np.clip(np.cos((t-peak)/(1-peak)*np.pi/2),0,1)**.85)
    a=[x.astype(np.float32) for x in (C,N,S,T,w*prof,th*np.maximum(prof,.12)**.8)]; lo=C.min(0)-w*1.5-.03; hi=C.max(0)+w*1.5+.03
    def f(P):
        out=np.full(len(P),.05,np.float32); M=((P>lo)&(P<hi)).all(1)
        if M.any(): o=np.empty(M.sum(),np.float32); _lock(P[M],*a,ex,o); out[M]=np.minimum(o,.05)
        return out
    return f
class Vol:
    def __init__(s,f,lo,hi,h,pad=3):
        lo=np.array(lo,float)-pad*h; n=np.ceil((np.array(hi,float)+pad*h-lo)/h).astype(int)+1; s.lo=lo;s.h=h
        g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype(np.float32); d=np.empty(len(g),np.float32)
        for i in range(0,len(g),400000): d[i:i+400000]=f(g[i:i+400000])
        s.d=d.reshape(n); s.f=f
    def edt(s):
        if not hasattr(s,'e'): s.e=np.where(s.d>0,ndi.distance_transform_edt(s.d>0)*s.h-.5*s.h,np.maximum(s.d,-.02)).astype(np.float32)
        return s.e
    def sample(s,vol,P): return ndi.map_coordinates(vol,((P-s.lo)/s.h).T,order=1,mode='nearest')
    def dist(s,P):
        q=(P-s.lo)/s.h; n=np.array(s.d.shape)-1; o=np.sqrt((np.maximum(np.maximum(-q,q-n),0)**2).sum(1))*s.h; return s.sample(s.edt(),P)+o

def near(f,c,R):
    c=A(*c)
    def g(P):
        o=np.full(len(P),.05,np.float32); M=(np.abs(P-c)<R).all(1)
        if M.any(): o[M]=np.minimum(f(P[M]),.05)
        return o
    return g
