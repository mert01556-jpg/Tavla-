import bpy, math, sys, random, mathutils
from mathutils import Vector
arena, passes, W, H, SPP, OUT = sys.argv[1], sys.argv[2].split(','), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), sys.argv[6]
TW, TL, RC, GW = 100., 210., 17., 48.
PHI, DIST, FPX = math.radians(70), 263., 1590.   # FPX: 960 px genişlikte odak
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.render.threads_mode='FIXED'; S.render.threads=2
S.cycles.max_bounces=4; S.cycles.diffuse_bounces=2; S.cycles.glossy_bounces=3; S.cycles.transmission_bounces=3; S.cycles.caustics_reflective=False; S.cycles.caustics_refractive=False; S.cycles.sample_clamp_indirect=4
S.render.resolution_x=W; S.render.resolution_y=H; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='16'; S.view_settings.view_transform='Standard'
S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.03
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co
F=Vector((0,math.cos(PHI),-math.sin(PHI))); co.location=-F*DIST; co.rotation_euler=F.to_track_quat('-Z','Y').to_euler(); cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=FPX/960*36; cam.clip_end=9000

def rgb(h): 
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
GROUPS={}  # malzeme → (grup, güç, renk)
def mat(name, col='#223355', rough=.4, metal=0., em=None, es=0., grp='base', coat=0., trans=0., bump=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; p=n['Principled BSDF']; p.inputs['Base Color'].default_value=rgb(col); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.06; p.inputs['Transmission Weight'].default_value=trans
    if em: p.inputs['Emission Color'].default_value=rgb(em); p.inputs['Emission Strength'].default_value=es; GROUPS[m.name]=(grp,es,em)
    if bump:
        sc,st=bump; t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=8; b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=st; co_=n.new('ShaderNodeTexCoord'); m.node_tree.links.new(co_.outputs['Object'],t.inputs['Vector']); m.node_tree.links.new(t.outputs['Fac'],b.inputs['Height']); m.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal'])
    return m
def obj(name, me, m): o=bpy.data.objects.new(name,me); S.collection.objects.link(o); o.data.materials.append(m); return o
def poly_mesh(name, pts, z, m):
    me=bpy.data.meshes.new(name); me.from_pydata([(x,y,z) for x,y in pts],[],[list(range(len(pts)))]); return obj(name,me,m)
def outline(hw,hl,r,n=14):
    p=[]
    for cx,cy,a0 in ((hw-r,hl-r,0),(-hw+r,hl-r,90),(-hw+r,-hl+r,180),(hw-r,-hl+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return p
def curve(name, pts, bev, m, closed=False, z=0, flat=None):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(p[0],p[1],p[2] if len(p)>2 else z,1)
    s.use_cyclic_u=closed; c.bevel_depth=bev; c.bevel_resolution=3; c.use_fill_caps=True; o=obj(name,c,m)
    if flat: o.scale[2]=flat; 
    return o
def box(x,y,z,sx,sy,sz,m,rot=0,bev=0.4):
    hx,hy,hz=sx/2,sy/2,sz/2; v=[(i*hx,j*hy,k*hz) for i in (-1,1) for j in (-1,1) for k in (-1,1)]
    me=bpy.data.meshes.new('b'); me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); o=obj('b',me,m); o.location=(x,y,z); o.rotation_euler=(0,0,rot)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    return o

A={'kutup':dict(ice='#0b2f52',ice2='#1a5f86',rail='#8fb4d6',railm=.65,railr=.28,floor='#a9c6e8',world='#0a1c3a',ws=.3,key='#8fd0ff',dec='#9fe8ff',tube='#dff6ff'),
   'sehir':dict(ice='#170f38',ice2='#34206a',rail='#2a2450',railm=.9,railr=.22,floor='#15122c',world='#1c1048',ws=1.3,key='#b48cff',dec='#c9a4ff',tube='#efe4ff'),
   'lav':dict(ice='#1c0d14',ice2='#4a1a1c',rail='#4a3034',railm=.85,railr=.34,floor='#17100f',world='#200a08',ws=.5,key='#ffb27a',dec='#ffb469',tube='#fff0e0'),
   'uzay':dict(ice='#0a0f2e',ice2='#22308a',rail='#c8d0ea',railm=.75,railr=.3,floor='#101632',world='#050716',ws=.35,key='#c0ccff',dec='#a9b8ff',tube='#eef0ff')}[arena]

# --- buz: derinlikli, çizikli, cilalı ---
ice=mat('ice',A['ice'],.16,0,coat=.8); nt=ice.node_tree; n=nt.nodes; L=nt.links; p=n['Principled BSDF']
tc=n.new('ShaderNodeTexCoord')
def noise(sc,det,dist=0,sx=1,sy=1,rot=0):
    mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sx,sy,1); mp.inputs['Rotation'].default_value=(0,0,rot); L.new(tc.outputs['Object'],mp.inputs['Vector']); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=det; t.inputs['Distortion'].default_value=dist; L.new(mp.outputs['Vector'],t.inputs['Vector']); return t.outputs['Fac']
def ramp(f,a,b,ca,cb):
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=a; r.color_ramp.elements[1].position=b; r.color_ramp.elements[0].color=ca; r.color_ramp.elements[1].color=cb; L.new(f,r.inputs['Fac']); return r.outputs['Color']
base=ramp(noise(.03,6,1.2),.32,.72,rgb(A['ice']),rgb(A['ice2']))
vo=n.new('ShaderNodeTexVoronoi'); vo.feature='DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value=.034; mpv=n.new('ShaderNodeMapping'); L.new(tc.outputs['Object'],mpv.inputs['Vector']); nz=n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.06; nz.inputs['Detail'].default_value=5; L.new(tc.outputs['Object'],nz.inputs['Vector'])
mx=n.new('ShaderNodeMix'); mx.data_type='VECTOR'; mx.inputs['Factor'].default_value=.09; L.new(tc.outputs['Object'],mx.inputs[4]); sc=n.new('ShaderNodeVectorMath'); sc.operation='SCALE'; sc.inputs['Scale'].default_value=160; L.new(nz.outputs['Color'],sc.inputs[0]); L.new(sc.outputs[0],mx.inputs[5]); L.new(mx.outputs[1],vo.inputs['Vector'])
crack=ramp(vo.outputs['Distance'],0.0,.035,(1,1,1,1),(0,0,0,1))
scr=[ramp(noise(.5,3,0,1,.02,r),.63,.70,(0,0,0,1),(1,1,1,1)) for r in (.5,-.7,1.35)]
def add(a,b,f=1.):
    m=n.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='ADD'; m.inputs['Factor'].default_value=f; L.new(a,m.inputs[6]); L.new(b,m.inputs[7]); return m.outputs[2]
def tint(a,c,k):
    m=n.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='MULTIPLY'; m.inputs['Factor'].default_value=1; L.new(a,m.inputs[6]); m.inputs[7].default_value=tuple(x*k for x in rgb(c)[:3])+(1,); return m.outputs[2]
sall=add(add(scr[0],scr[1]),scr[2])
col=add(add(base,tint(crack,A['dec'],.20 if arena!='lav' else .1)),tint(sall,A['dec'],.045)); L.new(col,p.inputs['Base Color'])
rg=n.new('ShaderNodeMapRange'); L.new(sall,rg.inputs[0]); rg.inputs[3].default_value=.13; rg.inputs[4].default_value=.42; L.new(rg.outputs[0],p.inputs['Roughness'])
bm=n.new('ShaderNodeBump'); bm.inputs['Strength'].default_value=.05; L.new(sall,bm.inputs['Height']); L.new(bm.outputs['Normal'],p.inputs['Normal'])
hw,hl=TW/2,TL/2
poly_mesh('ice',outline(hw+1,hl+1,RC),0,ice)
# --- çizgiler (buzun içindeki ışıklı şeritler) ---
line=mat('line',A['dec'],.5,0,em=A['dec'],es=2.2,grp='dec'); lA=mat('lA','#ffffff',.5,0,em='#ffffff',es=1.6,grp='me'); lB=mat('lB','#ffffff',.5,0,em='#ffffff',es=1.6,grp='op')
def ringpts(cx,cy,r,a0=0,a1=360,k=64): return [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/k)),cy+r*math.sin(math.radians(a0+(a1-a0)*i/k))) for i in range(k+1)]
def strip(pts,w,m,z=.05,closed=False):
    v=[];f=[];N=len(pts)
    for i,q in enumerate(pts):
        a=pts[(i-1)%N] if (closed or i) else pts[i]; b=pts[(i+1)%N] if (closed or i<N-1) else pts[i]; d=Vector((b[0]-a[0],b[1]-a[1])).normalized(); nn=(-d.y*w/2,d.x*w/2); v+=[(q[0]+nn[0],q[1]+nn[1],z),(q[0]-nn[0],q[1]-nn[1],z)]
    for i in range(N if closed else N-1): j=(i+1)%N; f.append([2*i,2*i+1,2*j+1,2*j])
    me=bpy.data.meshes.new('s'); me.from_pydata(v,[],f); return obj('strip',me,m)
