import numpy as np
from PIL import Image
N=440; ext=9.0
u=np.linspace(-ext,ext,N); X,Y=np.meshgrid(u,-u)
inc=np.radians(80)
# kamera +y yönünde uzakta; disk düzlemi hafif eğik
cam=np.array([0,-30*np.sin(inc),30*np.cos(inc)]); f=-cam/np.linalg.norm(cam); r=np.array([1,0,0.]); up=np.cross(r,f)
pos=cam+X[...,None]*r+Y[...,None]*up; vel=np.broadcast_to(f,pos.shape).copy()
h=np.cross(pos,vel); h2=(h**2).sum(-1,keepdims=True)
col=np.zeros((N,N,3)); al=np.zeros((N,N)); alive=np.ones((N,N),bool)
def disk(p):
    R=np.hypot(p[...,0],p[...,1]); a=np.arctan2(p[...,1],p[...,0]); m=(R>2.6)&(R<7.6)
    t=np.clip((R-2.6)/5,0,1); base=np.exp(-t*2.1)*np.clip((R-2.6)/.35,0,1)*np.clip((7.6-R)/2.4,0,1)
    st=.72+.28*np.sin(R*7+2.2*np.sin(a*2+R)+a*1.0)
    dop=1+.55*np.sin(a+np.pi/2)*0-.62*p[...,0]/np.maximum(R,1e-3)
    I=base*st*np.clip(dop,.18,2)*1.5*m
    c=np.stack([I*1.25,I*(.93-.42*t),I*(.72-.62*t)+I*.12*(dop-1)],-1); return c,np.clip(I*1.4,0,1)
dt=.09
for k in range(760):
    R=np.linalg.norm(pos,axis=-1,keepdims=True); acc=-1.5*h2*pos/R**5
    d=dt*np.clip(R/6,.35,4); nv=vel+acc*d; np_=pos+nv*d; cr=(pos[...,2]*np_[...,2]<0)&alive
    if cr.any():
        w=(pos[...,2]/(pos[...,2]-np_[...,2]+1e-12))[...,None]; p=pos+(np_-pos)*w; c,a=disk(p); s=cr*(1-al); col+=c*s[...,None]; al+=a*cr*(1-al)
    pos,vel=np_,nv; alive&=(np.linalg.norm(pos,axis=-1)>1.02)
    if k>200 and not (alive&(np.linalg.norm(pos,axis=-1)<14)).any(): break
hole=~alive; ha=np.where(hole,1.,0.)
b=np.hypot(X,Y); glow=np.exp(-((b-2.75)/.8)**2)*.22+np.exp(-(b/6)**2)*.10
rgb=col+glow[...,None]*np.array([1,.6,.42]); A=np.clip(np.maximum(np.maximum(al,ha),glow*1.6),0,1)
edge=np.clip((ext*.98-b)/1.6,0,1); A*=edge
rgb=1-np.exp(-rgb*1.35); out=np.dstack([rgb/np.maximum(A,.04)[...,None]*1.0,A]); out[...,:3]=np.clip(out[...,:3],0,1)
im=Image.fromarray((out*255).astype('uint8'),'RGBA').rotate(18,Image.BICUBIC).resize((256,256),Image.LANCZOS); im.save('r/delik.png')
# tutulma tacı (korona): açısal gürültülü ışınlar
N=640; u=np.linspace(-1,1,N); X,Y=np.meshgrid(u,u); r=np.hypot(X,Y); a=np.arctan2(Y,X); rs=np.random.RandomState(4); ray=np.zeros_like(a)
for k in [3,5,8,13,21,34,55]: ray+=np.cos(a*k+rs.rand()*6.28+r*rs.rand()*2)*(1/ k**.35)
ray=(ray-ray.min())/(ray.max()-ray.min()); R0=.36; d=np.clip((r-R0)/(1-R0),0,1); I=np.where(r>R0-.02,np.exp(-d*(9-5.5*ray))*(.55+.75*ray),0); I+=np.exp(-((r-R0)/.018)**2)*1.1
I*=np.clip((1-r)/.25,0,1); I=np.clip(I,0,1.4); c=np.stack([I*1.0,I*(.86-.22*d),I*(.72+.25*d)],-1); A=np.clip(I,0,1)
o=np.dstack([np.clip(c/np.maximum(I,.01)[...,None],0,1),A]); Image.fromarray((o*255).astype('uint8'),'RGBA').save('r/tac.png')
