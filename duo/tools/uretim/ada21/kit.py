# Rüya Adamız modelleme kiti: Y yukarı, birim metre (karakter 1,45). Parça = konum, normal, renk (sRGB), katman/ışıma/rüzgâr, uv. Doku ve pişirme: doku.py, yap.py
import numpy as np, math, json, gzip, struct
from numpy import array as A
pi=math.pi; sin=math.sin; cos=math.cos
NEUT,PLANK,WOOD,BARK,STONE,PLAS,FAB,SOIL,GRASS,WALL,TILE,THATCH,SHINGLE,COBBLE,SAND,MOSS=range(16)
def hx(h):
    if not isinstance(h,str): return A(h,float)
    h=h.lstrip('#'); h=''.join(c*2 for c in h) if len(h)==3 else h; return A([int(h[i:i+2],16)/255 for i in(0,2,4)])
def rot(rx=0,ry=0,rz=0):
    rx,ry,rz=[math.radians(a) for a in(rx,ry,rz)]
    X=A([[1,0,0],[0,cos(rx),-sin(rx)],[0,sin(rx),cos(rx)]]);Y=A([[cos(ry),0,sin(ry)],[0,1,0],[-sin(ry),0,cos(ry)]]);Z=A([[cos(rz),-sin(rz),0],[sin(rz),cos(rz),0],[0,0,1]]); return Y@X@Z
def nrm(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def noise3(p,seed=0):
    """yumuşak değer gürültüsü (N,3)->(N,) -1..1"""
    p=np.asarray(p,float)+seed*17.13; i=np.floor(p).astype(np.int64); f=p-i; f=f*f*(3-2*f); r=0
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):
                q=i+A([dx,dy,dz]); h=(q[:,0]*374761393+q[:,1]*668265263+q[:,2]*2147483647)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; h=(h^(h>>16))&0xffff
                r=r+h/65535*np.where(dx,f[:,0],1-f[:,0])*np.where(dy,f[:,1],1-f[:,1])*np.where(dz,f[:,2],1-f[:,2])
    return r*2-1
