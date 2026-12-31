# Rüya Adamız arazisi: yükseklik alanı, boyama maskeleri, akarsu yatakları, yürüme ızgarası için taban. x doğu, z güney, y yukarı; birim metre (karakter boyu 1,45)
import numpy as np, cv2, math
R=.25; X0,X1,Z0,Z1=-64.,64.,-52.,52.; NX=int((X1-X0)/R)+1; NZ=int((Z1-Z0)/R)+1
xs=np.linspace(X0,X1,NX); zs=np.linspace(Z0,Z1,NZ); XX,ZZ=np.meshgrid(xs,zs)   # [z,x]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t
def egri(P,k=10,kapali=True):
    """Catmull-Rom"""
    P=np.asarray(P,float); n=len(P); o=[]
    for i in range(n if kapali else n-1):
        q=[P[(i+j)%n] if kapali else P[min(max(i+j,0),n-1)] for j in(-1,0,1,2)]
        for j in range(k):
            t=j/k; o.append(.5*(2*q[1]+(q[2]-q[0])*t+(2*q[0]-5*q[1]+4*q[2]-q[3])*t*t+(-q[0]+3*q[1]-3*q[2]+q[3])*t**3))
    if not kapali: o.append(P[-1])
    return np.array(o)
def uzak(P,smooth=True,k=10):
    """kapalı eğrinin işaretli uzaklığı (içi artı), metre"""
    P=egri(P,k) if smooth else np.asarray(P,float); m=np.zeros((NZ,NX),np.uint8); q=np.stack([(P[:,0]-X0)/R,(P[:,1]-Z0)/R],1)
    cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],1,shift=4); a=cv2.distanceTransform(m,cv2.DIST_L2,5); b=cv2.distanceTransform(1-m,cv2.DIST_L2,5); return np.where(m>0,a-.5,-(b-.5))*R
def cizgi(P,k=8,smooth=True):
    """açık eğriye uzaklık ve eğri boyu (0..L); dönen (uzaklık, boy, nokta)"""
    P=np.asarray(P,float); Q=egri(P,k,False) if smooth else P; d=np.full(XX.shape,1e9); s=np.zeros(XX.shape); L=0
    for a,b in zip(Q[:-1],Q[1:]):
        v=b[:2]-a[:2]; l=np.hypot(*v)
        if l<1e-6: continue
        t=np.clip(((XX-a[0])*v[0]+(ZZ-a[1])*v[1])/(l*l),0,1); e=np.hypot(XX-a[0]-v[0]*t,ZZ-a[1]-v[1]*t); m=e<d; d=np.where(m,e,d); s=np.where(m,L+t*l,s); L+=l
    return d,s,L,Q
def gur(o=4,s=1.,seed=1,pers=.5):
    """periyodiksiz yumuşak gürültü, yaklaşık -1..1; s: en büyük dalga boyu (m)"""
    g=np.random.default_rng(seed); r=np.zeros(XX.shape,np.float32); a=1.; t=0
    for i in range(o):
        w=s/2**i; nx=int((X1-X0)/w)+4; nz=int((Z1-Z0)/w)+4; m=g.normal(size=(nz,nx)).astype(np.float32); u=((XX-X0)/w+1).astype(np.float32); v=((ZZ-Z0)/w+1).astype(np.float32)
        r+=a*cv2.remap(m,u,v,cv2.INTER_CUBIC); t+=a; a*=pers
    return r/t*1.6
bl=lambda a,s: cv2.GaussianBlur(a.astype(np.float32),(0,0),s/R)

