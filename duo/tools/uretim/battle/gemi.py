import bpy, bmesh, math, struct, json, sys, random
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
# kod: 0 gövde(takım) 1 ahşap 2 üst yapı 3 koyu metal 4 neon(takım) 5 pencere 6 düz renk 7 kaya
C={'hull':(0,(.62,.62,.66)),'hull2':(0,(.36,.36,.42)),'wood':(1,(.62,.36,.2)),'sup':(2,(.78,.8,.9)),'sup2':(2,(.55,.58,.72)),'metal':(3,(.17,.18,.26)),'dark':(3,(.07,.075,.12)),'neon':(4,(1,1,1)),'win':(5,(1,.78,.42)),'red':(6,(.85,.16,.2)),'white':(6,(.95,.93,.9)),'deck':(3,(.13,.15,.24)),'brass':(6,(.85,.58,.25)),'rock':(7,(.24,.22,.3)),'plane':(2,(.86,.9,1.))}
class P:
    def __init__(s): s.f=[] # (verts list, mat)
    def add(s,bm,mat,M=None,bev=0,seg=1):
        if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>.5],offset=bev,segments=seg,affect='EDGES',profile=.7)
        if M: bm.transform(M)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        for f in bm.faces: s.f.append(([v.co.copy() for v in f.verts],mat))
        bm.free()
    def box(s,mat,x,y,z,lx,ly,lz,bev=.012,rot=0,taper=1,seg=2,rake=0):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts:
            if v.co.z>0: v.co.x=v.co.x*taper+rake; v.co.y*=taper
        s.add_scaled(bm,mat,(x,y,z),(lx,ly,lz),bev,rot,seg)
    def add_scaled(s,bm,mat,p,k,bev,rot,seg):
        for v in bm.verts: v.co=Vector((v.co.x*k[0],v.co.y*k[1],v.co.z*k[2]))
        s.add(bm,mat,Matrix.Translation(p)@Matrix.Rotation(rot,4,'Z'),min(bev,min(k)*.45),seg)
    def cyl(s,mat,p,r,h,r2=None,ax='Z',n=14,bev=0,tilt=0,ry=1):
        bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
        if ry!=1:
            for v in bm.verts: v.co.y*=ry
        R={'Z':Matrix(),'X':Matrix.Rotation(math.pi/2,4,'Y'),'Y':Matrix.Rotation(math.pi/2,4,'X')}[ax]
        s.add(bm,mat,Matrix.Translation(p)@Matrix.Rotation(tilt,4,'Y')@R,bev,1)
    def sph(s,mat,p,r,sq=(1,1,1),u=14,v=8,cut=None):
        bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=r)
        if cut is not None: bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,cut*r),plane_no=(0,0,-1),clear_outer=True)
        s.add(bm,mat,Matrix.Translation(p)@Matrix.Diagonal((*sq,1)))
    def tor(s,mat,p,R,r,n=18,m=6,ax='Z',ry=1):
        M=Matrix.Translation(p)@{'Z':Matrix(),'X':Matrix.Rotation(math.pi/2,4,'Y')}[ax]; pt=lambda i,j:M@Vector(((R+r*math.cos(j*2*math.pi/m))*math.cos(i*2*math.pi/n),(R+r*math.cos(j*2*math.pi/m))*math.sin(i*2*math.pi/n)*ry,r*math.sin(j*2*math.pi/m)))
        for i in range(n):
            for j in range(m): s.f.append(([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)],mat))
    def grid(s,mat,rows,close=False):
        for a,b in zip(rows,rows[1:]):
            n=len(a)
            for i in range(n if close else n-1): s.f.append(([a[i],b[i],b[(i+1)%n],a[(i+1)%n]],mat))
