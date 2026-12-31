# Saçlar: her tutam ayrı, açık kabuklu küçük bir ağdır (kök → uç şerit, kubbeli kesit). SDF yok; bir kafa 1–2 saniyede çıkar.
#   python sac.py <paket klasörü>      chibi-boy.bin / chibi-girl.bin içindeki 'hair:*' parçalarını yeniden üretip değiştirir
#   sonra: NODE_MODULES=… node tools/uretim/chibi-seyrek.mjs
# Köşe başına ek 5 bayt (paket başlığında 5. alan = 1): kesit konumu u, kökten uca v, tutam numarası, saç yönü (oktahedral 2 bayt).
import sys, json, gzip, struct, numpy as np
from scipy.spatial import cKDTree
A=lambda *a: np.array(a,float)
HC=A(0,1.135,0); HRS={'boy':A(.256,.235,.236),'girl':A(.254,.236,.234)}
HR=HRS['boy']; TX={}
norm=lambda v: v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def birim(az,el): a,e=np.radians(az),np.radians(el); return A(np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e))
def sph(az,el,r=1.): return HC+birim(az,el)*HR*r
def crom(p,n=160):
    p=np.array(p,float); p=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); m=len(p)-3; C=[]
    for u in np.linspace(0,m-1e-6,n*2):
        i=int(u);t=u-i;a,b,c,d=p[i:i+4]; C.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    C=np.array(C); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; q=np.linspace(0,s[-1],n); return np.stack([np.interp(q,s,C[:,k]) for k in range(3)],1)