strip([(-hw,0),(-19,0)],1.1,line); strip([(19,0),(hw,0)],1.1,line); strip(ringpts(0,0,19)[:-1],1.1,line,closed=True); strip(ringpts(0,0,16.6)[:-1],.35,line,closed=True)
for x in (-1,1): strip(ringpts(x*31,0,2.2)[:-1],.5,line,closed=True)
for s,m in ((-1,lA),(1,lB)):
    strip([(q[0],-s*q[1]) for q in ringpts(0,-hl,33,0,180)],.9,m); strip([(q[0],-s*q[1]) for q in ringpts(0,-hl,30.6,0,180)],.3,m)
    for x in (-1,1):
        strip(ringpts(x*27,s*58,8.5)[:-1],.6,m,closed=True); poly_mesh('dot',ringpts(x*27,s*58,1.5)[:-1],.05,m)
    strip([(-hw,s*36),(hw,s*36)],.28,m)
# --- bant (rail): kale ağzı açık ---
rail=mat('rail',A['rail'],A['railr'],A['railm'],coat=.5,bump=(.6,.08)); inner=mat('inner','#0c1024',.2,.3,coat=1)
RT=5.2; RH=5.
def half(s,m_tube,off,zz):  # alt/üst yarının iç kenar yolu: orta çizgiden kale direğine
    out=[]
    for sx in (1,-1):
        q=[(sx*(hw+off),0.6*s)]
        for i in range(17): a=math.radians(90*i/16); r=RC+off; q.append((sx*(hw-RC+r*math.cos(a)),s*(hl-RC+r*math.sin(a))))
        q.append((sx*(GW/2+1.4),s*(hl+off))); out.append(q)
    return out
