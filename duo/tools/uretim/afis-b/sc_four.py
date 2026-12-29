from kitb import *
q=sys.argv[1]; sc=reset(); rng=random.Random(8)
gr=tex('forrest_ground_01',.5,tint=(.5,.55,.55)); rock=tex('rock_face_03',.42,sat=.4,val=1.1,tint=(.80,.86,1.08),bump=1)
h,rim=island(3.0,2.65,seed=44,top=gr,rock=rock,flat=.03,irregular=.09)
cy,pk,go=glow('cy',CY,4.5),glow('pk',COR,4.5),glow('go',GO,4.0); warm=glow('warm',(1,.62,.28),9)
gold=mat('gold',(1.0,.62,.20),.18,metal=1,coat=.4); mar=tex('marble_01',.45,val=1.0,sat=.6,tint=(.80,.86,1.05),bump=.15,rough=.22); mar2=tex('monastery_stone_floor',.55,val=.9,sat=.3,tint=(.75,.82,1.05),bump=.6)
# stone plinth
YP=.25
poly([(x*2.36,y*1.62+YP-.05) for x,y in ngon(8,1.0,math.pi/8)],-.06,.16,mar2,.05); poly([(x*2.22,y*1.35+YP-.05) for x,y in ngon(8,1.0,math.pi/8)],.15,.36,mar,.05); Z=.36
P8=[(x*2.24,y*1.37+YP-.05,.165) for x,y in ngon(8,1.0,math.pi/8)]; tube(P8,.020,go,cyclic=True,smooth=False)
# glass board 7x6
c=.462; NX,NZ=7,6; W,H=NX*c,NZ*c; x0=-W/2; z0=Z+.28; r=c*.405; D=.30
gl=M('bglass'); gl.set(col=(.36,.56,1.0),rough=.05,trans=.88,ior=1.30,coat=.6,coatr=.03); lw=gl.new('LayerWeight'); lw.inputs[0].default_value=.40; cr=gl.new('ValToRGB'); cr.color_ramp.elements[0].color=(.010,.035,.18,1); cr.color_ramp.elements[1].color=(.16,.42,1.0,1); gl.link(lw.outputs['Facing'],cr.inputs[0]); gl.set(emit=cr.outputs[0],es=.60); gl=gl.m
def plate(y,flip):
    V=[];F=[];K=32
    for i in range(NX):
        for j in range(NZ):
            cx,cz=x0+(i+.5)*c,z0+(j+.5)*c; b=len(V)
            for k in range(K):
                a=2*math.pi*k/K; ca,sa=math.cos(a),math.sin(a); m=max(abs(ca),abs(sa)); V.append((cx+r*ca,y,cz+r*sa)); V.append((cx+c/2*ca/m,y,cz+c/2*sa/m))
            # snap outer ring to the exact corners
            for k in range(K): f=(b+2*k,b+2*k+1,b+2*((k+1)%K)+1,b+2*((k+1)%K)); F.append(f if flip else f[::-1])
    return V,F
def board():
    V1,F1=plate(-D/2,False); V2,F2=plate(D/2,True); n=len(V1); V=V1+V2; F=F1+[tuple(i+n for i in f) for f in F2]; K=32
    for cell in range(NX*NZ):
        b=cell*2*K
        for k in range(K): a0=b+2*k; a1=b+2*((k+1)%K); F.append((a0,a1,a1+n,a0+n))
    o=mesh('board',V,F,gl,False); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4)
    be=[e for e in bm.edges if e.is_boundary]; bmesh.ops.bridge_loops(bm,edges=be); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
board()
rg=glow('ring',(.22,.50,1.0),1.5)
for i in range(NX):
    for j in range(NZ): torus(r+.012,.010,rg,(x0+(i+.5)*c,-D/2-.004,z0+(j+.5)*c),(90,0,0),44,6)
