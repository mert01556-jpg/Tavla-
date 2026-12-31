from person import *
from mathutils.bvhtree import BVHTree
from mathutils import noise as mn
V3=lambda *a:np.array(a,float)
def bvh(I,cloth=True,hair=False):
    k=f'bvh{cloth}{hair}'
    if k in I: return I[k]
    P=I['P'][:13380]; F=I['bodyF'].tolist(); V=P.tolist()
    if cloth and 'clothV' in I: n=len(V); V=V+I['clothV'].tolist(); F=F+(I['clothF']+n).tolist()
    if hair and 'hairV' in I: n=len(V); V=V+I['hairV'].tolist(); F=F+(I['hair_F']+n).tolist()
    I[k]=BVHTree.FromPolygons([Vector(v) for v in V],[f if f[2]!=f[3] else f[:3] for f in F]); return I[k]
def headm(I):
    if 'hm' in I: return I['hm']
    P=I['P'][:13380]; m=(WHEAD[:13380]>.85); Q=P[m]; top=Q[:,1].max(); ec=I['ec']
    def ring(y):
        q=Q[(np.abs(Q[:,1]-y)<.09)&(Q[:,1]>ec[1]-.5)]; 
        if len(q)<6: q=Q[Q[:,1]>top-.25]
        # kulak hariç
        a=np.percentile(np.abs(q[:,0]),97); z0,z1=q[:,2].min(),q[:,2].max(); return a,(z1-z0)/2,(z0+z1)/2
    I['hm']=dict(top=top,ring=ring,ec=ec); return I['hm']
def grid(name,G,mat,closed=True,sub=1,solid=0,cap=False):
    """G: (m,n,3) halka ızgarası"""
    m,n=G.shape[:2]; V=G.reshape(-1,3); F=[]
    for i in range(m-1):
        for j in range(n if closed else n-1): k=(j+1)%n; F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    F=np.array(F)
    if cap: V=np.concatenate([V,G[-1].mean(0)[None]]); c=len(V)-1; F=np.concatenate([F,np.array([((m-1)*n+j,(m-1)*n+(j+1)%n,c,c) for j in range(n)])]); FS=np.array([4]*(len(F)-n)+[3]*n)
    else: FS=np.full(len(F),4)
    o=mk(name,V,F,mat=mat,sub=0,FS=FS)
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if solid: s=o.modifiers.new('so','SOLIDIFY'); s.thickness=solid; s.offset=1
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def rx(V,a,c):
    d=V-c; ca,sa=math.cos(a),math.sin(a); return np.stack([d[...,0],d[...,1]*ca-d[...,2]*sa,d[...,1]*sa+d[...,2]*ca],-1)+c
def rzz(V,a,c):
    d=V-c; ca,sa=math.cos(a),math.sin(a); return np.stack([d[...,0]*ca-d[...,1]*sa,d[...,0]*sa+d[...,1]*ca,d[...,2]],-1)+c
def cap_rings(I,yb,prof,n=96,fit=.07,ang=None,top=.13):
    """prof: [(dy, yarıçap çarpanı, dz)], yb: siperlik yüksekliği (göz merkezine göre)"""
    h=headm(I); y0=h['ec'][1]+yb; a,b,zc=h['ring'](y0); a+=fit;b+=fit; mx=max(q[0] for q in prof); need=h['top']-y0+top
    if mx>.3 and need>mx: prof=[(dy*(need/mx) if dy>.12 else dy,k,dz) for dy,k,dz in prof]
    t=np.linspace(0,2*np.pi,n,endpoint=False); G=[]
    for i,(dy,k,dz) in enumerate(prof):
        r=np.stack([a*k*np.sin(t),np.full(n,y0+dy),zc+dz+b*k*np.cos(t)],1)
        if ang is not None: r=ang(i,t,r,(a*k,b*k,zc+dz))
        G.append(r)
    return np.array(G),(a,b,zc,y0,t)
def fabric(name,col,rough=.85,bump=.25,scale=90,sheen=.4,weave=True,pat=None):
    m=N(name); c=lin(col); tc=m.new('TexCoord').outputs['Object']; ns=m.new('TexNoise'); ns.inputs['Scale'].default_value=2.2; m.L(tc,ns.inputs[0]); cc=m.mix(tuple(x*.82 for x in c),tuple(min(1,x*1.12) for x in c),ns.outputs[0])
    if pat: cc=pat(m,tc,cc)
    m.inp('Base Color',cc); m.inp('Roughness',rough); m.inp('Sheen Weight',sheen); w=m.new('TexNoise'); w.inputs['Scale'].default_value=scale; m.L(tc,w.inputs[0]); b=m.new('Bump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.02; m.L(w.outputs[0],b.inputs['Height']); m.L(b.outputs[0],m.b.inputs['Normal']); return m.m
def spots(c2,scale=6,th=.32):
    def f(m,tc,c):
        v=m.new('TexVoronoi'); v.inputs['Scale'].default_value=scale; m.L(tc,v.inputs[0]); k=m.math('LESS_THAN',v.outputs['Distance'],th); return m.mix(c,lin(c2),k)
    return f
def stripes(c2,scale=8,axis=2):
    def f(m,tc,c):
        s=m.new('SeparateXYZ'); m.L(tc,s.inputs[0]); k=m.math('GREATER_THAN',m.math('SINE',m.math('MULTIPLY',s.outputs[axis],scale*6.283)),.3); return m.mix(c,lin(c2),k)
    return f
def floral(cols,scale=4):
    def f(m,tc,c):
        for i,q in enumerate(cols):
            v=m.new('TexVoronoi',feature='F1'); v.inputs['Scale'].default_value=scale*(1+.45*i); mp=m.new('Mapping'); mp.inputs['Location'].default_value=(i*3.1,i*1.7,i); ns=m.new('TexNoise'); ns.inputs['Scale'].default_value=9; m.L(tc,ns.inputs[0]); vm=m.new('VectorMath',operation='SCALE'); m.L(ns.outputs[1],vm.inputs[0]); vm.inputs['Scale'].default_value=.10; va=m.new('VectorMath',operation='ADD'); m.L(tc,va.inputs[0]); m.L(vm.outputs[0],va.inputs[1]); m.L(va.outputs[0],mp.inputs[0]); m.L(mp.outputs[0],v.inputs[0]); c=m.mix(c,lin(q),m.math('LESS_THAN',v.outputs['Distance'],.36-.05*i))
        return c
    return f
# ------------------------------------------------ kıl (sakal, bıyık, kısa saç)
def strands(I,mask,n,length,col,rad=.010,dirf=None,seg=5,curl=0,seed=1,lenf=None,col2=None,th=.12,lift=.0):
    rng=np.random.default_rng(seed); P=I['P'][:13380]; F=I['bodyF']; w=mask[:13380][F].mean(1); T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); w=np.concatenate([w,w]); a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; nr=np.cross(b-a,c-a); ar=np.linalg.norm(nr,axis=1); nr/=np.maximum(ar,1e-9)[:,None]; pr=ar*np.where(w>th,w,0); pr/=pr.sum()
    k=rng.choice(len(T),n,p=pr); u=rng.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; o=a[k]+(b[k]-a[k])*u[:,:1]+(c[k]-a[k])*u[:,1:]; nn=nr[k]; 
    mw=mask[:13380][T[k]].mean(1); L=length*(.55+.6*rng.random(n))*(.35+.65*np.clip(mw,0,1)); 
    if lenf is not None: L=L*lenf(o)
    d=dirf(o,nn) if dirf else nn*.35+np.array([0,-1,.05]); d=d/np.linalg.norm(d,axis=1)[:,None]; d=d+rng.normal(0,.13,(n,3)); pts=[o-nn*.01]; cur=o+nn*lift; v=nn*.55+d*.6
    ph=rng.random(n)*6.28
    for s in range(1,seg):
        v=v*.55+d*.55; v/=np.linalg.norm(v,axis=1)[:,None]; q=cur+v*(L/(seg-1))[:,None]; 
        if curl: q=q+np.stack([np.sin(ph+s*1.9),np.cos(ph+s*1.7)*.4,np.cos(ph+s*1.9)],1)*curl*(s/(seg-1))
        pts.append(q); cur=q
    PT=S2B(np.stack(pts,1).reshape(-1,3)); hc=bpy.data.hair_curves.new('kil'); hc.add_curves([seg]*n); hc.position_data.foreach_set('vector',PT.astype(np.float32).ravel()); r=np.tile(np.linspace(1,.25,seg)*rad,n).astype(np.float32)
    at=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); at.data.foreach_set('value',r)
    m=N('kil'); c1=lin(col); c2=lin(col2 or col); hi=m.new('HairInfo'); m.inp('Base Color',m.mix(tuple(x*.75 for x in c1),tuple(min(1,x*1.25) for x in c2),hi.outputs['Random'])); m.inp('Roughness',.5); hc.materials.append(m.m); ob=bpy.data.objects.new('kil',hc); bpy.context.scene.collection.objects.link(ob); return ob
