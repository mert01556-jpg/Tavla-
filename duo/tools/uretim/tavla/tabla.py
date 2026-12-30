"""Çardaktaki masanın tablası: kalın, eskimiş kalaslar; üstüne korkuluğun ve yaprakların süzdüğü akşam güneşi düşer.
Kullanım: python tabla.py [kalite] [örnek] [çıktı.png]   Kadraj 26 × 16 birim (1 birim = tahtadaki bir hane), tepeden, dik izdüşüm."""
import bpy, sys, math, os, random
from mathutils import Vector
Q = float(sys.argv[1]) if len(sys.argv) > 1 else .4; N = int(sys.argv[2]) if len(sys.argv) > 2 else 24; OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/tabla.png'
PH = os.environ.get('PH', '/tmp/duo-uretim/dedektif/ph') + '/'; R = random.Random(3)
def lin(h): h = h.lstrip('#'); return tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3; c.samples = N; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.max_bounces = 4
r = sc.render; r.resolution_x = 2080; r.resolution_y = 1280; r.resolution_percentage = int(Q * 100); r.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'Standard'
cam = bpy.data.cameras.new('k'); cam.type = 'ORTHO'; cam.ortho_scale = 26; co = bpy.data.objects.new('k', cam); sc.collection.objects.link(co); sc.camera = co; co.location = (0, 0, 30)
def tahta(i, ton):
    m = bpy.data.materials.new(f't{i}'); m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); L = t.links.new; tc = t.nodes.new('ShaderNodeTexCoord'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.078, .1, .1); mp.inputs['Rotation'].default_value = (0, 0, math.pi / 2); mp.inputs['Location'].default_value = (R.random(), R.random(), 0); L(tc.outputs['Object'], mp.inputs[0])
    def res(k, nc):
        x = t.nodes.new('ShaderNodeTexImage'); x.image = bpy.data.images.load(f'{PH}t/rough_wood/{k}.jpg', check_existing=True)
        if nc: x.image.colorspace_settings.name = 'Non-Color'
        L(mp.outputs[0], x.inputs[0]); return x.outputs[0]
    h = t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .8; h.inputs['Value'].default_value = 1.0; L(res('Diffuse', False), h.inputs['Color']); q = t.nodes.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; L(h.outputs[0], q.inputs[6]); q.inputs[7].default_value = lin(ton); L(q.outputs[2], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .7
    bp = t.nodes.new('ShaderNodeBump'); bp.inputs[0].default_value = .8; bp.inputs[1].default_value = .12; L(res('Displacement', True), bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal']); return m
TON = ['#e79a5c', '#d98a4e', '#eda566', '#cf8248', '#e2955a', '#d68d55', '#e8a068']; y = -8.6; i = 0
while y < 8.6:
    w = 2.45 + R.uniform(-.2, .25); bpy.ops.mesh.primitive_cube_add(size=1, location=(R.uniform(-.3, .3), y + w / 2, -.5 + R.uniform(-.03, .03))); o = bpy.context.object; o.scale = (28, w - .07, 1); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.rotation_euler = (R.uniform(-.012, .012), 0, R.uniform(-.003, .003)); b = o.modifiers.new('p', 'BEVEL'); b.width = .09; b.segments = 4; o.data.materials.append(tahta(i, TON[i % 7]))
    for x in (-11.6, 11.7): # çiviler
        for d in (.28, .72):
            bpy.ops.mesh.primitive_cylinder_add(radius=.1, depth=.05, location=(x + R.uniform(-.05, .05), y + w * d, .01)); q = bpy.context.object; mm = bpy.data.materials.new('c'); mm.use_nodes = True; bb = next(n for n in mm.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bb.inputs['Base Color'].default_value = lin('#2a201c'); bb.inputs['Metallic'].default_value = .8; bb.inputs['Roughness'].default_value = .5; q.data.materials.append(mm)
    y += w; i += 1
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -.9)); mk = bpy.data.materials.new('k'); mk.use_nodes = True; bb = next(n for n in mk.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bb.inputs['Base Color'].default_value = lin('#120a08'); bpy.context.object.data.materials.append(mk)
# gölge kalıbı: korkuluk çaprazları + birkaç dal (kadrajda görünmez)
mg = bpy.data.materials.new('g'); GU = Vector((.42, .8, .62)).normalized()
def cubuk(a, b, w):
    a, b = Vector(a), Vector(b); bpy.ops.mesh.primitive_cube_add(size=1, location=(a + b) / 2); o = bpy.context.object; o.scale = (w, w, (b - a).length); o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = False; return o
K = GU * 16; X = Vector((1, 0, 0)); Y_ = Vector((0, .25, 1)); P = lambda x, z: K + X * x + Y_ * z + Vector((0, 0, -2))
for z in (-5.2, 4.6): cubuk(P(-30, z), P(30, z), .8)
for k in range(-4, 5): cubuk(P(k * 7.4, -5), P(k * 7.4, 4.6), .7); cubuk(P(k * 7.4, -5), P(k * 7.4 + 7.4, 4.6), .5); cubuk(P(k * 7.4, 4.6), P(k * 7.4 + 7.4, -5), .5)
for i in range(120):
    a = GU * R.uniform(20, 27) + Vector((R.uniform(-22, 22), 0, 0)) + Vector((0, 0, R.uniform(-11, 3))); bpy.ops.mesh.primitive_circle_add(vertices=8, radius=1, fill_type='NGON', location=a); o = bpy.context.object; o.scale = (R.uniform(.3, .5), R.uniform(.8, 1.3), 1); o.rotation_euler = (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6)); o.visible_camera = False
l = bpy.data.lights.new('g', 'SUN'); l.energy = 4.2; l.color = lin('#ffc48a')[:3]; l.angle = math.radians(1.5); lo = bpy.data.objects.new('g', l); sc.collection.objects.link(lo); lo.rotation_euler = GU.to_track_quat('Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = lin('#ffd9c8'); bg.inputs[1].default_value = .72
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True); print('bitti', OUT)
