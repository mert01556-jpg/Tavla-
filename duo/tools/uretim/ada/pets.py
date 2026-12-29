# Evcil dostlar: yumuşak birleşimli gövdeler, parça numaralı (0 gövde,1 baş,2 kuyruk,3-6 ayaklar,7-8 kanat/kulak)
from mk import *
def sd(p,e): c,r=A(e[0],float),A(e[1],float); q=(p-c); k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/r**2,axis=1); return k0*(k0-1)/np.maximum(k1,1e-6)
def field(p,E,k):
    d=None;C=None
    for e in E:
        x=sd(p,e); c=np.broadcast_to(hx(e[2]),(len(p),3)).astype(float)
        if d is None: d,C=x,c.copy(); continue
        h=np.clip(.5+.5*(d-x)/k,0,1); hc=np.clip(.5+.5*(d-x)/(k*.35),0,1); d=d*(1-h)+x*h-k*h*(1-h); C=C*(1-hc[:,None])+c*hc[:,None]
    return d,C
def blob(g,E,c=None,k=.05,n=3,part=0,paint=None,rough=.85,lay=NEUT,wind=0,em=0):
    D,F=ico(n); D=A(D,float); D=nrm(D); c=A(c if c is not None else E[0][0],float); t=np.full(len(D),0.); hi=np.full(len(D),2.0)
    # dışarıdan içeri: ilk giriş
    t=np.full(len(D),1.2)
    for _ in range(70): d,_c=field(c+D*t[:,None],E,k); t=np.maximum(t-np.maximum(d,-.01)*.8,0.002)
    P=c+D*t[:,None]; e=.004; N=np.stack([field(P+A(v)*e,E,k)[0]-field(P-A(v)*e,E,k)[0] for v in((1,0,0),(0,1,0),(0,0,1))],1); C=field(P,E,k)[1]
    if paint is not None: C=paint(P,C)
    g.raw(P,nrm(N),P[:,[0,1]]*3,[tuple(f) for f in F],C,lay,rough,part=part,wind=wind,em=em)
def eyes(g,y,z,x,r,part=1,col='#241a1e',iris=None,tilt=0):
    r*=1.22
    for s in(-1,1): 
        g.sph(r,(s*x,y,z),(.86,1.1,.55),(0,s*24,0),n=12,col=col,rough=.12,part=part)
        if iris: g.sph(r*.80,(s*x*1.01,y-.1*r,z+r*.22),(.86,1.0,.5),(0,s*24,0),n=12,col=iris,rough=.12,part=part); g.sph(r*.48,(s*x*1.01,y-.02*r,z+r*.42),(.86,1.1,.5),(0,s*24,0),n=10,col='#17100f',rough=.12,part=part)
        g.sph(r*.27,(s*x+r*.22,y+r*.42,z+r*.62),n=6,col='#ffffff',em=.9,part=part); g.sph(r*.13,(s*x-r*.28,y-r*.35,z+r*.62),n=5,col='#ffffff',em=.7,part=part)
def ear(g,p,h,w,rz,rx,c,ci,part=1,round_=.0,th=.3):
    with g.at(p,(rx,0,rz)): blob(g,[((0,h*.35,0),(w,h*.62,w*th),c),((0,h*.68,0),(w*(.45+round_),h*.42,w*th*.8),c)],k=.03,n=2,part=part); g.sph(1,(0,h*.40,w*th*.62),(w*.62,h*.42,w*.12),n=10,col=ci,rough=.8,part=part)
def legs(g,L,r,h,c,ct,z=.02):
    for i,(x,zz) in enumerate(L): blob(g,[((x,h*.55,zz),(r,h*.62,r),c),((x,r*.55,zz+z),(r*1.08,r*.62,r*1.3),ct)],k=.03,n=2,part=3+i)
