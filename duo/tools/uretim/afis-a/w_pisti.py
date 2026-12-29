from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(21)
gr=tex('forrest_ground_01',.5,tint=(.5,.45,.42)); rock=tex('rock_face_03',.42,sat=.55,val=1.05,tint=(1.0,.80,.84),bump=1)
h,rim=island(3.0,2.6,seed=101,top=gr,rock=rock,flat=.03,irregular=.09)
wood=tex('dark_wood',.9,val=1.5,sat=1.1,bump=.25,tint=(1,.70,.52)); rose=tex('rosewood_veneer1',1.2,val=1.5,sat=1.15,bump=.12,tint=(1,.74,.58)); floor=tex('wooden_floor_02',.6,val=.85,sat=1.05,bump=.4,tint=(1,.74,.6)); wallst=tex('stone_block_wall',.9,val=.95,sat=.5,tint=(1,.9,.88),bump=.7)
gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); copper=mat('copper',(.95,.36,.16),.20,metal=1,coat=.4); green=velvet('green',(.010,.20,.075),(.55,1,.65)); red=velvet('red',(.38,.010,.030),(1,.45,.5)); warm=glow('warm',(1,.62,.28),9); go,cy,pk=glow('go',GO,3.5),glow('cy',CY,4),glow('pk',PK,4)
Z=.13; cyl(2.50,.15,wallst,(0,-.05,-.03),n=96,bv=.04); cyl(2.40,.05,floor,(0,-.05,Z-.045),n=96,bv=.01); torus(2.45,.014,glow('rimg',GO,2.4),(0,-.05,Z+.004),n=128)
# round table with a draped velvet cloth
TZ=Z+.62; R=1.98; CY0=-.42
v=[];f=[]; N=240; rings=[(.0,0),(.5,0),(.9,0),(.985,-.004),(1.0,-.03),(1.01,-.10),(1.03,-.22),(1.06,-.36)]
for k,(r,z) in enumerate(rings):
    for i in range(N): a=2*math.pi*i/N; w=max(0,(-z-.02)/.34); fo=w*(.045*math.sin(a*26)+.02*math.sin(a*13+1)); v.append(((r+fo)*R*math.cos(a),(r+fo)*R*.80*math.sin(a),z-.03*w*(math.sin(a*26)*.5)))
for k in range(len(rings)-1):
    for i in range(N): j=(i+1)%N; f.append((k*N+i,(k+1)*N+i,(k+1)*N+j,k*N+j))
o=mesh('cloth',v,f,green); T(o,(0,CY0,TZ)); hem=[v[7*N+i] for i in range(N)]; T(tube(hem+[hem[0]],.022,gold,res=2),(0,CY0,TZ)); 
for i in range(0,N,3): x,y,z=hem[i]; tube([(x,CY0+y,TZ+z),(x*1.004,CY0+y*1.004,TZ+z-.07)],.010,gold,smooth=False,bz=2)
T(torus(1.60,.008,gold,n=120,k=6,sc=(1,.80,1)),(0,CY0,TZ+.006)); T(torus(1.66,.004,gold,n=120,k=6,sc=(1,.80,1)),(0,CY0,TZ+.006))
lathe([(0,0),(.55,0),(.5,.08),(.16,.16),(.14,.5),(0,.5)],rose,44,(0,CY0,Z))
# ---- card house
bb,bp_,bg_=backimg('blue',(22,60,150),(70,130,220)),backimg('pink',(176,24,78),(236,96,140)),backimg('gold',(74,26,72),(196,120,60))
deck=[(r,s) for r in('A','K','Q','J','10','7','3','5','8','2') for s in 'hsdc']; rng.shuffle(deck); nx=[0]
def nc(): nx[0]+=1; r,s=deck[nx[0]%len(deck)]; return cardimg(r,s)
S_=.64; H_=S_*CH/CW; LEAN=21; hh=H_*math.cos(math.radians(LEAN)); bw=2*H_*math.sin(math.radians(LEAN))+.03
def house():
    lv=3
    for L in range(lv):
        n=lv-L; z0=L*(hh+.022)
        for i in range(n):
            xc=(i-(n-1)/2)*bw
            for s in(-1,1):
                # card leaning: width along y, height along (x,z); outer face up/outwards
                M_=Matrix.Rotation(math.radians(s*LEAN*-1),4,'Y'); e=card(nc(),bb if s<0 else bp_,(0,0,0),(0,0,0),S_,.015)
                base=Euler((math.radians(90),0,math.radians(90*s)),'XYZ').to_matrix().to_4x4(); m_=Matrix.Translation((xc+s*bw/4,0,z0+hh/2+.012))@Matrix.Rotation(math.radians(-s*LEAN),4,'Y')@base; m_=m_@Matrix.Diagonal((S_,S_,S_,1)); e.matrix_world=m_
            if i<n-1: card(nc(),bg_,(xc+bw/2,rng.uniform(-.01,.01),z0+hh+.018),(0,0,90+rng.uniform(-2,2)),S_,.015)