def wall(path,t0,t1,h,m,z0=-2):
    # path: iç kenar; t0..t1 dışa kalınlık
    v=[];f=[];N=len(path)
    nr=[]
    for i,q in enumerate(path):
        a=path[max(0,i-1)]; b=path[min(N-1,i+1)]; d=Vector((b[0]-a[0],b[1]-a[1])).normalized(); w=Vector((d.y,-d.x)); 
        if w.dot(Vector((q[0],q[1])))<0: w=-w
        nr.append(w)
    prof=[(t0,z0),(t0,h-.9),(t0+.35,h-.25),(t0+1,h),(t1-1.6,h),(t1-.4,h-.7),(t1,h-2),(t1+.6,z0-6)]
    for q,w in zip(path,nr): v+=[(q[0]+w.x*t,q[1]+w.y*t,z) for t,z in prof]
    K=len(prof)
    for i in range(N-1):
        for k in range(K-1): f.append([i*K+k,i*K+k+1,(i+1)*K+k+1,(i+1)*K+k])
    f+= [list(range(K)),[(N-1)*K+k for k in range(K)][::-1]]
    me=bpy.data.meshes.new('w'); me.from_pydata(v,[],f); o=obj('wall',me,m); 
    for pl in me.polygons: pl.use_smooth=False
    return o