# ───────── kıyı ─────────
KIYI=[(-57,-8),(-54,-22),(-45,-35),(-31,-44),(-12,-47),(6,-45),(20,-41),(30,-33),(38,-23),(47,-19),(55,-14),(56,-7),(50,-2),(44,2),(38,7),(31,10),(26,13),(23,17),(18.5,22),(13,30),(4,35.5),(-10,38),(-26,37),(-40,32),(-50,22),(-56,8)]
dK=uzak(KIYI); n1=gur(4,9,3); dK=dK+n1*.55*ss(-3,2,-np.abs(dK))
def leke(x,z,r,s=1.): return np.exp(-(((XX-x)**2+(ZZ-z)**2)/(r*r))**s)
KUMSAL=np.clip(leke(33,13,9.5,2)+leke(14,29,9.5,2)+leke(20,20,6,2)+leke(3,37,7,2)+leke(-52,14,5.5,2),0,1)   # kıyının kumsal olan yerleri
H0=2.15+gur(3,16,5)*.22
H0+=2.6*ss(-8,-26,ZZ)*ss(-8,-22,XX)         # kuzeybatı ormanı yükselir
H0+=.5*ss(-30,-50,XX)*ss(20,-6,ZZ)
# ───────── yaylalar ─────────
YAYLA=[(-17,-52),(-17,-30),(-11,-24.5),(-5,-21.6),(3,-21.4),(8,-21.8),(13,-19.5),(19,-21),(24,-27),(27,-36),(24,-52)]
dY=uzak(YAYLA)+gur(3,5,11)*.35; YH=8.3
bati=ss(-9,-17,XX)                           # batı yamacı yumuşak: patika ormandan yaylaya çıkar
en=lerp(1.0,13.,bati); H=H0+(YH-H0)*ss(-en*bati*.62-.15,en*(1-bati*.62)-.15,dY)
TERAS=[(16.5,-16),(22,-19.5),(32,-20),(40,-17),(48,-19),(60,-14),(60,-4),(49,-1.5),(42,1.5),(36,3.6),(28,4.6),(21.5,3),(18,-3),(16,-9)]
dT=uzak(TERAS)+gur(3,5,12)*.3; TH=4.3
yum=np.clip(leke(17,-6,8,2)+leke(18,-13,6.5,2),0,1); en=lerp(1.0,7.5,yum); H=np.where(dY>-.4,H,H+(np.maximum(TH,H)-H)*ss(-en*.5*yum-.1,en*(1-.5*yum)-.1,dT))
# fener burnu bir basamak daha yüksek
H+=1.0*ss(9.5,3.5,np.hypot((XX-49)*1.0,(ZZ+10)*1.15))
# yayladan terasa inen merdivenli patika
mer,ms,mL,_=cizgi([(19,-30),(24,-28.5),(28,-24),(29,-18)],8); prof=lerp(YH,TH,np.clip((ms-2.5)/(mL-5),0,1)); H=lerp(H,prof,ss(2.6,1.2,mer))
# ───────── düzlükler ─────────
def duz(x0,z0,x1,z1,h,p=3.,dik=0):
    """köşeleri yumuşak düz alan"""
    global H
    c,s=math.cos(dik),math.sin(dik); mx,mz=(x0+x1)/2,(z0+z1)/2; a=(XX-mx)*c+(ZZ-mz)*s; b=-(XX-mx)*s+(ZZ-mz)*c; q=np.hypot(np.maximum(np.abs(a)-(x1-x0)/2,0),np.maximum(np.abs(b)-(z1-z0)/2,0)); H=lerp(H,h,ss(p,0,q))
EV=(-25,-9,2,9); duz(*EV,2.6,3.5)                       # ev arsası 27×18
duz(-44,1,-28,21,2.3,3.5); duz(-15,15.5,5,30,2.15,3.); duz(-23,13,-17,20,2.3,2.5)
duz(22,-13,37,0,TH,2.5); duz(44.5,-13.5,52.5,-6.5,TH+1.02,1.5); duz(8,-38,17,-27,YH+.05,2.5)
duz(-54.5,-6,-48,2,3.4,3.)                              # gün batımı terası
# ───────── kıyıya iniş ─────────
sarp=ss(-.35,.75,dK); yay=ss(-2.4,10.5,dK)**1.12
kiyi=lerp(sarp,yay,KUMSAL); dip=-np.clip(-dK*.22,0,1)*2.2-np.clip((-dK-6)*.2,0,3)-.12
dipS=-np.clip((-dK+1.2)*.13,0,3.4)
H=np.where(dK>-.35,H*kiyi+(1-kiyi)*lerp(-.55,-.28,KUMSAL),lerp(dip-.5,dipS-.05,KUMSAL)); H=np.where(np.abs(dK+.35)<.8,bl(H,.22),H)
# ───────── su ─────────
GOL=(-0.5,-15.2,8.2,5.4); SU=1.55
qg=np.hypot((XX-GOL[0])/GOL[2],(ZZ-GOL[1])/GOL[3])+gur(3,4,21)*.05; dG=(1-qg)*5.4    # içi artı
DERE=[(5.5,-12.5),(9,-9),(11.5,-4.5),(13.6,.5),(15.4,5.5),(18.2,11),(22.5,16.5),(27,20)]
dD,sD,LD,QD=cizgi(DERE); dD=dD+gur(3,3,22)*.18; gen=lerp(1.75,2.6,ss(LD*.45,LD*.9,sD))  # yarım genişlik
CAG=LD*.30                                             # küçük çağlayanın yeri (dere boyunca)
suD=np.where(sD<CAG,SU-.05*sD/CAG,lerp(.82,.0,ss(CAG,LD*.82,sD)))
UST=[(-15,-41),(-13,-35.5),(-9.5,-31),(-5,-27.5),(-1.4,-24),(-.6,-20.6)]; dU,sU,LU,QU=cizgi(UST); dU=dU+gur(3,3,23)*.13; UG=1.35; USU=7.92
gz=np.hypot(XX+15,ZZ+41.5); dK2=np.minimum(dU-UG,gz-3.3)      # kaynak gözü
def oy(d,yar,taban,kiyi_h):
    """d: su kenarına uzaklık (dışarı artı). Yatağı oyar, kıyıyı su düzeyine yumuşak indirir"""
    global H
    ic=ss(0.25,-1.1,d); H=np.where(d<yar,np.minimum(H,lerp(np.maximum(H,kiyi_h),kiyi_h,ss(yar,.15,d))),H); H=lerp(H,taban,ic)
