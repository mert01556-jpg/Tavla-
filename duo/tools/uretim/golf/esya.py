# Mini golf eşyaları: Blender'da kurulur, köşe renklerine gölge (AO) pişirilir, tek ikili dosyaya paketlenir.
#   python esya.py <çıktı klasörü> [önizleme.png]      → esya.bin  (JSON başlık + Int16 konum, Int8 normal, Uint8 renk; renk.a = ışıma)
# Ölçü: oyun birimi (top yarıçapı .06). x sağ, y ileri, z yukarı.
import bpy, bmesh, math, random, sys, json, struct, numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
OUT=sys.argv[1]; PRE=sys.argv[2] if len(sys.argv)>2 else None; R=random.Random(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h): c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
P=[]   # sıradaki eşyanın parçaları
def koy(bm,col,em=0,ang=40,loc=(0,0,0),rot=(0,0,0),sc=(1,1,1),bev=0,sub=0,seg=2,jit=0,grad=None):
    me=bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o)
    if isinstance(sc,(int,float)): sc=(sc,)*3
    o.matrix_world=Matrix.LocRotScale(Vector(loc),Matrix.Identity(3) if not any(rot) else (Matrix.Rotation(math.radians(rot[2]),3,'Z')@Matrix.Rotation(math.radians(rot[1]),3,'Y')@Matrix.Rotation(math.radians(rot[0]),3,'X')),Vector(sc)); me.transform(o.matrix_world); o.matrix_world=Matrix.Identity(4)
    if bev: m=o.modifiers.new('b','BEVEL'); m.width=bev; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=math.radians(35)
    if sub: m=o.modifiers.new('s','SUBSURF'); m.levels=sub
    d=bpy.context.evaluated_depsgraph_get(); m2=bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o); P.append((m2,lin(col) if isinstance(col,str) else col,em,ang,jit,grad)); return m2
def kutu(w,d,h,col,loc=(0,0,0),rot=(0,0,0),bev=.02,taban=True,**k):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    if taban: bmesh.ops.translate(bm,vec=(0,0,h/2),verts=bm.verts)
    return koy(bm,col,loc=loc,rot=rot,bev=bev,**k)
def silindir(r,h,col,loc=(0,0,0),rot=(0,0,0),r2=None,n=20,bev=0,**k):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h); bmesh.ops.translate(bm,vec=(0,0,h/2),verts=bm.verts); return koy(bm,col,loc=loc,rot=rot,bev=bev,**k)
def top(r,col,loc=(0,0,0),sc=(1,1,1),n=2,rot=(0,0,0),yum=0,sik=2.2,tohum=0,duz=None,**k):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=n,radius=r)
    for v in bm.verts:
        if yum: v.co*=1+yum*noise.noise(v.co/r*sik*.5+Vector((tohum*3.1,tohum*1.7,0)))
        if duz is not None and v.co.z<duz*r: v.co.z=duz*r
    return koy(bm,col,loc=loc,sc=sc,rot=rot,**k)