def kedi(c='#f0a45c',s='#d27a34',w='#fff3e2',iris='#7ac46a'):
    g=G()
    def st(P,C): b=np.clip((np.sin(P[:,2]*46+np.abs(P[:,0])*10)-.35)*3,0,1)*np.clip((P[:,1]-.24)*14,0,1); return C*(1-b[:,None])+hx(s)*b[:,None]
    def sh(P,C): b=np.clip((np.sin(P[:,0]*64+1.57)-.2)*3,0,1)*np.clip((P[:,1]-.56)*14,0,1)*np.clip((P[:,2]+.02)*12,0,1); return C*(1-b[:,None])+hx(s)*b[:,None]
    blob(g,[((0,.26,-.10),(.125,.125,.17),c),((0,.27,.08),(.105,.13,.10),c),((0,.24,.135),(.075,.09,.075),w)],c=(0,.26,-.02),k=.07,paint=st)
    blob(g,[((0,.50,.20),(.165,.145,.145),c),((0,.445,.32),(.075,.05,.045),w),((-.045,.44,.33),(.045,.036,.035),w),((.045,.44,.33),(.045,.036,.035),w)],k=.035,part=1,paint=sh)
    for q in(-1,1): ear(g,(q*.10,.595,.17),.115,.062,-q*18,0,c,'#ffb9b0')
    eyes(g,.505,.312,.075,.036,iris=iris); g.sph(.014,(0,.463,.372),(1.2,.8,.8),n=7,col='#e8788a',part=1)
    for q in(-1,1): [g.tube([(q*.06,.445+.012*j,.352),(q*.15,.45+.03*j,.33)],.0022,n=3,col='#ffffff',part=1) for j in(-1,1)]
    legs(g,[(-.065,.10),(.065,.10),(-.075,-.17),(.075,-.17)],.042,.20,c,w); g.tube([(0,.30,-.25),(0,.36,-.34),(0,.50,-.36),(0,.60,-.31)],.030,n=9,rad=[1.1,1,.95,.75],smooth=4,col=c,part=2); g.sph(.030,(0,.605,-.305),n=9,col=w,part=2); g.torus(.092,.013,(0,.375,.15),(28,0,0),n=18,m=6,col='#6fb8e8',part=0); g.sph(.020,(0,.335,.255),n=8,col='#ffd27a',rough=.25)
    g.meta.update(r=.3,h=.7,bones={1:[0,.40,.12],2:[0,.30,-.24],3:[-.065,.20,.10],4:[.065,.20,.10],5:[-.075,.20,-.17],6:[.075,.20,-.17]}); return g.done(ground=False,dist=.12,aomin=.55)
def kopek(c='#d9a066',d='#8a5a3a',w='#fff3e2'):
    g=G(); blob(g,[((0,.30,-.12),(.145,.14,.19),c),((0,.32,.10),(.135,.155,.12),c),((0,.28,.17),(.09,.115,.075),w)],c=(0,.30,-.02),k=.08)
    def pt(P,C): b=np.clip((.085-np.hypot(P[:,0]-.085,P[:,1]-.585))*60,0,1)*(P[:,2]>.2); return C*(1-b[:,None])+hx(d)*b[:,None]
    blob(g,[((0,.565,.22),(.175,.155,.155),c),((0,.50,.37),(.088,.068,.085),w),((0,.63,.30),(.035,.10,.08),w)],k=.05,part=1,paint=pt)
    for q in(-1,1):
        with g.at((q*.155,.63,.18),(6,0,q*16)): blob(g,[((0,-.07,0),(.030,.115,.062),d),((0,-.12,.01),(.034,.07,.066),d)],k=.03,n=2,part=7+(q>0))
    eyes(g,.575,.352,.078,.031,col='#2a1a14'); g.sph(.030,(0,.535,.452),(1.25,.85,.8),n=9,col='#2a1a1a',rough=.25,part=1); g.sph(.030,(0,.445,.425),(.9,.5,1.1),(24,0,0),n=9,col='#ff7f92',rough=.4,part=1)
    legs(g,[(-.082,.11),(.082,.11),(-.088,-.20),(.088,-.20)],.052,.24,c,w); g.tube([(0,.36,-.28),(0,.44,-.36),(0,.55,-.37)],.036,n=9,rad=[1.1,1.1,.5],smooth=4,col=c,part=2); g.torus(.118,.017,(0,.425,.15),(28,0,0),n=18,m=6,col='#e0506a'); g.sph(.024,(0,.375,.285),n=8,col='#ffd27a',rough=.25)
    g.meta.update(r=.36,h=.75,bones={1:[0,.45,.14],2:[0,.36,-.27],3:[-.082,.24,.11],4:[.082,.24,.11],5:[-.088,.24,-.20],6:[.088,.24,-.20],7:[-.155,.64,.18],8:[.155,.64,.18]}); return g.done(ground=False,dist=.12,aomin=.55)
