from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('forrest_ground_01',.5,tint=(.55,.5,.5)); rock=tex('rock_face_03',.42,sat=.5,val=1.2,tint=(1.0,.80,.92),bump=1)
h,rim=island(3.0,2.6,seed=52,top=gr,rock=rock,flat=.03,irregular=.09)
cy,pk,go=glow('cy',CY,5),glow('pk',PK,5),glow('go',GO,3.2); warm=glow('warm',(1,.62,.28),9)
deck=tex('wood_floor_deck',.45,val=1.15,sat=.9,bump=.5,tint=(1,.84,.76)); wood=tex('rosewood_veneer1',1.1,val=1.3,bump=.2); brass=mat('brass',(.86,.55,.22),.24,metal=1)
cyl(2.42,.16,deck,(0,-.05,0),n=90,bv=.04); torus(2.42,.035,brass,(0,-.05,.155),n=120); Z=.165
rug=M('rug'); tc=rug.new('TexCoord'); ln=rug.new('VectorMath',operation='LENGTH'); rug.link(tc.outputs['Object'],ln.inputs[0]); cr=rug.new('ValToRGB'); cr.color_ramp.interpolation='CONSTANT'; mr=rug.new('MapRange'); mr.inputs[2].default_value=1.45; rug.link(ln.outputs['Value'],mr.inputs[0]); rug.link(mr.outputs[0],cr.inputs[0]); E_=cr.color_ramp.elements; E_[0].color=(*lin('#c9b6ae'),1); E_[1].position=.95; E_[1].color=(*lin('#cdbab2'),1)
for p,c in((.30,'#e98aa8'),(.36,'#cdbab2'),(.62,'#8fb7e8'),(.68,'#cdbab2'),(.84,'#c78ad0'),(.90,'#cdbab2')): x=E_.new(p); x.color=(*lin(c),1)
nz=rug.new('TexNoise'); nz.inputs['Scale'].default_value=90; bp=rug.new('Bump'); bp.inputs['Strength'].default_value=.6; rug.link(nz.outputs[0],bp.inputs['Height']); rug.link(bp.outputs[0],rug.b.inputs['Normal']); rug.set(col=cr.outputs[0],rough=.95,sheen=.7); cyl(1.45,.035,rug.m,(0,-.15,Z),n=80,bv=.015); Z2=Z+.035
def chair(x,y,rot,c,sfx,s=1.62):
    R=ph('ArmChair_01'); ms=[m for m in R[0][1].materials]
    e=put('ArmChair_01',(x,y,Z2),rot,size=s)
    for o in e.children:
        o.data=o.data.copy()
        for i,m in enumerate(o.data.materials):
            m=m.copy(); o.data.materials[i]=m; t=m.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); inp=b.inputs['Base Color']
            src=inp.links[0].from_socket if inp.is_linked else None
            if src: # tint only the pale upholstery
                sp=t.nodes.new('ShaderNodeSeparateColor'); t.links.new(src,sp.inputs[0]); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.03; mr.inputs[2].default_value=.11; t.links.new(sp.outputs[2],mr.inputs[0]); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; t.links.new(mr.outputs[0],mx.inputs[0]); t.links.new(src,mx.inputs[6]); mx.inputs[7].default_value=(*c,1); t.links.new(mx.outputs[2],inp); 
            b.inputs['Sheen Weight'].default_value=.4
    return e
