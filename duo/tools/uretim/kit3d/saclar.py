# Saç modelleri: her işlev boş bir Kafa'yı doldurur. az 0 = alın, 180 = ense, + = karakterin solu; el = yükseklik açısı.
import numpy as np, sac
from sac import A, sph, HC
P3=lambda x,y,z:A(x,y,z)
def yol(*p): return [sph(*q) if isinstance(q,tuple) else q for q in p]
# ───────── erkek
def dalgali(K):  # Dağınık: iri, kıvrımlı, üst üste binen tutamlar
    r=np.random.default_rng(7); j=lambda a:r.uniform(-a,a); i2=lambda i:1 if i%2 else -1
    K.kep((1.06,1.10,1.065),[(0,1.300),(38,1.280),(60,1.205),(76,1.135),(100,1.08),(125,1.0),(180,.955)],ao=.42)
    B=dict(root=.80,peak=.36,uc=.8)
    for i,az in enumerate(np.linspace(118,242,9)): K.buk(az+j(3),-14,(180-az)*.35+j(10),.140,.034,.016,c=j(.6),r0=1.03,r1=1.085,rt=1.03,seg=5,tip=.02,**B)              # ense
    for i,az in enumerate(np.linspace(104,256,9)): K.buk(az+j(4),12,(180-az)*.25+j(14),.190,.046,.026,c=i2(i)*r.uniform(.5,1.0),dal2=i2(i)*-.35,r0=1.05,r1=1.17,rt=1.12,seg=6,roll=j(.2),tip=.03,**B)
    for i,az in enumerate(np.linspace(98,262,9)+6): K.buk(az+j(5),36,(180-az)*.2+j(16),.225,.052,.031,c=i2(i+1)*r.uniform(.9,1.5),dal2=i2(i)*.4,r0=1.07,r1=1.25,rt=1.21,seg=7,roll=j(.25),e=2.2,tip=.03,**B)
    for i,az in enumerate(np.linspace(92,268,8)): K.buk(az+j(6),60,(180-az)*.15+j(22),.235,.056,.034,c=i2(i)*r.uniform(1.1,1.8),dal2=i2(i)*-.45,r0=1.09,r1=1.305,rt=1.27,seg=7,roll=j(.25),e=2.2,tip=.03,**B)
    for s in (1,-1):
        for az,el in ((90,34),(108,36),(100,14)): K.buk(s*az,el,s*8+j(10),.185,.050,.026,c=s*j(.7),r0=1.05,r1=1.155,rt=1.11,seg=5,m=4,tip=.03,**B)   # yan boşlukların altı
    for i,f in enumerate((-100,-55,-15,25,65,105)): K.buk(180,74,f+j(8),.235,.058,.035,on=.16,c=i2(i)*r.uniform(1.1,1.7),dal2=i2(i)*-.4,r0=1.13,r1=1.335,rt=1.31,seg=7,roll=j(.25),e=2.0,tip=.03,**B)   # tepe girdabı
    for s in (1,-1):
        K.buk(s*72,24,s*-6,.150,.030,.018,c=s*.4,r0=1.03,r1=1.09,rt=1.03,seg=5,tip=.02,**B); K.buk(s*90,26,s*6,.150,.044,.026,c=s*-.8,r0=1.04,r1=1.17,rt=1.13,seg=6,tip=.03,**B); K.buk(s*76,48,s*2,.205,.050,.032,c=s*1.1,dal2=s*-.35,r0=1.06,r1=1.25,rt=1.20,seg=7,e=2,tip=.03,**B); K.buk(s*62,66,s*16,.215,.052,.034,c=s*-1.4,dal2=s*.4,r0=1.09,r1=1.30,rt=1.26,seg=7,e=2,tip=.03,**B)
    for f,o,b,w,c in [(128,.42,.290,.050,-1.1),(147,.50,.325,.050,.9),(163,.44,.365,.052,-1.15),(178,.52,.315,.052,1.15),(194,.46,.365,.052,-.95),(211,.50,.315,.050,1.15),(230,.42,.255,.050,1.0),(170,.24,.255,.054,1.5),(200,.26,.245,.054,-1.6),(140,.22,.24,.054,-1.4)]: K.buk(180,74,f,b,w,.031,on=o,c=c,dal2=-.35*np.sign(c),r0=1.10,r1=1.29 if o>.3 else 1.33,rt=1.15 if o>.3 else 1.29,seg=8,e=2.1,tip=.02,tepe=.42,**B)  # kâkül
    for i,az in enumerate((138,152,166,180,194,208,222)): K.buk(az,-32,(180-az)*.6+j(8),.112-.013*abs(i-3),.026,.011,c=j(.5),r0=1.012,r1=1.035,rt=1.0,seg=4,tip=.02,m=4,**B)   # ense ucu