def hull(p,L,W,H,bow=.36,stern=.12,sharp=1.7,sheer=.07,flare=.12,deck='wood',rail=.028,sternw=.72,neon=.55):
    n=30; xs=[-L/2+L*(i/n) for i in range(n+1)]
    def w(x):
        t=(x+L/2)/L
        a=1 if t>stern else sternw+(1-sternw)*math.sin(t/stern*math.pi/2)
        b=1 if t<1-bow else max(0.,1-((t-1+bow)/bow)**sharp)
        return W/2*a*b
    top=lambda x:H+sheer*max(0,((x+L/2)/L-.45)/.55)**2+sheer*.25*max(0,1-(x+L/2)/L/.25)**2
    lev=[(-.16,.45),(-.07,.82),(.02,.93),(None,1.0)]
    def ring(k,y=None,off=0): return [Vector((x,sg*(w(x)*k*(1+flare*(0 if y is None else 0))+off),top(x) if y is None else y)) for sg in (1,) for x in xs]
    for sg in (1,-1):
        rows=[]
        for (y,k) in lev: rows.append([Vector((x-(0 if y is None else (.10-y)*.5*max(0,(x/L*2-.55))),sg*w(x)*k,top(x) if y is None else y)) for x in xs])
        rows.append([Vector((x+.012*max(0,x/L*2),sg*(w(x)*1.0+.004),top(x)+rail)) for x in xs])
        rows.append([Vector((x-.004,sg*max(0,w(x)-.026),top(x)+rail)) for x in xs])
        rows.append([Vector((x-.004,sg*max(0,w(x)-.026),top(x)-.004)) for x in xs])
        if sg<0: rows=[r[::-1] for r in rows]
        p.grid('hull2',rows[:3]); p.grid('hull',rows[2:])
        # neon şerit
        a=[];b=[];c=[];d=[]
        for x in xs:
            if x>L/2-.004: x=L/2-.004
            y=.02+(top(x)-.02)*neon; q=.93+.07*neon; o=w(x)*q+.007; a.append(Vector((x+.006,sg*o,y-.013))); b.append(Vector((x+.006,sg*(o+.006),y))); c.append(Vector((x+.006,sg*o,y+.013)))
        r=[a,b,c]
        if sg<0: r=[q[::-1] for q in r]
        p.grid('neon',r)
    # kıç aynalığı
    x=xs[0]; q=[Vector((x,sg*w(x)*k,top(x) if y is None else y)) for sg in (1,) for (y,k) in lev]; q2=[Vector((v.x,-v.y,v.z)) for v in q]
    for i in range(len(q)-1): p.f.append(([q[i],q2[i],q2[i+1],q[i+1]],'hull'))
    p.box('neon',x-.004,0,H*.62,.008,W*sternw*.7,.02,bev=.002,seg=1)
    # güverte
    dk=[[Vector((x,-max(0,w(x)-.024),top(x)-.003)) for x in xs],[Vector((x,0,top(x)+.004)) for x in xs],[Vector((x,max(0,w(x)-.024),top(x)-.003)) for x in xs]]
    p.grid(deck,dk[::-1]); return top,w
def turret(p,x,z,r=.085,a=0,nb=2,bl=.17,y=0,mat='sup',br=.011):
    p.cyl('metal',(x,y,z+.012),r*.95,.03,n=16); p.sph(mat,(x,y,z+.025),r,(1.06,1,.82),16,8,cut=0); p.tor('neon',(x,y,z+.03),r*1.0,.006,16,4)
    s=1 if a==0 else -1
    for i in range(nb):
        o=(i-(nb-1)/2)*r*.62; p.cyl('metal',(x+s*(r*.7+bl/2),y+o,z+.05),br,bl,ax='X',n=8); p.cyl('dark',(x+s*(r*.7+bl),y+o,z+.05),br*1.45,.028,ax='X',n=8)
