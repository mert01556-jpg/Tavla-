# Eşya simgeleri: toplanan ürünler ve gereçler (çevrimdışı atlasa çizilir)
from mk import *
from kur import fin
from hero import W1,W2,W3
def S(g): return fin(g,.4,.6,dist=.3,ao=.5,rays=24)
def lf(g,p,a,L,w,col='#5aa044',el=.5,cell=11): 
    d=A([cos(a)*cos(el),sin(el),sin(a)*cos(el)]); s=A([-sin(a),0,cos(a)]); g.card(A(p),s*w,d*L,cell,col,n=A([0,1,.4]),wind=0,bend=.15)
def grp(f,ps):
    g=G(); 
    for i,p in enumerate(ps):
        with g.at(p[:3],(p[3] if len(p)>3 else 0,i*70,p[4] if len(p)>4 else 0),p[5] if len(p)>5 else 1): f(g,i)
    return S(g)
T3=[(-.17,0,.06),(.17,0,.08),(.0,0,-.18,0,0,1.05)]
def domates(g,i): g.sph(.17,(0,.145,0),(1.08,.86,1.08),n=16,col='#ec3a2a',rough=.28); [g.tube([(0,.285,0),(.09*cos(a),.30,.09*sin(a))],.014,n=4,rad=[1,.2],col='#4f9a3a') for a in np.linspace(0,5,5)]; g.tube([(0,.27,0),(.01,.34,0)],.014,n=5,col='#4f9a3a')
def biber(g,i): c=['#e02a26','#f0a01e','#58a83a'][i]; g.lathe([(0,0),(.06,.02),(.12,.16),(.125,.27),(.07,.33),(0,.31)],n=14,col=c,rough=.25); g.tube([(0,.30,0),(.02,.42,0)],.022,n=5,col='#4f9a3a')
def patlican(g,i): g.lathe([(0,0),(.09,.02),(.135,.14),(.10,.32),(.065,.44),(0,.46)],n=16,col='#54247a',rough=.18); g.lathe([(.095,.38),(.06,.47),(0,.49)],n=8,col='#5f9a44'); g.tube([(0,.47,0),(.03,.56,0)],.02,n=5,col='#5f9a44')
def salatalik(g,i): g.lathe([(0,0),(.05,.02),(.07,.14),(.068,.36),(.045,.48),(0,.50)],n=12,cols=['#a8d070','#6ab04c','#3f8a3a','#3f8a3a','#357a34','#357a34'],rough=.4)
def misir(g,i): 
    for r in range(9): [g.sph(.024,((.092*(1-.055*max(0,r-4)**1.2))*cos(a+r*.3),.10+r*.046,(.092*(1-.055*max(0,r-4)**1.2))*sin(a+r*.3)),n=5,col='#ffcf3a',rough=.35) for a in np.linspace(0,2*pi,11,endpoint=False)]
    g.lathe([(0,.06),(.085,.08),(.08,.40),(.03,.52),(0,.53)],n=10,col='#e8b02a'); [lf(g,(.03*cos(a),.0,.03*sin(a)),a,.42,.22,'#7ab84a',1.15) for a in (.3,2.2,4.1)]
