from kitb import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('forrest_ground_01',.5,tint=(.55,.5,.55)); rock=tex('rock_face_03',.42,sat=.5,val=1.15,tint=(1.0,.80,.95),bump=1)
h,rim=island(3.0,2.6,seed=31,top=gr,rock=rock,flat=.03,irregular=.09)
cy,pk,go=glow('cy',CY,3.4),glow('pk',PK,3.4),glow('go',GO,3.4); warm=glow('warm',(1,.62,.26),5.5)
gold=mat('gold',(1.0,.60,.17),.16,metal=1.0,coat=.5); gold2=mat('gold2',(.95,.50,.14),.30,metal=1.0); lac=mat('lac',(.10,.018,.13),.14,coat=1,coatr=.05,metal=.2); lac2=mat('lac2',(.22,.03,.20),.16,coat=1,coatr=.05)
# round two-tier stage
Y0=-.10
cyl(2.50,.20,lac2,(0,Y0,-.02),n=110,bv=.05); torus(2.50,.040,gold,(0,Y0,.18),n=130); cyl(2.20,.20,lac,(0,Y0,.18),n=110,bv=.05); torus(2.20,.032,gold,(0,Y0,.375),n=130); Z=.385
for i in range(56): a=2*math.pi*i/56; sph(.036,warm,(2.515*math.cos(a),Y0+2.515*math.sin(a),.09),n=10)
torus(1.72,.012,go,(0,Y0,Z+.004),n=120); torus(1.62,.006,pk,(0,Y0,Z+.004),n=120)
for i in range(3): # steps
    box(1.15-.0*i,.24,.125*(3-i),lac2,(0,Y0-2.55-.20*i,-.03),bv=.02); tube([(-.575,Y0-2.665-.20*i,.125*(3-i)-.03),(.575,Y0-2.665-.20*i,.125*(3-i)-.03)],.012,go,smooth=False)
# shell backdrop
C=Vector((0,.62,Z+1.62)); BY=1.18
fan=[mat('f%d'%i,lin(c),.28,coat=.8,emit=lin(c),es=.10) for i,c in enumerate(('#5a1a8c','#a02a86'))]
N=13; A0,A1=-1.92,1.92
for i in range(N):
    a0=A0+(A1-A0)*i/N; a1=A0+(A1-A0)*(i+1)/N; am=(a0+a1)/2; R=2.10+.0*math.cos(am)
    P=[(0,0)]+[(R*math.sin(a0+(a1-a0)*t),R*math.cos(a0+(a1-a0)*t)) for t in(0,)]; cx,cz=R*math.sin(am),R*math.cos(am); rr=R*math.tan((a1-a0)/2)
    P+= [(cx-rr*math.cos(w)*math.cos(am)*1.0+rr*math.sin(w)*math.sin(am),cz+rr*math.cos(w)*math.sin(am)+rr*math.sin(w)*math.cos(am)) for w in np.linspace(0,math.pi,14)]
    P=P[::-1] if False else P; o=poly(P[:1]+P[2:],0,.10,fan[i%2],.03,3,60); T(o,(0,BY+.05*(i%2),C.z),(90,0,0))
    e=[(x,BY-.13,C.z+z) for x,z in P[2:]]; tube(e,.020,gold,smooth=False)
    for w in np.linspace(.0,1,6)[(1 if i else 0):]: p=e[int(round(w*13))]; sph(.040,warm,(p[0],p[1]-.02,p[2]),n=10)
# ---- the wheel
R=1.50; cols=['#ff5a6e','#ffb52e','#8a4be8','#22b8f0','#ff5fae','#28c79a','#ff7d3c','#5a6cf5','#ffb52e','#d63fc0','#19b0d8','#ff4f7f']; lab=['500','100','300','İFLAS','250','150','600','200','♥','400','100','×2']; ms=[paint('w%d'%i,lin(c),.18,.09) for i,c in enumerate(cols)]; wh=mat('wht',(1,.97,.9),.35,emit=(1,.95,.85),es=.12); dkk=mat('dkk',(.03,.01,.05),.3,coat=.6); n=12; off=math.radians(8)
with grp() as W:
    lathe([(0,-.09),(R+.16,-.09),(R+.22,-.02),(R+.22,.10),(R+.16,.17),(R+.03,.17),(R+.0,.10),(0,.10)],gold,120,rot=(90,0,0)) # rim (front is -y)
    for i in range(n):
        a0=2*math.pi*i/n; a1=2*math.pi*(i+1)/n; o=sector(.30,R+.005,a0,a1,.05,ms[i] if lab[i]!='İFLAS' else dkk,12,-.09); 
        am=(a0+a1)/2; s=lab[i]; r=1.10
        if s=='♥': o=heart(.17,.05,wh,(r*math.sin(am),-.16,r*math.cos(am)),(90,math.degrees(am),0))
        else: o=text(s,wh if s!='İFLAS' else glow('ifl',PK,2.2),.30 if len(s)<4 else .205,.012,.006,loc=(r*math.sin(am),-.150,r*math.cos(am)),rot=(90,math.degrees(am),0))
        tube([(.3*math.sin(a0),-.142,.3*math.cos(a0)),(R*math.sin(a0),-.142,R*math.cos(a0))],.016,gold,smooth=False); o=sph(.052,gold,((R-.06)*math.sin(a0),-.19,(R-.06)*math.cos(a0)),n=16); tube([((R-.06)*math.sin(a0),-.12,(R-.06)*math.cos(a0)),((R-.06)*math.sin(a0),-.19,(R-.06)*math.cos(a0))],.022,gold,smooth=False)
    for i in range(36): a=2*math.pi*(i+.5)/36; sph(.038,warm if i%2 else pk if False else warm,((R+.125)*math.sin(a),-.185,(R+.125)*math.cos(a)),n=12)
    torus(.80,.008,gold,(0,-.142,0),(90,0,0),90,8)
