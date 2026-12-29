from kitb import *
q=sys.argv[1]; sc=reset(); rng=random.Random(8)
rock=tex('rock_face_03',.42,sat=.4,val=1.05,tint=(.76,.84,1.05),bump=1); gr=tex('dark_rock',.6,val=.8,sat=.4,tint=(.7,.85,1.0),bump=1); rk2=tex('cliff_side',.38,sat=.4,val=1.1,tint=(.80,.86,1.0),bump=1.1,moss=lin('#3f7a5a'),mossamt=.22)
h0,rim=island(3.02,2.65,seed=61,top=gr,rock=rock,flat=.0,irregular=.09,hfun=lambda x,y:-.34)
cy,pk,go=glow('cy',CY,2.6),glow('pk',PK,2.6),glow('go',GO,4.0); warm=glow('warm',(1,.62,.26),5); grn=glow('grn',(.10,1.0,.62),2.2)
gold=mat('gold',(1.0,.62,.20),.18,metal=1,coat=.4)
# ---------- stormy sea
def wave(x,y):
    p=.105*math.sin(2.1*x+1.5*y+.6)+.075*math.sin(-1.4*x+3.0*y+1.9)+.05*math.sin(4.3*x-1.2*y+.2)+.035*mn.noise(Vector((x*3.1,y*3.1,1)))+.02*mn.noise(Vector((x*7,y*7,4)))
    return p*.82
