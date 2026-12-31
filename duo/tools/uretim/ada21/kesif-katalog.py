# Keşif ve birliktelik eşyaları (js/games/ada/kesif): balıklar, kıyı buluntuları, araçlar, uzaktaki manzaralar. Çıktı: assets/games/ada/kesif.bin
# python esya.py kesif-katalog.py <çalışma>;  node paketle.mjs <çalışma> web/assets/games/ada <node_modules> --esya kesif;  küçük resimler: node kucuk.mjs
import model as M
from model import KOYU,ORTA,ACIK,TAS,KREM,FENER,kaya
from kit import *
mix=lambda a,b,t: hx(a)*(1-t)+hx(b)*t
def loft(g,R,renk,n=10,lay=NEUT,rough=.4,em=0,kapa=True,**k):
    """R: [(z,y,yarı en,yarı boy)…] z boyunca gövde; renk(u: 0 sırt..1 karın, t: 0..1 boy, a)"""
    V=[];C=[];F=[];m=len(R); zt=[r[0] for r in R]; L=zt[-1]-zt[0]
    for i,(z,y,a,b) in enumerate(R):
        for j in range(n): an=2*pi*j/n; V.append((a*sin(an),y+b*cos(an),z)); C.append(hx(renk((1-cos(an))/2,(z-zt[0])/L,an)))
    for i in range(m-1):
        for j in range(n): q=i*n; F.append((q+j,q+(j+1)%n,q+n+(j+1)%n,q+n+j))
    if kapa:
        for i in(0,m-1): c=len(V); z,y,a,b=R[i]; V.append((0,y,z+(.12*a if i else -.12*a))); C.append(hx(renk(.5,float(i>0),0))); F+=[(c,i*n+j,i*n+(j+1)%n,i*n+(j+1)%n) for j in range(n)]
    V=A(V); ek=np.zeros_like(V)
    for i,(z,y,a,b) in enumerate(R):
        for j in range(n): an=2*pi*j/n; ek[i*n+j]=(sin(an)/max(a,.004),cos(an)/max(b,.004),0)
    if kapa: ek[m*n]=(0,0,-1); ek[m*n+1]=(0,0,1)
    dz=np.gradient(A([(r[2]+r[3])/2 for r in R]),A(zt)); N=nrm(ek)
    for i in range(m):
        for j in range(n): N[i*n+j]=nrm(N[i*n+j]+A([0,0,-dz[i]*.7]))
    g.raw(V,N,None,F,A(C),lay,rough,em); return g
def yuzgec(g,P,col,kal=.0,em=0):
    """ince yüzgeç: çokgen P (y,z) x=0 düzleminde, iki yüzlü"""
    V=[(kal,p[0],p[1]) for p in P]; F=[(0,i,i+1,i+1) for i in range(1,len(P)-1)]
    g.raw(V,[(1,.25,0)]*len(V),None,F,col,em=em,fix=False); g.raw(V,[(-1,.25,0)]*len(V),None,[f[::-1] for f in F],col,em=em,fix=False); return g
def yan_yuz(g,P,col):
    for s in(-1,1): V=[(s*p[0],p[1],p[2]) for p in P]; F=[(0,i,i+1,i+1) for i in range(1,len(P)-1)]; g.raw(V,[(s*.5,.8,0)]*len(V),None,F,col,fix=False); g.raw(V,[(-s*.5,-.8,0)]*len(V),None,[f[::-1] for f in F],col,fix=False)
def goz(g,x,y,z,r,ak='#ffffff'):
    for s in(-1,1): g.sph(r,(s*x,y,z),n=8,sc=(.55,1,1),col=ak); g.sph(r*.62,(s*(x+r*.34),y,z+r*.12),n=7,sc=(.5,1,1),col='#1c1a26'); g.sph(r*.2,(s*(x+r*.68),y+r*.28,z+r*.3),n=5,col='#ffffff',em=.25)
def balik(L=.5,H=.09,W=.055,sirt='#4a6a9a',yan='#a9c0d2',karin='#f3f1ea',yuz='#6f88a8',kuyruk=1.,desen=None,sivri=0.,biyik=False,kilic=0,isik=False,em=0):
    """bakan yön +z, merkez (0,0,0)"""
    g=G(); P=[(-.5,.13),(-.42,.20),(-.30,.42),(-.14,.78),(.04,1.),(.20,.98),(.33,.78),(.43,.48),(.495,.16)]
    if sivri: P=[(a,b*(1-.25*sivri*(a>.2))) for a,b in P]
    def renk(u,t,an):
        c=mix(sirt,yan,min(1,max(0,(u-.18)/.24))); c=c*(1-min(1,max(0,(u-.56)/.22)))+hx(karin)*min(1,max(0,(u-.56)/.22))
        if desen: c=desen(c,u,t,an)
        return c
    R=[]
    for i in range(len(P)-1):
        for k in(0,.34,.67): z=P[i][0]+(P[i+1][0]-P[i][0])*k; b=P[i][1]+(P[i+1][1]-P[i][1])*k; R.append((z*L,0,max(.006,b*W*(1 if z>-.3 else .7)),max(.008,b*H)))
    R.append((P[-1][0]*L,0,W*P[-1][1],H*P[-1][1])); loft(g,R,renk,12,rough=.3,em=em)
    k=kuyruk; yuzgec(g,[(0,-.47*L),(H*1.15*k,-.68*L),(H*.72*k,-.66*L),(0,-.56*L),(-H*.72*k,-.66*L),(-H*1.1*k,-.68*L)],yuz)
    yuzgec(g,[(H*.86,.16*L),(H*1.62,.05*L),(H*1.32,-.14*L),(H*.62,-.22*L)],yuz); yuzgec(g,[(-H*.62,-.10*L),(-H*1.22,-.20*L),(-H*.42,-.27*L)],yuz)
    yan_yuz(g,[(W*.86,-H*.18,.20*L),(W*2.1,-H*.62,.06*L),(W*1.2,-H*.55,.03*L)],yuz); goz(g,W*.60,H*.24,.355*L,H*.24+.004)
    if biyik:
        for s in(-1,1): g.tube([(s*W*.25,-H*.22,.46*L),(s*W*.6,-H*.62,.50*L),(s*W*.75,-H*1.0,.47*L)],.004*max(1,L*1.4),4,col=mix(yuz,'#3c3a40',.5),smooth=3)
    if kilic: g.lathe([(.016,0),(.009,kilic*.6),(0,kilic)],(0,.0,.48*L),(90,0,0),n=6,col=sirt)
    if isik: g.tube([(0,H*.9,.18*L),(0,H*2.2,.34*L),(0,H*1.7,.56*L)],.006,4,col='#5a4a6a'); g.sph(.028,(0,H*1.6,.57*L),n=8,col='#c8fff0',em=1.)
    return g
