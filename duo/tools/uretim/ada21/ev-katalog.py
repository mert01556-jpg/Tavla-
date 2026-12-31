# Ev ve bahçe eşyaları (js/games/ada/ev). Önü +z, tabanı y 0, metre. Boyanan parça: **B (açık renk yap; oyunda eşyanın rengiyle çarpılır).
# python esya.py ev-katalog.py <çalışma>;  node paketle.mjs <çalışma> web/assets/games/ada <node_modules> --esya ev
# Veri: ad, ok (kategori), fiyat js/games/ada/ev/katalog.js'tedir; burada yalnız biçim, engel, oturak, lamba ve yüzey yüksekliği durur.
import numpy as np, math
import model as M
from kit import *
CEV,BAL,KOY,KRE,PIR,BEY,YES,KAR='#9c6b42','#c99659','#6d4a30','#f3e8d2','#d9a441','#fbf6ec','#7f9b6a','#3f3a3c'
B=dict(wind=2/255); AH=dict(lay=WOOD); KU=dict(lay=FAB)
ESYA={}
def e(ad,**o):
    def d(f):
        def yap():
            g=G(); r=f(g); g=r if isinstance(r,G) else g
            for b in g.b:
                w=b['M'][:,3]; b['M'][:,3]=np.where(w<=0,1/255,w)
            h0=g.ham
            def ham():
                K,Y=h0()
                if Y is not None: Y['M'][:,0]=1
                return K,Y
            g.ham=ham; return g
        ESYA[ad]=(yap,o); return f
    return d
def ayak(g,xs,zs,h,k=.05,col=CEV,egik=0):
    for x in xs:
        for z in zs: g.kalas((x*(1+egik),0,z*(1+egik)),(x,h,z),k,k,col,sil='')
def yas(g,sz,loc,r=(0,0,0),bv=.055,col=BEY,**k): g.box(sz,loc,r,bv=min(bv,min(sz)*.42),col=col,**{**KU,**B,**k})
def ortu(g,p,sz,col,r=(0,0,0)): g.box(sz,p,r,bv=.03,col=col,**KU)
# ───────── oturma ─────────
def kol(g,w,n,h=.40,d=.82,sirt=.46,col=BEY):
    ayak(g,(-w/2+.1,w/2-.1),(-d/2+.1,d/2-.1),.12,.07,KOY); g.box((w,.2,d),(0,.1,0),bv=.05,col=col,**KU,**B)
    ic=w-.36
    for i in range(n): x=-ic/2+ic/n*(i+.5); yas(g,(ic/n-.015,.17,d-.24),(x,.27,.08)); yas(g,(ic/n-.02,sirt,.2),(x,.38,-d/2+.22),(-10,0,0))
    g.box((w-.05,sirt+.32,.2),(0,.2,-d/2+.1),(-4,0,0),bv=.07,col=col,**KU,**B)
    for s in(-1,1): g.box((.2,.42,d-.04),(s*(w/2-.09),.2,.01),bv=.075,col=col,**KU,**B)
@e('koltuk',otur=[[0,.0,.1,0,.44]])
def _(g): kol(g,.98,1); ortu(g,(.0,.47,-.12),(.36,.32,.13),'#f0b46a',(-18,0,8))
@e('kanepe',otur=[[-.36,0,.1,0,.44],[.36,0,.1,0,.44]])
def _(g): kol(g,1.78,2); ortu(g,(-.55,.46,-.1),(.34,.32,.13),'#e8a05a',(-18,14,6)); ortu(g,(.56,.46,-.1),(.34,.32,.13),'#f3e3c4',(-18,-12,-8))
@e('kose',otur=[[-.75,0,.0,0,.44],[.0,0,.0,0,.44],[.85,0,.62,-90,.44]],engel=[[0,-.1,2.5,.9],[.86,.75,.86,.9]])
def _(g):
    ayak(g,(-1.15,1.15),(-.4,.1),.12,.07,KOY); ayak(g,(.55,1.15),(1.05,),.12,.07,KOY); g.box((2.5,.2,.84),(0,.1,-.1),bv=.05,col=BEY,**KU,**B); g.box((.84,.2,.9),(.83,.1,.74),bv=.05,col=BEY,**KU,**B)
    for x in(-.71,.03): yas(g,(.73,.17,.62),(x,.27,-.0)); yas(g,(.72,.44,.2),(x,.38,-.32),(-10,0,0))
    yas(g,(.66,.17,1.44),(.74,.27,.42)); g.box((2.46,.76,.2),(0,.2,-.43),bv=.07,col=BEY,**KU,**B); g.box((.2,.76,1.5),(1.15,.2,.42),bv=.07,col=BEY,**KU,**B); g.box((.2,.42,.8),(-1.16,.2,-.08),bv=.075,col=BEY,**KU,**B); yas(g,(.2,.42,1.1),(.98,.38,.5),(0,0,8))
    ortu(g,(-.9,.46,-.18),(.34,.32,.13),'#e8a05a',(-18,14,6)); ortu(g,(.86,.47,-.12),(.38,.34,.14),'#f3e3c4',(-10,-40,0)); g.box((.62,.03,.5),(.72,.445,.9),bv=.012,col='#e9c9a0',**KU)
@e('berjer',otur=[[0,0,.08,0,.44]])
def _(g):
    ayak(g,(-.3,.3),(-.28,.3),.2,.06,CEV,.12); g.box((.86,.22,.76),(0,.17,0),bv=.06,col=BEY,**KU,**B); yas(g,(.56,.14,.6),(0,.33,.06)); g.box((.8,.92,.17),(0,.26,-.33),(-9,0,0),bv=.075,col=BEY,**KU,**B)
    for s in(-1,1): g.box((.15,.32,.66),(s*.36,.26,.02),bv=.065,col=BEY,**KU,**B); g.box((.12,.5,.32),(s*.36,.62,-.26),(-9,s*-14,0),bv=.055,col=BEY,**KU,**B)
    for x in(-.18,0,.18): g.sph(.022,(x,.86,-.29),n=6,col=PIR)
    ortu(g,(0,.45,-.13),(.36,.27,.12),'#f3e3c4',(-16,0,0))
@e('puf',otur=[[0,0,0,0,.4]],engel=dict(r=.32))
def _(g): g.lathe([(0,.02),(.27,.02),(.335,.1),(.345,.28),(.29,.385),(0,.40)],n=16,col=BEY,crease=80,**KU,**B); g.torus(.338,.016,(0,.2,0),n=16,m=5,col=PIR); g.sph(.035,(0,.4,0),(1,.5,1),n=8,col=PIR)
@e('sallanan',otur=[[0,0,.04,0,.44]],sallan=1)
def _(g):
    for s in(-1,1):
        g.tube([(s*.3,.13,-.62),(s*.3,.035,-.3),(s*.3,.02,.05),(s*.3,.05,.36),(s*.3,.14,.6)],.032,n=5,smooth=3,col=KOY,**AH); g.kalas((s*.3,.04,.25),(s*.3,.62,.29),.05,.05,CEV); g.kalas((s*.3,.05,-.26),(s*.27,1.22,-.48),.055,.055,CEV); g.kalas((s*.32,.62,.33),(s*.3,.66,-.36),.07,.04,CEV)
    g.kutu((.6,.05,.56),(0,.36,0),col=CEV,sil='',**AH)
    for i in range(5): g.kalas((-.2+i*.1,.42,-.29),(-.18+i*.09,1.12,-.45),.045,.02,BAL)
    g.box((.6,.13,.05),(0,1.1,-.46),(-10,0,0),bv=.02,col=CEV,**AH); yas(g,(.52,.09,.5),(0,.4,.0)); yas(g,(.46,.4,.1),(0,.52,-.24),(-13,0,0)); g.box((.5,.02,.34),(.02,.485,.12),bv=.008,col='#e6b0a0',**KU)
@e('sedir',otur=[[-.62,0,.1,0,.42],[0,0,.1,0,.42],[.62,0,.1,0,.42]])
def _(g):
    g.box((2.0,.26,.8),(0,0,0),bv=.02,col=CEV,lay=PLANK); g.kutu((2.02,.03,.03),(0,.2,.4),col=PIR); yas(g,(1.98,.15,.8),(0,.25,.0),bv=.06)
    for i in range(3): x=-.64+i*.64; yas(g,(.6,.4,.17),(x,.4,-.28),(-12,0,0)); g.kutu((.44,.24,.02),(x,.48,-.155),(-12,0,0),col=['#e8a05a','#f3e3c4','#e8a05a'][i],sil='kb',**KU)
    for i in range(16): g.kutu((.05,.1,.012),(-.93+i*.124,.16,.405),col=['#f3e3c4','#d9674e'][i%2],sil='kbt',**KU)
# ───────── masa, depo ─────────
@e('sehpa',yuzey=.42)
def _(g): g.lathe([(0,.36),(.5,.36),(.52,.38),(.52,.405),(.5,.42),(0,.42)],n=20,sc=(1.12,1,.68),col=BAL,us=.8,**AH); g.lathe([(0,.13),(.4,.13),(.4,.155),(0,.155)],n=16,sc=(1.1,1,.66),col=CEV,**AH); ayak(g,(-.36,.36),(-.19,.19),.37,.055,CEV,.12); g.box((.22,.035,.16),(-.1,.155,.02),(0,20,0),bv=.006,col='#7f9bb0'); g.box((.2,.03,.15),(-.1,.19,.02),(0,5,0),bv=.006,col='#d9674e')
@e('yemekmasa',yuzey=.72)
def _(g): g.box((1.7,.065,.94),(0,.655,0),bv=.022,col=BAL,lay=PLANK,us=.8); g.kutu((1.44,.1,.72),(0,.56,0),col=CEV,sil='t',**AH); ayak(g,(-.68,.68),(-.32,.32),.6,.085,CEV); g.box((.44,.008,.98),(0,.72,0),bv=.002,col=BEY,**KU,**B)
@e('yuvarlakmasa',yuzey=.70,engel=dict(r=.5))
def _(g): g.lathe([(0,.645),(.5,.645),(.53,.665),(.53,.685),(.51,.70),(0,.70)],n=22,col=BAL,us=.8,**AH); g.lathe([(.26,0),(.24,.05),(.09,.1),(.065,.3),(.1,.56),(.2,.65)],n=12,col=CEV,crease=70,**AH); g.lathe([(0,.702),(.33,.702),(.34,.703)],n=16,col=BEY,**KU,**B)
@e('sandalye',otur=[[0,0,.02,0,.44]])
def _(g):
    for s in(-1,1): g.kalas((s*.19,0,.18),(s*.18,.42,.17),.045,.045,CEV); g.kalas((s*.19,0,-.2),(s*.17,.92,-.24),.045,.045,CEV); g.kalas((s*.19,.2,.18),(s*.19,.2,-.19),.025,.025,CEV)
    g.box((.44,.045,.42),(0,.395,0),bv=.015,col=BAL,**AH); yas(g,(.4,.055,.38),(0,.43,.0),bv=.025)
    for y in(.58,.72,.86): g.kalas((-.17,y,-.215-(y-.4)*.04),(.17,y,-.215-(y-.4)*.04),.02,.075,BAL)
