from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(51)
gr=tex('forrest_ground_01',.5,tint=(.30,.50,.30)); rock=tex('rock_face_03',.42,sat=.5,val=1.0,tint=(.86,.90,1.0),bump=1)
h,rim=island(3.0,2.6,seed=171,top=gr,rock=rock,flat=.012,irregular=.08)
white=mat('white',(.82,.86,.92),.22,coat=.7); steel=mat('steel',(.24,.28,.40),.35,metal=.8); dark=mat('dark',(.018,.024,.06),.25,metal=.3,coat=.8); conc=tex('stone_block_wall',1.1,val=.75,sat=.2,tint=(.75,.85,1.1),bump=.4); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3)
go,cy,pk,wh=glow('go',GO,5),glow('cy',CY,5),glow('pk',PK,5),glow('wh',(.86,.94,1),14); line=mat('line',(.85,.92,.95),.6,emit=(.8,.95,1),es=.35)
Z=.03; GY=.62; GW,GH,GD=2.9,1.28,.82
# ---- pitch lines
def ln(a,b,w=.055): 
    A,B=Vector((*a,0)),Vector((*b,0)); d=(B-A).normalized(); s=Vector((-d.y,d.x,0))*w/2; mesh('ln',[tuple(p+Vector((0,0,Z+.045))) for p in(A-s,B-s,B+s,A+s)],[(0,1,2,3)],line)
LN=[((-2.42,GY),(2.42,GY)),((-2.05,GY),(-2.05,-.42)),((2.05,GY),(2.05,-.42)),((-2.05,-.42),(2.05,-.42))]
for a,b in LN: ln(a,b)
arcp=[(1.12*math.cos(a),-1.06+1.12*math.sin(a)*1.0) for a in[math.radians(t) for t in range(-215+0,36,6)] if -1.06+1.12*math.sin(a)<-.42]
for a,b in zip(arcp[:-1],arcp[1:]): 
    if math.dist(a,b)<.4: ln(a,b)
SP=(0,-1.30); poly([(SP[0]+.07*math.cos(a),SP[1]+.07*math.sin(a)) for a in[i*math.pi/12 for i in range(24)]],line,Z+.046)
def online(x,y):
    for (ax,ay),(bx,by) in LN:
        if ax==bx and abs(x-ax)<.05 and min(ay,by)-.04<y<max(ay,by)+.04: return True
        if ay==by and abs(y-ay)<.05 and min(ax,bx)-.04<x<max(ax,bx)+.04: return True
    r=math.hypot(x,y+1.06); return (abs(r-1.12)<.05 and y<-.40) or math.hypot(x-SP[0],y-SP[1])<.09
stand=lambda x,y:y>1.52
# stripes: rows of alternating mowing
band=lambda y:int(math.floor((y+4)/.40))%2
grass(h,rim,n=30000,H=.075,W=.014,seed=4,cols=('#20702e','#5cc250','#c8f58a'),clump=.05,edge=.985,mask=lambda x,y:1 if band(y) and not online(x,y) and not stand(x,y) else 0)
grass(h,rim,n=30000,H=.070,W=.014,seed=6,cols=('#0b3820','#1c6a36','#3f9a44'),clump=.05,edge=.985,mask=lambda x,y:1 if not band(y) and not online(x,y) and not stand(x,y) else 0)
# ---- goal
def goal():
    r=.055; P=[(-GW/2,0,0),(-GW/2,0,GH),(GW/2,0,GH),(GW/2,0,0)]
    for a,b in zip(P[:-1],P[1:]): tube([a,b],r,white,smooth=False,bz=6)
    for p in P[1:3]: sph(r,white,p,n=20)
    for s in(-1,1): x=s*GW/2; tube([(x,0,GH),(x,.30,GH-.02),(x,GD,.04),(x,GD,0)],.022,steel); tube([(x,0,.02),(x,GD,.02)],.022,steel,smooth=False)
    tube([(-GW/2,GD,.02),(GW/2,GD,.02)],.022,steel,smooth=False)
    prof=lambda t:(lambda q:(.32*q/.22,GH-.02*q/.22) if q<.22 else (.32+(GD-.32)*((q-.22)/.78)**.85,(GH-.02)*(1-((q-.22)/.78))**1.0))(t)
    nt=mat('nt',(.80,.88,1.0),.6,emit=(.7,.85,1),es=.38); R_=.0062
    nx=30; nz=17
    bul=lambda x,t:.16*math.exp(-(((x-.92)/.42)**2+((t-.42)/.24)**2))
    pt=lambda x,t:(x,prof(t)[0]+bul(x,t)+.03*math.sin(math.pi*x/GW*2)*t*(1-t),prof(t)[1])
    for i in range(nx+1): x=-GW/2+GW*i/nx; tube([pt(x,k/24) for k in range(25)],R_,nt,smooth=False,bz=1)
    for k in range(1,nz+1): t=k/nz; tube([pt(-GW/2+GW*i/30,t) for i in range(31)],R_,nt,smooth=False,bz=1)
    for s in(-1,1):
        for k in range(1,9): 
            y=GD*k/9; zt=np.interp(y,[prof(t/30)[0] for t in range(31)],[prof(t/30)[1] for t in range(31)]); tube([(s*GW/2,y,0),(s*GW/2,y,zt)],R_,nt,smooth=False,bz=1)
        for k in range(1,9): z=GH*k/9; ys=np.interp(-z,[-prof(t/30)[1] for t in range(31)],[prof(t/30)[0] for t in range(31)]); tube([(s*GW/2,0,z),(s*GW/2,ys,z)],R_,nt,smooth=False,bz=1)
