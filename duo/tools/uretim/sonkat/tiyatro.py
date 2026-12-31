# Kukla tiyatrosu (Birini Çek): altın kemerli küçük sahne, bordo perde, boyalı gece dekoru, ayak ışıkları. Sahne tabanı z=.80
import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H=1.75,-2.6,2.6,3.3; SZ=.80; r=np.random.default_rng(9)
A.yuz('ahsap',[(-W,Y0,0),(W,Y0,0),(W,.3,0),(-W,.3,0)]); A.yuz('tavan',[(-W,Y1,H),(W,Y1,H),(W,Y0,H),(-W,Y0,H)]); duvar(A,(-W,.3),(-W,Y0),H); duvar(A,(W,Y0),(W,.3),H); duvar(A,(-W,Y0),(W,Y0),H)
# sahne döşemesi ve ön kasnak
A.ekle('ahsap',[(-1.55,-.18,SZ),(1.55,-.18,SZ),(1.55,2.3,SZ),(-1.55,2.3,SZ)],[(0,1,2,3)],[(-1.1,0),(1.1,0),(1.1,1.8),(-1.1,1.8)]); A.kutu('ahsap',0,-.20,SZ-.10,3.5,.12,.115,.02); A.boru('pirinc',[(-1.7,-.268,SZ-.05),(1.7,-.268,SZ-.05)],.016,8)
A.yuz('petrol',[(-W,-.18,0),(W,-.18,0),(W,-.18,SZ-.1),(-W,-.18,SZ-.1)])
for k in range(7): x=(k-3)*.47; A.kutu('koyupetrol',x,-.185,.12,.38,.03,.50,.02); A.torna('pirinc',x,-.205,.37,[(.0,.030),(.05,.028),(.075,.012),(.12,.008),(.125,0)],20,'-y'); [A.boru('pirinc',[(x+.13*math.cos(a),-.207,.37+.13*math.sin(a)),(x+.19*math.cos(a),-.205,.37+.19*math.sin(a))],[.010,.003],6) for a in np.linspace(0,2*PI,9)[:-1]]
# istiridye ayak ışıkları
for k in range(6):
    x=(k-2.5)*.44
    with A.it(x,-.10,SZ): A.torna('pirinc',0,-.02,0,[(.085,.0),(.095,.03),(.09,.075),(.06,.10),(.055,.098),(.082,.07),(.086,.03),(.078,.0)],16,'z',PI,2*PI); A.kure('isik_ayak',0,.0,.035,.026,10,6)
# KEMER: altın çerçeve; sütunlar ve yay
yb=.05; w=1.28
for s in (-1,1):
    x=s*(w+.16); A.kutu('petrol',x,yb,SZ,.30,.24,.18,.02); A.kutu('pirinc',x,yb,SZ+.18,.27,.22,.04,.01); A.torna('ahsap',x,yb-.02,SZ+.22,[(.105,0),(.095,.03),(.085,1.12),(.095,1.16)],20); [A.boru('pirinc',[(x+.093*math.cos(a),yb-.02+.093*math.sin(a),SZ+.25),(x+.088*math.cos(a),yb-.02+.088*math.sin(a),SZ+1.32)],.008,5) for a in np.linspace(PI,2*PI,7)]
    for k in range(3): A.torna('pirinc',x,yb-.02,SZ+1.38+k*.05,[(.09+.025*k,0),(.115+.025*k,.02),(.115+.025*k,.04),(.09+.025*k,.05)],20)
    A.yuz('petrol',[(s*(w+.30),yb+.08,0),(s*W,yb+.08,0),(s*W,yb+.08,H),(s*(w+.30),yb+.08,H)]); A.kure('altin',x,yb-.02,SZ+1.60,.075,14,9)
