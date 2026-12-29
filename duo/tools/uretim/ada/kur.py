from mk import *
from hero import W1,W2,W3
RG=lambda s:np.random.default_rng(s)
BRICK,TILE,THATCH=9,10,11; U=1.25; WH=2*U
def fin(g,r=.5,h=1,dist=.5,ao=.42,rays=32,ground=True,**k): g.meta.update(r=r,h=h,**k); return g.done(dist=dist,aomin=ao,rays=rays,ground=ground)
PR=dict(col='#ffffff',part=0,rough=.8)   # boyanacak ana parça
TR=dict(col=W2,part=1,lay=WOOD)          # ahşap doğrama (sabit)
GL=dict(col='#ffc873',part=2,rough=.2)   # pencere ışığı
# ───────── ızgara parçaları (1,25 m) ─────────
def duvar():
    g=G(); g.box((U,WH,.16),bv=.012,**PR); return fin(g,.6,WH,ao=.62)
def kisa():
    g=G(); g.box((U,U,.16),bv=.01,**PR); return fin(g,.6,U,ao=.7)
def pencere(cicek=True):
    g=G(); w,y0,y1=.72,.82,1.86; g.box((U,y0,.16),bv=.01,**PR); g.box((U,WH-y1,.16),(0,y1,0),bv=.01,**PR); s=(U-w)/2
    for q in(-1,1): g.box((s,y1-y0,.16),(q*(w+s)/2,y0,0),bv=.004,**PR)
    for q in(-1,1): g.box((.07,y1-y0+.14,.22),(q*w/2,y0-.07,0),bv=.012,**TR)
    g.box((w+.1,.07,.22),(0,y1,0),bv=.012,**TR); g.box((w+.24,.07,.34),(0,y0-.07,0),bv=.014,**TR); g.box((w,y1-y0,.03),(0,y0,0),bv=.002,em=.55,**GL); g.box((.035,y1-y0,.07),(0,y0,0),bv=.004,**TR); g.box((w,.035,.07),(0,(y0+y1)/2,0),bv=.004,**TR)
    g.light((0,1.35,.25),.55,.8)
    return fin(g,.6,WH,ao=.55)
def pencerecicek():
    g=G(); r=pencere(); r['geo']=dict(r['geo']); h=G(); h.box((.82,.17,.2),(0,.62,.20),bv=.02,**TR); h.box((.74,.03,.14),(0,.77,.20),bv=.004,col='#4a3528',lay=SOIL,part=1)
    for k in range(9): x=-.34+k*.085; h.card((x,.76,.20+.03*(k%3-1)),(.24,0,0),(0,.24,.06),[5,10,6][k%3],['#ffffff','#ff9fc4','#ff8f8f','#ffd46a','#d3a8f5'][k%5],n=(0,.7,1),wind=.2)
    for k in range(7): h.card((-.32+k*.106,.72,.26),(.2,0,0),(0,.2,.05),2,'#4a8a3c',n=(0,.6,1),wind=.15)
    q=h.done(dist=.3,aomin=.5); a,b=r['geo']['s'],q['geo']['s']; o=len(a[0]); r['geo']['s']=tuple(np.concatenate([x,y+(o if i==6 else 0)]) for i,(x,y) in enumerate(zip(a,b))); r['geo']['l']=q['geo']['l']; return r
def kapi():
    g=G(); w,h1=.96,2.12; s=(U-w)/2
    for q in(-1,1): g.box((s,WH,.16),(q*(w+s)/2,0,0),bv=.006,**PR); g.box((.08,h1+.05,.24),(q*w/2,0,0),bv=.014,**TR)
    g.box((w,WH-h1,.16),(0,h1,0),bv=.006,**PR); g.box((w+.16,.09,.24),(0,h1,0),bv=.014,**TR); g.box((w,.05,.30),(0,-.01,0),bv=.01,col='#8d8a86',lay=STONE,part=1); return fin(g,.6,WH,ao=.55)
def kanat(): # menteşe x=0, sağa uzanır
    g=G(); w,h=.88,2.08; g.box((w,h,.06),(w/2,.02,0),bv=.012,**PR); 
    for y in(.12,1.0,1.82): g.box((w-.06,.12,.09),(w/2,y,0),bv=.012,**TR)
    for z in(-1,1): g.sph(.035,(w-.10,1.0,z*.075),n=8,col='#d9b46a',rough=.3,part=1)
    return fin(g,.5,h,ao=.6)
def kemer():
    g=G(); w=1.0; s=(U-w)/2; n=9
    for q in(-1,1): g.box((s,WH,.18),(q*(w+s)/2,0,0),bv=.006,**PR)
    R=w/2; y0=1.45
    for i in range(n):
        x0,x1=-R+w*i/n,-R+w*(i+1)/n; xm=(x0+x1)/2; y=y0+math.sqrt(max(0,R*R-xm*xm)); g.box((x1-x0+.002,WH-y,.18),(xm,y,0),bv=.002,**PR)
    P=[(-R,y0,0)]+[(R*cos(t),y0+R*sin(t),0) for t in np.linspace(pi,0,11)]; g.tube(P,.05,n=6,**TR); return fin(g,.6,WH,ao=.55)
def yarim():
    g=G(); g.box((U,.95,.16),bv=.01,**PR); g.box((U,.07,.26),(0,.93,0),bv=.016,**TR); return fin(g,.6,1.0,ao=.6)
def camduvar():
    g=G()
    for x in(-U/2,0,U/2): g.box((.06,WH,.07),(x,0,0),bv=.01,**PR)
    for y in(0,.9,WH-.07): g.box((U,.07,.07),(0,y,0),bv=.01,**PR)
    g.box((U,.42,.08),(0,.05,0),bv=.01,**PR); g.plate([(-U/2,.45,0),(U/2,.45,0),(U/2,WH,0),(-U/2,WH,0)],[(0,1,2,3)],'#d8f2ff',NEUT,.06,part=2); return fin(g,.6,WH,ao=.7)
def cit():
    g=G(); 
    for x in(-U/2,): g.box((.10,1.02,.10),(x,-.06,0),bv=.015,**PR); g.sph(.065,(x,.98,0),n=8,**PR)
    for y in(.28,.66): g.box((U,.08,.045),(0,y,0),bv=.01,**PR)
    for i in range(4): x=-U/2+.27+i*.24; g.box((.11,.78,.04),(x,.04,.03),bv=.01,**PR); g.box((.078,.078,.04),(x,.78,.03),(0,0,45),bv=.006,**PR)
    return fin(g,.6,1,ao=.55)
def tirabzan():
    g=G(); g.box((U,.07,.09),(0,.92,0),bv=.014,**PR); g.box((U,.05,.06),(0,.10,0),bv=.01,**PR); [g.tube([(x,.0 if i==0 else .1,0),(x,.95,0)],.028,n=6,**PR) for i,x in enumerate(np.linspace(-U/2,U/2,6)[:-1])]; return fin(g,.6,1,ao=.6)
def ucgen(): # taban U, sağa doğru yükselir
    g=G(); t=.08; V=[(-U/2,0,t),(U/2,0,t),(U/2,U,t),(-U/2,0,-t),(U/2,0,-t),(U/2,U,-t)]; g.plate(V,[(0,1,2),(4,3,5),(1,4,5,2),(0,2,5,3)],'#ffffff',NEUT,.8,part=0); return fin(g,.6,U,ao=.75)
def ucgenorta():
    g=G(); t=.08; h=U/2; V=[(-U/2,0,t),(U/2,0,t),(0,h,t),(-U/2,0,-t),(U/2,0,-t),(0,h,-t)]; g.plate(V,[(0,1,2),(4,3,5),(1,4,5,2),(0,2,5,3)],'#ffffff',NEUT,.8,part=0); return fin(g,.6,h,ao=.75)
def zemin():
    g=G(); g.box((U,.17,U),(0,-.09,0),bv=.008,**PR); return fin(g,.6,.1,ao=.8,ground=False)
def yol():
    g=G(); rg=RG(4); 
    for i,(x,z,a,b) in enumerate(((-.36,-.36,.27,.22),(.24,-.40,.33,.19),(-.40,.12,.20,.24),(.06,.06,.23,.23),(.45,.08,.15,.24),(-.18,.47,.30,.13),(.36,.45,.23,.15))):
        n=9; ph=rg.uniform(0,6); P=[(a*(1+.10*sin(2*t+ph))*cos(t)*1.04,b*(1+.10*sin(3*t+ph))*sin(t)*1.04) for t in np.linspace(0,2*pi,n,endpoint=False)]; g.poly(P,.075,(x,-.035,z),bv=.02,**{**PR,'col':['#ffffff','#e6e6e6','#f4f4f4'][i%3]})
    return fin(g,.6,.05,ao=.6,flat=1)
