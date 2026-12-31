# Kart salonu (Papaz Kaçtı): şömineli küçük oda, yuvarlak kadife masa, iki üçlü şamdan, duvarda papazın portresi (resmi oyun koyar)
import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H=1.75,-2.5,2.5,3.2; r=np.random.default_rng(5)
A.yuz('ahsap',[(-W,Y0,0),(W,Y0,0),(W,Y1,0),(-W,Y1,0)]); A.yuz('tavan',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)])
duvar(A,(-W,Y1),(-W,Y0),H); duvar(A,(W,Y0),(W,Y1),H); duvar(A,(W,Y1),(-W,Y1),H); duvar(A,(-W,Y0),(W,Y0),H)
# halı: masanın altında yuvarlak
A.torna('bordo',0,0,.012,[(1.30,0),(.0001,.002)],40,uv=None) if 0 else A.ekle('bordo',[(1.35*math.cos(a),.1+1.35*math.sin(a),.012) for a in np.linspace(0,2*PI,41)[:-1]],[tuple(range(40))]); A.torna('pirinc',0,.1,.010,[(1.35,.0),(1.35,.006),(1.30,.007)],40)
# ŞÖMİNE: petrol mermer gövde, pirinç kuşak, kor
with A.it(0,Y1,0):
    for s in (-1,1): A.kutu('petrol',s*.66,-.20,0,.26,.40,1.16,.02); A.kutu('pirinc',s*.66,-.405,.16,.17,.012,.84,.004); A.kutu('petrol',s*.66,-.412,.18,.13,.010,.80,.003); A.kutu('petrol',s*.66,-.21,0,.32,.44,.10,.015)
    A.kutu('petrol',0,-.20,.86,1.30,.38,.30,.02); A.kutu('pirinc',0,-.396,.93,.62,.012,.15,.004); A.kutu('petrol',0,-.402,.945,.58,.010,.12,.003)
    A.kutu('fildisi',0,-.23,1.16,1.78,.50,.06,.018); A.kutu('pirinc',0,-.485,1.165,1.70,.012,.022,.004)
    A.yuz('kara',[(-.53,-.02,0),(.53,-.02,0),(.53,-.02,.86),(-.53,-.02,.86)]); A.yuz('kara',[(-.53,-.40,.004),(.53,-.40,.004),(.53,-.02,.004),(-.53,-.02,.004)])
    for s in (-1,1): A.yuz('kara',[(s*.53,-.40,0),(s*.53,-.02,0),(s*.53,-.02,.86),(s*.53,-.40,.86)]); A.boru('kara',[(s*.36,-.38,0),(s*.36,-.38,.30)],.018,8); A.kure('pirinc',s*.36,-.38,.33,.036,12,8); A.boru('kara',[(s*.36,-.38,.10),(s*.36,-.06,.10)],.014,6)
    for k,(x,y,z,a) in enumerate([(-.02,-.24,.13,.10),(.03,-.14,.13,-.12),(0,-.20,.235,.25),(-.08,-.15,.24,-.35)]): c,s2=math.cos(a)*.34,math.sin(a)*.34; A.boru('ceviz',[(x-c,y-s2,z),(x,y,z+.006),(x+c,y+s2,z)],[.050,.058,.046],10)
    for k in range(16): A.kure('isik_kor',r.uniform(-.30,.30),r.uniform(-.28,-.08),.05+r.uniform(0,.03),r.uniform(.018,.040),8,5)
    # rafta iki vazo
    for s in (-1,1): A.torna('lacivert',s*.62,-.24,1.22,[(.0,0),(.055,0),(.085,.07),(.08,.15),(.035,.21),(.045,.26),(.038,.26),(.03,.2)],20); [A.boru('petrol',[(s*.62,-.24,1.44),(s*.62+.05*math.cos(a),-.24+.05*math.sin(a),1.60),(s*.62+.14*math.cos(a),-.24+.10*math.sin(a),1.72)],[.005,.004,.002],5) for a in np.linspace(0,5.4,7)]; [A.kure('nar',s*.62+.14*math.cos(a),-.24+.10*math.sin(a),1.73,.030,8,6) for a in np.linspace(0,5.4,7)]
    # portre çerçevesi: içi .74 x .98, merkez z 2.02 (resmi oyun koyar)
    cw,ch,cz=.80,1.06,2.02
    for x0,y0,x1,y1 in ((-1,-1,1,-1),(1,-1,1,1),(1,1,-1,1),(-1,1,-1,-1)):
        a=V(x0*cw/2,-.0,cz+y0*ch/2); b=V(x1*cw/2,-.0,cz+y1*ch/2)
        for (o1,d1),(o2,d2) in zip([(.10,.0),(.10,.045),(.065,.07),(.03,.045),(.0,.03)],[(.10,.045),(.065,.07),(.03,.045),(.0,.03),(-.012,.01)]):
            e=lambda p,q,o,d: (p[0]+(1 if q[0]>0 else -1)*o,-d-.004,p[2]+(1 if q[1]>0 else -1)*o); A.yuz('pirinc',[e(a,(x0,y0),o1,d1),e(b,(x1,y1),o1,d1),e(b,(x1,y1),o2,d2),e(a,(x0,y0),o2,d2)])
    for sx in (-1,1):
        for sy in (-1,1): A.kure('altin',sx*(cw/2+.055),-.06,cz+sy*(ch/2+.055),.05,12,8)
    A.boru('pirinc',[(0,-.02,cz+ch/2+.12),(0,-.16,cz+ch/2+.20),(0,-.24,cz+ch/2+.14)],.010,6); A.boru('pirinc',[(-.24,-.25,cz+ch/2+.13),(.24,-.25,cz+ch/2+.13)],.026,10)
