"""Çardak: tavla masasının ötesindeki manzara (korkuluk, ip sarılı direkler, ampuller, koy, gün batımı).
Kullanım: python cardak.py [kalite 0-1] [örnek] [çıktı.png]   PH = Poly Haven klasörü (m/ modeller, t/ dokular; hepsi CC0)
Kamera yatay bakar; kadraj tan: x ±.8, y +.32 … −.75 (tahta.js `manzara` düzlemi aynı sayıları kullanır)."""
import bpy, sys, math, os, random
from mathutils import Vector, Matrix
Q = float(sys.argv[1]) if len(sys.argv) > 1 else .4; N = int(sys.argv[2]) if len(sys.argv) > 2 else 24; OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/cardak.png'
PH = os.environ.get('PH', '/tmp/duo-uretim/dedektif/ph') + '/'; EY = 1.36; R = random.Random(7)
def lin(h): h = h.lstrip('#'); return tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)) + (1,)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3
c.samples = N; c.use_adaptive_sampling = True; c.adaptive_threshold = .02; c.use_denoising = True; c.max_bounces = 6; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transparent_max_bounces = 24; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 14; c.caustics_reflective = c.caustics_refractive = False
r = sc.render; r.resolution_x = 1920; r.resolution_y = 1284; r.resolution_percentage = int(Q * 100); r.image_settings.file_format = 'PNG'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
cam = bpy.data.cameras.new('k'); co = bpy.data.objects.new('k', cam); sc.collection.objects.link(co); sc.camera = co; co.location = (0, 0, EY); co.rotation_euler = (math.pi / 2, 0, 0); cam.sensor_fit = 'HORIZONTAL'; cam.angle = 2 * math.atan(.8); cam.shift_y = -.215 / 1.6; cam.clip_end = 9000; cam.dof.use_dof = True; cam.dof.focus_distance = 3.2; cam.dof.aperture_fstop = 7
# ---------- malzeme ----------
def mt(ad):
    m = bpy.data.materials.new(ad); m.use_nodes = True; t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); return m, t, b
def dugum(t, k, **o):
    n = t.nodes.new('ShaderNode' + k)
    for a, v in o.items(): setattr(n, a, v)
    return n
def pbr(ad, olcek=1.0, renk=(1, 1, 1, 1), deger=1.0, doy=1.0, bump=.5, don=(0, 0, 0)):
    m, t, b = mt(ad); tc = dugum(t, 'TexCoord'); mp = dugum(t, 'Mapping'); mp.inputs['Scale'].default_value = (olcek,) * 3; mp.inputs['Rotation'].default_value = don; t.links.new(tc.outputs['Object'], mp.inputs[0])
    def res(k, nc):
        x = dugum(t, 'TexImage', projection='BOX', projection_blend=.25); x.image = bpy.data.images.load(f'{PH}t/{ad}/{k}.jpg', check_existing=True)
        if nc: x.image.colorspace_settings.name = 'Non-Color'
        t.links.new(mp.outputs[0], x.inputs[0]); return x.outputs[0]
    h = dugum(t, 'HueSaturation'); h.inputs['Saturation'].default_value = doy; h.inputs['Value'].default_value = deger; t.links.new(res('Diffuse', False), h.inputs['Color']); q = dugum(t, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); q.inputs[0].default_value = 1; t.links.new(h.outputs[0], q.inputs[6]); q.inputs[7].default_value = renk; t.links.new(q.outputs[2], b.inputs['Base Color']); t.links.new(res('Rough', True), b.inputs['Roughness'])
    bp = dugum(t, 'Bump'); bp.inputs[0].default_value = bump; bp.inputs[1].default_value = .02; t.links.new(res('Displacement', True), bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal']); return m
AHSAP = pbr('rough_wood', .9, lin('#ffcf9c'), 1.05, 1.5, .8); AHSAPY = pbr('rough_wood', .9, lin('#ffc890'), .95, 1.5, .8, (0, math.pi / 2, 0)); DOSEME = pbr('wood_planks', 1.1, lin('#f0cfb0'), .95, .8, .6)
def kutu(ad, x, y, z, w, d, h, mat, pah=.012, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z)); o = bpy.context.object; o.name = ad; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True); o.rotation_euler = rot
    b = o.modifiers.new('p', 'BEVEL'); b.width = pah; b.segments = 3; o.data.materials.append(mat); bpy.ops.object.shade_smooth_by_angle(angle=.6); return o