def bugday(g,i): g.tube([(0,0,0),(.0,.35,0)],.010,n=4,col='#dcae4a'); [g.sph(.03,(s*.026,.33+k*.045,0),(.8,1.5,.8),(0,0,-s*25),n=6,col='#f0be4c',rough=.6) for k in range(5) for s in(-1,1)]; g.sph(.028,(0,.58,0),(.8,1.6,.8),n=6,col='#f0be4c')
def cilek(g,i): g.lathe([(0,0),(.055,.03),(.115,.12),(.145,.21),(.12,.275),(.06,.305),(0,.305)],n=18,col='#ee2838',rough=.25); [g.sph(.011,(.118*cos(k*2.4)*(.45+.13*(k%5)),.05+.045*(k%5),.118*sin(k*2.4)*(.45+.13*(k%5))),n=4,col='#ffe08a') for k in range(20)]; [lf(g,(0,.30,0),a,.17,.11,'#5fae44',.05) for a in np.linspace(0,5.2,6)]; g.tube([(0,.30,0),(.02,.38,0)],.012,n=5,col='#5fae44')
def _karpuz():
    g=G(); n=20; V=[];U=[];C=[];F=[];N=[]; m=12
    for i in range(m+1):
        for j in range(n+1): t=pi*i/m; a=2*pi*j/n; d=A([sin(t)*cos(a),-cos(t),sin(t)*sin(a)]); V.append(A([-.08,.24,-.06])+d*.25*A([1.1,.95,1])); N.append(d); U.append((j/n,i/m)); C.append(hx('#1f5a2c' if j%2 else '#6cb84e'))
    for i in range(m):
        for j in range(n): q=i*(n+1)+j; F.append((q,q+1,q+n+2,q+n+1))
    g.raw(V,N,U,F,A(C),NEUT,.25)
    with g.at((.22,.0,.24),(0,-20,0)): P=[(.26*cos(t),.26*sin(t)) for t in np.linspace(pi,2*pi,13)]; g.poly([(x,-y) for x,y in P][::-1],.07,(0,0,0),(90,0,0),bv=.004,col='#2f7a34'); P=[(.225*cos(t),.225*sin(t)) for t in np.linspace(pi,2*pi,13)]; g.poly([(x,-y+.012) for x,y in P][::-1],.085,(0,.0,-.0075),(90,0,0),bv=.004,col='#f0404a'); [g.sph(.014,(x,y,.082),(.8,1.4,.5),n=5,col='#2a1a1a') for x,y in((-.12,.10),(-.05,.15),(.04,.12),(.11,.09),(0,.06))]
    return S(g)
def _balkabagi():
    g=G(); [g.sph(.15,(cos(a)*.13,.17,sin(a)*.13),(1,1.12,1),n=10,col=['#ee7a18','#f98f2c'][k%2],rough=.4) for k,a in enumerate(np.linspace(0,2*pi,10,endpoint=False))]; g.tube([(0,.28,0),(.01,.40,.0),(.05,.46,.02)],.035,n=6,rad=[1.3,.9,.8],smooth=2,col='#6a8a3a'); lf(g,(.02,.34,.02),.6,.22,.2); return S(g)
def _aycicek():
    g=G(); n=nrm(A([.1,.55,1])); r=nrm(np.cross(A([0,1,0]),n)); u=np.cross(n,r); t=A([0,.36,.05]); q=.72; g.tube([(0,0,-.05),(0,.36,0)],.022,n=6,col='#5a8a3c'); g.card(t-u*q/2,r*q,u*q,5,'#ffc42e',n=n,wind=0); g.lathe([(0,.055),(.10,.045),(.155,0)],t+n*.01,(61,5,0),n=16,col='#5a3420',lay=SOIL); lf(g,(0,.12,0),.2,.25,.17); lf(g,(0,.14,0),2.9,.25,.17); return S(g)
def havuc(g,i): 
    with g.at((0,.02,0),(0,0,0)): g.lathe([(0,0),(.03,.06),(.085,.30),(.07,.36),(0,.37)],n=12,col='#ff8420',rough=.4); g.tuft((0,.35,0),.26,.22,3,'#5fb04a',n=3,seed=i,wind=0)
def patates(g,i): g.sph(.15,(0,.11,0),(1.3,.8,1),n=12,col='#d9a862',lay=PLAS,rough=.8); [g.sph(.012,(.1*cos(k*2),.16+.02*(k%2),.1*sin(k*2)),(1,.4,1),n=5,col='#9a7038') for k in range(4)]
def sogan(g,i): g.lathe([(0,0),(.06,.0),(.155,.11),(.11,.22),(.03,.30),(.02,.38),(0,.38)],n=18,col=['#d08a4a','#a83a62','#d08a4a'][i],rough=.3)
def _marul(cs,ball=None):
    g=G(); 
    if ball: g.sph(.22,(0,.20,0),(1,.92,1),n=14,col=ball,rough=.5)
    for k in range(16): a=k*2.399; q=1-k/16; lf(g,(.05*cos(a),.03,.05*sin(a)),a,.36+.06*q,.34,cs[k%3],1.3-.75*q)
    return S(g)
def _uzum():
    g=G()
    for k in range(6): m=max(1,6-k); [g.sph(.062,(.085*(m-1)*.42*cos(a+k),.42-.065*k,.085*(m-1)*.42*sin(a+k)),n=8,col=['#6a2f8e','#8444ac','#552474'][(j+k)%3],rough=.18) for j,a in enumerate(np.linspace(0,2*pi,m if m>1 else 1,endpoint=False))]
    g.tube([(0,.42,0),(.02,.56,0)],.016,n=5,col='#7a5a3c'); lf(g,(0,.47,0),.5,.28,.26); lf(g,(0,.47,0),2.8,.26,.24); return S(g)
