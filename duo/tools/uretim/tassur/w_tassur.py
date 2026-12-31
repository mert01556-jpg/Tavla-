import sys; sys.path.insert(0,'/tmp/duo-uretim/artA/src')
import kit3; from kit3 import *
kit3.OUT=S+'/tassur/out'; os.makedirs(kit3.OUT,exist_ok=True)
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('forrest_ground_01',.5,tint=(.52,.56,.42)); rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.92,.90,.95),bump=1)
h,rim=island(3.0,2.6,seed=61,top=gr,rock=rock,flat=.03,irregular=.09)
wal=tex('rosewood_veneer1',1.1,val=1.5,sat=1.05,bump=.12,tint=(1,.78,.60)); dark=tex('dark_wood',.9,val=1.35,sat=1.0,bump=.25,tint=(1,.76,.58)); stone=tex('monastery_stone_floor',.62,val=1.15,sat=.6,tint=(1.0,.90,.80),bump=.6)
brass=mat('brass',(.98,.62,.22),.18,metal=1,coat=.2); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); warm=glow('warm',(1,.62,.28),9); go,cy,pk=glow('go',GO,2.8),glow('cy',CY,4),glow('pk',PK,4)
iv=mat('ivory',(.74,.62,.42),.24,coat=.5,sss=.06); ivg=mat('ivoryg',(.95,.62,.22),.22,coat=.6,emit=GO,es=.05); wb=tex('rosewood_veneer1',2.2,val=1.9,sat=1.1,bump=.1,tint=(1,.76,.52)); NB=mat('nb',(.0,.075,.34),.35); NP=mat('np',(.62,.006,.10),.35)
Z=.12; cyl(2.46,.14,stone,(0,-.05,-.03),n=96,bv=.04); torus(2.40,.014,glow('rimg',GO,2.4),(0,-.05,Z+.004),n=128)
TW,TH_,TT=.405,.50,.24
star=[(.052*(1 if i%2==0 else .42)*math.sin(i*math.pi/5),.052*(1 if i%2==0 else .42)*math.cos(i*math.pi/5)) for i in range(10)]
def tile(n=None,c='b',s=1,m=None):
    """face +z, centre origin; n None -> wooden back up"""
    def f():
        if n is None:
            box(TW*.97,TH_*.97,TT*.42,iv,(0,0,-TT/2),bv=.035,seg=4); box(TW*.97,TH_*.97,TT*.60,wb,(0,0,-TT*.10),bv=.035,seg=4)
            t=tube([(x*.62,y*.62,TT/2+.001) for x,y in rrect(TW,TH_,.05)+[rrect(TW,TH_,.05)[0]]],.006,brass,smooth=False); o=extr([(.06*math.cos(a),.085*math.sin(a)) for a in(0,math.pi/2,math.pi,-math.pi/2)],.006,brass); o.location=(0,0,TT/2-.002)
        else:
            nm=NB if c=='b' else NP; box(TW*.97,TH_*.97,TT*.42,wb,(0,0,-TT/2),bv=.035,seg=4); box(TW*.97,TH_*.97,TT*.60,m or iv,(0,0,-TT*.10),bv=.035,seg=4)
            text(str(n),nm,.42,.004,.002,BF,loc=(0,.05,TT/2),rot=(0,0,0))
            if c=='b': o=extr(star,.006,nm); o.location=(0,-.175,TT/2-.001)
            else: heart(.045,.006,nm,(0,-.175,TT/2),(0,0,0))
    return grp(f,sc=s)
# ---- the board: leaning, local xy = board plane
NX=8; PX=.435; W=NX*PX; H=4*TH_; G=[
 "1h3b.678", "123h56.8", "h23h5678", "h23hhh7h"]   # row 0 = top; digits = blue open, h = hidden