grp(goal,(0,GY,Z))
# ---- football
def football(R):
    me=bpy.data.meshes.new('fb'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=1); bmesh.ops.bevel(bm,geom=list(bm.verts),offset=33.333,offset_type='PERCENT',segments=1,affect='VERTICES',profile=.5); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-3)
    fs=[(len(f.verts),[v.co.copy() for v in f.verts]) for f in bm.faces]; bm.free(); V=[];F=[[],[]]; 
    bw=mat('fbw',(.88,.90,.94),.22,coat=.8); bk=mat('fbk',(.02,.03,.09),.2,coat=.9); seam=mat('seam',(.05,.06,.10),.6); sph(R*.985,seam,n=48)
    for n,vs in fs:
        vs=[v for i,v in enumerate(vs)]; c=sum(vs,Vector())/n; vv=[];ff=[]; K=6; key={}
        def P(p,l): 
            k=tuple(round(a,4) for a in p)+(l,)
            if k not in key: key[k]=len(vv); vv.append(tuple(p.normalized()*R*(1.0 if l==0 else .975)))
            return key[k]
        q_=[c+(v-c)*.955 for v in vs]
        for i in range(n):
            a,b=q_[i],q_[(i+1)%n]
            g=lambda u,v:c+(a-c)*(u/K)+(b-c)*(v/K)
            for u in range(K):
                for v in range(K-u):
                    ff.append((P(g(u,v),0),P(g(u+1,v),0),P(g(u,v+1),0)))
                    if u+v<K-1: ff.append((P(g(u+1,v),0),P(g(u+1,v+1),0),P(g(u,v+1),0)))
            for u in range(K): p1,p2=a+(b-a)*(u/K),a+(b-a)*((u+1)/K); ff.append((P(p1,0),P(p1,1),P(p2,1),P(p2,0)))
        o=mesh('pan',vv,ff,bk if n==5 else bw); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()
