# Çiftlik eşyaları (kova, sepet, kümes, pano, fırın…). python esya.py ciftlik_katalog.py <çalışma>; node paketle.mjs <çalışma> web/assets/games/ada <node_modules> --esya ciftlik
from kit import *
W1,W2,W3='#8a5f3e','#a87848','#6b4830'
def kova(s=None,dolu=None):
    g=G(); g.lathe([(0,.01),(.105,.01),(.150,.26),(.158,.27),(.158,.285),(.140,.285),(.110,.05),(0,.05)] if not dolu else [(0,.01),(.105,.01),(.150,.26),(.158,.27),(.158,.285),(.142,.285),(.138,.235)],n=14,col='#a9b3ba'); g.torus(.128,.007,(0,.15,0),n=14,m=4,col='#7d878f')
    if dolu: g.cyl(.140,.01,(0,.228,0),n=14,col=dolu,bv=.002)
    g.tube([(-.155,.27,0),(-.13,.41,0),(0,.47,0),(.13,.41,0),(.155,.27,0)],.008,n=4,smooth=2,col='#6b747b'); return g
def sepet(ic=None):
    g=G(); g.lathe([(0,.01),(.15,.01),(.20,.17),(.215,.18),(.215,.205),(.185,.205),(.165,.10),(0,.09)],n=14,col='#c89a5c',lay=THATCH,us=2,sc=(1.15,1,.9)); g.tube([(0,.19,-.19),(0,.36,-.12),(0,.41,0),(0,.36,.12),(0,.19,.19)],.013,n=5,smooth=2,col='#a87a42')
    if ic=='yumurta': [g.sph(.050,(x,.16,z),(.86,1.1,.86),n=8,col=c) for x,z,c in((-.08,-.05,'#fff4e2'),(.06,-.06,'#f2d8b8'),(0,.05,'#fff8ec'),(-.10,.06,'#f6e2c6'),(.11,.05,'#fff4e2'))]
    if ic=='urun': [g.sph(.062,(x,.17,z),(1,.9,1),n=8,col=c) for x,z,c in((-.09,-.05,'#e2442f'),(.06,-.07,'#f08a2c'),(0,.05,'#e2442f'),(-.10,.07,'#7fb24a'),(.12,.04,'#f0c244'))]
    return g
def ibrik():
    g=G(); g.lathe([(0,0),(.115,0),(.120,.02),(.120,.20),(.095,.235),(.060,.24),(0,.24)],n=14,col='#4f9fc0'); g.tube([(0,.05,.10),(0,.13,.22),(0,.25,.33)],.026,n=7,rad=[1.3,1,.8],col='#4f9fc0'); g.lathe([(.022,0),(.050,.035),(.048,.045),(0,.045)],(0,.245,.325),(42,0,0),n=10,col='#e9c06a'); g.tube([(0,.22,-.04),(0,.33,-.04),(0,.35,-.14),(0,.26,-.20),(0,.08,-.12)],.012,n=5,smooth=3,col='#3c839f'); return g
def yumurta(): 
    g=G(); g.sph(.052,(0,.045,0),(.86,1.05,.86),n=9,col='#fff3df'); return g
def folluk():
    g=G(); g.torus(.17,.055,(0,.05,0),n=14,m=6,col='#dcb45c',lay=THATCH); g.cyl(.17,.03,(0,.01,0),n=12,col='#c89c48',lay=THATCH); return g
