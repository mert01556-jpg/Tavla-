# DUO spor araba: iki yönlü loft + bölge kesimi (cam/far/panel) + AO. Kullanım: python car.py [preview|export]
import bpy, bmesh, math, sys, numpy as np
from mathutils import Vector, bvhtree
OUT='/tmp/duo-uretim/race/'
mode=sys.argv[1] if len(sys.argv)>1 else 'preview'
bpy.ops.wm.read_factory_settings(use_empty=True)
def pchip(xs,ys):
    xs=np.array(xs,float); ys=np.array(ys,float); h=np.diff(xs); d=np.diff(ys)/h; m=np.zeros(len(xs)); m[0]=d[0]; m[-1]=d[-1]
    for i in range(1,len(xs)-1):
        if d[i-1]*d[i]>0: w1=2*h[i]+h[i-1]; w2=h[i]+2*h[i-1]; m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])
    def f(x):
        x=min(max(x,xs[0]),xs[-1]); i=min(max(np.searchsorted(xs,x)-1,0),len(xs)-2); t=(x-xs[i])/h[i]
        return (1+2*t)*(1-t)**2*ys[i]+t*(1-t)**2*h[i]*m[i]+t*t*(3-2*t)*ys[i+1]+t*t*(t-1)*h[i]*m[i+1]
    return f
Y=[-2.2,-1.9,-1.6,-1.3,-.95,-.6,-.2,.15,.5,.85,1.1,1.35,1.65,1.95,2.25]
C=lambda *v:pchip(Y,v)
AR,AF=-1.33,1.37; RW=.365; RA=.408
zb=C(.36,.25,.17,.135,.12,.11,.11,.11,.11,.11,.11,.12,.125,.135,.155)
w2=C(.90,.96,.995,1.00,.955,.925,.915,.915,.92,.925,.935,.945,.93,.875,.70); z2=C(.44,.36,.30,.28,.255,.235,.225,.22,.22,.225,.235,.245,.235,.22,.22)
w3=C(.96,1.01,1.045,1.05,.955,.865,.835,.84,.862,.905,.965,.99,.955,.87,.66); z3=C(.63,.60,.575,.555,.50,.455,.435,.425,.425,.435,.455,.47,.44,.385,.325)
w4=C(.93,.985,1.025,1.03,.975,.915,.885,.875,.88,.90,.93,.94,.895,.80,.57); z4=C(.845,.87,.885,.875,.80,.735,.705,.69,.69,.70,.725,.735,.685,.59,.465)
w5=C(.80,.835,.855,.855,.825,.785,.765,.755,.752,.765,.79,.79,.735,.60,.42); z5=C(.915,.935,.952,.950,.90,.855,.83,.812,.805,.815,.842,.848,.80,.665,.50)
w6=C(.64,.625,.60,.585,.575,.57,.565,.55,.535,.525,.49,.45,.40,.33,.22); z6=C(.925,.950,.975,1.005,1.04,1.075,1.105,1.095,1.03,.915,.830,.780,.715,.615,.49)
z7=C(.905,.905,.905,.915,.965,1.045,1.115,1.125,1.065,.945,.835,.745,.665,.585,.485)
def tailY(x,z):
    p=pchip([0,.25,.40,.52,.60,.78,.86,.93,1.3],[.30,.17,.05,.0,.055,.075,-.005,-.075,-.075])(z)
    return -2.2-.09*(1-min(1,abs(x)/.95)**2.2)+p
def noseY(x,z):
    p=pchip([0,.13,.20,.34,.48,.62],[-.02,.05,.05,.0,-.10,-.22])(z)
    return 2.34-.44*(abs(x)/.95)**2.7+p
def section(y):
    K=[(0,zb(y)),(w2(y)*.80,zb(y)),(w2(y),z2(y)),(w3(y),z3(y)),(w4(y),z4(y)),(w5(y),z5(y)),(w6(y),z6(y)),(0,z7(y))]
    return K
# yan kesit: merkezcil Catmull-Rom, belirli noktalarda gergin köşe
SEG=[2,3,6,7,5,8,8]
def curve(K):
    P=[np.array(k,float) for k in K]; P=[np.array([-P[1][0],P[1][1]])]+P+[np.array([-P[-2][0],P[-2][1]])]
    out=[]; T={1:.25,2:.30,3:.85,4:.32,5:.40,6:.60,7:1.}
    def tan(i):
        if i<=0 or i>=len(P)-1: return np.zeros(2)
        a=P[i]-P[i-1]; b=P[i+1]-P[i]; la=np.linalg.norm(a)+1e-6; lb=np.linalg.norm(b)+1e-6
        return (a/la*lb+b/lb*la)/(la+lb)
    for i in range(1,len(P)-2):
        n=SEG[i-1]; L=np.linalg.norm(P[i+1]-P[i]); m0=tan(i)*L*T.get(i-1,.8); m1=tan(i+1)*L*T.get(i,.8)
        if i==1: m0=np.array([L,0])
        for k in range(n):
            t=k/n; out.append((2*t**3-3*t*t+1)*P[i]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*P[i+1]+(t**3-t*t)*m1)
    out.append(P[-2]); return out