B0=Vector((-.62,-1.62,.58)); BRd=.40
grp(lambda:football(1.0),B0,(24,18,30),BRd)
# trajectory: from the ball curving to the top corner; tapered golden comet
T1=Vector((.98,GY+.10,Z+1.00)); 
def bez(t): a,b,c,d=B0,Vector((-.9,-.9,1.35)),Vector((.7,-.2,1.75)),T1; return a*(1-t)**3+b*3*t*(1-t)**2+c*3*t*t*(1-t)+d*t**3
for i in range(3,31): t=i/31; sph(.050*(1-.55*t),go,bez(t),n=14)
for r_,w in((.24,.018),(.14,.012)): torus(r_,w,go,T1,(90,0,0),n=48,k=8)
for i in range(4): a=i*math.pi/2; tube([T1+Vector((math.cos(a)*.20,0,math.sin(a)*.20)),T1+Vector((math.cos(a)*.32,0,math.sin(a)*.32))],.013,go,smooth=False)
plight(T1+Vector((0,-.3,0)),GO,5,.1); 
# speed arcs behind the ball
for k,(o1,m) in enumerate(((.0,cy),(.9,pk),(1.9,cy))): tube([B0+Vector((-.10-.13*i,-.10*i+.0,-.03*i))+Vector((0,math.cos(o1*2)*.30,math.sin(o1*2+.5)*.30)) for i in range(2,8)],.012,m,radii=[1.2,1,.8,.5,.3,.05]) if 0 else None
# ---- keeper gloves
def glove(s,c1,c2):
    def f():
        a=mat('gl%s'%s,c1,.45,coat=.4,sheen=.3); b=mat('gm%s'%s,c2,.35,coat=.5); box(.42,.17,.44,a,(0,0,0),bv=.08,seg=6); 
        for i,(x,l,r) in enumerate(((-.155,.27,-7),(-.052,.33,-2),(.052,.32,3),(.155,.25,9))):
            o=lathe([(0,-.02),(.052,0),(.056,l*.5),(.052,l*.85),(.030,l*.98),(0,l)],a,20,(x,0,.40),(0,r,0)); lathe([(.0575,l*.34),(.0600,l*.38),(.0575,l*.46)],b,20,(x,0,.40),(0,r,0))
        lathe([(0,-.02),(.058,0),(.062,.14),(.05,.23),(0,.26)],a,20,(-s*.20,-.01,.16),(0,-s*46,0)); box(.36,.15,.16,b,(0,0,-.13),bv=.05,seg=5); torus(.165,.018,gold,(0,0,-.0),sc=(1.1,.50,1),n=36,k=8)
        heart(.10,.03,b,(0,-.088,.20),(90,0,0)); 
        for x in(-.15,.15): tube([(x,-.088,.05),(x*.9,-.092,.36)],.010,b,smooth=False)
    return f
grp(glove(1,lin('#ff3a86'),lin('#ffd9e6')),(-.34,GY-.22,Z+.62),(-6,-16,0),.98); grp(glove(-1,lin('#ff3a86'),lin('#ffd9e6')),(.26,GY-.22,Z+.78),(-6,20,0),.98); plight((0,GY-.55,1.0),PK,3.5,.15)
# ---- stands: curved, 4 tiers, crowd left cyan / right pink with gold heart
ps=[mat('pc%d'%i,lin(c),.7) for i,c in enumerate(('#1f7af0','#35b8f0','#123f9c','#7fdcff'))]; pp=[mat('pp%d'%i,lin(c),.7) for i,c in enumerate(('#f03a82','#ff7ab0','#a01650','#ffb0cf'))]; pg=mat('pg',lin('#ffc850'),.6,emit=GO,es=.25); sk=[mat('sk%d'%i,lin(c),.6) for i,c in enumerate(('#ffd2b0','#e0a070','#a86a44','#f4bf96'))]; hr=[mat('hr%d'%i,lin(c),.7) for i,c in enumerate(('#2a1a18','#5a3420','#c08a3a','#15151f'))]
CYo=-1.35; tiers=5
def P_(r,a,z): return (r*math.sin(a)*1.0,CYo+r*math.cos(a),z)
am=math.radians(41)
for t in range(tiers):
    r0=2.98+t*.27; z1=.22+t*.27; n=40; v=[];f=[]
    for i in range(n+1): a=-am+2*am*i/n; v+=[P_(r0,a,-.12),P_(r0,a,z1),P_(r0+.30,a,z1),P_(r0+.30,a,-.12)]
    for i in range(n): a=4*i; f+=[(a,a+4,a+5,a+1),(a+1,a+5,a+6,a+2),(a+2,a+6,a+7,a+3)]
    f+=[(0,1,2,3),(4*n+3,4*n+2,4*n+1,4*n)]; o=mesh('tier',v,f,conc); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_flat()
    m=int(2*am*r0/.150)
    for i in range(m):
        a=-am+2*am*(i+.5)/m; X=(a/am); u=X*2.55; w=(t-1.9)*.62+.15; inh=((u/1.0)**2+(w-.62*math.sqrt(abs(u)/1.0) if abs(u)<1.0 else 9)**2)<1.02 and abs(u)<.99
        if rng.random()<.05 and not inh: continue
        x,y,z=P_(r0+.14,a,z1); jx=rng.uniform(-.012,.012); m_=pg if inh else rng.choice(ps if X<0 else pp); hop=rng.uniform(0,.05)
        o=sph(.060,m_,(x+jx,y,z+.075+hop),(1,.85,1.45),12); sph(.046,rng.choice(sk),(x+jx,y-.005,z+.195+hop),n=12); sph(.048,rng.choice(hr),(x+jx,y+.012,z+.208+hop),n=10)
        if rng.random()<.42:
            for s in(-1,1): tube([(x+jx+s*.05,y-.02,z+.11+hop),(x+jx+s*.085,y-.03,z+.27+hop)],.014,m_,smooth=False,bz=2)
        if rng.random()<.14: tube([(x+jx+.085,y-.03,z+.26+hop),(x+jx+.12,y-.03,z+.42+hop)],.012,cy if X<0 else pk,smooth=False,bz=2)