def torna(pr,col,n=24,loc=(0,0,0),rot=(0,0,0),sc=1,**k):
    bm=bmesh.new(); hal=[]
    for r,z in pr: hal.append([bm.verts.new((r*math.cos(a),r*math.sin(a),z)) for a in (2*math.pi*i/n for i in range(n))] if r>1e-5 else [bm.verts.new((0,0,z))])
    for A,B in zip(hal,hal[1:]):
        for i in range(n):
            j=(i+1)%n
            if len(A)==1 and len(B)==1: continue
            if len(A)==1: bm.faces.new((A[0],B[j],B[i]))
            elif len(B)==1: bm.faces.new((A[i],A[j],B[0]))
            else: bm.faces.new((A[i],A[j],B[j],B[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return koy(bm,col,loc=loc,rot=rot,sc=sc,**k)
def boru(pts,r,col,n=8,r2=None,**k):
    pts=[Vector(p) for p in pts]; bm=bmesh.new(); hal=[]; up=Vector((0,0,1))
    for i,p in enumerate(pts):
        t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized(); a=t.cross(up if abs(t.z)<.95 else Vector((1,0,0))).normalized(); b=t.cross(a); q=r if r2 is None else r+(r2-r)*i/(len(pts)-1); hal.append([bm.verts.new(p+(a*math.cos(x)+b*math.sin(x))*q) for x in (2*math.pi*j/n for j in range(n))])
    for A,B in zip(hal,hal[1:]):
        for i in range(n): bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bm.faces.new(hal[0][::-1]); bm.faces.new(hal[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return koy(bm,col,**k)
def yassi(pts,d,col,loc=(0,0,0),rot=(0,0,0),**k):   # xy'de dış çizgi, z'de d kalınlık
    bm=bmesh.new(); a=[bm.verts.new((x,y,0)) for x,y in pts]; b=[bm.verts.new((x,y,d)) for x,y in pts]; bm.faces.new(a[::-1]); bm.faces.new(b); n=len(pts)
    for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return koy(bm,col,loc=loc,rot=rot,**k)
ESYA={}
def esya(ad,ao=1.0,mes=.8):
    def f(fn):
        P.clear(); fn(); T=[]; bmA=bmesh.new()
        for me,*_ in P: bmA.from_mesh(me)
        bmA.faces.ensure_lookup_table(); bvh=BVHTree.FromBMesh(bmA); rays=[]
        g=(1+5**.5)/2
        for i in range(56): z=1-(i+.5)/56; a=2*math.pi*i/g; q=math.sqrt(1-z*z); rays.append(Vector((q*math.cos(a),q*math.sin(a),z)))
        V={}; VL=[]; F=[]
        for me,col,em,ang,jit,grad in P:
            bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=bm.faces); lim=math.radians(ang)
            for e in bm.edges: e.smooth=len(e.link_faces)==2 and e.calc_face_angle(0)<lim
            for fc in bm.faces: fc.smooth=True
            bm.to_mesh(me); bm.free(); me.update(); cn=[tuple(c.vector) for c in me.corner_normals]; aoC={}
            for t in me.polygons:
                ix=[]
                for li in t.loop_indices:
                    vi=me.loops[li].vertex_index; p=me.vertices[vi].co; n=Vector(cn[li]); k0=(vi,round(n.x,1),round(n.y,1),round(n.z,1))
                    if k0 not in aoC:
                        s=0; w=0; u=n.orthogonal().normalized(); vv=n.cross(u); q=p+n*.012
                        for r in rays:
                            d=u*r.x+vv*r.y+n*r.z; w+=r.z; h=bvh.ray_cast(q,d,mes)
                            if h[0] is None: s+=r.z*(1 if d.z>-.15 or q.z>.35 else .72)
                            else: s+=r.z*min(1,h[3]/mes)*.55
                        aoC[k0]=s/w
                    A=1-(1-aoC[k0])*ao; c=[x*(.32+.68*A) for x in col]
                    if grad: kk=max(0,min(1,(p.z-grad[0])/(grad[1]-grad[0]))); g2=lin(grad[2]) if isinstance(grad[2],str) else grad[2]; c=[(a*(1-kk)+b*kk*(.32+.68*A)) for a,b in zip(c,g2)]
                    if jit: j=1+jit*noise.noise(p*7+Vector((3,1,2))); c=[x*j for x in c]
                    if em: c=[x*(.75+.25*A) for x in col]
                    k=(round(p.x,4),round(p.y,4),round(p.z,4),round(n.x,2),round(n.y,2),round(n.z,2),round(c[0],3),round(c[1],3),round(c[2],3),em)
                    if k not in V: V[k]=len(VL); VL.append((p.x,p.z,-p.y,n.x,n.z,-n.y,*[max(0,min(1,x)) for x in c],em))
                    ix.append(V[k])
                F.append(ix)
        bmA.free(); ESYA[ad]=(np.array(VL,np.float32),np.array(F,np.uint32)); print(ad,len(VL),len(F),flush=True)
    return f
# ───────────── ortak renkler
AH,AH2,AHK='#b9763f','#d69a5c','#7a4526'; KREM='#fff1d6'; YES,YES2,YES3='#5cb848','#86d455','#3a8a44'; KAR='#f4f8ff'
def yaprakkume(col,ust,L,yum=.35,n=2,sik=3.2):
    for i,(x,y,z,r) in enumerate(L): top(r,col,(x,y,z),(1,1,.86),n=n,yum=yum,sik=sik,tohum=i,ang=70,grad=(z-r*.7,z+r*.75,ust))
# ───────────── ADA BAHÇESİ
@esya('agac')
def _(): boru([(0,0,-.1),(.03,0,.3),(-.02,.02,.62),(.02,0,.9)],.085,AHK,n=9,r2=.05,jit=.3); boru([(0,0,.5),(.16,.02,.72),(.26,.05,.9)],.04,AHK,n=7,r2=.02); yaprakkume('#2f8f3e','#a4e05a',[(0,0,1.18,.42),(.30,.06,.98,.29),(-.29,.10,1.0,.30),(.02,-.24,.95,.28),(.05,.25,1.02,.30),(-.1,-.05,1.48,.26)],n=3)
@esya('agac2')
def _(): boru([(0,0,-.1),(-.02,0,.4),(.02,.02,.7)],.07,AHK,n=8,r2=.045); yaprakkume('#e06a3a','#ffc65c',[(0,0,.98,.36),(.22,.08,.84,.24),(-.22,-.04,.86,.25),(0,.02,1.26,.22)],n=3)
@esya('cali')
def _(): yaprakkume('#2f8a42','#8fd850',[(0,0,.13,.22),(.20,.05,.10,.16),(-.19,.02,.10,.17),(.03,-.12,.09,.15)],yum=.45)
@esya('palmiye')
def _():
    g=[(0,0,-.1),(.04,0,.3),(.12,0,.7),(.24,0,1.08),(.40,0,1.42)]; boru(g,.085,'#a8764a',n=9,r2=.055,jit=.5)
    for i in range(7): t=i/7*1.45; x=.4*(max(0,t)/1.42)**1.7; torna([(.092-.03*i/7,0),(.075-.03*i/7,.05)],'#8a5a34',10,(x,0,t+.05))
    for i in range(9):
        a=2*math.pi*i/9+.2; L=.78+.12*math.sin(i*2.3); bm=bmesh.new(); prev=None; N=7
        for k in range(N+1):
            t=k/N; w=.115*math.sin(math.pi*min(1,t*.93+.07))**.8+.008; r=.05+L*t; z=.24*math.sin(t*1.9)-.42*t*t; c=Vector((r*math.cos(a),r*math.sin(a),z)); s=Vector((-math.sin(a),math.cos(a),0)); q=[bm.verts.new(c+s*w-Vector((0,0,.05*w/.1))),bm.verts.new(c+Vector((0,0,.02))),bm.verts.new(c-s*w-Vector((0,0,.05*w/.1)))]
            if prev: bm.faces.new((prev[0],prev[1],q[1],q[0])); bm.faces.new((prev[1],prev[2],q[2],q[1]))
            prev=q
        geom=bmesh.ops.duplicate(bm,geom=bm.faces[:]+bm.verts[:]+bm.edges[:])['geom']; fs=[g for g in geom if isinstance(g,bmesh.types.BMFace)]; bmesh.ops.reverse_faces(bm,faces=fs)
        for v in {v for f in fs for v in f.verts}: v.co.z-=.006
        koy(bm,'#2f9a4a',loc=(.40,0,1.44),ang=60,grad=(1.0,1.75,'#a8e65a'))
    for a in (0,2.1,4.2): top(.07,'#8a5230',(.40+.09*math.cos(a),.09*math.sin(a),1.36),n=2)
def cicek(renk,goz,n,tohum):
    r=random.Random(tohum)
    for i in range(n):
        a=r.random()*6.28; d=.17*math.sqrt(r.random()); x,y=d*math.cos(a),d*math.sin(a); h=.09+.09*r.random(); boru([(x,y,-.03),(x*1.08,y*1.08,h)],.006,'#4aa040',n=3)
        bm=bmesh.new(); X,Y=x*1.08,y*1.08   # taç yaprağı: ortası kabarık baklava, dört üçgen
        for k in range(5):
            b=2*math.pi*k/5+i; q=lambda d,e,z: bm.verts.new((X+d*math.cos(b)-e*math.sin(b),Y+d*math.sin(b)+e*math.cos(b),h+z)); v=[q(.004,0,.002),q(.030,-.020,.0),q(.050,0,.004),q(.030,.020,.0)]; m=q(.030,0,.012)
            for j in range(4): bm.faces.new((v[j],v[(j+1)%4],m))
        koy(bm,renk,ang=80); torna([(.015,.006),(0,.022)],goz,5,(X,Y,h),ang=80)
    for i in range(7): a=r.random()*6.28; d=.05+.13*r.random(); x,y=d*math.cos(a),d*math.sin(a); torna([(.016,-.02),(.010,.05),(0,.10+.04*r.random())],'#3f9a40',5,(x,y,0),(r.random()*40-20,r.random()*40-20,0))
@esya('cicek1')
def _(): cicek('#fff6fb','#ffc83a',9,1)
@esya('cicek2')
def _(): cicek('#ff7fb4','#fff0a0',9,2)
@esya('cicek3')
def _(): cicek('#ffcf3f','#e8862a',8,3)
@esya('cicek4')
def _(): cicek('#8f7bff','#fff0a0',8,4)
@esya('ot')
def _():
    r=random.Random(9)
    for i in range(9): a=r.random()*6.28; d=.09*math.sqrt(r.random()); torna([(.013,-.02),(.009,.06),(0,.11+.07*r.random())],'#3f9f42',4,(d*math.cos(a),d*math.sin(a),0),(r.random()*46-23,r.random()*46-23,0),grad=(0,.14,'#a6e25c'))
@esya('kaya')
def _(): top(.22,'#a79c96',(0,0,.06),(1.2,1,.75),n=3,yum=.5,sik=2.6,ang=34,duz=-.35,jit=.25,grad=(.02,.26,'#d9cfc4')); top(.12,'#a0958f',(.24,.08,.03),(1,1.1,.8),n=2,yum=.5,ang=34,tohum=3,jit=.25)
@esya('kaya2')
def _(): top(.15,'#a79c96',(0,0,.05),(1,1.25,.8),n=3,yum=.55,sik=2.8,ang=34,tohum=7,jit=.25,grad=(.02,.2,'#d9cfc4'))
@esya('cit')
def _():
    for z in (.10,.21): kutu(1.0,.022,.035,'#fffaf0',(0,0,z),bev=.006)
    for i in range(6): x=-.42+i*.168; yassi([(-.032,0),(.032,0),(.032,.25),(0,.30),(-.032,.25)],.024,'#ffffff',(x,.03,0),(90,0,0),bev=.006,seg=1)
@esya('bank')
def _():
    for x in (-.24,.24): kutu(.04,.20,.17,'#4b5a66',(x,0,0),bev=.01); kutu(.035,.03,.22,'#4b5a66',(x,.10,.16),(-12,0,0),bev=.008)
    for y in (-.07,0,.07): kutu(.60,.055,.025,AH2,(0,y,.17),bev=.008,jit=.2)
    for z in (.25,.33): kutu(.60,.022,.055,AH2,(0,.115+(z-.25)*.2,z),(-12,0,0),bev=.008,jit=.2)
@esya('semsiye')
def _():
    silindir(.016,.95,'#fff8ea',(0,0,0),n=8); n=12; r=.50
    for i in range(n):
        a0,a1=2*math.pi*i/n,2*math.pi*(i+1)/n; bm=bmesh.new(); pr=[(0,.98),(.2,.945),(.38,.87),(r,.77)]; h=[[bm.verts.new((q*math.cos(a),q*math.sin(a),z)) for q,z in pr] for a in (a0,(a0+a1)/2,a1)]
        for A,B in zip(h,h[1:]):
            for k in range(3): bm.faces.new((A[k],A[k+1],B[k+1],B[k]))
        for A,B in zip(h,h[1:]): u=bm.verts.new(A[3].co*1+Vector((0,0,-.05))); w=bm.verts.new(B[3].co+Vector((0,0,-.05))); bm.faces.new((A[3],u,w,B[3]))
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); koy(bm,'#ff6f61' if i%2 else '#fff6e6',ang=50)
    top(.028,'#ffd27a',(0,0,1.0),n=2); kutu(.36,.78,.02,'#6fdcf5',(.42,-.1,.0),(0,0,12),bev=.008); kutu(.36,.14,.022,'#ffffff',(.40,-.1,.002),(0,0,12),bev=.006)
@esya('degirmen',mes=.9)
def _():
    # taş kaide: x ±.86, y 0…80 cm; kemerli geçit ±.19
    W,D,H=.93,.80,.44; ay=[(.19,0),(.19,.17)]+[(.19*math.cos(a),.17+.13*math.sin(a)) for a in [math.pi*k/10 for k in range(1,10)]]+[(-.19,.17),(-.19,0)]
    yassi([(W,0),(W,H),(-W,H),(-W,0)]+ay[::-1],D,'#d9c7ac',(0,D,0),(90,0,0),bev=.018,jit=.2)
    r=random.Random(3)
    for i in range(46):
        s=r.choice((-1,1)); x=s*(.27+.58*r.random()); z=.04+.34*r.random(); w=.06+.05*r.random(); kutu(w,.03,.045+.02*r.random(),r.choice(('#c9b395','#e8d8bd','#bfa88a','#d2bd9e')),(x,-.004,z),bev=.012,seg=2)
    for a in range(11): t=math.pi*a/10; kutu(.05,.05,.062,'#fff0d2' if a%2 else '#e8c792',(.222*math.cos(t),-.012,.17+.162*math.sin(t)),(0,90-math.degrees(t),0),bev=.01,taban=False)
    kutu(1.94,.90,.05,AH,(0,.40,H-.01),bev=.012,jit=.2)
    torna([(.50,.44),(.47,.8),(.40,1.32),(.385,1.42),(0,1.42)],'#fff4e0',28,(0,.42,0),ang=50); torna([(.515,.46),(.52,.50),(.50,.54)],AHK,28,(0,.42,0)); torna([(.44,1.36),(.455,1.39),(.44,1.43),(.38,1.44)],AHK,28,(0,.42,0))
    torna([(.47,1.42),(.40,1.56),(.27,1.76),(.12,1.90),(0,1.94)],'#e2574a',24,(0,.42,0),grad=(1.4,1.95,'#ff9a6e'),ang=50)
    for z,q in ((1.50,.445),(1.60,.385),(1.70,.315),(1.80,.225)): torna([(q+.012,z-.012),(q+.014,z),(q-.02,z+.02)],'#b93d36',24,(0,.42,0))
    top(.045,'#ffd27a',(0,.42,1.96),n=2)
    for x,z,w in ((0,.76,.09),(.0,1.0,0)):
        if w: kutu(.22,.03,.26,AHK,(x,-.045,z-.10),bev=.01); kutu(.16,.03,.20,'#ffe7a0',(x,-.055,z-.07),bev=.004,em=.55); kutu(.02,.03,.20,AHK,(x,-.066,z-.07),bev=.002); kutu(.16,.03,.018,AHK,(x,-.066,z+.02),bev=.002)
    silindir(.045,.34,AHK,(0,.10,1.16),(90,0,0),n=14)
    for x in (-.62,.62): kutu(.26,.03,.03,AHK,(x,-.035,.13),bev=.006); [top(.045,c,(x+dx,-.05,.19),n=2,yum=.3) for dx,c in ((-.09,'#ff7fb4'),(0,'#ffcf3f'),(.09,'#ff7fb4'))]; [top(.04,YES,(x+dx,-.045,.16),n=1) for dx in (-.11,-.04,.04,.11)]
@esya('kanat',ao=.35)
def _():
    silindir(.085,.10,'#d9483f',(0,.03,0),(90,0,0),n=18,bev=.02); top(.05,'#ffd27a',(0,-.075,0),n=2)
    for k in range(4):
        a=90*k; M=Matrix.Rotation(math.radians(a),4,'Y')
        def p(x,z): v=M@Vector((x,0,z)); return (v.x,v.y,v.z)
        b=[]; kutu(.045,.03,1.0,AHK,p(0,.5),(0,a,0),bev=.008,taban=False)
        x0=.055; kutu(.17,.012,.70,'#fff8ea',(p(.10,.62)[0],.004,p(.10,.62)[2]),(0,a,0),bev=.004,taban=False)
        for z in (.28,.45,.62,.79,.96): q=p(.09,z); kutu(.22,.022,.022,'#e2574a',(q[0],-.006,q[2]),(0,a,0),bev=.004,taban=False)
        q=p(.19,.62); kutu(.022,.022,.72,'#e2574a',(q[0],-.006,q[2]),(0,a,0),bev=.004,taban=False)
@esya('sandal')
def _():  # güverte fizikten gelir (y 0…2.3, üst z 0 → −.21); gövde ve korkuluk
    n=12; L=2.34
    def kes(t): return .52+.05*math.sin(math.pi*t)
    bm=bmesh.new(); hal=[]
    for i in range(n+1):
        t=i/n; y=-.02+L*t; z=-.21*t; w=kes(t); hal.append([bm.verts.new((s*x,y,z+dz)) for s,x,dz in ((-1,w-.02,.13),(-1,w,.10),(-1,w*.96,-.08),(-1,w*.70,-.26),(1,w*.70,-.26),(1,w*.96,-.08),(1,w,.10),(1,w-.02,.13),(1,w-.09,.13),(1,w-.09,-.03),(-1,w-.09,-.03),(-1,w-.09,.13))])
    for A,B in zip(hal,hal[1:]):
        for i in range(12): bm.faces.new((A[i],A[(i+1)%12],B[(i+1)%12],B[i]))
    for h in (hal[0],hal[-1]): bm.faces.new(h[1:7]); bm.faces.new((h[0],h[1],h[10],h[11])); bm.faces.new((h[6],h[7],h[8],h[9])); bm.faces.new((h[1],h[6],h[9],h[10]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); koy(bm,'#ff7a5c',ang=35,grad=(-.35,-.05,'#fff4e2'))
    for s in (-1,1):
        boru([(s*(kes(i/8)+.005),-.02+L*i/8,-.21*i/8+.135) for i in range(9)],.026,AH2,n=8,jit=.2); boru([(s*(kes(i/8)+.012),-.02+L*i/8,-.21*i/8+.01) for i in range(9)],.016,'#3aa7c9',n=6)
        for t in (.12,.88): y=-.02+L*t; silindir(.02,.34,AHK,(s*.51,y,-.21*t+.1),n=8); top(.036,'#ffd27a',(s*.51,y,-.21*t+.46),n=2)
        for k in range(8): # bayrak ipi
            t=(k+.5)/8*.76+.12; y=-.02+L*t; z=-.21*t+.40-.10*math.sin(math.pi*(k+.5)/8); yassi([(-.05,0),(.05,0),(0,-.085)],.006,['#6fdcf5','#ff8fc4','#ffd27a','#fff6e6'][k%4],(s*.51,y,z),(90,0,90))
        boru([(s*.51,-.02+L*(.12+.76*i/12),-.21*(.12+.76*i/12)+.41-.10*math.sin(math.pi*i/12)) for i in range(13)],.006,'#fff6e6',n=5)
        torna([(.055,-.022),(.085,-.012),(.085,.012),(.055,.022),(.055,-.022)],'#ffffff',16,(s*.60,1.12,-.08),(0,90,0)) # can simidi
@esya('ev')
def _():
    kutu(1.0,.8,.62,'#fff2dc',(0,0,0),bev=.03); 
    for s in (-1,1): yassi([(-.58,0),(.58,0),(.58,.06),(-.58,.06)],1.1,'#e2574a',(0,0,.60),(0,0,0),bev=.01) if 0 else None
    bm=bmesh.new(); v=[bm.verts.new(p) for p in ((-.60,-.50,.58),(.60,-.50,.58),(.60,.50,.58),(-.60,.50,.58),(-.60,0,1.06),(.60,0,1.06))]
    for f in ((0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)): bm.faces.new([v[i] for i in f])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); koy(bm,'#e8604f',bev=.02,ang=30,grad=(.6,1.1,'#ff9a6e')); kutu(.14,.14,.34,'#d9c7ac',(.3,.16,.8),bev=.012); kutu(.2,.04,.36,'#3aa7c9',(0,-.40,0),bev=.012)
    for x in (-.32,.32): kutu(.2,.03,.2,'#ffffff',(x,-.40,.24),bev=.01); kutu(.15,.03,.15,'#ffe7a0',(x,-.412,.265),bev=.004,em=.45)
@esya('tabela')
def _(): silindir(.022,.34,AHK,(0,0,-.03),n=8); kutu(.30,.035,.17,AH2,(0,-.02,.26),(0,4,0),bev=.02,jit=.2); yassi([(-.08,-.018),(.03,-.018),(.03,-.045),(.09,0),(.03,.045),(.03,.018),(-.08,.018)],.01,KREM,(0,-.042,.345),(90,4,0))
@esya('deniztopu')
def _():
    for i in range(6):
        bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=18,v_segments=10,radius=.12); bmesh.ops.delete(bm,geom=[f for f in bm.faces if int(((math.atan2(f.calc_center_median().y,f.calc_center_median().x)+math.pi)/(2*math.pi))*6)%6!=i],context='FACES'); koy(bm,['#ff6f61','#ffffff','#6fdcf5','#ffffff','#ffd27a','#ffffff'][i],loc=(0,0,.12),rot=(24,12,0),ang=80)
# ───────────── FENER GECESİ
@esya('sakura')
def _():
    boru([(0,0,-.1),(.05,.01,.28),(-.05,.02,.58),(.06,0,.86)],.095,'#5a3540',n=9,r2=.055,jit=.4); boru([(-.04,.02,.52),(-.26,.02,.78),(-.42,.06,.90)],.05,'#5a3540',n=7,r2=.02); boru([(.02,0,.66),(.28,-.05,.86),(.44,-.04,1.0)],.045,'#5a3540',n=7,r2=.02)
    yaprakkume('#e0408c','#ffb3d6',[(.05,0,1.20,.36),(-.42,.05,1.02,.28),(.44,-.04,1.10,.27),(-.18,.20,1.22,.27),(.22,.18,1.30,.25),(-.12,-.20,1.06,.26),(.24,-.22,1.02,.22)],n=3,yum=.4)
@esya('tasfener')
def _():
    c='#8f8aa6'; u='#c3bfd6'; torna([(0,0),(.15,0),(.15,.05),(.12,.075),(.06,.10),(.05,.30),(.07,.34),(.13,.37),(.13,.40),(.0,.40)],c,6,ang=25,jit=.25,grad=(0,.5,u)); kutu(.17,.17,.15,'#ffcf7a',(0,0,.40),bev=.01,em=1.0)
    for x in (-1,1):
        for y in (-1,1): kutu(.035,.035,.155,c,(x*.082,y*.082,.40),bev=.006)
    torna([(.21,.545),(.215,.565),(.10,.66),(.03,.69),(.035,.72),(.0,.77)],c,6,ang=25,jit=.25,grad=(.5,.75,u)); top(.10,'#4f9a63',(.05,.03,.655),(1,1,.35),n=2,yum=.4)
@esya('direkfener')
def _():
    boru([(0,0,-.05),(0,0,.95)],.024,'#3a2440',n=8); boru([(0,0,.93),(.10,0,1.0),(.22,0,.985)],.016,'#3a2440',n=6); boru([(.21,0,.985),(.21,0,.92)],.006,'#ffd27a',n=5)
    torna([(.045,.92),(.105,.87),(.125,.79),(.105,.70),(.05,.655)],'#ff6a4a',16,(.21,0,0),em=1.0); torna([(.05,.905),(.055,.93),(0,.935)],'#3a2440',14,(.21,0,0)); torna([(0,.635),(.055,.64),(.05,.668)],'#3a2440',14,(.21,0,0)); boru([(.21,0,.64),(.21,0,.56)],.010,'#ffd27a',n=5)
@esya('direkfener2')
def _():
    boru([(0,0,-.05),(0,0,.80)],.024,'#3a2440',n=8); boru([(0,0,.78),(-.10,0,.85),(-.21,0,.835)],.016,'#3a2440',n=6); boru([(-.20,0,.835),(-.20,0,.77)],.006,'#ffd27a',n=5)
    torna([(.045,.77),(.095,.72),(.11,.65),(.095,.57),(.045,.53)],'#ffc04a',16,(-.20,0,0),em=1.0); torna([(.05,.76),(.05,.78),(0,.785)],'#3a2440',14,(-.20,0,0)); torna([(0,.515),(.05,.52),(.045,.545)],'#3a2440',14,(-.20,0,0))
@esya('yuzen')
def _(): # suda yüzen fener
    torna([(0,0),(.17,.0),(.19,.025),(.16,.035),(0,.035)],'#ff9ac6',8,ang=25)
    for k in range(8): a=k*math.pi/4; top(.075,'#ffb7d8',(.15*math.cos(a),.15*math.sin(a),.035),(1.2,.55,.35),n=1,rot=(0,-20,math.degrees(a)))
    kutu(.15,.15,.17,'#ffd98a',(0,0,.04),bev=.012,em=1.0); kutu(.165,.165,.016,'#a8324a',(0,0,.21),bev=.004)
@esya('bambu')
def _():
    r=random.Random(4)
    for i in range(7):
        a=i*2.4; d=.05+.035*i; x,y=d*math.cos(a),d*math.sin(a); h=.9+.6*r.random(); e=.10*math.cos(a); boru([(x,y,-.05),(x+e*.3,y,h*.5),(x+e,y,h)],.022,'#4fa05a',n=7,r2=.012,grad=(0,1.4,'#b6e07a'))
        for z in (.2,.42,.64,.86): 
            if z<h: silindir(.026,.012,'#d8e8a0',(x+e*z/h*(.6 if z<h*.5 else .85),y,z),n=8)
        for k in range(6): b=r.random()*6.28; z=h*(.55+.45*k/6); q=.16+.08*r.random(); cx=x+e*(z/h); yassi([(0,0),(q*.35,.018),(q,0),(q*.35,-.018)],.004,'#5cb45e',(cx,y,z),(0,24,math.degrees(b)),grad=(.6,1.5,'#b6e87a'))
@esya('ejder',mes=.7)
def _(): # x ±1.55, y 0 (ön yüz) … 1.75; üç ağız: x −.95, 0 (z .2), .95
    r=random.Random(2); kaya,ust='#5a5a86','#8fa8b8'
    def ag(x,z,w=.18,h=.30): return [(x+w,z)]+[(x+w,z+h*.5)]+[(x+w*math.cos(a),z+h*.5+w*.85*math.sin(a)) for a in [math.pi*k/8 for k in range(1,8)]]+[(x-w,z+h*.5),(x-w,z)]
    # ön yüz: üç kemerli levha
    dis=[(1.58,-.1),(1.60,.30),(1.50,.52),(1.22,.60),(.85,.66),(.45,.80),(0,.86),(-.45,.80),(-.85,.66),(-1.22,.60),(-1.50,.52),(-1.60,.30),(-1.58,-.1)]
    P0=dis[:]; yol=[(-1.58,-.1)]+[(-1.13,-.1),(-1.13,.15)]+ag(-.95,0)[2:-1][::-1]+[(-.77,.15),(-.77,-.1)]+[(-.18,-.1),(-.18,.35)]+[p for p in ag(0,.2)[2:-2]][::-1]+[(.18,.35),(.18,-.1)]+[(.77,-.1),(.77,.15)]+ag(.95,0)[2:-1][::-1]+[(1.13,.15),(1.13,-.1)]
    pts=dis+yol[1:]; yassi(pts,.30,kaya,(0,.30,0),(90,0,0),bev=.02,jit=.35,grad=(.1,.95,ust))
    # arkaya doğru yosunlu sırt
    bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=34,y_segments=20,size=1)
    for v in bm.verts:
        x,y=v.co.x*1.62,v.co.y*.76+.98; k=max(0,1-(abs(x)/1.62)**5); a=max(0,1-((y-.98)/.80)**6); v.co=(x,y,(.58+.26*math.exp(-(x*1.6)**2)+.05*noise.noise(Vector((x*3,y*3,0))))*min(1,k*1.4)*min(1,a*1.6)-.08)
    koy(bm,'#3f8a5a',ang=60,jit=.4,grad=(.2,.95,'#7fc46a'))
    # ağız içleri karanlık, halkaları renkli fener ışığı
    for x,z,c,e in ((-.95,0,'#7fe0ff',.9),(0,.2,'#ffc94a',1.0),(.95,0,'#ff5a4a',.95)):
        kutu(.36,.02,.42,'#0b0a18',(x,.26,z-.02),bev=0); q=ag(x,z,.195,.31); boru([(a,-.012,b) for a,b in q],.026,c,n=8,em=e)
        for s in (-1,1): silindir(.05,.05,'#ffd27a',(x+s*.20,.02,z-.03),n=8) if z==0 else None
    # ejder başı: orta ağzın çevresi
    G,G2,K='#2fae7a','#8ff0a8','#ffe9a8'; top(.30,G,(0,-.02,.72),(1.05,.95,.62),n=3,grad=(.55,.95,G2),ang=70); top(.23,G,(0,-.26,.645),(1.0,.95,.46),n=3,grad=(.55,.78,G2),ang=70)
    for s in (-1,1):
        top(.05,G2,(s*.10,-.42,.70),(1,1,.9),n=2); top(.018,'#0b2a20',(s*.10,-.468,.705),n=1); top(.085,'#ffffff',(s*.155,-.16,.86),n=3); top(.052,'#ffb52a',(s*.158,-.215,.868),n=2,em=.9); top(.024,'#1a0d1a',(s*.160,-.255,.872),(.6,.6,1.3),n=2); top(.10,G,(s*.16,-.13,.90),(1.05,1,.55),n=2,rot=(0,s*18,0),grad=(.85,.98,G2))
        boru([(s*.17,.02,.90),(s*.27,.12,1.06),(s*.30,.20,1.24),(s*.24,.22,1.40)],.05,K,n=8,r2=.012); boru([(s*.28,.16,1.10),(s*.40,.18,1.20)],.026,K,n=6,r2=.008)
        boru([(s*.18,-.36,.64),(s*.34,-.44,.66),(s*.46,-.38,.56),(s*.58,-.44,.50)],.020,'#ff7a5a',n=6,r2=.006)
        for k in range(4): torna([(.024,0),(0,-.075)],'#fffdf2',6,(s*(.055+.052*k),-.40+.05*k*k*.35,.585)); 
        for k in range(3): top(.07,'#ff8a4a',(s*(.30+.05*k),.05+.06*k,.70-.10*k),(.9,.6,1.2),n=1,rot=(0,s*30,0))
        boru([(s*.20,-.02,.18),(s*.30,-.10,.30),(s*.285,-.08,.50)],.06,G,n=8,r2=.07,grad=(.1,.6,G2))
    for i in range(7): torna([(.07-.004*i,0),(0,.17-.012*i)],'#ff8a4a',5,(0,.12+.22*i,.88-.02*i),(-12,0,0),ang=20)
    for x,y,s in ((-1.35,.0,.8),(1.38,.0,.75),(-.56,-.03,.55),(.55,-.03,.6)): top(.17*s,kaya,(x,y,.04),(1.1,1,.9),n=2,yum=.5,ang=34,tohum=x*5,jit=.3,grad=(0,.2,ust))
@esya('kuyruk')
def _(): # kırmızı tünelin çıkışı: kıvrılan kuyruk + ağız halkası; ağız +x'e bakar
    kutu(.02,.30,.30,'#0b0a18',(-.10,0,-.01),bev=0); boru([(0,.17*math.cos(a),.13+.17*math.sin(a)) if a>0 else (0,.17*math.cos(a),0) for a in [math.pi*k/10 for k in range(-1,12)]],.030,'#ff5a4a',n=8,em=.95)
    for i in range(9): t=i/8; x=-.18-.62*t; r=.24*(1-t)+.03; top(r,'#2fae7a',(x,.10*math.sin(t*5),.10+.05*t+.34*max(0,t-.6)*1.6),n=2,grad=(.05,.4,'#8ff0a8'),ang=70)
    torna([(0,0),(.11,.06),(.05,.13),(.12,.2),(0,.34)],'#ff8a4a',5,(-.82,-.09,.30),(0,-40,0),ang=20)
@esya('babakopru')
def _(): kutu(.12,.12,.30,'#c23a40',(0,0,-.1),bev=.015); kutu(.15,.15,.03,'#ffd27a',(0,0,.20),bev=.008); torna([(.035,.23),(.062,.27),(.05,.315),(.015,.34),(0,.37)],'#ffd27a',12)
@esya('lavkaya')
def _(): top(.17,'#3a2a44',(0,0,.05),(1.2,1,.9),n=3,yum=.6,sik=2.8,ang=30,duz=-.35,jit=.3,grad=(.05,.25,'#7a5a7a')); top(.09,'#ff6a2a',(.03,-.10,.02),(1.2,.7,.4),n=2,yum=.5,em=1.0); top(.10,'#3a2a44',(-.19,.05,.02),(1,1,.8),n=2,yum=.5,ang=30,tohum=2,jit=.3)
@esya('kapi')
def _(): # bahçe kapısı (arka plan)
    for s in (-1,1): silindir(.06,1.10,'#c23a40',(s*.52,0,0),n=12,r2=.05); silindir(.085,.10,'#2a1a30',(s*.52,0,-.02),n=12)
    boru([(-.82+1.64*i/12,0,1.12+.07*((i-6)/6)**2) for i in range(13)],.062,'#c23a40',n=6); boru([(-.90+1.80*i/12,0,1.20+.09*((i-6)/6)**2) for i in range(13)],.035,'#2a1a30',n=6); kutu(1.3,.06,.075,'#c23a40',(0,0,.86),bev=.01); kutu(.14,.05,.20,'#ffd27a',(0,0,.92),bev=.01)
# ───────────── KARLI ÇATILAR
def karkap(w,d,z,loc=(0,0),h=.07): 
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=1,use_grid_fill=True); bmesh.ops.scale(bm,vec=(w,d,h),verts=bm.verts)
    for v in bm.verts: v.co.z+=(.025*noise.noise(v.co*6) if v.co.z>0 else 0)-(.02*(1+noise.noise(v.co*9)) if v.co.z<0 and (abs(v.co.x)>w*.45 or abs(v.co.y)>d*.45) else 0)
    koy(bm,KAR,loc=(loc[0],loc[1],z+h/2),sub=1,ang=80)