def tavsan(c='#f6ede6',d='#d8c4b6',w='#ffffff'):
    g=G(); blob(g,[((0,.17,-.06),(.135,.14,.15),c),((0,.17,.08),(.095,.115,.09),w)],k=.06); blob(g,[((0,.35,.10),(.135,.122,.125),c),((-.05,.315,.19),(.055,.045,.045),w),((.05,.315,.19),(.055,.045,.045),w)],k=.035,part=1)
    for q in(-1,1): ear(g,(q*.055,.44,.06),.25,.042,-q*9,-12,c,'#ffc0c8',part=7+(q>0),round_=.4,th=.42)
    eyes(g,.362,.192,.075,.029,col='#3a2028'); g.sph(.013,(0,.338,.232),(1.2,.8,.8),n=7,col='#f08a9c',part=1); [g.sph(.024,(q*.098,.318,.175),(1,.7,.5),(0,q*36,0),n=8,col='#ffc4cc',part=1) for q in(-1,1)]
    legs(g,[(-.055,.11),(.055,.11),(-.085,-.05),(.085,-.05)],.036,.09,c,c,z=.03); g.sph(.058,(0,.17,-.21),n=10,col=w,part=2); g.torus(.085,.014,(0,.262,.075),(18,0,0),n=16,m=6,col='#ff9fc0'); g.meta.update(r=.24,h=.7,bones={1:[0,.27,.05],2:[0,.17,-.19],3:[-.055,.09,.10],4:[.055,.09,.10],5:[-.085,.09,-.05],6:[.085,.09,-.05],7:[-.055,.44,.06],8:[.055,.44,.06]}); return g.done(ground=False,dist=.12,aomin=.55)
def kus(c='#5fb0ec',w='#fff0dc',d='#2f6fb8'):
    g=G(); blob(g,[((0,.12,0),(.075,.075,.095),c),((0,.105,.035),(.062,.062,.07),w)],k=.03,n=2); blob(g,[((0,.20,.055),(.066,.062,.062),c),((0,.185,.09),(.045,.036,.035),w)],k=.02,n=2,part=1); eyes(g,.208,.103,.032,.0135); g.lathe([(.013,0),(0,.036)],(0,.192,.118),(90,0,0),n=7,col='#ffb03a',part=1); g.tube([(0,.255,.05),(0,.285,.03),(0,.29,.005)],.008,n=5,rad=[1.2,1,.3],col=d,part=1)
    for q in(-1,1): g.sph(1,(q*.115,.135,-.015),(.062,.013,.055),n=10,col=d,part=7+(q>0)); g.sph(1,(q*.165,.135,-.03),(.040,.009,.038),n=8,col=c,part=7+(q>0)); [g.tube([(q*.025,.055,.0),(q*.026,.012,.005),(q*.028,.004,.035)],.0045,n=4,col='#e89a3a',part=3+(q>0))]
    g.sph(1,(0,.125,-.125),(.034,.011,.062),(-14,0,0),n=8,col=d,part=2); g.meta.update(r=.12,h=.3,bones={1:[0,.155,.04],2:[0,.12,-.08],3:[-.025,.055,0],4:[.025,.055,0],7:[-.062,.135,0],8:[.062,.135,0]}); return g.done(ground=False,dist=.05,aomin=.6)
