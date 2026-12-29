from kit3 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(31)
snow=M('snow'); n=snow.new('TexNoise'); n.inputs['Scale'].default_value=3; n.inputs['Detail'].default_value=8; b=snow.new('Bump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.08; snow.link(n.outputs[0],b.inputs['Height']); snow.link(b.outputs[0],snow.b.inputs['Normal']); snow.set(col=(.27,.37,.62),rough=.55,sss=.25,sheen=.3); snow.b.inputs['Subsurface Radius'].default_value=(.2,.4,1); snow.b.inputs['Subsurface Scale'].default_value=.12
rock=tex('rock_face_03',.42,sat=.35,val=.95,tint=(.78,.86,1.1),bump=1,moss=(.55,.66,.88),mossamt=.40)
h,rim=island(3.0,2.6,seed=131,top=snow.m,rock=rock,flat=.05,irregular=.09)
# thick snow lip along the rim
v=[];f=[]; NN=180; K=10
for i in range(NN):
    a=2*math.pi*i/NN; r=rim(a)*.965; w=.13+.05*math.sin(a*9)+.04*math.sin(a*23)
    for k in range(K): t=math.pi*2*k/K; v.append(((r+.10*math.cos(t))*math.cos(a),(r+.10*math.cos(t))*math.sin(a),-.10-w*.4+w*math.sin(t)*(1.0 if math.sin(t)>0 else 1.35)))
for i in range(NN):
    for k in range(K): f.append((i*K+k,((i+1)%NN)*K+k,((i+1)%NN)*K+(k+1)%K,i*K+(k+1)%K))
mesh('lip',v,f,snow.m)
ice=glass('icec',(.25,.80,1.0),.55,.06,(.02,.25,.6)); icep=glass('icep',(1.0,.35,.70),.55,.06,(.5,.03,.25)); icic=glass('icic',(.65,.88,1.0),.25,.05,(.2,.45,.8))
for i in range(46):
    a=rng.uniform(math.pi*1.0,2*math.pi) if i<36 else rng.uniform(0,math.pi); r=rim(a)*.985; L=rng.uniform(.10,.42); lathe([(0,0),(.035,0),(.024,-L*.45),(.004,-L),(0,-L)],icic,8,(r*math.cos(a),r*math.sin(a),-.17))
dark=mat('dark',(.018,.022,.055),.22,metal=.3,coat=.9); dk2=mat('dk2',(.04,.05,.11),.35,metal=.5,coat=.4); white=mat('white',(.75,.80,.92),.18,coat=.8); chrome=mat('chrome',(.75,.80,.95),.12,metal=1)
go,cy,pk,wh=glow('go',GO,5),glow('cy',CY,6),glow('pk',PK,6),glow('wh',(.7,.85,1),4); cy2,pk2=glow('cy2',CY,2.6),glow('pk2',PK,2.6)
# playfield picture
def field():
    p=TX+'/ice.png'; W,H=1000,1900; k=2; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); t=yy/H; a=np.array([14,62,128],np.float32); bb=np.array([112,18,88],np.float32); m=np.array([34,30,92],np.float32); w=np.clip((t-.5)*2,-1,1)[...,None]; im=m+(np.where(w<0,bb,a)-m)*np.abs(w)**1.2; nr=np.random.default_rng(2)
    im=Image.fromarray(np.clip(im,0,255).astype(np.uint8)); d=ImageDraw.Draw(im,'RGBA')
    for _ in range(170): x,y=nr.integers(0,W),nr.integers(0,H); A=nr.uniform(0,6.28); L=nr.uniform(40,190); d.line([x,y,x+L*math.cos(A),y+L*math.sin(A)],fill=(190,215,255,46),width=2)
    for x in range(40,W,46):
        for y in range(40,H,46): d.ellipse([x-3,y-3,x+3,y+3],fill=(150,180,255,90))
    B,P,G=(90,220,255,255),(255,110,180,255),(255,196,96,255)
    d.rectangle([0,H/2-10,W,H/2+10],fill=G); d.ellipse([W/2-190,H/2-190,W/2+190,H/2+190],outline=G,width=16)
    d.polygon([(W/2+x*110,H/2-(y+.12)*110) for x,y in heart_pts(60)],fill=G)
    d.rectangle([0,H*.74-7,W,H*.74+7],fill=B); d.rectangle([0,H*.26-7,W,H*.26+7],fill=P)
    d.pieslice([W/2-240,H-250,W/2+240,H+230],180,360,fill=(70,200,255,60),outline=B,width=12); d.pieslice([W/2-240,-230,W/2+240,250],0,180,fill=(255,90,170,60),outline=P,width=12)
    for x in(.25,.75): d.ellipse([W*x-70,H*.80-70+40,W*x+70,H*.80+70+40],outline=B,width=9); d.ellipse([W*x-70,H*.20-70-40,W*x+70,H*.20+70-40],outline=P,width=9)
    im.save(p); return p