class Kafa:
    def __init__(s): s.V=[];s.N=[];s.F=[];s.U=[];s.T=[];s.W=[];s.n=0;s.id=0
    def ekle(s,P,N,F,u,v,T,agir,no=None):
        k=len(P); s.V.append(P); s.N.append(N); s.F.append(np.array(F)+s.n); s.U.append(np.stack([u,v,np.full(k,(s.id if no is None else no)%64)],1)); s.T.append(T); s.W.append(agir); s.n+=k
    def tutam(s,pts,w,th,seg=7,m=5,tip=.05,root=.5,peak=.38,uc=.9,roll=0,dal=None,merkez=HC,sal=.22,egri=2.1,dip=-.18,no=None,tam=False):
        """pts: orta çizgi; w: yarı en; th: kabarıklık; dal: (genlik, dalga sayısı, faz, dışa genlik); sal: uçtaki salınım payı"""
        s.id+=1; C=np.array(pts,float) if len(pts)>40 else crom(pts); n=len(C); t=np.linspace(0,1,n)
        def cerceve(C):
            T=norm(np.gradient(C,axis=0)); M=C-merkez; N=M-(M*T).sum(1)[:,None]*T; L=np.linalg.norm(N,axis=1); N=norm(N)
            for i in range(1,n):
                if L[i]<.02 or N[i]@N[i-1]<.2: N[i]=norm(N[i-1]-(N[i-1]@T[i])*T[i])
            return T,N,np.cross(T,N)
        T,N,S=cerceve(C)
        if dal:
            a,f,ph,an=dal; z=np.clip(t*1.6,0,1)**1.2; C=C+S*(a*z*np.sin(t*f*2*np.pi+ph))[:,None]+N*(an*z*np.cos(t*f*2*np.pi+ph))[:,None]; T,N,S=cerceve(C)
        if roll: c,q=np.cos(roll),np.sin(roll); N,S=N*c+S*q,S*c-N*q
        pr=np.where(t<peak,root+(1-root)*np.sin(t/peak*np.pi/2),tip+(1-tip)*np.clip(np.cos((t-peak)/(1-peak)*np.pi/2),0,1)**uc); hp=np.maximum(pr,.10)**.8
        us=np.linspace(-1,1,m); us=np.sign(us)*np.abs(us)**.85; kv=np.linalg.norm(np.gradient(T,axis=0),axis=1)*n; kv=np.minimum(np.convolve(np.pad(kv,8,'edge'),np.ones(17)/17,'valid'),9); ka=np.r_[0,np.cumsum(1.6+kv[1:])]; tk=np.interp(np.linspace(0,ka[-1],seg+1),ka,t); tk[-1]=.999  # halkalar kıvrımın olduğu yerde sık
        ip=lambda X,q:np.stack([np.interp(q,t,X[:,k]) for k in range(3)],-1)
        def yuz(u,q): return ip(C,q)+ip(S,q)*(w*np.interp(q,t,pr)*u)[...,None]+ip(N,q)*(th*np.interp(q,t,hp)*(1-(1-dip)*np.abs(u)**egri))[...,None]
        if tam: # kapalı kesit (her yandan görünen tutam): açı boyunca elips
            us=np.linspace(0,2*np.pi,m)
            def yuz(u,q): return ip(C,q)-ip(S,q)*(w*np.interp(q,t,pr)*np.cos(u))[...,None]+ip(N,q)*(th*np.interp(q,t,hp)*np.sin(u))[...,None]
        U,Q=np.meshgrid(us,tk[:-1]); P=yuz(U,Q); d=.012; kl=(lambda x:x) if tam else (lambda x:np.clip(x,-1,1)); du=yuz(kl(U+.04),Q)-yuz(kl(U-.04),Q); dt=yuz(U,np.clip(Q+d,0,1))-yuz(U,np.clip(Q-d,0,1)); Nn=norm(np.cross(du,dt)); Nn*=np.sign((Nn*((P-ip(C,Q)) if tam else ip(N,Q))).sum(-1))[...,None]+1e-9; Nn=norm(Nn)
        Pu=C[-1]+N[-1]*th*.02; P=np.vstack([P.reshape(-1,3),Pu]); Nn=np.vstack([Nn.reshape(-1,3),T[-1] if tam else N[-1]]); uu=np.r_[(np.cos(U)*.8 if tam else U).ravel(),0]; vv=np.r_[Q.ravel(),1]; Tn=np.vstack([ip(T,Q).reshape(-1,3),T[-1]]); F=[]
        for i in range(seg-1):
            for j in range(m-1): a=i*m+j; F+= [(a,a+m,a+1),(a+1,a+m,a+m+1)] if (i+j)%2 else [(a,a+m,a+m+1),(a,a+m+1,a+1)]
        for j in range(m-1): F.append(((seg-1)*m+j,seg*m,(seg-1)*m+j+1))
        F=np.array(F); f=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); 
        if ((f*Nn[F].sum(1)).sum(1)>0).mean()<.5: F=F[:,::-1]
        s.ekle(P,Nn,F,uu,vv,Tn,sal*vv**1.6,no)
    def buk(s,az,el,yon,boy,w,th,c=0,e=1.4,r0=1.04,r1=1.16,rt=1.10,tepe=.45,dal2=0,on=0,**k):
        """Kafanın üstünde yürüyen tutam. yon: aşağıdan sapma (derece, + = az artan yön); c: yol boyunca dönme (radyan); dal2: S kıvrımı; on: kökü yon doğrultusunda şu kadar radyan ileriden başlat (tepe girdabı); r0/r1/rt: kök, tepe, uç yarıçapı"""
        q=birim(az,el); a=np.radians(az); dog=A(np.cos(a),0,-np.sin(a)); asa=np.cross(dog,q); asa=norm(asa)*(-1 if asa[1]>0 else 1); y=np.radians(yon); d=asa*np.cos(y)+dog*np.sin(y); q,d=q*np.cos(on)+d*np.sin(on),d*np.cos(on)-q*np.sin(on); n=60; P=[]
        for i in range(n):
            t=i/(n-1); r=r0+(r1-r0)*np.sin(t/tepe*np.pi/2) if t<tepe else rt+(r1-rt)*np.cos((t-tepe)/(1-tepe)*np.pi/2); P.append(HC+q*HR*r)
            g=c*((t+1/n)**e-t**e)+dal2*(np.sin((t+1/n)*5.6)-np.sin(t*5.6)); d=norm(d-(d@q)*q); d=d*np.cos(g)+np.cross(q,d)*np.sin(g); q=norm(q+d*boy/.243/n)
        s.tutam(P,w,th,**k)
    def kep(s,sc,alt,na=26,ne=7,ust=88,ao=.5):
        """Saç diplerinin altındaki kabuk. alt: [(|az|, alt kenar y), …]"""
        al=np.array(alt,float); P=[];U=[]; r=HR*A(*sc); c=HC+A(0,.004,-.004)
        for i in range(na+1):
            az=-180+360*i/na; y=np.interp(abs(az),al[:,0],al[:,1]); e0=np.degrees(np.arcsin(np.clip((y-c[1])/r[1],-1,1)))
            for j in range(ne+1): P.append(c+birim(az,e0+(ust-e0)*j/ne)*r); U.append(((az/180),1-j/ne))
        P=np.array(P); N=norm((P-c)/(r*r)); U=np.array(U); F=[]; m=ne+1
        for i in range(na):
            for j in range(ne): a=i*m+j; F+=[(a,a+m,a+m+1),(a,a+m+1,a+1)]
        T=norm(np.cross(np.cross(N,A(0,1,0)),N)*-1); s.kv=(s.n,s.n+len(P)); s.kao=ao; s.ekle(P,N,F,U[:,0],U[:,1],T,np.zeros(len(P)),0)
    def halka(s,c,R,r,rot,nr=12,m=6):
        """toka"""
        x,y,z=np.radians(rot); X=np.array([[1,0,0],[0,np.cos(x),-np.sin(x)],[0,np.sin(x),np.cos(x)]]); P=[];N=[];F=[]
        for i in range(nr):
            a=2*np.pi*i/nr
            for j in range(m): b=2*np.pi*j/m; e=A(np.cos(a),0,np.sin(a)); n=e*np.cos(b)+A(0,1.5,0)*np.sin(b); P.append(X@(e*(R+r*np.cos(b))+A(0,1.5*r*np.sin(b),0))+c); N.append(X@norm(n)); a_=i*m+j; b_=((i+1)%nr)*m+j; c_=((i+1)%nr)*m+(j+1)%m; d_=i*m+(j+1)%m; F+=[(a_,d_,b_),(b_,d_,c_)]
        return np.array(P),np.array(N),np.array(F)
    def bitir(s,ok=1.):
        V,N,U,T,W=[np.vstack(x) if x[0].ndim>1 else np.concatenate(x) for x in (s.V,s.N,s.U,s.T,s.W)]; F=np.vstack(s.F)
        # kafanın içinde kalan üçgenleri at
        q=np.linalg.norm((V-HC)/HR,axis=1); f=F[~(q[F]<.985).all(1)]; u,i=np.unique(f,return_inverse=True); V,N,U,T,W=V[u],N[u],U[u],T[u],W[u]; F=i.reshape(-1,3); kap=(u>=s.kv[0])&(u<s.kv[1]) if hasattr(s,'kv') else np.zeros(len(u),bool)
        # örtülme: yüzeye serpilmiş noktalardan yarımküre örtüsü
        r=np.random.default_rng(1); a=V[F]; ar=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)/2; k=r.choice(len(F),24000,p=ar/ar.sum()); b=r.random((24000,2)); b=np.where(b.sum(1,keepdims=True)>1,1-b,b); O=a[k,0]+(a[k,1]-a[k,0])*b[:,:1]+(a[k,2]-a[k,0])*b[:,1:]; bir=ar.sum()/24000; tr=cKDTree(O); ao=np.ones(len(V))
        for j,l in enumerate(tr.query_ball_point(V+N*.004,.075)):
            d=O[l]-V[j]-N[j]*.004; D=np.linalg.norm(d,axis=1)+1e-6; c=(d@N[j])/D; ao[j]=1-np.clip((np.clip(c-.12,0,1)*bir/(np.pi*(D*D+.00022))).sum()*1.25*getattr(s,'ortu',1.),0,1)
        # baş ve omuz tarafı
        ao=.18+.82*ao; ao[kap]=np.minimum(ao[kap],s.kao); return V,N,U,T,W,F,ao
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def agirlik(P,ad,sal):
    n=len(P); W=np.zeros((n,21)); x,y,z=P.T
    if ad=='atkuyrugu': tl=ss(-.262,-.33,z)*(np.abs(x)<.2); W[:,18]=tl*ss(1.18,.95,y); W[:,17]=tl-W[:,18]; lk=(1-tl)*ss(1.07,.88,y)*(z>0); W[:,19]=lk*(x>0); W[:,20]=lk*(x<=0)
    else: back=ss(.02,-.09,z)*ss(1.10,.90,y); W[:,18]=back*ss(.93,.76,y); W[:,17]=back-W[:,18]; lk=(1-ss(.02,-.09,z))*ss(1.07,.88,y); W[:,19]=lk*(x>0); W[:,20]=lk*(x<=0)
    # kısa tutamların uçları: başla birlikte gecikmeli küçük salınım
    bos=1-W.sum(1); k=np.minimum(sal,bos*.5); a=ss(-.06,.06,z); W[:,17]+=k*(1-a); W[:,19]+=k*a*ss(-.05,.05,x); W[:,20]+=k*a*(1-ss(-.05,.05,x)); W[:,4]=1-W.sum(1); return W