def board():
    box(W+.30,H+.30,.10,dark,(0,0,-TT/2-.13),bv=.03); box(W+.06,H+.02,.02,mat('ch',(.05,.02,.012),.6),(0,0,-TT/2-.035),bv=0)
    for s in(-1,1): box(.11,H+.34,.34,wal,(s*(W/2+.085),0,-TT/2-.08),bv=.03); tube([(s*(W/2+.085),-H/2-.10,TT/2+.03),(s*(W/2+.085),H/2+.10,TT/2+.03)],.012,cy if s<0 else pk,smooth=False)
    for i in range(1,NX): box(.018,H,.12,wal,(-W/2+i*PX,0,-TT/2-.03),bv=.005)
    for i in range(NX):
        x=-W/2+(i+.5)*PX; o=box(PX*.86,.20,.05,brass,(x,H/2+.16,-TT/2+.02),bv=.015); text(str(i+1),mat('nd%d'%i,(.10,.03,.01),.4),.17,.004,.001,BF,loc=(x,H/2+.16,-TT/2+.072),rot=(0,0,0))
    full=2
    for r,row in enumerate(["1h3h567h","123h5h7h","h23h5678","h23hhh7h"]):
        for c,ch in enumerate(row):
            if c==5 and r==3: continue
            e=tile(None if ch=='h' else int(ch),'b',m=ivg if c in(1,2) and ch!='h' else None); e.location=(-W/2+(c+.5)*PX,H/2-(r+.5)*TH_,.0)
BZ=1.62; A=62
grp(board,(0,.30,BZ),(A,0,0))
R=Matrix.Rotation(math.radians(A),4,'X'); P=lambda x,y,z:Vector((0,.30,BZ))+R@Vector((x,y,z))
# locked columns glow
for c in(1,2):
    x=-W/2+(c+.5)*PX; pts=[(x-PX*.47,H/2),(x+PX*.47,H/2),(x+PX*.47,-H/2),(x-PX*.47,-H/2),(x-PX*.47,H/2)]; tube([P(a,b,TT/2+.012) for a,b in pts],.012,go,smooth=False)
# tile being pushed into column 6 from above and the one falling out
x6=-W/2+5.5*PX; e=tile(6,'b',1.0); e.location=P(x6,H/2+TH_*.98,.05); e.rotation_euler=(math.radians(A),0,0)
for dx,L,w in((-.15,.55,.010),(0,.85,.016),(.15,.60,.010)): tube([P(x6+dx,H/2+TH_*1.62,.05),P(x6+dx,H/2+TH_*1.62+L,.05)],w,go,radii=[1,.05],smooth=False)
plight(P(x6,H/2+TH_*1.5,.5),GO,5,.15)
e=tile(4,'p',1.22); e.location=P(x6+.06,-H/2-TH_*.95,.42); e.rotation_euler=(math.radians(52),math.radians(-10),math.radians(13)); plight(P(x6,-H/2-TH_*.7,.95),PK,3,.12)
for dx,L in((-.17,.24),(.0,.34),(.17,.24)): tube([P(x6+dx,-H/2-.02,.14),P(x6+dx,-H/2-.02-L,.24)],.009,pk,radii=[.1,1],smooth=False)
# easel legs
for s in(-1,1): tube([(s*1.35,.62,Z),(s*1.35,.05,BZ-.55)],.06,dark,smooth=False); tube([(s*1.35,1.35,Z),(s*1.35,.72,BZ+.50)],.05,dark,smooth=False); sph(.05,gold,(s*1.35,.05,BZ-.52),n=14)
tube([(-1.35,.75,Z+.35),(1.35,.75,Z+.35)],.035,dark,smooth=False)
# tiles waiting on the terrace
def lay(x,y,a,n=None,c='b',z=0,s=.92): e=tile(n,c,s); e.location=(x,y,Z+TT*s/2+z); e.rotation_euler=(0,0,math.radians(a))
for k in range(3): lay(-1.62,-1.10,4-5*k,None,z=k*TT*.92)
lay(-1.62,-1.10,-9,7,'b',3*TT*.92); 
for k in range(2): lay(1.66,-1.02,-6+9*k,None,z=k*TT*.92)
lay(1.66,-1.02,12,2,'p',2*TT*.92); lay(-1.05,-1.62,18,5,'b'); lay(1.06,-1.66,-16,8,'p'); lay(-.45,-1.95,-8,None)
# lemonade
def lemonade(loc,c):
    gl=bpy.data.materials.get('lgl') or mat('lgl',(.95,.98,1),.02,trans=1,ior=1.12,coat=.5,spec=.6); lq=bpy.data.materials.get('llq') or mat('llq',(1.0,.78,.18),.08,trans=.35,ior=1.2,coat=.6,emit=(1,.62,.05),es=.16); ls=bpy.data.materials.get('lsl') or mat('lsl',(1,.66,.05),.4,emit=(1,.6,.05),es=.1)
    def f(): lathe([(0,.02),(.10,.02),(.125,.40),(0,.40)],lq,36); lathe([(0,0),(.11,0),(.115,.02),(.145,.50),(.135,.50)],gl,40); tube([(.02,0,.06),(.07,.02,.45),(.16,.04,.70)],.013,c); torus(.09,.022,ls,(-.13,-.02,.48),(80,0,30),n=30,k=8); cyl(.085,.018,mat('lin%d'%id(c),(1,.86,.45),.4),(-.13,-.01,.48),(80,0,30),n=30,bv=0)
    return grp(f,loc,(0,0,rng.uniform(-20,20)),1.0)
