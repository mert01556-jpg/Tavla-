# Yaşam paketi: çiftlik yapıları, gereçler, balıklar, böcekler, yemekler, ürün simgeleri
from mk import *
from kur import fin,BRICK,TILE,THATCH
from mobilya import yum,ayak,tb,fon,W1,W2,W3,WA,WK
D={}
def m(ad,r=.4,h=.6,**kw):
    def deco(f):
        def y(): g=G(); f(g); return fin(g,r,h,**{'dist':.4,'ao':.42,'rays':26,**kw})
        D[ad]=y; return f
    return deco
S=dict(r=.3,h=.4,dist=.25,ao=.5)
# ── çiftlik ──
@m('ahir',r=2.6,h=4.3,bx=[2.55,2.05],dist=1.1,ao=.32)
def _(g):
    K='#b8473c'; g.box((5.0,.35,4.0),(0,0,0),bv=.03,col='#8d8a86',lay=STONE)
    for z in(-1.95,1.95): g.box((4.9,2.1,.12),(0,.35,z),bv=.02,col=K,lay=PLANK,us=.7)
    for x in(-2.4,2.4): g.box((.12,2.1,3.9),(x,.35,0),bv=.02,col=K,lay=PLANK,us=.7)
    for z in(-1.97,1.97): g.poly([(-2.44,0),(2.44,0),(1.62,-1.05),(0,-1.72),(-1.62,-1.05)],.12,(0,2.44,z+(.06 if z<0 else -.06)),(90,0,0),bv=.01,col=K,lay=PLANK,us=.7)
    for s in(-1,1): g.box((1.42,.10,4.5),(s*2.12,2.92,0),(0,0,-s*52),bv=.02,col='#6a7486',lay=PLANK,us=.6); g.box((1.86,.10,4.5),(s*.86,3.80,0),(0,0,-s*22.5),bv=.02,col='#747f92',lay=PLANK,us=.6)
    g.box((.22,.14,4.56),(0,4.13,0),bv=.03,col='#5a6476')
    for s in(-1,1): [g.box((.09,2.1,.05),(s*2.36,.35,q*2.03),bv=.012,col=WK) for q in(-1,1)]
    g.box((4.8,.10,.05),(0,2.40,2.03),bv=.012,col=WK); g.box((1.9,1.9,.04),(0,.35,2.0),bv=.01,col='#4a2f2a',lay=PLANK)
    for s in(-1,1):
        with g.at((s*1.12,.38,2.10),(0,s*-0,0)): g.box((.98,1.84,.07),(0,0,0),bv=.015,col='#c8584a',lay=PLANK); [g.box((.98,.10,.03),(0,y,.045),bv=.01,col=WK) for y in(0,.87,1.74)]; [g.box((.10,1.84,.03),(x,0,.045),bv=.01,col=WK) for x in(-.44,.44)]; [g.box((1.10,.09,.028),(0,.42+.87*i,.045),(0,0,q),bv=.01,col=WK) for i,q in((0,40),(1,-40))]
    g.box((.9,.8,.05),(0,2.72,2.02),bv=.01,col='#4a2f2a'); [g.box((.10,.96,.05),(s*.48,2.66,2.05),bv=.012,col=WK) for s in(-1,1)]; [g.box((1.06,.10,.05),(0,y,2.05),bv=.012,col=WK) for y in(2.62,3.5)]; yum(g,(.74,.34,.36),(0,2.74,2.02),col='#e8c05c',lay=THATCH,e=.5,us=1); g.tube([(0,3.72,1.9),(0,3.78,2.6)],.05,n=6,col=W2,lay=WOOD); g.tube([(0,3.72,2.52),(0,3.10,2.52)],.012,n=4,col='#d8c8a0')
    for s in(-1,1): g.box((.05,.62,.66),(s*2.47,1.2,-.4),bv=.01,col='#8fc8e0',rough=.15,em=.12); [g.box((.06,.08,.80),(s*2.49,y,-.4),bv=.012,col=WK) for y in(1.14,1.80)]; [g.box((.06,.74,.08),(s*2.49,1.14,-.4+q*.36),bv=.012,col=WK) for q in(-1,0,1)]
    g.lathe([(.035,0),(.035,.55)],(0,4.24,1.4),n=6,col='#4a4450'); g.box((.02,.10,.42),(0,4.66,1.4),bv=.005,col='#e8b04a',rough=.35); g.sph(.075,(0,4.80,1.42),(.4,1,1.2),n=8,col='#e8b04a',rough=.35); g.lathe([(.07,0),(.09,.10),(.05,.16),(0,.18)],(1.75,1.95,2.12),n=10,col='#ffd98a',em=.9); g.light((1.75,1.95,2.3),1.0,3.2)
@m('kumes',r=1.3,h=2.3,bx=[1.2,.95],dist=.8,ao=.34)
def _(g):
    K='#ffd98a'; [g.lathe([(.06,0),(.05,.42)],(sx*.95,0,sz*.68),n=7,col=W3,lay=WOOD) for sx in(-1,1) for sz in(-1,1)]; g.box((2.2,.10,1.7),(0,.38,0),bv=.02,col=W2,lay=WOOD); g.box((2.0,.92,1.5),(0,.46,0),bv=.03,col=K,lay=PLANK,us=.9)
    for z in(-.75,.75): g.poly([(-1.0,0),(1.0,0),(0,-.74)],.05,(0,1.37,z+(-.0 if z<0 else -.05)),(90,0,0),bv=.008,col=K,lay=PLANK,us=.9)
    for s in(-1,1): g.box((1.42,.10,1.86),(s*.56,1.70,0),(0,0,-s*37),bv=.02,col='#c49a56',lay=THATCH,us=.8)
    g.box((.16,.12,1.9),(0,2.10,0),bv=.04,col='#a87e44',lay=THATCH); g.cyl(.21,.03,(-.42,.80,.755),(90,0,0),n=20,col='#4a2f2a'); g.torus(.215,.03,(-.42,.80,.77),(90,0,0),n=22,m=6,col=WK)
    g.box((.36,.04,1.0),(-.42,.16,1.18),(32,0,0),bv=.01,col=W1,lay=WOOD); [g.box((.36,.03,.035),(-.42,.42-.12*i,.86+.19*i),(32,0,0),bv=.006,col=W3) for i in range(5)]
    g.box((.50,.42,.02),(.45,.72,.76),bv=.01,col='#8fd0e8',em=.18,rough=.12); [g.box((.58,.06,.05),(.45,y,.775),bv=.01,col=WK) for y in(.68,1.12)]; [g.box((.05,.46,.05),(x,.70,.775),bv=.01,col=WK) for x in(.18,.45,.72)]
    g.box((.62,.40,.9),(1.22,.52,0),bv=.03,col='#f0b85c',lay=PLANK); g.box((.76,.06,1.0),(1.26,.94,0),(0,0,-14),bv=.015,col='#c49a56',lay=THATCH); g.sph(.05,(.45,1.55,.78),(1,1,.5),n=10,col='#e8506a'); [g.sph(.04,(.45+s*.035,1.585,.78),(1,1,.5),n=8,col='#e8506a') for s in(-1,1)]
