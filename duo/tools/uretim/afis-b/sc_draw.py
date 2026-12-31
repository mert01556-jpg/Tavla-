from kitb import *
q=sys.argv[1]; sc=reset(); rng=random.Random(12)
gr=tex('forrest_ground_01',.5,tint=(.5,.60,.42)); rock=tex('rock_face_03',.42,sat=.6,val=1.2,tint=(1.0,.86,.95),bump=1,moss=lin('#4b7a3a'),mossamt=.2)
h,rim=island(3.02,2.6,seed=77,top=gr,rock=rock,flat=.04,irregular=.09)
cy,pk,go=glow('cy',CY,4.5),glow('pk',PK,4.5),glow('go',GO,3.6); warm=glow('warm',(1,.66,.30),9)
wood=tex('oak_wood_planks',.9,val=1.25,sat=1.1,bump=.3,tint=(1,.86,.66)); gold=mat('gold',(1.0,.62,.20),.18,metal=1,coat=.4); tin=mat('tin',(.80,.84,.95),.2,metal=1); 
Pc,Pp,Pg,Py,Pv,Pn,Pr=[paint('P'+n,lin(c),.10,.06) for n,c in(('c','#12b4f5'),('p','#ff3d94'),('g','#ffb21e'),('y','#ffd83a'),('v','#8d4cf0'),('n','#2fd08a'),('r','#ff5a3c'))]
# ---------- giant easel
EY=.55; tilt=9
W,H=2.65,2.05; ZB=.92
with grp((0,EY,0),(-tilt,0,0)):
    for s in(-1,1): box(.13,.12,3.55,wood,(s*.92,.12,-.05),(0,-s*9.5,0),bv=.025)
    box(.15,.10,3.75,wood,(0,.10,.0),bv=.025); box(2.75,.34,.11,wood,(0,-.10,ZB-.115),bv=.03); box(2.2,.09,.13,wood,(0,.10,.42),bv=.025); box(.42,.26,.14,wood,(0,-.02,ZB+H+.02),bv=.03); box(.2,.18,.2,wood,(0,-.02,ZB+H+.14),bv=.03)
    for s in(-1,1): cyl(.05,.05,gold,(s*.80,-.20,ZB-.06),(90,0,0),n=24)
    cv=M('canvas'); nz=cv.new('TexNoise'); nz.inputs['Scale'].default_value=260; bp=cv.new('Bump'); bp.inputs['Strength'].default_value=.15; cv.link(nz.outputs[0],bp.inputs['Height']); cv.link(bp.outputs[0],cv.b.inputs['Normal']); cv.set(col=(.80,.77,.71),rough=.85)
    box(W,.10,H,cv.m,(0,-.04,ZB),bv=.018); Yc=-.098
    # -------- the masterpiece: a very confident cat, a heart and a sun
    oc=bpy.data.objects.new('oc',None); link(oc); oc.location=(0,Yc,ZB+H/2-.02)
    ink=paint('ink',(.018,.012,.05),.18)
    k=[0]
    def fill(P,m,dy=0): 
        k[0]+=1; y=-.004-.0022*k[0]; o=mesh('fl',[(x,y,z) for x,z in P],[tuple(range(len(P)))],m,False); o.parent=oc; so=o.modifiers.new('so','SOLIDIFY'); so.thickness=.004; return y
    def line(P,m=ink,r=.022,cyc=False): 
        o=tube([(x,-.014-.0022*k[0],z) for x,z in P],r,m,cyclic=cyc,res=6); o.scale=(1,1,1); o.parent=oc; return o
    ell=lambda cx,cz,a,b,n=30,wb=0,ph_=0:[(cx+a*(1+wb*math.sin(3*t+ph_))*math.cos(t),cz+b*(1+wb*math.cos(2*t+ph_))*math.sin(t)) for t in [2*math.pi*i/n for i in range(n)]]
    fm=lambda n,c:mat('f_'+n,lin(c),.45,coat=.35,emit=lin(c),es=.05)
    # sky wash and ground scribble
    sk=fm('sky','#8fd8f7')
    for i in range(11): z=.88-.088*i; x1=1.16-.05*(i%3)-(.0 if i<8 else .25*(i-7)); fill([(-1.22+.03*(i%2),z+.028),(-.4,z+.022),(.4,z+.036),(x1,z+.026),(x1+.03,z-.006),(.4,z-.012),(-.4,z-.026),(-1.20+.03*(i%2),z-.018)],sk)
    fill([(-1.27,-.98),(1.27,-.98),(1.27,-.70),(.7,-.74),(.1,-.68),(-.5,-.75),(-1.27,-.69)],fm('gr','#a8e8a0'))
    P=[(-1.22,-.70)]; 
    for i in range(27): P.append((-1.2+.092*i,-.70-.20*(i%2)+.03*math.sin(i*1.7)))
    line(P,fm('gs','#7fd977'),.034)
    # sun
    fill(ell(-.93,.62,.17,.17,24,.04),fm('sun','#ffd23a')); line(ell(-.93,.62,.17,.17,14,.05),r=.016,cyc=True)
    for i in range(9): a=2*math.pi*i/9; line([(-.93+.22*math.cos(a),.62+.22*math.sin(a)),(-.93+.31*math.cos(a),.62+.31*math.sin(a))],fm('sr','#ff9d2e'),.018)
    line([(-.99,.59),(-.93,.55),(-.87,.59)],r=.010); line([(-.98,.655),(-.98,.66)],r=.014); line([(-.88,.655),(-.88,.66)],r=.014)
    # cat body, tail, legs
    ct=fm('cat','#ffa63e'); ct2=fm('cat2','#ff7f2a')
    body=ell(-.02,-.40,.43,.32,30,.05,1); 
    line([(.36,-.52),(.62,-.55),(.80,-.38),(.72,-.16),(.84,-.02),(.96,-.10)],ct,.060); line([(.36,-.58),(.66,-.62),(.87,-.40),(.79,-.16),(.86,-.07),(.97,-.15)],r=.018); line([(.36,-.47),(.58,-.48),(.72,-.36),(.64,-.14),(.82,.05),(1.0,-.05),(.97,-.15)],r=.018)
    for x in(-.30,-.06,.16,.33): fill([(x-.06,-.62),(x+.06,-.62),(x+.055,-.84),(x-.065,-.84)],ct); line([(x-.06,-.60),(x-.066,-.84),(x+.055,-.845),(x+.06,-.60)],r=.017)
    fill(body,ct); line(ell(-.02,-.40,.43,.32,16,.05,1),cyc=True)
    for x in(.10,.20,.30): line([(x,-.12-.05*(x-.1)*4),(x+.03,-.30)],ct2,.022)
    # head with ears
    fill([(-.66,.28),(-.60,.78),(-.22,.50)],ct); line([(-.66,.28),(-.61,.78),(-.60,.78),(-.22,.50)],r=.022); fill([(.30,.28),(.40,.74),(-.0,.52)],ct); line([(.32,.28),(.405,.74),(.395,.74),(.0,.52)],r=.022); fill([(-.57,.42),(-.55,.66),(-.40,.52)],fm('ear','#ff8fb8')); fill([(.22,.42),(.33,.62),(.10,.52)],fm('ear2','#ff8fb8'))
    fill(ell(-.15,.18,.55,.41,36,.035,.4),ct); line(ell(-.15,.18,.55,.41,18,.035,.4),r=.026,cyc=True)
    for x in(-.24,-.15,-.06): line([(x,.56),(x+.01,.42)],ct2,.024)
    ew=fm('ew','#ffffff'); 
    fill(ell(-.36,.24,.155,.175,26,.03),ew); line(ell(-.36,.24,.155,.175,14,.03),r=.018,cyc=True); fill(ell(.08,.26,.105,.12,24,.03),ew); line(ell(.08,.26,.105,.12,14,.03),r=.018,cyc=True)
    fill(ell(-.31,.21,.062,.075,18),ink); fill(ell(.045,.29,.045,.052,18),ink); fill(ell(-.335,.245,.020,.022,10),ew); fill(ell(.03,.31,.014,.016,10),ew)
    line([(-.50,.47),(-.36,.50),(-.24,.45)],r=.020); line([(-.02,.42),(.09,.47),(.20,.43)],r=.020)
    fill([(-.19,.13),(-.09,.13),(-.14,.07)],fm('no','#ff5f9a')); fill(ell(-.47,.02,.085,.055,18),fm('ch','#ff9fbd')); fill(ell(.19,.05,.085,.055,18),fm('ch2','#ff9fbd'))
    line([(-.34,.03),(-.27,-.045),(-.17,-.03),(-.14,.05),(-.10,-.03),(.0,-.045),(.07,.05)],r=.020)
    fill([(-.10,-.035),(.02,-.045),(.015,-.14),(-.04,-.175),(-.095,-.13)],fm('to','#ff4f7f')); line([(-.10,-.035),(-.095,-.13),(-.04,-.175),(.015,-.14),(.02,-.045)],r=.015)
    for s,zz in((-1,.10),(-1,.02),(1,.14),(1,.05)): x=-.15+s*.42; line([(x,zz),(x+s*.20,zz+.03),(x+s*.38,zz-.01)],r=.012)
    # heart
    hp_=[(.93+.27*x,.36+.27*y+.01*math.sin(9*x)) for x,y in heart_pts(40,1)]; fill(hp_,fm('ht','#ff3d7f')); line([(.93+.27*x,.36+.27*y) for x,y in heart_pts(22,1)],r=.020,cyc=True); line([(.78,.44),(.80,.50),(.85,.53)],ew,.016)
    for x,z in((.60,.72),(1.12,.75),(.64,.08)): line([(x-.05,z),(x+.05,z)],fm('st','#8d4cf0'),.014); line([(x,z-.05),(x,z+.05)],fm('st2','#8d4cf0'),.014)
    # drips below the canvas
    for x,m,l in((-1.02,Pc,.20),(-.35,Pn,.12),(.52,Pp,.26),(1.10,Pg,.15)): tube([(x,-.29,ZB-.01),(x,-.292,ZB-.05-l*.5),(x,-.29,ZB-.05-l)],.026,m); sph(.036,m,(x,-.29,ZB-.05-l),(1,1,1.3),16)
