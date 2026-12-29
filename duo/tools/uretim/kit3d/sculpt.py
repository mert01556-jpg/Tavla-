import sys, json, zlib, time
sys.path.insert(0,'/tmp/claude-0/s/958485513561/scratchpad/kit3d')
from sdf import *
from deci import decimate,weld
KIND=sys.argv[1]; ONLY=set(sys.argv[2].split(',')) if len(sys.argv)>2 and sys.argv[2] else None
G=KIND=='girl'; B=not G
HC=A(0,1.135,0); HR=A(.256,.235,.236) if B else A(.254,.236,.234)
def sph(az,el,r=1.):
    a,e=np.radians(az),np.radians(el); return HC+A(np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e))*HR*r
ADIR=A(.80,-.60,0); SH=A(.112 if B else .100,.800,-.002); L1,L2=.150,.140; EL=SH+ADIR*L1; WR=EL+ADIR*L2+A(0,0,.008)
HIP=A(.064,.47,0); KN=A(.068,.262,.008); AN=A(.070,.072,-.010)
BONES=[('hips',-1,(0,.50,0)),('spine',0,(0,.58,0)),('chest',1,(0,.70,0)),('neck',2,(0,.865,-.005)),('head',3,(0,.925,-.005)),
 ('armL',2,SH),('foreL',5,EL),('handL',6,WR),('armR',2,SH*A(-1,1,1)),('foreR',8,EL*A(-1,1,1)),('handR',9,WR*A(-1,1,1)),
 ('thighL',0,HIP),('shinL',11,KN),('footL',12,AN),('thighR',0,HIP*A(-1,1,1)),('shinR',14,KN*A(-1,1,1)),('footR',15,AN*A(-1,1,1)),
 ('hair1',4,(0,1.02,-.20)),('hair2',17,(0,.86,-.215)),('lockL',4,(.215,1.04,.06)),('lockR',4,(-.215,1.04,.06))]
# ───────── beden
def headf():
    f=U(.10,ell(HC,HR),ell((0,1.035,.030),(.206,.128,.188) if B else (.200,.126,.186)))
    f=U(.05,f,ell((0,.948,.090),(.070,.044,.082) if B else (.060,.042,.078)))
    f=U(.022,f,ell((0,1.020,.226),(.0135,.0120,.020)))
    ear=Sub(.012,ell((.262,1.058,-.012),(.030,.050,.036),(0,18,-8)),ell((.292,1.060,.006),(.020,.032,.022),(0,18,-8)))
    return U(.018,f,mirror(ear))
HEAD=headf(); NECK=U(.03,cone((0,.80,-.006),(0,.95,-.004),.052 if B else .046,.050 if B else .044),ell((0,.812,-.004),(.085,.045,.06)))
if B: TORSO=U(.06,ell((0,.735,0),(.122,.115,.092)),ell((0,.61,0),(.110,.10,.088)),ell((0,.515,0),(.118,.085,.094)))
else: TORSO=U(.06,ell((0,.735,.0),(.106,.112,.085)),ell((0,.615,0),(.090,.10,.077)),ell((0,.51,0),(.115,.08,.093)))
RA=(.047,.041,.036) if B else (.042,.037,.032)
ARM=mirror(chain([SH,EL,WR],RA)); ARMS=U(.03,TORSO,ARM)
# el: avuç + 4 parmak + başparmak (hafif kıvrık, eldiven gibi yumuşak)
def handf(grow=0):
    s=.94 if G else 1.0; d=ADIR/np.linalg.norm(ADIR); up=np.cross(d,A(0,0,1)); up/=np.linalg.norm(up); f=A(0,0,1)
    if up[1]<0: up=-up
    c=WR+d*.034; M=np.stack([d,up,f],1).astype(np.float32)
    def loc(P): return ((P-c)@M)/s
    def g(P):
        q=loc(P); r=ell((0,0,0),(.040,.024,.036))(q)
        for i,(z,l) in enumerate([(.0245,.030),(.0085,.035),(-.0085,.033),(-.0245,.026)]):
            r=smin(r,chain([(.022,.002,z*.86),(.036+l*.35,-.004,z*.98),(.034+l*.85,-.018,z)],[.0128,.0122,.0108])(q),.007)
        r=smin(r,chain([(-.012,-.002,.024),(.010,-.007,.044),(.028,-.014,.047)],[.0135,.0125,.0112])(q),.010)
        r=smin(r,cone((-.05,0,-.002),(-.01,0,0),.030,.029)(q),.012); return r*s-grow
    return mirror(g)
LEG=mirror(chain([HIP,KN,AN],(.066,.051,.040) if B else (.063,.047,.035),0))
CALF=mirror(ell((.069,.185,-.012),(.046,.07,.046) if B else (.042,.07,.042)))
LEGS=U(.02,LEG,CALF)
yb=lambda y0,y1: (lambda P: np.maximum(y0-P[:,1],P[:,1]-y1))
def armS(P):  # kol ekseni boyunca konum (işaretsiz)
    Q=P.copy();Q[:,0]=np.abs(Q[:,0]);return (Q-SH)@ADIR
armcut=lambda s0,s1:(lambda P:np.maximum(s0-armS(P),armS(P)-s1))
folds=lambda P: .0028*np.sin(P[:,1]*95+np.sin(P[:,0]*24+1.3)*2.2+P[:,2]*20)*np.clip((.66-P[:,1])*9,0,1)*np.clip((P[:,1]-.44)*12,0,1)
def elbowf(P):
    s=armS(P)-L1; return .0032*np.cos(s*150)*np.exp(-(s/.05)**2)
HIPF=ell((0,.505,-.002),(.122,.085,.098) if B else (.121,.08,.099)); TH=U(.05,TORSO,HIPF)
def cloth(off,arm,hem,armoff=None,k=.035,fold=1,flare=0,neck=.875):
    ao=armoff if armoff is not None else off
    def f(P):
        t=(TH(P)-off-.012*np.clip((.60-P[:,1])/.09,0,1) if hem<.5 else TORSO(P)-off)-flare*np.clip((.66-P[:,1])/.2,0,1)**1.5
        a=ARM(P)-ao-(.006*np.clip((armS(P)-arm+.05)/.06,0,1)); a=smax(a,armS(P)-arm,.010); r=smin(t,a,k)
        r=smin(r,cone((-.085,.822,-.004),(.085,.822,-.004),.036+off*.5,.036+off*.5)(P),.03)
        r=smax(r,hem-P[:,1],.012); r=smax(r,P[:,1]-neck,.012); return r-(folds(P)+elbowf(P))*fold
    return f
COLLAR=lambda R,r,y=.862,sy=1.2,tilt=10: torus((0,y,.002),R,r,(tilt,0,0),sy)
def cuffs(s,R,r,sy=1.6):
    c=SH+ADIR*s; ang=np.degrees(np.arctan2(ADIR[0],-ADIR[1])); return mirror(torus(c,R,r,(0,0,ang),sy))
# ───────── saç
CAPS={}
def cap(scale,ylim,k=.02,extra=None):
    e=ell(HC+A(0,.006,-.006),HR*A(*scale))
    if extra: e=U(.04,e,*extra)
    ys=np.array(ylim,float)
    def f(P):
        a=np.degrees(np.arctan2(np.abs(P[:,0]),P[:,2]-HC[2])); y=np.interp(a,ys[:,0],ys[:,1]); return smax(e(P),(y-P[:,1])*.85,k)
    return f
