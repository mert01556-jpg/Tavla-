from mk import *
W1,W2,W3='#99623f','#85522f','#6a3f28'
def deck():
    g=G(); R=3.05; n=17; w=2*R/n
    for i in range(n): # dairesel güverte: x boyunca tahtalar
        z=-R+w*(i+.5); L=math.sqrt(max(0,R*R-z*z))
        if L<.35: continue
        x0=-L; r=np.random.default_rng(i+5); k=0; cuts=[-L]+sorted([c for c in r.uniform(-L*.7,L*.7,2 if L>1.6 else 0)])+[L]
        for a,b in zip(cuts[:-1],cuts[1:]):
            if b-a<.12: continue
            c=hx(W1)*(1+r.uniform(-.13,.13)); g.box((b-a-.016,.07,w-.018),((a+b)/2,.10,z),bv=.012,col=np.clip(c,0,1),lay=PLANK if 0 else WOOD,rough=.62,us=.8)
    g.lathe([(R-.12,.02),(R+.05,.02),(R+.05,.155),(R-.02,.165),(R-.03,.10)],n=56,col='#6d452c',lay=WOOD,rough=.7,us=.7); g.lathe([(R-.2,.0),(R-.05,.0),(R-.05,.05)],n=40,col='#5a3a28',rough=.9)
    g.meta.update(r=R,flat=1); return g.done(dist=.4,aomin=.35)
def swing(): # genişlik 1.72
    """orijin: oturma yüzeyi ortası. Halatlar yukarı 'anch' noktalarına kodda uzatılır (0..1 birim)"""
    g=G()
    for i in range(4): g.box((2.05,.05,.135),(0,-.055,-.225+i*.15),bv=.014,col=W1,lay=WOOD,us=.8,jit=.1)
    for x in(-.98,.98): g.box((.07,.07,.68),(x,-.11,0),bv=.014,col=W2,lay=WOOD); g.box((.07,.42,.07),(x,-.05,.27),bv=.014,col=W2,lay=WOOD); g.box((.07,.72,.07),(x,-.05,-.29),(-6,0,0),bv=.014,col=W2,lay=WOOD); g.box((.09,.045,.70),(x,.32,-.01),bv=.016,col=W1,lay=WOOD)
    g.box((2.03,.075,.05),(0,.58,-.34),(-6,0,0),bv=.018,col=W2,lay=WOOD); g.box((2.03,.06,.04),(0,.12,-.295),(-6,0,0),bv=.014,col=W2,lay=WOOD)
    for i in range(9): g.box((.10,.42,.028),(-.80+i*.2,.17,-.305),(-6,0,0),bv=.01,col=W1,lay=WOOD,jit=.08)
    g.box((.94,.10,.54),(-.475,.0,.02),bv=.045,col='#efe6dc',lay=FAB,rough=.95,us=2); g.box((.94,.10,.54),(.475,.0,.02),bv=.045,col='#efe6dc',lay=FAB,rough=.95,us=2)
    for x,c,a in((-.72,'#d9a9a4',12),(.72,'#e8c0b4',-10)): g.box((.42,.40,.14),(x,.10,-.16),(-20,a,a*.4),bv=.068,col=c,lay=FAB,rough=.95,us=2.2)
    for x in(-.98,.98):
        for z in(-.29,.27): g.torus(.045,.012,(x,.36 if z>0 else .60,z),(0,0,90),n=12,m=5,col='#6a5a4a',rough=.4)
    g.seat((-.31,.10,.02),h=.3); g.seat((.31,.10,.02),h=.3); g.meta.update(r=1.0); [(g.tube([(q*.99,.56,-.16),(q*1.12,1.55,-.05),(q*1.385,3.20,0)],.020,n=6,smooth=3,col='#c9ad82',lay=FAB,us=3),g.tube([(q*.99,.40,.20),(q*1.12,1.55,-.05)],.016,n=6,col='#c9ad82',lay=FAB,us=3),g.sph(.045,(q*1.12,1.55,-.05),n=8,col='#b89a6c',lay=FAB)) for q in(-1,1)]
    for q in(-1,1):
        for i in range(9): t=i/8; p=(q*(1.13+.25*t),1.65+1.5*t,-.045+.04*t); g.card(p,(.20,0,.05*(-1)**i),(.04*(-1)**i,.20,.03),2,['#2f5f34','#437a3c'][i%2],n=(0,.4,1),wind=.12)
    return g.done(ground=False,dist=.45,aomin=.35)
