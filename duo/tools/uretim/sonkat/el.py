# Zarif Bey'in beyaz eldiveni: kapsüllerden birleşik, voxel remesh ile yumuşatılmış üç poz
import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
import bmesh
from mathutils import Vector
sifirla(); sc=bpy.context.scene; hepsi=[]
def kapsul(a,b,r0,r1,yas=1): 
    A=Vector(a); B=Vector(b); n=max(2,int((B-A).length/.006)); 
    for i in range(n+1): t=i/n; p=A.lerp(B,t); bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=9,radius=r0+(r1-r0)*t,location=p); o=bpy.context.object; o.scale=(1,1,yas); parca.append(o)
def dondur(v,ax,a): from mathutils import Matrix; return Matrix.Rotation(a,3,ax)@v
def parmak(kok,yon,uz,kiv,r,eks=Vector((1,0,0))): # kok: başlangıç, yon: ilk yön; her boğumda kiv kadar bükülür (avuca doğru)
    p=Vector(kok); d=Vector(yon).normalized()
    for i,(l,k) in enumerate(zip(uz,kiv)): d=dondur(d,eks,-k); q=p+d*l; kapsul(p,q,r*(1-.09*i),r*(1-.09*(i+1))); p=q
def poz(ad,kiv,bas):
    global parca; parca=[]
    # avuç: parmaklar +Y, sırt +Z; bilek y=0
    for x,w in ((-.026,.021),(-.009,.0225),(.009,.0225),(.026,.020)): kapsul((x*.72,.012,0),(x,.088,.002),w*.95,w*.86,.72)
    for x,uz,r,k in zip((-.0315,-.0105,.0105,.0305),((.036,.026,.020),(.042,.029,.022),(.039,.027,.021),(.030,.021,.017)),(.0108,.0114,.011,.0098),kiv): parmak((x,.092,.002),(x*3,1,0),uz,k,r)
    parmak((-.030,.030,-.004),*bas,r=.0128)
    kapsul((0,-.03,0),(0,.02,0),.0265,.028,.86)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parca]; bpy.context.view_layer.objects.active=parca[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.0022; m=o.modifiers.new('s','SMOOTH'); m.iterations=5; m.factor=.5; m=o.modifiers.new('d','DECIMATE'); m.ratio=.20 
    bpy.ops.object.convert(target='MESH'); o.name=ad; print(ad,len(o.data.polygons)); bpy.ops.object.shade_smooth(); hepsi.append(o); return o
D=math.radians
poz('isaret',[(D(4),D(3),D(3)),(D(78),D(92),D(50)),(D(84),D(94),D(50)),(D(88),D(92),D(50))],((-.55,.75,-.62),(.034,.030,.022),(D(20),D(30),D(20))))
poz('acik',[(D(6),D(10),D(8)),(D(8),D(12),D(9)),(D(12),D(14),D(10)),(D(17),D(18),D(12))],((-1,.72,-.18),(.036,.030,.022),(D(6),D(6),D(4))))
poz('tut',[(D(38),D(42),D(26)),(D(42),D(44),D(26)),(D(48),D(46),D(28)),(D(56),D(48),D(30))],((-.35,.9,-.9),(.036,.030,.022),(D(4),D(14),D(10))))
# kol: siyah kol ağzı, beyaz manşet, pirinç düğme
A=Ag(); A.torna('beyaz',0,-.028,0,[(.0275,.018),(.034,.016),(.036,.0),(.0365,-.022),(.03,-.022)][::-1],28,'y'); A.torna('kara',0,-.045,0,[(.036,.0),(.041,-.002),(.043,-.02),(.052,-.30),(.056,-.42)][::-1],28,'y'); A.kure('pirinc',.0,-.038,.036,.0062,12,8); [A.boru('kara',[(x,.022,.0215),(x*1.05,.075,.020)],.0011,5) for x in (-.014,0,.014)]
k=nesneler(A,{}); k[0].name='kol'
m=bpy.data.materials.new('eldiven'); 
for o in hepsi: o.data.materials.clear(); o.data.materials.append(m)
for i,o in enumerate(hepsi): o.location.x=(i-1)*.18
import shutil
if 'hizli' in sys.argv:
    m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.8,.78,.74,1); lamba('a',-.3,-.2,.5,6,(1,.8,.6),.05); lamba('b',.4,.3,.3,2,(.5,.8,1),.05); bak('on-el',(0,-.02,.62),(0,.05,0),w=700,h=380,fov=50); sys.exit()
for o in hepsi: o.location.x=0
aktar('el',hepsi+k)
