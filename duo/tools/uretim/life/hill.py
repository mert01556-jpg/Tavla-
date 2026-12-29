import bpy, math, sys, os
from mathutils import Vector
OUT='/tmp/duo-uretim/life/r/'
S=bpy.context.scene
def reset(res=(512,512), samples=96, transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global S; S=bpy.context.scene
    S.render.engine='CYCLES'; S.cycles.samples=samples; S.cycles.use_denoising=True; S.render.threads_mode='FIXED'; S.render.threads=2
    S.render.film_transparent=transparent; S.render.resolution_x,S.render.resolution_y=res
    S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy' 
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.07,.2,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
def mat(name,col,rough=.3,metal=0,emit=None,es=0,trans=0,coat=0,sss=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    b.inputs['Transmission Weight'].default_value=trans; b.inputs['Coat Weight'].default_value=coat; b.inputs['Subsurface Weight'].default_value=sss
    return m
def area(loc,energy,size,col=(1,1,1),target=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.energy=energy; l.size=size; l.color=col; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def cam(loc,target=(0,0,0),lens=60,ortho=None):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.lens=lens
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    S.camera=o; return o
def render(n): S.render.filepath=OUT+n+'.png'; bpy.ops.render.render(write_still=True); print('ok',n,flush=True)
def add(o,m,smooth=True):
    if m: o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    return o
def heart_curve(scale=1,depth=.18,bevel=.22,m=None,n=64):
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth; cu.bevel_depth=bevel; cu.bevel_resolution=10
    sp=cu.splines.new('POLY'); sp.points.add(n-1); sp.use_cyclic_u=True
    for i in range(n):
        t=2*math.pi*i/n; x=16*math.sin(t)**3; y=13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)
        sp.points[i].co=(x/17*scale,(y+2)/17*scale,0,1)
    o=bpy.data.objects.new('h',cu); S.collection.objects.link(o); 
    if m: cu.materials.append(m)
    return o
def puffy_heart(m,scale=1):
    # gerçek hacimli kalp: küre noktalarını kalp şekline taşı
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); o=bpy.context.object
    for v in o.data.vertices:
        x,y,z=v.co; a=math.atan2(x,z); r=math.sqrt(x*x+z*z)
        t=a; hx=16*math.sin(t)**3/17; hz=(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+2)/17
        k=r; v.co=(hx*k*scale, y*.55*scale*(1), hz*k*scale)
    md=o.modifiers.new('s','SMOOTH'); md.factor=.5; md.iterations=14
    return add(o,m)
def light3(k=1):
    area((-3,-4,4),420*k,2.5,(1,.95,.9)); area((4,-2,1.5),220*k,2,(.45,.75,1)); area((-4,1,-1),180*k,2,(1,.4,.75)); area((0,4,4),380*k,2,(1,.9,1))
what=sys.argv[1:]
if 'hearts' in what:
    for n,c,e in [('heart-a',(.03,.42,.85),(.05,.55,1)),('heart-b',(.93,.07,.3),(1,.1,.4)),('heart-g',(1,.45,.05),(1,.42,.05))]:
        reset((384,384)); S.view_settings.view_transform='Standard'; S.view_settings.look='None'; light3(.42); puffy_heart(mat(n,c,.2,.0,e,.16,0,1,0)); cam((0,-6.4,.9),(0,0,-.05),88); render(n)
if 'medal' in what:
    def medal(n,gold,face,em=0):
        reset((400,400)); S.view_settings.view_transform='Standard'; S.view_settings.look='None'; light3(.35)
        nt=S.world.node_tree; tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); mp=nt.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1; nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs[2],mp.inputs[0]); nt.links.new(mp.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],nt.nodes['Background'].inputs[0]); e=cr.color_ramp; e.elements[0].color=(.16,.1,.2,1); e.elements[1].color=(1,.97,.9,1); e.elements.new(.45).color=(.35,.3,.4,1); e.elements.new(.6).color=(1,.95,.88,1); nt.nodes['Background'].inputs[1].default_value=1.0
        mg=mat('g',gold,.22,1); mf=mat('f',face,.35,.25,face,em,0,1)
        # 16 dilimli çiçek kenarlı madalya
        cu=bpy.data.curves.new('m','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.12; cu.bevel_depth=.07; cu.bevel_resolution=5
        N=192; sp=cu.splines.new('POLY'); sp.points.add(N-1); sp.use_cyclic_u=True
        for i in range(N):
            t=2*math.pi*i/N; r=1.42+.07*math.cos(t*12); sp.points[i].co=(r*math.cos(t),r*math.sin(t),0,1)
        o=bpy.data.objects.new('m',cu); S.collection.objects.link(o); cu.materials.append(mg); o.rotation_euler=(math.pi/2,0,0)
        bpy.ops.mesh.primitive_torus_add(major_radius=1.13,minor_radius=.085,major_segments=96,minor_segments=24,location=(0,-.2,0),rotation=(math.pi/2,0,0)); add(bpy.context.object,mg)
        bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=1.12,depth=.06,location=(0,-.17,0),rotation=(math.pi/2,0,0)); add(bpy.context.object,mf,False)
        for i in range(24):
            a=2*math.pi*i/24; bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.038,location=(1.29*math.cos(a),-.2,1.29*math.sin(a))); add(bpy.context.object,mg)
        cam((0,-9,1.6),(0,0,0),92); render(n)
    medal('medal',(1,.6,.2),(.05,.08,.4),.1); medal('medal-off',(.2,.25,.46),(.02,.03,.12)); medal('medal-ready',(1,.6,.2),(.8,.08,.3),.15)
