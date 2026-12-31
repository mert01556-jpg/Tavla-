# Menü adası ve şerit: Pervane Oteli'nin asansörü. python afis.py l|h|b  ·  sonra python afis.py son h|b
import sys,os; S='/tmp/duo-uretim'; sys.path[:0]=[S+'/artA/src',S+'/art/src']; sys.dont_write_bytecode=True
if sys.argv[1]=='son':
    q=sys.argv[2]; sys.argv=['x']; from post3 import *; import post3; post3.on=lambda im:(np.clip(im[...,:3]*im[...,3:]+np.float32([.16,.10,.09])*(1-im[...,3:]),0,1)*255).astype(np.uint8)
    if q=='b': banner('sonkat','b',c0='#041514',c1='#0f3f3b',glowc='#d08a3a',isl=('mystery','stars','secrets'),seed=41)
    else: world('sonkat',q)
    sys.exit()
q=sys.argv[1]; sys.argv=['x',q]; from kit3 import *
sc=reset(); bpy.context.scene.render.threads_mode='FIXED'; bpy.context.scene.render.threads=4; rng=random.Random(5)
gr=tex('forrest_ground_01',.5,tint=(.42,.48,.42)); rock=tex('rock_face_03',.42,sat=.5,val=.95,tint=(.80,.86,1.02),bump=1); h,rim=island(3.0,2.6,seed=31,top=gr,rock=rock,flat=.03,irregular=.08)
Z=.13; pet=mat('pet',lin('#0f5a52'),.32,coat=.6); petk=mat('petk',lin('#093733'),.4,coat=.4); pir=mat('pir',(.95,.60,.22),.2,metal=1,coat=.4); fil=mat('fil',lin('#f3e4c2'),.35,coat=.5); koyu=mat('koyu',lin('#1a0f0c'),.5); hali=velvet('hali',lin('#a3172c')); ceviz=mat('ceviz',lin('#5b2c18'),.35,coat=.6); siyah=mat('siyah',lin('#0a1413'),.3,coat=.8)
amb=glow('amb',(1,.62,.24),9); kor=glow('kor',(1,.36,.08),14); neon=glow('neon',(1,.10,.08),9); ic=glow('ic',(1,.40,.12),.85)
# dama mermer zemin
cyl(2.50,.17,pir,(0,-.05,-.05),n=96,bv=.03); N=9
def zem():
    for i in range(-N,N+1):
        for j in range(-N,N+1):
            x,y=i*.30,j*.30-.05
            if math.hypot(abs(x)+.15,abs(y+.05)+.15)<2.46: box(.297,.297,.04,[fil,siyah][(i+j)%2],(x,y,Z-.02),bv=.006,seg=1)
zem(); cyl(2.44,.13,petk,(0,-.05,-.02),n=96,bv=.02)
# asansör kulesi
Y=.55
def kule():
    for w,hh,d in((2.30,2.9,.80),(1.86,3.35,.70),(1.36,3.75,.60)): box(w,d,hh,pet,(0,.55,0),bv=.04)
    for s in(-1,1):
        for x,hh in((1.15,2.9),(.93,3.35),(.68,3.75)): box(.05,.06,hh-.1,pir,(s*(x-.06),.55-.40+(.05 if x<1 else 0)+(.05 if x<.8 else 0),.05),bv=.01)
        box(.20,.16,2.36,pir,(s*.80,.16,0),bv=.03); box(.30,.24,.20,ceviz,(s*.80,.14,0),bv=.03)
    box(1.44,.10,2.20,koyu,(0,.20,0),bv=0); box(1.40,.04,2.18,ic,(0,.17,.02),bv=0)
    box(1.90,.20,.14,pir,(0,.14,2.28),bv=.03); box(2.08,.26,.07,pir,(0,.13,2.42),bv=.02)
    # yarım daire kat göstergesi
    n=40; R=.60; pts=[(R*math.cos(math.pi*i/n),R*math.sin(math.pi*i/n)) for i in range(n+1)]; T(extr([(x*1.12,y*1.12) for x,y in pts],.10,pir,.02),(0,.13,2.52),(90,0,0)); T(extr([(x,y) for x,y in pts],.03,glow('kad',(1,.86,.60),1.35),.0),(0,.05,2.53),(90,0,0))
    for i in range(1,6): a=math.pi*i/6; tube([(.46*math.cos(a),.005,2.53+.46*math.sin(a)),(.56*math.cos(a),.005,2.53+.56*math.sin(a))],.014,koyu,smooth=False)
    a=math.radians(38); tube([(0,-.02,2.55),(.47*math.cos(a),-.02,2.55+.47*math.sin(a))],.022,mat('ib',lin('#b01424'),.4),smooth=False); cyl(.085,.06,pir,(0,.0,2.56),(90,0,0))
    # katlanır kapı: yarı açık
    for s in(-1,1):
        x0=s*.68; m=5; dx=-s*.085
        for i in range(m+1): tube([(x0+i*dx,.06,.04),(x0+i*dx,.06,2.24)],.015,pir,smooth=False)
        for i in range(m):
            for k in range(8): z=.08+k*.265; tube([(x0+i*dx,.05,z),(x0+(i+1)*dx,.05,z+.265)],.010,pir,smooth=False); tube([(x0+(i+1)*dx,.07,z),(x0+i*dx,.07,z+.265)],.010,pir,smooth=False)
    # güneş ışını kabartma
    for i in range(7): a=math.radians(30+20*i); tube([(.72*math.cos(a),.12,2.55+.72*math.sin(a)),(1.02*math.cos(a)*.9,.13,2.55+1.05*math.sin(a))],.018,pir,smooth=False)