def L(path,w,th,**k): return lock([sph(*p) if len(p)==3 else A(*p[1:]) for p in path],w,th,HC,**k)
P3=lambda x,y,z:(0,x,y,z)
R=np.random.default_rng(5)
def hair_boy_dalgali():  # dağınık, kâküllü (Can)
    ls=[]
    for az,el,w,r_ in [(-60,-6,.050,1.14),(-41,4,.062,1.15),(-20,-1,.066,1.15),(3,9,.058,1.15),(24,1,.066,1.16),(44,7,.058,1.15),(62,-6,.05,1.14)]: ls.append(L([(az*.35+22,72,1.14),(az*.72+16,46,1.31),(az+5,22,1.29),(az-4,el,r_-.02)],w,.040,peak=.42,tip=.04))
    for s in (1,-1):
        ls.append(L([(s*62,48,1.16),(s*76,18,1.20),(s*78,-10,1.09),(s*74,-28,1.02)],.040,.028,tip=.05)); ls.append(L([(s*82,56,1.16),(s*98,24,1.27),(s*108,-3,1.30)],.070,.040,tip=.04)); ls.append(L([(s*92,30,1.14),(s*108,2,1.20),(s*116,-22,1.20)],.062,.034,tip=.04))
    for az in range(122,250,23): ls.append(L([(az,42,1.12),(az+3,8,1.20),(az+5,-24,1.16),(az+8,-48,1.16)],.062,.032,tip=.05))
    for az in range(116,262,27): ls.append(L([(az+10,64,1.14),(az+4,32,1.27),(az-4,0,1.33)],.066,.038,tip=.04))
    for az,e in ((-58,40),(-22,46),(14,48),(50,42),(88,34),(-92,34)): ls.append(L([(172,70,1.12),(az*.8+18,82,1.24),(az+8,60,1.31),(az+2,e-6,1.30)],.068,.036,tip=.08))
    ls.append(L([P3(.0,1.40,-.05),P3(.022,1.475,-.045),P3(-.008,1.522,-.012),P3(-.050,1.512,.018)],.024,.021,tip=.03)); ls.append(L([P3(.03,1.40,-.06),P3(.066,1.455,-.06),P3(.104,1.452,-.05)],.026,.021,tip=.05))
    return U(.008,cap((1.11,1.17,1.12),[(0,1.265),(40,1.245),(62,1.17),(80,1.12),(100,1.09),(125,1.0),(180,.955)]),*ls)
def hair_boy_sik():  # yana taranmış, hacimli (posterdeki Can)
    ls=[]
    for i,(a0,a1,e1,r) in enumerate([(-44,-6,33,1.24),(-34,14,36,1.27),(-24,32,34,1.26),(-12,48,28,1.22),(4,62,20,1.17)]): ls.append(L([(a0,30,1.06),(a0+8,50,1.26+.02*(i<3)),(a1,56,1.30),(a1+16,e1,r),(a1+30,e1-14,r-.07)],.064,.040,tip=.12,peak=.5))
    for i,(a0,e) in enumerate([(-40,60),(-10,70),(30,72)]): ls.append(L([(a0-6,44,1.12),(a0+20,68,1.24),(a0+80,70,1.20),(a0+118,44,1.13)],.075,.034,tip=.1))
    for s in (1,-1):
        for az,e in ((74,-20),(98,2),(118,-20)): ls.append(L([(s*(az-10),44,1.08),(s*az,16,1.10),(s*(az+3),e,1.05)],.05,.018,tip=.1))
    for az in range(128,244,19): ls.append(L([(az,54,1.10),(az+2,14,1.13),(az+3,-22,1.07),(az+4,-42,1.02)],.056,.020,tip=.1))
    return U(.007,cap((1.05,1.09,1.075),[(0,1.265),(34,1.255),(58,1.195),(70,1.10),(80,1.09),(100,1.08),(125,1.0),(180,.96)]),*ls)
def hair_boy_kivircik():
    ls=[]; r=np.random.default_rng(3); n=66; g=np.pi*(3-5**.5)
    for i in range(n):
        y=1-1.45*i/n; el=np.degrees(np.arcsin(max(-1,y))); az=(np.degrees(i*g)+180)%360-180; a=abs(az)
        lim=np.interp(a,[0,45,65,80,105,130,180],[24,22,6,2,-4,-30,-40])
        if el<lim: continue
        c=sph(az,el,1.13+.05*r.random()); R0=.036+.010*r.random(); ls.append(near(ell(c,(R0*1.2,R0*1.05,R0*1.2)),c,.09)); q=c+(r.random(3)-.5)*.03; d=(c-HC); d/=np.linalg.norm(d); ls.append(near(ell(q+d*.022,(R0*.72,R0*.66,R0*.72)),c,.09))
    return U(.012,cap((1.09,1.13,1.10),[(0,1.255),(45,1.24),(62,1.16),(80,1.13),(100,1.10),(125,1.0),(180,.96)]),*ls)
def hair_boy_kisa():  # yanları kısa, üstü dağınık diken
    ls=[]; r=np.random.default_rng(8)
    for j,(el,n,h_) in enumerate([(34,6,.075),(50,6,.085),(66,5,.09),(82,4,.09)]):
        for i in range(n):
            az=(i-(n-1)/2)*(24 if j<3 else 40)+r.uniform(-5,5)+(6 if j%2 else -6); c=sph(az,el,1.05); d=(c-HC); d/=np.linalg.norm(d); f=A(.35+r.uniform(-.2,.2),.45,.55-.25*j); q=c+d*h_*.62+f*h_*.35; e_=c+d*h_*.95+f*h_*1.05; ls.append(lock([c-d*.03,c+d*.02,q,e_],.040,.028,HC-A(0,0,.2),ex=1.8,tip=.04,root=.9,peak=.25,n=14))
    for az,el in ((105,60),(140,56),(180,55),(220,56),(255,60)): ls.append(L([(az,el+22,1.10),(az,el+6,1.20),(az,el-10,1.17),(az,el-24,1.09)],.066,.026,tip=.2,peak=.4))
    return U(.012,cap((1.075,1.135,1.075),[(0,1.270),(34,1.262),(54,1.225),(64,1.13),(80,1.09),(100,1.08),(125,1.01),(180,.965)]),*ls)
def bangs(ls,tips,w=.052,r=1.10,part=0):
    for az,el in tips: ls.append(L([(az*.5+part*.5,68,1.12),(az*.8+part*.25,44,1.235),(az,20,1.225),(az*1.02,el,r+.02)],w*1.06,.032,tip=.10,peak=.55))
def backmass(ybot,w,zc=-.115,th=.115): return U(.05,ell((0,(1.12+ybot)/2,zc),(w,(1.17-ybot)/2+.02,th)))
def hair_girl_uzun():  # ortadan/yandan ayrık, dalgalı uzun (Elif)
    ls=[]
    for s in (1,-1):
        o=-7*(s>0)+(-7)*(s<0)
        ls.append(L([(-9+s*2,66,1.13),(-9+s*13,48,1.24),(s*27-7,27,1.25),(s*46-2,8,1.21),(s*63,-9,1.17)],.060,.036,tip=.12,peak=.5)); ls.append(L([(-9+s*3,70,1.14),(-9+s*20,54,1.25),(s*46-4,30,1.27),(s*62,6,1.24),(s*71,-16,1.17)],.058,.036,tip=.12,peak=.5))
        ls.append(L([(-9+s*3,74,1.13),(-9+s*24,62,1.23),(s*52-4,40,1.25),(s*72,10,1.23),P3(s*.258,1.02,.092),P3(s*.232,.90,.112),P3(s*.252,.80,.098),P3(s*.222,.715,.112)],.062,.036,tip=.12,peak=.55,n=30))
        ls.append(L([(-9+s*4,82,1.13),(s*66,58,1.23),(s*92,20,1.23),P3(s*.285,1.02,.0),P3(s*.262,.88,.028),P3(s*.29,.78,.012),P3(s*.25,.69,.025)],.070,.040,tip=.12,peak=.55,n=30))
        for a,z,yb_ in ((118,-.085,.66),(143,-.155,.63),(167,-.20,.61)): x=s*np.interp(a,[118,167],[.265,.075]); ls.append(L([(s*a*.8,72,1.10),(s*a,36,1.17),(s*a,2,1.17),P3(x,.95,z-.03),P3(x*.86,.84,z-.052),P3(x*1.02,.74,z-.035),P3(x*.86,yb_,z-.045)],.072,.036,tip=.14,peak=.6,n=30))
    return U(.007,cap((1.11,1.145,1.115),[(0,1.275),(28,1.245),(50,1.16),(66,1.05),(90,1.0),(120,.9),(180,.86)]),Int(.02,backmass(.68,.215),lambda P:P[:,2]+.035),*ls)
