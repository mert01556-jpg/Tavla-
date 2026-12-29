from kit2 import *
q=sys.argv[1]; sc=reset(); rng=random.Random(5)
gr=tex('forrest_ground_01',.5,tint=(.55,.5,.42)); rock=tex('rock_face_03',.42,sat=.6,val=1.15,tint=(1.0,.80,.82),bump=1)
h,rim=island(3.0,2.6,seed=71,top=gr,rock=rock,flat=.03,irregular=.09)
cy,pk,go=glow('cy',CY,6),glow('pk',PK,6),glow('go',GO,2.6); warm=glow('warm',(1,.62,.28),10)
lth=tex('brown_leather',.8,val=1.9,sat=.7,tint=(1.0,.20,.30),bump=.5); lth2=tex('brown_leather',.8,val=1.0,bump=.5); gold=mat('gold',(1.0,.66,.26),.2,metal=1,coat=.3); paper=tex('white_plaster_02',.4,val=1.35,sat=1.0,tint=(1,.90,.72),bump=.05,vary=.06); edge=mat('edge',lin('#e2c48e'),.8)
ink=mat('ink',lin('#5a2f4a'),.6); inkp=mat('inkp',lin('#d8487e'),.5); inkb=mat('inkb',lin('#2f86c8'),.5)
root=bpy.data.objects.new('bk',None); link(root); b4=set(bpy.data.objects)
W,D=2.12,2.75   # page width, depth
# covers with rounded corners & gold corners
for s in(-1,1):
    o=box(W+.16,D+.22,.10,lth,(s*(W/2+.10),0,0),(0,s*-3.0,0),bv=.05,seg=4)
    for yy in(-1,1):
        c=mesh('cor',[(0,0,0),(-.46,0,0),(0,-.46,0),(0,0,.125),(-.46,0,.125),(0,-.46,.125)],[(0,1,2)[::-1],(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)],gold); bevel(c,.012,2); c.location=(s*(W+.195),yy*(D/2+.125),-.03+.10); c.scale=(s,yy,1); c.rotation_euler=(0,math.radians(s*-3),0)
cyl(.13,D+.2,lth2,(0,-(D+.2)/2,.05),(-90,0,0),n=30)
# page blocks: curved surface, layered edges
def surf(u):  # u 0..1 from the spine to the fore edge -> height
    return .10+.30*math.sin(min(1,u*1.55+.10)*math.pi/2)**.9*(1-.42*u**2)+.07*math.exp(-(u/.10)**2)*-1
def page(s,dz,shrink,mt,name,bottom=.08):
    n=36;v=[];f=[]
    for i in range(n+1):
        u=i/n; x=s*(.02+u*(W-shrink)); z=surf(u)+dz
        for y in(-D/2+shrink,D/2-shrink): v+=[(x,y,z),(x,y,bottom)]
    for i in range(n):
        a=i*4; f+=[(a,a+4,a+6,a+2),(a+1,a+3,a+7,a+5),(a,a+1,a+5,a+4),(a+2,a+6,a+7,a+3)]
    f+=[(n*4,n*4+2,n*4+3,n*4+1)]; o=mesh(name,v,f,mt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); bevel(o,.012,2,angle=50); return o
lay=M('lay'); tc=lay.new('TexCoord'); wv=lay.new('TexWave',bands_direction='Z'); wv.inputs['Scale'].default_value=22; wv.inputs['Distortion'].default_value=1.2; lay.link(tc.outputs['Object'],wv.inputs[0]); cr=lay.new('ValToRGB'); cr.color_ramp.elements[0].color=(*lin('#b98f58'),1); cr.color_ramp.elements[1].color=(*lin('#f6e3bd'),1); lay.link(wv.outputs[0],cr.inputs[0]); lay.set(col=cr.outputs[0],rough=.8)
for s in(-1,1): page(s,-.012,.05,lay.m,'blk'); 
def top(s,dz=0,curl=0):
    n=40;m=12;v=[];f=[]
    for i in range(n+1):
        u=i/n
        for j in range(m+1):
            y=-D/2+.05+(D-.10)*j/m; k=curl*max(0,(u-.55)/.45)**2*max(0,1-j/m*1.4)
            v.append((s*(.02+u*(W-.06)-.25*k),y+.0,surf(u)+dz+k))
    for i in range(n):
        for j in range(m): a=i*(m+1)+j; f.append((a,a+m+1,a+m+2,a+1) if s>0 else (a,a+1,a+m+2,a+m+1))
    o=mesh('top',v,f,paper); so=o.modifiers.new('so','SOLIDIFY'); so.thickness=.006; return o