serit=lambda kol,n,w=.5,lo=0,hi=.62: (lambda c,u,t,an: c*.25+hx(kol)*.75 if (t*n)%1<w and lo<=u<hi and .12<t<.9 else c)
benek=lambda kol,s=9.,e=.25,hi=.7: (lambda c,u,t,an: c*.3+hx(kol)*.7 if noise3(A([[t*s,u*s*.8,(an>pi)*5.]]),3)[0]>e and u<hi and t<.93 else c)
F={
 'istavrit':dict(L=.42,H=.055,W=.036,sirt='#3f7f86',yan='#c4d6d2',yuz='#8fb0a8'),
 'sardalya':dict(L=.34,H=.045,W=.03,sirt='#345f9c',yan='#b7cadb',yuz='#7f9ab8',desen=lambda c,u,t,an: hx('#2b4a78') if abs(u-.42)<.09 and (t*9)%1<.32 and .2<t<.85 else c),
 'uskumru':dict(L=.48,H=.06,W=.042,sirt='#2f7a80',yan='#c9dad8',yuz='#5f9a98',desen=serit('#173f4c',10,.42,0,.36)),
 'cipura':dict(L=.44,H=.12,W=.05,sirt='#7f8fa2',yan='#cfd8de',yuz='#93a2b2',desen=lambda c,u,t,an: hx('#ffc94f') if .80<t<.88 and u<.30 else c),
 'levrek':dict(L=.58,H=.085,W=.055,sirt='#5c6f80',yan='#bcc9d0',yuz='#7c8f9e'),
 'lufer':dict(L=.58,H=.09,W=.055,sirt='#2f5f8c',yan='#a9c3d6',yuz='#53799c',kuyruk=1.25),
 'barbun':dict(L=.38,H=.065,W=.045,sirt='#e0573f',yan='#f59a76',karin='#ffe3d0',yuz='#f2b05c',biyik=True),
 'palamut':dict(L=.62,H=.10,W=.07,sirt='#2c4c7c',yan='#b4c4d2',yuz='#4a6690',desen=serit('#1c3458',7,.4,0,.34),kuyruk=1.3),
 'mercan':dict(L=.46,H=.125,W=.055,sirt='#e2566a',yan='#f79aa0',karin='#ffe9e4',yuz='#f0707f',desen=benek('#7fd0ff',14,.42,.5)),
 'alabalik':dict(L=.48,H=.075,W=.048,sirt='#6d7f4c',yan='#d2b48a',karin='#f6e6cc',yuz='#b0814e',desen=(lambda c,u,t,an: hx('#c2482f') if sin(t*62)*sin(u*21+int(t*20)*1.7)>.55 and .15<t<.86 and .12<u<.62 else c)),
 'sazan':dict(L=.56,H=.115,W=.075,sirt='#8a6a2c',yan='#d9a648',karin='#f5dfa6',yuz='#b8762f',biyik=True),
 'koi':dict(L=.52,H=.09,W=.07,sirt='#fff6ee',yan='#fffaf4',karin='#ffffff',yuz='#ffd9c4',desen=(lambda c,u,t,an: hx('#ef5a30') if (abs(t-.80)<.075 or abs(t-.50+.1*sin(an))<.10 or abs(t-.22)<.05) and u<.56 else c),kuyruk=1.35),
 'yayin':dict(L=1.05,H=.13,W=.12,sirt='#3d4448',yan='#6b716a',karin='#c9c3a8',yuz='#4a4f50',biyik=True,kuyruk=.8,desen=benek('#2a2e33',6,.2,.6)),
 'kilicbaligi':dict(L=1.15,H=.13,W=.10,sirt='#2b3f72',yan='#8fa6c8',yuz='#334a80',kilic=.55,kuyruk=1.45),
 'orkinos':dict(L=1.2,H=.19,W=.14,sirt='#23365f',yan='#9fb3c6',yuz='#e8b43c',kuyruk=1.2),
 'fenerbaligi':dict(L=.40,H=.15,W=.12,sirt='#4d3a6b',yan='#7a5c96',karin='#a98bb8',yuz='#5f477f',isik=True),
 'yildiz':dict(L=.50,H=.085,W=.055,sirt='#4a3fae',yan='#8f7bf0',karin='#ffe9b0',yuz='#ffcf6e',desen=lambda c,u,t,an: hx('#fff3c0') if noise3(A([[t*17,u*12,(an>pi)*7.]]),5)[0]>.52 else c,em=.16,kuyruk=1.5),
}
def kalkan():
    g=G(); R=[]; 
    for i in range(10): t=i/9; b=math.sin(pi*min(1,t*1.02+.02))**.62; R.append(((t-.5)*.52,0,.018+.030*b,.02+.20*b))
    loft(g,R,lambda u,t,an: mix('#7a6242','#a58a5c',.5+.5*noise3(A([[t*9,u*9,0.]]),2)[0]) if an<pi else '#efe6d4',14); yuzgec(g,[(0,-.24),(.10,-.36),(0,-.35),(-.10,-.36)],'#8a7048')
    for i in range(8): a=2*pi*i/8; g.sph(.012,(.046,.10*sin(a),.13*cos(a)-.02),n=5,col='#c9ad7c')
    for y in(.055,.0): g.sph(.018,(.042,y,.19),n=7,col='#ffffff'); g.sph(.011,(.054,y,.195),n=6,col='#1c1a26')
    return g
