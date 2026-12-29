import bpy, math, sys, random
out='/tmp/duo-uretim/stars2/r/'
want=sys.argv[1:]
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=48; s.cycles.use_denoising=True; s.render.film_transparent=True
    s.render.resolution_x=s.render.resolution_y=320; s.render.threads_mode='FIXED'; s.render.threads=2; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.13,.34,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); s.collection.objects.link(co); co.location=(0,-6,0); co.rotation_euler=(math.pi/2,0,0); c.type='ORTHO'; s.camera=co
    def L(loc,e,col,size=2):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=col; l.size=size; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=loc
        import mathutils; o.rotation_euler=mathutils.Vector([-v for v in loc]).to_track_quat('-Z','Y').to_euler()
    L((-3.2,-3.6,3.6),520,(1,.93,.82)); L((3.8,1.6,1.4),420,(.42,.8,1),1.4); L((-3,2,-2.8),330,(1,.45,.72),1.4)
    return s,co
def mat(fn,rough=.62):
    m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; fn(n,b); return m
def ramp(n,cols):
    r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)>1: e.remove(e[-1])
    for i,(p,c) in enumerate(cols):
        q=e[0] if i==0 else e.new(p); q.position=p; q.color=(*[ (v/255)**2.2 for v in c],1)
    return r
