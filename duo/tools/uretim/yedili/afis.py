# Menü adası ve şerit: gerçek desteyle, 3B "Pis Yedi". python afis.py l|h|b  ·  sonra python afis.py son h|b
import sys,os; S='/tmp/duo-uretim'; sys.path[:0]=[S+'/artA/src',S+'/art/src']; sys.dont_write_bytecode=True; A=os.path.abspath('.')
if sys.argv[1]=='son':
    q=sys.argv[2]; sys.argv=['x']; from post3 import *
    if q=='b': banner('yedili','b',c0='#0f0b2c',c1='#33246b',glowc='#c0608a',isl=('race','stars','secrets'),seed=23)
    else: world('yedili',q)
    sys.exit()
q=sys.argv[1]; sys.argv=['x',q]; from kit3 import *
sc=reset(); rng=random.Random(7)
gr=tex('forrest_ground_01',.5,tint=(.5,.45,.42)); rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.86,.82,1.05),bump=1); h,rim=island(3.0,2.6,seed=77,top=gr,rock=rock,flat=.03,irregular=.08)
Z=.13; asf=tex('asphalt_02',.55,sat=.3,val=1.7,tint=(.78,.72,1.35),bump=.6); wal=tex('stone_block_wall',.8,sat=.4,val=1.1,tint=(1,.92,1.02),bump=.6); wht=mat('kw',lin('#f6ead4'),.6); red=mat('kr',lin('#e8506f'),.55); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); ink=mat('ink',lin('#1f1738'),.3,coat=.5); te=mat('te',(.97,.96,1.),.75); go,cy,pk=glow('go',GO,3.5),glow('cy',CY,4),glow('pk',PK,4)
cyl(2.46,.17,asf,(0,-.05,-.04),n=96,bv=.04)
# kaldırım taşları: çevrede bir pembe bir beyaz
for i in range(30):
    a=2*math.pi*i/30; box(.50,.22,.15,[wht,red][i%2],(2.44*math.cos(a),-.05+2.44*math.sin(a),Z-.03),(0,0,math.degrees(a)+90),bv=.035)
# tebeşir halkası ve ışınları
def cz(p,m=te,r=.016): tube([(x,y,Z+.008) for x,y in p],r,m,res=2)
cz([(1.62*math.cos(a/40*2*math.pi)*(1+.008*math.sin(a)),-.35+1.28*math.sin(a/40*2*math.pi)) for a in range(41)],te,.022); [cz([(1.74*math.cos(a),-.35+1.39*math.sin(a)),(1.86*math.cos(a),-.35+1.49*math.sin(a))],[te,mat('t1',lin('#ff9ccb'),.8),mat('t2',lin('#7fe4ff'),.8)][i%3],.015) for i,a in enumerate(math.radians(k*15) for k in range(24))]
# ---- kartlar: gerçek desteden
D=Image.open(A+'/deste.png').convert('RGB'); K=Image.open(A+'/sirt.png').convert('RGB'); LV=Image.open(A+'/levha.png').convert('RGBA')
def yuz(r,s):
    p=f'{A}/k_{r}{s}.png'; v=['A','2','3','4','5','6','7','8','9','10','J','Q','K'].index(r); im=D.crop((v*312,s*436,v*312+312,s*436+436)); l={0:0,6:2,7:3,10:4}.get(v)
    if l is not None: t=LV.crop((l*256,0,l*256+256,256)).resize((92,92),Image.LANCZOS); im.paste(t,(3,160),t); u=t.rotate(180); im.paste(u,(312-95,436-252),u)
    im.save(p); return p
def sirt(i): p=f'{A}/b_{i}.png'; K.crop((i*312,0,i*312+312,436)).save(p); return p
import kit3; kit3.CW,kit3.CH=312,436; B0=sirt(0)
def kart(r,s,loc,rot,z=.62,es=.10): return card(yuz(r,s),B0,loc,rot,z,es)
# yere saçılmış ceza yığını (dev yedinin ayağı altında)
rs=['3','K','9','5','Q','2','6','10','4','J','8','A','K','5','3','9','Q','6']
for i in range(26):
    a=rng.uniform(0,6.28); d=rng.uniform(0,1)**.6*.95; (kart(rs[i%18],i%4,(d*math.cos(a)*1.15,-.18+d*math.sin(a)*.8,Z+.02+i*.014),(rng.uniform(-5,5),rng.uniform(-5,5),rng.uniform(0,360)),.62) if i%3 else card(B0,yuz('3',1),(d*math.cos(a),-.2+d*math.sin(a)*.8,Z+.02+i*.014),(rng.uniform(-4,4),rng.uniform(-4,4),rng.uniform(0,360)),.62,.06))
