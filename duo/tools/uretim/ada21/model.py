# Rüya Adamız yapıları ve eşyaları. Her işlev bir kit.G döndürür; taban y=0, ön yüz +z
import numpy as np, math
from kit import *
KOYU,ORTA,ACIK,GRI='#74502f','#9a6d43','#c0925c','#94836c'
KIRMIZI,KREM,TAS,TASK,SIVA='#ab4437','#f0e2c6','#a8a095','#8c867e','#f1e6d2'
DAM,KIREMIT,SAMAN,YESIL='#8e5a3b','#c65f3d','#dcb75f','#6f9a4a'
FENER='#ffc46a'
def duvar(g,L,Hh,del_=(),col=SIVA,lay=PLAS,us=.5,t=.16,ic=None,laI=None,loc=(0,0,0),r=(0,0,0),ucgen=0,adim=1.3,arka=True,soke=None,tas=0,ustcol=None):
    """x boyunca duvar (ortalı), +z'ye bakar. del_: (x,y,w,h) sol alt köşe. ucgen: kalkan duvarı yüksekliği. tas: alttan taş örgü yüksekliği"""
    ic=ic or col; laI=lay if laI is None else laI
    xs=sorted({-L/2,L/2,*[q for d in del_ for q in(d[0],d[0]+d[2])]}); ys=sorted({0,Hh,*([tas] if tas else []),*[q for d in del_ for q in(d[1],d[1]+d[3])]})
    def bol(a): 
        o=[a[0]]
        for p,q in zip(a[:-1],a[1:]):
            n=max(1,int(round((q-p)/adim))); o+=[p+(q-p)*i/n for i in range(1,n+1)]
        return o
    X,Y=bol(xs),bol(ys); acik=lambda x,y: any(d[0]<x<d[0]+d[2] and d[1]<y<d[1]+d[3] for d in del_)
    with g.at(loc,r):
        for on,(z,n) in enumerate(((t/2,1),(-t/2,-1))):
            if on and not arka: continue
            for part in((0,1) if tas and not on else (0,)):
                V=[];F=[];ix={}
                def v(i,j):
                    if (i,j) not in ix: ix[(i,j)]=len(V); V.append((X[i],Y[j],z))
                    return ix[(i,j)]
                xx,yy=(X,Y) if not on else (X,Y)
                for i in range(len(X)-1):
                    for j in range(len(Y)-1):
                        mx,my=(X[i]+X[i+1])/2,(Y[j]+Y[j+1])/2
                        if acik(mx,my) or (tas and not on and (my<tas)!=(part==1)): continue
                        F.append((v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1)))
                if not F: continue
                c,la,u=(ic,laI,us) if on else ((TAS,WALL,.62) if part else (col,lay,us)); V=np.array(V); g.raw(V+[0,0,.035 if part else 0],[(0,0,n)]*len(V),np.stack([V[:,0]*u,V[:,1]*u],1),F,c,la)
            if ucgen:
                k=4; V=[(-L/2+L*i/k,Hh,z) for i in range(k+1)]+[(0,Hh+ucgen,z)]; g.raw(V,[(0,0,n)]*len(V),[(p[0]*us,p[1]*us) for p in V],[(i,i+1,k+1,k+1) for i in range(k)],ustcol or (ic if on else col),laI if on else lay)
        for x,y,w,h in del_:
            for a,b,n in(((x,y),(x,y+h),(1,0,0)),((x+w,y),(x+w,y+h),(-1,0,0)),((x,y+h),(x+w,y+h),(0,-1,0)),((x,y),(x+w,y),(0,1,0))): g.raw([(*a,t/2),(*b,t/2),(*b,-t/2),(*a,-t/2)],[n]*4,[(0,0),(1,0),(1,t),(0,t)],[(0,1,2,3)],soke or col,WOOD if soke else lay)
    return g
def pencere(g,x,y,w,h,z,col=KREM,cam='#ffd58a',bol=(2,2),pervaz=True,saksi=False,kepenk=None,em=1.):
    """camı gece yanan pencere"""
    g.kutu((w,h,.03),(x,y,z),col=cam,lay=NEUT,em=em,sil='bktlr'); p=.055
    for a,b,c,d in((x,y+h,w+.14,.09),(x,y-.09,w+.2,.09)): g.kutu((c,d,.1),(a,b,z+.02),col=col,lay=WOOD,sil='k')
    for s in(-1,1): g.kutu((.075,h,.08),(x+s*(w/2+.02),y,z+.02),col=col,lay=WOOD,sil='btk')
    for i in range(1,bol[0]): g.kutu((p*.7,h,.05),(x-w/2+w*i/bol[0],y,z+.02),col=col,lay=WOOD,sil='btk')
    for i in range(1,bol[1]): g.kutu((w,p*.7,.05),(x,y+h*i/bol[1],z+.02),col=col,lay=WOOD,sil='lrk')
    if kepenk:
        for s in(-1,1): g.kutu((w*.48,h+.06,.045),(x+s*(w*.76+.02),y-.03,z+.02),col=kepenk,lay=PLANK,us=1.2,sil='bk')
    if saksi:
        g.kutu((w*.95,.17,.2),(x,y-.26,z+.12),col=ORTA,lay=WOOD,sil='bk')
        for i in range(4): g.card((x-w*.36+w*.24*i,y-.14,z+.13),(.3,0,.05*(-1)**i),(0,.3,.06),[6,10,6,10][i],['#ff7f9e','#ffd35e','#ff9d6b','#ffffff'][i],n=(0,.8,.6),wind=.15,w0=0)
def kapi(g,x,w,h,z,col='#8a5a34',lay=PLANK,tas=False,kol=True):
    g.kutu((w,h,.07),(x,0,z),col=col,lay=lay,us=.9,sil='bk')
    for y in(h*.2,h*.78): g.kutu((w*.92,.09,.03),(x,y,z+.045),col=KOYU,lay=WOOD,sil='k')
    for s in(-1,1): g.kutu((.1,h+.1,.13),(x+s*(w/2+.05),0,z+.01),col=KREM,lay=WOOD,sil='bk')
    g.kutu((w+.34,.13,.16),(x,h+.0,z+.01),col=KREM,lay=WOOD,sil='k')
    if kol: g.sph(.035,(x+w*.36,h*.47,z+.075),n=6,col='#e8b84a',lay=NEUT)
def fenerlik(g,p,k=1.,isik=1.,r=4.5):
    """asma fener: kafes + sıcak ışık"""
    with g.at(p,(0,0,0),k):
        g.lathe([(.0,.30),(.10,.245),(.105,.225)],n=6,col='#3e4650',lay=NEUT); g.lathe([(.075,.03),(.085,.225)],n=6,col=FENER,lay=NEUT,em=1.); g.lathe([(0,0),(.095,.0),(.095,.03),(.0,.035)],n=6,col='#3e4650',lay=NEUT)
    g.light((p[0],p[1]+.12*k,p[2]),isik,r)
def direkfener(col=KOYU):
    g=G(); g.kalas((0,-.3,0),(0,2.35,0),.12,.12,col,bv=.02); g.kalas((-.06,2.2,0),(.55,2.2,0),.08,.08,col); g.kalas((0,1.85,0),(.34,2.18,0),.06,.06,col); g.kalas((.46,2.2,0),(.46,2.05,0),.015,.015,'#333',NEUT); fenerlik(g,(.46,1.74,0),1.15); return g