def crest(x,y): v=wave(x,y); return (abs(v)**.85*(1 if v>0 else -1))*1.12-.06
def sea():
    N,TR=300,110; V=[(0,0,crest(0,0))];K=[]; F=[]
    for k in range(1,TR+1):
        q_=k/TR
        for i in range(N): a=2*math.pi*i/N; r=rim(a)*.985*q_; x,y=r*math.cos(a),r*math.sin(a); V.append((x,y,crest(x,y)))
    V=np.array(V); deep,mid,foam=np.array((.004,.045,.105)),np.array((.012,.21,.33)),np.array((.70,.93,1.0))
    for x,y,z in V:
        t=np.clip((z+.17)/.34,0,1); g=mn.noise(Vector((x*5.5,y*5.5,3)))*.5+.5; g2=1-abs(mn.noise(Vector((x*4.2,y*4.2,9))))*2.2; f=np.clip((z-.105)/.10,0,1)*np.clip(g*2.2-.75,0,1)*.85; q_=math.hypot(x,y)/rim(math.atan2(y,x)); f=max(f,np.clip((q_-.93)/.06,0,1)*np.clip(g*2.0-.55,0,1)*.7); f=max(f,np.clip((g2-.90)/.08,0,1)*.22*t); c=deep*(1-t)+mid*t; K.append(c*(1-f)+foam*f)
    F=[(0,1+i,1+(i+1)%N,0) for i in range(N)]; F=[(1+k*N+i,1+(k+1)*N+i,1+(k+1)*N+(i+1)%N,1+k*N+(i+1)%N) for k in range(TR-1) for i in range(N)]
    m=M('sea'); at=m.new('VertexColor',layer_name='Col'); m.set(col=at.outputs[0],rough=.10,spec=.7,coat=.7,coatr=.05,emit=at.outputs[0],es=.16); ns=m.new('TexNoise'); ns.inputs['Scale'].default_value=9; ns.inputs['Detail'].default_value=4; tc=m.new('TexCoord'); m.link(tc.outputs['Object'],ns.inputs[0]); bp=m.new('Bump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.05; m.link(ns.outputs[0],bp.inputs['Height']); m.link(bp.outputs[0],m.b.inputs['Normal']); o=fastmesh('sea',V,F,m.m,np.array(K)); return o
sea()
for i in range(30):
    a=math.pi+math.pi*(i+.5)/30
    if any(abs(math.atan2(math.sin(a-g),math.cos(a-g)))<.10 for g in (-1.95,-1.05)): continue
    r=rim(a)*rng.uniform(1.0,1.04); put(['namaqualand_boulder_03','namaqualand_boulder_04'][i%2],(r*math.cos(a),r*math.sin(a),-.32+rng.uniform(-.10,.06)),rng.uniform(0,360),size=rng.uniform(.42,.66),axis=0,tilt=(rng.uniform(-30,30),rng.uniform(-30,30)),mtl=rk2,center=True)
# ring of rocks + spilling water
gaps=[-1.95,-1.05,.2,3.0]
for i in range(74):
    a=2*math.pi*i/74+rng.uniform(-.02,.02)
    if any(abs(math.atan2(math.sin(a-g),math.cos(a-g)))<.13 for g in gaps): continue
    r=rim(a)*rng.uniform(.96,1.0); s=rng.uniform(.26,.46)*(1.25 if math.sin(a)>.2 else .9); put(['namaqualand_boulder_03','namaqualand_boulder_04'][i%2],(r*math.cos(a),r*math.sin(a),-.05+rng.uniform(-.06,.04)),rng.uniform(0,360),size=s,axis=0,scale=(1,1,1.0),tilt=(rng.uniform(-30,30),rng.uniform(-30,30)),mtl=rk2,center=True)
def fall(a,w,L,sd):
    m=M('fall%d'%sd); at=m.new('VertexColor',layer_name='Col'); sp=m.new('SeparateColor'); m.link(at.outputs[0],sp.inputs[0]); m.set(col=(.55,.85,1.0),rough=.25,emit=(.25,.65,.95),es=.35); m.link(sp.outputs[0],m.b.inputs['Alpha']); V=[];F=[];K=[];nx,nz=26,40; d=Vector((math.cos(a),math.sin(a),0)); s=Vector((-d.y,d.x,0)); r0=rim(a)*.93; rg=np.random.default_rng(sd); st=np.convolve(rg.random(nx+5),np.ones(3)/3,'valid')[:nx+1]
    for k in range(nz+1):
        t=k/nz; out=.42*min(1,t*3.2)**.6+.10*t; zz=-.02-(max(0,t-.13)**1.25)*L
        for i in range(nx+1): u=i/nx*2-1; p=d*(r0+out+.05*math.sin(i*1.7+sd))+s*u*w*(1-.25*t); V.append((p.x,p.y,zz+.02*math.sin(i*2.1))); e=max(0,1-abs(u)**4); A=e*(.35+.9*st[i])*(1-t)**.8*(1 if t>.0 else 0); K.append((min(1,A),0,0))
        if k: b=(k-1)*(nx+1); F+=[(b+i,b+i+1,b+nx+2+i,b+nx+1+i) for i in range(nx)]
    fastmesh('fall',np.array(V),F,m.m,np.array(K)); 
for i,(g,w,L) in enumerate(((-1.95,.34,1.9),(-1.05,.30,1.6),(.2,.26,1.2),(3.0,.26,1.3))): fall(g,w,L,i+3)
# ---------- ships
stl=lambda n,c,r=.3,**k:mat(n,lin(c),r,coat=.6,**k)
deckm=tex('wood_floor_deck',2.4,val=1.1,sat=.8,bump=.2,ao=False); white=stl('white','#c4cfe6',.4); dark=stl('dark','#1a2036',.35)
def ship(x,y,head,s,hull,trim,acc,gl,size=2,heel=0,pitch=0):
    white=whc if trim is cy else whp
    L=[1.5,2.1,2.9][size]; B=.30 if size<2 else .36; ZD=.27
    with grp((x,y,crest(x,y)-.02),(heel,pitch,head),(s,s,s*1.32)) as g:
        st=[]; X=np.linspace(-L/2,L/2,13)
        for xx in X:
            t=(xx+L/2)/L; w=B*min(1,.80+.5*t if t<.4 else 1)*max(.0,1-max(0,(t-.52)/.48)**2.2); w=max(w,.012); sh=.13*max(0,(t-.5)/.5)**2+.03*max(0,(.25-t)/.25)
            hw=w*.72; half=[(0,ZD+sh),(w*.93,ZD+sh),(w,ZD+sh-.015),(w*.97,ZD+sh-.06),(w*.86,.08),(hw*.7,-.09),(0,-.14)]; xs=xx-.10*max(0,(t-.7)/.3)**1.5*0
            st.append([(xs,yy,zz) for yy,zz in half]+[(xs,-yy,zz) for yy,zz in half[::-1][1:-1]]+[(xs,0,ZD+sh)])
        loft(st,hull,'hull',1)
        # stripe & glow line following the sheer
        for sd in(-1,1): tube([(xs[1][0]+.0,sd*(abs(xs[2][1])+.004),xs[2][2]-.025) for xs in st],.016,trim,bz=2); tube([(xs[1][0],sd*(abs(xs[4][1])*1.0+.012),.115) for xs in st[:-1]],.010,gl,bz=2)
        dk=[(p[1][0],p[1][1]*.93) for p in st]+[(p[1][0],-p[1][1]*.93) for p in st[::-1]]; 
        v=[(a_,b_,ZD+.13*max(0,((a_+L/2)/L-.5)/.5)**2+.03*max(0,(.25-(a_+L/2)/L)/.25)+.012) for a_,b_ in dk]; n=len(st); mesh('deck',v,[(i,i+1,2*n-2-i,2*n-1-i) for i in range(n-1)],deckm,False)
        z=ZD+.02
        # superstructure
        box(L*.30,B*1.20,.17,white,(-.04*L,0,z),bv=.03); box(L*.20,B*.95,.16,white,(-.01*L,0,z+.17),bv=.03); box(L*.11,B*.80,.14,acc,(.03*L,0,z+.33),bv=.03)
        for sd in(-1,1): tube([(L*.03-L*.045,sd*B*.405,z+.415),(L*.03+L*.045,sd*B*.405,z+.415)],.022,warm,smooth=False); [sph(.022,warm,(-.04*L+k*L*.055,sd*B*.605,z+.09),(1,.4,1),10) for k in(-2,-1,0,1,2)]
        tube([(L*.0855,-B*.30,z+.415),(L*.0855,B*.30,z+.415)],.022,warm,smooth=False)
        fx=-.10*L
        for k in range(1 if size<2 else 2): cyl(.085,.34,acc,(fx-k*.26,0,z+.16),(0,-8,0),n=30,r2=.075,bv=.01); cyl(.088,.075,dark,(fx-k*.26-.05,0,z+.46),(0,-8,0),n=30,bv=.012); torus(.083,.012,trim,(fx-k*.26-.030,0,z+.40),(0,-8,0),n=30,k=8)
        tube([(.0*L,0,z+.46),(.0*L,0,z+.95)],.014,dark,smooth=False); tube([(.0*L,-.12,z+.78),(.0*L,.12,z+.78)],.010,dark,smooth=False); sph(.034,gl,(.0*L,0,z+.97),n=14); torus(.075,.010,gl,(.0*L,0,z+.66),(0,75,0),n=30,k=8)
        # flag
        P=[]; Q=[]; 
        for i in range(9): u=i/8; P+=[(-.0*L-.02-.24*u,.03*math.sin(u*6),z+.93-.01*u),(-.0*L-.02-.24*u,.03*math.sin(u*6+.3),z+.78-.01*u)]
        mesh('flag',P,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(8)],trim)
        # turrets
        T_=[(L*.23,1)]+([(-L*.30,-1)] if size>0 else [])+([(L*.33,1)] if size>1 else [])
        for k,(tx,dr) in enumerate(T_):
            zz=z+.03+(.06 if (size>1 and k==0) else 0)+(.02 if k==2 else 0); cyl(.115,.07,dark,(tx,0,zz-.03),n=30,bv=.01); lathe([(0,.11),(.06,.105),(.10,.075),(.115,.02),(.115,0),(0,0)],acc,30,(tx,0,zz+.03))
            for sd in(-1,1): tube([(tx+dr*.08,sd*.042,zz+.085),(tx+dr*.30,sd*.042,zz+.125)],.018,dark,smooth=False); tube([(tx+dr*.27,sd*.042,zz+.1195),(tx+dr*.305,sd*.042,zz+.126)],.024,dark,smooth=False)
        for sd in(-1,1): torus(.045,.014,trim,(-.04*L-L*.08,sd*(B*.62),z+.10),(90,0,0),n=20,k=8)
        tube([(L*.44,0,ZD+.14),(L*.49,0,ZD+.30)],.008,dark,smooth=False)
    # foam bow wave + wake
    c,s_=math.cos(math.radians(head)),math.sin(math.radians(head))
    for sd in(-1,1):
        for i in range(16):
            u=i/15; lx=L*s*(.50-.95*u); ly=sd*s*(B*.55+.30*u+rng.uniform(-.03,.03)); X_,Y_=x+lx*c-ly*s_,y+lx*s_+ly*c; sph(rng.uniform(.018,.05)*(1.2-.6*u)*s*1.5,foamm,(X_,Y_,crest(X_,Y_)+.005),(1.3,1,.6),10)
