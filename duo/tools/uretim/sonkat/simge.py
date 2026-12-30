# Düğme ve tanıtım simgeleri: üç eldiven ve bavul, kendi modellerimizden saydam zeminli küçük resimler → simge.webp (4 hücre, 192 px)
import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
from mathutils import Vector
S0='/tmp/duo-uretim/v21-sonkat'
def sahne(): sifirla(); s=bpy.context.scene; cycles(48); s.render.film_transparent=True; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Punchy'; s.view_settings.exposure=.5; bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.32,.28,1); return s
def cek(ad,kon,hed,fov):
    s=bpy.context.scene; c=bpy.data.cameras.new('b'); c.angle=math.radians(fov); o=bpy.data.objects.new('b',c); o.location=kon; o.rotation_euler=(Vector(hed)-Vector(kon)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o); s.camera=o; s.render.resolution_x=s.render.resolution_y=192; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.filepath=f'{S0}/out/s-{ad}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
def pal(ad,r):
    m=bpy.data.materials.new(ad); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*r,1); b.inputs['Roughness'].default_value=.55; return m
sahne(); bpy.ops.import_scene.gltf(filepath=f'{S0}/out/el2-ham.glb'); O={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}; e=pal('e',(.86,.82,.74)); t=malzeme('palet',{})
for n,o in O.items(): o.data.materials.clear(); o.data.materials.append(t if n=='manset' else e); o.hide_render=True
lamba('a',-.35,-.15,.5,9,(1,.86,.68),.08); lamba('b',.4,.35,.3,3.5,(.55,.85,1),.08); O['manset'].hide_render=False
for n in ('tas','kagit','makas'):
    O[n].hide_render=False; k={'tas':(.0,.035),'kagit':(-.012,.062),'makas':(.0,.062)}[n]; cek(n,(k[0]-.05,k[1]-.12,.60),(k[0],k[1],0),24); O[n].hide_render=True
sahne(); bpy.ops.import_scene.gltf(filepath=f'{S0}/out/bavul-ham.glb'); t=malzeme('palet',{}); O={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
for o in O.values(): o.data.materials.clear(); o.data.materials.append(t)
W,DD,H,K=.62,.40,.245,.095; O['kapak'].location=(0,DD/2,H); O['mandal'].location=(0,-DD/2-.014,H-.04); O['ibre'].location=(0,-.02,H+K+.02); O['ibre'].rotation_mode='XYZ'; O['ibre'].rotation_euler=(0,0,-.9)
for x in (-.19,.19): m=O['mandal'].copy(); m.location.x=x; bpy.context.scene.collection.objects.link(m)
lamba('a',-.6,-1,1.2,46,(1,.82,.62),.1); lamba('b',1,.3,1,14,(.5,.8,1),.1); cek('bavul',(.0,-1.15,1.0),(0,0,.17),34)
a=np.hstack([cv2.imread(f'{S0}/out/s-{n}.png',-1) for n in ('tas','kagit','makas','bavul')]); cv2.imwrite(f'{S0}/out/simge.webp',a,[cv2.IMWRITE_WEBP_QUALITY,88]); z=np.full(a.shape[:2]+(3,),(60,70,20),np.float32); q=a[...,3:]/255.; cv2.imwrite(f'{S0}/out/x.png',(z*(1-q)+a[...,:3]*q).astype(np.uint8))