@m('kovan',r=.4,h=1.1,bx=[.34,.30])
def _(g): ayak(g,.52,.46,.26,.028,W3); g.box((.60,.05,.54),(0,.25,0),bv=.012,col=W2,lay=WOOD); [g.box((.54,.26,.48),(0,.30+.27*i,0),bv=.015,col=c,lay=PLANK) for i,c in enumerate(('#fff0d0','#ffd27a'))]; g.box((.64,.07,.58),(0,.84,0),bv=.02,col='#6fb0c8',lay=PLANK); g.box((.24,.035,.02),(0,.34,.245),bv=.006,col='#3a2420'); g.box((.32,.02,.10),(0,.29,.29),bv=.006,col=W1); [g.poly([(.05*cos(a),.05*sin(a)) for a in np.linspace(0,2*pi,6,endpoint=False)],.01,(x,.70+dy,.245),(90,0,0),bv=.002,col='#f0a030') for x,dy in((-.05,0),(.05,0),(0,.08))]
@m('yemlik',r=.6,h=.5,bx=[.62,.28])
def _(g): [g.tube([(s*.52,0,q*.18),(s*.52,.42,-q*.18)],.03,n=6,col=W3,lay=WOOD) for s in(-1,1) for q in(-1,1)]; [g.box((1.2,.30,.035),(0,.18,q*.16),(q*22,0,0),bv=.01,col=W1,lay=PLANK) for q in(-1,1)]; [g.box((.035,.28,.34),(s*.56,.18,0),bv=.01,col=W1,lay=PLANK) for s in(-1,1)]; g.sph(1,(0,.36,0),(.54,.12,.18),n=14,col='#e8c860',lay=THATCH)
@m('yalak',r=.7,h=.4,bx=[.70,.34])
def _(g): g.box((1.36,.40,.62),(0,0,0),bv=.05,col='#a09a94',lay=STONE); g.box((1.16,.02,.44),(0,.385,0),bv=.004,col='#5fb8dc',rough=.06); g.tube([(-.56,.30,-.22),(-.56,.78,-.22),(-.42,.84,-.14),(-.36,.74,-.10)],.032,n=7,smooth=3,col='#5a6476',rough=.4)
@m('balya',r=.5,h=.5,bx=[.45,.32])
def _(g): yum(g,(.88,.50,.60),(0,0,0),col='#e8c05c',lay=THATCH,e=.22,us=1.1); [g.box((.03,.51,.61),(x,-.003,0),bv=.01,col='#b8703c') for x in(-.2,.2)]
@m('barinak',r=1.6,h=2.7,bx=[1.5,.95],dist=.8,ao=.36)
def _(g):
    g.box((2.9,.12,1.8),(0,0,0),bv=.02,col='#a09a94',lay=STONE); g.box((2.7,1.5,1.5),(0,.12,-.05),bv=.03,col='#fff0dc',lay=PLAS); g.box((2.74,.42,1.54),(0,.12,-.05),bv=.03,col='#6fc4b8',lay=PLANK)
    for z in(-.80,.70): g.poly([(-1.35,0),(1.35,0),(0,-.80)],.05,(0,1.60,z),(90,0,0),bv=.008,col='#fff0dc',lay=PLAS)
    for s in(-1,1): g.box((1.86,.10,2.0),(s*.76,2.02,-.03),(0,0,-s*30.6),bv=.02,col='#e8785c',lay=TILE,us=.6)
    g.box((.62,1.12,.05),(-.62,.14,.72),bv=.01,col='#c86a4a',lay=PLANK); g.sph(.03,(-.40,.70,.76),n=8,col='#ffd27a',rough=.3); g.box((.80,.56,.03),(.55,.72,.71),bv=.01,col='#ffe2a8',em=.5,rough=.2); [g.box((.92,.07,.06),(.55,y,.73),bv=.012,col=WK) for y in(.66,1.28)]; [g.box((.06,.66,.06),(x,.66,.73),bv=.012,col=WK) for x in(.10,.55,1.0)]
    g.cyl(.17,.05,(0,1.94,.75),(90,0,0),n=20,col='#ffd27a'); g.sph(.07,(0,1.90,.80),(1.15,.9,.4),n=10,col='#8a4a2c'); [g.sph(.032,(x,y,.80),(1,1.2,.5),n=8,col='#8a4a2c') for x,y in((-.085,1.95),(-.035,2.01),(.035,2.01),(.085,1.95))]; g.box((1.0,.05,.55),(.55,1.36,.95),(16,0,0),bv=.015,col='#ff9cc4',lay=FAB); g.lathe([(.12,0),(.15,.05),(.13,.05),(0,.03)],(.35,.12,1.05),n=14,col='#e8506a',rough=.3); g.lathe([(.12,0),(.15,.05),(.13,.05),(0,.03)],(.72,.12,1.05),n=14,col='#6fb8e8',rough=.3); g.light((0,1.5,1.0),.7,2.4)