foamm=mat('foamm',(.85,.96,1),.6,sss=.3,emit=(.5,.8,1),es=.12)
whc,whp=stl('whc','#6288c4',.42),stl('whp','#c4688c',.42)
hb,hb2=stl('hb','#1f6fd8',.22),stl('hb2','#174a9c',.25); hp,hp2=stl('hp','#f0417e',.22),stl('hp2','#c02a68',.25); ab=stl('ab','#36a8f0',.25); ap=stl('ap','#ff6f9f',.25)
ship(-1.30,-.66,24,.86,hb,cy,ab,cy,2,-4,-5); ship(-1.50,.74,4,.80,hb2,cy,ab,cy,1,5,4); ship(-.62,1.55,-14,.62,hb,cy,ab,cy,0,-3,-4)
ship(1.34,-.55,160,.86,hp,pk,ap,pk,2,4,-4); ship(1.58,.88,184,.80,hp2,pk,ap,pk,1,-4,4); ship(.22,-1.82,198,.66,hp,pk,ap,pk,0,3,-5)
# hit: splash column and a glowing burst
def burst(x,y,z,s):
    for i in range(24):
        a=rng.uniform(0,6.28); u=rng.uniform(.2,1); sph(rng.uniform(.03,.09)*s,[go,warm,pk][i%3] if i%4 else mat('smk%d%s'%(i,x),(.10,.08,.14),.9),(x+math.cos(a)*u*.24*s,y+math.sin(a)*u*.2*s,z+rng.uniform(0,.42)*s),n=12)
    for i in range(9): a=2*math.pi*i/9; d=Vector((math.cos(a),-.2,math.sin(a)*.9+.35)).normalized(); tube([Vector((x,y,z+.12*s))+d*.20*s,Vector((x,y,z+.12*s))+d*rng.uniform(.38,.60)*s],.014*s,go,radii=[1,.2],smooth=False)
    plight((x,y-.3,z+.35),(1,.5,.15),5,.1)