L_,W_=4.0,2.12; HZ=.78
def table():
    # pedestal, body, rails, legs
    for x in(-1,1):
        for y in(-1,1): c_=cy if y<0 else pk; lathe([(0,-.26),(.17,-.26),(.17,-.20),(.10,-.16),(.085,.0),(.085,.36),(.14,.46),(0,.46)],mat('leg',(.10,.13,.26),.16,metal=.6,coat=1) if 'leg' not in bpy.data.materials else bpy.data.materials['leg'],28,(x*(W_/2-.12),y*(L_/2-.20),0)); torus(.172,.016,c_,(x*(W_/2-.12),y*(L_/2-.20),-.21),n=36,k=8); torus(.088,.012,c_,(x*(W_/2-.12),y*(L_/2-.20),.16),n=30,k=8)
    box(W_*.62,L_*.74,.10,dk2,(0,0,0),bv=.04); box(W_*.50,L_*.62,HZ-.34,dark,(0,0,.06),bv=.05,taper=1.25)
    o=extr(rrect(W_+.30,L_+.30,.42,8),.30,dark,.05); o.location=(0,0,HZ-.34)
    for z,s in((HZ-.13,.312),(HZ-.28,.306)):
        P=rrect(W_+s,L_+s,.425,10); 
        near=[p for p in P if p[1]<0]; far=[p for p in P if p[1]>=0]; far=sorted(far,key=lambda p:math.atan2(p[1],p[0])); near=sorted(near,key=lambda p:math.atan2(p[1],p[0]))
        r=.024 if z>HZ-.2 else .013; tube([(far[0][0],0,z)]+[(*p,z) for p in far]+[(far[-1][0],0,z)],r,pk,smooth=False); tube([(near[0][0],0,z)]+[(*p,z) for p in near]+[(near[-1][0],0,z)],r,cy,smooth=False)
    uvshape(rrect(W_,L_,.30,8),imgmat(field(),'ice',.06,1.0,.85),HZ-.035)
    out,inn=rrect(W_+.26,L_+.26,.40,8),rrect(W_-.02,L_-.02,.30,8); n=len(out); v=[(*p,HZ-.05) for p in out]+[(*p,HZ+.075) for p in out]+[(*p,HZ+.075) for p in inn]+[(*p,HZ-.05) for p in inn]; f=[]
    for i in range(n):
        j=(i+1)%n
        for k in range(3): f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    bevel(mesh('rail',v,f,mat('railm',(.10,.12,.24),.14,metal=.4,coat=1)),.018,2,angle=50)
    for c,sg in((cy,-1),(pk,1)):
        P=[p for p in rrect(W_+.10,L_+.10,.34,8) if p[1]*sg>.0]; P=sorted(P,key=lambda p:math.atan2(sg*p[1],p[0])); tube([(P[0][0],0,HZ+.082)]+[(*p,HZ+.082) for p in P]+[(P[-1][0],0,HZ+.082)],.013,c,smooth=False)
        # goal mouth
        y=sg*(L_/2+.055); box(.86,.17,.13,dark,(0,y,HZ-.05),bv=.01); tube([(-.45,y-sg*.09,HZ-.02),(-.45,y-sg*.05,HZ+.17),(.45,y-sg*.05,HZ+.17),(.45,y-sg*.09,HZ-.02)],.030,c,smooth=False); box(.80,.02,.10,glow('gm%d'%sg,CY if sg<0 else PK,2.2),(0,sg*(L_/2+.158),HZ-.17),bv=0)
        mallet=mat('mal%d'%sg,lin('#1e86ff') if sg<0 else lin('#ff2f86'),.18,coat=1,emit=CY if sg<0 else PK,es=.16); mx,my=(-.34,-1.22) if sg<0 else(.42,1.12)
        lathe([(0,0),(.25,0),(.275,.02),(.275,.075),(.24,.105),(.13,.11),(.095,.14),(.085,.24),(.10,.29),(.085,.325),(0,.335)],mallet,56,(mx,my,HZ-.03),sc=1.12); torus(.27*1.12,.017,c,(mx,my,HZ+.02),n=56,k=8); torus(.095*1.12,.010,wh,(mx,my,HZ+.24),n=40,k=8)
    # puck with trail
    px,py_=.24,-.42; lathe([(0,0),(.15,0),(.165,.015),(.165,.05),(.15,.065),(0,.065)],mat('puck',(1,.62,.16),.2,coat=1,emit=GO,es=.35),48,(px,py_,HZ-.03)); torus(.12,.012,go,(px,py_,HZ+.037),n=48,k=8)
    path=[(px,py_),(.98,.36),(.42,1.0)]; tr=M('trail'); tr.n.remove(tr.b); tc=tr.new('TexCoord'); e=tr.new('Emission'); e.inputs[0].default_value=(*GO,1); tp=tr.new('BsdfTransparent'); mx_=tr.new('MixShader'); at=tr.new('VertexColor',layer_name='Col'); e.inputs[1].default_value=2.2; tr.link(at.outputs[0],mx_.inputs[0]); tr.link(tp.outputs[0],mx_.inputs[1]); tr.link(e.outputs[0],mx_.inputs[2]); tr.link(mx_.outputs[0],tr.out.inputs[0])
    V=[];F=[];C=[]; pts=[Vector((*path[0],0)).lerp(Vector((*path[1],0)),i/20) for i in range(21)]+[Vector((*path[1],0)).lerp(Vector((*path[2],0)),i/14) for i in range(1,15)]
    for i,p in enumerate(pts):
        t=i/(len(pts)-1); d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized(); s=Vector((-d.y,d.x,0))*.135*(1-t)**.8; V+=[(p-s)+Vector((0,0,HZ-.012)),(p+s)+Vector((0,0,HZ-.012))]; C+=[[.42*(1-t)**1.6]*3]*2
        if i: a=2*i; F.append((a-2,a-1,a+1,a))
    fastmesh('trail',np.array([tuple(p) for p in V]),F,tr.m,np.array(C))