def hair_girl_kakullu():  # düz kâkül + uzun düz
    ls=[]; bangs(ls,[(-46,-2),(-31,6),(-15,3.5),(1,7),(17,3.5),(32,6),(47,-2)],.046)
    for s in (1,-1):
        ls.append(L([(s*42,60,1.08),(s*60,34,1.18),(s*66,2,1.17),P3(s*.236,1.0,.112),P3(s*.232,.88,.118),P3(s*.205,.775,.125)],.042,.032,tip=.12,peak=.6,n=28)); ls.append(L([(s*60,62,1.09),(s*88,30,1.17),(s*92,-4,1.17),P3(s*.272,.98,.02),P3(s*.27,.84,.02),P3(s*.235,.715,.03)],.062,.036,tip=.16,peak=.65,n=28))
        for a,z in ((116,-.08),(142,-.155),(166,-.195)): x=s*np.interp(a,[116,166],[.258,.07]); ls.append(L([(s*a*.8,72,1.10),(s*a,36,1.16),(s*a,0,1.15),P3(x,.93,z-.03),P3(x,.80,z-.045),P3(x*.9,.655,z-.035)],.068,.034,tip=.2,peak=.65,n=28))
    for az in (-60,-24,12,48,84,-96): ls.append(L([(180,74,1.11),(az*.8,82,1.165),(az,58,1.195),(az,36,1.18)],.070,.024,tip=.2))
    return U(.007,cap((1.105,1.14,1.11),[(0,1.255),(40,1.235),(56,1.12),(70,1.03),(100,1.0),(130,.9),(180,.86)]),Int(.02,backmass(.70,.21),lambda P:P[:,2]+.03),*ls)
def hair_girl_atkuyrugu():
    ls=[]; bangs(ls,[(-50,-4),(-34,8),(-18,14),(6,7),(24,3),(43,-3)],.048,part=10)
    for s in (1,-1):
        ls.append(L([(s*52,52,1.10),(s*66,24,1.14),(s*70,-8,1.12),(s*66,-34,1.10),(s*60,-46,1.10)],.032,.024,tip=.06,peak=.4))
        for a,e in ((82,8),(104,-8),(128,-24),(154,-34),(176,-36)): ls.append(L([(s*a,e,1.045),(s*(a+8),e*.4+22,1.11),(s*(150),46,1.12),(s*172,50,1.08)],.060,.020,tip=.4,root=.35))
    for az in (-70,-36,0,36,70): ls.append(L([(az,38,1.08),(az*.8,64,1.13),(az*.4+(180 if False else 0),84,1.13),(180,64,1.09)],.066,.020,tip=.35))
    c=A(0,1.30,-.225); T=[c,c+A(0,.075,-.085),c+A(0,.02,-.175),c+A(0,-.14,-.185),c+A(0,-.30,-.135),c+A(0,-.42,-.155)]
    for dx,w,f in ((0,.082,1),(.055,.055,.92),(-.055,.055,.92),(.02,.06,.84),(-.03,.055,.8)): ls.append(lock([p*A(1,1,1)+A(dx*(i>0)*(1 if i<4 else .7),0,(-.03 if f==1 else .012)*(i>1)) for i,p in enumerate(T[:-1])]+[T[-2]+(T[-1]-T[-2])*(f-.6)*2.5+A(dx*.6,0,0)],w,.045,(0,1.05,-.16),tip=.1,peak=.5,n=28))
    ls.append(torus((0,1.325,-.238),.034,.017,(-48,0,0),1.2))
    return U(.006,cap((1.08,1.105,1.08),[(0,1.262),(40,1.235),(58,1.13),(75,1.10),(100,1.05),(130,.99),(180,.95)]),*ls)
def hair_girl_kut():  # çene hizası küt
    ls=[]; bangs(ls,[(-47,-1),(-31,5),(-15,2.5),(1,5),(17,2.5),(32,5),(48,-1)],.047)
    for s in (1,-1):
        ls.append(L([(s*46,60,1.08),(s*62,34,1.19),(s*68,4,1.21),P3(s*.258,1.0,.10),P3(s*.222,.905,.128)],.05,.036,tip=.2,peak=.65)); ls.append(L([(s*66,62,1.09),(s*90,30,1.19),(s*92,-2,1.23),P3(s*.295,.98,.01),P3(s*.248,.885,.035)],.07,.04,tip=.24,peak=.65))
        for a,z in ((116,-.10),(142,-.18),(167,-.22)): x=s*np.interp(a,[116,167],[.27,.075]); ls.append(L([(s*a*.8,72,1.10),(s*a,36,1.18),(s*a,2,1.22),P3(x,.98,z-.045),P3(x*.86,.885,z-.01)],.07,.038,tip=.28,peak=.65))
    for az in (-60,-24,12,48,84,-96): ls.append(L([(180,74,1.11),(az*.8,82,1.165),(az,58,1.195),(az,36,1.18)],.070,.024,tip=.2))
    return U(.007,cap((1.115,1.14,1.12),[(0,1.255),(40,1.235),(56,1.12),(70,1.0),(100,.96),(130,.93),(180,.915)]),*ls)
def hair_girl_topuz():  # iki topuz
    ls=[]; bangs(ls,[(-48,-3),(-32,7),(-15,12),(8,5),(26,3),(45,-3)],.048,part=8)
    for s in (1,-1):
        c=A(s*.165,1.375,-.075); ls.append(ell(c,(.082,.076,.078)))
        for j in range(3): ls.append(torus(c,.050,.034,(j*60,0,s*35+j*50)))
        ls.append(L([(s*50,54,1.10),(s*64,26,1.15),(s*69,-8,1.12),(s*65,-38,1.10),(s*58,-52,1.12)],.032,.024,tip=.06,peak=.4))
        for a,e in ((80,6),(106,-10),(132,-28),(160,-36)): ls.append(L([(s*a,e,1.045),(s*(a+2),e*.5+20,1.11),(s*(112+a*.12),42,1.12),(s*115,54,1.10)],.060,.020,tip=.4,root=.35))
    for az in (-60,-25,25,60): ls.append(L([(az,38,1.08),(az*.95,62,1.13),(np.sign(az)*70,74,1.10)],.062,.018,tip=.3))
    return U(.007,cap((1.08,1.105,1.08),[(0,1.262),(40,1.235),(58,1.13),(75,1.10),(100,1.05),(130,.99),(180,.95)]),*ls)
HB=[(-.42,.58,-.54),(.42,1.57,.36)]
HAIR={'dalgali':hair_boy_dalgali,'sik':hair_boy_sik,'kivircik':hair_boy_kivircik,'kisa':hair_boy_kisa} if B else {'uzun':hair_girl_uzun,'kakullu':hair_girl_kakullu,'atkuyrugu':hair_girl_atkuyrugu,'kut':hair_girl_kut,'topuz':hair_girl_topuz}
# ───────── giysiler: (parça, bölge, f, sınır, voksel, üçgen, ağırlık türü)
O=[]
def add(part,zone,f,lo,hi,h,tri,wt):
    tri=int(tri*(.84 if tri>=700 else .9)); O.append((part,zone,f,lo,hi,h,tri,wt))
