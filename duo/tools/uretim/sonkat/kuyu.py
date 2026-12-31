import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
# Işık kuyusu: otelin ortasındaki derin avlu. İki cam köprü (x=±.98) kapıdan kapıya uzanır; aşağıda aydınlık katlar ve çamaşır sepetleri. three z = -Y
HIZ='hizli' in sys.argv; sifirla(); A=Ag(); W,Y0,Y1,H,T=3.15,-1.35,10.9,5.44,-13.2; KAT=2.72; rs=np.random.default_rng(5)
PIT,Z0,SN,LX,LW=.98,.62,7,.98,.75
def kemer(A,w,h,r,isik,d=.32,n=7): # yerel: duvar düzlemi x=0, içeri -x (oda dışı); y en, z yukarı. w: göz genişliği, boşluk yarıçapı r
    zk=h-r-.34; q=[(-r,.0),(-r,zk)]+[(-r*math.cos(PI*i/n),zk+r*math.sin(PI*i/n)) for i in range(1,n)]+[(r,zk),(r,.0)]
    dis=[(-w/2,0),(-w/2,zk)]+[(-w/2 if i<n/2-1 else w/2 if i>n/2+1 else -w/2+w*(i-(n/2-1))/2,zk+(h-zk)*(min(1,i/(n/2-1)) if i<n/2 else min(1,(n-i)/(n/2-1)))) for i in range(1,n)]+[(w/2,zk),(w/2,0)]
    for i in range(len(q)-1): a,b,c,e=q[i],q[i+1],dis[i+1],dis[i]; A.yuz('kagit',[(0,*a),(0,*e),(0,*c),(0,*b)]); A.yuz('fildisi',[(0,*a),(0,*b),(-d,*b),(-d,*a)])
    for i in range(len(q)-1): # pirinç silme
        a,b=q[i],q[i+1]; k=1+.055/r; f=lambda p: (p[0]*k,(p[1]-zk)*k+zk if p[1]>zk else p[1]); A.yuz('pirinc',[(.012,*a),(.012,*f(a)),(.012,*f(b)),(.012,*b)])
    A.yuz(isik,[(-d,*p) for p in q])
    if isik.startswith('isik'): # doğrama
        for y in (-r*.36,r*.36): A.kutu('kara',-d+.02,y,0,.02,.022,zk+r*.86)
        for z in (zk*.5,zk): A.kutu('kara',-d+.02,0,z,.02,2*r,.022)
        A.yuz('kadife',[(-d+.05,-r,0),(-d+.05,-r*.62,0),(-d+.05,-r*.78,zk),(-d+.05,-r,zk+r*.3)]); A.yuz('kadife',[(-d+.05,r,0),(-d+.05,r,zk+r*.3),(-d+.05,r*.78,zk),(-d+.05,r*.62,0)])
def korkuluk(A,L,n): # yerel: y boyunca L, x=.34 önde
    A.kutu('fildisi',.17,L/2,-.12,.36,L,.12); A.profil('fildisi',(.352,L,0),(.352,0,0),[(0,-.12),(.03,-.10),(.045,-.05),(.03,0)][::1]); A.boru('pirinc',[(.30,0,.52),(.30,L,.52)],.022,6); A.boru('pirinc',[(.30,0,.09),(.30,L,.09)],.011,4)
    for i in range(n): y=(i+.5)*L/n; A.boru('eskipirinc',[(.30,y,.0),(.30,y,.52)],.0095,4,False)
def cephe(A,L,n,z0,z1,ort=None):
    k=0; z=z0
    while z<z1-.1:
        for i in range(n):
            w=L/n
            if ort is not None and i in ort and abs(z)<.01: continue
            with A.it(0,(i+.5)*w,z): kemer(A,w,KAT,w*.33,'isik_pencere' if rs.random()<(.74 if z<-.1 else .5) else 'gece')
        for i in range(n+1):
            if ort is not None and i==2 and abs(z)<.01: continue
            A.torna('fildisi',.02,i*L/n,z,[(.10,0),(.10,.10),(.07,.14),(.062,KAT-.5),(.09,KAT-.42),(.10,KAT-.34),(.10,KAT-.12)],8,smooth=True)
        with A.it(0,0,z): korkuluk(A,L,n*4) if not (ort is not None and abs(z)<.01) else None
        z+=KAT; k+=1