@m('kardanadam',r=.55,h=1.75)
def _(g): g.sph(.44,(0,.40,0),n=20,col='#f4faff',rough=.75); g.sph(.32,(0,.98,0),n=18,col='#f8fcff',rough=.75); g.sph(.235,(0,1.42,0),n=18,col='#ffffff',rough=.75); g.lathe([(.035,0),(0,.22)],(0,1.41,.20),(90,0,0),n=8,col='#ff8a2a'); [g.sph(.028,(s*.085,1.49,.205),n=8,col='#241a20',rough=.3) for s in(-1,1)]; [g.sph(.016,(.10*sin(a),1.36-.035*cos(a*1.1),.215),n=6,col='#241a20') for a in(-.9,-.45,0,.45,.9)]; [g.sph(.03,(0,y,z),n=7,col='#e0506a') for y,z in((.86,.30),(1.0,.315),(1.12,.29))]; g.torus(.225,.055,(0,1.22,0),n=22,m=7,col='#e0506a',lay=FAB); g.box((.11,.34,.05),(.12,.92,.27),(-14,0,8),bv=.02,col='#e0506a',lay=FAB); g.lathe([(.27,1.60),(.27,1.63),(.18,1.64),(.175,1.88),(0,1.89)],n=18,col='#3a3448',lay=FAB); g.torus(.18,.022,(0,1.67,0),n=18,m=5,col='#ffd27a'); [g.tube([(s*.28,1.04,0),(s*.52,1.20,.05),(s*.66,1.38,.04)],.02,n=5,col='#6a4028',lay=BARK) for s in(-1,1)]; [g.tube([(s*.56,1.25,.05),(s*.70,1.22,.10)],.012,n=4,col='#6a4028') for s in(-1,1)]
@m('kartopu',r=.3,h=.4,dist=.3)
def _(g): g.sph(.5,(0,.5,0),n=20,col='#f8fcff',rough=.8)
@m('dilektasi',r=.8,h=1.2)
def _(g): g.rock(.6,(0,.35,0),(1,.9,.8),seed=5,col='#9a94a8'); g.poly([(x*.018,y*.018) for x,y in heart_pts(24)],.05,(0,.62,.46),(78,0,0),col='#ff8fc4',em=.3)
@m('senlik',r=.5,h=2.6)
def _(g): g.lathe([(.07,0),(.05,2.4),(.09,2.42),(0,2.55)],n=10,col=WK,lay=WOOD); [g.tube([(0,2.35,0),(cos(a)*.6,1.7,sin(a)*.6),(cos(a)*.75,.9,sin(a)*.75)],.03,n=5,smooth=4,flat=.3,col=c,lay=FAB) for a,c in zip(np.linspace(0,2*pi,8,endpoint=False),['#e8506a','#ffd27a','#6fc4d8','#a8d08a']*2)]; [g.sph(.07,(cos(a)*.12,2.38,sin(a)*.12),n=8,col=c) for a,c in zip(np.linspace(0,2*pi,6,endpoint=False),['#ff9cc4','#ffd27a','#fff0e0']*2)]
@m('sergi',r=1.0,h=2.2,bx=[1.0,.5],dist=.7)
def _(g): [g.lathe([(.045,0),(.04,2.05)],(sx*.95,0,sz*.45),n=8,col=W2,lay=WOOD) for sx in(-1,1) for sz in(-1,1)]; g.box((1.9,.08,.9),(0,.72,0),bv=.02,col=W1,lay=WOOD); g.box((1.86,.62,.05),(0,.10,.42),bv=.012,col='#ff9cc4',lay=PLANK); [g.box((.255,.05,1.25),(-.89+.254*i,2.02,.06),(12,0,0),bv=.015,col='#fff4e6' if i%2 else '#e8506a',lay=FAB) for i in range(8)]; [(g.box((.40,.12,.34),(x,.80,.05),bv=.015,col=W2,lay=PLANK),[g.sph(.06,(x+dx,.95,.05+dz),n=8,col=c,rough=.35) for dx in(-.11,0,.11) for dz in(-.08,.08)]) for x,c in((-.62,'#e8412f'),(-.2,'#ff9420'),(.22,'#8ad04a'),(.64,'#ffcf3a'))]
# ── el gereçleri (sap +x) ──
@m('t_olta',**S)
def _(g): g.tube([(-.10,0,0),(.45,0,0),(1.25,.02,0)],.020,n=6,rad=[1.2,1,.35],smooth=3,col=W1,lay=WOOD); g.tube([(-.12,0,0),(.12,0,0)],.028,n=7,col='#3f7a86',lay=FAB); g.cyl(.045,.05,(.16,-.05,-.025),(90,0,0),n=12,col='#c8ccd8',rough=.25); g.tube([(1.25,.02,0),(1.25,-.02,0)],.004,n=3,col='#ffffff')
@m('t_firca',**S)
def _(g): g.sph(.07,(.10,0,0),(1.5,.5,.8),n=12,col=W1,lay=WOOD); [g.box((.012,.05,.10),(.02+.026*i,-.075,0),bv=.003,col='#fff0d8') for i in range(7)]
@m('t_ag',**S)
def _(g): g.lathe([(.016,0),(.014,.80)],(0,0,0),(0,0,-90),n=7,col=W1,lay=WOOD); g.torus(.17,.012,(.96,0,0),(90,0,0),n=22,m=5,col='#c8ccd8',rough=.3); g.lathe([(.165,0),(.13,-.16),(.05,-.30),(0,-.33)],(.96,0,0),(90,0,0),n=16,col='#fff6ff',lay=FAB,rough=.9)
@m('t_kova',**S)
def _(g): g.lathe([(.09,0),(.125,.20),(.135,.21),(.115,.20),(0,.18)],(0,-.22,0),n=16,col='#8fa8bc',rough=.35); g.torus(.12,.007,(0,0,0),(90,0,0),n=16,m=4,a0=0,a1=pi,col='#5a6476'); g.sph(.10,(0,-.03,0),(1,.45,1),n=10,col='#f0c85c',lay=THATCH)
@m('samandira',**S)
def _(g): g.sph(.09,(0,0,0),n=14,y0=pi/2,col='#e8323c',rough=.25); g.sph(.09,(0,0,0),n=14,y1=pi/2,col='#fff8f0',rough=.25); g.lathe([(.012,.08),(.010,.20),(.016,.205),(0,.22)],n=7,col='#ffd27a')
@m('top',**S)
def _(g): g.sph(.09,(0,0,0),n=16,col='#c8e84a',lay=FAB); g.torus(.088,.006,(0,0,0),(40,0,20),n=22,m=4,col='#ffffff')
@m('sis',**S)
def _(g): g.tube([(0,0,0),(.75,0,0)],.012,n=5,col=W2,lay=WOOD); yum(g,(.12,.10,.10),(.72,-.05,0),col='#fff6f0',e=.6)
@m('sepetp',r=.35,h=.4)
def _(g): g.lathe([(.18,0),(.24,.20),(.25,.21),(.22,.19),(0,.05)],n=18,col='#c98a4e',lay=THATCH,us=2); g.torus(.22,.018,(0,.20,0),(90,0,0),n=18,m=5,a0=pi,a1=2*pi,col='#a86f3c'); g.box((.38,.03,.30),(0,.19,0),(0,20,0),bv=.01,col='#e8506a',lay=FAB,us=3)
@m('hediye',**S)
def _(g): g.box((.40,.32,.40),(0,0,0),bv=.02,col='#ff8fc4'); g.box((.42,.07,.42),(0,.30,0),bv=.02,col='#ff9cc4'); g.box((.43,.38,.08),(0,0,0),bv=.01,col='#fff0d0'); g.box((.08,.38,.43),(0,0,0),bv=.01,col='#fff0d0'); [g.torus(.07,.022,(s*.07,.42,0),(90,0,s*30),n=14,m=5,col='#fff0d0') for s in(-1,1)]
@m('mektup',**S)
def _(g): g.box((.44,.30,.02),(0,0,0),bv=.006,col='#fff6ea'); g.poly([(-.21,0),(.21,0),(0,.16)],.012,(0,.29,.012),(90,0,0),bv=.002,col='#f0dcc0'); g.poly([(x*.0032,y*.0032) for x,y in heart_pts(16)],.014,(0,.145,.02),(90,0,0),col='#e0506a')
# ── balıklar ──
def balik(L,H,c1,c2,c3,des='',kuy='c',W=.42,goz=.10,brn=0,ustf=1):
    H=H*(1.5 if H<.3 else 1.12)
    def f(g):
        n=22; mm=14; V=[];Cc=[];Fc=[]; q=np.random.default_rng(int(L*997+H*331)); 
        for i in range(n+1):
            t=i/n; x=L/2-t*L; r=H/2*(sin(pi*min(1,t*1.04+.03))**.62)*(1-.35*t) if not brn else H/2*(sin(pi*min(1,t*1.02+.02))**.45)*(1-.3*t); r=max(r,H*.07 if t>.5 else .004)
            for j in range(mm+1):
                a=2*pi*j/mm; y=r*sin(a); z=r*W*2*.5*cos(a)*1.15; V.append((x,y,z)); k=y/(H/2); c=hx(c1)*(max(0,k)*.9+.1)+hx(c2)*(1-(max(0,k)*.9+.1)); c=c*(1-max(0,-k)*.8)+hx(c3)*max(0,-k)*.8
                if des=='cizgi' and k>-.35 and sin(t*42)>.35 and t>.2: c=hx(c1)*.45
                if des=='benek' and k>-.3 and noise3([[x*22,y*22,3]])[0]>.32: c=hx('#3a2a2a')*.6+hx(c1)*.4
                if des=='kirmizi' and noise3([[x*14,y*14,5]])[0]>.12 and k>-.5: c=hx('#e8402c')
                if des=='serit' and abs(k-.12)<.13 and t>.16: c=hx('#ff8a5a')
                if des=='band' and (abs(t-.32)<.05 or abs(t-.62)<.05): c=hx('#ffffff')
                Cc.append(c)
        for i in range(n):
            for j in range(mm): k=i*(mm+1)+j; Fc.append((k,k+1,k+mm+2,k+mm+1))
        g.raw(V,None,A(V)[:,[0,1]],Fc,A(Cc),NEUT,.22)
        P=lambda pts,col,z=0,w=.014: g.poly(pts,w,(0,0,z+w/2),(90,0,0),bv=.003,col=col,rough=.35)
        k=L*.5; P([(-k*.86,-H*.06),(-k*.86,H*.06),(-k*1.32,H*(.42 if kuy=='c' else .30)),(-k*(1.10 if kuy=='c' else 1.36),0),(-k*1.32,-H*(.42 if kuy=='c' else .30))],hx(c1)*.8); 
        if ustf: P([(k*.32,-H*.40),(-k*.42,-H*.24),(-k*.36,-H*(.46)),(k*.10,-H*.66)],hx(c1)*.8); P([(-k*.02,H*.36),(-k*.40,H*.24),(-k*.30,H*.54)],hx(c3)*.85)
        for s in(-1,1): g.sph(H*goz,(k*.66,H*.10,s*H*W*.44*(1 if not brn else .8)),(1,1,.55),n=12,col='#ffffff',rough=.15); g.sph(H*goz*.62,(k*.68,H*.10,s*H*(W*.44+goz*.36)*(1 if not brn else .85)),(1,1,.5),n=10,col='#141018',rough=.1); P2=[(k*.28,-H*.02),(-k*.06,-H*.10),(k*.0,H*.12)]; g.poly(P2,.012,(0,0,s*H*W*.56),(90,0,0),bv=.003,col=hx(c1)*.9,rough=.35)
    return f