def blok():
    g=G(); g.box((U,U,U),bv=.035,**PR); return fin(g,.62,U,ao=.8,ground=False)
def yarimblok():
    g=G(); g.box((U,U/2,U),bv=.03,**PR); return fin(g,.62,U/2,ao=.8,ground=False)
def merdiven():
    g=G(); n=5
    for i in range(n): h=U*(i+1)/n; d=U/n; g.box((U,h,d+.01),(0,0,U/2-d*(i+.5)),bv=.014,**PR)
    return fin(g,.62,U,ao=.6)
def sutun():
    g=G(); g.box((.20,WH,.20),bv=.02,**PR); g.box((.30,.12,.30),bv=.02,**PR); g.box((.30,.12,.30),(0,WH-.12,0),bv=.02,**PR); return fin(g,.16,WH,ao=.7)
def kose():
    g=G(); g.box((.22,WH+.0,.22),bv=.02,**TR); return fin(g,.16,WH,ao=.8)
def cati(): # +z saçak (y=0) → -z sırt (y=U)
    g=G(); L=math.hypot(U,U); 
    with g.at((0,U/2,0),(45,0,0)): g.box((U,.13,L+.02),(0,.03,0),bv=.012,**PR); g.box((U,.05,L),(0,-.03,0),bv=.004,**TR)
    with g.at((0,-.16,U/2+.15),(45,0,0)): g.box((U,.12,.36),(0,.045,0),bv=.02,**PR)
    return fin(g,.62,U,ao=.75,ground=False)
def catikose(): # saçaklar +z ve +x, tepe (-x,-z)
    g=G(); h=U/2; t=.14; a=(-h,U+t,-h); b=(h,t,h); c=(h,t,-h); d=(-h,t,h); e=.17
    d2,b2,c2=(-h,t-e,h+e),(h+e,t-e,h+e),(h+e,t-e,-h)
    g.plate([a,d2,b2],[(0,1,2)],'#ffffff',NEUT,.8,part=0); g.plate([a,b2,c2],[(0,1,2)],'#ffffff',NEUT,.8,part=0)
    q=lambda p:(p[0],p[1]-.14,p[2]); g.plate([q(a),q(d2),q(b2),q(c2)],[(1,0,2),(2,0,3)],W2,WOOD,.8,part=1); g.plate([d2,b2,q(b2),q(d2)],[(1,0,3,2)],'#ffffff',NEUT,.8,part=0); g.plate([b2,c2,q(c2),q(b2)],[(1,0,3,2)],'#ffffff',NEUT,.8,part=0)
    g.tube([(a[0],a[1]+.01,a[2]),(b2[0],b2[1]+.02,b2[2])],.055,n=6,**PR); return fin(g,.62,U,ao=.75,ground=False)
def catisirt(): # tek hücre beşik çatı: sırt x boyunca
    g=G(); L=math.hypot(U/2,U/2)
    for s in(-1,1):
        with g.at((0,U/4,s*U/4),(45*s,0,0)): g.box((U,.13,L+.02),(0,.03,0),bv=.012,**PR); g.box((U,.05,L),(0,-.03,0),bv=.004,**TR)
        with g.at((0,-.16,s*(U/2+.15)),(45*s,0,0)): g.box((U,.12,.36),(0,.045,0),bv=.02,**PR)
    g.tube([(-U/2,U/2+.13,0),(U/2,U/2+.13,0)],.07,n=6,**PR); return fin(g,.62,U/2,ao=.75,ground=False)
def camcati():
    g=G(); L=math.hypot(U,U)
    with g.at((0,U/2,0),(45,0,0)):
        for x in(-U/2,0,U/2): g.box((.05,.07,L+.02),(x,0,0),bv=.008,**PR)
        for z in(-L/2,0,L/2): g.box((U,.06,.05),(0,0,z),bv=.008,**PR)
        g.plate([(-U/2,.03,L/2),(U/2,.03,L/2),(U/2,.03,-L/2),(-U/2,.03,-L/2)],[(0,1,2,3)],'#d8f2ff',NEUT,.06,part=2)
    return fin(g,.62,U,ao=.8,ground=False)
def yfener():
    g=G(); g.box((.10,1.75,.10),(0,-.03,0),bv=.014,**PR); g.box((.24,.10,.24),bv=.02,col='#8d8a86',lay=STONE,part=1); g.tube([(0,1.62,0),(.16,1.74,0),(.32,1.70,0)],.022,n=5,smooth=3,col='#3a3a44',rough=.4,part=1)
    with g.at((.32,1.32,0)): g.box((.20,.26,.20),(0,.02,0),bv=.01,col='#ffd792',em=.55,rough=.2,part=1); [g.box((.022,.30,.022),(a*.10,0,b*.10),bv=.004,col='#3a3a44',rough=.4,part=1) for a in(-1,1) for b in(-1,1)]; g.box((.25,.03,.25),bv=.006,col='#3a3a44',rough=.4,part=1); g.box((.27,.09,.27),(0,.29,0),bv=.01,col='#3a3a44',rough=.4,taper=(.3,.3),part=1); g.light((0,.14,0),1.9,1.3)
    return fin(g,.14,1.85,ao=.5)
def duvarfener(): # duvara asılı: z+ yönünde
    g=G(); g.box((.12,.30,.03),(0,1.55,.10),bv=.008,col='#3a3a44',rough=.4,part=1); g.tube([(0,1.80,.10),(0,1.90,.20),(0,1.84,.27)],.014,n=5,smooth=2,col='#3a3a44',rough=.4,part=1); g.lathe([(0,0),(.075,0),(.095,.04),(.095,.18),(.06,.22),(0,.22)],(0,1.58,.27),n=10,col='#ffd792',em=.6,rough=.2,part=1); g.lathe([(.11,.21),(.05,.28),(0,.29)],(0,1.58,.27),n=10,col='#3a3a44',rough=.4,part=1); g.light((0,1.68,.32),1.5,1.0); return fin(g,.1,1.9,ao=.6,ground=False)
def bayrak(): # flama dizisi: kenar parçası
    g=G(); y=2.2; P=[(-U/2+U*t,y-.55*t*(1-t),0) for t in np.linspace(0,1,9)]; g.tube(P,.010,n=4,col='#fff0e0',part=1)
    for i in range(5): t=(i+.5)/5; p=A([-U/2+U*t,y-.55*t*(1-t),0]); g.plate([p+A([-.09,0,0]),p+A([.09,0,0]),p-A([0,.20,0])],[(1,0,2)],['#ff8fc4','#6fdcf5','#ffd27a','#c79bff','#9df0bd'][i],FAB,.95,two=True,part=1)
    return fin(g,.6,2.3,ao=.8,ground=False)
PIECES=dict(y_duvar=duvar,y_kisa=kisa,y_pencere=pencere,y_pencerec=pencerecicek,y_kapi=kapi,y_kanat=kanat,y_kemer=kemer,y_yarim=yarim,y_cam=camduvar,y_cit=cit,y_tirabzan=tirabzan,y_ucgen=ucgen,y_ucgeno=ucgenorta,y_zemin=zemin,y_yol=yol,y_blok=blok,y_yblok=yarimblok,y_merdiven=merdiven,y_sutun=sutun,y_kose=kose,y_cati=cati,y_catikose=catikose,y_catisirt=catisirt,y_camcati=camcati,y_fener=yfener,y_dfener=duvarfener,y_flama=bayrak)
# ───────── donanım ─────────
def tezgah():
    g=G(); g.box((1.5,.10,.72),(0,.82,0),bv=.02,col=W1,lay=WOOD); [g.box((.11,.84,.11),(x,0,z),bv=.015,col=W3,lay=WOOD) for x in(-.64,.64) for z in(-.26,.26)]; g.box((1.3,.06,.5),(0,.22,0),bv=.012,col=W2,lay=WOOD); g.box((1.5,.75,.05),(0,.92,-.34),bv=.012,col=W2,lay=WOOD)
    for x,c in((-.5,'#8a9ab0'),(-.2,'#8a9ab0'),(.12,'#d9b46a')): g.box((.05,.34,.03),(x,1.10,-.29),bv=.008,col=W1,lay=WOOD); g.box((.20,.09,.05),(x,1.42,-.28),bv=.015,col=c,rough=.35)
    g.torus(.13,.022,(.50,1.36,-.28),(90,0,0),n=16,m=5,col='#8a9ab0',rough=.35); g.box((.26,.16,.22),(.45,.92,.05),bv=.02,col='#5a6a80',rough=.4); g.box((.34,.06,.14),(.45,1.07,.05),bv=.015,col='#5a6a80',rough=.4)
    g.box((.50,.03,.30),(-.25,.92,.08),(0,12,0),bv=.006,col='#f3e6cf'); [g.box((.36,.004,.012),(-.25,.952,-.0+i*.055),(0,12,0),bv=.0005,col='#6fa8d0') for i in range(4)]; [g.tube([(-.4+i*.13,.31,.0),(.2+i*.12,.33,.05)],.05,n=7,col='#a8764a',lay=BARK,us=2) for i in range(3)]; g.light((-.5,1.6,.1),.4,.3); return fin(g,.75,1.7,bx=[.78,.38])
