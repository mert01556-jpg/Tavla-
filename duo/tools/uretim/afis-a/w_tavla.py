from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(3)
gr=tex('forrest_ground_01',.5,tint=(.5,.5,.42)); rock=tex('rock_face_03',.42,sat=.55,val=1.05,tint=(1.0,.84,.86),bump=1)
h,rim=island(3.0,2.6,seed=23,top=gr,rock=rock,flat=.03,irregular=.09)
wal=tex('dark_wood',.9,val=1.55,sat=1.1,bump=.25,tint=(1,.74,.55)); rose=tex('rosewood_veneer1',1.2,val=1.5,sat=1.1,bump=.12,tint=(1,.80,.66)); field=tex('dark_wood',1.3,val=.62,sat=1.1,bump=.12,tint=(1,.62,.45),vary=.05)
stone=tex('monastery_stone_floor',.55,val=.95,sat=.7,tint=(1,.88,.84),bump=.6); wallst=tex('stone_block_wall',.9,val=.95,sat=.5,tint=(1,.9,.86),bump=.7)
brass=mat('brass',(.95,.60,.22),.22,metal=1); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); copper=mat('copper',(.90,.36,.17),.2,metal=1,coat=.3); mop=pearl()
cy,pk,go,warm=glow('cy',CY,4),glow('pk',PK,4),glow('go',GO,3),glow('warm',(1,.62,.28),9)
# terrace
Z=.13; cyl(2.52,.15,wallst,(0,-.05,-.03),n=96,bv=.04); cyl(2.42,.05,stone,(0,-.05,Z-.045),n=96,bv=.01); torus(2.47,.014,glow('rimg',GO,2.2),(0,-.05,Z),n=128)
# low back wall in an arc with stone caps
for i in range(13):
    a=math.radians(28+i*124/12); r=2.36; o=box(.42,.24,.42,wallst,(r*math.cos(a),-.05+r*math.sin(a),Z-.02),(0,0,math.degrees(a)+90),bv=.03); box(.45,.32,.07,stone,(r*math.cos(a),-.05+r*math.sin(a),Z+.40),(0,0,math.degrees(a)+90),bv=.02)
# pergola
P=[(-2.02,1.05),(2.02,1.05)]; top=2.62
for x,y in P: box(.17,.17,top-Z,wal,(x,y,Z),bv=.025); box(.30,.30,.12,wallst,(x,y,Z),bv=.03); 
box(4.75,.15,.20,wal,(0,1.05,top),bv=.03); box(4.5,.13,.16,wal,(0,1.75,top+.02),bv=.03)
for i in range(9): box(.09,1.35,.13,wal,(-2.0+i*.5,1.35,top+.18),bv=.02)
for s in(-1,1): tube([(s*2.02,1.05,2.1),(s*1.62,1.05,top+.02)],.05,wal,smooth=False)
# vines + bougainvillea
for s in(-1,1): tube([(s*2.15,1.1,Z),(s*2.0,.93,.9),(s*2.16,.98,1.6),(s*2.0,.95,2.3),(s*1.7,1.0,2.85),(s*.9,1.2,2.95)],.035,tex('jolcham_oak_bark_01',2,val=1),radii=[1.3,1,1,.9,.7,.3])
B=[]
for s in(-1,1):
    for k in range(16): t=rng.random(); B.append((s*(2.25-1.55*t**1.3+rng.uniform(-.1,.1)),1.05+rng.uniform(-.1,.6),top+.30+rng.uniform(-.10,.18),.30,.28,.17))
    for k in range(5): B.append((s*(2.12+rng.uniform(-.1,.1)),.98,2.5-k*.28,.19-.02*k,.17,.18))
