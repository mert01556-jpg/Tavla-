import bpy, bmesh, math, random, json, struct, gzip, sys
import numpy as np
from mathutils import Vector, Matrix, noise, Euler
from mathutils.bvhtree import BVHTree
OUT='web/assets/games/worlds/kit.bin'
pi=math.pi; MODELS={}
ST=(.80,.78,.74); ST2=(.70,.69,.68); MET=(.20,.24,.34); MET2=(.34,.40,.54); GOLD=(1.0,.70,.26); WHITE=(1,1,1)
G1=(.30,.58,.14); G2=(.42,.72,.20); TEAL=(.10,.42,.46); BARK=(.40,.27,.19)
class M:
    def __init__(s,name): s.V=[];s.F=[];s.N=[];s.C=[];s.U=[];s.name=name;s.noao=[]
    def add(s,bm,color,mat=1,em=0,moss=0,mtx=None,smooth=35,ao=True,cfun=None):
        if mtx: bm.transform(mtx)
        bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.normal_update(); lim=math.cos(math.radians(smooth))
        b=len(s.V); idx={}
        for f in bm.faces:
            tri=[]
            for l in f.loops:
                v=l.vert; n=Vector()
                for g in v.link_faces:
                    if g.normal.dot(f.normal)>=lim: n+=g.normal*max(g.calc_area(),1e-6)
                n=n.normalized() if n.length>0 else f.normal
                k=(v.index,round(n.x,2),round(n.y,2),round(n.z,2))
                if k not in idx:
                    idx[k]=len(s.V); p=v.co.copy(); s.V.append(p); s.N.append(n); c=cfun(p,n) if cfun else color; e=c[3] if len(c)>3 else em; s.C.append((c[0],c[1],c[2],e)); s.U.append((mat,moss)); s.noao.append(not ao)
                tri.append(idx[k])
            s.F.append(tri)
        bm.free(); return s
    def merge(s,o,mtx=Matrix()):
        b=len(s.V); r=mtx.to_3x3().inverted().transposed()
        s.V+=[mtx@v for v in o.V]; s.N+=[(r@n).normalized() for n in o.N]; s.C+=o.C; s.U+=o.U; s.F+=[[i+b for i in f] for f in o.F]; s.noao+=o.noao; return s
    def done(s,ao=.55,dist=.7,ground=True):
        V=[tuple(v) for v in s.V]; F=list(s.F)
        if ground: n=len(V); V+=[(-6,-6,-.002),(6,-6,-.002),(6,6,-.002),(-6,6,-.002)]; F+=[[n,n+1,n+2],[n,n+2,n+3]]
        t=BVHTree.FromPolygons(V,F); rs=[]; R=random.Random(1)
        while len(rs)<30:
            d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized(); rs.append(d)
        for i,(p,n) in enumerate(zip(s.V,s.N)):
            if s.noao[i]: continue
            o=p+n*.012; h=w=0
            for d in rs:
                k=d.dot(n)
                if k<.05: continue
                w+=k; q=t.ray_cast(o,d,dist)
                if q[0] is not None: h+=k*(1-q[3]/dist*.7)
            a=1-ao*min(1,h/max(w,1e-6)*1.25); c=s.C[i]; s.C[i]=(c[0]*a,c[1]*a,c[2]*(a*.94+.06*a**.5),c[3])
        MODELS[s.name]=s; print(s.name,len(s.V),len(s.F)); return s
def T(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1): 
    m=Matrix.Translation((x,y,z))@Euler((rx,ry,rz)).to_matrix().to_4x4(); return m@(Matrix.Scale(s,4) if not isinstance(s,tuple) else Matrix.Diagonal((*s,1)))