def depo():
    g=G(); g.box((1.5,.12,1.1),bv=.02,col='#8d8a86',lay=STONE); g.box((1.36,1.25,.95),(0,.12,0),bv=.02,col='#a9714a',lay=PLANK,us=1); 
    for x in(-.68,.68): [g.box((.10,1.35,.10),(x,.08,z),bv=.014,col=W3,lay=WOOD) for z in(-.47,.47)]
    for s in(-1,1):
        with g.at((0,1.72,0),(s*34,0,0)): g.box((1.75,.07,.78),(0,0,s*.36),bv=.015,col='#b0563e',lay=TILE,us=.6)
    g.plate([(-.68,1.35,.47),(.68,1.35,.47),(.68,1.35,-.47),(-.68,1.35,-.47)],[(0,1,2,3)],W3,WOOD); [g.plate([(x,1.34,-.5),(x,1.34,.5),(x,1.70,0)],[(0,1,2)],'#a9714a',PLANK,two=True) for x in(-.67,.67)]
    for x in(-.29,.29): g.box((.54,1.02,.05),(x,.16,.49),bv=.012,col='#c98a58',lay=WOOD); g.box((.44,.07,.03),(x,.36,.53),bv=.008,col=W3,lay=WOOD); g.box((.44,.07,.03),(x,.90,.53),bv=.008,col=W3,lay=WOOD); g.sph(.032,(x*.25,.66,.54),n=8,col='#d9b46a',rough=.3)
    g.poly([(x*.11,y*.11) for x,y in heart_pts(22)],.03,(0,1.46,.44),(90,0,0),bv=.008,col='#ff8fb0',rough=.5); 
    for x,z,c in((-1.0,.35,'#ff8a2a'),(-.92,.05,'#e8412f')): g.box((.36,.26,.30),(x,0,z),(0,15*x,0),bv=.02,col=W1,lay=WOOD); [g.sph(.07,(x+.09*cos(k),.27,z+.08*sin(k)),n=7,col=c,rough=.4) for k in(0,1.6,3.1,4.7)]
    return fin(g,.8,2.0,bx=[.82,.58])
def pano():
    g=G(); [g.box((.10,1.75,.10),(x,-.05,0),bv=.015,col=W3,lay=WOOD) for x in(-.62,.62)]; g.box((1.34,.86,.06),(0,.72,0),bv=.015,col='#b98a5c',lay=PLANK); g.box((1.5,.07,.34),(0,1.68,0),bv=.015,col='#b0563e',lay=TILE,us=.7)
    for i,(x,y,w,h,c,a) in enumerate(((-.40,1.02,.34,.42,'#fff6ea',4),(.02,.98,.36,.46,'#ffeec2',-3),(.42,1.05,.30,.38,'#ffe0ea',5),(.30,.80,.26,.2,'#e2f4ff',-6),(-.35,.78,.28,.2,'#fff6ea',-4))): g.box((w,h,.012),(x,y-.05,.04),(0,0,a),bv=.002,col=c); g.sph(.022,(x,y+h-.09,.06),n=6,col=['#e0637a','#3f7ab0','#e8a040'][i%3],rough=.4); [g.box((w*.66,.014,.004),(x,y+h*.6-.07-.07*k,.05),(0,0,a),bv=.0005,col='#a890a0') for k in range(3 if h>.3 else 1)]
    [g.tuft((x,0,.05),.3,.32,5 if k%2 else 13,'#fff' if k%2 else '#5a9040',n=2,seed=k) for k,x in enumerate((-.75,-.5,.52,.78))]; g.light((0,1.6,.3),.9,.9); return fin(g,.6,1.8,bx=[.72,.16])
