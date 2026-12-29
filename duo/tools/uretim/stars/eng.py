import numpy as np, cv2, json, subprocess, os
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
cv2.setNumThreads(2)
U=240; W,Hh=600,720
yy,xx=np.mgrid[0:Hh,0:W].astype(np.float32); X=(xx+.5-W/2)/U; Y=(yy+.5-Hh/2)/U
F=json.load(open('fig.json'))
def P(id): return F[id]['p']
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
rs=np.random.RandomState(4)
def fbm(oct=6,base=3,seed=1):
    r=np.random.RandomState(seed); o=np.zeros((Hh,W),np.float32); amp=1
    for i in range(oct):
        n=base*2**i; g=r.rand(int(n*1.2)+3,n+3).astype(np.float32); o+=amp*cv2.resize(g,(W,Hh),interpolation=cv2.INTER_CUBIC); amp*=.55
    o-=o.min(); return o/o.max()
NEB=fbm(6,3,7); NEB2=fbm(7,5,9)
def curve(pts,n=10,closed=False):
    """Catmull-Rom; pts (x,y,r?)"""
    p=np.array([list(q)+[0]*(3-len(q)) for q in pts],float); N=len(p); out=[]
    if N<3 and not closed: return p
    rng=N if closed else N-1
    for i in range(rng):
        g=lambda j:p[j%N] if closed else p[min(max(j,0),N-1)]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for t in np.linspace(0,1,n,endpoint=False): out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    if not closed: out.append(p[-1])
    out=np.array(out); out[:,2]=np.maximum(out[:,2],.002) if len(pts[0])>2 else 0; return out
class Shape:
    """sd + yükseklik"""
    def __init__(s): s.sd=np.full((Hh,W),9.,np.float32); s.h=np.zeros((Hh,W),np.float32)
    def add(s,sd,h,k=.03):
        s.sd=smin(s.sd,sd,k) if k>0 else np.minimum(s.sd,sd); s.h=np.maximum(s.h,h) if k<=0 else np.log(np.exp(s.h*40)+np.exp(h*40)-1)/40; return s
def limb(pts,smooth=True,n=4):
    q=curve(pts,n) if smooth and len(pts)>2 else np.array(pts,float); sd=np.full((Hh,W),9.,np.float32); h=np.zeros((Hh,W),np.float32)
    for (ax,ay,ar),(bx,by,br) in zip(q[:-1],q[1:]):
        dx,dy=bx-ax,by-ay; L=dx*dx+dy*dy+1e-9; m=max(ar,br)+.2
        x0=int(max(0,(min(ax,bx)-m)*U+W/2)); x1=int(min(W,(max(ax,bx)+m)*U+W/2)+1); y0=int(max(0,(min(ay,by)-m)*U+Hh/2)); y1=int(min(Hh,(max(ay,by)+m)*U+Hh/2)+1)
        if x1<=x0 or y1<=y0: continue
        sl=np.s_[y0:y1,x0:x1]; px,py=X[sl]-ax,Y[sl]-ay; t=np.clip((px*dx+py*dy)/L,0,1); r=ar+(br-ar)*t; d=np.hypot(px-t*dx,py-t*dy)
        sd[sl]=np.minimum(sd[sl],d-r); h[sl]=np.maximum(h[sl],np.sqrt(np.maximum(r*r-d*d,0)))
    return sd,h
def ell(cx,cy,rx,ry,rot=0):
    c,s=np.cos(np.radians(rot)),np.sin(np.radians(rot)); u=((X-cx)*c+(Y-cy)*s)/rx; v=(-(X-cx)*s+(Y-cy)*c)/ry; d=np.hypot(u,v); return ((d-1)*min(rx,ry)).astype(np.float32),(np.sqrt(np.maximum(1-d*d,0))*min(rx,ry)).astype(np.float32)
def mask2(m,R=.08):
    m=m.astype(np.float32); a=edt(m>.5)/U; b=edt(m<=.5)/U; sd=np.where(m>.5,-a,b).astype(np.float32); d=np.minimum(a,R); return gf(sd,.6),gf(np.sqrt(np.maximum(d*(2*R-d),0)),1.6).astype(np.float32)
