from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(7)
bpy.context.scene.cycles.samples
cy,pk,go,vi=glow('cy',CY,4),glow('pk',PK,4),glow('go',GO,5),glow('vi',(.45,.12,1.0),6)
topL=tex('forrest_ground_01',.5,tint=(.6,.75,.45)); rkL=tex('rock_face_03',.45,sat=.8,val=1.55,tint=(1,.95,.86),bump=1,moss=lin('#5f9a3c'),mossamt=.35)
topD=tex('dark_rock',.6,val=.62,sat=.4,tint=(.7,.6,1.0),bump=.9); rkD=tex('rock_face_03',.45,sat=.3,val=.55,tint=(.70,.58,1.0),bump=1)
stL=tex('rock_boulder_cracked',.7,ao=False,val=1.75,sat=.45,tint=(1,.95,.84),bump=.7,moss=lin('#5f9a3c'),mossamt=.12); stD=tex('stone_block_wall',.8,val=.5,sat=.3,tint=(.72,.62,1.0),bump=.8)
def off(e0,dx,dy,dz,b4,rz=0):
    r=bpy.data.objects.new('grp',None); link(r)
    for o in set(bpy.data.objects)-b4-{r}:
        if o.parent is None: o.parent=r
    r.location=(dx,dy,dz); r.rotation_euler=(0,0,math.radians(rz)); return r
# LIGHT isle
b4=set(bpy.data.objects); h,rim=island(1.74,2.6,seed=21,top=topL,rock=rkL,ry=1.18,irregular=.13,boulders=7)
grass(h,rim,ry=1.18,n=22000,H=.13,seed=3,cols=('#2a7a35','#63b944','#c4dd78'),mask=lambda x,y:0 if (abs(y+.15+.25*math.sin(x*2))<.20 and x>-.6) else 1)
tree((-.75,.95,h(-.75,.95)),2.65,5,.12,cols=('#2a7436','#66ba46','#cde37c'),n=17000,leaf=.075,blobs=9)
scatter(['flower_empodium','periwinkle_plant','flower_gazania'],h,rim,22,(.17,.3),ry=1.18,seed=4,qr=(.2,.93)); flowers(h,rim,170,['#ffffff','#ff9ac8','#ffd95a','#8fd8ff'],3,ry=1.18,clumps=11); scatter(['fern_02'],h,rim,7,(.2,.32),ry=1.18,seed=6,qr=(.6,.95)); scatter(['rock_moss_set_01'],h,rim,5,(.12,.3),ry=1.18,seed=9,qr=(.6,.93))
arch((.35,1.15,h(.35,1.15)),(0,0,-6),stL,.60,1.35,.32,.22,None,cy,seed=2,broken=True)
for x,y,H_ in((-1.25,-.35,.85),(-1.0,-1.05,.5)): 
    z=h(x,y); box(.36,.36,.10,stL,(x,y,z),(0,0,8),bv=.03); cyl(.125,H_,stL,(x,y,z+.1),n=20); box(.34,.34,.08,stL,(x,y,z+.1+H_),(0,0,12),bv=.03)
