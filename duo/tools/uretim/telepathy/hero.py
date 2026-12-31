import bpy, math, sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=int(sys.argv[2]) if len(sys.argv)>2 else 90; sc.cycles.use_denoising=True; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.film_transparent=True; sc.render.resolution_x=880; sc.render.resolution_y=760; sc.render.resolution_percentage=int(sys.argv[3]) if len(sys.argv)>3 else 100; sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.35,.6,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
def link(o): sc.collection.objects.link(o); return o
def light(loc,e,size,col):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=col; o=link(bpy.data.objects.new('l',l)); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
light((-4,-7,7),620,3,(1,.96,.9)); light((6,-3,-2),320,3,(1,.4,.65)); light((-6,-3,-3),260,3,(.4,.8,1)); light((0,-9,1),160,5,(1,.9,.8)); light((0,4,5),400,3,(1,.8,.5))
cam=bpy.data.cameras.new('c'); cam.lens=70; co=link(bpy.data.objects.new('c',cam)); co.location=(0,-15.5,.6); co.rotation_euler=(math.radians(87.8),0,0); sc.camera=co
def mat(n,c,em=0,rough=.18,metal=0,c2=None):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=.8; b.inputs['Coat Roughness'].default_value=.06; b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em
    if c2:
        g=nt.nodes.new('ShaderNodeTexCoord'); s=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(g.outputs['Generated'],s.inputs[0]); nt.links.new(s.outputs['Y'],r.inputs[0]); r.color_ramp.elements[0].color=(*c2,1); r.color_ramp.elements[1].color=(*c,1); r.color_ramp.elements[0].position=.1; r.color_ramp.elements[1].position=.85; nt.links.new(r.outputs[0],b.inputs['Base Color']); nt.links.new(r.outputs[0],b.inputs['Emission Color'])
    return m
CY=mat('cy',(.25,.80,.96),.12,c2=(.03,.22,.72)); PK=mat('pk',(1,.42,.68),.12,c2=(.78,.06,.32)); GO=mat('go',(1,.62,.16),.35,.2,.55); WH=mat('wh',(1,.95,.85),.5)
import bmesh
def heart(loc,rot,s,m):
    # örtük yüzey: 2B kalp eğrisinden şişirilmiş örgü
    me=bpy.data.meshes.new('h'); bm=bmesh.new(); N,K=120,22; rings=[]
    for sd in (1,-1):
        for k in range(K+1):
            if sd<0 and k==0: continue
            u=k/K; r=math.cos(u*math.pi/2) if True else 1; z=sd*math.sin(u*math.pi/2)*.62; ring=[]
            for i in range(N):
                t=i/N*2*math.pi; x=16*math.sin(t)**3/17; y=(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/17; ring.append(bm.verts.new((x*r,(y+.02)*r-.05*(1-r),z)))
            rings.append((sd,k,ring))
    def bridge(a,b,flip):
        for i in range(N):
            j=(i+1)%N; q=(a[i],a[j],b[j],b[i]); bm.faces.new(q if not flip else q[::-1])
    P=[r for r in rings if r[0]==1]; Q=[P[0]]+[r for r in rings if r[0]==-1]
    for L,f in ((P,False),(Q,True)):
        for a,b in zip(L,L[1:]): bridge(a[2],b[2],f)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth=True
    me.materials.append(m); o=link(bpy.data.objects.new('h',me)); o.scale=(s,s,s); o.location=loc; o.rotation_euler=rot; md=o.modifiers.new('r','SMOOTH'); md.iterations=6; return o
R=math.radians
heart((-1.42,0,-.55),(R(90),R(-14),R(20)),1.78,CY); heart((1.42,.15,-.55),(R(90),R(14),R(-20)),1.78,PK)
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    s.use_cyclic_u=cyc; s.use_smooth=True; c.materials.append(m); link(bpy.data.objects.new('t',c))
    if not cyc:
        for p in (pts[0],pts[-1]): ball(p,r,m)
def ball(p,r,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=r,location=p); o=bpy.context.object; o.data.materials.append(m); [setattr(f,'use_smooth',True) for f in o.data.polygons]
# telepati yayları: tepede buluşan altın dalgalar
for i,(rad,a) in enumerate([(.95,24),(1.38,25),(1.81,26)]):
    for sg in (-1,1):
        cx=sg*1.7; tube([(cx-sg*math.sin(R(b))*rad*1.0,-.3,.72+math.cos(R(b))*rad) for b in [a*2*(k/24)-a+34 for k in range(25)]],.085-.008*i,GO)
heart((0,-.6,2.6),(R(90),0,0),.6,GO)
import random; random.seed(4)
for x,z,r,m in [(-3.3,1.6,.11,GO),(3.35,1.3,.13,GO),(-3.0,-1.9,.09,WH),(3.05,-1.75,.1,CY),(-2.2,2.65,.08,PK),(2.35,2.7,.09,CY),(0,-2.35,.1,GO),(-.9,3.1,.06,WH),(1.1,3.2,.06,WH)]: ball((x,-.4,z),r,m)
sc.render.filepath=sys.argv[1]; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