def stack(p,x,z,r=.05,h=.16,y=0,tilt=-.12):
    p.cyl('sup',(x,y,z+h/2),r,h,r*.88,n=16,tilt=tilt); q=Vector((math.sin(tilt)*h,0,math.cos(tilt)*h)); e=Vector((x,y,z+h/2))+q*.5; p.cyl('dark',e,r*.96,.035,n=16,tilt=tilt); e2=Vector((x,y,z+h/2))+q*.22; p.cyl('neon',e2,r*1.0,.018,n=16,tilt=tilt)
def tower(p,x,z,s=1,wins=True):
    p.box('sup',x,0,z+.045*s,.34*s,.27*s,.09*s,.02*s); p.box('win',x+.004,0,z+.062*s,.342*s,.2*s,.016*s,.002,seg=1); p.box('win',x,0,z+.062*s,.26*s,.274*s,.016*s,.002,seg=1)
    p.box('sup2',x+.02*s,0,z+.105*s,.27*s,.25*s,.03*s,.01*s); p.box('sup',x+.035*s,0,z+.155*s,.2*s,.2*s,.08*s,.02*s,taper=.9); p.box('win',x+.04*s,0,z+.168*s,.2*s,.17*s,.026*s,.004,seg=1); p.box('win',x+.036*s,0,z+.168*s,.15*s,.197*s,.026*s,.004,seg=1); p.box('sup2',x+.03*s,0,z+.203*s,.22*s,.22*s,.016*s,.006)
def mast(p,x,z,h=.24,flag=True,y=0):
    p.cyl('metal',(x,y,z+h/2),.008,h,.005,n=6); p.box('metal',x,y,z+h*.72,.012,.15,.01,.002,seg=1); p.box('metal',x,y,z+h*.55,.012,.09,.01,.002,seg=1); p.sph('win',(x,y,z+h),.014,u=8,v=5)
    if flag:
        for i in range(4):
            a=x-.012-i*.034; b=a-.034; f=lambda q:.014*math.sin((q-x)*38); p.f.append(([Vector((a,y+f(a),z+h*.98)),Vector((b,y+f(b),z+h*.98)),Vector((b,y+f(b),z+h*.98-.075)),Vector((a,y+f(a),z+h*.98-.075))],'neon')); p.f.append((p.f[-1][0][::-1],'neon'))
