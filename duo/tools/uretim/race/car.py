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
AR,AF=-1.32,1.36; RW=.355; RA=.405
zb=C(.30,.24,.19,.15,.13,.12,.12,.12,.12,.12,.12,.13,.13,.14,.17)
w2=C(.89,.95,.985,.99,.92,.865,.855,.855,.86,.88,.90,.915,.90,.84,.66); z2=C(.40,.36,.31,.29,.27,.25,.24,.24,.24,.24,.25,.26,.25,.24,.25)
w3=C(.955,1.005,1.04,1.045,.985,.905,.88,.88,.895,.935,.975,.99,.955,.87,.66); z3=C(.64,.62,.60,.58,.53,.49,.47,.46,.46,.47,.49,.50,.47,.42,.37)
w4=C(.885,.945,.985,.985,.925,.85,.82,.815,.82,.845,.88,.89,.845,.75,.52); z4=C(.875,.91,.93,.92,.87,.815,.79,.78,.775,.785,.80,.795,.74,.655,.53)
w5=C(.74,.79,.815,.81,.785,.765,.755,.75,.745,.74,.735,.72,.67,.58,.40); z5=C(.93,.945,.95,.945,.925,.905,.885,.87,.855,.845,.835,.82,.765,.68,.55)
w6=C(.52,.52,.525,.54,.56,.575,.575,.56,.53,.49,.46,.43,.38,.32,.22); z6=C(.955,.97,1.005,1.06,1.125,1.165,1.175,1.15,1.045,.915,.860,.84,.785,.70,.565)
z7=C(.962,.98,1.022,1.088,1.158,1.202,1.215,1.19,1.085,.94,.872,.85,.795,.71,.57)
def tailY(x,z):
    p=pchip([0,.25,.40,.52,.60,.80,.90,.97,1.3],[.20,.10,.0,-.02,.03,.045,-.01,-.055,-.055])(z)
    return -2.2-.13*(1-min(1,abs(x)/.95)**2.4)+p
def noseY(x,z):
    p=pchip([0,.14,.22,.40,.55,.7],[-.05,.02,.03,.0,-.07,-.16])(z)
    return 2.30-.62*(abs(x)/.95)**2.3+p
def section(y):
    K=[(0,zb(y)),(w2(y)*.80,zb(y)),(w2(y),z2(y)),(w3(y),z3(y)),(w4(y),z4(y)),(w5(y),z5(y)),(w6(y),z6(y)),(0,z7(y))]
    return K
# yan kesit: merkezcil Catmull-Rom, belirli noktalarda gergin köşe
SEG=[4,3,8,9,6,9,10]
def curve(K):
    P=[np.array(k,float) for k in K]; P=[np.array([-P[1][0],P[1][1]])]+P+[np.array([-P[-2][0],P[-2][1]])]
    out=[]; T={1:.25,2:.35,3:.9,4:.55,5:.55,6:.75,7:1.}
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
    vs.append(y); d=.055
    if y<-1.95 or y>1.95: d=.04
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
SIDE=roundpoly([(-1.18,.978),(-.62,1.138),(-.15,1.157),(.18,1.132),(.93,.885),(.4,.895),(-.75,.94)],.07)
REAR=roundpoly([(-.46,-.62),(.46,-.62),(.50,-1.15),(.455,-1.78),(-.455,-1.78),(-.50,-1.15)],.10)
WIND=roundpoly([(-.50,.12),(.50,.12),(.60,.55),(.66,1.03),(-.66,1.03),(-.60,.55)],.09)
ROOF=roundpoly([(-.50,.10),(.50,.10),(.50,-.58),(-.50,-.58)],.03)
def zone_side(p): return poly_sd((p.y,p.z),SIDE) if abs(p.x)>.5 and p.z>.86 else .3
TOP=roundpoly([(-.50,.02),(-.56,.45),(-.64,1.03),(.64,1.03),(.56,.45),(.50,.02),(.485,-.62),(.50,-1.15),(.455,-1.76),(-.455,-1.76),(-.50,-1.15),(-.485,-.62)],.08)
def zone_top(p): return poly_sd((p.x,p.y),TOP) if p.z>.8 else .3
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
MATS=['paint','glass','trim','light','head','rim','tyre','amber']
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
    N=14; idx=list(range(SEG[0]+1,NU)); G=[]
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
cap(V[0],tailY,False,lambda x,z:2 if (.585<z<.825 and x<.80) or z<.42 else 0)
cap(V[-1],noseY,True,lambda x,z:2 if z<.30 else 0)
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
# --- arka lamba: boydan boya ince çizgi + köşelerde açılı C
rearline([(-.36,.752),(.36,.752)],.016,'light',.020,24)
for s in(1,-1):
    X=[(s*a,b) for a,b in[(.34,.752),(.80,.782),(.845,.752),(.80,.640),(.70,.628),(.42,.688)]]
    rearline(smoothline(X,2),.026,'light',.022,60)
    rearline(smoothline([(s*.44,.716),(s*.76,.733),(s*.785,.70),(s*.755,.668),(s*.50,.70)],1),.010,'light',.016,30)
    # yan karanlık lens
    rearline([(s*.78,.70),(s*.875,.715)],.13,'trim',.006,8)
    # havalandırma (yan alt)
    rearline(smoothline([(s*.86,.56),(s*.80,.46),(s*.70,.42)],1),.060,'trim',.010,14)
    rearline([(s*.835,.505),(s*.79,.455)],.012,'light',.018,6)