W.e.location=C; W.e.rotation_euler=(math.radians(-3),off,0)
with grp(C) as HB: lathe([(0,.34),(.10,.33),(.20,.27),(.30,.20),(.36,.12),(.38,.08),(0,.08)],gold,60,rot=(90,0,0)); torus(.33,.022,gold2,(0,-.19,0),(90,0,0)); heart(.155,.075,paint('hh',(.95,.02,.22),.10,.25),(0,-.355,0),(90,0,0))
# pointer
with grp(C+Vector((0,-.24,R+.24))) as PT: o=poly([(-.17,.16),(.17,.16),(.03,-.24),(-.03,-.24)],-.05,.05,paint('ptr',(1,.03,.25),.12,.3),.03); o.rotation_euler=(math.radians(90),0,0); sph(.085,gold,(0,-.05,.09),n=24)
# stand
for s in(-1,1):
    tube([(s*.62,C.y+.18,Z),(s*.42,C.y+.17,Z+.8),(s*.10,C.y+.16,C.z)],.075,gold2,radii=[1.3,1,.9]); lathe([(0,0),(.24,0),(.24,.05),(.15,.10),(.12,.17),(0,.17)],gold,40,(s*.64,C.y+.12,Z))
# ---- letter panels: a hidden word waiting for its missing letter
base=box(3.10,.34,.12,lac2,(0,-1.42,Z),bv=.04); tube([(-1.50,-1.60,Z+.10),(1.50,-1.60,Z+.10)],.014,go,smooth=False)
tl=M('tile'); tl.set(col=(.95,.92,1),rough=.22,coat=.8,emit=(1,.80,.95),es=.22); tl=tl.m; tb=mat('tb',(.10,.02,.22),.2,coat=1,emit=(.20,.05,.55),es=.35); lt=mat('lt',(.12,.02,.22),.3)
for i,c in enumerate('SEV_İ'):
    x=(i-2)*.60
    with grp((x,-1.42,Z+.12),(-7,0,0)):
        box(.53,.12,.66,gold,bv=.05); box(.45,.05,.58,tl if c!='_' else tb,(0,-.055,.04),bv=.03)
        text(c if c!='_' else '?',lt if c!='_' else go,.50 if c!='İ' else .44,.012,.006,loc=(0,-.092,.335 if c!='İ' else .315),rot=(90,0,0))
# buzzers for both players
for s,m,c,nm in((-1,cy,CY,'c'),(1,pk,PK,'p')):
    with grp((s*1.82,-.72,Z),(0,0,s*24)):
        lathe([(0,0),(.27,0),(.25,.05),(.17,.12),(.15,.62),(.24,.72),(.27,.78),(0,.78)],lac2,48); torus(.265,.022,m,(0,0,.775),n=48); torus(.262,.016,m,(0,0,.035),n=48); lathe([(0,.16),(.10,.15),(.17,.09),(.19,0),(0,0)],paint('bz'+nm,c,.12,.9),40,(0,0,.79)); heart(.10,.03,m,(0,-.170,.40),(90,0,0))
    plight((s*1.82,-1.15,Z+1.0),c,5,.15)
# spotlights and beams
spot((-2.35,.75,.62),(-.5,.75,4.6),CY,.15,4.0,a=.55,wide=.62); spot((2.35,.75,.62),(.5,.75,4.6),PK,.15,4.0,a=.55,wide=.62)
# coin stacks and gifts
for x,y,k in((-1.32,-1.98,6),(-1.02,-2.12,3),(1.30,-1.98,4),(1.02,-2.10,7)):
    for i in range(k): coin((x+rng.uniform(-.015,.015),y+rng.uniform(-.015,.015),h(x,y)+(.40 if math.hypot(x,y-Y0)<2.2 else .20)+i*.036-.02),(0,0,rng.uniform(0,90)),.15,gold)
for x,y,rx in((-1.62,-1.75,70),(1.60,-1.72,68)): coin((x,y,Z+.10),(rx,0,20 if x<0 else -20),.15,gold)
for l,r,t in(((-1.95,-.35,2.55),.16,(75,20,20)),((2.02,-.3,2.40),.16,(70,-30,-15)),((-2.25,-.2,1.75),.12,(60,40,10)),((2.35,-.2,1.62),.12,(80,-10,30))): coin(l,t,r,gold)
R0=lambda x,y:math.hypot(x,y-Y0)>2.56 and not(abs(x)<.66 and y<-2.0)
grass(h,rim,n=15000,H=.13,seed=4,cols=('#1d4a3c','#3f9058','#b8d878'),mask=lambda x,y:1 if R0(x,y) else 0)
flowers(h,rim,230,['#ff7ab8','#ffd27a','#c99aff','#ffffff'],3,mask=R0,qr=(.8,.97),clumps=16); scatter(['fern_02'],h,rim,8,(.2,.32),seed=5,mask=R0,qr=(.82,.97)); scatter(['rock_moss_set_02'],h,rim,6,(.12,.22),seed=7,mask=R0,qr=(.85,.97))
sparkles(46,((-2.4,2.4),(-.8,.6),(1.6,3.9)),[go,pk,cy,go],(.008,.024),3)
plight((0,-1.7,C.z+.5),(1,.86,.70),30,.5); plight((0,-2.1,.9),(1,.7,.45),6,.2)
BAN['wheel']=dict(span=12.4,tz=1.86,x=.665,elev=14,az=-6)
rig(tz=.72,span=8.1,fill=.8,cy=.75,pk=.75,go=.7,world=.36,wcol='#7a50c8'); render('wheel',q)