def radar(p,x,z,s=1,y=0): p.cyl('metal',(x,y,z+.02*s),.012*s,.04*s,n=8); p.box('sup2',x,y,z+.055*s,.018*s,.15*s,.045*s,.006,seg=1); p.box('neon',x+.011*s,y,z+.055*s,.004*s,.12*s,.012*s,.001,seg=1)
def boat(p,x,y,z): p.sph('white',(x,y,z),.034,(1.9,.8,.7),10,6); p.box('red',x,y,z+.02,.09,.03,.008,.003,seg=1)
def ucak():
    p=P(); L=4.72; top,w=hull(p,L,.6,.2,bow=.24,sharp=2.2,sheer=.03,deck='deck',rail=.0)
    pts=[(-2.34,-.3),(-2.34,.3),(-1.2,.3),(-1.0,.37),(.75,.37),(1.0,.27),(2.3,.19),(2.36,.1),(2.36,-.13),(2.25,-.2),(.9,-.31)]
    bm=bmesh.new(); vs=[bm.verts.new((x,y,.0)) for x,y in pts]; f=bm.faces.new(vs); r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)],vec=(0,0,.05)); p.add(bm,'deck',Matrix.Translation((0,0,.215)),.01,1)
    z=.267
    # kenar neonu
    n=len(pts)
    for i in range(n):
        a,b=Vector((*pts[i],0)),Vector((*pts[(i+1)%n],0)); d=(b-a); l=d.length; m=(a+b)/2; p.box('neon',m.x,m.y,.24,l,.012,.012,.002,rot=math.atan2(d.y,d.x),seg=1)
    for i in range(9): p.box('white',-2.05+i*.48,-.045,z,.26,.018,.003,0,seg=1)
    for y in (-.2,.12): p.box('neon',-.05,y,z,3.9,.009,.003,0,seg=1)
    for i in range(4): p.box('white',1.98,-.12+i*.05,z,.2,.02,.003,0,seg=1)
    for x in (-1.75,-1.2): p.box('dark',x,.21,z,.26,.13,.004,0,seg=1); p.box('brass',x,.21,z-.001,.29,.155,.003,0,seg=1)
    # ada
    x=.25; p.box('sup',x,.28,z+.07,.6,.13,.14,.02); p.box('win',x,.28,z+.095,.605,.09,.018,.002,seg=1); p.box('win',x,.28,z+.095,.5,.135,.018,.002,seg=1); p.box('sup',x+.1,.28,z+.18,.3,.12,.09,.018); p.box('win',x+.11,.28,z+.197,.3,.09,.026,.003,seg=1); p.box('win',x+.11,.28,z+.197,.24,.124,.026,.003,seg=1); p.box('sup2',x+.1,.28,z+.232,.33,.15,.014,.005)
    stack(p,x-.17,z+.13,.045,.13,.28); mast(p,x+.08,z+.23,.24,True,.28); radar(p,x+.2,z+.235,1,.28)
    def plane(x,y,a):
        q=P(); q.sph('plane',(0,0,.03),.03,(3,1,.9),10,6); q.box('plane',.0,0,.03,.07,.26,.009,.003,seg=1); q.box('plane',-.075,0,.035,.035,.1,.008,.002,seg=1); q.box('sup2',-.078,0,.055,.03,.008,.04,.002,seg=1); q.sph('win',(.025,0,.05),.016,(1.5,1,.8),8,5); q.box('neon',.0,.1,.036,.05,.03,.003,0,seg=1); q.box('neon',.0,-.1,.036,.05,.03,.003,0,seg=1); M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')
        for f,m in q.f: p.f.append(([M@v for v in f],m))
    for a in ((-2.0,-.16,.5),(-1.62,-.18,.5),(-1.24,-.19,.5),(-.86,-.2,.5),(1.35,-.03,0),(-.55,.2,2.6),(-.25,.0,0)): plane(*a)
    for x,y in ((1.6,.24),(-1.45,.35),(1.55,-.26),(-2.1,-.34)): turret(p,x,.16,.05,0 if x>0 else 1,2,.08,y,br=.007)
    return p,L
def zirhli():
    p=P(); L=3.74; top,w=hull(p,L,.62,.2,bow=.42,sharp=1.8,sheer=.09)
    turret(p,1.12,.215,.115,0,3,.24,br=.013); p.cyl('sup2',(.72,0,.235),.12,.07,n=18); turret(p,.72,.27,.115,0,3,.24,br=.013); turret(p,-1.22,.2,.115,1,3,.24,br=.013)
    p.box('sup2',-.15,0,.225,1.2,.38,.05,.015); tower(p,.27,.25,1.12); stack(p,-.13,.25,.075,.2); stack(p,-.42,.25,.07,.18); p.box('sup',-.72,0,.29,.26,.22,.09,.02); p.box('win',-.72,0,.305,.265,.16,.016,.002,seg=1); p.box('win',-.72,0,.305,.2,.225,.016,.002,seg=1); radar(p,-.72,.335,1); mast(p,.24,.48,.27); mast(p,-.58,.25,.3,False)
    for x in (-.4,-.1,.2): 
        for s in (1,-1): turret(p,x,.215,.04,0,2,.06,s*.235,br=.006)
    for s in (1,-1): boat(p,-.95,s*.17,.24); boat(p,-1.6,s*.12,.23)
    p.cyl('metal',(1.6,0,.27),.03,.03,n=10); return p,L