k0=dY<-.2
oyG=np.where(k0,-dG,9); oy(oyG,2.6,.35,SU+.2)
oy(np.where(k0&(dK>-6),dD-gen,9),2.4,suD-.75,suD+.22)
oy(np.where(dY>.2,dK2,9),1.5,USU-.65,USU+.16)
# şelale ardındaki mağara: yarın içinde 5 m derin oyuk (üstünü kaya dam ve dere örter)
MAG=(-3.6,-26.6,2.6,-20.6); H=np.where((XX>MAG[0])&(XX<MAG[2])&(ZZ>MAG[1])&(ZZ<MAG[3]),np.where(ZZ<-21.6,1.95,np.minimum(H,1.9)),H)
# mağaraya sokulan taş basamak: göletin batı kıyısından
mg,mgs,mgl,_=cizgi([(-9.8,-15.5),(-8.6,-18.4),(-5.6,-20.4),(-2.5,-21.2),(-.5,-22.2)],6); H=np.where((mg<1.15)&(dG>-2.2),np.maximum(H,1.92),H); H=np.where((mg<1.1),lerp(H,1.95,ss(1.1,.75,mg)),H)
# değirmen düzlüğü
duz(7.2,-17.8,13.8,-12.2,1.95,1.2)
# teras → kumsal merdiveni
MR=[(36.2,2.6),(36.6,10.2)]; d,s,L,_=cizgi(MR,1,False); H=np.where(d<1.05,lerp(TH,1.05,np.clip((s-.5)/(L-1.),0,1)),H)

# ───────── patikalar ─────────
YOL={ 'ev-kav':[(-11.5,8.5),(-11,11),(-6,12.4),(0,12)], 'kav-kopru':[(0,12),(5,9),(8.4,5.2),(10.2,3.4)], 'kopru-teras':[(16.9,-.6),(18.8,-3),(20.5,-6),(24,-6.4)],
  'degirmen':[(18.8,-3),(18.2,-8),(16.4,-12.5),(12.4,-14.2)], 'fener':[(36,-7),(40,-9.4),(45.5,-10.2)], 'ahir':[(-11,11),(-18,11.6),(-24,11),(-28.5,10.5)],
  'kuyu':[(-18,11.6),(-19.5,15),(-19.8,17.6)], 'tarla':[(-6,12.4),(-5,15),(-5,18)], 'iskele':[(0,12),(5,14.5),(10,18.5),(14.4,20.6)], 'kumsal':[(10,18.5),(11.5,24),(11,29)],
  'orman':[(-24,11),(-27.2,4),(-28.6,-5),(-31.5,-13),(-34,-20),(-30.5,-28),(-23,-32),(-16.5,-32.6),(-11.4,-32.4)], 'kule':[(-6.6,-30.4),(-1,-31.4),(5,-32),(10.5,-32)], 'kule-in':[(10.5,-32),(16,-31),(20,-30),(24,-28.5),(28,-24),(29,-18),(28.5,-13)],
  'gunbatimi':[(-28.6,-5),(-36,-5.4),(-44,-3),(-50,-2)], 'gol':[(-28.6,-5),(-26.5,-11.6),(-18,-13.2),(-9.8,-15.5)], 'golbahce':[(-9.8,-15.5),(-8.2,-11.5),(4,-9.6),(5.2,-2),(6,3),(8.4,5.2)], 'ahirarka':[(-28.5,10.5),(-31,10.8)] }
GENIS={'ev-kav':1.25,'kav-kopru':1.2,'ahir':1.25,'orman':1.0,'gunbatimi':.85,'gol':.75,'golbahce':.75,'kule':.9,'kule-in':.95,'fener':1.0}
yol=np.zeros(XX.shape,np.float32); ny=gur(4,3.2,31)
for ad,P in YOL.items(): d=cizgi(P)[0]; w=GENIS.get(ad,1.0); yol=np.maximum(yol,ss(w+.38,w-.38,d+ny*.22))
taslik=lambda x,z,r: ss(r+.5,r-.6,np.hypot(XX-x,ZZ-z)+ny*.4)
yol=np.maximum.reduce([yol,taslik(-1,11.8,2.2),taslik(-28.6,10.6,2.6),taslik(-19.8,18.6,2.),taslik(12.6,-13.4,1.7),taslik(-50.5,-2,2.2)*.75,taslik(19,-3.4,1.5)])
cay=gur(5,1.3,33)
