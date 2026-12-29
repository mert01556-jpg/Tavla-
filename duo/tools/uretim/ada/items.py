from mk import *
from hero import ring,soil,rose3d,W1,W2,W3
RG=lambda s:np.random.default_rng(s)
def trunkT(g,H,r,seed=1,lean=.12,col='#7a5540',limbs=None,n=9):
    rg=RG(seed); P=[(0,-.05,0),(lean*.3,H*.35,0),(lean*.6,H*.7,.03),(lean,H,0)]; g.tube(P,r,n=n,rad=[1.35,.95,.78,.55],smooth=3,col=col,lay=BARK,rough=.9,us=1.6)
    for a in np.linspace(0,2*pi,5,endpoint=False)+rg.uniform(0,1): g.tube([(cos(a)*r*.5,.22,sin(a)*r*.5),(cos(a)*r*1.7,.05,sin(a)*r*1.7),(cos(a)*r*2.9,-.05,sin(a)*r*2.9)],r*.42,n=5,rad=[1,.75,.3],smooth=2,col=col,lay=BARK,us=1.6)
    for e in limbs or []: e=A(e,float); p=A([lean*.7,H*.68,0]); g.tube([p,(p+e)/2+A([0,.10,0]),e],r*.5,n=6,rad=[1,.7,.3],smooth=2,col=col,lay=BARK,us=1.6)
def kiraz():
    g=G(); B=[(0,2.35,0,.85,.60,.8),(-.75,2.05,.2,.66,.48,.6),(.78,2.08,.1,.66,.48,.6),(.1,2.0,.72,.62,.42,.5),(-.1,2.05,-.7,.62,.45,.55),(-.35,2.7,-.1,.55,.40,.5),(.4,2.65,.05,.52,.38,.5)]; trunkT(g,1.6,.15,3,.1,'#6a4a40',[(b[0]*.8,b[1]-.1,b[2]*.8) for b in B[1:]]); g.canopy(B,330,.62,[10,10,10,2],['#e88fb4','#f7b3cf','#ffd3e3','#ffeef5'],3,wind=.45,shell=.55,dark=.42); rg=RG(2)
    for i in range(18): a=rg.uniform(0,6.28); q=rg.uniform(.3,1.2); g.card((q*cos(a),.015,q*sin(a)),(.2,0,0),(0,0,.2),10,'#ffc4da',n=(0,1,0),wind=0)
    g.meta.update(r=.42,h=3.1); return g.done(dist=.7,aomin=.25)
def pine(g,seed,cols,wind=.3,k=1.):
    rg=RG(seed); T=[(.50,1.02),(.92,.86),(1.34,.70),(1.74,.54),(2.10,.39),(2.42,.25)]
    for i,(h,R) in enumerate(T):
        n=int(26*R+9)
        for q in(0,1):
            for j in range(n):
                a=2*pi*(j+.5*q+.37*i)/n+rg.uniform(-.13,.13); r=R*(.96 if q==0 else .70)*rg.uniform(.9,1.06); el=-.50+.24*q; o=A([cos(a)*R*.10,h+.20+.13*q,sin(a)*R*.10]); d=A([cos(a),el,sin(a)])*r; s_=A([-sin(a),0,cos(a)])*max(.30,R*.62)
                c=hx(cols[rg.integers(len(cols))])*(1+.20*q); g.card(o*k,s_*k,d*k,15,c,n=nrm(A([cos(a)*.75,.75,sin(a)*.75])),wind=wind,w0=0,ao=.50+.32*q+.03*i,bend=.05)
    for a in np.linspace(0,2*pi,6,endpoint=False): g.card((0,2.42*k,0),A([-sin(a),0,cos(a)])*.26*k,A([cos(a)*.10,.46,sin(a)*.10])*k,15,cols[-1],n=(cos(a)*.6,.8,sin(a)*.6),wind=wind,w0=.2)
def cam():
    g=G(); g.tube([(0,-.05,0),(0,1.2,0),(0,2.5,0)],.13,n=8,rad=[1.3,.8,.2],col='#5f4434',lay=BARK,us=1.6); pine(g,1,['#235443','#2f6b50','#418560','#5a9c6c']); g.meta.update(r=.45,h=3.2); return g.done(dist=.7,aomin=.25)
def palmiye():
    g=G(); P=[(0,-.05,0),(.12,.8,0),(.35,1.6,.05),(.70,2.45,.1)]; Q,_=spline(P,7); g.tube(Q,.115,n=9,rad=list(np.linspace(1.35,.72,len(Q))*(1+.10*(np.arange(len(Q))%2))),col='#9a7a5a',lay=BARK,us=2); T=A(P[-1]); rg=RG(3)
    for k in range(13):
        a=k*2.399; el=.75-.085*k+rg.uniform(-.08,.08); d=A([cos(a)*cos(el),sin(el),sin(a)*cos(el)]); s=A([-sin(a),0,cos(a)]); g.card(T,s*.82,d*1.55,12,['#3f8a4a','#5aa050','#76b45a'][k%3],n=A([cos(a)*.3,1,sin(a)*.3]),wind=.5,w0=.03,bend=.62,ao=1-.03*k)
    for k in range(4): a=k*1.7; g.sph(.10,T+A([cos(a)*.13,-.10,sin(a)*.13]),n=9,col='#7a5232',lay=BARK)
    g.meta.update(r=.35,h=3.2); return g.done(dist=.6,aomin=.3)
def hus():
    g=G()
    for (x,z,H,l,s) in((0,0,2.0,.12,1),(.34,.18,1.6,.22,.8),(-.26,.22,1.45,-.2,.72)):
        with g.at((x,0,z)):
            P=spline([(0,-.05,0),(l*.4,H*.5,0),(l,H*1.15,0)],6)[0]; g.tube(P,.075*s,n=7,rad=list(np.linspace(1.2,.5,len(P))),col='#e9e4da',rough=.8)
            for i in range(9): p=P[1+i%(len(P)-2)]; a=i*2.4; g.box((.055*s,.016,.02),(p[0]+cos(a)*.062*s,p[1]+.03*i%.2,p[2]+sin(a)*.062*s),(0,90-math.degrees(a),0),bv=.002,col='#4a4240')
    B=[(.12,2.3,0,.60,.62,.55),(.55,1.95,.2,.48,.5,.45),(-.42,1.8,.22,.45,.48,.42),(.1,2.95,-.05,.38,.45,.36),(.1,1.75,.45,.4,.34,.32)]; g.canopy(B,260,.52,[2,2,0],['#5a8a3a','#8ab04a','#c4d060','#e6d878'],6,wind=.7,shell=.5,dark=.42); g.meta.update(r=.45,h=3.4); return g.done(dist=.6,aomin=.3)
def akcaagac():
    g=G(); B=[(0,2.45,0,.9,.72,.85),(-.8,2.05,.15,.68,.52,.62),(.82,2.08,0,.68,.52,.62),(.05,1.95,.75,.62,.44,.5),(0,2.0,-.75,.62,.46,.5),(0,3.05,0,.55,.42,.52)]; trunkT(g,1.6,.17,5,.05,'#6a4a3a',[(b[0]*.8,b[1]-.1,b[2]*.8) for b in B[1:]]); g.canopy(B,300,.66,[0,1],['#a83a1e','#d8602a','#f0913a','#ffc25a'],8,wind=.5,shell=.55,dark=.36); rg=RG(2)
    for i in range(14): a=rg.uniform(0,6.28); q=rg.uniform(.35,1.2); g.card((q*cos(a),.02,q*sin(a)),(.22,0,0),(0,0,.22),0,['#e07a34','#f0a040'][i%2],n=(0,1,0),wind=0)
    g.meta.update(r=.42,h=3.4); return g.done(dist=.7,aomin=.25)
def pot(g,r,h,col='#b9694a',y=0): g.lathe([(0,y),(r*.68,y),(r*.95,y+h*.80),(r*1.08,y+h*.82),(r*1.08,y+h),(r*.92,y+h),(r*.88,y+h*.86),(0,y+h*.86)],n=20,col=col,lay=PLAS,rough=.85); g.lathe([(0,y+h*.89),(r*.9,y+h*.87)][::-1],n=14,col='#4a3528',lay=SOIL)
def limon():
    g=G(); pot(g,.34,.42,'#d8cdbd'); g.tube([(0,.3,0),(.02,.8,0),(0,1.25,0)],.045,n=6,col='#7a5a44',lay=BARK,us=2); B=[(0,1.58,0,.50,.48,.50),(.22,1.42,.15,.32,.3,.3),(-.24,1.46,.1,.32,.3,.3)]; g.canopy(B,150,.42,[2,1],['#2c6030','#4a8638','#7aac4a'],2,wind=.3,shell=.6,dark=.35); rg=RG(8)
    for i in range(16): d=nrm(rg.normal(size=3)*A([1,.7,1])+A([0,0,.2])); g.sph(.062,A([0,1.54,0])+d*A([.5,.44,.5]),(1,1.3,1),n=9,col='#ffd84a',rough=.5,wind=.25)
    g.meta.update(r=.38,h=2.1); return g.done(dist=.45,aomin=.3)
def sogut():
    g=G(); trunkT(g,1.9,.19,7,.18,'#74604a',[(.9,2.5,.2),(-.7,2.5,.1),(.1,2.6,.8),(.2,2.6,-.7)]); B=[(.15,2.55,0,1.0,.45,.95),(.1,2.85,0,.65,.35,.6)]; g.canopy(B,150,.6,[2,1],['#4a7a34','#7aa044','#a8c058'],2,wind=.4,shell=.5,dark=.4); rg=RG(4)
    for k in range(66): a=k*2.399; q=.55+.62*rg.random()**.5; L=rg.uniform(1.2,1.9)*(.75+.3*q); p=A([.15+cos(a)*q,2.72-.28*q*q,sin(a)*q]); s=A([-sin(a),0,cos(a)]); g.card(p+A([cos(a)*.18,-L,sin(a)*.18]),s*L*.42,A([-cos(a)*.18,L,-sin(a)*.18]),14,['#6a9a3e','#8ab44c','#a9c85e'][k%3],n=A([cos(a)*.7,.55,sin(a)*.7]),wind=.0,w0=1.0,ao=.55+.4*(q-.5))
    g.meta.update(r=.5,h=3.2); return g.done(dist=.7,aomin=.3)
def kalpagac():
    g=G(); trunkT(g,1.15,.12,9,0,'#6e4c3c'); B=[]
    for x,y in heart_pts(16): B.append((x*.62,1.95-y*.72,0,.30,.28,.28))
    for x,y in heart_pts(8): B.append((x*.28,1.98-y*.32,0,.34,.32,.34))
    g.canopy(B,300,.42,[10,2,10],['#c43a62','#e8608a','#ff94b4','#ffc4d6'],3,wind=.28,shell=.62,dark=.40); g.meta.update(r=.4,h=3.0); return g.done(dist=.6,aomin=.3)
# ---- çiçekler
def lavanta():
    g=G(); rg=RG(2); ring(g,1.15,.55,3,h=.13,w=.2,col='#a49b90'); soil(g,1.07,.48,.05)
    for z in(-.24,.10):
        for i in range(7): g.tuft((-.85+i*.285+rg.uniform(-.04,.04),.05,z+rg.uniform(-.04,.04)),rg.uniform(.60,.75),.62,9,['#8f74e0','#a58af0','#7a5fd0'][i%3],n=3,seed=i+int(z*50)+40,wind=.6)
    g.meta.update(r=1.0,bx=[1.15,.55]); return g.done(dist=.4,aomin=.4)
def bush(g,B,n,size,cells,cols,fl,fn,fs,fc,seed=1): 
    g.canopy(B,n,size,cells,cols,seed,wind=.22,shell=.6,flatb=.35,dark=.32); rg=RG(seed+9); C=A(B); m=0
    while m<fn:
        b=C[rg.integers(len(C))]; d=nrm(rg.normal(size=3)*A([1,.7,1])+A([0,.35,.1])); p=b[:3]+d*b[3:]*1.04
        if d[1]<-.05 or ((((p-C[:,:3])/C[:,3:])**2).sum(1)<.95).any(): continue
        m+=1; no=nrm(d+A([0,.25,.15])); t=nrm(np.cross(no,rg.normal(size=3))); u=np.cross(t,no); s=fs*rg.uniform(.8,1.15); g.card(p-u*s/2+no*.03,t*s,u*s,fl,fc[rg.integers(len(fc))],n=no,wind=.22)
def ortanca():
    g=G(); B=[(0,.42,0,.62,.44,.56),(-.42,.32,.18,.38,.32,.36),(.44,.34,.12,.40,.33,.38),(.05,.30,.42,.40,.30,.32)]; bush(g,B,130,.42,[1,2],['#1f4a2c','#35692f','#5a8f40'],6,34,.34,['#8fa8f5','#a9bcff','#c0a4f0','#f2a8d0','#7f96ee']); g.meta.update(r=.72,h=.95); return g.done(dist=.5,aomin=.3)
