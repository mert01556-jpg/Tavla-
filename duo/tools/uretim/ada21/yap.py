# Rüya Adamız: adanın bütünü. Yerleştirir, ışığı pişirir, dokuları boyar, yürüme ızgarasını çıkarır; ham çıktıyı paketle.mjs sıkıştırır.
# Kullanım: python yap.py <çalışma klasörü> [--hizli]
import sys, json, math, time, os; OUT=sys.argv[1]; HIZLI='--hizli' in sys.argv; os.makedirs(OUT,exist_ok=True); T0=time.time()
from arazi import *; import arazi
import model as M; from model import G,kaya,rot,hx,nrm,A,pi,cos,sin,STONE,MOSS,GRASS,COBBLE,WALL,WOOD,PLANK,TAS,TASK,KOYU,ORTA,ACIK,fbm,noise3
from isin import Sahne
def log(*a): print(f'[{time.time()-T0:5.1f}]',*a,flush=True)
GUNES=[(.80,.38,.42),(.28,.86,.42),(-.80,.315,.50),(-.90,.185,.38)]     # sabah, öğle, altın akşam, gün batımı (güneşe doğru)
def orn(A_,x,z):
    x=np.asarray(x,float); z=np.asarray(z,float); u=np.clip((x-X0)/R,0,NX-1.001); v=np.clip((z-Z0)/R,0,NZ-1.001); i=u.astype(int); j=v.astype(int); a=u-i; b=v-j; return A_[j,i]*(1-a)*(1-b)+A_[j,i+1]*a*(1-b)+A_[j+1,i]*(1-a)*b+A_[j+1,i+1]*a*b
# mağaranın damı için oyuk açılmadan önceki yükseklik
magda=(XX>MAG[0]-.6)&(XX<MAG[2]+.6)&(ZZ>MAG[1]-.6)&(ZZ<MAG[3]+.9); Hust=np.where(dK2<1.6,np.where(dK2<0,USU-.55,lerp(USU+.14,YH,ss(.1,1.6,dK2))),YH)+gur(3,3,41)*.05
yer=lambda x,z: float(orn(H,x,z))
# ───────── parça toplama ─────────
KAT=[];YAP=[];ISIK=[];ENG=[];YUZ=[]; OTUR=[]; HAR={}; g0=np.random.default_rng(11)
def ekle(g,x,z,r=0,y=None,k=1.,eng=(),dy=0,ton=0,egim=None,golge=True,nok=None):
    """g: kit.G. eng: ('c',x,z,yarıçap) | ('k',x,z,en,boy,açı) yerel engeller"""
    y=yer(x,z)+dy if y is None else y; Rm=rot(0,r,0); 
    if egim is not None: Rm=rot(egim[0],0,egim[1])@Rm
    for dst,p in zip((KAT,YAP),g.ham()):
        if p is None: continue
        q=dict(p); q['V']=(Rm@(p['V'].T*k)).T+[x,y,z]; q['N']=(Rm@p['N'].T).T; q['golge']=golge
        if ton: c=1+ton*(g0.random()*2-1); q['C']=np.clip(p['C']*c*(1+ton*.35*(g0.random(3)*2-1)),0,1)
        dst.append(q)
    ca,sa=math.cos(math.radians(r)),math.sin(math.radians(r)); D=lambda a,b:(x+(a*ca+b*sa)*k,z+(-a*sa+b*ca)*k)
    for l in g.lights: X_=D(l[0],l[2]); ISIK.append([round(X_[0],2),round(y+l[1]*k,2),round(X_[1],2),l[3],l[4],l[5]])
    for s in g.seats: X_=D(s[0],s[2]); OTUR.append([round(X_[0],3),round(y+s[1]*k,3),round(X_[1],3),round((s[3]+math.radians(r))%(2*pi),3),round(s[4]*k,3),nok or ''])
    for e in eng:
        X_=D(e[1],e[2]); ENG.append(('c',*X_,e[3]*k) if e[0]=='c' else ('k',*X_,e[3]*k,e[4]*k,math.radians(r+(e[5] if len(e)>5 else 0))))
def cit(P,kapi_=(),h=.95,ad=2.0,col=ORTA,stil='tahta',kapali=False):
    """çoklu çizgi boyunca çit; engel olarak ince duvar. kapi_: (x,z,yarıçap) açıklıklar"""
    g=G(); P=[tuple(p) for p in P]+([tuple(P[0])] if kapali else [])
    for a,b in zip(P[:-1],P[1:]):
        L=math.dist(a,b); n=max(1,round(L/ad)); Q=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
        for i in range(n):
            p,q=Q[i],Q[i+1]; m=((p[0]+q[0])/2,(p[1]+q[1])/2)
            if any(math.hypot(m[0]-k[0],m[1]-k[1])<k[2] for k in kapi_): continue
            yp,yq=yer(*p),yer(*q); j=g0.uniform(-.03,.03)
            if stil=='tahta':
                for hh,e in((.78,.13),(.42,.13)): g.kalas((p[0],yp+hh+j,p[1]),(q[0],yq+hh-j,q[1]),.055,e,[col,'#a3764a','#8f6440'][i%3])
            else:
                for hh in(.62,.28): g.kalas((p[0],yp+hh,p[1]),(q[0],yq+hh,q[1]),.045,.07,col)
                k=max(2,round(math.dist(p,q)/.24))
                for t in range(k): t=(t+.5)/k; X_,Z_=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t; Y_=yp+(yq-yp)*t; g.kutu((.13,.8,.035),(X_,Y_+.04,Z_),(0,math.degrees(math.atan2(-(q[1]-p[1]),q[0]-p[0])),0),col=col,lay=WOOD,sil='bt')
            ENG.append(('k',*m,math.dist(p,q)+.1,.12,math.atan2(-(q[1]-p[1]),q[0]-p[0])))
            for e in((p,yp),(q,yq)):
                if (round(e[0][0],2),round(e[0][1],2)) in cit.d: continue
                cit.d.add((round(e[0][0],2),round(e[0][1],2))); g.kutu((.14,h+.3,.14),(e[0][0],e[1]-.3,e[0][1]),(0,g0.uniform(-8,8),0),col=KOYU if stil=='tahta' else col,lay=WOOD,tap=.86)
    ekle(g,0,0,y=0)
cit.d=set()
# ───────── yapılar ─────────
ekle(M.kulube(),-12,-1.2,0,eng=[('k',0,0,5.9,4.9)],nok='ev'); HAR['kulube']=[len(KAT)-1,len(YAP)-1]   # ev modülü bunu kaldırıp kendi evrelerini koyar: ayrı ağ
ekle(M.posta(),-9.6,8.3,0,eng=[('c',0,0,.22)])
ekle(M.ahir(),-35.6,2.6,0,eng=[('k',-4.2,0,.35,6.3),('k',4.2,0,.35,6.3),('k',0,-3.1,8.6,.35),('k',-2.8,3.1,2.8,.4),('k',2.8,3.1,2.8,.4),('k',-2.9,-1.7,2.4,2.2),('k',2.9,-1.4,1.2,2.2),('k',-4.95,-.9,.6,2.6),('c',-6.5,2.4,.2),('c',-6.5,-2.3,.2),('c',-6.5,0,.2)])
g=G(); g.kutu((8.0,.1,5.9),(0,.0,0),col='#b98d58',lay=PLANK,sil='blrfk'); g.kutu((8.0,.05,2.4),(0,.03,-1.6),col='#dcb765',lay=11,us=.6,sil='blrfk'); ekle(g,-35.6,2.6,0,dy=.02)
MERA=[(-46.2,8.2),(-46.6,15.5),(-44.8,21.6),(-36,23.2),(-29,21.8),(-27.6,16),(-27.4,8.3)]; cit([(-42.2,7.2),*MERA,(-31.2,7.2)],kapi_=[(-27.5,10.8,1.45)])
ekle(M.yalak(),-40.6,17.2,18,eng=[('k',0,0,2.,.7)]); ekle(M.yalak(),-31.8,18.6,-28,eng=[('k',0,0,2.,.7)])
ekle(M.balyalar(),-43.6,10.6,72,eng=[('k',.6,0,2.4,.8)]); ekle(M.rulo(),-47.6,24.2,20,eng=[('c',0,0,.75)]); ekle(M.rulo(),-45.6,25.6,75,eng=[('c',0,0,.75)]); ekle(M.balyalar(),-26,4.6,95,eng=[('k',.6,0,2.4,.8)])
ekle(M.fici(),-30.4,6.5,0,eng=[('c',0,0,.4)]); ekle(M.elarabasi(),-29.6,4.9,140,eng=[('c',0,0,.5)])
ekle(M.kuyu(),-19.9,19.2,12,eng=[('c',0,0,1.12)])
TARLA=[(-10.9,19.4,7.5,5),(.7,19.4,7.5,5),(-10.9,26.2,7.5,5),(.7,26.2,7.5,5)]       # merkez x,z, en, boy
cit([(-6.4,15.9),(-15.6,15.9),(-15.6,29.8),(5.4,29.8),(5.4,15.9),(-3.6,15.9)],h=.8)
for x,z,w,d in TARLA:
    g=G(); y=yer(x,z)
    for s in(-1,1): g.kalas((x-w/2-.08,y+.05,z+s*(d/2+.08)),(x+w/2+.08,y+.05,z+s*(d/2+.08)),.14,.17,ORTA); g.kalas((x+s*(w/2+.08),y+.05,z-d/2),(x+s*(w/2+.08),y+.05,z+d/2),.14,.17,ORTA)
    ekle(g,0,0,y=0)