box(.12,.12,3.1,wood,(0,2.30,-.05),(23,0,0),bv=.025)
# ---------- giant pencils planted in the lawn, like a fence behind and a few leaning
for x,y,L,c,lean,n in((-2.35,.75,2.35,'#18b6f2',(-6,4),'a'),(-1.92,1.22,2.95,'#ffc22e',(-2,4),'b'),(-1.48,1.62,2.35,'#8d4cf0',(3,5),'c'),(2.35,.72,2.45,'#ff4f97',(7,4),'d'),(1.95,1.20,3.05,'#2fd08a',(3,5),'e'),(1.50,1.62,2.30,'#ff7440',(-2,5),'f')):
    d=Vector((math.sin(math.radians(lean[0])),math.sin(math.radians(lean[1])),1)).normalized(); b=Vector((x,y,h(x,y)-.12)); pencil(b+d*L,b,.145,lin(c),n)
# a pencil lying on the ground, just finished a glowing line
A=Vector((.62,-2.18,h(.62,-2.18)+.05)); B=Vector((2.12,-1.18,.62)); pencil(A,B,.115,lin('#ffc22e'),'z')
pts=[(-1.05,-2.28),(-.78,-2.02),(-.50,-2.32),(-.22,-2.05),(.05,-2.33),(.30,-2.10),(.60,-2.19)]
strand(lambda t:((lambda p:(p.x,p.y,h(p.x,p.y)+.055))(Vector(pts[min(5,int(t*6))]).to_3d().lerp(Vector(pts[min(5,int(t*6))+1]).to_3d(),t*6-min(5,int(t*6)))),mixcol(t,.2),1),.022,2.6,120)
# ---------- buckets pouring cyan and pink that meet in gold
def bucket(x,y,rot,c,m,nm):
    with grp((x,y,h(x,y)+.27),rot): 
        lathe([(0,-.32),(.24,-.32),(.30,.30),(.32,.32),(.30,.335),(.285,.31),(.23,-.29),(0,-.29)],tin,56); lathe([(.272,-.10),(.298,.18)],c,56); torus(.305,.018,m,(0,0,.315),n=48); cyl(.285,.02,m,(0,0,.20),n=40,bv=0); tube([(.30*math.cos(a),.30*math.sin(a),.24+.0*a) for a in np.linspace(0,-math.pi,14)],.012,tin)
        heart(.09,.02,Py,(0,-.292,.03),(90,0,0))