@e('tabure',otur=[[0,0,0,0,.44]],engel=dict(r=.22))
def _(g): g.lathe([(0,.38),(.2,.38),(.21,.40),(.2,.43),(0,.44)],n=14,col=BEY,**KU,**B); ayak(g,(-.11,.11),(-.11,.11),.39,.04,CEV,.5); g.torus(.15,.012,(0,.16,0),n=14,m=4,col=PIR)
def cek(g,x,y,z,w,h,col,kol=1,**k):
    g.box((w,h,.03),(x,y,z),bv=.008,col=col,**k)
    if kol: g.sph(.018,(x,y+h/2,z+.028),n=6,col=PIR)
@e('konsol',yuzey=.8)
def _(g):
    g.box((1.36,.05,.42),(0,.75,0),bv=.015,col=BAL,**AH); g.kutu((1.28,.62,.36),(0,.13,0),col=KRE,sil='bt',**{**AH,**B}); ayak(g,(-.56,.56),(-.13,.13),.14,.055,CEV)
    for i in range(3): cek(g,-.42+i*.42,.17,.185,.38,.36,BEY,1,**AH,**B); cek(g,-.42+i*.42,.55,.185,.38,.17,BEY,1,**AH,**B)
KITAP=['#d9674e','#7f9bb0','#e8b85a','#7f9b6a','#b58cc0','#f3e3c4','#5f7f8f','#c9805a']
def kitaplar(g,x0,x1,y,z,h,seed):
    q=np.random.default_rng(seed); x=x0
    while x<x1-.05: w=q.uniform(.035,.065); hh=h*q.uniform(.68,.95); g.kutu((w-.004,hh,.17),(x+w/2,y,z),col=KITAP[q.integers(8)],sil='bk'); x+=w; x+=.09 if q.random()<.09 else 0
@e('kitaplik')
def _(g):
    for s in(-1,1): g.kutu((.045,1.86,.34),(s*.55,0,0),col=CEV,sil='b',**AH)
    g.kutu((1.1,1.8,.02),(0,.04,-.155),col=KOY,sil='bk',**AH); g.box((1.22,.06,.38),(0,1.84,0),bv=.015,col=CEV,**AH)
    for i in range(5):
        y=.06+i*.36; g.kutu((1.06,.03,.31),(0,y,0),col=CEV,sil='lr',**AH)
        if i==0: g.box((.46,.24,.24),(-.27,.09,.02),bv=.02,col=BAL,lay=THATCH); g.box((.46,.24,.24),(.27,.09,.02),bv=.02,col=BAL,lay=THATCH)
        else: a,b=((-.5,.5),(-.5,.1),(-.12,.5),(-.5,.5))[i-1]; kitaplar(g,a,b,y+.03,.0,.29,i)
    g.lathe([(0,.81),(.06,.81),(.085,.87),(.05,.96),(.055,.99),(0,.99)],(.3,.0,.02),n=8,col='#e8a05a'); g.sph(.075,(-.32,1.225,.02),n=8,col='#8fb3a5'); g.lathe([(0,0),(.05,0),(.02,.03),(.02,.05)],(-.32,1.17,.02),n=8,col=PIR)
@e('dolap')
def _(g):
    g.kutu((1.2,1.85,.56),(0,.08,0),col=KRE,sil='b',lay=WOOD,**B); g.box((1.3,.09,.64),(0,1.9,0),bv=.03,col=CEV,**AH); g.box((1.26,.09,.6),(0,0,0),bv=.02,col=CEV,**AH)
    for s in(-1,1): g.box((.55,1.62,.03),(s*.29,.19,.285),bv=.01,col=BEY,**AH,**B); g.box((.4,.86,.02),(s*.29,.84,.302),bv=.008,col=KRE,**AH,**B); g.box((.4,.42,.02),(s*.29,.3,.302),bv=.008,col=KRE,**AH,**B); g.kutu((.022,.16,.03),(s*.055,.95,.315),col=PIR)
@e('sifonyer',yuzey=.86)
def _(g):
    g.kutu((1.04,.72,.46),(0,.1,0),col=KRE,sil='bt',lay=WOOD,**B); g.box((1.12,.05,.52),(0,.81,0),bv=.015,col=BAL,**AH); ayak(g,(-.45,.45),(-.17,.17),.11,.06,CEV)
    for i in range(3): [cek(g,s*.25,.13+i*.225,.235,.47,.2,BEY,1,**AH,**B) for s in(-1,1)]
@e('vitrin')
def _(g):
    g.kutu((1.16,.74,.44),(0,.06,0),col=KRE,sil='bt',lay=WOOD,**B); g.box((1.22,.05,.5),(0,.8,0),bv=.015,col=BAL,**AH); g.box((1.2,.07,.46),(0,0,0),bv=.015,col=CEV,**AH)
    for s in(-1,1): cek(g,s*.28,.12,.225,.5,.6,BEY,1,**AH,**B); g.kutu((.04,1.0,.3),(s*.55,.85,-.06),col=KRE,sil='b',lay=WOOD,**B)
    g.kutu((1.08,1.0,.02),(0,.85,-.2),col='#d9c7a6',sil='bk',lay=PLANK); g.box((1.2,.07,.36),(0,1.85,-.05),bv=.02,col=CEV,**AH)
    for i,y in enumerate((1.17,1.5)):
        g.kutu((1.06,.025,.28),(0,y,-.06),col=CEV,sil='lr',**AH)
        for j in range(4): g.lathe([(0,.0),(.1,.012),(.115,.03),(0,.02)],(-.38+j*.25,y+.14,-.13),(78,0,0),n=10,col=['#f7f1e4','#8fb3c9','#f7f1e4','#e8a05a'][(j+i)%4])
    for j in range(3): g.lathe([(0,0),(.05,0),(.062,.09),(.05,.09),(.045,.02)],(-.3+j*.3,.85,-.02),n=8,col=['#d9674e','#f7f1e4','#7f9b6a'][j])
# ───────── yatak odası ─────────
@e('yatak',yat=[[-.38,.52,-.62,0],[.38,.52,-.62,0]])
def _(g):
    g.box((1.72,.26,2.1),(0,.06,0),bv=.03,col=CEV,**AH); ayak(g,(-.76,.76),(-.95,.95),.08,.09,KOY); g.box((1.8,.92,.11),(0,.08,-1.05),bv=.045,col=CEV,**AH); g.box((1.52,.5,.05),(0,.44,-.985),bv=.02,col=BEY,**KU,**B); g.box((1.76,.34,.08),(0,.08,1.05),bv=.03,col=CEV,**AH)
    g.box((1.62,.2,1.98),(0,.29,0),bv=.07,col='#fbf7ee',**KU); g.box((1.7,.15,1.36),(0,.385,.3),bv=.06,col=BEY,**KU,**B); g.box((1.71,.05,.26),(0,.5,-.34),bv=.02,col='#fdf9f0',**KU); g.box((1.73,.045,.5),(0,.505,.66),bv=.018,col='#e9b98a',**KU)
    for s in(-1,1): g.box((.62,.15,.38),(s*.38,.49,-.74),(14,0,0),bv=.06,col='#fdfaf3',**KU)
    ortu(g,(0,.56,-.56),(.36,.28,.12),'#e8a05a',(-34,0,0))
@e('tekyatak',yat=[[0,.5,-.6,0]])
def _(g):
    g.box((1.02,.24,2.0),(0,.06,0),bv=.03,col=BAL,**AH); ayak(g,(-.42,.42),(-.9,.9),.08,.08,KOY); g.box((1.08,.74,.09),(0,.08,-1.0),bv=.04,col=BAL,**AH); g.box((.94,.18,1.88),(0,.28,0),bv=.065,col='#fbf7ee',**KU); g.box((1.0,.13,1.3),(0,.37,.28),bv=.05,col=BEY,**KU,**B); g.box((.62,.14,.36),(0,.46,-.7),(14,0,0),bv=.055,col='#fdfaf3',**KU); g.box((1.01,.04,.2),(0,.47,-.3),bv=.015,col='#fdf9f0',**KU)
@e('komodin',yuzey=.5)
def _(g): g.kutu((.46,.36,.4),(0,.1,0),col=KRE,sil='bt',lay=WOOD,**B); g.box((.52,.04,.46),(0,.46,0),bv=.012,col=BAL,**AH); ayak(g,(-.17,.17),(-.14,.14),.11,.045,CEV); cek(g,0,.28,.205,.4,.15,BEY,1,**AH,**B); cek(g,0,.12,.205,.4,.14,BEY,1,**AH,**B)
@e('makyaj')
def _(g):
    g.box((1.08,.05,.46),(0,.7,0),bv=.015,col=BAL,**AH); g.kutu((1.0,.14,.4),(0,.57,0),col=KRE,sil='t',lay=WOOD,**B); ayak(g,(-.45,.45),(-.15,.15),.58,.05,CEV)
    for s in(-1,1): cek(g,s*.25,.585,.205,.44,.11,BEY,1,**AH,**B)
    g.lathe([(0,.0),(.34,.0),(.36,.012),(.36,.03),(.32,.035)],(0,1.17,-.17),(90,0,0),n=20,col=PIR); g.lathe([(.325,.036),(0,.036)],(0,1.17,-.17),(90,0,0),n=20,col='#bfe0ea',em=.10); g.kutu((.06,.12,.04),(0,.74,-.18),col=PIR)
    for a in range(-3,4): q=a*.5; g.sph(.026,(.36*sin(q),1.17+.36*cos(q),-.14),n=6,col='#ffe3ad',em=.9)
    g.lathe([(0,0),(.04,0),(.045,.07),(.02,.09),(.02,.12),(0,.12)],(-.34,.75,.02),n=8,col='#e79ab0'); g.lathe([(0,0),(.05,0),(.05,.05),(0,.055)],(.3,.75,.05),n=8,col='#f7f1e4'); g.lathe([(0,0),(.025,0),(.025,.1),(0,.1)],(.4,.75,-.02),n=6,col='#8fb3c9')