# frame
fr=mat('frame',(.05,.10,.34),.16,metal=.6,coat=1,coatr=.05); fw=.13
for s in(-1,1):
    box(fw,D+.12,H+.42,fr,(s*(W/2+fw/2),0,z0-.22),bv=.04); lathe([(0,0),(.09,0),(.10,.05),(.05,.10),(.04,.13),(0,.13)],gold,30,(s*(W/2+fw/2),0,z0+H+.20)); sph(.095,glass('fb%d'%s,CY if s<0 else COR,.9,core=(.0,.10,.4) if s<0 else (.45,.05,.02)),(s*(W/2+fw/2),0,z0+H+.41),n=28)
    box(.34,1.05,.14,fr,(s*(W/2+fw/2),0,Z),bv=.05); box(.26,.78,.12,fr,(s*(W/2+fw/2),0,Z+.13),bv=.05)
    for y in(-1,1): tube([(s*(W/2+fw/2+.0),y*(D/2+.065),z0-.10),(s*(W/2+fw/2),y*(D/2+.065),z0+H+.12)],.013,cy if s<0 else pk,smooth=False)
box(W,D+.08,.12,fr,(0,0,z0-.125),bv=.03); fr2=mat('frame2',(.05,.10,.34),.42,metal=.3); box(W,D+.05,.055,fr2,(0,0,z0+H-.005),bv=.018); [box(c*.80,.13,.02,mat('slot',(.004,.008,.03),.6) if 'slot' not in bpy.data.materials else bpy.data.materials['slot'],(x0+(i+.5)*c,0,z0+H+.036),bv=.008) for i in range(NX)]
tube([(-W/2,-D/2-.05,z0-.065),(W/2,-D/2-.05,z0-.065)],.012,go,smooth=False)
# stones
def disc_mat(n,c,core): 
    m=M(n); m.set(col=c,rough=.10,coat=1,coatr=.03,trans=.25,ior=1.4); lw=m.new('LayerWeight'); lw.inputs[0].default_value=.45; cr=m.new('ValToRGB'); cr.color_ramp.elements[0].color=(*c,1); cr.color_ramp.elements[1].color=(*core,1); m.link(lw.outputs['Facing'],cr.inputs[0]); m.set(emit=cr.outputs[0],es=.20); return m.m
mc=disc_mat('sc',(.01,.40,.95),(.30,.85,1.0)); mr=disc_mat('sr',(1.0,.17,.075),(1.0,.55,.30))
em={mc:mat('ec',(.65,.95,1),.2,emit=(.35,.85,1),es=.35),mr:mat('er',(1,.88,.76),.2,emit=(1,.60,.35),es=.32)}
R_=r*.985
def stone(loc,m,rot=(90,0,0),s=1,gold_=False):
    with grp(loc,rot,s) as g:
        lathe([(0,-.085),(R_*.90,-.085),(R_,-.055),(R_,.055),(R_*.90,.085),(R_*.76,.085),(R_*.70,.055),(0,.055)],m,48)
        if m is mc: poly(star_pts(R_*.50,.5),.05,.085,em[m],.012,2)
        else: heart(R_*.46,.035,em[m],(0,0,.055),(0,0,0))
    return g.e
G=["rr.c.cr","rrccrrc".replace('x','.'),".crrcr.","..cr.c.","...c...","......."]
torus(.42,.012,go,(0,-1.02,Z+.004),n=60); heart(.24,.03,go,(0,-1.04,Z+.01),(0,0,0))
G=[ "crrcrcr",
    "rcrrcrc",
    "crcrcc.",
    ".rrcr..",
    "...r...",
    "......."]