# plaka yuvası + difüzör + egzoz
rearline([(-.24,.515),(.24,.515)],.105,'trim',.006,10); rearline([(-.17,.515),(.17,.515)],.075,'rim',.010,6)
box((0,-2.10,.285),(1.46,.30,.17),'trim',.02,taper=(.84,1))
for x in(-.60,-.44,.44,.60): box((x,-2.16,.262),(.018,.24,.15),'trim',.003)
for s in(1,-1):
    o=box((s*.165,-2.26,.345),(.27,.20,.115),'rim',.022,taper=(.72,1)); o2=box((s*.165,-2.355,.345),(.222,.02,.075),'tyre',.01,taper=(.72,1))
    # yan etek + arka tampon alt kanat
    v=[];f=[]
    for k,yy in enumerate(np.linspace(-.86,.90,12)): w=w2(yy); v+=[(s*(w-.06),yy,.175),(s*(w+.035),yy,.150),(s*(w+.035),yy,.175),(s*(w-.01),yy,.235)]
    for k in range(11):
        a=k*4; f+=[(a,a+1,a+5,a+4),(a+1,a+2,a+6,a+5),(a+2,a+3,a+7,a+6)]
    mk('skirt',v,f,'trim')
    # ayna
    box((s*.99,.60,.955),(.21,.10,.105),'paint',.03,taper=(.8,.9)); box((s*.99,.553,.955),(.17,.012,.075),'glass',.004); box((s*.88,.60,.905),(.16,.05,.026),'trim',.006)
    # yan hava girişi
    hit=[]
    for t in np.linspace(0,1,10):
        yy=-.86+.42*t; z=.60+.02*t; h=bvh.ray_cast(Vector((s*2,yy,z)),Vector((-s,0,0)))
        if h[0]: hit.append((h[0],h[1],Vector((0,0,1))))
    if len(hit)>3: 
        v=[];f=[]
        for k,(p,n,u) in enumerate(hit): 
            hh=.085*(1-(k/9)**1.4)+.005; v+=[p+n*.006-u*hh*.9,p+n*.006+u*hh]
        for k in range(len(hit)-1): f.append((2*k,2*k+1,2*k+3,2*k+2))
        mk('intake',v,f,'trim')
# spoyler dudağı
v=[];f=[]
for k,x in enumerate(np.linspace(-.80,.80,29)):
    e=1-(abs(x)/.80)**4; y0=tailY(x,.95); z0=pchip([0,.52,.74,.86],[.962,.955,.93,.90])(abs(x)); v+=[(x,y0+.10,z0+.002),(x,y0-.012,z0+.012+.030*e),(x,y0-.020,z0+.004+.026*e),(x,y0-.004,z0-.03)]
for k in range(28):
    a=k*4; f+=[(a,a+1,a+5,a+4),(a+1,a+2,a+6,a+5),(a+2,a+3,a+7,a+6)]
mk('lip',v,f,'trim')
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
sideline([(.62,.86),(.66,.60),(.58,.30)]); sideline([(-.70,.90),(-.74,.70),(-.62,.45),(-.60,.28)]); sideline([(.60,.27),(-.60,.27)]); sideline([(-.36,.73),(-.52,.725)],.022,'trim',10,.006)
# arka kaput çizgisi + cam çıtaları
def topline(P,wid=.009,mat='trim',n=30,lift=.003):
    pts=[]
    for k in range(n+1):
        i=min(int(k/n*(len(P)-1)),len(P)-2); t=k/n*(len(P)-1)-i; x=P[i][0]+(P[i+1][0]-P[i][0])*t; y=P[i][1]+(P[i+1][1]-P[i][1])*t; h=bvh.ray_cast(Vector((x,y,2)),Vector((0,0,-1)))
        if h[0]: pts.append((h[0],h[1]))
    q=[]
    for k,(p,nn) in enumerate(pts): t=(pts[min(k+1,len(pts)-1)][0]-pts[max(k-1,0)][0]).normalized(); q.append((p,nn,t.cross(nn).normalized()))
    ribbon(q,wid,mat,lift)