tubeA=mat('tA',A['tube'],.3,0,em='#ffffff',es=16,grp='me'); tubeB=mat('tB',A['tube'],.3,0,em='#ffffff',es=16,grp='op')
for s,m in ((-1,tubeA),(1,tubeB)):
    for q in half(s,m,0,0):
        wall(q,0,RT,RH,rail)
    for q in half(s,m,.05,0):
        curve('tube',[(x,y,2.6) for x,y in q],.62,m)
    for q in half(s,m,RT-1.9,0): curve('tube2',[(x,y,RH+.05) for x,y in q],.22,m)
    # kale: çukur + ışıklı ağız + direkler
    pit=mat('pit%d'%s,'#02030a',.5); box(0,s*(hl+5.5),-3.2,GW+2,11,4,pit,bev=0)
    box(0,s*(hl+11.6),-.2,GW+14,2.6,10.4,rail,bev=.7)
    for x in (-1,1):
        bpy.ops.mesh.primitive_cylinder_add(radius=1.7,depth=RH+3,location=(x*(GW/2+1.5),s*(hl+1.2),1.6)); bpy.context.object.data.materials.append(rail)
        bpy.ops.mesh.primitive_torus_add(major_radius=1.75,minor_radius=.38,location=(x*(GW/2+1.5),s*(hl+1.2),RH+.4)); bpy.context.object.data.materials.append(m)
        box(x*(GW/2+4.2),s*(hl+8),.6,5.5,9.6,9,rail,bev=.7)
    curve('arc',[(-GW/2-.6,s*(hl+10.1),3.4),(GW/2+.6,s*(hl+10.1),3.4)],.55,m)
    strip([(-GW/2,s*(hl+.4)),(GW/2,s*(hl+.4))],1.3,m,z=.06)
# masa etek gölgesi
under=mat('under','#05060f',.5,.6); poly_mesh('under',outline(hw+9,hl+15,RC+8),-9,under)
sk=mat('skirt',A['rail'],.4,A['railm']); c=outline(hw+8,hl+14,RC+7); 
curve('skirt',[(x,y,-6) for x,y in c],1.4,sk,closed=True)
for x in (-1,1):
    for y in (-70,-28,28,70): box(x*(hw+6.8),y,-1.5,2.6,16,5,sk,bev=.8); 
    for y in (-49,0,49): curve('tick',[(x*(hw+6.6),y-4,-.2),(x*(hw+6.6),y+4,-.2)],.4,line if y==0 else (tubeA if y<0 else tubeB))

# --- çevre ---
ZF=-26
def scatter(n,fn,rx=150,ry=230,minx=66,miny=126):
    k=0
    while k<n:
        x=random.uniform(-rx,rx); y=random.uniform(-ry,ry)
        if abs(x)<minx and abs(y)<miny: continue
        fn(x,y); k+=1
def rock(x,y,z,r,m,sq=1.,sub=2,no=.35):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r,location=(x,y,z),rotation=(random.random()*6,random.random()*6,random.random()*6)); o=bpy.context.object
    for v in o.data.vertices: v.co*=1+random.uniform(-no,no)
    o.scale[2]=sq; o.data.materials.append(m); return o
def crystal(x,y,z,h,r,m,tilt=.3):
    bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=r,radius2=r*.72,depth=h,location=(x,y,z)); o=bpy.context.object; o.data.materials.append(m)
    bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=r*.72,radius2=0,depth=h*.42,location=(x,y,z+h*.71)); t=bpy.context.object; t.data.materials.append(m)
    piv=Vector((x,y,z-h/2)); R=mathutils.Euler((random.uniform(-tilt,tilt),random.uniform(-tilt,tilt),random.random()*6)).to_matrix().to_4x4(); M=mathutils.Matrix.Translation(piv)@R@mathutils.Matrix.Translation(-piv)
    for q in (o,t): bpy.context.view_layer.update(); q.matrix_world=M@q.matrix_world