def kodla(part,zone,V,N,F,a,W,U=None,T=None):
    """sculpt.py ile aynı bayt düzeni; U/T verilirse köşe başına 5 bayt ek"""
    ix=np.argsort(-W,1)[:,:4]; ww=np.take_along_axis(W,ix,1); ww/=ww.sum(1)[:,None]; wq=np.round(ww*255).astype(int); wq[:,0]+=255-wq.sum(1); ix[wq==0]=0
    order=np.full(len(V),-1);k=0
    for i in F.ravel():
        if order[i]<0: order[i]=k;k+=1
    inv=np.argsort(np.where(order<0,1<<30,order))[:k]; V,N,a,ix,wq=V[inv],N[inv],a[inv],ix[inv],wq[inv]; F=order[F]
    def okt(N): o=N/np.abs(N).sum(1)[:,None]; xy=o[:,:2].copy(); m=o[:,2]<0; sg=np.where(xy>=0,1,-1); xy[m]=((1-np.abs(o[:,[1,0]]))*sg)[m]; return np.round((xy*.5+.5)*255).astype(np.uint8)
    pq=np.round((V-A(-.5,-.02,-.6))/1.6*65535).astype(np.int64).clip(0,65535); nq=okt(N); dl=lambda q,t:np.diff(q,axis=0,prepend=np.zeros((1,)+q.shape[1:],q.dtype)).astype(t); B=lambda x:x.astype(np.uint8).T.tobytes()
    dp=dl(pq,np.int64)&65535; dn=dl(nq.astype(int),np.int64)&255; di=np.diff(F.ravel(),prepend=0)&65535; b=B(dp&255)+B(dp>>8)+B(dn)+B(np.round(a*255))+B(ix)+B(wq)+B(di&255)+B(di>>8); rec=[part,zone,len(V),len(F)]
    if U is not None: U,T=U[inv],T[inv]; b+=B(np.round((U[:,0]*.5+.5)*255))+B(np.round(U[:,1]*255))+B(U[:,2])+B(okt(T)); rec.append(1)
    return rec,b