# ---------- kıyı ve orman buluntuları (yerde yatar, taban y=0)
def minare(c1='#ffe2bd',c2='#d98652'):
    g=G(); P=[(0,-.125)];C=[c2]; n=6; y=-.12; R=.075
    for i in range(n): h=.062*.80**i; r0=R*.76**i; P+=[(r0*.80,y),(r0,y+h*.45),(r0*.86,y+h*.95)]; C+=[c2,c1,mix(c1,c2,.35)]; y+=h
    P.append((0,y+.03)); C.append(c2)
    with g.at((0,.062,-.02),(90,0,0)): g.lathe(P,n=12,cols=C,crease=60)
    g.sph(.036,(.052,.045,-.115),sc=(.75,.7,1.1),n=8,col='#ffb58e'); return g
def tarak(col='#ff9f8a'):
    g=G(); n=9; V=[(0,.012,-.085)];C=[hx(col)*.8]
    for i in range(n*2+1): a=math.radians(-62+124*i/(n*2)); r=.17*(1-.05*(i%2)); V.append((r*sin(a),.020+.012*(i%2),-.085+r*cos(a))); C.append(hx(col) if i%2 else mix(col,'#fff4e6',.55))
    for i in range(n*2+1): v=V[1+i]; V.append((v[0]*.55,.052+.006*(i%2),-.085+(v[2]+.085)*.55)); C.append(mix(col,'#fff4e6',.25+.3*(i%2)))
    m=n*2+1; FF=[(0,1+m+i,1+m+i+1,1+m+i+1) for i in range(m-1)]+[(1+m+i,1+i,1+i+1,1+m+i+1) for i in range(m-1)]; g.raw(V,None,None,FF,A(C),fix=False)
    N=g.b[-1]['N']; 
    if N[:,1].mean()<0: g.b[-1]['N']=-N; g.b[-1]['F']=g.b[-1]['F'][:,[0,2,1]]
    g.kutu((.09,.02,.035),(0,.004,-.088),col=mix(col,'#ffffff',.2)); return g
def istiridye():
    g=G()
    for a,y in((0,0),(-52,.012)):
        with g.at((0,y,-.07),(a,0,0)): g.lathe([(0,.0),(.10,.012),(.135,.035),(.125,.036),(.09,.02),(0,.012)],(0,0,.10),n=12,sc=(1,1,.82),col='#8d8a90',cols=['#8d8a90','#8d8a90','#b8b2b4','#f6e8ee','#ffe9f2','#fff2f6'])
    g.sph(.032,(0,.040,.035),n=10,col='#fff3f8',em=.12); return g
def dyildiz(col='#ff7a4d'):
    g=G(); V=[(0,.055,0)];C=[hx(col)]
    for i in range(10): a=pi*i/5; r=.17 if i%2==0 else .062; V.append((r*sin(a),.012 if i%2==0 else .03,r*cos(a))); C.append(mix(col,'#ffd9a0',.35 if i%2==0 else .0))
    g.raw(V,None,None,[(0,1+i,1+(i+1)%10,1+(i+1)%10) for i in range(10)],A(C))
    for i in range(5):
        a=2*pi*i/5
        for r in(.05,.09,.125): g.sph(.010,(r*sin(a),.050-r*.22,r*cos(a)),n=5,col='#ffe6bf')
    return g
def cam(col='#4fd0b0'):
    g=G(); g.rock(.055,(0,.03,0),(1.3,.55,.9),4,amp=.12,col=col,lay=NEUT,rough=.2,n=1,em=.10); g.rock(.034,(.075,.02,.05),(1,.6,1.2),7,amp=.12,col=mix(col,'#ffffff',.35),lay=NEUT,rough=.2,n=1,em=.10); return g
def mercandal():
    g=G(); r=np.random.default_rng(5)
    def dal(p,d,l,k):
        q=[p[i]+d[i]*l for i in range(3)]; g.tube([p,q],.013*k,5,col=mix('#ff5f6e','#ffc0b0',1-k)); 
        if k>.45:
            for s in(-1,1): e=nrm(A(d)+A([s*.75,.1,r.uniform(-.5,.5)])); dal(q,e,l*.72,k*.76)
        else: g.sph(.015*k+.003,q,n=5,col='#ffe0d4')
    dal((0,0,0),(0,1,0),.075,1.); return g
def anahtar():
    g=G()
    with g.at((0,.022,0),(90,0,20)): g.torus(.045,.012,(0,-.10,0),(90,0,0),n=14,m=6,col='#c9963c'); g.tube([(0,-.055,0),(0,.13,0)],.011,6,col='#c9963c'); g.kutu((.045,.018,.016),(.026,.095,0),col='#c9963c',sil=''); g.kutu((.034,.018,.016),(.022,.065,0),col='#c9963c',sil='')
    return g
def fosil():
    g=G(); g.rock(.11,(0,.03,0),(1.1,.35,1.),8,amp=.1,col='#a89c8a',lay=STONE,n=1); P=[];r=[]
    for i in range(26): t=i/25; a=t*2*pi*2.4; R=.075*(1-t*.88); P.append((R*cos(a),.066,R*sin(a))); r.append(1-t*.75)
    g.tube(P,.016,5,rad=r,col='#e6d6b4'); return g
def kozalak():
    g=G()
    with g.at((0,.045,0),(78,0,0)):
        for j in range(6):
            y=-.06+.024*j; R=.052*math.sin(pi*(j+1.2)/7.6)**.7
            for i in range(7): a=2*pi*(i+.5*(j%2))/7; g.kutu((.030,.012,.030),(R*cos(a),y,R*sin(a)),(0,-math.degrees(a),28),col=['#7a5236','#926644'][j%2],sil='')
        g.sph(.04,(0,0,0),sc=(.9,1.5,.9),n=7,col='#5f3f2a')
    return g
