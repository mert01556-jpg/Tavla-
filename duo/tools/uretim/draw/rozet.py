import sys; sys.path.insert(0,'/tmp/duo-uretim/draw')
from ortak import *
from mathutils import Vector
sc=temiz(360,460,48,True); sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
def pile(r0,r1,n,z,h_,c):
    vs=[(0,0,z+h_*.5)] ; fs=[]
    for i in range(n*2):
        a=math.pi*i/n; hh=h_ if i%2 else 0; vs.append((r0*math.cos(a),r0*math.sin(a),z+hh*.6)); vs.append((r1*math.cos(a),r1*math.sin(a),z+hh))
    for i in range(n*2):
        a=1+2*i; b=1+2*((i+1)%(n*2)); fs.append((a,a+1,b+1,b))
    me=bpy.data.meshes.new('p'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o); me.materials.append(kagit(c,c,.2,20)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.03
pile(.7,2.05,26,0,.26,'#ffb52e'); pile(.6,1.55,22,.3,.22,'#fff0cf')
kes([[(1.02*math.cos(i/60*6.2832),1.02*math.sin(i/60*6.2832)) for i in range(60)]],.72,kagit('m','#ff7fb6',.2,20),.06,.03)
p=[]
for i in range(60):
    t=i/60*2*math.pi; p.append((.038*16*math.sin(t)**3,.05+.038*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))))
kes([p],.86,kagit('k','#ffffff',.2,20),.05,.012)
for s,c in ((-1,'#4fc8ea'),(1,'#ff7fb6')):
    x=s*.62; kes([[(x-.42,-1.0),(x+.42,-1.0),(x+.42+s*.42,-3.5),(x+s*.42,-3.1),(x-.42+s*.42,-3.5)]],-.25 if s<0 else -.12,kagit('r'+c,c,.2,20),.03,.01)
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=6.1; co=bpy.data.objects.new('c',cam); co.location=(0,-.72,12); bpy.context.collection.objects.link(co); sc.camera=co
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.6,.62,.9,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=.5
alan((-5,4,5),(0,0,0),2,420,(.85,.95,1)); alan((5,1,4),(0,0,0),2,260,(1,.75,.85)); alan((0,-3,9),(0,0,0),3,260,(1,.96,.9))
sc.render.filepath='/tmp/duo-uretim/draw/out/rozet.png'; bpy.ops.render.render(write_still=True)