top(-1,.0); top(1,.0,.0); top(1,.012,.34)
# handwriting: wavy ink strokes following the paper surface
def onp(s,u,y,dz=.012): return (s*(.02+u*(W-.06)),y,surf(u)+dz)
def line(s,u0,u1,y,mt,amp=.018,r=.0095,fr=34):
    pts=[];n=int((u1-u0)*fr*4); ph_=rng.uniform(0,6)
    for i in range(n+1): u=u0+(u1-u0)*i/n; pts.append(onp(s,u,y+amp*math.sin(i*1.55+ph_)*(.5+.5*math.sin(i*.37+ph_)),.014))
    tube(pts,r,mt,res=2,bz=2)
def words(s,y,u0,u1,mt):
    u=u0
    while u<u1-.05: w=min(rng.uniform(.08,.20),u1-u); line(s,u,u+w,y,mt); u+=w+.035
# left page: heading, lines, photo
words(-1,1.02,.30,.78,inkp); 
for i in range(4): words(-1,.72-.20*i,.12 if 0 else .14,.88 if i<3 else .55,ink)
def flat(o,s,u,y,rz,dz=.02):
    e=.02; a=math.degrees(math.atan2(surf(u+e)-surf(u-e),2*e*(W-.06))); o.location=onp(s,u,y,dz); o.rotation_euler=(0,math.radians(-a*s),math.radians(rz)); return o
ph1=flat(box(.98,.86,.014,mat('polar',lin('#fffaf2'),.5),bv=.01),-1,.54,-.55,7); 
sk=M('sky'); tc=sk.new('TexCoord'); sp=sk.new('SeparateXYZ'); sk.link(tc.outputs['Generated'],sp.inputs[0]); cr=sk.new('ValToRGB'); e=cr.color_ramp.elements; e[0].color=(*lin('#ff9d6e'),1); e[1].color=(*lin('#3b3f9e'),1); x=e.new(.45); x.color=(*lin('#e0669c'),1); sk.link(sp.outputs[1],cr.inputs[0]); sk.set(col=cr.outputs[0],rough=.35,coat=.8,emit=cr.outputs[0],es=.18)
def rel(o,p,loc,rot=(0,0,0)): o.parent=p; o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]; return o
rel(box(.84,.62,.006,sk.m,bv=0),ph1,(0,.07,.014)); sil=mat('sil',lin('#20183f'),.6)
rel(sph(.068,sil,(0,0,0),(1,1.15,.1)),ph1,(-.075,.085,.022)); rel(sph(.062,sil,(0,0,0),(1,1.2,.1)),ph1,(.075,.045,.022)); rel(box(.24,.30,.012,sil,bv=.05,seg=4),ph1,(-.10,-.125,.014)); rel(box(.21,.27,.012,sil,bv=.05,seg=4),ph1,(.10,-.145,.014)); rel(box(.06,.10,.012,sil,bv=.01),ph1,(-.08,.02,.014)); rel(box(.05,.10,.012,sil,bv=.01),ph1,(.08,-.01,.014)); rel(sph(.055,glow('sun',(1,.85,.5),2),(0,0,0),(1,1,.1)),ph1,(.26,.22,.022)); 
rel(box(.30,.10,.008,mat('tape',lin('#8fd0e8'),.5,alpha=.75),bv=.002),ph1,(.0,.44,.02),(0,0,-6))
# right page: heart doodle + lines
hd=[(x*.34,y*.34) for x,y in heart_pts(40)]; 
def dood(s,u,y,sc_,mt,r=.016): tube([onp(s,u+px*sc_/W,y+py*sc_,.028) for px,py in hd],r,mt,cyclic=True,res=2)
def redo(s): 
    pass
dood(1,.32,.72,1.0,inkp); dood(1,.44,.60,.8,inkb)
for i in range(3): 
    for u0,u1 in((.62,.92),): words(1,.95-.20*i,u0,u1,ink)