ekle(M.sebzelik(),-6.1,16.6,20,eng=[('c',0,0,.4)]); ekle(M.sandik(),-3.9,16.5,-12,eng=[('c',0,0,.42)]); ekle(M.elarabasi(),6.9,16.2,-50,eng=[('c',0,0,.5)])
DEG=(10.7,-15.4); ekle(M.degirmen(),*DEG,0,y=1.95,eng=[('k',0,0,4.4,4.),('k',-3.4,0,.6,1.4),('c',1.5,2.4,.55),('c',-1.5,2.5,.6),('c',-3.1,-2.3,.4),('c',-3.1,-4.4,.4)],nok='degirmen')
CARK=(DEG[0]-2.78,1.95+1.02,DEG[1]+.0)
KOP=(13.55,1.35); kr=math.degrees(math.atan2(6.7,-3.9)); ekle(M.kopru(8.2,2.1,.62),*KOP,kr,y=2.28); UK=(-9.1,-31.35); ukr=math.degrees(math.atan2(4.8,2.)); ekle(M.kopru(5.6,1.7,.4,11),*UK,ukr,y=8.3)
for k,(L,W,yy,ya) in ((( *KOP,kr),(8.2,2.1,2.28,.62)),((*UK,ukr),(5.6,1.7,8.3,.4))): YUZ.append(('kopru',*k,L,W,yy,ya)); [ENG.append(('k',k[0]+s*(W/2+.02)*math.cos(math.radians(k[2])),k[1]-s*(W/2+.02)*math.sin(math.radians(k[2])),.16,L,math.radians(k[2]))) for s in(-1,1)]
KULE=(11.6,-34.6); ekle(M.kule(),*KULE,180,eng=[('c',x*1.75,z*1.75,.28) for x in(-1,1) for z in(-1,1)]+[('k',0,-2.4,.8,.9)],nok='kule')
cit([(3.2,-23.6),(8,-24),(12.6,-22.1),(18.6,-23.2),(22.2,-27)],h=.9); cit([(-16.6,-29.4),(-12.2,-26.6),(-6.8,-25.6)],h=.9)
FEN=(49.6,-10.2); ekle(M.fener(),*FEN,0,eng=[('c',0,0,2.1),('k',-3.1,.2,3.6,3.4),('k',0,2.2,1.7,1.)],nok='fener'); cit([(44.6,-15.2),(49,-15.8),(53,-13.6),(54.2,-10.4),(53,-6.9),(49.6,-5.4),(46,-5.2)],h=.9)
CAR=(26.6,-1.3); ekle(M.cardak(),*CAR,0,y=TH+.02,eng=[('c',x*2.4,z*2.4,.2) for x in(-1,1) for z in(-1,1)]+[('k',0,2.4,5,.2),('k',2.4,0,.2,5),('k',-2.4,0,.2,5),('k',0,0,1.35,1.05),('c',-.98,0,.28),('c',.98,0,.28)],nok='cardak'); YUZ.append(('kutu',*CAR,0,5.3,5.3,TH+.02+.36,.5))
CINAR=(33.2,-9.8); ekle(M.dev(3,8.6,3.7,150,'mese'),*CINAR,eng=[('c',0,0,.95)])
def halka(r=1.55):
    g=G()
    for i in range(10):
        a,b=2*pi*i/10,2*pi*(i+1)/10; m=(a+b)/2; p=lambda q,rr:(rr*cos(q),.42,rr*sin(q)); g.raw([p(a,r-.42),p(a,r),p(b,r),p(b,r-.42)],[(0,1,0)]*4,[(0,0),(.42,0),(.42,.9),(0,.9)],[(0,1,2,3)],ACIK,PLANK); g.raw([p(a,r),(r*cos(a),.33,r*sin(a)),(r*cos(b),.33,r*sin(b)),p(b,r)],[(cos(m),0,sin(m))]*4,[(0,0),(.1,0),(.1,.9),(0,.9)],[(0,1,2,3)],KOYU,WOOD)
        if i%2==0: g.kalas(((r-.2)*cos(a),0,(r-.2)*sin(a)),((r-.2)*cos(a),.41,(r-.2)*sin(a)),.1,.1,KOYU)
        if i%2==1: g.seat(((r-.18)*cos(m),0,(r-.18)*sin(m)),90-math.degrees(m),.44)
    return g
ekle(halka(),*CINAR,eng=[('c',0,0,1.6)],nok='cinar')
for x,z,r in((26.6,-9.4,24),(38.4,-6.2,-38)): ekle(M.piknikmasa(),x,z,r,eng=[('k',0,0,1.6,1.9)],nok='masa')
ekle(M.pergola(),22.9,-13.2,62,eng=[('c',x*1.8,z*1.1,.16) for x in(-1,1) for z in(-1,1)]); ekle(M.bank(),22.9,-13.2,62+0,eng=[('k',0,-.05,1.5,.55)],nok='pergola')
ekle(M.pano(),30.8,-2.8,180,eng=[('k',0,0,1.4,.2)])
def tasset(P,h=.72,w=.46):
    """alçak taş duvar"""
    g=G()
    for a,b in zip(P[:-1],P[1:]):
        L=math.dist(a,b); n=max(1,round(L/1.5))
        for i in range(n):
            p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]; q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n]; yp,yq=yer(*p),yer(*q); g.kalas((p[0],yp+h/2-.12,p[1]),(q[0],yq+h/2-.12,q[1]),w,h+.24,TAS,WALL,us=.62); g.kalas((p[0],yp+h+.04,p[1]),(q[0],yq+h+.04,q[1]),w+.12,.12,'#beb4a2',STONE,bv=.03)
            ENG.append(('k',(p[0]+q[0])/2,(p[1]+q[1])/2,math.dist(p,q)+.1,w,math.atan2(-(q[1]-p[1]),q[0]-p[0])))
    ekle(g,0,0,y=0)
tasset([(30.4,1.5),(33.4,2.2),(34.9,1.9)]); tasset([(37.8,1.5),(41.2,.2),(44.6,-2.6)]); tasset([(22.6,1.),(21.2,-1.4)])
# merdivenler
def basamak(P,w,n,col='#b8ad9a',tahta=False):
    g=G(); d,s_,L_,Q=0,0,0,egri(P,8,False); L=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]
    for i in range(n):
        s=(i+.5)/n*L[-1]; x,z=[np.interp(s,L,Q[:,k]) for k in(0,1)]; e=.05; x2,z2=[np.interp(s+e,L,Q[:,k]) for k in(0,1)]; a=math.degrees(math.atan2(x2-x,z2-z)); y=yer(x,z)
        if tahta: g.kutu((w,.2,.17),(x,y-.09,z),(0,a,0),col=KOYU,lay=WOOD); 
        else: g.kutu((w,.42,L[-1]/n*1.08),(x,y-.36,z),(0,a+g0.uniform(-2,2),0),col=hx(col)*g0.uniform(.93,1.06),lay=STONE,us=.6)
    ekle(g,0,0,y=0)