def tuy():
    g=G(); V=[];C=[];n=7
    for i in range(n): t=i/(n-1); w=.036*math.sin(pi*(.12+.86*t))**.8; y=.012+.05*math.sin(pi*t)*.6; V+=[(-w,y,-.14+.28*t),(0,y+.008,-.14+.28*t),(w,y,-.14+.28*t)]; C+=[mix('#4f7fd0','#cfe2ff',t)]*3
    FF=[(i*3+k,i*3+k+1,i*3+k+4,i*3+k+3) for i in range(n-1) for k in(0,1)]; g.raw(V,[(0,1,0)]*len(V),None,FF,A(C)); g.tube([(0,.02,-.20),(0,.045,-.06),(0,.03,.14)],.004,4,col='#fff6e6'); return g
def yonca():
    g=G(); g.tube([(0,0,0),(.01,.07,.0),(0,.10,0)],.006,4,col='#4f8a3c')
    for i in range(4):
        with g.at((0,.10,0),(0,90*i+20,0)): V=[(0,0,0),(-.045,.018,.035),(-.05,.022,.075),(-.018,.02,.085),(0,.012,.068),(.018,.02,.085),(.05,.022,.075),(.045,.018,.035)]; FF=[(0,k,k+1,k+1) for k in range(1,7)]; g.raw(V,[(0,1,0)]*8,None,FF,A([mix('#8fe07a','#5fbf55',.5)]+[hx('#5fbf55')]*7)); g.raw([(v[0],v[1]-.002,v[2]) for v in V],[(0,-1,0)]*8,None,[f[::-1] for f in FF],'#4a9a46')
    return g
def palamutm():
    g=G()
    for x,z,a in((0,0,70),(.07,.04,-60)):
        with g.at((x,.03,z),(a,x*400,0)): g.sph(.032,(0,0,0),sc=(1,1.4,1),n=9,col='#c98f4c'); g.sph(.036,(0,.022,0),sc=(1,.7,1),n=9,y0=pi*.42,col='#7a5636'); g.tube([(0,.045,0),(.006,.07,0)],.005,4,col='#5f4128')
    return g
# ---------- araçlar
def olta():
    """sap (0,0,0), uç +z yönünde 1.95 m"""
    g=G(); g.lathe([(0,-.20),(.022,-.20),(.024,.16),(.0,.16)],r=(90,0,0),n=8,col='#c99a62',lay=NEUT); g.lathe([(.013,.16),(.010,.9),(.0045,1.95),(0,1.95)],r=(90,0,0),n=6,col='#a8483c',cols=['#7a4a34','#c4573f','#f2dcb4','#f2dcb4'])
    with g.at((0,-.045,.10),(0,0,90)): g.cyl(.036,.045,(0,-.022,0),n=10,col='#4f6474'); g.tube([(0,.03,0),(.0,.034,.05)],.006,4,col='#d8c9a8'); g.sph(.012,(0,.036,.055),n=6,col='#f0e2c6')
    for z in(.55,1.0,1.4,1.75): g.torus(.012,.003,(0,-.016,z),(90,0,0),n=8,m=4,col='#e8c46a')
    return g
def samandira():
    g=G(); g.sph(.075,n=12,y0=0,y1=pi*.5,col='#fff6ea'); g.sph(.075,n=12,y0=pi*.5,y1=pi,col='#f0483c'); g.tube([(0,.06,0),(0,.19,0)],.010,5,col='#ffd35e'); g.sph(.018,(0,.20,0),n=7,col='#ffd35e'); return g
def cizme():
    g=G(); g.lathe([(.065,.05),(.07,.12),(.075,.30),(.085,.31),(.085,.335),(.066,.335),(.06,.2)],n=10,col='#5f8a4c'); g.sph(.075,(0,.055,.06),sc=(.95,.75,1.6),n=10,col='#5f8a4c'); g.kutu((.14,.022,.27),(0,-.005,.045),col='#4a3a30',sil=''); return g
def sise():
    g=G()
    with g.at((0,.055,-.10),(90,0,0)): g.lathe([(0,0),(.05,0),(.055,.02),(.055,.15),(.022,.20),(.020,.26),(.025,.265),(.025,.28),(0,.28)],n=10,col='#7fd6c4',rough=.15,em=.08); g.cyl(.018,.05,(0,.265,0),n=7,col='#c9986a')
    g.kutu((.034,.034,.13),(0,.052,-.02),(0,0,20),col='#fff2d2',em=.10,sil=''); return g
def durbun():
    """üç ayaklı pirinç dürbün; bakış +z, göz yüksekliği 1.12"""
    g=G()
    for i in range(3): a=2*pi*i/3+pi/6; g.kalas((.05*sin(a),.98,.05*cos(a)),(.34*sin(a),0,.34*cos(a)),.045,.045,'#8a5a34')
    g.cyl(.05,.10,(0,.96,0),n=8,col='#c9963c')
    with g.at((0,1.12,0),(83,0,0)): g.lathe([(0,-.34),(.028,-.34),(.034,-.27),(.034,-.10),(.045,-.09),(.045,.14),(.058,.15),(.058,.40),(.064,.40),(.064,.46),(.05,.46),(.05,.44),(0,.44)],n=12,col='#d8a13f',cols=['#4a3222','#4a3222','#6b4630','#6b4630','#e0ae4e','#e0ae4e','#7a4a30','#7a4a30','#e8bc5c','#e8bc5c','#e8bc5c','#9fd8ea','#bfeaf4'])
    return g
