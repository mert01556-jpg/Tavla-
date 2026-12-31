from kit2 import *
sc=reset(); q=sys.argv[1]
# one heart drawn by two glossy threads: cyan (left) and pink (right); both turn gold where they meet
HX=lambda t:(16*math.sin(t)**3/16,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16+.13)
def path(n):
    cx,cy,R,ty=.50,.30,.55,-.98; d=math.hypot(cx,cy-ty); a1=math.pi-math.acos(cx/R); base=math.atan2(ty-cy,-cx); al=math.acos(R/d); a2=base+al   # tangent point, lower right
    arc=[(cx+R*math.cos(a),cy+R*math.sin(a)) for a in np.linspace(a1,a2,200)]; L=arc+[(arc[-1][0]*(1-t),arc[-1][1]*(1-t)+ty*t) for t in np.linspace(.01,1,120)]
    L=np.array(L); q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; u=np.linspace(0,q[-1],n+1); return np.stack([np.interp(u,q,L[:,0]),np.interp(u,q,L[:,1])],1)
PP=path(110); PP[0,0]=PP[-1,0]=0
def thread(s,n=110,r=.20):
    V=[];F=[];K=[];k=28; P=[]
    for i in range(n+1): x,y=PP[i]; P.append(Vector((s*x,0,y)))
    for _ in range(3): P=[P[0]]+[(P[i-1]+P[i]*2+P[i+1])/4 for i in range(1,n)]+[P[n]]
    for i in range(n+1):
        c=P[i]; d=(P[min(n,i+1)]-P[max(0,i-1)]).normalized(); u=Vector((0,1,0)); w=d.cross(u).normalized(); u=w.cross(d); rr=r*1
        ss=lambda v:min(1,max(0,v))**2*(3-2*min(1,max(0,v))); g=max(ss((i-(n-42))/28),ss((15-i)/12)); b=np.array((.01,.42,1.0) if s<0 else (1.0,.05,.33)); G_=np.array((1.0,.52,.07)); W_=np.array((.62,.62,.72) if s<0 else (1.0,.30,.22)); col=(b+(W_-b)*g*2) if g<.5 else (W_+(G_-W_)*(g*2-1))
        for j in range(k): a=2*math.pi*j/k; V.append(c+w*rr*math.cos(a)+u*rr*math.sin(a)); K.append(col)
        if i: q0=(i-1)*k; F+=[(q0+j,q0+(j+1)%k,q0+k+(j+1)%k,q0+k+j) for j in range(k)]
    m=M('th%d'%s); a=m.new('VertexColor',layer_name='Col'); m.set(col=a.outputs[0],rough=.16,coat=1,coatr=.03,emit=a.outputs[0],es=.30); o=fastmesh('th',np.array(V),F,m.m,np.array(K)); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
thread(-1); thread(1)
gold=mat('g',(1.0,.60,.13),.14,metal=.3,coat=1,emit=(1,.55,.1),es=.45); jn=mat('jn',(1.0,.52,.07),.16,coat=1,coatr=.03,emit=(1.0,.52,.07),es=.30); sph(.2,jn,(0,0,PP[-1][1])); sph(.2,jn,(0,0,PP[0][1])); heart(.27,.16,gold,(0,-.05,-.17),(90,0,0))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.55,.60,1,1); bg.inputs[1].default_value=.5
def area(l,s,c,e):
    d=bpy.data.lights.new('a','AREA'); d.size=s; d.color=c; d.energy=e; o=link(bpy.data.objects.new('a',d)); o.location=l; o.rotation_euler=(Vector((0,0,0))-Vector(l)).to_track_quat('-Z','Y').to_euler()
area((-1,-4,4),2.4,(1,1,1),210); area((-4,-1,0),1.6,(.3,.8,1),110); area((4,-1,0),1.6,(1,.4,.7),110); area((0,-3,-4),2,(1,.75,.4),40)
c=bpy.data.cameras.new('c'); c.lens=100; o=link(bpy.data.objects.new('c',c)); o.location=(0,-10,.0); o.rotation_euler=(math.radians(90),0,0); sc.camera=o
sc.render.resolution_x=sc.render.resolution_y=1024 if q=='h' else 512; sc.cycles.samples=110 if q=='h' else 24; sc.render.filepath=S+'/art/out/icon.exr'; bpy.ops.render.render(write_still=True); tonpy(sc.render.filepath); print('RENDER icon')
