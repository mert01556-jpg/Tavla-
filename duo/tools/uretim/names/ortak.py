import bpy, math, random, sys, os
from mathutils import Vector
PH='/tmp/duo-uretim/names/ph/'; OUT='/tmp/duo-uretim/names/out/'
def sifirla(w,h,samples=72,saydam=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=samples; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6
    s.render.threads_mode='FIXED'; s.render.threads=3; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=saydam; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if saydam else 'RGB'
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.05,.07,.18,1); W.node_tree.nodes['Background'].inputs[1].default_value=.55; return s
def hexc(h): h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in v)+(1,)
def mat(ad,renk='#888888',rough=.45,metal=0,em=0,emc=None,coat=0,sss=0):
    m=bpy.data.materials.new(ad); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; I=b.inputs; I['Base Color'].default_value=hexc(renk); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08
    if em: I['Emission Color'].default_value=hexc(emc or renk); I['Emission Strength'].default_value=em
    if sss: I['Subsurface Weight'].default_value=sss
    return m
def doku(m,ad,olcek=(1,1,1),don=0,nor=.6,renk=None,fac=0):
    t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=olcek; mp.inputs['Rotation'].default_value=(0,0,don); L.new(tc.outputs['Object'],mp.inputs[0])
    def im(k,cs):
        n=N.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(PH+f'{ad}_{k}.jpg'); n.image.colorspace_settings.name=cs; n.projection='BOX'; n.projection_blend=.2; L.new(mp.outputs[0],n.inputs[0]); return n
    d=im('Diffuse','sRGB'); out=d.outputs[0]
    if renk:
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=fac or 1; mx.inputs[7].default_value=hexc(renk); L.new(out,mx.inputs[6]); out=mx.outputs[2]
    L.new(out,b.inputs['Base Color']); L.new(im('Rough','Non-Color').outputs[0],b.inputs['Roughness']); nm=N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=nor; L.new(im('nor_gl','Non-Color').outputs[0],nm.inputs[1]); L.new(nm.outputs[0],b.inputs['Normal']); return m
def koy(o,m=None,yum=True):
    if m: o.data.materials.append(m)
    if yum and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def kutu(w,d,h,loc,m,bev=.05,seg=4,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.scale=(w,d,h); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    return koy(o,m)
def sil(r,h,loc,m,rot=(0,0,0),v=48,bev=.02,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=loc,rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=v,location=loc,rotation=rot)
    o=bpy.context.object
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=.8
    koy(o,m)
    return o
def top(r,loc,m,sc=(1,1,1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=48,ring_count=24,location=loc); o=bpy.context.object; o.scale=sc; return koy(o,m)
def torna(prof,loc,m,rot=(0,0,0),n=64):
    v=[];f=[]
    for i in range(n):
        a=i*2*math.pi/n
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    k=len(prof)
    for i in range(n):
        for j in range(k-1): a=i*k+j; b=((i+1)%n)*k+j; f.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; return koy(o,m)
def isik(tip,loc,guc,renk,boy=1,hedef=(0,0,0)):
    l=bpy.data.lights.new('l',tip); l.energy=guc; l.color=hexc(renk)[:3]
    if tip=='AREA': l.size=boy
    elif tip!='SUN': l.shadow_soft_size=boy
    o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(hedef)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def yazi(s,loc,boy,m,rot=(math.pi/2,0,0),ex=.04,bev=.012,font='baloo.ttf'):
    c=bpy.data.curves.new('y','FONT'); c.body=s; c.size=boy; c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=ex; c.bevel_depth=bev; c.bevel_resolution=3
    c.font=bpy.data.fonts.load('/tmp/duo-uretim/names/art/'+font); o=bpy.data.objects.new('y',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; c.materials.append(m); return o
def yolrect(w,h,r,n=12):
    p=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return p
def plaka(yol,der,loc,m,delik=(),bev=.03):
    """XZ düzleminde dış çizgi + delikler; y'de kalınlık"""
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=der/2; c.bevel_depth=bev; c.bevel_resolution=4
    for pts in [yol,*delik]:
        s=c.splines.new('POLY'); s.points.add(len(pts)-1)
        for i,(x,y) in enumerate(pts): s.points[i].co=(x,y,0,1)
        s.use_cyclic_u=True
    o=bpy.data.objects.new('p',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(math.pi/2,0,0); c.materials.append(m); return o
def cerceve(w,h,r,kal,loc,m,cap=.05):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=cap; c.bevel_resolution=6; s=c.splines.new('POLY'); P=yolrect(w,h,r); s.points.add(len(P)-1)
    for i,(x,y) in enumerate(P): s.points[i].co=(x,y,0,1)
    s.use_cyclic_u=True; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(math.pi/2,0,0); o.scale=(1,1,kal); c.materials.append(m); return o
def kalem(loc,rot,renk,boy=2.6,r=.11):
    e=bpy.data.objects.new('k',None); bpy.context.collection.objects.link(e); g=mat('kg',renk,.28,coat=.6); ah=mat('ka','#e9c493',.6); uc=mat('ku',renk,.4); me=mat('km','#d9b56a',.25,1); si=mat('ks','#ff8fa8',.6)
    P=[]
    a=sil(r,boy,(0,0,0),g,v=6,bev=.012); a.data.polygons.foreach_set('use_smooth',[False]*len(a.data.polygons)); P.append(a)
    P.append(sil(r*.98,.34,(0,0,boy/2+.17),ah,r2=r*.34,bev=0)); P.append(sil(r*.34,.12,(0,0,boy/2+.40),uc,r2=.004,bev=0)); P.append(sil(r*1.03,.2,(0,0,-boy/2-.08),me,bev=.01)); P.append(sil(r*.96,.2,(0,0,-boy/2-.26),si,bev=.05))
    for o in P: o.parent=e
    e.location=loc; e.rotation_euler=rot; return e
def cam_orto(loc,hedef,olcek):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=olcek; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(hedef)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def cam(loc,hedef,mm=50):
    c=bpy.data.cameras.new('c'); c.lens=mm; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(hedef)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def ciz(ad): s=bpy.context.scene; s.render.filepath=OUT+ad; bpy.ops.render.render(write_still=True)
