from kit2 import *
sc=reset(); q=sys.argv[1]
def gl(name,top,bot,side,z0,z1):
    m=M(name); g=m.new('NewGeometry'); sp=m.new('SeparateXYZ'); m.link(g.outputs['Position'],sp.inputs[0]); mr=m.new('MapRange'); mr.inputs[1].default_value=z0; mr.inputs[2].default_value=z1; m.link(sp.outputs[2],mr.inputs[0]); cr=m.new('ValToRGB'); e=cr.color_ramp.elements; e[0].color=(*lin(bot),1); e[1].color=(*lin(top),1); m.link(mr.outputs[0],cr.inputs[0])
    sn=m.new('SeparateXYZ'); m.link(g.outputs['Normal'],sn.inputs[0]); mr2=m.new('MapRange'); mr2.inputs[1].default_value=-.35; mr2.inputs[2].default_value=-.75; m.link(sn.outputs[1],mr2.inputs[0]); mx=m.new('Mix',data_type='RGBA'); m.link(mr2.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(*lin(side),1); m.link(cr.outputs[0],mx.inputs[7]); m.set(col=mx.outputs[2],rough=.22,coat=mr2.outputs[0],coatr=.05,spec=.35,emit=mx.outputs[2],es=.12); return m.m
F=S+'/art/baloo800c.ttf'
t=text('DUO',gl('m1','#ffe9ee','#ff8fb4','#b3215f',.10,1.5),2.0,.17,.042,font=F,loc=(0,0,.80),rot=(90,0,0)); t.data.space_character=1.06
t2=text('KALPTEN KALBE',gl('m2','#ffe2ea','#ff94b8','#b3215f',-.52,.02),.80,.11,.017,font=F,loc=(0,-.03,-.27),rot=(90,0,0)); t2.data.space_character=1.05
# twin hearts, cyan and pink, tucked into the upper right of the O
hc=mat('hc',(.02,.42,.92),.12,coat=1,emit=(.02,.42,.95),es=.35); hp=mat('hp',(.95,.05,.32),.12,coat=1,emit=(1,.05,.35),es=.30)
heart(.25,.13,hc,(1.86,-.12,1.40),(90,16,0)); heart(.30,.15,hp,(2.17,-.26,1.26),(90,-14,0))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(1.0,.62,.85,1); bg.inputs[1].default_value=.55
def area(l,s,c,e,sy=None):
    d=bpy.data.lights.new('a','AREA'); d.size=s; d.color=c; d.energy=e; o=link(bpy.data.objects.new('a',d)); o.location=l; o.rotation_euler=(Vector((0,0,.3))-Vector(l)).to_track_quat('-Z','Y').to_euler()
    if sy: d.shape='RECTANGLE'; d.size_y=sy
area((0,-5,5.0),6,(1,.97,.98),420,1.2); area((-6,-2.5,.5),2,(.35,.78,1),160); area((6,-2.5,.5),2,(1,.45,.7),160); area((0,-6,-3),4,(1,.6,.8),60)
c=bpy.data.cameras.new('c'); c.lens=88; o=link(bpy.data.objects.new('c',c)); o.location=(0,-15,-.6); o.rotation_euler=(Vector((0,0,.40))-o.location).to_track_quat('-Z','Y').to_euler(); sc.camera=o
sc.render.resolution_x=1400; sc.render.resolution_y=840; sc.render.resolution_percentage=100 if q=='h' else 50; sc.cycles.samples=96 if q=='h' else 24; sc.render.filepath=S+'/art/out/logo.exr'; bpy.ops.render.render(write_still=True); tonpy(sc.render.filepath); print('RENDER logo')