foliage(B,15000,.085,('#173f2a','#35803f','#8cc158'),4,.3)
foliage([(x,y-.06,z+.03,a*1.02,b*1.05,c*1.08) for x,y,z,a,b,c in B if x<0],2600,.085,('#a8145e','#f04a9a','#ffb0d8'),8,.85,'boug'); foliage([(x,y-.06,z+.03,a*1.02,b*1.05,c*1.08) for x,y,z,a,b,c in B if x>0],2600,.085,('#a8145e','#f04a9a','#ffb0d8'),9,.85,'boug')
# mosaic lamps
C1,C2,C3=(.06,.55,1.0),(1.0,.10,.42),(1.0,.50,.10)
turkish_lamp((-1.18,1.0,2.08),mosaic('ml1',[C1,(.1,.85,.9),(.75,.9,1),(.1,.3,1)],1.35),brass,1.25,.40,C1); turkish_lamp((0,1.0,1.98),mosaic('ml2',[C3,(1,.75,.3),(1,.28,.08),(1,.9,.6)],1.35),brass,1.5,.40,(1,.6,.25)); turkish_lamp((1.18,1.0,2.08),mosaic('ml3',[C2,(1,.4,.6),(.7,.1,.9),(1,.75,.8)],1.35),brass,1.25,.40,C2)
# ---- the board
W,D=3.9,2.75; hw=W/2; fr=.17; TH=.10; HH=.24
def board():
    box(W+.02,D+.02,TH,wal,bv=.03)
    fw=(W-3*fr)/2; fd=D-2*fr
    for s in(-1,1):
        cx=s*(fw/2+fr/2); box(fw,fd,.02,field,(cx,0,TH-.008),bv=0)
        pw=fw/6; tl=fd*.40
        for i in range(6):
            x=cx-fw/2+pw*(i+.5)
            for e in(-1,1):
                y0=e*fd/2; y1=e*(fd/2-tl); lt=(i+(e>0)+(s>0)*0)%2; z=TH+.0135; w=pw*.46
                if lt: poly([(x-w,y0),(x+w,y0),(x,y1)][::-e],mop,z)
                else: poly([(x-w,y0),(x+w,y0),(x,y1)][::-e],bpy.data.materials.get('crim') or mat('crim',(.46,.035,.035),.22,coat=.6),z)
                for a,b in(((x-w,y0),(x,y1)),((x+w,y0),(x,y1))): tube([(*a,z+.001),(*b,z+.001)],.006,gold,smooth=False,bz=1)
                sph(.028,gold,(x,y1,z+.002),(1,1,.4),12)
        # centre rosette in each half: eight-pointed star
        poly([(cx+(.175 if j%2==0 else .10)*math.cos(j*math.pi/8),(.175 if j%2==0 else .10)*math.sin(j*math.pi/8)) for j in range(16)],mop,TH+.0135); poly([(cx+(.085 if j%2==0 else .045)*math.cos(j*math.pi/8+.39),(.085 if j%2==0 else .045)*math.sin(j*math.pi/8+.39)) for j in range(16)],bpy.data.materials['crim'],TH+.0145)
        torus(.20,.007,gold,(cx,0,TH+.014),n=48,k=6)
    for y in(-1,1): box(W,fr,HH,rose,(0,y*(D/2-fr/2),0),bv=.03)
    for x in(-1,0,1): box(fr if x else fr*1.0,D,HH+(.0 if x else -.005),rose,(x*(W/2-fr/2),0,0),bv=.03)
    # pearl diamonds & gold lines along the frame
    def dia(x,y,r=.045,m=mop): poly([(x-r,y),(x,y-r),(x+r,y),(x,y+r)],m,HH+.002)
    n=27
    for i in range(n):
        x=-W/2+fr/2+(W-fr)*i/(n-1)
        for y in(-1,1): dia(x,y*(D/2-fr/2),.05 if i%2 else .036,mop if i%2 else gold)
    n=17
    for i in range(1,n-1):
        y=-D/2+fr/2+(D-fr)*i/(n-1)
        for x in(-1,0,1): dia(x*(W/2-fr/2),y,.05 if i%2 else .036,mop if i%2 else gold)
    for y in(-.42,.42): box(.13,.24,.03,brass,(0,y*D/2*1.4,HH-.012),bv=.01)
    # checkers
    iv=mat('ivory',(.80,.62,.38),.22,coat=.5,sss=.08); ivd=mat('ivoryd',(.86,.74,.54),.2,coat=.6,sss=.08); eb=mat('ebony',(.035,.018,.02),.16,coat=.9,spec=.7); ri=glow('ri',CY,1.6); rp=glow('rp',PK,1.8)
    pw=fw/6; R=pw*.455
    def chk(x,y,z,m,r): 
        lathe([(0,0),(R*.9,0),(R,.02),(R,.062),(R*.9,.082),(R*.74,.082),(R*.68,.070),(R*.48,.070),(R*.42,.080),(0,.084)],m,36,(x,y,z)); torus(R*.58,.0085,r,(x,y,z+.074),n=36,k=6)
    def stack(s,i,e,n,c):
        cx=s*(fw/2+fr/2); x=cx-fw/2+pw*(i+.5)
        for k in range(n): chk(x,e*(fd/2-R*1.03-k*R*2.03),TH+.014,iv if c else eb,ri if c else rp)
    for a in[(-1,0,1,5,1),(-1,4,1,3,0),(1,0,1,4,0),(1,5,1,2,1),(-1,0,-1,4,0),(-1,4,-1,3,1),(1,0,-1,4,1),(1,3,-1,2,0),(1,5,-1,2,0)]: stack(*a)
    pip=mat('pip',(.04,.02,.03),.3,coat=.5); pipg=mat('pipr',(.75,.02,.08),.3,coat=.5)
    pip_die((.62,-.10,TH+.20),.36,(0,0,24),ivd,pip,6,3,5); pip_die((1.18,.12,TH+.20),.36,(0,0,-16),ivd,pip,5,4,6)