for i in range(4): words(1,.18-.20*i,.14,.90 if i<3 else .5,ink)
# ribbon bookmark
rb=mat('rb',lin('#e0386e'),.38,sheen=.6); P=[(.05,D/2+.05,.14),(.07,D/2-.2,.33),(.10,.6,.30),(.16,-.3,.37),(.24,-1.0,.44),(.30,-D/2-.02,.47),(.33,-D/2-.16,.30),(.36,-D/2-.24,.02),(.42,-D/2-.40,-.10)]
Q=[]
for i in range(len(P)-1):
    a=[Vector(P[max(0,i-1)]),Vector(P[i]),Vector(P[i+1]),Vector(P[min(len(P)-1,i+2)])]
    for k in range(8): t=k/8; Q.append(.5*((2*a[1])+(a[2]-a[0])*t+(2*a[0]-5*a[1]+4*a[2]-a[3])*t*t+(3*a[1]-a[0]-3*a[2]+a[3])*t**3))
o=ribbon(Q,.16,rb); s_=o.modifiers.new('s','SOLIDIFY'); s_.thickness=.008
# fountain pen writing, with a gold ink trail
pen=bpy.data.objects.new('pen',None); link(pen); bb=set(bpy.data.objects); nav=mat('nav',lin('#24337e'),.16,coat=1,metal=.3)
for o in(lathe([(0,.30),(.050,.30),(.075,.42),(.088,.80),(.088,1.45),(.070,1.60),(0,1.63)],nav,40),lathe([(.0,.0),(.012,.03),(.040,.24),(.046,.31),(0,.31)],gold,24),torus(.080,.014,gold,(0,0,.50)),torus(.092,.016,gold,(0,0,.98)),box(.03,.02,.46,gold,(0,-.105,1.0),bv=.008),sph(.03,gold,(0,-.105,1.0))): 
    if o.parent is None: o.parent=pen
pt=Vector(onp(1,.50,-.46,.02)); pen.location=pt; pen.rotation_euler=Vector((.46,.18,.80)).to_track_quat('Z','Y').to_euler(); 
tr=[onp(1,.14+.36*t/24,-.46+.035*math.sin(t*1.3)*(1-.0*t),.022) for t in range(25)]; tube(tr,.013,go,res=3); plight(pt+Vector((0,-.05,.12)),GO,3,.05)
for o in set(bpy.data.objects)-b4-{root}:
    if o.parent is None: o.parent=root
root.location=(0,.10,.36); root.rotation_euler=(math.radians(9),0,math.radians(-7)); root.scale=(1.0,1.0,1.0)
bpy.context.view_layer.update()
# rocks/books that hold the diary up
for x,y,s,r in((-1.55,1.0,.55,20),(1.6,1.0,.62,80),(0,1.15,.60,140),(-1.6,-.6,.30,60),(1.5,-.75,.32,10)): put('rock_moss_set_01',(x,y,-.06),r,size=s,idx=int(abs(x*3+r))%6)
# truth & dare cards standing behind, plus one floating
def cardobj(loc,rot,back,sym,sc_=1):
    e=bpy.data.objects.new('card',None); link(e); bb=set(bpy.data.objects); m=mat('cb%s'%sym,back,.25,coat=1); box(.92,.04,1.30,m,bv=.05,seg=4,base=False); 
    fr=[(-.38,-.55),(.38,-.55),(.38,.55),(-.38,.55)]; tube([(x,-.026,z) for x,z in fr],.011,gold,cyclic=True,smooth=False)
    if sym=='?': text('?',go,.86,.012,.006,loc=(0,-.03,-.02),rot=(90,0,0))
    elif sym=='h': heart(.27,.07,go,(0,-.03,.0),(90,0,0))
    else: o=mesh('bolt',[(x*.30,-.05,z*.40) for x,z in((.15,1),(-.75,-.12),(-.08,-.12),(-.22,-1),(.75,.22),(.08,.22),(.5,1))],[(0,1,2,3,4,5,6)],go); s=o.modifiers.new('so','SOLIDIFY'); s.thickness=.04
    for sx in(-1,1):
        for sz in(-1,1): heart(.045,.02,gold,(sx*.29,-.026,sz*.45),(90,0,0))
    for o in set(bpy.data.objects)-bb-{e}: o.parent=e
    e.location=loc; e.rotation_euler=[math.radians(a) for a in rot]; e.scale=(sc_,)*3; return e