basamak([(36.22,2.9),(36.58,9.9)],2.0,15); basamak([(22.6,-29.1),(25.6,-27),(28,-24),(28.9,-19.5)],2.,13,tahta=True)
for s in(-1,1): tasset([(36.2+s*1.32,2.4),(36.4+s*1.32,6.2)],.5,.34)
# iskele, tekneler
ISK=(15.4,24.4); IR=53.; IY=1.08; ekle(M.iskele(),*ISK,IR,y=IY,eng=[('k',-2.62,10.8,.4,3.1),('k',-2.2,10.8,.7,2.),('c',9.45,12.2,.2)]+[('c',s*1.2,z,.16) for z in(1.2,3.9,6.6) for s in(-1,1)],nok='iskele'); YUZ+= [('duz',*ISK,IR,(-1.05,1.05,-.4,9.1),IY),('duz',*ISK,IR,(-2.9,2.65,9,12.65),IY),('duz',*ISK,IR,(2.5,9.55,10.2,12.35),IY)]
yr=lambda lx,lz:(ISK[0]+lx*math.cos(math.radians(IR))+lz*math.sin(math.radians(IR)),ISK[1]-lx*math.sin(math.radians(IR))+lz*math.cos(math.radians(IR)))
for lx,lz,r,m in((3.6,9.6,20,M.fici()),(4.2,10.7,8,M.sandik()),(5.0,10.65,40,M.sandik()),(-.4,12.1,0,M.fici())): ekle(m,*yr(lx,lz),IR+r,y=IY,eng=[('c',0,0,.38)])
TEKNE=[[*yr(4.6,13.4),IR+90,'#b5503f'],[*yr(8.2,9.0),IR+84,'#3f7f93']]
# kamp ateşi, gün batımı
ATES=(7.2,31.6); ekle(M.ates(),*ATES,20,eng=[('c',0,0,.8)]+[('k',1.9*sin(math.radians(a)),1.9*cos(math.radians(a)),1.5,.5,a) for a in(0,118,242)],nok='ates')
GB=(-52.3,-2); ekle(M.bank('#b98552'),*GB,-90,eng=[('k',0,-.05,1.5,.55)],nok='gunbatimi'); ekle(M.bank(),-6.3,-11.4,180+14,eng=[('k',0,-.05,1.5,.55)],nok='gol'); ekle(M.bank(),-15.2,10.1,180,eng=[('k',0,-.05,1.5,.55)],nok='bahce')
cit([(-55.2,-5.6),(-55.4,-1.5),(-54.6,1.6)],h=.8)
for x,z,r,y_ in((-2.4,9.9,-20,((1,10),(-1,-8))),(-29.9,-3.2,60,((1,20),(-1,-30))),(19.9,-1.9,-60,((1,15),(-1,-25))),(-24.2,-31.0,0,((1,0),(-1,10)))): ekle(M.tabela(y_),x,z,r,eng=[('c',0,0,.2)])
FENERD=[(2.2,10.1,200),(-8.6,10.6,0),(-21.4,9.7,180),(8.6,6.8,150),(20.4,-1.0,0),(24.2,-7.6,90),(39.7,-8.0,90),(12.4,20.6,30),(-29.9,2.0,180),(-33.8,-14.2,160),(-49.4,.9,90),(14.8,-29.9,0),(-31.6,-26.8,200),(-9.0,-13.4,250),(17.0,-11.6,190),(30.2,-16.2,0),(-3.0,30.9,100),(41.2,.9,90)]
for x,z,r in FENERD: ekle(M.direkfener(),x,z,r,eng=[('c',0,0,.17)])
# mağara: tavan, zemin, giriş kayaları
g=G(); g.kutu((6.6,.7,6.2),(-.5,5.7,-24.2),col=TASK,lay=STONE,us=.4,sil='tlrk'); g.kutu((6.4,.06,6.2),(-.5,1.95,-23.9),col='#8f8a80',lay=STONE,us=.4,sil='blrfk')
for i,(x,y,z,sx,sy,sz) in enumerate(((-3.6,3.6,-21.5,1.9,4.4,1.8),(2.7,3.4,-21.4,2.0,4.6,1.8),(-4.4,1.3,-21.6,1.3,1.7,1.2),(3.2,1.2,-20.3,1.5,1.8,1.5),(-2.2,5.2,-21.7,2.4,2.2,1.5),(1.4,5.2,-21.6,2.4,2.2,1.5),(-.4,5.5,-21.9,2.6,1.7,1.4),(-3.3,1.6,-25.2,1.6,3.2,1.8),(2.4,1.6,-25.4,1.6,3.6,1.8),(-1.4,1.7,-26.6,2.4,3.8,1.4),(1.0,1.7,-26.6,2.4,3.6,1.4))): kaya(g,(x,y,z),(sx,sy,sz),i+40,i*53,TASK if z<-22 else TAS,yosun=.6 if y>4 else .2,us=.36)
ekle(g,0,0,y=0); ENG+=[('c',-3.5,-25.2,.8),('c',2.5,-25.4,.8),('k',-.5,-26.4,6.4,.9,0),('c',-3.9,-21.6,.7),('c',2.8,-21.2,.9)]; ekle(M.mantar(3,.4,'#7fe0ff',2),-2.6,-24.2,y=1.98); ekle(M.mantar(4,.34,'#c79bff',2),1.7,-24.4,y=1.98)
# ───────── yar kayaları ─────────
gx=np.gradient(H,R,axis=1); gz=np.gradient(H,R,axis=0); EG=np.hypot(gx,gz); TOP=cv2.dilate(H.astype(np.float32),np.ones((11,11))); BOT=cv2.erode(H.astype(np.float32),np.ones((11,11)))
yar=(EG>1.55)&~((XX>MAG[0]-.2)&(XX<MAG[2]+.2)&(ZZ<-20.8)&(ZZ>-27.2)); P=np.argwhere(yar); q=np.random.default_rng(5); q.shuffle(P); kul=[]; kg=G(); say=0; merd=cizgi([(36.2,2.6),(36.6,10.2)],1,False)[0]
for j,i in P:
    x,z=xs[i],zs[j]; t,b=TOP[j,i],max(BOT[j,i],-.75); h=t-b
    if h<.75 or merd[j,i]<1.5: continue
    sp=.5+.26*min(h,5)
    if any((x-a)**2+(z-c)**2<(sp*max(.7,s))**2 for a,c,s in kul): continue
    kul.append((x,z,1)); nx_,nz_=-gx[j,i]/EG[j,i],-gz[j,i]/EG[j,i]; a=math.degrees(math.atan2(nx_,nz_)); kis=q.uniform(.85,1.2); w=min(2.5,.95+.33*h)*kis; col=hx(TAS)*q.uniform(.9,1.06); deniz=b<-.2
    kaya(kg,(x-nx_*.35,b-.35,z-nz_*.35),(w*1.12,h+.42+q.uniform(-.25,.18),w*.95),int(q.integers(23)),a+q.uniform(-18,18),col,yosun=.75,egik=q.uniform(-4,4),us=.34); say+=1
    if h>1.6 and q.random()<.62: s=q.uniform(.55,1.05); kaya(kg,(x+nx_*(w*.55+.2),b-.3,z+nz_*(w*.55+.2)),(s*1.4,s*1.15+.3,s*1.2),int(q.integers(23)),q.uniform(0,360),col*.96,yosun=.25,us=.4,bv=s>.8); say+=1
log('yar kayası',say)
# deniz kayaları, serpme taşlar
for x,z,s in((57.5,-3.5,2.4),(59.5,-6.6,1.5),(55.4,1.0,1.4),(42.8,8.6,1.3),(44.6,6.8,1.9),(-59,12,1.8),(-58,18,1.2),(-42,37,1.7),(-24,41,1.5),(-15,42.5,1.),(8,38.6,1.2),(27.2,14.4,.9),(38,-26,2.),(24,-43,1.8),(-28,-47.5,2.),(-52,-31,1.8),(33.5,14.8,.8),(21.6,28.5,.8)):
    kaya(kg,(x,-.6,z),(s*1.5,s*.95+.5,s*1.25),int(q.integers(23)),q.uniform(0,360),hx(TASK),yosun=.1,us=.36)