def ring(g,rx,rz,seed=0,h=.20,w=.30,a0=0,a1=2*pi,col='#918d8c'):
    r=np.random.default_rng(seed); a=a0; i=0
    while a<a1-.02:
        R=math.hypot(rx*sin(a),rz*cos(a)); d=r.uniform(.8,1.25)*w/max(R,.1); d=min(d,a1-a); m=a+d/2; x,z=rx*cos(m),rz*sin(m); t=math.degrees(math.atan2(-rz*cos(m),-rx*sin(m)))
        g.rock(.5,(x,h*.40,z),(d*R*1.10,h*r.uniform(.95,1.3),w*.74),seed=seed*31+i,rr=(r.uniform(-7,7),t,r.uniform(-7,7)),amp=.16,col=hx(col)*r.uniform(.82,1.12),n=2,us=.9,flat=None); a+=d; i+=1
def soil(g,rx,rz,h=.10): g.lathe([(0,h+.05),(.6,h+.03),(1.0,h*.5)],n=26,sc=(rx,1,rz),col='#5a4232',lay=SOIL,rough=.98)
def rose3d(g,p,r,col,up=(0,1,0),seed=0,em=0):
    """katmanlı taç yapraklı gerçek geometri gül"""
    rg=np.random.default_rng(seed); u=nrm(A(up,float)); a=nrm(np.cross(u,A([.3,.1,1.]))); b=np.cross(u,a); p=A(p,float); c=hx(col); V=[];N=[];U=[];F=[];C=[]
    for ring_,(rr,n,z,til) in enumerate(((1.0,5,0,.10),(.80,5,.10,.42),(.58,4,.20,.70),(.36,3,.30,.85))):
        for k in range(n):
            a0=2*pi*(k+ring_*.47)/n+rg.uniform(-.1,.1); w=2*pi/n*1.35; i0=len(V)
            for i in range(3):
                for j in range(4):
                    t=i/2; q=j/3*2-1; R=rr*(.22+.78*t)*(1-.22*abs(q)**3*t); an=a0+q*w*.5*(.72+.28*t); h=z+til*t*t+(-.14*(t>.9)*(ring_<2))+.10
                    d=a*cos(an)+b*sin(an); V.append(p+(d*R+u*h)*r); N.append(nrm(d*(.35+.4*t*(1 if ring_<2 else -.3))+u*.9)); U.append((.1*i,.1*j)); C.append(c*(.60+.42*t)*(1.0-.03*ring_)*(1,.97+.03*t,.93+.07*t))
            for i in range(2):
                for j in range(3): F.append((i0+i*4+j,i0+i*4+j+1,i0+i*4+5+j,i0+i*4+4+j))
    s=g.raw(V,N,U,F,A(C),NEUT,.62,wind=.25,em=em,ao=1); g.sph(r*.17,p+u*r*.42,n=6,col=np.clip(c*.82,0,1),wind=.25)
def rosebed(col='#fbe3b4',leaf=('#1f4a2a','#336b35','#4d8a40'),glow=.10,rx=1.5,rz=1.12,seed=1,n=17):
    g=G(); ring(g,rx,rz,seed); soil(g,rx*.93,rz*.93); rg=np.random.default_rng(seed); bl=[]
    for i in range(9): a=i*2.399; q=math.sqrt((i+.4)/9)*.72; bl.append((rx*q*cos(a),.34+.20*(1-q),rz*q*sin(a),.46,.36,.42))
    g.canopy(bl,210,.50,[0,2,1],leaf,seed,wind=.22,shell=.6,flatb=.35,dark=.32)
    pts=[]; t=0
    while len(pts)<n and t<900:
        t+=1; a=rg.uniform(0,2*pi); q=math.sqrt(rg.random())*.88; x,z=rx*q*cos(a),rz*q*sin(a); r=rg.uniform(.125,.20)*(1 if len(pts)<n*.7 else .62)
        if any(math.hypot(x-u,z-v)<(r+w)*1.12 for u,v,w in pts): continue
        pts.append((x,z,r)); h=.40+.38*(1-q*q)+rg.uniform(-.02,.08); rose3d(g,(x,h,z),r,np.clip(hx(col)*(1,rg.uniform(.93,1.03),rg.uniform(.85,1.05)),0,1),(x*.45,1,z*.45+.35),seed*50+len(pts),em=glow)
    g.meta.update(r=max(rx,rz)*.95,bx=[rx,rz]); 
    if glow: g.light((0,.6,0),.5,1.4,'#ffd9a0',2)
    return g.done(dist=.5,aomin=.3)
