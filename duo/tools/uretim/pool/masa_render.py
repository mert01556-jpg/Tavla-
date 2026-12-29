import sys,os,json,math
D='/tmp/duo-uretim/pool/'; sys.path.insert(0,D+'py')
import bpy, numpy as np
from shapely.geometry import Polygon,Point,box
from shapely.ops import unary_union
from shapely import affinity
M=json.load(open(D+'masa.json')); W,L,BT,AH,EN,BOY=[M[k] for k in('W','L','BANT','AHSAP','EN','BOY')]
OUT=sys.argv[1]; PX=float(sys.argv[2]); SPP=int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
def mat(name,fn):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; fn(n,l,b); return m
def tex(n,l,b,ad,sc,col=None,rough=None,nor=.3,rot=0,cc=None,mix=None):
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sc,sc,sc); mp.inputs['Rotation'].default_value=(0,0,rot); l.new(tc.outputs['Object'],mp.inputs['Vector'])
    def im(s,nc):
        t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(D+f'tex/{ad}_{s}.jpg',check_existing=True); t.image.colorspace_settings.name='Non-Color' if nc else 'sRGB'; l.new(mp.outputs['Vector'],t.inputs['Vector']); return t.outputs['Color']
    c=im('diff',0)
    if cc:
        h=n.new('ShaderNodeHueSaturation'); h.inputs['Hue'].default_value,h.inputs['Saturation'].default_value,h.inputs['Value'].default_value=cc; l.new(c,h.inputs['Color']); c=h.outputs['Color']
    if mix:
        x=n.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs['Factor'].default_value=1; l.new(c,x.inputs[6]); x.inputs[7].default_value=(*mix,1); c=x.outputs[2]
    l.new(c,b.inputs['Base Color'])
    if rough is None: l.new(im('roug',1),b.inputs['Roughness'])
    else: b.inputs['Roughness'].default_value=rough
    nm=n.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=nor; l.new(im('nor_',1),nm.inputs['Color']); l.new(nm.outputs['Normal'],b.inputs['Normal'])