def box(x,y,z,bev=.03,seg=2,cuts=0,rough=0,seed=0,taper=1):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    if cuts: bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=cuts,use_grid_fill=True)
    R=random.Random(seed)
    for v in bm.verts:
        tz=v.co.z+.5; k=1+(taper-1)*tz; v.co=Vector((v.co.x*x*k,v.co.y*y*k,tz*z))
    if rough:
        cr=[Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1)))*rough*1.2 for _ in range(8)]
        for v in bm.verts:
            i=(v.co.x>0)*1+(v.co.y>0)*2+(v.co.z>z/2)*4; q=noise.noise_vector(v.co*2.2+Vector((seed*3.1,seed,0))); v.co+=q*rough+cr[i]*(1 if cuts==0 else .8)
    if bev:
        es=[e for e in bm.edges if len(e.link_faces)==2 and e.link_faces[0].normal.dot(e.link_faces[1].normal)<.6] if True else []
        bm.normal_update(); es=[e for e in bm.edges if len(e.link_faces)==2 and e.link_faces[0].normal.dot(e.link_faces[1].normal)<.6]
        bmesh.ops.bevel(bm,geom=es,offset=bev,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
    return bm
def lathe(pr,n=16,rough=0,seed=0,flute=0):
    bm=bmesh.new(); rows=[]
    for (r,z) in pr:
        row=[]
        for i in range(n):
            a=2*pi*i/n; q=r*(1-flute*(i%2)) ; p=Vector((math.cos(a)*q,math.sin(a)*q,z))
            if rough: p+=noise.noise_vector(p*3+Vector((seed,0,seed*2)))*rough
            row.append(bm.verts.new(p))
        rows.append(row)
    for a,b in zip(rows,rows[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); return bm
def torus(R,r,n=24,m=8,arc=2*pi):
    bm=bmesh.new(); rows=[]; full=arc>6.28
    for i in range(n if full else n+1):
        a=arc*i/n; rows.append([bm.verts.new(((R+r*math.cos(2*pi*j/m))*math.cos(a),(R+r*math.cos(2*pi*j/m))*math.sin(a),r*math.sin(2*pi*j/m))) for j in range(m)])
    k=len(rows)
    for i in range(k if full else k-1):
        a,b=rows[i],rows[(i+1)%k]
        for j in range(m): bm.faces.new((a[j],b[j],b[(j+1)%m],a[(j+1)%m]))
    return bm
def rock(r,seed,sq=(1,1,.75),sub=2,cuts=9):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r); R=random.Random(seed)
    pl=[(Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized(),r*R.uniform(.62,.88)) for _ in range(cuts)]
    for v in bm.verts:
        for n,d in pl:
            k=v.co.dot(n)-d
            if k>0: v.co-=n*k
        v.co+=noise.noise_vector(v.co*2.4/r+Vector((seed,seed,0)))*r*.05; v.co=Vector((v.co.x*sq[0],v.co.y*sq[1],v.co.z*sq[2]))
    return bm
def crystal(r,h,n=6,tip=.34,seed=0):
    R=random.Random(seed); bm=bmesh.new(); a0=R.uniform(0,1); rows=[]
    for (k,z) in((.72,0),(1,h*.25),(.92,h*(1-tip))): rows.append([bm.verts.new((math.cos(a0+2*pi*i/n)*r*k*(1+.12*math.sin(i*2.1+seed)),math.sin(a0+2*pi*i/n)*r*k,z+(R.uniform(-.06,.06)*h if z>h*.5 else 0))) for i in range(n)])
    t=bm.verts.new((r*.18,0,h))
    for a,b in zip(rows,rows[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    for i in range(n): bm.faces.new((rows[-1][i],rows[-1][(i+1)%n],t))
    bm.faces.new(rows[0][::-1]); return bm
def blade(L,w,bend,n=5,fold=.0,up=1.1): # kavisli yaprak; kök orijinde, +y yönüne eğilir
    bm=bmesh.new(); prev=None; p=Vector(); a=up
    for i in range(n+1):
        t=i/n; ww=w*(math.sin(min(1,t*1.15+.18)*pi)**.8 if t<1 else 0)*.5; q=p.copy()
        d=Vector((0,math.cos(a),math.sin(a))); side=Vector((1,0,0)); nn=Vector((0,-d.z,d.y))
        cur=[bm.verts.new(q-side*ww+nn*ww*fold),bm.verts.new(q),bm.verts.new(q+side*ww+nn*ww*fold)] if i<n else [bm.verts.new(q)]
        if prev:
            if len(cur)==3:
                bm.faces.new((prev[0],prev[1],cur[1],cur[0])); bm.faces.new((prev[1],prev[2],cur[2],cur[1]))
            else: bm.faces.new((prev[0],prev[1],cur[0])); bm.faces.new((prev[1],prev[2],cur[0]))
        prev=cur; p+=d*(L/n); a-=bend/n
    return bm
def grad(c0,c1,h,e0=0,e1=0): return lambda p,n:(*[a+(b-a)*min(1,max(0,p.z/h)) for a,b in zip(c0,c1)],e0+(e1-e0)*min(1,max(0,p.z/h)))
def jit(c,R,k=.08): f=1+R.uniform(-k,k); return tuple(x*f for x in c)

# ───── geçit kemeri
def pillar_stack(m,x,y,zs,w,d,seed,runes=True):
    z=0; R=random.Random(seed)
    for i,h in enumerate(zs):
        k=1.12 if i==0 else (1.06 if i==len(zs)-1 else R.uniform(.94,1.0)); m.add(box(w*k,d*k,h-.015,.035,2,1,.012,seed+i),jit(ST,R),1,0,.5 if i==0 else .15,T(x+R.uniform(-.015,.015),y,z,0,0,R.uniform(-.04,.04)))
        if runes and 0<i<len(zs)-1: 
            for (dx,dz,ww,hh) in ((0,.5,.035,h*.6),(-.07,.62,.035,h*.26),(.07,.36,.035,h*.26)): m.add(box(ww,.03,hh,.006,1),WHITE,0,1,0,T(x+dx,y-d*k/2-.004,z+h*dz-hh/2),ao=False)
        z+=h
    return z
def arch(name,span,ph,w,d,n,seed,broken=0,scale=1):
    m=M(name); R=random.Random(seed); hs=[.26]+[ (ph-.26-.2)/3 ]*3+[.2]
    pillar_stack(m,-span/2-w/2,0,hs,w,d,seed); z=pillar_stack(m,span/2+w/2,0,hs if not broken else hs[:4],w,d,seed+9)
    r=span/2+w*.42
    for i in range(n):
        a=pi*(i+.5)/n
        if broken and i<broken: continue
        L=2*r*math.sin(pi/n/2)*1.06; key=i==n//2 and not broken; m.add(box(L*.97,d*(1.12 if key else 1),w*(1.35 if key else .92),.03,2,1,.012,seed+30+i,1.18),jit(ST if not key else (.86,.82,.74),R),1,0,.25,T(math.cos(a)*(r-w*.42),0,ph+math.sin(a)*(r-w*.42),0,pi/2-a,0))
        if not key and i%2==0: m.add(box(.035,.03,w*.45,.006,1),WHITE,0,.9,0,T(math.cos(a)*(r),-d/2-.012,ph+math.sin(a)*(r),0,pi/2-a,0)@T(0,0,-w*.22),ao=False)
    return m
m=arch('portal',1.12,1.15,.34,.42,9,3)
m.add(box(2.1,.9,.09,.03,2,1,.01,4),ST2,1,0,.4,T(0,.0,-.02)); m.add(box(1.6,1.15,.05,.02,2,1,.008,5),ST2,1,0,.3,T(0,-.05,-.02)); m.done()
m=arch('ruin',1.7,2.0,.52,.6,9,11,broken=3)
R=random.Random(2)
for i in range(4): m.add(box(.5,.45,.36,.04,2,1,.03,60+i),jit(ST,R),1,0,.6,T(1.2+R.uniform(-.3,.5),R.uniform(-.8,.3),0,R.uniform(-.1,.1),R.uniform(-.1,.1),R.uniform(0,3)))
m.done(dist=1.0)
# ───── sütunlar, duvar, taşlar
m=M('pillar_a'); m.add(box(.66,.66,.16,.03,2,1,.01,1),ST2,1,0,.5); 
for i,(r,h) in enumerate(((.25,.62),(.24,.6),(.232,.58))): m.add(lathe([(r*.97,0),(r,.03),(r*.985,h-.03),(r*.95,h)],14,.012,i,.05),ST,1,0,.1,T(0,0,.16+sum((.62,.6,.58)[:i]),0,0,i*.3))
m.add(box(.56,.56,.12,.03,2,1,.01,7),ST,1,0,.3,T(0,0,1.96)); m.add(box(.68,.68,.12,.03,2,1,.012,8),ST2,1,0,.6,T(0,0,2.08)); m.done()
m=M('pillar_b'); m.add(box(.66,.66,.16,.03,2,1,.01,1),ST2,1,0,.6)
for i,(r,h) in enumerate(((.25,.6),(.24,.42))): m.add(lathe([(r*.97,0),(r,.03),(r*.985,h-.03),(r*.9,h)],14,.02 if i else .012,i,.05),ST,1,0,.3,T(0,0,.16+.6*i,0,.05*i,i*.3))
m.add(lathe([(.22,0),(.24,.03),(.235,.5),(.2,.53)],14,.015,5,.05),ST,1,0,.5,T(.42,-.32,.22,pi/2,.1,.7)); m.done()
for nm,sd in (('wall_a',3),('wall_b',8)):
    m=M(nm); R=random.Random(sd); z=0
    for r_ in range(4):
        h=[.42,.36,.36,.3][r_]; n=2 if (r_+sd)%2 else 3; xs=np.linspace(-.7,.7,n+1)
        for i in range(n):
            if r_==3 and R.random()<.45: continue
            w=xs[i+1]-xs[i]; m.add(box(w*.98,R.uniform(.62,.74),h*.98,.04,2,1,.016,sd*20+r_*5+i),jit(ST,R,.1),1,0,.7 if r_>1 else .3,T((xs[i]+xs[i+1])/2,R.uniform(-.02,.02),z,0,0,R.uniform(-.03,.03)))
        z+=h
    m.done()
m=M('block_a'); R=random.Random(4); m.add(box(.62,.55,.42,.05,2,1,.025,1),ST,1,0,.4,T(0,0,0,0,0,.2)); m.add(box(.5,.46,.34,.045,2,1,.025,2),ST2,1,0,.7,T(.05,.02,.41,0,.04,-.3)); m.add(box(.36,.34,.26,.04,2,1,.02,3),ST,1,0,.5,T(-.5,-.22,0,0,0,.7)); m.done()
for i,(r,sq) in enumerate((( .42,(1,.9,.8)),(.3,(1.2,.9,.7)),(.55,(.9,.9,1.25)))): m=M('rock_'+'abc'[i]); m.add(rock(r,i*7+3,sq,2),ST2,1,0,.7,T(0,0,r*sq[2]*.45),smooth=28); m.done()
m=M('chunk'); m.add(rock(.5,31,(1,.8,.9),2,11),(.62,.56,.56),1,0,.5,smooth=28); m.done(ground=False)
# ───── düzenekler
def ring_front(m,x,y,z,r,em=1): m.add(torus(r,.05,20,8),MET2,2,0,0,T(x,y,z,pi/2)); m.add(lathe([(r*.98,0),(r*.98,.03),(r*.9,.05)],20),MET,2,0,0,T(x,y+.02,z,pi/2)); m.add(lathe([(r*.62,0),(r*.62,.03),(r*.5,.045)],18),WHITE,0,em,0,T(x,y-.03,z,pi/2),ao=False); m.add(torus(r*.80,.012,20,5),WHITE,0,em*.8,0,T(x,y-.045,z,pi/2),ao=False)
m=M('lever'); m.add(box(1.06,.92,.14,.03,2,1,.012,1),ST2,1,0,.6); m.add(box(.9,.76,.56,.05,2,1,.014,2),ST,1,0,.2,T(0,0,.13)); m.add(box(1.0,.86,.15,.035,2,1,.012,3),ST2,1,0,.5,T(0,0,.68)); ring_front(m,0,-.385,.42,.21); m.add(box(.34,.5,.07,.02,2),MET,2,0,0,T(0,0,.82)); m.add(box(.07,.4,.02,.005,1),WHITE,0,.7,0,T(0,0,.885),ao=False)
for sx in(-1,1): m.add(box(.035,.02,.34,.006,1),WHITE,0,.8,0,T(sx*.36,-.385,.24),ao=False)
m.done()
m=M('lever_h'); m.add(lathe([(.035,0),(.035,.5),(.05,.52),(.05,.56)],10),MET2,2); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.115); m.add(bm,WHITE,0,1,0,T(0,0,.64),ao=False,smooth=60); m.add(torus(.105,.02,16,6),GOLD,2,.15,0,T(0,0,.64)); m.done(ground=False)
m=M('dial'); m.add(lathe([(.62,0),(.64,.05),(.6,.12),(.5,.16),(.48,.44),(.56,.5),(.6,.56),(.58,.62)],18,.01,3),ST,1,0,.35); m.add(torus(.57,.035,28,6),MET2,2,0,0,T(0,0,.61)); 
for i in range(4): m.add(box(.05,.02,.2,.006,1),WHITE,0,.9,0,T(math.sin(i*pi/2+pi/4)*.5,-math.cos(i*pi/2+pi/4)*.5,.2,0,0,i*pi/2+pi/4),ao=False)
m.done()
m=M('dial_t'); m.add(lathe([(.5,0),(.5,.05),(.46,.075)],24),MET,2); m.add(torus(.4,.016,28,5),WHITE,0,1,0,T(0,0,.08),ao=False)
for i in range(12): m.add(box(.02,.06 if i%3 else .1,.012,.003,1),WHITE if i%3 else GOLD,0,.8,0,T(math.sin(i*pi/6)*.33,math.cos(i*pi/6)*.33,.075,0,0,-i*pi/6),ao=False)
bm=bmesh.new(); vs=[bm.verts.new(p) for p in((-.05,-.2,.07),(.05,-.2,.07),(0,.34,.07),(-.03,-.2,.42),(.03,-.2,.42))]; 
for f in((0,1,4,3),(1,2,4),(2,0,3),(3,4,2),(1,0,2)): bm.faces.new([vs[i] for i in f])
m.add(bm,GOLD,2,.35); m.done(ground=False)
m=M('plate'); 
for i in range(4): m.add(box(1.16,.2,.09,.025,2),MET,2,0,0,T(0,0,0,0,0,i*pi/2)@T(0,-.5,0)); 
for sx in(-1,1):
    for sy in(-1,1): m.add(box(.26,.26,.115,.03,2),MET2,2,0,0,T(sx*.5,sy*.5,0)); m.add(box(.13,.035,.125,.008,1),WHITE,0,.9,0,T(sx*.5,sy*.5-.05*0,0,0,0,sx*sy*pi/4*-1),ao=False)
m.done()
m=M('plate_t'); m.add(box(.84,.84,.085,.02,2),MET2,2); 
for i in range(4): m.add(box(.66,.03,.012,.003,1),WHITE,0,1,0,T(0,0,.08,0,0,i*pi/2)@T(0,-.33,0),ao=False)
m.done(ground=False)
def ped(m,claw=False,ring=False):
    m.add(box(.72,.72,.12,.03,2,1,.01,1),ST2,1,0,.5); m.add(lathe([(.3,.11),(.26,.2),(.2,.3),(.19,.44),(.27,.55),(.36,.6),(.37,.68),(.33,.7)],14,.006,2),ST,1,0,.15); m.add(torus(.33,.022,22,6),MET2,2,0,0,T(0,0,.69))
    if claw:
        m.add(torus(.24,.016,22,5),WHITE,0,1,0,T(0,0,.705),ao=False)
        for i in range(3): m.add(blade(.34,.10,-1.2,5,.25,.75),GOLD,2,.1,0,T(0,0,.68,0,0,i*2*pi/3)@T(0,.2,0))
        for i in range(4): m.add(box(.03,.015,.16,.005,1),WHITE,0,.9,0,T(0,0,0,0,0,i*pi/2)@T(0,-.2,.29),ao=False)
m=M('ped'); ped(m); m.done()
m=M('sock'); ped(m,True); m.done()
m=M('altar'); m.add(box(.98,.7,.12,.03,2,1,.01,1),ST2,1,0,.5); m.add(box(.7,.5,.34,.04,2,1,.012,2,.86),ST,1,0,.2,T(0,0,.11)); m.add(box(.8,.56,.1,.03,2,1,.01,3),ST2,1,0,.2,T(0,0,.44)); m.add(torus(.46,.065,30,8),ST,1,0,.1,T(0,.05,1.03,pi/2)); m.add(torus(.385,.018,30,5),WHITE,0,1,0,T(0,.02,1.03,pi/2),ao=False)
for i in range(6): a=i*pi/3; m.add(box(.12,.17,.12,.025,1),MET2,2,0,0,T(math.cos(a)*.47,.05,1.03+math.sin(a)*.47,0,-a,0)@T(0,0,-.06)); m.add(box(.03,.02,.07,.004,1),WHITE,0,1,0,T(math.cos(a)*.47,-.045,1.03+math.sin(a)*.47,0,-a,0)@T(0,0,-.035),ao=False)
for sx in(-1,1): m.add(box(.03,.015,.22,.005,1),WHITE,0,.9,0,T(sx*.2,-.262,.17),ao=False)
m.done()
m=M('gate'); 
for i in range(3): m.add(box(.43,.26,1.5,.03,2,1,.01,i+1),jit(ST2,random.Random(i)),1,0,.15,T((i-1)*.45,0,0))
for z in(.18,1.14): m.add(box(1.38,.32,.15,.025,2),MET,2,0,0,T(0,0,z))
m.add(torus(.27,.035,26,6),MET2,2,0,0,T(0,-.15,.74,pi/2)); m.add(torus(.2,.022,26,5),WHITE,0,1,0,T(0,-.155,.74,pi/2),ao=False)
for i in range(3): m.add(box(.03,.02,.24,.005,1),WHITE,0,1,0,T(0,-.155,.74,0,i*2*pi/3,0)@T(0,0,.02),ao=False)
m.done()
m=M('door'); 
for i in range(4): m.add(box(.335,.2,1.52,.025,2,1,.008,i+1),jit((.46,.30,.20),random.Random(i+3),.12),1,0,0,T((i-1.5)*.342,0,0))
for z in(.2,1.18): m.add(box(1.4,.27,.13,.02,2),GOLD,2,0,0,T(0,0,z))
m.add(lathe([(.24,0),(.24,.05),(.2,.08)],22),GOLD,2,.05,0,T(0,-.09,.75,pi/2)); m.add(lathe([(.055,0),(.055,.02)],12),WHITE,0,1,0,T(0,-.17,.79,pi/2),ao=False); m.add(box(.05,.02,.13,.004,1,taper=.5),WHITE,0,1,0,T(0,-.175,.64),ao=False); m.done()
m=M('lift'); m.add(lathe([(.5,-.12),(.66,-.05),(.67,.0),(.62,.0)],8),MET,2,0,0,T(0,0,0,0,0,pi/8)); m.add(lathe([(.6,-.03),(.6,.012),(.57,.02)],8,.0),ST,1,0,0,T(0,0,0,0,0,pi/8)); m.add(torus(.47,.02,32,5),WHITE,0,1,0,T(0,0,.02),ao=False)
for i in range(4): bm=bmesh.new(); vs=[bm.verts.new(p) for p in((-.09,.16,.03),(0,.3,.03),(.09,.16,.03),(0,.21,.03))]; bm.faces.new((vs[0],vs[3],vs[1])); bm.faces.new((vs[3],vs[2],vs[1])); m.add(bm,WHITE,0,1,0,T(0,0,0,0,0,i*pi/2),ao=False)
m.add(lathe([(.02,-.42),(.16,-.3),(.3,-.12)],8),WHITE,0,.8,0,ao=False); m.done(ground=False)
m=M('platp'); R=random.Random(5)
for i,(x,y,w,d) in enumerate(((-.33,-.33,.66,.62),(.34,-.3,.62,.68),(-.31,.34,.7,.62),(.36,.36,.58,.58))): m.add(box(w*.97,d*.97,.2,.04,2,1,.012,i),jit(ST,R),1,0,.35,T(x,y,-.2))
m.add(box(1.36,1.36,.08,.02,2),MET,2,0,0,T(0,0,-.17)); m.add(rock(.48,12,(1.1,1.1,.8),2),(.6,.54,.54),1,0,0,T(0,0,-.35),smooth=28); m.add(crystal(.16,.5,6,.6,3),WHITE,0,.9,0,T(0,0,-.55,pi),ao=False)
for sx in(-1,1):
    for sy in(-1,1): m.add(box(.17,.17,.05,.012,1),MET2,2,0,0,T(sx*.58,sy*.58,-.03)); m.add(lathe([(.045,0),(.045,.02)],8),WHITE,0,1,0,T(sx*.58,sy*.58,.02),ao=False)
m.done(ground=False)
m=M('rotc'); R=random.Random(9)
for i,(x,y,w,d) in enumerate(((-.36,-.02,.64,1.34),(.34,-.34,.7,.66),(.34,.35,.7,.64))): m.add(box(w*.975,d*.975,.2,.04,2,1,.012,i+4),jit(ST,R),1,0,.3,T(x,y,-.2))
m.add(box(1.34,.5,.16,.03,2),MET,2,0,0,T(0,0,-.32)); m.done(ground=False)
m=M('roth'); m.add(lathe([(.46,0),(.46,.02),(.42,.03)],24),MET,2); m.add(torus(.34,.022,28,5),WHITE,0,1,0,T(0,0,.03),ao=False); m.add(rock(.62,22,(1,1,1.1),2),(.6,.54,.54),1,0,0,T(0,0,-.75),smooth=28); m.add(torus(.7,.045,30,6),GOLD,2,.1,0,T(0,0,-.45)); m.add(crystal(.18,.6,6,.6,3),WHITE,0,.9,0,T(0,0,-1.2,pi),ao=False); m.done(ground=False)
def stand(m,h=.34): m.add(box(.66,.66,.1,.025,2,1,.01,1),ST2,1,0,.4); m.add(lathe([(.25,.09),(.21,.16),(.17,h-.06),(.24,h)],12,.005,1),ST,1,0,.1)
m=M('emit'); stand(m,.36); m.add(lathe([(.24,-.3),(.27,-.27),(.27,.16),(.3,.2),(.3,.3),(.25,.33)],16),MET,2,0,0,T(0,0,.62,pi/2)); m.add(torus(.27,.035,20,6),GOLD,2,.1,0,T(0,-.25,.62,pi/2)); m.add(lathe([(.21,0),(.2,.05),(.12,.1),(0.02,.12)],18),WHITE,0,1,0,T(0,-.3,.62,pi/2),ao=False); m.add(box(.1,.4,.1,.02,1),MET2,2,0,0,T(0,.05,.86)); m.done()
m=M('mir'); stand(m,.22); m.done()
m=M('mir_t'); m.add(torus(.36,.04,28,8),GOLD,2,.08,0,T(0,0,.62,pi/2)); m.add(lathe([(.34,-.02),(.34,.02)],28),(.75,.92,1),5,.22,0,T(0,0,.62,pi/2),ao=False); 
for sx in(-1,1): m.add(box(.06,.09,.42,.015,1),MET2,2,0,0,T(sx*.4,0,.2))
m.add(box(.86,.1,.06,.015,1),MET2,2,0,0,T(0,0,.19)); m.done(ground=False)
m=M('recv'); stand(m,.34)
for i in range(6): m.add(blade(.5,.24,-.9,5,.3,.55),MET2,2,0,0,T(0,0,.36,0,0,i*pi/3)@T(0,.08,0),smooth=50)
m.done()
m=M('recv_c'); m.add(crystal(.15,.52,6,.45,2),WHITE,0,1,0,T(0,0,.38),ao=False,smooth=10); m.done(ground=False)
m=M('prism'); stand(m,.3); 
for i in range(3): m.add(blade(.26,.1,-1.0,4,.3,.6),GOLD,2,.1,0,T(0,0,.3,0,0,i*2*pi/3)@T(0,.12,0))
m.done()
m=M('prism_c'); bm=lathe([(.02,0),(.26,.1),(.26,.44),(.02,.56)],3); m.add(bm,WHITE,0,1,0,T(0,0,.34),ao=False,smooth=10); m.done(ground=False)
m=M('obel'); m.add(box(1.0,1.0,.16,.03,2,1,.01,1),ST2,1,0,.6); m.add(box(.78,.78,.16,.03,2,1,.01,2),ST,1,0,.3,T(0,0,.15)); m.add(box(.52,.52,2.0,.035,2,2,.008,3,.68),ST,1,0,.1,T(0,0,.3)); 
bm=bmesh.new(); r=.19; vs=[bm.verts.new((x*r,y*r,0)) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]+[bm.verts.new((0,0,.38))]; bm.faces.new(vs[:4][::-1]); [bm.faces.new((vs[i],vs[(i+1)%4],vs[4])) for i in range(4)]; m.add(bm,GOLD,2,.35,0,T(0,0,2.3),smooth=10)
for f in range(4):
    for i,(z,h) in enumerate(((.5,.3),(.9,.5),(1.5,.22),(1.82,.3))): k=.26-(z+h/2)/2.0*.083; m.add(box(.035 if i%2 else .1,.02,h,.006,1),WHITE,0,.9,0,T(0,0,0,0,0,f*pi/2)@T(0,-k-.012,z,.02),ao=False)
m.done()
# ───── eşyalar
m=M('key'); 
for sx in(-1,1): m.add(torus(.085,.028,18,8),GOLD,2,.35,0,T(sx*.075,0,.5,pi/2))
m.add(lathe([(.03,0),(.03,.42),(.05,.44)],10),GOLD,2,.35); m.add(box(.13,.045,.05,.01,1),GOLD,2,.35,0,T(.08,0,.03)); m.add(box(.1,.045,.05,.01,1),GOLD,2,.35,0,T(.065,0,.13)); m.done(ground=False,ao=.2)
m=M('gem'); m.add(crystal(.17,.62,6,.42,4),WHITE,4,1,0,T(0,0,-.05),ao=False,smooth=8); m.done(ground=False)
m=M('shard'); bm=bmesh.new(); o=[]; 
for i in range(10): a=i*pi/5+pi/2; r=.24 if i%2==0 else .112; o.append(bm.verts.new((math.cos(a)*r,0,math.sin(a)*r)))
f=bm.verts.new((0,-.08,0)); b=bm.verts.new((0,.08,0))
for i in range(10): bm.faces.new((o[i],o[(i+1)%10],f)); bm.faces.new((o[(i+1)%10],o[i],b))
m.add(bm,(1,.78,.32),2,.8,0,ao=False,smooth=8); m.done(ground=False)
# ───── bitkiler
def plant(name,n,L,w,bend,up,c0,c1,seed,fold=.25,e1=0,tilt=.5):
    m=M(name); R=random.Random(seed)
    for i in range(n): l=L*R.uniform(.7,1.1); m.add(blade(l,w*R.uniform(.85,1.1),bend*R.uniform(.8,1.2),5,fold,up*R.uniform(.85,1.1)),c0,3,0,0,T(0,0,0,0,0,i*2.399+R.uniform(-.2,.2))@T(0,.03,0),smooth=60,cfun=grad(jit(c0,R,.12),jit(c1,R,.12),l*.7,0,e1))
    return m
plant('fern',10,.62,.15,1.5,1.25,(.12,.34,.08),(.40,.74,.22),1).done(ao=.4)
plant('agave',13,.52,.17,.75,1.15,(.05,.30,.34),(.22,.72,.74),2,.35,.06).done(ao=.45)
plant('tuft',8,.34,.045,.7,1.45,(.16,.36,.07),(.50,.80,.24),3,.1).done(ao=.25,dist=.3)
def flowers(name,cols,seed,n=6,em=0,petal=.075,cen=(1,.8,.2)):
    m=plant(name,5,.22,.05,.9,1.2,(.16,.38,.1),(.36,.66,.2),seed); R=random.Random(seed)
    for i in range(n):
        x,y=R.uniform(-.26,.26),R.uniform(-.26,.26); h=R.uniform(.14,.34); m.add(lathe([(.008,0),(.006,h)],4),(.25,.5,.14),3,0,0,T(x,y,0)); c=cols[i%len(cols)]; k=T(x,y,h,R.uniform(-.5,.1),R.uniform(-.3,.3),R.uniform(0,6))
        for j in range(5): m.add(blade(petal*1.25,petal*.95,.35,2,.0,.35),c,3,em,0,k@T(0,0,0,0,0,j*2*pi/5),smooth=60,ao=False)
        m.add(lathe([(.022,-.005),(.018,.018)],6),cen,3,em,0,k,ao=False)
    return m
flowers('flower_a',[(1,.98,.95),(.75,.88,1)],4).done(ao=.3); flowers('flower_b',[(1,.82,.25),(1,.55,.35)],5).done(ao=.3); flowers('flower_c',[(1,.5,.8),(.8,.5,1)],6,em=.35,cen=(1,.9,.95)).done(ao=.3)
m=M('mush'); R=random.Random(7)
for i,(x,y,h,r) in enumerate(((0,0,.36,.15),(.2,.06,.25,.11),(-.17,.1,.2,.09),(.05,-.17,.15,.08),(-.12,-.12,.27,.085))):
    m.add(lathe([(.035,0),(.024,h*.6),(.03,h)],8),(.9,.86,.96),3,.12,0,T(x,y,0)); m.add(lathe([(r*.25,-.015),(r,-.01),(r*.98,.03),(r*.72,r*.55),(r*.3,r*.78),(.005,r*.82)],12),WHITE,3,0,0,T(x,y,h,R.uniform(-.15,.15),R.uniform(-.15,.15)),smooth=60,cfun=lambda p,n,h=h:(.95,.35+max(0,p.z-h)*1.5,.80,.28 if n.z<0 else .22))
m.done(ao=.35)
m=M('curl'); R=random.Random(8)
for s,(x,y,H,a0) in enumerate(((0,0,.62,0),(.14,.05,.42,2.2),(-.1,.08,.34,4))):
    pts=[Vector((math.cos(a0)*.05*t,math.sin(a0)*.05*t,H*t)) for t in np.linspace(0,1,7)]; c=Vector((math.cos(a0),math.sin(a0),0)); top=pts[-1]
    for k in range(1,15): t=k/14*pi*2.6; rr=.13*(1-k/18); pts.append(top+c*(.13-math.cos(t)*rr*1.0)+Vector((0,0,math.sin(t)*rr)))
    bm=bmesh.new(); rows=[]
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized(); u=d.cross(Vector((-c.y,c.x,0))).normalized(); v=d.cross(u); rr=.022*(1-i/len(pts)*.55); rows.append([bm.verts.new(p+u*math.cos(q*pi*2/5)*rr+v*math.sin(q*pi*2/5)*rr) for q in range(5)])
    for a,b in zip(rows,rows[1:]): [bm.faces.new((a[q],a[(q+1)%5],b[(q+1)%5],b[q])) for q in range(5)]
    m.add(bm,WHITE,3,0,0,T(x,y,0),smooth=80,cfun=lambda p,n,H=H:(.55+.45*min(1,p.z/H),.45-.05*p.z/H,.35+.35*min(1,p.z/H),.45*max(0,min(1,(p.z/H-.6)*2))))
m.done(ao=.2)
m=M('bush'); R=random.Random(9)
for i in range(70):
    d=Vector((R.gauss(0,1),R.gauss(0,1),abs(R.gauss(0,.9)))).normalized(); p=Vector((d.x*.34,d.y*.32,d.z*.36+.06)); q=Vector((0,1,0)).rotation_difference(d).to_matrix().to_4x4(); sh=R.uniform(.7,1.15)*(0.6+.5*d.z); m.add(blade(.2,.12,.6,3,.2,.1),(.30*sh,.60*sh,.15*sh),3,0,0,Matrix.Translation(p*R.uniform(.75,1))@q@T(rz=0,ry=R.uniform(0,6)),smooth=70,ao=False)
m.done(ao=.3)
m=M('vine'); R=random.Random(10); bm=lathe([(.012,-1.3),(.02,-.6),(.022,0)],4); m.add(bm,(.24,.36,.12),3,0,0)
for i in range(16): z=-i*.08; m.add(blade(.13,.09,.5,2,.2,-.3),(.26,.52,.14),3,0,0,T(0,0,z,0,0,i*2.4),smooth=60,ao=False,cfun=lambda p,n,z=z:(.30-.1*-z,.60-.18*-z,.17,0))
m.done(ao=.2,ground=False)
m=M('tree_a'); R=random.Random(12)
def limb(m,p,d,L,r,dep,tips,col):
    pts=[p]; q=p.copy(); dd=d.copy()
    for i in range(4): dd=(dd+Vector((R.gauss(0,.16),R.gauss(0,.16),R.gauss(.02,.1)))).normalized(); q=q+dd*L/4; pts.append(q.copy())
    bm=bmesh.new(); rows=[]; n=7 if dep==0 else 5
    for i,x in enumerate(pts): t=(pts[min(i+1,4)]-pts[max(0,i-1)]).normalized(); u=t.orthogonal().normalized(); v=t.cross(u); k=r*(1-i/4*.4)*(1.5 if dep==0 and i==0 else 1); rows.append([bm.verts.new(x+(u*math.cos(a*2*pi/n)+v*math.sin(a*2*pi/n))*k) for a in range(n)])
    for a,b in zip(rows,rows[1:]): [bm.faces.new((a[j],a[(j+1)%n],b[(j+1)%n],b[j])) for j in range(n)]
    m.add(bm,col,1,0,.2 if dep==0 else 0,smooth=80)
    if dep>=2: tips.append(q); return
    for i in range(3 if dep else 4): a=i*2.1+R.uniform(0,1.5); nd=(dd*.55+Vector((math.cos(a),math.sin(a),.35))*.75).normalized(); limb(m,pts[-1]-dd*L*.12*i*.5,nd,L*R.uniform(.55,.75),r*.55,dep+1,tips,col)
tips=[]; limb(m,Vector((0,0,-.05)),Vector((.05,0,1)),1.25,.15,0,tips,BARK)
cen=sum(tips,Vector())/len(tips)
for t in tips:
    for i in range(20):
        d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,.8))).normalized(); p=t+d*R.uniform(.12,.36); o=(p-cen).normalized(); sh=.62+.42*max(-.4,o.z)+R.uniform(-.1,.12); q=Vector((0,1,0)).rotation_difference(d).to_matrix().to_4x4(); m.add(blade(.27,.2,.5,2,.15,.2),(.34*sh,.66*sh,.15*sh),3,0,0,Matrix.Translation(p)@q@T(ry=R.uniform(0,6)),smooth=80,ao=False)
        for k in range(1): pass