def poly(pts,smooth=True,R=.08):
    q=curve(pts,10,True)[:,:2] if smooth else np.array(pts,float)[:,:2]; m=np.zeros((Hh*2,W*2),np.uint8); cv2.fillPoly(m,[np.round((q*U+[W/2,Hh/2])*2*16).astype(np.int32)],255,cv2.LINE_AA,4); return mask2(cv2.resize(m,(W,Hh),interpolation=cv2.INTER_AREA)/255,R)
_ic={}
def icon(name,cx,cy,size,rot=0,flip=False,R=.06,sy=1,crop=None,keep=None):
    if name not in _ic:
        f=f'ic/{name}.png'
        if not os.path.exists(f): subprocess.run(['node','ic.mjs',name],check=True)
        _ic[name]=cv2.imread(f,cv2.IMREAD_UNCHANGED)[:,:,3]
    im=_ic[name].copy()
    if crop: x0,y0,x1,y1=[int(v*512) for v in crop]; z=np.zeros_like(im); z[y0:y1,x0:x1]=im[y0:y1,x0:x1]; im=z
    s=size*U/512; a=np.radians(rot); c,sn=np.cos(a),np.sin(a); fx=-1 if flip else 1
    M=np.array([[c*s*fx,-sn*s*sy],[sn*s*fx,c*s*sy]]); t=np.array([cx*U+W/2,cy*U+Hh/2])-M@np.array([256,256]); m=cv2.warpAffine(im,np.c_[M,t],(W,Hh),flags=cv2.INTER_AREA)/255; return mask2(m,R)