def muhrip():
    p=P(); L=2.76; top,w=hull(p,L,.52,.17,bow=.46,sharp=1.7,sheer=.08)
    turret(p,.78,.185,.09,0,2,.2); turret(p,-.92,.175,.085,1,2,.17); p.box('sup2',-.08,0,.195,.95,.3,.05,.014); tower(p,.24,.215,.95); stack(p,-.1,.215,.062,.17); stack(p,-.36,.215,.055,.15); radar(p,-.6,.2,1.1); mast(p,.2,.41,.23)
    for s in (1,-1):
        p.cyl('metal',(-.58,s*.13,.2),.022,.26,ax='X',n=8); p.cyl('neon',(-.45,s*.13,.2),.0225,.02,ax='X',n=8); boat(p,-.2,s*.18,.215)
    return p,L
def denizalti():
    p=P(); L=2.74; n=26; m=16; R=.2; rows=[]
    def r(t): return R*(math.sin(min(1,t/.3)*math.pi/2)**.9 if t<.3 else (1 if t<.72 else max(.0,1-((t-.72)/.28)**2.1)**.55))
    zc=.0; ring=lambda t,k=1:[Vector((-L/2+L*t,math.cos(a*2*math.pi/m)*r(t)*k*1.05,zc+math.sin(a*2*math.pi/m)*r(t)*k*.98)) for a in range(m)]
    rows=[ring(i/n) for i in range(n+1)]
    for i in range(n):
        for j in range(m):
            a,b=rows[i],rows[i+1]; q=[a[j],b[j],b[(j+1)%m],a[(j+1)%m]]; z=sum(v.z for v in q)/4; p.f.append((q[::-1],'hull' if z>.03 else 'hull2'))
    # üst güverte + neon
    p.box('metal',.02,0,.19,1.9,.13,.035,.012); p.box('neon',.02,.069,.198,1.85,.007,.012,.001,seg=1); p.box('neon',.02,-.069,.198,1.85,.007,.012,.001,seg=1)
    for s in (1,-1): p.box('neon',.05,s*.196,.06,1.7,.012,.016,.002,seg=1)
    p.box('sup',.22,0,.29,.42,.13,.2,.035,taper=.86); p.box('win',.3,0,.345,.24,.118,.026,.004,seg=1); p.box('sup2',.2,0,.395,.34,.12,.014,.005); p.box('sup2',.3,0,.29,.11,.42,.014,.005,taper=.8); p.cyl('metal',(.18,.02,.47),.011,.16,n=6); p.cyl('metal',(.21,.02,.55),.012,.05,ax='X',n=6); p.sph('neon',(.24,.02,.55),.014,u=8,v=5); p.cyl('metal',(.1,-.02,.45),.007,.12,n=6)
    turret(p,.68,.2,.055,0,1,.14); p.box('hull',-1.1,0,.08,.2,.5,.02,.006,taper=.75); p.box('hull',-1.13,0,.13,.17,.02,.32,.006,taper=.7); p.box('neon',-1.13,0,.285,.11,.024,.012,.001,seg=1)
    for i in range(4): p.box('win',.95-i*.0,0,.0,.0001,.0001,.0001,0,seg=1) if False else None
    for i in range(5): p.cyl('dark',(-.75+i*.16,0,.208),.03,.01,n=10)
    return p,L
def hucum():
    p=P(); L=1.74; top,w=hull(p,L,.44,.13,bow=.56,sharp=1.6,sheer=.08,sternw=.86)
    p.box('sup',.02,0,.19,.42,.27,.1,.03,taper=.86,rake=-.04); p.box('win',.06,0,.21,.37,.2,.035,.006,seg=1,rake=-.02); p.box('win',.0,0,.21,.3,.258,.035,.006,seg=1); p.box('sup2',-.02,0,.247,.34,.24,.016,.006); turret(p,.46,.14,.06,0,2,.12,br=.008); radar(p,-.05,.255,.9); mast(p,-.12,.255,.2)
    for s in (1,-1): p.cyl('metal',(-.35,s*.13,.17),.03,.38,ax='X',n=10,tilt=0); p.cyl('red',(-.15,s*.13,.17),.031,.03,ax='X',n=10); p.box('neon',-.35,s*.13,.202,.3,.012,.006,.001,seg=1)
    p.cyl('dark',(-.72,.07,.13),.03,.05,n=8); p.cyl('dark',(-.72,-.07,.13),.03,.05,n=8); return p,L
