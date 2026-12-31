import bpy, math, sys
from mathutils import Vector
OUT=sys.argv[1]; SPP=int(sys.argv[2]); which=sys.argv[3].split(',')
def rgb(h): 
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def scene(px,half):
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.render.threads_mode='FIXED'; S.render.threads=2; S.render.film_transparent=True; S.view_settings.view_transform='Standard'; S.render.resolution_x=S.render.resolution_y=px; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.cycles.max_bounces=6
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co; a=math.radians(70); F=Vector((0,math.cos(a),-math.sin(a))); co.location=-F*263; co.rotation_euler=F.to_track_quat('-Z','Y').to_euler(); cam.sensor_width=36; cam.lens=36*263/(2*half); cam.clip_end=5000   # yarı görüş = half birim, tabanın merkezi ortada
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=rgb('#1a2450'); w.node_tree.nodes['Background'].inputs[1].default_value=.6
    def area(loc,size,e,c):
        l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=rgb(c)[:3]; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o)
    area((-30,40,60),34,26000,'#e8f2ff'); area((46,18,30),20,9000,'#ffd9ee'); area((0,-50,34),26,6000,'#bcd0ff'); area((0,60,16),50,9000,'#9fd8ff'); return S
def mat(col,rough=.3,metal=0,em=None,es=0,coat=0,trans=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=rgb(col); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.04; p.inputs['Transmission Weight'].default_value=trans
    if em: p.inputs['Emission Color'].default_value=rgb(em); p.inputs['Emission Strength'].default_value=es
    return m
def lathe(prof,m,seg=96):
    v=[];f=[];K=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg; v+=[(r*math.cos(a),r*math.sin(a),z) for r,z in prof]
    for i in range(seg):
        j=(i+1)%seg
        for k in range(K-1): f.append([i*K+k,j*K+k,j*K+k+1,i*K+k+1])
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    o=bpy.data.objects.new('l',me); bpy.context.scene.collection.objects.link(o); mo=o.modifiers.new('e','EDGE_SPLIT'); mo.split_angle=math.radians(38); return o
def torus(R,r,z,m): bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=(0,0,z),major_segments=96); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
def heart(z,s,m,h=.25):
    c=bpy.data.curves.new('h','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=h; c.bevel_depth=.05; sp=c.splines.new('POLY'); P=[]
    for i in range(60): t=2*math.pi*i/60; P.append((16*math.sin(t)**3/17*s,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+2)/17*s))
    sp.points.add(59); 
    for q,p in zip(sp.points,P): q.co=(p[0],p[1],0,1)
    sp.use_cyclic_u=True; o=bpy.data.objects.new('h',c); o.location=(0,0,z); bpy.context.scene.collection.objects.link(o); c.materials.append(m)
if 'mallet' in which:
    for n,(c,d,e) in {'a':('#22b8e8','#0b4f86','#6fe6ff'),'b':('#ff4f9e','#8a1450','#ff8fc8')}.items():
        S=scene(384,11.5); body=mat(c,.22,0,coat=1); dark=mat(d,.28,.2,coat=1); neon=mat('#ffffff',.3,em=e,es=9); chrome=mat('#dfe8ff',.12,1)
        # taban halkası (r=8.2), iç çanak, sap
        lathe([(0,.35),(7.9,.35),(8.2,.8),(8.2,2.3),(8.0,2.9),(7.55,3.2),(7.0,3.1),(6.6,2.6),(6.2,1.7),(5.4,1.25),(4.2,1.2),(3.7,1.5)],body)
        torus(8.18,.17,1.35,neon); torus(6.05,.2,1.62,neon)
        lathe([(3.9,1.2),(3.65,1.8),(3.3,3.2),(3.15,4.8),(3.45,6.0),(3.9,6.7),(4.05,7.4),(3.8,8.1),(3.1,8.6),(2.6,8.7),(2.5,8.5),(0,8.5)],dark)
        torus(3.98,.13,7.35,chrome); torus(2.75,.14,8.72,neon); heart(8.6,1.75,neon,.2)
        S.render.filepath=f'{OUT}/mallet-{n}.png'; bpy.ops.render.render(write_still=True); print('OK mallet',n,flush=True)
if 'puck' in which:
    S=scene(256,7.4); body=mat('#e9eefc',.2,0,coat=1); core=mat('#2b2f55',.25,.3,coat=1); neon=mat('#ffffff',.3,em='#ffffff',es=5)
    lathe([(0,.2),(5.1,.2),(5.4,.5),(5.4,1.5),(5.15,1.85),(4.7,1.95),(4.35,1.8),(4.2,1.55)],body); lathe([(4.25,1.6),(3.6,1.62),(3.2,1.75),(0,1.8)],core); torus(3.75,.16,1.72,neon); heart(1.95,2.0,neon,.12)
    S.render.filepath=f'{OUT}/puck.png'; bpy.ops.render.render(write_still=True); print('OK puck',flush=True)