HX=0; grp(house,(HX,.02,TZ+.01),(0,0,17),.76)
# golden light inside the house
for x,z in((-.26,.22),(.26,.22),(0,.72)): plight((HX+x,.0,TZ+z),(1,.62,.24),2.2,.05)
# ---- two fans at the front corners, standing towards the camera
def fan(cards,back,n0=0,sp=15,s=.66):
    def f():
        n=len(cards)
        for i,(r,su) in enumerate(cards):
            a=(i-(n-1)/2)*-sp; e=card(cardimg(r,su),back,(0,0,0),(0,0,0),s,.015); rad=math.radians(a); d=.78; e.location=(-math.sin(rad)*d,math.cos(rad)*d-.35,.020*i); e.rotation_euler=(0,0,rad)
    return f
grp(fan([('10','d'),('Q','s'),('K','h'),('A','s')],bb),(-1.12,-1.42,TZ+.09),(38,0,14),.92); grp(fan([('A','h'),('J','s'),('7','d'),('2','c')],bp_),(1.12,-1.42,TZ+.09),(38,0,-14),.92)
# centre pile, jack on top -> pişti!
for k,(r,s,a,x,y) in enumerate((('8','c',-24,.03,.02),('3','h',16,-.03,0),('J','d',-9,.0,0),('J','h',8,.02,-.02))): card(cardimg(r,s),bg_,(x,-1.36+y,TZ+.016+k*.014),(0,0,a),.60,.02)
torus(.56,.010,go,(0,-1.37,TZ+.012),sc=(1,.80,1),n=60,k=6)
# gold coins + turkish coffee
for x,y,n in((-.66,-.86,5),(-.88,-.76,9),(.64,-.86,3),(.88,-.76,7),(1.06,-.60,4)):
    for k in range(n): lathe([(0,0),(.095,0),(.10,.006),(.10,.024),(.095,.03),(.078,.03),(.074,.024),(0,.024)],gold,28,(x+rng.uniform(-.012,.012),CY0+(y+.42)*1+rng.uniform(-.01,.01),TZ+.006+k*.031))
# ---- copper pendant lamp on a curved arm
def lamp(x,y,z,s=1):
    lathe([(.0,.36),(.035,.35),(.05,.30),(.09,.27),(.17,.20),(.36,.02),(.40,-.02),(.385,-.02),(.34,.02),(.155,.18),(.06,.25),(0,.26)],copper,64,(x,y,z),sc=s); torus(.392*s,.012,gold,(x,y,z-.02*s),n=64,k=8); sph(.085*s,glow('bulb',(1,.70,.36),16),(x,y,z+.02*s),n=20)
    for i in range(20): a=2*math.pi*i/20; sph(.014*s,gold,(x+.27*s*math.cos(a),y+.27*s*math.sin(a),z+.105*s),n=8)
LX,LY,LZ=0,-.05,3.02; lamp(LX,LY,LZ,1.12); l=bpy.data.lights.new('sp','SPOT'); l.energy=120; l.color=(1,.70,.38); l.spot_size=math.radians(92); l.spot_blend=.7; l.shadow_soft_size=.10; o=link(bpy.data.objects.new('sp',l)); o.location=(LX,LY,LZ-.03)
# ---- back: velvet drape between two turned posts
px=2.02; py=1.05; TOPZ=3.02
for s in(-1,1):
    lathe([(0,0),(.16,0),(.16,.10),(.09,.16),(.075,.30),(.11,.36),(.075,.42),(.062,1.3),(.10,1.38),(.062,1.46),(.058,2.6),(.10,2.68),(.07,2.76),(0,2.76)],rose,30,(s*px,py,Z)); sph(.10,gold,(s*px,py,Z+2.84),n=24)