n=28; zc=SZ+1.50; ry=.62; pt=lambda t,k: ((w+.02+k)*math.cos(t),zc+(ry+k)*math.sin(t))
for i in range(n):
    a,b=PI*i/n,PI*(i+1)/n
    for (k1,d1,k2,d2,m) in ((0,.0,.03,-.07,'altin'),(.03,-.07,.10,-.09,'pirinc'),(.10,-.09,.13,-.06,'altin'),(.13,-.06,.26,-.06,'petrol'),(.26,-.06,.30,-.08,'pirinc'),(.30,-.08,.32,.0,'pirinc')):
        p,q,p2,q2=pt(a,k1),pt(b,k1),pt(a,k2),pt(b,k2); A.yuz(m,[(p[0],yb+d1,p[1]),(p2[0],yb+d2,p2[1]),(q2[0],yb+d2,q2[1]),(q[0],yb+d1,q[1])])
    p,q=pt(a,.32),pt(b,.32); A.yuz('petrol',[(p[0],yb+.02,p[1]),(p[0],yb+.02,H),(q[0],yb+.02,H),(q[0],yb+.02,q[1])])
for i in range(15): t=PI*(i+.5)/15; p=pt(t,.195); A.kure('isik_ampul',p[0],yb-.085,p[1],.024,8,5)
# kemerin tepesinde güve kanatları
A.torna('altin',0,yb-.10,zc+ry+.21,[(.0,.05),(.06,.045),(.10,.02),(.11,0)],20,'-y')
for s in (-1,1):
    for k in range(6): a=.10+k*.22; R=.52-.05*k; A.boru('altin',[(s*.10*math.cos(a),yb-.10,zc+ry+.21+.10*math.sin(a)),(s*R*.6*math.cos(a),yb-.13,zc+ry+.21+R*.6*math.sin(a)),(s*R*math.cos(a*.8),yb-.09,zc+ry+.21+R*math.sin(a*.8)*.8)],[.020,.016,.006],6)
# PERDELER: iki yanda toplanmış bordo; üstte saçaklı kısa perde
def perde(x0,x1,z0,z1,y,kiv,gen,daralt=None):
    N=int(kiv*8); M=14; v=[]; f=[]
    for j in range(M+1):
        z=z1+(z0-z1)*j/M; k=daralt(j/M) if daralt else (0,1)
        for i in range(N+1): u=i/N; q=x0+(x1-x0)*(k[0]+(k[1]-k[0])*u); v.append((q,y-gen*(.55+.45*j/M)*math.cos(u*kiv*2*PI)*1.0,z))
    for j in range(M):
        for i in range(N): a=j*(N+1)+i; f.append((a,a+N+1,a+N+2,a+1))
    A.ekle('bordo',v,f,smooth=True)
for s in (-1,1):
    d=lambda t: (0,1-.52*math.sin(min(1,t/.62)*PI/2)**2+(.30*max(0,(t-.62)/.38)**.7)); perde(s*(w+.03),s*.46,SZ+.02,zc+ry*.80,.30,9,.040,d)
    zb=SZ+.02+(zc+ry*.80-SZ)*.38; A.torna('altin',s*(w-.18),.30,zb-.03,[(.205,0),(.225,.03),(.205,.06)],18); [A.boru('altin',[(s*(w-.36),.20,zb-.02),(s*(w-.36)+q*.012,.19,zb-.20)],[.010,.018],6) for q in (-1,0,1)]