lemonade((.10,-1.62,Z),cy); lemonade((.42,-1.88,Z),pk)
lm=mat('lemon',(1,.60,.04),.35,coat=.4,emit=(1,.55,.03),es=.10); lf=mat('lemleaf',(.05,.26,.06),.4,coat=.3)
def lemon(p,s=1,a=0):
    def f(): sph(.105,lm,(0,0,.10),(1.28,1,1),24); sph(.03,lm,(.135,0,.10),(1.2,1,1),12)
    return grp(f,p,(0,0,a),s)
for x,y,a in((-1.98,-1.30,20),(-2.02,-.95,100),(2.02,-1.35,60),(-.10,-2.12,140),(2.10,-.78,10)): lemon((x,y,Z),1,a)
# lemon trees in glazed pots
for s,sd in((-1,5),(1,9)):
    lo=(s*2.26,.62,Z); lathe([(0,0),(.20,0),(.31,.20),(.33,.40),(.37,.44),(.35,.48),(.28,.45),(0,.43)],mat('pot%d'%s,(.02,.30,.42) if s<0 else (.50,.06,.20),.15,coat=.9),44,lo); torus(.335,.014,gold,(lo[0],lo[1],Z+.34),n=44,k=8)
    bl=tree((lo[0],lo[1],Z+.40),1.95,sd,.05,cols=('#1a4a30','#3a8a45','#a4d05c'),n=8500,leaf=.092,blobs=8,roots=False,spread=.72,cr=.36)
    for i in range(20): b=rng.choice(bl); a=rng.uniform(3.3,6.1); sph(.062,lm,(b[0]+b[3]*math.cos(a),b[1]+b[4]*math.sin(a),b[2]+b[5]*rng.uniform(-.7,.3)),(1,1,1.25),14)
wire=mat('wire',(.02,.02,.03),.6); PT=[(-2.10,.95,3.05),(0,1.0,3.22),(2.10,.95,3.05)]
tube([(0,1.0,0),PT[1]],.0001,wire); bulbs(PT,warm,wire,.036,.20,.23)
for x,y in((-1.52,-1.98),(1.52,-1.94)): put('Lantern_01',(x,y,Z+.0),rng.uniform(0,90),size=.40); sph(.04,warm,(x,y,Z+.18),n=12); plight((x,y-.1,Z+.24),(1,.55,.22),4,.05)
plight((0,-2.4,2.6),(1,.82,.58),24,.7); plight((-.9,1.1,3.2),(1,.70,.36),10,.3); plight((0,-1.6,.8),(1,.80,.5),5,.25)
R0=lambda x,y:math.hypot(x,y+.05)>2.52
grass(h,rim,n=17000,H=.13,seed=4,cols=('#1d4a34','#4f9a58','#d8dc78'),mask=lambda x,y:1 if R0(x,y) else 0)
scatter(['fern_02'],h,rim,9,(.22,.34),seed=6,mask=R0,qr=(.8,.97)); scatter(['rock_moss_set_02'],h,rim,6,(.12,.24),seed=7,mask=R0,qr=(.85,.97))
flowers(h,rim,230,['#ffffff','#fff0a0','#ffd84a','#ffc0d8'],5,mask=R0,qr=(.85,.97),clumps=16)
foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.4,3.9,4.4,4.9,5.4,5.8) for k in range(4)],2200,.06,('#173f2a','#35803f','#8cc158'),14,.2,'hang')
sparkles(36,((-1.9,1.9),(-1.2,.6),(1.0,3.0)),[go,go,cy,pk],(.008,.02),4)
finish('tassur',q,dict(span=9.5,tx=-1.66,ty=-.2,tz=1.92,elev=12),tz=.55,span=8.0,fill=.9,cy=.7,pk=.7,go=.5,world=.36,wcol='#6a88b8',elev=22)
