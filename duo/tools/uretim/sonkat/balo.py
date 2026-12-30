import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
# Balo salonu: parke ve yolluk boyunca 30 adım, dipte yelpaze kabuklu orkestra sahnesi, arkada çift kapı ve saat. Başlangıç Y=0, varış Y=12. three z = -Y
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H=2.75,-3.1,14.3,4.15; SY,SH=10.95,.62; rs=np.random.default_rng(3)
# zemin: balıksırtı yerine enine parke, ortada yolluk
A.yuz('ahsap',[(-W,Y0,0),(W,Y0,0),(W,SY,0),(-W,SY,0)],[(-W/1.1,Y0/1.1),(W/1.1,Y0/1.1),(W/1.1,SY/1.1),(-W/1.1,SY/1.1)])
h=1.72; ys=np.linspace(-1.3,10.6,8); A.ekle('hali',[(s*h,y,.012) for y in ys for s in (-1,1)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(7)],[(u,y/3.4) for y in ys for u in (0,1)])
for y,w in ((0,.05),(10.2,.05)): A.kutu('pirinc',0,y,.008,2*h,w,.014,.003)
for i in range(1,30): # adım pulları: her beşincide uzun çizgi
    y=i*.34
    for s in (-1,1): A.kutu('pirinc',s*(h-.10 if i%5 else h-.2),y,.012,.10 if i%5 else .32,.022,.006,.002)
for i in range(12): # varış daması
    for j in range(2): A.yuz('fildisi' if (i+j)%2 else 'kara',[(-h+i*h/6,10.25+j*.14,.016),(-h+(i+1)*h/6,10.25+j*.14,.016),(-h+(i+1)*h/6,10.39+j*.14,.016),(-h+i*h/6,10.39+j*.14,.016)])
A.yuz('tavan',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)])
duvar(A,(-W,Y1),(-W,Y0),H,1.0,pano=.66); duvar(A,(W,Y0),(W,Y1),H,1.0,pano=.66); duvar(A,(-W,Y0),(W,Y0),H,1.0); duvar(A,(W,Y1),(-W,Y1),H,0)
def perde(A,y,w,z0,z1): # yerel duvar x=0, içeri +x: iki kanat kadife, kornişli pencere
    A.yuz('gece',[(.012,y-w*.42,z0),(.012,y+w*.42,z0),(.012,y+w*.42,z1),(.012,y-w*.42,z1)])
    for q in (-.14,.14): A.kutu('pirinc',.02,y+q*w,z0,.02,.02,z1-z0)
    for q in range(1,4): A.kutu('pirinc',.02,y,z0+(z1-z0)*q/4,.02,w*.84,.02)
    for s in (-1,1):
        n=13; v=[]
        for zz,k in ((z1,1),(z0+(z1-z0)*.42,.52),(z0-.25,.72)):
            for i in range(n): u=i/(n-1); v.append((.07+.045*math.cos(u*PI*7),y+s*w*(.56-.40*u*k),zz))
        A.ekle('nar',v,[((r*n+i),(r*n+i+1),((r+1)*n+i+1),((r+1)*n+i))[::s] for r in range(2) for i in range(n-1)],smooth=True); A.torna('pirinc',.13,y+s*w*.42,z0+(z1-z0)*.42,[(.05,-.03),(.06,0),(.05,.03)],10)
    A.kutu('ahsap',.08,y,z1,.18,w*1.25,.16,.02); A.kutu('pirinc',.175,y,z1+.05,.012,w*1.1,.05,.004)
yy=[.55,3.35,6.15,8.95]
for s,a in ((-1,0),(1,PI)):
    for y in yy:
        with A.it(s*W,y,0,a): perde(A,0,1.35,1.15,3.2)
    for y in (-.85,1.95,4.75,7.55,10.35): # paye + aplik
        with A.it(s*W,y,0,a): A.kutu('ahsap',.05,0,0,.12,.36,H-.3,.02); A.kutu('pirinc',.05,0,H-.62,.15,.42,.10,.012); A.kutu('pirinc',.05,0,1.04,.15,.40,.05,.01); aplik(A,.11,0,2.0,0)