# ───────── mutfak ─────────
def tez(g,w,ust=True): g.kutu((w,.7,.56),(0,.08,-.02),col=KRE,sil='bt',lay=WOOD,**B); g.kutu((w-.04,.08,.5),(0,0,-.03),col=KOY,sil='bt'); ust and g.box((w+.02,.06,.64),(0,.78,0),bv=.015,col='#e9dfcf',lay=STONE,us=.5)
@e('tezgah',yuzey=.84)
def _(g): tez(g,1.0); [cek(g,s*.25,.12,.265,.46,.42,BEY,1,**AH,**B) for s in(-1,1)]; [cek(g,s*.25,.57,.265,.46,.17,BEY,1,**AH,**B) for s in(-1,1)]; g.box((.34,.025,.24),(-.22,.84,.02),(0,12,0),bv=.008,col=BAL,**AH); g.lathe([(0,0),(.06,0),(.07,.12),(.05,.13),(0,.12)],(.28,.84,-.14),n=10,col='#d9674e'); [g.kalas((.28,.94,-.14),(.28+a,1.12,-.14+b),.018,.018,BAL) for a,b in((-.04,.02),(.03,.03),(.01,-.04))]
@e('evye')
def _(g): tez(g,1.0); [cek(g,s*.25,.12,.265,.46,.62,BEY,1,**AH,**B) for s in(-1,1)]; g.box((.62,.03,.44),(0,.835,.04),bv=.01,col='#f5f3ee'); g.box((.5,.012,.32),(0,.862,.04),bv=.004,col='#9fb2b8'); g.tube([(0,.84,-.22),(0,1.12,-.22),(0,1.18,-.14),(0,1.1,-.06)],.018,n=6,smooth=3,col=PIR); [g.sph(.024,(s*.09,.875,-.22),n=6,col=PIR) for s in(-1,1)]; g.lathe([(0,0),(.035,0),(.04,.1),(.015,.13),(.015,.16),(0,.16)],(.39,.84,-.1),n=8,col='#8fc0a5')
@e('ocak',is_='pisir')
def _(g):
    g.box((.86,.82,.62),(0,.02,0),bv=.035,col=BEY,**B); g.box((.88,.03,.64),(0,.83,0),bv=.01,col='#5b5356'); g.box((.88,.2,.06),(0,.85,-.29),bv=.02,col=BEY,**B); g.box((.66,.38,.025),(0,.2,.31),bv=.02,col='#4a4246'); g.kutu((.5,.22,.02),(0,.29,.322),col='#ffb45e',em=.35,sil='k'); g.kutu((.56,.025,.04),(0,.61,.335),col=PIR)
    for x,z in((-.21,.14),(.21,.14),(-.21,-.13),(.21,-.13)): g.torus(.1,.013,(x,.872,z),n=12,m=4,col='#2f2a2d')
    for i in range(4): g.lathe([(0,0),(.032,0),(.028,.03),(0,.032)],(-.27+i*.18,.75,.31),(90,0,0),n=8,col=PIR)
    g.lathe([(0,.0),(.13,.0),(.14,.13),(.12,.14),(0,.15)],(-.21,.885,-.12),n=12,col='#d9674e'); g.sph(.02,(-.21,1.045,-.12),n=6,col=PIR); g.lathe([(0,0),(.08,0),(.1,.06),(.07,.13),(.03,.15),(0,.17)],(.21,.885,.14),n=10,col='#8fb3c9'); g.tube([(.29,.95,.14),(.35,1.0,.14),(.37,1.03,.14)],.014,n=5,col='#8fb3c9')
@e('buzdolabi')
def _(g): g.box((.76,1.66,.66),(0,.05,0),bv=.09,col=BEY,**B); g.box((.7,.42,.05),(0,1.22,.32),bv=.03,col=BEY,**B); g.box((.7,1.0,.05),(0,.16,.32),bv=.03,col=BEY,**B); [g.box((.03,h,.04),(-.26,y,.365),bv=.01,col=PIR) for y,h in((1.3,.2),(.7,.3))]; ayak(g,(-.3,.3),(-.22,.22),.07,.06,KAR); [g.kutu((.09,.09,.01),(x,y,.372),(0,0,r),col=c,sil='k') for x,y,r,c in((.08,.86,8,'#ffd35e'),(.2,.98,-6,'#ff9fb8'),(.05,1.36,-4,'#8fd0c0'))]
@e('ustdolap',duvar=1.42)
def _(g): g.kutu((1.0,.62,.32),(0,0,.0),col=KRE,sil='',lay=WOOD,**B); g.box((1.06,.05,.38),(0,.62,0),bv=.015,col=CEV,**AH); [cek(g,s*.25,.03,.165,.46,.56,BEY,1,**AH,**B) for s in(-1,1)]
@e('raf',duvar=1.25,yuzey=.05)
def _(g): g.box((1.0,.05,.26),(0,0,0),bv=.012,col=BAL,**AH); [g.kalas((s*.36,-.2,-.11),(s*.36,.0,.07),.03,.03,PIR,NEUT) for s in(-1,1)]; kitaplar(g,-.44,-.1,.05,-.02,.27,7); g.lathe([(0,.05),(.07,.05),(.09,.16),(.07,.17),(0,.15)],(.28,0,.0),n=10,col='#e8a05a'); g.tuft((.28,.14,0),.26,.3,3,'#8fbf6a',2,.2,seed=3)
# ───────── ışık ─────────
SIC='#ffe0a6'
def bas(g,y,r0,r1,h,em=.85,col=SIC): g.lathe([(r0,y),(r1,y+h),(r1-.012,y+h),(r0-.012,y)],n=14,col=col,em=em); g.lathe([(r1*.6,y+h*.45),(0,y+h*.45)],n=8,col='#fff3d8',em=1.)
@e('lambader',engel=dict(r=.18),lamba=[[0,1.42,0,1.0,4.6,'#ffbf72']])
def _(g): g.lathe([(0,0),(.17,0),(.17,.025),(.03,.05),(0,.05)],n=14,col=CEV,**AH); g.cyl(.018,1.3,(0,.03,0),n=6,col=PIR); g.lathe([(.23,1.28),(.15,1.58),(.14,1.58),(.215,1.28)],n=16,col=BEY,em=.62,**KU,**B); g.lathe([(.12,1.4),(0,1.4)],n=8,col='#fff3d8',em=1.)
@e('masalambasi',ust=1,engel=0,lamba=[[0,.34,0,.7,3.2,'#ffbf72']])
def _(g): g.lathe([(0,0),(.075,0),(.09,.05),(.06,.13),(.02,.17),(.015,.24)],n=12,col='#8fb3a5',crease=70); g.lathe([(.15,.21),(.09,.40),(.08,.40),(.14,.21)],n=14,col=BEY,em=.62,**KU,**B); g.lathe([(.09,.28),(0,.28)],n=8,col='#fff3d8',em=1.)
@e('avize',tavan=1,engel=0,lamba=[[0,-.72,0,1.2,5.6,'#ffc27a']])
def _(g):
    g.cyl(.07,.04,(0,-.04,0),n=10,col=PIR); g.cyl(.012,.5,(0,-.52,0),n=5,col=PIR); g.lathe([(0,-.62),(.05,-.6),(.06,-.54),(0,-.5)],n=10,col=PIR)
    for i in range(5): a=2*pi*i/5; p=lambda r,y:(r*cos(a),y,r*sin(a)); g.tube([p(.04,-.57),p(.16,-.64),p(.28,-.62),p(.3,-.56)],.012,n=5,smooth=2,col=PIR); g.sph(.062,p(.3,-.49),n=8,col='#ffe9bf',em=1.)
@e('sarkit',tavan=1,engel=0,lamba=[[0,-.8,0,1.0,4.8,'#ffbf72']])
def _(g): g.cyl(.05,.03,(0,-.03,0),n=8,col=KAR); g.cyl(.008,.5,(0,-.53,0),n=4,col=KAR); g.lathe([(.26,-.82),(.2,-.68),(.08,-.56),(0,-.54),(0,-.56),(.07,-.58),(.19,-.7),(.25,-.82)],n=16,col=BEY,crease=60,**B); g.sph(.06,(0,-.74,0),n=8,col='#ffe9bf',em=1.)
@e('aplik',duvar=1.45,engel=0,lamba=[[0,.12,.2,.8,3.6,'#ffbf72']])
def _(g): g.box((.1,.2,.03),(0,0,-.06),bv=.01,col=PIR); g.kalas((0,.08,-.05),(0,.05,.1),.025,.025,PIR,NEUT); g.lathe([(.06,.04),(.11,.2),(.1,.2),(.05,.04)],(0,0,.1),n=12,col=SIC,em=.85); g.lathe([(0,.0),(.06,.04)],(0,0,.1),n=12,col=PIR)
@e('mumluk',ust=1,engel=0,lamba=[[0,.2,0,.5,2.6,'#ffab58']])
def _(g):
    g.box((.36,.025,.14),(0,0,0),bv=.008,col=CEV,**AH)
    for x,h in((-.11,.13),(0,.2),(.11,.1)): g.cyl(.036,h,(x,.025,0),n=8,col='#fff6e6'); g.lathe([(0,0),(.014,.02),(0,.055)],(x,.03+h,0),n=5,col='#ffb648',em=1.)