perde(-w-.02,w+.02,zc+.10,zc+ry+.05,.16,13,.035); 
for i in range(53): x=-w+.02+i*(2*w-.04)/52; A.boru('altin',[(x,.16-.035*math.cos((x+w+.02)/(2*w+.04)*13*2*PI),zc+.105),(x,.16-.035*math.cos((x+w+.02)/(2*w+.04)*13*2*PI),zc+.045)],.011,4)
# DEKOR: gece göğü (resmi oyun koyar), yelpaze dalgalar, ahşap şehir silueti, ay
A.yuz('koyupetrol',[(-1.55,2.3,SZ),(-1.55,.3,SZ),(-1.55,.3,H),(-1.55,2.3,H)]); A.yuz('koyupetrol',[(1.55,2.3,SZ),(1.55,.3,SZ),(1.55,.3,H),(1.55,2.3,H)]); A.yuz('lacivert',[(-1.55,2.3,SZ),(1.55,2.3,SZ),(1.55,2.3,H),(-1.55,2.3,H)])
A.torna('krem',.52,2.24,2.25,[(.0001,.01),(.21,.01)][::-1],32,'-y'); A.boru('altin',[(.52,2.26,2.46),(.52,2.26,3.2)],.006,5)
for k in range(9): x,z=[(-1.0,2.7),(-.7,2.35),(-.35,2.75),(-.1,2.45),(.1,2.85),(.95,2.7),(1.15,2.3),(-1.2,2.25),(.85,2.05)][k]; A.boru('altin',[(x,2.25,z),(x,2.25,3.2)],.004,4); [A.boru('altin',[(x,2.24,z),(x+.05*math.cos(a),2.24,z+.05*math.sin(a))],[.013,.003],5) for a in np.linspace(0,2*PI,6)[:-1]]
sil=[(-1.55,.0),(-1.55,.52),(-1.3,.52),(-1.3,.70),(-1.1,.70),(-1.02,.80),(-.94,.70),(-.80,.70),(-.80,.46),(-.62,.46)]+[(-.62+.24*(1-math.cos(a))*1.0,.46+.26*math.sin(a)) for a in np.linspace(0,PI,11)]+[(-.14,.46),(-.02,.46),(-.02,.98),(.0,1.14),(.02,.98),(.02,.46),(.24,.46),(.24,.62),(.50,.62),(.50,.86),(.60,1.02),(.70,.86),(.70,.50),(1.0,.50),(1.0,.72),(1.25,.72),(1.25,.44),(1.55,.44),(1.55,0)]
A.yuz('petrol',[(x,2.05,SZ+.02+z*1.05) for x,z in sil]); 
for k in range(26): x=r.uniform(-1.45,1.45); z=r.uniform(.14,.42); A.kutu('isik_pencere',x,2.045,SZ+z,.028,.006,.04)
for row,(y,z,rr,m) in enumerate([(1.72,.30,.21,'lacivert'),(1.44,.20,.21,'petrol'),(1.16,.10,.21,'lacivert')]):
    for k in range(9):
        x=(k-4+.5*(row%2))*.36; c=[(x+rr*math.cos(a),y,SZ+z-.1+rr*math.sin(a)) for a in np.linspace(0,PI,15)]; A.yuz(m,[(x-rr,y,SZ-.0)]+c[::-1]+[(x+rr,y,SZ-.0)])
        for q in (1,.62,.28): A.boru('altin' if q==1 else 'fildisi',[(x+rr*q*math.cos(a),y-.008,SZ+z-.1+rr*q*math.sin(a)) for a in np.linspace(0,PI,11)],.008 if q==1 else .005,4)
# ön sıralar: kadife koltuk sırtları (ekranın altı)
for k in range(3):
    with A.it((k-1)*.92,-1.75,0): A.kutu('nar',0,0,.0,.78,.16,.92,.07); A.kutu('ahsap',0,.0,.0,.84,.13,.60,.02); A.kure('pirinc',0,.0,.97,.03,10,6)
isk={'isik_ayak':((1,.7,.36),15),'isik_ampul':((1,.72,.36),9),'isik_pencere':((1,.72,.34),5)}; l=nesneler(A,isk)
for k in range(6): lamba('ayak',(k-2.5)*.44,.02,SZ+.10,7,(1,.66,.34),.04)
lamba('tepe',0,-.75,3.05,58,(1,.80,.54),.15); lamba('sahne',0,.75,3.0,46,(1,.74,.46),.15); lamba('mavi',0,1.95,2.9,24,(.35,.58,1),.3); lamba('mavi2',0,1.98,1.05,8,(.25,.6,.8),.2); lamba('dolgu',0,-2.3,2.5,9,(1,.75,.5),.5)
if HIZ: bak('on-tiyatro',(0,-1.75,1.95),(0,.55,1.42),fov=48); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-1.75,1.95),(0,-2.1,1.75),(0,-1.2,1.6),(0,-.6,2.2),(-.6,-1.6,1.9),(.6,-1.6,1.9),(0,-1.0,1.3),(0,.4,1.7)]; ac(b); pisir('tiyatro',b,1024,40,3); cevre('tiyatro',0,-.4,1.5); aktar('tiyatro',l)
