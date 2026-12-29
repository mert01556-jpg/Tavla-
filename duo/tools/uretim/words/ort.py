import sys; sys.path.insert(0,'/tmp/duo-uretim/artA/src'); sys.dont_write_bytecode=True
from kit3 import *
HERE=S+'/words/art'; O=HERE+'/out'
TILT=math.radians(20); KY=1/math.cos(TILT)       # derinlik ekranda kare görünsün diye y uzatılır
def area(loc,size,col,e,tgt=(0,0,0)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.color=col; l.energy=e; o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def world(c='#5a64a0',s=.3):
    sc=bpy.context.scene; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(*lin(c),1); bg.inputs[1].default_value=s
def cam(w,h,pxw,cx=0,cy=0,z=0):
    """w,h: birim cinsinden görünen alan (ekran birimi); merkez dünya noktası (cx,cy,z)"""
    sc=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(w,h); co=link(bpy.data.objects.new('c',c)); sc.camera=co
    t=Vector((cx,cy,z)); co.location=t+Vector((0,-math.sin(TILT)*40,math.cos(TILT)*40)); co.rotation_euler=(TILT,0,0); c.clip_end=200
    sc.render.resolution_x=pxw; sc.render.resolution_y=round(pxw*h/w); return co
def png(sc,look='AgX - Medium High Contrast',ex=0,vt='AgX'):
    sc.view_settings.view_transform=vt; sc.view_settings.look=look; sc.view_settings.exposure=ex
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='8'
def go(sc,p): sc.render.filepath=p; bpy.ops.render.render(write_still=True)