chair(-1.12,.02,52,lin('#2f8ede'),'a'); chair(1.12,.02,-52,lin('#ee3f80'),'b')
def pillow(x,y,z,c,r): o=box(.42,.16,.40,mat('pl%s'%str(r),c,.8,sheen=.6),(x,y,z),r,bv=.075,seg=4); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; return o
pillow(-1.10,.02,Z2+.70,lin('#ffd9a0'),(-14,0,52)); pillow(1.10,.02,Z2+.70,lin('#cfe6ff'),(-14,0,-52))
# table with tea
cyl(.40,.05,wood,(0,-.42,Z2+.46),n=48,bv=.018); lathe([(0,0),(.24,0),(.22,.03),(.05,.07),(.04,.25),(.07,.40),(.16,.47),(0,.47)],wood,40,(0,-.42,Z2)); TZ=Z2+.51
por=mat('por',lin('#fff4ea'),.18,coat=.8); tea=mat('tea',(.32,.09,.02),.08,coat=1)
for x,c in((-.20,cy),(.20,pk)):
    lathe([(0,0),(.115,.0),(.125,.012),(0,.014)],por,40,(x,-.47,TZ)); lathe([(0,.0),(.04,.0),(.07,.05),(.078,.10),(.072,.10),(.062,.05),(0,.02)],por,40,(x,-.47,TZ+.014)); cyl(.068,.004,tea,(x,-.47,TZ+.095),n=30,bv=0); torus(.032,.009,por,(x+(.095 if x>0 else -.095),-.47,TZ+.065),(90,0,0)); torus(.0755,.0035,c,(x,-.47,TZ+.115))
    for k in range(2): tube([(x+.02*k,-.47,TZ+.14),(x+.03,-.47,TZ+.22),(x-.02,-.47,TZ+.30),(x+.015,-.47,TZ+.40)],.007,mat('steam%s%d'%(x,k),(1,1,1),.9,emit=(1,.9,.85),es=.5,alpha=.35),radii=[.6,1.2,1,.2])
lathe([(0,0),(.07,0),(.105,.05),(.10,.11),(.05,.16),(0,.165)],por,40,(0,-.24,TZ)); sph(.02,brass,(0,-.24,TZ+.175)); tube([(.09,-.24,TZ+.05),(.15,-.25,TZ+.08),(.17,-.26,TZ+.14)],.016,por); torus(.05,.011,por,(-.115,-.24,TZ+.09),(90,0,0))
# thought clouds with hearts inside
cl=M('cloud'); cl.set(col=(.97,.96,1.0),rough=.65,sss=.4,sssr=(.3,.25,.4),emit=(.55,.5,.85),es=.10); cl=cl.m
def cloud(x,y,z,s,m,g,c,sd):
    rr=random.Random(sd); 
    for i in range(13): a=2*math.pi*i/13; sph(rr.uniform(.21,.29)*s,cl,(x+math.cos(a)*.66*s,y+rr.uniform(-.05,.05),z+math.sin(a)*.43*s),n=28)
    sph(.60*s,cl,(x,y+.10,z),(1.18,.30,.80),32); 
    heart(.40*s,.20*s,g,(x,y-.34*s,z),(90,0,0)); plight((x,y-1.1,z-.55),c,3.0,.2)
hc=mat('hc',(.0,.22,.85),.14,coat=1,emit=(.0,.35,1),es=.28); hp=mat('hp',(.90,.015,.20),.14,coat=1,emit=(1,.02,.25),es=.28)
A,B=(-1.42,.35,2.88),(1.42,.35,2.88)
cloud(*A,.98,None,hc,CY,1); cloud(*B,.98,None,hp,PK,2)
for s,(ax,ay,az) in((1,A),(-1,B)):
    for k,(d,r) in enumerate(((.0,.12),(.12,.085),(.20,.055))): sph(r,cl,(ax+s*(.16+d),ay-.05,az-.66-.18*k-.02*k*k),n=24)
# light threads between the hearts, braided, golden in the middle
def braid(P0,P1,lift,rad,off,amp=.13,n=110,st=6.5,tw=2):
    V=[];F=[];K=[];k=8; a,b=Vector(P0),Vector(P1); d=(b-a).normalized(); u=Vector((0,0,1)); s=d.cross(u).normalized()
    m=M('br%d'%int(off*10)); m.n.remove(m.b); at=m.new('VertexColor',layer_name='Col'); e=m.new('Emission'); e.inputs[1].default_value=st; m.link(at.outputs[0],e.inputs[0]); m.link(e.outputs[0],m.out.inputs[0])
    for i in range(n+1):
        t=i/n; w=amp*math.sin(math.pi*t)**.7; c=a.lerp(b,t)+u*(lift*math.sin(math.pi*t)+w*math.cos(tw*2*math.pi*t+off))+s*w*.6*math.sin(tw*2*math.pi*t+off); g=math.exp(-((t-.5)/.17)**2); col=(np.array(CY)*(1-t)+np.array(PK)*t)*(1-g)+np.array(GO)*1.1*g; r=rad*(.55+.45*math.sin(math.pi*t))
        for j in range(k): an=2*math.pi*j/k; V.append(c+u*r*math.cos(an)+s*r*math.sin(an)); K.append(col)
        if i: q0=(i-1)*k; F+=[(q0+j,q0+(j+1)%k,q0+k+(j+1)%k,q0+k+j) for j in range(k)]
    return fastmesh('braid',np.array(V),F,m.m,np.array(K))