TB=[(-.36,.40,-.17),(.36,.90,.17)]; HB2=[(-.46,.48,-.09),(.46,.80,.10)]
add('head','skin',HEAD,(-.30,.87,-.26),(.30,1.38,.27),.0055,1400,'head')
add('neck','skin',NECK,(-.1,.76,-.08),(.1,.95,.07),.007,150,'neck')
add('arms','skin',Int(.004,ARM,armcut(-.02,L1+L2+.004)),(-.36,.55,-.07),(.36,.86,.07),.007,360,'arm')
add('hands','skin',handf(),*HB2,.0042,960,'arm')
add('legs','skin',LEGS,(-.15,.03,-.09),(.15,.56,.09),.007,440,'leg')
for n,f in HAIR.items(): add('hair:'+n,'hair',f(),*HB,.0062,(2900 if n!='kivircik' else 3200) if B else 3100,'hair')
TOP=lambda n,z,f,tri,h=.0062,b=TB,w='body': add('top:'+n,z,f,*b,h,tri,w)
NR=.062 if B else .056; LS=L1+L2-.006; o=.012
TOP('tisort','main',cloth(o,L1*.72,.462,.014),900); TOP('tisort','trim',U(0,COLLAR(NR,.0088),),160,.005,[(-.1,.8,-.09),(.1,.9,.1)]); TOP('tisort','trim',Int(.003,cloth(o+.0035,L1*.72+.003,.459,.0175,fold=0),lambda P:np.maximum(L1*.72-.018-armS(P),ARM(P)-.05)),160,.0055)
TOP('kazak','main',cloth(.018,LS-.02,.482,.017,fold=.6),1000); TOP('kazak','trim',U(0,COLLAR(NR+.003,.0145,.866,1.35)),220,.005,[(-.11,.8,-.1),(.11,.91,.11)]); TOP('kazak','trim',U(0,Int(.008,cloth(.016,LS,.452,fold=0),lambda P:P[:,1]-.494)),300,.006); TOP('kazak','trim',cuffs(LS-.008,RA[2]+.004,.0125,1.7),280,.0055)
def hood(P):
    e=smax(ell((0,.862,-.095),(.128,.075,.082),(28,0,0))(P),-ell((0,.915,-.082),(.092,.06,.062),(22,0,0))(P),.02); return smin(e,torus((0,.868,-.012),.088,.024,(16,0,0),1.25)(P),.03)
TOP('kapuson','main',cloth(.020,LS-.018,.478,.019,k=.045),1050); TOP('kapuson','main',hood,560,.006,[(-.16,.76,-.2),(.16,.97,.12)]); TOP('kapuson','trim',U(0,Int(.008,cloth(.017,LS,.450,fold=0),lambda P:P[:,1]-.488)),260,.006); TOP('kapuson','trim',cuffs(LS-.008,RA[2]+.005,.0128,1.7),260,.0055)
def onsurf(f,off,region): return Int(.004,Off(f,off),region)
kz=cloth(.020,LS-.018,.478,.019,k=.045,fold=0); TOP('kapuson','trim',onsurf(kz,.007,Int(.012,box((0,.565,.12),(.078,.050,.06),.012),lambda P:(np.abs(P[:,0])-.076+np.clip(P[:,1]-.56,0,1)*.7))),220,.0052)
TOP('kapuson','accent',mirror(U(.004,chain([(.030,.835,.098),(.031,.79,.1095),(.029,.735,.1145)],[.0052]*3),ell((.029,.728,.1145),(.0075,.011,.0075)))),180,.0032,[(-.06,.70,.08),(.06,.86,.14)])
# ceket: önü açık + iç tişört
jk=cloth(.022,LS+.002,.470,.019,k=.045,neck=.868); vopen=lambda P:np.where(P[:,2]>0,.036+.030*np.clip((P[:,1]-.70)/.14,0,1)-np.abs(P[:,0]),-.2)
TOP('ceket','main',lambda P:smax(jk(P),vopen(P),.008),1250); TOP('ceket','inner',Int(.004,cloth(.008,.02,.482,.0,fold=0),lambda P:np.maximum(np.abs(P[:,0])-.080,-P[:,2])),260,.006); TOP('ceket','inner',COLLAR(NR-.004,.0085,.858),150,.005,[(-.1,.8,-.09),(.1,.9,.1)])
def lapel(P):
    r=smax(np.abs(torus((0,.858,-.004),.078,.0,(17,0,0))(P)-.024)-.0062,.852-P[:,1]+P[:,2]*.10,.006); return smax(r,np.where(P[:,2]>0,.040-np.abs(P[:,0]),-1),.006)
TOP('ceket','trim',lapel,420,.0045,[(-.13,.8,-.12),(.13,.92,.12)]); TOP('ceket','trim',cuffs(LS-.006,RA[2]+.008,.0115,1.8),240,.0055); TOP('ceket','accent',U(0,*[ell((s*.052,y,.1135-.0*(y)),(.0072,.0072,.005)) for y in (.70,.63,.56) for s in (1,)]),120,.0026,[(.03,.54,.09),(.08,.73,.135)])
# gömlek: yaka + pat + düğme, kolları kıvrık
gm=cloth(.015,L1+.052,.462,.016,flare=.006,neck=.862); TOP('gomlek','main',gm,1050)
def shcol(P):
    a=smax(np.abs(torus((0,.868,.002),.060 if B else .054,.0,(12,0,0))(P)-.017)-.0055,.842-P[:,1]+P[:,2]*.12,.005)
    pt=mirror(lock([(.012,.862,.060),(.040,.848,.080),(.052,.815,.092)],.024,.006,(0,.80,0),ex=2.6,tip=.25,root=.8))(P); return smax(smin(a,pt,.006),np.where(P[:,2]>0,.008-np.abs(P[:,0]),-1),.004)
TOP('gomlek','trim',shcol,480,.004,[(-.11,.78,-.1),(.11,.91,.13)]); TOP('gomlek','trim',onsurf(gm,.004,lambda P:np.maximum(np.maximum(np.abs(P[:,0])-.0115,-P[:,2]),P[:,1]-.845)),200,.0062); TOP('gomlek','trim',cuffs(L1+.048,RA[1]+.011,.0098,2.0),260,.0055)
zsurf=lambda f,y: brent(f,y)
def brent(f,y,x=0.):
    z=np.linspace(0,.2,400); d=f(np.stack([np.full(400,x),np.full(400,y),z],1).astype(np.float32)); return float(z[np.where(d<0)[0][-1]])