grp(kule,(0,.35,Z)); 
# neon levha
def nl():
    text('SON KAT',neon,.52,.03,.012,font=S+'/v21-sonkat/dl/font/limelight.ttf',rot=(90,0,0)); 
o=grp(nl,(0,.30,Z+3.98),(0,0,0),1.12); box(2.5,.05,.05,pir,(0,.42,Z+3.86),bv=.01); [box(.05,.05,.35,pir,(x,.44,Z+3.6),bv=.01) for x in(-.5,.5)]
# halı
ribbon([(0,.45,Z+.032),(0,-.6,Z+.032),(0,-1.6,Z+.034),(0,-2.35,Z+.03),(0,-2.62,Z-.14),(0,-2.70,Z-.62)],.98,hali,name='hali'); [ribbon([(s*.44,.45,Z+.036),(s*.44,-1.6,Z+.038),(s*.44,-2.36,Z+.034),(s*.44,-2.63,Z-.14),(s*.44,-2.71,Z-.62)],.035,pir) for s in(-1,1)]
# dev sigortalar
def sigorta(canli):
    P=[(0,0),(.20,0),(.215,.03),(.215,.12),(.19,.15)]; lathe(P,pir,48); lathe([(.185,.13),(.235,.17),(.245,.24),(.225,.29),(.225,.86),(.245,.91),(.235,.98),(.185,1.02)],fil,56); lathe([(.19,1.0),(.215,1.03),(.215,1.12),(.20,1.15),(.10,1.17),(.09,1.22),(0,1.23)],pir,48)
    for a in range(0,360,120): box(.21,.05,.40,siyah,(.215*math.sin(math.radians(a)),-.215*math.cos(math.radians(a)),.37),(0,0,a),bv=.022)
    for a in range(0,360,120):
        q=math.radians(a); c=(.243*math.sin(q),-.243*math.cos(q)); tube([(c[0]+.03*math.cos(q)*math.sin(t*9),c[1]+.03*math.sin(q)*math.sin(t*9),.42+t*.30) for t in[i/16 for i in range(17)]],.017 if canli else .010,kor if canli else mat('kop',lin('#4a4540'),.6))
grp(lambda:sigorta(True),(-1.52,-.72,Z+.02),(0,0,14),1.05); grp(lambda:sigorta(False),(1.56,-.70,Z+.02),(0,0,-16),1.05); grp(lambda:sigorta(False),(1.42,-1.46,Z+.20),(90,0,62),.72); grp(lambda:sigorta(True),(-.92,-1.75,Z+.02),(0,0,20),.62)
# ampuller: sönük ve yanık
def ampul(yan):
    lathe([(0,0),(.13,0),(.14,.03),(.10,.06),(.075,.16),(.075,.20)],pir,32); m=glow('amy',(1,.60,.24),3.4) if yan else glass('ams',(.55,.60,.62),.02,.05,trans=.9); lathe([(.07,.18),(.10,.25),(.17,.36),(.185,.45),(.165,.55),(.10,.62),(0,.64)],m,40)
for x,y,s,ya in((-2.02,.18,1.0,1),(-1.95,.82,.95,1),(2.05,.14,1.0,1),(1.98,.80,.95,0),(1.02,-1.95,.62,1)): grp(lambda:ampul(ya),(x,y,Z),(0,0,0),s); (plight((x,y-.1,Z+.6*s),(1,.58,.24),8,.1) if ya else 0)
# bavullar
def bavul(x,y,z,w,hh,d,c,r):
    def f():
        m=mat('bv'+c,lin(c),.5,coat=.3); box(w,d,hh,m,(0,0,0),bv=.05); [box(.05,d+.02,hh+.02,ceviz,(s*w*.28,0,-.01),bv=.012) for s in(-1,1)]; tube([(-.10,0,hh),(-.08,0,hh+.09),(.08,0,hh+.09),(.10,0,hh)],.018,ceviz)
    grp(f,(x,y,z),(0,0,r))
bavul(-1.55,1.35,Z,.95,.40,.55,'#8c2230',8); bavul(-1.50,1.33,Z+.43,.72,.32,.46,'#b98a4c',-6); bavul(1.55,1.45,Z,.80,.62,.40,'#1d6e66',-12)
plight((0,.25,Z+1.3),(1,.62,.30),26,.25); plight((0,-2.4,2.6),(1,.82,.62),40,.5); plight((-2.0,1.9,3.0),(.30,.85,.80),50,.4); plight((2.0,1.9,3.0),(1,.45,.35),42,.4); plight((0,-.35,Z+4.1),(1,.22,.18),16,.2)
R0=lambda x,y:math.hypot(x,y+.05)>2.60
grass(h,rim,n=14000,H=.12,seed=4,cols=('#17382f','#2f7a58','#8fbf78'),mask=lambda x,y:1 if R0(x,y) else 0); flowers(h,rim,150,['#ffd27a','#fff0d8','#ff8a6a'],6,mask=R0,qr=(.86,.97),clumps=14); foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.3,3.8,5.2,5.6) for k in range(4)],1800,.06,('#123a2c','#2c7a55','#7ab878'),14,.2,'hang'); sparkles(34,((-1.9,1.9),(-1.6,.5),(1.2,3.8)),[amb,amb,kor],(.008,.02),3)
finish('sonkat',q,dict(span=10.6,tx=-2.25,ty=0,tz=2.05,elev=11),tz=1.45,span=8.35,fill=.8,cy=.6,pk=.35,go=.8,world=.34,wcol='#4a9a92',elev=17)