bucket(-1.55,-1.02,(62,0,28),Pc,Pc,'c'); bucket(1.42,-.92,(62,0,-30),Pp,Pp,'p')
def stream(P,w,m,seed,z=.05):
    n=60; r=np.random.default_rng(seed); V=[];F=[];K=9; pts=[bez(P,i/n) for i in range(n+1)]
    for i in range(n+1):
        t=i/n; d=(pts[min(n,i+1)]-pts[max(0,i-1)]).normalized(); s=Vector((-d.y,d.x,0)); ww=w*(.75+.35*math.sin(t*9+seed)+.5*t)
        for j in range(K+1): u=j/K*2-1; p=pts[i]+s*u*ww; V.append((p.x,p.y,h(p.x,p.y)+pts[i].z+z*(1-abs(u)**3.2)**.5-.006))
        if i: b=(i-1)*(K+1); F+=[(b+j,b+j+1,b+K+2+j,b+K+1+j) for j in range(K)]
    fastmesh('stream',np.array(V),F,m)
stream([(-1.36,-1.32,.10),(-1.22,-1.55,.0),(-.95,-1.35,0),(-.42,-1.42,0)],.17,Pc,1); stream([(1.22,-1.22,.10),(1.05,-1.50,.0),(.85,-1.25,0),(.42,-1.42,0)],.17,Pp,2)
splat(-.46,-1.40,.34,Pc,4,h,7,.05); splat(.46,-1.40,.34,Pp,5,h,7,.05); splat(0,-1.42,.32,Pg,6,h,8,.075,.45); heart(.17,.07,paint('gh',GO,.10,.5),(0,-1.44,h(0,-1.4)+.42),(80,0,0)); plight((0,-1.75,.65),GO,4,.12)
SP=((-2.35,-.42,.24,Pv,7),(2.32,-.35,.24,Pn,8),(-1.92,-1.72,.22,Pp,9),(1.55,-1.95,.18,Pc,10),(-2.55,.25,.16,Py,11),(2.62,.25,.15,Pc,12),(-.95,-.55,.17,Py,13),(.80,-.45,.16,Pv,14),(-.15,-.62,.20,Pr,15),(.25,-.20,.13,Pn,16),(-2.0,-1.75,.0001,Pn,17))
for x,y,r,m,s in SP: splat(x,y,r,m,s,h)
# ---------- paint tubes with a squeezed worm
def ptube(x,y,rz,c,m):
    with grp((x,y,h(x,y)+.14),(0,0,rz)):
        st=[]
        for i in range(9): t=i/8; w=.15+.05*t; d=.13*(1-t**1.6)+.008; st.append([(.62*t,w*math.cos(a),d*math.sin(a)-.10*t) for a in [2*math.pi*k/20 for k in range(20)]])
        loft(st,tin,'tb',1); st2=[[(p[0]+.0,p[1]*1.03,(p[2]+.10*i/8)*1.05-.10*i/8) for p in st[i]] for i in(2,3,4,5,6)]; loft(st2,m,'lb',1); lathe([(.15,0),(.075,.05),(.07,.13),(0,.13)],tin,30,(0,0,0),(0,-90,0)); box(.05,.42,.05,tin,(.63,0,-.125),bv=.012)
        tube([(-.12,0,0),(-.20,.0,-.03),(-.30,.05,-.10),(-.42,-.03,-.09),(-.52,.06,-.09),(-.64,.0,-.09)],.055,m,radii=[1,1.05,1.0,1.1,.95,.4])