L1=np.array([-.55,-.6,.58]); L2=np.array([.75,.45,.35])
class Art:
    def __init__(s,id): s.id=id; s.rgb=np.zeros((Hh,W,3),np.float32); s.a=np.zeros((Hh,W),np.float32); s.p={k:v for k,v in enumerate(P(id))}
    def part(s,prims,k=.035,ang=35,dens=62,tone=0,sub=(),op=1.,line=1.,flat=0):
        S=Shape()
        for q in prims: S.add(q[0],q[1],k)
        sd,h=S.sd,S.h
        for q in sub: sd=np.maximum(sd,-q[0])
        ins=np.maximum(-sd,0); h=np.maximum(h,np.sqrt(ins*(.03)))*(1-np.exp(-ins/.012)); h=gf(h,1.4)
        gy,gx=np.gradient(h); gx*=U*1.05;gy*=U*1.05; nz=1/np.sqrt(1+gx*gx+gy*gy); nx,ny=-gx*nz,-gy*nz
        l1=np.clip(nx*L1[0]+ny*L1[1]+nz*L1[2],0,1); l2=np.clip(nx*L2[0]+ny*L2[1]+nz*L2[2],0,1)**1.6; rim=(1-nz)**1.5
        a=np.clip(.5-sd*U,0,1); an=np.radians(ang); u=(X*np.cos(an)+Y*np.sin(an))*dens+h*dens*1.5+NEB2*1.2
        sh=np.abs(np.sin(u*np.pi/2)); lit=np.clip(l1*.95+l2*.5,0,1.2); hat=np.clip((lit*1.05-sh)*4,0,1)
        C=lambda r,g,b:np.array([r,g,b],np.float32)/255
        base=C(28,40,120)*(.55+.7*NEB[...,None])+C(110,150,255)*(l1**1.5)[...,None]*.55+C(255,130,190)*l2[...,None]*.34
        col=base+hat[...,None]*(C(150,205,255)*(l1*.62)[...,None]+C(255,170,190)*(l2*.45)[...,None])+rim[...,None]*C(120,160,255)*.22
        if tone: col=col*(1-.35*tone)+C(255,205,120)*(lit*.5*tone)[...,None]
        ol=np.exp(-(sd/.0058)**2)*line*(.5+.5*np.clip(lit*1.3,0,1)); col=col+ol[...,None]*C(255,236,200)*.95
        al=np.clip(a*(.36+.34*lit+.2*rim+.16*NEB2)*op+ol*.95*op,0,1)
        dark=np.exp(-np.maximum(sd,0)/.018)*(sd>0)*.45*op; s.a*=1-dark; s._over(col,al); return s
    def _over(s,c,a): o=a+s.a*(1-a); s.rgb=np.where(o[...,None]>1e-4,(c*a[...,None]+s.rgb*(s.a*(1-a))[...,None])/np.maximum(o,1e-4)[...,None],0); s.a=o
    def ink(s,pts,w=.007,smooth=True,closed=False,col=(255,236,200),a=.85,taper=True):
        q=curve([list(p[:2])+[1] for p in pts],12,closed) if smooth and len(pts)>2 else np.array([list(p[:2])+[1] for p in pts],float); n=len(q)
        q=[(x,y,w*(.35+.65*np.sin(np.pi*min(1,max(0,i/(n-1))))) if taper else w) for i,(x,y,_) in enumerate(q)]
        sd,_=limb(q,False); al=np.clip(.5-sd*U,0,1)*a; s._over(np.broadcast_to(np.array(col,np.float32)/255,(Hh,W,3)),al); return s
    def cut(s,pts,w=.007,smooth=True,closed=False): return s.ink(pts,w,smooth,closed,(14,22,70),.75)
    def eye(s,x,y,r=.018): s._over(np.broadcast_to(np.array([1,.95,.8],np.float32),(Hh,W,3)),np.clip(.5-(np.hypot(X-x,Y-y)-r)*U,0,1)); return s
    def dust(s,pts,n=80,spread=.08,seed=1,big=1.):
        r=np.random.RandomState(seed); q=curve([list(p[:2])+[1] for p in pts],20); 
        for i in range(n):
            c=q[r.randint(len(q))]; s.eye(c[0]+r.randn()*spread,c[1]+r.randn()*spread,(.002+.006*r.rand()**3)*big)
        return s
    def out(s,path=None):
        al=np.clip(s.a,0,1); g=gf(al,16)*.34+gf(al,5)*.16; gc=np.stack([gf(s.rgb[...,i]*al,16)/np.maximum(gf(al,16),1e-3) for i in range(3)],-1)
        fade=np.clip(1.06-np.maximum(np.abs(X)/1.25,np.abs(Y)/1.5)**10,0,1)
        # yıldız tozu
        r=np.random.RandomState(3); sp=np.zeros((Hh,W),np.float32); sp[r.randint(0,Hh,900),r.randint(0,W,900)]=r.rand(900)**4; sp=(gf(sp,.7)*3)*(al>.15)
        o=al+g*(1-al); rgb=(s.rgb*al[...,None]+gc*1.1*(g*(1-al))[...,None])/np.maximum(o,1e-3)[...,None]; rgb=rgb+sp[...,None]; im=np.dstack([np.clip(rgb,0,1)[...,::-1],np.clip(o+sp,0,1)*fade])
        im=(im*255+rs.rand(Hh,W,1)*.9).clip(0,255).astype(np.uint8)
        if path: cv2.imwrite(path,im,[cv2.IMWRITE_WEBP_QUALITY,74])
        return im
def lerp(a,b,t): return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def leg(hip,kn,ft,s=1,toe=(.1,.02)): 
    c=lerp(kn,ft,.35); return [limb([(*hip,.088*s),(*lerp(hip,kn,.5),.078*s),(*kn,.052*s)]),limb([(*kn,.052*s),(*c,.056*s),(*ft,.028*s)]),limb([(*ft,.03*s),(ft[0]+toe[0]*s,ft[1]+toe[1]*s,.02*s)],False)]
def arm(sh,el,ha,s=1):
    return [limb([(*sh,.062*s),(*lerp(sh,el,.45),.052*s),(*el,.038*s)]),limb([(*el,.038*s),(*lerp(el,ha,.35),.041*s),(*ha,.022*s)]),limb([(*ha,.027*s),(ha[0]+(ha[0]-el[0])*.12,ha[1]+(ha[1]-el[1])*.12,.024*s)],False)]