cardobj((-1.05,.95,2.10),(-8,-14,16),(.03,.24,.62),'?',.98); cardobj((1.12,.95,2.18),(-8,13,-16),(.72,.06,.30),'b',.98); cardobj((.03,1.25,2.62),(-6,2,0),(.24,.07,.50),'h',.86)
plight((-1.05,.45,2.1),GO,5,.1); plight((1.12,.45,2.1),GO,5,.1); 
# envelope with wax seal, ink bottle, candles, roses
env=mat('env',lin('#f3d9c4'),.7); e=bpy.data.objects.new('env',None); link(e); bb=set(bpy.data.objects)
box(1.02,.70,.05,env,bv=.015); mesh('flap',[(-.50,.345,.056),(.50,.345,.056),(0,-.06,.066)],[(0,2,1)],mat('env2',lin('#e8bfae'),.7)); wax=mat('wax',(.62,.015,.06),.22,coat=.8); lathe([(0,.0),(.135,0),(.15,.02),(.135,.045),(.10,.05),(.095,.035),(0,.035)],wax,14,(0,-.05,.062)); heart(.065,.02,wax,(0,-.05,.10),(0,0,0))
for o in set(bpy.data.objects)-bb-{e}: 
    if o.parent is None: o.parent=e
e.location=(-1.62,-1.72,h(-1.6,-1.7)+.10); e.rotation_euler=(math.radians(10),math.radians(-3),math.radians(14))
ib=glass('inkb',(.25,.35,.95),.10,.05,core=(.02,.03,.25)); box(.34,.34,.27,ib,(1.95,-1.35,h(1.95,-1.35)),(0,0,22),bv=.05); cyl(.09,.10,gold,(1.95,-1.35,h(1.95,-1.35)+.27),n=30); 
wx=mat('candle',lin('#fff0dc'),.5,sss=.5,sssr=(1,.5,.3),emit=(1,.55,.25),es=.12)
for x,y,hh,r in((-2.45,-.35,.62,.115),(-2.2,-.05,.40,.10),(2.42,-.35,.50,.11),(2.55,.15,.78,.12),(-2.55,.45,.85,.12)):
    z=h(x,y); cyl(r*1.7,.04,gold,(x,y,z),n=30); cyl(r,hh,wx,(x,y,z+.03),n=30,bv=.02); tube([(x,y,z+hh+.02),(x,y,z+hh+.08)],.007,sil); sph(.030,warm,(x,y,z+hh+.13),(1,1,2.1),14); plight((x,y-.02,z+hh+.18),(1,.56,.22),7,.04)
def rose(x,y,z,s,c):
    m=mat('ros%s'%(x*7+y),c,.5,sheen=.4,sss=.15)
    for k in range(18):
        a=k*2.4; r=.012+.0062*k; t=k/17; sph(.055+.02*t,m,(x+s*r*math.cos(a),y+s*r*math.sin(a),z+s*(.10-.07*t)),(s*1.1,s*.28,s*(.9)),16,(-25*t-5 if 0 else 0,0,math.degrees(a)+90))
for i in range(44):
    a=rng.choice([rng.uniform(3.5,4.4),rng.uniform(5.0,6.0),rng.uniform(4.3,5.1)]); r=rim(a)*rng.uniform(.74,.94); x,y=r*math.cos(a),r*math.sin(a)
    if y>-1.55 and abs(x)<2.2: continue
    if math.hypot(x+1.62,y+1.72)<.62: continue
    z=h(x,y)+rng.uniform(.12,.24); rose(x,y,z,rng.uniform(.85,1.25),lin(rng.choice(['#e8356f','#ff7fa6','#ffc4a8','#c81e50']))); foliage([(x,y,z-.10,.13,.13,.07)],90,.09,('#1c4a2c','#3f8a40','#7fb85a'),200+i,.1,'rl')
K=lambda x,y: 1 if not(abs(x)<2.25 and -1.4<y<1.6) else 0
grass(h,rim,n=17000,H=.12,seed=4,cols=('#2f4a34','#5f8f4a','#e0c470'),mask=K)
scatter(['fern_02'],h,rim,10,(.22,.36),seed=5,mask=lambda x,y:K(x,y),qr=(.75,.97))
flowers(h,rim,150,['#ffffff','#a8d8ff','#ffd27a'],3,mask=lambda x,y:K(x,y) and y<.6 and math.hypot(x+1.62,y+1.72)>.72,qr=(.7,.96),size=(.03,.045))
sparkles(46,((-2.0,2.0),(-1.0,1.0),(.9,3.2)),[go,pk,cy],(.008,.022),3)
rig(tz=.40,span=8.0,fill=.9,cy=.75,pk=.7,go=.9,world=.36,wcol='#a070b0',elev=30); render('secrets',q)