def kumes():
    g=G(); 
    for x in(-.72,.72):
        for z in(-.45,.45): g.kutu((.09,.62,.09),(x,0,z),col=W3,lay=WOOD)
    g.kutu((1.6,.08,1.06),(0,.42,0),col=W2,lay=PLANK,sil=''); g.kutu((1.5,.74,.96),(0,.50,0),col='#e8b95c',lay=PLANK); g.kutu((.40,.44,.02),(-.22,.56,.482),col='#3a2a26'); g.kutu((.50,.06,.05),(-.22,1.0,.49),col='#fff2dc',sil=''); [g.kutu((.06,.50,.05),(-.22+x,.52,.49),col='#fff2dc',sil='') for x in(-.23,.23)]
    g.kutu((.34,.26,.02),(.42,.72,.482),col='#6fb0c8',em=.12); [g.kutu((.40,.05,.05),(.42,y,.49),col='#fff2dc',sil='') for y in(.69,.97)]
    for s in(-1,1): g.dam([(-.9,1.12,s*.70),(.9,1.12,s*.70),(.9,1.62,0),(-.9,1.62,0)],.07,col='#c8553c',lay=SHINGLE,us=.9,alt=W3)
    for x in(-.75,.75): g.plate([(x,1.24,-.48),(x,1.24,.48),(x,1.58,0)],[(0,1,2)],'#e8b95c',PLANK,two=True)
    g.kalas((-.22,.46,.50),(-.22,.0,1.12),.34,.035,W2,PLANK); [g.kutu((.34,.025,.03),(-.22,.36-.115*i,.64+.155*i),col=W3,sil='') for i in range(3)]; g.seat((0,0,1.2)); return g
def pano():
    g=G(); [g.kutu((.11,1.75,.11),(x,0,0),col=W3,lay=WOOD) for x in(-.72,.72)]; g.kutu((1.5,.95,.06),(0,.72,0),col='#b98a58',lay=PLANK,sil=''); [g.kutu((1.62,.09,.11),(0,y,0),col=W1,lay=WOOD,sil='') for y in(.68,1.64)]
    for x,y,w,h,c,r in((-.48,1.02,.30,.38,'#fff4dc',4),(-.08,1.12,.32,.32,'#ffe6b8',-3),(.36,1.0,.34,.44,'#fff8ea',2),(-.12,.82,.26,.22,'#ffd9cf',5),(.02,1.42,.3,.14,'#e6f0d2',-2)): g.kutu((w,h,.012),(x,y,.036),(0,0,r),col=c,sil='bk'); g.sph(.020,(x,y+h*.93,.055),n=6,col='#d8536a'); [g.kutu((w*.66,.014,.004),(x,y+h*(.25+.18*i),.050),(0,0,r),col='#b7a184',sil='bk') for i in range(3)]
    for s in(-1,1): g.dam([(-.95,1.78,s*.34),(.95,1.78,s*.34),(.95,2.06,0),(-.95,2.06,0)],.05,col='#7d5236',lay=SHINGLE,us=.9,alt=W3)
    g.light((0,1.70,.36),.7,3.6,'#ffbf72'); g.sph(.06,(0,1.70,.34),n=9,col='#ffe3ad',em=.8); return g
def firin():
    """taş fırın + tezgâh: açık hava mutfağı"""
    g=G(); g.kutu((1.7,.78,1.15),(0,0,0),col='#b9a48a',lay=COBBLE,us=1.2); g.kutu((1.84,.08,1.28),(0,.78,0),col='#d9c7a8',lay=STONE,sil=''); g.lathe([(.68,0),(.66,.22),(.52,.46),(.28,.60),(0,.64)],(-.12,.86,-.05),n=18,col='#e6cfae',lay=PLAS)
    g.lathe([(.0,.02),(.25,.02),(.25,.05)],(-.12,1.02,.535),(90,0,0),n=14,col='#2a1a18',sc=(1,1,1)); g.sph(.13,(-.12,.96,.52),(1.2,.7,.4),n=8,col='#ff9a3c',em=.95); g.torus(.27,.045,(-.12,1.02,.55),(90,0,0),n=16,m=5,col='#b0674a',lay=COBBLE,a0=pi,a1=2*pi); g.kutu((.62,.05,.10),(-.12,.86,.60),col='#8f6a52',sil='')
    g.cyl(.12,.50,(-.12,1.42,-.10),n=10,col='#b0674a',lay=COBBLE); g.cyl(.16,.07,(-.12,1.90,-.10),n=10,col='#8f5340'); g.light((-.12,1.05,.75),.8,4.4,'#ff9a4a')
    g.kutu((1.15,.07,.66),(1.55,.80,.05),col=W2,lay=PLANK,sil=''); [g.kutu((.08,.80,.08),(1.55+x,0,.05+z),col=W3,lay=WOOD) for x in(-.48,.48) for z in(-.25,.25)]; g.kutu((1.05,.04,.56),(1.55,.28,.05),col=W1,lay=PLANK,sil='')
    g.lathe([(0,0),(.10,0),(.135,.12),(.125,.12),(.09,.02),(0,.02)],(1.28,.87,.05),n=12,col='#5b9cc0'); g.cyl(.035,.34,(1.72,.90,.0),(0,0,90),n=8,col='#d8a868',lay=WOOD); g.sph(.07,(1.92,.92,.15),(1.3,.8,1),n=8,col='#e2a85c'); g.sph(.055,(1.42,.92,-.10),n=8,col='#e2442f'); [g.cyl(.07,.20,(1.25+.22*i,.32,.05),n=9,col=['#d8536a','#e8b45a','#7fae5a'][i]) for i in range(3)]; return g