BAL=dict(hamsi=(.62,.13,'#4a6a98','#b8c8dc','#f4f8ff'),istavrit=(.66,.17,'#5f8a8a','#c0d0c8','#fff8e8'),sardalya=(.60,.17,'#3f6a8a','#c8d4dc','#f8fcff'),mezgit=(.70,.17,'#a89a88','#e0d4c4','#fffaf0'),barbun=(.60,.19,'#e8685a','#ffa890','#fff0e0'),tekirb=(.60,.18,'#d85a4a','#ffb878','#fff4e0','cizgi'),lufer=(.80,.24,'#5f7f98','#b0c4d0','#f8fcff'),palamut=(.86,.27,'#2f4f78','#a8bccc','#f4f8fa','cizgi'),cinekop=(.62,.19,'#6f94a4','#c4d4d8','#fafcff'),levrek=(.84,.25,'#7a8a94','#c0ccd0','#fafafa'),cipura=(.66,.36,'#8a98a8','#d0d8dc','#fff8e0'),mercan=(.64,.36,'#e8607a','#ffa8b0','#fff0f0'),kalkan=(.70,.60,'#8a7458','#b8a080','#d8c8a8','benek'),dil=(.80,.30,'#a08058','#c8a878','#e8d8b8','benek'),kefal=(.80,.21,'#6a7a80','#b8c4c4','#f4f8f8'),uskumru=(.72,.18,'#2f7a7a','#b0d0c8','#f8fff8','cizgi'),
 alabalik=(.74,.21,'#7a8a5a','#d8c890','#fff4d8','benek'),somon=(.92,.27,'#5a7488','#e8a898','#fff0e8','benek'),sazan=(.80,.33,'#a8803c','#d8b05c','#fff0c0'),koi=(.74,.27,'#fff6ee','#fff0e4','#ffffff','kirmizi'),yayin=(.98,.25,'#4a4a50','#7a7474','#d8ccc0'),turna=(1.0,.19,'#5a7a4a','#a8b878','#f0ecd0','benek'),palyaco=(.52,.26,'#ff8a2a','#ff9a3a','#ffb05a','band'),kilic=(1.05,.26,'#2f4a78','#8aa4c0','#f0f4fa'),orkinos=(1.05,.38,'#24406a','#9ab0c4','#f8fafc'),yildizb=(.70,.30,'#7a5ad8','#b89aff','#ffe8a0','benek'))
for n_,a_ in BAL.items():
    def _mk(a=a_,n=n_):
        f=balik(*a[:5],des=a[5] if len(a)>5 else '',kuy='c' if n not in('kalkan','dil','sazan','yayin') else 'y',W=.42 if n not in('kalkan','dil') else .16,goz=.10 if a[1]>.2 else .13)
        def z(g):
            f(g)
            if n=='kilic': g.lathe([(.022,0),(.014,.18),(0,.42)],(.50,.0,0),(0,0,-90),n=7,col='#4a6488',rough=.3)
            if n=='yayin': [g.tube([(.46,-.02,s*.05),(.60,-.06,s*.14),(.66,-.16,s*.18)],.007,n=4,smooth=3,col='#3a3a40') for s in(-1,1)]
            if n=='barbun' or n=='tekirb': [g.tube([(.26,-.05,s*.02),(.27,-.12,s*.03)],.007,n=4,col='#ffb0a0') for s in(-1,1)]
            if n=='yildizb': [g.sph(.02,(x,y,s*.07),n=6,col='#fff4b0',em=.8) for x,y in((0,.05),(-.12,.0),(.12,.06),(-.02,-.06)) for s in(-1,1)]
        return z
    m('b_'+n_,r=.4,h=.4,dist=.2,ao=.6,ground=False)(_mk())
@m('b_cizme',**S)
def _(g): yum(g,(.20,.16,.40),(0,0,.08),col='#5a7a4a',e=.6,lay=NEUT,rough=.4); g.lathe([(.10,.08),(.095,.30),(.12,.44),(.13,.46),(.11,.45),(.08,.30)],(0,0,-.03),n=14,col='#6a8a54',rough=.4); g.box((.22,.03,.42),(0,-.02,.08),bv=.012,col='#3a4a34')
@m('b_sise',**S)
def _(g): g.lathe([(0,0),(.10,.0),(.12,.03),(.12,.26),(.05,.36),(.045,.46),(.055,.47),(0,.47)],(0,0,0),(0,0,20),n=16,col='#8fd8c0',rough=.1); g.cyl(.045,.07,(-.155,.42,0),(0,0,20),n=10,col='#c98a58',lay=BARK); g.cyl(.045,.20,(-.03,.10,.09),(0,0,20),n=10,col='#fff0d0')
# ── böcekler ──
def kelebek(c1,c2,k=1):
    def f(g):
        g.sph(.022,(0,0,0),(1,3.2,1),n=8,col='#3a2a34'); [g.tube([(s*.01,.06,0),(s*.05,.12,.01)],.004,n=3,col='#3a2a34') for s in(-1,1)]
        for s in(-1,1): g.poly([(s*.012,-.02),(s*.07,-.12),(s*.17,-.13),(s*.19,-.05),(s*.10,.02)],.007,(0,0,0),(90,0,0),bv=.002,col=c1,part=1 if s<0 else 2); g.poly([(s*.012,.0),(s*.10,.02),(s*.14,.09),(s*.07,.14),(s*.015,.05)],.006,(0,0,0),(90,0,0),bv=.002,col=c2,part=1 if s<0 else 2); [g.cyl(.018*k,.010,(s*x,y,-.001),(90,0,0),n=9,col='#fff6e8',part=1 if s<0 else 2) for x,y in((.13,.08),(.09,-.07))]
    return f