# ---- Pis Yedi: parlak vinil oyuncak
def yedi():
    P=mat('yp',lin('#ff3f78'),.22,coat=.8,sss=.06); P2=mat('yp2',lin('#ff8db2'),.25,coat=.8); G=mat('slm',lin('#86d62f'),.12,coat=1,trans=.15); W=mat('goz',(1,1,1),.12,coat=1); T_=mat('dis',(1,.98,.93),.25,coat=.6); M_=mat('agz',lin('#5b0c2b'),.5)
    r=.36; c=[(-.62,0,1.02),(.62,0,1.02),(.02,0,-.72)]
    def sos(a,b,r,m): tube([a,b],r,m,res=12,smooth=False); sph(r,m,a,n=40); sph(r,m,b,n=40)
    sos(c[0],c[1],r,P); sos(c[1],c[2],r,P); tube([(-.60,-.20,1.27),(.55,-.20,1.27)],.045,P2)
    for x,z,q,py in((-.30,1.12,.27,-.30),(.30,1.14,.32,-.31)):
        sph(q,W,(x,py,z),(1,.62,1),40); sph(q*.46,ink,(x+.06,py-q*.50,z-.05),(1,.42,1),28); sph(q*.15,W,(x+.12,py-q*.66,z+.03),(1,.5,1),16)
    tube([(-.64,-.50,1.52),(-.36,-.58,1.42),(-.06,-.56,1.27)],.062,ink); tube([(.70,-.52,1.60),(.36,-.60,1.47),(.08,-.56,1.29)],.068,ink)
    # sırıtış
    n=24; up=[(-.24+.80*t,-.40-.05*math.sin(math.pi*t),.70-.16*math.sin(math.pi*t)+.14*t) for t in[i/n for i in range(n+1)]]; lo=[(-.22+.76*t,-.38-.05*math.sin(math.pi*t),.70-.52*math.sin(math.pi*t)**.8+.14*t) for t in[i/n for i in range(n+1)]]
    mesh('agz',up+lo,[(i,i+1,n+1+i+1,n+1+i) for i in range(n)],M_); mid=[tuple(a+(b-a)*.40*math.sin(math.pi*i/n)**.5 for a,b in zip(up[i],lo[i])) for i in range(n+1)]; mesh('dis',[(x,y-.018,z) for x,y,z in up+mid],[(i,i+1,n+1+i+1,n+1+i) for i in range(n)],T_); tube([(x,y-.02,z) for x,y,z in up]+[(x,y-.02,z) for x,y,z in reversed(lo)],.030,ink,cyclic=True); box(.12,.03,.13,gold,(.30,-.475,.52),(0,-8,0),bv=.015)
    # yeşil pislik
    for x,z,q in((-.86,1.30,.20),(-.70,1.36,.17),(-.97,1.12,.15)): sph(q,G,(x,-.12,z),(1,.9,.7),28)
    for x,z0,z1,q in((-.92,1.10,.62,.055),(-.76,1.0,.80,.05),(-1.0,1.05,.86,.045)): tube([(x,-.30,z0+.08),(x,-.32,(z0+z1)/2),(x,-.31,z1)],q,G); sph(q*1.5,G,(x,-.31,z1),n=20)
    # kollar: biri belde, biri kart fırlatıyor
    tube([(.22,0,.02),(-.24,-.12,-.02),(-.50,-.20,-.22),(-.20,-.34,-.34)],.060,ink); sph(.13,W,(-.16,-.36,-.34),n=24); tube([(.52,-.05,.36),(.92,-.12,.40),(1.16,-.26,.80)],.060,ink); sph(.14,W,(1.18,-.28,.90),n=24); [sph(.05,W,(1.18+dx,-.40,.98+dz),n=14) for dx,dz in((-.08,.04),(0,.07),(.08,.04))]
    # ayaklar
    for x,y in((-.16,-.12),(.26,-.10)): tube([(x*.6+.02,0,-.90),(x,y,-1.16)],.060,ink); sph(.17,W,(x+.02,y-.10,-1.22),(1,1.35,.62),24)
Y0=1.18; grp(yedi,(-.02,.10,Z+1.90),(0,0,0),1.17)
kart('7',1,(1.80,-.50,Z+3.22),(74,-14,-14),.80,.05)
# havada uçan kartlar: çember gibi yağar
for r,s,x,y,z,rx,ry,rz,k in(('J',2,-1.72,-.35,1.55,66,16,18,.66),('A',0,-1.42,.30,2.86,62,24,24,.60),('8',3,1.95,-.05,1.72,70,-14,-22,.64),('7',0,.36,.55,3.86,62,8,-8,.52),('K',3,-.66,.80,3.76,70,14,12,.50),('Q',1,1.36,.85,3.80,66,-18,-12,.46)): kart(r,s,(x,y,Z+z),(rx,ry,rz),k*1.1,.05)
for x,y,z,a in((-2.05,.35,2.2,30),(2.18,.5,2.55,-24)): card(B0,yuz('5',0),(x,y,Z+z),(60,a,a),.5,.08)
# ---- gazoz şişeleri
cam_=mat('sise',(.93,1,.97),.04,trans=.95,ior=1.42); 
def sise(x,y,c,e,s=1,kap=None,tl=(0,0)):
    def f():
        P=[(0,0),(.17,0),(.19,.02),(.19,.42),(.17,.50),(.10,.62),(.07,.74),(.066,.90),(.08,.91),(.08,.95),(0,.95)]; lathe(P,cam_,40); lathe([(0,.02),(.172,.02),(.175,.42),(.155,.49),(.08,.60),(0,.60)],mat('gz'+c,lin(c),.05,trans=.35,emit=lin(c),es=.35),36); lathe([(.192,.12),(.194,.12),(.194,.34),(.192,.34)],mat('et'+e,lin(e),.45),40); lathe([(.195,.15),(.1955,.15),(.1955,.17),(.195,.17)],wht,40); lathe([(.195,.29),(.1955,.29),(.1955,.31),(.195,.31)],wht,40)
        (lathe([(0,.055),(.085,.055),(.095,.0),(.085,0)],mat('kp'+kap,lin(kap),.3,metal=.5),24,(0,0,.90)) if kap else tube([(0,0,.1),(.02,0,.95),(.10,-.03,1.12)],.018,wht))
    grp(f,(x,y,Z),(tl[0],tl[1],0),s)