burst(1.42,-.18,.74,1.0)
def splash(x,y,s):
    wm=mat('spl',(.25,.62,.9),.15,coat=.8,emit=(.2,.6,.95),es=.30) if 'spl' not in bpy.data.materials else bpy.data.materials['spl']
    for k in range(7): t=k/6; sph((.085*(1-t)+.03)*s,wm,(x+rng.uniform(-.015,.015),y,crest(x,y)+t*.62*s),(1,1,1.7),16)
    for i in range(13):
        a=2*math.pi*i/13; d=Vector((math.cos(a),math.sin(a),0)); b=Vector((x,y,crest(x,y))); H_=rng.uniform(.26,.46)*s
        tube([b+d*.10*s,b+d*.17*s+Vector((0,0,H_*.6)),b+d*.26*s+Vector((0,0,H_))],.030*s,wm,radii=[1.3,.8,.25],bz=2); sph(.030*s,foamm,b+d*rng.uniform(.27,.36)*s+Vector((0,0,H_*rng.uniform(.9,1.25))),(1,1,1.2),12)
    torus(.24*s,.028*s,foamm,(x,y,crest(x,y)+.01),n=40)
splash(-.22,.42,1.05); splash(.06,-.78,.8)
# shells in flight: glowing arcs between the fleets
def arc(A,B,H,c0,st): 
    A,B=Vector(A),Vector(B); f=lambda t:(A.lerp(B,t)+Vector((0,0,H*4*t*(1-t))),np.array(c0)*(.15+.85*t)+np.array(GO)*.35*t,.25+.75*t); strand(f,.016,st,70); e=f(1)[0]; sph(.045,go,e,n=14)
arc((-.55,-.40,.62),(1.42,-.12,.86),.80,CY,3.0); arc((.85,.88,.60),(-.18,.42,.85),.55,PK,2.8); arc((.62,-.35,.55),(.10,-.76,.70),.35,PK,2.8)
# ---------- radar: rings and sweep hugging the water
RC=(-.05,.02)
def ringmesh(R,w): 
    N=150;V=[];K=[]
    for i in range(N): 
        a=2*math.pi*i/N
        for r in(R-w,R+w): x,y=RC[0]+r*math.cos(a),RC[1]+r*math.sin(a); V.append((x,y,crest(x,y)+.045))
    fastmesh('rr',np.array(V),[(2*i,2*i+1,(2*i+3)%(2*N),(2*i+2)%(2*N)) for i in range(N)],grn)