def oku(yol):
    b=gzip.decompress(open(yol,'rb').read()); n=struct.unpack('<I',b[:4])[0]; h=json.loads(b[4:4+n]); o=4+n; L=[]
    for p in h['parts']: k=p[2]*17+p[3]*6+(p[2]*5 if len(p)>4 and p[4] else 0); L.append((p,b[o:o+k])); o+=k
    return h,L
def yaz(yol,h,L): h['parts']=[p for p,_ in L]; j=json.dumps(h,separators=(',',':')).encode(); z=gzip.compress(struct.pack('<I',len(j))+j+b''.join(b for _,b in L),9,mtime=0); open(yol,'wb').write(z); return len(z)
def yama(yol,kind,yalniz=None):
    """Paketteki saçları yeniden üret"""
    global HR; HR=HRS[kind]; import saclar; h,L=oku(yol); D={}
    for ad,fn in saclar.SAC[kind].items():
        if yalniz and ad not in yalniz: continue
        K=Kafa(); toka=fn(K); V,N,U,T,W,F,ao=K.bitir(); r=kodla('hair:'+ad,'hair',V,N,F,ao,agirlik(V,ad,W),U,T); D[ad]=[r]; print(f'{kind} {ad:10} tutam {K.id:3} köşe {r[0][2]:5} üçgen {r[0][3]:5}')
        for P,Nn,Ff in toka or []: W=np.zeros((len(P),21)); W[:,4]=1; D[ad].append(kodla('hair:'+ad,'toka',P,Nn,Ff,np.full(len(P),.9),W))
    Y=[]; gor=set()
    for x in L:
        ad=x[0][0][5:] if x[0][0].startswith('hair:') else None
        if ad in D:
            if ad not in gor: gor.add(ad); Y+=D[ad]
        else: Y.append(x)
    i=next((i for i,x in enumerate(Y) if x[0][0].startswith('top:')),len(Y)); Y[i:i]=[r for ad in D if ad not in gor for r in D[ad]]; print(yol,yaz(yol,h,Y))
if __name__=='__main__':
    import sac
    for k in ('boy','girl'): sac.yama(f'{sys.argv[1]}/chibi-{k}.bin',k,set(sys.argv[2].split(',')) if len(sys.argv)>2 else None)