ptube(-2.12,-1.08,200,None,Pv) if 0 else None
ptube(2.05,-1.62,18,None,Pn); ptube(-2.05,-1.22,152,None,Pr)
# jar with brushes and the palette
JX,JY=-1.42,.18
lathe([(0,0),(.27,0),(.29,.05),(.29,.55),(.25,.62),(.27,.66),(.25,.66),(.23,.62),(.26,.54),(.26,.05),(0,.04)],glass('jar',(.75,.92,1),.10,.04,core=(.02,.08,.16),trans=.95),56,(JX,JY,h(JX,JY)))
for i,(a,l,m) in enumerate(((-16,1.15,Pc),(2,1.35,Pp),(17,1.18,Pg))):
    d=Vector((math.sin(math.radians(a)),.10*(i-1),math.cos(math.radians(a)))).normalized(); b=Vector((JX,JY,h(JX,JY)+.06)); tube([b,b+d*l*.8],.028,[Pv,Pn,Pr][i],smooth=False,radii=[.7,1.1]); tube([b+d*l*.8,b+d*l*.98],.040,gold,smooth=False)
    e=lathe([(0,0),(.042,0),(.062,.09),(.050,.19),(.018,.29),(0,.31)],m,24); aim(e,b+d*l*.97,b+d*l*2)