def sandikalt():
    g=G(); W,D,H=.82,.52,.34
    g.kutu((W,H,D),(0,.02,0),col='#8f5a34',lay=PLANK,us=1.1,sil='bt'); g.kutu((W-.1,.02,D-.1),(0,.22,0),col='#ffcf5e',em=.25,sil='blrfk')
    for s in(-1,1): g.kutu((.07,H+.02,D+.03),(s*(W/2-.12),.01,0),col='#d8a13f',sil='bt'); 
    for z in(-1,1): g.kutu((W+.02,.05,.05),(0,H,z*(D/2-.02)),col='#6f4326',lay=WOOD); g.kutu((.05,.05,D-.05),(z*(W/2-.015),H,0),col='#6f4326',lay=WOOD)
    g.kutu((.12,.13,.03),(0,.26,D/2+.01),col='#e8b84a')
    for i in range(9): a=i*2.4; g.cyl(.042,.014,(.09*i**.5*cos(a),.235+.012*(i%3),.055*i**.5*sin(a)),(10*(i%3-1),0,8*(i%2)),n=9,col='#ffd35e',em=.2)
    g.sph(.035,(.18,.27,.06),n=8,col='#ff7a9a',em=.2); g.sph(.03,(-.2,.265,-.05),n=8,col='#7fe0ff',em=.2); return g