def beard(I,col='#3a2820',length=.22,n=9000,col2=None,mous=True,chin=0,full=1,rad=.011):
    K=I['K']; my=I['my']; mask=K['beard'].copy(); x=np.abs(I['P'][:,0])
    if chin: mask*=np.exp(-(x/chin)**4)*smooth(I['P'][:,2],I['mz']-.75,I['mz']-.5)
    def df(o,nn): return nn*.45+np.stack([-o[:,0]*.25,-np.ones(len(o)),np.full(len(o),.12)],1)
    strands(I,mask,n,length,col,rad,df,col2=col2,lenf=lambda o:.35+.85*smooth(-(o[:,1]-(my+.15)),0,.55))
    if mous: mustache(I,col,length=min(.24,.12+length*.4),col2=col2)
def mustache(I,col='#3a2820',length=.26,n=3200,col2=None,style='duz',rad=.012,thick=1):
    K=I['K']
    def df(o,nn):
        s=np.sign(o[:,0]); t=np.abs(o[:,0]); up=(-.55 if style!='kivrik' else -.05); return nn*.35*thick+np.stack([s*(.6+.6*np.minimum(t/.3,1)),np.full(len(o),up),np.full(len(o),.05)],1)
    strands(I,K['mous'],n,length,col,rad,df,col2=col2,lift=.01*thick)
    if style=='kivrik':
        m=flat('biyik',col,.45); 
        for s in(1,-1):
            c=np.array([s*.36,I['my']+.10,I['mz']+.10]); pts=[]
            for t in np.linspace(0,1,14): a=t*4.4; pts.append(c+np.array([s*(.20*t+.10*math.sin(a)*(t)),.02+.17*t-.09*(1-math.cos(a))*t*0+.10*(1-math.cos(a))*t*.7,-.16*t]))
            tube(I,pts,[.045*(1-.75*t) for t in np.linspace(0,1,14)],m)
def scalpmask(I,hair='short02',d=.11):
    P=I['P']; from scipy.spatial import cKDTree; H=mh.proxy(f'proxies/hair_{hair}.pack',P)['V']; q,_=cKDTree(H).query(P); y=I['ec'][1]; m=(1-smooth(q,d*.4,d*1.6))*(WHEAD>.5); m[13380:]=0
    f=(P[:,2]>I['ec'][2]-.55)&(P[:,1]<y+.50); m[f]=0; m[P[:,1]<I['my']]=0; return m
def buzz(I,col='#2c1f1a',length=.06,n=30000,sides=False,rad=.009,col2=None,curl=0,hair='short02'):
    m=I['K']['scalp'].copy(); P=I['P']
    if sides: m=m*smooth(-(P[:,1]-(I['ec'][1]+.42)),-.12,.12)
    o=headm(I); 
    def df(p,nn): return nn*1.0+np.stack([p[:,0]*.1,-.45*np.ones(len(p)),-.35*np.ones(len(p))],1)
    strands(I,m,n,length,col,rad,df,col2=col2,curl=curl)
    b=I['K']
def tube(I,pts,r,mat,cyc=False,res=6,yup=True):
    pts=np.array(pts,float); cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=5; cu.resolution_u=res; cu.use_fill_caps=True; s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=4; s.use_endpoint_u=not cyc; s.use_cyclic_u=cyc; q=S2B(pts) if yup else pts
    for i,p in enumerate(q): s.points[i].co=(*p,1); s.points[i].radius=r if np.isscalar(r) else r[i]
    s.use_smooth=True; cu.materials.append(mat); o=bpy.data.objects.new('t',cu); bpy.context.scene.collection.objects.link(o); return o
def ball(I,c,r,mat,sc=(1,1,1),seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=r); o=bpy.context.object; o.data.shade_smooth(); o.data.materials.append(mat); o.location=S2B(np.array([c]))[0]; o.scale=(sc[0],sc[2],sc[1]); return o
GOLD=lambda:flat('altin','#e0a53a',.25,metal=1.0)
def surf(I,x,y,cloth=True,z0=6,lift=.0):
    h=bvh(I,cloth).ray_cast(Vector((x,y,z0)),Vector((0,0,-1))); 
    if h[0] is None: return np.array([x,y,I['mz']-1.2]),np.array([0,0,1.])
    n=np.array(h[1]); n=n if n[2]>0 else -n; return np.array(h[0])+n*lift,n
# ------------------------------------------------ gözlük
def glasses(I,col='#2a2024',shape='yuvarlak',r=1.0,th=.020,metal=0,lens=.10,tintc=None,chain=None,low=0):
    m=flat('cerceve',col,.3,metal=metal,coat=.5); C=I['eyeC']; zf=max(c[2]+R[2] for c,R in C)+.13; cs=[]
    for c,R in C:
        a=R[0]*1.72*r; b=a*(.98 if shape=='yuvarlak' else .74); e=2.0 if shape=='yuvarlak' else 3.2; ct=np.array([c[0]*1.03,c[1]-.015-low,zf]); cs.append((ct,a,b)); P=[]
        for t in np.linspace(0,2*np.pi,40,endpoint=False): cx,sx=math.cos(t),math.sin(t); P.append(ct+np.array([a*np.sign(cx)*abs(cx)**(2/e),b*np.sign(sx)*abs(sx)**(2/e),-.10*(cx*np.sign(c[0]))**2*(cx*np.sign(c[0])>0)]))
        tube(I,P,th,m,cyc=True)
        g=N('cam'); tr=g.new('BsdfTransparent'); tr.inputs[0].default_value=(*(lin(tintc) if tintc else (1,1,1)),1); gl=g.new('BsdfGlossy'); gl.inputs['Roughness'].default_value=.03; mx=g.new('MixShader'); mx.inputs[0].default_value=lens; g.L(tr.outputs[0],mx.inputs[1]); g.L(gl.outputs[0],mx.inputs[2]); g.L(mx.outputs[0],g.o.inputs[0])
        pp=np.array(P); V=np.concatenate([pp,[ct+np.array([0,0,.03])]]); mk('cam',V,np.array([(j,(j+1)%40,40,40) for j in range(40)]),mat=g.m,FS=np.full(40,3))
    (a,ra,_),(b,rb,_)=cs; tube(I,[a+[-ra,.03,0],a+[-ra-.05,.07,.02],b+[rb+.05,.07,.02],b+[rb,.03,0]],th,m)
    P=I['P'][:13380]; 
    for (c,rr,_),s in zip(cs,(1,-1)):
        el=mh.target(f"ears/{'l' if s>0 else 'r'}-ear-wing-incr")[0]; e=P[el]; ep=e[e[:,1]>np.percentile(e[:,1],80)].mean(0); tube(I,[c+[s*rr,.04,-.08],c+[s*(rr+.06),.05,-.2],np.array([ep[0]+s*.0,c[1]+.05,(c[2]+ep[2])/2]),ep+[-s*.02,.02,.1],ep+[-s*.03,-.12,-.15]],th*.9,m)
    if chain:
        mm=flat('zincir',chain,.25,metal=1)
        for (c,rr,_),s in zip(cs,(1,-1)): tube(I,[c+[s*(rr+.05),0,-.12],c+[s*(rr+.22),-.7,-.35],c+[s*(rr+.10),-1.25,-.6],c+[s*(rr-.1),-1.7,-1.0]],.012,mm)