RZ=-34; Z0=.02
grp(table,(-.05,-.25,Z0+.22),(0,0,RZ))
# neon arch with a score board behind the table
def arch_():
    pts=lambda r:[(-r,0,0),(-r,0,1.9)]+[(-r+r-r*math.cos(math.pi*i/20) if 0 else -r*math.cos(math.pi*i/20),0,1.9+.95*r/2.35*math.sin(math.pi*i/20)*1.35) for i in range(1,20)]+[(r,0,1.9),(r,0,0)]
    P=pts(2.35); half=len(P)//2; tube(P,.075,dark,smooth=False); tube([(x*1.0,y-.085,z) for x,y,z in P[:half+1]],.024,cy,smooth=False); tube([(x*1.0,y-.085,z) for x,y,z in P[half:]],.024,pk,smooth=False)
    P=pts(2.16); half=len(P)//2; tube([(x,y-.03,z) for x,y,z in P[1:half+1]],.012,cy2,smooth=False); tube([(x,y-.03,z) for x,y,z in P[half:-1]],.010,pk2,smooth=False)
    for s in(-1,1): box(.40,.40,.22,dark,(s*2.35,0,0),bv=.04); torus(.24,.012,cy if s<0 else pk,(s*2.35,0,.22),n=4,sc=1.05).rotation_euler=(0,0,math.pi/4)
grp(arch_,(0,1.42,0))
def board():
    box(1.86,.20,.86,dark,bv=.07,seg=4,base=False); P=rrect(1.76,.76,.08); tube([(x,-.115,z) for x,z in P+[P[0]]],.014,go,smooth=False)
    text('7',cy,.62,.01,.006,BF,loc=(-.52,-.12,-.02),rot=(90,0,0)); text('6',pk,.62,.01,.006,BF,loc=(.52,-.12,-.02),rot=(90,0,0))
    for z in(-.12,.12): sph(.045,go,(0,-.12,z),(1,.4,1),14)
    for s in(-1,1): tube([(s*.6,0,.42),(s*.6,0,.80)],.018,chrome,smooth=False)