def fbm(p,o=3,seed=0): return sum(noise3(np.asarray(p)*2**k,seed+k)*.5**k for k in range(o))
class G:
    def __init__(s): s.b=[]; s.stack=[(np.eye(3),np.zeros(3),1.0)]; s.leafs=[]; s.lights=[]; s.seats=[]; s.meta={}
    # ---- dönüşüm
    def at(s,loc=(0,0,0),r=(0,0,0),k=1.0):
        R0,T0,K0=s.stack[-1]; R=rot(*r) if not isinstance(r,np.ndarray) else r; s.stack.append((R0@R,T0+R0@(A(loc,float)*K0),K0*k)); return s
    def __enter__(s): return s
    def __exit__(s,*a): s.stack.pop()
    def _x(s,v): R,T,K=s.stack[-1]; return (R@(np.asarray(v,float).T)).T*K+T
    def _n(s,n): return nrm((s.stack[-1][0]@np.asarray(n,float).T).T)
    def light(s,p,i=1.0,size=1.0,col='#ffb45e',kind=0): q=s._x([p])[0]; s.lights.append([*map(lambda x:round(float(x),3),q),i,size,col,kind])
    def seat(s,p,yaw=0,h=.3): 
        q=s._x([p])[0]; d=s._n([[sin(math.radians(yaw)),0,cos(math.radians(yaw))]])[0]; s.seats.append([round(float(x),3) for x in(*q,math.atan2(d[0],d[2]),h)])
    def raw(s,V,N,UV,F,col=(.8,.8,.8),lay=NEUT,rough=.8,em=0,wind=0,jit=0,ao=None,part=0,fix=True):
        V=np.asarray(V,float);F=np.asarray(F,np.int64); F=F if F.shape[1]==3 else np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
        if N is None:
            fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [np.add.at(N,F[:,k],fn) for k in range(3)]; N=nrm(N)
        N=np.asarray(N,float)
        c=np.array(np.broadcast_to(hx(col) if isinstance(col,str) else np.asarray(col,float),(len(V),3)))
        if jit: c=c*(1+(np.random.default_rng(len(s.b)*7+len(V)).random()-.5)*2*jit)
        V2,N2=s._x(V),s._n(N)
        if fix: fn=np.cross(V2[F[:,1]]-V2[F[:,0]],V2[F[:,2]]-V2[F[:,0]]); fl=(fn*(N2[F].mean(1))).sum(1)<0; F=F.copy(); F[fl]=F[fl][:,[0,2,1]]
        ar=np.linalg.norm(np.cross(V2[F[:,1]]-V2[F[:,0]],V2[F[:,2]]-V2[F[:,0]]),axis=1); F=F[ar>1e-9]
        f=lambda x:np.broadcast_to(np.asarray(x,float),(len(V),))
        s.b.append(dict(V=V2,N=N2,UV=np.asarray(UV,float) if UV is not None else V2[:,[0,1]],F=F,C=np.clip(c,0,1),M=np.stack([f(lay),f(rough),f(em),f(wind)],1),AO=None if ao is None else f(ao).copy(),P=part)); return s
    # ---- ilkel şekiller
    def box(s,sz,loc=(0,0,0),r=(0,0,0),bv=.02,col='#b98a5c',lay=NEUT,rough=.75,us=1.0,base=True,taper=(1,1),sub=0,**k):
        """pahlı kutu; base: y=0'dan yukarı. uv uzun eksen boyunca"""
        hs=A(sz,float)/2; bv=min(bv,*(hs*.9)); V=[];N=[];U=[];F=[]; L=int(np.argmax(sz)); off=np.random.default_rng(int(abs(hash((round(float(sum(sz)),3),round(float(sum(loc)),3))))%99991)).random(2)*3; key={}
        for ax in range(3):
            o=[(1,2),(2,0),(0,1)][ax]
            for sg in(-1,1):
                idx=len(V)
                for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):
                    p=np.zeros(3); p[ax]=sg*hs[ax]; p[o[0]]=a*(hs[o[0]]-bv); p[o[1]]=b*(hs[o[1]]-bv); n=np.zeros(3); n[ax]=sg; c=[0,0,0]; c[ax]=sg; c[o[0]]=a; c[o[1]]=b; key[(ax,tuple(c))]=len(V)
                    lu=L if L!=ax else o[0]; ot=[q for q in range(3) if q not in(ax,lu)][0]; U.append((p[ot]*us+off[0],p[lu]*us+off[1])); V.append(p);N.append(n)
                F.append((idx,idx+1,idx+2,idx+3))
        for ax in range(3): # kenarlar
            o=[q for q in range(3) if q!=ax]
            for a in(-1,1):
                for b in(-1,1):
                    c1=[0,0,0];c1[ax]=-1;c1[o[0]]=a;c1[o[1]]=b;c2=list(c1);c2[ax]=1; c1,c2=tuple(c1),tuple(c2); F.append((key[(o[0],c1)],key[(o[1],c1)],key[(o[1],c2)],key[(o[0],c2)]))
        for a in(-1,1):
            for b in(-1,1):
                for c in(-1,1): q=(a,b,c); t=(key[(0,q)],key[(1,q)],key[(2,q)]); F.append((*t,t[2]))
        V=A(V); t=(V[:,1]/hs[1]+1)/2; V[:,0]*=1+(taper[0]-1)*t; V[:,2]*=1+(taper[1]-1)*t
        if base: V[:,1]+=hs[1]
        with s.at(loc,r): s.raw(V,N,U,F,col,lay,rough,**k)
        return s
    def lathe(s,prof,loc=(0,0,0),r=(0,0,0),n=20,col='#cccccc',lay=NEUT,rough=.7,us=1.0,crease=40,a0=0,a1=2*pi,sc=(1,1,1),cols=None,**k):
        """prof: [(r,y)…] keskin köşede normal ayrılır. cols: profil noktası başına renk"""
        P=[A(p,float) for p in prof]; segs=[]; ns=[]
        for i in range(len(P)-1): d=P[i+1]-P[i]; segs.append(nrm(A([d[1],-d[0]])))
        rows=[]
        for i,p in enumerate(P):
            a=segs[i-1] if i>0 else None; b=segs[i] if i<len(segs) else None
            if a is None: rows.append((p,b,i))
            elif b is None: rows.append((p,a,i))
            elif a@b<cos(math.radians(crease)): rows+=[(p,a,i),(p,b,i,1)]
            else: rows.append((p,nrm(a+b),i))
        full=abs(a1-a0-2*pi)<1e-6; V=[];N=[];U=[];F=[];CC=[]; m=n+1; Rm=max(p[0] for p in P); rep=max(1,round(2*pi*Rm*us)) if full else (a1-a0)*Rm*us; l=0; last=None
        for row in rows:
            p,nn,i=row[0],row[1],row[2]
            if last is not None: l+=np.linalg.norm(p-last)
            last=p
            for j in range(m): a=a0+(a1-a0)*j/n; V.append((p[0]*cos(a)*sc[0],p[1]*sc[1],p[0]*sin(a)*sc[2])); N.append((nn[0]*cos(a)/sc[0],nn[1]/sc[1],nn[0]*sin(a)/sc[2])); U.append((rep*j/n,l*us)); CC.append(hx(cols[i]) if cols else (0,0,0))
        for i in range(len(rows)-1):
            if len(rows[i+1])==4: continue
            for j in range(n): F.append((i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1))
        with s.at(loc,r): s.raw(V,nrm(A(N)),U,F,A(CC) if cols else col,lay,rough,**k)
        return s
    def cyl(s,r0,h,loc=(0,0,0),r=(0,0,0),r1=None,bv=.015,n=18,**k):
        r1=r0 if r1 is None else r1; b=min(bv,r0*.4,h*.4); return s.lathe([(0,0),(r0-b,0),(r0,b),(r1,h-b),(r1-b,h),(0,h)],loc,r,n,crease=65,**k)
    def sph(s,r,loc=(0,0,0),sc=(1,1,1),rr=(0,0,0),n=12,y0=0,y1=pi,**k):
        m=max(4,int(n*.6)); return s.lathe([(r*sin(y0+(y1-y0)*i/m),-r*cos(y0+(y1-y0)*i/m)) for i in range(m+1)],loc,rr,n,sc=sc,crease=60,**k)
    def torus(s,R,r,loc=(0,0,0),rr=(0,0,0),n=24,m=8,a0=0,a1=2*pi,**k): return s.lathe([(R+r*cos(2*pi*i/m),-r*sin(2*pi*i/m)) for i in range(m,-1,-1)],loc,rr,n,crease=80,a0=a0,a1=a1,**k)
    def tube(s,pts,r,n=6,rad=None,us=1.0,cap=True,smooth=0,loc=(0,0,0),rr=(0,0,0),flat=1.0,**k):
        P=np.asarray(pts,float)
        if smooth: P,rad=spline(P,smooth,rad)
        m=len(P); T=nrm(np.gradient(P,axis=0) if m>2 else np.repeat([P[1]-P[0]],2,0)); up=A([0,1,0.]) if abs(T[0][1])<.9 else A([1,0,0.]); a=nrm(np.cross(up,T[0])); V=[];N=[];U=[];F=[]; l=0; rep=max(1,round(2*pi*r*us*1.0)) if r*us>.12 else .5
        for i in range(m):
            a=nrm(a-T[i]*(a@T[i])); b=np.cross(T[i],a); R=r*(rad[i] if rad is not None else 1)
            if i: l+=np.linalg.norm(P[i]-P[i-1])
            for j in range(n+1): an=2*pi*j/n; d=a*cos(an)+b*sin(an)*flat; V.append(P[i]+d*R); N.append(nrm(a*cos(an)*flat+b*sin(an))); U.append((rep*j/n,l*us))
        for i in range(m-1):
            for j in range(n): q=i*(n+1)+j; F.append((q,q+1,q+n+2,q+n+1))
        if cap:
            for i,sg in((0,-1),(m-1,1)):
                c=len(V); V.append(P[i]+T[i]*sg*r*.15); N.append(T[i]*sg); U.append((0,0)); 
                for j in range(n): q=i*(n+1)+j; F.append((c,q,q+1,q+1))
        with s.at(loc,rr): s.raw(V,N,U,F,**{'lay':NEUT,'col':'#888888','rough':.8,**k})
        return s
    def rock(s,r,loc=(0,0,0),sc=(1,1,1),seed=0,rr=(0,0,0),amp=.28,col='#8d8a86',lay=STONE,rough=.92,n=1,flat=None,us=.9,**k):
        V,F=ico(2 if n==1 else n); N0=V.copy(); d=1+amp*fbm(V*1.3,3,seed)+amp*.5*np.abs(noise3(V*2.7,seed+9)); V=V*d[:,None]
        # düzlem kesikleri → yontulmuş taş hissi
        g=np.random.default_rng(seed)
        for _ in range(9): q=nrm(g.normal(size=3)); h=(V@q); lim=g.uniform(.72,.92); V=V-np.maximum(h-lim,0)[:,None]*q*.85
        V=V*A(sc)*r
        if flat is not None: V[:,1]=np.minimum(V[:,1],flat)
        fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [np.add.at(N,F[:,q],nrm(fn)*np.linalg.norm(fn,axis=1)[:,None]**.5) for q in range(3)]; N=nrm(N)
        ax=np.abs(N0); U=np.where((ax[:,1]>ax[:,0])[:,None]&(ax[:,1]>ax[:,2])[:,None],V[:,[0,2]],np.stack([V[:,0]*(ax[:,2]>=ax[:,0])+V[:,2]*(ax[:,2]<ax[:,0]),V[:,1]],1))*us+g.random(2)*4
        with s.at(loc,rr): s.raw(V,N,U,F,col,lay,rough,**k)
        return s
    def poly(s,pts,h,loc=(0,0,0),r=(0,0,0),bv=.02,**k):
        """xz düzleminde kapalı çokgeni yukarı çek (pahlı)"""
        P=np.asarray(pts,float); n=len(P); c=P.mean(0); e=np.roll(P,-1,0)-np.roll(P,1,0); no=nrm(np.stack([e[:,1],-e[:,0]],1)); 
        if ((P-c)*no).sum()<0: no=-no
        V=[];N=[];U=[];F=[]
        def ring(p,y,nn):
            for i in range(n): V.append((p[i,0],y,p[i,1])); N.append(nn[i] if np.ndim(nn)==2 else nn); U.append((p[i,0],p[i,1]) )
        no3=np.stack([no[:,0],0*no[:,0],no[:,1]],1); ring(P,0,no3); ring(P,h-bv,no3); ring(P-no*bv,h,A([0,1,0.]))
        for i in range(n): j=(i+1)%n; F+=[(i,j,n+j,n+i),(n+i,n+j,2*n+j,2*n+i)]
        c0=len(V); V.append((c[0],h,c[1])); N.append((0,1,0)); U.append(tuple(c)); F+=[(c0,2*n+i,2*n+(i+1)%n,2*n+(i+1)%n) for i in range(n)]
        U=A(U)*k.pop('us',1)
        with s.at(loc,r): s.raw(V,N,U,F,**{'lay':NEUT,'col':'#888888','rough':.8,**k})
        return s
    def plate(s,V,F,col='#888888',lay=NEUT,rough=.8,uv=None,two=False,**k):
        V=np.asarray(V,float); fn=[]; VV=[];FF=[];NN=[];UU=[]
        for f in F:
            i=len(VV); p=V[list(f)]; n=nrm(np.cross(p[1]-p[0],p[2]-p[0])); e=nrm(p[1]-p[0]); b=np.cross(n,e)
            for q in p: VV.append(q); NN.append(n); UU.append(((q-p[0])@b,(q-p[0])@e))
            FF.append((i,i+1,i+2,i+3) if len(f)==4 else (i,i+1,i+2,i+2))
        s.raw(VV,NN,UU,FF,col,lay,rough,**k)
        if two: s.raw(VV,-A(NN),UU,[t[::-1] for t in FF],col,lay,rough,**k)
        return s
    # ---- yaprak kartları
    def card(s,o,right,up,cell,col='#ffffff',n=None,wind=.5,ao=1.0,w0=None,flip=False,rough=.7,bend=0,em=0):
        """o: kartın taban ortası; right/up tam boy vektörler. w0: taban rüzgârı (dik bitkide 0)"""
        o,right,up=[np.asarray(q,float) for q in(o,right,up)]; e=.008; cx,cy=cell%4,cell//4; u0,u1,v0,v1=(cx+e)/4,(cx+1-e)/4,(cy+e)/4,(cy+1-e)/4
        if flip: u0,u1=u1,u0
        fn=nrm(np.cross(right,up)); nn=fn if n is None else nrm(n); rows=[(0,v1),(.5,(v0+v1)/2),(1,v0)] if bend else [(0,v1),(1,v0)]; V=[];U=[];W=[]
        for t,v in rows:
            c=o+up*t-fn*bend*t*t
            V+=[c-right/2,c+right/2]; U+=[(u0,v),(u1,v)]; W+=[(w0 if w0 is not None else wind)*(1-t)+wind*t]*2
        F=[(0,1,3,2)] if not bend else [(0,1,3,2),(2,3,5,4)]
        s.leafs.append((s._x(V),s._n(np.repeat([nn],len(V),0)) if np.ndim(nn)==1 else s._n(nn),U,F,np.repeat([hx(col)],len(V),0),W,np.broadcast_to(ao,(len(V),)),np.full(len(V),em))); return s
    def tuft(s,p,h,w,cell,col,n=3,wind=.5,ao=1,seed=0,lean=.12,up=None,em=0,w0=0):
        """dik bitki: n çapraz kart"""
        g=np.random.default_rng(seed); a0=g.uniform(0,pi)
        for k in range(n): a=a0+pi*k/n; c=hx(col)*(1+g.uniform(-.08,.08)); s.card(p,(w*cos(a),0,w*sin(a)),(g.uniform(-lean,lean)*h,h,g.uniform(-lean,lean)*h),cell,np.clip(c,0,1),n=(g.uniform(-.3,.3),1,g.uniform(-.3,.3)),wind=wind,w0=w0,ao=ao,flip=g.random()<.5,em=em)
        return s
    def canopy(s,blobs,n,size,cells,cols,seed=0,wind=.5,shell=.62,flatb=.0,lit=1.0,dark=.42,em=0,up=.35,front=None):
        """blobs: (x,y,z,rx,ry,rz). kartlar yüzeye dağılır; normaller küresel, ao derinliğe göre"""
        g=np.random.default_rng(seed); B=np.asarray(blobs,float); w=(B[:,3]*B[:,4]*B[:,5])**.67; w/=w.sum(); cc=(B[:,:3]*w[:,None]).sum(0); cs=[hx(c) for c in cols]; ylo,yhi=(B[:,1]-B[:,4]).min(),(B[:,1]+B[:,4]).max(); m=0; it=0
        while m<n and it<n*12:
            it+=1; b=B[g.choice(len(B),p=w)]; d=nrm(g.normal(size=3)); q=shell+(1-shell)*g.random()**.6; p=b[:3]+d*b[3:]*q
            if flatb and d[1]<-flatb: continue
            inn=(((p-B[:,:3])/B[:,3:])**2).sum(1).min(); 
            if inn<.30: continue
            m+=1; dep=min(1,((((p-B[:,:3])/B[:,3:])**2).sum(1)<.92).sum()/2.2); no=nrm(d*.75+nrm(p-cc)*.7+A([0,up,0])); t=nrm(g.normal(size=3)*.8+A([0,.35,0])); fn=nrm(no+g.normal(size=3)*.45); r=nrm(np.cross(fn,t)); u=np.cross(r,fn); sz=size*g.uniform(.75,1.25)
            hgt=(p[1]-ylo)/(yhi-ylo+1e-6); ao=dark+(1-dark)*np.clip((.35+.65*hgt)*(1-.55*dep)*(.55+.45*q)+.12*d[1],0,1)*1.15; k=np.clip(.45*hgt+.35*g.random()+.2*(d[1]*.5+.5),0,.999)*(len(cs)-1); c=cs[int(k)]*(1-k%1)+cs[int(k)+1]*(k%1)
            s.card(p-u*sz/2,r*sz,u*sz,cells[g.integers(len(cells))],np.clip(c*lit,0,1),n=no,wind=wind,ao=min(1,ao),flip=g.random()<.5,em=em)
        return s
    # ---- ucuz kutu: pahsız, istenmeyen yüzler atılabilir (sil: 'bttlrfk' b alt t üst l r x- x+ f k z+ z-)
    def kutu(s,sz,loc=(0,0,0),r=(0,0,0),col='#b98a5c',lay=NEUT,us=1.0,sil='b',base=True,uvoff=None,tap=1.,**k):
        hx_,hy,hz=[q/2 for q in sz]; L=int(np.argmax(sz)); g=np.random.default_rng(int(abs(hash((round(float(sum(sz)),3),round(float(loc[0]+loc[2]*3.1),3))))%99991)); off=g.random(2)*3 if uvoff is None else uvoff; V=[];N=[];U=[];F=[]
        for ax,sg,ad in((0,-1,'l'),(0,1,'r'),(1,-1,'b'),(1,1,'t'),(2,-1,'k'),(2,1,'f')):
            if ad in sil: continue
            o=[(1,2),(2,0),(0,1)][ax]; h=(hx_,hy,hz); i=len(V)
            for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):
                p=np.zeros(3); p[ax]=sg*h[ax]; p[o[0]]=a*h[o[0]]; p[o[1]]=b*h[o[1]]; n=np.zeros(3); n[ax]=sg; lu=L if L!=ax else (1 if ax!=1 and L!=1 else o[0]); ot=[q for q in range(3) if q not in(ax,lu)][0]; U.append((p[ot]*us+off[0],p[lu]*us+off[1]))
                if p[1]>0: p[0]*=tap; p[2]*=tap
                V.append(p); N.append(n)
            F.append((i,i+1,i+2,i+3))
        V=np.array(V)
        if base: V[:,1]+=hy
        with s.at(loc,r): s.raw(V,N,U,F,col,lay,**k)
        return s
    # ---- iki nokta arasına kalas/direk
    def kalas(s,a,b,en,boy,col='#8a6a48',lay=WOOD,us=1.0,bv=0,yan=(0,1,0),sil='',**k):
        a=A(a,float); b=A(b,float); d=b-a; L=np.linalg.norm(d); t=d/L; u=A(yan,float); x=np.cross(u,t)
        if np.linalg.norm(x)<1e-4: x=np.cross(A([1.,0,0]),t)
        x=nrm(x); u=np.cross(t,x); M=np.stack([x,u,t],1); m=(a+b)/2
        s.stack.append((s.stack[-1][0]@M,s.stack[-1][1]+s.stack[-1][0]@(m*s.stack[-1][2]),s.stack[-1][2]))
        if bv: s.box((en,boy,L),bv=bv,col=col,lay=lay,us=us,base=False,**k)
        else: s.kutu((en,boy,L),col=col,lay=lay,us=us,base=False,sil=sil,uvoff=tuple((np.abs(a)+np.abs(b)).cumsum()[:2]*1.37%3),**k)
        s.stack.pop(); return s
    # ---- eğimli dam levhası: dört köşe (saçak sol, saçak sağ, mahya sağ, mahya sol), kalınlık; uv eğim boyunca
    def dam(s,p,kal=.12,col='#8a5a3c',lay=SHINGLE,us=.55,alt='#6b4a30',nx=1,ny=1,sark=0.,ust=True,jit=.0):
        p=[A(q,float) for q in p]; n=nrm(np.cross(p[1]-p[0],p[3]-p[0])); n=n if n[1]>0 else -n; e=nrm(p[1]-p[0]); V=[];U=[];F=[]; g=np.random.default_rng(5)
        for j in range(ny+1):
            for i in range(nx+1):
                a,b=i/nx,j/ny; q=(p[0]*(1-a)+p[1]*a)*(1-b)+(p[3]*(1-a)+p[2]*a)*b; q=q+n*kal-A([0,1,0])*sark*math.sin(math.pi*a)*(.3+.7*b); V.append(q); up=nrm((p[3]+p[2]-p[0]-p[1])); U.append(((q-p[0])@e*us,-((q-p[0])@up)*us))
        for j in range(ny):
            for i in range(nx): q=j*(nx+1)+i; F.append((q,q+1,q+nx+2,q+nx+1))
        if ust: s.raw(V,None if (sark or ny>1) else [n]*len(V),U,F,col,lay)
        # kenar pervazı ve alt yüz
        c=[p[0],p[1],p[2],p[3]]; 
        for i in range(4):
            a,b=c[i],c[(i+1)%4]; m=(p[0]+p[2])/2; o=np.cross(b-a,n); o=nrm(o); o=o if (((a+b)/2-m)@o)>0 else -o
            if i==2: continue
            s.raw([a,b,b+n*kal,a+n*kal],[o]*4,[(0,0),(np.linalg.norm(b-a),0),(np.linalg.norm(b-a),kal),(0,kal)],[(0,1,2,3)],hx(col)*.72 if i==0 else alt,WOOD if i else lay)
        s.raw(c,[-n]*4,[((q-p[0])@e*.8,(q-p[0])@nrm(p[3]-p[0])*.8) for q in c],[(0,1,2,3)],alt,PLANK); return s
    # ---- ham birleşik dizi
    def ham(s):
        """(kati, yaprak): her biri dict V N C M U F ya da None. M: katman, ışıma, rüzgâr, ek"""
        K=Y=None
        if s.b:
            o=0;F=[]
            for b in s.b: F.append(b['F']+o); o+=len(b['V'])
            c=lambda n:np.concatenate([b[n] for b in s.b]); m=c('M'); ao=np.concatenate([np.ones(len(b['V'])) if b['AO'] is None else b['AO'] for b in s.b]); K=dict(V=c('V'),N=nrm(c('N')),C=c('C'),M=np.stack([m[:,0],m[:,2],m[:,3],ao],1),U=c('UV'),F=np.concatenate(F),P=np.concatenate([np.full(len(b['V']),b['P']) for b in s.b]))
        if s.leafs:
            n=0;F=[]
            for l in s.leafs:
                for f in l[3]: F+=[(f[0]+n,f[1]+n,f[2]+n),(f[0]+n,f[2]+n,f[3]+n)]
                n+=len(l[0])
            c=lambda i:np.concatenate([np.asarray(l[i],float) for l in s.leafs]); w=c(5); Y=dict(V=c(0),N=nrm(c(1)),C=c(4),M=np.stack([w*0,c(7),w,c(6)],1),U=c(2),F=np.array(F),P=np.zeros(len(w)))
        return K,Y