TOP('gomlek','accent',U(0,*[ell((0,y,brent(gm,y)+.005),(.0062,.0062,.0045)) for y in (.80,.735,.67,.605,.54)]),200,.0024,[(-.012,.52,.05),(.012,.82,.14)])
if G:
    def skirtf(y0,y1,r0,r1,n,amp,rag=0,zs=.88):
        def f(P):
            t=np.clip((y0-P[:,1])/(y0-y1),0,1.2); a=np.arctan2(P[:,0],P[:,2]/zs); R_=np.hypot(P[:,0],P[:,2]/zs); r=r0+(r1-r0)*t**.8+amp*t*np.cos(a*n)+ .3*amp*t*np.cos(a*n*2+.6)
            d=(R_-r)*.86; return smax(smax(d,(y1+rag*np.cos(a*n)-P[:,1]),.010),P[:,1]-y0,.012)
        return f
    SB=[(-.27,.25,-.25),(.27,.66,.25)]
    def puff(P): return mirror(ell(SH+ADIR*.042+A(0,.004,0),(.066,.056,.064),(0,0,-37)))(P)-.0025*np.cos(np.arctan2(P[:,2],P[:,1]-.775)*11)
    bod=lambda n: cloth(.010,.02,n,.004,k=.03,fold=.4)
    TOP('elbise','main',bod(.555),620); TOP('elbise','main',puff,420,.0055,[(-.25,.66,-.09),(.25,.87,.09)])
    sk=skirtf(.600,.335,.088,.205,11,.0095); TOP('elbise','main',sk,1100,.0062,SB,'skirt'); TOP('elbise','trim',Int(.004,Off(sk,.0038),lambda P:P[:,1]-.356),420,.0055,SB,'skirt'); TOP('elbise','trim',mirror(torus(SH+ADIR*.082,.043,.0085,(0,0,53),1.3)),260,.005,[(-.25,.66,-.09),(.25,.87,.09)])
    TOP('elbise','accent',torus((0,.592,0),.0905,.0125,(0,0,0),1.25,1.1),240,.0055,[(-.13,.56,-.12),(.13,.62,.12)])
    TOP('elbise','trim',shcol,440,.004,[(-.11,.78,-.1),(.11,.91,.13)])
    def bow(c,s): 
        c=A(*c); return U(.004*s,mirror(lambda P:lock([(.002,0,.004),(.022,.008,.006),(.040,.004,-.002)],.018,.010,(0,0,-.1),ex=2,tip=.75,root=.3,peak=.7)(P)),ell((0,0,.008),(.0095,.0105,.009)),mirror(lock([(.004,-.004,.004),(.014,-.022,.006),(.022,-.040,.002)],.0095,.005,(0,0,-.1),ex=2.4,tip=.7,root=.5)))
    def placed(f,c,s,rot=(0,0,0)):
        c=A(*c); M=rotm(rot); return lambda P:f(((P-c)@M)/s)*s
    BOW=bow((0,0,0),1); TOP('elbise','accent',placed(BOW,(0,.822,.098),1.0,(-14,0,0)),420,.0032,[(-.06,.76,.06),(.06,.86,.14)])
    # askılı etekli bluz: kabarık kollu bluz (altına etek/kot)
    TOP('bluz','main',cloth(.013,LS-.022,.505,.017,flare=.004),860); TOP('bluz','main',mirror(lambda P:ell(SH+ADIR*(LS-.055),(.056,.05,.052),(0,0,-37))(P)-.002*np.cos(np.arctan2(P[:,2],P[:,1]-.62)*9)),380,.0055,[(-.4,.52,-.09),(.4,.78,.1)]); TOP('bluz','trim',cuffs(LS-.010,RA[2]+.002,.0105,1.5),240,.005); TOP('bluz','trim',shcol,440,.004,[(-.11,.78,-.1),(.11,.91,.13)]); TOP('bluz','accent',placed(BOW,(0,.822,.096),1.15,(-14,0,0)),420,.0034,[(-.07,.75,.05),(.07,.87,.15)])
    # hırka: uzun, açık önlü + iç
    hk=cloth(.021,LS,.420,.019,k=.045,flare=.012,neck=.862); vo=lambda P:np.where(P[:,2]>0,.028+.042*np.clip((P[:,1]-.66)/.17,0,1)-np.abs(P[:,0]),-.2)
    TOP('hirka','main',lambda P:smax(hk(P),vo(P),.008),1250); TOP('hirka','trim',Int(.003,Off(hk,.0045),lambda P:np.where(P[:,2]>0,np.maximum(np.abs(vo(P)+.010)-.012,.0-P[:,2]),1)),420,.0052); TOP('hirka','inner',Int(.004,cloth(.008,.02,.482,.0,fold=0),lambda P:np.maximum(np.abs(P[:,0])-.080,-P[:,2])),260,.006); TOP('hirka','trim',cuffs(LS-.008,RA[2]+.005,.012,1.7),260,.0055)
# alt
PB=[(-.17,.02,-.15),(.17,.60,.15)]
def pants(off,yend,flare=0,k=.022):
    def f(P):
        l=LEGS(P)-off-flare*np.clip((.42-P[:,1])/.3,0,1); r=smin(l,HIPF(P)-off,.035); r=smax(r,yend-P[:,1],.008); r=smax(r,P[:,1]-.565,.01)
        s=np.abs(P[:,0])-.0; crease=-.004*np.exp(-(P[:,0]/.007)**2)*np.clip((P[:,1]-.40)*14,0,1)*(np.abs(P[:,2])>.03)
        w=.0026*np.sin(P[:,1]*120+P[:,0]*30)*(np.exp(-((P[:,1]-.262)/.05)**2)+np.exp(-((P[:,1]-.105)/.035)**2)); return r-crease-w
    return f
add('bottom:kot','main',pants(.013,.085,.004),*PB,.0062,1100,'leg'); add('bottom:kot','trim',mirror(torus((.0695,.100,-.008),.0525 if B else .0480,.0120,(0,0,0),1.8)),(-.15,.05,-.09),(.15,.14,.08),.0055,360,'leg')
BELT=torus((0,.556,0),.106,.0095,(0,0,0),1.5,1.12); add('bottom:kot','belt',BELT,(-.15,.53,-.13),(.15,.585,.13),.0052,240,'leg')
add('bottom:sort','main',pants(.017,.300,.016),*PB,.0062,820,'leg'); add('bottom:sort','trim',Int(.003,pants(.0205,.297,.016),lambda P:P[:,1]-.320),(-.17,.28,-.13),(.17,.34,.13),.0055,240,'leg'); add('bottom:sort','belt',BELT,(-.15,.53,-.13),(.15,.585,.13),.0052,200,'leg')
add('bottom:bol','main',pants(.017,.098,.012),*PB,.0062,1000,'leg'); add('bottom:bol','trim',mirror(torus((.0695,.090,-.009),.040,.0125,(0,0,0),1.5)),(-.15,.05,-.09),(.15,.13,.08),.0055,320,'leg'); add('bottom:bol','belt',BELT,(-.15,.53,-.13),(.15,.585,.13),.0052,200,'leg')
if G:
    s2=skirtf(.560,.350,.112,.190,14,.0075,zs=.86); add('bottom:etek','main',s2,*SB,.006,1200,'skirt'); add('bottom:etek','trim',Int(.004,Off(s2,.0035),lambda P:P[:,1]-.366),*SB,.0055,360,'skirt'); add('bottom:etek','belt',torus((0,.560,0),.107,.012,(0,0,0),1.4,1.12),(-.15,.53,-.13),(.15,.59,.13),.0055,240,'leg')