def mixbed(seed=2,rx=1.5,rz=1.12,lup='#8a5fd0',hosta=True):
    g=G(); ring(g,rx,rz,seed); soil(g,rx*.93,rz*.93); rg=np.random.default_rng(seed)
    put=lambda qx,qz:(rx*qx,.12,rz*qz)
    for i,(x,z,h) in enumerate(((-.62,-.42,1.35),(-.36,-.62,1.5),(-.80,-.10,1.15),(-.12,-.70,1.25),(-.55,-.72,1.2))): g.tuft(put(x,z),h,h*.86,8,[lup,'#a86fd8','#7a52c8','#c07ae0'][i%4],n=3,seed=seed+i,wind=.5)
    for i in range(9): a=rg.uniform(0,6.28); g.tuft(put(.42+.40*cos(a)*rg.random()**.5,-.32+.34*sin(a)*rg.random()**.5),rg.uniform(.55,.72),rg.uniform(.5,.62),7,['#ff7f9a','#ff9f7a','#f56a86'][i%3],n=2,seed=seed*9+i,wind=.4)
    bl=[(rx*x,.24,rz*z,.36,.22,.32) for x,z in((.05,.05),(.42,.25),(.68,.12),(.15,.50),(-.2,.25),(.50,.55),(.75,-.2),(-.05,-.35))]; g.canopy(bl,120,.36,[2,2,0],['#23502c','#3b7438','#6b9c45'],seed+3,wind=.2,shell=.55,flatb=.3,dark=.35)
    cs=['#b79cf0','#e3b2f2','#ffd36a','#ff9a6a','#f5f0ff','#ff7f8f','#9a86ea']
    for i in range(46):
        b=bl[rg.integers(len(bl))]; a=rg.uniform(0,6.28); q=math.sqrt(rg.random()); p=A([b[0]+cos(a)*q*b[3],b[1]+b[4]*math.sqrt(max(0,1-q*q))+.03,b[2]+sin(a)*q*b[5]]); no=nrm(A([cos(a)*q*.5,1,sin(a)*q*.5+.35])); t=nrm(np.cross(no,A([rg.normal(),.2,rg.normal()]))); u=np.cross(t,no); s=rg.uniform(.15,.25); ty=[5,6,6,5][i%4]; g.card(p-u*s/2+no*.03,t*s,u*s,ty,cs[int((b[0]*3+b[2]*5+i*.13)%len(cs))],n=no,wind=.25)
    if hosta:
        c=A(put(-.52,.38)); 
        for k in range(17):
            a=k*2.399; L=rg.uniform(.48,.70)*(1-.012*k); el=.35+.045*k; d=A([cos(a)*cos(el),sin(el),sin(a)*cos(el)]); sd=nrm(np.cross(d,A([0,1,0]))); no=np.cross(sd,d); no=no if no[1]>0 else -no; g.card(c+d*.05,sd*L*.62,d*L,11,['#2f7a4a','#3f9058','#59a866'][k%3],n=no+A([0,.4,0]),wind=.25,w0=.02,bend=.16,ao=.6+.4*min(1,k/8))
        for k,(x,y,z) in enumerate(((-.05,.62,.12),(.22,.50,.22),(-.26,.46,.20))): p=c+A([x,y,z]); g.tube([c,p],.008,n=4,col='#4f9a6a',wind=.3); rose3d(g,p,.085,'#8fd8ff',(x,1,z+.5),k,em=.8); g.light(p,.55,.75,'#7fd4ff',2)
    g.meta.update(r=max(rx,rz)*.95,bx=[rx,rz]); return g.done(dist=.5,aomin=.3)