def spline(P,k,rad=None):
    P=np.asarray(P,float); n=len(P); Q=np.concatenate([[2*P[0]-P[1]],P,[2*P[-1]-P[-2]]]); o=[];r=[]
    for i in range(n-1):
        a,b,c,d=Q[i:i+4]
        for j in range(k): t=j/k; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)); r.append(None if rad is None else rad[i]+(rad[i+1]-rad[i])*t)
    o.append(P[-1]); r.append(None if rad is None else rad[-1]); return A(o),(None if rad is None else r)
_ico={}
def ico(n):
    if n in _ico: V,F=_ico[n]; return V.copy(),F
    t=(1+5**.5)/2; V=[(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)]; V=[tuple(nrm(v)) for v in V]
    F=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    for _ in range(n):
        c={};G2=[]
        def mid(a,b):
            k=(min(a,b),max(a,b))
            if k not in c: V.append(tuple(nrm(A(V[a])+A(V[b])))); c[k]=len(V)-1
            return c[k]
        for a,b,d in F: x,y,z=mid(a,b),mid(b,d),mid(d,a); G2+=[(a,x,z),(b,y,x),(d,z,y),(x,y,z)]
        F=G2
    _ico[n]=(A(V),A(F)); return A(V),A(F)
def heart_pts(n=40,s=1.0):
    P=[]
    for i in range(n): t=2*pi*i/n; P.append((s*sin(t)**3,-s*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/16))
    return P
