import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
HIZ='hizli' in sys.argv
def kapi(A,x,y,yon,w=.86,h=2.02): # oda kapısı; yon: içeri bakan normalin açısı. yerel X içeri, Y en
    with A.it(x,y,0,yon):
        A.kutu('ahsap',.03,-w/2-.07,0,.10,.13,h+.12,.012); A.kutu('ahsap',.03,w/2+.07,0,.10,.13,h+.12,.012); A.kutu('ahsap',.035,0,h,.12,w+.3,.16,.014); A.kutu('pirinc',.10,0,h+.055,.012,.26,.075,.004)
        A.kutu('ahsap',.005,0,0,.03,w,h)
        for z0,z1 in [(.18,.86),(1.0,1.82)]:
            for s in (-1,1):
                c=s*w*.235; a=w*.17; q=[(c-a,z0),(c+a,z0),(c+a,z1),(c-a,z1)]; i=.05; r=[(c-a+i,z0+i),(c+a-i,z0+i),(c+a-i,z1-i),(c-a+i,z1-i)]
                for j in range(4): J=(j+1)%4; A.yuz('ahsap',[(.021,q[j][0],q[j][1]),(.021,q[J][0],q[J][1]),(.004,r[J][0],r[J][1]),(.004,r[j][0],r[j][1])])
                A.yuz('ahsap',[(.0225 if 0 else .0212,u,v) for u,v in []] or [(.0215,r[0][0]+.03,r[0][1]+.03),(.0215,r[1][0]-.03,r[1][1]+.03),(.0215,r[2][0]-.03,r[2][1]-.03),(.0215,r[3][0]+.03,r[3][1]-.03)])
        A.kutu('pirinc',.026,w*.40,.86,.012,.055,.24,.004); A.torna('pirinc',.03,w*.40,.98,[(0,.075),(.022,.07),(.03,.055),(.02,.035),(.01,.03),(.012,0)],14,'x')
sifirla(); K=Ag(); B=Ag() # K kabin, B koridor
G,D,Hk=1.15,2.35,2.72; PO=.62 # kabin yarı eni, derinlik, boy; kapı boşluğunun yarı eni
# kabin
K.yuz('ahsap',[(-G,-D,0),(G,-D,0),(G,0,0),(-G,0,0)][::1]); 
for x0,x1,y0,y1 in [(-G,G,-D,0)]: K.yuz('dama',[(x0,y0,.004),(x1,y0,.004),(x1,y1,.004),(x0,y1,.004)],[(x0/1.0,y0/1.0),(x1/1.0,y0/1.0),(x1/1.0,y1/1.0),(x0/1.0,y1/1.0)])
duvar(K,(-G,0),(-G,-D),Hk,1.0,'kadife','ahsap',.5); duvar(K,(G,-D),(G,0),Hk,1.0,'kadife','ahsap',.5); duvar(K,(-G,-D),(G,-D),Hk,1.0,'kadife','ahsap',.5); K.yuz('tavan',[(-G,0,Hk),(G,0,Hk),(G,-D,Hk),(-G,-D,Hk)])
K.boru('pirinc',[(-G+.07,-.35,1.12),(-G+.07,-D+.1,1.12)],.018); K.boru('pirinc',[(G-.07,-.35,1.12),(G-.07,-D+.1,1.12)],.018)
# ön duvar: kapı boşluğu + kemer + gösterge
ko=2.0
for s in (-1,1):
    x0,x1=sorted((s*PO,s*G)); K.yuz('ahsap',[(x0,0,0),(x0,0,Hk),(x1,0,Hk),(x1,0,0)] if 1 else 0); K.kutu('pirinc',s*(PO+.02),-.03,0,.05,.09,ko+.03,.012); K.kutu('ahsap',s*(PO+.17),-.03,.1,.17,.05,1.72,.014); K.kutu('petrol',s*(PO+.17),-.052,.16,.11,.02,1.6,.004)
    for i in range(5): K.kutu('pirinc',s*(PO+.17)+(i-2)*.021,-.066,1.86-.02*abs(i-2),.008,.016,.12+.03*(2-abs(i-2)),.002)