def lantern(k=1.0,col='#4a3a30'):
    g=G()
    with g.at(k=k):
        g.box((.34,.045,.34),bv=.012,col=col,rough=.45); g.box((.28,.03,.28),(0,.045,0),bv=.01,col=col,rough=.45)
        for x in(-.125,.125):
            for z in(-.125,.125): g.box((.026,.42,.026),(x,.075,z),bv=.006,col=col,rough=.45)
        for y in(.20,.36):
            for a in range(4): g.box((.25,.012,.012),(.125*sin(a*pi/2),y,.125*cos(a*pi/2)),(0,a*90,0),bv=.003,col=col,rough=.45) if y>.3 else None
        g.box((.24,.40,.24),(0,.08,0),bv=.01,col='#ffd290',em=.30,rough=.2); g.cyl(.055,.17,(0,.10,0),n=10,col='#fff2d6',em=.7); g.sph(.032,(0,.315,0),(1,1.7,1),n=8,col='#fff6cf',em=1)
        g.box((.36,.035,.36),(0,.49,0),bv=.01,col=col,rough=.45); g.box((.30,.13,.30),(0,.525,0),bv=.012,col=col,rough=.45,taper=(.38,.38)); g.cyl(.05,.05,(0,.65,0),n=10,col=col,rough=.45); g.torus(.075,.011,(0,.755,0),(90,0,0),n=16,m=5,col='#8a6a48',rough=.35); g.light((0,.30,0),1.7,1.15)
    g.meta.update(r=.2*k,h=.8*k); return g.done(dist=.3,aomin=.35)
def stepstone(seed=0,s=1.0):
    g=G(); r=np.random.default_rng(seed); n=26; P=[]
    ph=r.uniform(0,6,3)
    for i in range(n): a=2*pi*i/n; q=.50*(1+.07*sin(2*a+ph[0])+.05*sin(3*a+ph[1])+.03*sin(5*a+ph[2])); P.append((q*cos(a)*1.18*s,q*sin(a)*.86*s))
    g.poly(P,.10,(0,-.03,0),bv=.035,col=hx('#8f8681')*r.uniform(.94,1.05),lay=STONE,rough=.9)
    for i in range(7): a=r.uniform(0,6.28); g.tuft((.56*s*1.15*cos(a),0,.56*s*.85*sin(a)),r.uniform(.12,.2),.2,13,'#5a8a3c',n=2,seed=i,wind=.3)
    g.meta.update(r=.5,flat=1); return g.done(dist=.25,aomin=.5)