if 'lantern' in what:
    def lant(n,lit):
        reset((320,440)); S.view_settings.view_transform='Standard'; S.view_settings.look='None'; light3(.3 if lit else .4); mm=mat('b',(.75,.42,.16),.3,1); 
        gl=mat('gl',(1,.75,.4) if lit else (.7,.8,1),.05,0,(1,.42,.06),1.0 if lit else .0,.0 if lit else .6); gl.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.42 if lit else .35
        # kavanoz
        prof=[(.0,-1.05),(.62,-1.05),(.78,-.95),(.84,-.75),(.84,.45),(.78,.68),(.58,.82),(.55,.95)]
        def lathe(p,m,nn=64):
            vs=[];fs=[]
            for r,z in p:
                for i in range(nn): a=2*math.pi*i/nn; vs.append((r*math.cos(a),r*math.sin(a),z))
            for j in range(len(p)-1):
                for i in range(nn): i2=(i+1)%nn; fs.append((j*nn+i,j*nn+i2,(j+1)*nn+i2,(j+1)*nn+i))
            me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('l',me); S.collection.objects.link(o); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=2; return add(o,m)
        lathe(prof,gl); lathe([(.6,.86),(.64,.9),(.64,1.1),(.6,1.14),(.0,1.14)],mm)
        bpy.ops.mesh.primitive_torus_add(major_radius=.62,minor_radius=.035,location=(0,0,.86)); add(bpy.context.object,mm)
        bpy.ops.mesh.primitive_torus_add(major_radius=.66,minor_radius=.03,location=(0,0,1.32),rotation=(math.pi/2,0,0)); h=bpy.context.object; h.scale=(1,1.15,1); h.location.z=1.1; add(h,mm)
        lathe([(0,-1),(.42,-1),(.42,-.35),(.38,-.3),(0,-.33)],mat('w',(1,.9,.75),.5,0,(1,.45,.12),.75 if lit else 0,sss=.3))
        if lit:
            lathe([(0,-.3),(.1,-.22),(.17,-.05),(.13,.15),(.05,.36),(0,.5)],mat('fl',(1,.8,.3),.5,0,(1,.62,.15),3.2),32)
            l=bpy.data.lights.new('p','POINT'); l.energy=60; l.color=(1,.6,.25); l.shadow_soft_size=.15; o=bpy.data.objects.new('p',l); o.location=(0,0,.1); S.collection.objects.link(o)
        cam((0,-9,.9),(0,0,.28),78); render(n)
    lant('lantern',True); lant('lantern-off',False)

