# Birini Çek'in eldivenleri: yumruk (taş), açık (kâğıt), makas; Papaz Kaçtı'nın işaret eden eli. el.py ile aynı kemik düzeni
import sys; sys.path.insert(0,'/tmp/duo-uretim/v21-sonkat/py'); from kit import *
from mathutils import Vector, Matrix
sifirla(); hepsi=[]
def kapsul(a,b,r0,r1,yas=1):
    A=Vector(a); B=Vector(b); n=max(2,int((B-A).length/.006))
    for i in range(n+1): t=i/n; p=A.lerp(B,t); bpy.ops.mesh.primitive_uv_sphere_add(segments=14,ring_count=9,radius=r0+(r1-r0)*t,location=p); o=bpy.context.object; o.scale=(1,1,yas); parca.append(o)
def parmak(kok,yon,uz,kiv,r,eks=Vector((1,0,0))):
    p=Vector(kok); d=Vector(yon).normalized()
    for i,(l,k) in enumerate(zip(uz,kiv)): d=Matrix.Rotation(-k,3,eks)@d; q=p+d*l; kapsul(p,q,r*(1-.08*i),r*(1-.08*(i+1))); p=q
UZ=((.036,.024,.017),(.041,.026,.018),(.038,.025,.017),(.030,.020,.014)); RR=(.0152,.0158,.0152,.0138)
def poz(ad,kiv,bas,yay=(3,3,3,3)):
    global parca; parca=[]
    for x,w in ((-.027,.025),(-.009,.0275),(.009,.0275),(.027,.024)): kapsul((x*.72,.012,0),(x,.088,.002),w*1.0,w*.9,.86)
    for x,uz,r,k,y in zip((-.0345,-.0115,.0115,.0340),UZ,RR,kiv,yay): parmak((x,.092,.002),(x*y,1,0),uz,k,r)
    parmak((-.030,.030,-.004),*bas[:3],r=.0168,eks=bas[3] if len(bas)>3 else Vector((1,0,0))); kapsul((0,-.03,0),(0,.02,0),.0275,.029,.88)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in parca]; bpy.context.view_layer.objects.active=parca[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o=bpy.context.object; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.0021; m=o.modifiers.new('s','SMOOTH'); m.iterations=5; m.factor=.5; m=o.modifiers.new('d','DECIMATE'); m.ratio=.10
    bpy.ops.object.convert(target='MESH'); o.name=ad; print(ad,len(o.data.polygons)); bpy.ops.object.shade_smooth(); hepsi.append(o); return o
D=math.radians; K=(D(84),D(96),D(62))
poz('tas',[(D(82),D(96),D(60)),(D(84),D(97),D(60)),(D(86),D(97),D(60)),(D(88),D(96),D(60))],((-.05,.62,-.95),(.032,.031,.024),(D(20),D(38),D(44)),Vector((.25,.2,-1))),(1,1,1,1))
poz('kagit',[(D(3),D(5),D(4)),(D(3),D(5),D(4)),(D(4),D(6),D(4)),(D(6),D(8),D(5))],((-1,.62,-.10),(.038,.032,.024),(D(3),D(3),D(2))),(7,5,5,8))
poz('makas',[(D(2),D(3),D(3)),(D(2),D(3),D(3)),(D(86),D(97),D(60)),(D(90),D(96),D(60))],((.10,.62,-.95),(.032,.032,.024),(D(18),D(34),D(40)),Vector((.25,.2,-1))),(9,-14,1,1))
poz('isaret',[(D(4),D(3),D(3)),(D(80),D(94),D(56)),(D(84),D(95),D(56)),(D(88),D(94),D(56))],((-.05,.62,-.95),(.032,.031,.024),(D(20),D(34),D(40)),Vector((.25,.2,-1))),(2,1,1,1))
A=Ag(); A.torna('beyaz',0,-.028,0,[(.0285,.018),(.036,.016),(.039,.0),(.0395,-.024),(.032,-.024)][::-1],28,'y'); A.torna('pirinc',0,-.050,0,[(.0400,.004),(.0415,.002),(.0415,-.010),(.0400,-.012)][::-1],28,'y')
[A.boru('kursun',[(x,.020,.0262),(x*1.08,.05,.0262),(x*1.12,.080,.0245)],.0013,5) for x in (-.017,0,.017)]; k=nesneler(A,{}); k[0].name='manset'
B=Ag(); B.torna('beyaz',0,-.058,0,[(.038,.0),(.043,-.006),(.046,-.03),(.058,-.30),(.060,-.60)][::-1],24,'y'); k2=nesneler(B,{},'k_'); k2[0].name='kol'
m=bpy.data.materials.new('eldiven')
for o in hepsi+k2: o.data.materials.clear(); o.data.materials.append(m)
if 'hizli' in sys.argv:
    AR='arka' in sys.argv
    for i,o in enumerate(hepsi): o.location.x=(i-1.5)*.15
    m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.8,.78,.74,1); lamba('a',-.3,-.2,.5,6,(1,.8,.6),.05); lamba('b',.4,.3,.3,2,(.5,.8,1),.05); lamba('c',.1,-.3,-.5,6,(1,.8,.6),.05); bak('on-el',(0,.05,-.62 if AR else .62),(0,.05,0),w=760,h=340,fov=52); sys.exit()
aktar('el2',hepsi+k+k2)
