from mk import *
RG=lambda s:np.random.default_rng(s)
G1,G2,G3='#2f6a34','#4a8a3c','#74ac48'
def fin(g,h,r=.45,**k): g.meta.update(r=r,h=h,**k); return g.done(dist=.3,aomin=.45,rays=24)
def bushy(g,x,z,h,r,n,seed,cells=(2,1),cols=(G1,G2,G3),y=0,size=None):
    g.canopy([(x,y+h*.55,z,r,h*.5,r)],n,size or r*1.05,list(cells),list(cols),seed,wind=.28,shell=.45,dark=.42)
def fruit(g,p,r,col,sc=(1,1,1),n=7,rr=(0,0,0),rough=.38,w=.2): g.sph(r,p,sc,rr,n=n,col=col,rough=rough,wind=w)
def leaf(g,p,a,L,w,el=.5,cell=11,col=G2,bend=.2,wind=.3):
    d=A([cos(a)*cos(el),sin(el),sin(a)*cos(el)]); s=A([-sin(a),0,cos(a)]); g.card(p,s*w,d*L,cell,col,n=A([cos(a)*.3,1,sin(a)*.3]),wind=wind,w0=.03,bend=bend)
def spread(n,q=.40,s=0): return [(q*math.sqrt((i+.5)/n)*cos(i*2.399+s),q*math.sqrt((i+.5)/n)*sin(i*2.399+s)) for i in range(n)]
SQ=[(-.27,-.27),(.27,-.25),(-.25,.27),(.28,.28)]; TW=[(-.24,.05),(.25,-.05)]
def tohum():
    g=G(); rg=RG(1)
    for i,(x,z) in enumerate(SQ): g.sph(.10,(x,.0,z),(1.2,.55,1.1),n=8,col='#5a3f2c',lay=SOIL,rough=1); g.sph(.022,(x+.02,.062,z),(1,.8,1.4),n=5,col='#e8d29a')
    return fin(g,.08)
def filiz():
    g=G()
    for i,(x,z) in enumerate(SQ):
        g.sph(.09,(x,-.01,z),(1.2,.5,1.1),n=7,col='#5a3f2c',lay=SOIL,rough=1); g.tube([(x,0,z),(x+.01,.11,z)],.010,n=4,col='#8cc45a',wind=.1)
        for k in(0,1): leaf(g,(x+.01,.10,z),i+k*pi,.15,.11,.45,col='#8fd05a',bend=.25,wind=.2)
    return fin(g,.2)
def domates(s):
    g=G(); H=[.38,.82,1.05][s-1]; rg=RG(3)
    for i,(x,z) in enumerate(TW):
        if s>1: g.tube([(x,-.02,z),(x,H+.16,z)],.016,n=5,col='#a8794c',lay=WOOD)
        g.canopy([(x,H*(.30+.42*k),z,.22-.03*k,H*.26,.22-.03*k) for k in range(2 if s>1 else 1)],[9,20,24][s-1],.27,[2,1],[G1,G2,G3],i+3,wind=.25,shell=.45,dark=.42)
        if s==2:
            for k in range(5): a=k*2.4+i; p=(x+.22*cos(a),H*(.3+.12*k),z+.22*sin(a)); g.card(p,(.08,0,0),(0,.08,.03),5,'#ffe25a',n=(cos(a),.5,sin(a)),wind=.25)
        if s==3:
            for k in range(9): a=k*2.399+i; y=H*(.16+.085*k); fruit(g,(x+.235*cos(a),y,z+.235*sin(a)),.074-.002*k,['#e8412f','#f0522f','#e8412f','#f5a03a'][k%4],(1,.88,1)); 
    return fin(g,H+.2)
def biber(s):
    g=G(); H=[.3,.52,.66][s-1]
    for i,(x,z) in enumerate(SQ):
        bushy(g,x,z,H,.17,[6,11,12][s-1],i,size=.22); g.tube([(x,0,z),(x,H*.5,z)],.014,n=4,col='#6a9a44')
        if s==3:
            for k in range(4): a=k*1.7+i; p=A([x+.17*cos(a),H*.62,z+.17*sin(a)]); g.lathe([(0,-.17),(.018,-.12),(.034,-.03),(.024,0),(0,.005)],p,(rot_(a),0,0),n=6,col=['#d8262a','#e83a24','#4f9a34','#d8262a'][k],rough=.3,wind=.2)
    return fin(g,H+.1)