def _pamuk():
    g=G(); g.tube([(0,0,0),(.02,.25,0)],.014,n=5,col='#7a5a44'); [g.sph(.12,(.10*cos(a),.34+.05*(k%2),.10*sin(a)),n=10,col='#fffaf2',lay=FAB,rough=1) for k,a in enumerate((0,1.6,3.1,4.7))]; [lf(g,(0,.24,0),a,.24,.10,'#9a7a4a',.2) for a in(.3,1.8,3.3,4.9)]; return S(g)
def _cay():
    g=G(); [lf(g,(0,.05,0),a,.42,.20,c,e,2) for a,c,e in((.3,'#4a9a48',.7),(2.7,'#4a9a48',.7),(1.5,'#8fd05a',1.25),(4.6,'#6cb84e',.9))]; lf(g,(0,.1,.02),1.5,.36,.12,'#c0ec70',1.4); return S(g)
def yuv(col,h=.0,hl=None):
    def f(g,i): g.sph(.165,(0,.155,0),(1,.95,1),n=16,col=col if i!=1 or not hl else hl,rough=.3); g.tube([(0,.29,0),(.015,.36,0)],.012,n=5,col='#6a4a34'); lf(g,(.0,.32,0),i*2+.4,.15,.09)
    return f
def zeytin(g,i): g.sph(.10,(0,.10,0),(1,1.3,1),n=12,col=['#6a8a3a','#3a2a44','#7a9a44'][i],rough=.2)
def odun(g,i): g.cyl(.11,.62,(-.31,.11,0),(0,0,-90),n=12,col='#7a5640',lay=BARK,us=1.2); [g.cyl(.095,.012,(s*.312,.11,0),(0,0,-90),n=12,col='#e0b884') for s in(-1,1)]
def tas(g,i): g.rock(.2,(0,.12,0),(1.1,.85,1),seed=i+3,col='#a39e98')
def kil(g,i): g.sph(.17,(0,.11,0),(1.15,.75,1),n=10,col='#c98f66',lay=PLAS,rough=.9)
def _kum():
    g=G(); g.lathe([(.27,0),(.25,.08),(.10,.24),(0,.27)],n=20,col='#f0d49a',lay=PLAS,rough=1); g.lathe([(.29,.0),(.28,.03)],n=20,col='#dcb878'); return S(g)
def ore(c,rc='#8d827c',em=0): 
    def f(g,i): g.rock(.19,(0,.12,0),(1.1,.9,1),seed=i+9,col=rc); [g.rock(.06,(.15*cos(a),.16+.05*(k%2),.15*sin(a)),seed=k+i,col=c,lay=NEUT,rough=.3,em=em) for k,a in enumerate((.2,1.5,2.8,4.1,5.3))]
    return f
def _komur(): g=G(); [g.rock(r,(x,y,z),seed=i+2,col='#2a2a34',lay=NEUT,rough=.42) for i,(x,y,z,r) in enumerate(((0,.13,0,.2),(.24,.09,.1,.14),(-.22,.09,.12,.15),(.05,.08,.26,.12),(.02,.3,-.02,.12)))]; return S(g)
def _kristal(): g=G(); [g.lathe([(r*.7,0),(r,h*.7),(0,h)],(x,0,z),t,n=6,crease=5,col=c,em=.35,rough=.12) for x,z,h,r,c,t in((0,0,.6,.10,'#6fdcf5',(0,10,4)),(.17,.05,.42,.08,'#c79bff',(5,20,-18)),(-.17,.06,.46,.08,'#ff8fc4',(5,0,18)),(.05,.2,.28,.06,'#8fe6fb',(18,0,-4)))]; g.rock(.2,(0,.02,0),(1.3,.5,1.1),seed=3,col='#7a7696'); return S(g)
def _lif(): g=G(); [g.tube([(-.05+.03*i,0,.02*(i%3)),(-.02+.012*i,.25,0),(-.14+.07*i,.56,.03*(i%2))],.014,n=4,smooth=2,col=['#a8c05e','#8fae52','#c0d070'][i%3]) for i in range(6)]; g.torus(.055,.02,(0,.24,0),n=12,m=5,col='#c98a4a',lay=FAB); return S(g)
def _cicek():
    g=G(); [ (g.tube([(0,0,0),(x*.5,.2,z*.5),(x,.42+h,z)],.010,n=4,col='#5a9a40'), g.card(A([x,.42+h,z])-A([q/2,q/2*.8,0]),(q,0,0),(0,q*.8,-q*.5),c,k,n=(0,.7,1),wind=0)) for x,z,h,q,c,k in((-.14,.04,.0,.22,5,'#ff9fc4'),(.13,.05,.02,.22,5,'#ffffff'),(0,-.02,.10,.24,4,'#ff6f8f'),(.02,.12,-.06,.2,5,'#ffd46a'),(-.06,-.1,.05,.2,10,'#c79bff'))]; g.torus(.05,.022,(0,.16,0),n=12,m=5,col='#ff8fc4',lay=FAB); [lf(g,(0,.1,0),a,.2,.1) for a in(0,2,4)]; return S(g)