@esya('baca')
def _():
    r=random.Random(8); kutu(.40,.34,.78,'#8a4038',(0,0,-.05),bev=.01)
    for row in range(9):
        for sx,sy,L in ((0,-1,.40),(1,0,.34),(-1,0,.34)):
            for k in range(3): t=(k-.75+(row%2)*.5)*L/2.9; q=r.choice(('#b4564a','#c8695a','#a44a42','#d07a66')); kutu(L/3.1 if sy else .02,.02 if sy else L/3.1,.066,q,((sx*.20 if sx else t),(sy*.17 if sy else t),row*.079),bev=0)
    kutu(.48,.42,.06,'#d8cfd8',(0,0,.70),bev=.012); karkap(.50,.44,.75); silindir(.065,.13,'#c46a50',(-.09,0,.76),n=12); silindir(.065,.10,'#c46a50',(.10,0,.76),n=12)
@esya('kardan')
def _():
    top(.235,KAR,(0,0,.17),(1,1,.92),n=3,duz=-.75); top(.165,KAR,(0,0,.45),n=3); top(.125,KAR,(0,0,.68),n=3); torna([(.022,0),(0,.13)],'#ff8a3a',8,(0,-.115,.68),(90,0,0))
    for s in (-1,1): top(.017,'#1b1630',(s*.045,-.112,.725),n=2); boru([(s*.14,0,.50),(s*.27,-.02,.58),(s*.36,-.03,.62)],.012,'#6a4028',n=5); boru([(s*.29,-.02,.595),(s*.33,-.05,.68)],.008,'#6a4028',n=4)
    for i in range(5): a=(i-2)*.34; top(.010,'#1b1630',(.058*math.sin(a),-.108,.648-.018*math.cos(a)),n=1)
    for z in (.42,.50): top(.017,'#1b1630',(0,-.165,z),n=2)
    torna([(.125,.555),(.15,.585),(.13,.62),(.10,.62)],'#ff5f8f',20); kutu(.06,.03,.17,'#ff5f8f',(.07,-.145,.42),(8,0,-8),bev=.012); torna([(.135,.77),(.14,.785),(.095,.79),(.09,.90),(0,.905)],'#2a2a5a',20,(0,.01,0),(8,0,0)); torna([(.096,.80),(.097,.83)],'#6fdcf5',20,(0,.01,0),(8,0,0))