sise(-1.60,-1.30,'#ff9a1f','#d8304f',.92); sise(-1.22,-1.62,'#ff4f6e','#1f7fd0',.86,'#ffd24f'); sise(1.62,-1.22,'#ff9a1f','#1f7fd0',.90,'#e2314f')
for x,y,c in((-.86,-1.82,'#ffd24f'),(1.22,-1.72,'#e2314f'),(.40,-1.98,'#7fe4ff'),(-1.98,-.72,'#e2314f')): lathe([(0,.05),(.085,.05),(.10,.03),(.112,0),(.09,0)],mat('kp'+c,lin(c),.3,metal=.5),24,(x,y,Z+.01))
# kasa, saksılar, kedi, sokak lambası
put('wooden_crate_01',(-1.82,.92,Z),14,size=.52)
def teneke(x,y,c,c2,cc,s=1):
    def f():
        g=mat('tn'+c,lin(c),.35,metal=.2,coat=.5); box(.42,.36,.50,g,(0,0,0),bv=.03); box(.425,.365,.16,mat('tb'+c2,lin(c2),.4),(0,0,.17),bv=.028); foliage([(rng.uniform(-.08,.08),rng.uniform(-.06,.06),.60+rng.uniform(0,.1),.17,.16,.14) for _ in range(4)],1500,.05,('#1f5a38','#3f9a4c','#a4d060'),rng.randint(1,99),.4,'yp')
        m=mat('cc'+cc,lin(cc),.5,sheen=.3)
        for _ in range(16):
            a=rng.uniform(0,6.28); d=rng.uniform(.03,.2); X,Y_,Z_=d*math.cos(a),d*math.sin(a)-.03,.66+rng.uniform(.02,.16)
            for k in range(5): b=k*1.257; sph(.024,m,(X+.025*math.cos(b),Y_+.025*math.sin(b),Z_),(1,1,.6),8)
            sph(.013,mat('cor',lin('#ffe48a'),.5) if 'cor' not in bpy.data.materials else bpy.data.materials['cor'],(X,Y_-.01,Z_+.012),n=8)
    grp(f,(x,y,Z),(0,0,rng.uniform(-14,14)),s)
teneke(-1.35,1.45,'#1f7fd0','#fff2d8','#ff5f86',1.1); teneke(1.30,1.62,'#e8b01e','#c22b3f','#ffffff',1.05); teneke(1.82,1.10,'#2f9a63','#fff2d8','#ffb03c',.95)
put('concrete_cat_statue',(1.98,.42,Z),-24,size=.72,mtl=mat('kedi',lin('#f0953a'),.75,sheen=.6))
warm=glow('warm',(1,.62,.28),11); put('street_lamp_01',(-2.02,1.25,Z),0,size=3.5) 
plight((-1.95,.95,Z+3.05),(1,.66,.32),70,.12); plight((0,-2.2,2.4),(1,.80,.62),34,.4); plight((1.6,1.8,2.8),(1,.45,.75),40,.3); plight((-1.6,1.9,1.4),(.45,.7,1),22,.3)
R0=lambda x,y:math.hypot(x,y+.05)>2.60
grass(h,rim,n=15000,H=.13,seed=4,cols=('#24483a','#4f9458','#bcd070'),mask=lambda x,y:1 if R0(x,y) else 0); flowers(h,rim,220,['#ff6a9a','#ffd27a','#fff0d8','#8fd8ff'],6,mask=R0,qr=(.86,.97),clumps=16); foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.3,3.8,4.4,5.0,5.6) for k in range(4)],2200,.06,('#173f2a','#35803f','#8cc158'),14,.2,'hang'); sparkles(36,((-1.9,1.9),(-1.6,.5),(1.2,3.6)),[go,go,cy,pk],(.008,.02),3)
finish('yedili',q,dict(span=10.8,tx=-2.15,ty=0,tz=2.45,elev=12),tz=1.22,span=8.15,fill=.95,cy=.7,pk=.6,go=.5,world=.40,wcol='#8a78c8',elev=20)