arc=lambda t:(-px+2*px*t,py+.10*math.sin(math.pi*t),Z+2.78+.80*math.sin(math.pi*t)); tube([arc(i/24) for i in range(25)],.045,rose); tube([(LX,LY,LZ+.36*1.12),(LX,LY+.02,3.62),(LX,.50,3.74),(LX,py+.10,3.66)],.018,copper)
def drape(s):
    V=[];F=[];nu,nv=70,44
    for j in range(nv+1):
        t=j/nv; # t:0 top 1 bottom ; gathered at t=.55
        x0=.0; full=1.86; g=math.exp(-((t-.56)/.20)**2); wd=full*(1-t)**1.25*(1-.0*g)+.30+.16*max(0,t-.56)/.44; wd=max(wd*(1-.45*g),.20)
        for i in range(nu+1):
            u=i/nu; xx=-px+.07+wd*u; tt=(xx+px)/(2*px); zt=arc(tt)[2]-.03 if t<1 else 0; amp=.075*(1-.55*g)*(.55+.45*min(1,t*3)); y=py-.02+.10*math.sin(math.pi*tt)*(1-t)+amp*math.sin(u*math.pi*2*7)+.03*math.sin(u*31+t*3); z=zt*(1-t)+(Z+.03)*t; 
            V.append((s*xx,y,z))
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
    mesh('drape',V,F,red); b=[V[nv*(nu+1)+i] for i in range(nu+1)]; e=[V[j*(nu+1)+nu] for j in range(nv+1)]; tube([(x,y-.01,z) for x,y,z in e],.020,gold,res=2)
    zt=Z+.03+(1-.56)*2.75; torus(.17,.030,gold,(s*(-px+.22),py,zt),sc=(1.05,.75,1),n=40,k=8); lathe([(0,0),(.05,0),(.045,.16),(.02,.20),(.03,.24),(0,.25)],gold,20,(s*(-px+.10),py-.16,zt-.30))
drape(1); drape(-1)
# scalloped pelmet along the arc
V=[];F=[];n=160
for i in range(n+1):
    t=i/n; x,y,z=arc(t); sc_=abs(math.sin(t*math.pi*7)); V+=[(x,y-.09,z+.03),(x,y-.13-.02*math.sin(t*150),z-.12),(x,y-.12,z-.18-.15*sc_)]
    if i: a=3*i; F+=[(a-3,a,a+1,a-2),(a-2,a+1,a+2,a-1)]
mesh('pel',V,F,red); tube([V[3*i+2] for i in range(n+1)],.018,gold,res=2); tube([(x,y-.10,z+.035) for x,y,z in [arc(i/40) for i in range(41)]],.020,gold)
# giant suit ornaments on the posts
heart(.20,.09,mat('hrt',(.9,.02,.10),.12,coat=1,emit=(1,.03,.15),es=.7),(0,py-.12,Z+3.60),(90,0,0))
# stools
for s,c in((-1,'#2a63c8'),(1,'#c82a68')): lathe([(0,0),(.24,0),(.22,.05),(.07,.10),(.06,.30),(.24,.36),(0,.36)],rose,36,(s*1.98,-1.42 if 0 else .28,Z)); sph(.29,mat('st%d'%s,lin(c),.85,sheen=.7),(s*1.98,.28,Z+.42),(1,1,.34),32); torus(.285,.014,gold,(s*1.98,.28,Z+.41),n=44,k=8)
for x,y in((-1.28,-2.02),(1.28,-2.02)): put('Lantern_01',(x,y,Z),rng.uniform(0,90),size=.40); sph(.04,warm,(x,y,Z+.17),n=12); plight((x,y-.1,Z+.22),(1,.55,.22),4,.05)
plight((0,-2.3,2.2),(1,.78,.55),26,.4)
R0=lambda x,y:math.hypot(x,y+.05)>2.56
grass(h,rim,n=17000,H=.13,seed=4,cols=('#2a4434','#5a8a4a','#d8c070'),mask=lambda x,y:1 if R0(x,y) else 0)
scatter(['fern_02'],h,rim,10,(.22,.36),seed=8,mask=R0,qr=(.8,.97)); scatter(['rock_moss_set_02'],h,rim,6,(.12,.24),seed=9,mask=R0,qr=(.85,.97))
flowers(h,rim,240,['#ff4a6a','#ffd27a','#ff9aa8','#fff0d8'],6,mask=R0,qr=(.85,.97),clumps=16)
foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.4,3.9,4.4,4.9,5.4,5.8) for k in range(4)],2200,.06,('#173f2a','#35803f','#8cc158'),14,.2,'hang')
sparkles(40,((-1.5,1.5),(-1.6,.5),(1.0,2.7)),[go,go,go,cy,pk],(.008,.02),3)
finish('pisti',q,dict(span=7.9,tx=-1.3,ty=-.3,tz=1.56,elev=18),tz=.66,span=8.2,fill=.8,cy=.65,pk=.65,go=.35,world=.34,wcol='#a06a90',elev=27)