def rot_(a): return 12*cos(a)
def patlican(s):
    g=G(); H=[.32,.58,.74][s-1]
    for i,(x,z) in enumerate(TW):
        g.tube([(x,0,z),(x,H*.7,z)],.02,n=5,col='#5a4a5a')
        for k in range([5,9,11][s-1]): leaf(g,(x,H*(.25+.06*k),z),k*2.4+i,.27,.20,.35+.04*k,col=['#4a7a4a','#5f9458','#78aa62'][k%3],bend=.2)
        if s==2: [g.card((x+.16*cos(a),H*.6,z+.16*sin(a)),(.10,0,0),(0,.10,.03),5,'#c79bff',n=(cos(a),.6,sin(a)),wind=.2) for a in(.5,2.6,4.6)]
        if s==3:
            for k in range(5): a=k*1.3+i; p=A([x+.20*cos(a),H*(.52+.07*(k%3)),z+.20*sin(a)]); g.lathe([(0,-.25),(.045,-.235),(.066,-.17),(.052,-.07),(.034,-.015),(0,0)],p,(6*sin(a),0,-6*cos(a)),n=8,col='#5a2a7a',rough=.18,wind=.12); g.lathe([(.046,-.05),(.036,.004),(0,.02)],p,n=6,col='#5f9a44',wind=.12)
    return fin(g,H+.12)
def salatalik(s):
    g=G(); H=[.3,.8,.98][s-1]
    if s>1:
        for x in(-.44,.44): g.tube([(x,-.02,0),(x,H,0)],.018,n=5,col='#a8794c',lay=WOOD)
        for y in(.32,.62,.92): 
            if y<H: g.tube([(-.44,y,0),(.44,y,0)],.009,n=4,col='#c9a878')
        g.canopy([(x,H*.5,0,.22,H*.42,.10) for x in(-.3,0,.3)],[0,26,32][s-1],.24,[1,2],[G1,G2,G3],4,wind=.18,shell=.3,dark=.45)
    else: [bushy(g,x,z,.24,.15,5,i,size=.2) for i,(x,z) in enumerate(SQ)]
    if s==2: [g.card((x,y,.13),(.09,0,0),(0,.09,0),5,'#ffd83a',n=(0,.3,1),wind=.15) for x,y in((-.3,.6),(.1,.42),(.32,.7))]
    if s==3:
        for k in range(8): x=-.38+.108*k; y=.36+.17*((k*3)%4); z=.13 if k%2 else -.13; g.lathe([(0,-.20),(.026,-.185),(.036,-.10),(.03,-.02),(0,0)],(x,y,z),(0,0,8-4*(k%5)),n=7,col=['#3f8a3a','#54a044'][k%2],rough=.45,wind=.12)
    return fin(g,H+.05)
def misir(s):
    g=G(); H=[.55,1.25,1.65][s-1]; rg=RG(5)
    for i,(x,z) in enumerate(SQ):
        h=H*(1-.04*i); g.tube([(x,0,z),(x+.02,h*.5,z),(x,h,z)],.024,n=5,rad=[1.2,1,.5],col='#7fb04a',wind=.18)
        for k in range([4,6,7][s-1]): leaf(g,(x,h*(.12+.11*k),z),k*2.7+i,h*.40+.08,.085,.95-.04*k,cell=11,col=['#4f9a3a','#6cb048','#86c458'][k%3],bend=.75,wind=.4)
        if s>1: g.tuft((x,h*.97,z),.26,.2,13,'#e8cf7a' if s==3 else '#b8cc6a',n=2,seed=i,wind=.5,w0=.25)
        if s==3:
            for q in((0,.46),(2.6,.60)): 
                a=q[0]+i*1.4; p=(x+.055*cos(a),h*q[1],z+.055*sin(a)); g.lathe([(0,0),(.05,.02),(.058,.10),(.040,.22),(0,.27)],p,(18*sin(a),0,-18*cos(a)),n=8,cols=['#8ab850','#9cc45a','#ffd23a','#ffd84a','#ffe27a'],rough=.5,wind=.15)
    return fin(g,H+.2)