def cuval(c='#d8bd8c',ag='#b0553c'):
    g=G(); g.lathe([(0,0),(.17,.0),(.215,.08),(.215,.30),(.16,.42),(.075,.46),(.11,.54),(.085,.55),(0,.53)],n=12,col=c,lay=FAB,us=2); g.torus(.080,.014,(0,.462,0),n=10,m=4,col=ag); g.kutu((.18,.14,.01),(0,.14,.212),(-4,0,0),col='#fff2dc',sil='bk'); return g
def gugum():
    g=G(); g.lathe([(0,0),(.13,0),(.14,.02),(.14,.28),(.085,.37),(.080,.43),(.10,.45),(.10,.47),(0,.475)],n=14,col='#b9c2c8'); g.torus(.142,.008,(0,.10,0),n=14,m=4,col='#8a949b'); g.torus(.142,.008,(0,.24,0),n=14,m=4,col='#8a949b'); [g.torus(.045,.009,(s*.165,.30,0),(90,0,0),n=10,m=4,col='#8a949b') for s in(-1,1)]; return g
def kulube():
    g=G(); g.kutu((.86,.07,1.0),(0,0,0),col=W3,lay=PLANK,sil=''); g.kutu((.74,.58,.88),(0,.07,0),col='#d8794a',lay=PLANK); g.kutu((.36,.34,.02),(0,.08,.443),col='#33211f'); g.cyl(.18,.02,(0,.42,.432),(90,0,0),n=14,col='#33211f'); g.torus(.195,.022,(0,.42,.45),(90,0,0),n=12,m=4,a0=pi,a1=2*pi,col='#fff2dc'); [g.kutu((.045,.36,.03),(s*.195,.07,.45),col='#fff2dc',sil='') for s in(-1,1)]
    for s in(-1,1): g.dam([(s*.52,.60,-.52),(s*.52,.60,.56),(0,.98,.56),(0,.98,-.52)],.05,col='#4f8fa8',lay=SHINGLE,us=1.1,alt=W3)
    for z in(-.44,.44): g.plate([(-.37,.64,z),(.37,.64,z),(0,.92,z)],[(0,1,2)],'#d8794a',PLANK,two=True)
    H=heart_pts(16,.055); g.poly(H,.012,(0,.735,.446),(90,0,0),col='#fff2dc',bv=.002); return g
def mama(c='#5b9cc0',ic='#a8683a'):
    g=G(); g.lathe([(0,0),(.135,0),(.145,.015),(.115,.085),(.098,.085),(.088,.045),(0,.04)],n=14,col=c); g.lathe([(.094,.052),(.05,.080),(0,.088)],n=12,col=ic); return g
def minder():
    g=G(); g.torus(.25,.075,(0,.07,0),n=18,m=7,col='#d8738a',lay=FAB,us=2); g.sph(.24,(0,.05,0),(1,.22,1),n=14,col='#fff0e4',lay=FAB); return g
def top():
    g=G(); g.sph(.075,(0,.075,0),n=12,col='#e2574c'); g.torus(.0745,.006,(0,.075,0),(25,0,20),n=16,m=4,col='#fff4e0'); return g
def yumak():
    g=G(); g.sph(.075,(0,.075,0),n=12,col='#e88aa8',lay=FAB,us=6); [g.torus(.070,.010,(0,.075,0),r,n=14,m=4,col=c) for r,c in(((20,0,35),'#f2a8c0'),((70,20,0),'#d8708f'),((-50,0,60),'#f2a8c0'))]; return g