aplik(A,-1.22,Y1,1.95,-PI/2); aplik(A,1.22,Y1,1.95,-PI/2); aplik(A,-W,-.2,2.0,0); aplik(A,W,-.2,2.0,PI)
# yan duvarlarda dolap ve kitaplar, içki arabası
for s in (-1,1):
    with A.it(s*(W-.17),1.45,0,PI/2 if s<0 else -PI/2): # yerel -Y odaya bakar
        A.kutu('ahsap',0,0,0,1.05,.34,.86,.015); A.kutu('ahsap',0,0,.86,1.12,.38,.04,.01); [A.kutu('ceviz',q*.26,-.172,.10,.46,.012,.66,.01) for q in (-1,1)]; [A.kure('pirinc',q*.05,-.19,.45,.018,8,6) for q in (-1,1)]
        x=-.50
        while x<.10: w=r.uniform(.028,.05); h=r.uniform(.17,.25); A.kutu(['nar','petrol','fildisi','lacivert','ceviz'][r.integers(5)],x+w/2,.02,.90,w-.003,.17,h,.004); x+=w
        for q in range(3): A.torna('bakir' if q%2 else 'petrol',.24+q*.09,-.02,.90,[(.0,0),(.032,0),(.034,.12),(.012,.17),(.012,.22),(0,.22)],14)
# MASA: yuvarlak, bordo kadife, ceviz kenar, pirinç kuşak
TZ=.80; R=.80
A.torna('ahsap',0,0,0,[(.0,0),(.30,0),(.30,.03),(.12,.09),(.075,.2),(.10,.45),(.07,.6),(.16,.70),(.0,.70)],24); [A.kure('pirinc',.27*math.cos(a),.27*math.sin(a),.03,.05,10,6) for a in np.linspace(0,2*PI,5)[:-1]]
A.torna('ahsap',0,0,TZ,[(.0,-.08),(R-.06,-.08),(R,-.05),(R+.02,-.01),(R+.01,.03),(R-.02,.042),(R-.06,.036),(R-.075,.010)],56); A.torna('pirinc',0,0,TZ,[(R+.022,-.030),(R+.030,-.02),(R+.022,-.010)],56)
A.ekle('bordo',[((R-.07)*math.cos(a),(R-.07)*math.sin(a),TZ+.012) for a in np.linspace(0,2*PI,57)[:-1]],[tuple(range(56))]); A.torna('pirinc',0,0,TZ+.0125,[(.585,.0),(.580,.0012),(.575,.0)],56)
# şamdanlar: solda onunki (arka), sağda benimki (ön). Mum ve alev oyunda
for s,x,y in ((1,-.47,.33),(-1,.47,-.33)):
    with A.it(x,y,TZ+.012): 
        A.torna('pirinc',0,0,0,[(.0,0),(.085,0),(.085,.012),(.03,.03),(.018,.06),(.026,.09),(.014,.13),(.014,.20),(0,.20)],24)
        for q in (-1,0,1): 
            if q: A.boru('pirinc',[(0,0,.11),(q*.05,0,.085),(q*.105,0,.10),(q*.125,0,.16)],.009,8)
            A.torna('pirinc',q*.125,0,.155 if q else .20,[(.0,0),(.034,.004),(.036,.012),(.018,.014),(.018,.03),(.0,.03)],16)
# partnerin koltuğu
with A.it(0,1.20,0): A.kutu('nar',0,.0,.18,.62,.52,.27,.05); A.kutu('nar',0,.25,.30,.64,.16,.86,.07); [A.kutu('nar',q*.33,.03,.22,.13,.54,.42,.05) for q in (-1,1)]; [A.boru('ahsap',[(a*.25,b*.2,.2),(a*.27,b*.22,0)],[.03,.018],8) for a in (-1,1) for b in (-1,1)]
isk={'isik_kor':((1,.36,.10),14),'isik_abajur':((1,.58,.24),7)}; l=nesneler(A,isk)
lamba('kor',0,Y1-.34,.30,46,(1,.42,.14),.12); lamba('tepe',0,.05,2.75,62,(1,.74,.44),.12); lamba('resim',0,Y1-.30,2.92,7,(1,.8,.5),.05); lamba('dolgu',0,-2.1,2.5,10,(1,.75,.5),.5)
for s in (-1,1): lamba('ap',s*1.22,Y1-.17,2.13,11,(1,.56,.24),.06); lamba('ap',s*(W-.17),-.2,2.18,11,(1,.56,.24),.06)
for s,x,y in ((1,-.47,.33),(-1,.47,-.33)): lamba('mum',x,y,TZ+.40,5,(1,.62,.28),.06)
if HIZ: bak('on-salon',(0,-1.52,2.16),(0,.2,1.06),fov=45); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-1.52,2.16),(0,-2.1,1.75),(0,-1.2,1.6),(0,-.4,2.4),(-.6,-1.6,1.9),(.6,-1.6,1.9),(0,-1.0,1.3)]; ac(b); pisir('salon',b,1024,40,3); cevre('salon',0,0,1.25); aktar('salon',l)
