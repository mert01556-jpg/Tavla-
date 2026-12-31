import sys; sys.path.insert(0,'/tmp/duo-uretim/draw')
from ortak import *
from mathutils import Vector
S=int(sys.argv[-1]); BOYA='#d9d9d9'
def don(prof,m,seg=48,x=0):
    vs=[];fs=[]
    for r,z in prof:
        for k in range(seg): a=2*math.pi*k/seg; vs.append((x+r*math.cos(a),r*math.sin(a),z))
    for i in range(len(prof)-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg; fs.append((a,b,b+seg,a+seg))
    fs.append(tuple(range(seg))[::-1]); fs.append(tuple(range((len(prof)-1)*seg,len(prof)*seg)))
    me=bpy.data.meshes.new('m'); me.from_pydata(vs,[],fs); me.update(); o=bpy.data.objects.new('m',me); bpy.context.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=seg>12
    if seg>12:
        md=o.modifiers.new('e','EDGE_SPLIT'); md.split_angle=.7
    return o
def pah(o,w=.03,s=3): md=o.modifiers.new('b','BEVEL'); md.width=w; md.segments=s; md.limit_method='ANGLE'; return o
def kutu(x,y,z,sx,sy,sz,m,b=.04):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m); pah(o,b,4); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def kalem():
    sari=mat('s','#ffbf3f',.35,coat=.4); odun=kagit('o','#f0c794',.4,14,.7); b=mat('boya',BOYA,.45)
    don([(.5,-4),(.5,1.05)],sari,6); don([(.5,1.05),(.5,1.06),(.2,2.0)],odun,48); don([(.2,2.0),(.05,2.42),(.0,2.46)],b)
    don([(.515,.5),(.515,.8)],b,6)
def firca():
    sap=mat('s','#2b8fa8',.25,coat=.7); met=mat('m','#e6d3a2',.25,1); b=mat('boya',BOYA,.6)
    don([(.2,-4),(.24,-2),(.31,-.5),(.27,.25)],sap); don([(.3,.2),(.33,.24),(.33,.5),(.36,.53),(.36,.6),(.34,.63),(.4,1.15),(.4,1.2)],met)
    o=don([(.38,1.15),(.47,1.45),(.45,1.8),(.33,2.15),(.17,2.4),(.02,2.55)],b); o.scale.y=.6
def neon():
    g=mat('s','#1b1d3a',.2,coat=1); b=mat('boya',BOYA,.3,0,1.6); c=mat('c','#8ea0ff',.2,.8)
    don([(.44,-4),(.44,.9),(.4,1.0)],g); don([(.46,-.2),(.46,.15)],b); don([(.41,.95),(.41,1.12),(.3,1.3)],c); don([(.27,1.25),(.27,1.75),(.22,1.95),(.1,2.3),(.02,2.4)],b)
def sprey():
    g=mat('s','#f2f0ff',.22,.15,coat=.8); m=mat('m','#c9cbe0',.25,1); b=mat('boya',BOYA,.4)
    don([(.62,-4),(.62,.75),(.6,.82)],g); don([(.625,-.9),(.625,.35)],b); don([(.6,.8),(.56,.95),(.38,1.2),(.3,1.28)],m); don([(.25,1.25),(.25,1.75),(.22,1.82)],b); kutu(0,-.25,1.58,.12,.08,.12,mat('d','#22254a',.5),.02)
    don([(.632,.36),(.632,.44)],mat('d2','#ff8fc4',.4)); don([(.632,-1.0),(.632,-.92)],mat('d3','#6fdcf5',.4))
def kova():
    m=mat('m','#cfd6ee',.28,.9); b=mat('boya',BOYA,.25,coat=.8)
    don([(.62,-4),(.78,.85)],m); don([(.8,.82),(.84,.86),(.84,.98),(.8,1.02),(.74,1.02),(.74,.9)],m)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(0,0,.98),segments=48,ring_count=24); o=bpy.context.object; o.scale=(.74,.74,.36); o.data.materials.append(b); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    for x,u,r in [(-.42,1.35,.17),(-.02,2.0,.2),(.38,.95,.15)]:
        y=-math.sqrt(max(0,.8**2-x*x))-.0; bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,1.0-u),segments=24,ring_count=12); q=bpy.context.object; q.scale=(1,.5,1.25); q.data.materials.append(b); [setattr(p,'use_smooth',True) for p in q.data.polygons]
        k=don([(r*.86,1.0-u),(r*.95,.6),(r*1.35,1.02)],b,24,x); k.location.y=y; k.scale.y=.5; k.location.y=y
    bpy.ops.mesh.primitive_torus_add(major_radius=.8,minor_radius=.035,location=(0,.1,1.0),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(m)
def silgi():
    kutu(0,0,1.0,1.02,.5,1.5,mat('p','#ff9fc6',.7),.16); kutu(0,0,-1.6,1.1,.58,4.4,kagit('k','#5b6df0',.2,12,.7),.05); kutu(0,-.01,.28,1.105,.59,.2,mat('k2','#fff4dd',.8),.03)
for ad,f in [('kalem',kalem),('firca',firca),('neon',neon),('sprey',sprey),('kova',kova),('silgi',silgi)]:
    for gec in (0,1):
        sc=temiz(150,330,S if not gec else 8,True); sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'; sc.view_settings.exposure=-.15
        f()
        cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=4.6; co=bpy.data.objects.new('c',cam); co.location=(0,-12,1.6); bpy.context.collection.objects.link(co); sc.camera=co; co.rotation_euler=(Vector((0,0,.45))-co.location).to_track_quat('-Z','Y').to_euler()
        if gec:
            sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'
            for m in bpy.data.materials:
                n=m.node_tree.nodes; l=m.node_tree.links; e=n.new('ShaderNodeEmission'); v=1 if m.name.startswith('boya') else 0; e.inputs[0].default_value=(v,v,v,1); l.new(e.outputs[0],n['Material Output'].inputs['Surface'])
            sc.cycles.use_denoising=False
        else:
            bg=sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.45,.5,.85,1); bg.inputs[1].default_value=.55
            alan((-4,-5,4),(0,0,.5),2.5,330,(.75,.93,1)); alan((5,-3,2),(0,0,.5),2,260,(1,.6,.8)); alan((0,-8,7),(0,0,0),3,420,(1,.95,.88))
        sc.render.filepath='/tmp/duo-uretim/draw/out/%s%s.png'%(ad,'_m' if gec else ''); bpy.ops.render.render(write_still=True)