@esya('saksicam')
def _():
    torna([(.10,0),(.13,.16),(.14,.17),(.14,.19),(.11,.19),(0,.17)],'#c46a50',16); silindir(.03,.14,AHK,(0,0,.15),n=8)
    for z,r,h in ((.26,.26,.30),(.46,.20,.27),(.65,.14,.24)): 
        torna([(0,z+.02),(r*.6,z+.01),(r,z-.03),(r*.62,z+h*.42),(0,z+h)],'#1f6a56',14,ang=50,grad=(z,z+h,'#4fae7a')); torna([(r*.74,z+h*.18),(r*.60,z+h*.46),(0,z+h+.012),],KAR,14,ang=50)
    cs=['#ffd27a','#ff6fa8','#6fdcf5','#ffd27a','#a5ff8f']
    for i in range(20): t=i/20; a=t*6.28*3.2; z=.25+.55*t; r=.255*(1-t*.78); top(.017,cs[i%5],(r*math.cos(a),r*math.sin(a),z),n=1,em=1.0)
    top(.045,'#ffe08a',(0,0,.92),n=1,em=1.0)
@esya('havalandirma')
def _():
    silindir(.10,.30,'#9aa6c4',(0,0,0),n=14); torna([(.17,.30),(.175,.34),(.11,.42),(0,.44)],'#b9c4de',16); torna([(.165,.345),(.115,.425),(0,.46)],KAR,16,ang=80)