for n_,c in dict(beyaz=('#fffaf0','#f0e4d8'),mavi=('#5a9af0','#8fc4ff'),kral=('#ff9a2a','#ffc05a'),mor=('#a070e8','#d0a8ff')).items(): m('c_'+n_,**S)(kelebek(*c))
@m('c_ugur',**S)
def _(g): g.sph(.10,(0,.04,0),(1,.78,1.15),n=16,y0=pi*.42,col='#e8323c',rough=.2); g.sph(.05,(0,.05,.11),n=10,col='#241a20',rough=.25); [g.sph(.022,(x,y,z),(1,.5,1),n=7,col='#241a20') for x,y,z in((-.05,.105,.02),(.05,.105,.02),(-.05,.09,-.055),(.05,.09,-.055))]; g.box((.006,.01,.2),(0,.112,-.01),bv=.002,col='#241a20')
@m('c_ates',**S)
def _(g): g.sph(.03,(0,0,.05),(1,1,1.4),n=9,col='#3a2a34'); g.sph(.045,(0,-.005,-.03),(1,1,1.5),n=10,col='#e8ff8a',em=1); [g.sph(.05,(s*.05,.03,0),(1,.12,.6),(0,s*20,s*20),n=8,col='#e0f0ff',part=1 if s<0 else 2) for s in(-1,1)]
@m('c_yusufcuk',**S)
def _(g): g.tube([(0,0,.05),(0,0,-.20)],.014,n=6,rad=[1,.6],col='#2fb8b0',rough=.2); g.sph(.028,(0,.0,.075),n=8,col='#1f8a88',rough=.2); [g.sph(.018,(s*.02,.01,.09),n=7,col='#e0506a',rough=.2) for s in(-1,1)]; [g.sph(.11,(s*.12,.012,z),(1,.05,.22),(0,s*a,0),n=9,col='#c8f0ff',rough=.1,part=1 if s<0 else 2) for s in(-1,1) for z,a in((.02,8),(-.04,-10))]
@m('c_cirkelez',**S)
def _(g): g.sph(.04,(0,.03,0),(.8,.9,2.2),n=10,col='#7ac04a'); g.sph(.036,(0,.045,.085),n=9,col='#8ad05a'); [g.sph(.012,(s*.025,.06,.105),n=6,col='#241a20') for s in(-1,1)]; [g.tube([(s*.035,.03,-.02),(s*.075,.12,-.07),(s*.08,.0,-.12)],.008,n=4,col='#5f9a3a') for s in(-1,1)]; [g.tube([(s*.01,.075,.10),(s*.05,.15,.16)],.003,n=3,col='#5f9a3a') for s in(-1,1)]
@m('c_geyik',**S)
def _(g): g.sph(.075,(0,.035,-.02),(1,.6,1.4),n=12,col='#5a3424',rough=.2); g.sph(.05,(0,.035,.10),(1.1,.7,.8),n=10,col='#3a2018',rough=.25); [g.tube([(s*.03,.035,.13),(s*.08,.04,.19),(s*.045,.045,.26)],.010,n=5,smooth=3,rad=[1.2,1,.4],col='#4a2a1c',rough=.3) for s in(-1,1)]; [g.tube([(s*.06,.03,z),(s*.13,.0,z+dz)],.007,n=4,col='#3a2018') for s in(-1,1) for z,dz in((.05,.05),(-.02,0),(-.08,-.05))]
@m('c_salyangoz',**S)
def _(g): g.sph(.05,(0,.03,.02),(.7,.6,2.4),n=10,col='#e0c49a'); g.torus(.05,.035,(0,.11,-.03),(90,90,0),n=16,m=8,col='#c98a58',rough=.3); g.sph(.045,(0,.11,-.03),(.9,1,1),n=10,col='#a86a3c',rough=.3); [g.tube([(s*.015,.05,.11),(s*.03,.12,.14)],.005,n=4,col='#e0c49a') for s in(-1,1)]; [g.sph(.011,(s*.03,.125,.14),n=6,col='#3a2420') for s in(-1,1)]
# ── yemekler ──
def tabak(g,r=.24,c='#fff8f0',k='#6fb8d8'): g.lathe([(0,0),(r*.6,0),(r,.035),(r*.98,.042),(r*.62,.016),(0,.014)],n=28,col=c,rough=.22); g.torus(r*.93,.006,(0,.036,0),n=28,m=4,col=k,rough=.25)
def kase(g,r=.17,c='#e8785c',ic='#c8402a',h=.13): g.lathe([(0,0),(r*.5,0),(r*.92,h*.6),(r,h),(r*.94,h),(r*.86,h*.6),(0,.03)],n=26,col=c,rough=.25); g.cyl(r*.93,.012,(0,h*.80,0),n=24,col=ic,rough=.2)
def yb(g,n,c,r,y,s=.03,seed=0,sc=(1,.6,1),rough=.4): q=np.random.default_rng(seed); [g.sph(s*q.uniform(.7,1.2),(r*sqrt_(q)*cos(a),y,r*sqrt_(q)*sin(a)),sc,(0,q.uniform(0,180),0),n=7,col=c if isinstance(c,str) else c[i%len(c)],rough=rough) for i,a in enumerate(q.uniform(0,6.28,n))]
def sqrt_(q): return q.random()**.5
def may(g,p,n=3,s=.05): [g.card(A(p),(s*cos(a),0,-s*sin(a)),(s*1.3*sin(a),s*.5,s*1.3*cos(a)),11,'#5fae44',n=(0,1,.3),wind=0) for a in np.linspace(.4,5.4,n)]
def cay(g,x,z): g.cyl(.07,.008,(x,0,z),n=16,col='#fff6ea',rough=.25); g.lathe([(.034,.01),(.022,.05),(.036,.11)],(x,0,z),n=12,col='#c8402a',rough=.1)
Y={}
def ye(ad): 
    def d(f): m('y_'+ad,r=.3,h=.3,dist=.2,ao=.5)(f); return f
    return d