# istasyonlar: aks ve cam çevresinde sık
vs=[]; y=-2.2
while y<2.25-1e-6:
    vs.append(y); d=.068
    if y<-1.95 or y>1.95: d=.05
    y+=d
vs.append(2.25); NV=len(vs)
rows=[]
for y in vs:
    c=curve(section(y)); v=(y+2.2)/4.45; row=[]
    for x,z in c:
        a=tailY(x,z); b=noseY(x,z); s0=max(0,1-(y+2.2)/1.0)**2; s1=max(0,1-(2.25-y)/1.1)**2
        yy=y+(a+2.2)*s0+(b-2.25)*s1; row.append(Vector((x,yy,z)))
    rows.append(row)
NU=len(rows[0])
# ---- bölge alanları (işaretli mesafe): <0 içeride
def poly_sd(p,poly):
    d=1e9; ins=False; n=len(poly)
    for i in range(n):
        a=poly[i]; b=poly[(i+1)%n]; ex,ey=b[0]-a[0],b[1]-a[1]; wx,wy=p[0]-a[0],p[1]-a[1]; t=max(0,min(1,(wx*ex+wy*ey)/(ex*ex+ey*ey))); d=min(d,math.hypot(wx-ex*t,wy-ey*t))
        if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: ins=not ins
    return -d if ins else d
def roundpoly(P,r=.05,n=5):
    out=[]; N=len(P)
    for i in range(N):
        a,b,c=[np.array(P[(i+k)%N],float) for k in(-1,0,1)]; u=a-b; w=c-b; lu=np.linalg.norm(u); lw=np.linalg.norm(w); q=min(r,lu*.45,lw*.45); s=b+u/lu*q; e=b+w/lw*q
        for k in range(n+1): t=k/n; out.append(tuple((1-t)**2*s+2*t*(1-t)*b+t*t*e))
    return out
SIDE=roundpoly([(-.98,.965),(-.52,1.050),(-.18,1.082),(.14,1.075),(.50,1.012),(1.02,.838),(.45,.838),(-.40,.868),(-.80,.915)],.05)
REAR=roundpoly([(-.46,-.62),(.46,-.62),(.50,-1.15),(.455,-1.78),(-.455,-1.78),(-.50,-1.15)],.10)
WIND=roundpoly([(-.50,.12),(.50,.12),(.60,.55),(.66,1.03),(-.66,1.03),(-.60,.55)],.09)
ROOF=roundpoly([(-.50,.10),(.50,.10),(.50,-.58),(-.50,-.58)],.03)
def zone_side(p): return poly_sd((p.y,p.z),SIDE) if abs(p.x)>.5 and p.z>.80 else .3
TOP=roundpoly([(-.485,.10),(-.52,.50),(-.60,1.10),(.60,1.10),(.52,.50),(.485,.10),(.47,-.10),(-.47,-.10)],.09)
ENG=roundpoly([(-.43,-.36),(.43,-.36),(.47,-1.00),(.43,-1.62),(-.43,-1.62),(-.47,-1.00)],.10)
def zone_top(p): return min(poly_sd((p.x,p.y),TOP),poly_sd((p.x,p.y),ENG)) if p.z>.78 else .3
def zone_rear(p): return poly_sd((p.x,p.y),REAR) if p.z>.9 else .3
def zone_wind(p): return poly_sd((p.x,p.y),WIND) if p.z>.8 else .3
def zone_roof(p): return poly_sd((p.x,p.y),ROOF) if p.z>1.1 else .3
def arch(p,yc): return math.hypot(p.y-yc,p.z-RW)-RA if abs(p.x)>.55 and p.z<1.0 else .3
FIELDS=[('side',zone_side),('rear',zone_top),('ar',lambda p:arch(p,AR)),('af',lambda p:arch(p,AF))]
me=bpy.data.meshes.new('body'); bm=bmesh.new()
V=[[bm.verts.new(p) for p in r] for r in rows]
F0=np.array([[[f(v.co) for _,f in FIELDS] for v in r] for r in V])
# sınıra yapıştır: sıfırı kesen kenarda yakın köşeyi kesişime taşı
moved={}
for k in range(len(FIELDS)):
    for i in range(NV):
        for j in range(NU):
            best=None; a=F0[i,j,k]
            for di,dj in((1,0),(-1,0),(0,1),(0,-1)):
                I,J=i+di,j+dj
                if 0<=I<NV and 0<=J<NU:
                    b=F0[I,J,k]
                    if a*b<0 and abs(a)<.25 and abs(b)<.25:
                        t=a/(a-b)
                        if t<=.5 and (best is None or t<best[0]): best=(t,I,J)
            if best and (i,j) not in moved: moved[(i,j)]=(V[i][j].co.lerp(V[best[1]][best[2]].co,best[0]),k)