def ahir():
    """kırmızı ahır: 8.4 x 6.2, kırık dam, saman balkonu, yanında odunluk"""
    g=G(); W,D,h=8.4,6.2,2.7; k1,k2=1.75,3.1   # kırık dam yükseklikleri
    # ön/arka yüz: gövde + kalkan
    on=[(-1.35,0,2.7,2.45)]
    duvar(g,W,h,on,KIRMIZI,PLANK,.8,.16,'#7a4a34',PLANK,loc=(0,0,D/2),soke=KREM,tas=.5); duvar(g,W,h,(),KIRMIZI,PLANK,.8,.16,'#7a4a34',PLANK,loc=(0,0,-D/2),r=(0,180,0),tas=.5)
    for s in(-1,1): duvar(g,D,h,[(-2.0,1.25,.9,.8),(1.1,1.25,.9,.8)],KIRMIZI,PLANK,.8,.16,'#7a4a34',PLANK,loc=(s*W/2,0,0),r=(0,90*s,0),tas=.5)
    for s in(-1,1):
        for z in(-1.55,1.55):
            with g.at((s*(W/2+.0),0,z),(0,90*s,0)): pencere(g,0,1.25,.9,.8,.0,em=.8)
    P=[(-W/2,h),(-W/2+1.55,h+k1),(0,h+k2),(W/2-1.55,h+k1),(W/2,h)]
    for z,n in((D/2+.08,1),(-D/2-.08,-1)):
        V=[(x,y,z) for x,y in P]+[(0,h,z)]; F=[(5,0,1,1),(5,1,2,2),(5,2,3,3),(5,3,4,4)]; g.raw(V,[(0,0,n)]*6,[(v[0]*.8,v[1]*.8) for v in V],F,KIRMIZI,PLANK)
        for (a,b),(c,d) in zip(P[:-1],P[1:]): g.kalas((a,b-.02,z+n*.04),(c,d-.02,z+n*.04),.07,.2,KREM,yan=(0,1,0))
        g.kutu((W,.2,.07),(0,h-.1,z+n*.04),col=KREM,lay=WOOD,sil='k' if n>0 else 'f')
    # saman balkonu kapağı (X çıtalı)
    z=D/2+.1; g.kutu((1.7,1.35,.05),(0,h+.45,z),col='#5a2f22',lay=NEUT,sil='bk'); 
    for a,b in(((-.85,h+.45),(.85,h+1.8)),((-.85,h+1.8),(.85,h+.45))): g.kalas((a[0],a[1],z+.05),(b[0],b[1],z+.05),.05,.12,KREM)
    for a in((0,h+.4,1.95,.12),(0,h+1.76,1.95,.12)): g.kutu((a[2],a[3],.09),(a[0],a[1],z+.03),col=KREM,lay=WOOD,sil='k')
    for s in(-1,1): g.kutu((.12,1.4,.09),(s*.92,h+.42,z+.03),col=KREM,lay=WOOD,sil='bk')
    g.kalas((0,h+k2-.35,D/2-.2),(0,h+k2-.35,D/2+1.15),.14,.16,KOYU); g.kalas((0,h+k2-.4,D/2+.95),(0,h+k2-.95,D/2+.95),.03,.03,'#d9c59a',NEUT)
    # dam
    ov=.38; zz=D/2+.42
    for s in(-1,1):
        a=(s*(W/2+ov),h-.42); b=(s*(W/2-1.55),h+k1+.05); c=(0,h+k2+.1); q=lambda p,z:(p[0],p[1],z)
        g.dam([q(a,s*zz),q(a,-s*zz),q(b,-s*zz),q(b,s*zz)],.11,DAM,SHINGLE,.42,nx=5); g.dam([q(b,s*zz),q(b,-s*zz),q(c,-s*zz),q(c,s*zz)],.11,DAM,SHINGLE,.42,nx=5)
    g.kalas((0,h+k2+.2,-zz-.05),(0,h+k2+.2,zz+.05),.2,.14,KOYU)
    # açık kapı kanatları (X)
    for s in(-1,1):
        with g.at((s*1.42,0,D/2+.1),(0,s*28,0)):
            x=s*.68; g.kutu((1.32,2.42,.08),(x,.03,0),col='#9c3a30',lay=PLANK,us=.8)
            for y in(.03,2.31): g.kutu((1.32,.14,.05),(x,y,.06),col=KREM,lay=WOOD,sil='k')
            for e in(-.6,.6): g.kutu((.12,2.42,.05),(x+e,.03,.06),col=KREM,lay=WOOD,sil='bk')
            g.kalas((x-.55,.15,.07),(x+.55,2.3,.07),.05,.11,KREM); g.kalas((x-.55,2.3,.07),(x+.55,.15,.07),.05,.11,KREM)
    # içerisi: zemin samanı, bölme, balyalar
    g.kutu((W-.2,.05,D-.2),(0,.0,0),col='#c9a35a',lay=THATCH,us=.5,sil='blrfk')
    for x,z,r in((-2.9,-1.9,8),(-2.9,-.7,-5),(-1.7,-2.1,3),(2.9,-2,80),(3,-.8,95)): balya(g,(x,.05,z),r)
    balya(g,(-2.5,.68,-1.6),20)
    for x in(-2.1,2.1):
        g.kalas((x,0,1.4),(x,h,1.4),.16,.16,KOYU); g.kalas((x,0,-1.2),(x,h,-1.2),.16,.16,KOYU); g.kutu((.06,1.05,2.4),(x,.05,.1),col=ORTA,lay=PLANK,us=.8)
    for z in(-2,0,2): g.kalas((-W/2,h-.08,z),(W/2,h-.08,z),.16,.18,KOYU)
    # odunluk sundurması (sol)
    x0=-W/2; g.dam([(x0-2.5,1.75,2.7),(x0-2.5,1.75,-2.6),(x0-.05,2.62,-2.6),(x0-.05,2.62,2.7)],.09,'#7d5236',SHINGLE,.42,nx=3)
    for z in(-2.3,0,2.4): g.kalas((x0-2.3,0,z),(x0-2.3,1.85,z),.14,.14,KOYU)
    g.kutu((.08,1.35,4.7),(x0-2.2,0,-.02),col=ORTA,lay=PLANK,us=.8) if 0 else None
    rg=np.random.default_rng(3)
    for r in range(4):
        for i in range(8): 
            with g.at((x0-.75,.16+r*.25,-2.0+i*.27+(r%2)*.13),(0,0,90)): g.lathe([(.12,-.5),(.12,.5),(0,.5)],n=6,col=[ACIK,ORTA,'#b8895a'][rg.integers(3)],lay=BARK)
    fenerlik(g,(1.75,2.1,D/2+.28),1.2,1.1,5.5); g.light((0,1.9,0),.9,5.); return g
def balya(g,p,r=0,sc=1.):
    with g.at(p,(0,r,0),sc):
        g.box((1.15,.62,.68),bv=.09,col=SAMAN,lay=THATCH,us=.8)
        for x in(-.3,.3): g.kutu((.035,.645,.705),(x,-.005,0),col='#a8703a',lay=NEUT)
def rulo():
    g=G(); g.lathe([(0,-.55),(.52,-.55),(.6,-.47),(.6,.47),(.52,.55),(0,.55)],(0,.58,0),(0,0,90),n=14,col=SAMAN,lay=THATCH,us=.8); return g
def balyalar():
    g=G(); balya(g,(0,0,0),4); balya(g,(1.2,0,.12),-6); balya(g,(.55,.62,.05),12); return g
def kuyu():
    g=G(); g.lathe([(.98,0),(1.0,.08),(.93,.75),(.99,.78),(.99,.92),(.72,.92),(.7,.2)],n=16,col=TAS,lay=WALL,us=.75); g.lathe([(0,.42),(.71,.42)],n=12,col='#3d6f86',lay=NEUT)
    for s in(-1,1): g.kalas((s*.86,.7,0),(s*.86,2.15,0),.13,.13,KOYU); g.kalas((s*.86,1.75,0),(s*.86,2.12,.42),.07,.07,KOYU); g.kalas((s*.86,1.75,0),(s*.86,2.12,-.42),.07,.07,KOYU)
    for s in(-1,1): g.dam([(-s*1.18,1.92,s*.82),(s*1.18,1.92,s*.82),(s*1.18,2.52,0),(-s*1.18,2.52,0)],.07,DAM,SHINGLE,.5,nx=2)
    with g.at((0,1.5,0),(0,0,90)): g.cyl(.085,1.62,(0,-.81,0),n=8,bv=0.01,col=ACIK,lay=WOOD)
    g.kalas((.9,1.5,0),(1.12,1.5,0),.04,.04,'#50555c',NEUT); g.kalas((1.1,1.5,0),(1.1,1.22,.1),.04,.04,'#50555c',NEUT); g.kalas((1.08,1.22,.1),(1.28,1.22,.1),.05,.05,ORTA)
    g.kalas((0,1.5,.08),(0,1.12,.08),.022,.022,'#d9c59a',NEUT); g.lathe([(0,.0),(.13,0),(.17,.27),(.15,.27),(.12,.03)],(0,.86,.08),n=10,col=ACIK,lay=PLANK,us=2); g.torus(.158,.012,(0,1.05,.08),n=10,m=4,col='#50555c',lay=NEUT)
    return g
def cark():
    """değirmen çarkı: eksen x, merkez (0,0,0), yarıçap 1.75"""
    g=G(); R=1.72; n=12
    for s in(-1,1):
        x=s*.34
        for i in range(n):
            a,b=2*pi*i/n,2*pi*(i+1)/n; g.kalas((x,R*sin(a),R*cos(a)),(x,R*sin(b),R*cos(b)),.09,.2,KOYU,yan=(0,sin((a+b)/2),cos((a+b)/2)))
        for i in range(6): a=pi*i/3; g.kalas((x,.1*sin(a),.1*cos(a)),(x,(R-.05)*sin(a),(R-.05)*cos(a)),.09,.12,ORTA,yan=(1,0,0))
    for i in range(n): a=2*pi*(i+.5)/n; c=A([0,sin(a),cos(a)]); g.kalas((-.42,*(c*(R+.0))[1:]),(.42,*(c*(R+.0))[1:]),.04,.42,ACIK,PLANK,yan=c)
    with g.at((0,0,0),(0,0,90)): g.cyl(.14,1.9,(0,-.9,0),n=10,col=KOYU,lay=WOOD); g.cyl(.24,.86,(0,-.43,0),n=10,col=ORTA,lay=WOOD)
    return g