# ------------------------------------------------ takı
def earpt(I,s): 
    i,d=mh.target(f"ears/{'l' if s>0 else 'r'}-ear-lobe-incr"); q=I['P'][i]; w=np.linalg.norm(d,axis=1); return (q*w[:,None]).sum(0)/w.sum()
def earring(I,kind='halka',col='#e0a53a',r=.16,metal=1):
    m=flat('kupe',col,.22 if metal else .15,metal=metal,coat=.6)
    for s in(1,-1):
        e=earpt(I,s)+np.array([s*.05,-.04,.03])
        if kind=='halka': tube(I,[e+np.array([.25*r*math.sin(a)*s*0,-r+r*math.cos(a),r*math.sin(a)]) for a in np.linspace(0,2*np.pi,20,endpoint=False)],.018,m,cyc=True)
        elif kind=='inci': ball(I,e+[0,-.02,0],r*.4,m)
        else:
            ball(I,e,.03,GOLD()); ball(I,e+[0,-r*.75,0],r*.36,m,(.75,1.15,.5))
def neckpath(I,y0,drop,n=60,lift=.04,cloth=True,lim=9):
    P=I['P']; nk=J(P,'neck01____head'); b=bvh(I,cloth); out=[]
    for a in np.linspace(0,2*np.pi,n,endpoint=False):
        y=nk[1]+y0-drop*(.5+.5*math.cos(a))**1.6; d=Vector((math.sin(a),0,math.cos(a))); o=Vector((0,y,nk[2]))+d*5; h=b.ray_cast(o,-d); p=np.array(h[0]) if h[0] else np.array([0,y,nk[2]])+np.array(d)*.7; rr=np.linalg.norm((p-np.array([0,y,nk[2]]))[[0,2]]); p=p if rr<lim else np.array([0,y,nk[2]])+np.array(d)*lim; out.append(p+np.array(d)*lift)
    return np.array(out)
def pearls(I,col='#f3e6dc',r=.062,y0=.0,drop=.55,metal=0,n=46,rows=1,cloth=True):
    m=flat('inci',col,.12,coat=1.0,metal=metal,sss=.1 if not metal else 0)
    for k in range(rows):
        Q=neckpath(I,y0-k*.10,drop+k*.22,240,r*.8,cloth,.86+.10*k); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; t=np.arange(0,L[-1],r*1.95); q=np.stack([np.interp(t,L,Q[:,i]) for i in range(3)],1)
        for p in q:
            if p[2]>I['P'][:,2].min()+.4: ball(I,p,r,m,seg=16)
def necklace(I,col='#e0a53a',y0=0,drop=.8,pend='#4fb0c8',size=.12,cloth=False):
    Q=neckpath(I,y0,drop,60,.02,cloth); m=flat('kolye',col,.22,metal=1); tube(I,Q,.014,m,cyc=True); p=Q[0]+[0,-size*.8,.03]; ball(I,p,size*1.15,m,(.8,1,.25)); 
    if pend: ball(I,p+[0,0,.03],size*.8,flat('tas',pend,.08,coat=1),(.8,1,.3))
def scarf(I,col='#b0413e',r=.24,y0=.12,drop=.25,pat=None,tail=0,folds=7,rough=.8,sheen=.4,squash=1.35,lim=.92):
    Q=neckpath(I,y0,drop,72,0,True,lim); c=Q.mean(0); m=fabric('fular',col,rough,.2,60,sheen,pat=pat); n=28; G=[]
    for i in range(72):
        t=(Q[(i+1)%72]-Q[i-1]); t/=np.linalg.norm(t); out=Q[i]-c; out[1]=0; out/=np.linalg.norm(out); up=np.cross(out,t); up/=np.linalg.norm(up); up=up if up[1]>0 else -up; row=[]
        for j in range(n):
            a=2*np.pi*j/n; f=1+.13*math.sin(folds*a+i*.09*2)+.06*math.sin((folds+4)*a-i*.17); row.append(Q[i]+out*(r*.72*f*math.cos(a)+r*.45)+up*r*squash*f*math.sin(a))
        G.append(row)
    G=np.array(G); G=np.concatenate([G,G[:1]]); grid('fular',G,m,True,1)
    if tail:
        for s,l in((-.18,tail),(.16,tail*.82)):
            pts=[]
            for k in np.linspace(0,1,12): x=s*(1+.8*k); y=Q[0][1]-.05-l*k; p,_=surf(I,x,y,True,6,.05); pts.append(p+[0,0,.10*(1-k)])
            w=np.linspace(-1,1,17); G=np.array([[p+np.array([u*.22*(1+.5*k),0,.035*math.cos(u*9+k*4)]) for u in w] for k,p in zip(np.linspace(0,1,12),pts)]); grid('fuc',G,m,False,1,.03)
def bow(I,col='#1c1a22',size=.30,y=None):
    nk=J(I['P'],'neck01____head'); y=nk[1]-.02 if y is None else nk[1]+y; p,_=surf(I,0,y,True,6,.05); m=fabric('papyon',col,.5,.1,50,.3)
    for s in(1,-1):
        G=[]
        for u in np.linspace(0,1,10):
            h=size*(.22+.38*math.sin(min(1,u*1.15)*1.57)); G.append([p+np.array([s*u*size*1.15,h*math.sin(a),.075*(1-.3*u)*math.cos(a)*(1+.3*math.sin(a*3))+.02]) for a in np.linspace(0,2*np.pi,20,endpoint=False)])
        grid('papyon',np.array(G),m,True,1,cap=True)
    ball(I,p+[0,0,.05],size*.24,m,(.8,1.05,.6))
def tie(I,col='#8c2f39',pat=None,y=.0,l=2.6):
    nk=J(I['P'],'neck01____head'); m=fabric('kravat',col,.55,.12,70,.35,pat=pat); G=[]
    ks=np.linspace(0,1,22)
    for k in ks:
        yy=nk[1]-.08+y-l*k; p,_=surf(I,0,yy,True,6,.05); w=.15 if k<.05 else .105+.19*k; 
        if k<.07: w=.17-.6*k
        G.append([p+np.array([w*math.cos(a),0,.055*max(0,math.sin(a))+(.05 if k<.07 else .0)]) for a in np.linspace(0,np.pi,11)])
    grid('kravat',np.array(G),m,False,1,.02)