@e('perisik',duvar=1.95,engel=0,lamba=[[0,-.1,.1,.6,3.4,'#ffc27a']])
def _(g):
    P=[(-.9+i*.1,-.16*math.sin(pi*((i*.1)%.9)/.9),0) for i in range(19)]; g.tube(P,.007,n=3,col=KAR)
    for i in range(1,18,2): x,y,z=P[i]; g.sph(.032,(x,y-.045,.01),(1,1.25,1),n=6,col=['#ffe0a6','#ffd08a'][i%2],em=1.)
# ───────── keyif ─────────
@e('somine',is_='ates',lamba=[[0,.4,.35,1.3,5.2,'#ff9a48']],alev=[0,.2,.03,1.0])
def _(g):
    for s in(-1,1): g.kutu((.3,1.02,.5),(s*.55,0,-.02),col='#b9ada0',sil='b',lay=WALL,us=.9)
    g.kutu((1.4,.3,.5),(0,.72,-.02),col='#b9ada0',sil='',lay=WALL,us=.9); g.box((1.62,.1,.62),(0,1.02,0),bv=.025,col=CEV,**AH); g.kutu((.8,.74,.02),(0,0,-.2),col='#3a3032',sil='bk'); g.kutu((.8,.05,.42),(0,0,.0),col='#5a4a44',sil='b',lay=STONE); g.kutu((1.5,.045,.4),(0,0,.42),col='#a89c90',sil='b',lay=STONE)
    g.kutu((1.0,1.5,.36),(0,1.12,-.08),col=BEY,sil='bt',lay=PLAS,**B)
    for a,b,y in((-.2,.18,.08),(.2,-.18,.09),(-.16,.05,.17)): g.tube([(a,y,.1),(b,y,-.06)],.05,n=6,col='#7a5234',lay=BARK)
    g.box((.05,.17,.05),(-.5,1.12,.1),bv=.01,col=PIR); g.cyl(.03,.14,(.52,1.12,.12),n=8,col='#fff6e6'); g.lathe([(0,0),(.012,.02),(0,.05)],(.52,1.26,.12),n=5,col='#ffb648',em=1.); g.box((.26,.32,.03),(0,1.13,.1),(-8,0,0),bv=.01,col=CEV,**AH); g.kutu((.2,.26,.01),(0,1.16,.118),(-8,0,0),col='#8fc0d0',sil='kb')
@e('soba',is_='ates',lamba=[[0,.4,.35,1.1,4.6,'#ff9a48']],alev=[0,.34,.16,.5],engel=dict(w=.7,d=.6))
def _(g):
    g.box((1.0,.04,.9),(0,0,0),bv=.01,col='#8c867e',lay=STONE); ayak(g,(-.22,.22),(-.17,.17),.24,.05,KAR,.2); g.box((.62,.6,.5),(0,.22,0),bv=.05,col='#5a5456'); g.box((.7,.05,.58),(0,.82,0),bv=.015,col='#4a4446'); g.box((.4,.3,.03),(0,.34,.25),bv=.03,col='#453f41'); g.kutu((.3,.2,.02),(0,.39,.262),col='#ff9a48',em=.7,sil='k'); g.sph(.02,(.17,.48,.285),n=6,col=PIR)
    g.cyl(.075,1.8,(0,.86,-.12),n=10,col='#4a4446'); g.torus(.085,.014,(0,1.3,-.12),n=10,m=4,col=PIR); g.lathe([(0,0),(.1,0),(.11,.07),(.07,.13),(.02,.15),(0,.17)],(.18,.87,.1),n=10,col='#d9674e'); g.tube([(.28,.92,.1),(.34,.98,.1)],.014,n=5,col='#d9674e')
@e('gramofon',ust=1,is_='muzik',engel=0)
def _(g):
    g.box((.36,.15,.36),(0,0,0),bv=.02,col=CEV,**AH); g.kutu((.37,.02,.37),(0,.03,0),col=PIR,sil='bt'); g.lathe([(0,.16),(.15,.16),(.15,.172),(0,.172)],n=16,col='#2f2a2d'); g.lathe([(.05,.173),(0,.173)],n=10,col='#d9674e'); g.kalas((.15,.17,-.12),(.05,.19,.0),.015,.015,PIR,NEUT); g.tube([(-.1,.15,-.14),(-.1,.34,-.18),(-.06,.44,-.14),(.0,.5,-.02)],.026,n=6,smooth=3,rad=[.7,.8,1.1,1.8],col=PIR); g.lathe([(.04,0),(.08,.08),(.2,.2),(.245,.22),(.19,.19),(.07,.07)],(0,.49,-.04),(48,8,0),n=14,col='#f0c26a',crease=70); g.kalas((.18,.08,0),(.25,.08,0),.015,.015,PIR,NEUT); g.kalas((.25,.08,0),(.25,.14,0),.015,.015,PIR,NEUT)
@e('piyano',is_='piyano',otur=[[0,0,.72,180,.44]],engel=[[0,-.08,1.46,.62],[0,.72,.6,.34]])
def _(g):
    g.box((1.46,1.12,.34),(0,.04,-.2),bv=.02,col=BEY,**AH,**B); g.box((1.52,.05,.4),(0,1.15,-.2),bv=.015,col=CEV,**AH); g.box((1.44,.13,.32),(0,.56,.12),bv=.02,col=BEY,**AH,**B); g.kutu((1.3,.02,.18),(0,.69,.15),col='#fdfaf3',sil='bk'); [g.kutu((.034,.02,.1),(-.6+i*.0925,.71,.11),col='#2f2a2d',sil='bk') for i in range(14) if i%7 not in(2,6)]
    for s in(-1,1): g.kalas((s*.62,0,.2),(s*.62,.56,.2),.07,.07,CEV); g.box((.05,.16,.03),(s*.45,.86,-.02),bv=.01,col=PIR); g.cyl(.018,.12,(s*.45,1.0,.01),n=6,col='#fff6e6')
    g.kutu((.4,.26,.012),(0,.82,-.0),(-14,0,0),col='#fdfaf3',sil='kb'); g.kutu((1.2,.4,.01),(0,.12,-.025),col=KRE,sil='kb',**AH,**B); g.box((.62,.07,.34),(0,.38,.72),bv=.03,col='#d9674e',**KU); ayak(g,(-.25,.25),(.62,.82),.39,.05,CEV)
@e('akvaryum',yuzey=1.12)
def _(g):
    g.kutu((1.0,.5,.4),(0,.04,0),col=KRE,sil='bt',lay=WOOD,**B); g.box((1.06,.05,.46),(0,.54,0),bv=.012,col=CEV,**AH); [cek(g,s*.25,.08,.205,.46,.42,BEY,1,**AH,**B) for s in(-1,1)]
    g.kutu((.94,.44,.02),(0,.6,-.16),col='#4fa8c0',em=.28,sil='bk'); g.kutu((.94,.05,.34),(0,.59,0),col='#e8cf9a',lay=SAND,sil='b')
    for s in(-1,1): [g.kutu((.03,.52,.03),(s*.47,.59,z),col=KAR,sil='bt') for z in(-.17,.17)]
    g.box((1.0,.05,.4),(0,1.08,0),bv=.012,col=CEV,**AH); [g.sph(.05,(x,y,z),(1.4,.9,.55),n=6,col=c,em=.15) for x,y,z,c in((-.22,.86,.04,'#ff9a3c'),(.12,.76,.0,'#ffd35e'),(.28,.92,-.05,'#ff7f6e'),(-.05,.96,-.04,'#ff9a3c'))]; [g.tuft((x,.63,-.03),.32,.24,13,'#7fbf7a',2,.3,seed=i) for i,x in enumerate((-.36,.36,.02))]; [g.rock(.06,(x,.64,.06),seed=i,n=0,col='#a8a095') for i,x in enumerate((-.12,.2))]
@e('sovale',engel=dict(r=.35))
def _(g): [g.kalas((s*.34,0,.2),(s*.05,1.5,-.05),.045,.03,BAL) for s in(-1,1)]; g.kalas((0,0,-.38),(0,1.4,-.06),.045,.03,BAL); g.box((.64,.05,.09),(0,.58,.12),(-10,0,0),bv=.01,col=CEV,**AH); g.box((.6,.7,.035),(0,.62,.09),(-10,0,0),bv=.008,col='#fffaf0'); g.kutu((.54,.3,.01),(0,.67,.105),(-10,0,0),col='#5fb0b8',sil='kb'); g.kutu((.54,.32,.01),(0,.965,.053),(-10,0,0),col='#ffb98a',sil='kb'); g.sph(.07,(.1,1.0,.045),(1,1,.15),n=8,col='#fff0b8',em=.2); g.poly([(-.27,0),(-.1,.14),(.05,.04),(.2,.1),(.27,0)],.012,(0,.965,.055),(80,0,0),col='#6f7fa8')
@e('teleskop',engel=dict(r=.35),is_='yildiz')
def _(g): [g.kalas((.36*cos(a),0,.36*sin(a)),(.03*cos(a),.98,.03*sin(a)),.04,.04,CEV) for a in(.5,2.6,4.7)]; g.sph(.055,(0,1.0,0),n=8,col=PIR); g.at((0,1.08,0),(-32,0,0)); g.cyl(.075,.62,(0,0,-.2),(90,0,0),n=12,col=BEY,**B); g.cyl(.088,.12,(0,0,.38),(90,0,0),n=12,col=PIR); g.cyl(.045,.16,(0,0,-.34),(90,0,0),n=10,col=PIR); g.kutu((.025,.05,.2),(0,.07,0),col=PIR,sil=''); g.stack.pop()
@e('semaver',is_='cay',yuzey=.6)
def _(g):
    g.lathe([(0,.54),(.36,.54),(.38,.56),(.38,.58),(.36,.6),(0,.6)],n=16,col=CEV,**AH); ayak(g,(-.18,.18),(-.18,.18),.55,.04,KOY,.35); g.lathe([(0,.6),(.09,.6),(.06,.64),(.1,.7),(.12,.82),(.1,.93),(.05,.97),(.05,1.0)],(0,0,-.08),n=12,col=PIR,crease=70); g.lathe([(0,1.0),(.05,1.0),(.075,1.05),(.05,1.1),(.01,1.12),(0,1.14)],(0,0,-.08),n=10,col='#f7f1e4'); [g.torus(.035,.01,(s*.135,.86,-.08),(0,0,90),n=8,m=4,col=PIR) for s in(-1,1)]; g.kalas((0,.7,.02),(0,.68,.08),.02,.02,PIR,NEUT)
    for x,z in((-.16,.12),(.16,.12)): g.lathe([(0,.602),(.055,.606),(.06,.612)],(x,0,z),n=10,col='#f7f1e4'); g.lathe([(.026,.61),(.02,.65),(.03,.69)],(x,0,z),n=8,col='#c8452e'); g.lathe([(.028,.68),(0,.68)],(x,0,z),n=8,col='#e2603c')