ekle(kg,0,0,y=0)
# ───────── bitki örtüsü ─────────
duzluk=(EG<.55); suya=np.minimum.reduce([np.where(k0,-dG,9),np.where(k0,dD-gen,9),np.where(dY>.2,dK2,9)])
engel=np.zeros(XX.shape,bool)
def isaretle(x,z,r): engel[(XX-x)**2+(ZZ-z)**2<r*r]=True
for e in ENG: isaretle(e[1],e[2],e[3]+.9 if e[0]=='c' else max(e[3],e[4])*.5+.7)
tarlaM=np.zeros(XX.shape,bool)
for x,z,w,d in TARLA: tarlaM|=(np.abs(XX-x)<w/2+.3)&(np.abs(ZZ-z)<d/2+.3)
meraM=uzak(MERA+[(-31,6.8),(-42,6.8)],False)>-.4; evM=(XX>EV[0])&(XX<EV[2])&(ZZ>EV[1])&(ZZ<EV[3]); terasM=np.hypot((XX-30.2)/8.2,(ZZ+6.6)/6.8)<1
isaretle(KULE[0],KULE[1]+1.2,5.2); isaretle(KULE[0]-3,KULE[1]+6,3.5); isaretle(KULE[0]+3,KULE[1]+6,3.5)
def bos(x,z,r=1.2,yoldan=.5): 
    j,i=int((z-Z0)/R),int((x-X0)/R); k=int(r/R); s=(slice(max(0,j-k),j+k+1),slice(max(0,i-k),i+k+1)); return dK[j,i]>1.2 and EG[s].max()<.9 and suya[j,i]>r*.8 and not engel[j,i] and yol[s].max()<yoldan
AG=[]  # yerleşen ağaçlar
def agacla(tip,x,z,k=1.,r=None,rr=.32,ton=.09): ekle(tip,x,z,q.uniform(0,360) if r is None else r,k=k*q.uniform(.92,1.1),eng=[('c',0,0,rr)],ton=ton); isaretle(x,z,1.5*k); AG.append((round(x,2),round(z,2)))
mese=[M.agac('mese',s,h=5.2+s*.35,r=1.65+.12*s) for s in range(3)]; koyu=[M.agac('koyu',s+5,h=5.6,r=1.75) for s in range(2)]; sari=M.agac('sari',9,h=5.6,r=1.6); bahar=M.agac('bahar',4,h=4.3,r=1.55,kart=90,boy=1.15); elma=[M.agac('meyve',s+20,h=3.5,r=1.25,kart=62,boy=1.05,meyve='#e2452f' if s else '#f39a2d') for s in range(2)]
cam=[M.cam(s,h=6.2+s*.9,r=1.65+.14*s,kat=6) for s in range(3)]; dev=[M.dev(s,h=10.8+s*.7,r=3.5) for s in range(3)]; palm=[M.palmiye(s,4.3+s*.5) for s in range(3)]
for i,(x,z) in enumerate(((-38.4,-14.4),(-42.4,-22.6),(-36.6,-27.4),(-26.6,-18.6),(-24.6,-26.4),(-29.6,-36),(-38.6,-34.4),(-21.6,-38.6),(-47,-14.6),(-19.6,-21.8),(-45,-29))): agacla(dev[i%3],x,z,1.,rr=1.0)
for x,z in((-46.8,-7.2),(4.4,-7.2),(-19.4,-10.9)): agacla(bahar,x,z)
for x,z in((-25.8,15.8),(21.2,-16.8),(-48.4,8.2),(6.6,-26.4)): agacla(sari,x,z)
for i,(x,z) in enumerate(((-24.4,25),(-20.4,25.6),(-24.6,29),(-20.6,29.6),(-24.2,32.8),(-20.2,33.2))): agacla(elma[i%2],x,z,rr=.24)
for i,(x,z) in enumerate(((40.6,3.4),(16.6,31.4),(1.2,34.2),(20.8,25.4),(43.8,-1.2),(-3.4,34.6),(46.4,-4.0),(12.4,33.2),(11.6,30.2),(9.8,34.2),(14.2,27.4),(38.6,3.2))): yer(x,z)>.45 and agacla(palm[i%3],x,z,rr=.25)
for i,(x,z) in enumerate(((3.4,14.2),(6.6,-2.6),(-26.6,-8.6),(-48.6,18.6),(-37,29),(-31,32.6),(8.6,12.6),(-17.4,14.6),(18.4,8.0),(-43,-2.2),(41.6,-13.8),(35.8,-15.6),(26.4,-16.4),(-13.8,-11.4),(-32,26.2),(-12.8,33.6))): agacla(mese[i%3],x,z)
for i,(x,z) in enumerate(((-33,-8.6),(-41.6,-9.2),(-27.6,-14.6),(1.4,-35.6),(-4.8,-39.4),(-24.6,-23),(18,-37.6),(-52,8.6))): agacla(koyu[i%2],x,z)
def sac(n,kos,f,d,r=1.2,deneme=6000,yo=.4):
    k=0
    for _ in range(deneme):
        if k>=n: break
        x,z=q.uniform(-56,56),q.uniform(-47,38)
        if not kos(x,z) or not bos(x,z,r,yo) or any((x-a)**2+(z-b)**2<d*d for a,b in AG): continue
        f(x,z,k); k+=1
    return k
kuzey=lambda x,z:(z<-26 and x<24) or (x<-30 and z<-6) or (x<-46 and z<0)
print('çam',sac(34,lambda x,z:kuzey(x,z) or (x<-40 and z>24) or (22<x<40 and z<-19) or (z>30 and x<-26),lambda x,z,k:agacla(cam[k%3],x,z,q.uniform(.78,1.12)),3.1))
CAL=[M.cali(s,q.uniform(.62,.9),['mese','koyu','meyve','mese'][s%4],20,[None,'#ff9fbd',None,'#fff2f7','#ffcf5a',None][s%6]) for s in range(6)]
def arsadan(x,z,eng=False):
    """ev arsasının ortası boş kalır (ev büyür): bitki dizilir ki rastgele sıra bozulmasın, sonra çıkarılır"""
    if -23<x<0 and -9<z<6: KAT.pop() if len(KAT)>arsadan.n[0] else 0; YAP.pop() if len(YAP)>arsadan.n[1] else 0; eng and ENG.pop()
    arsadan.n=(len(KAT),len(YAP))