TZ=Z+.52; tilt=13
grp(board,(0,-.22,TZ+.10+math.sin(math.radians(tilt))*D/2*.55),(tilt,0,0))
# low carved table under the board
box(3.5,2.1,.12,wal,(0,-.17,TZ-.10),bv=.03); box(3.3,1.95,.12,rose,(0,-.17,TZ-.21),bv=.02); box(3.2,.10,.50,wal,(0,.68,TZ-.02),bv=.02)
for x in(-1.5,1.5):
    for y in(-1.02,.68): lathe([(0,0),(.09,0),(.10,.05),(.06,.10),(.05,.17),(.10,.25),(.085,.32),(0,.33)],rose,24,(x,y,Z))
for i in range(13): poly([(-1.5+i*.25-.05,0),(-1.5+i*.25,-.05),(-1.5+i*.25+.05,0),(-1.5+i*.25,.05)],mop).rotation_euler=(math.pi/2,0,0); bpy.context.scene.collection.objects[-1].location=(0,-1.149,TZ-.15)
# copper tray with tea in front
lathe([(0,0),(.62,0),(.68,.03),(.70,.07),(.67,.07),(.64,.025),(0,.025)],copper,72,(0,-1.98,Z+.05),sc=(1.22,.62,1)); torus(.69,.018,gold,(0,-1.98,Z+.115),sc=(1.22,.62,1),n=72)
for a in range(6): sph(.045,copper,(.55*1.2*math.cos(a*1.047+.5),-1.98+.33*math.sin(a*1.047+.5),Z+.03),n=12)
for x,r_ in((-.42,20),(.42,-50)): tea((x,-1.98,Z+.075),1.42,rot=r_); steam((x,-1.98,Z+.70),.45,1.1)
lathe([(0,0),(.09,0),(.125,.04),(.13,.09),(.115,.10),(.11,.05),(0,.03)],mat('bowl',(.05,.25,.55),.15,coat=.8),36,(0,-2.02,Z+.075)); [box(.055,.055,.045,mat('sug2',(.95,.95,.97),.7),(rng.uniform(-.05,.05),-2.02+rng.uniform(-.05,.05),Z+.14+.03*(k//3)),(rng.uniform(-20,20),0,rng.uniform(0,90)),bv=.006) for k in range(6)]
# cushions
for s,c,t in((-1,'#2a63c8',(.35,.8,1)),(1,'#c82a68',(1,.6,.75))):
    cm=mat('cush%d'%s,lin(c),.85,sheen=.7); x,y=s*1.95,.32
    o=sph(.5,cm,(x,y,Z+.17),(1.0,.95,.42),40,(0,0,s*20)); torus(.492,.018,gold,(x,y,Z+.17),(0,0,0),sc=(1,.95,1))
    o=box(.62,.20,.52,cm,(x+s*.02,y+.50,Z+.30),(-14,0,-s*18),bv=.10,seg=6); sph(.03,gold,(x+s*.02-.0,y+.38,Z+.58),n=12)
# copper teapot pair on brazier behind the board
def pot(z,s,body):
    lathe([(0,0),(.22,0),(.27,.06),(.27,.16),(.20,.27),(.13,.30),(.13,.32),(.06,.35),(0,.36)],body,44,(0,0,z),sc=s); sph(.03*s,rose,(0,0,z+.385*s),n=14); tube([(.24*s,0,z+.12*s),(.36*s,0,z+.18*s),(.40*s,0,z+.29*s)],.035*s,body,radii=[1.3,.9,.6]); tube([(-.20*s,0,z+.26*s),(-.38*s,0,z+.27*s),(-.38*s,0,z+.10*s),(-.25*s,0,z+.07*s)],.022*s,rose)
def cay():
    lathe([(0,0),(.24,0),(.26,.04),(.20,.10),(.20,.22),(.25,.28),(0,.28)],mat('iron',(.05,.05,.06),.4,metal=.8),36); torus(.205,.02,glow('ember',(1,.22,.04),6),(0,0,.16)); pot(.29,1.15,copper); pot(.29+.40,.85,copper)
grp(cay,(-.95,1.55,Z),(0,0,-20),.95) if 0 else None
# lanterns, pots, planting
for x,y in((-1.42,-1.72),(1.42,-1.72)): put('Lantern_01',(x,y,Z),rng.uniform(0,90),size=.40); sph(.04,warm,(x,y,Z+.17),n=12); plight((x,y-.1,Z+.22),(1,.55,.22),4,.05)
plight((0,.4,1.7),(1,.62,.30),26,.3); plight((0,-2.9,1.4),(1,.72,.45),24,.4)
R0=lambda x,y:math.hypot(x,y+.05)>2.58
grass(h,rim,n=17000,H=.13,seed=4,cols=('#25443a','#4f8a58','#d6c878'),mask=lambda x,y:1 if R0(x,y) else 0)
scatter(['fern_02'],h,rim,10,(.22,.36),seed=5,mask=R0,qr=(.8,.97)); scatter(['rock_moss_set_02'],h,rim,6,(.12,.24),seed=7,mask=R0,qr=(.85,.97))
flowers(h,rim,220,['#ff9ac0','#ffe2a8','#fff0d8','#ff7fa6'],3,mask=R0,qr=(.85,.97),clumps=16)
foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.5,3.75,4.2,4.95,5.5,5.75) for k in range(4)],2200,.06,('#173f2a','#35803f','#8cc158'),14,.2,'hang')
sparkles(34,((-1.8,1.8),(-1.2,.8),(1.2,2.9)),[go,go,cy,pk],(.008,.02),3)
finish('tavla',q,dict(span=7.6,tx=-1.3,ty=-.3,tz=1.20,elev=22),tz=.50,span=8.0,fill=.95,cy=.7,pk=.7,go=.6,world=.36,wcol='#8a68b8',elev=30)