def sphere(m,r=1,tilt=.35):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=r); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m); o.rotation_euler=(.25,tilt,0); return o
def banded(cols,scale=2.2,dist=3.2,bump=.05,seed=0):
    def f(n,b):
        t=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(seed,seed*2,seed*.7); n.links.new(t.outputs['Object'],mp.inputs[0])
        w=n.nodes.new('ShaderNodeTexWave'); w.wave_type='BANDS'; w.bands_direction='Z'; w.inputs['Scale'].default_value=scale; w.inputs['Distortion'].default_value=dist; w.inputs['Detail'].default_value=4; w.inputs['Detail Scale'].default_value=1.6; n.links.new(mp.outputs[0],w.inputs[0])
        r=ramp(n,cols); n.links.new(w.outputs['Fac'],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Base Color'])
    return mat(f)
def blotch(cols,scale=2.4,bump=.25,seed=0,rough=.6,crater=False):
    def f(n,b):
        t=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(seed,seed*2,seed*.7); n.links.new(t.outputs['Object'],mp.inputs[0])
        w=n.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=scale; w.inputs['Detail'].default_value=8; w.inputs['Distortion'].default_value=.7; n.links.new(mp.outputs[0],w.inputs[0])
        r=ramp(n,cols); n.links.new(w.outputs['Fac'],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Base Color'])
        bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.12
        if crater:
            v=n.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=2.6; n.links.new(mp.outputs[0],v.inputs[0]); cr=ramp(n,[(0,(60,60,60)),(.24,(70,70,70)),(.34,(255,255,255)),(.45,(200,200,200))]); n.links.new(v.outputs['Distance'],cr.inputs[0])
            v2=n.nodes.new('ShaderNodeTexVoronoi'); v2.inputs['Scale'].default_value=6; n.links.new(mp.outputs[0],v2.inputs[0]); c2=ramp(n,[(0,(70,70,70)),(.2,(90,90,90)),(.3,(255,255,255)),(.42,(210,210,210))]); n.links.new(v2.outputs['Distance'],c2.inputs[0])
            a=n.nodes.new('ShaderNodeMath'); a.operation='ADD'; n.links.new(cr.outputs[0],a.inputs[0]); n.links.new(c2.outputs[0],a.inputs[1]); n.links.new(a.outputs[0],bp.inputs['Height'])
        else: n.links.new(w.outputs['Fac'],bp.inputs['Height'])
        n.links.new(bp.outputs[0],b.inputs['Normal'])
    return mat(f,rough)
def ring(ri,ro,cols,tilt):
    import bmesh
    me=bpy.data.meshes.new('r'); bm=bmesh.new(); N=160; R=24; vs=[]
    for k in range(R+1):
        rr=ri+(ro-ri)*k/R; vs.append([bm.verts.new((math.cos(a)*rr,math.sin(a)*rr,0)) for a in [i*2*math.pi/N for i in range(N)]])
    for k in range(R):
        for i in range(N): bm.faces.new((vs[k][i],vs[k][(i+1)%N],vs[k+1][(i+1)%N],vs[k+1][i]))
    bm.to_mesh(me); o=bpy.data.objects.new('r',me); bpy.context.scene.collection.objects.link(o)
    def f(n,b):
        t=n.nodes.new('ShaderNodeTexCoord'); l=n.nodes.new('ShaderNodeVectorMath'); l.operation='LENGTH'; n.links.new(t.outputs['Object'],l.inputs[0]); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=ri; mr.inputs[2].default_value=ro; n.links.new(l.outputs['Value'],mr.inputs[0])
        r=ramp(n,cols); n.links.new(mr.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Base Color']); a=ramp(n,[(0,(0,0,0)),(.06,(235,235,235)),(.5,(245,245,245)),(.56,(40,40,40)),(.62,(225,225,225)),(.93,(200,200,200)),(1,(0,0,0))]); n.links.new(mr.outputs[0],a.inputs[0]); n.links.new(a.outputs[0],b.inputs['Alpha'])
    m=mat(f,.7); o.data.materials.append(m); o.rotation_euler=(-.38,tilt,0); return o
def go(name,scale=2.12,res=320):
    s=bpy.context.scene; s.camera.data.ortho_scale=scale; s.render.resolution_x=s.render.resolution_y=res; s.render.filepath=out+name+'.png'; bpy.ops.render.render(write_still=True)
J={
 'p0':lambda:(reset(),sphere(banded([(0,(150,84,58)),(.25,(236,190,146)),(.5,(196,122,84)),(.72,(250,224,188)),(1,(166,92,66))],1.7,3.4)),go('p0')),
 'p1':lambda:(reset(),sphere(banded([(0,(214,176,112)),(.4,(250,228,178)),(.7,(226,190,130)),(1,(255,240,206))],1.5,1.2),.78,-.42),ring(1.02,1.62,[(0,(190,150,100)),(.4,(255,232,186)),(.7,(222,180,128)),(1,(250,220,176))],-.42),go('p1',3.35,420)),
 'p2':lambda:(reset(),sphere(banded([(0,(58,126,190)),(.35,(120,200,232)),(.6,(76,150,214)),(1,(196,240,250))],1.2,4.4,seed=3)),go('p2')),
 'p3':lambda:(reset(),sphere(blotch([(.3,(132,52,104)),(.45,(222,108,150)),(.55,(250,176,190)),(.66,(176,70,130))],1.9,.12,5)),go('p3')),
 'p4':lambda:(reset(),sphere(blotch([(.36,(24,92,120)),(.47,(44,150,150)),(.52,(120,196,140)),(.6,(226,236,196)),(.7,(250,252,250))],2.3,.2,9)),go('p4')),
 'dev':lambda:(reset(),sphere(banded([(0,(92,62,160)),(.3,(150,112,216)),(.55,(112,76,184)),(.8,(204,170,246)),(1,(120,84,196))],1.05,2.6,seed=7)),go('dev')),
 'ay':lambda:(reset(),sphere(blotch([(.3,(120,124,150)),(.5,(196,200,220)),(.65,(236,238,248))],2.2,.75,2,.8,True)),go('ay')),
 'golge':lambda:(reset(),sphere(blotch([(.3,(10,9,24)),(.5,(22,18,44)),(.7,(44,34,74))],2.4,.8,4,.55,True)),go('golge',2.12,420)),
}
def rock(i):
    reset(); random.seed(i); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=.8); o=bpy.context.object; o.scale=(1,.8+.1*i,.72+.08*((i*2)%3)); bpy.ops.object.shade_smooth()
    t=bpy.data.textures.new('t','VORONOI'); t.noise_scale=.9; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=.55; d.mid_level=.5; t2=bpy.data.textures.new('t2','CLOUDS'); t2.noise_scale=.3; d2=o.modifiers.new('d2','DISPLACE'); d2.texture=t2; d2.strength=.16
    d.texture_coords='GLOBAL'; d2.texture_coords='GLOBAL'; o.location=(i*3.1,0,i*1.7); o.rotation_euler=(i,i*2,i*.5); o.data.materials.append(blotch([(.3,(86,66,72)),(.5,(158,124,112)),(.68,(222,186,158))],3.4,.8,i,.85)); bpy.context.scene.camera.location=(i*3.1,-6,i*1.7)
    for l in bpy.data.objects:
        if l.type=='LIGHT': l.location.x+=i*3.1; l.location.z+=i*1.7
    go('tas%d'%i,2.3,160)
for i in range(4): J['tas%d'%i]=(lambda i=i:rock(i))
for k in (want or J): J[k]()