# yaprak normalleri kümeden dışarı: yumuşak top görünümü
for i,u in enumerate(m.U):
    if u[0]==3: m.N[i]=((m.V[i]-cen).normalized()*.8+m.N[i]*.2).normalized()
m.done(ao=.35,dist=.5)
m=M('tree_b'); R=random.Random(15); tips=[]; limb(m,Vector((0,0,-.05)),Vector((-.05,0,1)),1.2,.13,0,tips,(.34,.26,.36))
for t in tips:
    for i in range(3): d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized(); m.add(blade(.13,.08,.4,2,.1,.2),(1,.55,.85),3,.55,0,Matrix.Translation(t+d*.07)@Vector((0,1,0)).rotation_difference(d).to_matrix().to_4x4(),ao=False)
m.done(ao=.35,dist=.5)
m=M('crys_a'); R=random.Random(16)
for i in range(6): a=i*1.05+R.uniform(-.2,.2); k=0 if i==0 else R.uniform(.12,.2); h=.62 if i==0 else R.uniform(.24,.42); m.add(crystal(.1 if i==0 else R.uniform(.05,.075),h,6,.35,i),WHITE,4,1,0,T(math.cos(a)*k,math.sin(a)*k,-.03,math.sin(-a)*-.5*(k>0)*-1,math.cos(a)*.5*(k>0),0),ao=False,smooth=8)
m.done(ground=False)