if arena=='kutup':
    snow=mat('snow','#9db8e0',.55,0,bump=(.05,.6)); bpy.ops.mesh.primitive_grid_add(x_subdivisions=140,y_subdivisions=160,size=1,location=(0,0,ZF)); g=bpy.context.object; g.scale=(520,900,1); bpy.ops.object.transform_apply(scale=True)
    for v in g.data.vertices:
        d=max(0,max(abs(v.co.x)-66,abs(v.co.y)-124)); v.co.z+=min(16,d*.22)*(1+.6*mathutils.noise.noise(v.co*.03))+4*mathutils.noise.noise(v.co*.02)
    for q in g.data.polygons: q.use_smooth=True
    g.data.materials.append(snow)
    cr=mat('cr','#5fd0ff',.08,0,em='#2f9fff',es=.9,trans=.6); cr2=mat('cr2','#b89cff',.08,0,em='#7a4fff',es=1.1,trans=.6)
    for x,y in ((-74,118),(-58,140),(-80,60),(76,96),(-72,-20),(74,-60),(-70,-122),(-30,-140),(34,-138),(66,-128),(8,146),(40,142),(-40,168),(80,30),(-82,-78),(20,176),(-14,-160),(78,140)):
        for i in range(random.randint(3,5)): h=random.uniform(9,24); crystal(x+random.uniform(-7,7),y+random.uniform(-7,7),ZF+10+h/2,h,random.uniform(1.8,4.2),random.choice([cr,cr,cr2]),.45)
elif arena=='sehir':
    fl=mat('wet','#141128',.1,.2,coat=1,bump=(.12,.25)); poly_mesh('fl',[(-600,-600),(600,-600),(600,900),(-600,900)],ZF,fl)
    grout=mat('gr','#070612',.6); st1=mat('st1','#000000',.5,0,em='#ff4fb4',es=1.6); st2=mat('st2','#000000',.5,0,em='#38c8ff',es=1.4); amb=mat('amb','#000000',.5,0,em='#ffb060',es=3)
    for i in range(-10,11): strip([(i*26,-400),(i*26,600)],.7,grout,z=ZF+.05); strip([(-300,i*26),(300,i*26)],.7,grout,z=ZF+.05)
    for i,x in enumerate((-137,-103,-69,69,103,137)): strip([(x-2.4,-420),(x-2.4,600)],.8,st1 if i%2 else st2,z=ZF+.2); strip([(x+2.4,-420),(x+2.4,600)],.8,amb,z=ZF+.2)
    for i,y in enumerate((-209,-175,-141,136,164,192,221)): strip([(-420,y-2),(420,y-2)],.8,st2 if i%2 else st1,z=ZF+.2); strip([(-420,y+2),(420,y+2)],.7,amb,z=ZF+.2)
    b=mat('bld','#3a3178',.35,.3); wins=[mat('w%d'%i,c,.5,0,em=c,es=e) for i,(c,e) in enumerate((('#ffcf8a',3),('#7fe0ff',3),('#ff7fd0',3),('#8a6cff',4)))]
    def tower(x,y):
        w=random.uniform(16,30); d=random.uniform(16,30); h=random.uniform(16,64) if y>0 else random.uniform(8,26); box(x,y,ZF+h/2,w,d,h,b,bev=.6); c=random.choice(wins)
        for k in range(random.randint(3,9)): box(x+random.uniform(-w*.36,w*.36),y+random.uniform(-d*.36,d*.36),ZF+h+.1,random.uniform(1.5,6),1.1,.5,random.choice(wins),bev=0)
        q=[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)]
        if random.random()<.75: curve('nb',[(a,bb,ZF+h) for a,bb in q],.45,c,closed=True)
        for z in range(4,int(h)-2,5):
            for xx in range(int(-w/2)+3,int(w/2)-1,4):
                if random.random()<.45: box(x+xx,y-d/2-.1,ZF+z,1.8,.3,2.2,random.choice(wins[:3]),bev=0)
    for y in (150,178,206,236): 
        for x in range(-130,140,34): tower(x+random.uniform(-6,6),y+random.uniform(-4,4))
    for y in range(-190,140,34):
        for s in (-1,1): tower(s*(86+random.uniform(0,8)),y); tower(s*(120+random.uniform(0,8)),y)
    for x in range(-100,110,33): tower(x,-158); tower(x,-192)