def human(A,head,sL,sR,hL,hR,arms=(),legs=(),s=1,robe=None,hair=None,beard=False,face=0,tone=0,back=0,front=0,cape=None,muscle=True):
    """omuz/kalça noktaları; arms/legs: (dirsek/diz, el/ayak). robe: etek alt noktaları"""
    if cape: A.part([poly(cape,True,.05)],ang=80,dens=40,op=.8)
    arms=list(arms); legs=list(legs)
    for i,l in enumerate(legs): A.part(leg(hL if i==0 else hR,l[0],l[1],s,l[2] if len(l)>2 else (.1,.02)),k=.03,tone=tone)
    n=((sL[0]+sR[0])/2,(sL[1]+sR[1])/2); hp=((hL[0]+hR[0])/2,(hL[1]+hR[1])/2); w=lerp(n,hp,.62); sL=lerp(sL,n,.12); sR=lerp(sR,n,.12)
    back=back if isinstance(back,(list,tuple)) else ([back] if back else []); front=front if isinstance(front,(list,tuple)) else ([front] if front else [])
    for i in back: A.part(arm(sL if i==1 else sR,*arms[i-1],s),k=.03,tone=tone,op=.85)
    tor=[limb([(*sL,.058*s),(*n,.08*s),(*sR,.058*s)],False),limb([(*lerp(n,sL,.45),.088*s),(*lerp(w,hL,.3),.06*s),(*hL,.08*s)]),limb([(*lerp(n,sR,.45),.088*s),(*lerp(w,hR,.3),.06*s),(*hR,.08*s)]),limb([(*n,.09*s),(*w,.072*s),(*hp,.075*s)]),limb([(*n,.045*s),(*lerp(n,head,.7),.036*s)],False)]
    for i,a in enumerate(arms):
        if i+1 not in back and i+1 not in front: tor+=arm(sL if i==0 else sR,a[0],a[1],s)
    if robe is None: A.part(tor,k=.045,tone=tone)
    else:
        A.part([poly([(w[0]-.05*s,w[1]-.05*s)]+[tuple(q) for q in robe]+[(w[0]+.05*s,w[1]-.05*s)],True,.09)]+tor,k=.05,tone=tone,ang=78,dens=46)
        m=len(robe)
        for i in range(1,m-1): A.cut([lerp(w,hp,.2),lerp(lerp(w,robe[i],.5),hp,.15),lerp(w,robe[i],.93)],.008)
    if robe is None and muscle:
        cx=lerp(n,hp,.18); A.cut([cx,lerp(n,hp,.62)],.005,False)
        for u in (sL,sR): q=lerp(n,u,.55); A.cut([lerp(cx,q,.1),lerp(lerp(cx,q,.6),hp,.16),lerp(q,hp,.1)],.005)
    if hair: A.part([limb(h) for h in hair],k=.03,ang=80,dens=80,tone=.5)
    hd=[ell(head[0],head[1],.078*s,.098*s,face*14)]
    if beard: hd.append(limb([(head[0]+face*.02,head[1]+.07*s,.05*s),(head[0]+face*.05*s,head[1]+.17*s,.015*s)],False))
    A.part(hd,k=.02,tone=tone)
    for i in front: A.part(arm(sL if i==1 else sR,*arms[i-1],s),k=.03,tone=tone)
    return A
def feather(A,root,tip,w=.05,bend=.1,**k):
    dx,dy=tip[0]-root[0],tip[1]-root[1]; m=(root[0]+dx*.5-dy*bend,root[1]+dy*.5+dx*bend); return limb([(*root,w*.6),(*m,w),(*tip,.004)])
def wing(A,root,tips,w=.055,bend=.12,tone=0,op=1,cover=True):
    """tips: uçların listesi (uzaktan yakına)"""
    for t in tips: A.part([feather(A,root,t,w,bend)],tone=tone,op=op,ang=np.degrees(np.arctan2(t[1]-root[1],t[0]-root[0]))+90,dens=90)
    if cover:
        for t in tips[::1]: A.part([feather(A,root,lerp(root,t,.52),w*1.05,bend)],tone=tone+.2,op=op,dens=90)