# ───── yaz: başlık JSON + int16 konum, int8 normal, uint8 renk, uint8 uv, uint16 indeks
hd=[]; bl=b''
for nm,s in MODELS.items():
    V=np.array([tuple(v) for v in s.V],np.float32); N=np.array([tuple(v) for v in s.N],np.float32); C=np.array(s.C,np.float32); U=np.array(s.U,np.float32); F=np.array(s.F,np.uint16)
    V=np.stack([V[:,0],V[:,2],-V[:,1]],1); N=np.stack([N[:,0],N[:,2],-N[:,1]],1)
    sc=float(np.abs(V).max())/32700; 
    pos=np.round(V/sc).astype(np.int16); pos=np.hstack([pos,np.zeros((len(pos),1),np.int16)]); nor=np.hstack([np.round(N*127).astype(np.int8),np.zeros((len(N),1),np.int8)]); col=np.clip(np.sqrt(np.clip(C,0,1))*255,0,255).astype(np.uint8); col[:,3]=np.clip(C[:,3]*255,0,255); uv=np.stack([U[:,0]*32,U[:,1]*255],1).astype(np.uint8)
    hd.append([nm,len(V),len(F)*3,round(sc,9)]); b=pos.tobytes()+nor.tobytes()+col.tobytes()+uv.tobytes()+F.tobytes(); b+=b'\0'*((4-len(b)%4)%4); bl+=b
j=json.dumps(hd).encode(); j+=b' '*((4-len(j)%4)%4); raw=struct.pack('<I',len(j))+j+bl
open(OUT,'wb').write(gzip.compress(raw,9)); print('toplam',len(MODELS),'model',sum(len(s.F) for s in MODELS.values()),'üçgen',len(raw),'→',len(gzip.compress(raw,9)))