def bugday(s):
    g=G(); H=[.32,.62,.78][s-1]; c=[['#7fbf4a','#93cc58'],['#a6c458','#c0cc62'],['#e8b84a','#f2cc68']][s-1]
    for i,(x,z) in enumerate(spread(10,.50)): g.tuft((x,0,z),H*(1+.05*(i%3)),.30,13,c[i%2],n=2,seed=i,wind=.55)
    if s==3:
        for i,(x,z) in enumerate(spread(22,.50,.5)): h=H*(.92+.05*(i%4)); l=.08*(-1)**i; g.tube([(x,.2,z),(x+l*.3,h*.8,z),(x+l,h+.06,z)],.005,n=3,col='#e0b048',wind=.5); g.lathe([(0,0),(.020,.03),(.022,.08),(0,.15)],(x+l,h+.03,z),(0,0,-20*(1 if l>0 else -1)),n=5,col=['#f0c050','#e8ae3c'][i%2],lay=FAB,wind=.55)
    return fin(g,H+.12)
def cilek(s):
    g=G()
    for i,(x,z) in enumerate(SQ):
        n=[4,7,8][s-1]; 
        for k in range(n): leaf(g,(x,.02,z),k*6.28/n+i,.14+.05*s,.13+.03*s,.55-.05*(k%3),col=['#3f8a3a','#5aa446'][k%2],bend=.3)
        if s==2: [g.card((x+.09*cos(a),.16,z+.09*sin(a)),(.08,0,0),(0,0,.08),5,'#ffffff',n=(0,1,.2),wind=.2) for a in(i,i+2.1)]
        if s==3:
            for k in range(4): a=k*1.57+i*.7; r=.16+.03*(k%2); p=(x+r*cos(a),.085,z+r*sin(a)); g.lathe([(0,-.075),(.030,-.05),(.052,-.005),(.044,.03),(0,.04)],p,(35*sin(a),0,-35*cos(a)),n=8,col='#ee2f40',rough=.3); g.lathe([(.045,.028),(.02,.05),(0,.055)],p,(35*sin(a),0,-35*cos(a)),n=6,col='#4f9a3a')
    return fin(g,.28)
def vine(g,s,seed=0,col=(G1,'#4f9440','#7cb450')):
    n=[7,18,20][s-1]; q=[.26,.46,.50][s-1]
    for k,(x,z) in enumerate(spread(n,q,seed)): leaf(g,(x*.8,.02,z*.8),math.atan2(z,x)+.5*(-1)**k,.26,.25,.25+.25*(k%3),col=col[k%3],bend=.25,wind=.2)
    g.tube([(-.4,.03,-.1),(-.1,.05,.12),(.15,.03,-.08),(.42,.04,.15)],.014,n=4,smooth=3,col='#6a9a44')
def karpuz(s):
    g=G(); vine(g,s,1)
    if s==2: g.sph(.10,(.05,.09,.1),n=9,col='#6aa84e',rough=.4)
    if s==3:
        for x,z,r in((.05,.10,.27),(-.30,-.24,.17)):
            n=14; V=[];N=[];U=[];C=[];F=[]; m=8
            for i in range(m+1):
                for j in range(n+1): t=pi*i/m; a=2*pi*j/n; d=A([sin(t)*cos(a),-cos(t),sin(t)*sin(a)]); V.append(A([x,r*.88,z])+d*r*A([1.08,.92,1])); N.append(d); U.append((j/n*2,i/m)); C.append(hx('#2f6a34' if j%2 else '#7cc05a'))
            for i in range(m):
                for j in range(n): q=i*(n+1)+j; F.append((q,q+1,q+n+2,q+n+1))
            g.raw(V,N,U,F,A(C),NEUT,.28)
    return fin(g,.5)
def balkabagi(s):
    g=G(); vine(g,s,2,(G1,'#5a9440','#86b04c'))
    if s==2: g.card((.1,.10,.1),(.2,0,0),(0,.08,.18),5,'#ffb02a',n=(0,1,.3),wind=.2); g.sph(.08,(-.2,.07,-.1),n=8,col='#d8b84a')
    if s==3:
        for x,z,r in((.04,.08,.27),(-.33,-.22,.16),(.36,-.28,.13)):
            for k in range(8): a=2*pi*k/8; g.sph(r*.56,(x+cos(a)*r*.46,r*.62,z+sin(a)*r*.46),(1,1.12,1),n=7,col=['#f0801e','#fa9430'][k%2],rough=.45)
            g.tube([(x,r*1.05,z),(x+.02,r*1.45,z+.03)],r*.13,n=5,rad=[1.2,.7],col='#7a9a3e')
    return fin(g,.5)