# ayakkabı (sol; ayna)
FB=[(-.14,-.01,-.09),(.14,.17,.16)]; fx=.072; foot=lambda gx=0:U(.03,ell((fx,.042,.052),(.049+gx,.041,.077)),ell((fx,.050,-.028),(.044+gx,.050,.050)))
fc=lambda P:.004-P[:,1]
shoe=Int(.006,U(.02,foot(),cone((fx-.002,.05,-.015),(fx-.002,.092,-.014),.046,.046)),lambda P:np.maximum(.016-P[:,1],P[:,1]-.098))
add('shoes:spor','main',mirror(shoe),*FB,.0052,900,'foot'); SOLE=lambda g,h:Int(.007,U(.03,lambda P:np.sqrt(((P[:,0]-fx)/(.053+g))**2+((P[:,2]-.050)/(.083+g))**2)*.055-.055,lambda P:np.sqrt(((P[:,0]-fx)/(.047+g))**2+((P[:,2]+.028)/(.052+g))**2)*.05-.05),lambda P:np.maximum(.001-P[:,1],P[:,1]-h))
add('shoes:spor','sole',mirror(SOLE(0,.026)),*FB,.0072,360,'foot'); add('shoes:spor','sole',mirror(Int(.004,Off(foot(),.003),lambda P:np.maximum(.098-P[:,2],P[:,1]-.05))),*FB,.0048,200,'foot')
add('shoes:spor','accent',mirror(U(0,*[chain([(fx-.022,y,z),(fx,y+.009,z+.004),(fx+.022,y,z)],[.0048]*3) for y,z in ((.082,.052),(.090,.034),(.096,.016))])),*FB,.0036,420,'foot')
boot=Int(.007,U(.022,foot(.003),cone((fx-.002,.05,-.014),(fx-.002,.165,-.012),.050,.054)),lambda P:np.maximum(.018-P[:,1],P[:,1]-.150))
add('shoes:bot','main',mirror(boot),*[(-.15,-.01,-.09),(.15,.19,.16)],.0055,900,'foot'); add('shoes:bot','sole',mirror(SOLE(.002,.030)),*FB,.0072,360,'foot'); add('shoes:bot','trim',mirror(torus((fx-.002,.150,-.012),.049,.0115,(0,0,0),1.2)),(-.15,.12,-.09),(.15,.18,.07),.0052,300,'foot'); add('shoes:bot','accent',mirror(U(0,*[chain([(fx-.022,y,z),(fx,y+.007,z+.005),(fx+.022,y,z)],[.0048]*3) for y,z in ((.084,.054),(.098,.041),(.116,.040))])),*[(-.15,-.01,-.09),(.15,.19,.16)],.0036,380,'foot')
bab=Int(.005,Sub(.012,foot(),ell((fx,.098,.004),(.036,.05,.060))),lambda P:np.maximum(.012-P[:,1],P[:,1]-.088))
add('shoes:babet','main',mirror(bab),*FB,.005,760,'foot'); add('shoes:babet','sole',mirror(SOLE(-.003,.017)),*FB,.0065,320,'foot'); add('shoes:babet','accent',mirror(torus((fx,.070,.020),.044,.0062,(-32,0,0),1.7)),*FB,.0042,300,'foot'); add('shoes:babet','sock',mirror(U(.02,cone((fx-.002,.045,-.012),(fx-.002,.128,-.012),.0415,.0435),ell((fx,.045,.045),(.038,.032,.062)))),*FB,.006,360,'foot'); add('shoes:babet','sock',mirror(torus((fx-.002,.128,-.012),.0385,.0095,(0,0,0),1.1)),(-.14,.10,-.09),(.14,.16,.05),.005,220,'foot')
# aksesuar
AX=lambda n,z,f,lo,hi,h,t,w='head':add('acc:'+n,z,f,lo,hi,h,t,w)
AX('gozluk','main',U(.004,mirror(torus((.103,1.078,.252),.062,.0055,(90+4,0,-14),1.2)),chain([(-.043,1.085,.262),(0,1.092,.267),(.043,1.085,.262)],[.005]*3),mirror(chain([(.165,1.085,.238),(.245,1.088,.13),(.272,1.082,.0)],[.0048,.0048,.0045]))),(-.30,1.0,-.02),(.30,1.16,.29),.0036,900)
AX('kulaklik','main',Int(.004,torus((0,1.10,-.012),.312,.0175,(90,0,0),1.7),lambda P:1.10-P[:,1]),(-.36,1.05,-.08),(.36,1.47,.06),.006,420); AX('kulaklik','main',mirror(U(.01,ell((.318,1.065,-.008),(.036,.070,.068)))),(-.38,.98,-.09),(.38,1.15,.08),.0055,420); AX('kulaklik','accent',mirror(torus((.290,1.065,-.006),.050,.020,(0,0,90),1.0)),(-.38,.97,-.1),(.38,1.16,.09),.0055,420); AX('kulaklik','trim',mirror(torus((.354,1.065,-.008),.028,.006,(0,0,90),.8)),(-.39,1.0,-.06),(.39,1.12,.05),.0045,260)
BN=ell((0,1.165,-.012),(.302,.270,.292)); AX('bere','main',U(.0,Int(.012,BN,lambda P:1.245-P[:,1]+P[:,2]*.25)),(-.33,1.12,-.33),(.33,1.46,.32),.0075,520); AX('bere','trim',torus((0,1.245,-.012),.281,.030,(-14,0,0),1.35,1.04),(-.36,1.10,-.35),(.36,1.38,.34),.007,620); AX('bere','accent',lambda P:ell((0,1.462,-.03),(.062,.060,.062))(P)-.005*np.sin(P[:,0]*150)*np.sin(P[:,1]*150)*np.sin(P[:,2]*150),(-.09,1.38,-.12),(.09,1.54,.06),.006,360)
AX('atki','main',U(.012,torus((0,.872,.002),.092,.034,(6,0,0),1.15,1.05),torus((0,.846,.006),.100,.028,(12,0,8),1.1,1.05)),(-.16,.79,-.14),(.16,.93,.15),.006,700,'body'); AX('atki','main',lock([(.052,.862,.110),(.066,.80,.128),(.070,.72,.130),(.074,.655,.125)],.034,.013,(.06,.75,0),ex=2.8,tip=.9,root=.8,peak=.5),(0,.62,.07),(.13,.90,.17),.0055,260,'body'); AX('atki','trim',lock([(.0735,.672,.1265),(.0745,.655,.1255),(.076,.632,.123)],.034,.013,(.06,.65,0),ex=2.8,tip=.9,root=.95,peak=.5),(0,.60,.08),(.13,.69,.16),.0055,140,'body')
bpk=box((0,.70,-.150),(.092,.115,.058),.040); AX('canta','main',U(.008,bpk,box((0,.655,-.208),(.062,.052,.022),.020)),(-.13,.54,-.26),(.13,.85,-.06),.0062,620,'body'); AX('canta','trim',U(0,mirror(chain([(.060,.80,-.115),(.070,.868,-.055),(.074,.868,.030),(.074,.815,.098),(.076,.730,.126),(.086,.640,.112),(.116,.590,.030),(.105,.590,-.09)],[.0125]*8)),Int(.004,Off(bpk,.004),lambda P:np.maximum(np.abs(P[:,1]-.775)-.007,P[:,2]+.10))),(-.14,.55,-.26),(.14,.90,.15),.0055,760,'body'); AX('canta','accent',ell((0,.705,-.214),(.010,.010,.007)),(-.02,.68,-.23),(.02,.73,-.19),.004,80,'body')
def crown(P):
    a=np.arctan2(P[:,0],P[:,2]+.02); r=np.hypot(P[:,0],P[:,2]+.02); y=P[:,1]-1.415; top=.028+.052*np.abs(np.cos(a*3.5))**1.6; return smax(smax(np.abs(r-.115-y*.28)-.0065,-y-.01,.004),y-top,.005)*.8
AX('tac','main',U(.004,crown,torus((0,1.408,-.02),.115,.0095,(0,0,0),1.1)),(-.17,1.38,-.19),(.17,1.53,.15),.005,900); AX('tac','accent',U(0,*[ell((np.sin(a)*.122,1.425,np.cos(a)*.122-.02),(.011,.013,.011)) for a in np.arange(7)*2*np.pi/7]),(-.15,1.40,-.17),(.15,1.45,.13),.0035,420)
if B:
    CP=Int(.012,ell((0,1.17,-.010),(.296,.255,.288)),lambda P:1.245-P[:,1]+P[:,2]*.10); AX('sapka','main',CP,(-.33,1.18,-.33),(.33,1.45,.32),.0075,520); AX('sapka','trim',Int(.006,lambda P:np.abs(ell((0,1.03,.17),(.245,.262,.33))(P))-.0085,lambda P:np.maximum(np.maximum(.20-P[:,2],1.215-P[:,1]),np.abs(P[:,0])-.22)),(-.26,1.18,.18),(.26,1.33,.53),.006,460); AX('sapka','accent',ell((0,1.428,-.01),(.016,.010,.016)),(-.03,1.41,-.04),(.03,1.45,.02),.004,80)