elif arena=='lav':
    lv=mat('lava','#1a0d0a',.6,0,em='#ff5a14',es=1.); nt2=lv.node_tree; nn=nt2.nodes; pp=nn['Principled BSDF']; t=nn.new('ShaderNodeTexCoord'); v=nn.new('ShaderNodeTexVoronoi'); v.feature='DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value=.045; nz=nn.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=.05; nz.inputs['Detail'].default_value=6; sm=nn.new('ShaderNodeVectorMath'); sm.operation='SCALE'; sm.inputs['Scale'].default_value=26; ad=nn.new('ShaderNodeVectorMath'); LL=nt2.links; LL.new(t.outputs['Object'],nz.inputs['Vector']); LL.new(nz.outputs['Color'],sm.inputs[0]); LL.new(t.outputs['Object'],ad.inputs[0]); LL.new(sm.outputs[0],ad.inputs[1]); LL.new(ad.outputs[0],v.inputs['Vector'])
    r=nn.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.0; r.color_ramp.elements[0].color=(1.7,.62,.10,1); r.color_ramp.elements[1].position=.12; r.color_ramp.elements[1].color=(0,0,0,1); e=r.color_ramp.elements.new(.035); e.color=(.62,.085,.008,1); LL.new(v.outputs['Distance'],r.inputs['Fac']); LL.new(r.outputs['Color'],pp.inputs['Emission Color']); GROUPS['lava']=('base',1.,None)
    b2=nn.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=1; b2.inputs['Distance'].default_value=6; LL.new(v.outputs['Distance'],b2.inputs['Height']); LL.new(b2.outputs['Normal'],pp.inputs['Normal'])
    poly_mesh('fl',[(-600,-600),(600,-600),(600,900),(-600,900)],ZF,lv)
    ob=mat('ob','#1a1416',.22,.1,coat=.6)
    scatter(120,lambda x,y: rock(x,y,ZF+2,random.uniform(5,15),ob,random.uniform(.8,1.8),2,.28),150,230,72,132)
    for x,y in ((-72,130),(70,126),(-74,-128),(72,-126),(-78,8),(80,-10)):
        for i in range(4): h=random.uniform(18,38); crystal(x+random.uniform(-9,9),y+random.uniform(-9,9),ZF+h/2,h,random.uniform(3,6),ob,.4)