def felt(n,l,b):
    b.inputs['Base Color'].default_value=(.010,.135,.088,1); b.inputs['Roughness'].default_value=.95; b.inputs['Sheen Weight'].default_value=.12; b.inputs['Sheen Roughness'].default_value=.4; b.inputs['Sheen Tint'].default_value=(.45,1,.8,1); b.inputs['Specular IOR Level'].default_value=.1
    tc=n.new('ShaderNodeTexCoord'); no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=900; no.inputs['Detail'].default_value=3; n2=n.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=9; l.new(tc.outputs['Object'],no.inputs['Vector']); l.new(tc.outputs['Object'],n2.inputs['Vector'])
    r=n.new('ShaderNodeMapRange'); r.inputs['To Min'].default_value=.72; r.inputs['To Max'].default_value=1.28; l.new(no.outputs['Fac'],r.inputs['Value']); r2=n.new('ShaderNodeMapRange'); r2.inputs['To Min'].default_value=.9; r2.inputs['To Max'].default_value=1.1; l.new(n2.outputs['Fac'],r2.inputs['Value'])
    m=n.new('ShaderNodeMath'); m.operation='MULTIPLY'; l.new(r.outputs[0],m.inputs[0]); l.new(r2.outputs[0],m.inputs[1]); x=n.new('ShaderNodeVectorMath'); x.operation='SCALE'; x.inputs[0].default_value=(.0065,.112,.071); l.new(m.outputs[0],x.inputs['Scale']); l.new(x.outputs[0],b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.25; bp.inputs['Distance'].default_value=.0006; l.new(no.outputs['Fac'],bp.inputs['Height']); l.new(bp.outputs['Normal'],b.inputs['Normal'])
mF=mat('cuha',felt)
def felt2(n,l,b):
    felt(n,l,b)
    for x in n:
        if x.type=='VECT_MATH': x.inputs[0].default_value=(.017,.205,.135)
mF2=mat('cuhabant',felt2)
def wood(rot): return mat('ahsap%g'%rot,lambda n,l,b:(tex(n,l,b,'rosewood_veneer1',.95,rough=.22,nor=.12,rot=rot,cc=(.495,1.05,.95),mix=(.80,.50,.42)),b.inputs['Coat Weight'].__setattr__('default_value',.6),b.inputs['Coat Roughness'].__setattr__('default_value',.08)))
mW=wood(math.pi/2); mW2=wood(0)
mP=mat('zemin',lambda n,l,b:tex(n,l,b,'herringbone_parquet',.62,rough=.42,nor=.7,rot=.0,cc=(.5,.75,.75),mix=(.34,.26,.42)))
def met(c,r): return lambda n,l,b:(b.inputs['Base Color'].__setattr__('default_value',(*c,1)),b.inputs['Metallic'].__setattr__('default_value',1),b.inputs['Roughness'].__setattr__('default_value',r))
mB=mat('pirinc',met((1,.70,.33),.3)); mD=mat('deri',lambda n,l,b:(b.inputs['Base Color'].__setattr__('default_value',(.012,.009,.012,1)),b.inputs['Roughness'].__setattr__('default_value',.6)))
def pearl(n,l,b): b.inputs['Base Color'].default_value=(.92,.90,.86,1); b.inputs['Roughness'].default_value=.12; b.inputs['Coat Weight'].default_value=1
mS=mat('sedef',pearl); mL=mat('cizgi',lambda n,l,b:(b.inputs['Base Color'].__setattr__('default_value',(.35,.62,.52,1)),b.inputs['Roughness'].__setattr__('default_value',1)))
def curve(name,poly,z,h,bev,m,idx=0):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=h/2; cu.bevel_depth=bev; cu.bevel_resolution=4
    for p in (poly.geoms if hasattr(poly,'geoms') else [poly]):
        p=p.simplify(.00008)
        for r in [p.exterior,*p.interiors]:
            q=list(r.coords)[:-1]; s=cu.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True
            for i,(x,y) in enumerate(q): s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new(name,cu); o.location=(0,0,z); cu.materials.append(m); o.pass_index=idx; C.objects.link(o); return o
Q=64
holes=[Point(c['x'],c['y']).buffer(c['r'],quad_segs=Q) for c in M['CEPLER']]; H=unary_union(holes)
rr=lambda w,h,r: box(-w+r,-h+r,w-r,h-r).buffer(r,quad_segs=32)
outer=rr(EN,BOY,.085); inner=unary_union([rr(W+BT,L+BT,.004),*[Point(c['x'],c['y']).buffer(c['r']+.007,quad_segs=Q) for c in M['CEPLER']]])
# masa gövdesi + çuha
curve('yatak',box(-W-BT-.01,-L-BT-.01,W+BT+.01,L+BT+.01).difference(H),-.011,.022,0,mF,1)
wd=outer.difference(inner); ZT=.047
# uzun kenar ve kısa kenar ayrı damar yönü: 45° gönye
gonye=lambda s: Polygon([(-EN-1,s*(BOY+1)),(EN+1,s*(BOY+1)),(EN+1-1.0-EN+0,s*(BOY-EN)),(0,s*(BOY-EN))])
kisa=unary_union([Polygon([(-EN-.5,s*(BOY+.5)),(EN+.5,s*(BOY+.5)),(0,s*(BOY-EN))]) for s in(1,-1)])
g=.0004
curve('uzun',wd.difference(kisa).buffer(-g),-.02,.13,.007,mW); curve('kisa',wd.intersection(kisa).buffer(-g),-.02,.13,.007,mW2)
for o in bpy.data.objects:
    if o.name in('uzun','kisa'): o.location.z=ZT-.065-.007
# ince pirinç filet: ahşap ile bant arasında
fl=rr(W+BT+.0035,L+BT+.0035,.006).difference(rr(W+BT,L+BT,.004)).difference(unary_union([h.buffer(.02) for h in holes])); curve('filet',fl,ZT-.004,.006,.0008,mB)
fl2=rr(EN-.012,BOY-.012,.073).difference(rr(EN-.0138,BOY-.0138,.0712)).difference(unary_union([h.buffer(.02) for h in holes])); curve('filet2',fl2,ZT-.0005,.002,0,mB)
# bantlar: burundan ahşaba yükselen kama
for i,b in enumerate(M['BANTLAR']):
    p=Polygon([b['a'],b['b'],b['jb'],b['ja']]).intersection(box(-W-BT-.0005,-L-BT-.0005,W+BT+.0005,L+BT+.0005)).buffer(-.003,quad_segs=8).buffer(.003,quad_segs=8); q=list(p.exterior.coords)[:-1]; n=len(q)
    nx,ny=b['n']; A=b['a']
    def d(x,y): return -((x-A[0])*nx+(y-A[1])*ny)/BT
    zt=lambda x,y:.0375+.0075*min(1,max(0,d(x,y)))**.6
    vs=[];fs=[]
    ins=list(p.buffer(-.0035,quad_segs=8).exterior.coords)
    # üst yüzey: dış halka biraz aşağıda (yuvarlak burun), iç halka üstte
    from shapely.geometry import LinearRing
    ring=LinearRing(ins); ring0=LinearRing(list(p.buffer(-.016,quad_segs=8).exterior.coords))
    for x,y in q:
        pt=ring0.interpolate(ring0.project(Point(x,y))); vs.append((pt.x,pt.y,.0005))
    for x,y in q: vs.append((x,y,zt(x,y)-.0035))
    for x,y in q:
        pt=ring.interpolate(ring.project(Point(x,y))); vs.append((x*.6+pt.x*.4,y*.6+pt.y*.4,zt(x,y)-.0009))
    for x,y in q:
        pt=ring.interpolate(ring.project(Point(x,y))); vs.append((pt.x,pt.y,zt(pt.x,pt.y)))
    for k in range(3):
        for j in range(n): fs.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
    fs.append(tuple(3*n+j for j in range(n)))
    me=bpy.data.meshes.new('bant'); me.from_pydata(vs,[],fs); me.materials.append(mF2); o=bpy.data.objects.new('bant%d'%i,me); o.pass_index=1; C.objects.link(o)
    for f in me.polygons: f.use_smooth=len(f.vertices)<5
# cepler: deri çanak + pirinç köşelik
for c,h in zip(M['CEPLER'],holes):
    bpy.ops.mesh.primitive_cylinder_add(radius=c['r']+.004,depth=.2,vertices=96,end_fill_type='NOTHING',location=(c['x'],c['y'],-.1-.004)); o=bpy.context.object; o.data.materials.append(mD)
    for f in o.data.polygons: f.use_smooth=True
    bpy.ops.mesh.primitive_circle_add(radius=c['r']+.004,vertices=64,fill_type='NGON',location=(c['x'],c['y'],-.16)); bpy.context.object.data.materials.append(mD)
    inr=box(-W-BT+.004,-L-BT+.004,W+BT-.004,L+BT-.004)
    # deri dudak
    dud=h.buffer(.0105,quad_segs=Q).difference(h.buffer(.001,quad_segs=Q)).difference(inr); curve('dudak',dud.buffer(-.0015),ZT-.012,.02,.003,mD)
    if c['sy']:
        kos=box(*sorted([c['sx']*(EN-.0045),c['sx']*(W-.012)]),0,1) if False else None
        sx,sy=c['sx'],c['sy']; ax,ay=EN-.005,BOY-.005; w1,w2=.128,.128
        pl=rr(ax,ay,.08).intersection(Polygon([(sx*(ax+.1),sy*(ay+.1)),(sx*(ax-w1-.02),sy*(ay+.1)),(sx*(ax-w1),sy*(ay-.0)),(sx*(ax-w1+.012),sy*(ay-.062)),(sx*(ax-.062),sy*(ay-w2+.012)),(sx*(ax),sy*(ay-w2)),(sx*(ax+.1),sy*(ay-w2-.02))]))
    else:
        sx=c['sx']; ax=EN-.005; pl=box(*(sorted([sx*(W+BT+.004),sx*ax])[0],-.092,sorted([sx*(W+BT+.004),sx*ax])[1],.092)).buffer(-.012,quad_segs=16).buffer(.012,quad_segs=16)
    pl=pl.difference(h.buffer(.0115,quad_segs=Q)).difference(box(-W-BT-.001,-L-BT-.001,W+BT+.001,L+BT+.001)); 
    pl=pl if not hasattr(pl,'geoms') else max(pl.geoms,key=lambda g:g.area)
    curve('kosebent',pl.buffer(-.004,quad_segs=12).buffer(.0025,quad_segs=12),ZT-.001,.004,.0024,mB)
    dudb=h.buffer(.0135,quad_segs=Q).difference(h.buffer(.0098,quad_segs=Q)).difference(inr); curve('halka',dudb,ZT+.0005,.002,.0016,mB)
# sedef baklavalar
def dia(x,y,rot):
    p=Polygon([(0,.0125),(.0068,0),(0,-.0125),(-.0068,0)]); p=affinity.translate(affinity.rotate(p,rot,origin=(0,0)),x,y); curve('b',p.buffer(.0016),ZT-.0002,.0012,0,mB); curve('s',p,ZT+.0004,.0012,.0002,mS)
rx=W+BT+AH*.52
for sx in(1,-1):
    for k in(.25,.5,.75,-.25,-.5,-.75): dia(sx*rx,k*L,90)
ry=L+BT+AH*.52
for sy in(1,-1):
    for k in(-.5,0,.5): dia(k*W,sy*ry,0)
# başlangıç çizgisi ve nokta
curve('cizgi',box(-W+.001,M['BAS_Y']-.0011,W-.001,M['BAS_Y']+.0011),.00015,.0002,0,mL,1); curve('nokta',Point(0,L/2).buffer(.006),.00015,.0002,0,mL,1)
# zemin
bpy.ops.mesh.primitive_plane_add(size=8,location=(0,0,-.55)); bpy.context.object.data.materials.append(mP)
# halı: lacivert, altın bordürlü
def hali(n,l,b): b.inputs['Base Color'].default_value=(.030,.030,.095,1); b.inputs['Roughness'].default_value=1; b.inputs['Sheen Weight'].default_value=.6; b.inputs['Sheen Tint'].default_value=(.5,.6,1,1)
curve('hali',rr(EN+.09,BOY+.36,.03),-.545,.008,.003,mat('hali',hali)); 
mG=mat('bordur',lambda n,l,b:(b.inputs['Base Color'].__setattr__('default_value',(.55,.34,.10,1)),b.inputs['Roughness'].__setattr__('default_value',.8)))
for d_,w_ in((.035,.006),(.052,.002)): curve('bord',rr(EN+.09-d_,BOY+.36-d_,.02).difference(rr(EN+.09-d_-w_,BOY+.36-d_-w_,.018)),-.5365,.001,0,mG)
# ışıklar: üç lamba + camgöbeği/pembe kenar ışığı
def area(loc,size,e,c,rot=(0,0,0),sy=None):
    li=bpy.data.lights.new('a','AREA'); li.energy=e; li.color=c; li.size=size
    if sy: li.shape='RECTANGLE'; li.size_y=sy
    o=bpy.data.objects.new('a',li); o.location=loc; o.rotation_euler=rot; C.objects.link(o); li.spread=math.radians(135)
for y in(-.62,0,.62): area((0,y,.66),.20,4.6,(1,.87,.68))
def yon(loc,e,c,size):
    from mathutils import Vector
    li=bpy.data.lights.new('y','AREA'); li.energy=e; li.color=c; li.size=size; o=bpy.data.objects.new('y',li); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); C.objects.link(o)