def degirmen():
    """çark sol yanda (x=-2.75), 4.4 x 4 taş + ahşap"""
    g=G(); W,D=4.2,3.8; h1,h=1.5,2.95
    for r,L,dl in((0,W,[(-.5,0,1.0,1.95)]),(180,W,[]),(90,D,[(-.4,1.35,.8,.8)]),(-90,D,[])):
        z=(D if r in(0,180) else W)/2; duvar(g,L,h,dl,'#e9d9b6',PLAS,.6,.2,'#b99a70',PLANK,loc=(z*sin(math.radians(r)),0,z*cos(math.radians(r))),r=(0,r,0),tas=h1,soke=KOYU)
        with g.at((z*sin(math.radians(r)),0,z*cos(math.radians(r))),(0,r,0)):
            g.kutu((L+.1,.16,.1),(0,h1-.02,.1),col=KOYU,lay=WOOD,sil='k'); g.kutu((L+.1,.16,.1),(0,h-.1,.1),col=KOYU,lay=WOOD,sil='k')
            for x in(-L/2+.08,L/2-.08): g.kutu((.16,h-h1,.1),(x,h1,.1),col=KOYU,lay=WOOD,sil='bkt')
            if r==180: g.kalas((-L/2+.2,h1+.15,.13),(L/2-.2,h-.1,.13),.04,.13,KOYU)
    rise=1.75; ov=.42
    for z,n in((D/2,1),(-D/2,-1)): g.raw([(-W/2,h,z+n*.09),(W/2,h,z+n*.09),(0,h+rise,z+n*.09)],[(0,0,n)]*3,[(-W*.4,h*.8),(W*.4,h*.8),(0,(h+rise)*.8)],[(0,1,2,2)],ORTA,PLANK)
    with g.at((0,0,D/2+.1)): pencere(g,0,h+.35,.6,.6,.0,em=.9)
    for s in(-1,1): e=(s*(W/2+ov),h-ov*rise/(W/2)); g.dam([(e[0],e[1],s*(D/2+.45)),(e[0],e[1],-s*(D/2+.45)),(0,h+rise+.05,-s*(D/2+.45)),(0,h+rise+.05,s*(D/2+.45))],.12,DAM,SHINGLE,.45,nx=4,sark=.05)
    g.kalas((0,h+rise+.18,-D/2-.5),(0,h+rise+.18,D/2+.5),.2,.14,KOYU)
    with g.at((0,0,D/2)): kapi(g,0,.96,1.92,.02)
    with g.at((W/2,0,0),(0,90,0)): pencere(g,0,1.35,.8,.8,.02,em=1)
    g.kutu((1.5,.16,.8),(0,0,D/2+.5),col=TAS,lay=COBBLE,us=.8)
    for p,s in(((1.35,0,D/2+.55),1.),((1.75,0,D/2+.4),.85),((1.5,.42,D/2+.5),.7)): cuval(g,p,s)
    g.lathe([(0,0),(.62,0),(.62,.14),(.1,.14),(.1,.2),(0,.2)],(-1.5,.0,D/2+.6),(0,0,0),n=14,col=TASK,lay=STONE)
    # su oluğu: yardan çarkın tepesine
    y=2.95; g.kutu((.7,.07,6.),(-2.78,y,-2.35),col=ORTA,lay=PLANK,us=.8,sil='')
    for s in(-1,1): g.kutu((.07,.3,6.),(-2.78+s*.35,y,-2.35),col=KOYU,lay=PLANK,us=.8,sil='')
    for z in(-2.3,-4.4):
        for s in(-1,1): g.kalas((-2.78+s*.38,-1.2,z),(-2.78+s*.38,y+.05,z),.12,.12,KOYU)
        g.kalas((-3.2,y-.1,z),(-2.36,y-.1,z),.1,.12,KOYU)
    # çark mili taşıyıcısı
    g.kutu((.22,1.95,.5),(-3.62,-.9,0),col=TAS,lay=WALL,us=.7); fenerlik(g,(.85,1.75,D/2+.22),1.1,1.,4.5); g.kalas((.85,2.12,D/2+.05),(.85,2.12,D/2+.3),.03,.03,'#333',NEUT); return g
def cuval(g,p,s=1.):
    with g.at(p,(0,p[0]*90,0),s): g.lathe([(0,0),(.24,.0),(.3,.12),(.29,.34),(.2,.5),(.09,.56),(.13,.66),(.0,.63)],n=9,col='#d8bf92',lay=FAB,us=2)
def fici():
    g=G(); g.lathe([(0,0),(.27,0),(.36,.42),(.28,.84),(.24,.84),(.24,.79),(0,.79)],n=12,col=ORTA,lay=PLANK,us=1.6)
    for y,r in((.14,.315),(.68,.325)): g.lathe([(r,y-.03),(r+.012,y),(r-.0,y+.04)],n=12,col='#4c525b',lay=NEUT)
    return g
def sandik():
    g=G(); g.kutu((.7,.5,.5),(0,.02,0),col=ACIK,lay=PLANK,us=1.3)
    for x in(-.32,.32):
        for z in(-.24,.24): g.kutu((.09,.54,.09),(x,0,z),col=ORTA,lay=WOOD,sil='b')
    for z in(-.255,.255): g.kalas((-.3,.06,z),(.3,.48,z),.03,.07,ORTA)
    return g