def kaplumbaga():
    g=G(); sk='#9acb72'
    def shell(P,C):
        a=np.arctan2(P[:,2],P[:,0]); q=np.hypot(P[:,0],P[:,2]*.88); l=np.minimum(np.abs(q-.10)*40,np.where(q>.10,np.abs(np.sin(a*3))*q*30,9)); b=np.clip(1-l,0,1); return C*(1-b[:,None])+hx('#4a6a34')*b[:,None]
    blob(g,[((0,.14,0),(.21,.15,.235),'#6f9a4a')],paint=shell,rough=.45); g.sph(.21,(0,.115,0),(1.08,.24,1.18),n=20,col='#e8d8a4',rough=.7); blob(g,[((0,.24,.30),(.105,.095,.10),sk),((0,.205,.37),(.065,.045,.04),sk),((0,.15,.22),(.055,.055,.09),sk)],k=.04,part=1,c=(0,.235,.30)); eyes(g,.262,.372,.052,.024); [g.sph(.019,(q*.082,.215,.355),(1,.7,.5),(0,q*36,0),n=8,col='#ff9fa8',part=1) for q in(-1,1)]
    legs(g,[(-.17,.15),(.17,.15),(-.165,-.16),(.165,-.16)],.052,.11,sk,sk); g.lathe([(.032,0),(0,.11)],(0,.09,-.24),(-100,0,0),n=8,col=sk,part=2); g.sph(.030,(.10,.27,-.02),n=8,col='#ffffff'); [g.sph(.026,(.10+.036*cos(a),.275,-.02+.036*sin(a)),(1,.5,1),n=7,col='#ff9fc0') for a in np.linspace(0,5,5)]
    g.meta.update(r=.3,h=.4,bones={1:[0,.15,.20],2:[0,.09,-.23],3:[-.17,.11,.15],4:[.17,.11,.15],5:[-.165,.11,-.16],6:[.165,.11,-.16]}); return g.done(ground=False,dist=.12,aomin=.55)
def ordek(c='#ffd95a',o='#ff9a3a'):
    g=G(); blob(g,[((0,.15,-.02),(.115,.10,.15),c),((0,.17,.08),(.085,.09,.08),c),((0,.205,-.16),(.045,.045,.055),c)],c=(0,.15,-.01),k=.06); blob(g,[((0,.33,.10),(.098,.092,.094),c),((0,.225,.09),(.05,.06,.05),c)],k=.04,part=1,c=(0,.32,.10)); eyes(g,.348,.172,.055,.0185); g.sph(1,(0,.315,.205),(.044,.016,.044),n=10,col=o,rough=.4,part=1); g.sph(1,(0,.300,.195),(.036,.011,.034),n=8,col='#e07a28',part=1); g.tube([(0,.415,.09),(.01,.45,.07),(0,.465,.04)],.009,n=5,rad=[1.2,1,.3],col=c,part=1)
    for q in(-1,1): g.sph(1,(q*.115,.165,-.03),(.024,.062,.095),(12,0,0),n=10,col='#f2c23e',part=7+(q>0)); g.tube([(q*.045,.075,.0),(q*.045,.015,.0)],.011,n=5,col=o,part=3+(q>0)); g.sph(1,(q*.045,.010,.028),(.034,.010,.044),n=8,col=o,part=3+(q>0))
    g.meta.update(r=.2,h=.5,bones={1:[0,.22,.07],2:[0,.2,-.14],3:[-.045,.08,0],4:[.045,.08,0],7:[-.10,.20,.0],8:[.10,.20,.0]}); return g.done(ground=False,dist=.08,aomin=.6)