def sandikkapak():
    """menteşe (0,0,0): arka kenar; kapak +z yönünde"""
    g=G(); W,D=.82,.52; V=[];FF=[];k=7
    for i in range(k+1):
        a=pi*i/k
        for x in(-W/2,W/2): V.append((x,.0+.17*sin(a),D/2-D/2*cos(a)))
    FF=[(i*2,i*2+1,i*2+3,i*2+2) for i in range(k)]; N=[(0,sin(pi*(j//2)/k)+.05,-cos(pi*(j//2)/k)) for j in range(len(V))]; g.raw(V,N,[(v[0]*1.1,v[2]*1.1) for v in V],FF,'#9a6338',PLANK)
    g.raw([(v[0]*.96,v[1]*.92,v[2]) for v in V],[(-n[0],-n[1],-n[2]) for n in N],None,[f[::-1] for f in FF],'#6f4326')
    for s in(-1,1): c=[(s*W/2,.17*sin(pi*i/k),D/2-D/2*cos(pi*i/k)) for i in range(k+1)]; g.raw(c,[(s,0,0)]*len(c),None,[(0,i,i+1,i+1) for i in range(1,k)],'#8f5a34'); g.tube([(s*(W/2-.12),.17*sin(pi*i/k)+.008,D/2-D/2*cos(pi*i/k)) for i in range(k+1)],.03,4,col='#d8a13f')
    return g
def tomar():
    g=G()
    with g.at((0,.04,0),(0,25,90)): g.cyl(.036,.26,(0,-.13,0),n=9,col='#f7e6bf'); g.torus(.039,.010,(0,0,0),n=10,m=5,col='#d2574a'); g.sph(.018,(.038,0,0),n=6,col='#b23a34')
    return g
def zarf():
    g=G()
    with g.at((0,.02,0),(-72,0,0)): g.kutu((.30,.20,.014),(0,0,0),col='#fff6e6',sil=''); g.plate([(-.15,.10,.009),(.15,.10,.009),(0,.0,.013)],[(1,0,2)],col='#f2dcc2',two=True); g.sph(.024,(0,.012,.012),sc=(1,1,.5),n=9,col='#f0506e')
    return g
def tumsek():
    g=G(); g.rock(.34,(0,-.05,0),(1.1,.36,1.),6,amp=.2,col='#8a6242',lay=SOIL,n=1)
    for a in(45,-45): g.kutu((.36,.03,.075),(0,.095,0),(0,a,0),col='#fff0c8',em=.2,sil='')
    return g
def cukur():
    g=G()
    for i in range(9): a=2*pi*i/9; g.sph(.13,(.42*cos(a),.0,.40*sin(a)),(1.2,.55+.2*(i%3)/2,1.),n=7,col='#7a5538',lay=SOIL)
    g.lathe([(0,.015),(.38,.02)],n=14,col='#3f2a1e',lay=SOIL); return g
def kurek():
    """sap yukarı, ağız aşağı (0,0,0)"""
    g=G(); g.cyl(.018,.78,(0,.22,0),n=6,col='#c99a62',lay=WOOD); g.kutu((.15,.035,.035),(0,1.0,0),col='#8a5a34',sil=''); g.kutu((.17,.24,.018),(0,0,0),col='#9fb0ba',sil='',tap=1.05); return g
def cubuk():
    """marşmelov çubuğu: el (0,0,0), uç +z 1.05"""
    g=G(); g.tube([(0,0,-.1),(.008,.01,.4),(0,0,1.05)],.011,5,col='#8a6242',lay=WOOD); return g
def marsmelov(): g=G(); g.cyl(.052,.085,(0,-.0425,0),(90,0,0),bv=.016,n=10,col='#ffffff'); return g
def ortu():
    """piknik örtüsü 2.1 x 1.7, tabak, sepet, termos"""
    g=G(); nx,nz=10,8; W,D=2.1,1.7
    for i in range(nx):
        for j in range(nz): x,z=(i+.5)/nx*W-W/2,(j+.5)/nz*D-D/2; g.kutu((W/nx,.018,D/nz),(x,.012,z),col=['#fff4e8','#f08a80','#e2524c'][(i%2)+(j%2)],sil='b'+('' if i==0 else 'l')+('' if i==nx-1 else 'r')+('' if j==nz-1 else 'f')+('' if j==0 else 'k'))
    with g.at((-.62,.03,-.42)): 
        g.lathe([(.0,0),(.17,0),(.21,.17),(.19,.17),(.16,.03),(0,.03)],n=12,col='#c99a5c',lay=THATCH,us=2,sc=(1.25,1,.9)); g.torus(.20,.014,(0,.15,0),(90,0,0),n=16,m=5,a0=pi,a1=2*pi,col='#a87a44'); g.sph(.06,(.05,.16,.02),n=8,col='#e2524c'); g.sph(.055,(-.06,.16,-.03),n=8,col='#ffcf5e'); g.sph(.05,(-.02,.17,.07),n=8,col='#8fc45c')
    for x,z,c in((-.18,.30,'#ffffff'),(.30,.34,'#ffffff')):
        g.lathe([(0,0),(.07,0),(.125,.018),(.12,.022),(.06,.010),(0,.010)],(x,.03,z),n=12,col=c)
    for i in range(3): a=i*2.1; g.kutu((.075,.05,.055),(-.18+.045*cos(a),.045,.30+.045*sin(a)),(0,i*50,0),col=['#ffd99a','#f7b26a','#ffe6bf'][i],sil='b'); g.sph(.026,(.30+.05*cos(a),.065,.34+.05*sin(a)),n=7,col='#e8364f')
    g.lathe([(0,0),(.055,0),(.055,.2),(.035,.225),(.035,.27),(0,.27)],(.22,.03,-.18),n=10,col='#4f9a8c',cols=['#4f9a8c','#4f9a8c','#4f9a8c','#f0e2c6','#f0e2c6','#f0e2c6'])
    for x,z in((.02,-.14),(.42,-.02)): M.bardak(g,(x,.03,z)) if hasattr(M,'bardak') else g.lathe([(.022,0),(.018,.03),(.028,.07)],(x,.03,z),n=8,col='#c4381e')
    g.seat((-.45,.03,.72),0,.12); g.seat((.55,.03,.70),0,.12); return g
def gramofon():
    g=G(); g.kutu((.46,.05,.46),(0,.62,0),col='#7a4a30',lay=WOOD,sil=''); g.kutu((.40,.20,.40),(0,.67,0),col='#9a6338',lay=WOOD,sil='b')
    for x in(-1,1):
        for z in(-1,1): g.kalas((x*.18,.62,z*.18),(x*.21,0,z*.21),.04,.04,'#6f4326')
    g.cyl(.165,.02,(0,.87,0),n=16,col='#26222c'); g.cyl(.05,.022,(0,.872,0),n=10,col='#e2524c'); g.tube([(.15,.88,-.14),(.15,.97,-.14),(.05,.95,.0),(.04,.90,.02)],.011,5,col='#d8a13f')
    P=[(.0,0,0)]; R=[(.022,0),(.03,.12),(.05,.26),(.10,.38),(.19,.47),(.27,.50),(.285,.51),(.26,.50),(.17,.45),(.06,.35),(0,.3)]
    with g.at((-.12,.90,-.16),(38,20,0)): g.lathe(R,n=14,col='#e0ae4e',cols=['#c08a34','#c08a34','#d8a13f','#e0ae4e','#ecc468','#f4d484','#f4d484','#c9803a','#b0662e','#8a4a24','#6a3418'])
    return g
def fisek():
    g=G(); g.kutu((.62,.26,.42),(0,0,0),col='#c4483c',lay=PLANK,us=1.2,sil='b'); g.kutu((.64,.03,.44),(0,.13,0),col='#ffd35e',sil='')
    for i in range(3):
        for j in range(2): c=['#6fdcf5','#ffd27a','#ff8fc4'][(i+j)%3]; g.cyl(.05,.24,(-.19+.19*i,.24,-.09+.18*j),n=9,col=c); g.lathe([(.055,0),(0,.09)],(-.19+.19*i,.48,-.09+.18*j),n=9,col='#fff3d6')
    return g
def dilek():
    """gökyüzü feneri (kâğıt)"""
    g=G(); g.lathe([(.16,0),(.20,.06),(.23,.24),(.21,.42),(.12,.52),(0,.55)],n=12,col='#ffcf8a',cols=['#ff9a4a','#ffb45e','#ffd08a','#ffe0a8','#ffe6b8','#ffe6b8'],em=.85); g.torus(.16,.012,(0,0,0),n=12,m=4,col='#a8683a'); g.sph(.035,(0,.02,0),n=6,col='#fff2c0',em=1.); return g
def kristal():
    g=G(); r=np.random.default_rng(3)
    for i,(x,z,h,a,b) in enumerate(((0,0,.62,0,0),(.16,.05,.40,18,-6),(-.15,.08,.44,-16,6),(.03,-.15,.36,4,-22),(-.05,.17,.26,-8,24))): g.lathe([(.0,-.05),(.075*h**.5,.0),(.092*h**.5,h*.72),(0,h)],(x,0,z),(b,30*i,-a),n=6,col='#ffffff',crease=20,em=.35)
    [g.sph(.17,(.17*cos(q*1.26),-.02,.16*sin(q*1.26)),sc=(1.1,.5,1),n=6,col=['#6f6a78','#5f5a68'][q%2],lay=STONE) for q in range(5)]; return g
def hediye():
    g=G(); g.kutu((.34,.24,.34),(0,0,0),col='#ff8fb0',sil='b'); g.kutu((.38,.07,.38),(0,.23,0),col='#ff9fbc',sil=''); g.kutu((.06,.31,.39),(0,0,0),col='#fff4e6',sil='b'); g.kutu((.39,.31,.06),(0,0,0),col='#fff4e6',sil='b')
    for s in(-1,1): g.torus(.06,.018,(s*.06,.35,0),(90,0,s*30),n=12,m=5,col='#fff4e6')
    return g
def buket():
    g=G(); g.lathe([(.03,0),(.11,.24),(.095,.24)],n=10,col='#fff0dc')
    for i in range(9): a=i*2.4; R=.030*i**.5*1.05; c=['#ff7a9c','#ffd35e','#ffffff','#c49aff','#ff9a6e'][i%5]; p=(R*cos(a),.29+.03*cos(i),R*sin(a)); g.sph(.036,p,sc=(1,.7,1),n=7,col=c); g.sph(.015,(p[0],p[1]+.022,p[2]),n=5,col='#ffe9a0')
    for i in range(5): a=i*1.26; g.sph(.03,(.09*cos(a),.25,.09*sin(a)),sc=(1,.5,1),n=6,col='#6fae52')
    return g
def masaokey():
    """masa üstü okey: iki ıstaka ve taşlar; taban masa yüzü"""
    g=G()
    for s in(-1,1):
        with g.at((0,0,s*.27),(0,0 if s>0 else 180,0)):
            g.kutu((.62,.05,.10),(0,0,0),col='#8f5230',lay=WOOD); g.kutu((.62,.05,.03),(0,.05,-.035),col='#a5633a',lay=WOOD)
            for i in range(11): g.kutu((.044,.062,.014),(-.25+.05*i,.05,.0),(-14,0,0),col='#fff3dc',sil='b')
    for i in range(3):
        for k in range(3): g.kutu((.062,.014,.044),(-.12+.10*i,.015*k,0),(0,i*7-5,0),col='#fff3dc',sil='b')
    return g
def masakart():
    g=G(); g.kutu((.075,.035,.11),(-.12,0,0),col='#d2574a',sil='b')
    for i,(x,z,a,c) in enumerate(((.05,0,8,'#fffaf0'),(.06,.01,-14,'#fffaf0'),(-.02,.24,4,'#d2574a'),(.05,.245,-8,'#d2574a'),(.12,.24,-18,'#d2574a'),(-.03,-.24,-6,'#d2574a'),(.04,-.245,6,'#d2574a'))): g.kutu((.072,.004,.105),(x,.003*i,z),(0,a,0),col=c,sil='b')
    for k in(0,1): g.sph(.012,(.052+.012*k,.016,.0),sc=(1,.2,1),n=5,col='#e2404a')
    return g
# ---------- uzaktaki manzaralar
def fok():
    g=G(); R=[(-.62,.10,.05,.03),(-.5,.13,.12,.10),(-.25,.20,.20,.18),(.02,.26,.24,.24),(.22,.36,.20,.22),(.36,.50,.155,.165),(.47,.60,.145,.14),(.58,.62,.105,.10),(.64,.60,.05,.05)]; loft(g,R,lambda u,t,an: mix('#7f8896','#e2ddd4',min(1,max(0,(u-.45)/.3))) if noise3(A([[t*8,u*6,an]]),2)[0]<.35 else hx('#5f6876'),12,rough=.3)
    for s in(-1,1): g.sph(.024,(s*.085,.665,.555),n=7,col='#17151e'); g.sph(.007,(s*.095,.675,.575),n=5,col='#ffffff',em=.3); g.sph(.03,(s*.035,.585,.635),sc=(1,.8,.8),n=6,col='#d8d2c8')
    g.sph(.02,(0,.615,.665),n=6,col='#2a2630')
    yan_yuz(g,[(.17,.16,.22),(.42,.02,.10),(.40,.02,-.02),(.16,.10,.06)],'#6a7382'); yan_yuz(g,[(.02,.10,-.58),(.18,.06,-.78),(.08,.08,-.80),(.0,.10,-.66)],'#6a7382'); return g
def yunus():
    g=G(); R=[(-.95,0,.02,.04),(-.75,.0,.06,.09),(-.45,.02,.13,.16),(-.1,.04,.19,.21),(.2,.04,.20,.21),(.45,.03,.17,.18),(.62,.03,.12,.13),(.70,.0,.06,.06),(.88,-.02,.035,.03)]; loft(g,R,lambda u,t,an: mix('#4a6f9a','#eaf2f6',min(1,max(0,(u-.48)/.16))),12,rough=.25)
    yuzgec(g,[(.22,.12),(.46,-.16),(.40,-.20),(.18,-.18)],'#3f628c'); yan_yuz(g,[(.17,-.02,.30),(.42,-.14,.08),(.36,-.14,.02),(.17,-.05,.14)],'#3f628c'); yan_yuz(g,[(.0,.0,-.88),(.30,.0,-1.12),(.24,.0,-1.14),(.0,.0,-1.02)],'#3f628c'); goz(g,.115,.05,.56,.022,'#2a3a50'); return g
def balina():
    """suya dalan kuyruk"""
    g=G(); g.lathe([(.34,-.8),(.26,-.1),(.14,.5),(.08,.8)],n=10,sc=(1,1,.6),col='#3f5a7c')
    for s in(-1,1): V=[(0,.70,.05),(s*.35,.98,.05),(s*.95,1.12,.0),(s*1.15,1.02,.0),(s*.7,.82,.0),(s*.25,.70,.0),(0,.92,.04)]; FF=[(0,1,5,5),(1,2,3,3),(1,3,4,4),(1,4,5,5),(0,6,1,1)]; g.raw(V,[(0,.4,1)]*7,None,FF,'#4a6a90',fix=False); g.raw(V,[(0,.4,-1)]*7,None,[f[::-1] for f in FF],'#7f9cba',fix=False)
    return g
def yelkenli():
    g=G(); L=4.; V=[];FF=[];n=7
    for i in range(n): t=-1+2*i/(n-1); w=.62*(1-abs(t)**2.6)**.6; h=.5+.35*abs(t)**3; V+=[(-w,h,t*L/2),(-w*.5,-.1,t*L/2*.8),(w*.5,-.1,t*L/2*.8),(w,h,t*L/2)]
    FF=[(i*4+k,i*4+k+1,i*4+k+5,i*4+k+4) for i in range(n-1) for k in range(3)]; g.raw(V,[(np.sign(v[0])*.9,-.2,v[2]*.2) for v in V],[(v[2]*.8,v[1]) for v in V],FF,'#a8623c',PLANK); g.raw([v for i in range(n) for v in((V[i*4][0]*.95,.46,V[i*4][2]),(V[i*4+3][0]*.95,.46,V[i*4][2]))],[(0,1,0)]*(n*2),None,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)],'#e0b47a',WOOD)
    g.cyl(.05,4.2,(0,.4,.2),n=6,col='#8a5a34'); g.kalas((0,.95,.2),(0,.95,-1.9),.05,.05,'#8a5a34')
    for P,c in(([(0,1.05,.12),(0,4.3,.18),(.22,1.8,-.9),(.10,1.05,-1.8)],'#fff4e0'),([(0,1.0,.32),(0,4.1,.26),(.18,1.7,1.1),(.05,.75,1.95)],'#ff9f7a')): F1=[(0,1,2,2),(0,2,3,3)]; g.raw(P,[(1,.2,0)]*4,None,F1,c,FAB,fix=False,em=.05); g.raw(P,[(-1,.2,0)]*4,None,[f[::-1] for f in F1],c,FAB,fix=False,em=.05)
    return g
def balon():
    g=G(); P=[(.10,1.55),(.34,1.85),(.78,2.5),(1.08,3.2),(1.14,3.75),(.98,4.3),(.60,4.75),(.22,4.93),(0,4.96)]; n=12
    for i in range(n): g.lathe(P,n=1,a0=2*pi*i/n,a1=2*pi*(i+1)/n,col=['#ff7a5c','#ffd98a','#ff9fb8'][i%3],em=.06)
    g.kutu((.52,.36,.52),(0,.35,0),col='#b98045',lay=THATCH,us=1.4,sil=''); g.kutu((.58,.05,.58),(0,.70,0),col='#7a4a30',sil='')
    for x in(-1,1):
        for z in(-1,1): g.kalas((x*.25,.72,z*.25),(x*.28,1.9,z*.28),.014,.014,'#6a4a34')
    g.sph(.06,(0,1.1,0),n=6,col='#ffb45e',em=1.); return g
def adacik():
    g=G()
    for i,(x,z,sx,sy,sz) in enumerate(((0,0,3.2,1.15,2.4),(1.7,.9,1.8,.75,1.5),(-1.8,.5,1.6,.95,1.4),(-.6,-1.4,2.,.7,1.4),(1.4,-1.1,1.1,.55,1.))): kaya(g,(x,-.35,z),(sx*1.25,sy*1.0,sz*1.25),i+11,i*47,col=['#a79c90','#968c82'][i%2])
    return g
def samandra2():
    """açıktaki ışıklı şamandıra"""
    g=G(); g.lathe([(0,-.3),(.34,-.3),(.38,.0),(.34,.18),(.10,.24),(.08,.9),(0,.9)],n=12,col='#e2524c',cols=['#e2524c']*3+['#fff4e0','#fff4e0','#e2524c','#e2524c']); g.sph(.10,(0,.98,0),n=8,col='#ffe08a',em=1.); g.light((0,1.,0),.8,4.,'#ffd27a'); return g
def kaplumbaga():
    g=G(); g.sph(.20,(0,.05,0),sc=(1,.62,1.2),n=12,y0=pi*.45,col='#6f8f4a'); 
    for i in range(6): a=2*pi*i/6; g.sph(.05,(.12*cos(a),.125,.14*sin(a)),sc=(1,.4,1),n=6,col='#8fae5c')
    g.sph(.055,(0,.165,0),sc=(1,.4,1),n=6,col='#8fae5c'); g.sph(.065,(0,.09,.30),sc=(.85,.8,1.1),n=9,col='#a8bf7c'); goz(g,.042,.115,.335,.013)
    yan_yuz(g,[(.12,.05,.16),(.36,.01,.14),(.32,.01,.02),(.13,.04,.05)],'#8fae5c'); yan_yuz(g,[(.10,.05,-.16),(.24,.01,-.28),(.14,.01,-.30),(.05,.04,-.20)],'#8fae5c'); return g
def mantar():
    """ezgi mantarı: şapka beyaz, oyunda boyanır"""
    g=G(); g.lathe([(.10,0),(.075,.12),(.065,.34),(.05,.46)],n=9,col='#fff4e0'); g.lathe([(.05,.42),(.27,.36),(.30,.41),(.24,.55),(.12,.65),(0,.68)],n=14,col='#ffffff',cols=['#ffe9d6','#ffe9d6','#ffffff','#ffffff','#ffffff','#ffffff'],em=.55)
    for a,r,y in((.3,.17,.60),(1.7,.20,.575),(2.9,.13,.635),(4.2,.21,.56),(5.4,.15,.62)): g.sph(.028,(r*cos(a),y,r*sin(a)),sc=(1,.5,1),n=6,col='#ffffff',em=.9)
    return g
def kayikkurek():
    """kayık küreği: menteşe (0,0,0), tutamak −x, pala +x"""
    g=G(); g.tube([(-.50,0,0),(1.0,0,0)],.018,6,col='#c99a62',lay=WOOD); g.kutu((.42,.016,.15),(1.12,-.008,0),col='#e8c890',lay=WOOD,sil='',tap=.8); g.torus(.028,.008,(0,0,0),(0,0,90),n=8,m=4,col='#6f4326'); return g
_=lambda f,**o:(f,{'engel':0,**o})
ESYA={**{'b_'+k:_(lambda v=v:balik(**v)) for k,v in F.items()},'b_kalkan':_(kalkan),'b_cizme':_(cizme),'b_sise':_(sise),
 'd_minare':_(minare),'d_tarak':_(tarak),'d_istiridye':_(istiridye),'d_yildiz':_(dyildiz),'d_cam':_(cam),'d_mercan':_(mercandal),'d_anahtar':_(anahtar),'d_fosil':_(fosil),'o_kozalak':_(kozalak),'o_tuy':_(tuy),'o_yonca':_(yonca),'o_palamut':_(palamutm),
 'olta':_(olta),'samandira':_(samandira),'durbun':_(durbun,engel={'r':.3}),'sandikalt':_(sandikalt),'sandikkapak':_(sandikkapak),'tomar':_(tomar),'zarf':_(zarf),'tumsek':_(tumsek),'cukur':_(cukur),'kurek':_(kurek),'cubuk':_(cubuk),'marsmelov':_(marsmelov),'ortu':_(ortu),'gramofon':_(gramofon,engel={'r':.32}),'fisek':_(fisek,engel={'w':.64,'d':.44}),'dilek':_(dilek),'kristal':_(kristal,engel={'r':.34}),'hediye':_(hediye),'buket':_(buket),'masaokey':_(masaokey),'masakart':_(masakart),
 'mantar':_(mantar,engel={'r':.16}),'kayikkurek':_(kayikkurek),'fok':_(fok),'yunus':_(yunus),'balina':_(balina),'yelkenli':_(yelkenli),'balon':_(balon),'adacik':_(adacik),'duba':_(samandra2),'kaplumbaga':_(kaplumbaga)}