def sebzelik():
    g=G(); g.kutu((.7,.26,.46),(0,0,0),col=ACIK,lay=PLANK,us=1.4); rg=np.random.default_rng(4)
    for i in range(9): x,z=(i%3-1)*.2,(i//3-1)*.13; g.sph(.095,(x,.29,z),n=6,sc=(1,.85,1),col=['#e8582f','#f4b63a','#7fae42'][rg.integers(3)],lay=NEUT)
    return g
def fener():
    """deniz feneri: gövde y 0..8.2, yanında bekçi evi"""
    g=G(); g.lathe([(2.05,-.6),(2.05,.35),(1.9,.5)],n=18,col=TAS,lay=WALL,us=.6)
    H=[(1.62,.45),(1.5,1.9),(1.38,3.4),(1.27,4.9),(1.16,6.4),(1.08,7.6)]; R='#cf4a3a'
    for i,(a,b) in enumerate(zip(H[:-1],H[1:])): g.lathe([a,b],n=18,col=[KREM,R][i%2],lay=PLAS,us=.6)
    g.lathe([(1.08,7.55),(1.5,7.75),(1.55,7.9),(0,7.9)],n=18,col='#e9dcc4',lay=PLAS)
    for i in range(12): a=2*pi*i/12; g.kalas((1.45*cos(a),7.9,1.45*sin(a)),(1.45*cos(a),8.6,1.45*sin(a)),.05,.05,'#7a4038',NEUT)
    for y in(8.25,8.6): g.torus(1.45,.035,(0,y,0),n=18,m=4,col='#7a4038',lay=NEUT)
    g.lathe([(.82,7.9),(.82,8.15)],n=12,col='#e9dcc4',lay=PLAS); g.lathe([(.74,8.15),(.74,9.3)],n=12,col='#ffe9b0',lay=NEUT,em=.9)
    for i in range(6): a=2*pi*(i+.5)/6; g.kalas((.78*cos(a),8.1,.78*sin(a)),(.78*cos(a),9.35,.78*sin(a)),.06,.06,'#7a4038',NEUT)
    g.lathe([(1.05,9.28),(1.0,9.4),(.72,9.85),(.3,10.2),(.09,10.3),(.09,10.5),(.14,10.6),(0,10.75)],n=14,col='#c9543a',lay=NEUT)
    with g.at((0,.5,1.62),(-3,0,0)): kapi(g,0,.85,1.75,.02,'#3f7f8f')
    g.kutu((1.5,.24,.7),(0,.2,2.0),col=TAS,lay=COBBLE,us=.8); g.kutu((1.7,.22,1.),(0,0,2.25),col=TAS,lay=COBBLE,us=.8)
    for y,a in((3.1,25),(5.4,-40),(6.7,60)):
        r=1.42-(y-2.9)*.078
        with g.at((r*sin(math.radians(a)),y,r*cos(math.radians(a))),(0,a,0)): pencere(g,0,0,.42,.62,.02,bol=(1,2))
    # bekçi evi
    with g.at((-3.1,0,.2)):
        W,D,h=3.4,3.2,2.1
        for r,L,dl in((0,W,[]),(180,W,[]),(-90,D,[])):
            z=(D if r in(0,180) else W)/2; duvar(g,L,h,dl,SIVA,PLAS,.6,.18,loc=(z*sin(math.radians(r)),0,z*cos(math.radians(r))),r=(0,r,0),tas=.4,arka=False,ucgen=1.35 if r==-90 else 0)
        for s in(-1,1): g.dam([(-s*2.05,h-.28,s*2.0),(s*2.05,h-.28,s*2.0),(s*2.05,h+1.42,0),(-s*2.05,h+1.42,0)],.12,KIREMIT,TILE,.5,'#a34c30',nx=3)
        g.kutu((.5,1.5,.5),(-1.1,h+.35,-.6),col=TAS,lay=WALL,us=.8); g.kutu((.64,.12,.64),(-1.1,h+1.85,-.6),col=TASK,lay=STONE)
        with g.at((0,0,D/2+.09)): kapi(g,.55,.85,1.75,.0,'#3f7f8f'); pencere(g,-.85,.95,.7,.7,.0,kepenk='#4f93a0',saksi=True)
        with g.at((-W/2-.09,0,0),(0,-90,0)): pencere(g,0,.95,.75,.7,.0,kepenk='#4f93a0')
        fenerlik(g,(1.15,1.62,D/2+.24),1.,.9,4.)
    g.light((0,7.2,0),.5,7.); return g
def kule():
    """gözetleme kulesi: platform y=4.3, ±1.5"""
    g=G(); y=4.3
    for x in(-1,1):
        for z in(-1,1): g.kalas((x*1.85,-.4,z*1.85),(x*1.3,y+1.0,z*1.3),.2,.2,KOYU); g.kalas((x*1.33,y+.9,z*1.33),(x*1.33,y+2.35,z*1.33),.16,.16,KOYU); g.kutu((.5,.3,.5),(x*1.85,-.05,z*1.85),col=TAS,lay=STONE)
    for r in range(4):
        with g.at((0,0,0),(0,90*r,0)):
            f=lambda q:1.85-.55*q/(y+1.); 
            for a,b in((.4,2.2),(2.35,y-.15)): z=(f(a)+f(b))/2+.05; g.kalas((-f(a),a,f(a)+.03),(f(b),b,f(b)+.03),.07,.13,ORTA); g.kalas((f(a),a,f(a)+.03),(-f(b),b,f(b)+.03),.07,.13,ORTA)
            g.kalas((-f(2.28),2.28,f(2.28)),(f(2.28),2.28,f(2.28)),.12,.14,KOYU); g.kalas((-1.75,y-.1,1.5),(1.75,y-.1,1.5),.16,.2,KOYU)
            if r!=2:
                for h in(.45,.92): g.kalas((-1.62,y+.08+h,1.62),(1.62,y+.08+h,1.62),.06,.1,ORTA)
                for i in range(7): x=-1.5+i*.5; g.kalas((x,y+.05,1.62),(x,y+1.0,1.62),.06,.05,ORTA)
            else:
                for a,b in((-1.62,-.55),(.55,1.62)):
                    for h in(.45,.92): g.kalas((a,y+.08+h,1.62),(b,y+.08+h,1.62),.06,.1,ORTA)
                for x in(-1.5,-1.02,-.55,.55,1.02,1.5): g.kalas((x,y+.05,1.62),(x,y+1.0,1.62),.06,.05,ORTA)
            for x in(-1.62,1.62): g.kalas((x,y+.0,1.62),(x,y+1.15,1.62),.11,.11,KOYU)
            # dam yüzü
            g.dam([(-2.05,y+2.2,2.05),(2.05,y+2.2,2.05),(.05,y+3.55,.05),(-.05,y+3.55,.05)],.09,DAM,SHINGLE,.45,nx=2)
    g.kutu((3.5,.12,3.5),(0,y-.02,0),col=ACIK,lay=PLANK,us=.75,sil=''); g.sph(.14,(0,y+3.7,0),n=8,col=KOYU,lay=WOOD)
    # merdiven (arka, -z)
    a,b=A([0,-.1,-2.75]),A([0,y+.1,-1.75]); 
    for s in(-1,1): g.kalas(a+[s*.32,0,0],b+[s*.32,.9,-.0+.2],.09,.11,ORTA)
    for i in range(12): t=(i+.7)/12; p=a+(b-a)*t; g.kalas(p+[-.32,0,0],p+[.32,0,0],.05,.07,ACIK)
    # teleskop
    with g.at((.75,y+.1,.95)):
        for q in(0,120,240): a_=math.radians(q); g.kalas((.0,.85,0),(.26*cos(a_),0,.26*sin(a_)),.04,.04,KOYU)
        with g.at((0,.95,0),(72,0,0)): g.lathe([(0,-.4),(.05,-.4),(.05,.0),(.07,.0),(.07,.42),(.085,.42),(.085,.5),(0,.47)],n=9,col='#d8a848',lay=NEUT)
    fenerlik(g,(0,y+2.0,0),1.2,1.3,6.); return g
def kopru(L=8.,W=2.1,yay=.62,n=16,korkuluk=True):
    """kavisli köprü, z boyunca"""
    g=G(); f=lambda t: yay*(1-(2*t-1)**2)
    for i in range(n): t0,t1=i/n,(i+1)/n; z=(t0+t1)/2; a=(0,f(t0),-L/2+L*t0); b=(0,f(t1),-L/2+L*t1); m=A([0,(a[1]+b[1])/2,(a[2]+b[2])/2]); g.kalas(m+[-W/2-.08,.0,0],m+[W/2+.08,.0,0],L/n*.93,.09,[ACIK,ORTA,'#b08452'][i*7%3],WOOD,yan=(0,b[2]-a[2],-(b[1]-a[1])))
    for s in(-1,1):
        x=s*W/2; k=6
        for i in range(k): a,b=i/k,(i+1)/k; g.kalas((x,f(a)-.2,-L/2+L*a),(x,f(b)-.2,-L/2+L*b),.16,.26,KOYU)
        if korkuluk:
            for i in range(5): t=.02+.96*i/4; g.kalas((x,f(t)-.2,-L/2+L*t),(x,f(t)+1.02,-L/2+L*t),.13,.13,KOYU,bv=.02); 
            for i in range(4):
                a,b=.02+.96*i/4,.02+.96*(i+1)/4
                for h,e in((.9,.09),(.48,.08)): g.kalas((x,f(a)+h,-L/2+L*a),(x,f(b)+h,-L/2+L*b),.07,e,ORTA)
    return g
def cardak():
    """denize bakan çardak: 4.8 x 4.8, taban y=.35, masa + iki hasır sandalye + tavla"""
    g=G(); S=2.4; y=.36
    g.kutu((S*2+.5,.13,S*2+.5),(0,y-.13,0),col='#b08657',lay=PLANK,us=.75,sil='')
    for s in(-1,1): g.kutu((S*2+.5,.3,.1),(0,y-.42,s*(S+.2)),col=KOYU,lay=WOOD); g.kutu((.1,.3,S*2+.5),(s*(S+.2),y-.42,0),col=KOYU,lay=WOOD)
    for x in(-1,1):
        for z in(-1,1):
            g.kalas((x*S,0,z*S),(x*S,y+2.45,z*S),.24,.24,'#8a5f3a',bv=.03); g.torus(.165,.035,(x*S,y+.95,z*S),n=8,m=5,col='#c9ad7c',lay=NEUT); g.torus(.165,.035,(x*S,y+1.02,z*S),n=8,m=5,col='#b99a66',lay=NEUT)
            g.kalas((x*S,y+1.75,z*S),(x*(S-.75),y+2.4,z*S),.11,.13,'#8a5f3a'); g.kalas((x*S,y+1.75,z*S),(x*S,y+2.4,z*(S-.75)),.11,.13,'#8a5f3a')
    for r in range(4):
        with g.at((0,0,0),(0,90*r,0)):
            g.kalas((-S-.25,y+2.5,S),(S+.25,y+2.5,S),.18,.22,'#8a5f3a'); g.dam([(-S-.75,y+2.35,S+.75),(S+.75,y+2.35,S+.75),(.06,y+4.0,.06),(-.06,y+4.0,.06)],.1,DAM,SHINGLE,.45,'#8a6038',nx=3,ny=2)
            g.kalas((S+.6,y+2.42,S+.6),(.08,y+3.93,.08),.12,.14,'#7a5232')
            if r!=2:    # korkuluk (çapraz çıtalı); arka taraf (-z) giriş
                for h,e in((.18,.1),(.86,.13)): g.kalas((-S,y+h,S),(S,y+h,S),.09,e,'#9a6d43')
                for i in range(4): x0=-S+.12+i*(2*S-.24)/4; x1=x0+(2*S-.24)/4; g.kalas((x0,y+.2,S),(x1,y+.82,S),.05,.07,'#9a6d43'); g.kalas((x1,y+.2,S),(x0,y+.82,S),.05,.07,'#9a6d43')
    g.sph(.13,(0,y+4.15,0),n=8,col=KOYU,lay=WOOD)
    # ışık zinciri
    for r in range(4):
        with g.at((0,0,0),(0,90*r,0)):
            P=[(-S+.15+(2*S-.3)*i/8,y+2.32-.32*math.sin(math.pi*(i%4)/4) if i%4 else y+2.32,S-.02) for i in range(9)]; g.tube(P,.012,3,col='#3b2f28',lay=NEUT,cap=False)
            for i in range(9):
                if i%4: g.lathe([(0,-.09),(.034,-.06),(.03,-.01),(.012,.0)],P[i],n=5,col='#ffd68a',lay=NEUT,em=1.)
    masa(g,(0,y,0)); sandalye(g,(-.98,y,0),90); sandalye(g,(.98,y,0),-90)
    for s in(-1,1): g.seat((s*.98,y,0),-90*s,.44)
    g.light((0,y+1.9,0),1.3,6.5); return g
def masa(g,p,tavla=True,w=1.25,d=.95,h=.7):
    with g.at(p):
        g.box((w,.07,d),(0,h-.07,0),bv=.015,col='#a87646',lay=PLANK,us=.8); g.kutu((w-.2,.1,d-.2),(0,h-.17,0),col=KOYU,lay=WOOD,sil='bt')
        for x in(-1,1):
            for z in(-1,1): g.kalas((x*(w/2-.1),0,z*(d/2-.1)),(x*(w/2-.1),h-.07,z*(d/2-.1)),.1,.1,KOYU)
        if tavla:
            g.kutu((.86,.035,.6),(0,h,0),col='#6b3f22',lay=WOOD); 
            for s in(-1,1): g.kutu((.38,.006,.52),(s*.205,h+.035,0),col='#d9b27c',lay=WOOD,sil='blrfk')
            for s in(-1,1):
                for i in range(6):
                    for e in(-1,1): x=s*.205+(i-2.5)*.062; g.raw([(x-.026,h+.043,e*.255),(x+.026,h+.043,e*.255),(x,h+.043,e*.06)],[(0,1,0)]*3,[(0,0),(1,0),(.5,1)],[(0,1,2,2)],['#7a2f22','#3a2a20'][i%2],NEUT)
            for x,z,c in((-.36,.23,0),(-.36,.18,0),(-.36,.13,0),(.05,.23,1),(.05,.18,1),(.11,-.23,0),(.11,-.18,0),(.36,-.23,1),(.36,-.18,1),(.36,-.13,1),(-.17,-.23,1),(-.17,-.18,1)): g.lathe([(.027,0),(.027,.014),(0,.014)],(x,h+.043,z),n=8,col=['#f3ead6','#3b2720'][c],lay=NEUT)
            for x,z in((.2,.03),(.26,-.03)): g.kutu((.03,.03,.03),(x,h+.043,z),(0,x*300,0),col='#fffaf0',lay=NEUT)
        for s in(-1,1): cay(g,(s*.52,h,.32*s))
        fenerlik(g,(0,h,-.39),.8,.6,2.5)
def cay(g,p):
    with g.at(p): g.lathe([(0,0),(.07,.005),(.075,.015)],n=9,col='#f7f3ea',lay=NEUT); g.lathe([(.022,.012),(.032,.03),(.02,.06),(.03,.1)],n=8,col='#c8341d',lay=NEUT); g.lathe([(.03,.1),(.032,.12)],n=8,col='#f3e4d8',lay=NEUT)
def sandalye(g,p,r=0,col='#8a5a34'):
    with g.at(p,(0,r,0)):
        h=.44; 
        for x in(-1,1): g.kalas((x*.2,0,.19),(x*.2,h,.19),.05,.05,col); g.kalas((x*.2,0,-.2),(x*.2,h+.55,-.25),.05,.05,col); g.kalas((x*.2,.16,.19),(x*.2,.16,-.2),.03,.04,col)
        g.kalas((-.2,.2,.19),(.2,.2,.19),.03,.04,col); g.box((.46,.05,.44),(0,h-.03,0),bv=.015,col='#d8b878',lay=FAB,us=4)
        for i in range(3): g.kalas((-.2,h+.18+i*.15,-.215-i*.013),(.2,h+.18+i*.15,-.215-i*.013),.03,.07,col)
def bank(col=ORTA):
    g=G(); 
    for x in(-.6,.6): g.kalas((x,0,.18),(x,.4,.18),.08,.08,KOYU); g.kalas((x,0,-.18),(x,.92,-.28),.08,.08,KOYU); g.kalas((x,.38,.2),(x,.38,-.2),.07,.07,KOYU); g.kalas((x,.6,-.2),(x,.6,.2),.07,.05,KOYU); g.kalas((x,.4,.2),(x,.6,.2),.06,.06,KOYU)
    for i in range(3): g.kalas((-.72,.43,-.13+i*.14),(.72,.43,-.13+i*.14),.13,.04,col)
    for i in range(2): g.kalas((-.72,.62+i*.17,-.235-i*.03),(.72,.62+i*.17,-.235-i*.03),.04,.13,col)
    g.seat((-.33,0,.02),0,.45); g.seat((.33,0,.02),0,.45); return g
def piknikmasa():
    g=G(); masa(g,(0,0,0),False,1.5,.8)
    for s in(-1,1): g.kutu((1.4,.07,.3),(0,.36,s*.72),col=ACIK,lay=PLANK,us=.8,sil=''); [g.kalas((x,0,s*.72),(x,.36,s*.72),.08,.2,KOYU) for x in(-.5,.5)]; g.seat((0,0,s*.72),180 if s>0 else 0,.43)
    return g
def pergola():
    g=G(); W,D,h=3.6,2.2,2.35
    for x in(-1,1):
        for z in(-1,1): g.kalas((x*W/2,-.1,z*D/2),(x*W/2,h,z*D/2),.15,.15,ORTA,bv=.02)
    for z in(-1,1): g.kalas((-W/2-.35,h+.05,z*D/2),(W/2+.35,h+.05,z*D/2),.1,.18,ORTA)
    for i in range(7): x=-W/2+.1+i*(W-.2)/6; g.kalas((x,h+.2,-D/2-.35),(x,h+.2,D/2+.35),.07,.13,ACIK)
    rg=np.random.default_rng(8)
    for i in range(46): x,z=rg.uniform(-W/2-.2,W/2+.2),rg.uniform(-D/2-.3,D/2+.3); a=rg.random()*6.3; g.card((x-cos(a)*.35,h+.27+rg.random()*.12,z-sin(a)*.35),(-sin(a)*.75,.12*rg.normal(),cos(a)*.75),(cos(a)*.75,.1*rg.normal(),sin(a)*.75),int(rg.integers(0,3)),['#7fb04e','#96c25c','#6b9c46'][rg.integers(3)],n=(rg.normal()*.3,1,rg.normal()*.3),wind=.3)
    for i in range(12): x,z=rg.uniform(-W/2-.2,W/2+.2),rg.choice([-1,1])*(D/2+rg.uniform(0,.3)); g.card((x,h+.25,z),(.45,0,rg.normal()*.1),(0,-.62,0),14,['#a477d6','#c9a0ea','#8d6ac8'][rg.integers(3)],n=(0,.3,np.sign(z)),wind=.6,w0=0)
    return g
def iskele():
    """iskele: gövde (0,0,0)→(0,0,14) z boyunca, 9..14 arası sola/sağa genişler; döşeme üstü y=0"""
    g=G(); kal=.09
    def dose(x0,x1,z0,z1,boyuna):
        n=int(round(((z1-z0) if boyuna else (x1-x0))/.32)); 
        for i in range(n):
            t=(i+.5)/n; c=[ACIK,ORTA,'#b58a58','#a67c4c'][i*5%4]
            if boyuna: z=z0+(z1-z0)*t; g.kutu((x1-x0+.1*(i%3==0),kal,(z1-z0)/n*.93),((x0+x1)/2,-kal,z),col=c,lay=WOOD,sil='blr' if i%2 else 'b')
            else: x=x0+(x1-x0)*t; g.kutu(((x1-x0)/n*.93,kal,z1-z0),(x,-kal,(z0+z1)/2),col=c,lay=WOOD,sil='b')
    dose(-1.05,1.05,0,9,True); dose(-2.9,2.6,9,12.6,True); dose(2.6,9.5,10.2,12.3,False)
    def direk(x,z,h=.0,alt=-2.6): g.lathe([(.13,alt),(.12,h),(.0,h+.04)],(x,0,z),n=7,col='#6d4c33',lay=BARK,us=.8)
    for z in(1.2,3.9,6.6): 
        for s in(-1,1): direk(s*1.15,z,.95 if 1 else 0)
        g.kalas((-1.15,-.22,z),(1.15,-.22,z),.12,.16,KOYU)
    for x,z,h in((-2.95,9.1,.25),(-2.95,12.5,.95),(2.65,9.1,.25),(0,12.65,.25),(2.65,12.6,.95),(6,10.15,.25),(6,12.4,.95),(9.5,10.15,.95),(9.5,12.4,.95),(-1.15,9.0,.95),(1.15,9.0,.95)): direk(x,z,h)
    for s in(-1,1):       # halat korkuluk
        for a,b in((1.2,3.9),(3.9,6.6),(6.6,9.)): g.tube([(s*1.15,.85-.22*math.sin(math.pi*t),a+(b-a)*t) for t in np.linspace(0,1,5)],.025,4,col='#cdb07c',lay=NEUT,cap=False)
    for a,b in(((2.65,12.6),(6,12.4)),((6,12.4),(9.5,12.4))): g.tube([(a[0]+(b[0]-a[0])*t,.85-.22*math.sin(math.pi*t),a[1]+(b[1]-a[1])*t) for t in np.linspace(0,1,5)],.025,4,col='#cdb07c',lay=NEUT,cap=False)
    # balıkçı sundurması
    with g.at((-1.6,0,10.8)):
        for x in(-1.15,1.15):
            for z in(-1.5,1.5): g.kalas((x,0,z),(x,2.2,z),.13,.13,KOYU)
        duvar(g,2.9,1.9,[(-.9,.95,1.8,.6)],'#7fa3a6',PLANK,.8,.08,'#8a7a60',PLANK,loc=(-1.2,0,0),r=(0,-90,0),soke=KREM)
        for s in(-1,1): g.dam([(-s*1.6,2.0,s*1.85),(s*1.6,2.0,s*1.85),(s*1.6,2.95,0),(-s*1.6,2.95,0)],.09,DAM,SHINGLE,.45,nx=2) if 0 else g.dam([(s*1.6,2.0,s*1.9),(s*1.6,2.0,-s*1.9),(0,2.95,-s*1.9),(0,2.95,s*1.9)],.09,DAM,SHINGLE,.45,nx=2)
        g.kutu((.5,.75,1.9),(-.85,0,0),col=ACIK,lay=PLANK,us=.8)
        for i in range(3): g.sph(.09,(-.85,.8,-.6+i*.35),sc=(.6,.5,1.6),n=6,col=['#8fb4c4','#d98a5e','#9fc0cc'][i],lay=NEUT)
        g.torus(.3,.075,(-1.32+2.62,1.45,-1.5),(0,90,0),n=14,m=6,col='#f0ebe0',lay=NEUT); fenerlik(g,(.0,1.95,1.75),1.1,1.2,5.)
    with g.at((9.3,0,11.2)): d=direkfener(); g.b+=[{**b,'V':g._x(b['V']),'N':g._n(b['N'])} for b in d.b]; g.light((.46,1.85,0),1.,4.5)
    return g
def kayik(col='#b5503f',yelken=False):
    g=G(); L,W=2.9,1.15; n=9; V=[];U=[];F=[];K=[(0,-.02,.0),(.62,.03,.25),(.92,.22,.6),(1.,.46,1.)]
    def kes(t,k): w=W/2*math.sin(math.pi*min(1,.12+.88*(1-abs(t)**2.4)))**.55*(1-abs(t)**3.2); s=abs(t)**3*.28; return w*k[0],k[1]+s
    for dis,o in((1,0),(0,.05)):
        b=len(V); V=[];U=[];F=[]
        for i in range(n):
            t=-1+2*i/(n-1)
            for s in(-1,1):
                for k in K: x,y=kes(t,k); V.append((s*max(x-o,0),y+o*.8,t*(L/2-o))); U.append((k[2]*.8,t*L/2*.9))
        for i in range(n-1):
            for s in(0,1):
                for j in range(3): a=i*8+s*4+j; f=(a,a+1,a+9,a+8); F.append(f)
        Vn=np.array(V); N=np.array([(np.sign(v[0])*.9 or 0,-.45,v[2]*.35) for v in V])*(1 if dis else -1); g.raw(Vn,N,U,F,col if dis else ACIK,PLANK)
    for s in(-1,1): P=[(s*(kes(t,K[3])[0]-.02),kes(t,K[3])[1]+.02,t*L/2) for t in np.linspace(-1,1,9)]; g.tube(P,.045,5,col=KREM,lay=WOOD,cap=False)
    for z in(-.75,.15,.95): g.kutu((W*.86 if abs(z)<.5 else W*.68,.05,.26),(0,.3,z),col=ORTA,lay=WOOD,sil='')
    for s in(-1,1): g.kalas((s*.2,.42,-.9),(s*.42,.4,1.0),.045,.045,ACIK); g.kutu((.16,.02,.42),(s*.42,.4,1.12),col=ACIK,lay=WOOD,sil='')
    return g
def tabela(yon=((1,20),(-1,-10))):
    g=G(); g.kalas((0,-.2,0),(0,1.75,0),.13,.13,KOYU,bv=.02)
    for i,(s,a) in enumerate(yon):
        with g.at((0,1.42-i*.36,0),(0,a,0)): V=[(-.12*s,-.13,.09),(.72*s,-.13,.09),(.92*s,0,.09),(.72*s,.13,.09),(-.12*s,.13,.09)]; g.raw(V,[(0,0,1)]*5,[(v[1],v[0]) for v in V],[(0,1,3,4),(1,2,3,3)],ACIK,WOOD); g.raw([(v[0],v[1],.04) for v in V],[(0,0,-1)]*5,[(v[1],v[0]) for v in V],[(0,1,3,4),(1,2,3,3)],ACIK,WOOD)
    return g
def pano():
    g=G()
    for x in(-.6,.6): g.kalas((x,-.2,0),(x,1.65,0),.1,.1,KOYU)
    g.kutu((1.35,.85,.06),(0,.68,0),col=ACIK,lay=PLANK,us=.9); g.dam([(-.85,1.55,.3),(.85,1.55,.3),(.85,1.78,-.02),(-.85,1.78,-.02)],.05,DAM,SHINGLE,.6); g.dam([(.85,1.55,-.32),(-.85,1.55,-.32),(-.85,1.78,0),(.85,1.78,0)],.05,DAM,SHINGLE,.6)
    for x,y,w,h,c in((-.35,.85,.36,.45,'#fff6df'),(.1,1.0,.32,.3,'#ffe1c4'),(.42,.8,.28,.4,'#e6f1e0')): g.kutu((w,h,.012),(x,y,.037),(0,0,(x*7)%5-2),col=c,lay=NEUT,sil='bk')
    return g
def yalak():
    g=G(); g.kutu((1.9,.08,.6),(0,.12,0),col=ORTA,lay=PLANK,us=.8,sil='')
    for s in(-1,1): g.kalas((-.95,.36,s*.3),(.95,.36,s*.3),.07,.42,ORTA,PLANK); g.kutu((.07,.42,.62),(s*.95,.14,0),col=KOYU,lay=PLANK,us=.8); g.kutu((.1,.2,.7),(s*.7,0,0),col=KOYU,lay=WOOD)
    g.kutu((1.8,.05,.5),(0,.36,0),col='#d8b65c',lay=THATCH,us=.8,sil='blrfk'); return g
def elarabasi():
    g=G(); g.kutu((.7,.32,.95),(0,.36,0),col=ORTA,lay=PLANK,us=1.1,tap=1.15); g.kutu((.72,.05,.95),(0,.62,0),col='#6b4a33',lay=SOIL,sil='blrfk')
    for s in(-1,1): g.kalas((s*.28,.4,.4),(s*.33,.62,-1.05),.05,.05,KOYU); g.kalas((s*.27,.38,-.3),(s*.27,0,-.35),.05,.05,KOYU)
    with g.at((0,.24,.72),(0,0,90)): g.torus(.21,.035,n=12,m=5,col='#4c525b',lay=NEUT); g.cyl(.05,.3,(0,-.15,0),n=6,col=KOYU,lay=WOOD)
    for x,z,c in((-.15,.2,0),(.12,-.05,1),(-.05,-.25,2)): g.card((x,.62,z),(.42,0,.1),(0,.45,.05),[6,9,5][c],['#ff8fa8','#a884e0','#ffffff'][c],n=(0,1,.3),wind=.2,w0=0)
    return g
def posta():
    g=G(); g.kalas((0,-.2,0),(0,1.0,0),.1,.1,ORTA); g.kutu((.32,.26,.5),(0,1.0,0),col='#d2574a',lay=NEUT)
    with g.at((0,1.26,-.25),(90,0,0)): g.lathe([(.16,0),(.16,.5)],n=8,a0=0,a1=pi,col='#d2574a',lay=NEUT) if 0 else None
    g.dam([(-.2,1.24,.28),(-.2,1.24,-.28),(0,1.42,-.28),(0,1.42,.28)],.03,'#a8402f',NEUT); g.dam([(.2,1.24,-.28),(.2,1.24,.28),(0,1.42,.28),(0,1.42,-.28)],.03,'#a8402f',NEUT)
    g.kutu((.02,.2,.05),(.18,1.15,.05),col='#ffd35e',lay=NEUT); g.kutu((.2,.03,.012),(0,1.14,.255),col='#5a201a',lay=NEUT); return g
def ates():
    """taş çevrili kamp ateşi (alev ayrıca çizilir) + üç kütük oturak"""
    g=G()
    for i in range(10): a=2*pi*i/10; g.rock(.19,(.62*cos(a),.06,.62*sin(a)),(1,.75,1),i+3,(0,i*40,0),n=1,col=TASK) if 0 else kaya(g,(.64*cos(a),-.02,.64*sin(a)),(.34,.26,.28),i+3,i*37,col=TASK,bv=False)
    for i in range(5): a=2*pi*i/5; g.kalas((.34*cos(a),.05,.34*sin(a)),(.04*cos(a+.5),.42,.04*sin(a+.5)),.09,.09,'#5a3d2a',BARK)
    for k,(a,r) in enumerate(((0,1.9),(118,1.95),(242,1.9))):
        a_=math.radians(a)
        with g.at((r*sin(a_),.2,r*cos(a_)),(0,a,0)):
            with g.at((0,0,0),(0,0,90)): g.lathe([(0,-.75),(.2,-.75),(.21,.75),(0,.75)],n=9,col='#8a6a4c',lay=BARK,us=1.2,cols=['#c9a273','#8a6a4c','#8a6a4c','#c9a273'])
            g.seat((-.32,-.2,0),180,.4); g.seat((.32,-.2,0),180,.4)
    g.light((0,.7,0),1.4,6.5); return g
def kulube():
    """arsanın ilk hali: küçük taş ve ahşap kulübe 5.6 x 4.6 (ev modülü yerine kendi evrelerini koyar)"""
    g=G(); W,D,h=5.6,4.6,2.35; rise=2.0
    for r,L,dl in((0,W,[]),(180,W,[]),(90,D,[]),(-90,D,[])):
        z=(D if r in(0,180) else W)/2; duvar(g,L,h,dl,SIVA,PLAS,.6,.2,loc=(z*sin(math.radians(r)),0,z*cos(math.radians(r))),r=(0,r,0),tas=.75,arka=False,ucgen=rise if r in(90,-90) else 0)
        with g.at((z*sin(math.radians(r)),0,z*cos(math.radians(r))),(0,r,0)):
            for x in(-L/2+.09,L/2-.09): g.kutu((.2,h,.14),(x,0,.06),col=ORTA,lay=WOOD,sil='bkt')
            g.kutu((L,.2,.12),(0,h-.12,.08),col=ORTA,lay=WOOD,sil='k')
    for s in(-1,1): g.dam([(-s*(W/2+.5),h-.42,s*(D/2+.52)),(s*(W/2+.5),h-.42,s*(D/2+.52)),(s*(W/2+.5),h+rise+.05,0),(-s*(W/2+.5),h+rise+.05,0)],.16,SAMAN,THATCH,.36,nx=5,ny=2,sark=.1)
    g.kalas((-W/2-.55,h+rise+.18,0),(W/2+.55,h+rise+.18,0),.3,.22,'#c79c48',THATCH,us=.5)
    with g.at((0,0,D/2+.1)): kapi(g,.0,.95,1.9,.0,'#4f8a7c'); pencere(g,-1.75,.95,.95,.85,.0,kepenk='#4f8a7c',saksi=True); pencere(g,1.75,.95,.95,.85,.0,kepenk='#4f8a7c',saksi=True)
    for s in(-1,1):
        with g.at((s*(W/2+.1),0,0),(0,90*s,0)): pencere(g,-.6,.95,.85,.85,.0,kepenk='#4f8a7c'); pencere(g,0,h+.45,.55,.55,.0)
    with g.at((0,0,-D/2-.1),(0,180,0)): pencere(g,-1.2,.95,.95,.85,.0); pencere(g,1.2,.95,.95,.85,.0)
    g.kutu((.75,3.4,.75),(1.7,1.6,-.95),col=TAS,lay=WALL,us=.8); g.kutu((.95,.16,.95),(1.7,5.0,-.95),col=TASK,lay=STONE); g.kutu((.32,.2,.32),(1.7,5.16,-.95),col=KIREMIT,lay=NEUT)
    # sundurma + basamak
    g.kutu((2.6,.16,1.25),(0,0,D/2+.75),col=TAS,lay=COBBLE,us=.8); g.dam([(-1.35,2.02,D/2+1.35),(1.35,2.02,D/2+1.35),(1.35,2.5,D/2+.05),(-1.35,2.5,D/2+.05)],.08,DAM,SHINGLE,.45,nx=2)
    for x in(-1.2,1.2): g.kalas((x,.1,D/2+1.25),(x,2.08,D/2+1.25),.12,.12,ORTA)
    fenerlik(g,(.0,1.72,D/2+1.2),1.1,1.2,5.5); g.light((0,1.2,D/2+.5),.6,5.); return g
# ───────── doğa ─────────
import bpy, bmesh
from mathutils import Vector
_k={}
def kayaagi(seed,bv=.07,n=13):
    """dışbükey yontulmuş kaya, birim kutu; (V, F, yüz normali)"""
    if (seed,bv) in _k: return _k[(seed,bv)]
    g=np.random.default_rng(seed); P=nrm(g.normal(size=(n,3)))*g.uniform(.82,1.12,(n,1)); P=np.clip(P*[1.12,1.12,1.12],-.8,.8)/.8*.5; bm=bmesh.new(); vs=[bm.verts.new(Vector(p)) for p in P]; r=bmesh.ops.convex_hull(bm,input=vs); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    bmesh.ops.dissolve_limit(bm,angle_limit=.3,verts=bm.verts,edges=bm.edges)
    if bv: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=bv,segments=1,affect='EDGES',profile=.5)
    bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.verts.index_update(); V=np.array([v.co[:] for v in bm.verts]); F=np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); V=np.clip(V,-.54,.54); _k[(seed,bv)]=(V,F); return V,F