else:
    # derin uzay: yıldızlar, bulutsu düzlemi, altta gezegen
    neb=mat('neb','#000000',1,0,em='#ffffff',es=1.); nt2=neb.node_tree; nn=nt2.nodes; pp=nn['Principled BSDF']; LL=nt2.links; t=nn.new('ShaderNodeTexCoord'); GROUPS['neb']=('base',1.,None)
    def nz(sc,d,ds): q=nn.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=sc; q.inputs['Detail'].default_value=d; q.inputs['Distortion'].default_value=ds; LL.new(t.outputs['Object'],q.inputs['Vector']); return q
    a=nz(.0016,9,1.5); r=nn.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.38; r.color_ramp.elements[0].color=(.004,.006,.022,1); r.color_ramp.elements[1].position=.78; r.color_ramp.elements[1].color=(.55,.12,.6,1); e=r.color_ramp.elements.new(.56); e.color=(.05,.07,.3,1); LL.new(a.outputs['Fac'],r.inputs['Fac'])
    st=nn.new('ShaderNodeTexVoronoi'); st.inputs['Scale'].default_value=.05; LL.new(t.outputs['Object'],st.inputs['Vector']); r2=nn.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.03; r2.color_ramp.elements[0].color=(3,3,3.6,1); r2.color_ramp.elements[1].position=.085; r2.color_ramp.elements[1].color=(0,0,0,1); LL.new(st.outputs['Distance'],r2.inputs['Fac'])
    m=nn.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='ADD'; m.inputs['Factor'].default_value=1; LL.new(r.outputs['Color'],m.inputs[6]); LL.new(r2.outputs['Color'],m.inputs[7]); LL.new(m.outputs[2],pp.inputs['Emission Color'])
    poly_mesh('neb',[(-2600,-2600),(2600,-2600),(2600,3200),(-2600,3200)],-900,neb)
    pl=mat('planet','#16357a',.5,0); pn=pl.node_tree.nodes; PL=pl.node_tree.links; pp=pn['Principled BSDF']; t=pn.new('ShaderNodeTexCoord'); q=pn.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=.012; q.inputs['Detail'].default_value=10; q.inputs['Distortion'].default_value=.8; PL.new(t.outputs['Object'],q.inputs['Vector']); r=pn.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.42; r.color_ramp.elements[0].color=rgb('#0f2f86'); r.color_ramp.elements[1].position=.66; r.color_ramp.elements[1].color=rgb('#f2d9ff'); e=r.color_ramp.elements.new(.53); e.color=rgb('#5a6fe0'); PL.new(q.outputs['Fac'],r.inputs['Fac']); PL.new(r.outputs['Color'],pp.inputs['Base Color'])
    lw=pn.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=.35; mm=pn.new('ShaderNodeMath'); mm.operation='POWER'; mm.inputs[1].default_value=2.2; PL.new(lw.outputs['Facing'],mm.inputs[0]); pp.inputs['Emission Color'].default_value=rgb('#6fb4ff'); PL.new(mm.outputs[0],pp.inputs['Emission Strength']); GROUPS['planet']=('base',None,None)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=48,radius=210,location=(-120,-330,-420)); o=bpy.context.object; o.data.materials.append(pl); bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=34,location=(118,205,-160)); o=bpy.context.object; o.data.materials.append(mat('moon','#c9a4c8',.8,0,bump=(.08,.9))); bpy.ops.object.shade_smooth()
    st=mat('stm','#aab4d8',.35,.8); gl=mat('stg','#7fd8ff',.4,0,em='#7fd8ff',es=5)
    for s in (-1,1):
        for y in (-62,0,62): box(s*(hw+18),y,-14,18,9,5,st,bev=1); box(s*(hw+27),y,-14,5,20,7,st,bev=1); box(s*(hw+27),y,-10.2,1.2,13,.6,gl,bev=0)
    rk=mat('ast','#5a5674',.8,0,bump=(.3,.8)); 
    for i in range(16): x=random.choice((-1,1))*random.uniform(74,150); rock(x,random.uniform(-190,220),random.uniform(-120,-40),random.uniform(2.5,9),rk,1,3,.16)
# ışıklar (yalnız taban geçişinde)
lights=[]
def area(loc,size,e,c,tgt=(0,0,0)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=rgb(c)[:3]; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); o.visible_glossy=False; lights.append((l,e))
K={'kutup':.16e6,'sehir':.75e6,'lav':1.0e6,'uzay':.42e6}[arena]
area((-120,220,240),160,K*1.0,A['key'],(0,20,0)); area((190,-40,170),110,K*.35,{'kutup':'#a08cff','sehir':'#ff7fc8','lav':'#ff6a2a','uzay':'#ff9fd8'}[arena]); area((0,-260,190),140,K*.22,'#9fc0ff')
if arena=='kutup': area((0,330,150),260,K*1.1,'#4dffc0',(0,60,-20)); area((-240,-120,120),160,K*.7,'#7a5cff',(-60,-60,-20))
if arena=='uzay': area((260,300,60),90,K*2.0,'#ffe8d0',(-60,-330,-420))
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=rgb(A['world'])
def setpass(k):
    for l,e in lights: l.energy=e if k=='base' else 0
    bg.inputs[1].default_value=A['ws'] if k=='base' else 0
    for name,(g,es,c) in GROUPS.items():
        p=bpy.data.materials[name].node_tree.nodes['Principled BSDF']
        on = (g==k)
        if es is None: # gezegen halesi bağlantılı güç
            if k!='base':
                for l in list(p.inputs['Emission Strength'].links): bpy.data.materials[name].node_tree.links.remove(l)
                p.inputs['Emission Strength'].default_value=0
            continue
        p.inputs['Emission Strength'].default_value=es if on else 0
for k in sorted(passes,key=lambda q:q!='base'):
    setpass(k); full=(k=='base'); S.render.resolution_percentage=100 if full else 50
    S.render.filepath=f'{OUT}/{arena}-{k}.png'; bpy.ops.render.render(write_still=True); print('OK',arena,k,flush=True)
