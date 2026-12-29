from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(12)
gr=tex('forrest_ground_01',.5,tint=(.5,.5,.42)); rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.90,.90,.95),bump=1)
h,rim=island(3.0,2.6,seed=88,top=gr,rock=rock,flat=.03,irregular=.09)
wood=tex('dark_wood',.9,val=1.5,sat=1.1,bump=.25,tint=(1,.74,.55)); rose=tex('rosewood_veneer1',1.2,val=1.7,sat=1.15,bump=.12,tint=(1,.80,.62)); stone=tex('monastery_stone_floor',.6,val=1.0,sat=.5,bump=.6); wallst=tex('stone_block_wall',.9,val=.95,sat=.5,tint=(1,.94,.9),bump=.7)
brass=mat('brass',(.98,.62,.22),.18,metal=1,coat=.2); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); felt=velvet('felt',(.012,.16,.095),(.5,1,.8)); fd=velvet('feltd',(.01,.10,.075),(.4,1,.8)); warm=glow('warm',(1,.62,.28),9); go,cy,pk=glow('go',GO,3.5),glow('cy',CY,4),glow('pk',PK,4)
Z=.13; cyl(2.50,.15,wallst,(0,-.05,-.03),n=96,bv=.04); poly([(2.36*math.cos(a),-.05+2.36*math.sin(a)) for a in[2*math.pi*i/96 for i in range(96)]],rep(iznik(),'izn',1.15,.25,.5,val=.62),Z+.012); 
lathe([(2.36,0),(2.36,.03),(2.50,.03),(2.50,0)],stone,96,(0,-.05,Z-.01)); torus(2.44,.014,glow('rimg',GO,2.4),(0,-.05,Z+.022),n=128)
# octagonal table
TZ=Z+.62; oc=lambda r:[(r*math.cos(math.pi/8+i*math.pi/4),r*math.sin(math.pi/8+i*math.pi/4)*.86) for i in range(8)]
def table():
    o=extr(oc(2.02),.12,rose,.03); o.location=(0,0,TZ-.12); o=extr(oc(1.86),.012,felt); o.location=(0,0,TZ-.002); o=extr(oc(1.90),.16,wood,.02); o.location=(0,0,TZ-.26)
    P=oc(1.94)
    for i in range(8): a,b=P[i],P[(i+1)%8]; tube([(*a,TZ+.004),(*b,TZ+.004)],.022,gold,smooth=False); 
    P=oc(1.62); tube([(*p,TZ+.012) for p in P+[P[0]]],.007,gold,smooth=False)
    for i in range(8):
        x,y=oc(1.62)[i]; lathe([(0,0),(.08,0),(.09,.05),(.05,.10),(.045,.18),(.09,.27),(.07,.36),(0,.37)],rose,24,(x,y,Z))
grp(table,(0,-.30,0))
# ---- tiles
iv=mat('ivory',(.84,.71,.48),.22,coat=.6,sss=.08); ivb=mat('ivoryb',(.78,.62,.40),.3,coat=.4)
NC=dict(r=mat('nr',(.72,.015,.03),.3),b=mat('nb',(.02,.10,.58),.3),k=mat('nk',(.02,.02,.03),.3),y=mat('ny',(.88,.34,.01),.3))
TW,TH_,TT=.235,.335,.075
def tile(n,c,s=1,back=False,m=None,nm=None):
    """upright: face -y, base z=0"""
    def f():
        box(TW,TT,TH_,m or iv,bv=.022,seg=4)
        if n is not None: 
            nm_=nm or NC[c]; text(str(n),nm_,.205 if n<10 else .175,.003,.002,BF,loc=(0,-TT/2-.001,TH_*.63),rot=(90,0,0)); heart(.034,.006,nm_,(0,-TT/2-.001,TH_*.20),(90,0,0),puff=True)
    return grp(f,sc=s)
def rack(rows,gl):
    L=2.02
    def f():
        # stepped rack, front is -y
        for y,z,hh in((-.13,0,.10),(.10,0,.38)): pass
        box(L+.12,.52,.075,rose,(0,.02,0),bv=.025); box(L+.12,.045,.085,rose,(0,-.225,.05),bv=.018); box(L+.12,.10,.33,rose,(0,.055,.05),bv=.02); box(L+.12,.045,.065,rose,(0,.012,.365),bv=.015) if 0 else None
        box(L+.12,.055,.52,rose,(0,.235,.05),(-10,0,0),bv=.02)
        for s in(-1,1): o=extr([(-.25,0),(.32,0),(.36,.62),(.20,.64),(.06,.42),(-.20,.16)],.055,wood,.015); o.rotation_euler=(math.pi/2,0,math.pi/2); o.location=(s*(L/2+.07)-.0275,0,0); sph(.028,gold,(s*(L/2+.10),.10,.28),n=12)
        tube([(-L/2-.05,-.252,.095),(L/2+.05,-.252,.095)],.013,gl,smooth=False)
        for r,(y,z) in enumerate(((-.155,.078),(.105,.385))):
            for i,t in enumerate(rows[r]):
                if not t: continue
                e=tile(t[0],t[1]); e.location=(-L/2+TW*.60+i*TW*1.035,y,z); e.rotation_euler=(math.radians(-11),0,0)
    return f
