import bpy, math, random, sys
from mathutils import Vector
MASK = sys.argv[1]=='mask'; OUT=sys.argv[2]; S=int(sys.argv[3]) if len(sys.argv)>3 else 48
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
COL,ROW=8,4; CW,CH=1.0,1.5
def lin(h): h=h.lstrip('#'); return tuple((lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in(0,2,4))
def mat(n,c,emit=None,rough=.6):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial')
    if MASK: b=nt.nodes.new('ShaderNodeEmission'); b.inputs[0].default_value=(*(emit or (0,0,0)),1)
    else:
        b=nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Subsurface Weight'].default_value=0
    nt.links.new(b.outputs[0],o.inputs[0]); return m
shirt=mat('shirt',(.86,.86,.86),(1,0,0)); stick=mat('stick',(1,1,1),(0,1,0)); scarf=mat('scarf',(.95,.95,.95),(1,0,1)); stripe=mat('stripe',(.95,.95,.97))
SK=[mat('s%d'%i,lin(c)) for i,c in enumerate(('#ffd2b0','#e0a070','#b87850','#f4bf96'))]; HR=[mat('h%d'%i,lin(c)) for i,c in enumerate(('#2a1a18','#6a3d22','#1b1b26','#c08a3a'))]; eye=mat('eye',(.02,.015,.03)); mouth=mat('mo',(.25,.03,.05))
def add(o,m): o.data.materials.clear(); o.data.materials.append(m); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def sph(r,m,p,s=(1,1,1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=18,radius=r,location=p); o=bpy.context.object; o.scale=s; return add(o,m)
def tube(ps,r,m):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=5; cu.use_fill_caps=True; s=cu.splines.new('NURBS' if len(ps)>2 else 'POLY'); s.points.add(len(ps)-1)
    for q,p in zip(s.points,ps): q.co=(*p,1)
    if len(ps)>2: s.use_endpoint_u=True; s.order_u=3
    o=bpy.data.objects.new('t',cu); sc.collection.objects.link(o); cu.materials.append(m)
    for e in(ps[0],ps[-1]): sph(r,m,e)
    return o
for r in range(ROW):
    for c in range(COL):
        X=c*CW; Z=-r*CH; sk=SK[r]; hr=HR[r]; hop=.10 if c in(1,4,5) else 0; lean=(.03,-.03,.04,0,-.02,.02,0,0)[c]
        P=lambda x,z,y=0: (X+x,y,Z+z+hop)
        # gövde
        sph(.235,shirt,P(0,.30),(1,.82,1.42)); sph(.215,shirt,P(0,.12),(1,.85,1.2))
        tube([P(-.225,.27,-.02),P(-.232,.36,-.06)],.012,stripe) if 0 else None
        # baş
        hx=lean; sph(.200,sk,P(hx,.80,-.03),(1,.95,1.02)); 
        if r==0: sph(.208,hr,P(hx,.845,.035),(1.03,.95,1.0))
        elif r==1: sph(.208,hr,P(hx,.845,.04),(1.04,.95,1)); sph(.085,hr,P(hx,1.06,.05))
        elif r==2: sph(.205,hr,P(hx,.84,.05),(1.05,.95,1)); [sph(.075,hr,P(hx+.17*math.cos(a),.90+.13*math.sin(a),-.03)) for a in(0,.6,1.2,1.8,2.4,3.1)]
        else: sph(.210,hr,P(hx,.83,.06),(1.12,.9,1.05)); [sph(.10,hr,P(hx+s*.17,.70,.06),(1,1,1.7)) for s in(-1,1)]
        for s in(-1,1): sph(.026,eye,P(hx+s*.075,.81,-.215),(1,.5,1.35))
        big=c in(1,4,5,6); sph(.05 if big else .032,mouth,P(hx,.715,-.205),(1.1,.5,.9 if big else .35))
        # kollar
        def arm(s,e,h,m=shirt): tube([P(s*.20,.52,-.02),e,h],.062,m); sph(.066,sk,h)
        if c==0:   # sakin
            for s in(-1,1): arm(s,P(s*.29,.34,-.08),P(s*.22,.16,-.16))
        elif c==1: # kollar havada
            for s in(-1,1): arm(s,P(s*.36,.72,-.03),P(s*.30,1.10,-.04))
        elif c==2: # ışık çubuğu
            arm(-1,P(-.30,.34,-.08),P(-.20,.18,-.16)); arm(1,P(.35,.62,-.05),P(.30,.92,-.10)); tube([P(.29,.90,-.12),P(.36,1.30,-.12)],.036,stick)
        elif c==3: # alkış
            for s in(-1,1): arm(s,P(s*.30,.40,-.16),P(s*.045,.52,-.32))
        elif c==4: # kucak açık
            for s in(-1,1): arm(s,P(s*.38,.58,-.04),P(s*.44,.90,-.08))
        elif c==5: # atkı
            for s in(-1,1): arm(s,P(s*.38,.70,-.03),P(s*.36,1.06,-.06))
            tube([P(-.45,.98,-.08),P(-.36,1.08,-.08),P(0,1.12,-.08),P(.36,1.08,-.08),P(.45,.98,-.08)],.055,scarf); tube([P(-.10,1.115,-.11),P(.10,1.115,-.11)],.052,stripe)
        elif c==6: # bağırma
            for s in(-1,1): arm(s,P(s*.31,.50,-.14),P(s*.12,.69,-.24))
        else:      # eyvah
            for s in(-1,1): arm(s,P(s*.40,.72,-.02),P(s*.17,.95,-.12))
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=max(COL*CW,ROW*CH); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
cx=(COL-1)*CW/2; cz=-(ROW-1)*CH/2+CH/2-.12; co.location=(cx,-20,cz); co.rotation_euler=(math.pi/2,0,0)
def sun(e,c,rot,a=.2): l=bpy.data.lights.new('l','SUN'); l.energy=e; l.color=c; l.angle=a; o=bpy.data.objects.new('l',l); o.rotation_euler=rot; sc.collection.objects.link(o)
sun(2.6,(1,.97,.93),(math.radians(48),0,math.radians(-22)),.3); sun(2.2,(.75,.85,1),(math.radians(-70),0,math.radians(20)),.5)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.46,.72,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
sc.render.engine='CYCLES'; sc.cycles.samples=4 if MASK else S; sc.cycles.use_denoising=not MASK; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.film_transparent=True; sc.cycles.max_bounces=3
sc.render.resolution_x=768; sc.render.resolution_y=576; sc.view_settings.view_transform='Standard'; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
if MASK: sc.view_settings.view_transform='Raw'
sc.render.filepath=OUT; bpy.ops.render.render(write_still=True)