def kaya(g,p,sz,seed=0,ry=0,col=TAS,bv=True,yosun=.0,egik=0,us=.42):
    V,F=kayaagi(seed%23,.085 if bv else 0); V=V*A(sz); R=rot(egik,ry,egik*.6); V=(R@V.T).T+A(p)+[0,sz[1]*.5,0]; T=V[F]; fn=nrm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])); VV=T.reshape(-1,3); NN=np.repeat(fn,3,0); off=np.random.default_rng(seed).random(2)*3; ax=np.abs(NN); U=np.where((ax[:,1]>.6)[:,None],VV[:,[0,2]],np.stack([VV[:,0]*(ax[:,2]>=ax[:,0])+VV[:,2]*(ax[:,2]<ax[:,0]),VV[:,1]],1))*us+off
    c=np.array(np.broadcast_to(hx(col),VV.shape)); g2=np.random.default_rng(seed+5); c=c*(1+np.repeat(g2.normal(size=(len(F),1))*.045,3,0))*(1+g2.normal()*.05)+[.012,.004,-.01]
    if yosun: 
        t=np.clip((NN[:,1]-.55)*3,0,1)[:,None]*yosun; c=c*(1-t)+hx('#7fa04c')*t
    g.raw(VV,NN,U,np.arange(len(VV)).reshape(-1,3),c,STONE); return g