# --- ön plandaki batarya: namlular -Y değil +X yönüne; JS döndürür
def kaide():
    p=P(); p.cyl('hull',(0,0,-.35),1.5,.7,1.42,n=40,bev=.05); p.cyl('wood',(0,0,.012),1.36,.03,n=40); p.tor('neon',(0,0,-.03),1.475,.022,44,6); p.tor('metal',(0,0,.02),1.0,.05,40,6); p.tor('neon',(0,0,.04),1.08,.012,40,5); p.tor('sup2',(0,0,.03),1.39,.03,44,6)
    for i in range(20):
        a=i/20*2*math.pi; x,y=math.cos(a)*1.38,math.sin(a)*1.38; p.cyl('metal',(x,y,.13),.014,.22,n=6)
    p.tor('metal',(0,0,.235),1.38,.014,44,5); p.tor('metal',(0,0,.14),1.38,.009,44,5)
    for i in range(10): a=i/10*2*math.pi+.2; p.cyl('brass',(math.cos(a)*1.2,math.sin(a)*1.2,.035),.025,.02,n=8)
    for s in (1,-1):
        for i in range(3): p.cyl('brass',(-1.12+i*.11,s*.62+(i*.05*s),.13),.045,.2,.04,n=10); p.cyl('red',(-1.12+i*.11,s*.62+(i*.05*s),.25),.04,.05,.012,n=10)
    return p,3
def kule():
    p=P(); bm=bmesh.new(); pts=[(-.72,.46),(-.62,.62),(.2,.62),(.62,.36),(.62,-.36),(.2,-.62),(-.62,-.62),(-.72,-.46)]; vs=[bm.verts.new((x,y,0)) for x,y in pts]; f=bm.faces.new(vs); r=bmesh.ops.extrude_face_region(bm,geom=[f]); up=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]; bmesh.ops.translate(bm,verts=up,vec=(0,0,.42))
    for v in up: v.co.x=v.co.x*.86-.04; v.co.y*=.88
    p.add(bm,'sup',Matrix.Translation((0,0,.07)),.05,3)
    p.cyl('metal',(0,0,.05),.7,.08,n=32); p.box('hull',-.12,0,.51,.62,.7,.05,.02); p.box('neon',-.12,0,.538,.5,.04,.012,.003,seg=1); p.box('neon',-.12,.28,.538,.5,.02,.012,.003,seg=1); p.box('neon',-.12,-.28,.538,.5,.02,.012,.003,seg=1)
    for s in (1,-1): p.box('neon',-.2,s*.6,.24,.72,.03,.035,.006,seg=1); p.box('metal',.44,s*.2,.29,.2,.2,.24,.04); p.cyl('sup2',(-.42,s*.3,.57),.09,.1,.08,n=14,bev=.015); p.box('win',-.36,s*.3,.585,.12,.09,.025,.004,seg=1); p.box('brass',.1,s*.605,.35,.1,.03,.05,.008,seg=1)
    p.box('sup2',-.76,0,.3,.14,.5,.2,.03); p.box('win',.5,0,.4,.05,.12,.03,.004,seg=1); return p,2
def namlu():
    p=P()
    for s in (1,-1):
        y=s*.2; p.cyl('sup2',(.72,y,.3),.1,.36,.085,ax='X',n=16); p.cyl('metal',(1.2,y,.3),.066,.9,.056,ax='X',n=16); p.cyl('neon',(.93,y,.3),.088,.035,ax='X',n=16); p.cyl('dark',(1.66,y,.3),.078,.14,ax='X',n=16); p.cyl('neon',(1.55,y,.3),.066,.03,ax='X',n=16); p.cyl('dark',(1.735,y,.3),.045,.01,ax='X',n=12)
    return p,2