for i in range(6): x=-.35+i*.36; y=-.15-.25*math.sin(x*2); cyl(.17,.05,stL,(x,y,h(x,y)-.01),(0,0,i*40),n=7)
cyl(.27,.10,stL,(.98,-.42,h(.98,-.42)),n=8); torus(.20,.018,cy,(.98,-.42,h(.98,-.42)+.105)); 
off(0,-1.98,-.05,.12,b4)
# SHADOW isle
b4=set(bpy.data.objects); h2,rim2=island(1.72,2.6,seed=33,top=topD,rock=rkD,ry=1.18,irregular=.15,boulders=7)
grass(h2,rim2,ry=1.18,n=9000,H=.12,seed=5,cols=('#1c1440','#40297a','#a05cd8'),mask=lambda x,y:1 if mn.noise(Vector((x*1.5,y*1.5,1)))>-.02 and not (abs(y+.1)<.2 and x<.5) else 0)
flowers(h2,rim2,80,['#ff7ad8','#a070ff'],4,ry=1.18,clumps=7,centre='#ffffff'); bkD=tex('jolcham_oak_bark_01',1.6,val=.42,sat=.2,tint=(.75,.6,1),bump=.9); tree((1.0,.35,h2(1.0,.35)),2.2,8,.10,bark=bkD,blobs=8,dead=True)
pm=portal_mat('pm',(.10,.0,.35),(1.0,.35,.85),1.9); arch((-.08,.98,h2(-.08,.98)),(0,0,4),stD,.86,1.75,.36,.26,pm,vi,seed=4); 
gp,gv=glass('gp',PK,.5,core=(.3,.02,.25)),glass('gv',(.42,.16,1.0),.55,core=(.10,.02,.4))
for x,y,m,n,s in((-.95,1.25,gv,7,1),(.85,1.25,gp,6,.9),(1.2,-.55,gp,7,.95),(-.35,-1.25,gv,6,.8),(.6,-1.35,gp,5,.6),(-1.15,.45,gv,5,.6)): cluster((x,y,h2(x,y)),m,n,(.25*s,.85*s),(.05*s,.13*s),.2*s,seed=int(x*9+y*5)+70)
for i in range(5): x=-1.05+i*.36; y=-.12+.14*i; cyl(.17,.05,stD,(x,y,h2(x,y)-.01),(0,0,i*40),n=7)
cyl(.27,.10,stD,(-.98,-.35,h2(-.98,-.35)),n=8); torus(.20,.018,pk,(-.98,-.35,h2(-.98,-.35)+.105))
for x,y,H_ in((.25,-.75,.7),(1.25,-.05,.35)): z=h2(x,y); box(.34,.34,.10,stD,(x,y,z),(0,0,8),bv=.03); cyl(.12,H_,stD,(x,y,z+.1),n=20)
off(0,2.0,.05,.0,b4)
plight((1.75,.45,.9),(1,.25,.75),30,.3)
# crystal bridge: faceted slabs cyan -> pink
n=10
for i in range(n):
    t=(i+.5)/n; x=-1.08+t*2.16; y=-.52+.14*t; z=.15+.34*math.sin(math.pi*t)-.10*t; c=tuple(CY[k]*(1-t)+(.75,.25,1.0)[k]*t for k in range(3)); g=glass('br%d'%i,tuple(v*.75 for v in c),.42,.40,core=tuple(v*.28 for v in c)); [setattr(nd.inputs['Coat Weight'],'default_value',0) for nd in g.node_tree.nodes if nd.type=='BSDF_PRINCIPLED']; o=mesh('sl',[(rng.uniform(-.02,.02)+sx*.125,sy*(.36+rng.uniform(-.05,.05)),sz*.05-(.05 if sz<0 else 0)) for sz in(-1,1) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],g,False); T(o,(x,y,z),(rng.uniform(-5,5),rng.uniform(-5,5)-22*math.cos(math.pi*t),rng.uniform(-6,6))); bevel(o,.012,1)
    for sy in(-1,1): 
        if rng.random()<.8: crystal((x,y+sy*.40,z-.03),rng.uniform(.14,.32),.042,g,(rng.uniform(-14,14)-sy*18,rng.uniform(-14,14),0),seed=i*2+sy)
plight((0,-2.2,1.6),(.65,.6,1),14,.5)
# two travellers: small stylised figures of light
def figure(x,y,z,m,rot):
    e=bpy.data.objects.new('fig',None); link(e); b=set(bpy.data.objects)
    sph(.085,m,(0,0,.44),n=20); lathe([(0,0.10),(.075,.11),(.085,.2),(.075,.31),(.045,.36),(0,.37)],m,20)
    for s in(-1,1): tube([(s*.04,0,.14),(s*.045,-.01,.07),(s*.05,0,.0)],.032,m); tube([(s*.07,0,.32),(s*.12,-.03,.24),(s*.12,-.08,.18)],.024,m)
    for o in set(bpy.data.objects)-b-{e}: o.parent=e
    e.location=(x,y,z); e.rotation_euler=(0,0,math.radians(rot)); e.scale=(1.45,)*3
figure(-1.22,-.50,.24,mat('fc',(.03,.45,.95),.2,coat=1,emit=(.05,.55,1),es=.45),50); figure(1.26,-.38,.14,mat('fp',(.95,.06,.38),.2,coat=1,emit=(1,.08,.42),es=.45),-50)
sparkles(26,((-2.8,-.6),(-1.8,1.2),(.5,2.3)),[go,cy],(.008,.02),3); sparkles(34,((.4,2.9),(-1.8,1.2),(.4,2.6)),[pk,vi],(.008,.022),5)
a=rig(tz=.10,span=8.1,fill=.7,cy=.7,pk=1.0,go=.7,world=.34)
a('sun',(-4.5,-4.0,7.0),1.6,(1.0,.88,.66),760,(-1.9,0,.3))
render('worlds',q)