def ic(g,p,r,col,seed=0,n=0):
    """taç içi koyu dolgu: yaprak arasından gök görünmesin"""
    V,F=ico(n); V=V*A(r)*(1.12 if n==0 else 1)*(1+.12*noise3(V*1.7,seed))[:,None]; g.raw(V+A(p),V/np.linalg.norm(V,axis=1)[:,None],V[:,[0,1]]*.7,F,col,MOSS,wind=.12)
def govde(g,P,r,n=7,kok=0,col='#7a5a40',seed=0,rad=None):
    P=A(P,float); m=len(P); rad=rad or [1.25]+[1-.55*i/(m-1) for i in range(1,m)]; g.tube(P,r,n,rad=rad,col=col,lay=BARK,us=.6,cap=False)
    for i in range(kok): a=2*pi*(i+.3*math.sin(i*5+seed))/kok; g.tube([(cos(a)*r*.55,r*2.4,sin(a)*r*.55),(cos(a)*r*1.35,r*.85,sin(a)*r*1.35),(cos(a)*r*2.6,-.12,sin(a)*r*2.6)],r*.42,5,rad=[.7,1.,.45],col=col,lay=BARK,us=.6,cap=False)
YES={'mese':['#4a7a2e','#6d9f3b','#9cc552'],'koyu':['#2f5f35','#4b8443','#79ab50'],'sari':['#b07a22','#dba032','#f6cf5a'],'cam':['#2c6a48','#46905a','#7db46a'],'meyve':['#54883a','#7cb049','#a9d45f'],'orman':['#255236','#3c7741','#6aa04c'],'bahar':['#e58aa6','#f7b3c6','#ffdce4']}
def agac(tip='mese',seed=0,h=5.6,r=1.75,kart=86,boy=1.35,pal=None,meyve=None):
    g=G(); q=np.random.default_rng(seed+50); pal=YES[pal or tip]; e=q.uniform(-.3,.3,2); govh=h*.45; govde(g,[(0,-.25,0),(e[0]*.3,govh*.5,e[1]*.3),(e[0],govh,e[1]),(e[0]*1.3,govh+r*.7,e[1]*1.3)],.2*h/5.6,7,3,seed=seed)
    for i in range(3): a=2.1*i+seed; g.tube([(e[0],govh*.92,e[1]),(e[0]+cos(a)*r*.5,govh+r*.42,e[1]+sin(a)*r*.5)],.085,5,rad=[1,.6],col='#7a5a40',lay=BARK,cap=False)
    cy=govh+r*.72; B=[(e[0],cy+r*.42,e[1],r*.86,r*.72,r*.86)]
    n=5
    for i in range(n): a=2*pi*i/n+seed*1.3; k=q.uniform(.55,.72); B.append((e[0]+cos(a)*r*.62,cy+q.uniform(-.2,.18)*r,e[1]+sin(a)*r*.62,r*k,r*k*.82,r*k))
    for j,b in enumerate(B): ic(g,b[:3],A(b[3:])*.74,hx(pal[0])*.62,seed,int(j==0))
    g.canopy(B,kart,boy,[0,1,2],pal,seed+9,.55,.8,dark=.5)
    if meyve:
        for i in range(16):
            b=B[q.integers(len(B))]; d=nrm(q.normal(size=3)); d[1]=abs(d[1])*.4-.25; g.sph(.075,A(b[:3])+nrm(d)*A(b[3:])*1.02,n=5,col=meyve,lay=NEUT)
    return g