def observatory():
    g=G(); R=1.18
    g.cyl(R+.55,.16,n=36,bv=.03,col='#a98a70',lay=PLANK,rough=.8); g.cyl(R+.08,.12,(0,.14,0),n=36,col='#9a948e',lay=STONE)
    g.lathe([(R,.24),(R,1.72),(R+.07,1.76),(R+.07,1.90),(R,1.92)],n=40,col='#e9dccb',lay=PLAS,rough=.9,us=.8)
    for a in np.linspace(0,2*pi,14,endpoint=False): g.box((.10,.10,.09),(R*1.03*cos(a),1.60,R*1.03*sin(a)),(0,90-math.degrees(a),0),bv=.012,col='#d8c8b4',lay=PLAS)
    # kubbe: dilimli metal, yarık öne-sağa bakar
    n=48; sl=math.radians(62); hw=.20; c0,c1=hx('#aebcd2'),hx('#8fa2c0')
    for i in range(16):
        a0=2*pi*i/16; a1=2*pi*(i+1)/16; am=(a0+a1)/2; d=abs((am-sl+pi)%(2*pi)-pi)
        if d<hw*.95: continue
        g.lathe([(R*1.03*cos(t),1.92+R*1.0*sin(t)) for t in np.linspace(0,pi/2,9)],n=3,a0=a0,a1=a1,col=c0 if i%2 else c1,rough=.32,crease=70)
        g.tube([(R*1.045*cos(t)*cos(a0),1.92+R*1.015*sin(t),R*1.045*cos(t)*sin(a0)) for t in np.linspace(0,pi/2,9)],.014,n=4,col='#dfe6f2',rough=.3)
    g.lathe([(R*.95*cos(t),1.92+R*.93*sin(t)) for t in np.linspace(0,pi/2,7)],n=6,a0=sl-.32,a1=sl+.32,col='#141a30',rough=.9)
    g.torus(R*1.05,.035,(0,1.93,0),n=40,m=6,col='#d9b46a',rough=.35); g.sph(.07,(0,1.92+R*1.03,0),n=10,col='#d9b46a',rough=.3)
    e=math.radians(38); d=A([cos(sl)*cos(e),sin(e),sin(sl)*cos(e)]); Rm=np.stack([nrm(np.cross(d,A([0,1,0]))),d,np.cross(nrm(np.cross(d,A([0,1,0]))),d)],1)
    with g.at((0,2.02,0),Rm): g.cyl(.19,1.5,(0,.35,0),n=18,col='#e8ecf4',rough=.3); g.cyl(.235,.34,(0,1.68,0),n=18,col='#7f92b4',rough=.3); g.torus(.235,.022,(0,2.02,0),n=18,m=6,col='#d9b46a',rough=.3); g.torus(.20,.02,(0,1.0,0),n=18,m=6,col='#d9b46a',rough=.3); g.lathe([(0,2.00),(.21,2.005)],n=16,col='#2a4a80',rough=.05,em=.12)
    # kapı ve pencereler
    def onwall(a,f):
        with g.at((R*cos(a),0,R*sin(a)),(0,90-math.degrees(a),0)): f()
    def door():
        P=[(-.27,.24),(.27,.24),(.27,.92)]+[(.27*cos(t),.92+.27*sin(t)) for t in np.linspace(0,pi,9)[1:-1]]+[(-.27,.92)]
        for q,c,w in((1.22,'#cbb79c',.05),(1.0,'#8a5634',.075)): g.poly([(x*q,-(y-.24)*(1+(q-1)*.6)) for x,y in P],w,(0,.24,-.02),(90,0,0),bv=.012,col=c,lay=WOOD if q==1 else PLAS)
        for x in(-.09,.09): g.box((.012,.85,.012),(x,.26,.055),bv=.002,col='#5f3a22')
        g.sph(.025,(.17,.66,.07),n=8,col='#d9b46a',rough=.3); g.box((.8,.08,.42),(0,.12,.18),bv=.02,col='#9a948e',lay=STONE)
    def win(): 
        P=[(-.15,0),(.15,0),(.15,.24)]+[(.15*cos(t),.24+.15*sin(t)) for t in np.linspace(0,pi,9)[1:-1]]+[(-.15,.24)]
        g.poly([(x*1.28,-(y*1.14-.03)) for x,y in P],.05,(0,.90,-.02),(90,0,0),bv=.012,col='#cbb79c',lay=PLAS); g.poly([(x,-y) for x,y in P],.045,(0,.90,-.005),(90,0,0),bv=.004,col='#ffc873',em=.85); g.box((.018,.38,.02),(0,.90,.045),bv=.002,col='#6a4a34'); g.box((.29,.018,.02),(0,1.12,.045),bv=.002,col='#6a4a34'); g.light((0,1.08,.12),.9,.9); g.box((.42,.05,.12),(0,.84,.04),bv=.012,col='#d8c8b4',lay=PLAS)
    onwall(math.radians(48),door); onwall(math.radians(100),win); onwall(math.radians(-8),win); onwall(math.radians(170),win); onwall(math.radians(265),win)
    for a in np.linspace(math.radians(75),math.radians(383),17): # korkuluk
        x,z=(R+.47)*cos(a),(R+.47)*sin(a); g.box((.05,.36,.05),(x,.15,z),(0,-math.degrees(a),0),bv=.01,col='#8a5a3a',lay=WOOD)
    g.lathe([(R+.44,.50),(R+.50,.50),(R+.50,.54),(R+.44,.54),(R+.44,.50)],n=34,a0=math.radians(75),a1=math.radians(383),col='#a87248',lay=WOOD)
    g.meta.update(r=R+.55,h=3.1); return g.done(dist=.7,aomin=.35)
def telescope():
    g=G()
    for k in range(3): a=2*pi*k/3+.5; g.tube([(0,1.0,0),(.42*cos(a),0,.42*sin(a))],.026,n=6,col='#8a5a3a',lay=WOOD); g.sph(.035,(.42*cos(a),.01,.42*sin(a)),n=6,col='#333')
    g.torus(.22,.012,(0,.48,0),n=16,m=5,col='#c9a35a',rough=.35); g.cyl(.07,.16,(0,.95,0),n=12,col='#3a4058',rough=.4)
    with g.at((0,1.18,0),(38,25,0)):
        with g.at(r=(90,0,0)): g.lathe([(0,-.55),(.045,-.55),(.045,-.42),(.065,-.40),(.065,-.12),(.085,-.10),(.085,.45),(.115,.48),(.115,.74),(.10,.74),(.10,.70),(0,.70)],n=18,col='#dfe4ee',rough=.28); [g.torus(r,.012,(0,y,0),n=18,m=5,col='#d2a85a',rough=.3) for r,y in((.088,-.08),(.088,.2),(.118,.5),(.118,.73),(.067,-.38))]
        g.tube([(.09,.10,-.2),(.09,.10,.2)],.02,n=8,col='#3a4058',rough=.4)
    g.meta.update(r=.45,h=1.7); return g.done(dist=.3,aomin=.4)
