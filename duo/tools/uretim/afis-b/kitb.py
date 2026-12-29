import sys; sys.dont_write_bytecode=True
S_='/tmp/duo-uretim'; sys.path.insert(0,S_+'/art/src')
from bird import *
OUT=S+'/artB/out'; COR=(1.0,.24,.09); GRN=(.12,1.0,.55); VIO=(.42,.20,1.0)
class grp:
    """everything created inside gets parented to one empty"""
    def __init__(s,loc=(0,0,0),rot=(0,0,0),sc=1): s.a=(loc,rot,sc)
    def __enter__(s): s.b=set(bpy.data.objects); return s
    def __exit__(s,*_):
        e=bpy.data.objects.new('grp',None); link(e)
        for o in list(bpy.data.objects):
            if o not in s.b and o is not e and o.parent is None: o.parent=e
        s.e=T(e,*s.a); return False
def aim(o,a,b,axis='Z'):
    """place object at a, local axis towards b"""
    a,b=Vector(a),Vector(b); o.location=a; o.rotation_euler=(b-a).to_track_quat(axis,'Y' if axis!='Y' else 'Z').to_euler(); return o
def sector(r0,r1,a0,a1,d,mt,n=10,y=0):
    """prism slice in the XZ plane, angles in radians clockwise from the top, thickness d towards -y"""
    v=[];f=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n
        for r,yy in((r0,y),(r1,y),(r1,y-d),(r0,y-d)): v.append((r*math.sin(a),yy,r*math.cos(a)))
    for i in range(n): b=i*4; f+=[(b+k,b+(k+1)%4,b+4+(k+1)%4,b+4+k) for k in range(4)]
    f+=[(0,1,2,3),(n*4+3,n*4+2,n*4+1,n*4)]; o=mesh('sec',v,f,mt,False); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def poly(P,z0,z1,mt,bv=.03,seg=3,angle=35):
    """extruded outline P (list of xy)"""
    n=len(P); v=[(x,y,z0) for x,y in P]+[(x,y,z1) for x,y in P]; f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=mesh('poly',v,f,mt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return bevel(o,bv,seg,angle=angle) if bv else o
def ngon(n,r,rot=0): return [(r*math.cos(rot+2*math.pi*i/n),r*math.sin(rot+2*math.pi*i/n)) for i in range(n)]
def beam(p0,p1,r0,r1,col,st=1.2,a=.5,n=48,name='beam'):
    """soft fake volumetric cone (alpha encoded, survives the transparent film)"""
    p0,p1=Vector(p0),Vector(p1); L=(p1-p0).length; m=M(name); m.n.remove(m.b); at=m.new('VertexColor',layer_name='Col'); sp=m.new('SeparateColor'); m.link(at.outputs[0],sp.inputs[0]); lw=m.new('LayerWeight'); lw.inputs[0].default_value=.5
    iv=m.new('Math',operation='SUBTRACT'); iv.inputs[0].default_value=1; m.link(lw.outputs['Facing'],iv.inputs[1]); pw=m.new('Math',operation='POWER'); m.link(iv.outputs[0],pw.inputs[0]); pw.inputs[1].default_value=1.5
    mu=m.new('Math',operation='MULTIPLY'); m.link(pw.outputs[0],mu.inputs[0]); m.link(sp.outputs[0],mu.inputs[1]); e=m.new('Emission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=st; tr=m.new('BsdfTransparent'); mx=m.new('MixShader'); m.link(mu.outputs[0],mx.inputs[0]); m.link(tr.outputs[0],mx.inputs[1]); m.link(e.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.out.inputs[0])
    V=[];F=[];K=[];q=24
    for k in range(q+1):
        t=k/q; r=r0+(r1-r0)*t; A=a*(1-t)**1.4*.5
        for i in range(n): w=2*math.pi*i/n; V.append((r*math.cos(w),r*math.sin(w),L*t)); K.append((A,A,A))
        if k: b=(k-1)*n; F+=[(b+i,b+(i+1)%n,b+n+(i+1)%n,b+n+i) for i in range(n)]
    o=fastmesh(name,np.array(V),F,m.m,np.array(K)); o.visible_shadow=False; o.visible_diffuse=False; o.visible_glossy=False; return aim(o,p0,p1)
def gradglow(name,st):
    m=M(name); m.n.remove(m.b); at=m.new('VertexColor',layer_name='Col'); e=m.new('Emission'); e.inputs[1].default_value=st; m.link(at.outputs[0],e.inputs[0]); m.link(e.outputs[0],m.out.inputs[0]); return m.m
def strand(f,r,st,n=140,k=8,name='str'):
    """tube along f(t)->(pos,colour,radius factor)"""
    P=[f(i/n) for i in range(n+1)]; V=[];F=[];K=[]
    for i in range(n+1):
        c,col,w=P[i]; c=Vector(c); d=(Vector(P[min(n,i+1)][0])-Vector(P[max(0,i-1)][0])).normalized(); u=Vector((0,1,0)) if abs(d.y)<.9 else Vector((0,0,1)); s=d.cross(u).normalized(); u=s.cross(d)
        for j in range(k): an=2*math.pi*j/k; V.append(c+(u*math.cos(an)+s*math.sin(an))*r*w); K.append(col)
        if i: q0=(i-1)*k; F+=[(q0+j,q0+(j+1)%k,q0+k+(j+1)%k,q0+k+j) for j in range(k)]
    return fastmesh(name,np.array(V),F,gradglow(name+str(id(f)),st),np.array(K))
def mixcol(t,w=.17): 
    g=math.exp(-((t-.5)/w)**2); return (np.array(CY)*(1-t)+np.array(PK)*t)*(1-g)+np.array(GO)*1.12*g
def bez(P,t):
    P=[Vector(p) for p in P]
    while len(P)>1: P=[a.lerp(b,t) for a,b in zip(P,P[1:])]
    return P[0]
def star_pts(r,k=.46,n=5,rot=math.pi/2): return [((r if i%2==0 else r*k)*math.cos(rot+math.pi*i/n),(r if i%2==0 else r*k)*math.sin(rot+math.pi*i/n)) for i in range(2*n)]
def splat(x0,y0,r,mt,seed=0,h=lambda x,y:0,lobes=7,H=.045,depth=.55,sy=.8):
    """glossy paint puddle with lobes and droplets"""
    rng=np.random.default_rng(seed); N=120; ph_=rng.uniform(0,6.28,4); A=np.linspace(0,2*np.pi,N,endpoint=False); R=r*(1+.0*A)
    for i in range(lobes): c=2*np.pi*(i+rng.uniform(-.25,.25))/lobes; d=np.angle(np.exp(1j*(A-c))); R=R+r*depth*rng.uniform(.35,1)*np.exp(-(d/rng.uniform(.12,.2))**2)
    v=[(x0,y0,h(x0,y0)+H)];f=[];K=8
    for k in range(1,K+1):
        q=k/K; z=H*(1-q**5)**.5
        for a,rr in zip(A,R): qq=q; x,y=x0+rr*qq*math.cos(a),y0+rr*qq*math.sin(a)*sy; v.append((x,y,h(x,y)+z-.004))
    f=[(0,1+i,1+(i+1)%N) for i in range(N)]+[(1+k*N+i,1+(k+1)*N+i,1+(k+1)*N+(i+1)%N,1+k*N+(i+1)%N) for k in range(K-1) for i in range(N)]
    o=mesh('splat',v,f,mt)
    for i in range(lobes): a=rng.uniform(0,6.28); d=r*rng.uniform(1.5,2.1); x,y=x0+d*math.cos(a),y0+d*math.sin(a)*sy; sph(r*rng.uniform(.05,.14),mt,(x,y,h(x,y)),(1.2,1,.45),16)
    return o
def paint(name,c,rough=.12,es=0): return mat(name,c,rough,coat=1.0,coatr=.04,emit=c,es=es)
def pencil(p0,p1,r,col,name):
    """tip at p0, body towards p1"""
    L=(Vector(p1)-Vector(p0)).length; b=paint('pc'+name,col,.22); w=mat('pw'+name,lin('#e9b77c'),.6); ld=paint('pl'+name,tuple(c*.55 for c in col),.35); fe=mat('pf',(.86,.62,.30),.22,metal=1); er=mat('pe'+name,lin('#f27a92'),.6,sss=.2)
    with grp() as g:
        lathe([(0,0),(r*.10,.02*r),(r*.30,r*.9)],ld,24); lathe([(r*.30,r*.9),(r*1.03,r*2.9)],w,6); o=poly(ngon(6,r*1.06),r*2.75,L-r*2.4,b,r*.10,3); cyl(r*1.05,r*1.2,fe,(0,0,L-r*2.4),n=36,bv=.01)
        for k in(.35,.75): torus(r*1.06,r*.05,fe,(0,0,L-r*2.4+r*k),n=36,k=8)
        cyl(r*.98,r*1.2,er,(0,0,L-r*1.2),n=36,bv=r*.35)
    return aim(g.e,p0,p1)
def coin(loc,rot,r,mt):
    with grp(loc,rot): cyl(r,r*.22,mt,n=40,bv=r*.05); torus(r*.80,r*.045,mt,(0,0,r*.22),n=40,k=8); heart(r*.42,r*.10,mt,(0,0,r*.22),(0,0,0))
def spot(loc,tgt,col,r=.13,L=4.2,m=None,hot=8,a=.42,wide=.75):
    """stage spotlight with a visible beam"""
    dk=mat('spotb',(.05,.04,.11),.3,metal=.6,coat=.5) if 'spotb' not in bpy.data.materials else bpy.data.materials['spotb']; gl=glow('spg%s'%str(loc),col,hot,.35); d=(Vector(tgt)-Vector(loc)).normalized(); e=[]
    with grp() as g: lathe([(0,-r*1.7),(r*.55,-r*1.65),(r*.75,-r*1.2),(r*.80,-r*.2),(r*1.12,.0),(r*1.12,r*.35),(r*.98,r*.35),(r*.98,.0)],dk,32); cyl(r*.95,.01,gl,(0,0,r*.05),n=32,bv=0); torus(r*1.12,r*.07,gl,(0,0,r*.34),n=36,k=8)
    aim(g.e,loc,tgt); beam(Vector(loc)+d*r*.3,Vector(loc)+d*L,r*.95,wide,col,1.6,a); return g.e
# ---------- camera for the 960x320 banners: x = where the subject sits (0..1), span = visible width in metres
BAN=dict(def_=dict(span=12.4,tz=1.15,x=.655,elev=17,az=0,f=70,tx=0,ty=0),race=dict(span=11.2,tz=1.18,x=.665,elev=17,az=-4),maze=dict(span=9.6,tz=.72,x=.66,elev=20,az=-5),telepathy=dict(span=11.8,tz=1.52,x=.66,elev=15,az=-7),
  secrets=dict(span=11.8,tz=1.56,x=.665,elev=18,az=-6),stars=dict(span=12.2,tz=1.88,x=.655,elev=13,az=-6),worlds=dict(span=11.4,tz=1.22,x=.67,elev=14,az=-5),island=dict(span=11.6,tz=1.62,x=.665,elev=11,az=-8))
def render(name,q):
    sc=bpy.context.scene; import time
    if q[0]=='b':
        o=BAN['def_']|BAN.get(name,{}); c=sc.camera.data; c.lens=o['f']; D=o['span']*o['f']/36; e=math.radians(o['elev']); a=math.radians(-90+o['az']); t=Vector((o['tx'],o['ty'],o['tz'])); sc.camera.location=t+Vector((D*math.cos(e)*math.cos(a),D*math.cos(e)*math.sin(a),D*math.sin(e))); sc.camera.rotation_euler=(t-sc.camera.location).to_track_quat('-Z','Y').to_euler(); c.shift_x=-(o['x']-.5)
        w,h_,sp={'bl':(720,240,16),'bh':(1152,384,24)}[q]
    else: w,sp={'l':(512,20),'m':(720,40),'h':(900,48)}[q]; h_=w
    sc.render.resolution_x=w; sc.render.resolution_y=h_; sc.cycles.samples=sp; sc.render.filepath=f'{OUT}/{name}_{q}.exr'; t=time.time(); bpy.ops.render.render(write_still=True); tonpy(sc.render.filepath); print('RENDER',name,q,round(time.time()-t,1),'s',flush=True)