grp(board,(0,1.36,2.38),(8,0,0),1.0)
# crystals cyan left, pink right
cluster((-2.45,.35,.0),ice,7,(.35,1.05),(.08,.16),.30,24,3); cluster((2.45,.35,.0),icep,7,(.35,1.05),(.08,.16),.30,24,5); cluster((-1.55,-2.05,-.02),ice,5,(.18,.46),(.05,.09),.18,28,7); cluster((2.35,-1.20,-.02),icep,5,(.18,.50),(.05,.09),.18,28,9); cluster((-1.45,2.15,.0),ice,5,(.3,.75),(.06,.12),.22,20,11); cluster((1.45,2.15,.0),icep,5,(.3,.75),(.06,.12),.22,20,13)
plight((-2.4,-.1,.7),CY,16,.2); plight((2.4,-.1,.7),PK,16,.2)
# snowy pines
def pine(x,y,s,seed):
    z=h(x,y); tube([(x,y,z),(x,y,z+1.15*s)],.05*s,tex('jolcham_oak_bark_01',2)); r=random.Random(seed); g=mat('pn',(.02,.10,.12),.8) if 'pn' not in bpy.data.materials else bpy.data.materials['pn']
    for k in range(5):
        zz=z+(.22+.21*k)*s; R=(.42-.075*k)*s; n=30; v=[(x,y,zz+.36*s)]; f=[]; vs=[(x,y,zz+.365*s)]
        for i in range(n): a=2*math.pi*i/n; q=R*(1+.16*math.sin(a*7+k)+.07*math.sin(a*13)); v.append((x+q*math.cos(a),y+q*math.sin(a),zz-.05*s*math.sin(a*7+k)))
        f=[(0,1+i,1+(i+1)%n) for i in range(n)]; mesh('pine',v,f,g); m2=[(x+(p[0]-x)*.80,y+(p[1]-y)*.80,zz+.36*s*.2+.03*s+(p[2]-zz)*.5) for p in v[1:]]; o=mesh('psn',[(x,y,zz+.41*s)]+m2,f,snow.m); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03*s
pine(-2.25,1.35,1.15,1); pine(-1.85,1.85,.85,2); pine(2.28,1.30,1.05,3); pine(1.95,1.80,.8,4); pine(-2.62,-.35,.62,5); pine(2.66,-.40,.58,6)
# snow drifts, footprints of light, snowmen? -> two little snowmen cheering
def snowman(c,m):
    def f():
        sph(.20,snow.m,(0,0,.16),n=24); sph(.14,snow.m,(0,0,.42),n=24); torus(.115,.035,m,(0,0,.325),n=30,k=8); box(.05,.03,.17,m,(.08,-.11,.16),(0,14,0),bv=.01)
        for s in(-1,1): sph(.016,mat('eye',(.01,.01,.02),.2) if 'eye' not in bpy.data.materials else bpy.data.materials['eye'],(s*.05,-.127,.46),n=10); tube([(s*.17,0,.24),(s*.30,-.02,.40)],.013,bpy.data.materials['Lantern_01'] if 0 else dk2,smooth=False); sph(.03,m,(s*.06*0+s*.135,0,.44),(.6,1,1),12)
        lathe([(0,0),(.018,0),(0,.09)],mat('car',(1,.28,.03),.5) if 'car' not in bpy.data.materials else bpy.data.materials['car'],10,(0,-.13,.42),(90,0,0)); tube([(-.135,0,.44),(-.10,0,.56),(0,0,.60),(.10,0,.56),(.135,0,.44)],.012,m)
    return f
grp(snowman(CY,mat('scb',lin('#2a8cff'),.7,sheen=.5)),(1.02,-2.02,h(1.02,-2.02)),(0,0,14),1.12); grp(snowman(PK,mat('scp',lin('#ff3f92'),.7,sheen=.5)),(1.56,-1.86,h(1.56,-1.86)),(0,0,-22),1.0)
for i in range(16): a=rng.uniform(0,6.28); r=rim(a)*rng.uniform(.72,.92); sph(rng.uniform(.14,.30),snow.m,(r*math.cos(a),r*math.sin(a),h(r*math.cos(a),r*math.sin(a))-.05),(1.5,1.1,.42),20)
rng2=random.Random(5)
for i in range(110): sph(rng2.uniform(.008,.020),snow.m if i%3 else wh,(rng2.uniform(-2.7,2.7),rng2.uniform(-1.8,1.6),rng2.uniform(1.3,3.5)),n=8)
sparkles(26,((-1.5,1.5),(-1.6,.5),(1.0,2.4)),[go,cy,pk],(.008,.02),3)
finish('hockey',q,dict(span=7.4,tx=-1.25,ty=-.3,tz=1.30,elev=21),nogloss=('gold','topf','key'),tz=.52,span=8.0,fill=.80,cy=.60,pk=.55,go=.10,world=.36,wcol='#5f86e0',elev=29)