r=lambda s:[None if x=='-' else(int(x[:-1]),x[-1]) for x in s.split()]
# rows[0] = lower/front, rows[1] = upper/back
grp(rack([r('5r 6r 7r 8r - 1b 1k 1y'),r('9b 10b 11b - 13k 13r 13y -')],cy),(-.98,-.42,TZ+.005),(0,0,17),1.0)
grp(rack([r('3k 4k 5k - 7y 7r 7b 7k'),r('- 10y 11y 12y 13y - 2r 2b')],pk),(.98,-.42,TZ+.005),(0,0,-17),1.0)
# face-down stacks in the middle + indicator
for k in range(5):
    for j in range(4 if k<4 else 2): box(TW,TH_*.95,TT*.92,iv if (j+k)%2 else ivb,(-.56+k*.27,-1.12,TZ+.008+j*TT*.95),(0,0,rng.uniform(-3,3)),bv=.02,seg=4)
e=tile(4,'r'); e.location=(.42,-1.52,TZ+TT/2+.01); e.rotation_euler=(math.radians(-90),0,math.radians(8))
for x,y,n,c,a in((-.36,-1.56,8,'b',12),(.02,-1.60,12,'k',-20)): e=tile(n,c); e.location=(x,y,TZ+TT/2+.012); e.rotation_euler=(math.radians(-90),0,math.radians(a))
# floating okey tile
gt=mat('gt',(.86,.50,.17),.16,coat=.8,emit=GO,es=.04)
def ok():
    box(1,.26,1.36,gt,bv=.10,seg=6,base=False); 
    for s in(-1,1):
        P=rrect(.80,1.14,.10); o=tube([(x,-.135*1,z) for x,z in P+[P[0]]],.012,gold,smooth=False)
    st=[(.33*(1 if i%2==0 else .45)*math.sin(i*math.pi/5),.33*(1 if i%2==0 else .45)*math.cos(i*math.pi/5)) for i in range(10)]; o=extr(st,.05,mat('star',(.55,.004,.02),.3,coat=.4,emit=(1,.01,.03),es=.12),.012); o.rotation_euler=(math.pi/2,0,0); o.location=(0,-.115,.20)
    text('OKEY',mat('okt',(.10,.004,.015),.3),.27,.012,.006,BF,loc=(0,-.135,-.36),rot=(90,0,0))
grp(ok,(0,.30,2.12),(-8,0,9),.70); torus(.66,.014,go,(0,.45,2.12),(82,0,0),n=80); torus(.80,.006,go,(0,.45,2.12),(82,0,0),n=80); plight((0,-.35,2.1),GO,2,.2)
for i in range(16): a=2*math.pi*i/16; tube([(math.cos(a)*.86,.45,2.12+math.sin(a)*.86),(math.cos(a)*(.92+.07*(i%2)),.45,2.12+math.sin(a)*(.92+.07*(i%2)))],.010,go,smooth=False)
# tea
for x,r_ in((-1.42,30),(1.42,-50)): tea((x*.72,-1.46,TZ+.012),1.02,rot=r_); steam((x*.72,-1.46,TZ+.50),.34,.9)
# samovar on a carved stand
def samovar():
    lathe([(0,0),(.26,0),(.27,.05),(.17,.10),(.11,.17),(.13,.22),(.24,.32),(.31,.50),(.33,.68),(.29,.84),(.20,.92),(.22,.95),(.22,.99),(.14,1.02),(.10,1.10),(.10,1.18),(.15,1.21),(0,1.21)],brass,56)
    for z in(.50,.84): torus(.318 if z<.6 else .295,.014,gold,(0,0,z),n=56,k=8)
    for s in(-1,1): tube([(s*.31,0,.76),(s*.46,0,.80),(s*.47,0,.62),(s*.34,0,.58)],.022,brass); sph(.03,rose,(s*.47,0,.71),(1,1,2),14)
    tube([(0,-.27,.40),(0,-.42,.40),(0,-.44,.33)],.028,brass); tube([(0,-.38,.41),(0,-.38,.49)],.012,brass,smooth=False); box(.12,.02,.025,rose,(0,-.38,.49),bv=.008)
    pc=mat('porc',(.90,.90,.92),.12,coat=.8); pb=mat('porb',(.03,.16,.50),.15,coat=.8)
    lathe([(0,0),(.12,0),(.19,.07),(.20,.15),(.15,.25),(.09,.28),(.05,.32),(0,.33)],pc,48,(0,0,1.21)); torus(.198,.012,pb,(0,0,1.33),n=48,k=8); torus(.12,.010,pb,(0,0,1.47),n=48,k=8); sph(.03,gold,(0,0,1.56),n=12); tube([(.17,0,1.32),(.28,0,1.37),(.32,0,1.47)],.028,pc,radii=[1.3,.9,.6]); tube([(-.17,0,1.43),(-.30,0,1.44),(-.31,0,1.32),(-.19,0,1.27)],.018,pc)