else:
    AX('kurdele','main',placed(BOW,(.150,1.405,.060),2.7,(-28,14,-26)),(-.02,1.24,-.10),(.33,1.54,.20),.0062,760)
    fl=[(-62,40,.9),(-40,47,1.1),(-15,51,1.0),(10,52,1.15),(35,49,.95),(58,42,1.05),(84,38,.9),(-88,38,1.0)]
    def flower(c,s,part):
        c=np.array(c,float); n=c-HC; n/=np.linalg.norm(n); u=np.cross(n,A(0,1,0)); u/=np.linalg.norm(u); v=np.cross(n,u); M=np.stack([u,n,v],1).astype(np.float32); c=c.astype(np.float32)
        if part=='c': return lambda P:ell((0,.013,0),(.0115,.010,.0115))(((P-c)@M)/s)*s
        return lambda P:U(.003,*[ell((np.cos(a)*.021,.004,np.sin(a)*.021),(.0165,.0085,.0135),(0,-np.degrees(a),18)) for a in np.arange(5)*2*np.pi/5])(((P-c)@M)/s)*s
    fb=[(-.36,1.18,-.12),(.36,1.47,.35)]; AX('cicek','main',U(0,*[flower(sph(a,e-4,1.27),s*1.25,'p') for a,e,s in fl[::2]]),*fb,.0045,460); AX('cicek','trim',U(0,*[flower(sph(a,e-4,1.27),s*1.25,'p') for a,e,s in fl[1::2]]),*fb,.0045,460); AX('cicek','accent',U(0,*[flower(sph(a,e-4,1.27),s*1.25,'c') for a,e,s in fl]),*fb,.0045,220); AX('cicek','leaf',U(0,torus((0,1.285,-.008),.292,.0085,(-9,0,0)),*[L([(a+9,e-7,1.25),(a+15,e-1,1.29),(a+21,e-3,1.27)],.016,.006,ex=2,n=8) for a,e,s in fl]),(-.36,1.18,-.36),(.36,1.47,.35),.0052,420)
    AX('kedi','main',mirror(U(.02,Sub(.008,lock([(.152,1.34,-.01),(.186,1.44,-.012),(.206,1.525,-.012)],.070,.030,(0,1.1,-.6),ex=2,tip=.12,root=1,peak=.05),lock([(.158,1.35,.026),(.187,1.43,.024),(.202,1.492,.020)],.043,.020,(0,1.1,-.6),ex=2,tip=.1,root=1,peak=.05)))),(-.30,1.29,-.07),(.30,1.55,.05),.005,620); AX('kedi','accent',mirror(lock([(.158,1.35,.004),(.187,1.43,.004),(.200,1.482,.002)],.043,.013,(0,1.1,-.6),ex=2,tip=.1,root=1,peak=.05)),(-.30,1.29,-.07),(.30,1.55,.05),.005,260)
    AX('kanat','main',mirror(U(.004,*[lock([(.022,.74,-.105),(.022+dx*.5,.74+dy*.62,-.150),(.022+dx,.74+dy,-.165)],w,.0075,(0,.7,.3),ex=2,tip=.35,root=.25,peak=.68) for dx,dy,w in ((.21,.22,.062),(.27,.09,.055),(.20,-.07,.052),(.12,-.16,.04))])),(-.36,.5,-.22),(.36,1.05,-.07),.006,820,'body')
# ───────── ağırlıklar
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def weights(P,wt):
    n=len(P); W=np.zeros((n,21),np.float32); x,y,z=P.T
    if wt=='head': W[:,4]=1; return W
    if wt=='neck': t=ss(.84,.905,y); W[:,2]=1-ss(.80,.85,y); W[:,3]=1-W[:,2]; W[:,4]=W[:,3]*t; W[:,3]*=1-t; return W
    if wt=='hair':
        back=ss(.02,-.09,z)*ss(1.10,.90,y); W[:,18]=back*ss(.93,.76,y); W[:,17]=back-W[:,18]; lk=(1-ss(.02,-.09,z))*ss(1.07,.88,y); W[:,19]=lk*(x>0); W[:,20]=lk*(x<=0); W[:,4]=1-W.sum(1)
        if CUR=='hair:atkuyrugu': # kuyruk
            tl=ss(-.255,-.33,z); W[:]=0; W[:,18]=tl*ss(1.18,.95,y); W[:,17]=tl-W[:,18]; lk=(1-tl)*ss(1.07,.88,y)*(z>0); W[:,19]=lk*(x>0); W[:,20]=lk*(x<=0); W[:,4]=1-W.sum(1)
        return W
    if wt in('body','arm'):
        s=armS(P); a=ss(-.012,.030,TORSO(P)-ARM(P)+.012)*ss(-.040,.045,s) if wt=='body' else ss(-.040,.045,s); L_=x>0
        e=ss(L1-.034,L1+.034,s); h=ss(L1+L2-.012,L1+L2+.016,s)
        for m,b in((L_,5),(~L_,8)): W[m,b]=(a*(1-e))[m]; W[m,b+1]=(a*e*(1-h))[m]; W[m,b+2]=(a*e*h)[m]
        r=1-a; c=ss(.60,.72,y); sp=ss(.50,.60,y); W[:,2]=r*c; W[:,1]=r*(1-c)*sp; W[:,0]=r*(1-c)*(1-sp)
        nk=ss(.865,.93,y)*r if wt=='body' and CUR in('acc:atki','top:kapuson') else 0*r; W[:,3]=nk*.5; W[:,2]=np.maximum(0,W[:,2]-nk*.5); 
        if CUR=='top:hirka' or CUR=='top:gomlek' or CUR=='top:kazak' or CUR=='top:kapuson': lg=ss(.50,.40,y)*.7*r; lr=ss(-.05,.05,x); W*= (1-lg)[:,None]; W[:,11]+=lg*lr; W[:,14]+=lg*(1-lr)
        return W/W.sum(1)[:,None]
    if wt in('leg','foot'):
        t=ss(.525,.425,y) if wt=='leg' else np.ones(n); lr=ss(-.016,.016,x); k=ss(KN[1]+.045,KN[1]-.045,y); f=ss(AN[1]+.045,AN[1]+.005,y) if wt=='foot' else ss(.085,.05,y); W[:,0]=1-t
        if wt=='foot': f=np.maximum(f,ss(.02,.05,z)); k=np.ones(n)
        for b,q in((11,lr),(14,1-lr)): W[:,b]=t*q*(1-k); W[:,b+1]=t*q*k*(1-f); W[:,b+2]=t*q*k*f
        return W
    if wt=='skirt':
        t=ss(.57,.36,y)*.82; lr=ss(-.11,.11,x); W[:,0]=1-t; W[:,11]=t*lr; W[:,14]=t*(1-lr); return W
CUR=''
HB_={'bottom:kot':.085,'bottom:sort':.300,'bottom:bol':.098,'bottom:etek':-9}
def needles(v,F):
    e=np.stack([v[F[:,(i+1)%3]]-v[F[:,i]] for i in range(3)],1); return ((np.linalg.norm(np.cross(e[:,0],-e[:,2]),axis=1)/(np.linalg.norm(e,axis=2).max(1)**2+1e-12))<.045).mean()