K.yuz('ahsap',[(-PO,0,ko),(-PO,0,Hk),(PO,0,Hk),(PO,0,ko)]); K.kutu('pirinc',0,-.03,ko,2*PO+.1,.09,.045,.01)
gz=ko+.10; # yarım daire kat göstergesi
K.torna('pirinc',0,-.0,gz,[(.335,-.0),(.335,.05),(.30,.062),(.285,.05),(.285,.03)],40,'-y' if 0 else 'y',PI,2*PI) if 0 else None
def yarim(A,mat,r0,r1,y,z,n=36): v=[(r*math.cos(PI*i/n),y,z+r*math.sin(PI*i/n)) for i in range(n+1) for r in (r0,r1)]; A.ekle(mat,v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)])
yarim(K,'pirinc',.0,.36,-.028,gz); yarim(K,'krem',.10,.325,-.034,gz); yarim(K,'pirinc',.09,.105,-.037,gz)
for i in range(37): a=PI*i/36; K.torna('pirinc',.345*math.cos(a),-.03,gz+.345*math.sin(a),[(.0,.018),(.012,.012),(.014,0)],6,'-y') if i%2==0 else None
for i in range(7): a=PI*(.08+.84*i/6); K.boru('kara',[(.30*math.cos(a),-.036,gz+.30*math.sin(a)),(.322*math.cos(a),-.036,gz+.322*math.sin(a))],.004,5)
K.kutu('pirinc',0,-.03,gz-.045,.78,.05,.05,.012); K.torna('pirinc',0,-.04,gz,[(0,.03),(.03,.024),(.04,0)],16,'-y')
# kol paneli (sağ sütun) ve tavan lambası
K.kutu('pirinc',PO+.17,-.075,.92,.13,.035,.40,.012); K.kutu('kara',PO+.17,-.097,.96,.022,.012,.32,.003)
K.torna('pirinc',0,-1.1,Hk-.075,[(.30,0.02),(.33,.03),(.34,.075)],28); K.torna('isik_kabin',0,-1.1,Hk-.13,[(.001,0),(.14,.008),(.25,.035),(.30,.09)],28)
# koridor
W,L,H,y0=1.55,12.4,3.05,.22
B.yuz('dama',[(-W,y0,0),(W,y0,0),(W,L,0),(-W,L,0)],[(-W/1.6,y0/1.6),(W/1.6,y0/1.6),(W/1.6,L/1.6),(-W/1.6,L/1.6)]); B.yuz('tavan',[(-W,L,H),(W,L,H),(W,y0,H),(-W,y0,H)])
h=.86; n=8; ys=np.linspace(y0+.12,L-1.25,n+1)
B.ekle('hali',[(s*h,y,.014) for y in ys for s in (-1,1)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)],[(u,y/1.9) for y in ys for u in (0,1)])
duvar(B,(-W,L),(-W,y0),H); duvar(B,(W,y0),(W,L),H); duvar(B,(W,L),(-W,L),H,pano=.5)
B.yuz('koyupetrol',[(-W,y0,0),(-W,y0,H),(-PO,y0,H),(-PO,y0,0)]); B.yuz('koyupetrol',[(PO,y0,0),(PO,y0,H),(W,y0,H),(W,y0,0)]); B.yuz('koyupetrol',[(-PO,y0,2.05),(-PO,y0,H),(PO,y0,H),(PO,y0,2.05)])
for z,u in ((0,1),(2.05,-1)): B.yuz('kursun',[(-PO,0,z),(PO,0,z),(PO,y0,z),(-PO,y0,z)][::u])
for s in (-1,1): B.yuz('kursun',[(s*PO,0,0),(s*PO,0,2.05),(s*PO,y0,2.05),(s*PO,y0,0)][::s])
for i,y in enumerate((2.1,5.3,8.5)): kapi(B,-W+.002,y,0); kapi(B,W-.002,y+.0,PI)
for y in (3.7,6.9,10.1): aplik(B,-W,y,1.72,0); aplik(B,W,y,1.72,PI)
aplik(B,-W,.75,1.72,0); aplik(B,W,.75,1.72,PI)
# son kapı: çift kanat, kemerli taç; önünde iki lamba
with B.it(0,L,0,-PI/2): # yerel X içeri(-Y dünya)
    B.kutu('ahsap',.05,-.86,0,.16,.2,2.3,.02); B.kutu('ahsap',.05,.86,0,.16,.2,2.3,.02); B.kutu('ahsap',.06,0,2.22,.2,2.05,.2,.02); B.kutu('pirinc',.17,0,2.25,.014,1.1,.14,.005)
    for s in (-1,1):
        B.kutu('koyupetrol',.0,s*.378,0,.05,.74,2.22,.01); B.kutu('pirinc',.036,s*.075,.95,.02,.03,.42,.008)
        for k in range(5): B.kutu('pirinc',.03,s*(.18+.12*k),.2,.012,.012,1.1+.16*k,.002)
        B.kutu('pirinc',.03,s*.378,.1,.014,.66,.05,.003)
        B.torna('pirinc',.03,s*.378 if 0 else s*.36,2.02,[(.0,.03),(.05,.02),(.06,0)],16,'x')