for (i,j),(p,k) in moved.items(): V[i][j].co=p; F0[i,j,k]=0
MATS=['paint','glass','trim','light','head','rim','tyre','amber','accent']
for m in MATS: me.materials.append(bpy.data.materials.new(m))
def addtri(a,b,c,mi):
    try: f=bm.faces.new((a,b,c)); f.material_index=mi; f.smooth=True; return f
    except ValueError: return None
def cls(ids):
    s=F0[[i for i,_ in ids],[j for _,j in ids]].sum(0)
    if s[2]<-1e-6 or s[3]<-1e-6: return -1
    if s[0]<-1e-6 or s[1]<-1e-6: return 1
    j=max(j for _,j in ids)
    return 2 if j<=SEG[0]+SEG[1] else 0
for i in range(NV-1):
    for j in range(NU-1):
        q=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]; on=[any(abs(F0[a,b,k])<1e-9 for k in range(4)) for a,b in q]
        T=[(0,1,2),(0,2,3)] if (on[0] and on[2]) or not(on[1] and on[3]) else [(0,1,3),(1,2,3)]
        for t in T:
            ids=[q[x] for x in t]; m=cls(ids)
            if m>=0: addtri(*[V[a][b] for a,b in ids],m)
# aks yuvası: yay kenarını içeri çek
bm.edges.ensure_lookup_table()
for yc in(AR,AF):
    E=[e for e in bm.edges if e.is_boundary and all(abs(math.hypot(v.co.y-yc,v.co.z-RW)-RA)<.02 and v.co.x>.5 for v in e.verts)]
    r=bmesh.ops.extrude_edge_only(bm,edges=E); nv=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; nf=[g for g in r['geom'] if isinstance(g,bmesh.types.BMFace)]
    for v in nv: v.co.x=min(v.co.x-.035,.95); d=Vector((0,v.co.y-yc,v.co.z-RW)); v.co+=d.normalized()*(-.012)
    for f in nf: f.material_index=0; f.smooth=True
    E2=[e for e in bm.edges if e.is_boundary and all(v in nv for v in e.verts)]
    r=bmesh.ops.extrude_edge_only(bm,edges=E2)
    for g in r['geom']:
        if isinstance(g,bmesh.types.BMVert): g.co.x=.52
        elif isinstance(g,bmesh.types.BMFace): g.material_index=2; g.smooth=True
# uç kapakları (arka ve ön yüz)
def cap(row,Yf,flip,mat):
    N=10; idx=list(range(SEG[0]+1,NU)); G=[]
    for j in idx:
        v=row[j]; w=v.co.x; line=[]
        for k in range(N+1):
            x=w*(1-k/N)
            if k==0: line.append(v)
            else:
                z=v.co.z
                line.append(bm.verts.new((x,Yf(x,z) if w>1e-4 else v.co.y,z)))
        G.append(line)
    for a in range(len(G)-1):
        for k in range(N):
            q=[G[a][k],G[a][k+1],G[a+1][k+1],G[a+1][k]]
            if flip: q.reverse()
            z=sum(p.co.z for p in q)/4
            try: f=bm.faces.new(q); f.material_index=mat(sum(p.co.x for p in q)/4,z); f.smooth=True
            except ValueError: pass
cap(V[0],tailY,False,lambda x,z:2 if (.60<z<.815 and x<.83) or z<.55 and x<.62 or z<.40 else 0)
cap(V[-1],noseY,True,lambda x,z:2 if z<.21 else 0)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0008)
geom=bm.verts[:]+bm.edges[:]+bm.faces[:]
r=bmesh.ops.duplicate(bm,geom=geom); vv=[g for g in r['geom'] if isinstance(g,bmesh.types.BMVert)]; ff=[g for g in r['geom'] if isinstance(g,bmesh.types.BMFace)]
for v in vv: v.co.x*=-1
bmesh.ops.reverse_faces(bm,faces=ff); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0008)
bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bvh=bvhtree.BVHTree.FromBMesh(bm); bm.free()
me.set_sharp_from_angle(angle=math.radians(38)); body=bpy.data.objects.new('body',me); bpy.context.collection.objects.link(body)
objs=[body]
def mk(name,verts,faces,mat,smooth=True,sharp=35):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(v) for v in verts],[],faces)
    for x in MATS: m.materials.append(bpy.data.materials[x])
    for p in m.polygons: p.material_index=MATS.index(mat); p.use_smooth=smooth
    b=bmesh.new(); b.from_mesh(m); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(m); b.free(); m.set_sharp_from_angle(angle=math.radians(sharp)); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); objs.append(o); return o