def strip(I,pts,w,mat,lift=.03,cloth=True,n=40,thick=.03):
    pts=np.array(pts,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; t=np.linspace(0,L[-1],n); q=np.stack([np.interp(t,L,pts[:,i]) for i in range(2)],1); d=np.gradient(q,axis=0); d/=np.linalg.norm(d,axis=1)[:,None]; nr=np.stack([-d[:,1],d[:,0]],1); G=[]
    for a,b in zip(q,nr): G.append([surf(I,*(a+b*u*w/2),cloth,6,lift)[0] for u in np.linspace(-1,1,5)])
    G=np.array(G); G[:,:,2]=(G[:,:,2]+np.roll(G[:,:,2],1,0)+np.roll(G[:,:,2],-1,0))/3 if n>6 else G[:,:,2]; G[0,:,2]=G[1,:,2]; G[-1,:,2]=G[-2,:,2]; return grid('serit',G,mat,False,1,thick)
def apron(I,col='#efe6d6',strap='#efe6d6',top=-.95,w=1.05,pat=None,pocket=False):
    nk=J(I['P'],'neck01____head'); m=fabric('onluk',col,.85,.25,80,.3,pat=pat); G=[]
    for y in np.linspace(nk[1]+top,nk[1]+top-2.6,26):
        k=(nk[1]+top-y); ww=w*(1+.25*smooth(np.array(k),.6,1.8)); G.append([surf(I,x*ww,y,True,6,.07)[0] for x in np.linspace(-1,1,31)])
    G=np.array(G)
    for _ in range(4): G[1:-1,1:-1,2]=np.maximum(G[1:-1,1:-1,2],(G[:-2,1:-1,2]+G[2:,1:-1,2]+G[1:-1,:-2,2]+G[1:-1,2:,2])/4)
    grid('onluk',G,m,False,1,.035); ms=fabric('aski',strap,.85,.2,80,.3)
    for s in(1,-1): strip(I,[(s*w*.92,nk[1]+top-.02),(s*.78,nk[1]-.35),(s*.62,nk[1]+.06)],.16,ms,.06)
def button(I,x,y,r=.05,col='#e0a53a',metal=1): p,n=surf(I,x,y,True,6,.02); ball(I,p,r,flat('dgm',col,.3,metal=metal),(1,1,.45),16)
def badge(I,x=.95,y=-1.1,col='#e8b84a',kind='yildiz',s=.17):
    nk=J(I['P'],'neck01____head'); p,_=surf(I,x,nk[1]+y,True,6,.05); star(I,p,s,flat('rozet',col,.25,metal=1),6 if kind=='yildiz' else 40)
def star(I,p,s,m,n=6,th=.03):
    V=[];k=n*2
    for i in range(k): a=math.pi*i/n; r=s*(1 if i%2==0 or n>8 else .6); V.append(p+[r*math.sin(a),r*math.cos(a),0])
    V.append(p+[0,0,th*2]); mk('yld',np.array(V),np.array([(i,(i+1)%k,k,k) for i in range(k)]),mat=m,FS=np.full(k,3),solid=0)
def epaulette(I,col='#1d2440',bar='#e0a53a',n=3):
    nk=J(I['P'],'neck01____head'); 
    for s in(1,-1):
        m=fabric('apolet',col,.7); g=flat('sirma',bar,.35,metal=.9); b=bvh(I); G=[]; B=[]
        for k in np.linspace(0,1,10):
            x=s*(1.22+.80*k); row=[]
            for u in np.linspace(-1,1,5):
                h=b.ray_cast(Vector((x,nk[1]+.75,nk[2]+.05+u*.24)),Vector((0,-1,0))); row.append(np.array(h[0])+[0,.06,0] if h[0] else np.array([x,nk[1]-.3,nk[2]+u*.24]))
            G.append(row)
        grid('apolet',np.array(G),m,False,1,.05)
        for k in range(n): r=np.array(G[4+k*1])+[0,.07,0]; tube(I,r,.03,g)
def steth(I,col='#23303c'):
    nk=J(I['P'],'neck01____head'); m=flat('steto',col,.35,coat=.4); g=flat('celik','#c9d2da',.2,metal=1); q=neckpath(I,.02,.55,60,.12,True,.98); 
    nx,ny=nk[0],nk[1]; W=lambda x,y:surf(I,x,y,True,6,.10)[0]
    A=list(q[9:24][::-1])+[W(.58,ny-.55),W(.46,ny-.95),W(.28,ny-1.3)]; B=list(q[36:51])+[W(-.58,ny-.55),W(-.46,ny-.95),W(-.28,ny-1.3)]; e=W(0,ny-1.62); tube(I,A+[e],.045,m); tube(I,B+[e],.045,m); p=[e]
    for k in np.linspace(0,1,9)[1:]: a,_=surf(I,-.35*math.sin(k*2.2),e[1]-1.1*k,True,6,.09); p.append(a)
    tube(I,p,.045,m); ball(I,p[-1]+[0,-.05,.03],.17,g,(1,1,.35)); ball(I,A[0],.05,g)
def tape(I,col='#f2c230'):
    m=N('mezura'); u=m.new('TexCoord'); q=neckpath(I,.02,.15,60,.10); tcol=flat('mez',col,.5); nk=J(I['P'],'neck01____head'); G=[]
    A=q[15:46]; L=[surf(I,.62+.05*math.sin(k*5),nk[1]-.45-2.2*k,True,6,.07)[0] for k in np.linspace(0,1,16)][::-1]; Rr=[surf(I,-.62-.05*math.sin(k*4),nk[1]-.45-2.4*k,True,6,.07)[0] for k in np.linspace(0,1,16)]
    pts=np.array(L+list(q[8:15])[::1]+list(A)+list(q[46:53])+Rr); T=np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; c=q.mean(0)
    for p,t in zip(pts,T):
        o=p-np.array([0,p[1],nk[2]]); o[1]=.0; o/=np.linalg.norm(o); w=np.cross(o,t); w/=np.linalg.norm(w); G.append([p+w*.11*u_ for u_ in(-1,-.3,.3,1)])
    grid('mezura',np.array(G),tcol,False,1,.02); bl=flat('cizgi','#2a2020',.6)
    for i in range(0,len(pts),2): tube(I,[G[i][0]+[0,0,.03],G[i][1]+[0,0,.03]],.012,bl)
# ------------------------------------------------ başlıklar
def pressed(yb,fit=.03):
    """şapka altında kalan saçı kafaya bastırır"""
    def f(V,I):
        h=headm(I); y0=I['ec'][1]+yb; a,b,zc=h['ring'](y0); a+=fit; b+=fit; V=V.copy(); m=V[:,1]>y0-.05; q=V[m]; top=h['top']; k=np.sqrt(np.clip(1-((q[:,1]-y0).clip(0)/(top-y0+.06))**2,0,1)); r=np.sqrt((q[:,0]/a)**2+((q[:,2]-zc)/b)**2); s=np.where(r>k*.97,k*.97/np.maximum(r,1e-6),1); q[:,0]*=s; q[:,2]=zc+(q[:,2]-zc)*s; q[:,1]=np.minimum(q[:,1],top+.02); V[m]=q; return V
    return f
def visor(I,ab,col,yo=0,l=.62,w=1.15,drop=.22,rough=.35,coat=.3,th=.05,mat=None):
    a,b,zc,y0,t=ab; m=mat or flat('siper',col,rough,coat=coat); G=[]
    for k in np.linspace(0,1,8):
        row=[]
        for u in np.linspace(-w,w,31): e=l*k*(1-(abs(u)/w)**2.6); row.append([(a*1.005+e*.30)*math.sin(u),y0+yo-drop*k*(1-.35*(u/w)**2)-.07*(u/w)**2*k,zc+(b*1.005+e)*math.cos(u)])
        G.append(row)
    return grid('siper',np.array(G),m,False,1,th)
def flatcap(I,col='#5b5148',yb=.50,pat=None,big=1.0,tilt=.10):
    m=fabric('kasket',col,.9,.45,70,.5,pat=pat); zf=lambda i,t,r,q:r
    prof=[(0,1.0,0),(.10,1.02,0),(.20,1.13*big,.03),(.32,1.20*big,.05),(.44,1.10*big,.03),(.52,.80*big,.0),(.56,.42,-.03),(.57,.1,-.03)]
    def ang(i,t,r,q):
        f=.5+.5*np.cos(t)
        if i>=2: r[:,2]+=.20*f**2*(1 if i<5 else .6); r[:,1]-=.34*f**.8*[0,.05,.35,.75,.95,.6,.2,0][i]; r[:,1]+=.10*(i>3); r[:,1]+=.012*np.cos(8*t)*(i<6)
        return r
    G,ab=cap_rings(I,yb,prof,fit=.09,ang=ang); c=np.array([0,ab[3],ab[2]]); grid('kasket',rx(G,-tilt*.3,c),m,True,1,.02,cap=True); visor(I,ab,col,0,.42,.95,.10,mat=m,th=.06); ball(I,[0,ab[3]+.50,ab[2]+.02],.05,m)
def beret(I,col='#7a1f2e',yb=.52,tilt=.30):
    m=fabric('bere',col,.95,.4,60,.8); prof=[(0,1.0,0),(.07,1.0,0),(.10,1.18,0),(.20,1.36,0),(.33,1.34,0),(.43,1.05,0),(.48,.6,0),(.50,.12,0)]
    G,ab=cap_rings(I,yb,prof,fit=.08); c=np.array([0,ab[3],ab[2]]); w=np.linspace(0,1,len(prof))[:,None,None]**.7; G2=rzz(G,tilt,c); G=G*(1-w)+G2*w; G[2:,:,0]-=.16*np.minimum(1,w[2:,:,0]*1.4); G[2:,:,2]-=.12
    grid('bere',G,m,True,1,.02,cap=True); tube(I,[G[-1].mean(0),G[-1].mean(0)+[-.02,.10,0]],.025,m)
def peaked(I,crown='#1d2747',band='#141a30',vis='#0b0b10',badge_='#e8b84a',yb=.46,top='#1d2747',cord=True,flare=1.24):
    m=fabric('tepe',crown,.75,.2,80,.3); mb=fabric('bant',band,.6,.2,90,.2); G,ab=cap_rings(I,yb,[(-.02,1.0,0),(.05,1.02,0),(.22,1.03,0),(.27,1.02,0)],fit=.09); grid('bant',G,mb,True,1,.02)
    def ang(i,t,r,q): f=.5+.5*np.cos(t); r[:,1]+=.17*f**1.3*(i>=1)*min(1,i/2); return r
    G,_=cap_rings(I,yb,[(.24,1.03,0),(.36,1.14,.0),(.50,flare,.02),(.58,flare*.98,.02),(.60,flare*.8,.0),(.58,.4,0),(.575,.05,0)],fit=.09,ang=ang); grid('tepe',G,m,True,1,.02,cap=True)
    visor(I,ab,vis,.03,.46,1.0,.24,.12,1.0)
    a,b,zc,y0,t=ab; g=flat('sirma',badge_,.25,metal=1)
    if cord: tube(I,[[a*1.05*math.sin(u),y0+.05,zc+b*1.07*math.cos(u)] for u in np.linspace(-1.25,1.25,24)],.032,g)
    p=np.array([0,y0+.30,zc+b*1.13]); star(I,p,.15,g,8,.05); ball(I,p+[0,0,.05],.06,flat('mrk','#b3202e',.2,coat=1),(1,1,.5))
def toque(I,col='#f6f2ea',yb=.48):
    m=fabric('kep',col,.85,.15,70,.2); G,ab=cap_rings(I,yb,[(-.02,1.0,0),(.02,1.03,0),(.36,1.04,0),(.40,1.02,0)],fit=.08); grid('kepb',G,m,True,1,.03)
    def ang(i,t,r,q):
        k=[0,.045,.075,.085,.07,.05,.03,0,0][i]; f=1+k*np.sin(16*t+i*.35)+.05*np.sin(3*t+1); r[:,0]*=f; r[:,2]=q[2]+(r[:,2]-q[2])*f; return r
    G,_=cap_rings(I,yb,[(.36,1.0,0),(.50,1.10,0),(.72,1.26,0),(.95,1.34,0),(1.14,1.25,0),(1.26,.95,0),(1.30,.55,0),(1.29,.2,0)],n=160,fit=.08,ang=ang); grid('kept',G,m,True,1,cap=True)
def beanie(I,col='#26406b',yb=.40,cuff=None,rib=46):
    m=fabric('orgu',col,.95,.5,45,.7); mc=fabric('orgub',cuff or col,.95,.5,45,.7); h=headm(I); y0=h['ec'][1]+yb; T=h['top']-y0+.16
    def ang(i,t,r,q): f=1+.014*np.sin(rib*t); r[:,0]*=f; r[:,2]=q[2]+(r[:,2]-q[2])*f; return r
    pr=[(T*math.sin(u),1.02*math.cos(u)**.75+.001,-.06*math.sin(u)) for u in np.linspace(0,1.56,12)]; G,ab=cap_rings(I,yb,pr,n=200,fit=.09,ang=ang); grid('orgu',G,m,True,0,.0,cap=True)
    def a2(i,t,r,q): f=1+.02*np.sin(rib*t); r[:,0]*=f; r[:,2]=q[2]+(r[:,2]-q[2])*f; return r
    G,_=cap_rings(I,yb,[(-.03,1.03,0),(-.05,1.09,0),(.05,1.13,0),(.22,1.12,0),(.28,1.07,0),(.26,1.0,0)],n=200,fit=.09,ang=a2); grid('kivrim',G,mc,True,0)
def brimhat(I,col='#d8b06a',band='#7a2f2f',yb=.50,brim=.72,straw=True,droop=.12,h=.62):
    m=N('hasir'); 
    if straw:
        tc=m.new('TexCoord').outputs['Object']; w=m.new('TexWave',wave_type='RINGS',rings_direction='Z'); w.inputs['Scale'].default_value=5; w.inputs['Distortion'].default_value=.6; w.inputs['Detail'].default_value=3; m.L(tc,w.inputs[0]); c=lin(col); m.inp('Base Color',m.mix(tuple(x*.62 for x in c),tuple(min(1,x*1.1) for x in c),w.outputs[1])); b=m.new('Bump'); b.inputs['Strength'].default_value=.6; b.inputs['Distance'].default_value=.03; m.L(w.outputs[1],b.inputs['Height']); m.L(b.outputs[0],m.b.inputs['Normal']); m.inp('Roughness',.75); m=m.m
    else: m=fabric('kecekap',col,.9,.2,60,.6)
    prof=[(-.02-droop,1+brim,0),(-.0-droop*.4,1+brim*.6,0),(.03,1+brim*.2,0),(.05,1.0,0),(.25,.99,0),(h*.8,.93,0),(h*.98,.78,0),(h,.4,0),(h*.98,.05,0)]
    def ang(i,t,r,q):
        if i<3: r[:,1]+=(.05*np.cos(2*t)+.02*np.sin(5*t))*(1-i/3)
        return r
    G,ab=cap_rings(I,yb,prof,fit=.10,ang=ang); grid('sapka',G,m,True,1,.035,cap=True); G,_=cap_rings(I,yb,[(.06,1.025,0),(.10,1.03,0),(.20,1.03,0),(.24,1.02,0)],fit=.10); grid('kurdele',G,fabric('kurd',band,.5,.1,60,.5),True,1,.02)
def fedora(I,col='#3b3430',band='#17141a'):
    x=mh.proxy('proxies/hat_fedora01.pack',I['P']); V=x['V'].copy(); c=V.mean(0); V=(V-c)*[1.06,1.06,1.06]+c+[0,.03,0]; ma=x['meta']['material']; mk('fotr',V,x['F'],x['FU'],x['UV'],tint_mat('fotr',ma['diffuse'],col,rough=.9,normal=ma.get('normal'),contrast=.8,sheen=.4),sub=1)
def noear(I):
    P=I['P'][:13380]; E=np.unique(np.concatenate([mh.target(f'ears/{s}-ear-{k}')[0] for s in 'lr' for k in('scale-incr','wing-incr','lobe-incr')])); m=np.zeros(len(P),bool); m[E[E<13380]]=True; return BVHTree.FromPolygons([Vector(v) for v in P.tolist()],F0[~m[F0].any(1)].tolist())
def hijab(I,col='#e3b7b0',pat=None,rough=.7,sheen=.5,open_=(.80,.80,1.0),drape=1.5,under=None,bulge=.12,knot=False,tail=False):
    """başörtüsü: yüz açıklığından arkaya kabuk + boyun dökümü; voksel birleştirme"""
    h=headm(I); ec=I['ec']; b=noear(I); hc=np.array([0,ec[1]+.02,ec[2]-1.05]); nk=J(I['P'],'neck01____head'); na=88; nt=34; G=[]
    chin=I['my']-.62; fy=(ec[1]+.52+chin)/2; 
    for i,t in enumerate(np.linspace(0,1,nt)):
        row=[]
        for a in np.linspace(0,2*np.pi,na,endpoint=False):
            ca,sa=math.cos(a),math.sin(a); ox=open_[0]*.98; oy=(ec[1]+.60*open_[1]-fy) if sa>0 else (fy-chin+.02)*open_[2]; e=2.3; k=(abs(ca/ox)**e+abs(sa/oy)**e)**(-1/e); f=np.array([ca*k,fy+sa*k,ec[2]-.10]); d=f-hc; d/=np.linalg.norm(d); p0=math.acos(np.clip(d[2],-1,1)); aa=math.atan2(d[1],d[0]); ps=p0+t*(math.pi-p0); d=np.array([math.sin(ps)*math.cos(aa),math.sin(ps)*math.sin(aa),math.cos(ps)])
            r=b.ray_cast(Vector(hc+d*6),Vector(-d)); R=np.linalg.norm(np.array(r[0])-hc) if r[0] else 1.2; R=min(R,1.62)
            row.append((d,R))
        G.append(row)
    RR=np.array([[c[1] for c in r] for r in G]); DD=np.array([[c[0] for c in r] for r in G])
    for _ in range(10): RR=np.maximum(RR,(np.roll(RR,1,1)+np.roll(RR,-1,1)+np.vstack([RR[:1],RR[:-1]])+np.vstack([RR[1:],RR[-1:]]))/4*.997)
    t=np.linspace(0,1,nt)[:,None]; back=np.clip(DD[...,1],0,1); off=.045+bulge*smooth(t,.0,.5)*(1+.8*smooth(-DD[...,2],0,.8)*(DD[...,1]>-.5)); an=np.linspace(0,2*np.pi,na,endpoint=False)[None]
    fold=.018*np.sin(t*26+2.0*np.sin(an*2))*smooth(t,.02,.2); V=hc+DD*(RR+off+fold)[...,None]; m=fabric('ortu',col,rough,.12,60,sheen,pat=pat)
    o1=grid('ortu',V,m,True,0,cap=True); tube(I,V[0],.045,m,cyc=True)
    # döküm
    G=[]; n=120; bb=bvh(I,True); 
    ys=np.linspace(chin+.20,nk[1]-drape,30)
    for i,y in enumerate(ys):
        k=i/29; row=[]
        for a in np.linspace(0,2*np.pi,n,endpoint=False):
            d=Vector((math.sin(a),0,math.cos(a))); r=bb.ray_cast(Vector((0,y,nk[2]+.12))+d*6,-d); R=(Vector(r[0])-Vector((0,y,nk[2]+.12))).length if r[0] else .6; lim=.86+2.2*k**1.15; R=min(R,lim); f=.05*math.sin(9*a+3.0*k*5)+.035*math.sin(17*a-4*k)+.05*math.sin(5*a+k*7); base=max(.80+.12*math.cos(a),R+.06) ; R=base+.10+f*(.6+k); row.append([R*math.sin(a),y+ (.10*math.cos(a) if k<.2 else 0)-.18*k*(1+math.cos(a))*.5,nk[2]+.12+R*math.cos(a)])
        G.append(row)
    G=np.array(G)
    for _ in range(2): G[1:-1]=(G[1:-1]*2+np.roll(G,1,1)[1:-1]+np.roll(G,-1,1)[1:-1])/4
    if drape>.2: o2=grid('dokum',G,m,True,1,.04)
    if drape>.2:
        # çene altı geçiş: çapraz kat
        for s,y0 in((1,.0),(-1,-.06)):
            pts=[]
            for u in np.linspace(0,1,16): a=s*(1.25-1.75*u); y=chin+.12-.55*u+y0; pts.append(np.array([.93*math.sin(a),y,nk[2]+.16+(1.02+.10*u)*math.cos(a)]))
            GG=[]
            for q,u in zip(pts,np.linspace(0,1,16)): GG.append([q+np.array([0,.20*math.sin(v)*(1+.4*u),0])+np.array([q[0]*.12,0,.12])*math.cos(v)*(.8+.2*math.sin(v*4)) for v in np.linspace(0,2*np.pi,22,endpoint=False)])
            grid('kat',np.array(GG),m,True,1)
    return o1
def headscarf(I,col='#f4efe6',pat=None,trim=None,knot='cene'):
    """yemeni/yazma: önde saç çizgisi görünür"""
    hijab(I,col,pat,.85,.4,(.86,.86,1.06),drape=-9,bulge=.10); h=headm(I); ec=I['ec']; m=fabric('uc',col,.85,.12,60,.4,pat=pat); chin=I['my']-.62; nk=J(I['P'],'neck01____head')
    if knot=='cene':
        for s in(1,-1):
            G=[]
            for u in np.linspace(0,1,14): q=np.array([s*(.86*(1-u)**.8+.02),chin+.30-.42*u,ec[2]-.62+.55*u]); w=.30*(1-u)+.10; G.append([q+np.array([s*.03+.05*math.cos(v)*s,w*math.sin(v),.10*math.cos(v)]) for v in np.linspace(0,2*np.pi,18,endpoint=False)])
            grid('bag',np.array(G),m,True,1)
            G=[]
            for u in np.linspace(0,1,9): q=np.array([s*(.03+.34*u),chin-.12-.52*u,ec[2]-.08-.04*u]); w=.07+.17*u; G.append([q+np.array([w*math.cos(v),w*.25*math.cos(v)*s,.045*math.sin(v)+.02*math.sin(3*v)]) for v in np.linspace(0,2*np.pi,16,endpoint=False)])
            grid('ucu',np.array(G),m,True,1,cap=True)
        ball(I,[0,chin-.11,ec[2]-.05],.11,m,(1,.9,.8))
    if trim:
        chin=I['my']-.62; fy=(ec[1]+.52+chin)/2; mm=flat('oya',trim,.5)
        b=BVHTree.FromPolygons([Vector(v) for v in I['P'][:13380]],F0.tolist())
        for a in np.linspace(.12,np.pi-.12,26):
            ox,oy=.86*.98,(ec[1]+.60*.86-fy); k=(abs(math.cos(a)/ox)**2.3+abs(math.sin(a)/oy)**2.3)**(-1/2.3); x,y=math.cos(a)*k,fy+math.sin(a)*k; r=b.ray_cast(Vector((x,y,9)),Vector((0,0,-1))); z=r[0][2] if r[0] else ec[2]-.2; ball(I,[x,y-.02,z+.07],.042,mm,seg=12)
def bandana(I,col='#b0413e',pat=None,yb=.42):
    m=fabric('bandana',col,.85,.12,60,.4,pat=pat); h=headm(I); y0=h['ec'][1]+yb; T=h['top']-y0+.12
    def ang(i,t,r,q): r[:,1]-=(.30*(.5-.5*np.cos(t)))*(1-i/11); f=1+.012*np.sin(14*t+i); r[:,0]*=f; return r
    pr=[(T*math.sin(u),1.02*math.cos(u)**.7+.001,-.05*math.sin(u)) for u in np.linspace(0,1.56,12)]; G,ab=cap_rings(I,yb,pr,fit=.13,ang=ang); grid('bandana',G,m,True,1,.02,cap=True)
    a,b,zc,y0,t=ab
    for s in(1,-1): tube(I,[[s*.1,y0-.15,zc-b*1.05],[s*.35,y0-.4,zc-b*1.1],[s*.5,y0-.85,zc-b*.95]],[.09,.13,.05],m)
    ball(I,[0,y0-.15,zc-b*1.08],.14,m)
def headband(I,col='#c23b5a',yb=.62,w=.10):
    """saçın üstüne oturan taç: kulak arkasından tepeye yay"""
    e=I['ec']; Vs=[I['P'][:13380][WHEAD[:13380]>.85]]
    if I.get('hairV') is not None: Vs.append(I['hairV'])
    V=np.concatenate(Vs); z0=e[2]-.62; m=fabric('tac',col,.55); G=[]; c=np.array([0,e[1]+.05])
    B=V[np.abs(V[:,2]-z0)<.30]; B=B[B[:,1]>e[1]-.25]; an=np.arctan2(B[:,1]-c[1],B[:,0]); rr=np.hypot(B[:,0],B[:,1]-c[1]); T=np.linspace(.13*np.pi,.87*np.pi,56); Rr=np.array([np.percentile(rr[np.abs(an-t)<.10],96) if (np.abs(an-t)<.10).sum()>2 else np.nan for t in T]); ok=~np.isnan(Rr); Rr=np.interp(T,T[ok],Rr[ok]); Rr=np.convolve(np.pad(Rr,4,'edge'),np.ones(9)/9,'valid')+.045
    for t,r in zip(T,Rr):
        d=np.array([math.cos(t),math.sin(t)]); row=[]
        for v in np.linspace(0,2*np.pi,14,endpoint=False): q=c+d*(r+.035*math.cos(v)); row.append([q[0],q[1],z0+w*math.sin(v)-.12*math.sin(t)])
        G.append(row)
    grid('tac',np.array(G),m,True,1)
def flower(I,col='#e4526e',s=1,y=.35):
    e=I['ec']; h=headm(I); a,b,zc=h['ring'](e[1]+y); p=np.array([s*(a+.16),e[1]+y,e[2]-.75]); m=flat('cicek',col,.6,sss=.2)
    for k in range(3):
        for i in range(6): t=i*1.047+k*.5; r=.16-.045*k; q=p+np.array([s*(.05+.05*k),r*math.cos(t),r*math.sin(t)]); ball(I,q,.10-.018*k,m,(.45,1,1),14)
def hood(I,col='#5a6b8c'):
    m=fabric('kapus',col,.95,.3,60,.6); Q=neckpath(I,.10,.35,72,.05); c=Q.mean(0); G=[]
    for i in range(73):
        q=Q[i%72]; a=2*np.pi*i/72; out=q-c; out[1]=0; out/=np.linalg.norm(out); bk=.5-.5*math.cos(a); r=.16+.26*bk; G.append([q+out*(r*.95*math.cos(v)+r*.5)+np.array([0,1,0])*(r*1.15*math.sin(v)+.12*bk) for v in np.linspace(0,2*np.pi,20,endpoint=False)])
    grid('kapus',np.array(G),m,True,1)
    for s in(1,-1): p=[surf(I,s*(.20+.04*math.sin(k*4)),Q[0][1]-.18-1.0*k,True,6,.05)[0] for k in np.linspace(0,1,8)]; tube(I,p,.026,flat('ip','#e9e4dc',.8))
def collar(I,col='#26304f',r=.20,h=.55,y0=.18,fur=False):
    """balıkçı yaka / kürk"""
    Q=neckpath(I,y0,.18,80,.02,False if not fur else True); m=fabric('yaka',col,.95,.5,50,.7); c=Q.mean(0); G=[]
    for i in range(81):
        q=Q[i%80]; out=q-c; out[1]=0; out/=np.linalg.norm(out); f=1+.03*math.sin(i*2*np.pi/80*40); G.append([q+out*(.10*math.cos(v)+.06)*f+np.array([0,1,0])*(h*.5*math.sin(v)) for v in np.linspace(0,2*np.pi,18,endpoint=False)])
    grid('yaka',np.array(G),m,True,1)
def paint(I,cols=('#e4526e','#4fb0c8','#f2c230','#5aa469'),n=16,seed=3):
    rng=np.random.default_rng(seed); nk=J(I['P'],'neck01____head')
    for i in range(n): p,_=surf(I,rng.uniform(-1.4,1.4),nk[1]-rng.uniform(.5,2.0),True,6,.008); ball(I,p,rng.uniform(.03,.09),flat('b','%s'%cols[i%len(cols)],.4),(1,rng.uniform(.6,1.5),.22),12)
def nametag(I,x=-.95,y=-1.15,col='#f3efe6'):
    nk=J(I['P'],'neck01____head'); m=flat('kart',col,.4); G=[[surf(I,x+u*.24,nk[1]+y+v*.10,True,6,.05)[0] for u in np.linspace(-1,1,5)] for v in(1,0,-1)]; grid('kart',np.array(G),m,False,0,.02); b=flat('yaz','#33405c',.6)
    for v,l in((.035,.17),(-.035,.12)): tube(I,[surf(I,x+u*l,nk[1]+y+v,True,6,.08)[0] for u in(-1,0,1)],.014,b)
def lanyard(I,col='#2f6fb0'):
    nk=J(I['P'],'neck01____head'); m=flat('ip',col,.6)
    for s in(1,-1): strip(I,[(s*.62,nk[1]+.02),(s*.40,nk[1]-.8),(0,nk[1]-1.75)],.10,m,.05)
def suspenders(I,col='#7a2f2f'):
    nk=J(I['P'],'neck01____head'); m=fabric('aski',col,.7)
    for s in(1,-1): strip(I,[(s*.95,nk[1]-.12),(s*.92,nk[1]-1),(s*.80,nk[1]-2.6)],.20,m,.035)
def vest(I,col='#3a3340',open_=.55):
    """yelek: önde V açıklıklı kabuk"""
    nk=J(I['P'],'neck01____head'); m=fabric('yelek',col,.8,.25,80,.35); 
    for s in(1,-1):
        G=[]
        for y in np.linspace(nk[1]-.10,nk[1]-2.7,26):
            k=nk[1]-.10-y; x0=max(.0,.60-.52*k/ (open_*2.2)) ; x1=1.12+.22*smooth(np.array(k),.0,.8); G.append([surf(I,s*(x0+(x1-x0)*u),y,True,6,.06)[0] for u in np.linspace(0,1,16)])
        G=np.array(G)
        for _ in range(3): G[1:-1,1:-1,2]=np.maximum(G[1:-1,1:-1,2],(G[:-2,1:-1,2]+G[2:,1:-1,2]+G[1:-1,:-2,2]+G[1:-1,2:,2])/4)
        grid('yelek',G,m,False,1,.05)
    for k in range(3): button(I,.05,nk[1]-1.45-.42*k,.05,'#d9c79a',.6)
def curls(I,col='#231a1a',n=150,seed=4):
    """kabarık kıvırcık: kafa çevresinde sarmal tutamlar"""
    rng=np.random.default_rng(seed); e=I['ec']; hm=headm(I); m=[flat('bk%d'%k,tuple(np.array(lin(col))*(1+.9*k)),.42,sheen=.3) for k in range(3)]; c=np.array([0,e[1]+.25,e[2]-1.0])
    for i in range(n):
        a=rng.uniform(0,6.283); v=rng.uniform(-.65,1); d=np.array([math.cos(a)*math.sqrt(max(0,1-v*v)),v,math.sin(a)*math.sqrt(max(0,1-v*v))])
        if d[2]>.52 and d[1]<.50 and abs(d[0])<.80: continue
        p=c+d*np.array([1.22,1.18,1.16])*rng.uniform(.93,1.06)
        if p[2]>e[2]-.30 and p[1]<e[1]+.62 and abs(p[0])<.92: continue
        r=rng.uniform(.10,.17); L=rng.uniform(.35,.75); pts=[p+np.array([r*math.cos(t),-L*t/18.8,r*math.sin(t)]) for t in np.linspace(0,18.8,30)]; tube(I,pts,[.055*(1-.5*abs(k/15-1)**3) for k in range(30)],m[i%3])
def bros(I,col='#e0a53a',low=0):
    nk=J(I['P'],'neck01____head'); p,_=surf(I,-.62,nk[1]-1.15,True,6,.10); g=GOLD(); star(I,p,.15,g,10,.03); ball(I,p+[0,0,.05],.08,flat('tas',col if col!='#e0a53a' else '#b8322a',.08,coat=1),(1,1,.5))
def fur(I,col='#cfc6ba'):
    nk=J(I['P'],'neck01____head'); Q=neckpath(I,-.30,.75,90,.05,False); c=Q.mean(0); rng=np.random.default_rng(2); m=fabric('kurk',col,.95,.9,30,.9); G=[]
    for i in range(91):
        q=Q[i%90]; o=q-c; o[1]=0; o/=np.linalg.norm(o); G.append([q+o*(.34*math.cos(v)+.12)*(1+.06*math.sin(i*1.3))+np.array([0,1,0])*.40*math.sin(v) for v in np.linspace(0,2*np.pi,20,endpoint=False)])
    G=np.array(G); grid('kurk',G,m,True,1); V=G[:-1].reshape(-1,3); n=16000; k=rng.integers(0,len(V),n); o=V[k]+rng.normal(0,.025,(n,3)); cc=np.repeat(Q[:90],20,0)[k]; d=o-cc; d/=np.linalg.norm(d,axis=1)[:,None]; d+=rng.normal(0,.45,(n,3))+[0,-.35,0]; L=rng.uniform(.10,.22,n)[:,None]; PT=S2B(np.stack([o,o+d*L*.5,o+d*L+np.array([0,-.03,0])],1).reshape(-1,3)); hc=bpy.data.hair_curves.new('kurk'); hc.add_curves([3]*n); hc.position_data.foreach_set('vector',PT.astype(np.float32).ravel()); at=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); at.data.foreach_set('value',np.tile([.010,.008,.002],n).astype(np.float32)); hc.materials.append(flat('kurkt',col,.7)); bpy.context.scene.collection.objects.link(bpy.data.objects.new('kurkt',hc))