@esya('klima')
def _():
    kutu(.46,.30,.30,'#c9d2e6',(0,0,.04),bev=.02); silindir(.115,.02,'#5b678c',(-.06,-.145,.19),(90,0,0),n=18)
    for k in range(4): kutu(.20,.012,.02,'#e6ecf8',(-.06,-.168,.19),(0,45*k,0),bev=.003,taban=False)
    karkap(.48,.32,.33); [kutu(.05,.26,.05,'#5b678c',(x,0,0),bev=.006) for x in (-.16,.16)]
@esya('sudeposu')
def _():
    for x in (-1,1):
        for y in (-1,1): boru([(x*.30,y*.30,-.05),(x*.24,y*.24,.62)],.028,'#6a4a5a',n=6)
    for z in (.2,.44): kutu(.54,.025,.03,'#6a4a5a',(0,-.27+z*.05,z),bev=.004); kutu(.54,.025,.03,'#6a4a5a',(0,.27-z*.05,z),bev=.004)
    torna([(0,.60),(.36,.60),(.37,.64),(.34,.66),(.345,1.14),(.0,1.14)],'#a5683f',20,jit=.35,ang=40); [torna([(.352,z),(.358,z+.015),(.352,z+.03)],'#5a4048',20) for z in (.72,.90,1.06)]; torna([(.41,1.12),(.0,1.46)],'#7a4a5a',20); torna([(.415,1.135),(.36,1.21),(.16,1.36),(0,1.50)],KAR,20,ang=70)