def fener():
    p=P(); random.seed(5); h=4.6
    segs=6
    for i in range(segs):
        a=i/segs; b=(i+1)/segs; r=lambda t:.72-.26*t; p.cyl('red' if i%2 else 'white',(0,0,.5+h*(a+b)/2),r(a),h/segs,r(b),n=28)
    for i,(z,a) in enumerate([(1.4,-1.2),(2.5,-1.9),(3.6,-1.4)]): R=.72-.26*(z-.5)/h; p.box('win',math.cos(a)*R,math.sin(a)*R,z,.1,.2,.34,.02,rot=a,seg=1)
    z=.5+h; p.cyl('metal',(0,0,z+.05),.68,.12,n=28,bev=.02); p.tor('metal',(0,0,z+.42),.64,.02,28,5)
    for i in range(14): a=i/14*2*math.pi; p.cyl('metal',(math.cos(a)*.64,math.sin(a)*.64,z+.25),.015,.34,n=5)
    p.cyl('win',(0,0,z+.46),.36,.72,n=16); 
    for i in range(8): a=i/8*2*math.pi; p.cyl('metal',(math.cos(a)*.38,math.sin(a)*.38,z+.46),.022,.74,n=5)
    p.cyl('red',(0,0,z+1.08),.54,.5,.08,n=24); p.sph('brass',(0,0,z+1.38),.08); p.cyl('metal',(0,0,z+1.6),.012,.4,n=5); p.cyl('white',(0,0,.62),1.0,.3,.86,n=30,bev=.04)
    p.box('white',1.35,.35,.95,.9,.8,.7,.03); p.box('red',1.35,.35,1.38,1.02,.92,.16,.05,taper=.55); p.box('win',1.35,-.06,1.0,.26,.03,.28,.01,seg=1); p.box('win',1.81,.35,1.0,.03,.24,.28,.01,seg=1)
    def rock(x,y,z,s):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
        for v in bm.verts:
            n=v.co.normalized(); k=1; 
            for q in range(4): d=Vector((random.Random(q*91+int(x*70)+int(y*31)).uniform(-1,1),random.Random(q*17+int(x*50)).uniform(-1,1),random.Random(q*7+int(y*90)).uniform(-.4,1))).normalized(); k=min(k,(.72+.1*q/3)/max(.05,n.dot(d))) if n.dot(d)>.5 else k
            v.co=n*k
        p.add(bm,'rock',Matrix.Translation((x,y,z))@Matrix.Rotation(x*3,4,'Z')@Matrix.Diagonal((s*1.15,s,s*.8,1)))
    rock(0,0,-.25,1.75)
    for i in range(18): a=i/18*2*math.pi+random.uniform(-.15,.15); d=random.uniform(1.4,2.7); rock(math.cos(a)*d,math.sin(a)*d*.85,-.22,random.uniform(.38,.95)*(1.2-d/5))
    return p,5
def mermi():
    p=P(); p.cyl('brass',(-.1,0,0),.05,.2,ax='X',n=12); p.sph('red',(0,0,0),.05,(2.4,1,1),12,8); p.cyl('neon',(-.05,0,0),.053,.03,ax='X',n=12); return p,1
def torpil():
    p=P(); p.cyl('metal',(0,0,0),.05,.42,ax='X',n=12); p.sph('red',(.21,0,0),.05,(1.4,1,1),12,8); p.sph('neon',(-.23,0,0),.04,(1.2,1,1),10,6); p.box('sup2',-.18,0,0,.08,.17,.01,0,seg=1); p.box('sup2',-.18,0,0,.08,.01,.17,0,seg=1); p.cyl('neon',(.08,0,0),.052,.03,ax='X',n=12); return p,1