def sandik():
    g=G(); w='#a06a3e'; gd='#e8b45a'; W,D,H=.95,.62,.42
    for i in range(4): g.box((W/4-.004,H,D),(-W/2+W/8+i*W/4,.03,0),bv=.012,col=w,lay=WOOD,jit=.08)
    for y in(.03,H-.03): g.box((W+.03,.06,D+.03),(0,y,0),bv=.012,col=gd,rough=.32)
    for x in(-W/2,W/2): [g.box((.08,H+.02,.08),(x*.97,.02,z*.96),bv=.015,col=gd,rough=.32) for z in(-D/2,D/2)]
    g.box((W-.1,.02,D-.1),(0,H-.02,0),bv=.004,col='#ffe9a8',em=.9)
    for i in range(16): a=i*2.4; q=.22*math.sqrt(i/16); g.sph(.045,(q*1.5*cos(a),H+.0,q*sin(a)),(1,.7,1),n=8,col=['#ffd27a','#ff8fc4','#6fdcf5'][i%3],rough=.2,em=.15)
    P=[(D/2*1.0*cos(t),D/2*.72*sin(t)) for t in np.linspace(0,pi,13)]
    with g.at((0,H+.035,-D/2)):
        for i in range(4): 
            x0,x1=-W/2+i*W/4+.002,-W/2+(i+1)*W/4-.002; V=[];U=[];F=[];n=len(P)
            for x in(x0,x1): [(V.append((x,y,D/2+z)),U.append((x*1.2,j*.09))) for j,(z,y) in enumerate(P)]
            F=[(j,j+1,n+j+1,n+j) for j in range(n-1)]; g.raw(V,[(0,y,z) for z,y in P]*2,U,F,hx(w)*(1+.06*(i%2)),WOOD,.75,part=1); g.raw([(v[0],v[1]*.93,D/2+(v[2]-D/2)*.93) for v in V],[(0,-y,-z) for z,y in P]*2,U,[f[::-1] for f in F],hx('#5a3a26'),WOOD,.85,part=1)
        for x in(-W/2,-W/6,W/6,W/2): g.tube([(x,y+.008,D/2+z*1.02) for z,y in P],.030,n=6,col=gd,rough=.32,part=1)
        for x in(-W/2+.01,W/2-.01): g.raw([(x,y,D/2+z) for z,y in P]+[(x,0,D/2)],[(1 if x>0 else -1,0,0)]*(len(P)+1),[(z,y) for z,y in P]+[(0,0)],[(j+1,j,len(P)) if x>0 else (j,j+1,len(P)) for j in range(len(P)-1)],w,WOOD,.75,part=1)
        g.poly([(x*.085,y*.085) for x,y in heart_pts(24)],.05,(0,-.01,D+.005),(90,0,0),bv=.012,col='#ff6f9f',rough=.25,part=1,em=.12)
    g.light((0,.5,.1),1.4,1.2); g.meta.update(r=.55,h=.8,bx=[.52,.36],bones={1:[0,H+.035,-D/2]}); return g.done(dist=.3,aomin=.4)
def dilek():
    g=G(); g.lathe([(.10,0),(.17,.05),(.21,.22),(.20,.40),(.12,.50),(0,.53)],n=16,col='#ffc98a',em=.34,lay=NEUT,rough=.9); g.lathe([(0,.04),(.10,0)],n=16,col='#fff0c0',em=1); g.torus(.10,.008,n=16,m=5,col='#8a5a3a'); g.meta.update(r=.2,h=.5); return g.done(ground=False,dist=.05,aomin=.8)
ALL=dict(kedi=kedi,kedi2=lambda:kedi('#8f93a6','#6a6e82','#f6f4f8','#e8b84a'),kopek=kopek,kopek2=lambda:kopek('#f4ece2','#5a4a48','#ffffff'),tavsan=tavsan,kus=kus,kus2=lambda:kus('#ff9fb4','#fff4e6','#e0607e'),kaplumbaga=kaplumbaga,ordek=ordek,sandik=sandik,dilek=dilek)