def aycicek(s):
    g=G(); H=[.45,1.1,1.55][s-1]
    for i,(x,z) in enumerate(TW+[(.02,.32)]):
        h=H*[1,.9,.78][i]; g.tube([(x,0,z),(x+.02,h*.6,z-.02),(x,h,z+.05)],.024,n=5,smooth=2,col='#5a8a3c',wind=.12)
        for k in range([3,5,6][s-1]): leaf(g,(x,h*(.2+.12*k),z),k*2.4+i,.28,.22,.3,col=['#4a8a3a','#66a448'][k%2],bend=.2)
        if s==2: g.sph(.075,(x,h+.02,z+.06),(1,1,.7),n=8,col='#7fb04a',wind=.2)
        if s==3:
            no=nrm(A([x*.3,.3,1.])); r=nrm(np.cross(A([0,1,0]),no)); u=np.cross(no,r); t=A([x,h,z+.07]); q=.46; g.card(t-u*q/2+no*.03,r*q,u*q,5,'#ffc42e',n=no,wind=.2); g.lathe([(0,.045),(.07,.04),(.115,.0)],t+no*.03,(73,0,0),n=12,col='#5a3420',lay=SOIL,wind=.2)
    return fin(g,H+.2)
def kok(s,top,col,rad,cell=3,tc=G2,hh=(.18,.3,.38),show=.05,sc=(1,1,1)):
    g=G()
    for i,(x,z) in enumerate(SQ+[(0,0)]):
        h=hh[s-1]; g.tuft((x,.0,z),h,h*.9,cell,tc,n=2 if s<3 else 3,seed=i,wind=.35)
        if s==3 and rad: g.sph(rad,(x,show,z),sc,n=8,col=col,rough=.5)
    return fin(g,hh[s-1]+.05)
def havuc(s): return kok(s,0,'#ff8a2a',.058,3,'#5aa84a',(.16,.30,.40),.03,(1,1.2,1))
def patates(s):
    g=G()
    for i,(x,z) in enumerate(SQ): 
        g.sph(.17,(x,-.03,z),(1.2,.6,1.1),n=8,col='#5a3f2c',lay=SOIL,rough=1); bushy(g,x,z,[.2,.36,.4][s-1],.15,[5,9,8][s-1],i,size=.2,cols=(G1,'#54903e','#88b456') if s<3 else ('#7a8a3a','#a8a44a','#c0b45a'),y=.03)
        if s==2: g.card((x,.40,z),(.10,0,0),(0,0,.10),10,'#ffffff',n=(0,1,.2),wind=.3)
        if s==3:
            for k in range(3): a=k*2.1+i; g.sph(.062,(x+.17*cos(a),.055,z+.17*sin(a)),(1.25,.85,1),(0,k*50,0),n=7,col='#d8a860',lay=PLAS,rough=.8)
    return fin(g,.45)
def sogan(s):
    g=G()
    for i,(x,z) in enumerate(SQ+[(0,0)]):
        h=[.2,.38,.40][s-1]; g.tuft((x,.02,z),h,.17,13,'#5fae54' if s<3 else '#a8b858',n=2,seed=i,wind=.35)
        if s==3: g.lathe([(0,-.02),(.05,.0),(.072,.045),(.05,.095),(.014,.14),(0,.15)],(x,0,z),n=9,col='#d08a4a' if i%2 else '#b8486a',rough=.35)
    return fin(g,.45)
def lettuce(cols,ball=None):
    def f(s):
        g=G(); k0=[.55,.85,1][s-1]
        for i,(x,z) in enumerate(SQ if not ball else TW):
            R=(.23 if not ball else .32)*k0; n=[6,9,13][s-1]
            for k in range(n): a=k*2.399; q=1-k/n; leaf(g,(x,.02,z),a,R*(.55+.5*q),R*.85,1.25-.95*q,col=cols[k%len(cols)],bend=-.15 if k>4 else .12,wind=.12)
            if ball and s==3: g.sph(.17,(x,.17,z),(1,.92,1),n=10,col=ball,rough=.55); [leaf(g,(x,.06,z),a,.30,.27,.95,col=cols[1],bend=-.35,wind=.08) for a in np.linspace(0,5.3,6)]
        return fin(g,.35)
    return f