def dev(seed=0,h=11.5,r=3.6,kart=120,pal='orman'):
    """ulu orman ağacı: kalın köklü gövde"""
    g=G(); q=np.random.default_rng(seed+70); P=YES[pal]; gh=h*.5; e=q.uniform(-.5,.5,2); govde(g,[(0,-.4,0),(e[0]*.2,gh*.35,e[1]*.2),(e[0]*.7,gh*.75,e[1]*.7),(e[0],gh+r*.3,e[1])],.62,9,6,'#6f5139',seed,[1.35,.92,.8,.55])
    for i in range(5): a=1.26*i+seed; g.tube([(e[0]*.7,gh*.72,e[1]*.7),(e[0]+cos(a)*r*.42,gh+r*.1,e[1]+sin(a)*r*.42),(e[0]+cos(a)*r*.72,gh+r*.42,e[1]+sin(a)*r*.72)],.24,5,rad=[1,.7,.35],col='#6f5139',lay=BARK,cap=False)
    cy=gh+r*.5; B=[(e[0],cy+r*.32,e[1],r*.8,r*.55,r*.8)]+[(e[0]+cos(a)*r*.62,cy+q.uniform(-.16,.12)*r,e[1]+sin(a)*r*.62,r*.5,r*.36,r*.5) for a in np.arange(6)*2*pi/6+seed]
    for j,b in enumerate(B): ic(g,b[:3],A(b[3:])*.74,hx(P[0])*.58,seed,int(j==0))
    g.canopy(B,kart,2.1,[0,1,2],P,seed+9,.5,.8,dark=.42); return g