BB=dict(root=.80,peak=.36,uc=.8)
def ense(K,r,n=7,y=-31,boy=.105,w=.026):
    n=max(n,7)
    for i,az in enumerate(180+np.linspace(-44,44,n)): K.buk(az,y,(180-az)*.6+r.uniform(-8,8),boy-.012*abs(i-n//2),w,.010,c=r.uniform(-.5,.5),r0=1.012,r1=1.035,rt=1.0,seg=4,tip=.02,m=4,**BB)
def sik(K):  # Yana taranmış: soldan ayrık, geriye akan parlak tutamlar
    r=np.random.default_rng(4); j=lambda a:r.uniform(-a,a); B=dict(root=.75,peak=.42,uc=.75,tip=.03)
    K.kep((1.045,1.075,1.055),[(0,1.290),(36,1.275),(58,1.205),(72,1.115),(82,1.10),(100,1.08),(125,1.0),(180,.955)],ao=.45)
    for i,az in enumerate(np.linspace(116,244,10)): K.buk(az+j(2),-8,(180-az)*.35+j(5),.130,.030,.012,c=j(.3),r0=1.02,r1=1.055,rt=1.01,seg=4,m=4,**B)
    for i,az in enumerate(np.linspace(108,252,10)+4): K.buk(az+j(3),14,(180-az)*.25+j(7),.165,.036,.016,c=j(.35),r0=1.03,r1=1.10,rt=1.045,seg=5,**B)
    for i,az in enumerate(np.linspace(100,260,9)): K.buk(az+j(3),40,(180-az)*.2+12+j(8),.210,.044,.021,c=.4+j(.3),r0=1.05,r1=1.165,rt=1.11,seg=6,roll=j(.12),**B)
    for s in (1,-1):
        for az,el,b in ((70,12,.105),(84,14,.090),(102,8,.120)): K.buk(s*az,el,s*16+j(5),b,.026,.011,c=s*.35,r0=1.02,r1=1.055,rt=1.015,seg=4,m=4,**B)
        for az,el,b in ((66,38,.170),(82,42,.185),(98,44,.190)): K.buk(s*az,el,s*(26 if s>0 else 14)+j(6),b,.036,.017,c=s*.45,r0=1.03,r1=1.12,rt=1.06,seg=5,**B)
    ay=[(-40,34),(-46,50),(-60,64),(-95,74),(-150,76)]  # ayrım çizgisi
    for i,(a0,e0) in enumerate(ay): K.tutam(yol((a0,e0,1.03),(a0+18,e0+13,1.20+.015*(i<3)),(a0+70 if i<3 else a0+120,min(86,e0+26),1.285-.01*i),(62+i*17,54-i*2,1.245-.012*i),(82+i*18,26-i*2,1.13)),.056,.032,seg=9,roll=j(.1),**B)
    for a0,e0,a1,e1,b in [(-36,34,-6,36,1.255),(-28,36,16,30,1.245),(-16,40,38,22,1.205),(-34,42,2,44,1.30),(-22,48,30,37,1.285),(-6,50,54,24,1.21)]: K.tutam(yol((a0,e0-4,1.05),(a0+6,e0+12,1.27),((a0+a1)/2+4,max(e0,e1)+13,1.335),(a1,e1+5,b+.03),(a1+20,e1-9,b-.05)),.044,.030,seg=9,roll=j(.15),**B)   # öndeki dalga
    for a0,e0,a1,e1 in [(-52,40,-74,10),(-62,54,-92,20),(-84,64,-116,30),(-130,70,-146,34)]: K.tutam(yol((a0+6,e0+2,1.05),(a0-4,e0-4,1.13),((a0+a1)/2,(e0+e1)/2,1.145),(a1,e1,1.09),(a1-10,e1-16,1.045)),.042,.020,seg=6,**B)
    for i,(a0,e0,a1,e1) in enumerate([(-120,70,168,46),(-130,62,-168,40),(-100,72,140,50),(-70,76,118,54),(178,80,192,36),(-150,72,-140,44)]): K.tutam(yol((a0,e0,1.08),((a0+0)*.98,e0+8,1.19),(a1,(e0+e1)/2+8,1.215),(a1+4,e1,1.18),(a1+6,e1-20,1.10)),.052,.026,seg=7,roll=j(.12),**B)
    ense(K,r,7,-30,.100,.024)
def kivircik(K):  # Kıvırcık: burgu bukleler
    r=np.random.default_rng(5); n=124; g=np.pi*(3-5**.5); K.kep((1.075,1.13,1.08),[(0,1.290),(45,1.265),(62,1.195),(80,1.13),(100,1.10),(125,1.0),(180,.955)],ao=.40)
    L=[]
    for i in range(n):
        y=1-1.62*(i+.5)/n; el=np.degrees(np.arcsin(y)); az=(np.degrees(i*g)+180)%360-180; a=abs(az)
        if el<np.interp(a,[0,40,60,74,95,120,180],[30,30,20,6,2,-22,-34]): continue
        L.append((el,az))
    for i,(el,az) in enumerate(sorted(L)):
        on=el<52 and abs(az)<62; t=np.interp(el,[-35,0,40,80],[0,.45,.85,1]); w=.028+.011*t+r.uniform(-.004,.004); c=(1 if r.random()<.5 else -1)*r.uniform(3.0,4.4)
        K.buk(az+r.uniform(-4,4),el+(14 if on else 8),r.uniform(-60,60)*(.45 if on else 1),.150+.065*t,w,w*.88,c=c*(.8 if on else 1),e=1.25,r0=1.03,r1=1.08+.19*t+r.uniform(0,.05),rt=1.05+(.13 if on else .21)*t+r.uniform(0,.04),tepe=.5,seg=7,m=4,root=.8,peak=.4,uc=.55,tip=.10,egri=1.8,roll=r.uniform(-.25,.25))
    ense(K,r,7,-31,.098,.025)
def kisa(K):  # Diken: üstte öne ve yukarı kalkan kısa tutamlar, yanlar kısa
    r=np.random.default_rng(9); j=lambda a:r.uniform(-a,a); B=dict(root=.8,peak=.35,uc=.8,tip=.03); K.ortu=.75
    K.kep((1.045,1.085,1.05),[(0,1.285),(34,1.275),(54,1.225),(66,1.14),(80,1.10),(100,1.085),(125,1.0),(180,.955)],ao=.55)
    for el,n,b,w,r1 in ((-10,9,.115,.029,1.045),(10,10,.135,.034,1.07),(31,9,.155,.040,1.115),(50,8,.150,.044,1.17)):
        for i,az in enumerate(np.linspace(98,262,n)): K.buk(az+j(5)+(el in(10,50))*9,el+j(3),(180-az)*.25+j(16),b,w*r.uniform(.85,1.15),.016,c=j(.9),r0=1.015,r1=r1,rt=r1-.01+.02*(el>30),seg=4,m=4,**B)
    for s in (1,-1):
        for az,el,b in ((68,14,.095),(80,12,.080),(93,14,.085),(66,34,.12),(82,36,.125)): K.buk(s*az,el,s*14+j(8),b,.028,.012,c=s*.3,r0=1.015,r1=1.06,rt=1.035,seg=4,m=4,**B)
    for el,azl,h in [(37,(-49,-30,-10,10,30,49),.100),(53,(-80,-54,-27,0,27,54,80),.115),(69,(-118,-72,-28,18,64,110),.118),(84,(0,120,240),.110),(64,(140,163,187,211,235),.100),(50,(118,139,160,182,204,226,246),.082)]:
        for az in azl:
            az+=j(7); c=sph(az,el+j(4),1.03); d=(c-HC)/np.linalg.norm(c-HC); on=max(0.,np.cos(np.radians(az))); f=A(.42+j(.35),.30,.72*on-.18+j(.15)) if el!=50 else A(j(.35),.55,-.35); f=f+d*(.45 if el!=50 else .30); f/=np.linalg.norm(f); H=h*r.uniform(.75,1.2)
            K.tutam([c-d*.03,c+d*H*.28+f*H*.14,c+d*H*.50+f*H*.48,c+d*H*.52+f*H*1.05],.040*r.uniform(.8,1.15),.029,seg=5,m=6,merkez=c+A(0,-.05,.0)-A(0,0,.3*(1 if on else -1)),tam=True,root=.95,peak=.14,uc=.85,tip=.03)
    ense(K,r,7,-29,.090,.023)
# ───────── kız
def D(a,y,r=1.,rx=.262,rz=.232): a=np.radians(a); return A(np.sin(a)*rx*r,y,np.cos(a)*rz*r)
UZ=dict(root=.55,peak=.55,uc=.62,tip=.05,sal=0)
def kakul(K,uc,w=.034,r=1.10,kay=0,th=.020,**k):
    g=np.random.default_rng(21)
    for i,(az,el) in enumerate(uc): q=g.uniform(.72,1.30); K.tutam(yol((az*.5+kay*.5,70,1.10),(az*.82+kay*.25,46,1.215),(az*1.0+g.uniform(-2,2),22,1.215),(az*1.03+g.uniform(-3,3),el-2*(q>1.05),r+.02)),w*q,th*(.8+.25*q),seg=6,**{**dict(root=.7,peak=.55,uc=.5,tip=.06,sal=.1,egri=2.8),**k})
def uzun(K):  # Dalgalı uzun: yandan ayrık, iri dalgalı, uçları kıvrık
    r=np.random.default_rng(3); j=lambda a:r.uniform(-a,a)
    K.kep((1.09,1.125,1.095),[(0,1.285),(28,1.262),(50,1.18),(66,1.06),(90,1.0),(120,.93),(180,.92)],ao=.42)
    for i,a in enumerate(np.linspace(104,256,8)): K.tutam([sph(a,50,1.10),sph(a,14,1.12),D(a,1.0,1.02),D(a,.88,1.0),D(a*1.0,.76,1.03),D(a+j(4),.60+j(.02)+.05*abs(a-180)/74,.97)],.064,.028,seg=10,dal=(.022,1.55,i*2.4,.014),roll=j(.15),**UZ)          # alt kat
    for i,a in enumerate(np.linspace(110,250,8)+4): K.tutam([sph(180+(a-180)*.5,80,1.13),sph(a,46,1.205),sph(a,8,1.20),D(a,.97,1.13),D(a,.86,1.08),D(a+j(3),.665+j(.035)+.03*abs(a-180)/70,1.10)],.060*r.uniform(.85,1.12),.033,seg=12,dal=(.026,1.55,i*1.9+1,.018),roll=j(.25),**UZ)      # üst kat
    for i,(a,y) in enumerate([(152,.84),(180,.77),(209,.86),(128,.90),(234,.90)]): K.tutam([sph(180+(a-180)*.6,76,1.17),sph(a,44,1.255),sph(a,10,1.245),D(a,(y+1.05)/2,1.20),D(a,y,1.17)],.046,.028,seg=9,dal=(.022,1.25,i*2.1,.012),roll=j(.25),**UZ)
    for s in (1,-1):
        o=-9
        K.tutam(yol((o+s*2,66,1.12),(o+s*14,48,1.235),(s*28-6,27,1.25),(s*47-2,8,1.215),(s*62,-10,1.15)),.050,.030,seg=8,**UZ)
        K.tutam(yol((o+s*3,72,1.13),(o+s*22,56,1.25),(s*48-4,31,1.275),(s*68,6,1.22),A(s*.262,1.02,.072),A(s*.250,.92,.092)),.060,.032,seg=9,dal=(.012,1.2,1,.006),**UZ)
        K.tutam(yol((o+s*3,76,1.13),(o+s*26,62,1.23),(s*54-4,40,1.255),(s*76,10,1.23),A(s*.266,1.02,.080),A(s*.244,.90,.104),A(s*.262,.80,.092),A(s*.226,.685,.112)),.054,.032,seg=12,dal=(.020,1.9,.6,.013),**UZ)
        K.tutam(yol((o+s*4,80,1.13),(s*52,64,1.23),(s*80,30,1.25),(s*88,2,1.22),A(s*.290,.99,.030),A(s*.264,.87,.050),A(s*.286,.77,.036),A(s*.245,.645,.054)),.058,.034,seg=12,dal=(.022,1.8,2.2,.014),**UZ)
        K.tutam(yol((o+s*4,84,1.13),(s*74,58,1.23),(s*99,24,1.24),(s*101,0,1.20),A(s*.286,.96,-.045),A(s*.266,.85,-.028),A(s*.286,.76,-.040),A(s*.246,.665,-.028)),.058,.032,seg=12,dal=(.022,1.7,3.6,.014),**UZ)
def kakullu(K):  # Düz kâkül, düz uzun saç
    r=np.random.default_rng(6); j=lambda a:r.uniform(-a,a); K.kep((1.09,1.125,1.095),[(0,1.265),(40,1.245),(56,1.13),(70,1.04),(100,1.0),(130,.93),(180,.92)],ao=.42)
    B={**UZ,'uc':.38,'peak':.70,'tip':.16,'egri':3.2}
    for i,a in enumerate(np.linspace(104,256,8)): K.tutam([sph(a,50,1.10),sph(a,12,1.12),D(a,1.0,1.02),D(a,.86,.99),D(a+j(2),.650+j(.012),.90)],.066,.018,seg=7,roll=j(.1),dal=(.005,1,i,.004),**B)
    for i,a in enumerate(np.linspace(106,254,9)+3): K.tutam([sph(180+(a-180)*.5,80,1.13),sph(a,46,1.19),sph(a,8,1.18),D(a,.96,1.09),D(a,.84,1.05),D(a+j(3),.685+j(.022),.98)],.062*r.uniform(.7,1.2),.018,seg=9,roll=j(.16),dal=(.008,1.1,i*2,.006),**B)
    for i,(a,y) in enumerate(((128,.80),(161,.74),(188,.83),(222,.77))): K.tutam([sph(180+(a-180)*.5,78,1.15),sph(a,46,1.215),sph(a,8,1.205),D(a,.98,1.13),D(a,y,1.07)],.036,.015,seg=9,roll=j(.2),dal=(.008,1,i*2.6,.005),**{**B,'uc':.7,'tip':.05})
    for i,a in enumerate((-105,-62,60,104)): K.tutam(yol((180,76,1.12),(a*.9,78,1.17),(a,56,1.215),(a,30,1.20),(a,8,1.175)),.058,.020,seg=7,**{**B,'uc':.6})
    kakul(K,[(-50,-3),(-37,3),(-25,5),(-13,3.5),(-1,6),(11,3.5),(23,5.5),(35,3.5),(50,-3)],.038)
    for s in (1,-1):
        K.tutam(yol((s*44,62,1.08),(s*62,36,1.17),(s*70,4,1.17),A(s*.246,1.0,.102),A(s*.240,.88,.108),A(s*.214,.765,.116)),.042,.024,seg=9,**B); K.tutam(yol((s*56,64,1.09),(s*82,34,1.175),(s*87,0,1.17),A(s*.270,.98,.046),A(s*.264,.85,.050),A(s*.236,.700,.056)),.054,.024,seg=9,**B); K.tutam(yol((s*70,64,1.09),(s*100,32,1.175),(s*103,-2,1.17),A(s*.272,.97,-.035),A(s*.266,.84,-.030),A(s*.240,.675,-.024)),.054,.024,seg=9,**B)
def geri(K,c,sag,r,n=9,B=None,alt=-34,ust=1.12,kivrim=0.):
    """Saçları c noktasındaki topuza/kuyruğa doğru gerilmiş tutamlar; sag: [(az, el)] kök çizgisi"""
    q=(c-HC)/sac.HR; ce=np.degrees(np.arcsin(np.clip(q[1]/np.linalg.norm(q),-1,1))); ca=np.degrees(np.arctan2(q[0],q[2])); C=sac.birim(ca,ce)
    for i,(az,el) in enumerate(sag):
        p=sac.birim(az,el); w=np.arccos(np.clip(p@C,-1,1)); P=[]
        for t in np.linspace(0,1,24): v=(np.sin((1-t)*w)*p+np.sin(t*w)*C)/np.sin(w); v=v+A(0,-.10*np.sin(t*np.pi)*kivrim,0); v/=np.linalg.norm(v); P.append(HC+v*sac.HR*(1.035+(ust-1.035)*np.sin(min(1,t*1.5)*np.pi/2)))
        K.tutam(sac.crom(P),.036+.012*min(1,w),.018,seg=7,root=.55,peak=.45,uc=.45,tip=.35,sal=0,roll=r.uniform(-.12,.12))
def atkuyrugu(K):  # At kuyruğu
    r=np.random.default_rng(12); j=lambda a:r.uniform(-a,a); c=A(0,1.300,-.215); K.kep((1.045,1.075,1.05),[(0,1.285),(40,1.258),(58,1.16),(75,1.12),(100,1.07),(130,1.0),(180,.965)],ao=.50)
    geri(K,c,[(a,e) for s in (1,-1) for a,e in ((s*78,6),(s*92,-4),(s*106,-12),(s*121,-22),(s*137,-31),(s*154,-37),(s*170,-40),(s*66,26),(s*62,44))]+[(180,-41),(-40,50),(-14,56),(14,56),(40,50)],r,kivrim=.6)
    kakul(K,[(-50,-6),(-37,5),(-25,11),(-13,14),(-1,10),(11,6),(23,3),(35,1),(48,-5)],.036,kay=10)
    for s in (1,-1): K.tutam(yol((s*50,54,1.09),(s*66,24,1.12),(s*72,-8,1.075),(s*70,-32,1.045),(s*64,-48,1.05)),.026,.018,seg=8,dal=(.007,1.3,s,.004),**{**UZ,'sal':.15}); K.tutam(yol((s*158,-30,1.02),(s*160,-42,1.07),(s*156,-56,1.05)),.014,.009,seg=4,m=4,tip=.03,sal=.2)
    T=[c,c+A(0,.066,-.070),c+A(0,.040,-.150),c+A(0,-.100,-.178),c+A(0,-.260,-.140),c+A(0,-.400,-.150),c+A(0,-.500,-.125)]; S=[0,.35,.95,1.15,1.05,.95,.45]
    for i,(x,z,kf,f) in enumerate([(0,-.034,.046,1.0),(.046,-.022,.040,.93),(-.046,-.022,.040,.96),(.070,.008,.034,.86),(-.070,.008,.034,.88),(.030,.036,.040,.95),(-.030,.036,.040,.90),(0,.020,.044,1.03),(.022,-.046,.026,.80),(-.024,-.044,.026,.74)]):
        P=np.array([t+A(x,0,z)*k for t,k in zip(T,S)]); P=sac.crom(P); P=P[:int(len(P)*min(1,f))]; K.tutam(P,kf,.028,seg=10,m=5,dal=(.013,1.5,i*1.7,.010),merkez=c+A(0,-.15,-.10),root=.40,peak=.45,uc=.62,tip=.05,sal=0,roll=np.arctan2(x,-z)*0+j(.2))
    return [K.halka(c+A(0,.030,-.022),.033,.0155,(-46,0,0))]
def kut(K):  # Küt: çene hizasında, uçları içe dönük
    r=np.random.default_rng(8); j=lambda a:r.uniform(-a,a); K.kep((1.10,1.125,1.105),[(0,1.265),(40,1.245),(56,1.13),(70,1.02),(100,.98),(130,.95),(180,.94)],ao=.42); B={**UZ,'uc':.34,'peak':.68,'tip':.30,'sal':.12,'egri':3.2}
    for i,a in enumerate(np.linspace(100,260,9)): K.tutam([sph(a,46,1.11),sph(a,10,1.15),D(a,1.02,1.10),D(a,.95,1.05),D(a,.895+j(.006),.88)],.062,.018,seg=7,roll=j(.1),**B)
    for i,a in enumerate(np.linspace(103,257,9)+3): K.tutam([sph(180+(a-180)*.5,80,1.13),sph(a,46,1.20),sph(a,10,1.235),D(a,1.03,1.235),D(a+j(3),.955,1.18),D(a+j(4),.900+j(.010),.99)],.062*r.uniform(.72,1.18),.020,seg=9,roll=j(.2),dal=(.007,.9,i*2.3,.005),**B)
    for i,(a,y) in enumerate(((122,.96),(156,.93),(184,.985),(214,.94),(240,.97))): K.tutam([sph(180+(a-180)*.5,78,1.15),sph(a,46,1.225),sph(a,10,1.26),D(a,1.03,1.25),D(a+j(5),y,1.17)],.036,.017,seg=8,roll=j(.25),dal=(.009,.9,i*2.6,.005),**{**B,'uc':.7,'tip':.05})
    for i,a in enumerate((-105,-62,60,104)): K.tutam(yol((180,76,1.12),(a*.9,78,1.17),(a,56,1.225),(a,30,1.225),(a,6,1.215)),.058,.020,seg=7,**{**B,'uc':.6})
    kakul(K,[(-51,-2),(-38,3),(-26,4),(-14,2.5),(-2,5),(10,3),(22,4.5),(35,3),(50,-2)],.038)
    for s in (1,-1):
        for a,yt in ((66,.918),(82,.905),(98,.900)): K.tutam(yol((s*(a-22),64,1.10),(s*(a-3),36,1.19),(s*a,4,1.22),D(s*a,1.0,1.19),D(s*(a-2),.945,1.15),D(s*(a-6),yt-.005,1.0)),.052,.026,seg=9,**B)
def topuz(K):  # Çift topuz: arkada ortadan ayrık, burgu topuzlar
    r=np.random.default_rng(10); j=lambda a:r.uniform(-a,a); K.kep((1.045,1.075,1.05),[(0,1.285),(40,1.258),(58,1.16),(75,1.12),(100,1.07),(130,1.0),(180,.965)],ao=.50)
    kakul(K,[(-50,-5),(-38,5),(-26,10),(-14,13),(-2,9),(10,5),(22,3),(34,1),(47,-4)],.036,kay=8)
    for s in (1,-1):
        c=A(s*.158,1.345,-.085); geri(K,c,[(s*a,e) for a,e in ((78,6),(94,-6),(111,-15),(128,-25),(146,-34),(163,-39),(177,-30),(177,-10),(177,8),(177,26),(176,44),(170,60),(62,30),(50,50),(18,58))],r,kivrim=.35)
        m=c+(c-HC)/np.linalg.norm(c-HC)*.045; n=(m-HC)/np.linalg.norm(m-HC); u=np.cross(n,A(0,0,1)); u/=np.linalg.norm(u); v=np.cross(n,u)
        for k in range(5): # burgu
            P=[]; f0=k*2*np.pi/5
            for t in np.linspace(0,1,40): f=f0+s*t*3.6; R=.074*np.cos((t*.92)*np.pi/2)**.7+.006; P.append(m+(u*np.cos(f)+v*np.sin(f))*R+n*(-.030+.090*np.sin(t*np.pi/2)))
            K.tutam(sac.crom(P),.034,.024,seg=8,merkez=m-n*.02,root=.8,peak=.35,uc=.45,tip=.25,sal=0)
        K.tutam(yol((s*50,54,1.09),(s*65,26,1.12),(s*72,-8,1.075),(s*69,-34,1.045),(s*62,-50,1.05)),.026,.018,seg=8,dal=(.007,1.3,s,.004),**{**UZ,'sal':.15}); K.tutam(yol((s*165,-32,1.02),(s*167,-44,1.06),(s*163,-56,1.04)),.013,.009,seg=4,m=4,tip=.03,sal=.2)
SAC={'boy':{'dalgali':dalgali,'sik':sik,'kivircik':kivircik,'kisa':kisa},'girl':{'uzun':uzun,'kakullu':kakullu,'atkuyrugu':atkuyrugu,'kut':kut,'topuz':topuz}}