marul=lettuce(['#6cbc3c','#8ad04a','#b0e060']); lahana=lettuce(['#5a9a6a','#7ab882','#9cd09a'],'#bfe0a8')
def uzum(s):
    g=G(); H=[.7,1.35,1.4][s-1]
    for x in(-.5,.5): g.tube([(x,-.03,0),(x,1.42 if s>1 else 1.0,0)],.032,n=6,col='#8a5f3c',lay=WOOD)
    for y in((.85,1.3) if s>1 else (.85,)): g.tube([(-.52,y,0),(.52,y,0)],.012,n=4,col='#8a7a68')
    g.tube([(0,-.03,0),(.05,.4,0),(-.04,.8,0),(-.3,1.0 if s>1 else .85,.02)],.032,n=6,smooth=3,rad=[1.3,1,.8,.5],col='#6a4a38',lay=BARK)
    if s==1: bushy(g,0,0,.4,.2,8,1,y=.55,size=.26)
    else: g.canopy([(x,1.15,0,.26,.26,.17) for x in(-.36,0,.36)],34,.30,[1,0],['#3a7a34','#5a9a40','#8ab850'],5,wind=.2,shell=.4,dark=.42)
    if s==3:
        for i,(x,z) in enumerate(((-.36,.14),(-.08,.16),(.22,.15),(.42,-.10),(-.22,-.15),(.08,-.15))):
            for k in range(9): r=.035; q=k//3; g.sph(r,(x+(k%3-1)*.042*(1-.28*q),.95-.058*q,z+.02*((k*2)%3-1)),n=5,col=['#6a2f8a','#8444a8','#552472'][k%3],rough=.25)
    return fin(g,1.5)
def pamuk(s):
    g=G(); H=[.3,.6,.72][s-1]
    for i,(x,z) in enumerate(SQ):
        g.tube([(x,0,z),(x,H*.9,z)],.016,n=4,col='#7a5a44'); bushy(g,x,z,H,.17,[5,10,7][s-1],i,size=.22)
        if s==2: [g.card((x+.14*cos(a),H*.7,z+.14*sin(a)),(.09,0,0),(0,.09,.03),5,'#fff2c0',n=(cos(a),.6,sin(a)),wind=.2) for a in(i,i+2.4)]
        if s==3:
            for k in range(5): a=k*2.399+i; p=(x+.16*cos(a),H*(.45+.13*k),z+.16*sin(a)); g.sph(.068,p,(1,.88,1),n=7,col='#fffaf2',lay=FAB,rough=1,wind=.2)
    return fin(g,H+.1)
def cay(s):
    g=G(); H=[.28,.46,.56][s-1]; g.canopy([(x,H*.5,z,.30,H*.48,.26) for x,z in((-.25,0),(.25,.02),(0,-.2),(0,.22))],[14,34,40][s-1],.24,[2,1],['#1f5a30','#2f7a3a','#4a9a48'],3,wind=.12,shell=.55,dark=.38)
    if s==3: 
        for k,(x,z) in enumerate(spread(22,.48)): g.card((x,H*(1.0-.25*(x*x+z*z)*2),z),(.13,0,.02*(-1)**k),(0,.14,.02),2,'#b4e85a',n=(x,1,z),wind=.2)
    return fin(g,H+.1)
C=dict(domates=domates,biber=biber,patlican=patlican,salatalik=salatalik,misir=misir,bugday=bugday,cilek=cilek,karpuz=karpuz,balkabagi=balkabagi,aycicek=aycicek,havuc=havuc,patates=patates,sogan=sogan,marul=marul,lahana=lahana,uzum=uzum,pamuk=pamuk,cay=cay)
ALL={'k_tohum':tohum,'k_filiz':filiz,**{f'k_{n}{s}':(lambda f=f,s=s:f(s)) for n,f in C.items() for s in(1,2,3)}}