def cam(seed=0,h=6.6,r=1.75,kat=6):
    g=G(); q=np.random.default_rng(seed); govde(g,[(0,-.25,0),(0,h*.4,0),(0,h*.93,0)],.17*h/6.6,6,0,'#6d4f3a',seed,[1.2,.8,.15]); P=[hx(c) for c in YES['cam']]
    n=9; V=[];F=[]                                       # iç koni
    for i in range(n): a=2*pi*i/n; V.append((r*.27*cos(a),h*.24,r*.27*sin(a)))
    V.append((0,h*.98,0)); g.raw(V,[nrm([v[0],.6,v[2]]) for v in V[:-1]]+[(0,1,0)],[(i/n*4,0) for i in range(n)]+[(0,2)],[(i,(i+1)%n,n,n) for i in range(n)],P[0]*.8,MOSS,wind=.2)
    for k in range(kat):
        t=k/(kat-1); y=h*(.17+.70*t); rr=r*(1.06-t*.86); m=max(5,int(round(10-t*5)))
        for i in range(m):
            a=2*pi*(i+(k%2)*.5)/m+q.uniform(-.15,.15); d=A([cos(a),0,sin(a)]); c=P[1]*(1-t*.5)+P[2]*t*.5; c=c*(1+q.uniform(-.1,.12)); L=rr*1.18+.25; w=L*1.12
            g.card(d*rr*.05+[0,y+.18,0],A([-sin(a),0,cos(a)])*w,d*L+A([0,-.34*L*.55-.05,0]),15,np.clip(c,0,1),n=nrm(d*.7+A([0,.8,0])),wind=.35,w0=.05,bend=.16*L,ao=.78+.22*t)
    g.card((0,h*.84,0),(.55,0,0),(0,.62,0),15,P[2],n=(0,1,.2),wind=.4); g.card((0,h*.84,0),(0,0,.55),(0,.62,0),15,P[2],n=(0,1,.2),wind=.4); return g
def palmiye(seed=0,h=4.6):
    g=G(); q=np.random.default_rng(seed); e=q.uniform(.5,1.)*(1 if seed%2 else -1); P=[(0,-.3,0),(e*.12,h*.33,.0),(e*.5,h*.7,.1),(e,h,.15)]; g.tube(P,.17,7,rad=[1.4,.95,.8,.75],col='#a8845a',lay=BARK,us=1.1,smooth=3,cap=False); T=A(P[-1])
    for i in range(10):
        a=2*pi*i/10+q.uniform(-.15,.15); d=A([cos(a),0,sin(a)]); L=q.uniform(1.75,2.15); up=.55 if i%2 else .15; c=hx(['#6fa544','#8abb52','#5f9440'][i%3]); g.card(T+[0,.05,0],A([-sin(a),0,cos(a)])*1.0,d*L+A([0,up*L*.6,0]),12,c,n=nrm(d*.4+A([0,1,0])),wind=.6,w0=.02,bend=.62*L)
    for i in range(4): a=1.6*i; g.sph(.13,T+[cos(a)*.17,-.12,sin(a)*.17],n=6,col='#7a5230',lay=BARK)
    return g
def cali(seed=0,r=.75,pal='mese',kart=20,cicek=None):
    g=G(); q=np.random.default_rng(seed); P=YES[pal]; B=[(0,r*.42,0,r*.85,r*.6,r*.85),(r*.55,r*.32,r*.2,r*.55,r*.42,r*.55),(-r*.45,r*.34,-r*.3,r*.6,r*.45,r*.6)]
    for b in B[:2]: ic(g,b[:3],A(b[3:])*.8,hx(P[0])*.62,seed)
    g.canopy(B,kart,r*1.05,[0,1,2],P,seed+2,.4,.85,flatb=.25,dark=.5)
    if cicek:
        for i in range(9):
            d=nrm(q.normal(size=3)); d[1]=abs(d[1]); b=B[i%3]; p=A(b[:3])+d*A(b[3:])*1.05; t=nrm(np.cross(d,[.3,1,.2])); u=np.cross(t,d); g.card(p-u*.13,t*.27,u*.27,[4,6,10][seed%3],cicek,n=d,wind=.4)
    return g
def ot(tip,seed=0,h=.5,col='#ffffff',n=2,w=None):
    g=G(); g.tuft((0,-.02,0),h,w or h*1.1,{'fern':3,'lupin':8,'lavanta':9,'lale':7,'saz':13}[tip],col,n,.5,seed=seed); return g
def mantar(seed=0,h=.55,col='#4fd8e8',k=3):
    g=G(); q=np.random.default_rng(seed)
    for i in range(k):
        s=(1,.62,.45,.36)[i]*h; a=2.2*i+seed; p=(cos(a)*.34*(i>0)*h*2,0,sin(a)*.34*(i>0)*h*2)
        with g.at(p,(q.uniform(-8,8),0,q.uniform(-8,8)),s): g.lathe([(.15,-.1),(.11,.35),(.1,.72)],n=7,col='#f1e7d6',lay=NEUT,em=.12); g.lathe([(.08,.66),(.5,.6),(.53,.68),(.42,.92),(.2,1.06),(0,1.1)],n=10,cols=['#ffffff',col,col,col,col,col],lay=NEUT,em=.75)
        for j in range(3 if i==0 else 0): b=2.1*j+i; g.sph(.055*s/.5,(p[0]+cos(b)*.27*s,.955*s,p[2]+sin(b)*.27*s),sc=(1,.6,1),n=5,col='#fffbe8',lay=NEUT,em=.4)
    g.light((0,h*.6,0),.34,2.4,col); return g
def nilufer(seed=0):
    g=G(); q=np.random.default_rng(seed)
    for i in range(4): a=1.7*i; r=q.uniform(.2,.34); g.lathe([(0,.0),(r,.008)],(cos(a)*.42*(i>0),.02,sin(a)*.42*(i>0)),n=9,a0=.3+i,a1=.3+i+5.7,col=['#5f9c4a','#79b154'][i%2],lay=MOSS)
    g.card((0,.0,-.08),(.26,0,0),(0,.2,.12),5,'#ffd3e2',n=(0,1,.2)); g.card((.08,.0,0),(0,0,.26),(-.05,.2,0),5,'#ffd3e2',n=(0,1,.2)); return g
def cicektarh(seed=0,cols=('#ff8fa8','#ffd35e','#ffffff'),r=.5,n=7):
    g=G(); q=np.random.default_rng(seed)
    for i in range(n): a=q.random()*6.3; d=math.sqrt(q.random())*r; c=cols[q.integers(len(cols))]; s=q.uniform(.3,.42); g.tuft((cos(a)*d,-.02,sin(a)*d),s,s*1.0,int(q.choice([7,8,9])),c,1,.45,seed=seed*31+i)
    return g
