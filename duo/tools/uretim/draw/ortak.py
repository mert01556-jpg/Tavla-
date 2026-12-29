import bpy, math, random
def temiz(w,h,s,seffaf=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=s; sc.cycles.use_denoising=True; sc.cycles.device='CPU'
    sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.resolution_x=w; sc.render.resolution_y=h; sc.render.resolution_percentage=100
    sc.render.film_transparent=seffaf; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
    sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
    sc.cycles.max_bounces=5
    w_=bpy.data.worlds.new('w'); sc.world=w_; w_.use_nodes=True; return sc
def hexc(c):
    c=c.lstrip('#'); v=[int(c[i:i+2],16)/255 for i in (0,2,4)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in v)+(1,)
def kagit(ad,c,bump=.25,olcek=70,rough=.92):
    m=bpy.data.materials.new(ad); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    try: b.inputs['Specular IOR Level'].default_value=.2
    except: pass
    t=n.new('ShaderNodeTexCoord'); no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=olcek; no.inputs['Detail'].default_value=8; no.inputs['Roughness'].default_value=.7
    l.new(t.outputs['Object'],no.inputs['Vector']); bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.02; l.new(no.outputs['Fac'],bu.inputs['Height']); l.new(bu.outputs['Normal'],b.inputs['Normal'])
    hs=n.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=hexc(c); mr=n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=.86; mr.inputs['To Max'].default_value=1.14; l.new(no.outputs['Fac'],mr.inputs['Value']); l.new(mr.outputs['Result'],hs.inputs['Value']); l.new(hs.outputs['Color'],b.inputs['Base Color'])
    return m
def mat(ad,c,rough=.4,metal=0,emit=0,trans=0,coat=0):
    m=bpy.data.materials.new(ad); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=hexc(c); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=hexc(c); b.inputs['Emission Strength'].default_value=emit
    if trans: b.inputs['Transmission Weight'].default_value=trans
    return m
def kes(halkalar,z,m,kalin=.03,bev=.012):
    cu=bpy.data.curves.new('k','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=kalin; cu.bevel_depth=bev; cu.bevel_resolution=1
    for p in halkalar:
        s=cu.splines.new('POLY'); s.points.add(len(p)-1)
        for q,(x,y) in zip(s.points,p): q.co=(x,y,0,1)
        s.use_cyclic_u=True
    o=bpy.data.objects.new('k',cu); bpy.context.collection.objects.link(o); o.location.z=z; cu.materials.append(m); return o
def alan(yer,hedef,boy,guc,renk):
    d=bpy.data.lights.new('a','AREA'); d.energy=guc; d.color=renk; d.size=boy; o=bpy.data.objects.new('a',d); bpy.context.collection.objects.link(o); o.location=yer
    from mathutils import Vector
    o.rotation_euler=(Vector(hedef)-Vector(yer)).to_track_quat('-Z','Y').to_euler(); return o
