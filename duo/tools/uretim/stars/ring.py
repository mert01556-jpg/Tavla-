import bpy, math, sys
S='/tmp/claude-0/s/958485513561/scratchpad/stars/'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=40; sc.cycles.use_denoising=True; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.film_transparent=True
N=int(sys.argv[-1]) if sys.argv[-1].isdigit() else 1100; sc.render.resolution_x=sc.render.resolution_y=N; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
def mat(n,col,rough,metal=1.,emit=None,noise=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=1.
    if noise:
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=9; t.inputs['Detail'].default_value=9; r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*[c*.45 for c in col],1); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].color=(*col,1); r.color_ramp.elements[1].position=.62; nt.links.new(t.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); rr=nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value=rough-.1; rr.inputs[4].default_value=rough+.16; nt.links.new(t.outputs['Fac'],rr.inputs[0]); nt.links.new(rr.outputs[0],b.inputs['Roughness'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.06; t2=nt.nodes.new('ShaderNodeTexNoise'); t2.inputs['Scale'].default_value=120; nt.links.new(t2.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
brass=mat('brass',(.86,.56,.20),.3,noise=1); dark=mat('dark',(.05,.035,.03),.5,.6); gold=mat('gold',(1.,.74,.32),.2); navy=mat('navy',(.012,.022,.075),.35,.3)
def lathe(prof,m,seg=512):
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(seg):
        for j in range(n-1): a=i*n+j; b=((i+1)%seg)*n+j; f.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.update(); o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    md=o.modifiers.new('e','EDGE_SPLIT'); md.split_angle=math.radians(35); return o
# dış pervaz, yazı kanalı, iç pervaz
lathe([(1.0,-.05),(1.0,.03),(.99,.045),(.975,.045),(.965,.03),(.962,.012)],brass)
lathe([(.962,.012),(.872,.012)],navy)
lathe([(.872,.012),(.869,.03),(.86,.04),(.80,.04),(.79,.03),(.786,.01),(.786,-.05)],brass)
lathe([(.9655,.02),(.9655,.028),(.9625,.028),(.9625,.0)],gold); lathe([(.8725,.0),(.8725,.034),(.8695,.034)],gold)
def box(r,a,l,w,h,z,m):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(r*math.cos(a),r*math.sin(a),z)); o=bpy.context.object; o.scale=(l,w,h); o.rotation_euler=(0,0,a); o.data.materials.append(m)
import bmesh
def boxes(items,m):
    v=[];f=[]
    for r,a,l,w,h,z in items:
        c,s=math.cos(a),math.sin(a); b=len(v)
        for dz in (-h/2,h/2):
            for dx,dy in ((-l/2,-w/2),(l/2,-w/2),(l/2,w/2),(-l/2,w/2)): x=r+dx; v.append((x*c-dy*s,x*s+dy*c,z+dz))
        f+=[(b+4,b+5,b+6,b+7),(b,b+1,b+5,b+4),(b+1,b+2,b+6,b+5),(b+2,b+3,b+7,b+6),(b+3,b,b+4,b+7)]
    me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); o=bpy.data.objects.new('t',me); sc.collection.objects.link(o); me.materials.append(m)
boxes([(.83 if i%5 else .826,math.radians(i),.034 if i%5 else .05,.0026 if i%5 else .0046,.004,.0405) for i in range(360)],dark)
boxes([(.9175,math.radians(i*30+15),.078,.004,.01,.016) for i in range(12)],gold)
font=bpy.data.fonts.load(S+'cinzel.ttf')
for i,t in enumerate(['HAZİRAN','MAYIS','NİSAN','MART','ŞUBAT','OCAK','ARALIK','KASIM','EKİM','EYLÜL','AĞUSTOS','TEMMUZ']):
    base=math.radians(90+30*i*1.0); size=.058; widths=[]
    objs=[]
    for ch in t:
        c=bpy.data.curves.new('c','FONT'); c.font=font; c.body=ch; c.size=size; c.extrude=.006; c.bevel_depth=.0009; c.align_x='CENTER'; o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); c.materials.append(gold); bpy.context.view_layer.update(); widths.append(max(.016,o.dimensions.x)); objs.append(o)
    gap=.012; tot=sum(widths)+gap*(len(t)-1); s=-tot/2; R=.896
    # üst yarıda dışa dik, alt yarıda da okunur olsun
    low=math.sin(base)<-.2
    for w,o in zip(widths,objs):
        x=s+w/2; s+=w+gap; a=base-x/R if not low else base+x/R; RR=R if not low else R+.041
        o.location=(RR*math.cos(a),RR*math.sin(a),.016); o.rotation_euler=(0,0,a-math.pi/2 if not low else a+math.pi/2)
for i in range(12):
    a=math.radians(i*30+15); bpy.ops.mesh.primitive_uv_sphere_add(radius=.0105,location=(.983*math.cos(a),.983*math.sin(a),.046),segments=24,ring_count=12); o=bpy.context.object; o.scale.z=.6; o.data.materials.append(gold); bpy.ops.object.shade_smooth()
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=2.03; co=bpy.data.objects.new('c',cam); co.location=(0,0,5); sc.collection.objects.link(co); sc.camera=co
def area(loc,size,e,col): l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; sc.collection.objects.link(o); import mathutils; o.rotation_euler=(mathutils.Vector((0,0,0))-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-1.8,2.6,2.2),1.2,130,(1,.86,.66)); area((2.4,-2.0,1.6),1.,60,(.55,.75,1)); area((0,-3,1.2),1.5,45,(1,.6,.75)); area((-3,-.5,1.),.8,40,(.5,.8,1)); area((2.6,2.0,1.4),.7,55,(1,.9,.75))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.05,.07,.16,1); w.node_tree.nodes['Background'].inputs[1].default_value=.9
sc.render.filepath=S+'ring.png'; sc.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