def area(v,F): return np.linalg.norm(np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]),axis=1).sum()/2
# ───────── üret
def ao(P,N,vols):
    r=np.zeros(len(P)); w=1.; tot=0
    for d in (.012,.028,.055,.09): 
        q=P+N*d; m=np.minimum.reduce([v.dist(q) for v in vols]); r+=w*np.clip((d-m)/d,0,1); tot+=w; w*=.75
    return np.clip(1-r/tot*1.05,0,1)
t0=time.time(); BV=Vol(U(.0,TORSO,LEGS),(-.15,.04,-.12),(.15,.86,.12),.012); HV=Vol(HEAD,(-.3,.87,-.26),(.3,1.4,.27),.012); AV=Vol(ARM,(-.36,.55,-.07),(.36,.87,.07),.012); HR0=None
out=[];blob=bytearray();tris={}
prim='hair:'+('dalgali' if B else 'uzun'); hh=[x for x in O if x[0]==prim][0]; HR0=Vol(hh[2],*HB,.012)
import pickle
CF=f'/tmp/claude-0/s/958485513561/scratchpad/kit3d/cache-{KIND}.pkl'; CC=pickle.load(open(CF,'rb')) if os.path.exists(CF) else {}; seen={}
for part,zone,f,lo,hi,h,tri,wt in O:
    ck=(part,zone,seen.get((part,zone),0)); seen[(part,zone)]=ck[2]+1
    if ONLY and part not in ONLY and part.split(':')[0] not in ONLY and ck in CC: rec,by=CC[ck]; blob+=by; out.append(rec); tris[part]=tris.get(part,0)+rec[3]; continue
    b0=len(blob); CUR=part; V=Vol(f,lo,hi,h); v,fc_,_,_=marching_cubes(V.d,0,spacing=(h,)*3); v=(v+V.lo).astype(np.float32)
    # gizli iç yüzeyleri at
    hid=None
    if wt=='hair': hid=HEAD(v)<-.014
    elif part.startswith('top') or part.startswith('acc:atki'): hid=(TORSO(v)<-.012)&(NECK(v)<-.012)
    elif part=='arms': hid=TORSO(v)<-.01
    elif part=='bottom:kot' or part.startswith('bottom'): hid=(TORSO(v)<-.02)&(v[:,1]>.5) if zone=='main' else None
    if hid is not None: fc_=fc_[~hid[fc_].all(1)]; u,inv=np.unique(fc_,return_inverse=True); v=v[u]; fc_=inv.reshape(-1,3)
    v0,f0=weld(v,fc_[:,::-1],h*.34); A0=area(v0,f0); tg=tri
    for _ in range(6):
        v,F=decimate(v0,f0,tg)
        if area(v,F)>.945*A0 and needles(v,F)<.12: break
        tg=int(tg*1.35)
    if tg!=tri: print(f'   {part}/{zone}: hedef {tri} → {tg}')
    gs=ndi.gaussian_filter(V.d,.7); gr=np.gradient(gs); N=np.stack([V.sample(g,v) for g in gr],1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
    v=v-N*V.sample(V.d,v)[:,None]*.9
    fn=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); 
    if (np.einsum('ij,ij->i',fn,N[F].mean(1))<0).mean()>.5: F=F[:,::-1]
    # katlanmış/iğne üçgenleri temizle: en kısa kenarını birleştir
    nb0=0
    for it in range(14):
        e=np.stack([v[F[:,(i+1)%3]]-v[F[:,i]] for i in range(3)],1); fn=np.cross(e[:,0],-e[:,2]); ln=np.linalg.norm(fn,axis=1)+1e-12; L_=np.linalg.norm(e,axis=2); mx=L_.max(1)
        bad=(np.einsum('ij,ij->i',fn/ln[:,None],N[F].mean(1))<.12)|(ln/(mx*mx+1e-12)<.045)
        if it==0: nb0=bad.sum()
        if not bad.any(): break
        mp=np.arange(len(v)); used=np.zeros(len(v),bool)
        for fi in np.where(bad)[0]:
            k=int(np.argmin(L_[fi])); p,q=F[fi,k],F[fi,(k+1)%3]
            if used[F[fi]].any(): continue
            used[F[fi]]=True; mp[q]=p
        F=mp[F]; F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    if nb0: print(f'   temizlik {part}/{zone}: {nb0} → {int(bad.sum())}')
    if zone=='inner' and tri==260: F=F[N[F].mean(1)[:,2]>.35]
    if part.startswith('bottom') and zone=='main': F=F[~((v[F][:,:,1]<HB_[part]+.004).all(1)&(N[F].mean(1)[:,1]<-.8))]
    occ=[V]; occ+= [BV,HV,AV] if wt!='head' and wt!='hair' else ([HV] if wt=='hair' or part!='head' else [HR0]); a=ao(v,N,occ)
    if part.startswith('hair'): a=.25+.75*a
    W=weights(v,wt); ix=np.argsort(-W,1)[:,:4]; ww=np.take_along_axis(W,ix,1); ww/=ww.sum(1)[:,None]; wq=np.round(ww*255).astype(int); wq[:,0]+=255-wq.sum(1); ix[wq==0]=0
    # köşe önbelleği/sıkıştırma için sırala
    order=np.full(len(v),-1);k=0
    key=np.argsort(v[F].mean(1)@A(3,97,11)); F=F[key]
    for i in F.ravel():
        if order[i]<0: order[i]=k;k+=1
    inv=np.argsort(np.where(order<0,1<<30,order))[:k]; v,N,a,ix,wq=v[inv],N[inv],a[inv],ix[inv],wq[inv]; F=order[F]
    lo_=np.array([-.5,-.02,-.6]); pq=np.round((v-lo_)/1.6*65535).astype(np.int64).clip(0,65535); oct_=N/np.abs(N).sum(1)[:,None]; xy=oct_[:,:2].copy(); m=oct_[:,2]<0; sg=np.where(xy>=0,1,-1); xy[m]=((1-np.abs(oct_[:,[1,0]]))*sg)[m]; nq=np.round((xy*.5+.5)*255).astype(np.uint8)
    dl=lambda q,t:np.diff(q,axis=0,prepend=np.zeros((1,)+q.shape[1:],q.dtype)).astype(t)
    dp=dl(pq,np.int64)&65535; dn=dl(nq.astype(int),np.int64)&255; fl=F.ravel(); di=np.diff(fl,prepend=0)&65535
    blob+=(dp&255).astype(np.uint8).T.tobytes()+(dp>>8).astype(np.uint8).T.tobytes()+dn.astype(np.uint8).T.tobytes()+np.round(a*255).astype(np.uint8).tobytes()+ix.astype(np.uint8).T.tobytes()+wq.astype(np.uint8).T.tobytes()+(di&255).astype(np.uint8).tobytes()+(di>>8).astype(np.uint8).tobytes()
    out.append([part,zone,len(v),len(F)]); CC[ck]=(out[-1],bytes(blob[b0:])); tris[part]=tris.get(part,0)+len(F); assert len(v)<65536
    print(f'{part:18}{zone:8}{len(v):6}{len(F):6}  {time.time()-t0:5.1f}s',flush=True)
pickle.dump(CC,open(CF,'wb'))
head=json.dumps({'kind':KIND,'bones':[[n,p,[round(float(c),4) for c in q]] for n,p,q in BONES],'parts':out,'lo':[-.5,-.02,-.6],'size':1.6},separators=(',',':')).encode()
import gzip,struct
raw=struct.pack('<I',len(head))+head+bytes(blob); z=gzip.compress(raw,9,mtime=0); dst=sys.argv[3] if len(sys.argv)>3 else f'/home/user/Tavla-/duo/web/assets/shared/chibi-{KIND}.bin'
open(dst,'wb').write(z); print('TOTAL tris',sum(tris.values()),'raw',len(raw),'gz',len(z))