def cubuk(a, b, w, d, mat):
    a, b = Vector(a), Vector(b); v = b - a; o = kutu('c', *((a + b) / 2), w, d, v.length, mat); o.rotation_euler = v.to_track_quat('Z', 'Y').to_euler(); return o
# ---------- çardak ----------
YR = 2.75; X = 1.62
for s in (-1, 1): kutu('direk', s * X, YR, 1.2, .17, .17, 3.0, AHSAP); kutu('direk2', s * 2.9, YR - 1.9, 1.2, .17, .17, 3.0, AHSAP)
kutu('kiris', 0, YR, 2.17, 7, .15, .2, AHSAPY)
for s in (-1, 1): cubuk((s * X, YR, 1.62), (s * (X - .5), YR, 2.1), .075, .09, AHSAP); cubuk((s * X, YR, 1.62), (s * (X + .5), YR, 2.1), .075, .09, AHSAP); cubuk((s * X, YR, 2.17), (s * 2.9, YR - 1.9, 2.17), .13, .18, AHSAPY)
def parmaklik(a, b, n):
    (x0, y0), (x1, y1) = a, b; P = lambda t, z: (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z); cubuk(P(0, .93), P(1, .93), .055, .15, AHSAP); cubuk(P(0, .84), P(1, .84), .05, .05, AHSAP); cubuk(P(0, .12), P(1, .12), .06, .06, AHSAP)
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n
        if i: cubuk(P(t0, .09), P(t0, .86), .06, .06, AHSAP)
        cubuk(P(t0, .13), P(t1, .83), .038, .045, AHSAP); cubuk(P(t0, .83), P(t1, .13), .038, .045, AHSAP)