# avizeler
def avize(x,y,z):
    A.boru('pirinc',[(x,y,H),(x,y,z+.3)],.012,5); A.torna('pirinc',x,y,z,[(.0,-.06),(.05,-.02),(.07,.08),(.03,.2),(.03,.32)],14); A.torna('pirinc',x,y,z,[(.42,.0),(.45,.02),(.42,.04),(.39,.02),(.42,0)],26)
    for i in range(8): a=2*PI*i/8; c,s=math.cos(a),math.sin(a); A.boru('pirinc',[(x+.05*c,y+.05*s,z+.05),(x+.25*c,y+.25*s,z-.03),(x+.42*c,y+.42*s,z+.02)],.010,4); A.torna('isik_avize',x+.42*c,y+.42*s,z+.04,[(.02,0),(.045,.05),(.035,.11),(.001,.15)],8)
for y in (1.95,6.4): avize(0,y,3.12)
# sahne: basamaklı platform, ayak ışıkları, yelpaze kabuk
A.kutu('ahsap',0,(SY+Y1)/2,0,2*W-.02,Y1-SY,SH,.02); A.kutu('pirinc',0,SY-.01,SH-.07,2*W-.1,.03,.05,.006); 
for i in range(15): A.torna('petrol',-W+.25+i*(2*W-.5)/14,SY-.005,.06,[(.13,0),(.13,SH-.15)],8,a0=PI,a1=2*PI)
for s in (-1,1): A.kutu('ahsap',s*1.5,SY-.35,0,.95,.36,SH*.36,.015); A.kutu('ahsap',s*1.5,SY-.17,SH*.36,.95,.36,SH*.34,.015)
for i in range(9): x=-1.6+i*.4; A.torna('pirinc',x,SY+.12,SH,[(.075,0),(.085,.07),(.05,.10)],10,a0=PI,a1=2*PI); A.kure('isik_ayak',x,SY+.15,SH+.045,.032,7,5)
cy,cz,n=Y1-.55,SH,14; R0,R1=.28,2.42
for i in range(n): # yelpaze dilimleri, önde açılan kabuk
    a0,a1=PI*i/n,PI*(i+1)/n; P=lambda a,r,d: (r*math.cos(a)*1.04,cy-d,cz+.02+r*math.sin(a)*1.25); ks=[(R0,-.42),(1.1,-.30),(1.8,.02),(R1,.55)]
    for (r,d),(r2,d2) in zip(ks,ks[1:]): A.yuz('petrol' if i%2 else 'koyupetrol',[P(a0,r,d),P(a1,r,d),P(a1,r2,d2),P(a0,r2,d2)])
    for u in (1,2): r,d=ks[u]; A.yuz('altin',[P(a0,r,d+.004),P(a1,r,d+.004),P(a1,r+.035,d+.02),P(a0,r+.035,d+.02)])
for i in range(n+1): a=PI*i/n; A.boru('pirinc',[(r*math.cos(a)*1.04,cy-d-.01,cz+.02+r*math.sin(a)*1.25) for r,d in ((R0,-.42),(1.1,-.30),(1.8,.02),(R1,.55))],.018,5)
A.boru('pirinc',[((R1+.03)*math.cos(PI*i/40)*1.04,cy-.57,cz+.02+(R1+.03)*math.sin(PI*i/40)*1.25) for i in range(41)],.055,7)
A.torna('pirinc',0,cy+.38,cz,[(R0,0),(R0,.05),(.0,.05)],20)
for s in (-1,1): # sahne perdesi
    m=15; A.ekle('nar',[(s*(W-.03-.62*u),SY+.45+.07*math.cos(u*PI*8),z) for z in (H-.05,SH+.01) for u in np.linspace(0,1,m)],[((i),(i+1),(m+i+1),(m+i))[::-s] for i in range(m-1)],smooth=True)