@esya('anten')
def _(): boru([(0,0,0),(0,0,.9)],.014,'#7a86a8',n=6); [boru([(-w,0,z),(w,0,z)],.009,'#aeb8d4',n=5) for w,z in ((.20,.82),(.15,.72),(.24,.62))]; top(.022,'#ff4a5a',(0,0,.92),n=1,em=1.0); karkap(.14,.14,0,h=.05)
@esya('kapaklik')
def _(): kutu(.52,.42,.20,'#7f8bb0',(0,0,-.03),bev=.015); kutu(.44,.34,.03,'#ffdf9a',(0,0,.165),bev=.004,em=.8); [kutu(.018,.36,.04,'#e6ecf8',(x,0,.165),bev=.003) for x in (-.11,.11)]; kutu(.46,.018,.04,'#e6ecf8',(0,0,.165),bev=.003); karkap(.16,.44,.19,(-.21,0),h=.05)
@esya('isikdirek')
def _(): boru([(0,0,-.05),(0,0,1.0)],.020,'#46507e',n=8); torna([(.05,0),(.05,.03),(.02,.06)],'#46507e',10); top(.03,KAR,(0,0,1.0),n=2); karkap(.16,.16,-.02,h=.05)
@esya('kartop')
def _(): top(.09,KAR,(0,0,.06),n=2,yum=.2); top(.07,KAR,(.13,.03,.04),n=2,yum=.2); top(.075,KAR,(.05,.02,.155),n=2,yum=.2)
# ───────────── ortak: vuruş sopası (top önünde: baş y=0, yüzü +y'ye bakar)
@esya('sopa')
def _(): kutu(.20,.042,.055,'#e9edf8',(0,-.02,-.055),bev=.014); kutu(.17,.012,.034,'#ffffff',(0,.004,-.045),bev=.004); boru([(-.05,-.02,-.01),(-.06,-.05,.10),(-.07,-.13,.42),(-.075,-.20,.72)],.012,'#cfd6ea',n=8); boru([(-.075,-.20,.70),(-.082,-.255,.92)],.020,'#ffffff',n=10); torna([(0,0),(.024,.004),(.024,.018),(0,.022)],'#ffd27a',10,(-.082,-.258,.915),(14,0,0))
# ───────────── paket
bas=[]; veri=b''
for ad,(v,f) in ESYA.items():
    lo,hi=v[:,:3].min(0),v[:,:3].max(0); m=float(np.abs(v[:,:3]).max()); q=np.round(v[:,:3]/m*32767).astype('<i2'); n=np.round(v[:,3:6]/np.maximum(1e-6,np.linalg.norm(v[:,3:6],axis=1,keepdims=True))*127).astype('i1'); s=v[:,6:9]; sr=np.where(s<=.0031308,s*12.92,1.055*np.maximum(s,1e-9)**(1/2.4)-.055); c=np.concatenate([np.round(sr*255),np.round(v[:,9:10]*255)],1).clip(0,255).astype('u1'); i=f.astype('<u2' if len(v)<65536 else '<u4').ravel()
    bas.append(dict(ad=ad,v=len(v),i=len(i),m=round(m,5),b=[round(float(x),3) for x in (*lo,*hi)])); 
    for part in (q.tobytes(),n.tobytes(),c.tobytes(),i.tobytes()): veri+=part+b'\0'*(-len(part)%4)