def afro(I,col='#2a1c18',col2=None,length=.7,n=5200,coil=.055,rad=.017,droop=.25,seed=3,turns=3.2):
    """gerçek bukleler: kafa derisinden çıkan sarmal tutamlar"""
    rng=np.random.default_rng(seed); P=I['P'][:13380]; F=I['bodyF']; mk_=I['K']['scalp'][:13380]*(1-((P[:,1]<I['ec'][1]+.30)&(P[:,2]>I['ec'][2]-1.40))); T=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); w=mk_[T].mean(1); a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; nr=np.cross(b-a,c-a); ar=np.linalg.norm(nr,axis=1); nr/=np.maximum(ar,1e-9)[:,None]; pr=ar*np.where(w>.3,w,0); pr/=pr.sum()
    k=rng.choice(len(T),n,p=pr); u=rng.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; o=a[k]+(b[k]-a[k])*u[:,:1]+(c[k]-a[k])*u[:,1:]; d=nr[k]; e=I['ec']
    front=np.clip((o[:,2]-(e[2]-.75))/.5,0,1); L=length*(.75+.45*rng.random(n))*(1-.35*front); d=d+rng.normal(0,.22,(n,3)); d[:,2]-=.35*front; d[:,1]+=.25*front; d/=np.linalg.norm(d,axis=1)[:,None]; h=np.cross(d,[.3,.2,1.]); h/=np.linalg.norm(h,axis=1)[:,None]; g=np.cross(d,h); S=26; pts=[]; ph=rng.random(n)*6.28; tr=turns*(.8+.5*rng.random(n)); cr=coil*(.7+.6*rng.random(n))
    for s in np.linspace(0,1,S):
        A=ph+6.283*tr*s; q=o-d*.01+d*(L*s)[:,None]+(h*np.cos(A)[:,None]+g*np.sin(A)[:,None])*(cr*min(1,s*5))[:,None]; q[:,1]-=droop*L*s*s*1.2; pts.append(q)
    PT=S2B(np.stack(pts,1).reshape(-1,3)); hc=bpy.data.hair_curves.new('bukle'); hc.add_curves([S]*n); hc.position_data.foreach_set('vector',PT.astype(np.float32).ravel()); r=np.tile(rad*np.minimum(1,1.25-np.linspace(0,1,S)),n).astype(np.float32); at=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); at.data.foreach_set('value',r)
    m=N('bukle'); c1=lin(col); c2=lin(col2 or col); hi=m.new('HairInfo'); m.inp('Base Color',m.mix(tuple(x*.65 for x in c1),tuple(min(1,x*1.5) for x in c2),hi.outputs['Random'])); m.inp('Roughness',.38); hc.materials.append(m.m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('bukle',hc))