zs=-KAT*5; zu=KAT*2
with A.it(-W,Y0,0,0): cephe(A,Y1-Y0,8,zs,zu)
with A.it(W,Y1,0,PI): cephe(A,Y1-Y0,8,zs,zu)
with A.it(W,Y1,0,PI/2):  # uzak cephe: yerel +x odaya (-Y), y: W→-W
    pass
with A.it(-W,Y1,0,-PI/2): # yerel +x → -Y, yerel y → +X
    cephe(A,2*W,4,zs,zu,(1,2))
    # büyük kapı
    c=W; A.yuz('kagit',[(0,W/2,0),(0,c-.98,0),(0,c-.98,KAT),(0,W/2,KAT)]); A.yuz('kagit',[(0,c+.98,0),(0,3*W/2,0),(0,3*W/2,KAT),(0,c+.98,KAT)]); A.yuz('ahsap',[(0,c-.98,2.2),(0,c+.98,2.2),(0,c+.98,KAT),(0,c-.98,KAT)])
    for s in (-1,1):
        A.kutu('ahsap',.06,c+s*.92,0,.18,.2,2.36,.02); A.kutu('koyupetrol',.0,c+s*.41,0,.06,.8,2.2,.01); A.kutu('pirinc',.045,c+s*.09,.9,.022,.035,.5,.008)
        for k in range(5): A.kutu('pirinc',.035,c+s*(.2+.13*k),.22,.012,.014,1.1+.16*k,.002)
        aplik(A,.02,c+s*1.28,1.62,0)
    A.kutu('ahsap',.07,c,2.2,.22,2.2,.22,.02); A.kutu('pirinc',.19,c,2.25,.012,1.2,.12,.004)
    # güve gülü: kapı üstünde yarım daire vitray
    n=24
    for (r0,r1,m) in ((.0,.30,'isik_kor'),(.32,.62,'isik_pencere'),(.64,.95,'isik_vitray')):
        v=[(.05,c+r*math.cos(PI*i/n),2.62+r*math.sin(PI*i/n)) for i in range(n+1) for r in (r0,r1)]; A.ekle(m,v,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)])
    for i in range(9): a=PI*i/8; A.boru('pirinc',[(.06,c+.05*math.cos(a),2.62+.05*math.sin(a)),(.06,c+.98*math.cos(a),2.62+.98*math.sin(a))],.016,5)
    for r in (.31,.63,.97): A.boru('pirinc',[(.06,c+r*math.cos(PI*i/n),2.62+r*math.sin(PI*i/n)) for i in range(n+1)],.02,5)
# çatı: demir kaburgalı cam tonoz ve son korniş
for (a,b) in (((-W,Y1),(-W,Y0)),((W,Y0),(W,Y1)),((W,Y1),(-W,Y1))): A.profil('fildisi',(*a,H+.12),(*b,H+.12),KORNIS); A.yuz('kagit',[(*a,H-.02),(*b,H-.02),(*b,H+.12),(*a,H+.12)])
tn=[(-W*math.cos(PI*i/10),H+.12+1.7*math.sin(PI*i/10)) for i in range(11)]
for y in np.linspace(Y0,Y1,9): A.boru('kursun',[(x,y,z) for x,z in tn],.045,5,False)
for x,z in tn[1:-1:2]: A.boru('kursun',[(x,Y0,z),(x,Y1,z)],.022,4,False)
A.ekle('gece',[(x*1.02,y,z+.05) for y in (Y0,Y1) for x,z in tn],[(i,11+i,12+i,i+1) for i in range(10)]); A.yuz('gece',[(x,Y1,z) for x,z in tn])
# dip: karo zemin, dev çamaşır sepetleri
A.yuz('fayans',[(-W,Y0,T),(W,Y0,T),(W,Y1,T),(-W,Y1,T)])
for x,y,r in ((-1.0,2.2,1.05),(1.05,3.6,1.1),(-.9,5.6,1.15),(1.1,7.4,1.05),(-1.2,8.8,.9),(1.3,.9,.9)):
    A.torna('ceviz',x,y,T,[(r*.82,0),(r,.95),(r*1.04,1.0),(r*.96,1.0),(r*.9,.8)],14); A.torna('beyaz',x,y,T+.8,[(r*.95,0),(r*.85,.32),(r*.5,.52),(.01,.56)],10)