def _kabuk():
    from kur import kabuk; return kabuk()
def _mantar():
    from kur import mantarlik; return mantarlik()
def _bogurtlen():
    g=G(); [[g.sph(.036,(x+.055*sin(t)*cos(a+t),.10+.075*cos(t)+y,z+.055*sin(t)*sin(a+t)),n=6,col=c,rough=.2) for t in(.1,.9,1.7,2.5) for a in np.linspace(0,5.2,1 if t<.2 else 6)] for x,y,z,c in((-.13,0,.08,'#5a2a7a'),(.13,0,.10,'#c8304a'),(0,.0,-.12,'#4a2068'),(.0,.13,.02,'#7a3a9a'))]; lf(g,(0,.2,-.05),.8,.24,.2); lf(g,(0,.2,-.05),2.5,.24,.2); return S(g)
def tugla(g,i): g.box((.40,.16,.20),(0,0,0),bv=.018,col='#c2583e',lay=PLAS,rough=.9)
def _cam(): g=G(); [g.box((.42,.46,.03),(x,.02,z),(-10,18,0),bv=.008,col=c,rough=.08,em=.12) for x,z,c in((-.06,-.08,'#9fdcf0'),(.10,.10,'#c8f0fb'))]; return S(g)
def kulce(g,i): g.box((.36,.13,.18),(0,0,0),bv=.02,col='#aebccc',rough=.28,taper=(.82,.72))
def _ip(): g=G(); [g.torus(.17-.01*(k%2),.028,(0,.05+k*.05,0),(4*(k%2),0,3),n=22,m=6,col='#dcb67c',lay=FAB) for k in range(5)]; g.tube([(.17,.05,.0),(.28,.02,.12),(.2,.015,.28)],.026,n=5,smooth=3,col='#dcb67c',lay=FAB); return S(g)
def _gubre(): g=G(); g.lathe([(0,0),(.20,.0),(.23,.12),(.20,.32),(.09,.40),(.12,.48),(0,.44)],n=16,col='#c9a878',lay=FAB); g.torus(.095,.018,(0,.40,0),n=14,m=5,col='#8a5a30'); g.sph(.075,(0,.2,.205),(1,1,.3),n=8,col='#6cbc3c'); lf(g,(0,.2,.24),1.2,.12,.08); lf(g,(0,.2,.24),2.2,.12,.08); g.lathe([(.12,0),(.06,.07),(0,.09)],(.27,0,.12),n=10,col='#5a3f2c',lay=SOIL); return S(g)
def _buket(): g=G(); g.lathe([(0,0),(.05,.0),(.19,.30),(.21,.36)],n=14,col='#ffd6e6',lay=FAB); [g.card(A([x,y,z])-A([q/2,q/2*.8,0]),(q,0,0),(0,q*.8,-q*.4),c,k,n=(0,.7,1),wind=0) for x,y,z,q,c,k in((-.13,.42,.06,.26,4,'#ff6f8f'),(.13,.42,.07,.26,4,'#ff9fc4'),(0,.52,0,.27,4,'#ff5f7f'),(0,.40,.16,.25,5,'#ffffff'),(-.18,.36,-.05,.2,10,'#c79bff'),(.18,.36,-.05,.2,10,'#ffd46a'))]; g.torus(.075,.022,(0,.14,0),n=14,m=5,col='#ff5f8f',lay=FAB); [lf(g,(0,.3,0),a,.26,.12) for a in(.3,1.6,2.9,4.2,5.4)]; return S(g)
def tohum(c):
    def f(): 
        g=G(); g.box((.36,.46,.07),(0,0,0),(-8,14,0),bv=.018,col='#f6ead2',lay=FAB); g.box((.36,.10,.075),(0,.40,0),(-8,14,0),bv=.014,col=c); g.sph(.095,(.0,.21,.05),(1,1,.35),n=12,col=c,rough=.4); lf(g,(0,.28,.07),1.1,.11,.07); lf(g,(0,.28,.07),2.1,.11,.07); return S(g)
    return f