r0=2.98; tube([P_(r0-.02,-am+2*am*i/40,.23) for i in range(21)],.018,cy); tube([P_(r0-.02,-am+2*am*i/40,.23) for i in range(20,41)],.018,pk)
# LED perimeter boards
for i,(tx_,c) in enumerate((('DUO',cy),('GOL!',go),('KALP',pk))): 
    a=(i-1)*math.radians(24); x,y,_=P_(2.86,a,0); grp(lambda:(box(1.05,.06,.26,dark,bv=.02),text(tx_,c,.19,.004,.003,BF,loc=(0,-.038,.13),rot=(90,0,0))),(x,y-.02,Z),(0,0,-math.degrees(a)))
# back wall rim with flags
re=2.98+tiers*.27+.04; tube([P_(re,-am+2*am*i/40,.22+tiers*.27-.05) for i in range(41)],.03,steel); 
for i in range(9):
    a=-am*.98+2*am*.98*i/8; x,y,z=P_(re,a,.22+tiers*.27-.05); tube([(x,y,z),(x,y,z+.42)],.010,steel,smooth=False); m=mat('fl%d'%(i<4),lin('#25a8ff') if i<4 else lin('#ff3a86'),.6,emit=CY if i<4 else PK,es=.15) if i!=4 else pg; v=[(x+.26*k/8,y+.03*math.sin(k*1.1+i),z+.42-s_*.17*(1-k/8*.9)-.085*k/8*.9*(1 if s_==0 else 1)) for k in range(9) for s_ in(0,1)]; mesh('flag',v,[(2*k,2*k+1,2*k+3,2*k+2) for k in range(8)],m)
# ---- floodlights
def flood(x,y,H,rz,s=1):
    def f():
        for a in(-1,1): tube([(a*.10,0,0),(a*.05,0,H)],.025,steel,smooth=False)
        for k in range(9): z0=H*k/9; tube([(-.10+.05*k/9,0,z0),(.10-.05*(k+1)/9,0,z0+H/9)],.010,steel,smooth=False,bz=1); tube([(.10-.05*k/9,0,z0),(-.10+.05*(k+1)/9,0,z0+H/9)],.010,steel,smooth=False,bz=1)
        box(.30,.30,.10,conc,bv=.02)
        def head():
            box(.86,.09,.52,dark,(0,.05,-.26),bv=.03)
            for i in range(4):
                for j in range(2): X=-.30+i*.20; ZZ=-.12+j*.24; lathe([(.092,-.03),(.092,.02),(.06,.045)],steel,24,(X,-.02,ZZ),(90,0,0)); sph(.078,wh,(X,-.015,ZZ),(1,.35,1),18)
        grp(head,(0,-.04,H+.18),(24,0,0),1.0)
    return grp(f,(x,y,-.03),(0,0,rz),s)
for x,y,H,rz in((-2.52,.95,2.75,38),(2.52,.95,2.75,-38),(-1.30,2.42,2.95,14),(1.30,2.42,2.95,-14)):
    flood(x,y,H,rz); l=bpy.data.lights.new('fl','SPOT'); l.energy=170; l.color=(.86,.93,1); l.spot_size=math.radians(62); l.spot_blend=.8; l.shadow_soft_size=.12; o=link(bpy.data.objects.new('fl',l)); d=math.radians(rz); o.location=(x+math.sin(d)*.25,y-math.cos(d)*.25,H+.1); o.rotation_euler=(Vector((0,-.7,0))-o.location).to_track_quat('-Z','Y').to_euler()