def cinema():
    g=G(); W,H=2.75,1.62; y0=.62
    for x in(-W/2-.07,W/2+.07):
        g.box((.10,H+y0+.22,.10),(x,0,0),bv=.015,col='#4a4048',rough=.5)
        g.tube([(x,1.75,0),(x*1.12,0,-1.0)],.03,n=6,col='#4a4048'); g.box((.4,.06,.5),(x,0,-.1),bv=.015,col='#5a4a48')
    for y in(y0-.09,y0+H+.01): g.box((W+.24,.09,.09),(0,y,0),bv=.015,col='#4a4048',rough=.5)
    g.box((W+.02,H+.02,.04),(0,y0-.01,-.02),bv=.005,col='#15151f',rough=.9)
    P=[(x,y0+H+.13,.05) for x in np.linspace(-W/2-.1,W/2+.1,13)]+[(s*(W/2+.13),y,.05) for s in(-1,1) for y in np.linspace(y0+.1,y0+H,6)]
    for p in P: g.sph(.038,p,n=6,col='#ffcf8a',em=1); g.light(p,.25,.34)
    g.box((3.3,.12,.9),(0,0,.15),bv=.02,col='#8f6244',lay=PLANK)
    for s in(-1,1): # hoparlör
        g.box((.30,.62,.28),(s*1.75,0,.35),bv=.03,col='#3a3440',rough=.6); [g.cyl(.10 if y<.3 else .06,.03,(s*1.75,y,.49),(90,0,0),n=14,col='#1c1a24',rough=.5) for y in(.20,.44)]
    g.meta.update(r=1.75,h=2.6,bx=[1.9,.95],scr=[W,H,y0]); return g.done(dist=.5,aomin=.4)
def lounger(col='#e9ddd0'):
    g=G()
    for x in(-.24,.24): g.tube([(x,.02,.42),(x,.62,-.34)],.022,n=6,col=W2,lay=WOOD); g.tube([(x,.02,-.40),(x,.38,.36)],.022,n=6,col=W2,lay=WOOD)
    for y,z in((.36,.35),(.62,-.34),(.05,.40),(.05,-.38)): g.tube([(-.26,y,z),(.26,y,z)],.018,n=6,col=W2,lay=WOOD)
    P=[(.36,.34),(.24,.18),(.20,.0),(.32,-.18),(.62,-.34)]; Q,_=spline([(0,y,z) for y,z in P],4); V=[];N=[];U=[];F=[]; T=np.gradient(Q,axis=0)
    for sd in(1,-1):
        i0=len(V)
        for i,p in enumerate(Q): n=nrm(A([0,-T[i][2],T[i][1]]))*sd; n=n if (n[1]>0)==(sd>0) else -n; [ (V.append(p+A([x,0,0])+n*.006),N.append(n),U.append((x*2,i*.13))) for x in(-.22,.22)]
        for i in range(len(Q)-1): F.append((i0+2*i,i0+2*i+1,i0+2*i+3,i0+2*i+2))
    g.raw(V,N,U,F,col,FAB,.95); g.seat((0,.24,.02),h=.22); g.meta.update(r=.45); return g.done(dist=.3,aomin=.4)
def planter():
    g=G(); g.lathe([(0,0),(.24,0),(.36,.34),(.40,.36),(.40,.44),(.35,.44),(.33,.38),(0,.38)],n=24,col='#b0a294',lay=PLAS,rough=.9); bl=[(0,.62,0,.42,.32,.42),(.18,.55,.12,.28,.2,.28),(-.2,.56,.05,.28,.2,.28)]; g.canopy(bl,90,.40,[0,1,2],['#1f4a30','#33693c','#5a8f46'],5,wind=.25,shell=.55,flatb=.45,dark=.35); rg=np.random.default_rng(4)
    for i in range(12): a=rg.uniform(0,6.28); q=rg.random()**.5; rose3d(g,(.40*q*cos(a),.66+.27*math.sqrt(1-q*q),.40*q*sin(a)),.09,['#a9b8f2','#c8d2fa','#8f9fe8'][i%3],(cos(a)*q,1,sin(a)*q+.3),i)
    g.meta.update(r=.42,h=1.0); return g.done(dist=.4,aomin=.3)