def ter(I):
    """gergin ifade için alın/şakak teri"""
    P=I['P']; e=I['ec']; m=N('ter'); m.inp('Base Color',(.55,.82,1)); m.inp('Roughness',.06); m.inp('Transmission Weight',.25); m.inp('IOR',1.33); m.inp('Coat Weight',1); m.inp('Emission Color',(.45,.75,1)); m.inp('Emission Strength',.18); T=EXbody(I)
    for x,y,r in((.52,e[1]+.42,.075),(.70,e[1]-.16,.090),(-.60,e[1]+.36,.068)):
        h=T.ray_cast(Vector((x,y,6)),Vector((0,0,-1)))
        if h[0] is None: continue
        p=np.array(h[0])+np.array(h[1])*r*.35; n=16; prof=[(0,-1),(.55,-.86),(.92,-.45),(1,0),(.78,.5),(.45,1.05),(.18,1.6),(0,2.0)]; G=np.array([[p+np.array([a*r*math.cos(t),b*r,a*r*.7*math.sin(t)]) for t in np.linspace(0,2*np.pi,n,endpoint=False)] for a,b in prof]); grid('ter',G,m.m,True,1)
def EXbody(I): return BVHTree.FromPolygons([Vector(v) for v in I['P'][:13380].tolist()],I['bodyF'].tolist())