def saman():
    g=G(); g.sph(.32,(0,.02,0),(1.25,.42,.8),n=12,col='#e2bc5c',lay=THATCH,us=2,y0=pi/2); [g.kutu((.012,.20,.012),(x,.05,z),(a,0,b),col='#f0d27a') for x,z,a,b in((.1,.1,30,40),(-.2,.0,-20,50),(.25,-.05,10,-60),(-.05,.15,60,10),(.05,-.12,-50,20))]; return g
def tezgah():
    """çiftlik satış tezgâhı: sebze kasaları, çizgili tente"""
    g=G(); g.kutu((1.7,.07,.80),(0,.78,0),col=W2,lay=PLANK,sil=''); g.kutu((1.62,.72,.05),(0,.05,.34),col='#c89a62',lay=PLANK,sil=''); [g.kutu((.08,h,.08),(x,0,z),col=W3,lay=WOOD) for x in(-.80,.80) for z,h in((-.36,2.05),(.36,1.80))]
    n=7
    for i in range(n): x0=-.95+1.9*i/n; x1=x0+1.9/n; c=['#e2574c','#fff4e0'][i%2]; g.raw([(x0,1.84,.62),(x1,1.84,.62),(x1,2.12,-.45),(x0,2.12,-.45)],[(0,.96,.25)]*4,None,[(0,1,2,3)],c,FAB); g.raw([(x0,1.84,.62),(x1,1.84,.62),(x1,2.12,-.45),(x0,2.12,-.45)],[(0,-.96,-.25)]*4,None,[(0,1,2,3)],c,FAB); g.raw([(x0,1.84,.62),(x1,1.84,.62),((x0+x1)/2,1.70,.63)],[(0,0,1)]*3,None,[(0,1,2,2)],c,FAB); g.raw([(x0,1.84,.62),(x1,1.84,.62),((x0+x1)/2,1.70,.63)],[(0,0,-1)]*3,None,[(0,1,2,2)],c,FAB)
    for k,(x,cs,r) in enumerate(((-.52,('#e2442f','#ee5a3a'),.065),(0,('#f08a2c','#f6a03c'),.060),(.52,('#7fb24a','#94c25c'),.075))):
        with g.at((x,.85,.05),(10,0,0)): g.kutu((.46,.13,.52),(0,0,0),col='#b98a58',lay=PLANK,sil='bt'); g.kutu((.42,.02,.48),(0,.07,0),col=W3); [g.sph(r,(-.14+.14*(i%3),.12+.012*((i*5)%3),-.15+.15*(i//3)),(1,.92,1),n=7,col=cs[i%2]) for i in range(9)]
    g.light((0,1.70,.2),.7,3.8,'#ffbf72'); g.sph(.055,(0,1.68,.2),n=8,col='#ffe3ad',em=.8); return g
ESYA={'kova':(kova,{'engel':0}),'kovasu':(lambda:kova(dolu='#6fc0dc'),{'engel':0}),'kovasut':(lambda:kova(dolu='#fffaf0'),{'engel':0}),'sepet':(sepet,{'engel':0}),'sepety':(lambda:sepet('yumurta'),{'engel':0}),'sepetu':(lambda:sepet('urun'),{'engel':0}),'ibrik':(ibrik,{'engel':0}),'yumurta':(yumurta,{'engel':0}),'folluk':(folluk,{'engel':0}),
 'kumes':(kumes,{'engel':{'w':1.7,'d':1.1}}),'pano':(pano,{'engel':{'w':1.7,'d':.25}}),'firin':(firin,{}),'cuval':(cuval,{'engel':{'r':.22}}),'gugum':(gugum,{'engel':{'r':.15}}),'kulube_kopek':(kulube,{}),'mama':(mama,{'engel':0}),'mamak':(lambda:mama('#e88aa8','#c98a5a'),{'engel':0}),'minder':(minder,{'engel':0}),'top':(top,{'engel':0}),'yumak':(yumak,{'engel':0}),'saman':(saman,{'engel':0}),'tezgah':(tezgah,{'engel':{'w':1.75,'d':.85}})}
ESYA={'cf_'+k:v for k,v in ESYA.items()} # ad çakışmasın