# light shafts
bm_=M('beam'); bm_.n.remove(bm_.b); e=bm_.new('Emission'); e.inputs[0].default_value=(.70,.85,1,1); e.inputs[1].default_value=1; tp=bm_.new('BsdfTransparent'); mx=bm_.new('MixShader'); at=bm_.new('VertexColor',layer_name='Col'); bm_.link(at.outputs[0],mx.inputs[0]); bm_.link(tp.outputs[0],mx.inputs[1]); bm_.link(e.outputs[0],mx.inputs[2]); bm_.link(mx.outputs[0],bm_.out.inputs[0])
for x,y,H,rz in((-2.52,.95,2.75,38),(2.52,.95,2.75,-38)):
    d=math.radians(rz); a=Vector((x+math.sin(d)*.12,y-math.cos(d)*.12,H+.15)); s_=Vector((math.cos(d),math.sin(d),0)); u=Vector((0,0,1)); b=Vector((-x*.15,-.9,.05)); V=[];C=[];F=[]
    for k in range(13):
        t=k/12*.62; c=a.lerp(b,t); w=.36+1.0*t
        for j in range(9): q_=(j-4)/4; V.append(tuple(c+s_*w*q_)); C.append([.085*(1-k/12)**1.5*(1-abs(q_)**2)]*3)
        if k: F+=[(9*(k-1)+j,9*(k-1)+j+1,9*k+j+1,9*k+j) for j in range(8)]
    o=fastmesh('beam',np.array(V),F,bm_.m,np.array(C)); o.visible_shadow=False
# ---- score board above the stand
def sb():
    box(1.75,.16,.72,dark,bv=.06,seg=4,base=False); P=rrect(1.66,.63,.07); tube([(x,-.095,z) for x,z in P+[P[0]]],.012,go,smooth=False)
    text('3',cy,.50,.008,.005,BF,loc=(-.36,-.10,.06),rot=(90,0,0)); text('2',pk,.50,.008,.005,BF,loc=(.36,-.10,.06),rot=(90,0,0)); text('-',go,.46,.008,.005,BF,loc=(0,-.10,.06),rot=(90,0,0))
    for i in range(5):
        for s,c in((-1,cy),(1,pk)): (sph(.030,c,(s*(.14+.125*i),-.095,-.225),(1,.4,1),12) if (i<3 if s<0 else i<2) else torus(.026,.006,c,(s*(.14+.125*i),-.095,-.225),(90,0,0),n=20,k=6))
    for s in(-1,1): tube([(s*.62,.05,-.3),(s*.62,.05,-1.3)],.035,steel,smooth=False)
grp(sb,(0,2.80,2.62),(6,0,0),1.05)
# corner flags
for s,m in((-1,cy),(1,pk)):
    x,y=s*2.42,GY; tube([(x,y,0),(x,y,.62)],.014,white,smooth=False); mesh('cf',[(x,y,.62),(x,y,.40),(x-s*.26,y-.02,.51)],[(0,1,2)],mat('cf%d'%s,lin('#25a8ff') if s<0 else lin('#ff3a86'),.5,emit=CY if s<0 else PK,es=.5),smooth=False)
R0=lambda x,y:math.hypot(x,y)>2.62 and y<.4
flowers(h,rim,150,['#ffffff','#9fe0ff','#ffb0d0','#ffe27a'],5,mask=lambda x,y:math.hypot(x,y)>rim(math.atan2(y,x))*.88 and y<.3,qr=(.86,.98),clumps=13)
scatter(['fern_02'],h,rim,7,(.18,.28),seed=6,mask=R0,qr=(.92,.98)); foliage([(rim(a)*.965*math.cos(a),rim(a)*.965*math.sin(a),-.12-.13*k,.10,.10,.10) for a in(3.4,3.9,4.4,4.9,5.4,5.8) for k in range(4)],2200,.06,('#173f2a','#35803f','#8cc158'),14,.2,'hang')
plight((0,-.2,2.6),(.85,.9,1),34,.5)
sparkles(40,((-1.9,1.9),(-1.2,.8),(1.3,3.2)),[go,go,cy,pk],(.008,.02),3)
finish('penalty',q,dict(span=8.2,tx=-1.35,ty=0,tz=1.14,elev=17),tz=.55,span=8.0,fill=.6,cy=.6,pk=.6,go=.35,world=.34,wcol='#5a80c8',elev=26)