def stand(c1='#ff8fa8',c2='#fff4e6',goods=0):
    g=G(); g.box((1.9,.80,.70),(0,0,.05),bv=.02,col='#a9714a',lay=PLANK); g.box((2.05,.07,.86),(0,.80,.05),bv=.016,col=W1,lay=WOOD); [g.box((.09,2.15,.09),(x,0,z),bv=.014,col=W3,lay=WOOD) for x in(-.95,.95) for z in(-.62,.42)]
    n=8
    for i in range(n):
        x0=-1.08+2.16*i/n; x1=x0+2.16/n; c=c1 if i%2 else c2; g.plate([(x0,2.02,.72),(x1,2.02,.72),(x1,2.44,-.1),(x0,2.44,-.1),(x1,2.12,-.78),(x0,2.12,-.78)],[(0,1,2,3),(3,2,4,5)],c,FAB,.95,two=True); P=[(x0+(x1-x0)*(.5-.5*cos(t)),2.02-.13*sin(t),.725) for t in np.linspace(0,pi,6)]; g.plate(P,[(0,1,2,3),(0,3,4,5)],c,FAB,.95,two=True)
    S=[('#e8412f',.075),('#ff8a2a',.07),('#ffd23a',.075),('#6cbc3c',.09),('#5a2a7a',.07),('#f0801e',.085)]
    for i in range(3):
        x=-.62+i*.62; g.box((.54,.13,.52),(x,.87,.10),(-14,0,0),bv=.012,col=W2,lay=WOOD); c,r=S[(i+goods*3)%6]
        for k in range(9): g.sph(r,(x-.16+.16*(k%3),1.0+.045*(2-k//3),-.06+.16*(k//3)),n=6,col=c,rough=.4)
    for x in(-.5,.5): g.sph(.05,(x,1.92,.55),(1,1.25,1),n=8,col='#ffcf8a',em=1); g.light((x,1.9,.55),.9,1.0)
    g.tube([(-.95,2.02,.5),(-.5,1.96,.55),(0,2.0,.56),(.5,1.96,.55),(.95,2.02,.5)],.008,n=4,col='#3a2c26'); return fin(g,1.0,2.5,bx=[1.05,.62])
def korkuluk():
    g=G(); g.tube([(0,-.05,0),(0,1.7,0)],.035,n=6,col=W2,lay=WOOD); g.tube([(-.62,1.22,0),(.62,1.24,0)],.03,n=6,col=W2,lay=WOOD); g.lathe([(0,.72),(.22,.70),(.20,1.0),(.15,1.30),(.06,1.34)],n=12,col='#5f8fc4',lay=FAB,sc=(1,1,.7)); 
    for s in(-1,1): g.tube([(s*.12,1.24,0),(s*.52,1.23,0)],.085,n=8,rad=[1,.85],col='#5f8fc4',lay=FAB); g.tuft((s*.54,1.12,0),.24,.2,13,'#e8c45a',n=2,seed=5,wind=.4)
    g.sph(.20,(0,1.55,0),(1,.95,.95),n=12,col='#ecd2a0',lay=FAB); g.lathe([(.36,1.66),(.35,1.69),(.17,1.70),(.13,1.92),(0,1.95)],n=16,col='#d8a84a',lay=THATCH,us=1); g.torus(.17,.02,(0,1.72,0),n=16,m=5,col='#e0637a',lay=FAB)
    [g.sph(.026,(s*.07,1.58,.18),n=6,col='#2a2030') for s in(-1,1)]; g.lathe([(.03,0),(0,.12)],(0,1.53,.18),(90,0,0),n=6,col='#ff8a2a'); g.tube([(-.06,1.47,.175),(0,1.445,.185),(.06,1.47,.175)],.008,n=4,col='#7a3a2a'); g.tuft((0,.55,0),.26,.34,13,'#e8c45a',n=3,seed=2,wind=.4); g.box((.10,.10,.015),(.09,.90,.15),(0,0,10),bv=.002,col='#ffd27a',lay=FAB); return fin(g,.25,1.95)
def fiskiye():
    g=G(); g.cyl(.12,.05,n=12,col='#8a9ab0',rough=.35); g.tube([(0,0,0),(0,.42,0)],.025,n=6,col='#8a9ab0',rough=.35); g.sph(.05,(0,.44,0),n=8,col='#d9b46a',rough=.3); [g.tube([(0,.44,0),(s*.16,.50,0)],.016,n=5,col='#d9b46a',rough=.3) for s in(-1,1)]; return fin(g,.14,.55)
def kompost():
    g=G(); [g.box((.86,.13,.05),(0,.05+i*.16,s*.40),bv=.012,col=W1,lay=WOOD,jit=.1) for i in range(4) for s in(-1,1)]; [g.box((.05,.13,.80),(s*.42,.05+i*.16,0),bv=.012,col=W2,lay=WOOD) for i in range(4) for s in(-1,1)]; [g.box((.08,.74,.08),(a*.42,0,b*.40),bv=.012,col=W3,lay=WOOD) for a in(-1,1) for b in(-1,1)]; g.lathe([(0,.62),(.3,.58),(.40,.48)],n=14,col='#4a3524',lay=SOIL); [g.card((.2*cos(a),.60,.2*sin(a)),(.2,0,0),(0,.05,.18),[0,2,11][k%3],['#8ab84a','#d88a3a','#5a9440'][k%3],n=(0,1,.1),wind=.05) for k,a in enumerate((0,1.4,2.7,4.1,5.2))]; g.sph(.045,(.05,.64,.12),n=7,col='#e8412f'); return fin(g,.5,.7,bx=[.46,.43])
def tabela():
    g=G(); g.box((.11,1.7,.11),(0,-.05,0),bv=.016,col=W3,lay=WOOD); 
    for y,s,a,c in((1.32,1,14,'#c98a58'),(1.02,-1,-10,'#b98050'),(.74,1,-22,'#c98a58')):
        with g.at((0,y,.04),(0,a,0)): P=[(-.12*s,-.11),(.52*s,-.11),(.66*s,0),(.52*s,.11),(-.12*s,.11)]; g.poly(P if s>0 else P[::-1],.045,(0,0,0),(90,0,0),bv=.01,col=c,lay=WOOD); g.box((.34,.03,.006),(.2*s,-.015,.046),bv=.001,col='#5a3a28')
    g.sph(.08,(0,1.70,0),n=8,col='#ffd27a',rough=.35); [g.tuft((.2*cos(a),0,.2*sin(a)),.26,.3,[13,5,13,6][k],['#5a9040','#ffffff','#5a9040','#ff9fc4'][k],n=2,seed=k) for k,a in enumerate((.3,1.9,3.4,5))]; return fin(g,.2,1.8)
def sepet():
    g=G(); g.lathe([(0,0),(.17,0),(.23,.18),(.24,.20),(.21,.20),(.16,.03),(0,.03)],n=16,col='#b98448',lay=FAB,us=2); g.torus(.20,.018,(0,.19,0),(90,0,0),n=14,m=5,a0=pi,a1=2*pi,col='#8a5a30'); return fin(g,.24,.4)
# ───────── doğal kaynaklar ─────────
def mese(seed=3,k=1.0,cols=('#24592f','#3a7a38','#5f9c42','#8cba52')):
    g=G(); rg=RG(seed); H=1.9*k; B=[(0,2.75*k,0,1.05*k,.72*k,1.0*k),(-.85*k,2.35*k,.2,.74*k,.55*k,.7*k),(.88*k,2.4*k,.05,.74*k,.55*k,.7*k),(.05,2.25*k,.85*k,.66*k,.48*k,.6*k),(-.05,2.3*k,-.8*k,.66*k,.5*k,.6*k),(.1,3.35*k,0,.62*k,.45*k,.6*k)]
    g.tube([(0,-.08,0),(.06*k,H*.4,.02),(-.03,H,0)],.19*k,n=8,rad=[1.5,.95,.7],smooth=3,col='#6e4c38',lay=BARK,us=1.4)
    for a in np.linspace(0,2*pi,5,endpoint=False)+seed: g.tube([(cos(a)*.10*k,.22,sin(a)*.10*k),(cos(a)*.52*k,-.05,sin(a)*.52*k)],.09*k,n=5,rad=[1,.35],col='#6e4c38',lay=BARK,us=1.6)
    for b in B[1:]: g.tube([(0,H*.72,0),(b[0]*.45,H*.95,b[2]*.45),(b[0]*.8,b[1]-.05,b[2]*.8)],.085*k,n=5,rad=[1,.7,.3],smooth=2,col='#6e4c38',lay=BARK,us=1.6)
    g.canopy(B,170,.86*k,[0,1,2],list(cols),seed,wind=.42,shell=.55,dark=.36); return fin(g,.36*k,3.8*k,dist=.7,ao=.25)
def kutuk():
    g=G(); g.lathe([(.36,-.05),(.27,.06),(.24,.30),(.22,.33)],n=14,col='#6e4c38',lay=BARK,us=1.4); g.lathe([(0,.335),(.20,.335),(.225,.325)][::-1],n=14,cols=['#7a5236','#c89a62','#e0b884'],lay=WOOD); g.torus(.11,.006,(0,.335,0),n=14,m=4,col='#a87548'); [g.tube([(cos(a)*.2,.10,sin(a)*.2),(cos(a)*.48,-.04,sin(a)*.48)],.07,n=5,rad=[1,.3],col='#6e4c38',lay=BARK) for a in(.4,1.9,3.3,4.9)]; g.tuft((.3,0,.16),.26,.3,3,'#4a8a45',n=2,seed=1); g.sph(.06,(-.22,.2,.12),(1.3,.4,1),n=7,col='#e8c8a0'); return fin(g,.3,.35)
def nkaya(kind,seed=1):
    def f():
        g=G(); rg=RG(seed); st={'tas':'#9a958f','komur':'#6a6870','demir':'#8d827c','kristal':'#7a7696'}[kind]
        for i,(x,z,r) in enumerate(((0,0,.52),(.42,.16,.33),(-.38,.22,.30),(.08,-.34,.34))): g.rock(r,(x,r*.42,z),(1.05,.92,1),seed=seed*7+i,col=hx(st)*rg.uniform(.92,1.08),rr=(0,rg.uniform(0,360),0))
        if kind in('komur','demir'):
            for k in range(11): a=k*2.399; el=.15+.09*k; d=A([cos(a)*cos(el),sin(el),sin(a)*cos(el)]); p=A([.05,.22,.02])+d*A([.52,.44,.50]); g.rock(.085,p,(1,1,1),seed=k+3,col='#22222a' if kind=='komur' else ['#d8783a','#f0a058','#c0602a'][k%3],rough=.32 if kind=='demir' else .5,lay=NEUT)
        if kind=='kristal':
            for i,(x,z,h,r,c) in enumerate(((.05,.10,.85,.12,'#6fdcf5'),(.30,.02,.60,.09,'#c79bff'),(-.24,.10,.66,.10,'#ff8fc4'),(.14,.36,.42,.08,'#8fe6fb'),(-.10,-.18,.55,.09,'#c79bff'),(-.42,.28,.34,.07,'#ff9fd0'))): g.lathe([(r*.72,-.1),(r,h*.70),(0,h)],(x,.22,z),(rg.uniform(-16,16),rg.uniform(0,60),rg.uniform(-20,20)),n=6,crease=5,col=c,em=.42,rough=.15)
            g.light((0,.7,.1),1.1,1.6,'#9fd8ff')
        [g.tuft((.55*cos(a),0,.52*sin(a)),.22,.26,13,'#5a8a3c',n=2,seed=k) for k,a in enumerate((.6,2.3,4.2))]; return fin(g,.56,1.0 if kind=='kristal' else .85,dist=.5,ao=.35)
    return f
def kil():
    g=G(); g.lathe([(0,.24),(.22,.21),(.46,.10),(.62,-.02)][::-1],n=20,col='#c08a62',lay=SOIL,rough=1); [g.sph(r,(x,y,z),(1.2,.75,1),n=8,col=c,lay=PLAS,rough=.9) for x,y,z,r,c in((.1,.22,.05,.17,'#cf9a70'),(-.22,.15,.12,.13,'#c08a62'),(.32,.10,-.14,.12,'#b57e58'),(-.10,.13,-.25,.12,'#d4a27a'))]; g.lathe([(0,.012),(.74,.0)][::-1],n=20,col='#8a6a50',lay=SOIL); [g.tuft((.62*cos(a),0,.6*sin(a)),.5,.24,13,'#7a9a4a',n=2,seed=k) for k,a in enumerate((.4,2.2,3.9))]; return fin(g,.5,.4)
def bogurtlen():
    g=G(); B=[(0,.38,0,.50,.36,.46),(-.34,.28,.16,.32,.26,.30),(.36,.30,.08,.33,.28,.32)]; g.canopy(B,58,.42,[1,2],['#24552e','#3d7a36','#67a045'],6,wind=.2,shell=.6,flatb=.35,dark=.35); rg=RG(3)
    for i in range(26):
        b=A(B[i%3]); d=nrm(rg.normal(size=3)*A([1,.7,1])+A([0,.4,.25])); p=b[:3]+d*b[3:]*1.03
        if d[1]>-.05: g.sph(.045,p,n=6,col=['#5a2a7a','#7a3a9a','#c8304a'][i%3],rough=.25,wind=.2,part=1)
    return fin(g,.55,.8,ao=.35)
def mantarlik():
    g=G(); 
    for i,(x,z,h,r,c) in enumerate(((0,0,.24,.15,'#d8503a'),(.22,.10,.16,.10,'#e0a060'),(-.20,.12,.18,.11,'#d8503a'),(.05,-.22,.14,.09,'#e0a060'))):
        g.tube([(x,-.02,z),(x,h,z)],r*.3,n=7,rad=[1.3,.9],col='#fff0dc'); g.lathe([(r*.2,-.02),(r,-.01),(r*.92,r*.32),(r*.5,r*.62),(0,r*.68)],(x,h,z),(5,0,6),n=12,col=c,rough=.45); [g.sph(r*.13,(x+cos(k*2.4)*r*.5,h+r*.55,z+sin(k*2.4)*r*.5),(1,.5,1),n=5,col='#fff6ea') for k in range(4) if c=='#d8503a']
    [g.tuft((.3*cos(a),0,.28*sin(a)),.2,.24,3,'#4a8a45',n=2,seed=k) for k,a in enumerate((1,3,5))]; return fin(g,.32,.4)
def lif():
    g=G(); [g.tuft((x,0,z),h,.6,13,c,n=3,seed=i,wind=.8) for i,(x,z,h,c) in enumerate(((0,0,1.0,'#8fae52'),(.26,.12,.82,'#a8c05e'),(-.24,.10,.88,'#7f9e48'),(.04,-.24,.78,'#b4c868')))]; return fin(g,.4,1.0,ao=.5)
def yabancicek():
    g=G(); [g.tuft((x,0,z),h,.42,c,k,n=2,seed=i,wind=.5) for i,(x,z,h,c,k) in enumerate(((0,0,.62,8,'#b07ae8'),(.24,.08,.48,7,'#ff8f9f'),(-.22,.12,.46,7,'#ffd05a'),(.02,-.22,.52,9,'#a58af0'),(.2,-.18,.40,7,'#ff9fd0')))]; [g.card((.3*cos(a),.24+.05*(k%2),.3*sin(a)),(.15,0,0),(0,.05,.14),5,['#ffffff','#ffd6e6'][k%2],n=(0,1,.3),wind=.3) for k,a in enumerate(np.linspace(0,5.5,7))]; return fin(g,.36,.65)
def kabuk():
    g=G(); 
    def fan(p,r,c,a):
        with g.at(p,(62,a,0)):
            V=[(0,0,0)]; C=[hx(c)*.8]; n=11
            for i in range(n): t=pi*.12+pi*.76*i/(n-1); V.append((r*cos(t),(.05 if i%2 else .02),-r*sin(t))); C.append(hx(c)*(1.05 if i%2 else .86))
            g.raw(V,None,[(v[0]*2,v[2]*2) for v in V],[(0,i,i+1) for i in range(1,n)],A(C),NEUT,.35); g.raw([(v[0],v[1]-.02,v[2]) for v in V],None,[(v[0],v[2]) for v in V],[(0,i+1,i) for i in range(1,n)],A(C),NEUT,.35)
    fan((0,.03,.05),.24,'#ffc0b0',10); fan((.26,.02,.02),.15,'#fff0dc',-50); P=[(.0,0)]; g.lathe([(0,0),(.09,.03),(.10,.07),(.06,.13),(.04,.17),(0,.24)],(-.22,.04,.04),(70,40,0),n=10,col='#f3d0a0',rough=.35); [g.sph(.05,(x,.01,z),(1.3,.6,1),n=6,col=c,rough=.5) for x,z,c in((.1,-.14,'#d8ccc0'),(-.1,.2,'#bfb4aa'))]
    with g.at((-.04,.03,-.16),(0,0,0)): [g.tube([(0,0,0),(.13*cos(a),.0,.13*sin(a))],.032,n=5,rad=[1,.35],col='#ff8a5a') for a in np.linspace(0,2*pi,5,endpoint=False)]
    return fin(g,.32,.2)
def dalodun():
    g=G(); g.tube([(-.62,.09,.05),(-.1,.12,-.03),(.4,.10,.04),(.72,.2,.0)],.085,n=7,smooth=3,rad=[.8,1,.9,.5],col='#b9a48c',lay=BARK,us=1.4); g.tube([(.1,.12,0),(.28,.36,.12)],.045,n=5,rad=[1,.4],col='#b9a48c',lay=BARK); g.tube([(-.3,.06,.28),(.35,.07,.22)],.055,n=6,rad=[.7,1],col='#a8947c',lay=BARK); return fin(g,.5,.4,bx=[.7,.25])
def meyve(st):
    def f():
        g=G(); k=[.42,.75,1.0][st]
        if st==0: g.tube([(0,0,0),(.02,.5,0),(0,.75,0)],.022,n=5,col='#7a5a40',lay=BARK); g.canopy([(0,.72,0,.24,.24,.24)],18,.26,[2,1],['#3a7a34','#5a9a40','#8ab850'],1,wind=.4,shell=.4,dark=.45); g.tube([(.12,-.03,0),(.12,.62,0)],.018,n=5,col=W1,lay=WOOD); return fin(g,.2,1.0)
        B=[(0,1.75*k,0,.80*k,.56*k,.78*k),(-.52*k,1.52*k,.15,.52*k,.42*k,.5*k),(.55*k,1.55*k,.05,.52*k,.42*k,.5*k),(.0,1.45*k,.55*k,.48*k,.38*k,.42*k)]; g.tube([(0,-.05,0),(.05,.55*k,0),(0,1.25*k,0)],.125*k,n=8,rad=[1.4,.9,.7],smooth=3,col='#76543c',lay=BARK,us=1.5); [g.tube([(0,.85*k,0),(b[0]*.8,b[1]-.05,b[2]*.8)],.06*k,n=5,rad=[1,.4],col='#76543c',lay=BARK) for b in B[1:]]
        g.canopy(B,[0,80,120][st],.62*k,[1,2,0],['#2a6432','#44853a','#6fa846','#98c25a'],4,wind=.35,shell=.55,dark=.36); return fin(g,.3*k,2.3*k,dist=.6,ao=.28)
    return f
def meyveler(): # dalında meyveler: ana parça boyanır
    g=G(); rg=RG(5); B=[(0,1.75,0,.80,.56,.78),(-.52,1.52,.15,.52,.42,.5),(.55,1.55,.05,.52,.42,.5),(.0,1.45,.55,.48,.38,.42)]; n=0; i=0
    while n<17 and i<400:
        i+=1; b=A(B[i%4]); d=nrm(rg.normal(size=3)*A([1,.55,1])+A([0,-.25,.35])); p=b[:3]+d*b[3:]*1.0
        if any((((p-A(q[:3]))/A(q[3:]))**2).sum()<.85 for q in B): continue
        n+=1; g.sph(.078,p,(1,.96,1),n=8,wind=.32,**{**PR,'rough':.35})
    return fin(g,.3,2.2,ground=False,ao=.7)
def cicekler(): # ilkbahar çiçeği
    g=G(); rg=RG(6); B=[(0,1.75,0,.80,.56,.78),(-.52,1.52,.15,.52,.42,.5),(.55,1.55,.05,.52,.42,.5),(.0,1.45,.55,.48,.38,.42)]
    for i in range(30): b=A(B[i%4]); d=nrm(rg.normal(size=3)+A([0,.2,.2])); p=b[:3]+d*b[3:]*1.05; t=nrm(np.cross(d,rg.normal(size=3))); u=np.cross(t,d); g.card(p-u*.12,t*.26,u*.26,10,'#ffe4ee',n=d,wind=.35)
    return fin(g,.3,2.2,ground=False)
def buyukkaya(seed=1):
    def f():
        g=G(); rg=RG(seed); [g.rock(r,(x,y,z),(1.1,s,1),seed=seed*11+i,col=hx('#8d8884')*rg.uniform(.88,1.1),rr=(0,rg.uniform(0,360),0)) for i,(x,y,z,r,s) in enumerate(((0,.55,0,1.05,1.0),(.85,.25,.35,.62,.9),(-.85,.3,.25,.7,.85),(.15,1.15,-.35,.68,1.0),(-.4,.12,.9,.36,.8)))]; [g.tuft((1.2*cos(a),0,1.1*sin(a)),.36,.42,3,'#4a8a45',n=2,seed=k) for k,a in enumerate((.5,1.7,2.6,4.4,5.6))]; return fin(g,1.25,1.9,dist=.8,ao=.3)
    return f
# ───────── yapılar ─────────
def kopru():
    g=G(); [g.box((1.7,.07,.185),(0,-.07,-.40+i*.2),(0,((i*7)%5-2)*.7,0),bv=.014,col=W1,lay=WOOD,jit=.12) for i in range(5)]; [g.box((.10,.12,1.0),(x,-.18,0),bv=.012,col=W3,lay=WOOD) for x in(-.66,.66)]
    for s in(-1,1): g.tube([(s*.86,.62,-.5),(s*.86,.56,0),(s*.86,.62,.5)],.018,n=4,smooth=2,col='#c9ad82',lay=FAB); g.box((.08,.82,.08),(s*.86,-.2,-.5),bv=.014,col=W2,lay=WOOD)
    return fin(g,.5,.7,ground=False,ao=.5)
def koprubas():
    g=G()
    for s in(-1,1): g.box((.17,1.5,.17),(s*.95,-.35,0),bv=.02,col=W3,lay=WOOD); g.sph(.11,(s*.95,1.2,0),n=8,col='#ffd792',em=.6,rough=.2); g.box((.22,.05,.22),(s*.95,1.11,0),bv=.01,col='#3a3a44',rough=.4); g.light((s*.95,1.2,0),1.2,1.1); g.rock(.3,(s*1.05,-.02,.06),(1,.7,1),seed=4+s)
    return fin(g,.5,1.3,ao=.45)
def iskele():
    g=G(); [g.box((2.2,.07,.20),(0,-.07,-.52+i*.208),(0,((i*7)%5-2)*.6,0),bv=.014,col='#a8845c',lay=WOOD,jit=.12) for i in range(6)]; [g.box((.12,.14,1.25),(x,-.20,0),bv=.012,col=W3,lay=WOOD) for x in(-.85,.85)]; [g.tube([(s*1.0,-1.7,-.4),(s*1.0,.35,-.4)],.095,n=8,rad=[1.1,.9],col='#7a5a40',lay=BARK) for s in(-1,1)]; [g.tube([(s*1.0,.18,-.4),(s*1.0,.24,-.4)],.11,n=8,col='#e6d8b8',lay=FAB) for s in(-1,1)]; return fin(g,.6,.4,ground=False,ao=.5)
def maden():
    g=G(); rg=RG(4)
    for i in range(13): a=pi*i/12; g.rock(.95,(2.0*cos(a),.1+1.95*sin(a),-.5-.25*sin(a)),(1,.95,1.25),seed=i+3,col=hx('#8a8480')*rg.uniform(.85,1.1),rr=(0,rg.uniform(0,90),0))
    for i in range(9): a=pi*i/8; g.rock(1.15,(1.5*cos(a),1.0*sin(a)+.1,-1.7),(1.1,1.15,1),seed=i+40,col=hx('#7a7672')*rg.uniform(.9,1.1))
    [g.rock(1.2,(x,y,z),(1.1,1,1),seed=int(70+x*9+y),col='#827c78') for x,y,z in((-.7,2.4,-1.5),(.8,2.3,-1.6),(0,2.9,-2.0))]; g.box((2.2,2.3,.2),(0,0,-1.25),bv=.01,col='#120e18'); g.lathe([(0,.02),(1.3,.02)][::-1],(0,0,.4),n=20,sc=(1,1,1.2),col='#6a5a4c',lay=SOIL)
    for z in(-.05,-.75): [g.box((.22,2.15,.22),(x,0,z),(0,0,-3*x),bv=.02,col=W2,lay=WOOD) for x in(-1.02,1.02)]; g.box((2.5,.25,.26),(0,2.1,z),bv=.025,col=W3,lay=WOOD)
    for x in(-.32,.32): g.box((.06,.05,3.0),(x,.05,.35),bv=.008,col='#8a9ab0',rough=.35)
    [g.box((1.0,.06,.14),(0,.01,-.9+i*.42),bv=.012,col=W3,lay=WOOD) for i in range(7)]
    with g.at((0,.10,1.0)): g.box((.78,.42,.95),(0,.18,0),bv=.04,col='#6f7f94',rough=.4,taper=(1.2,1.1)); [g.cyl(.13,.05,(s*.34,.13,z),(0,0,90),n=12,col='#3a3a44',rough=.4) for s in(-1,1) for z in(-.28,.28)]; [g.rock(.19,(x,.62,z),seed=k,col=c,lay=l) for k,(x,z,c,l) in enumerate(((-.2,-.2,'#d8783a',NEUT),(.2,-.1,'#9a958f',STONE),(0,.25,'#9a958f',STONE),(-.22,.2,'#d8783a',NEUT),(.24,.28,'#8a8480',STONE)))]
    for s in(-1,1): g.lathe([(0,0),(.08,0),(.10,.05),(.10,.20),(0,.24)],(s*.72,1.72,.10),n=10,col='#ffd792',em=.7,rough=.2); g.light((s*.72,1.8,.2),1.8,1.4)
    for p,h,r,c,t in(((-1.75,0,.55),.7,.13,'#6fdcf5',(8,0,14)),((-1.55,0,.75),.45,.09,'#8fe6fb',(14,0,-6)),((1.8,0,.5),.62,.12,'#c79bff',(8,20,-14)),((1.6,0,.75),.4,.08,'#ff8fc4',(16,0,8))): g.lathe([(r*.7,0),(r,h*.72),(0,h)],p,t,n=6,crease=5,col=c,em=.45,rough=.15); g.light((p[0],h*.6,p[2]),.7,1.0,c)
    return fin(g,2.6,4.0,dist=.9,ao=.3,bx=[2.7,1.7])
def ev(W,D,F=1,wall='#efe2cc',roof='#b0563e',door='#3f7a86',shut='#5f8f7a',lay=PLAS,timber=1,cumba=0,rot=0,porch=0,seed=1,chim=1,rl=TILE,base='#8d8a86',h1=2.55,sign=None,awn=None,balk=0):
    """Safranbolu esintili ev: taş taban, ahşap hatıl, kiremit çatı. Ön yüz +z"""
    def f():
        g=G(); rg=RG(seed); y=.22; g.box((W+.3,.32,D+.3),(0,-.06,0),bv=.04,col=base,lay=STONE); H=h1; top=y; ov=0
        for fl in range(F):
            ov=.34 if (fl and cumba) else 0; w,d=W+ov*2*(cumba>1),D+ov; z0=ov/2; g.box((w,H,d),(0,top,z0),bv=.02,col=wall if fl or lay!=STONE else base,lay=PLAS if fl else lay,us=.8)
            if timber:
                for x in(-w/2,w/2): [g.box((.15,H,.15),(x,top,z0+z),bv=.018,col=W3,lay=WOOD) for z in(-d/2,d/2)]
                for yy in(top,top+H-.14): [g.box((w+.12,.14,.12),(0,yy,z0+s*d/2),bv=.016,col=W3,lay=WOOD) for s in(-1,1)]; [g.box((.12,.14,d+.12),(s*w/2,yy,z0),bv=.016,col=W3,lay=WOOD) for s in(-1,1)]
            if ov: [g.tube([(x,top-.45,D/2+.02),(x,top-.02,D/2+ov-.05)],.05,n=5,col=W3,lay=WOOD) for x in np.linspace(-W/2+.15,W/2-.15,4)]
            zf=z0+d/2; nw=max(1,int(w/1.55)); xs=np.linspace(-w/2+w/nw/2,w/2-w/nw/2,nw)
            def win(p,r,ww=.62,hh=.92,sh=1):
                with g.at(p,(0,r,0)):
                    g.box((ww+.16,hh+.16,.07),(0,-.08,0),bv=.016,col=W3,lay=WOOD); g.box((ww,hh,.06),(0,0,.018),bv=.004,col='#ffc873',em=.8); g.box((.035,hh,.03),(0,0,.055),bv=.003,col=W3); g.box((ww,.035,.03),(0,hh*.58,.055),bv=.003,col=W3); g.light((0,hh/2,.25),.8,1.0)
                    if sh: [g.box((.26,hh+.08,.05),(s*(ww/2+.22),-.04,.03),bv=.012,col=shut,lay=WOOD) for s in(-1,1)]
                    if fl or sh>1: g.box((ww+.2,.15,.2),(0,-.24,.12),bv=.02,col=W2,lay=WOOD); [g.card((-.32+k*.106,-.11,.14),(.26,0,0),(0,.25,.07),[5,10,6][k%3],['#ffffff','#ff9fc4','#ff8f8f','#ffd46a','#d3a8f5'][(k+seed)%5],n=(0,.7,1),wind=.2) for k in range(7)]
            dx=xs[0] if nw>1 else 0
            for i,x in enumerate(xs):
                if fl==0 and i==0:
                    g.box((1.14,2.12,.08),(x,top-.1,zf),bv=.02,col=W3,lay=WOOD); g.box((.92,1.98,.10),(x,top-.08,zf+.015),bv=.015,col=door,lay=WOOD); [g.box((.32,.62,.03),(x+a*.2,top+.14+b*.80,zf+.07),bv=.012,col=hx(door)*.82,lay=WOOD) for a in(-1,1) for b in(0,1)]; g.sph(.04,(x+.36,top+.95,zf+.10),n=8,col='#d9b46a',rough=.3); [g.box((1.4-.0*k,.11,.34),(x,-.06+.10*k,zf+.42-.24*k),bv=.02,col=base,lay=STONE) for k in range(2)]
                    if awn: [g.plate([(x-.8+.2*i2,top+2.42,zf+.05),(x-.6+.2*i2,top+2.42,zf+.05),(x-.6+.2*i2,top+2.1,zf+.75),(x-.8+.2*i2,top+2.1,zf+.75)],[(0,1,2,3)],awn if i2%2 else '#fff4e6',FAB,two=True) for i2 in range(8)]
                    else: g.lathe([(0,0),(.07,0),(.09,.04),(.09,.18),(0,.22)],(x+.72,top+1.7,zf+.12),n=8,col='#ffd792',em=.7); g.light((x+.72,top+1.8,zf+.2),1.3,1.1)
                elif balk and fl==1 and i==nw//2: g.box((1.0,2.0,.08),(x,top,zf),bv=.02,col=W3,lay=WOOD); g.box((.82,1.9,.09),(x,top+.02,zf+.01),bv=.01,col='#ffc873',em=.75); g.box((.04,1.9,.03),(x,top+.02,zf+.06),bv=.004,col=W3); g.box((2.6,.12,.95),(x,top-.12,zf+.45),bv=.02,col=W2,lay=WOOD); [g.tube([(x+q,top,zf+.88),(x+q,top+.78,zf+.88)],.026,n=5,col='#f3ece0') for q in np.linspace(-1.25,1.25,11)]; g.box((2.6,.07,.08),(x,top+.78,zf+.88),bv=.014,col='#f3ece0'); [g.box((.08,.07,.9),(x+s*1.27,top+.78,zf+.45),bv=.014,col='#f3ece0') for s in(-1,1)]; [g.box((.12,2.4,.12),(x+s*1.2,top-H+.0,zf+.8),bv=.016,col=W3,lay=WOOD) for s in(-1,1)]
                else: win((x,top+.86,zf),0,sh=2 if fl==0 and i%2 else 1)
            ns=max(1,int(d/1.9)); [win((s*w/2,top+.86,z0-d/2+d*(i+.5)/ns),s*90,sh=0) for s in(-1,1) for i in range(ns)]; win((0,top+.86,z0-d/2),180,sh=0); top+=H
        w,d=W+(.68 if cumba>1 and F>1 else 0),D+ov; z0=ov/2; e=.42; al=36; rh=math.tan(math.radians(al))*(d/2+e) # sırt x boyunca
        for s in(-1,1):
            L=(d/2+e)/cos(math.radians(al)); n=1
            with g.at((0,top+rh-.18,z0),(s*al,0,0)): g.box((w+2*e*.8,.12,L),(0,0,s*L/2),bv=.03,col=roof,lay=rl,us=.55); g.box((w+2*e*.8-.1,.06,L-.05),(0,-.06,s*L/2),bv=.01,col=W3,lay=WOOD)
        g.tube([(-w/2-e*.8,top+rh-.10,z0),(w/2+e*.8,top+rh-.10,z0)],.10,n=7,col=hx(roof)*.9,lay=PLAS)
        for s in(-1,1): g.plate([(s*w/2,top-.02,z0-d/2),(s*w/2,top-.02,z0+d/2),(s*w/2,top+rh*(d/2)/(d/2+e)+.02,z0)],[(0,1,2) if s<0 else (1,0,2)],wall,PLAS,.85); g.cyl(.24,.06,(s*(w/2+.01),top+.42,z0),(0,0,-s*90),n=14,col=W3); g.cyl(.18,.08,(s*(w/2+.01),top+.42,z0),(0,0,-s*90),n=14,col='#ffc873',em=.75)
        if chim: 
            with g.at((w*.28,top+rh*.35,z0-d*.2)): g.box((.46,rh*.65+.75,.46),bv=.02,col=base,lay=STONE); g.box((.58,.10,.58),(0,rh*.65+.70,0),bv=.02,col='#77727a',lay=STONE)
            g.meta['smoke']=[round(w*.28,2),round(top+rh+.95,2),round(z0-d*.2,2)]
        if porch: zf=D/2; g.box((W,.12,1.3),(0,.10,zf+.7),bv=.02,col=W1,lay=PLANK); [g.box((.12,2.2,.12),(x,.2,zf+1.2),bv=.016,col=W2,lay=WOOD) for x in(-W/2+.1,-W/6,W/6,W/2-.1)]; g.box((W+.3,.09,1.6),(0,2.44,zf+.72),(12,0,0),bv=.02,col=roof,lay=rl,us=.55)
        if sign: g.box((1.5,.40,.07),(W*.12,top-.62-(H if F>1 else 0),D/2+(.12)),bv=.02,col=W2,lay=WOOD); sign(g,(W*.12,top-.62-(H if F>1 else 0)+.2,D/2+.18))
        for k in range(8): g.card((-W/2-.03,.3+.3*k,D/2-.4-.16*k),(0,0,.62),(0,.62,0),1,['#3f7a3a','#5a9440'][k%2],n=(-1,.2,.2),wind=.12)
        for x in(-W/2+.0,W/2): g.canopy([(x,.3,D/2+.35,.42,.32,.32)],24,.36,[2,1],['#2c6030','#4a8638','#74a848'],seed,wind=.2,shell=.55,flatb=.35,dark=.38); [g.card((x-.25+.12*k,.42+.06*(k%2),D/2+.55),(.18,0,0),(0,.16,.05),5,['#ff9fc4','#fff','#ffd46a'][k%3],n=(0,.8,1),wind=.2) for k in range(5)]
        g.meta.update(door=[round(float(dx),2),round(D/2,2)]); return fin(g,max(W,D)/2,round(top+rh,2),dist=.8,ao=.34,rays=24,bx=[W/2+.12,D/2+.12])
    return f
def s_ekmek(g,p): g.sph(.15,p,(1.6,.75,.5),n=10,col='#e0a050'); [g.box((.02,.10,.02),(p[0]-.1+k*.1,p[1]+.02,p[2]+.07),(0,0,30),bv=.004,col='#a8642a') for k in range(3)]
def s_cay(g,p): g.lathe([(.05,-.14),(.035,-.02),(.06,.10),(.062,.12)],p,n=12,col='#d8502a',rough=.2,em=.15); g.lathe([(0,-.15),(.12,-.15),(.13,-.13)],p,n=14,col='#ffffff')
def s_orse(g,p): g.box((.34,.10,.12),(p[0],p[1],p[2]),bv=.02,col='#5a6a80',rough=.35); g.box((.14,.16,.1),(p[0],p[1]-.14,p[2]),bv=.02,col='#5a6a80',rough=.35)
def ahir_(): return None
def saatkule():
    g=G(); g.box((1.9,.4,1.9),bv=.05,col='#9a948c',lay=STONE); g.box((1.45,4.2,1.45),(0,.4,0),bv=.04,col='#efe2cc',lay=PLAS,us=.7,taper=(.9,.9)); [g.box((.2,4.2,.2),(a*.68,.4,b*.68),(2.2*b*-1,0,2.2*a),bv=.03,col='#9a948c',lay=STONE) for a in(-1,1) for b in(-1,1)]; g.box((1.75,.18,1.75),(0,4.5,0),bv=.03,col=W3,lay=WOOD)
    for r in(0,90,180,270):
        with g.at((0,3.75,0),(0,r,0)): g.cyl(.48,.06,(0,0,.67),(90,0,0),n=26,col=W3); g.cyl(.41,.08,(0,0,.67),(90,0,0),n=26,col='#fff4d8',em=.55); [g.box((.03,.09,.02),(.33*sin(k*pi/6),.33*cos(k*pi/6)-.045,.755),bv=.002,col='#5a3a48') for k in range(12)]; g.light((0,0,.95),1.0,1.3)
    g.box((1.2,.9,1.2),(0,4.68,0),bv=.03,col='#e8d8c0',lay=PLAS); [g.box((.62,.62,1.24 if q else .02),(0,4.78,0),(0,90*q,0),bv=.01,col='#2a2038') for q in(0,1)]; g.box((.62,.62,1.24),(0,4.78,0),bv=.01,col='#2a2038'); g.lathe([(0,.0),(.17,.0),(.13,.12),(.11,.25),(0,.28)],(0,4.95,.55),n=14,col='#d9b46a',rough=.3); g.lathe([(1.02,5.55),(.55,6.1),(.12,6.75),(0,6.85)],n=4,a0=pi/4,a1=pi/4+2*pi,col='#b0563e',lay=TILE,us=.6,crease=10); g.sph(.10,(0,6.9,0),n=8,col='#ffd27a',rough=.3); g.poly([(x*.13,y*.13) for x,y in heart_pts(22)],.05,(0,7.1,-.02),(90,0,0),bv=.012,col='#ffd27a',rough=.3)
    g.box((.8,1.5,.1),(0,.35,.72),bv=.02,col='#3f7a86',lay=WOOD); g.meta.update(clock=[0,3.75,.76]); return fin(g,1.0,7.2,dist=.8,ao=.35,bx=[.95,.95])
def kayik():
    g=G(); return g
# ───────── el aletleri: tutma noktası y=0, uç yukarıda ─────────
def capa(): g=G(); g.tube([(0,-.25,0),(0,.62,0)],.022,n=6,col='#b98a5c',lay=WOOD); g.box((.17,.045,.05),(.05,.60,0),bv=.01,col='#8a9ab0',rough=.35); g.box((.06,.20,.20),(.135,.43,0),(0,0,8),bv=.012,col='#a8b8cc',rough=.3,taper=(.3,1)); return fin(g,.2,.7,ground=False)
def balta(): g=G(); g.tube([(0,-.22,0),(0,.50,0)],.024,n=6,col='#a8764a',lay=WOOD); g.poly([(-.04,-.07),(.07,-.05),(.20,-.14),(.23,0),(.20,.14),(.07,.05),(-.04,.07)],.045,(0,.44,-.022),(90,0,0),bv=.012,col='#a8b8cc',rough=.3); g.box((.07,.09,.05),(-.02,.40,0),bv=.01,col='#e0637a',rough=.4); return fin(g,.2,.6,ground=False)
def kazma(): g=G(); g.tube([(0,-.22,0),(0,.56,0)],.024,n=6,col='#a8764a',lay=WOOD); g.tube([(-.30,.44,0),(-.14,.53,0),(0,.555,0),(.14,.53,0),(.30,.44,0)],.036,n=6,rad=[.25,.9,1.15,.9,.25],smooth=2,col='#a8b8cc',rough=.3); return fin(g,.3,.6,ground=False)
def sulama(): g=G(); g.lathe([(0,0),(.14,0),(.15,.03),(.14,.22),(.12,.24),(.02,.25)],(0,-.24,0),n=16,col='#6fb8d8',rough=.35); g.tube([(.13,-.14,0),(.26,.0,0),(.34,.06,0)],.028,n=6,rad=[1.2,.9,.8],col='#6fb8d8',rough=.35); g.lathe([(0,0),(.06,.0),(.07,.03),(0,.035)],(.35,.07,0),(0,0,-50),n=10,col='#d9b46a',rough=.3); g.torus(.10,.016,(0,.02,0),(90,0,0),n=16,m=5,a0=pi,a1=2*pi,col='#5a9ab8',rough=.35); g.torus(.09,.014,(-.14,-.12,0),(90,0,0),n=14,m=5,a0=pi/2,a1=3*pi/2,col='#5a9ab8',rough=.35); return fin(g,.3,.4,ground=False)
def kurek(): g=G(); g.tube([(0,-.25,0),(0,.46,0)],.022,n=6,col='#b98a5c',lay=WOOD); g.box((.20,.26,.03),(0,.42,0),bv=.014,col='#a8b8cc',rough=.3,taper=(.6,1)); return fin(g,.2,.7,ground=False)
STR=dict(tezgah=tezgah,depo=depo,pano=pano,stand1=stand,stand2=lambda:stand('#6fc4d8','#fff4e6',1),korkuluk=korkuluk,fiskiye=fiskiye,kompost=kompost,tabela=tabela,sepet=sepet,
 mese=mese,mese2=lambda:mese(8,.85,('#2c5f2c','#4a8438','#7aa544','#a8c25a')),kutuk0=kutuk,n_tas=nkaya('tas',1),n_komur=nkaya('komur',2),n_demir=nkaya('demir',3),n_kristal=nkaya('kristal',4),n_kil=kil,n_bogurtlen=bogurtlen,n_mantar=mantarlik,n_lif=lif,n_cicek=yabancicek,n_kabuk=kabuk,n_dal=dalodun,
 m_fidan=meyve(0),m_genc=meyve(1),m_agac=meyve(2),m_meyve=meyveler,m_cicek=cicekler,kayalik1=buyukkaya(1),kayalik2=buyukkaya(2),kopru=kopru,koprubas=koprubas,iskele=iskele,maden=maden,saatkule=saatkule,
 ev1=ev(4.4,3.6,1,wall='#e8c89a',lay=PLANK,roof='#c89a4a',rl=THATCH,door='#c8605a',shut='#c8605a',seed=2,h1=2.45),ev2=ev(5.4,4.2,1,wall='#f0e2cc',roof='#b8573c',door='#3f7a86',shut='#4a8a96',seed=3,porch=1,h1=2.7),ev3=ev(6.0,4.6,2,wall='#f6ead6',roof='#a84a3a',door='#8a3f5a',shut='#6f86b8',seed=4,cumba=1,balk=1,h1=2.65),
 koyev1=ev(4.4,3.6,2,wall='#f4ead8',roof='#b0563e',door='#3f7a86',shut='#4a8a96',cumba=2,seed=5,awn='#e8a040',sign=s_ekmek),koyev2=ev(4.8,3.6,1,wall='#f2c9b8',roof='#a84a4a',door='#6a4a8a',shut='#8a6ab0',seed=6,awn='#6fb8a0',sign=s_cay),koyev3=ev(4.0,3.8,2,wall='#cfe0e6',roof='#8a5a6a',door='#b8703a',shut='#d89a5a',cumba=1,seed=7,sign=s_orse,lay=STONE),
 t_capa=capa,t_balta=balta,t_kazma=kazma,t_sulama=sulama,t_kurek=kurek)
ALL={**PIECES,**STR}