def lale():
    g=G(); ring(g,1.0,.62,5,h=.13,w=.2,col='#a49b90'); soil(g,.93,.55,.05); rg=RG(6); cs=['#ff5f7a','#ffb03a','#ff8fc0','#fff0e0','#d85ae0']
    for i in range(23): a=i*2.399; q=math.sqrt((i+.5)/23)*.86; g.tuft((q*cos(a),.05,q*sin(a)*.55),rg.uniform(.48,.62),.48,7,cs[(i*7//5)%5],n=2,seed=i,wind=.4)
    g.meta.update(r=.9,bx=[1.0,.62]); return g.done(dist=.4,aomin=.4)
def papatya():
    g=G(); rg=RG(7)
    for i in range(22): a=i*2.399; q=math.sqrt((i+.5)/22)*.72; g.tuft((q*cos(a),0,q*sin(a)),rg.uniform(.2,.32),.32,13,'#4f8a38',n=2,seed=i,wind=.35)
    for i in range(34): a=i*2.399+.6; q=math.sqrt((i+.3)/34)*.74; h=rg.uniform(.26,.42); p=A([q*cos(a),h,q*sin(a)]); g.tube([(p[0]*.95,0,p[2]*.95),p],.006,n=3,col='#5a9a40',wind=.3); no=nrm(A([cos(a)*q*.4+rg.normal()*.12,1,sin(a)*q*.4+.4])); t=nrm(np.cross(no,A([rg.normal(),0,rg.normal()]))); u=np.cross(t,no); s=rg.uniform(.13,.19); g.card(p-u*s/2,t*s,u*s,5,'#ffffff',n=no,wind=.35)
    g.meta.update(r=.65,h=.45); return g.done(dist=.3,aomin=.45)
def aycicegi():
    g=G(); rg=RG(3)
    for i,(x,z,h) in enumerate(((-.42,-.05,1.35),(0,-.18,1.62),(.40,-.02,1.42),(-.18,.22,1.12),(.22,.25,1.02))):
        t=A([x*1.08,h,z+.05]); g.tube([(x,0,z),(x*1.05,h*.6,z-.02),t],.024,n=6,smooth=2,col='#5a8a3c',wind=.12); no=nrm(A([x*.3,.25,1.])); s=.46; r=nrm(np.cross(A([0,1,0]),no)); u=np.cross(no,r); g.card(t-u*s/2+no*.02,r*s,u*s,5,'#ffc42e',n=no,wind=.2); g.lathe([(0,.045),(.07,.04),(.115,.0)],t+no*.03,(75,0,0),n=16,col='#5a3420',lay=SOIL,wind=.2)
        for k in range(5): a=k*2.3+i; y=h*(.25+.13*k); d=A([cos(a),.1,sin(a)]); g.card((x,y,z),A([-sin(a),0,cos(a)])*.24,d*.34,11,['#4a8a3a','#66a448'][k%2],n=(0,1,.2),wind=.3,w0=.12,bend=.12)
    g.meta.update(r=.55,h=1.85); return g.done(dist=.4,aomin=.4)
def saksi():
    g=G(); rg=RG(5)
    for x,z,r,h,c,f,cc in((0,0,.24,.34,'#c4714e',4,['#ff9fb8','#ffd0dc']),(.40,.20,.17,.24,'#7fa8b8',6,['#ffd46a','#ffb45a']),(-.32,.28,.15,.20,'#e2d5c2',10,['#d3a8f5','#f0dcff'])):
        with g.at((x,0,z)): pot(g,r,h,c); bush(g,[(0,h+r*.75,0,r*1.25,r*.9,r*1.25)],34,r*1.5,[2,1],['#2c6030','#4a8638','#7aac4a'],f,12,r*.85,cc,int(r*100))
    g.meta.update(r=.48,h=.85); return g.done(dist=.35,aomin=.35)
def mantar():
    g=G(); rg=RG(4)
    for i,(x,z,h,r,c) in enumerate(((0,0,.62,.30,'#6fdcf5'),(.36,.14,.40,.20,'#ff8fc4'),(-.32,.18,.46,.22,'#b79bff'),(.10,.36,.24,.13,'#6fdcf5'),(-.12,-.30,.34,.17,'#ff8fc4'),(.42,-.22,.22,.12,'#b79bff'))):
        l=rg.uniform(-.1,.1); g.tube([(x,-.03,z),(x+l*.5,h*.6,z),(x+l,h,z)],r*.24,n=8,rad=[1.3,.85,.7],smooth=2,col='#f3ead8',rough=.7,em=.06); C=[c]*9; g.lathe([(r*.25,-.03),(r*.86,-.05),(r,-.01),(r*.97,.10*r/.3),(r*.8,.22*r/.3),(r*.5,.32*r/.3),(r*.2,.37*r/.3),(0,.38*r/.3)],(x+l,h,z),(rg.uniform(-9,9),0,rg.uniform(-9,9)),n=18,col=hx(c)*.95,rough=.45,em=.42)
        for k in range(7): a=k*2.4; q=.30+.09*k; g.sph(r*.085,(x+l+cos(a)*r*q,h+r*(1.24-q*q*1.15),z+sin(a)*r*q),(1,.5,1),n=6,col='#ffffff',em=.7)
        g.light((x+l,h+.05,z),.45*r/.2,.9*r/.2,c)
    for i in range(7): a=i*.9; g.tuft((.55*cos(a),0,.5*sin(a)),.22,.26,13 if i%2 else 3,'#4a8a50',n=2,seed=i)
    g.meta.update(r=.55,h=.9); return g.done(dist=.3,aomin=.4)
# ---- ışıklar
def jar(g,q,s=1.0,wire=0):
    with g.at(q,k=s):
        if wire: g.tube([(0,wire/s,0),(0,.13,0)],.009,n=4,col='#4a382c')
        g.torus(.085,.009,(0,.02,0),(90,0,0),n=14,m=5,a0=pi,a1=2*pi,col='#8a6a48',rough=.4); g.lathe([(0,-.30),(.105,-.30),(.125,-.27),(.125,-.07),(.085,-.02),(.085,.03),(0,.03)],n=14,col='#ffdca6',em=.42,rough=.15); g.torus(.09,.013,n=14,m=5,col='#b08a58',rough=.35); g.sph(.055,(0,-.19,0),(1,1.5,1),n=8,col='#fff0c0',em=1); g.light((0,-.17,0),1.3,1.2)
def kavanoz():
    g=G(); g.tube([(0,-.05,0),(0,1.35,0),(.10,1.72,0),(.34,1.82,0),(.50,1.70,0)],.034,n=7,smooth=4,col='#4a3a34',rough=.5); g.torus(.05,.012,(.50,1.68,0),(90,0,0),n=12,m=5,col='#4a3a34',rough=.45); jar(g,(.50,1.42,0),1.15,.22); g.cyl(.12,.07,n=12,col='#4a3a34',rough=.6); 
    for i in range(5): a=i*1.3; g.tuft((.18*cos(a),0,.18*sin(a)),.3,.3,3,'#4a8a45',n=2,seed=i)
    g.meta.update(r=.22,h=1.9); return g.done(dist=.3,aomin=.4)
def sokak():
    g=G(); c='#2f3440'; g.lathe([(0,0),(.17,0),(.17,.06),(.11,.12),(.085,.28),(.05,.34),(.04,1.9),(.055,1.94),(.04,1.98),(.04,2.12),(0,2.12)],n=14,col=c,rough=.42); 
    for sx in(-1,1): g.tube([(0,1.62,0),(sx*.12,1.75,0),(sx*.26,1.68,0),(sx*.22,1.60,0)],.014,n=5,smooth=4,col=c,rough=.4)
    g.lathe([(0,2.12),(.10,2.12),(.17,2.42),(.0,2.42)],n=6,col='#ffd792',em=.55,rough=.2); 
    for k in range(6): a=2*pi*k/6; g.tube([(.10*cos(a),2.12,.10*sin(a)),(.172*cos(a),2.43,.172*sin(a))],.010,n=4,col=c,rough=.4)
    g.lathe([(0,2.62),(.06,2.58),(.21,2.44),(.19,2.41),(0,2.41)],n=6,col=c,rough=.42,crease=20); g.sph(.03,(0,2.66,0),n=8,col='#d9b46a',rough=.3); g.sph(.05,(0,2.26,0),(1,1.4,1),n=8,col='#fff2cc',em=1); g.light((0,2.05,0),2.4,1.7); g.meta.update(r=.18,h=2.7); return g.done(dist=.3,aomin=.45)
def isikdirek():
    g=G(); H=1.95
    for x in(-1.3,1.3): g.tube([(x,-.05,0),(x,H,0)],.045,n=8,col=W2,lay=WOOD); g.sph(.06,(x,H+.03,0),n=8,col='#d9b46a',rough=.3); g.rock(.13,(x+.02,.03,.03),(1,.6,1),seed=int(x*10+50))
    for s,y0 in((.42,H-.06),(.62,H-.12)):
        P=[(-1.3+2.6*t,y0-s*4*t*(1-t),(.02 if s<.5 else -.03)) for t in np.linspace(0,1,13)]; g.tube(P,.009,n=4,col='#3a2c26')
        for i in range(1,12,1 if s<.5 else 2): p=A(P[i]); g.sph(.045,p-A([0,.07,0]),(1,1.25,1),n=8,col=['#ffcf8a','#ffcf8a','#ff9fc4','#8fe2f8'][i%4] if s>.5 else '#ffcf8a',em=1); g.light(p-A([0,.07,0]),.4,.42)
    g.meta.update(r=.6,h=2.0,bx=[1.4,.12]); return g.done(dist=.3,aomin=.4)
def ates():
    g=G(); ring(g,.46,.46,4,h=.17,w=.24,col='#7d7878'); g.lathe([(0,.05),(.4,.03)][::-1],n=16,col='#2a2222',lay=SOIL); 
    for k in range(5): a=k*1.257; g.tube([(.30*cos(a),.06,.30*sin(a)),(.03*cos(a+2),.36,.03*sin(a+2))],.045,n=7,col='#4a3226',lay=BARK,us=2)
    for k in range(6): a=k*1.05; g.sph(.05,(.15*cos(a),.08,.15*sin(a)),(1.2,.7,1),n=6,col='#ff7a2a',em=.9)
    g.light((0,.38,0),3.0,2.1,'#ff9a48',5); g.meta.update(r=.55,h=.6,fire=[0,.12,0]); return g.done(dist=.3,aomin=.35)
def kagitfener():
    g=G(); 
    for x,h,c,r in((0,1.5,'#ffb0a0',.24),(-.46,1.1,'#ffd98a',.19),(.42,1.2,'#d4b4ff',.20)):
        g.tube([(x,-.05,0),(x,h+.30,0),(x+.10,h+.40,.0),(x+.18,h+.34,0)],.018,n=5,smooth=3,col='#5a4034',lay=WOOD); q=(x+.18,h+.02,0); C=[]
        g.tube([(x+.18,h+.34,0),(x+.18,h+.2,0)],.006,n=3,col='#3a2c26'); P=[(.05,r*.86)]+[(r*sin(t)*(1+.025*(i%2)),r*.88*cos(t)) for i,t in enumerate(np.linspace(.3,pi-.3,13))]+[(.05,-r*.86)]; g.lathe(P[::-1],q,n=16,col=c,em=.50,rough=.9); g.cyl(.055,.02,A(q)+A([0,r*.84,0]),n=10,col='#5a4034'); g.cyl(.055,.02,A(q)+A([0,-r*.88,0]),n=10,col='#5a4034'); g.tube([A(q)-A([0,r*.88,0]),A(q)-A([0,r*.88+.16,0])],.012,n=4,rad=[.4,1.4],col='#ff8f8f'); g.light(q,1.1,1.5,c)
    g.meta.update(r=.5,h=1.9,bx=[.62,.2]); return g.done(dist=.3,aomin=.4)
def mumyolu():
    g=G(); rg=RG(2)
    for i in range(7):
        x=-1.05+i*.35; z=.10*sin(i*1.7); h=rg.uniform(.10,.20); g.lathe([(0,0),(.075,0),(.085,.02),(.085,.13),(.078,.14)],(x,0,z),n=12,col='#ffe6c4',em=.30,rough=.2); g.cyl(.05,h*.6,(x,.015,z),n=10,col='#fff2dc',em=.35); g.sph(.022,(x,h*.6+.055,z),(1,2,1),n=6,col='#ffe9a8',em=1); g.light((x,.13,z),.55,.6)
    g.meta.update(r=.5,h=.25,bx=[1.2,.2]); return g.done(dist=.25,aomin=.45)
def neonkalp():
    g=G(); P=[(x*.62,1.18-y*.62,0) for x,y in heart_pts(44)]; P.append(P[0]); g.tube(P,.032,n=6,cap=False,col='#ff7fb8',em=1); g.tube([(x*.80,1.18+(y-1.18)*.80,.0) for x,y,_ in P],.016,n=5,cap=False,col='#8fe6fb',em=1)
    for x in(-.36,.36): g.tube([(x,-.05,-.03),(x,1.0,-.03)],.022,n=6,col='#3a3a48',rough=.5)
    g.box((1.0,.07,.26),bv=.02,col='#3a3a48',rough=.5); g.light((0,1.1,.1),2.0,2.4,'#ff7fb8'); g.light((0,.5,.3),.9,.5,'#8fe6fb'); g.meta.update(r=.5,h=1.9,bx=[.6,.2]); return g.done(dist=.3,aomin=.45)
# ---- oturma
def slats(g,n,sz,p0,dp,r=(0,0,0),col=W1): [g.box(sz,A(p0,float)+A(dp,float)*i,r,bv=.012,col=col,lay=WOOD,us=.9,jit=.08) for i in range(n)]
def bank():
    g=G(); slats(g,4,(1.45,.045,.10),(0,.36,-.16),(0,0,.12)); slats(g,3,(1.45,.095,.035),(0,.50,-.235),(0,.125,-.022),(-10,0,0))
    for x in(-.60,.60): g.tube([(x,.0,.24),(x,.36,.20),(x,.40,-.20),(x,.88,-.30)],.024,n=6,smooth=3,col='#2f3440',rough=.42); g.tube([(x,0,-.28),(x,.36,-.18)],.022,n=6,col='#2f3440',rough=.42); g.tube([(x,.38,.20),(x,.60,.22),(x,.62,-.05),(x,.60,-.24)],.018,n=6,smooth=3,col='#2f3440',rough=.42)
    g.seat((-.32,.405,.02)); g.seat((.32,.405,.02)); g.meta.update(r=.6,h=.9,bx=[.76,.34]); return g.done(dist=.35,aomin=.4)
def sezlong():
    import hero; g=G()
    a=hero.lounger
    for x,c in((-.42,'#8fd0dc'),(.42,'#f3b4b4')):
        with g.at((x,0,0)):
            for sx in(-.24,.24): g.tube([(sx,.02,.42),(sx,.62,-.34)],.022,n=6,col=W2,lay=WOOD); g.tube([(sx,.02,-.40),(sx,.38,.36)],.022,n=6,col=W2,lay=WOOD)
            for y,z in((.36,.35),(.62,-.34),(.05,.40),(.05,-.38)): g.tube([(-.26,y,z),(.26,y,z)],.018,n=6,col=W2,lay=WOOD)
            Q=spline([(0,.36,.34),(0,.25,.18),(0,.22,.0),(0,.34,-.18),(0,.62,-.34)],4)[0]; 
            for s in(1,-1):
                V=[];N=[];U=[];F=[];T=np.gradient(Q,axis=0)
                for i,p in enumerate(Q): n=nrm(A([0,abs(T[i][2]),T[i][1]*(1 if T[i][2]<0 else -1)]))*s; [(V.append(p+A([xx,0,0])+n*.006),N.append(n),U.append((xx*2,i*.13))) for xx in(-.22,.22)]
                for i in range(len(Q)-1): F.append((2*i,2*i+1,2*i+3,2*i+2))
                g.raw(V,N,U,F,c,FAB,.95)
            g.seat((0,.26,.04))
    g.meta.update(r=.65,h=.7,bx=[.78,.48]); return g.done(dist=.3,aomin=.4)
def piknik():
    g=G(); n=10; S=1.7; V=[];F=[];C=[];U=[]
    for i in range(n+1):
        for j in range(n+1): x,z=(i/n-.5)*S,(j/n-.5)*S*.82; V.append((x,.025+.012*noise3(A([[x*4,0,z*4]]))[0],z)); U.append((x*2,z*2)); 
    for i in range(n):
        for j in range(n):
            q=len(g.b); c=['#f4ead9','#e0637a','#c84a64','#e0637a'][(i%2)*2+(j%2) if (i%2 or j%2) else 0]; k=[i*(n+1)+j,(i+1)*(n+1)+j,(i+1)*(n+1)+j+1,i*(n+1)+j+1]; g.raw([V[t] for t in k],[(0,1,0)]*4,[U[t] for t in k],[(0,1,2,3)],c,FAB,.95)
    with g.at((.42,.03,-.28),(0,20,0)):
        g.box((.46,.22,.30),bv=.03,col='#b98448',lay=FAB,rough=.9,us=2); g.box((.49,.05,.33),(0,.21,0),bv=.015,col='#9c6a38',lay=FAB,us=2); g.torus(.17,.016,(0,.24,0),(90,0,0),n=16,m=5,a0=pi,a1=2*pi,col='#8a5a30'); 
    for x,z,c in((-.10,-.38,'#fff4e6'),(.05,.10,'#fff4e6')): g.lathe([(0,0),(.08,0),(.13,.02),(.125,.025),(.08,.012),(0,.012)],(x,.03,z),n=18,col=c,rough=.4)
    for p,c in(((-.10,.075,-.38),'#e8a040'),((-.06,.075,-.36),'#e8a040'),((.05,.07,.10),'#d83a4a'),((.09,.07,.12),'#d83a4a'),((.03,.07,.14),'#d83a4a')): g.sph(.034,p,n=8,col=c,rough=.4)
    g.lathe([(0,0),(.05,0),(.05,.16),(.02,.22),(.02,.30),(0,.30)],(-.32,.03,-.32),n=12,col='#3a7a5a',rough=.15); 
    for x in(-.38,-.22): g.lathe([(0,0),(.035,0),(.035,.006),(.006,.01),(.006,.07),(.035,.10),(.035,.16)],(x,.03,-.16),n=10,col='#e6eef8',rough=.1)
    g.seat((-.42,.03,.22),h=.02); g.seat((.36,.03,.26),h=.02); g.meta.update(r=.9,h=.35,bx=[.85,.70],flat=1); return g.done(dist=.3,aomin=.5)
def hamak():
    g=G(); 
    for s in(-1,1): g.tube([(s*1.25,-.05,0),(s*1.38,1.25,0)],.065,n=8,rad=[1.1,.85],col='#7a5540',lay=BARK,us=2); g.tube([(s*1.33,1.05,0),(s*.86,.64,0)],.014,n=5,col='#e6d8b8'); [g.tube([(s*1.02,.76,0),(s*.80,.60+.02*abs(z),z*.36)],.008,n=4,col='#e6d8b8') for z in(-1,-.5,0,.5,1)]; g.tube([(s*.80,.62,-.38),(s*.80,.60,.38)],.022,n=6,col=W2,lay=WOOD)
    n=16;m=8
    for sd in(1,-1):
        V=[];U=[];C=[]
        for i in range(n+1):
            x=(i/n-.5)*1.6; y=.60-.27*(1-(x/.8)**2)
            for j in range(m+1): z=(j/m-.5)*.80; yy=y-.10*(1-(2*z/.8)**2)+.0; V.append((x,yy,z)); U.append((x*2,z*2)); C.append(hx(['#f3e6cf','#f3e6cf','#ff9f8a','#6fc4d0','#f3e6cf','#f3e6cf','#ffcf6e','#f3e6cf','#f3e6cf'][j]))
        g.raw(V,None,U,[(i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j) for i in range(n) for j in range(m)] if sd>0 else [(i*(m+1)+j,(i+1)*(m+1)+j,(i+1)*(m+1)+j+1,i*(m+1)+j+1) for i in range(n) for j in range(m)],A(C),FAB,.95,fix=False)
    g.box((.34,.09,.42),(-.62,.36,0),(0,0,-22),bv=.04,col='#fff6ea',lay=FAB,us=2); g.seat((-.20,.26,.10)); g.seat((.26,.26,.10)); g.meta.update(r=.8,h=1.3,bx=[1.45,.45]); return g.done(dist=.35,aomin=.4)
def kutuk():
    g=G(); rg=RG(3)
    def log(p,r,h):
        with g.at(p): g.lathe([(r*1.08,-.03),(r,.05),(r*.98,h-.03),(r*.94,h)],n=16,col='#7a5540',lay=BARK,us=1.4); g.lathe([(0,h+.004),(r*.86,h+.004),(r*.95,h-.004)][::-1],n=16,cols=['#6a4a36','#c08a55','#d9ab74'],lay=WOOD); g.torus(r*.5,.006,(0,h+.002,0),n=18,m=4,col='#a87548'); g.torus(r*.72,.005,(0,h+.002,0),n=18,m=4,col='#a87548')
    log((-.42,0,.0),.25,.34); log((.42,0,.04),.24,.32); log((0,0,-.12),.20,.46); g.lathe([(0,0),(.05,0),(.055,.10),(.05,.10),(.045,.01),(0,.01)],(-.02,.465,-.10),n=12,col='#8fd0dc',rough=.4)
    for x,z in((-.7,.12),(.66,-.12),(.2,-.36)): g.tuft((x,0,z),.26,.3,3,'#4a8a45',n=2,seed=int(x*10+20))
    g.seat((-.42,.345,.03)); g.seat((.42,.325,.07)); g.meta.update(r=.68,h=.5); return g.done(dist=.3,aomin=.4)
def koltuk():
    g=G(); r='#a97b4c'
    g.box((1.5,.20,.66),(0,.08,0),bv=.05,col=r,lay=FAB,rough=.9,us=1.6); g.box((1.5,.46,.13),(0,.24,-.30),(-8,0,0),bv=.055,col=r,lay=FAB,rough=.9,us=1.6)
    for x in(-.72,.72): g.box((.13,.36,.66),(x,.12,0),bv=.055,col=r,lay=FAB,rough=.9,us=1.6)
    for x in(-.62,.62): [g.cyl(.03,.10,(x,0,z),n=8,col=W3) for z in(-.24,.24)]
    for x in(-.31,.31): g.box((.60,.12,.52),(x,.25,.04),bv=.05,col='#efe6dc',lay=FAB,us=2); g.box((.56,.32,.13),(x,.36,-.20),(-14,0,0),bv=.06,col='#efe6dc',lay=FAB,us=2)
    g.box((.32,.30,.12),(-.46,.38,-.08),(-22,14,8),bv=.055,col='#6fb8cc',lay=FAB,us=2.2); g.box((.32,.30,.12),(.46,.38,-.08),(-22,-14,-8),bv=.055,col='#f39ab4',lay=FAB,us=2.2); g.seat((-.31,.375,.06)); g.seat((.31,.375,.06)); g.meta.update(r=.8,h=.8,bx=[.82,.38]); return g.done(dist=.35,aomin=.35)
def yumurta():
    g=G(); g.lathe([(0,0),(.46,0),(.46,.03),(.42,.05),(0,.05)],n=26,col='#4a4048',rough=.5); g.tube([(0,.03,-.40),(0,1.0,-.56),(0,1.72,-.40),(0,1.86,-.06),(0,1.80,.02)],.032,n=7,smooth=5,col='#4a4048',rough=.45); g.tube([(0,1.80,.02),(0,1.62,.02)],.010,n=4,col='#8a8088',rough=.4)
    for k in range(18): # hasır yumurta
        a=math.radians(62+k*(416/17)/1.55); P=[]
        for t in np.linspace(.10,pi-.10,12): P.append((.46*sin(t)*cos(a),.98+.64*cos(t)*(1.0),.02-.44*sin(t)*sin(a)*-1*-1))
        g.tube(P,.013,n=4,col='#c79a62',rough=.8)
    for y in(.55,.72,.90,1.08,1.26,1.42): q=math.sqrt(max(.02,1-((y-.98)/.64)**2)); g.torus(.46*q,.010,(0,y,.02),n=24,m=4,a0=math.radians(118),a1=math.radians(422),sc=(1,1,.956),col='#b98a52',rough=.8)
    g.sph(.38,(0,.62,.04),(1,.42,.95),n=14,col='#fff0e2',lay=FAB); g.box((.36,.34,.12),(0,.72,-.20),(-14,0,0),bv=.055,col='#f3a4ba',lay=FAB,us=2); g.seat((0,.74,.06)); g.meta.update(r=.52,h=1.9); return g.done(dist=.35,aomin=.4)
def masa():
    g=G(); g.lathe([(0,.56),(.40,.56),(.42,.575),(.42,.60),(.40,.615),(0,.615)],n=26,col='#f3ead8',rough=.6); g.lathe([(.22,0),(.05,.04),(.035,.3),(.05,.54),(.12,.56)],n=12,col='#8a9ab0',rough=.35)
    for s in(-1,1):
        with g.at((s*.66,0,0),(0,-s*90,0)):
            g.lathe([(0,.33),(.20,.33),(.22,.345),(.20,.37),(0,.37)],n=18,col='#f6c4cf',lay=FAB); [g.tube([(.16*cos(a),.34,.16*sin(a)),(.21*cos(a),0,.21*sin(a))],.013,n=5,col='#8a9ab0',rough=.35) for a in(.8,2.3,3.95,5.5)]; g.tube([(-.17,.35,-.12),(-.18,.72,-.20),(0,.82,-.23),(.18,.72,-.20),(.17,.35,-.12)],.013,n=5,smooth=4,col='#8a9ab0',rough=.35); g.tube([(x*.18,y,-.17-.05*(y-.35)/.4) for x,y in((-.6,.4),(0,.62),(.6,.4))],.009,n=4,smooth=4,col='#8a9ab0',rough=.35); g.seat((0,.375,.0))
    g.lathe([(0,0),(.045,0),(.05,.10),(.03,.14),(.04,.16)],(0,.615,0),n=12,col='#8fd0dc',rough=.3); 
    for k in range(5): a=k*1.26; rose3d(g,(.05*cos(a),.86+.02*(k%2),.05*sin(a)),.055,['#ff9fb8','#fff0e0'][k%2],(cos(a)*.5,1,sin(a)*.5),k); g.tube([(0,.74,0),(.05*cos(a),.86,.05*sin(a))],.005,n=3,col='#5a9a40')
    for s in(-1,1): g.lathe([(0,0),(.075,0),(.09,.012),(0,.008)],(s*.24,.617,.05),n=14,col='#ffffff',rough=.3); g.lathe([(0,0),(.03,0),(.045,.055),(.04,.055),(.03,.01),(0,.01)],(s*.24,.625,.05),n=12,col='#ffffff',rough=.3)
    g.meta.update(r=.85,h=1.0,bx=[.95,.45]); return g.done(dist=.3,aomin=.4)
# ---- yapılar
def gramofon():
    g=G(); g.box((.62,.44,.48),bv=.02,col=W3,lay=WOOD); g.box((.68,.04,.54),(0,.44,0),bv=.012,col=W2,lay=WOOD); g.box((.46,.14,.40),(0,.48,0),bv=.02,col='#7a3f2a',lay=WOOD,rough=.4); g.cyl(.17,.02,(-.02,.62,.0),n=24,col='#1c1a22',rough=.25); g.cyl(.055,.024,(-.02,.622,0),n=14,col='#e0637a',rough=.5); g.tube([(.18,.62,-.12),(.18,.68,-.12),(.02,.655,.03)],.009,n=5,col='#d9b46a',rough=.3)
    C=A([.02,1.02,-.05]); d=nrm(A([.25,.42,.85])); R=np.stack([nrm(np.cross(d,A([0,1,0]))),d,np.cross(nrm(np.cross(d,A([0,1,0]))),d)],1)
    g.tube([(.16,.60,-.14),(.16,.82,-.22),(.06,1.0,-.22),C],.030,n=8,smooth=4,rad=[.6,.7,.9,1.3],col='#d9b46a',rough=.28)
    with g.at(C,R): 
        pr=[(.04,0),(.055,.10),(.10,.22),(.20,.34),(.34,.42),(.40,.43)]; g.lathe(pr,n=20,col='#d9a94a',rough=.28); g.lathe([(r-.008,y) for r,y in pr][::-1],n=20,col='#f3cf7a',rough=.28); g.torus(.40,.014,(0,.43,0),n=24,m=5,col='#f3cf7a',rough=.28)
    for i,(x,y,z,c) in enumerate(((.55,1.45,.35,'#6fdcf5'),(-.45,1.35,.35,'#ff8fc4'),(.18,1.72,.40,'#ffd27a'))): g.light((x,y,z),.18,.3,c,3)
    g.meta.update(r=.42,h=1.6,note=[.15,1.4,.35]); return g.done(dist=.35,aomin=.35)
def araba():
    g=G(); g.lathe([(0,.045),(1.18,.045),(1.24,.03),(1.24,0)][::-1],n=40,sc=(1,1,.72),col='#77727a',lay=STONE,rough=.85); 
    for a in np.linspace(0,2*pi,16,endpoint=False): g.sph(.032,(1.20*cos(a),.05,.86*sin(a)),(1,.6,1),n=6,col='#ffcf8a',em=1); g.light((1.20*cos(a),.06,.86*sin(a)),.22,.3)
    g.meta.update(r=1.15,h=.8,bx=[1.24,.90],car=[0,.045,0]); return g.done(dist=.3,aomin=.5)
def kulube():
    g=G(); W,D,H=1.9,1.6,1.25
    g.box((W+.24,.18,D+.24),bv=.03,col='#8d8a86',lay=STONE); g.box((W,H,D),(0,.16,0),bv=.02,col='#efe2cc',lay=PLAS)
    for z in(-D/2+.01,D/2-.01): g.plate([(-W/2,H+.16,z),(W/2,H+.16,z),(0,H+1.02,z)],[(0,1,2)] if z>0 else [(1,0,2)],'#efe2cc',PLAS); 
    sl=math.degrees(math.atan2(.86,W/2)); L=math.hypot(.86,W/2)+.22
    for s in(-1,1):
        with g.at((0,H+1.04,0),(0,0,-s*sl)):
            for r_ in range(8):
                for c in range(9): t=.02+r_*(L/8); jj=((r_*37+c*17)%7-3)*.012; g.box((L/8*1.35,.032,(D+.42)/9*.95),(s*(t+L/16),.02-r_*.0,-(D+.42)/2+(c+.5)*(D+.42)/9),(0,0,-s*5),bv=.008,col=hx('#b0563e')*(1+jj*3),lay=WOOD,rough=.85)
    g.tube([(0,H+1.10,-D/2-.24),(0,H+1.10,D/2+.24)],.045,n=6,col=W3,lay=WOOD)
    for s in(-1,1): g.tube([(0,H+1.06,D/2+.20),(s*(W/2+.20),H+.02,D/2+.20)],.04,n=5,col=W3,lay=WOOD); 
    for x in(-W/2,W/2): [g.box((.09,H,.09),(x,.16,z),bv=.012,col=W3,lay=WOOD) for z in(-D/2,D/2)]
    F=D/2+.012; P=[(-.24,0),(.24,0),(.24,.62)]+[(.24*cos(t),.62+.20*sin(t)) for t in np.linspace(0,pi,9)[1:-1]]+[(-.24,.62)]
    g.poly([(x*1.2,-y*1.07) for x,y in P],.04,(-.42,.17,F-.01),(90,0,0),bv=.01,col=W3,lay=WOOD); g.poly([(x,-y) for x,y in P],.07,(-.42,.18,F-.01),(90,0,0),bv=.012,col='#3f7a86',lay=WOOD); g.sph(.025,(-.26,.55,F+.07),n=8,col='#d9b46a',rough=.3); g.box((.66,.07,.34),(-.42,.0,F+.22),bv=.02,col='#8d8a86',lay=STONE); g.box((.7,.10,.2),(-.42,.08,F+.10),bv=.02,col='#8d8a86',lay=STONE)
    def win(p,r,w=.46,h=.44):
        with g.at(p,(0,r,0)): g.box((w+.10,h+.10,.05),(0,-.05,0),bv=.012,col=W3,lay=WOOD); g.box((w,h,.05),(0,0,.012),bv=.004,col='#ffc873',em=.85); g.box((.022,h,.02),(0,0,.045),bv=.002,col=W3); g.box((w,.022,.02),(0,h/2,.045),bv=.002,col=W3); g.box((w+.2,.12,.16),(0,-.16,.08),bv=.015,col=W2,lay=WOOD); g.light((0,h/2,.14),1.0,1.0); [g.card((x*.09-.18,-.05,.10),(.24,0,0),(0,.22,.06),c,k,n=(0,.7,1),wind=.2) for x,(c,k) in enumerate(((5,'#ffffff'),(6,'#ff9fb8'),(5,'#ffd46a'),(6,'#d3a8f5'),(5,'#ff9f9f')))]
    win((.42,.62,D/2),0); win((W/2,.62,0),90); win((-W/2,.62,0),-90); g.cyl(.15,.05,(0,H+.50,D/2-.02),(90,0,0),n=18,col=W3); g.cyl(.115,.06,(0,H+.50,D/2-.02),(90,0,0),n=18,col='#ffc873',em=.85); g.light((0,H+.5,D/2+.1),.6,.7)
    with g.at((-.50,H+.55,-.30)): g.box((.26,.75,.26),bv=.015,col='#8d8a86',lay=STONE); g.box((.33,.07,.33),(0,.74,0),bv=.015,col='#77727a',lay=STONE)
    # kapı üstü tabela: açık kitap + merdiven dibi kitaplar
    with g.at((-.42,1.26,F+.12)): g.box((.40,.06,.10),(-.10,0,0),(0,0,12),bv=.02,col='#fff4e0'); g.box((.40,.06,.10),(.10,0,0),(0,0,-12),bv=.02,col='#fff4e0')
    for i,c in enumerate(('#c8485a','#3f7ab0','#e0a040')): g.box((.26,.055,.19),(.62,.02+i*.055,D/2+.34),(0,i*17-15,0),bv=.008,col=c)
    for k in range(5): g.card((W/2+.02,.25+.25*k,-.55+.18*k),(0,0,.5),(0,.5,0),1,'#3f7a3a',n=(1,.2,.2),wind=.15)
    g.meta.update(r=1.15,h=2.4,bx=[1.12,.98]); return g.done(dist=.6,aomin=.32)
def kapi():
    g=G(); rg=RG(4); n=13
    for i in range(n):
        a=pi*(i+.5)/n; x,y=.86*cos(a),.95+.92*sin(a) ; 
        g.box((.30,.32,.42),(x,y-.16,0),(0,0,math.degrees(a)-90),bv=.05,col=hx('#9a97b4')*rg.uniform(.85,1.1) if i<n/2 else hx('#6f6890')*rg.uniform(.85,1.1),lay=STONE,base=True)
    for s in(-1,1):
        for k in range(3): g.box((.34,.33,.44),(s*.86,k*.325,0),(0,rg.uniform(-4,4),0),bv=.05,col=hx('#9a97b4' if s>0 else '#6f6890')*rg.uniform(.85,1.1),lay=STONE)
    g.lathe([(0,.0),(1.3,.0),(1.34,-.02)][::-1],(0,.07,.1),n=30,sc=(1,1,.62),col='#85809c',lay=STONE); g.lathe([(1.34,0),(1.34,.05),(1.3,.07)],(0,0,.1),n=30,sc=(1,1,.62),col='#85809c',lay=STONE)
    P=[(.70*cos(t),.95+.76*sin(t)) for t in np.linspace(0,pi,17)]+[(-.70,.07),(.70,.07)]; c=A([0,.95]); V=[(0,.95,0)]+[(x,y,0) for x,y in P]; m=len(P)
    for z,s in((.03,1),(-.03,-1)): g.raw([(x,y,z) for x,y,_ in V],[(0,0,s)]*len(V),[(x,y) for x,y,_ in V],[(0,1+i,1+(i+1)%m,1+(i+1)%m) for i in range(m)],A([hx('#e8fbff')]+[hx('#5fd0ff')*(.5+.5*(x/.7*.5+.5))+hx('#8a4ae0')*(.5-.5*(x/.7*.5+.5)) for x,y in P]),NEUT,.4,em=.75)
    for k in range(7): a=pi*(k+.5)/7; g.sph(.035,(.86*cos(a),.95+.92*sin(a),.23),n=6,col='#8fe6fb' if k<4 else '#c79bff',em=1); g.light((.86*cos(a),.95+.92*sin(a),.25),.3,.4,'#8fe6fb' if k<4 else '#c79bff')
    g.light((0,.9,.3),1.8,2.2,'#a49bff'); [g.tuft((x,0,.35),.35,.4,3,'#3f8a6a',n=2,seed=int(x*9+30)) for x in(-1.1,1.12,-.95)]; g.meta.update(r=1.1,h=2.0,bx=[1.25,.6],portal=[0,.95,.05]); return g.done(dist=.4,aomin=.35)
def hedge(g,a,b,h=.52,w=.24,seed=0):
    a,b=A(a,float),A(b,float); L=np.linalg.norm(b-a); d=(b-a)/L; ang=math.degrees(math.atan2(-d[1],d[0])); c=(a+b)/2
    with g.at((c[0],0,c[1]),(0,ang,0)):
        g.box((L+w,h*.92,w*.86),bv=.05,col='#24502c',rough=1); rg=RG(seed+int(L*100)); n=int(L*30+8)
        for i in range(n):
            f=rg.integers(5); x=rg.uniform(-.5,.5)*(L+w); s=.24; no=[A([0,1,0]),A([0,1,0]),A([0,.25,1]),A([0,.25,-1]),A([(1 if x>0 else -1),.3,0])][f]; p=[A([x,h,rg.uniform(-.4,.4)*w])]*2+[A([x,rg.uniform(.08,1)*h,w/2]),A([x,rg.uniform(.08,1)*h,-w/2]),A([(L+w)/2*(1 if x>0 else -1),rg.uniform(.1,1)*h,rg.uniform(-.4,.4)*w])]; p=p[f]; fn=nrm(no+rg.normal(size=3)*.35); t=nrm(np.cross(fn,rg.normal(size=3))); u=np.cross(t,fn); g.card(p-u*s/2+no*.02,t*s,u*s,2,['#2f6a34','#4a8a3c','#6aa44a'][rg.integers(3)],n=nrm(no+A([0,.4,0])),wind=.08,ao=.45+.55*min(1,p[1]/h))
def labirent():
    g=G(); S=1.15; W_=[((-S,-S),(S,-S)),((-S,-S),(-S,S)),((S,-S),(S,S)),((-S,S),(-.28,S)),((.28,S),(S,S)),((-.62,-.62),(.62,-.62)),((-.62,-.62),(-.62,.25)),((.62,-.15),(.62,.62)),((-.62,.62),(.62,.62)),((0,-.62),(0,-.1))]
    for i,(a,b) in enumerate(W_): hedge(g,a,b,seed=i)
    g.box((2.5,.03,2.5),(0,0,0),bv=.005,col='#cdb68e',lay=SOIL,rough=.95); 
    for s in(-1,1): g.cyl(.07,.62,(s*.34,0,S),n=10,col='#8d8a86',lay=STONE); g.sph(.075,(s*.34,.68,S),n=10,col='#6ff0cc',em=.9); g.light((s*.34,.68,S),.7,.7,'#6ff0cc')
    for x,z,c in((.32,.25,'#5fe3c0'),(-.32,.38,'#8fc4ff'),(.32,-.90,'#ffd27a')): g.box((.20,.07,.20),(x,.03,z),(0,20*x,0),bv=.03,col=c,em=.45); g.light((x,.12,z),.4,.5,c)
    g.meta.update(r=1.35,h=.7,bx=[1.32,1.32]); return g.done(dist=.4,aomin=.3)
def cadir():
    g=G(); n=12; R=1.05; ap=A([0,2.05,0])
    for k in range(n):
        a0,a1=2*pi*k/n+pi/2-pi/n+pi/n,2*pi*(k+1)/n+pi/2; 
        if k in(0,n-1): continue
        c=['#6a4fb8','#f0dcc8'][k%2]; p=lambda a,r,y:A([cos(a)*r,y,sin(a)*r]); g.plate([p(a0,R,0),p(a1,R,0),p(a1,R*.98,.78),p(a0,R*.98,.78)],[(1,0,3,2)],c,FAB,.95,two=True)
    for k in range(n): a0,a1=2*pi*k/n+pi/2,2*pi*(k+1)/n+pi/2; c=['#6a4fb8','#f0dcc8'][k%2]; q0,q1=[A([cos(a)*R*1.10,.76,sin(a)*R*1.10]) for a in(a0,a1)]; m0,m1=[A([cos(a)*R*.42,1.42,sin(a)*R*.42]) for a in(a0,a1)]; g.plate([q0,q1,m1,m0,ap],[(1,0,3,2),(2,3,4)],c,FAB,.95,two=True); mid=(q0+q1)/2-A([0,.16,0]); g.plate([q0,q1,mid],[(1,0,2)],'#ffd27a',FAB,.95,two=True)
    g.sph(.075,(0,2.1,0),n=10,col='#ffd27a',rough=.3); g.tube([(0,2.1,0),(0,2.45,0)],.012,n=5,col='#8a6a48'); g.plate([(0,2.44,0),(0,2.24,0),(.34,2.34,.04)],[(0,1,2)],'#ff8fc4',FAB,two=True)
    a=pi/2
    for s in(-1,1): P=[(s*.30,.0,R*.98),(s*.40,.35,R*1.03),(s*.12,.80,R*1.02)]; g.tube(P,.05,n=6,rad=[1.2,1,.5],smooth=3,col='#ff9fb8',lay=FAB)
    g.lathe([(0,.012),(R,.012)][::-1],n=20,col='#7a3f5a',lay=FAB); g.cyl(.24,.34,(0,0,.1),n=16,col='#8a4a6a',lay=FAB); g.sph(.15,(0,.50,.1),n=14,col='#ffb4dc',em=.75,rough=.1); g.torus(.10,.02,(0,.36,.1),n=14,m=5,col='#d9b46a',rough=.3); g.light((0,.5,.3),2.2,1.7,'#ffa0d0')
    for k in range(12): a=2*pi*k/12+pi/2; p=(cos(a)*R*1.12,.80,sin(a)*R*1.12); g.sph(.03,p,n=6,col='#ffcf8a',em=1); g.light(p,.25,.32)
    g.meta.update(r=1.2,h=2.4); return g.done(dist=.5,aomin=.35)
def kursu():
    g=G(); g.lathe([(0,.12),(1.05,.12),(1.10,.10),(1.10,0)][::-1],n=6,col='#a98a70',lay=PLANK,crease=20)
    for k in range(6):
        a=2*pi*k/6; g.box((.09,1.5,.09),(cos(a)*.95,.1,sin(a)*.95),(0,-math.degrees(a),0),bv=.015,col='#f3ece0',lay=WOOD); a1=2*pi*(k+1)/6
        if k!=1: [g.tube([(cos(a)*.95,y,sin(a)*.95),(cos(a1)*.95,y,sin(a1)*.95)],.022,n=5,col='#f3ece0',lay=WOOD) for y in(.42,.20)]; [g.tube([(cos(a)*.95*(1-t)+cos(a1)*.95*t,.20,sin(a)*.95*(1-t)+sin(a1)*.95*t),(cos(a)*.95*(1-t)+cos(a1)*.95*t,.42,sin(a)*.95*(1-t)+sin(a1)*.95*t)],.014,n=4,col='#f3ece0') for t in(.2,.4,.6,.8)]
        g.plate([(cos(a)*1.18,1.52,sin(a)*1.18),(cos(a1)*1.18,1.52,sin(a1)*1.18),(cos(a1)*.5,1.98,sin(a1)*.5),(cos(a)*.5,1.98,sin(a)*.5),(0,2.22,0)],[(1,0,3,2),(2,3,4)],['#d8788a','#e8909c'][k%2],WOOD,.8,two=True); g.tube([(cos(a)*1.18,1.52,sin(a)*1.18),(cos(a1)*1.18,1.52,sin(a1)*1.18)],.03,n=5,col='#f3ece0'); g.light((cos(a)*.95,1.42,sin(a)*.95),.35,.4); g.sph(.04,(cos(a)*.95,1.40,sin(a)*.95),n=6,col='#ffcf8a',em=1)
    P=[(x*.10,2.36-y*.10,0) for x,y in heart_pts(20)]; g.poly([(x*.12,y*.12) for x,y in heart_pts(24)],.05,(0,2.34,-.025),(90,0,0),bv=.015,col='#ffd27a',rough=.3); void=P
    g.lathe([(.20,.12),(.06,.18),(.05,.62),(.10,.66)],n=12,col=W3,lay=WOOD); 
    with g.at((0,.68,0),(28,0,0)): g.box((.62,.035,.46),bv=.01,col=W2,lay=WOOD); g.box((.27,.045,.38),(-.135,.035,0),(0,0,5),bv=.012,col='#fff4e0',em=.12); g.box((.27,.045,.38),(.135,.035,0),(0,0,-5),bv=.012,col='#fff4e0',em=.12); g.box((.02,.05,.40),(0,.04,0),bv=.004,col='#c8485a'); [g.box((.19,.003,.010),(s*.135,.083,-.12+.05*i),bv=.0005,col='#a890a0') for s in(-1,1) for i in range(5)]
    g.light((0,1.2,.1),1.3,1.2); g.meta.update(r=1.15,h=2.4); return g.done(dist=.5,aomin=.38)
def magara():
    g=G(); rg=RG(6)
    for i in range(11): a=pi*i/10; g.rock(.5,(1.0*cos(a),.05+1.05*sin(a),-.1-.12*sin(a)),(.95,.85,1.25),seed=i+3,col=hx('#6d6a86')*rg.uniform(.85,1.12),rr=(0,rg.uniform(0,90),0),n=2)
    for i in range(6): a=pi*i/5; g.rock(.62,(.85*cos(a),.5*sin(a),-.75),(1,1.1,1),seed=i+40,col='#5a5774',n=2)
    [g.rock(q,(x,y,-1.0),(1.1,1,.9),seed=int(70+x*9),col='#5a5774',n=2) for x,y,q in((-.45,.35,.55),(.45,.35,.55),(0,.85,.55))]; g.lathe([(0,.02),(.75,.02)][::-1],(0,0,.0),n=20,sc=(1,1,1.2),col='#2a2850',lay=STONE); g.lathe([(0,0),(.62,0)][::-1],(0,.55,-.32),(90,0,0),n=18,col='#2a2a6a',em=.35)
    def cry(p,h,r,c,t):
        g.lathe([(r*.7,0),(r,h*.72),(0,h)],p,t,n=6,crease=5,col=c,em=.55,rough=.15); 
    for p,h,r,c,t in(((-.52,0,.30),.62,.10,'#6fdcf5',(8,0,14)),((-.70,0,.12),.42,.08,'#6fdcf5',(-6,0,24)),((-.36,0,.36),.34,.07,'#a4ecff',(14,0,-6)),((.52,0,.28),.66,.11,'#ff8fc4',(8,20,-14)),((.72,0,.14),.40,.08,'#ff8fc4',(0,0,-24)),((.34,0,.38),.30,.06,'#ffc0de',(16,0,8)),((0,1.62,-.05),.40,.09,'#ffd27a',(0,0,4)),((.18,1.55,-.05),.28,.07,'#ffd27a',(0,0,-20))): cry(p,h,r,c,t); g.light((p[0],p[1]+h*.6,p[2]+.05),.9*h/.5,1.5*h,c)
    P=[(x,.62+.16*sin(x*7),.02) for x in np.linspace(-.5,.5,22)]; g.tube(P,.016,n=5,cap=False,col='#6fdcf5',em=1); g.tube([(x,.62-.16*sin(x*7),.04) for x in np.linspace(-.5,.5,22)],.016,n=5,cap=False,col='#ff8fc4',em=1); [g.tuft((x,0,.45),.3,.34,3,'#3f7a6a',n=2,seed=int(x*9+30)) for x in(-1.25,1.2,-.95)]; g.meta.update(r=1.3,h=1.8,bx=[1.4,.95]); return g.done(dist=.5,aomin=.3)
# ---- yollar
def ahsapyol(): 
    g=G(); [g.box((.92,.05,.155),(0,.01,-.42+i*.168),(0,((i*7)%5-2)*.8,0),bv=.012,col=W1,lay=WOOD,jit=.12) for i in range(6)]; [g.box((.07,.03,1.0),(x,-.01,0),bv=.005,col='#4a3226') for x in(-.34,.34)]; g.meta.update(r=.5,bx=[.47,.50],flat=1); return g.done(dist=.2,aomin=.5)
def cakil():
    g=G(); rg=RG(3); 
    for i in range(62): a=i*2.399; q=math.sqrt((i+.5)/62)*.54; s=rg.uniform(.045,.085); g.rock(s,(q*cos(a),.012,q*sin(a)),(1,.42,.8),seed=i%9,rr=(0,rg.uniform(0,360),0),col=['#b9b0a6','#a39a94','#cbbfae','#8f8a8c'][i%4],n=1,amp=.12)
    g.lathe([(0,.008),(.52,.004)][::-1],n=18,col='#7a6a58',lay=SOIL); g.meta.update(r=.5,flat=1); return g.done(dist=.12,aomin=.5)
def tugla():
    g=G()
    for i in range(6):
        for j in range(3): x=-.33+j*.33+(.165 if i%2 else 0)-.08; g.box((.31,.05,.15),(x,.005,-.42+i*.167),bv=.014,col=hx('#b0583f')*(1+((i*5+j*3)%5-2)*.06),lay=PLAS,rough=.9)
    g.meta.update(r=.5,bx=[.52,.50],flat=1); return g.done(dist=.15,aomin=.5)
def kalptas():
    g=G(); g.poly([(x*.46,y*.50) for x,y in heart_pts(36)],.09,(0,-.02,0),bv=.03,col='#d8a0a8',lay=STONE,rough=.8); g.poly([(x*.30,y*.33) for x,y in heart_pts(30)],.012,(0,.07,-.01),bv=.005,col='#e8bcc0',lay=STONE); g.meta.update(r=.45,flat=1); return g.done(dist=.2,aomin=.5)
# ---- su
def golet():
    g=G(); ring(g,1.42,1.0,9,h=.20,w=.34,col='#8d8a86'); g.lathe([(0,-.20),(.7,-.16),(1.0,.02)][::-1],n=30,sc=(1.34,1,.92),col='#3a4a44',lay=SOIL); rg=RG(3)
    for x,z,r in((-.55,.25,.20),(-.30,.42,.15),(.62,-.22,.21),(.35,-.42,.14),(.75,.18,.13)):
        g.lathe([(0,.012),(r,.012)][::-1],(x,.055,z),(0,rg.uniform(0,360),0),n=16,a0=.2,a1=6.1,col=['#4a9a50','#5aac58'][int(r*100)%2],rough=.5)
        if r>.16: rose3d(g,(x,.075,z),r*.52,'#ffc4dc',(0,1,.1),int(r*100))
    for i in range(9): a=2.4+i*.16; g.tuft((1.22*cos(a),.03,.85*sin(a)),rg.uniform(.6,.95),.42,13,'#5a9040',n=2,seed=i,wind=.7)
    for i in range(5): a=5.4+i*.3; g.tuft((1.55*cos(a),0,1.12*sin(a)),.34,.42,3,'#4a8a45',n=2,seed=i)
    g.meta.update(r=1.35,bx=[1.48,1.06],water=[[0,.06,0,1.30,.90]]); return g.done(dist=.5,aomin=.35)
def cesme():
    g=G(); st='#d8cfc4'; g.lathe([(0,0),(1.0,0),(1.0,.05),(.92,.09),(.94,.36),(1.0,.40),(1.0,.46),(.86,.46),(.84,.14),(0,.14)],n=36,col=st,lay=PLAS,rough=.8); g.lathe([(0,.14),(.20,.14),(.16,.24),(.10,.34),(.09,.72),(.15,.80),(.50,.90),(.54,.96),(.48,.97),(.14,.88),(.09,.92),(.07,1.18),(.10,1.22),(.26,1.28),(.28,1.32),(.24,1.33),(.05,1.28),(.04,1.40),(0,1.42)],n=30,col=st,lay=PLAS,rough=.8)
    g.poly([(x*.12,y*.12) for x,y in heart_pts(24)],.07,(0,1.52,-.035),(90,0,0),bv=.02,col='#e8b45a',rough=.3); g.light((0,.5,0),.8,.6,'#8fe2ff',3); g.meta.update(r=1.0,h=1.7,water=[[0,.38,0,.86,.86],[0,.945,0,.48,.48]],jets=[[0,1.36,0,.26,1.3],[0,.95,0,.52,.42]]); return g.done(dist=.45,aomin=.4)
def selale():
    g=G(); rg=RG(8)
    for i,(x,y,z,s) in enumerate(((-.85,.25,-.2,.62),(.85,.22,-.2,.60),(-.55,.75,-.55,.62),(.6,.72,-.55,.60),(0,.95,-.85,.80),(-.35,1.35,-.75,.45),(.40,1.32,-.75,.42),(0,.35,-.75,.8),(-1.1,.08,.35,.32),(1.12,.08,.35,.30),(-.95,.05,.8,.26),(.95,.05,.82,.26),(-.5,.04,1.12,.24),(.5,.04,1.12,.24),(0,.04,1.2,.22))): g.rock(s,(x,y,z),(1,.95,.9),seed=i+11,col=hx('#8a8684')*rg.uniform(.86,1.1),rr=(0,rg.uniform(0,360),0),n=2)
    g.lathe([(0,-.05),(.85,.0)][::-1],(0,.02,.45),n=22,sc=(1,1,.8),col='#3a4a44',lay=SOIL)
    for i in range(9): a=rg.uniform(0,6.28); g.tuft(((-1 if i%2 else 1)*rg.uniform(.7,1.15),rg.uniform(.1,.6)*(i%3>0)+.1,rg.uniform(-.2,.4)),.38,.44,3,['#4a8a45','#5fa04a'][i%2],n=2,seed=i)
    for x in(-.62,.62): g.card((x,.55,-.02),(.5,0,.1),(0,.75,-.12),14,'#5a9a44',n=(0,.4,1),w0=.6,wind=0)
    g.meta.update(r=1.35,h=1.8,bx=[1.35,1.4],water=[[0,.07,.45,.86,.70]],fall=[[0,1.42,-.42,.36,1.32,.34]]); return g.done(dist=.55,aomin=.3)
def kusbanyosu():
    g=G(); st='#cfc6bc'; g.lathe([(0,0),(.24,0),(.24,.05),(.15,.10),(.08,.18),(.07,.62),(.12,.70),(.38,.80),(.42,.87),(.36,.87),(.12,.78),(0,.77)],n=26,col=st,lay=STONE,rough=.85); g.sph(.05,(.32,.93,.12),(1.3,1,1),n=8,col='#6fb8e8'); g.sph(.032,(.37,.99,.14),n=8,col='#6fb8e8'); g.lathe([(.010,0),(0,.03)],(.40,.99,.15),(0,0,-90),n=5,col='#ffb03a'); [g.tuft((.28*cos(a),0,.28*sin(a)),.22,.28,5 if k%2 else 13,'#ffffff' if k%2 else '#5a9040',n=2,seed=k) for k,a in enumerate(np.linspace(0,5.6,7))]; g.meta.update(r=.32,h=1.0,water=[[0,.85,0,.35,.35]]); return g.done(dist=.35,aomin=.4)
# ---- süs
def cit():
    g=G(); [g.box((.10,.52,.032),(-.55+i*.22,0,0),bv=.012,col='#f6f0e6',lay=WOOD,rough=.8,taper=(1,1)) for i in range(6)]; [g.box((.071,.071,.032),(-.55+i*.22,.485,0),(0,0,45),bv=.008,col='#f6f0e6',lay=WOOD) for i in range(6)]; [g.box((1.28,.065,.03),(0,y,-.03),bv=.01,col='#ece4d6',lay=WOOD) for y in(.14,.36)]; rg=RG(2)
    for i in range(7): x=rg.uniform(-.6,.6); y=rg.uniform(.1,.45); s=.22; g.card((x,y,.03),(s,0,0),(0,s,0),10 if i%2 else 2,'#ffc0d6' if i%2 else '#4a8a3c',n=(0,.4,1),wind=.1)
    g.meta.update(r=.4,h=.55,bx=[.66,.07]); return g.done(dist=.3,aomin=.45)
def kemer():
    g=G(); W=.72; H=1.75
    for z in(-.16,.16): P=[(-W,-.05,z),(-W,H*.62,z)]+[(-W*cos(t),H*.62+W*.86*sin(t),z) for t in np.linspace(.25,pi-.25,7)]+[(W,H*.62,z),(W,-.05,z)]; g.tube(P,.026,n=6,smooth=2,col='#f3ece0',lay=WOOD)
    for y in(.3,.6,.9): [g.tube([(s*W,y,-.16),(s*W,y,.16)],.014,n=5,col='#f3ece0') for s in(-1,1)]
    B=[]; 
    for t in np.linspace(-.35,pi+.35,15): x=-W*cos(t) if 0<t<pi else (-W if t<=0 else W); y=H*.62+(W*.86*sin(t) if 0<t<pi else -abs(t if t<0 else t-pi)*1.6); B.append((x,y,0,.20,.19,.24))
    for s in(-1,1): B.append((s*W,.28,.05,.17,.24,.2))
    g.canopy(B,190,.30,[2,1],['#2c6030','#4a8638','#6fa446'],3,wind=.18,shell=.6,dark=.38); rg=RG(4)
    for i in range(46): b=B[rg.integers(len(B))]; d=nrm(rg.normal(size=3)+A([0,.1,.35])); p=A(b[:3])+d*A(b[3:])*1.05; rose3d(g,p,rg.uniform(.05,.085),['#ff8fb0','#ffc0d0','#ff6f96','#fff0ea'][i%4],d,i) if i<30 else g.card(p,(.2,0,0),(0,.2,0),10,'#ffd6e4',n=d,wind=.2)
    g.meta.update(r=.5,h=2.1,bx=[.90,.26],walk=1); return g.done(dist=.35,aomin=.35)
def degirmen():
    g=G(); g.lathe([(0,0),(.66,0),(.62,.12),(.60,.14),(.38,1.75),(.42,1.80),(.42,1.86),(0,1.86)],n=8,col='#efe2cc',lay=PLAS,crease=20); g.lathe([(.45,1.84),(.30,2.12),(0,2.36)],n=16,col='#b0563e',lay=WOOD,crease=30); g.cyl(.70,.10,n=8,col='#8d8a86',lay=STONE)
    P=[(-.15,0),(.15,0),(.15,.38)]+[(.15*cos(t),.38+.13*sin(t)) for t in np.linspace(0,pi,7)[1:-1]]+[(-.15,.38)]; g.poly([(x,-y) for x,y in P],.09,(0,.10,.52),(84,0,0),bv=.012,col='#3f7a86',lay=WOOD); 
    for y,z in((1.05,.455),(.95,.0)): g.cyl(.085,.05,(0 if z else .475,y,z),(84 if z else 0,0,0 if z else -84),n=12,col='#ffc873',em=.85); g.light((0 if z else .52,y,z+.08),.6,.6)
    c=A([0,1.95,.44]); g.cyl(.05,.30,(0,1.95,.18),(90,0,0),n=10,col=W3,lay=WOOD); g.sph(.075,c+A([0,0,.06]),n=10,col=W3,part=1)
    for k in range(4):
        with g.at(c,(0,0,k*90+20)): 
            g.box((.035,1.0,.03),(0,.02,.05),bv=.006,col=W2,lay=WOOD,part=1); [g.box((.24,.016,.016),(.10,.24+i*.15,.05),bv=.003,col=W2,part=1) for i in range(6)]; g.box((.21,.76,.010),(.11,.24,.045),bv=.002,col='#fff6ea',lay=FAB,part=1)
    g.meta.update(r=.72,h=3.1,spin=[0,1.95,.44,'z',.55]); return g.done(dist=.45,aomin=.38)
def posta():
    g=G(); g.box((.08,.80,.08),bv=.012,col=W2,lay=WOOD); 
    with g.at((0,.80,0)): g.lathe([(.001,-.22),(.13,-.22),(.13,.22),(.001,.22)],(0,.12,0),(90,0,0),n=16,col='#e0637a',rough=.45); g.box((.26,.14,.44),(0,0,0),bv=.01,col='#e0637a',rough=.45); g.poly([(x*.055,y*.055) for x,y in heart_pts(20)],.012,(0,.13,.215),(90,0,0),bv=.003,col='#fff0ea'); g.box((.015,.18,.03),(.14,.12,-.05),bv=.003,col='#ffd27a',rough=.4); g.box((.015,.07,.09),(.14,.25,-.02),bv=.003,col='#ffd27a',rough=.4)
    g.box((.17,.11,.012),(.02,.90,.24),(-12,0,-8),bv=.003,col='#fff6ea'); [g.tuft((.14*cos(a),0,.14*sin(a)),.26,.28,5 if k%2 else 13,'#fff' if k%2 else '#5a9040',n=2,seed=k) for k,a in enumerate(np.linspace(0,5.2,5))]; g.meta.update(r=.24,h=1.1); return g.done(dist=.3,aomin=.4)
def kuyu():
    g=G(); rg=RG(5)
    for r_ in range(3):
        for k in range(12): a=2*pi*(k+.5*(r_%2))/12; g.box((.27,.17,.17),(.50*cos(a),r_*.165,.50*sin(a)),(0,90-math.degrees(a),0),bv=.03,col=hx('#918d8c')*rg.uniform(.82,1.12),lay=STONE)
    g.torus(.50,.085,(0,.53,0),n=26,m=7,col='#a49c96',lay=STONE); 
    for x in(-.52,.52): g.box((.08,1.15,.08),(x,.40,0),bv=.012,col=W2,lay=WOOD)
    g.tube([(-.56,1.20,0),(.60,1.20,0)],.035,n=8,col=W3,lay=WOOD); g.tube([(.60,1.20,0),(.68,1.20,0),(.68,1.05,0)],.014,n=5,col='#3a3a44',rough=.4); g.torus(.05,.03,(0,1.20,0),(0,0,90),n=12,m=6,col='#d8c49a'); g.tube([(0,1.17,.05),(0,.86,.05)],.010,n=4,col='#d8c49a'); g.lathe([(0,0),(.085,0),(.11,.16),(.10,.16),(.08,.01),(0,.01)],(0,.68,.05),n=14,col=W1,lay=WOOD); g.torus(.10,.008,(0,.80,.05),n=14,m=4,col='#3a3a44')
    for s in(-1,1): [g.box((.17,.03,1.0),(s*(.08+.13*i),1.68-.105*i,0),(0,0,-s*39),bv=.008,col=hx('#b0563e')*(1-.05*i),lay=WOOD) for i in range(5)]
    g.tube([(0,1.73,-.52),(0,1.73,.52)],.03,n=6,col=W3); g.light((0,.62,0),.8,.9,'#8fe2ff',3); g.meta.update(r=.68,h=1.8,water=[[0,.42,0,.42,.42]]); return g.done(dist=.4,aomin=.35)
def kalpheykel():
    g=G(); st='#e6dfe4'; g.box((.72,.12,.52),bv=.03,col='#8d8a86',lay=STONE); g.box((.56,.36,.38),(0,.12,0),bv=.025,col=st,lay=PLAS); g.box((.62,.07,.44),(0,.46,0),bv=.02,col=st,lay=PLAS); P=heart_pts(36)
    V=[];F=[];L=8;n=len(P)
    for k in range(L*2+1): a=pi*k/(2*L)-pi/2; r=max(.001,cos(a)**.55); [V.append((x*r*.42,(.92-(y)*r*.42),sin(a)*.17)) for x,y in P]
    for k in range(2*L): [F.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i)) for i in range(n)]
    V=A(V); N=nrm((V-A([0,.92,0]))*A([1,1,4])); g.raw(V,N,V[:,[0,1]],F,'#f08aa8',NEUT,.22); [g.card((.42*cos(a),.0,.32*sin(a)),(.3,0,0),(0,.3,.05),6,['#ffd0e0','#fff'][k%2],n=(0,1,.4),wind=.2) for k,a in enumerate(np.linspace(0,5.5,9))]; g.meta.update(r=.45,h=1.4); return g.done(dist=.35,aomin=.4)
def bisiklet():
    g=G(); c='#5fb8c8'
    for x in(-.42,.42):
        g.torus(.27,.022,(x,.29,0),(90,0,0),n=26,m=6,col='#2a2630',rough=.7); g.torus(.245,.008,(x,.29,0),(90,0,0),n=24,m=4,col='#dfe4ee',rough=.3); [g.tube([(x,.29,0),(x+.24*cos(a),.29+.24*sin(a),0)],.003,n=3,col='#dfe4ee',rough=.3) for a in np.linspace(0,2*pi,10,endpoint=False)]; g.cyl(.025,.06,(x,.29,-.03),(90,0,0),n=8,col='#dfe4ee',rough=.3)
    for p in([(-.42,.29,0),(-.05,.27,0),(-.16,.66,0),(-.42,.29,0)],[(-.05,.27,0),(.30,.62,0),(-.15,.60,0)],[(.42,.29,0),(.33,.55,0),(.28,.76,0)]): [g.tube([p[i],p[i+1]],.018,n=6,col=c,rough=.4) for i in range(len(p)-1)]
    g.tube([(.28,.76,0),(.34,.80,-.12),(.24,.82,-.22)],.013,n=5,smooth=2,col='#dfe4ee',rough=.3); g.tube([(.28,.76,0),(.34,.80,.12),(.24,.82,.22)],.013,n=5,smooth=2,col='#dfe4ee',rough=.3); g.box((.24,.05,.12),(-.17,.68,0),bv=.022,col='#8a5a3a',lay=FAB); g.tube([(-.05,.27,0),(-.02,.16,.08),(.06,.16,.10)],.009,n=4,col='#555',rough=.4); g.tube([(-.05,.27,0),(-.20,.02,-.16)],.009,n=4,col='#555')
    g.box((.24,.17,.26),(.50,.62,0),bv=.02,col='#b98448',lay=FAB,us=2); [g.card((.42+.05*k,.76,-.10+.05*k),(.18,0,.06),(0,.18,.02),[5,6,4][k%3],['#fff','#ff9fb8','#ffd46a'][k%3],n=(0,1,.4),wind=.15) for k in range(5)]; g.meta.update(r=.5,h=.9,bx=[.74,.26]); return g.done(dist=.3,aomin=.4)
def balon():
    g=G(); cs=['#ff8fc4','#fff0e0','#6fdcf5','#ffd27a']; y0=1.5; R=.95; pr=[(.16,0),(.30,.18),(.62,.55),(.88,.98),(.95,1.35),(.86,1.72),(.60,2.02),(.28,2.18),(0,2.22)]
    for k in range(16): g.lathe(pr,(0,y0,0),n=2,a0=2*pi*k/16,a1=2*pi*(k+1)/16,col=cs[(k//2)%4],lay=FAB,rough=.7,em=.10,part=1,crease=80)
    g.torus(.165,.02,(0,y0,0),n=18,m=5,col='#8a5a3a',part=1); [g.tube([(.15*cos(a),y0,.15*sin(a)),(.22*cos(a),.92,.22*sin(a))],.007,n=3,col='#6a4a34',part=1) for a in(.78,2.36,3.93,5.5)]
    g.box((.46,.34,.46),(0,.58,0),bv=.05,col='#b98448',lay=FAB,us=2,part=1); g.torus(.0,.0,n=3,m=3,part=1) if 0 else None; g.box((.50,.05,.50),(0,.90,0),bv=.022,col='#8a5a3a',lay=FAB,part=1); g.cyl(.05,.12,(0,1.18,0),n=8,col='#8a8a94',rough=.35,part=1); g.sph(.05,(0,1.36,0),(1,1.8,1),n=8,col='#ffb45a',em=1,part=1); [g.box((.10,.14,.08),(.26*cos(a),.66,.26*sin(a)),(0,-math.degrees(a),0),bv=.03,col='#d8b48a',lay=FAB,part=1) for a in(0,1.57,3.14,4.71)]
    g.rock(.16,(.42,.05,.25),(1,.7,1),seed=5); g.tube([(.20,.62,.2),(.36,.3,.3),(.42,.12,.25)],.010,n=4,smooth=3,col='#d8c49a'); g.light((0,1.4,0),1.3,1.7,'#ffb060',4); g.meta.update(r=.55,h=3.8,bob=[.10,.7]); return g.done(ground=False,dist=.5,aomin=.45)
def tekne():
    g=G(); n=15; Vv=[]; 
    def sec(t): x=(t-.5)*2.3; w=.42*(1-abs(2*t-1)**2.6)+.015; yb=.02+.26*abs(2*t-1)**2.4; yt=.40+.16*abs(2*t-1)**2; return x,w,yb,yt
    for ins in(0,1):
        V=[];U=[]
        for i in range(n+1):
            x,w,yb,yt=sec(i/n); w=max(.004,w-ins*.035); yb+=ins*.05
            for j in range(9): a=(j/8-.5)*2; z=w*np.sign(a)*abs(a)**.75; y=yb+(yt-yb)*abs(a)**2.2; V.append((x,y,z)); U.append((z*2,x))
        F=[(i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j) for i in range(n) for j in range(8)]; V=A(V); g.raw(V,None,U,F if ins else [f[::-1] for f in F],'#c08a5c' if ins else '#4a9ab0',WOOD,.65,fix=False)
    for s in(-1,1): g.tube([(sec(t)[0],sec(t)[3],s*sec(t)[1]) for t in np.linspace(0,1,13)],.028,n=5,col='#f3ece0',lay=WOOD)
    for x in(-.45,.35): g.box((.22,.035,.74),(x,.26,0),bv=.01,col=W1,lay=WOOD)
    g.tube([(-.7,.42,.45),(.55,.36,-.30)],.018,n=5,col=W2,lay=WOOD); g.box((.30,.02,.12),(.68,.35,-.37),(0,31,3),bv=.008,col=W2,lay=WOOD); g.box((.30,.10,.26),(-.42,.30,.1),bv=.04,col='#f39ab4',lay=FAB); g.seat((-.45,.295,0),90); g.seat((.35,.295,0),-90); g.meta.update(r=.9,h=.6,bx=[1.18,.46]); return g.done(dist=.35,aomin=.4)
def fenerkule():
    g=G(); cs=['#f6f0e8','#e0506a']; pr=[.58,.545,.51,.475,.44,.405,.37]; g.lathe([(0,0),(.78,0),(.76,.16),(.60,.18)],n=26,col='#8d8a86',lay=STONE)
    for i in range(6): g.lathe([(pr[i],.18+i*.36),(pr[i+1],.18+(i+1)*.36)],n=24,col=cs[i%2],lay=PLAS,rough=.8)
    y=2.34; g.lathe([(.37,y),(.56,y+.03),(.56,y+.09),(0,y+.09)],n=24,col='#3a4058',rough=.5); [g.tube([(.52*cos(a),y+.09,.52*sin(a)),(.52*cos(a),y+.32,.52*sin(a))],.010,n=4,col='#3a4058') for a in np.linspace(0,2*pi,12,endpoint=False)]; g.torus(.52,.012,(0,y+.32,0),n=24,m=4,col='#3a4058'); g.lathe([(.27,y+.09),(.27,y+.52)],n=12,col='#ffe2a0',em=.55,rough=.1); [g.tube([(.275*cos(a),y+.09,.275*sin(a)),(.275*cos(a),y+.52,.275*sin(a))],.012,n=4,col='#3a4058') for a in np.linspace(0,2*pi,8,endpoint=False)]; g.lathe([(.36,y+.50),(.34,y+.55),(.16,y+.76),(0,y+.82)],n=18,col='#e0506a',rough=.5); g.sph(.04,(0,y+.86,0),n=8,col='#d9b46a',rough=.3); g.sph(.10,(0,y+.3,0),n=8,col='#fff6d8',em=1); g.light((0,y+.3,0),2.6,3.2,'#ffe0a0')
    P=[(-.14,0),(.14,0),(.14,.36)]+[(.14*cos(t),.36+.12*sin(t)) for t in np.linspace(0,pi,7)[1:-1]]+[(-.14,.36)]; g.poly([(x,-yy) for x,yy in P],.08,(0,.18,.54),(86,0,0),bv=.012,col='#3f7a86',lay=WOOD); [g.box((.13,.18,.05),(0,yy,z),(-5,0,0),bv=.01,col='#ffc873',em=.85) for yy,z in((1.10,.475),(1.75,.415))]; g.meta.update(r=.8,h=3.3,beam=[0,y+.3,0]); return g.done(dist=.45,aomin=.4)
# ---- mevsimlik
def yilbasi():
    g=G(); rg=RG(1); g.tube([(0,-.05,0),(0,1.2,0),(0,2.5,0)],.11,n=8,rad=[1.3,.8,.2],col='#5f4434',lay=BARK,us=1.6)
    pine(g,4,['#1d4f40','#2a6549','#397a55'],.12,.93)
    for i in range(44):
        t=(i+.5)/44; a=i*2.399; h=.34+2.0*t; q=.92*(1-t)*.92+.06; p=A([q*cos(a),h,q*sin(a)]); c=['#ffcf6a','#ff6f8a','#6fdcf5','#ffffff'][i%4]
        if i%2: g.sph(.032,p,n=6,col=c,em=1); g.light(p,.26,.34,c)
        else: g.sph(.062,p,n=9,col=['#e0405a','#e8b04a','#5a8ae0'][i//2%3],rough=.2)
    P=[(cos(a)*(.95*(1-t)+.05),.42+2.0*t,sin(a)*(.95*(1-t)+.05)) for t,a in zip(np.linspace(0,.95,60),np.linspace(0,22,60))]; g.tube(P,.013,n=4,col='#ffd98a',rough=.3)
    st=[( (.17 if i%2==0 else .075)*sin(i*pi/5),(.17 if i%2==0 else .075)*cos(i*pi/5)) for i in range(10)]; g.poly([(x,-y) for x,y in st],.05,(0,2.72,-.025),(90,0,0),bv=.012,col='#ffe08a',em=.9); g.light((0,2.72,.05),1.0,1.1); hed(g,(.55,0,.45),.26,'#e0506a','#fff0d8'); hed(g,(-.50,0,.52),.22,'#5a8ad8','#ffd27a'); hed(g,(.12,0,.80),.18,'#ffd27a','#e0506a'); g.meta.update(r=.75,h=2.9); return g.done(dist=.6,aomin=.3)
def hed(g,p,s,c,b,r=0): 
    with g.at(p,(0,s*900,0)): g.box((s,s*.8,s),bv=.012,col=c,lay=NEUT,rough=.6); g.box((s*1.06,s*.16,s*1.06),(0,s*.74,0),bv=.01,col=c,rough=.6); g.box((s*.16,s*.93,s*1.075),bv=.004,col=b,rough=.4); g.box((s*1.075,s*.93,s*.16),bv=.004,col=b,rough=.4); [g.torus(s*.14,s*.045,(x*s*.14,s*1.0,0),(90,x*30,0),n=10,m=5,col=b,rough=.4) for x in(-1,1)]
def kardanadam():
    g=G(); w='#f4f8ff'; g.sph(.40,(0,.34,0),(1,.92,1),n=18,col=w,rough=.9,em=.04); g.sph(.29,(0,.86,0),(1,.95,1),n=16,col=w,rough=.9,em=.04); g.sph(.215,(0,1.25,0),n=16,col=w,rough=.9,em=.04)
    for s in(-1,1): g.sph(.026,(s*.075,1.30,.195),n=6,col='#1c1a24',rough=.3); g.tube([(s*.24,.95,.05),(s*.48,1.08,.10),(s*.62,1.24,.10)],.016,n=5,col='#6a4a34',lay=BARK); g.tube([(s*.50,1.10,.10),(s*.60,1.08,.13)],.010,n=4,col='#6a4a34')
    g.lathe([(.032,0),(0,.20)],(0,1.24,.20),(84,0,0),n=8,col='#ff8a3a'); [g.sph(.024,(0,y,z),n=6,col='#1c1a24',rough=.3) for y,z in((.98,.265),(.87,.29),(.76,.275))]; g.torus(.20,.055,(0,1.07,0),n=20,m=7,col='#e0506a',lay=FAB); g.box((.12,.34,.05),(.14,.74,.24),(-10,14,6),bv=.02,col='#e0506a',lay=FAB); g.lathe([(.0,0),(.26,0),(.26,.03),(.17,.035),(.165,.24),(0,.24)],(0,1.41,0),(-6,0,5),n=18,col='#3a3a5a',rough=.6); g.torus(.17,.02,(0,1.46,0),(-6,0,5),n=18,m=5,col='#6fdcf5'); g.lathe([(0,.02),(.6,.0)][::-1],n=18,col=w); g.meta.update(r=.42,h=1.7); return g.done(dist=.35,aomin=.5)
def kabak():
    g=G()
    def pk(p,s,face):
        with g.at(p,(0,face,0),s):
            n=40; V=[];U=[];F=[]; m=12
            for i in range(m+1):
                t=pi*i/m
                for j in range(n+1): a=2*pi*j/n; r=.40*sin(t)**.8*(1-.10*abs(sin(a*5))**.5*sin(t)); V.append((r*cos(a),.28-.27*cos(t)*(1-.12*(t>pi/2)*0),r*sin(a))); U.append((j/n*3,i/m))
            F=[(i*(n+1)+j,i*(n+1)+j+1,(i+1)*(n+1)+j+1,(i+1)*(n+1)+j) for i in range(m) for j in range(n)]; V=A(V); N=nrm((V-A([0,.28,0]))*A([1,1.6,1])); g.raw(V,N,U,F,'#e8802a',NEUT,.55); g.tube([(0,.52,0),(.02,.62,0),(.08,.68,.02)],.035,n=6,rad=[1.3,.9,.8],col='#5a7a3a')
            for s_ in(-1,1): g.plate([(s_*.07,.30,.405),(s_*.20,.30,.375),(s_*.13,.42,.375)],[(0,1,2)] if s_>0 else [(1,0,2)],'#ffd98a',em=1)
            g.plate([(-.18,.22,.372),(-.06,.13,.395),(.06,.13,.395),(.18,.22,.372),(.06,.18,.405),(-.06,.18,.405)],[(0,1,5),(1,2,4,5),(2,3,4)],'#ffd98a',em=1); g.light((0,.28,.38),1.1,1.0,'#ffa040')
    pk((0,0,0),1.0,8); pk((.52,0,.16),.62,-24); pk((-.45,0,.2),.52,28); [g.tuft((x,0,-.2),.3,.3,13,'#a8984a',n=2,seed=int(x*10+9)) for x in(-.4,.3,.6)]; g.meta.update(r=.62,h=.7); return g.done(dist=.3,aomin=.4)
def balonlar():
    g=G(); g.box((.24,.12,.24),bv=.02,col='#ff8fc4'); g.box((.05,.125,.25),bv=.004,col='#fff0e0'); g.box((.25,.125,.05),bv=.004,col='#fff0e0'); rg=RG(5); P=heart_pts(26); n=len(P); L=6
    for i,(x,y,z,s,c) in enumerate(((0,2.05,0,.27,'#ff6f9f'),(-.42,1.75,.08,.24,'#ffd27a'),(.42,1.80,.05,.25,'#6fdcf5'),(-.20,1.40,.22,.21,'#ffb0d0'),(.24,1.42,.20,.21,'#c79bff'),(.02,1.72,-.28,.23,'#ff8fc4'))):
        V=[]; 
        for k in range(L*2+1): a=pi*k/(2*L)-pi/2; r=max(.001,cos(a)**.6); [V.append((x+px*r*s,y-py*r*s,z+sin(a)*s*.48)) for px,py in P]
        F=[(k*n+q,k*n+(q+1)%n,(k+1)*n+(q+1)%n,(k+1)*n+q) for k in range(2*L) for q in range(n)]; V=A(V); g.raw(V,nrm((V-A([x,y,z]))*A([1,1,3])),V[:,[0,1]],F,c,NEUT,.22,wind=.55,em=.06); g.tube([(0,.12,0),(x*.5,y*.45,z*.5),(x,y-s*.98,z)],.004,n=3,smooth=3,col='#fff')
    g.meta.update(r=.3,h=2.4); return g.done(dist=.3,aomin=.55)
def semsiye():
    g=G(); g.tube([(0,-.05,0),(.05,1.95,0)],.028,n=7,col='#f3ece0',lay=WOOD); T=A([.05,1.95,0]); n=16
    for k in range(n):
        a0,a1=2*pi*k/n,2*pi*(k+1)/n; q=lambda a,r,y:T+A([cos(a)*r,y,sin(a)*r]); c=['#ff8f8a','#fff4e6'][k%2]; g.plate([q(a0,1.0,-.42),q(a1,1.0,-.42),q(a1,.55,-.10),q(a0,.55,-.10),T],[(1,0,3,2),(2,3,4)],c,FAB,.95,two=True); g.plate([q(a0,1.0,-.42),q(a1,1.0,-.42),(q(a0,1.0,-.54)+q(a1,1.0,-.54))/2],[(1,0,2)],c,FAB,two=True)
    g.sph(.045,T+A([0,.03,0]),n=8,col='#ffd27a',rough=.3); g.box((.62,.03,1.3),(-.55,.0,.1),(0,8,0),bv=.012,col='#6fc4d0',lay=FAB); g.box((.62,.032,.16),(-.55,.0,-.2),(0,8,0),bv=.012,col='#fff4e6',lay=FAB); g.sph(.16,(.42,.15,.38),n=16,col='#fff4e6',rough=.5); g.lathe([(.158,-.03),(.163,0),(.158,.03)],(.42,.15,.38),(30,0,40),n=18,col='#ff8f8a',rough=.5); g.seat((-.55,.035,.1),h=.02); g.meta.update(r=.9,h=2.0); return g.done(dist=.4,aomin=.45)
def hediye():
    g=G(); hed(g,(0,0,0),.44,'#6a4fb8','#ffd27a'); hed(g,(.42,0,.20),.28,'#ff8fc4','#fff0e0'); hed(g,(-.40,0,.18),.30,'#6fc4d8','#fff0e0'); hed(g,(.02,.40,0),.24,'#ffd27a','#e0506a'); g.meta.update(r=.5,h=.75); return g.done(dist=.3,aomin=.4)
def hilal():
    g=G(); g.box((.8,.07,.34),bv=.02,col='#4a4270',rough=.5); g.tube([(0,.05,0),(0,.42,0)],.022,n=6,col='#d9b46a',rough=.3); R=.62; c=A([0,1.02,0]); P=[];rd=[]
    for t in np.linspace(math.radians(58),math.radians(302),30): P.append(c+A([cos(t)*R*1.0,sin(t)*R,0])); rd.append(max(.10,sin((t-math.radians(58))/math.radians(244)*pi)))
    with g.at(c,(0,0,-28)): g.tube(A(P)-c,.125,n=10,rad=rd,col='#ffd98a',em=.55,rough=.4,flat=.55)
    st=[((.16 if i%2==0 else .07)*sin(i*pi/5),(.16 if i%2==0 else .07)*cos(i*pi/5)) for i in range(10)]; g.poly([(x,-y) for x,y in st],.05,(.24,1.12,-.025),(90,0,0),bv=.012,col='#fff0c0',em=.9); g.light((0,1.0,.15),1.8,2.2,'#ffd98a')
    with g.at((-.62,0,.18)): import_l(g,.62)
    with g.at((.60,0,.22)): import_l(g,.5)
    g.meta.update(r=.6,h=1.8,bx=[.80,.35]); return g.done(dist=.3,aomin=.45)
def import_l(g,k):
    with g.at(k=k): g.lathe([(0,0),(.17,0),(.17,.04),(.12,.07),(.16,.12),(.17,.36),(.12,.44),(.05,.54),(.05,.60),(0,.62)],n=8,cols=['#d9b46a','#d9b46a','#d9b46a','#d9b46a','#ffce7a','#ffce7a','#d9b46a','#d9b46a','#d9b46a','#d9b46a'],crease=25,rough=.35,em=.28); g.torus(.07,.010,(0,.69,0),(90,0,0),n=14,m=5,col='#d9b46a',rough=.3); g.light((0,.25,0),1.3,1.3,'#ffc070')
def ucurtma():
    g=G(); g.rock(.12,(0,.04,0),(1,.7,1),seed=4); c=A([.55,2.6,-.1]); g.tube([(0,.1,0),(.15,1.2,-.02),c],.005,n=3,smooth=5,col='#ffffff')
    with g.at(c,(-18,0,-22)):
        T,B,L,R_,O=(0,.52,0),(0,-.62,0),(-.42,.10,0),(.42,.10,0),(0,.10,.06)
        for (a,b),cc in zip(((T,L),(L,B),(B,R_),(R_,T)),('#6fdcf5','#ff8fc4','#6fdcf5','#ff8fc4')): g.plate([a,b,O],[(0,1,2)],cc,FAB,.8,two=True,wind=.3)
        P=[(.03*sin(i*1.1)*i*.4,-.62-.13*i,.05*cos(i*.9)) for i in range(9)]; g.tube(P,.006,n=3,smooth=3,col='#ffffff',wind=.5); [g.plate([A(P[i]),A(P[i])+A([.09,.05,0]),A(P[i])+A([.09,-.05,0]),A(P[i])+A([-.09,.05,0]),A(P[i])+A([-.09,-.05,0])],[(0,2,1),(0,3,4)],['#ffd27a','#c79bff'][i%2],FAB,two=True,wind=.5) for i in(2,4,6,8)]
    g.meta.update(r=.25,h=3.2); return g.done(dist=.3,aomin=.6)
# ---- doğal örtü (kenar çalıları, taşlar, kır çiçekleri)
def cali():
    g=G(); B=[(0,.34,0,.55,.40,.5),(-.38,.26,.15,.36,.30,.34),(.40,.28,.08,.38,.30,.35)]; g.canopy(B,95,.46,[1,0,2],['#1f4527','#33632f','#548540'],3,wind=.3,shell=.55,flatb=.35,dark=.30); return g.done(aomin=.3) | dict(r=.6)
def egrelti():
    g=G(); rg=RG(3)
    for k in range(8): a=k*.785+rg.uniform(-.2,.2); el=.55+rg.uniform(-.15,.25); L=rg.uniform(.55,.8); d=A([cos(a)*cos(el),sin(el),sin(a)*cos(el)]); g.card((0,.02,0),A([-sin(a),0,cos(a)])*L*.95,d*L,3,['#2f6a3a','#46883f','#62a04a'][k%3],n=(cos(a)*.3,1,sin(a)*.3),wind=.4,w0=.02,bend=.22,ao=.75)
    return g.done()|dict(r=.4)
def kir(c1,c2,cell,seed):
    g=G(); rg=RG(seed)
    for i in range(7): a=i*2.399; q=math.sqrt((i+.4)/7)*.34; h=rg.uniform(.26,.42); p=A([q*cos(a),h,q*sin(a)]); g.tuft((p[0],0,p[2]),h*.85,h*.8,13,'#5a8f3c',n=2,seed=i,wind=.45); no=nrm(A([rg.normal()*.25,1,rg.normal()*.25+.35])); t=nrm(np.cross(no,A([rg.normal(),0,rg.normal()]))); u=np.cross(t,no); s=rg.uniform(.13,.20); g.card(p-u*s/2,t*s,u*s,cell,[c1,c2][i%2],n=no,wind=.45)
    return g.done()|dict(r=.35)
def tasdemet():
    g=G(); [g.rock(s,(x,s*.3,z),(1.1,.75,.95),seed=i+60,rr=(0,i*70,0),n=2,col=c) for i,(x,z,s,c) in enumerate(((0,0,.34,'#8d8a86'),(.36,.14,.20,'#9a948e'),(-.30,.18,.17,'#83807e')))]; g.tuft((.2,0,.28),.26,.3,13,'#5a8f3c',n=2); return g.done(dist=.3)|dict(r=.45)
ALL=dict(kiraz=kiraz,cam=cam,palmiye=palmiye,hus=hus,akcaagac=akcaagac,limon=limon,sogut=sogut,kalpagac=kalpagac,lavanta=lavanta,ortanca=ortanca,lale=lale,papatya=papatya,aycicegi=aycicegi,saksi=saksi,mantar=mantar,kavanoz=kavanoz,sokak=sokak,isikdirek=isikdirek,ates=ates,kagitfener=kagitfener,mumyolu=mumyolu,neonkalp=neonkalp,bank=bank,sezlong=sezlong,piknik=piknik,hamak=hamak,kutuk=kutuk,koltuk=koltuk,yumurta=yumurta,masa=masa,gramofon=gramofon,araba=araba,kulube=kulube,kapi=kapi,labirent=labirent,cadir=cadir,kursu=kursu,magara=magara,ahsapyol=ahsapyol,cakil=cakil,tugla=tugla,kalptas=kalptas,golet=golet,cesme=cesme,selale=selale,kusbanyosu=kusbanyosu,cit=cit,kemer=kemer,degirmen=degirmen,posta=posta,kuyu=kuyu,kalpheykel=kalpheykel,bisiklet=bisiklet,balon=balon,tekne=tekne,fenerkule=fenerkule,yilbasi=yilbasi,kardanadam=kardanadam,kabak=kabak,balonlar=balonlar,semsiye=semsiye,hediye=hediye,hilal=hilal,ucurtma=ucurtma,cali=cali,egrelti=egrelti,kir1=lambda:kir('#ff9fc0','#ffe0ee',6,1),kir2=lambda:kir('#ffffff','#fff0c0',5,2),kir3=lambda:kir('#b79cf0','#d8c4ff',6,3),tasdemet=tasdemet)