def box(c,s,mat,bev=.008,rot=None,taper=None):
    v=[]; 
    for sz in(-1,1):
        for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1)):
            t=taper if taper and sz<0 else (1,1); v.append(Vector((sx*s[0]/2*t[0],sy*s[1]/2*t[1],sz*s[2]/2)))
    if rot is not None: v=[rot@p for p in v]
    v=[p+Vector(c) for p in v]; o=mk('b',v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mat)
    if bev:
        b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.bevel(b,geom=b.edges[:],offset=bev,segments=2,affect='EDGES',clamp_overlap=True); b.to_mesh(o.data); b.free()
        for p in o.data.polygons: p.use_smooth=True
    return o
def ribbon(pts,wid,mat,lift=.004,thick=0):
    """pts: (nokta, normal, genişlik yönü)"""
    v=[];f=[]
    for p,n,s in pts: v+= [p+n*lift-s*wid/2,p+n*lift+s*wid/2]
    for i in range(len(pts)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    if thick:
        k=len(v)
        for p,n,s in pts: v+=[p-n*thick-s*wid/2*1.05,p-n*thick+s*wid/2*1.05]
        for i in range(len(pts)-1): f+= [(2*i+k,2*i+2,2*i,2*i+k),][:0]; f.append((2*i,2*i+2,2*i+2+k,2*i+k)); f.append((2*i+1,2*i+1+k,2*i+3+k,2*i+3))
        e=2*len(pts)-2; f+=[(0,k,k+1,1),(e,e+1,e+1+k,e+k)]
    return mk('r',v,f,mat)
def rearline(XZ,wid,mat,lift,n=40,thick=.012):
    """arka yüze yatık şerit; XZ: (x,z) çoklu çizgi"""
    P=[]; L=[0]
    for a,b in zip(XZ,XZ[1:]): L.append(L[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    for k in range(n+1):
        d=L[-1]*k/n; i=min(max(np.searchsorted(L,d)-1,0),len(XZ)-2); t=(d-L[i])/(L[i+1]-L[i]+1e-9); x=XZ[i][0]+(XZ[i+1][0]-XZ[i][0])*t; z=XZ[i][1]+(XZ[i+1][1]-XZ[i][1])*t; P.append(Vector((x,tailY(x,z),z)))
    pts=[]
    for k,p in enumerate(P):
        t=(P[min(k+1,n)]-P[max(k-1,0)]).normalized(); nn=Vector((p.x*.25,-1,0)).normalized(); s=t.cross(nn).normalized(); pts.append((p,nn,s))
    return ribbon(pts,wid,mat,lift,thick)
def smoothline(P,it=3):
    for _ in range(it):
        Q=[P[0]]
        for a,b in zip(P,P[1:]): Q+= [(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        P=Q+[P[-1]]
    return P
# --- arka lamba: boydan boya ince kılıç, uçta aşağı kıvrılan bıçak, içte üç kısa çubuk, ortada kalp
rearline([(-.70,.772),(.70,.772)],.020,'light',.020,20)
for s in(1,-1):
    rearline(smoothline([(s*a,b) for a,b in[(.68,.772),(.86,.768),(.875,.735),(.845,.655),(.80,.632),(.66,.632)]],2),.024,'light',.022,34)
    for k,x in enumerate((.60,.665,.73)): rearline([(s*x,.735-.0*k),(s*(x+.018),.672)],.014,'light',.018,3)
    # yan alt soluk + reflektör
    rearline(smoothline([(s*.875,.56),(s*.82,.46),(s*.72,.41)],1),.085,'trim',.010,10)
    rearline([(s*.855,.515),(s*.80,.445)],.012,'light',.020,5)
def heart(x0,z0,k,mat,lift):
    P=[(0,-.52),(-.30,-.28),(-.58,.05),(-.60,.38),(-.40,.60),(-.16,.56),(0,.34),(.16,.56),(.40,.60),(.60,.38),(.58,.05),(.30,-.28)]
    v=[Vector((x0,tailY(0,z0)-lift,z0))]+[Vector((x0+a*k,tailY(0,z0+b*k)-lift,z0+b*k)) for a,b in P]; n=len(P); mk('heart',v,[(0,1+i,1+(i+1)%n) for i in range(n)],mat)
heart(0,.690,.078,'light',.018)
# --- egzoz: ortada iki yuvarlak boru
def tubeY(c,R0,R1,y0,y1,mat,seg=18,inner=None):
    v=[];f=[]
    for R,y in((R0,y0),(R1,y1)): v+=[Vector((c[0]+math.cos(a)*R,y,c[1]+math.sin(a)*R)) for a in np.linspace(0,2*math.pi,seg,endpoint=False)]
    for k in range(seg): f.append((k,(k+1)%seg,seg+(k+1)%seg,seg+k))
    if inner=='cap': f.append(tuple(range(seg,2*seg)))
    return mk('tube',v,f,mat)
for s in(1,-1):
    c=(s*.145,.485); y=tailY(.145,.485); tubeY(c,.092,.098,y+.02,y-.075,'rim'); tubeY(c,.098,.080,y-.075,y-.080,'rim'); tubeY(c,.080,.070,y-.080,y-.0,'tyre'); tubeY(c,.070,.069,y+.0,y-.004,'amber',inner='cap')
# --- difüzör: yukarı kalkan geniş kanal + altı kanatçık
v=[];f=[]
for k,x in enumerate(np.linspace(-.62,.62,9)):
    e=1-.12*(abs(x)/.62)**2; v+=[(x,-1.55,.125),(x,-2.12+.04*(1-e),.262*e+.0),(x,-2.17+.04*(1-e),.44*e),(x,-1.60,.20)]
for k in range(8):
    a=k*4; f+=[(a,a+1,a+5,a+4),(a+1,a+2,a+6,a+5),(a+2,a+3,a+7,a+6)]
mk('diff',v,f,'trim')
for x in(-.45,-.22,.22,.45):
    t=.011; v=[(x-t,-1.62,.12),(x-t,-2.13,.238),(x-t,-2.15,.255),(x-t,-2.17,.40),(x-t,-1.62,.16)]; v+=[(a+2*t,b,c) for a,b,c in v]; mk('fin',v,[(0,1,2,3,4),(9,8,7,6,5)]+[(i,5+i,5+(i+1)%5,(i+1)%5) for i in range(5)],'trim')
for s in(1,-1):
    v=[];f=[]
    for k,yy in enumerate(np.linspace(-.86,.92,9)): w=w2(yy); v+=[(s*(w-.06),yy,.165),(s*(w+.055),yy,.130),(s*(w+.055),yy,.155),(s*(w-.01),yy,.235)]
    for k in range(8):
        a=k*4; f+=[(a,a+1,a+5,a+4),(a+1,a+2,a+6,a+5),(a+2,a+3,a+7,a+6)]
    mk('skirt',v,f,'trim')
    v=[];f=[]
    for k,yy in enumerate(np.linspace(-.80,.86,9)): w=w2(yy); v+=[(s*(w+.057),yy,.139),(s*(w+.057),yy,.149)]
    for k in range(8): a=k*2; f.append((a,a+1,a+3,a+2))
    mk('ray',v,f,'accent')
    box((s*.985,.66,.925),(.20,.11,.085),'paint',.028,taper=(.8,.9)); box((s*.985,.608,.925),(.16,.012,.058),'glass',.003); box((s*.87,.66,.885),(.17,.045,.022),'trim',.005)
    # kapı arkasında büyük hava girişi: iki kat
    for (y0,y1,zc,hh0,m,lf) in((-.95,-.18,.665,.125,'trim',.006),):
        hit=[]
        for t in np.linspace(0,1,12):
            yy=y0+(y1-y0)*t; z=zc-.03*t; h=bvh.ray_cast(Vector((s*2,yy,z)),Vector((-s,0,0)))
            if h[0]: hit.append((h[0],h[1],Vector((0,0,1)),t))
        v=[];f=[]
        for p,n,u,t in hit: hh=hh0*(1-t**1.5)+.004; v+=[p+n*lf-u*hh*.95,p+n*lf+u*hh*.62]
        for k in range(len(hit)-1): f.append((2*k,2*k+1,2*k+3,2*k+2))
        mk('intake',v,f,m)
# --- arka kanat: kuğu boynu ayaklar, uç levhaları, firar kenarında ışık
def wing(x):
    e=(abs(x)/.90); return 1.105-.030*e**3, -2.02-.02*e**2
v=[];f=[]; PR=[(.0,.0),(.10,.028),(.20,.030),(.31,.050),(.315,.036),(.20,.004),(.09,-.006)]
XS=np.linspace(-.90,.90,15)
for x in XS:
    z0,y0=wing(x)
    for a,b in PR: v.append((x,y0-a,z0+b))
m=len(PR)
for k in range(len(XS)-1):
    for i in range(m): f.append((k*m+i,k*m+(i+1)%m,(k+1)*m+(i+1)%m,(k+1)*m+i))
mk('wing',v,f,'trim')
v=[];f=[]
for x in np.linspace(-.84,.84,15): z0,y0=wing(x); v+=[(x,y0-.3165,z0+.0385),(x,y0-.3165,z0+.0495)]
for k in range(14): a=2*k; f.append((a,a+1,a+3,a+2))
mk('wl',v,f,'light')
for s in(1,-1):
    z0,y0=wing(.90); v=[(s*.90,y0+.03,z0+.045),(s*.90,y0-.34,z0+.085),(s*.90,y0-.36,z0-.02),(s*.90,y0-.20,z0-.075),(s*.90,y0+.02,z0-.045)]; v+=[(a+s*.014,b,c) for a,b,c in v]; mk('ep',v,[(0,1,2,3,4),(9,8,7,6,5)]+[(i,5+i,5+(i+1)%5,(i+1)%5) for i in range(5)],'paint')
    v=[];f=[]
    for k,(yy,zz,w) in enumerate([(-1.80,.90,.10),(-1.86,1.0,.055),(-1.95,1.09,.05),(-2.04,1.135,.055),(-2.10,1.135,.06),(-2.12,1.118,.06)]):
        for dx in(-.011,.011): v+=[(s*.46+dx,yy+w/2,zz),(s*.46+dx,yy-w/2,zz)]
    for k in range(5):
        a=k*4; f+=[(a,a+1,a+5,a+4),(a+2,a+6,a+7,a+3),(a,a+4,a+6,a+2),(a+1,a+3,a+7,a+5)]
    mk('neck',v,f,'trim')
# --- motor kapağı panjurları + tavan kepçesi
for k in range(5):
    yy=-.46-.235*k; h=bvh.ray_cast(Vector((0,yy,2)),Vector((0,0,-1)))[0]; w=.80-.02*abs(k-2)
    v=[(-w/2,yy+.085,h.z+.014),(w/2,yy+.085,h.z+.014),(w/2,yy-.095,h.z+.052),(-w/2,yy-.095,h.z+.052),(-w/2,yy-.085,h.z+.028),(w/2,yy-.085,h.z+.028)]; mk('slat',v,[(0,1,2,3),(3,2,5,4)],'trim',False)
v=[];f=[]
for k,(yy,hh,w) in enumerate([(.06,.004,.18),(-.02,.055,.17),(-.14,.072,.155),(-.34,.05,.13)]):
    z0=bvh.ray_cast(Vector((0,yy,2)),Vector((0,0,-1)))[0].z
    v+=[(-w,yy,z0-.004),(-w*.72,yy,z0+hh),(w*.72,yy,z0+hh),(w,yy,z0-.004)]
for k in range(3):
    a=k*4; f+=[(a,a+4,a+5,a+1),(a+1,a+5,a+6,a+2),(a+2,a+6,a+7,a+3)]
mk('scoop',v,f,'paint'); mk('scoopin',[(-.13,.022,1.128),(-.10,.012,1.170),(.10,.012,1.170),(.13,.022,1.128)],[(0,1,2,3)],'tyre')
# --- ön hava girişleri: iki yanda ince bıçak ağız
for s in(1,-1):
    pts=[]
    for t in np.linspace(0,1,12):
        x=s*(.26+.52*t); z=.315+.045*t; h=bvh.ray_cast(Vector((x,3.2,z)),Vector((0,-1,0)))
        if h[0]: pts.append((h[0],h[1]))
    v=[];f=[]
    for k,(p,n) in enumerate(pts):
        t=k/(len(pts)-1); hh=.085*(1-(1-min(1,t*3))**2)*(1-.35*t)+.012; v+=[p+n*.006+Vector((0,0,-hh*.8)),p+n*.006+Vector((0,0,hh*.75))]
    for k in range(len(pts)-1): f.append((2*k,2*k+1,2*k+3,2*k+2))
    mk('ag',v,f,'trim')
    v=[];f=[]
    for k,(p,n) in enumerate(pts[1:]): v+=[p+n*.012+Vector((0,0,-.006)),p+n*.012+Vector((0,0,.008))]
    for k in range(len(pts)-2): f.append((2*k,2*k+1,2*k+3,2*k+2))
    mk('agc',v,f,'accent')
# --- ön dudak (splitter)
v=[];f=[]
for x in np.linspace(-.92,.92,21): y=noseY(x,.13); v+=[(x*.96,y-.30,.115),(x,y+.055,.100),(x,y+.055,.118),(x*.96,y-.10,.16)]
for k in range(20):
    a=k*4; f+=[(a,a+1,a+5,a+4),(a+1,a+2,a+6,a+5),(a+2,a+3,a+7,a+6)]
mk('split',v,f,'trim')
# panel çizgileri (yandan izdüşüm)
def sideline(P,wid=.009,mat='trim',n=40,lift=.0025):
    P=smoothline(P,2)
    for s in(1,-1):
        pts=[]
        for k in range(n+1):
            i=min(int(k/n*(len(P)-1)),len(P)-2); t=k/n*(len(P)-1)-i; yy=P[i][0]+(P[i+1][0]-P[i][0])*t; z=P[i][1]+(P[i+1][1]-P[i][1])*t; h=bvh.ray_cast(Vector((s*2,yy,z)),Vector((-s,0,0)))
            if h[0] and abs(h[0].x)>.45: pts.append((h[0],h[1]))
        q=[]
        for k,(p,nn) in enumerate(pts): t=(pts[min(k+1,len(pts)-1)][0]-pts[max(k-1,0)][0]).normalized(); q.append((p,nn,t.cross(nn).normalized()))
        if len(q)>3: ribbon(q,wid,mat,lift)
sideline([(.70,.80),(.74,.58),(.62,.28)],n=16); sideline([(-.44,.84),(-.50,.72),(-.44,.45),(-.52,.27)],n=16); sideline([(.62,.26),(-.52,.26)],n=16)
# arka kaput çizgisi + cam çıtaları
def topline(P,wid=.009,mat='trim',n=30,lift=.003):
    pts=[]
    for k in range(n+1):
        i=min(int(k/n*(len(P)-1)),len(P)-2); t=k/n*(len(P)-1)-i; x=P[i][0]+(P[i+1][0]-P[i][0])*t; y=P[i][1]+(P[i+1][1]-P[i][1])*t; h=bvh.ray_cast(Vector((x,y,2)),Vector((0,0,-1)))
        if h[0]: pts.append((h[0],h[1]))
    q=[]
    for k,(p,nn) in enumerate(pts): t=(pts[min(k+1,len(pts)-1)][0]-pts[max(k-1,0)][0]).normalized(); q.append((p,nn,t.cross(nn).normalized()))
    ribbon(q,wid,mat,lift)
topline(smoothline([(-.62,1.16),(-.56,1.60),(-.38,1.92),(0,2.02),(.38,1.92),(.56,1.60),(.62,1.16)],2),n=36)
for x in(-.26,.26): topline([(x*1.25,1.28),(x*.9,1.62)],.10,'trim',8,.003)
topline(smoothline([(-.52,-.30),(-.56,-1.0),(-.50,-1.74),(.50,-1.74),(.56,-1.0),(.52,-.30)],2),n=40)
# farlar
for s in(1,-1):
    pts=[]
    for t in np.linspace(0,1,12):
        x=s*(.28+.44*t); z=.515+.095*t; h=bvh.ray_cast(Vector((x,3.2,z)),Vector((0,-1,0)))
        if h[0]: pts.append((h[0],h[1]))
    q=[]
    for k,(p,nn) in enumerate(pts): t=(pts[min(k+1,len(pts)-1)][0]-pts[max(k-1,0)][0]).normalized(); q.append((p,nn,t.cross(nn).normalized()))
    if len(q)>2: ribbon(q,.075,'trim',.004); ribbon(q,.020,'head',.010)
# birleştir
def join(os,name):
    for o in bpy.context.scene.objects: o.select_set(False)
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active=os[0]; bpy.ops.object.join(); os[0].name=name; return os[0]
car=join(objs,'car'); objs=[]
# --- teker (tek; oyunda 4 kopya) x ekseni etrafında döner, dış yüz +x
def ring(R,ax,seg=40): return [Vector((ax,math.cos(a)*R,math.sin(a)*R)) for a in np.linspace(0,2*math.pi,seg,endpoint=False)]
def lathe(prof,mat,seg=40):
    v=[];f=[]
    for R,ax in prof: v+=ring(R,ax,seg)
    for i in range(len(prof)-1):
        for k in range(seg): a=i*seg+k; b=i*seg+(k+1)%seg; f.append((a,b,b+seg,a+seg))
    return mk('w',v,f,mat,sharp=30)
lathe([(.275,-.145),(.342,-.155),(.361,-.135),(.365,-.09),(.365,.09),(.361,.135),(.345,.150),(.280,.146)],'tyre',28)
lathe([(.280,.146),(.283,.152),(.272,.152)],'rim',28); lathe([(.272,.152),(.262,.147)],'accent',28); lathe([(.262,.147),(.250,.10),(.245,-.12)],'rim',28)
lathe([(.245,.0),(.0,.0)],'tyre',20)
lathe([(.105,.030),(.195,.030),(.195,.018)],'rim',24)
for k in range(10):
    a0=2*math.pi*k/10; tw=.10*(1 if k%2 else -1)
    v=[];f=[]
    for i in range(4):
        t=i/3; R=.040+.222*t; a=a0+tw*math.sin(t*3.14159*.5); w=.020+.004*t; ax=.070+.072*t**1.6; c=Vector((ax,math.cos(a)*R,math.sin(a)*R)); tg=Vector((0,-math.sin(a),math.cos(a))); v+=[c-tg*w/2-Vector((.04,0,0)),c-tg*w/2,c+tg*w/2,c+tg*w/2-Vector((.04,0,0))]
    for i in range(3):
        q=i*4; f+=[(q,q+1,q+5,q+4),(q+1,q+2,q+6,q+5),(q+2,q+3,q+7,q+6)]
    mk('spoke',v,f,'rim',sharp=30)
lathe([(.0,.090),(.040,.090),(.050,.076),(.050,.03)],'rim',12)
wheel=join(objs,'wheel'); objs=[]
# --- AO → köşe rengi
def ao(o,hide=()):
    m=o.data; m.color_attributes.new('Col','BYTE_COLOR','CORNER') ; m.color_attributes.active_color_index=0; m.color_attributes.render_color_index=0
    for x in bpy.context.scene.objects: x.select_set(False); x.hide_render=x in hide
    o.select_set(True); bpy.context.view_layer.objects.active=o; sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=48; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.cycles.device='CPU'
    if not sc.world: sc.world=bpy.data.worlds.new('w')
    sc.world.light_settings.distance=.7; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
# zemin
gp=mk('ground',[(-4,-5,0),(4,-5,0),(4,5,0),(-4,5,0)],[(0,1,2,3)],'trim'); objs=[]
W=[]
for sx in(1,-1):
    for yc in(AR,AF):
        w=wheel.copy(); bpy.context.collection.objects.link(w); w.location=(sx*.862,yc,RW); w.rotation_euler=(0,0,0 if sx>0 else math.pi); w.scale=(1.0,1,1); W.append(w)
wheel.location=(0,0,-20)
ao(car); wheel.location=(0,0,5); ao(wheel,[car]+W); wheel.location=(0,0,-20)
for x in bpy.context.scene.objects: x.hide_render=False
print('tris',sum(len(p.vertices)-2 for p in car.data.polygons),sum(len(p.vertices)-2 for p in wheel.data.polygons))
if mode=='export':
    for i,m in enumerate(MATS):
        q=bpy.data.materials[m]; q.use_nodes=True; nt=q.node_tree; b=nt.nodes.get('Principled BSDF') or nt.nodes.new('ShaderNodeBsdfPrincipled'); o=nt.nodes.get('Material Output') or nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0],o.inputs[0]); b.inputs['Base Color'].default_value=((i+1)/10,.5,.5,1)
    wheel.location=(0,0,0)
    for w in W: bpy.data.objects.remove(w)
    bpy.data.objects.remove(gp)
    for o in(car,wheel):
        b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.triangulate(b,faces=b.faces); b.to_mesh(o.data); b.free()
    car.data.validate(); wheel.data.validate()
    for o,rt in((car,.22),(wheel,.30)):
        q=o.copy(); q.data=o.data.copy(); q.name=o.name+'_uzak'; bpy.context.collection.objects.link(q); m=q.modifiers.new('d','DECIMATE'); m.ratio=rt; dg=bpy.context.evaluated_depsgraph_get(); q2=bpy.data.meshes.new_from_object(q.evaluated_get(dg)); q.modifiers.clear(); q.data=q2; print(q.name,len(q2.polygons))
    bpy.ops.export_scene.gltf(filepath=OUT+'car_raw.glb',export_format='GLB',export_yup=True,export_apply=True,export_texcoords=False,export_materials='EXPORT',export_vertex_color='ACTIVE',export_all_vertex_colors=False)
    sys.exit()
# --- önizleme
def mat(n,base,met,ro,em=0,coat=0):
    m=bpy.data.materials[n]; m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF') or nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(*base,1); b.inputs['Metallic'].default_value=met; b.inputs['Roughness'].default_value=ro; b.inputs['Coat Weight'].default_value=coat
    if em: b.inputs['Emission Color'].default_value=(*base,1); b.inputs['Emission Strength'].default_value=em
mat('paint',(.05,.22,.75),.7,.28,coat=1); mat('glass',(.01,.012,.02),.2,.05,coat=1); mat('trim',(.012,.013,.018),.1,.45); mat('light',(1,.05,.03),0,.4,12); mat('head',(.8,.95,1),0,.4,12); mat('rim',(.35,.37,.42),1,.25); mat('amber',(1,.35,.05),0,.5,3); mat('accent',(.2,.8,1),0,.5,6); mat('tyre',(.012,.012,.014),0,.8)
sc=bpy.context.scene; sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background'] if 'Background' in sc.world.node_tree.nodes else sc.world.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.05,.07,.18,1); bg.inputs[1].default_value=1.4
def area(loc,size,col,p):
    l=bpy.data.lights.new('a','AREA'); l.energy=p; l.color=col; l.size=size; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector((0,0,.5))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
area((0,-2,6),5,(.8,.9,1),420); area((-6,-3,2.5),3,(1,.35,.8),380); area((6,-1,2.5),3,(.3,.8,1),380); area((0,-8,3),3,(1,.95,.9),160)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); sc.camera=co; cam.lens=50
sc.render.resolution_x=640; sc.render.resolution_y=420; sc.cycles.samples=14; sc.cycles.use_denoising=True; sc.view_settings.view_transform='AgX'
for n,(loc,tgt) in {'rear':((-2.6,-7.2,2.6),(0,-.3,.5)),'side':((7.5,-.2,1.5),(0,0,.6)),'back':((0,-7.5,1.7),(0,0,.6)),'front':((3.8,6.2,2.2),(0,.2,.5))}.items():
    if len(sys.argv)>2 and n not in sys.argv[2]: continue
    co.location=loc; co.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=OUT+f'car_{n}.png'; bpy.ops.render.render(write_still=True)