# köprüler: kenar kirişleri, basamak araları, korkuluk ipleri, askı zincirleri
yb=Z0-PIT/2; ys=Z0+(SN-.5)*PIT # sıra kenarları
for s in (-1,1):
    cx=s*LX
    for t in (-1,1):
        A.kutu('pirinc',cx+t*(LW+.02),(yb+ys)/2,-.13,.055,ys-yb,.14,.01)
        A.kutu('pirinc',cx+t*(LW+.02),ys+1.18+PIT/2,-.13,.055,PIT,.14,.01)
    for i in range(SN+1): A.kutu('pirinc',cx,yb+i*PIT,-.10,2*LW,.05,.10,.008)
    for i in range(2): A.kutu('pirinc',cx,ys+1.18+i*PIT,-.10,2*LW,.05,.10,.008)
    for i in range(0,SN+1): # dış korkuluk
        y=yb+i*PIT; x=cx+s*(LW+.02); A.boru('eskipirinc',[(x,y,-.05),(x,y,.50)],.014,6); A.kure('pirinc',x,y,.52,.026,8,5)
        if i<SN: A.boru('nar',[(x,y+PIT*u,.47-.10*math.sin(PI*u)) for u in np.linspace(0,1,7)],.013,5,False)
        if i%2==0: A.boru('celik',[(x,y,.0),(x+s*.25,y,H+2)],.008,4,False)
# sahanlıklar
def sahan(y0,y1,m='ahsap'):
    A.kutu(m,0,(y0+y1)/2,-.16,2*(LX+LW)+.16,y1-y0,.155,.01); A.yuz('hali',[(-LX-LW+.1,y0+.05,.003),(LX+LW-.1,y0+.05,.003),(LX+LW-.1,y1-.05,.003),(-LX-LW+.1,y1-.05,.003)],[(0,y0/1.6),(1,y0/1.6),(1,y1/1.6),(0,y1/1.6)])
    for a in (y0,y1): A.kutu('pirinc',0,a,-.17,2*(LX+LW)+.18,.03,.175,.006)
sahan(Y0,yb-.03); sahan(ys+.03,ys+1.15); sahan(ys+1.18+PIT+.03,Y1)
for y in (ys+.6,): 
    for s in (-1,1): A.torna('pirinc',s*(LX+LW-.12),y,0,[(.11,0),(.11,.02),(.02,.05),(.016,.9),(.03,.93),(0,.95)],12); A.kure('isik_ayak',s*(LX+LW-.12),y,1.0,.075,12,8)
l=nesneler(A,{'isik_pencere':((1,.55,.22),2.6),'isik_vitray':((.25,.9,.8),3),'isik_kor':((1,.42,.16),5),'isik_abajur':((1,.58,.24),7),'isik_ayak':((1,.7,.4),14)})
for z in (-11.6,): lamba('dip',0,4.5,z,340,(1,.74,.44),.8)
for y in (.4,3.2,6.0): lamba('ust',0,y,4.6,120,(1,.80,.56),.35)
for s in (-1,1): lamba('ay',s*(LX+LW-.12),ys+.6,1.1,16,(1,.7,.4),.07); lamba('ap',s*1.28,Y1-.2,1.8,18,(1,.58,.26),.06)
lamba('kapi',0,Y1-1.1,2.9,26,(1,.72,.42),.2)
G=[(0,-3.4+1.2,2.7),(0,1,2.7),(0,4,2.7),(0,7,2.4),(0,3,-2),(0,6,-5),(0,2,-8),(-1.5,5,0),(1.5,5,0),(0,9.6,1.4)]
if HIZ: bak('on-kuyu',(0,-3.15,2.62),(0,3.1,-.35),fov=44,ornek=24); sys.exit()
b=[o for o in l if 'isik' not in o.name]; import kit; kit.GOZ[:]=G; ac(b,pay=.0022); pisir('kuyu',b,1024,56,3.5); cevre('kuyu',0,2.6,1.0); aktar('kuyu',l)
