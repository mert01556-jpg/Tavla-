import bpy, math, sys, os, numpy as np
from mathutils import Vector
R='/tmp/duo-uretim/secrets/'
def reset(w,h,spp,alpha=False):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True
    try: s.cycles.denoiser='OPENIMAGEDENOISE'
    except: pass
    s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.max_bounces=6
    s.render.threads_mode='FIXED'; s.render.threads=2
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=alpha
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'
    w_=bpy.data.worlds.new('w'); s.world=w_; w_.use_nodes=True; w_.node_tree.nodes['Background'].inputs[0].default_value=(.02,.025,.06,1); w_.node_tree.nodes['Background'].inputs[1].default_value=1
    return s
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mat(name,col=(.8,.8,.8),rough=.5,metal=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    for a,v in k.items():
        n=a.replace('_',' ')
        if n in b.inputs: b.inputs[n].default_value=v
    return m
def img(p,nc=False):
    i=bpy.data.images.load(p); 
    if nc: i.colorspace_settings.name='Non-Color'
    return i
def pbr(name,tex,scale=1,tint=None,rough=1,bump=1,rot=0,sat=1,val=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(scale,scale,scale); mp.inputs['Rotation'].default_value=(0,0,rot); L.new(tc.outputs['Object'],mp.inputs[0])
    def T(f,nc):
        t=N.new('ShaderNodeTexImage'); t.image=img(R+f'ph/{tex}/{f}.jpg',nc); L.new(mp.outputs[0],t.inputs[0]); return t
    d=T('Diffuse',False); hs=N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=sat; hs.inputs['Value'].default_value=val; L.new(d.outputs[0],hs.inputs['Color']); c=hs.outputs[0]
    if tint: 
        mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; L.new(c,mx.inputs[6]); mx.inputs[7].default_value=(*tint,1); c=mx.outputs[2]
    L.new(c,b.inputs['Base Color']); r=T('Rough',True); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=rough; L.new(r.outputs[0],mu.inputs[0]); L.new(mu.outputs[0],b.inputs['Roughness'])
    n=T('nor_gl',True); nm=N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value=bump; L.new(n.outputs[0],nm.inputs[1]); L.new(nm.outputs[0],b.inputs['Normal']); return m
def rbox(name,sx,sy,sz,r=.03,seg=5,loc=(0,0,0),rot=(0,0,0),m=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bv=o.modifiers.new('b','BEVEL'); bv.width=r; bv.segments=seg; 
    for p in o.data.polygons: p.use_smooth=True
    if m: o.data.materials.append(m)
    return o
def rplate(name,w,h,t,rad,m,loc=(0,0,0),rot=(0,0,0),bev=.01):
    """köşesi yuvarlak levha (xy düzleminde)"""
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=t/2; c.bevel_depth=bev; c.bevel_resolution=3
    pts=[]
    for cx,cy,a0 in[(w/2-rad,h/2-rad,0),(-w/2+rad,h/2-rad,90),(-w/2+rad,-h/2+rad,180),(w/2-rad,-h/2+rad,270)]:
        for i in range(9): a=math.radians(a0+i*90/8); pts.append((cx+rad*math.cos(a),cy+rad*math.sin(a)))
    s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for p,q in zip(s.points,pts): p.co=(*q,0,1)
    o=link(bpy.data.objects.new(name,c)); o.location=loc; o.rotation_euler=rot
    if m: c.materials.append(m)
    return o
def tube(name,pts,r,m,cyc=False,poly=False):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; s=c.splines.new('POLY' if poly else 'NURBS'); s.points.add(len(pts)-1); s.use_cyclic_u=cyc
    for p,q in zip(s.points,pts): p.co=(*q,1)
    if not poly: s.use_endpoint_u=not cyc; s.order_u=3
    o=link(bpy.data.objects.new(name,c)); c.materials.append(m); return o
def lathe(name,prof,m,loc=(0,0,0),rot=(0,0,0),n=64):
    v=[];f=[]
    for r,z in prof:
        for i in range(n): a=2*math.pi*i/n; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(prof)-1):
        for i in range(n): f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); o=link(bpy.data.objects.new(name,me)); o.location=loc; o.rotation_euler=rot
    for p in me.polygons: p.use_smooth=True
    me.materials.append(m); return o
def heart(s=1,n=48):
    return [(s*.0625*16*math.sin(t)**3, s*.0625*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in [2*math.pi*i/n for i in range(n)]]
def flat(name,pts,t,m,loc,rot=(0,0,0),bev=.004):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=t; c.bevel_depth=bev; s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
    for p,q in zip(s.points,pts): p.co=(*q,0,1)
    o=link(bpy.data.objects.new(name,c)); o.location=loc; o.rotation_euler=rot; c.materials.append(m); return o
def area(loc,to,size,e,col,shape='DISK'):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.color=col; l.size=size; l.shape=shape; o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc,e,col,r=.05):
    l=bpy.data.lights.new('p','POINT'); l.energy=e; l.color=col; l.shadow_soft_size=r; o=link(bpy.data.objects.new('p',l)); o.location=loc; return o
def cam(loc,to,lens=50,ortho=None,up='Y'):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_fit='VERTICAL'
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    o=link(bpy.data.objects.new('c',c)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z',up).to_euler(); bpy.context.scene.camera=o; return o
def gltf(n,loc=(0,0,0),rot=0,size=1,tilt=(0,0)):
    before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=R+f'ph/{n}/{n}.gltf'); new=[o for o in bpy.data.objects if o not in before]
    e=link(bpy.data.objects.new(n,None)); mn=Vector((9e9,)*3); mx=-mn; bpy.context.view_layer.update()
    for o in new:
        if o.type=='MESH':
            for c in o.bound_box:
                p=o.matrix_world@Vector(c); mn=Vector(map(min,mn,p)); mx=Vector(map(max,mx,p))
    s=size/max(mx-mn); ctr=(mn+mx)/2; ctr.z=mn.z
    for o in new:
        if o.parent is None: o.parent=e
    e.scale=(s,)*3; import mathutils
    rotm=mathutils.Euler((tilt[0],tilt[1],rot)).to_matrix(); e.rotation_euler=(tilt[0],tilt[1],rot); e.location=Vector(loc)-rotm@(ctr*s); return e,new,(mx-mn)*s
def render(p): 
    s=bpy.context.scene; s.render.filepath=R+p; bpy.ops.render.render(write_still=True); print('OK',p)
def book(loc=(0,0,0),rot=0,W=1.5,H=2.1,T=.3,leather=None,gold=None,paper=None,ribbon=None):
    """Kapalı deri defter; sırtı solda. Döner: boş nesne"""
    e=link(bpy.data.objects.new('book',None)); P=[]
    P.append(rplate('back',W,H,.035,.07,leather,(0,0,.03))); P.append(rplate('front',W,H,.035,.07,leather,(0,0,T)))
    sp=rbox('spine',.12,H,T+.03,.055,6,(-W/2+.03,0,T/2+.015),m=leather); P.append(sp)
    for i in range(16): z=.055+i*(T-.075)/16; P.append(rbox('pg',W-.13-(i%3)*.004,H-.12-(i%2)*.006,(T-.075)/16*.86,.002,1,(.0+(i%2)*.004,0,z+.006),m=paper))
    for y in(-.66,-.33,.33,.66): P.append(rbox('band',.15,.05,T+.055,.02,4,(-W/2+.035,y*H/2*1.1,T/2+.015),m=leather))
    # altın çerçeve + kalpli kilit
    z=T+.042
    def rr(w,h,r): 
        o=[]
        for cx,cy,a0 in[(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
            for i in range(7): a=math.radians(a0+i*15); o.append((cx+.06+r*math.cos(a),cy+r*math.sin(a),z))
        return o
    P.append(tube('g1',rr(W-.3,H-.22,.05),.007,gold,True,True)); P.append(tube('g2',rr(W-.38,H-.30,.12),.0035,gold,True,True))
    for sx in(-1,1):
        for sy in(-1,1): P.append(flat('c',[(p[0],p[1]) for p in heart(.055)],.003,gold,(.06+sx*(W/2-.27),sy*(H/2-.23),z)))
    # köşe metalleri
    for sx,sy in((1,1),(1,-1)):
        q=[(0,0),(-.2,0),(-.2,-.02),(-.12,-.06),(-.06,-.12),(-.02,-.2),(0,-.2)]; P.append(flat('mt',[(x*1,y*sy) for x,y in q],.004,gold,(sx*(W/2-.002),sy*(H/2-.002),z-.004),bev=.006))
    # iki kalp
    P.append(tube('h1',[(p[0]-.09+.06,p[1]+.12,z+.004) for p in heart(.24)],.012,gold,True,True)); P.append(tube('h2',[(p[0]+.13+.06,p[1]+.02,z+.006) for p in heart(.2)],.012,gold,True,True))
    if ribbon:
        pts=[(.32,-H/2+.1,T-.03),(.33,-H/2-.03,T-.05),(.36,-H/2-.16,.06),(.3,-H/2-.3,.02),(.37,-H/2-.44,.015)]
        c=bpy.data.curves.new('rb','CURVE'); c.dimensions='3D'; c.extrude=.045; c.bevel_depth=.003; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3
        for p,q in zip(s.points,pts): p.co=(*q,1); p.tilt=math.pi/2
        o=link(bpy.data.objects.new('rb',c)); c.materials.append(ribbon); c.twist_mode='Z_UP'; P.append(o)
    for o in P: o.parent=e
    e.location=loc; e.rotation_euler=(0,0,rot); return e
def pen(loc,rot,L=1.25,body=None,gold=None,steel=None,tilt=0):
    e=link(bpy.data.objects.new('pen',None)); r=.055; pr=[(0,0),(.03,.004),(r*.82,.03),(r*.95,.12),(r,.3),(r,.72),(r*.93,.8),(r*.74,.92),(r*.7,.98),(0,.985)]
    b=lathe('b',[(a,z*L) for a,z in pr],body); b.parent=e
    for z,w in((.28,.02),(.31,.008),(.79,.012),(.965,.012)):
        g=lathe('g',[(r*1.0,(z-w)*L),(r*1.09,(z-w*.6)*L),(r*1.09,(z+w*.6)*L),(r*.8,(z+w)*L)],gold); g.parent=e
    nib=flat('nib',[(-.03,0),(-.034,.09),(-.012,.2),(0,.24),(.012,.2),(.034,.09),(.03,0)],.004,gold,(0,.02,L*.98),(math.pi/2,0,0),.004); nib.parent=e
    clip=rbox('clip',.022,.018,.42,.006,2,(0,-r*1.35,L*.2),m=gold); clip.parent=e
    e.location=loc; e.rotation_euler=(math.pi/2+tilt,0,rot); return e