for of,r in((0,.026),(2.09,.017),(4.18,.017)): braid((A[0]+.62,A[1]-.25,A[2]),(B[0]-.62,B[1]-.25,B[2]),-.10,r,of)
gold=mat('gold',(1.0,.62,.16),.16,metal=.85,coat=.6,emit=GO,es=.35); heart(.36,.18,gold,(0,-.05,2.28),(90,0,0)); torus(.52,.012,go,(0,-.02,2.28),(90,0,0)); plight((0,-.55,2.3),GO,12,.2)
for i in range(14): a=2*math.pi*i/14; tube([(math.cos(a)*.60,-.02,2.28+math.sin(a)*.60),(math.cos(a)*(.68+.06*(i%2)),-.02,2.28+math.sin(a)*(.68+.06*(i%2)))],.010,go,smooth=False)
# floor lamp, plants, books, lantern lights
tube([(-2.02,.85,Z),(-2.02,.85,Z+1.55)],.022,brass,smooth=False); cyl(.17,.03,brass,(-2.02,.85,Z)); lathe([(.24,0),(.15,.26)],mat('shade',lin('#ffe2b8'),.7,emit=(1,.60,.25),es=1.8),40,(-2.02,.85,Z+1.42)); plight((-2.02,.72,Z+1.36),(1,.6,.28),9,.12)
put('potted_plant_01',(2.02,.88,Z),30,size=1.15); 
for i,c in enumerate(('#7a4fd0','#e8a04a','#3f9fbf')): box(.36,.26,.055,mat('b%d'%i,lin(c),.4),(-.62,-1.42,Z+i*.057),(0,0,(-14,8,-3)[i]),bv=.012)
for x,y in((1.35,-1.5),(-1.62,-1.12)): put('Lantern_01',(x,y,Z),rng.uniform(0,90),size=.40); sph(.04,warm,(x,y,Z+.17),n=12); plight((x,y-.1,Z+.22),(1,.55,.22),4,.05)
# string lights on two posts at the back
wire=mat('wire',(.02,.02,.03),.6); PT=[(-2.2,1.05,2.05),(0,2.05,1.95),(2.2,1.05,2.05)]
for p in(PT[0],PT[2]): tube([(p[0],p[1],0),p],.03,wood,smooth=False)
bulbs([PT[0],PT[2]],warm,wire,.036,.30,.24)
R0=lambda x,y:math.hypot(x,y+.05)>2.50
grass(h,rim,n=17000,H=.13,seed=4,cols=('#25443a','#4f8a58','#d6c878'),mask=lambda x,y:1 if R0(x,y) else 0)
scatter(['flower_empodium','periwinkle_plant'],h,rim,24,(.2,.32),seed=3,mask=R0,qr=(.8,.97)); scatter(['fern_02'],h,rim,9,(.22,.36),seed=5,mask=R0,qr=(.8,.97)); scatter(['rock_moss_set_02'],h,rim,6,(.12,.24),seed=7,mask=R0,qr=(.85,.97))
flowers(h,rim,230,['#ff9ac0','#9fd4ff','#fff0d8','#d9a8ff'],3,mask=R0,qr=(.8,.97),clumps=16)
sparkles(30,((-1.4,1.4),(-.6,.3),(1.7,3.4)),[cy,pk,go],(.008,.02),3)
rig(tz=.62,span=8.0,fill=.85,cy=.7,pk=.7,go=.5,world=.36,wcol='#7a60c8'); render('telepathy',q)