for s in (-1,1): aplik(B,s*1.22,L,1.8,-PI/2)
# eşyalar: konsol + telefon, bavullar, ayakkabılar, tepsi, saksı
with B.it(W-.2,3.72,0,0):
    B.kutu('ahsap',0,0,.74,.36,.9,.045,.012); [B.boru('ahsap',[(a*.13,b*.38,.74),(a*.10,b*.36,.3),(a*.14,b*.40,0)],[.028,.018,.014],8) for a in (-1,1) for b in (-1,1)]; B.kutu('ahsap',0,0,.60,.3,.8,.14,.01); B.torna('pirinc',-.155,0,.67,[(0,.02),(.018,.014),(.02,0)],10,'x')
    B.torna('fildisi',0,.22,.785,[(.0,0),(.07,0),(.05,.03),(.095,.13),(.10,.19),(.055,.27),(.04,.30),(.06,.34),(.052,.34),(.03,.3)],20)
    B.kutu('kara',0,-.17,.785,.17,.17,.07,.03); B.torna('kara',0,-.17,.85,[(.075,0),(.05,.05),(.02,.07)],16); B.boru('kara',[(0,-.28,.95),(0,-.24,.985),(0,-.17,.995),(0,-.10,.985),(0,-.06,.95)],[.03,.022,.016,.022,.03],10)
def bavul(A,x,y,a,w,h,d,mat):
    with A.it(x,y,0,a): A.kutu(mat,0,0,.02,d,w,h,.03); [A.kutu('eskipirinc',0,q*w*.32,.012,d+.012,.045,h+.016,.006) for q in (-1,1)]; A.boru('eskipirinc',[(0,-.07,h+.02),(0,-.06,h+.07),(0,.06,h+.07),(0,.07,h+.02)],.012,8)
bavul(B,-W+.2,3.55,.0,.62,.46,.2,'nar'); bavul(B,-W+.19,3.6,.12,.0+.44,.3,.16,'eskipirinc') if 0 else None; 
with B.it(-W+.2,3.55,.49,.1): B.kutu('eskipirinc',0,0,0,.19,.46,.3,.025); B.kutu('ceviz',0,.13,-.004,.2,.04,.308,.004); B.kutu('ceviz',0,-.13,-.004,.2,.04,.308,.004)
for s in (-1,1): # kapı önünde ayakkabılar
    with B.it(W-.28,5.05+s*.07,0,PI): B.kutu('kara',.0,0,0,.24,.082,.05,.02); B.kutu('kara',-.06,0,.04,.12,.078,.07,.025)
with B.it(-W+.32,8.0,0,0): B.torna('celik',0,0,.0,[(0,.012),(.18,.012),(.20,.03),(.205,.03)],24); B.torna('beyaz',-.05,.05,.02,[(.0,0),(.05,0),(.075,.012)],16); B.torna('celik',.05,-.04,.02,[(.085,0),(.083,.03),(.05,.075),(.012,.09),(.012,.11),(0,.115)],18)
kl=nesneler(K,{'isik_kabin':((1,.80,.52),5),'isik_abajur':((1,.58,.24),7)},'k_'); bl=nesneler(B,{'isik_abajur':((1,.58,.24),7)},'b_')
lamba('kabin',0,-1.1,Hk-.2,26,(1,.78,.5),.16); lamba('kf',0,-.5,2.55,4,(1,.8,.5),.05)
for y in (3.7,6.9,10.1): lamba('a',-W+.16,y,1.9,24,(1,.56,.24),.06); lamba('a',W-.16,y,1.9,24,(1,.56,.24),.06)
for s in (-1,1): lamba('a',s*(W-.16),.75,1.9,15,(1,.56,.24),.06); lamba('a',s*1.22,L-.18,2.0,30,(1,.62,.28),.06)
if HIZ: bak('on-kabin',(0,-2.15,1.42),(0,0,1.36),fov=40); bak('on-koridor',(0,.1,1.5),(0,9,1.25),fov=46); sys.exit()
sabit=[o for o in kl+bl if 'isik' not in o.name]
# iki ayrı ışık haritası: kabin (lambasıyla) ve koridor
k2=[o for o in kl if 'isik' not in o.name]; b2=[o for o in bl if 'isik' not in o.name]; import kit; kit.GOZ[:]=[(0,-2.15,1.42),(0,-1.2,1.6),(-.6,-1.4,1.7),(.6,-1.4,1.7),(0,-.7,1.2)]; ac(k2); kit.GOZ[:]=[(0,.1,1.5),(0,1.5,1.5),(0,4,1.5),(0,7,1.5),(0,9.5,1.5),(-.7,3,1.6),(.7,3,1.6),(-.7,8,1.6),(.7,8,1.6)]; ac(b2); pisir('asansor',k2,768,40,3,'-k'); 'yalnizk' in sys.argv or (pisir('asansor',b2,1024,44,3,'-b'),cevre('koridor',0,5,1.3)); cevre('kabin',0,-1.2,1.3); aktar('asansor',kl+bl)