with grp((1.55,.12,.40),(58,0,-22)):
    P=[(.56*(1+.06*math.sin(2*t))*math.cos(t),.40*(1+.10*math.cos(3*t))*math.sin(t)) for t in np.linspace(0,2*math.pi,48,endpoint=False)]; poly(P,0,.05,wood,.02); cyl(.075,.004,mat('hole',(.04,.05,.04),.9),(.30,-.16,.05),n=30,bv=0)
    for i,m in enumerate((Pc,Pn,Py,Pr,Pp,Pv)): a=2.75-.46*i; sph(.085,m,(.36*math.cos(a),.24*math.sin(a),.055),(1,1,.55),20)
# flying droplets around the canvas
for i,m in enumerate((Pc,Pp,Pg,Pv,Pn,Pc,Pp,Pg,Pr,Pc,Pp)): a=rng.uniform(-.2,3.3); r=rng.uniform(1.62,2.05); sph(rng.uniform(.035,.085),m,(r*1.05*math.cos(a),-.15,1.75+r*.92*math.sin(a)),(1,1,1.2),18)
for l,s,m,r in(((-1.62,.0,3.35),.12,pk,12),((1.72,.0,3.42),.13,cy,-14),((2.02,-.05,2.95),.08,go,8)): heart(s,s*.4,m,l,(90,r,0))
R0=lambda x,y:min(math.hypot(x+1.42,y+1.1),math.hypot(x-1.35,y+1.0))>.42 and not(abs(x)<1.25 and -1.95<y<-1.0) and all(math.hypot(x-p[0],(y-p[1])/.8)>p[2]*1.35 for p in SP)
grass(h,rim,n=30000,H=.15,seed=4,cols=('#1f6a38','#46ad4c','#b9ea62'),mask=lambda x,y:1 if R0(x,y) else .05)
flowers(h,rim,260,['#ff7ab8','#ffd84a','#ffffff','#9fd4ff'],3,mask=R0,qr=(.55,.97),clumps=18); scatter(['fern_02'],h,rim,8,(.2,.34),seed=5,qr=(.84,.97)); scatter(['rock_moss_set_02','rock_moss_set_01'],h,rim,7,(.12,.26),seed=7,qr=(.86,.97))
plight((-1.0,-2.0,2.6),(1,.93,.85),14,.5); plight((1.0,-2.0,2.6),(1,.93,.85),12,.5)
sparkles(30,((-2.3,2.3),(-1.0,.3),(.8,3.7)),[cy,pk,go],(.008,.020),3)
BAN['draw']=dict(span=11.8,tz=1.58,x=.665,elev=16,az=-9)
rig(tz=.66,span=8.1,fill=.95,cy=.6,pk=.6,go=.7,world=.42,wcol='#7a80d0'); render('draw',q)