for R,w in((.62,.013),(1.24,.013),(1.86,.016)): ringmesh(R,w)
for a in range(4): 
    d=(math.cos(a*math.pi/2+.4),math.sin(a*math.pi/2+.4)); ribbon([(RC[0]+d[0]*r,RC[1]+d[1]*r,crest(RC[0]+d[0]*r,RC[1]+d[1]*r)+.045) for r in np.linspace(.05,1.86,40)],.010,grn)
m=M('sweep'); m.n.remove(m.b); at=m.new('VertexColor',layer_name='Col'); sp=m.new('SeparateColor'); m.link(at.outputs[0],sp.inputs[0]); e=m.new('Emission'); e.inputs[0].default_value=(.10,1,.62,1); e.inputs[1].default_value=1.5; tr=m.new('BsdfTransparent'); mx=m.new('MixShader'); m.link(sp.outputs[0],mx.inputs[0]); m.link(tr.outputs[0],mx.inputs[1]); m.link(e.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.out.inputs[0])
V=[];K=[];F=[];NA,NR=50,36
for i in range(NA+1):
    u=i/NA; a=math.radians(-128+78*u)
    for k in range(NR+1): r=1.84*k/NR; x,y=RC[0]+r*math.cos(a),RC[1]+r*math.sin(a); V.append((x,y,crest(x,y)+.047)); K.append((.55*u**1.8,0,0))
    if i: b=(i-1)*(NR+1); F+=[(b+k,b+k+1,b+NR+2+k,b+NR+1+k) for k in range(NR)]
fastmesh('sweep',np.array(V),F,m.m,np.array(K)); plight((RC[0],RC[1]-.3,.6),(.1,1,.6),4,.4)
# ---------- lighthouse on its own crag
LX,LY=.55,2.0
for i in range(13): a=rng.uniform(0,6.28); r=rng.uniform(.0,.62); put(['namaqualand_boulder_03','namaqualand_boulder_04'][i%2],(LX+r*math.cos(a),LY+r*math.sin(a)*.8,.02+.22*(1-r/.62)),rng.uniform(0,360),size=rng.uniform(.5,.85),axis=0,tilt=(rng.uniform(-30,30),rng.uniform(-30,30)),mtl=rk2,center=True)
with grp((LX,LY,.42),sc=1.06):
    red=stl('red','#e23a55',.3); tw=stl('tw','#fff2e4',.4); H=1.75; rr=lambda t:.36-.15*t-.03*math.sin(t*math.pi)
    for i in range(5): t0,t1=i/5,(i+1)/5; lathe([(rr(t0),t0*H),(rr((t0+t1)/2),(t0+t1)/2*H),(rr(t1),t1*H)],[tw,red][i%2],48)
    lathe([(0,0),(.46,0),(.46,.05),(.40,.10),(0,.10)],tw,48); cyl(.32,.06,dark,(0,0,H),n=48,bv=.015)
    for i in range(14): a=2*math.pi*i/14; tube([(.29*math.cos(a),.29*math.sin(a),H+.05),(.29*math.cos(a),.29*math.sin(a),H+.20)],.008,gold,smooth=False)
    torus(.29,.011,gold,(0,0,H+.20),n=48,k=8); cyl(.15,.30,glass('lamp',(1,.85,.55),1.0,core=(1,.65,.25)),(0,0,H+.06),n=30,bv=0); sph(.10,glow('lampg',(1,.72,.34),18),(0,0,H+.21),(1,1,1.2),20)
    for i in range(6): a=2*math.pi*i/6; tube([(.155*math.cos(a),.155*math.sin(a),H+.05),(.155*math.cos(a),.155*math.sin(a),H+.37)],.011,dark,smooth=False)
    lathe([(0,.24),(.03,.22),(.05,.17),(.20,.02),(.21,-.01),(0,-.01)],red,48,(0,0,H+.38)); sph(.035,gold,(0,0,H+.65),n=16)
    for zz,aa in((.35,-90),(.95,-105),(1.35,-80)): a=math.radians(aa); r=rr(zz/H)+.005; box(.10,.03,.15,warm,(r*math.cos(a),r*math.sin(a),zz),(0,0,aa+90),bv=.02)