yon((-2.6,1.6,1.1),42,(.25,.75,1),1.0); yon((2.6,-1.6,1.1),42,(1,.30,.62),1.0)
# yalnız yansımada görünen tavan paneli: pirinç ve cila parlasın
bpy.ops.mesh.primitive_plane_add(size=7,location=(0,0,3)); pn=bpy.context.object
def panel(n,l,b):
    tc=n.new('ShaderNodeTexCoord'); g=n.new('ShaderNodeTexWave'); g.inputs['Scale'].default_value=1.3; g.inputs['Distortion'].default_value=2.5; l.new(tc.outputs['Object'],g.inputs['Vector']); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.10,.09,.16,1); r.color_ramp.elements[1].color=(1,.86,.70,1); l.new(g.outputs['Fac'],r.inputs[0]); e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=.75; l.new(r.outputs[0],e.inputs[0]); o=[x for x in n if x.type=='OUTPUT_MATERIAL'][0]; l.new(e.outputs[0],o.inputs[0])
pn.data.materials.append(mat('panel',panel)); pn.visible_diffuse=False; pn.visible_camera=False; pn.visible_shadow=False; pn.visible_transmission=False
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.13,.30,1); w.node_tree.nodes['Background'].inputs[1].default_value=.22
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; GX,GY=2.4,4.2; cam.ortho_scale=GY; co=bpy.data.objects.new('c',cam); co.location=(0,0,2.5); C.objects.link(co); S.camera=co
S.render.resolution_x=int(GX*PX); S.render.resolution_y=int(GY*PX); S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.device='CPU'; S.render.threads_mode='FIXED'; S.render.threads=2; S.cycles.max_bounces=6
S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_depth='16'
if len(sys.argv)>4: # maske: çuha beyaz, gerisi siyah
    for m in bpy.data.materials:
        n=m.node_tree.nodes; o=[x for x in n if x.type=='OUTPUT_MATERIAL'][0]; e=n.new('ShaderNodeEmission'); v=1 if m.name in('cuha','cizgi','cuhabant') else 0; e.inputs[0].default_value=(v,v,v,1); m.node_tree.links.new(e.outputs[0],o.inputs[0])
    for o in list(bpy.data.objects):
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    w.node_tree.nodes['Background'].inputs[1].default_value=0; S.view_settings.view_transform='Raw'; S.cycles.use_denoising=False; S.cycles.max_bounces=0
if os.environ.get('KESIT'):
    a=[float(x) for x in os.environ['KESIT'].split(',')]; S.render.use_border=True; S.render.use_crop_to_border=True; S.render.border_min_x,S.render.border_max_x,S.render.border_min_y,S.render.border_max_y=a
S.render.filepath=OUT; bpy.ops.render.render(write_still=True)