A.ekle('nar',[(x,SY+.40+.05*math.cos(x*9),z-(.0 if z>3.8 else .16*math.sin((x+W)/(2*W)*PI*5)**2)) for z in (H-.02,H-.58) for x in np.linspace(-W,W,41)],[(i,41+i,42+i,i+1) for i in range(40)],smooth=True); A.boru('pirinc',[(x,SY+.33,H-.60-.16*math.sin((x+W)/(2*W)*PI*5)**2) for x in np.linspace(-W,W,41)],.018,5,False)
# iki dev boynuz (zurna sesi buradan gelir)
for s in (-1,1):
    with A.it(s*1.95,SY+1.35,SH,0): A.kutu('ahsap',0,0,0,.62,.5,.78,.02); A.kutu('pirinc',0,-.256,.12,.44,.012,.5,.004); [A.kutu('kara',-.15+.1*k,-.264,.18,.03,.01,.38) for k in range(4)]; A.boru('pirinc',[(0,.1,.78),(0,.12,1.05),(-s*.02,.0,1.25),(-s*.05,-.18,1.34)],[.03,.035,.05,.075],12,False); A.torna('pirinc',-s*.05,-.18,1.34,[(.075,.0),(.10,.12),(.17,.24),(.33,.33),(.345,.335)][::1],20,'-y')
# arka: çift kapı, saat, iki saksı
with A.it(0,Y0,0,PI/2):
    for s in (-1,1): A.kutu('ahsap',.05,s*.98,0,.16,.18,2.55,.02); A.kutu('koyupetrol',.02,s*.45,0,.05,.88,2.4,.01); A.kutu('pirinc',.055,s*.10,1.0,.02,.03,.44,.008); [A.kutu('pirinc',.05,s*(.22+.14*k),.24,.012,.014,1.2+.17*k,.002) for k in range(5)]
    A.kutu('ahsap',.06,0,2.45,.22,2.2,.2,.02); aplik(A,.02,1.45,2.0,0); aplik(A,.02,-1.45,2.0,0)
A.torna('pirinc',0,Y0+.04,2.98,[(.36,0),(.36,.05),(.31,.07),(.30,.04)],32,'y'); A.torna('krem',0,Y0+.05,2.98,[(.0001,.03),(.30,.03)],32,'y'); A.boru('kara',[(0,Y0+.10,2.98),(.02,Y0+.10,3.19)],.012,4); A.boru('kara',[(0,Y0+.10,2.98),(-.13,Y0+.10,3.06)],.014,4)
for s in (-1,1):
    for y in (Y0+.42,10.0): A.torna('petrol',s*(W-.42),y,0,[(.0,0),(.17,0),(.22,.38),(.25,.40),(.22,.44),(.18,.36)],16); [A.boru('petrol',[(s*(W-.42),y,.38),(s*(W-.42)+.10*math.cos(b),y+.10*math.sin(b),.75),(s*(W-.42)+.34*math.cos(b),y+.34*math.sin(b),.98+.12*(k%2)),(s*(W-.42)+.46*math.cos(b),y+.46*math.sin(b),.86)],[.012,.03,.035,.004],5) for k,b in enumerate(np.linspace(0,2*PI,9,endpoint=False))]
l=nesneler(A,{'isik_abajur':((1,.58,.24),7),'isik_avize':((1,.72,.4),9),'isik_ayak':((1,.7,.4),12)})
for y in (1.95,6.4): lamba('av',0,y,2.95,120,(1,.76,.48),.4)
for y in (-.85,4.75,10.35): 
    for s in (-1,1): lamba('a',s*(W-.3),y,2.2,22,(1,.56,.24),.07)
for y in (1.95,7.55):
    for s in (-1,1): lamba('a',s*(W-.3),y,2.2,22,(1,.56,.24),.07)
lamba('sah',0,SY+.5,3.5,120,(1,.80,.55),.3); lamba('ayk',0,SY+.35,SH+.25,40,(1,.66,.34),.5); lamba('ka',0,Y0+1.2,3.2,40,(1,.72,.45),.2)
G=[(0,-3.0,1.9),(0,-1,2.0),(0,2,1.8),(0,5,1.8),(0,8,1.8),(0,9.8,1.8),(0,11.2,2.1),(-1.4,4,1.7),(1.4,4,1.7),(-1.5,9,1.7),(1.5,9,1.7),(0,12,1.6)]
if HIZ: bak('on-salon',(0,-2.6,1.95),(0,6,1.05),fov=42,ornek=24); bak('on-salon2',(0,13.0,2.25),(0,4,.7),fov=46,ornek=20); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=G; ac(b,pay=.0022); pisir('balo',b,1024,56,3); cevre('balo',0,7,1.4); aktar('balo',l)