# winning diagonal for coral: (0,?)... explicit
win=[(1,1),(2,2),(3,3),(4,4)]
grid={(i,j):G[j][i] for j in range(NZ) for i in range(NX) if G[j][i]!='.'}
for i,j in win: grid[(i,j)]='c'
grid[(4,3)]='r'; grid[(4,2)]='c'; grid[(3,2)]='r'; grid[(2,3)]='r'
cell=lambda i,j,y=0:Vector((x0+(i+.5)*c,y,z0+(j+.5)*c))
for (i,j),k in grid.items(): stone(cell(i,j),mc if k=='c' else mr)
for i,j in win: torus(r+.02,.030,go,cell(i,j,-D/2-.02),(90,0,0),48,10); plight(cell(i,j,-.55),GO,.45,.1)
tube([cell(1,1,-D/2-.05)+Vector((-.0,0,-.0)),cell(4,4,-D/2-.05)],.016,go,smooth=False)
# the falling stone with its light trail
fp=cell(5,NZ,0)+Vector((0,0,.34)); stone(fp,mr,(90,14,0)); 
for dx,L_,w in((-.13,.62,.012),(0,.90,.018),(.13,.55,.012)): strand(lambda t,dx=dx,L_=L_:(fp+Vector((dx,0,.22+L_*.5*t)),np.array(COR)*(1-t)**1.5+np.array(GO)*.2*(1-t),1-.8*t),w,3.2,24)
plight(fp+Vector((0,-.6,.1)),COR,4,.15)
# loose stones, piles left (cyan) and right (coral)
for s,m in((-1,mc),(1,mr)):
    for k in range(5): stone((s*1.62+rng.uniform(-.02,.02),-1.62+rng.uniform(-.02,.02),.10+k*.172),m,(0,0,rng.uniform(0,360)))
    for k in range(3): stone((s*2.12,-1.18,.10+k*.172),m,(0,0,rng.uniform(0,360)))
    stone((s*1.10,-1.90,.30),m,(66,0,-s*24)); stone((s*2.28,-.62,.09),m,(4,3,40))
    plight((s*1.7,-2.0,1.1),CY if s<0 else COR,3,.2); plight((s*1.2,-.9,Z+1.8),(.85,.9,1),4,.3)
R0=lambda x,y:abs(x)/2.5+abs(y-YP)/1.7>1.12 or abs(y-YP)>1.62 or abs(x)>2.42
clear=lambda x,y:min(math.hypot(abs(x)-1.62,y+1.62),math.hypot(abs(x)-2.12,y+1.18),math.hypot(abs(x)-1.1,y+1.9))>.26
grass(h,rim,n=22000,H=.14,seed=4,cols=('#16463f','#2f8a68','#9adf90'),mask=lambda x,y:(1 if clear(x,y) else .15) if R0(x,y) else 0)
flowers(h,rim,300,['#ffffff','#8fdcff','#ffb08a','#ffd98a'],3,mask=lambda x,y:R0(x,y) and clear(x,y),qr=(.5,.97),clumps=20); scatter(['fern_02'],h,rim,8,(.22,.36),seed=5,mask=R0,qr=(.8,.97)); scatter(['rock_moss_set_01','rock_moss_set_02'],h,rim,9,(.12,.3),seed=7,mask=lambda x,y:R0(x,y) and clear(x,y),qr=(.8,.97))
for x,y,s,sd in((-2.25,1.45,1.35,3),(2.30,1.35,1.2,8)): tree((x,y,h(x,y)),s,sd,.05,cols=('#123848','#27857a','#8fe0b0'),n=5000,leaf=.06,blobs=7)
for x,y in((-.55,-2.15),(.62,-2.05)): put('Lantern_01',(x,y,h(x,y)),rng.uniform(0,90),size=.40); sph(.045,warm,(x,y,h(x,y)+.17),n=12); plight((x,y-.1,h(x,y)+.25),(1,.55,.22),5,.05)
sparkles(46,((-2.3,2.3),(-.9,.3),(1.0,4.2)),[cy,pk,go],(.008,.022),3)
BAN['four']=dict(span=12.0,tz=1.62,x=.665,elev=15,az=-13)
rig(tz=.66,span=8.1,fill=.85,cy=.85,pk=.75,go=.35,world=.36,wcol='#5a72d0'); render('four',q)