parmaklik((-X, YR), (X, YR), 4); parmaklik((X, YR), (2.9, YR - 1.9), 3); parmaklik((-X, YR), (-2.9, YR - 1.9), 3)
kutu('doseme', 0, 1.0, -.03, 7, 3.7, .06, DOSEME, .004)
# halat
m, t, b = mt('halat'); b.inputs['Roughness'].default_value = .95; w = dugum(t, 'TexWave', bands_direction='DIAGONAL'); w.inputs['Scale'].default_value = 42; tc = dugum(t, 'TexCoord'); t.links.new(tc.outputs['Object'], w.inputs[0]); rr = dugum(t, 'ValToRGB'); rr.color_ramp.elements[0].color = lin('#6b4a28'); rr.color_ramp.elements[1].color = lin('#dcb888'); t.links.new(w.outputs[0], rr.inputs[0]); t.links.new(rr.outputs[0], b.inputs['Base Color']); bp = dugum(t, 'Bump'); bp.inputs[1].default_value = .01; t.links.new(w.outputs[1], bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal'])
for s in (-1, 1):
    for i in range(5):
        cu = bpy.data.curves.new('h', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .017; cu.bevel_resolution = 4; sp = cu.splines.new('BEZIER'); k = .098; P = [(k, k), (-k, k), (-k, -k), (k, -k)]; sp.bezier_points.add(3); sp.use_cyclic_u = True
        for q, (a, d) in zip(sp.bezier_points, P): q.co = (a, d, (i % 2) * .004); q.handle_left_type = q.handle_right_type = 'AUTO'
        o = bpy.data.objects.new('h', cu); sc.collection.objects.link(o); o.location = (s * X, YR, 1.0 + i * .032); o.scale = (1.0, 1.0, 1); cu.materials.append(m)
# ---------- ampuller ----------
m, t, b = mt('ampul'); b.inputs['Emission Color'].default_value = lin('#ffb45c'); b.inputs['Emission Strength'].default_value = 26; b.inputs['Base Color'].default_value = lin('#ffdca0'); AMP = m
m, t, b = mt('duy'); b.inputs['Base Color'].default_value = lin('#14100e'); b.inputs['Roughness'].default_value = .5; DUY = m
def zincir(a, b, sark, n):
    a, b = Vector(a), Vector(b); pt = [a.lerp(b, i / 40) - Vector((0, 0, sark * 4 * (i / 40) * (1 - i / 40))) for i in range(41)]; cu = bpy.data.curves.new('tel', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0045; sp = cu.splines.new('POLY'); sp.points.add(40)
    for q, p in zip(sp.points, pt): q.co = (*p, 1)
    o = bpy.data.objects.new('tel', cu); sc.collection.objects.link(o); cu.materials.append(DUY)
    for i in range(n):
        t_ = (i + .5) / n; p = a.lerp(b, t_) - Vector((0, 0, sark * 4 * t_ * (1 - t_))); bpy.ops.mesh.primitive_cylinder_add(radius=.011, depth=.04, location=p - Vector((0, 0, .02))); bpy.context.object.data.materials.append(DUY)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.021, location=p - Vector((0, 0, .058)), segments=20, ring_count=12); q = bpy.context.object; q.scale = (1, 1, 1.25); q.data.materials.append(AMP); bpy.ops.object.shade_smooth()
        l = bpy.data.lights.new('l', 'POINT'); l.energy = .55; l.color = lin('#ffb060')[:3]; l.shadow_soft_size = .03; lo = bpy.data.objects.new('l', l); sc.collection.objects.link(lo); lo.location = p - Vector((0, .05, .1)); lo.visible_camera = False
zincir((-X, YR - .1, 2.05), (0.1, YR - .1, 2.07), .2, 8); zincir((.1, YR - .1, 2.07), (X, YR - .1, 2.05), .22, 8); zincir((-X, YR - .1, 2.05), (-2.9, YR - 1.9, 2.05), .16, 6); zincir((X, YR - .1, 2.05), (2.9, YR - 1.9, 2.05), .16, 6)
# ---------- gök ----------
SX, SE = .17, .062 # güneşin yeri (tan)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); L = t.links.new; tc = dugum(t, 'TexCoord'); sx = dugum(t, 'SeparateXYZ'); L(tc.outputs['Generated'], sx.inputs[0])
rp = dugum(t, 'ValToRGB'); L(sx.outputs[2], rp.inputs[0]); e = rp.color_ramp.elements; e[0].position = 0; e[0].color = lin('#ff9f55'); e[1].position = 1; e[1].color = lin('#4a6aa8')
for p, k in ((.05, '#ffb271'), (.12, '#ffc295'), (.22, '#e9c3bd'), (.36, '#a9b1cf'), (.6, '#6f8fc4')): q = e.new(p); q.color = lin(k)
def math_(op, a, b=None, cl=False):
    n = dugum(t, 'Math', operation=op, use_clamp=cl)
    for i, v in enumerate((a, b)):
        if v is None: continue
        if hasattr(v, 'links'): L(v, n.inputs[i])
        else: n.inputs[i].default_value = v
    return n.outputs[0]
g = Vector((SX, 1, SE)).normalized(); vd = dugum(t, 'VectorMath', operation='DOT_PRODUCT'); L(tc.outputs['Generated'], vd.inputs[0]); vd.inputs[1].default_value = g; d = vd.outputs['Value']
hale = math_('ADD', math_('MULTIPLY', math_('POWER', math_('MAXIMUM', d, 0), 45), .75), math_('MULTIPLY', math_('POWER', math_('MAXIMUM', d, 0), 700), 2.6)); disk = math_('MULTIPLY', math_('GREATER_THAN', d, math.cos(.019)), 16)
# bulut: yassı gürültü, güneşe bakan yanı sıcak
mp = dugum(t, 'Mapping'); mp.inputs['Scale'].default_value = (2.4, 2.4, 11); mp.inputs['Location'].default_value = (3.3, .4, .2); L(tc.outputs['Generated'], mp.inputs[0]); nz = dugum(t, 'TexNoise'); nz.inputs['Scale'].default_value = 1.9; nz.inputs['Detail'].default_value = 7; nz.inputs['Roughness'].default_value = .56; nz.inputs['Distortion'].default_value = .5; L(mp.outputs[0], nz.inputs[0])
al = math_('MULTIPLY', math_('MULTIPLY', math_('SUBTRACT', nz.outputs[0], .49), 5, True), math_('MULTIPLY', math_('SUBTRACT', sx.outputs[2], .035), 16, True)); bc = dugum(t, 'ValToRGB'); L(math_('POWER', math_('MAXIMUM', d, 0), 9), bc.inputs[0]); bc.color_ramp.elements[0].color = lin('#c98fa8'); bc.color_ramp.elements[1].color = lin('#ffb27c'); q = bc.color_ramp.elements.new(.45); q.color = lin('#f7a792')
mx = dugum(t, 'Mix', data_type='RGBA'); L(math_('MULTIPLY', al, .82), mx.inputs[0]); L(rp.outputs[0], mx.inputs[6]); L(bc.outputs[0], mx.inputs[7]); bg = dugum(t, 'Background'); L(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = 1.0; b2 = dugum(t, 'Background'); b2.inputs[0].default_value = lin('#ffc877'); L(math_('ADD', hale, disk), b2.inputs[1]); ad = dugum(t, 'AddShader'); L(bg.outputs[0], ad.inputs[0]); L(b2.outputs[0], ad.inputs[1]); wo = dugum(t, 'OutputWorld'); L(ad.outputs[0], wo.inputs[0])
def gunes(v, guc, renk, ang):
    l = bpy.data.lights.new('g', 'SUN'); l.energy = guc; l.color = lin(renk)[:3]; l.angle = math.radians(ang); o = bpy.data.objects.new('g', l); sc.collection.objects.link(o); o.rotation_euler = Vector(v).to_track_quat('Z', 'Y').to_euler()
gunes((SX, 1, SE + .05), 3.2, '#ffb873', 1.5); gunes((.5, -1, .75), 2.1, '#ffdcc4', 30); gunes((-1, .3, .5), .6, '#b9c6ff', 30)
# ---------- deniz ----------
DZ = -7.0; bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 2990, DZ)); o = bpy.context.object; o.scale = (9000, 6000, 1); m, t, b = mt('deniz'); L = t.links.new; o.data.materials.append(m); ge = dugum(t, 'NewGeometry'); mp = dugum(t, 'Mapping'); mp.inputs['Scale'].default_value = (.5, 1.0, 1); L(ge.outputs['Position'], mp.inputs[0])
n1 = dugum(t, 'TexNoise'); n1.inputs['Scale'].default_value = .42; n1.inputs['Detail'].default_value = 6; n1.inputs['Distortion'].default_value = .5; L(mp.outputs[0], n1.inputs[0]); cd = dugum(t, 'CameraData'); mr = dugum(t, 'MapRange'); mr.inputs[1].default_value = 10; mr.inputs[2].default_value = 500; mr.inputs[3].default_value = 1; mr.inputs[4].default_value = .5; L(cd.outputs['View Distance'], mr.inputs[0]); bp = dugum(t, 'Bump'); bp.inputs[1].default_value = .55; L(mr.outputs[0], bp.inputs[0]); L(n1.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
dr = dugum(t, 'ValToRGB'); mr2 = dugum(t, 'MapRange'); mr2.inputs[1].default_value = 12; mr2.inputs[2].default_value = 220; L(cd.outputs['View Distance'], mr2.inputs[0]); L(mr2.outputs[0], dr.inputs[0]); dr.color_ramp.elements[0].color = lin('#3fb3a8'); dr.color_ramp.elements[1].color = lin('#2a5f8a'); q = dr.color_ramp.elements.new(.3); q.color = lin('#2f93a4'); L(dr.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .09; b.inputs['IOR'].default_value = 1.33; L(dr.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .16
# ---------- burun, kayalar, çamlar ----------
def al_(ad):
    once = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}m/{ad}/{ad}.gltf'); y = [o for o in bpy.data.objects if o not in once]; ms = [o for o in y if o.type == 'MESH']
    for o in ms: o.matrix_world = o.matrix_world.copy(); o.parent = None
    for o in y: 
        if o not in ms: bpy.data.objects.remove(o)
    k = sorted(ms, key=lambda o: -len(o.data.polygons)); z = [min((o.matrix_world @ Vector(v))[i] for v in o.bound_box) for o in k for i in (2,)]; 
    for o in k: o.hide_render = True
    return k
def koy(k, x, y, z, s=1, rz=0, ri=0, sz=None):
    o = bpy.data.objects.new('k', k.data); sc.collection.objects.link(o); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ri, 4, 'X') @ Matrix.Diagonal((s, s, sz or s, 1)) @ Matrix.Translation(-Vector((sum(v[0] for v in k.bound_box) / 8, sum(v[1] for v in k.bound_box) / 8, min(v[2] for v in k.bound_box)))) ; return o
def boy(k): return max(v[2] for v in k.bound_box) - min(v[2] for v in k.bound_box), max(v[0] for v in k.bound_box) - min(v[0] for v in k.bound_box)
KY = al_('namaqualand_cliff_01'); BU = al_('namaqualand_boulder_04'); FI = al_('fir_sapling'); SH = al_('shrub_02'); SH3 = al_('shrub_03'); print('boy', [boy(x[0]) for x in (KY, BU, FI, SH, SH3)], [len(x) for x in (KY, BU, FI, SH, SH3)], flush=True)
# arazi: burun tepesi (gürültülü ızgara)
import numpy as np
from mathutils import noise as mn
nx, ny = 200, 140; V = []; F = []; xs = np.linspace(-210, -8, nx); ys = np.linspace(48, 200, ny)
def yuk(x, y):
    kiyi = -23 - 14 * math.sin((y - 60) / 40) - (y - 100) * .30; d = kiyi - x + mn.fractal(Vector((x * .03, y * .03, 2)), 1, 2, 4) * 9; h = DZ - 3 + 8.5 * (1 / (1 + math.exp(-d / 2.2))) + max(0, min(1, d / 60)) * 9; o_ = max(0, min(1, (y - 54) / 26)); h = DZ - 3 + (h - DZ + 3) * o_ * o_ * (3 - 2 * o_); return h + mn.fractal(Vector((x * .11, y * .11, 5)), 1, 2, 4) * 1.5
for y in ys:
    for x in xs: V.append((x, y, yuk(x, y)))
F = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]; me = bpy.data.meshes.new('burun'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(F)); o = bpy.data.objects.new('burun', me); sc.collection.objects.link(o)
m = pbr('leafy_grass', .16, lin('#cfe08a'), 1.35, 1.15, .6); t = m.node_tree; b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'); L = t.links.new; ky = dugum(t, 'TexImage', projection='BOX', projection_blend=.3); ky.image = bpy.data.images.load(PH + 't/rock_face_03/Diffuse.jpg'); tc = dugum(t, 'TexCoord'); mp = dugum(t, 'Mapping'); mp.inputs['Scale'].default_value = (.09,) * 3; L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], ky.inputs[0]); ge = dugum(t, 'NewGeometry'); s_ = dugum(t, 'SeparateXYZ'); L(ge.outputs['Normal'], s_.inputs[0]); rr = dugum(t, 'ValToRGB'); rr.color_ramp.elements[0].position = .62; rr.color_ramp.elements[1].position = .8; L(s_.outputs[2], rr.inputs[0]); kk = dugum(t, 'Mix', data_type='RGBA', blend_type='MULTIPLY'); kk.inputs[0].default_value = 1; L(ky.outputs[0], kk.inputs[6]); kk.inputs[7].default_value = lin('#ffe2c4'); mx = dugum(t, 'Mix', data_type='RGBA'); L(rr.outputs[0], mx.inputs[0]); L(kk.outputs[2], mx.inputs[6]); L(b.inputs['Base Color'].links[0].from_socket, mx.inputs[7]); L(mx.outputs[2], b.inputs['Base Color']); me.materials.append(m)
hb, eb = boy(BU[0])
for i in range(46):
    y = R.uniform(52, 165); x = -19 - 14 * math.sin((y - 60) / 40) - (y - 100) * .30 + R.uniform(-4, 5); s = R.uniform(3, 8.5) / eb; koy(BU[0], x, y, DZ - R.uniform(.5, 2), s, R.uniform(0, 6.3), R.uniform(-.3, .3))
for x, y, k in ((-9, 74, 5), (-5.5, 79, 3.2), (4, 118, 5), (17, 150, 9), (24, 156, 6), (75, 260, 22), (92, 268, 15)): koy(BU[0], x, y, DZ - k * .18, k / eb, R.uniform(0, 6.3))
hf, _ = boy(FI[0]); 
def zemin(x, y): return yuk(x, y)
for i in range(260):
    y = R.uniform(74, 190); x = -27 - 14 * math.sin((y - 60) / 40) - (y - 100) * .30 - abs(R.gauss(0, 24)); h = R.uniform(6, 12.5)
    if x < -205: continue
    z = zemin(x, y); k = FI[R.randrange(len(FI))]; koy(k, x, y, z - .4, h / max(.01, boy(k)[0]), R.uniform(0, 6.3))
# uzak tepeler
for x0, x1, y, h, renk in ((-900, -120, 900, 46, '#8d88b4'), (-700, -200, 640, 40, '#7d7ea4')):
    P = [(x0 + (x1 - x0) * i / 90, y, DZ + max(-1, h * (1 - i / 90) ** .7 * (.75 + .5 * mn.fractal(Vector((i * .09, y, 1)), 1, 2, 5)))) for i in range(91)]; me = bpy.data.meshes.new('uzak'); me.from_pydata(P + [(a, b_, DZ - 5) for a, b_, _ in P], [], [(i, i + 1, i + 92, i + 91) for i in range(90)]); o = bpy.data.objects.new('uzak', me); sc.collection.objects.link(o); m, t, b = mt('uzak'); b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = lin(renk); b.inputs['Emission Strength'].default_value = .8; b.inputs['Roughness'].default_value = 1; me.materials.append(m)
# korkuluğun ardındaki çalılar, çimen
for i in range(90):
    x = R.uniform(-4.4, 4.4); k = SH[R.randrange(len(SH))]; h = R.uniform(.5, .95) * (.55 + .55 * min(1, abs(x) / 1.7)); koy(k, x, YR + R.uniform(.45, 1.5), -.62, h / max(.05, boy(k)[0]), R.uniform(0, 6.3), R.uniform(-.25, .25))
CI = al_('flower_gazania')
for i in range(26):
    x = R.uniform(-4, 4); k = CI[R.randrange(len(CI))]; koy(k, x, YR + R.uniform(.62, 1.0), -.25 + R.uniform(0, .18), R.uniform(.22, .34) / max(.05, boy(k)[0]), R.uniform(0, 6.3))
sc.render.filepath = OUT; bpy.ops.render.render(write_still=True); print('bitti', OUT)