# ───────── süs ─────────
@e('hali',yassi=1,engel=0)
def _(g):
    for r0,r1,c,bb in((.0,.52,BEY,1),(.52,.66,'#f0b46a',0),(.66,.98,BEY,1),(.98,1.06,'#f0b46a',0)): g.lathe([(r1,.024),(r0,.024)],n=28,col=c,**KU,**(B if bb else {}))
    g.lathe([(1.08,.0),(1.06,.024)],n=28,col='#d99a55',**KU)
@e('kilim',yassi=1,engel=0)
def _(g):
    W,D=2.1,1.4; q=lambda x0,x1,z0,z1,c,y=.02,**k: g.raw([(x0,y,z0),(x0,y,z1),(x1,y,z1),(x1,y,z0)],[(0,1,0)]*4,[(x0,z0),(x0,z1),(x1,z1),(x1,z0)],[(0,1,2,3)],c,FAB,**k)
    q(-W/2,W/2,-D/2,D/2,BEY,.016,**B); q(-W/2+.12,W/2-.12,-D/2+.1,D/2-.1,'#f4e6cb',.019); q(-W/2+.17,W/2-.17,-D/2+.15,D/2-.15,BEY,.022,**B)
    def elmas(x,z,r,c,y): g.raw([(x-r,y,z),(x,y,z+r*.8),(x+r,y,z),(x,y,z-r*.8)],[(0,1,0)]*4,[(0,0)]*4,[(0,1,2,3)],c,FAB)
    for i in range(3): x=(i-1)*.58; elmas(x,0,.27,'#f4e6cb',.025); elmas(x,0,.19,'#e8a05a',.028); elmas(x,0,.1,'#4f7f86',.031)
    for i in range(8): x=-.77+i*.22; [elmas(x,s*.44,.07,'#f0b46a',.025) for s in(-1,1)]
    for s in(-1,1): [g.kutu((.09,.012,.02),(s*(W/2+.045),.0,-D/2+.05+i*.1),col='#f4e6cb',sil='b') for i in range(14)]
@e('post',yassi=1,engel=0)
def _(g): P=[(.95*cos(a)*(1+.10*sin(3*a+.6)+.07*cos(5*a)),.62*sin(a)*(1+.09*cos(4*a))) for a in np.linspace(0,2*pi,26)[:-1]]; g.poly(P,.045,bv=.04,col=BEY,**{**KU,**B}); g.poly([(x*.8,z*.76) for x,z in P],.062,bv=.03,col='#ffffff',**{**KU,**B})
def cerceve(g,w,h): g.box((w,h,.03),(0,0,-.0),bv=.01,col=CEV,**AH); g.kutu((w-.08,h-.08,.012),(0,.04,.02),col='#fffaf0',sil='kb')
@e('tablo',duvar=1.2,engel=0)
def _(g): cerceve(g,.92,.66); z=.03; g.kutu((.76,.24,.006),(0,.1,z),col='#4f9fb0',sil='kb'); g.kutu((.76,.26,.006),(0,.33,z),col='#ffc08a',sil='kb'); g.lathe([(.075,0),(0,0)],(.14,.37,z+.008),(90,0,0),n=12,col='#fff2c0',em=.15); g.raw([(-.38,.34,z+.006),(-.12,.47,z+.006),(.08,.34,z+.006)],[(0,0,1)]*3,None,[(0,1,2)],'#7f78a8'); g.kutu((.76,.03,.006),(0,.1,z+.004),col='#f3dca8',sil='kb')
@e('kalptablo',duvar=1.25,engel=0)
def _(g): cerceve(g,.56,.6); g.poly([(x,z) for x,z in heart_pts(22,.17)],.02,(0,.31,.025),(90,0,0),bv=.006,col='#ff7f92',**B)
@e('ayna',duvar=1.1,engel=0)
def _(g): g.lathe([(0,0),(.36,0),(.39,.015),(.39,.035),(.34,.045)],(0,.4,-.0),(90,0,0),n=22,col=PIR); g.lathe([(.345,.046),(0,.046)],(0,.4,.0),(90,0,0),n=22,col='#cfe6ec',em=.1); g.raw([(-.2,.3,.049),(-.05,.6,.049),(.02,.6,.049),(-.13,.3,.049)],[(0,0,1)]*4,None,[(0,1,2,3)],'#f4fbfc',em=.12)
@e('duvarsaat',duvar=1.55,engel=0)
def _(g): g.lathe([(0,0),(.2,0),(.22,.015),(.22,.045),(.19,.05)],(0,.22,-.0),(90,0,0),n=20,col=CEV,**AH); g.lathe([(.195,.046),(0,.046)],(0,.22,.0),(90,0,0),n=20,col='#fffaf0'); [g.kutu((.012,.035,.004),(.155*sin(a),.22+.155*cos(a)-.017,.05),col=KOY,sil='kb') for a in np.arange(12)*pi/6]; g.kalas((0,.22,.055),(.07,.28,.055),.014,.006,KAR,NEUT); g.kalas((0,.22,.058),(-.03,.35,.058),.01,.006,KAR,NEUT); g.sph(.014,(0,.22,.058),n=6,col=PIR)
@e('vazo',ust=1,engel=0)
def _(g):
    g.lathe([(0,0),(.055,0),(.085,.07),(.07,.15),(.04,.19),(.05,.22)],n=12,col=BEY,crease=70,**B)
    for i in range(5): a=i*2.4; g.card((.03*cos(a),.2,.03*sin(a)),(.17*cos(a+1.6),0,.17*sin(a+1.6)),(.07*cos(a),.2,.07*sin(a)),[4,5,10,4,6][i],['#ff9fb0','#fff4e0','#ffd06a','#ff7f8a','#cbb0f0'][i],n=(.2*cos(a),1,.2*sin(a)),wind=.05)
    [g.card((0,.18,0),(.22*cos(a),0,.22*sin(a)),(.05*sin(a),.2,.05*cos(a)),1,'#7fae62',wind=.05) for a in(0,1.6)]
def saksik(g,r,h,col=BEY,**k): g.lathe([(0,0),(r*.72,0),(r*.98,h*.86),(r*1.06,h*.88),(r*1.06,h),(r*.9,h),(r*.86,h*.86),(0,h*.86)],n=14,col=col,**{**B,**k}); g.lathe([(r*.88,h*.87),(0,h*.87)],n=10,col='#5a4030',lay=SOIL)
@e('buyukbitki',engel=dict(r=.24))
def _(g):
    saksik(g,.24,.38)
    for i in range(9): a=i*2.4+.3; l=.42+.05*(i%3); y=.55+.07*i; q=(.05*cos(a),.33,.05*sin(a)); t=(.2*cos(a),y,.2*sin(a)); g.tube([q,((q[0]+t[0])*.4,(q[1]+t[1])*.55,(q[2]+t[2])*.4),t],.011,n=3,col='#5f8a4a'); g.card(t,(.36*sin(a),0,-.36*cos(a)),(l*.8*cos(a),l*(.55-.06*(i%4)),l*.8*sin(a)),11,['#5f9a55','#74ad60','#4f8a4c'][i%3],n=(.4*cos(a),1,.4*sin(a)),wind=.08,bend=.12)
@e('palmiyebitki',engel=dict(r=.22))
def _(g):
    saksik(g,.21,.34)
    for i in range(11): a=i*2.4; k=1-i*.03; g.card((.03*cos(a),.3+i*.03,.03*sin(a)),(.4*sin(a),0,-.4*cos(a)),(.55*k*cos(a),.62+.05*(i%4),.55*k*sin(a)),12,['#6fa85a','#82b866','#5b9450'][i%3],n=(.5*cos(a),1,.5*sin(a)),wind=.12,bend=.3)
@e('kaktus',ust=1,engel=0)
def _(g): saksik(g,.09,.12); g.lathe([(0,0),(.05,0),(.065,.08),(.06,.2),(.03,.25),(0,.26)],(0,.1,0),n=9,col='#6f9f5f',crease=80); g.tube([(.05,.2,0),(.11,.21,0),(.12,.28,0)],.026,n=6,smooth=2,col='#7aab66'); g.tube([(-.05,.16,0),(-.1,.17,0),(-.11,.22,0)],.022,n=6,smooth=2,col='#7aab66'); g.sph(.028,(0,.37,0),n=6,col='#ff8fa8')
@e('sarkanbitki',tavan=1,engel=0)
def _(g):
    [g.kalas((.0,0,0),(.13*cos(a),-.62,.13*sin(a)),.008,.008,'#d9c59a',NEUT) for a in(0,2.1,4.2)]; g.lathe([(0,-.8),(.1,-.79),(.15,-.7),(.155,-.62),(.13,-.62),(0,-.66)],n=12,col=BEY,**B)
    [g.card((.13*cos(a),-.6,.13*sin(a)),(.32*sin(a),0,-.32*cos(a)),(.06*cos(a),-.55,.06*sin(a)),14,'#7fb06a',wind=.12,w0=0,n=(cos(a),.5,sin(a)),flip=False) if 0 else g.card((.17*cos(a),-1.12,.17*sin(a)),(.34*sin(a),0,-.34*cos(a)),(-.05*cos(a),.55,-.05*sin(a)),14,['#7fb06a','#6fa05c'][i%2],wind=.03,w0=.14,n=(cos(a),.6,sin(a))) for i,a in enumerate(np.arange(5)*1.257)]; g.tuft((0,-.66,0),.2,.36,0,'#86b86c',2,.05,seed=2)