if 'hill' in what:
    reset((1040,900),120); S.view_settings.view_transform='Standard'; S.view_settings.look='None'; import random; random.seed(4)
    S.world.node_tree.nodes['Background'].inputs[0].default_value=(.035,.05,.16,1); S.world.node_tree.nodes['Background'].inputs[1].default_value=1.1
    grass=mat('gr',(.05,.13,.12),.9); 
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128,ring_count=96,radius=1,location=(0,0,-3.6)); o=add(bpy.context.object,grass); o.scale=(6.2,4.6,3.6)
    t=bpy.data.textures.new('n','CLOUDS'); t.noise_scale=.9; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.12
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1,location=(-5.5,6,-3.8)); o=add(bpy.context.object,mat('g2',(.05,.08,.18),.9)); o.scale=(6,4,3.4)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1,location=(6,7,-4)); o=add(bpy.context.object,mat('g3',(.06,.07,.2),.9)); o.scale=(6,4,3.6)
    def box(loc,sc,m,rot=0,bev=.03):
        bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=(0,0,rot)); o=bpy.context.object; o.scale=sc; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3; o.data.materials.append(m); return o
    wall=mat('wall',(.75,.6,.55),.8); roof=mat('roof',(.55,.13,.24),.6); wood=mat('wood',(.25,.12,.07),.7); win=mat('win',(1,.75,.35),.4,0,(1,.5,.13),1.15); winb=mat('wd',(.35,.17,.1),.6); cream=mat('cr',(.85,.75,.65),.7)
    hx=-1.0; box((hx,0,.42),(1.7,1.25,1.0),wall)
    me=bpy.data.meshes.new('rf'); w,dp,z0,z1=1.08,.86,.86,1.75
    me.from_pydata([(-w,-dp,z0),(w,-dp,z0),(w,dp,z0),(-w,dp,z0),(-w,0,z1),(w,0,z1)],[],[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)]); o=bpy.data.objects.new('rf',me); o.location=(hx,0,0); S.collection.objects.link(o); o.data.materials.append(roof); b=o.modifiers.new('b','BEVEL'); b.width=.05; b.segments=3
    box((hx+.55,.25,1.65),(.24,.24,.7),mat('br',(.45,.22,.2),.8))
    box((hx-.02,-.64,.28),(.36,.06,.72),wood); 
    for x in (-.52,.5):
        box((hx+x,-.63,.48),(.44,.05,.44),winb); box((hx+x,-.655,.48),(.36,.04,.36),win,0,.01); box((hx+x,-.68,.48),(.03,.03,.36),winb,0,.005); box((hx+x,-.68,.48),(.36,.03,.03),winb,0,.005); box((hx+x,-.72,.2),(.5,.14,.1),wood)
        for k in range(6):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.045,location=(hx+x-.2+k*.08,-.74,.28)); add(bpy.context.object,mat('fl',random.choice([(.9,.15,.35),(1,.55,.6),(.95,.8,.3)]),.7))
    # iri ağaç + ışıklar
    leaf=[mat('lf%d'%i,c,.85) for i,c in enumerate([(.06,.2,.17),(.08,.26,.2),(.13,.3,.2)])]; tx=1.55
    bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=.26,radius2=.11,depth=2.0,location=(tx,.3,.8)); add(bpy.context.object,wood)
    pts=[(0,0,2.35,.78),(-.7,-.1,1.95,.56),(.7,0,2.0,.6),(-.3,-.35,2.75,.5),(.42,-.1,2.8,.52),(0,-.5,1.95,.5),(.05,.1,3.15,.42)]
    for i,(x,y,z,r) in enumerate(pts):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r,location=(tx+x,.3+y,z)); o=add(bpy.context.object,leaf[i%3]); t=bpy.data.textures.new('c%d'%i,'CLOUDS'); t.noise_scale=.16; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.3
    bulb=mat('bulb',(1,.8,.4),.4,0,(1,.62,.2),2.2)
    def string(a,b,n,sag):
        for i in range(n+1):
            f=i/n; p=[a[k]+(b[k]-a[k])*f for k in range(3)]; p[2]-=sag*4*f*(1-f); bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=8,radius=.034,location=p); add(bpy.context.object,bulb)
    string((hx+.95,-.7,1.0),(tx-.8,-.45,2.0),9,.28); string((tx-.75,-.55,2.0),(tx+.95,-.4,2.05),10,.42); string((tx-.4,-.45,2.85),(tx+.7,-.4,2.7),7,.22)
    # bank ve iki küçük siluet
    bx=.62; box((bx,-.95,.18),(.95,.3,.05),wood); box((bx,-1.12,.42),(1.0,.05,.1),wood); box((bx,-1.12,.27),(1.0,.05,.1),wood)
    for x in (-.4,.4): box((bx+x,-.95,.06),(.05,.26,.24),wood)
    for x,c,hc in ((-.17,(.12,.5,.85),(.12,.05,.03)),(.17,(.9,.22,.45),(.16,.06,.03))):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=24,radius=.17,location=(bx+x,-.95,.4)); o=add(bpy.context.object,mat('bd',c,.7)); o.scale=(.95,.85,1.35)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=24,radius=.155,location=(bx+x*.85,-.96,.74)); add(bpy.context.object,mat('hd',(.85,.52,.38),.7))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=24,radius=.185,location=(bx+x*.85,-.985,.765)); add(bpy.context.object,mat('hr',hc,.55))
        if x>0:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=24,radius=.165,location=(bx+x*.85,-1.03,.62)); o=add(bpy.context.object,mat('hr2',hc,.55)); o.scale=(1,.6,1.35)
        else:
            for q in (-1,1):
                bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=12,radius=.04,location=(bx+x*.85+q*.18,-.95,.73)); add(bpy.context.object,mat('er',(.85,.52,.38),.7))
    dg0=bpy.context.evaluated_depsgraph_get(); hl=[o for o in bpy.data.objects if o.data and getattr(o.data,'materials',None) and o.data.materials and o.data.materials[0]==grass][0]
    def hz(x,y):
        ok,p,n,i=hl.evaluated_get(dg0).ray_cast(hl.matrix_world.inverted()@Vector((x,y,5)),hl.matrix_world.inverted().to_3x3()@Vector((0,0,-1))); return (hl.matrix_world@p).z
    for x,y in ((2.55,-1.0),(-2.5,-.9),(1.45,-1.35),(-.35,-1.5)):
        z=hz(x,y)
        box((x,y,z+.16),(.17,.17,.26),mat('lm',(.05,.05,.07),.5),0,.02); box((x,y,z+.17),(.13,.185,.18),win,0,.01)
        l=bpy.data.lights.new('p','POINT'); l.energy=9; l.color=(1,.55,.2); o=bpy.data.objects.new('p',l); o.location=(x,y-.25,z+.35); S.collection.objects.link(o)
    dg=bpy.context.evaluated_depsgraph_get(); hill=[o for o in bpy.data.objects if o.data and getattr(o.data,'materials',None) and o.data.materials and o.data.materials[0]==grass][0]
    def ground(x,y):
        ok,p,n,i=hill.evaluated_get(dg).ray_cast(hill.matrix_world.inverted()@Vector((x,y,5)),hill.matrix_world.inverted().to_3x3()@Vector((0,0,-1))); return (hill.matrix_world@p).z if ok else -1
    vs=[];fs=[]
    for i in range(16000):
        x=random.uniform(-4.6,4.6); y=random.uniform(-3.6,.4); z=ground(x,y); a=random.uniform(0,6.3); w=.012; hh=random.uniform(.05,.13); lx=random.uniform(-.05,.05); k=len(vs)
        vs+=[(x-w*math.cos(a),y-w*math.sin(a),z-.01),(x+w*math.cos(a),y+w*math.sin(a),z-.01),(x+lx,y+random.uniform(-.04,.04),z+hh)]; fs.append((k,k+1,k+2))
    me=bpy.data.meshes.new('gb'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('gb',me); S.collection.objects.link(o); o.data.materials.append(mat('gb',(.07,.22,.17),.8))
    fm=[mat('fm%d'%i,c,.6,0,c,.12) for i,c in enumerate([(.95,.3,.55),(.4,.65,1),(1,.8,.5),(.7,.45,1),(1,.95,.95)])]
    for i in range(46):
        cx,cy=random.uniform(-4,4),random.uniform(-3.0,-1.2)
        if abs(cx-bx)<.75 and cy>-1.5: continue
        fmm=random.choice(fm)
        for j in range(random.randint(2,5)):
            x=cx+random.uniform(-.16,.16); y=cy+random.uniform(-.12,.12); z=ground(x,y)+random.uniform(.1,.17); r=random.uniform(.024,.036)
            for q in range(5):
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r*.72,location=(x+math.cos(q*1.257)*r,y-.01,z+math.sin(q*1.257)*r)); add(bpy.context.object,fmm)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r*.55,location=(x,y-r*.7,z)); add(bpy.context.object,fm[2])
    for x,e in ((hx-.52,14),(hx+.5,14),(tx,22)):
        l=bpy.data.lights.new('p','POINT'); l.energy=e*1.6; l.color=(1,.6,.28); l.shadow_soft_size=.3; o=bpy.data.objects.new('p',l); o.location=(x,-1.15,.7 if x!=tx else 1.75); S.collection.objects.link(o)
    area((-6,-4,7),330,4,(.45,.62,1),(0,0,1)); area((6,3,5),330,3,(.95,.5,.85),(0,0,1))
    cam((0.1,-11,1.5),(0.1,0,1.32),54); render('hill')