LP=Vector((LX,LY,.42+1.06*1.96)); beam(LP,LP+Vector((-3.4,-1.0,-.35)),.07,.62,(1,.80,.45),2.0,1.0); beam(LP,LP+Vector((2.3,.9,.25)),.07,.45,(1,.80,.45),2.0,.8); plight(LP+Vector((-.1,-.45,.1)),(1,.7,.35),14,.1)
# ---------- storm cloud with lightning
cl=M('cl'); cl.set(col=(.15,.155,.34),rough=1.0,sss=.5,sssr=(.2,.2,.4),emit=(.12,.12,.42),es=.07); cl=cl.m
def cloud(x,y,z,s,sd):
    r_=random.Random(sd); bm=bmesh.new()
    for i in range(16):
        u=r_.uniform(-1,1); c=Vector((u*1.0*s,r_.uniform(-.25,.2)*s,r_.uniform(.0,.34)*s*(1-abs(u)**1.5*.85))); R=r_.uniform(.20,.30)*s*(1.15-.55*abs(u))
        bmesh.ops.create_icosphere(bm,subdivisions=3,radius=R,matrix=Matrix.Translation(c)@Matrix.Diagonal((1.15,1,.9,1)))
        for _ in range(7): d=Vector((r_.uniform(-1,1),r_.uniform(-1,.6),r_.uniform(-.35,1))).normalized(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=R*r_.uniform(.30,.55),matrix=Matrix.Translation(c+Vector((d.x*1.1,d.y,d.z*.88))*R*.92))
    me=bpy.data.meshes.new('cloud'); bm.to_mesh(me); bm.free(); me.materials.append(cl); o=link(bpy.data.objects.new('cloud',me)); o.location=(x,y,z)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.022*s; m.use_smooth_shade=True; m=o.modifiers.new('s','SMOOTH'); m.iterations=9; m.factor=.6
    t=bpy.data.textures.new('ct%d'%sd,'CLOUDS'); t.noise_scale=.16; t.noise_depth=3; m=o.modifiers.new('d','DISPLACE'); m.texture=t; m.strength=.030*s; m.mid_level=.5
cloud(1.86,.9,2.62,1.10,6); cloud(-1.72,1.2,2.98,.95,9)
bz=glow('bolt',(1,.70,.22),4)
def bolt(x,y,z,s): 
    P=[(0,0),(-.16,-.42),(.04,-.40),(-.12,-.86)]; poly([(-.02,.05),(.16,.05),(.06,-.28),(.22,-.28),(-.10,-.90),(.0,-.44),(-.15,-.44)],-.025,.025,bz,.01,2).matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(90),4,'X')@Matrix.Scale(s,4)
bolt(1.45,.62,2.50,1.05); bolt(2.20,.70,2.52,.62); plight((1.65,.1,2.15),(1,.72,.40),16,.2); plight((-1.7,.4,2.6),CY,5,.3)
for i in range(60): x,y,z=rng.uniform(1.0,2.5),rng.uniform(.4,1.3),rng.uniform(1.0,2.4); tube([(x,y,z),(x-.03,y,z-.13)],.004,mat('rain',(.6,.8,1),.3,emit=(.4,.7,1),es=.8) if 'rain' not in bpy.data.materials else bpy.data.materials['rain'],smooth=False,bz=1)
# buoys
for x,y,m,c in((-.62,-1.60,cy,hb),(.55,.92,pk,hp)):
    with grp((x,y,crest(x,y)),(8,-10,0)): lathe([(0,-.06),(.12,-.05),(.15,.02),(.12,.08),(.05,.12),(.035,.30),(0,.30)],c,30); torus(.142,.022,white,(0,0,.03),n=30,k=8); sph(.045,m,(0,0,.33),n=14)
sparkles(26,((-2.4,2.4),(-1.2,.8),(.5,2.4)),[cy,pk,go],(.007,.018),3)
plight((0,-2.4,1.9),(.8,.9,1),5,.6)
BAN['battle']=dict(span=11.6,tz=1.18,x=.66,elev=23,az=-8)
plight((-1.2,-4.2,-.3),(.45,.65,1.0),14,.4); plight((1.4,-4.2,-.3),(.9,.5,.9),14,.4)
rig(tz=.55,span=8.1,fill=.62,cy=.50,pk=.50,go=.55,world=.40,wcol='#4a78c8'); render('battle',q)