@e('perde',duvar=.12,engel=0)
def _(g):
    g.kalas((-.86,2.12,.0),(.86,2.12,.0),.03,.03,PIR,NEUT); [g.sph(.035,(s*.88,2.12,0),n=6,col=PIR) for s in(-1,1)]
    for s in(-1,1):
        n=9; X=[s*(.42+.4*i/(n-1)) for i in range(n)]; Zz=[.03*math.sin(i*1.75) for i in range(n)]; V=[];N=[];F=[]
        for j,(y,k) in enumerate(((2.12,1),(1.1,.62),(.8,.56),(0,.95))):
            for i in range(n): x=s*.82+(X[i]-s*.82)*k; V.append((x,y,Zz[i]*k+.01)); N.append((-.8*math.cos(i*1.75),0,1))
        for j in range(3): F+=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for i in range(n-1)]
        g.raw(V,nrm(A(N)),[(v[0],v[1]) for v in V],F,BEY,FAB,**B); g.box((.32,.05,.07),(s*.70,.93,.01),bv=.02,col=PIR,**KU)
@e('sepet',engel=dict(r=.24))
def _(g): g.lathe([(0,0),(.2,0),(.25,.3),(.235,.3),(.19,.05)],n=14,col=BAL,lay=THATCH,us=1.2); [g.torus(.05,.013,(s*.25,.3,0),(0,0,90) if 0 else (90,90,0),n=8,m=4,col=CEV) for s in(-1,1)]; g.box((.3,.16,.26),(-.02,.2,.0),(8,20,6),bv=.06,col=BEY,**KU,**B); g.box((.2,.13,.26),(.06,.27,.02),(0,-20,-12),bv=.05,col='#f0b46a',**KU)
@e('minder',otur=[[0,0,0,0,.2]],engel=0,yassi=1)
def _(g): g.box((.66,.15,.66),(0,0,0),bv=.07,col=BEY,**KU,**B); g.box((.42,.02,.42),(0,.142,0),bv=.008,col='#f0b46a',**KU); g.sph(.025,(0,.165,0),(1,.5,1),n=6,col=PIR)
@e('patiyatagi',engel=dict(r=.36),pati=1)
def _(g): g.torus(.32,.10,(0,.1,0),n=18,m=7,col=BEY,**KU,**B); g.lathe([(.27,.075),(0,.075)],n=14,col='#fbf3e2',**KU); [g.sph(r,(x,.40 if 0 else .2,z),(1,.35,1),n=6,col='#c98a55') for x,z,r in((0,.32,.045),(-.05,.27,.02),(.05,.27,.02))]
@e('ayicik',ust=1,engel=0)
def _(g): k='#c99a6a'; g.sph(.11,(0,.11,0),(1,1.05,.9),n=10,col=k,**KU); g.sph(.09,(0,.28,.01),n=10,col=k,**KU); [g.sph(.032,(s*.07,.35,0),n=6,col=k,**KU) for s in(-1,1)]; g.sph(.04,(0,.265,.075),(1,.8,.7),n=8,col='#f0dcb8',**KU); g.sph(.012,(0,.28,.105),n=5,col=KAR); [g.sph(.01,(s*.035,.305,.082),n=5,col=KAR) for s in(-1,1)]; [g.sph(.045,(s*.07,.04,.1),(1,1,1.2),n=7,col=k,**KU) for s in(-1,1)]; [g.sph(.036,(s*.11,.15,.04),(.8,1.4,.8),n=7,col=k,**KU) for s in(-1,1)]; g.box((.1,.03,.02),(0,.2,.085),bv=.01,col='#ff7f92',**KU,**B)
# ───────── bahçe ─────────
@e('bank',otur=[[-.33,0,.02,0,.45],[.33,0,.02,0,.45]],dis=1)
def _(g): r=M.bank(); r.seats=[]; return r
@e('bahcemasa',dis=1,otur=[[-.78,0,0,90,.44],[.78,0,0,-90,.44]],yuzey=.72,engel=[[0,0,.8,.8],[-.8,0,.4,.42],[.8,0,.4,.42]])
def _(g):
    g.lathe([(0,.68),(.42,.68),(.44,.7),(.42,.72),(0,.72)],n=18,col=BEY,**B); g.cyl(.03,.66,(0,.02,0),n=7,col='#4f5a55'); g.lathe([(0,0),(.22,0),(.2,.03),(0,.05)],n=12,col='#4f5a55')
    for s in(-1,1):
        with g.at((s*.8,0,0),(0,-90*s,0)): ayak(g,(-.17,.17),(-.16,.16),.42,.03,'#4f5a55',.15); g.lathe([(0,.41),(.2,.41),(.21,.43),(.19,.45),(0,.46)],n=12,col=BEY,**KU,**B); [g.tube([(x,.42,-.17),(x*1.05,.7,-.21),(x*.7,.86,-.22)],.015,n=4,smooth=2,col='#4f5a55') for x in(-.17,.17)]; g.tube([(-.13,.86,-.22),(0,.9,-.22),(.13,.86,-.22)],.016,n=4,col='#4f5a55'); g.torus(.08,.011,(0,.68,-.205),(84,0,0),n=10,m=4,col='#4f5a55')
@e('sezlong',yat=[[0,.36,-.42,0]],dis=1)
def _(g):
    [g.kalas((s*.33,.26,-.5),(s*.33,.26,1.0),.06,.07,BAL) for s in(-1,1)]; ayak(g,(-.33,.33),(-.42,.85),.26,.06,CEV); [g.kalas((-.33,.29,.95-i*.2),(.33,.29,.95-i*.2),.1,.03,BAL) for i in range(7)]; [g.kalas((s*.33,.28,-.32),(s*.33,.72,-.92),.05,.05,CEV) for s in(-1,1)]
    yas(g,(.64,.1,1.28),(0,.3,.32),bv=.045); yas(g,(.64,.1,.78),(0,.32,-.32),(0,0,0),bv=.045) if 0 else g.box((.64,.76,.1),(0,.34,-.36),(-52,0,0),bv=.045,col=BEY,**KU,**B); g.box((.4,.12,.22),(0,.76,-.78),(-30,0,0) if 0 else (30,0,0),bv=.05,col='#f3e3c4',**KU); g.kutu((.645,.012,.16),(0,.4,.72),col='#f3e3c4',sil='b',**KU)
@e('semsiye',engel=dict(r=.2),dis=1)
def _(g):
    g.cyl(.24,.08,(0,0,0),n=14,col='#a8a095',lay=STONE); g.cyl(.028,2.3,(0,.05,0),n=6,col=BAL,**AH); n=8; R=1.25
    for i in range(n):
        a,b=2*pi*i/n,2*pi*(i+1)/n; p=lambda q,r,y:(r*cos(q),y,r*sin(q)); m=(a+b)/2; c,kk=(BEY,B) if i%2 else ('#fff8ec',{}); g.raw([(0,2.42,0),p(a,R,1.98),p(m,R*.94,2.0),p(b,R,1.98)],None,None,[(0,1,2,2),(0,2,3,3)],c,FAB,**kk); g.raw([(0,2.4,0),p(b,R,1.96),p(m,R*.94,1.98),p(a,R,1.96)],None,None,[(0,1,2,2),(0,2,3,3)],hx(c)*.8,FAB,fix=False,**kk); g.raw([p(a,R,1.98),p(m,R*.94,2.0),p(m,R*.95,1.9),p(a,R*1.0,1.86)],[(cos(m),0,sin(m))]*4,None,[(0,1,2,3)],c,FAB,**kk); g.raw([p(m,R*.94,2.0),p(b,R,1.98),p(b,R*1.0,1.86),p(m,R*.95,1.9)],[(cos(m),0,sin(m))]*4,None,[(0,1,2,3)],c,FAB,**kk)
    g.sph(.05,(0,2.45,0),n=6,col=PIR)
@e('hamak',yat=[[0,.50,0,90]],dis=1,engel=[[-1.45,0,.3,.7],[1.45,0,.3,.7]])
def _(g):
    for s in(-1,1): g.kalas((s*1.42,0,-.3),(s*1.5,1.25,0),.09,.09,CEV,bv=.02); g.kalas((s*1.42,0,.3),(s*1.5,1.25,0),.09,.09,CEV,bv=.02); [g.kalas((s*1.47,1.15,0),(s*.98,.72,z),.012,.012,'#e9d9b0',NEUT) for z in(-.34,-.12,.12,.34)]; g.kalas((s*.98,.72,-.38),(s*.98,.72,.38),.035,.035,BAL)
    g.kalas((-1.42,.1,0),(1.42,.1,0),.1,.07,CEV); n,m=10,4; V=[];U=[];F=[]
    for i in range(n+1):
        t=-1+2*i/n
        for j in range(m+1): w=-1+2*j/m; V.append((t*.98,.42+.30*t*t+.07*w*w,w*.38)); U.append((t,w))
    F=[(i*(m+1)+j,i*(m+1)+j+1,(i+1)*(m+1)+j+1,(i+1)*(m+1)+j) for i in range(n) for j in range(m)]; C=A([hx(BEY if i%3 else '#f6d9a8') for i in range(n+1) for j in range(m+1)]); g.raw(V,None,U,F,C,FAB,**B); V2=A(V)-[0,.02,0]; g.raw(V2,-nrm(np.stack([A(V)[:,0]*-.5,np.ones(len(V)),A(V)[:,2]*-.4],1)),U,F,C*.8,FAB,fix=True,**B); g.box((.3,.12,.5),(-.72,.6,0),(0,0,-24),bv=.05,col='#f3e3c4',**KU)