@ye('menemen')
def _(g): g.lathe([(0,0),(.20,0),(.24,.06),(.225,.06),(0,.03)],n=26,col='#4a4450',rough=.3); [g.tube([(s*.23,.045,0),(s*.32,.06,0)],.018,n=6,col='#4a4450') for s in(-1,1)]; g.cyl(.215,.016,(0,.035,0),n=24,col='#f0702c',rough=.35); yb(g,16,['#ffd84a','#fff0b0','#e8412f','#5fae44'],.17,.055,.035,1); may(g,(.03,.07,0))
@ye('mercimek')
def _(g): kase(g,.18,'#fff0dc','#f0a030'); g.lathe([(.05,0),(0,.0)],n=8) if 0 else None; [g.sph(.016,(.08*cos(a),.112,.08*sin(a)),(1.6,.4,1),(0,a*50,0),n=6,col='#c8302a') for a in range(6)]; g.sph(.05,(.19,.03,.13),(1,.5,.7),n=9,col='#ffe04a',rough=.35); may(g,(0,.115,0),2,.05)
@ye('tarhana')
def _(g): kase(g,.18,'#7a8fb8','#e0683c'); yb(g,7,'#d8a058',.10,.112,.026,3); may(g,(.02,.115,0),3)
@ye('ezogelin')
def _(g): kase(g,.18,'#a8c890','#d84a24'); yb(g,9,['#f0c890','#e8a060'],.11,.11,.016,5); may(g,(-.02,.115,0),2)
@ye('coban')
def _(g): kase(g,.20,'#fff6ea','#e8f0d0',.10); yb(g,34,['#e8412f','#7ac04a','#f8fff0','#e8412f','#d8a8d8'],.15,.098,.034,7,(1,.8,1)); may(g,(0,.13,0),4)
@ye('mevsim')
def _(g): kase(g,.20,'#e8a04c','#7ac04a',.10); [g.card((.10*cos(a),.09,.10*sin(a)),(.16*sin(a),0,-.16*cos(a)),(.10*cos(a),.09,.10*sin(a)),11,'#8ad04a',n=(0,1,0),wind=0) for a in np.linspace(0,5.8,9)]; yb(g,9,['#ff8a2a','#b8486a','#ffcf3a'],.12,.13,.026,3)
@ye('patates')
def _(g): tabak(g); q=np.random.default_rng(2); [g.box((.034,.034,.18),(q.uniform(-.08,.08),.03+.028*(i//5),q.uniform(-.07,.07)),(0,q.uniform(0,180),0),bv=.006,col='#ffcf5a',rough=.5) for i in range(18)]; g.sph(.045,(.15,.04,.08),(1,.4,1),n=10,col='#e8323c',rough=.2)
@ye('kizartma')
def _(g): tabak(g,k='#8a5ac0'); [g.cyl(.052,.016,(.10*cos(a),.022+.006*i,.10*sin(a)),(q_*8,0,q_*6),n=12,col=c,rough=.35) for i,(a,q_,c) in enumerate(zip(np.linspace(0,5.4,8),[1,-1]*4,['#5a2a7a','#8ac04a','#e8412f','#c89a5a']*2))]; g.sph(.07,(0,.05,0),(1,.5,1),n=12,col='#fffaf4',rough=.4)
@ye('dolma')
def _(g): tabak(g); [(g.lathe([(0,0),(.05,.01),(.062,.06),(.052,.11),(0,.12)],(x,.015,z),n=12,col=c,rough=.3),g.sph(.045,(x,.13,z),(1,.45,1),n=9,col='#f4e4c0')) for x,z,c in((-.08,.05,'#6ab04c'),(.08,.05,'#e02a26'),(0,-.09,'#6ab04c'))]
@ye('sarma')
def _(g): tabak(g); [g.tube([(-.10,.035+.045*l,z),(.10,.035+.045*l,z)],.025,n=8,col='#5f7a34',rough=.4) for l,zs in((0,(-.09,-.03,.03,.09)),(1,(-.055,.0,.055)),(2,(-.02,.03))) for z in zs]; g.sph(.045,(.16,.045,-.06),(1,.5,.7),n=9,col='#ffe04a',rough=.35)
@ye('karniyarik')
def _(g): tabak(g,.25); [(g.sph(.06,(x,.045,0),(1,.7,2.2),n=12,col='#4a2068',rough=.25),g.sph(.04,(x,.075,0),(.8,.5,2.2),n=10,col='#a8542c',rough=.6),g.sph(.02,(x,.095,.05),(1.4,.4,1.4),n=7,col='#e8412f'),g.sph(.016,(x,.1,-.03),(1,.4,2.4),n=6,col='#5fae44')) for x in(-.08,.08)]
@ye('imam')
def _(g): tabak(g,.25,k='#e8a04c'); g.sph(.085,(0,.055,0),(1,.7,2.3),n=14,col='#4a2068',rough=.22); g.sph(.055,(0,.095,0),(.9,.5,2.2),n=12,col='#e8a058'); yb(g,8,['#e8412f','#5fae44'],.05,.12,.018,4)
@ye('pilav')
def _(g): tabak(g); g.sph(.14,(0,.02,0),(1,.85,1),n=18,y0=pi/2,col='#fff4d8',rough=.9); yb(g,16,['#fffaf0','#c98a40'],.10,.115,.012,2,(1,1,2)); may(g,(0,.14,0),2)
@ye('kofte')
def _(g): tabak(g,k='#e0506a'); [g.sph(.05,(.10*cos(a),.04,.10*sin(a)),(1.3,.6,.9),(0,a*57,0),n=10,col='#8a4a28',rough=.65) for a in np.linspace(0,5.2,6)]; g.sph(.05,(0,.04,0),(1,.6,1),n=10,col='#e8412f',rough=.3); may(g,(0,.07,0),3)
@ye('balikizgara')
def _(g): tabak(g,.27); balik(.40,.12,'#6f7f88','#c0a888','#f0dcc0','cizgi')(type('T',(),{'raw':lambda s,V,N,U,F,c,l,r:g.raw(A(V)+A([0,.045,0]) if 0 else np.stack([A(V)[:,0],A(V)[:,2]+.05,-A(V)[:,1]],1),None,U,F,c,l,r),'poly':lambda s,p,h,loc=0,r=0,**k:g.poly([(x,-y) for x,y in p],h,(0,.045,0),**k),'sph':lambda s,r,p,sc=(1,1,1),**k:g.sph(r,(p[0],p[2]+.05,-p[1]),(sc[0],sc[2],sc[1]),**k) if p[2]>0 else None})()); g.sph(.045,(.12,.045,.13),(1,.5,.7),n=9,col='#ffe04a',rough=.35); may(g,(-.12,.05,.12),4,.07)
@ye('hamsitava')
def _(g): g.lathe([(0,0),(.22,0),(.25,.05),(.24,.05),(0,.02)],n=26,col='#4a4450',rough=.3); g.tube([(.24,.045,0),(.46,.07,0)],.02,n=7,col=W2,lay=WOOD); [g.sph(.028,(.115*cos(a),.05,.115*sin(a)),(3.6,.7,1),(0,-math.degrees(a),0),n=8,col='#e0a850',rough=.6) for a in np.linspace(0,2*pi,13,endpoint=False)]; g.sph(.04,(0,.06,0),(1,.5,1),n=9,col='#ffe04a')
@ye('borek')
def _(g): tabak(g,.25); [g.box((.13,.075,.13),(x,.02,z),bv=.02,col='#e8b05c',lay=THATCH,rough=.6) for x in(-.072,.072) for z in(-.072,.072)]; yb(g,18,['#3a2a20','#fff0d0'],.13,.10,.009,3,(1,.6,1))
@ye('gozleme')
def _(g): tabak(g,.26); g.box((.32,.022,.26),(0,.02,0),(0,14,0),bv=.01,col='#f4dca8',lay=FAB,rough=.8); g.box((.30,.022,.24),(.01,.042,.0),(0,8,0),bv=.01,col='#f8e4b8',lay=FAB,rough=.8); yb(g,12,'#b8763c',.12,.064,.022,5,(1,.18,1)); yb(g,5,'#5f9a44',.13,.05,.02,2,(1,.5,1))
@ye('pide')
def _(g): tabak(g,.28); g.sph(1,(0,.03,0),(.25,.030,.11),n=20,col='#e0a050',rough=.6); g.sph(1,(0,.045,0),(.20,.026,.075),n=18,col='#ffd86a',rough=.5); yb(g,14,['#c8402a','#5fae44','#8a4a28'],.10,.07,.022,6,(1.2,.4,1))
@ye('lahmacun')
def _(g): tabak(g,.27); g.cyl(.225,.014,(0,.022,0),n=28,col='#e8b870',rough=.7); g.cyl(.195,.010,(0,.032,0),n=26,col='#c8502c',rough=.7); yb(g,22,['#e8412f','#5fae44','#8a3a20'],.16,.042,.018,8,(1.3,.35,1)); g.sph(.045,(.13,.06,.10),(1,.5,.7),n=9,col='#ffe04a')
@ye('manti')
def _(g): tabak(g,.25,k='#e0506a'); yb(g,24,'#fff0d4',.15,.04,.034,3,(1,.8,1)); g.sph(.10,(0,.06,0),(1,.3,1),n=14,col='#ffffff',rough=.4); yb(g,9,'#d83a20',.08,.088,.018,2,(1.4,.3,1))
@ye('ekmek')
def _(g): tb(g,(.44,.03,.28),(0,0,0),WA); g.sph(1,(0,.09,0),(.17,.085,.10),n=20,col='#d8954a',rough=.65); [g.sph(1,(x,.155,0),(.018,.016,.065),(0,24,0),n=8,col='#fbe0b0',rough=.8) for x in(-.09,-.03,.03,.09)]; [g.sph(1,(.10+.05*i,.07,.09),(.014,.055,.055),(0,0,-20),n=10,col='#fff0d0') for i in(0,1)]
@ye('simit')
def _(g): tabak(g,.22); g.torus(.115,.034,(0,.045,0),n=28,m=9,col='#c8803a',rough=.55); q=np.random.default_rng(1); [g.sph(.009,(cos(a)*r,.075,sin(a)*r),(1,.6,1.6),n=5,col='#fff0c8') for a,r in zip(q.uniform(0,6.28,46),q.uniform(.095,.135,46))]; cay(g,.17,.13)
@ye('peynir')
def _(g): tb(g,(.44,.03,.30),(0,0,0),W1); g.poly([(-.14,-.10),(.14,-.02),(.14,.02),(-.14,.10)],.11,(-.03,.03,0),bv=.01,col='#ffe9a0',rough=.45); [g.sph(.018,(x,y,z),(1,1,.4),n=7,col='#e8c868') for x,y,z in((-.08,.08,.085),(.0,.06,.06),(.05,.10,.045))]; [g.sph(.022,(.15,.05,-.09+.05*i),n=8,col='#3a4a2a',rough=.25) for i in range(3)]
@ye('menba')  # bal kaymak
def _(g): tabak(g,.22); g.sph(.10,(0,.05,0),(1.1,.45,1),n=14,col='#fffaf0',rough=.4); g.sph(.075,(.01,.085,0),(1.1,.35,1),n=12,col='#f0a020',rough=.08); [g.tube([(.05*cos(a),.09,.05*sin(a)),(.13*cos(a),.03,.13*sin(a))],.016,n=5,col='#f0a020',rough=.08) for a in(.3,2.2,4.4)]
@ye('recel')
def _(g): g.lathe([(0,0),(.11,0),(.12,.02),(.12,.17),(.10,.19)],n=20,col='#d8283a',rough=.08); g.cyl(.125,.05,(0,.185,0),n=20,col='#fff0e0',lay=FAB); [g.box((.02,.055,.004),(.125*cos(a),.183,.125*sin(a)),(0,-math.degrees(a)+90,0),bv=.001,col='#e8788c') for a in np.linspace(0,6,12)]; g.box((.11,.07,.006),(0,.07,.12),bv=.001,col='#fff6ea')
@ye('sutlac')
def _(g): kase(g,.16,'#c86a3c','#fff4dc',.11); yb(g,9,'#a8582c',.10,.101,.034,4,(1,.12,1)); 
@ye('baklava')
def _(g): tabak(g,.25,k='#e8b04a'); [(g.poly([(0,-.075),(.055,0),(0,.075),(-.055,0)],.055,(x,.018,z),bv=.008,col='#e0a040',lay=THATCH,rough=.35),g.sph(.022,(x,.075,z),(1,.5,1),n=7,col='#7ac04a')) for x,z in((-.115,0),(0,0),(.115,0),(-.058,-.09),(.058,-.09),(-.058,.09),(.058,.09))]
@ye('kabak')
def _(g): tabak(g,.24,k='#ff9420'); [g.box((.10,.05,.14),(x,.02,z),(0,a,0),bv=.018,col='#f08a1c',rough=.12) for x,z,a in((-.08,-.03,12),(.08,-.02,-14),(0,.10,84))]; yb(g,10,'#8a5a34',.10,.085,.018,3,(1,.7,1)); g.sph(.05,(.0,.085,-.0),(1,.5,1),n=10,col='#fffaf0')
@ye('elmaturta')
def _(g): tabak(g,.24); g.lathe([(0,0),(.17,0),(.20,.07),(.18,.09),(0,.10)],(0,.02,0),n=24,col='#e0a050',rough=.6); [g.tube([(-.16,.118,x),(.16,.118,x)],.013,n=5,col='#f4c878') for x in(-.09,0,.09)]; [g.tube([(x,.126,-.16),(x,.126,.16)],.013,n=5,col='#f4c878') for x in(-.09,0,.09)]; yb(g,9,'#c8502c',.13,.11,.024,3,(1,.4,1))
@ye('asure')
def _(g): kase(g,.18,'#8f7ad0','#e0b888',.12); yb(g,18,['#e02a3a','#8a5a34','#7ac04a','#fff0d0','#f0a030'],.13,.108,.022,3)
@ye('limonata')
def _(g): [(g.lathe([(0,0),(.05,0),(.06,.18)],(x,0,z),n=16,col='#fff08a',rough=.05),g.cyl(.058,.008,(x,.165,z),n=16,col='#fffbe0',rough=.1),g.tube([(x,.08,z),(x+.04,.26,z)],.008,n=5,col='#e8506a')) for x,z in((-.08,0),(.08,.04))]; g.sph(.045,(.0,.03,.14),(1,.5,.7),n=9,col='#ffe04a',rough=.35)
@ye('turksakahve')
def _(g): tb(g,(.42,.02,.24),(0,0,0),'#c8873a',lay=NEUT,rough=.3); [(g.cyl(.075,.008,(x,.02,0),n=18,col='#fff6ea',rough=.2),g.lathe([(.03,.02),(.045,.05),(.048,.09),(.042,.09),(0,.075)],(x,.01,0),n=14,col='#e0506a',rough=.2),g.cyl(.04,.006,(x,.085,0),n=12,col='#4a2818'),g.torus(.02,.006,(x+.055,.065,0),(90,0,0),n=10,m=4,col='#e0506a')) for x in(-.10,.10)]; [g.box((.03,.022,.03),(0,.022,z),bv=.005,col='#ff9cc4') for z in(-.06,.0,.06)]
@ye('semizotu')
def _(g): kase(g,.18,'#6fb8d8','#fffaf4',.11); [g.card((.06*cos(a),.09,.06*sin(a)),(.09*sin(a),0,-.09*cos(a)),(.07*cos(a),.04,.07*sin(a)),11,'#6ab04c',n=(0,1,0),wind=0) for a in np.linspace(0,5.8,8)]; yb(g,6,'#d8402a',.09,.1,.012,3,(1.4,.3,1))
@ye('fincan')
def _(g): cay(g,-.08,0); cay(g,.08,.03)
# ── ürünler ──
@m('u_yumurta',**S)
def _(g): g.lathe([(.13,0),(.21,.06),(.24,.07),(.20,.09),(0,.05)],n=20,col='#c49a56',lay=THATCH,us=2); [g.sph(.075,(x,.13,z),(.85,1.12,.85),(a,0,b),n=14,col=c,rough=.4) for x,z,a,b,c in((-.08,.02,0,12,'#fff4e4'),(.08,.03,6,-14,'#f0cfa4'),(0,-.08,-10,0,'#fbe8d0'))]
@m('u_yumurta2',**S)
def _(g): g.lathe([(.13,0),(.21,.06),(.24,.07),(.20,.09),(0,.05)],n=20,col='#c49a56',lay=THATCH,us=2); g.sph(.10,(0,.15,0),(.85,1.15,.85),n=16,col='#ffcf4a',rough=.22)
@m('u_oyumurta',**S)
def _(g): g.lathe([(.13,0),(.21,.06),(.24,.07),(.20,.09),(0,.05)],n=20,col='#a8b06a',lay=THATCH,us=2); [g.sph(.082,(x,.13,z),(.85,1.12,.85),(0,0,b),n=14,col='#cfe8e4',rough=.35) for x,z,b in((-.075,0,12),(.075,.02,-12))]
@m('u_sut',**S)
def _(g): g.lathe([(0,0),(.13,0),(.14,.02),(.14,.24),(.085,.33),(.085,.38),(.10,.39),(0,.39)],n=20,col='#cfd8e0',rough=.28); g.lathe([(.10,.385),(.10,.42),(.03,.44),(.03,.47),(0,.475)],n=18,col='#b8c4d0',rough=.28); g.torus(.142,.010,(0,.10,0),n=22,m=4,col='#8aa0b4',rough=.3); g.poly([(.06*cos(a),.075*sin(a)-.02*cos(2*a)) for a in np.linspace(0,2*pi,16,endpoint=False)],.012,(0,.17,.138),(90,0,0),bv=.002,col='#ffffff')
@m('u_kecisutu',**S)
def _(g): g.lathe([(0,0),(.10,0),(.12,.03),(.12,.22),(.05,.31),(.045,.38),(.055,.39),(0,.39)],n=18,col='#fff8ea',rough=.12); g.cyl(.05,.05,(0,.385,0),n=12,col='#e8a04c',lay=FAB); g.box((.12,.08,.006),(0,.10,.118),bv=.001,col='#a8d08a')
@m('u_yun',**S)
def _(g): g.sph(.17,(0,.16,0),n=18,col='#fff4e2',lay=FAB,rough=1); [g.torus(.155,.026,(0,.16,0),r_,n=26,m=6,col=c,lay=FAB,rough=1) for r_,c in(((90,0,0),'#fff8ec'),((60,40,0),'#f4e4cc'),((20,80,40),'#fff8ec'),((100,120,30),'#f0dfc4'))]; g.tube([(.12,.05,.10),(.24,.012,.16),(.34,.012,.06)],.014,n=6,smooth=4,col='#fff4e2',lay=FAB)
@m('u_bal',**S)
def _(g): g.lathe([(0,0),(.11,0),(.15,.05),(.155,.16),(.11,.24),(.10,.26),(0,.26)],n=20,col='#f0a020',rough=.08); g.cyl(.115,.045,(0,.255,0),n=18,col='#fff0e0',lay=FAB); g.lathe([(.012,0),(.012,.24)],(.10,.24,.02),(0,0,-24),n=6,col=W1,lay=WOOD); g.box((.14,.09,.006),(0,.08,.148),bv=.001,col='#fff6ea'); g.poly([(.03*cos(a),.03*sin(a)) for a in np.linspace(0,2*pi,6,endpoint=False)],.008,(0,.125,.156),(90,0,0),bv=.001,col='#f0a020')
@m('u_peynir',**S)
def _(g): g.lathe([(0,0),(.19,0),(.20,.02),(.20,.13),(.19,.15),(0,.15)],n=28,col='#ffe08a',rough=.45,a0=.5,a1=2*pi); [g.poly([(0,0),(.19*cos(a),.19*sin(a)),(.10*cos(a),.10*sin(a))],.15,bv=.002,col='#fff0b8') for a in(.5,)]; g.poly([(0,-.0),(.19*cos(.25),-.19*sin(.25)),(.19*cos(.25),.19*sin(.25))],.15,(.09,0,.10),bv=.01,col='#fff0b8',rough=.45)
@m('u_yogurt',**S)
def _(g): kase(g,.17,'#c8703c','#fffdf8',.15); g.sph(.06,(.02,.125,0),(1.4,.3,1),n=10,col='#ffffff',rough=.35)
@m('u_yem',**S)
def _(g): yum(g,(.36,.36,.26),(0,0,0),col='#d8b888',e=.55,us=2); g.torus(.09,.03,(0,.36,0),n=16,m=6,col='#d8b888',lay=FAB); g.sph(.075,(0,.37,0),(1,.5,1),n=10,col='#f0c85c',lay=THATCH); g.poly([(.07*cos(a),.07*sin(a)) for a in np.linspace(0,2*pi,18,endpoint=False)],.01,(0,.17,.128),(90,0,0),bv=.002,col='#e8784c')
@m('u_mama',**S)
def _(g): g.lathe([(.16,0),(.20,.09),(.17,.09),(0,.06)],n=22,col='#6fb8e8',rough=.3); yb(g,26,['#a8683c','#8a4f2c'],.13,.09,.026,3,(1,.8,1)); g.sph(.05,(-.03,.125,.0),(2,.6,.6),(0,20,0),n=8,col='#fff6ea'); 
@m('u_kup',**S)
def _(g): g.lathe([(.10,0),(.12,.02),(.03,.05),(.025,.12),(.10,.18),(.13,.32),(.12,.33),(.09,.20),(0,.17)],n=20,col='#ffcf4a',rough=.2); [g.torus(.05,.012,(s*.14,.25,0),(90,0,0),n=14,m=5,col='#ffcf4a',rough=.2) for s in(-1,1)]
@m('u_yildiz',**S)
def _(g): g.poly([(.2*sin(a)*(1 if k%2==0 else .46),.2*cos(a)*(1 if k%2==0 else .46)) for k,a in enumerate(np.linspace(0,2*pi,10,endpoint=False))],.07,(0,.2,-.03),(90,0,0),bv=.02,col='#ffd24a',rough=.25)
# ── kır çiçekleri (koleksiyon) ──
def cic(g,c,n,r,ic='#ffd24a',h=.34,tek=0,sap='#5a9a44',up=0):
    g.tube([(0,0,0),(.01,h*.5,0),(0,h,0)],.011,n=5,col=sap); [g.card((0,h*.12,0),(.07*sin(a),0,-.07*cos(a)),(.12*cos(a),.12,.12*sin(a)),11,'#6ab04c',n=(0,1,0),wind=0) for a in(.5,3.4)]
    [g.sph(r*.5,(cos(a)*r*(.62-.3*up),h+.01+up*r*.5,sin(a)*r*(.62-.3*up)),(1,.28+.9*up,.62),(0,-math.degrees(a),18+50*up),n=9,col=c if isinstance(c,str) else c[i%len(c)],rough=.5) for i,a in enumerate(np.linspace(0,2*pi,n,endpoint=False))]; g.sph(r*.30,(0,h+.022,0),(1,.6,1),n=9,col=ic)
CIC=dict(papatya=('#ffffff',9,.15),gelincik=('#e8322c',5,.17,'#2a1a20'),lale=('#ff6f8f',5,.13,'#ffd24a',.34,0,'#5a9a44',1),nergis=('#ffe45a',6,.15,'#ff9a2a'),menekse=('#8a5ad8',5,.13,'#ffe45a'),lavanta=None,unutmabeni=('#6fb4f4',5,.11,'#fff0a0'),karanfil=(['#ff8fb8','#ffb0cc'],12,.13,'#ff8fb8'),kardelen=('#f4fbff',3,.13,'#a8d890',.30,0,'#5a9a44',1),sumbul=None,orkide=(['#e0a0f0','#fff0ff'],5,.16,'#e8506a'),yildizc=('#ffd86a',5,.16,'#fff8d0'))
for n_,a in CIC.items():
    if a: m('q_'+n_,**S)(lambda g,a=a:cic(g,*a))
    else:
        def sp(g,c='#9a78e0' if n_=='lavanta' else '#5a8af0',k=n_=='lavanta'): g.tube([(0,0,0),(0,.42,0)],.010,n=5,col='#5a9a44'); [g.sph(.030 if k else .042,(cos(a_)*(.026 if k else .045),.17+.021*i,sin(a_)*(.026 if k else .045)),n=7,col=np.clip(hx(c)*(.85+.3*(i%3)/2),0,1)) for i,a_ in enumerate(np.arange(13)*2.1)]
        m('q_'+n_,**S)(sp)
# ── mutfak sahnesi gereçleri ──
@m('p_tahta',**S)
def _(g): g.box((1.0,.05,.62),(0,0,0),bv=.02,col=W1,lay=WOOD,us=1); g.box((.16,.05,.20),(.56,0,0),bv=.02,col=W1,lay=WOOD); g.cyl(.04,.055,(.58,-.001,0),n=12,col='#5a3a28')
@m('p_bicak',**S)
def _(g): g.poly([(-.02,0),(.42,0),(.50,-.05),(.42,-.10),(-.02,-.10)],.012,(0,.0,.006),(90,0,0),bv=.002,col='#dfe6ee',rough=.18); g.box((.24,.05,.035),(-.14,-.0,0),(0,0,0),bv=.012,col='#c8503c'); [g.sph(.008,(-.14+x,.025,.018),n=6,col='#ffe0b0',rough=.2) for x in(-.06,.06)]
@m('p_tencere',**S)
def _(g): g.lathe([(0,0),(.36,0),(.40,.03),(.40,.30),(.42,.31),(.385,.31),(.37,.05),(0,.04)],n=36,col='#e8605a',rough=.22); [g.torus(.07,.022,(s*.42,.22,0),(0,90,0),n=14,m=6,col='#e8605a',rough=.22) for s in(-1,1)]
@m('p_tava',**S)
def _(g): g.lathe([(0,0),(.36,0),(.44,.10),(.455,.10),(.37,-.015),(0,-.015)],n=36,col='#3e3a48',rough=.3); g.tube([(.44,.09,0),(.66,.13,0),(.98,.14,0)],.032,n=8,smooth=3,col=W2,lay=WOOD)
@m('p_kepce',**S)
def _(g): g.tube([(0,0,0),(0,.70,0)],.020,n=7,col=W1,lay=WOOD); g.sph(.085,(0,-.02,0),(1,.5,.8),n=14,col=W1,lay=WOOD)
@m('p_hamur',**S)
def _(g): g.sph(.30,(0,.17,0),(1.15,.62,1),n=24,col='#fbe8c4',rough=.8); g.sph(.05,(.12,.33,.10),(1.6,.3,1),n=8,col='#fff6e4')
@m('p_merdane',**S)
def _(g): g.cyl(.075,.62,(-.31,.075,0),(0,0,-90),n=18,col=W1,lay=WOOD); [g.cyl(.03,.14,(x,.075,0),(0,0,-90),n=10,col='#c8503c') for x in(-.46,.32)]
@m('p_tuzluk',**S)
def _(g): g.lathe([(0,0),(.075,0),(.085,.03),(.065,.20),(.07,.21),(.06,.27),(0,.30)],n=18,col='#fff8f0',rough=.2); g.lathe([(.068,.205),(.064,.275),(0,.305)],n=18,col='#c8ccd8',rough=.25); [g.sph(.007,(.025*cos(a),.30,.025*sin(a)),n=5,col='#3a3440') for a in(0,1.3,2.5,3.8,5)]
@m('p_ocak',r=.8,h=.3)
def _(g): g.box((2.6,.10,1.35),(0,-.10,0),bv=.03,col='#fbf0de',lay=STONE,us=.5); g.cyl(.52,.03,(0,0,0),n=30,col='#3a3644',rough=.35); [g.box((.92,.03,.05),(0,.028,0),(0,a,0),bv=.01,col='#26222e',rough=.4) for a in(0,45,90,135)]
@m('p_kasik',**S)
def _(g): g.tube([(0,0,0),(.42,.03,0)],.016,n=6,col='#d8dce6',rough=.2); g.sph(.07,(-.06,0,0),(1.2,.3,.8),n=12,col='#d8dce6',rough=.2)