arsadan.n=(len(KAT),len(YAP))
def caliya(x,z,k): ekle(CAL[k%6],x,z,q.uniform(0,360),k=q.uniform(.75,1.2),dy=-.05,ton=.1,eng=[('c',0,0,.45)]); isaretle(x,z,.8); AG.append((x,z)); arsadan(x,z,True)
for i,(x,z) in enumerate(((-24.4,7.6),(-24.2,2),(-24.2,-5),(1.2,7.4),(1.4,-6.6),(-16.6,1.9),(-7.4,1.9),(24,-10.6),(35.8,-13),(29.6,2.4),(31.8,2.7),(23.8,2.2),(42.6,-5.6),(45.2,-7),(-41.6,24.6),(-34,24.6),(-7.4,31),(6.6,28),(-49.6,-5.2),(-49.4,3.2),(10.4,-10.6),(14.6,-16.8))): caliya(x,z,i)
print('çalı',sac(38,lambda x,z:not(evM[int((z-Z0)/R),int((x-X0)/R)] or meraM[int((z-Z0)/R),int((x-X0)/R)] or tarlaM[int((z-Z0)/R),int((x-X0)/R)] or terasM[int((z-Z0)/R),int((x-X0)/R)]),caliya,1.9,.7,yo=.3))
MAN=[M.mantar(s,.5+.12*s,c,3) for s,c in enumerate(('#4fd8e8','#ff9a4a','#b58cff','#4fe0b0'))]
for i,(x,z) in enumerate(((-36.2,-16.6),(-32.2,-22.6),(-39.4,-24.6),(-33.4,-29.6),(-26.8,-21.2),(-27,-29.4),(-41.4,-17.4),(-21.4,-29.6),(-37.6,-20.4),(-29.4,-15.6),(-24.4,-34.2),(-35.2,-33.2),(-44.4,-24.6))): ekle(MAN[i%4],x,z,q.uniform(0,360),k=q.uniform(.85,1.5),eng=[('c',0,0,.35)])
CT=[M.cicektarh(s,c,.55,8) for s,c in enumerate((('#ff8fa8','#ffd35e','#ffffff'),('#b48cf0','#e6d2ff','#ff9fbd'),('#ffb14a','#ffe27a','#ff7f62'),('#ffffff','#ffe9a0','#a9c8ff')))]
CTY=[(-15.3,2.2),(-14.1,2.3),(-9.9,2.3),(-8.7,2.2),(-13.2,8.6),(-10.6,8.9),(-22.4,8.8),(-1,8.8),(23.4,-3.6),(23.4,1.4),(29.8,.6),(-51.4,.4),(-51.2,-4.2),(-6.8,-10.2),(4.6,11.),(-.8,13.9),(-17.6,20.6),(-21.8,20.4),(43.4,-11.8),(46.2,-6.4),(34.6,-12.2),(31.2,-11.2),(-28.2,7.8),(7.4,20.6),(-8.6,-14.6),(15.8,-13.8),(18.8,-9.8),(10.2,-29.6),(4,-29.8),(-14,12.9),(-25,12.6)]
for i,(x,z) in enumerate(CTY): arsadan.n=(len(KAT),len(YAP)); ekle(CT[i%4],x,z,q.uniform(0,360),k=q.uniform(.85,1.15)); arsadan(x,z)
def ciceksac(x,z,k): ekle(CT[int(q.integers(4))],x,z,q.uniform(0,360),k=q.uniform(.7,1.1)); AG.append((x,z))
sac(34,lambda x,z:not(evM[int((z-Z0)/R),int((x-X0)/R)] or tarlaM[int((z-Z0)/R),int((x-X0)/R)] or terasM[int((z-Z0)/R),int((x-X0)/R)]),ciceksac,1.6,.5,yo=.25)
EG_=[M.ot('fern',s,.62,'#5f9a4c',3) for s in range(2)]; SZ=[M.ot('saz',s,1.15,'#9dbb5a',3,1.0) for s in range(2)]
for _ in range(60):
    x,z=q.uniform(-48,-18),q.uniform(-40,-10)
    if bos(x,z,.4,.2): ekle(EG_[_%2],x,z,q.uniform(0,360),k=q.uniform(.8,1.5),ton=.12)
P=np.argwhere((suya>-.35)&(suya<.12)&(H>.2)&(yol<.2)); q.shuffle(P); k=0; sz=[]
for j,i in P:
    x,z=xs[i],zs[j]
    if k>=30: break
    if any((x-a)**2+(z-b)**2<2.6 for a,b in sz) or math.hypot(x+.5,z+20)<4 or math.hypot(x-KOP[0],z-KOP[1])<3.4 or math.hypot(x-CARK[0],z-CARK[2])<2.4 or math.hypot(x-UK[0],z-UK[1])<2.6: continue
    sz.append((x,z)); ekle(SZ[k%2],x,z,q.uniform(0,360),k=q.uniform(.75,1.2),ton=.1); k+=1
    if k%2: kaya(kk:=G(),(x+q.uniform(-.7,.7),yer(x,z)-.2,z+q.uniform(-.7,.7)),(q.uniform(.5,1.),q.uniform(.4,.75),q.uniform(.5,.9)),k,q.uniform(0,360),TAS,yosun=.35,bv=False); ekle(kk,0,0,y=0)
for x,z in((-4.6,-13.4),(-2.6,-11.9),(2.4,-12.6),(-6,-15.4),(4.4,-15.8)): ekle(M.nilufer(int(x*10)%7),x,z,y=SU+.01)
log('yerleşim: katı',sum(len(k['F']) for k in KAT),'yaprak',sum(len(k['F']) for k in YAP),'ağaç',len(AG))
# ───────── boyama ─────────
W2,H2=1024,832; gx_=np.linspace(X0,X1,W2,endpoint=False)+.0625; gz_=np.linspace(Z0,Z1,H2,endpoint=False)+.0625; GX,GZ=np.meshgrid(gx_,gz_); O=lambda a:orn(np.asarray(a,np.float32),GX,GZ).astype(np.float32)
h=O(np.where(magda,Hust,H)); eg=O(np.where(magda,.1,EG)); yo=O(yol); dk=O(dK); su_=O(suya); dy=O(dY)
def g2(o,s,seed): # ince gürültü
    r=np.random.default_rng(seed); t=np.zeros((H2,W2),np.float32); a=1
    for i in range(o): w=s/2**i/.125; m=r.normal(size=(int(H2/w)+4,int(W2/w)+4)).astype(np.float32); t+=a*cv2.remap(m,(np.arange(W2)/w+1)[None].repeat(H2,0).astype(np.float32),(np.arange(H2)/w+1)[:,None].repeat(W2,1).astype(np.float32),cv2.INTER_CUBIC); a*=.55
    return t
na,nb,nc,nd=g2(4,14,1),g2(4,5,2),g2(4,1.6,3),g2(3,.6,4)
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]; c=np.zeros((H2,W2,3),np.float32)+hx('#7da447'); c=mix(c,hx('#91b452'),.5+na*.55); c=mix(c,hx('#6b9a3f'),(nb*.7-.1)); c=mix(c,hx('#aebf5e'),np.clip(nc*.5-.28,0,.6))
orman=ss(-10,-18,GX)*ss(-10,-17,GZ)*ss(-49,-44,GX)+.6*ss(-24,-32,GZ)*ss(20,10,GX); c=mix(c,hx('#557f3f'),orman*(.7+.3*nb)); c=mix(c,hx('#8a7a44'),orman*np.clip(nc*.55-.25,0,.55)); c=mix(c,hx('#5f9148'),ss(2.4,.2,su_)*.6)
kum=np.clip(O(KUMSAL)*1.6-.25,0,1)*ss(1.75,1.2,h+nb*.14); kum=np.maximum(kum,ss(.75,.45,h+nc*.05)); kum=np.where(su_<1.6,kum*ss(-1.6,.6,su_-1),kum); c=mix(c,mix(np.zeros_like(c)+hx('#eed7a3'),hx('#dcbd83'),.4+nb*.4),kum); c=mix(c,hx('#b89a68'),kum*ss(.34,.1,h+nc*.03)*.85)
top=yo*(1-kum*.7); ke=ss(.12,.5,top+nc*.13); c=mix(c,mix(np.zeros_like(c)+hx('#c8a26c'),hx('#a98251'),.45+nb*.4+nc*.2),ke); c=mix(c,hx('#dcbd88'),ke*ss(.75,1.,top)*.55*(.6+.4*nc))
# ahır önü: çiğnenmiş toprak ve saman
ah=ss(5.2,2.4,np.hypot((GX+35.6)*.75,GZ-8.2)+nb*.7); c=mix(c,hx('#b8925c'),ah*.85); c=mix(c,hx('#d9b866'),ah*np.clip(nd*.5+.05,0,.7))
# tarla
tar=np.zeros((H2,W2),np.float32)
for x,z,w,d in TARLA: q_=ss(.1,-.12,np.maximum(np.abs(GX-x)-w/2,np.abs(GZ-z)-d/2)); tar=np.maximum(tar,q_); kar=.5+.5*np.cos((GZ-z)/1.25*2*pi); c=mix(c,mix(np.zeros_like(c)+hx('#6a4630'),hx('#8b6040'),.25+.65*kar+nc*.15),q_)
# teras taşı + ev önü patikası
tt=ss(1.03,.95,np.hypot((GX-30.2)/7.6,(GZ+6.4)/6.2)+nb*.045+nc*.02); evy=O(np.maximum(ss(1.05,.75,cizgi([(-12,3.2),(-11.7,8.6)])[0]),ss(1.3,1.,np.hypot((XX+12)/2.1,(ZZ-3)/1.2)))); tas_=np.maximum(tt,evy); ayak=np.clip(tas_-np.clip(nc*.35,0,.6)*(tas_<.95),0,1); c=mix(c,mix(np.zeros_like(c)+hx('#cdbb9c'),hx('#b0a48f'),.5+nb*.6),ayak); 
kay=ss(.95,1.5,eg)*(1-ayak); c=mix(c,mix(np.zeros_like(c)+hx('#9d958a'),hx('#857d74'),.5+nc*.4),kay); c=mix(c,hx('#6f7f66'),ss(.05,-.5,su_)*.8); c=mix(c,hx('#7f7a63'),ss(-.1,-.8,su_)*.7)
# çiçek benekleri
r_=np.random.default_rng(6); cimen=(1-ke)*(1-kum)*(1-tar)*(1-ayak)*(1-kay)*(1-ah)*ss(.3,.9,su_); B=np.zeros((H2,W2,3),np.float32); Bm=np.zeros((H2,W2),np.float32)
for _ in range(5200):
    i,j=r_.integers(W2),r_.integers(H2)
    if cimen[j,i]<.8 or nb[j,i]<-.1+.4*r_.random(): continue
    cv2.circle(B,(int(i),int(j)),1,tuple(float(v) for v in hx(['#fff6e0','#ffe27a','#ffc0d4','#d9c4ff'][int((nb[j,i]*3+r_.random())%4)])),-1); cv2.circle(Bm,(int(i),int(j)),1,.75,-1)