lathe([(0,0),(.32,0),(.30,.05),(.10,.10),(.09,.34),(.34,.42),(.36,.47),(0,.47)],rose,48,(-1.62,1.28,Z)); grp(samovar,(-1.62,1.28,Z+.47),(0,0,18),.98); steam((-1.30,1.28,Z+2.0),.5,1.2)
# chairs behind the table: blue and pink cushions
def chair(c):
    cm=mat('ch%s'%c,lin(c),.85,sheen=.6)
    def f():
        for x in(-.24,.24): tube([(x,-.24,0),(x,-.23,.46)],.03,wood,smooth=False); tube([(x,.24,0),(x*.98,.26,.5),(x*.95,.34,1.12)],.032,wood)
        cyl(.33,.06,wood,(0,0,.45),n=40); sph(.30,cm,(0,0,.53),(1,1,.22),30)
        for z in(.70,.86,1.04): tube([(-.235,.29+(z-.7)*.12,z),(0,.34+(z-.7)*.12,z+.03),(.235,.29+(z-.7)*.12,z)],.026,wood)
    return f
grp(chair('#2a6bd8'),(-.72,1.35,Z),(0,0,12),1.12); grp(chair('#d8306e'),(.72,1.35,Z),(0,0,-12),1.12)
# lemon tree in a glazed pot
lathe([(0,0),(.20,0),(.30,.20),(.31,.36),(.35,.40),(.33,.44),(.28,.42),(0,.40)],mat('pot',(.03,.22,.46),.15,coat=.9),44,(1.72,1.22,Z)); torus(.315,.014,gold,(1.72,1.22,Z+.30),n=44,k=8)
bl=tree((1.72,1.22,Z+.38),1.75,5,.05,cols=('#1a4a30','#3a8a45','#9ccc5a'),n=7500,leaf=.085,blobs=7,roots=False,spread=.95,cr=.40); lm=mat('lemon',(1,.62,.05),.35,coat=.4,emit=(1,.6,.05),es=.12)
for i in range(15): b=rng.choice(bl); a=rng.uniform(3.3,6.1); sph(.055,lm,(b[0]+b[3]*math.cos(a),b[1]+b[4]*math.sin(a),b[2]+b[5]*rng.uniform(-.7,.3)),(1,1,1.2),14)
# posts with string lights
wire=mat('wire',(.02,.02,.03),.6); PT=[(-2.28,.95,2.95),(2.28,.95,2.95)]
for p in PT: tube([(p[0],p[1],0),p],.035,wood,smooth=False); sph(.05,gold,p,n=14)
bulbs(PT,warm,wire,.038,.16,.24)
for x,y in((-1.25,-2.02),(1.25,-2.02)): put('Lantern_01',(x,y,Z+.015),rng.uniform(0,90),size=.40); sph(.04,warm,(x,y,Z+.19),n=12); plight((x,y-.1,Z+.24),(1,.55,.22),4,.05)
plight((0,-1.9,2.3),(1,.80,.55),36,.4); plight((-.9,.7,2.2),(1,.62,.30),14,.3)
R0=lambda x,y:math.hypot(x,y+.05)>2.56
grass(h,rim,n=17000,H=.13,seed=4,cols=('#1d4a3a','#4a9060','#c8d078'),mask=lambda x,y:1 if R0(x,y) else 0)
scatter(['fern_02'],h,rim,10,(.22,.36),seed=6,mask=R0,qr=(.8,.97)); scatter(['rock_moss_set_02'],h,rim,6,(.12,.24),seed=7,mask=R0,qr=(.85,.97))
flowers(h,rim,220,['#ffffff','#8fe0ff','#ffe07a','#7ff0d0'],5,mask=R0,qr=(.85,.97),clumps=16)
foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.4,3.9,4.4,4.9,5.4,5.8) for k in range(4)],2200,.06,('#173f2a','#35803f','#8cc158'),14,.2,'hang')
sparkles(34,((-1.8,1.8),(-1.2,.8),(1.2,2.9)),[go,go,cy,pk],(.008,.02),4)
finish('okey',q,dict(span=7.4,tx=-1.25,ty=-.3,tz=1.48,elev=18),tz=.50,span=8.0,fill=.9,cy=.7,pk=.7,go=.45,world=.36,wcol='#6a88b8',elev=28)
