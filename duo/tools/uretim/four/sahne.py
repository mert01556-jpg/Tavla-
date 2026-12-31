import sys; sys.dont_write_bytecode=True
S_='/tmp/duo-uretim'; sys.path.insert(0,S_+'/artB/src'); sys.path.insert(0,S_+'/art/src')
from kitb import *
import time
tema,q=sys.argv[1],sys.argv[2]; OUT=S_+'/four/out'; sc=reset(); rng=random.Random(5)
D=15.6; EL=math.radians(8); TZ=3.5
c=bpy.data.cameras.new('cam'); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=18/(4.6/D); c.shift_y=-1.5/9.2; c.clip_end=400
cam=link(bpy.data.objects.new('cam',c)); cam.location=(0,-D*math.cos(EL),TZ+D*math.sin(EL)); cam.rotation_euler=(math.radians(90)-EL,0,0); sc.camera=cam
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
def world(col,st): bg.inputs[0].default_value=(*lin(col),1); bg.inputs[1].default_value=st
def area(loc,size,col,e,tgt=(0,-2,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.color=col; l.energy=e; o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=loc[1]>0 or abs(loc[0])>5; return o
cy,pk,go=glow('cy',CY,3.4),glow('pk',(1.0,.2,.5),3.4),glow('go',GO,3.2); warm=glow('warm',(1,.62,.28),9)
# ground: gentle rise to the back
def hz(x,y):
    if tema=='aksam' and y>4.5: return .10*mn.noise(Vector((x*.5,y*.5,3)))-.03+ .055*(2.9)**1.5 - .16*(y-4.5)**1.75 + .10*max(0,abs(x)-4.5)**1.2
    return .10*mn.noise(Vector((x*.5,y*.5,3)))+ (0 if y<1.6 else .055*(y-1.6)**1.5) + .22*max(0,abs(x)-4.5)**1.2*(1 if y>-1 else .5)-.03
def ground(mt):
    X=np.concatenate([np.linspace(-26,-7,24,endpoint=False),np.linspace(-7,7,90,endpoint=False),np.linspace(7,26,24)]); Y=np.concatenate([np.linspace(-13,4,120,endpoint=False),np.linspace(4,34,60)]); V=[(x,y,hz(x,y)) for y in Y for x in X]; n=len(X); F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(len(Y)-1) for i in range(n-1)]; return fastmesh('yer',V,F,mt)
PX,PY,PC=3.15,4.9,-4.1   # plaza half sizes and centre
def inplaza(x,y,k=1.0): return max(abs(x)/(PX*k),abs(y-PC)/(PY*k),(abs(x)/PX+abs(y-PC)/PY)/1.52/k)<1
def octa(k): 
    a,b=PX*k,PY*k; t=.48; return [(-a,-b*t),(-a*t,-b),(a*t,-b),(a,-b*t),(a,b*t),(a*t,b),(-a*t,b),(-a,b*t)]
def plaza(outer,inner,line):
    P=lambda k:[(x,y+PC) for x,y in octa(k)]
    poly(P(1.0),-.2,.07,outer,.05); poly(P(.90),.0,.11,inner,.03)
    tube([(x,y,.118) for x,y in P(.935)],.022,line,cyclic=True,smooth=False)
    # heart ring in front of the board
    Y0=-5.9; torus(1.12,.022,line,(0,Y0,.118),n=90,k=8); torus(1.24,.008,line,(0,Y0,.116),n=90,k=6); heart(.40,.03,go,(0,Y0-.04,.125),(0,0,0))
    for s,m in((-1,cy),(1,pk)): torus(.56,.018,m,(s*1.98,-6.0,.118),n=60,k=8)
    box(8.6,2.0,.34,outer,(0,.1,-.05),bv=.06); 
# invisible board: only light and shadow
def hayalet(col,e=120):
    m=mat('hay',(.02,.05,.2),.4); o=box(7.9,.6,7.0,m,(0,0,.3)); o.visible_camera=False
    for s,cc in((-1,CY),(1,(1.0,.22,.52))): plight((s*2.6,-1.0,1.3),cc,e*.5,.5).visible_glossy=False
    a=area((0,-.7,3.0),5,col,e*.9,(0,-5,0)); a.visible_glossy=False
R1=lambda s:1e9
class Rim: pass
def cim(n,H,cols,mask,region,seed): return grass(hz,lambda a:1e6,n=n,H=H,seed=seed,cols=cols,mask=mask,region=region,W=.020,clump=.45)
yan=lambda r:(float(r.choice([-1,1])*r.uniform(1.9,6.2)),float(r.uniform(-9.2,4.5)))
def cicek(n,cols,seed,clumps,size=(.05,.085),hh=(.16,.34)):
    # flowers() samples polar around the origin: use a rim of 7.5 and mask to the sides
    return flowers(hz,lambda a:7.6,n,cols,seed,mask=lambda x,y:(not inplaza(x,y,1.05)) and y<1.0 and abs(x)<4.6 and y>-8.6 and not(abs(x)<4.4 and y>-.95),qr=(.2,1.0),clumps=clumps,size=size,hh=hh)
def fener(x,y,s=.95,e=26): put('Lantern_01',(x,y,hz(x,y)+(.1 if inplaza(x,y) else 0)),rng.uniform(0,90),size=s); sph(.07*s,warm,(x,y,hz(x,y)+.42*s),n=12); plight((x,y-.12,hz(x,y)+.6*s),(1,.55,.22),e,.08)
if tema=='bahce':
    ground(tex('forrest_ground_01',.35,val=.75,tint=(.42,.60,.62)))
    plaza(tex('monastery_stone_floor',.30,val=.95,sat=.35,tint=(.62,.72,1.05),bump=.7),tex('marble_01',.28,val=.95,sat=.5,tint=(.60,.70,1.0),bump=.12,rough=.20),go); hayalet((.35,.5,1.0))
    m=lambda x,y:0 if inplaza(x,y,1.02) or (abs(x)<4.45 and -.95<y<1.2) else 1
    cim(42000,.30,('#0f3a3c','#1f7a66','#7fd49a'),m,yan,4)
    cicek(420,['#ffffff','#8fdcff','#ff9ec8','#ffd98a'],3,24)
    scatter(['fern_02'],hz,lambda a:7.0,12,(.4,.7),seed=5,mask=lambda x,y:m(x,y) and abs(x)>3.2 and y<1.2 and abs(x)<5.4,qr=(.4,1)); scatter(['rock_moss_set_01','rock_moss_set_02'],hz,lambda a:7.0,9,(.25,.6),seed=7,mask=lambda x,y:m(x,y) and abs(x)>3.1 and y<.6 and abs(x)<5,qr=(.4,1))
    arka=lambda r:(float(r.uniform(-6.5,6.5)),float(r.uniform(1.3,10)))
    grass(hz,lambda a:1e6,n=30000,H=.42,seed=14,cols=('#0f3a44','#1f7f78','#8fe0b8'),region=arka,W=.03,clump=.5)
    flowers(hz,lambda a:9.5,260,['#9fe4ff','#ffb0d8','#ffe0a0','#c9b0ff'],13,mask=lambda x,y:y>1.8 and abs(x)<6,qr=(.1,1.0),clumps=20,size=(.10,.16),hh=(.4,.8),name='arkacicek')
    foliage([(x+rng.uniform(-.3,.3),y,hz(x,y)+.45,1.0,.8,rng.uniform(.6,1.0)) for x,y in [(-6.6+i*.95,11+1.2*math.sin(i*1.9)) for i in range(15)]],22000,.17,('#0c2838','#1f6a72','#7fd8c0'),41,name='cit')
    for i in range(16): x,y=rng.uniform(-5,5),rng.uniform(2,9.5); sph(rng.uniform(.04,.08),[cy,pk,warm][i%3],(x,y,hz(x,y)+rng.uniform(.5,3.4)),n=10)
    for x,y in((-2.6,4.2),(2.4,5.6),(.2,8.4)): put('Lantern_01',(x,y,hz(x,y)),20,size=1.1); sph(.1,warm,(x,y,hz(x,y)+.46),n=12); plight((x,y-.2,hz(x,y)+.9),(1,.58,.26),70,.1)
    for x,y,s,sd in((-5.2,3.6,8.6,3),(5.4,4.2,9.2,8),(-2.6,9.5,8.0,12),(3.0,11,8.4,15),(-8.8,8,9.5,21),(9.2,9,9.5,25),(0.2,15,9.0,31)): tree((x,y,hz(x,y)-.1),s,sd,.24,cols=('#0c2c40','#1d6a74','#7fdcc0') if sd%2 else ('#1a2450','#3d4f9c','#b9a6f0'),n=15000,leaf=.17,blobs=10)
    for x,y in((-3.35,-2.4),(3.35,-2.3),(-2.45,-7.6),(2.5,-7.7)): fener(x,y,.8 if y<-5 else 1.0)
    wire=mat('tel',(.02,.02,.05),.5); bulbs([(-6.5,3.0,9.6),(-1.9,3.2,8.7),(2.1,3.2,8.75),(6.5,3.0,9.7)],glow('amp',(1,.66,.30),7),wire,.07,.55,.62)
    world('#5a72d0',.30); area((-9,-6,7),5,(.20,.62,1.0),1500); area((9,-6,7),5,(1.0,.28,.58),1100); area((3,16,12),6,(.55,.60,1.0),4200,(0,0,2)); area((0,-13,12),7,(.80,.86,1.0),950,(0,-3,0))
elif tema=='kutup':
    kar=M('kar'); kar.set(col=(.24,.34,.60),rough=.62,sss=.25,ssss=.12); n=kar.new('TexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=9; b=kar.new('Bump'); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.05; kar.link(n.outputs[0],b.inputs['Height']); kar.link(b.outputs[0],kar.b.inputs['Normal']); ground(kar.m)
    buz=M('buz'); buz.set(col=(.16,.42,.74),rough=.10,coat=.7,coatr=.04,spec=.7); v=buz.new('TexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=1.3; r=buz.new('ValToRGB'); r.color_ramp.elements[0].color=(.17,.42,.66,1); r.color_ramp.elements[1].color=(.05,.17,.38,1); r.color_ramp.elements[1].position=.035; tc=buz.new('TexCoord'); buz.link(tc.outputs['Object'],v.inputs[0]); buz.link(v.outputs[0],r.inputs[0]); buz.set(col=r.outputs[0])
    plaza(tex('monastery_stone_floor',.30,val=1.25,sat=.2,tint=(.62,.82,1.15),bump=.6),buz.m,cy); hayalet((.4,.75,1.0))
    ic=glass('ic',(.45,.80,1.0),.35,.06,core=(.03,.16,.42)); ic2=glass('ic2',(.70,.62,1.0),.35,.06,core=(.12,.08,.42))
    for i,(x,y,h_) in enumerate(((-3.9,-1.9,1.5),(3.95,-1.8,1.7),(-3.0,-6.4,.75),(3.0,-6.6,.8),(-5.6,2.6,3.2),(5.8,3.0,3.6),(-4.0,7.5,3.6),(4.3,8.5,4.2))): cluster((x,y,hz(x,y)),ic if i%2==0 else ic2,7,(h_*.45,h_),(h_*.09,h_*.18),h_*.34,26,seed=i+2)
    scatter(['rock_moss_set_01','rock_moss_set_02'],hz,lambda a:7.0,10,(.3,.7),seed=7,mask=lambda x,y:not inplaza(x,y,1.1) and abs(x)>3.3 and y<.6,qr=(.4,1)); tone('rock_moss_set_01',1.6,.1,(.8,.9,1.1)); tone('rock_moss_set_02',1.6,.1,(.8,.9,1.1))
    bark=tex('jolcham_oak_bark_01',1.6,val=.6,bump=.9)
    def cam_(x,y,H,sd):
        r=random.Random(sd); z=hz(x,y)-.1; tube([(x,y,z),(x,y,z+H*.97)],H*.022,bark,radii=[1.3,.2]); bl=[]; bk=[]
        for k in range(15):
            t=k/14; R=H*.25*(1-t)**.9+.05; zz=z+H*(.14+.84*t); nn=max(3,int(10*(1-t))+3)
            for i in range(nn): a=2*math.pi*i/nn+k*.7; bl.append((x+math.cos(a)*R*.62,y+math.sin(a)*R*.62,zz-R*.22,R*.50,R*.50,H*.034)); bk.append((x+math.cos(a)*R*.60,y+math.sin(a)*R*.60,zz-R*.20+H*.026,R*.42,R*.42,H*.014))
        foliage(bl,13000,.13,('#0a2438','#1c5068','#4f9aa8'),sd,name='igne'); foliage(bk,8000,.12,('#6a86c0','#b9d2f4','#ffffff'),sd+90,name='karli')
    for x,y,H,sd in((-5.0,4.0,8.4,3),(5.2,4.6,9.0,8),(-2.6,9.0,8.0,12),(2.9,10,8.8,15),(-8.0,8,10,21),(8.4,9,10,25),(.3,14,9,31)): cam_(x,y,H,sd)
    for x,y in((-3.4,-3.4),(3.4,-3.3),(-2.35,-7.9),(2.4,-8.0)): fener(x,y,.8 if y<-5 else 1.0,30)
    world('#5a80d8',.30); area((-9,-6,7),5,(.20,.72,1.0),1500); area((9,-6,7),5,(.85,.35,.95),1100); area((0,16,12),7,(.30,1.0,.80),2600,(0,0,2)); area((0,-13,12),7,(.80,.90,1.0),560,(0,-3,0))
else: # aksam
    tas=tex('mossy_stone_wall',.30,val=.8); ground(tex('forrest_ground_01',.35,val=.85,tint=(.75,.55,.62)))
    plaza(tex('monastery_stone_floor',.30,val=1.05,sat=.5,tint=(1.05,.78,.80),bump=.7),tex('marble_01',.28,val=.95,sat=.6,tint=(.98,.72,.78),bump=.12,rough=.2),go); hayalet((.9,.45,.8))
    m=lambda x,y:0 if inplaza(x,y,1.02) or (abs(x)<4.45 and -.95<y<1.2) else 1
    cim(36000,.30,('#2a2a3c','#6a5a5c','#e0b070'),m,yan,4)
    cicek(520,['#ff6fa8','#ffb0d0','#c48bff','#ffd98a'],3,28)
    scatter(['fern_02'],hz,lambda a:7.0,8,(.4,.7),seed=5,mask=lambda x,y:m(x,y) and abs(x)>3.2 and y<1.2 and abs(x)<5.4,qr=(.4,1)); tone('fern_02',.9,.8,(1.0,.75,.7))
    mar=tex('marble_01',.5,val=1.0,sat=.5,tint=(1.0,.80,.82),bump=.15,rough=.3)
    def sutun(x,y,H): lathe([(0,0),(.52,0),(.52,.16),(.44,.22),(.40,.34),(.34,.40),(.30,H-.5),(.36,H-.44),(.40,H-.32),(.50,H-.24),(.50,H),(0,H)],mar,40,(x,y,hz(x,y)),bv=.02)
    for x,y,H in((-4.75,1.9,8.2),(4.75,1.9,8.2)): sutun(x,y,H)
    box(11.6,.8,.55,mar,(0,1.9,8.3),bv=.06); box(12.2,1.0,.25,mar,(0,1.9,8.85),bv=.05)
    # bougainvillea over the lintel
    r=np.random.default_rng(4); bl=[]
    for s in(-1,1):
        for i in range(26): t=r.random(); bl.append((s*(4.9-2.6*t**1.5+r.normal()*.25),1.55+r.normal()*.25,8.75+r.normal()*.22-.9*max(0,r.random()-.5)*(1-t),.42,.34,.32))
        for i in range(16): t=i/15; bl.append((s*(4.75+math.sin(t*9)*.28),1.55,8.4-5.6*t,.30*(1-.5*t),.28,.34*(1-.4*t)))
    foliage(bl,26000,.13,('#5a1c50','#e0488c','#ffb0d0'),9,name='begonvil'); foliage(bl,9000,.12,('#1d3038','#3f6a50','#9ac07a'),19,name='yaprak')
    def servi(x,y,H,sd): foliage([(x,y,hz(x,y)+H*(.12+.80*k/7),H*.10*math.sin(math.pi*(.18+.75*k/8)),H*.10*math.sin(math.pi*(.18+.75*k/8)),H*.12) for k in range(8)],12000,.14,('#14202e','#2e4a4c','#a08a70'),sd)
    for x,y,H,sd in((-6.4,4.0,8.5,3),(6.5,4.2,9,8)): servi(x,y,H,sd)
    for x,y in((-3.35,-2.4),(3.35,-2.3),(-2.45,-7.6),(2.5,-7.7),(-2.2,3.6),(2.1,3.7)): fener(x,y,.8 if y<-5 else 1.0)
    cim(16000,.36,('#3a2c40','#8a6460','#f0b878'),lambda x,y:1,lambda r:(float(r.uniform(-6,6)),float(r.uniform(1.3,5.4))),24)
    world('#a8688c',.32); area((-9,-6,7),5,(.45,.60,1.0),1000); area((9,-6,7),5,(1.0,.38,.50),1100); area((2,20,7),8,(1.0,.52,.25),5200,(0,0,3)); area((0,-13,12),7,(1.0,.84,.88),850,(0,-3,0))
c.dof.use_dof=True; c.dof.focus_distance=11.5; c.dof.aperture_fstop=.55
res,sp={'l':(300,12),'m':(480,20),'h':(720,34)}[q]; sc.render.resolution_x=res; sc.render.resolution_y=round(res*20/9.2); sc.cycles.samples=sp; sc.cycles.adaptive_threshold=.03; sc.render.filepath=f'{OUT}/{tema}_{q}.exr'; t=time.time(); bpy.ops.render.render(write_still=True); tonpy(sc.render.filepath); print('RENDER',tema,q,round(time.time()-t,1),'s',flush=True)