@e('salincak',otur=[[-.34,0,.02,0,.5],[.34,0,.02,0,.5]],salla=[2.02,.5],dis=1,engel=[[-1.05,0,.3,1.3],[1.05,0,.3,1.3]])
def _(g):
    for s in(-1,1): [g.kalas((s*1.12,0,z*.66),(s*.98,2.12,0),.1,.1,CEV,bv=.02) for z in(-1,1)]; g.kalas((s*1.08,.55,-.48),(s*1.08,.55,.48),.07,.07,CEV)
    g.kalas((-1.2,2.12,0),(1.2,2.12,0),.12,.12,CEV,bv=.025); g.dam([(-1.25,2.2,.62),(1.25,2.2,.62),(1.25,2.5,0),(-1.25,2.5,0)],.05,'#b5654a',SHINGLE,.5); g.dam([(1.25,2.2,-.62),(-1.25,2.2,-.62),(-1.25,2.5,0),(1.25,2.5,0)],.05,'#b5654a',SHINGLE,.5)
@e('salincakoturak',parca=1,engel=0)
def _(g): # mafsal y 0'da (kirişte); oturak 1,58 aşağıda
    y=-1.6; [g.kalas((s*.74,0,z*.1),(s*.74,y+.05,z*.22),.018,.018,'#6a6460',NEUT) for s in(-1,1) for z in(-1,1)]; g.box((1.56,.06,.5),(0,y,0),bv=.015,col=BAL,lay=PLANK); [g.kalas((-.76,y+.2+i*.15,-.25-i*.02),(.76,y+.2+i*.15,-.25-i*.02),.03,.11,BAL) for i in range(3)]; [g.kalas((s*.75,y+.0,-.24),(s*.75,y+.58,-.3),.05,.05,CEV) for s in(-1,1)]; yas(g,(1.46,.08,.46),(0,y+.055,.0),bv=.035)
@e('mangal',is_='mangal',dis=1,engel=dict(r=.38))
def _(g): [g.kalas((.3*cos(a),0,.3*sin(a)),(.12*cos(a),.55,.12*sin(a)),.035,.035,'#4a4446',NEUT) for a in(.6,2.7,4.75)]; g.lathe([(0,.45),(.18,.48),(.32,.62),(.35,.74),(.32,.74),(0,.68)],n=16,col=BEY,crease=70,**B); g.lathe([(.31,.70),(0,.70)],n=14,col='#ff7a30',em=.45); [g.kalas((x,.755,-math.sqrt(.11-x*x)),(x,.755,math.sqrt(.11-x*x)),.012,.012,'#6a6460',NEUT) for x in np.linspace(-.27,.27,7)]; g.kutu((.42,.03,.3),(.55,.66,0),col=BAL,sil='',lay=PLANK); [g.kalas((-.12+i*.13,.785,-.16),(-.12+i*.13,.785,.16),.05,.045,['#d9674e','#f0b46a','#7f9b6a'][i],NEUT) for i in range(3)]
@e('atescukuru',is_='ates',lamba=[[0,.5,0,1.4,6,'#ff9a48']],alev=[0,.2,0,1.25],dis=1,engel=dict(r=.6))
def _(g): [M.kaya(g,(.52*cos(a),-.02,.52*sin(a)),(.36,.26,.3),i,i*50,['#a8a095','#8c867e','#b8ad9e'][i%3],bv=False,us=.6) for i,a in enumerate(np.arange(9)*2*pi/9)]; g.lathe([(0,.05),(.44,.03)],n=12,col='#4a3d38',lay=SOIL); [g.tube([(.3*cos(a),.08,.3*sin(a)),(-.06*cos(a),.36,-.06*sin(a))],.055,n=6,col='#7a5234',lay=BARK) for a in(0,1.6,3.1,4.6)]
@e('fenerdirek',lamba=[[0,1.9,.0,1.15,5.6,'#ffb75e']],dis=1,engel=dict(r=.16))
def _(g):
    g.lathe([(0,0),(.13,0),(.1,.08),(.05,.14),(.035,.3),(.035,1.62),(.06,1.68),(0,1.7)],n=10,col='#4f5a55'); g.lathe([(.07,1.7),(.11,2.0)],n=6,col='#ffd890',em=1.); g.lathe([(.0,2.18),(.05,2.1),(.15,2.0),(.12,1.99)],n=6,col='#4f5a55'); [g.kalas((.075*cos(a),1.69,.075*sin(a)),(.115*cos(a),2.01,.115*sin(a)),.016,.016,'#4f5a55',NEUT) for a in np.arange(6)*pi/3]; g.sph(.028,(0,2.2,0),n=6,col=PIR)
@e('yolfeneri',lamba=[[0,.42,0,.8,3.2,'#ffb75e']],dis=1,engel=dict(r=.13))
def _(g): g.kutu((.16,.36,.16),(0,0,0),col=CEV,sil='b',**AH); g.kutu((.12,.14,.12),(0,.36,0),col='#ffd890',em=1.,sil='bt'); [g.kutu((.025,.14,.025),(x*.066,.36,z*.066),col=KOY,sil='bt') for x in(-1,1) for z in(-1,1)]; g.lathe([(.14,.5),(0,.6)],n=4,a0=pi/4,a1=2*pi+pi/4,col=KOY,**AH); g.kutu((.2,.02,.2),(0,.49,0),col=KOY,sil='')
@e('isikdirek',lamba=[[-.6,1.9,0,.7,3.6,'#ffc27a'],[.6,1.9,0,.7,3.6,'#ffc27a']],dis=1,engel=[[-1.4,0,.16,.16],[1.4,0,.16,.16]])
def _(g):
    [g.kalas((s*1.4,0,0),(s*1.4,2.3,0),.09,.09,CEV,bv=.02) for s in(-1,1)]; P=[(-1.4+i*.14,2.2-.42*math.sin(pi*i/20),0) for i in range(21)]; g.tube(P,.009,n=3,col=KAR); [g.sph(.045,(P[i][0],P[i][1]-.06,0),(1,1.25,1),n=6,col='#ffe0a6',em=1.) for i in range(1,20,2)]; [saksik_(g,s*1.4) for s in(-1,1)]
def saksik_(g,x):
    with g.at((x,0,0)): g.lathe([(0,0),(.15,0),(.18,.24),(.15,.24),(0,.2)],n=10,col='#c9744a',lay=PLAS); g.tuft((0,.2,0),.3,.36,10,'#ffb0c0',2,.2,seed=int(x*3)+9)
@e('cit',dis=1,engel=dict(w=1.02,d=.12),ekle=1)
def _(g): [g.kutu((.12,.72,.035),(-.42+i*.21,.05,.02),col=BEY,sil='b',**AH,**B) for i in range(5)]; [g.raw([(-.42+i*.21-.06,.77,.037),(-.42+i*.21+.06,.77,.037),(-.42+i*.21,.86,.037),(-.42+i*.21-.06,.77,.003),(-.42+i*.21+.06,.77,.003),(-.42+i*.21,.86,.003)],None,None,[(0,1,2,2),(5,4,3,3),(1,4,5,2),(0,2,5,3)],BEY,WOOD,**B) for i in range(5)]; [g.kutu((1.0,.07,.04),(0,y,-.015),col=BEY,sil='lr',**AH,**B) for y in(.2,.56)]
@e('tascit',dis=1,engel=dict(w=1.02,d=.34),ekle=1)
def _(g): g.kutu((1.0,.5,.32),(0,0,0),col='#b5aa9c',sil='b',lay=WALL,us=.9); g.box((1.02,.08,.4),(0,.5,0),bv=.025,col='#cbbfae',lay=STONE)
@e('calicit',dis=1,engel=dict(w=1.02,d=.42),ekle=1)
def _(g):
    for x in(-.27,.27):
        with g.at((x,-.03,0),(0,x*200,0)): c=M.cali(2,.42,'mese',11); [g.raw(b['V'],b['N'],b['UV'],b['F'],b['C'],b['M'][:,0],1,0,0,ao=b['AO']) for b in c.b]; g.leafs+=[(g._x(l[0]),g._n(l[1]),*l[2:]) for l in c.leafs]
@e('kapikemer',dis=1,engel=[[-.72,0,.16,.5],[.72,0,.16,.5]])
def _(g):
    for s in(-1,1): [g.kalas((s*.72,0,z),(s*.72,1.7,z),.07,.07,BEY,**B) for z in(-.22,.22)]; [g.kalas((s*.72,.4+i*.4,-.22),(s*.72,.4+i*.4,.22),.04,.04,BEY,**B) for i in range(4)]
    for z in(-.22,.22): g.tube([(.72*cos(a),1.68+.62*sin(a),z) for a in np.linspace(0,pi,9)],.036,n=5,col=BEY,**B)
    [g.kalas((.72*cos(a),1.68+.62*sin(a),-.24),(.72*cos(a),1.68+.62*sin(a),.24),.04,.04,BEY,**B) for a in np.linspace(.3,pi-.3,5)]
    q=np.random.default_rng(4)
    for i in range(30): a=q.uniform(-.55,pi+.55); r=.74+q.uniform(-.05,.1); x,y=(r*cos(a),1.68+.64*sin(a)) if 0<a<pi else ((.74 if a<=0 else -.74)+q.uniform(-.06,.06),q.uniform(.5,1.7)); t=.34; f=q.random()<.42; b=q.uniform(0,6.3); g.card((x,y-.1,q.uniform(-.26,.26)),(t*cos(b),0,t*sin(b)),(.05,t,.05),4 if f else int(q.integers(3)),['#ff8fa8','#ffb0c0','#fff0e0'][q.integers(3)] if f else ['#6fa35a','#5b9150'][i%2],n=(cos(a)*.5,1,.3),wind=.1)