c=c*(1-Bm[...,None])+B*Bm[...,None]; c*=(1+nd*.03)[...,None]
kap=lambda *a:np.clip(np.stack(a,-1),0,1)
# maske: R toprak, G kum, B taş (kaldırım/kaya) ; çimen = kalan. Çim yoğunluğu ayrıca
mR=np.clip(np.maximum.reduce([ke,ah*.8,tar]),0,1); mB=np.clip(np.maximum(ayak,kay),0,1); mG=kum*(1-mB); mR=mR*(1-mB)*(1-mG)
cim=np.clip(cimen*(1-.35*orman),0,1); 
for e in ENG:
    if e[0]=='c': cim*=ss(e[3]*.8,e[3]+.25,np.hypot(GX-e[1],GZ-e[2]))
    else: a,b=GX-e[1],GZ-e[2]; ca,sa=math.cos(e[5]),math.sin(e[5]); u=np.abs(a*ca-b*sa)-e[3]/2; v=np.abs(a*sa+b*ca)-e[4]/2; cim*=ss(-.05,.12,np.maximum(u,v))
cim*=1-ss(.2,-.1,np.maximum(np.abs(GX+35.6)-4.3,np.abs(GZ-2.6)-3.2)); cim[(GX>MAG[0]-.5)&(GX<MAG[2]+.5)&(GZ>MAG[1]-.5)&(GZ<MAG[3]+.3)]=0; cim*=ss(.55,.9,h)
# ───────── arazi ağı (0,5 m; paketle.mjs sadeleştirir) ─────────
st=2; Hs=H[::st,::st]; nz_,nx_=Hs.shape; Hy=bl(H,.18); NG=np.stack([-np.gradient(Hy,R,axis=1),np.ones_like(H),-np.gradient(Hy,R,axis=0)],-1); NG/=np.linalg.norm(NG,axis=-1,keepdims=True)
TV=np.stack([XX[::st,::st],Hs,ZZ[::st,::st]],-1).reshape(-1,3); TN=NG[::st,::st].reshape(-1,3); ii=np.arange(nz_*nx_).reshape(nz_,nx_); a,b,c_,d=[t.ravel() for t in(ii[:-1,:-1],ii[:-1,1:],ii[1:,1:],ii[1:,:-1])]; TF=np.concatenate([np.stack([a,d,b],1),np.stack([b,d,c_],1)]); TF=TF[TV[TF][:,:,1].max(1)>-.75]
# dere yatağı ve gölet dibi suyun altında kalır (su opak): görünmeyen dip üçgenleri at
wl=np.where(k0&(dG>0),SU,np.where(k0&(dD<gen),suD,np.where((dY>.2)&(dK2<0),USU,-9)))[::st,::st].ravel(); TF=TF[~((TV[TF][:,:,1]<wl[TF]-.28).all(1))]
# mağara damı: aynı arazi gerecinden ek örtü
x0,x1,z0,z1=-4.1,3.1,-27.1,-21.1; ux=np.arange(x0,x1+.01,.45); uz=np.arange(z0,z1+.01,.45); mx,mz=np.meshgrid(ux,uz); my=orn(Hust,mx,mz)+np.where(np.minimum.reduce([mx-x0,x1-mx,mz-z0])<.3,-.12,.0); o=len(TV); n=len(ux); DV=np.stack([mx,my,mz],-1).reshape(-1,3); ii=np.arange(len(DV)).reshape(mx.shape)+o; a,b,c2,d=[t.ravel() for t in(ii[:-1,:-1],ii[:-1,1:],ii[1:,1:],ii[1:,:-1])]; TV=np.concatenate([TV,DV]); TN=np.concatenate([TN,np.tile([0,1.,0],(len(DV),1))]); TF=np.concatenate([TF,np.stack([a,d,b],1),np.stack([b,d,c2],1)])
# ───────── ışık pişirme ─────────
def tri(L): return np.concatenate([k['V'][k['F']] for k in L if k['golge']])
kul_=set(HAR['kulube'][:1]); ST=np.concatenate([tri([k for i,k in enumerate(KAT) if i not in kul_])]); LT=tri(YAP); s4=4; h4=H[::s4,::s4]; tv=np.stack([XX[::s4,::s4],h4-.03,ZZ[::s4,::s4]],-1).reshape(-1,3); ii=np.arange(len(tv)).reshape(h4.shape); a,b,c2,d=[t.ravel() for t in(ii[:-1,:-1],ii[:-1,1:],ii[1:,1:],ii[1:,:-1])]; GT=tv[np.concatenate([np.stack([a,d,b],1),np.stack([b,d,c2],1)])]; DT=TV[TF[-len(ux)*len(uz):]] if 0 else DV[(np.concatenate([np.stack([a,d,b],1) for a,b,d in [(ii[:-1,:-1].ravel()*0,)*3]]) if 0 else np.zeros((0,3),int))]
dd=np.arange(len(DV)).reshape(mx.shape); a,b,c2,d=[t.ravel() for t in(dd[:-1,:-1],dd[:-1,1:],dd[1:,1:],dd[1:,:-1])]; DT=DV[np.concatenate([np.stack([a,d,b],1),np.stack([b,d,c2],1)])]-[0,.05,0]
sahne=Sahne(np.concatenate([ST,LT,GT,DT]),np.concatenate([np.ones(len(ST)),np.full(len(LT),.62),np.ones(len(GT)+len(DT))])); log('ışın sahnesi',len(sahne.T))
kf=4 if HIZLI else 2; P=np.stack([GX[::kf,::kf],h[::kf,::kf]+.03,GZ[::kf,::kf]],-1).reshape(-1,3); Nn=np.stack([orn(NG[...,k],P[:,0],P[:,2]) for k in range(3)],1); Nn[(P[:,0]>x0)&(P[:,0]<x1)&(P[:,2]>z0)&(P[:,2]<z1)]=[0,1,0]
t_=sahne.pisir(P,nrm(Nn),GUNES,16 if HIZLI else 28,2.6,3 if HIZLI else 6,.045,.05).reshape(H2//kf,W2//kf,5); log('zemin ışığı'); t_=np.stack([cv2.resize(cv2.GaussianBlur(t_[...,k].astype(np.float32),(0,0),.55),(W2,H2),interpolation=cv2.INTER_CUBIC) for k in range(5)],-1).clip(0,1)
from PIL import Image
def yaz(ad,a,kal): im=Image.fromarray(np.round(np.clip(a,0,1)*255).astype(np.uint8)); im.save(f'{OUT}/{ad}.png'); im.save(f'{OUT}/{ad}.webp',quality=kal,method=6); log(ad,os.path.getsize(f'{OUT}/{ad}.webp')//1024,'KB')
yaz('renk',c,84); yaz('maske',kap(mR,mG,mB),82); yaz('isik1',kap(t_[...,1],t_[...,2],t_[...,3]),82); yaz('isik2',kap(t_[...,4],.25+.75*t_[...,0],cim),82)
# köşe ışığı + toprağa gömülü üçgenleri at + parçalara böl
def birles(L,yaprak):
    o=0;F=[];
    for k in L: F.append(k['F']+o); o+=len(k['V'])
    r={n:np.concatenate([k[n] for k in L]) for n in 'VNCMU'}; r['F']=np.concatenate(F); return r
def pis(r,yaprak):
    s=sahne.pisir(r['V'],r['N'],GUNES,20 if HIZLI else 32,1.6 if not yaprak else 2.4,2 if HIZLI else 4,.04,.03 if not yaprak else .25); ao=s[:,0]*.8+.2; ao=np.where(r['M'][:,1]>.05,1,ao); r['AO']=np.clip(ao*r['M'][:,3],0,1) if not yaprak else np.clip((.45+.55*s[:,0])*r['M'][:,3]*1.05,0,1); r['S']=s[:,1:]; return r
ayri={'kulube':(HAR['kulube'][0],HAR['kulube'][1])}
sabitK=[k for i,k in enumerate(KAT) if i!=HAR['kulube'][0]]; sabitY=[k for i,k in enumerate(YAP) if i!=HAR['kulube'][1]]
SK=birles(sabitK,0); gom=(SK['V'][:,1]<orn(np.where(magda&(XX>MAG[0])&(XX<MAG[2])&(ZZ>MAG[1])&(ZZ<MAG[3]),1.9,H),SK['V'][:,0],SK['V'][:,2])-.04); n0=len(SK['F']); den=SK['V'][:,1]<-.35; SK['F']=SK['F'][~((gom|den)[SK['F']].all(1))]; log('gömülü atıldı',n0-len(SK['F']))
SK=pis(SK,0); SY=pis(birles(sabitY,1),1); log('köşe ışığı')
def ayir(ad,g,y=0):
    """hareketli/ayrı model: kendi merkezinde, kendi içinde pişer"""
    out=[]
    for i,p in enumerate(g.ham()):
        if p is None: out.append(None); continue
        s=Sahne(np.concatenate([q_['V'][q_['F']] for q_ in g.ham() if q_ is not None]),np.ones(sum(len(q_['F']) for q_ in g.ham() if q_ is not None)),.35); t=s.pisir(p['V'],p['N'],GUNES,24,.9,1,.02,.02); p['AO']=np.where(p['M'][:,1]>.05,1,(.25+.75*t[:,0])*p['M'][:,3]); p['S']=np.ones((len(p['V']),4)); out.append(p)
    return out
AYRI={'cark':ayir('cark',M.cark()),'kayik1':ayir('k',M.kayik('#b5503f')),'kayik2':ayir('k',M.kayik('#3f7f93'))}
kk=[KAT[HAR['kulube'][0]],YAP[HAR['kulube'][1]]]; AYRI['kulube']=[pis(dict(k),i) for i,k in enumerate(kk)]
# ───────── su ağları ─────────
SUG=[]
def seritsu(Q,gen_,yfn,ad,kesit=7,ek=.55,kop=None,vk=1.):
    L=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; n=int(L[-1]/.45); V=[];U=[];K=[];F=[]
    for i in range(n+1):
        s=L[-1]*i/n; p=np.array([np.interp(s,L,Q[:,k]) for k in(0,1)]); e=np.array([np.interp(min(s+.1,L[-1]),L,Q[:,k])-np.interp(max(s-.1,0),L,Q[:,k]) for k in(0,1)]); e/=np.linalg.norm(e); nn=np.array([-e[1],e[0]]); w=gen_(s)+ek
        for j in range(kesit): t=-1+2*j/(kesit-1); q_=p+nn*t*w; V.append((q_[0],yfn(s),q_[1])); U.append((t*w,s)); K.append((abs(t)*w/gen_(s),kop(s) if kop else 0,1.,0))
    for i in range(n):
        for j in range(kesit-1): a=i*kesit+j; F+=[(a,a+1,a+kesit),(a+1,a+kesit+1,a+kesit)]
    SUG.append((ad,np.array(V),np.array(U),np.array(K),np.array(F)))
sD_=lambda s: SU-.05*s/CAG if s<CAG else None
def ydere(s): return SU-.02-.03*s/CAG if s<CAG-.35 else (lerp(SU-.05,.82,float(ss(CAG-.35,CAG+.75,s))) if s<CAG+.75 else lerp(.82,.03,float(ss(CAG+.75,LD*.82,s))))
seritsu(QD,lambda s:lerp(1.75,2.6,float(ss(LD*.45,LD*.9,s))),ydere,'dere',kop=lambda s:float(np.exp(-((s-CAG-.45)/1.0)**2)+.5*np.exp(-((s-LD*.62)/1.6)**2)))
QU2=np.vstack([QU[:-1],[(-.55,-21.3)]]); seritsu(QU2,lambda s:UG,lambda s:USU-(0 if s<LU-1.2 else .06*(s-LU+1.2)**2),'ust',kesit=5,kop=lambda s:float(ss(LU-2.4,LU-.2,s)))
def disk(cx,cz,rx,rz,y,ad,n=40,hal=6):
    V=[(cx,y,cz)];U=[(0,0)];K=[(0,0,0,0)];F=[]
    for h_ in range(1,hal+1):
        for i in range(n): a=2*pi*i/n; t=h_/hal; V.append((cx+cos(a)*rx*t,y,cz+sin(a)*rz*t)); U.append((cos(a)*rx*t,sin(a)*rz*t)); K.append((t*1.02,0,0,0))
    for i in range(n): F.append((0,1+(i+1)%n,1+i))
    for h_ in range(hal-1):
        for i in range(n): a=1+h_*n+i; b=1+h_*n+(i+1)%n; F+=[(a,b,a+n),(b,b+n,a+n)]
    SUG.append((ad,np.array(V,float),np.array(U,float),np.array(K,float),np.array(F)))
disk(GOL[0],GOL[1],GOL[2]+.7,GOL[3]+.7,SU,'gol'); disk(-15,-41.5,3.8,3.8,USU,'goz',24,3)
# şelale perdesi
V=[];U=[];K=[];F=[]; ny_,nx2=16,9
for i in range(ny_+1):
    t=i/ny_; y=lerp(USU-.05,SU-.05,t**1.0); z=-21.25+1.05*math.sqrt(min(1,t*1.0))*.9+.1*t; w=1.45+.35*t
    for j in range(nx2): s=-1+2*j/(nx2-1); V.append((-.55+s*w,y,z+.18*(1-s*s))); U.append((s*w,t*6.4)); K.append((abs(s),t,2.,0))
for i in range(ny_):
    for j in range(nx2-1): a=i*nx2+j; F+=[(a,a+nx2,a+1),(a+1,a+nx2,a+nx2+1)]
SEL=('selale',np.array(V),np.array(U),np.array(K),np.array(F))
# ───────── yürüme yüzeyi ve engel uzaklığı (0,25 m) ─────────
YZ=np.where((XX>MAG[0])&(XX<MAG[2])&(ZZ>MAG[1])&(ZZ<MAG[3]),np.maximum(H,1.98),H).copy(); ust=np.zeros(XX.shape,bool)
def yerel(x,z,r): c,s=math.cos(math.radians(r)),math.sin(math.radians(r)); a,b=XX-x,ZZ-z; return a*c-b*s,a*s+b*c
for t in YUZ:
    if t[0]=='kopru': lx,lz=yerel(*t[1:4]); L,W,y,ya=t[4:]; m=(np.abs(lx)<W/2+.12)&(np.abs(lz)<L/2+.3); u=np.clip((lz+L/2)/L,0,1); yy=y+ya*(1-(2*u-1)**2)+.045; YZ=np.where(m,np.maximum(YZ if 0 else yy,np.where(np.abs(lz)>L/2-.4,YZ,-9)),YZ); ust|=m
    if t[0]=='duz': lx,lz=yerel(*t[1:4]); a,b,c2,d=t[4]; m=(lx>a-.1)&(lx<b+.1)&(lz>c2)&(lz<d+.1); YZ=np.where(m,t[5],YZ); ust|=m
    if t[0]=='kutu': lx,lz=yerel(*t[1:4]); m=(np.abs(lx)<t[4]/2)&(np.abs(lz)<t[5]/2); yy=t[6]; YZ=np.where(m,yy,YZ); ust|=m; m2=(np.abs(lx)<.9)&(lz<-t[5]/2+.12)&(lz>-t[5]/2-.75); YZ=np.where(m2,lerp(yy,YZ,np.clip((-t[5]/2+.1-lz)/.8,0,1)),YZ); ust|=m2
gy=np.hypot(np.gradient(YZ,R,axis=1),np.gradient(YZ,R,axis=0)); dik=cv2.erode(((gy>1.25)).astype(np.uint8),np.ones((2,2)))>0; kapali=(dik&~ust)|(((suya<-.05)&~((XX>MAG[0])&(XX<MAG[2])&(ZZ>MAG[1])&(ZZ<-20.9))&(H<np.where(dY>.2,USU,np.where(dG>0,SU,suD))+.04)|(H<-.12)|(dK<-1.5))&~ust)|(H<-.12)&~ust
for e in ENG:
    if e[0]=='c': kapali|=np.hypot(XX-e[1],ZZ-e[2])<e[3]
    else: a,b=XX-e[1],ZZ-e[2]; ca,sa=math.cos(e[5]),math.sin(e[5]); u=np.abs(a*ca-b*sa)-e[3]/2; v=np.abs(a*sa+b*ca)-e[4]/2; kapali|=(np.maximum(u,v)<.06)
kapali[[0,-1]]=True; kapali[:,[0,-1]]=True
# kulübenin engeli ev modülüyle değişir: ızgarada ayrı tutulmaz, çalışma anında kutu olarak eklenir
kapali_ev=None
kapali=kapali&~((np.abs(XX+12)<3.4)&(np.abs(ZZ+1.2)<3.1)) # ev arsası pişmiş haritada boştur: evin engelini ev modülü (o gelene dek index.js) koyar
yari=.3; ac=cv2.distanceTransform((~kapali).astype(np.uint8),cv2.DIST_L2,5)*R; n_,et=cv2.connectedComponents((ac>yari).astype(np.uint8)); ev=et[int((8.8-Z0)/R),int((-11.5-X0)/R)]; YERL={}
from collections import deque
import heapq
def yolboyu(src):
    D=np.full(XX.shape,1e9,np.float32); j,i=int((src[1]-Z0)/R),int((src[0]-X0)/R); D[j,i]=0; pq=[(0.,j,i)]
    while pq:
        d,j,i=heapq.heappop(pq)
        if d>D[j,i]: continue
        for a,b,w in((0,1,1),(1,0,1),(0,-1,1),(-1,0,1),(1,1,1.414),(1,-1,1.414),(-1,1,1.414),(-1,-1,1.414)):
            y,x=j+a,i+b
            if ac[y,x]<=yari: continue
            e=d+w*R
            if e<D[y,x]-1e-4: D[y,x]=e; heapq.heappush(pq,(e,y,x))
    return D
DY=yolboyu((-11.5,8.8))
YERLER={'ev':(-11.6,4.4),'bahce':(-15.2,9),'kavsak':(-1,12),'ahir':(-35.6,7.8),'agil':(-37,14),'kuyu':(-19.8,17.3),'tarla':(-5,18),'degirmen':(10.8,-11.8),'kopru':(9,4.4),'selale':(-6.2,-19.6),'magara':(-.5,-23.4),'gol':(-7.6,-11.0),'orman':(-31.5,-19),'ustkopru':(-12.6,-32.6),'kule':(11.4,-31),'teras':(29.5,-6),'cardak':(26.6,-4.6),'fener':(47,-6.6),'kumsal':(34.2,8.4),'iskele':yr(0,.6),'iskeleucu':yr(8.6,11.2),'ates':(9.6,29.6),'gunbatimi':(-51.,-2),'meyvelik':(-22.3,27.4),'sahil':(12,27)}
for k,(x,z) in YERLER.items():
    j,i=int(round((z-Z0)/R)),int(round((x-X0)/R)); d=DY[j-2:j+3,i-2:i+3].min(); YERL[k]=[round(x,2),round(z,2)]; print(f'  {k}: {d:.0f} m, {d/4.4:.0f} sn', '' if d<1e8 else '  <<< ULAŞILMIYOR')
# erişilemeyen cepleri kapat, işaretli uzaklık: + açık, - kapalı
acik=(DY<1e8); acik=cv2.dilate(acik.astype(np.uint8),np.ones((3,3)))>0; kap_=~(cv2.dilate(acik.astype(np.uint8),np.ones((3,3)))>0)|kapali
sdf=np.where(kap_,-cv2.distanceTransform(kap_.astype(np.uint8),cv2.DIST_L2,5)+.5,cv2.distanceTransform((~kap_).astype(np.uint8),cv2.DIST_L2,5)-.5)*R
im=np.zeros((*H.shape,3),np.uint8); im[...]=np.clip(sdf*40+60,0,255)[...,None]; im[DY<1e8]=im[DY<1e8]*.6+np.array([60,110,40]); [cv2.circle(im,(int((v[0]-X0)/R),int((v[1]-Z0)/R)),3,(255,80,80),-1) for v in YERLER.values()]; cv2.imwrite(OUT+'/yuru.png',im[...,::-1])
# ───────── ham çıktı ─────────
def f32(a): return np.asarray(a,np.float32)
D={}; 
for ad,r in (('kati',SK),('yaprak',SY),*[(f'{a}.{"ky"[i]}',p) for a,l in AYRI.items() for i,p in enumerate(l) if p is not None]):
    for k,v in dict(V=r['V'],N=r['N'],C=np.c_[r['C'],r['AO']],M=r['M'],U=r['U'],S=r['S']).items(): D[f'{ad}/{k}']=f32(v)
    D[f'{ad}/F']=r['F'].astype(np.uint32)
D['arazi/V']=f32(TV); D['arazi/N']=f32(TN); D['arazi/F']=TF.astype(np.uint32)
for ad,V,U,K,F in SUG+[SEL]: D[f'su.{ad}/V']=f32(V); D[f'su.{ad}/U']=f32(U); D[f'su.{ad}/K']=f32(K); D[f'su.{ad}/F']=F.astype(np.uint32)
np.savez(OUT+'/ham.npz',**D); os.makedirs(OUT+'/ham',exist_ok=True); lst=[]
for k,v in D.items(): fn=k.replace('/','_'); v.tofile(f'{OUT}/ham/{fn}.bin'); lst.append([k,str(v.dtype),list(v.shape)])
np.round(H*512).astype(np.int16).tofile(OUT+'/ham/yuk.bin'); np.round(YZ*512).astype(np.int16).tofile(OUT+'/ham/yurume.bin'); np.clip(np.round(sdf*32),-127,127).astype(np.int8).tofile(OUT+'/ham/sdf.bin')
AG+=[(KULE[0],KULE[1]),(-9.6,8.3),(30.8,-2.8),(22.9,-13.2)]+[(CAR[0]+a*2.4,CAR[1]+b*2.4) for a in(-1,1) for b in(-1,1)]   # kamera önünde saydamlaşacak yüksek parçalar
# paketle.mjs'in eşya kipi için ayrı betik: esya.py
json.dump(dict(liste=lst,izgara=dict(x0=X0,z0=Z0,r=R,nx=NX,nz=NZ),isik=ISIK,otur=OTUR,yerler=YERL,tarla=[list(t) for t in TARLA],ev=dict(x=(EV[0]+EV[2])/2,z=(EV[1]+EV[3])/2,w=EV[2]-EV[0],d=EV[3]-EV[1],y=2.6,kulube=[-12,-1.2,5.9,4.9]),cark=CARK,tekne=TEKNE,fener=[FEN[0],yer(*FEN)+8.72,FEN[1]],kule=[*KULE,round(yer(*KULE)+4.4,2)],ates=[ATES[0],yer(*ATES),ATES[1]],selale=[-.55,SU,-20.2],su=dict(gol=[*GOL,SU],ust=USU),iskele=dict(x=ISK[0],z=ISK[1],aci=IR,y=IY),cinar=list(CINAR),cardak=[*CAR,TH+.38],mera=MERA,gunes=GUNES,agac=AG),open(OUT+'/ham/veri.json','w'))
log('bitti',{k:len(D[k+'/F']) for k in('kati','yaprak','arazi')})