h=json.dumps(bas,separators=(',',':')).encode(); h+=b' '*(-len(h)%4); open(OUT+'/esya.bin','wb').write(struct.pack('<I',len(h))+h+veri); print('esya.bin',(4+len(h)+len(veri))//1000,'KB',sum(len(f) for _,f in ESYA.values()),'üçgen')
if PRE:
    sc=bpy.context.scene; x=0; y=0; rowh=0
    m=bpy.data.materials.new('v'); m.use_nodes=True; nt=m.node_tree; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; b=nt.nodes['Principled BSDF']; nt.links.new(a.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.8; nt.links.new(a.outputs[0],b.inputs['Emission Color']); nt.links.new(a.outputs[1],b.inputs['Emission Strength'])
    for k,(ad,(v,f)) in enumerate(ESYA.items()):
        me=bpy.data.meshes.new(ad); me.from_pydata([(p[0],-p[2],p[1]) for p in v[:,:3].tolist()],[],f.tolist()); c=me.color_attributes.new('c','FLOAT_COLOR','POINT'); c.data.foreach_set('color',v[:,6:10].ravel()); me.update(); me.shade_smooth(); me.materials.append(m); o=bpy.data.objects.new(ad,me); sc.collection.objects.link(o)
        w=v[:,0].max()-v[:,0].min(); 
        if x+w>9.5: x=0; y+=2.5
        o.location=(x-v[:,0].min(),y,0); x+=w+.25
    H=y+2.5; bpy.ops.mesh.primitive_plane_add(size=60,location=(5,5,-.1)); pm=bpy.data.materials.new('p'); pm.use_nodes=True; pm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.12,.14,.22,1); bpy.context.object.data.materials.append(pm)
    s=bpy.data.lights.new('s','SUN'); s.energy=3; s.angle=.05; o=bpy.data.objects.new('s',s); o.rotation_euler=(.7,-.5,.2); sc.collection.objects.link(o); w=bpy.data.worlds.new('w'); w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6; sc.world=w
    ca=bpy.data.cameras.new('c'); ca.type='ORTHO'; ca.ortho_scale=10.6; o=bpy.data.objects.new('c',ca); o.location=(4.9,H/2-1.2-14,12); o.rotation_euler=(math.radians(52),0,0); o.location=(4.9,H/2-.9-16*math.sin(math.radians(52)),16*math.cos(math.radians(52))); sc.collection.objects.link(o); sc.camera=o
    sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=1500; sc.render.resolution_y=int(1500*(H*.80+1.2)/10.6); sc.view_settings.view_transform='Standard'; sc.render.filepath=PRE; sc.render.threads_mode='FIXED'; sc.render.threads=3; bpy.ops.render.render(write_still=True)