@e('tasyol',yassi=1,engel=0,dis=1,ekle=1)
def _(g): [g.poly([(x+r*cos(a+k)*(1+.12*sin(a*3+k)),z+r*.82*sin(a+k)) for a in np.linspace(0,2*pi,8)[:-1]],.05,(0,-.012,0),bv=.018,col=c,lay=STONE,us=.6) for x,z,r,k,c in((-.24,-.2,.25,.3,'#c9bda8'),(.26,-.24,.22,1.1,'#b8ad9a'),(.0,.24,.27,2.,'#d3c7b2'),(-.36,.3,.13,.7,'#b8ad9a'),(.38,.2,.14,.2,'#c4b8a2'))]
@e('ahsapyol',yassi=1,engel=0,dis=1,ekle=1)
def _(g): [g.kutu((1.0,.05,.23),(0,0,-.375+i*.25),col=[BAL,'#b98a52','#c49560','#b28250'][i],sil='b',**AH) for i in range(4)]
@e('ciceklik',dis=1,engel=0)
def _(g):
    [g.kalas((-.72,.09,s*.38),(.72,.09,s*.38),.07,.18,CEV) for s in(-1,1)]; [g.kalas((s*.72,.09,-.38),(s*.72,.09,.38),.07,.18,CEV) for s in(-1,1)]; g.kutu((1.4,.13,.72),(0,0,0),col='#6a4630',sil='b',lay=SOIL)
    q=np.random.default_rng(3); [g.tuft((-.56+(i%5)*.28+q.uniform(-.05,.05),.11,(-.2,.2)[i//5]+q.uniform(-.05,.05)),q.uniform(.34,.44),.36,[7,8,7,9,7][i%5],['#ff8fa8','#c79bff','#ffd35e','#ffffff','#ff9d6b'][(i*3)%5],2,.3,seed=i) for i in range(10)]
@e('lavanta',dis=1,engel=0)
def _(g): q=np.random.default_rng(8); [g.tuft((q.uniform(-.42,.42),-.02,q.uniform(-.26,.26)),q.uniform(.42,.55),.46,9,['#cdb6ff','#b99cf5'][i%2],2,.4,seed=i) for i in range(8)]
@e('gulcalisi',dis=1,engel=dict(r=.36))
def _(g): return M.cali(1,.52,'mese',22,'#ff8296')
@e('ortanca',dis=1,engel=dict(r=.36))
def _(g): return M.cali(4,.5,'meyve',20,'#a9b8ff')
@e('limon',dis=1,engel=dict(r=.3))
def _(g): saksik(g,.3,.42); g.tube([(0,.36,0),(.02,.7,.01),(-.01,.95,0)],.04,n=6,col='#8a6a48',lay=BARK); g.sph(.2,(0,1.22,0),(1,.95,1),n=7,col='#4f7a42',lay=MOSS); g.canopy([(0,1.22,0,.44,.42,.44)],40,.36,[0,1,2],['#4f8a44','#74ad58','#8fc06a'],2,.2,.84,dark=.5); [g.sph(.055,(.42*cos(a),1.22+.3*sin(a*1.7),.42*sin(a)),(1,1.2,1),n=6,col='#ffd23e') for a in np.arange(9)*2.4]
@e('kiraz',dis=1,engel=dict(r=.3))
def _(g): return M.agac('bahar',4,h=3.6,r=1.2,kart=84,boy=1.1)
@e('fiskiye',dis=1,engel=dict(r=.95),su=[1.25,.55])
def _(g): t='#d3c7b2'; g.lathe([(0,0),(.95,0),(.98,.08),(.92,.12),(.92,.4),(1.0,.44),(1.0,.52),(.84,.52),(.82,.2),(0,.18)],n=22,col=t,lay=STONE,us=.5); g.lathe([(.83,.42),(0,.42)],n=20,col='#58b8c8',em=.12); g.lathe([(.2,.18),(.14,.3),(.1,.7),(.16,.8),(.48,.92),(.5,.98),(.44,.98),(.1,.88)],n=16,col=t,lay=STONE,us=.6,crease=60); g.lathe([(.44,.945),(0,.945)],n=14,col='#6fc8d4',em=.12); g.lathe([(.07,.9),(.05,1.1),(.09,1.18),(0,1.24)],n=10,col=t,lay=STONE)
@e('kusevi',dis=1,engel=dict(r=.14))
def _(g): g.kalas((0,0,0),(0,1.4,0),.08,.08,CEV); g.box((.34,.3,.28),(0,1.4,0),bv=.015,col=BEY,**AH,**B); g.raw([(-.17,1.7,.14),(.17,1.7,.14),(0,1.86,.14),(-.17,1.7,-.14),(.17,1.7,-.14),(0,1.86,-.14)],[(0,0,1)]*3+[(0,0,-1)]*3,None,[(0,1,2,2),(5,4,3,3)],BEY,WOOD,**B); [g.dam([(s*.24,1.64,-s*.2),(s*.24,1.64,s*.2),(0,1.88,s*.2),(0,1.88,-s*.2)],.03,'#b5654a',SHINGLE,1.) for s in(-1,1)]; g.lathe([(.05,0),(0,0)],(0,1.56,.143),(90,0,0),n=10,col='#3a2a22'); g.kalas((0,1.47,.14),(0,1.47,.22),.018,.018,CEV)
@e('kalpheykel',dis=1,engel=dict(r=.4))
def _(g): g.cyl(.4,.16,(0,0,0),n=14,col='#c9bda8',lay=STONE); g.cyl(.3,.14,(0,.16,0),n=14,col='#d8ccb8',lay=STONE); g.poly([(x,z) for x,z in heart_pts(26,.46)],.22,(0,.86,-.11),(90,0,0),bv=.06,col=BEY,**{**B,'lay':PLAS}); g.cyl(.07,.14,(0,.28,0),n=8,col='#d8ccb8',lay=STONE)
@e('pergola',dis=1,engel=[[x*1.8,z*1.1,.24,.24] for x in(-1,1) for z in(-1,1)])
def _(g): r=M.pergola(); r.seats=[]; r.lights=[]; return r
@e('bostan',dis=1)
def _(g): r=M.sebzelik(); return r
@e('cadir',parca=1,engel=dict(w=2.0,d=2.3),dis=1)
def _(g):
    b='#f3dfb8'; W,D,H=1.05,1.2,1.65
    for s_ in(-1,1): q=[(s_*W,0,D),(s_*W,0,-D),(0,H,-D*.92),(0,H,D*.92)]; q=q if s_>0 else [q[1],q[0],q[3],q[2]]; g.raw(q,None,[(0,0),(2.3,0),(2.3,2),(0,2)],[(0,1,2,3)],b,FAB); g.raw([(x*.97,y-.02,z) for x,y,z in q][::-1],None,[(0,0),(2.3,0),(2.3,2),(0,2)],[(0,1,2,3)],'#d9b98a',FAB)
    g.raw([(W,0,-D),(-W,0,-D),(0,H,-D*.92)],[(0,0,-1)]*3,[(0,0),(2,0),(1,1.6)],[(0,1,2,2)],b,FAB); g.raw([(-W*.95,0,-D*.97),(W*.95,0,-D*.97),(0,H*.97,-D*.9)],[(0,0,1)]*3,[(0,0),(2,0),(1,1.6)],[(0,1,2,2)],'#c9a878',FAB)
    for s_ in(-1,1): q=[(s_*W,0,D),(0,H,D*.92),(s_*W*.42,0,D+.12),(s_*.62,.35,D+.05)]; t=[(0,1,2,2)] ; g.raw([q[0],q[1],(s_*W*.5,.02,D+.14)],None,None,[(0,2,1,1) if s_<0 else (0,1,2,2)],'#f7e8c8',FAB); g.raw([q[0],q[1],(s_*W*.5,.02,D+.12)],None,None,[(0,1,2,2) if s_<0 else (0,2,1,1)],'#d9b98a',FAB)
    g.kalas((0,H-.02,-D),(0,H-.02,D+.12),.05,.05,CEV); g.kalas((0,0,D*.95),(0,H,D*.93),.05,.05,CEV); g.box((1.5,.1,1.9),(0,.0,-.1),bv=.04,col='#d9674e',**KU); g.box((.9,.14,.4),(0,.09,-.8),bv=.05,col='#f7f1e4',**KU)
@e('camcicek',parca=1,engel=0)
def _(g):
    g.box((.74,.15,.17),(0,0,0),bv=.02,col=CEV,lay=WOOD); q=np.random.default_rng(6)
    for i in range(5): g.tuft((-.29+i*.145,.11,q.uniform(-.02,.03)),q.uniform(.2,.27),.24,[5,4,5,7,5][i],['#ff8fa8','#fff4e0','#ffd06a','#ff7f8a','#e0b0ff'][i],2,.25,seed=i)
@e('sarmasik',parca=1,engel=0)
def _(g): # direğe ya da duvar köşesine sarılan yeşillik
    q=np.random.default_rng(3); g.tube([(0,0,0),(.05,.6,.03),(-.04,1.2,.02),(.05,1.9,0),(.4,2.3,.02)],.016,n=3,col='#6d4f34',lay=BARK)
    for i in range(40): t=q.random()**.8; y=.1+t*2.25; x=q.uniform(-.16,.2)+(max(0,y-1.9)*q.uniform(0,2.2)); w=q.uniform(.24,.38); f=q.random()<.22; a=q.uniform(-.5,.5); g.card((x,y-w*.5,q.uniform(.02,.12)),(w*cos(a),0,w*sin(a)),(.02,w,.05),4 if f else int(q.integers(3)),['#ff9fb4','#ffd0d8'][i%2] if f else ['#6fa35a','#5b9150','#86b465'][i%3],n=(.1,.7,1),wind=.12)
@e('saksicicek',parca=1,engel=dict(r=.2))
def _(g): saksik(g,.19,.3,'#e08a62'); [g.tuft((.07*cos(a),.24,.07*sin(a)),.3,.34,c,k,2,.25,seed=i) for i,(a,c,k) in enumerate(((0,6,'#ffb0cc'),(2.1,5,'#fff4e0'),(4.2,6,'#c9b0ff')))]
@e('simit',parca=1,engel=0)
def _(g): g.torus(.36,.13,(0,.02,0),n=20,m=8,col=BEY,**B); [g.torus(.36,.133,(0,.02,0),n=3,m=8,a0=a,a1=a+.42,col='#ff8f7a') for a in np.arange(4)*pi/2]
@e('cekic',parca=1,engel=0)
def _(g): g.cyl(.017,.30,(0,-.06,0),n=6,col=BAL,**AH); g.box((.15,.062,.062),(0,.245,0),bv=.012,col=KOY); g.box((.03,.05,.05),(.088,.25,0),bv=.008,col='#c9ced2')
if __name__=='__main__':
    for k,(f,o) in ESYA.items(): K,Y=f().ham(); print(k,len(K['F']) if K else 0,len(Y['F']) if Y else 0)