topline(smoothline([(-.60,-.70),(-.62,-1.5),(-.56,-1.90),(0,-1.96),(.56,-1.90),(.62,-1.5),(.60,-.70)],2),n=70)
topline(smoothline([(-.66,1.10),(-.60,1.7),(-.40,2.0),(0,2.10),(.40,2.0),(.60,1.7),(.66,1.10)],2),n=60)
for x in(-.30,.30): topline([(x,1.25),(x*.8,1.85)],.06,'trim',12,.002)
topline([(-.42,-1.64),(.42,-1.64)],.014,'light',16,.006)  # üst fren lambası
# farlar
for s in(1,-1):
    pts=[]
    for t in np.linspace(0,1,16):
        x=s*(.30+.42*t); z=.545+.075*t; h=bvh.ray_cast(Vector((x,3.2,z)),Vector((0,-1,0)))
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
lathe([(.262,-.14),(.33,-.15),(.35,-.135),(.355,-.10),(.355,.10),(.35,.135),(.33,.15),(.262,.145)],'tyre')
lathe([(.262,.145),(.266,.150),(.255,.150),(.244,.12),(.235,-.12)],'rim')
lathe([(.235,.02),(.0,.02)],'trim',24)
lathe([(.15,.035),(.17,.04),(.17,.035)],'rim',28)
for k in range(5):
    a0=2*math.pi*k/5
    for da in(-.17,.17):
        v=[];f=[]
        for i in range(7):
            t=i/6; R=.035+.222*t; a=a0+da*(1-(1-t)**1.5)*1.25; w=.036-.010*t; ax=.075+.062*t**1.5; c=Vector((ax,math.cos(a)*R,math.sin(a)*R)); tg=Vector((0,-math.sin(a),math.cos(a))); v+=[c-tg*w/2-Vector((.05,0,0)),c-tg*w/2,c+tg*w/2,c+tg*w/2-Vector((.05,0,0))]
        for i in range(6):
            q=i*4; f+=[(q,q+1,q+5,q+4),(q+1,q+2,q+6,q+5),(q+2,q+3,q+7,q+6)]
        mk('spoke',v,f,'rim',sharp=30)
lathe([(.0,.092),(.035,.092),(.045,.08),(.045,.04)],'rim',20)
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
        w=wheel.copy(); bpy.context.collection.objects.link(w); w.location=(sx*.835,yc,RW); w.rotation_euler=(0,0,0 if sx>0 else math.pi); w.scale=(1.0,1,1); W.append(w)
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
    bpy.ops.export_scene.gltf(filepath=OUT+'car_raw.glb',export_format='GLB',export_yup=True,export_apply=True,export_texcoords=False,export_materials='EXPORT',export_vertex_color='ACTIVE',export_all_vertex_colors=False)
    sys.exit()
# --- önizleme
def mat(n,base,met,ro,em=0,coat=0):
    m=bpy.data.materials[n]; m.use_nodes=True; nt=m.node_tree; b=nt.nodes.get('Principled BSDF') or nt.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value=(*base,1); b.inputs['Metallic'].default_value=met; b.inputs['Roughness'].default_value=ro; b.inputs['Coat Weight'].default_value=coat
    if em: b.inputs['Emission Color'].default_value=(*base,1); b.inputs['Emission Strength'].default_value=em
mat('paint',(.05,.22,.75),.7,.28,coat=1); mat('glass',(.01,.012,.02),.2,.05,coat=1); mat('trim',(.012,.013,.018),.1,.45); mat('light',(1,.05,.03),0,.4,12); mat('head',(.8,.95,1),0,.4,12); mat('rim',(.35,.37,.42),1,.25); mat('tyre',(.012,.012,.014),0,.8)
sc=bpy.context.scene; sc.world.use_nodes=True; bg=sc.world.node_tree.nodes['Background'] if 'Background' in sc.world.node_tree.nodes else sc.world.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.05,.07,.18,1); bg.inputs[1].default_value=1.4
def area(loc,size,col,p):
    l=bpy.data.lights.new('a','AREA'); l.energy=p; l.color=col; l.size=size; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector((0,0,.5))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
area((0,-2,6),5,(.8,.9,1),420); area((-6,-3,2.5),3,(1,.35,.8),380); area((6,-1,2.5),3,(.3,.8,1),380); area((0,-8,3),3,(1,.95,.9),160)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); sc.camera=co; cam.lens=50
sc.render.resolution_x=640; sc.render.resolution_y=420; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.view_settings.view_transform='AgX'
for n,(loc,tgt) in {'rear':((-2.6,-7.2,2.6),(0,-.3,.5)),'side':((7.5,-.2,1.5),(0,0,.6)),'back':((0,-7.5,1.7),(0,0,.6)),'front':((3.8,6.2,2.2),(0,.2,.5))}.items():
    if len(sys.argv)>2 and n not in sys.argv[2]: continue
    co.location=loc; co.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=OUT+f'car_{n}.png'; bpy.ops.render.render(write_still=True)