def _fidan(): g=G(); g.lathe([(0,0),(.13,0),(.17,.18),(.18,.20),(.15,.20),(0,.17)],n=16,col='#c8704a',lay=PLAS); g.tube([(0,.15,0),(.01,.40,0)],.014,n=5,col='#7a5a40'); [lf(g,(0,.24+.05*k,0),k*2.4,.20,.12,'#5aa844',.7) for k in range(6)]; return S(g)
def _altin(): g=G(); [g.cyl(.17,.045,(x,y,z),(0,0,0),n=22,col='#ffc93a',rough=.22) for x,y,z in((-.06,0,.0),(-.04,.05,.01),(-.07,.10,0),(-.05,.15,.01))]; 
def _altin2(): g=G(); g.cyl(.24,.05,(0,.26,0),(78,0,0),n=28,col='#ffc93a',rough=.22); g.poly([(x*.12,y*.12) for x,y in heart_pts(24)],.02,(0,.25,.045),(78,0,0),bv=.008,col='#fff0a8',rough=.25); return S(g)
def _depo(): return None
P3=T3
ALL={f'e_{k}':v for k,v in dict(
 domates=lambda:grp(domates,T3),biber=lambda:grp(biber,[(-.17,0,.03,0,10),(.17,0,.05,0,-10),(0,0,.16)]),patlican=lambda:grp(patlican,[(-.12,.02,0,0,22),(.13,.02,.05,0,-18)]),salatalik=lambda:grp(salatalik,[(-.10,.02,0,0,28),(.10,.02,.05,0,-24),(0,.02,-.08)]),misir=lambda:grp(misir,[(-.11,0,0,0,14),(.12,0,.04,0,-14)]),bugday=lambda:grp(bugday,[(-.03,0,0,0,24),(.03,0,.03,0,-24),(0,0,0,0,0,1.05),(-.02,0,.05,0,12),(.02,0,.05,0,-12)]),cilek=lambda:grp(cilek,T3),
 karpuz=_karpuz,balkabagi=_balkabagi,aycicek=_aycicek,havuc=lambda:grp(havuc,[(-.12,0,0,0,18),(.12,0,.02,0,-18),(0,0,.08)]),patates=lambda:grp(patates,T3),sogan=lambda:grp(sogan,T3),marul=lambda:_marul(['#6cbc3c','#8ad04a','#b0e060']),lahana=lambda:_marul(['#5a9a6a','#7ab882','#9cd09a'],'#cfe8b8'),uzum=_uzum,pamuk=_pamuk,cay=_cay,
 elma=lambda:grp(yuv('#e03a34',hl='#d8c03a'),T3),portakal=lambda:grp(yuv('#ff9420'),T3),seftali=lambda:grp(yuv('#ffaa7a',hl='#ff8a6a'),T3),zeytin=lambda:grp(zeytin,T3),
 odun=lambda:_odun(),tas=lambda:grp(tas,T3),kil=lambda:grp(kil,T3),kum=_kum,komur=_komur,demir=lambda:grp(ore('#e08a48'),T3),kristal=_kristal,lif=_lif,cicek=_cicek,kabuk=_kabuk,mantar=_mantar,bogurtlen=_bogurtlen,
 tugla=lambda:_tug(tugla),cam=_cam,kulce=lambda:_tug(kulce),ip=_ip,gubre=_gubre,buket=_buket,fidan=_fidan,altin=_altin2).items()}
def _odun():
    g=G(); 
    for y,z in((0,.12),(0,-.12),(.19,0)):
        with g.at((0,y,z),(0,8*z,0)): odun(g,0)
    return S(g)
def _tug(f):
    g=G()
    for x,y,z,r in((-.02,0,.13,4),(.03,0,-.12,-5),(0,.165 if f is tugla else .14,0,12)):
        with g.at((x,y,z),(0,r,0)): f(g,0)
    return S(g)