def finish(p,ao=True,ang=38):
    # köşe normalleri + AO
    key=lambda v:(round(v.x*2e4),round(v.y*2e4),round(v.z*2e4)); F=[]
    for vs,m in p.f:
        q=[];
        for v in vs:
            if not q or (v-q[-1]).length>1e-6: q.append(v)
        if len(q)>1 and (q[0]-q[-1]).length<1e-6: q.pop()
        if len(q)<3: continue
        n=Vector((0,0,0))
        for i in range(len(q)): a,b=q[i],q[(i+1)%len(q)]; n+=Vector(((a.y-b.y)*(a.z+b.z),(a.z-b.z)*(a.x+b.x),(a.x-b.x)*(a.y+b.y)))
        if n.length<1e-9: continue
        F.append((q,m,n.normalized(),n.length/2))
    ad={}
    for i,(q,m,n,a) in enumerate(F):
        for v in q: ad.setdefault((key(v),m),[]).append(i)
    tris=[];vv=[];tt=[]
    for q,m,n,a in F:
        b=len(vv); vv+=[tuple(x) for x in q]
        for i in range(1,len(q)-1): tt.append((b,b+i,b+i+1))
    bvh=BVHTree.FromPolygons(vv,tt) if ao else None; random.seed(1)
    rays=[]; 
    while len(rays)<40:
        d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); rays.append(d)
    ca=math.cos(math.radians(ang)); V={}; out=[]; idx=[]; aoc={}
    for q,m,n,a in F:
        ids=[]
        for v in q:
            N=Vector((0,0,0))
            for j in ad[(key(v),m)]:
                if F[j][2].dot(n)>ca: N+=F[j][2]*F[j][3]
            N=N.normalized() if N.length>1e-9 else n; k=(key(v),tuple(round(c*24) for c in N),m)
            if k not in V:
                A=1.
                if ao and C[m][0] not in (4,5):
                    o=v+N*.004+n*.002; s=0;c=0
                    for d in rays:
                        e=d if d.dot(N)>0 else -d; e=(e+N*.35).normalized(); c+=1; h=bvh.ray_cast(o,e,.42)
                        if h[0] is None: s+=1
                        else: s+=min(1,h[3]/.42)**.8*.8
                    A=s/c
                    if v.z<.05 and C[m][0]==0: A*=.75
                V[k]=len(out); code,col=C[m]; out.append((v.x,v.z,-v.y,N.x,N.z,-N.y,*[max(0,min(1,c*(.22+.78*A))) if code not in(4,5) else c for c in col],code))
            ids.append(V[k])
        for i in range(1,len(ids)-1): idx.append((ids[0],ids[i],ids[i+1]))
    return out,idx
head={};blob=b''
for nm,fn in [('ucak',ucak),('zirhli',zirhli),('muhrip',muhrip),('denizalti',denizalti),('hucum',hucum),('kaide',kaide),('kule',kule),('namlu',namlu),('fener',fener),('mermi',mermi),('torpil',torpil)]:
    p,L=fn(); v,i=finish(p); mx=max(max(abs(c) for c in x[:3]) for x in v)*1.0001; assert len(v)<65536
    head[nm]={'o':len(blob),'v':len(v),'i':len(i)*3,'s':round(mx,5),'L':L}
    b=b''.join(struct.pack('<3hBB3bbBBBx',*[int(round(c/mx*32767)) for c in x[:3]],x[9],0,*[int(round(c*127)) for c in x[3:6]],0,*[int(round((c**(1/2.2))*255)) for c in x[6:9]]) for x in v)
    b+=b''.join(struct.pack('<3H',*t) for t in i); b+=b'\0'*(-len(b)%4); blob+=b; print(nm,len(v),len(i),L,round(mx,2),flush=True)
j=json.dumps(head,separators=(',',':')).encode(); j+=b' '*(-(len(j)+4)%4); open(sys.argv[-1],'wb').write(struct.pack('<I',len(j))+j+blob); print(len(j)+4+len(blob))
