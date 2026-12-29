from kit import *
def leaf_mat(name,trans=.45):
    m=M(name); a=m.new('VertexColor',layer_name='Col'); m.set(col=a.outputs[0],rough=.45,spec=.35); tr=m.new('BsdfTranslucent'); m.link(a.outputs[0],tr.inputs[0]); mx=m.new('MixShader'); mx.inputs[0].default_value=trans; m.link(m.b.outputs[0],mx.inputs[1]); m.link(tr.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.out.inputs[0]); return m.m
def foliage(blobs,n,size=.07,cols=('#1d4a35','#3f8f45','#9ac95a'),seed=0,shell=.55,name='leaves'):
    """blobs: (x,y,z,rx,ry,rz). leaves as folded rhombi, normals biased outwards"""
    rng=np.random.default_rng(abs(seed)); w=np.array([b[3]*b[4]*b[5] for b in blobs])**.67; w/=w.sum(); B=np.array(blobs)[rng.choice(len(blobs),n,p=w)]
    d=rng.normal(size=(n,3)); d/=np.linalg.norm(d,axis=1)[:,None]; q=(shell+(1-shell)*rng.random(n))**.8; bump=1+.16*np.sin(d[:,0]*7+B[:,0]*5)*np.sin(d[:,1]*6+B[:,1]*4)*np.sin(d[:,2]*7)
    P=B[:,:3]+d*B[:,3:]*(q*bump)[:,None]
    nr=d+rng.normal(size=(n,3))*.55+np.array([0,-.1,.35]); nr/=np.linalg.norm(nr,axis=1)[:,None]; t=np.cross(nr,rng.normal(size=(n,3))); t/=np.linalg.norm(t,axis=1)[:,None]; t[:,2]-=.35; t/=np.linalg.norm(t,axis=1)[:,None]; s=np.cross(nr,t); s/=np.maximum(np.linalg.norm(s,axis=1)[:,None],1e-6)
    L=size*rng.uniform(.7,1.35,n)[:,None]; W=L*.42; V=np.stack([P,P+t*L*.5-s*W+nr*L*.10,P+t*L-nr*L*.12,P+t*L*.5+s*W+nr*L*.10],1).reshape(-1,3)
    i=np.arange(n)*4; F=np.concatenate([np.stack([i,i+1,i+2],1),np.stack([i,i+2,i+3],1)])
    c0,c1,c2=[np.array(lin(c)) for c in cols]; k=np.clip((q-shell)/(1-shell)*.55+.45*(d[:,2]*.5+.5)+rng.normal(size=n)*.13,0,1)[:,None]; C=np.where(k<.5,c0+(c1-c0)*k*2,c1+(c2-c1)*(k*2-1)); C=np.repeat(C,4,0); o=fastmesh(name,V,F,leaf_mat(name+str(seed)),np.clip(C,0,1)); 
    o.data.shade_flat(); return o
def tree(loc,H=3.0,seed=0,trunk=.16,bark=None,cols=('#1d4a35','#3f8f45','#9ac95a'),n=26000,leaf=.085,spread=1.0,lean=(0,0),blobs=9,dead=False,roots=True,cr=.36):
    rng=random.Random(seed); bark=bark or tex('jolcham_oak_bark_01',1.6,val=1.1,bump=.9); L=Vector(loc); base=H*.42
    def pt(z,amp=.07): return L+Vector((lean[0]*z/H+amp*math.sin(z*2.3+seed),lean[1]*z/H+amp*math.cos(z*1.9+seed),z))
    tube([pt(base*i/5) for i in range(6)],trunk,bark,radii=[1.55,1.12,.95,.88,.84,.8],bz=6)
    if roots:
        for i in range(7):
            a=2*math.pi*i/7+rng.uniform(-.3,.3); r=trunk*rng.uniform(2.6,4.2); tube([L+Vector((0,0,trunk*1.6)),L+Vector((math.cos(a)*trunk*.9,math.sin(a)*trunk*.9,trunk*.8)),L+Vector((math.cos(a)*r*.6,math.sin(a)*r*.6,trunk*.22)),L+Vector((math.cos(a+.2)*r,math.sin(a+.2)*r,-.05))],trunk*.42,bark,radii=[1.2,1,.75,.35])
    top=pt(base); bl=[]
    for i in range(blobs):
        a=2.399*i+rng.uniform(-.25,.25); q=math.sqrt((i+.4)/blobs); r=H*.40*spread*q; z=H*(.80-.20*q**1.5)+rng.uniform(-.05,.05)*H
        e=L+Vector((math.cos(a)*r+lean[0]*.9,math.sin(a)*r*.9+lean[1]*.9,z)); m1=top.lerp(e,.38)+Vector((0,0,H*.02*q)); m2=top.lerp(e,.72)+Vector((rng.uniform(-.08,.08),rng.uniform(-.08,.08),H*.03))
        tube([top-Vector((0,0,trunk)),m1,m2,e],trunk*.55,bark,radii=[1.25,.8,.5,.2])
        if dead:
            for k in range(4):
                p=m1.lerp(e,rng.uniform(.1,.9)); d=Vector((math.cos(a+rng.uniform(-1.3,1.3)),math.sin(a+rng.uniform(-1.3,1.3)),rng.uniform(.2,1.1)))*H*.16; tube([p,p+d*.5+Vector((0,0,.03)),p+d],trunk*.17,bark,radii=[1,.7,.2])
        else:
            s=H*cr*rng.uniform(.42,.62)*(1.12-.25*q); bl.append((*e,s*1.15,s*1.1,s*.82))
            for k in range(3): u=rng.uniform(0,6.28); bl.append((e.x+math.cos(u)*s*.75,e.y+math.sin(u)*s*.75,e.z+rng.uniform(-.35,.25)*s,s*.55,s*.55,s*.42))
    if not dead: foliage(bl,n,leaf,cols,seed)
    return bl
def bulbs(pts,mt,wire,r=.035,sag=.18,every=.22):
    """string lights along catenaries through pts"""
    for a,b in zip(pts[:-1],pts[1:]):
        a,b=Vector(a),Vector(b); n=max(3,int((b-a).length/every)); P=[a.lerp(b,i/n)-Vector((0,0,sag*4*(i/n)*(1-i/n))) for i in range(n+1)]
        tube(P,.008,wire,res=3,bz=2)
        for p in P[1:-1] if n>3 else P[1:-1]: sph(r,mt,p-Vector((0,0,r*1.2)),(1,1,1.2),n=12)
def tower_mat(name,cell=.10,col='#1a2148',lit=((1.0,.75,.42),(.4,.8,1.0)),dens=.45,st=2.2):
    m=M(name); m.set(col=lin(col),rough=.25,metal=.3,coat=.4); tc=m.new('TexCoord'); sp=m.new('SeparateXYZ'); m.link(tc.outputs['Object'],sp.inputs[0]); g=m.new('NewGeometry'); sn=m.new('SeparateXYZ'); m.link(g.outputs['Normal'],sn.inputs[0])
    ma=lambda op,a,b=None,c=None:(lambda n:([ (m.link(v,n.inputs[i]) if hasattr(v,'links') else setattr(n.inputs[i],'default_value',v)) for i,v in enumerate((a,b,c)) if v is not None],n.outputs[0])[1])(m.new('Math',operation=op))
    u=ma('ADD',sp.outputs[0],sp.outputs[1]); u=ma('DIVIDE',u,cell); v=ma('DIVIDE',sp.outputs[2],cell*1.25); fu,fv=ma('FRACT',u),ma('FRACT',v)
    w=ma('MULTIPLY',ma('MULTIPLY',ma('GREATER_THAN',fu,.24),ma('LESS_THAN',fu,.76)),ma('MULTIPLY',ma('GREATER_THAN',fv,.28),ma('LESS_THAN',fv,.74)))
    cc=m.new('CombineXYZ'); m.link(ma('FLOOR',u),cc.inputs[0]); m.link(ma('FLOOR',v),cc.inputs[1]); wn=m.new('TexWhiteNoise',noise_dimensions='3D'); m.link(cc.outputs[0],wn.inputs[0]); on=ma('LESS_THAN',wn.outputs[0],dens)
    side=ma('LESS_THAN',ma('ABSOLUTE',sn.outputs[2]),.5); cr=m.new('ValToRGB'); cr.color_ramp.interpolation='CONSTANT'; cr.color_ramp.elements[0].color=(*lit[0],1); cr.color_ramp.elements[1].color=(*lit[1],1); cr.color_ramp.elements[1].position=dens*.62; m.link(wn.outputs[0],cr.inputs[0])
    m.set(emit=cr.outputs[0]); m.link(ma('MULTIPLY',ma('MULTIPLY',ma('MULTIPLY',w,on),side),st),m.b.inputs['Emission Strength']); return m.m
# ---------- car (length ~4.5 along +X is the nose, metres)
def loft(st,mt,name='loft',sub=2,crease=None):
    v=[];f=[];n=len(st[0])
    for s in st: v+=s
    for i in range(len(st)-1):
        for k in range(n-1): a=i*n+k; f.append((a,a+1,a+n+1,a+n))
    f.append(tuple(range(n))); f.append(tuple(range((len(st)-1)*n,len(st)*n))[::-1])
    o=mesh(name,v,f,mt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth(); s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub; return o
def car(paint,accent,loc,rot,sc=.3,under=None):
    e=bpy.data.objects.new('car',None); link(e); before=set(bpy.data.objects)
    blk=mat('blk%d'%id(paint),(.012,.013,.02),.35); gls=mat('gls%d'%id(paint),(.01,.012,.03),.04,coat=1.0,spec=.8); 
    X=[(-2.24,.66,.30,.66),(-2.18,.86,.24,.82),(-1.95,.93,.20,.90),(-1.45,.98,.19,.93),(-.95,.94,.19,.87),(-.3,.91,.18,.82),(.35,.91,.18,.79),(.95,.95,.18,.78),(1.45,.97,.18,.76),(1.85,.93,.18,.69),(2.12,.82,.20,.57),(2.26,.60,.25,.46)]
    st=[]
    for x,w,zb,zt in X:
        m=(zt+zb)/2; half=[(0,zt+.015),(.45*w,zt+.02),(.80*w,zt+.01),(.95*w,zt-.06),(w,zt-.17),(.955*w,m-.02),(.99*w,zb+.12),(.93*w,zb),(.5*w,zb-.01),(0,zb-.01)]
        st.append([(x,y,z) for y,z in half]+[(x,-y,z) for y,z in half[::-1][1:-1]]+[(x,0,zt+.015)])
    b=loft(st,paint,'body')
    for x in (-1.42,1.42):
        for s in (-1,1):
            c=cyl(.40,.5,blk,(x,s*1.0+(.25 if s>0 else .25)*1,.34),(90,0,0),n=40,bv=0); c.name='cut'; c.hide_render=True; md=b.modifiers.new('bo','BOOLEAN'); md.object=c; md.operation='DIFFERENCE'; md.solver='EXACT'
            y=s*.80; wh=lathe([(.0,-.10),(.20,-.10),(.30,-.115),(.345,-.09),(.355,0),(.345,.09),(.30,.115),(.20,.10),(0,.10)],blk,40,(x,y,.35),(90,0,0))
            rm=mat('rim',(.75,.78,.88),.22,metal=1) if 'rim' not in bpy.data.materials else bpy.data.materials['rim']
            ys=y+s*.118; torus(.25,.022,rm,(x,ys,.35),(90,0,0),40,10); cyl(.05,.03,rm,(x,ys+.015,.35),(90,0,0),n=16,bv=.005)
            for k in range(5):
                a=2*math.pi*k/5+.3; t=box(.055,.02,.24,rm,(0,0,0),bv=.006,seg=1); t.location=(x+math.sin(a)*.02,ys,.35+math.cos(a)*.02); t.rotation_euler=(0,a,0)
            cyl(.235,.01,mat('brk',(.03,.03,.05),.5) if 'brk' not in bpy.data.materials else bpy.data.materials['brk'],(x,ys-s*.03+.005,.35),(90,0,0),n=30,bv=0)
    G=[(-1.72,.52,.88,.90),(-1.35,.62,.86,1.03),(-.85,.68,.84,1.17),(-.35,.70,.82,1.225),(.10,.69,.80,1.21),(.55,.66,.78,1.08),(.95,.62,.76,.90),(1.18,.54,.74,.80)]
    st=[]
    for x,wt,zb,zt in G:
        wb=.83 if -1.5<x<.9 else .70; half=[(0,zt),(.6*wt,zt-.008),(.92*wt,zt-.05),(wt+(wb-wt)*.45,(zt*.55+zb*.45)),(wb,zb),(wb*.9,zb-.12),(0,zb-.12)]
        st.append([(x,y,z) for y,z in half]+[(x,-y,z) for y,z in half[::-1][1:-1]]+[(x,0,zt)])
    loft(st,gls,'glass')
    # painted roof panel + pillars
    R=[]; 
    for x,wt,zb,zt in G[1:6]: R.append([(x,-.60*wt,zt+.004),(x,-.3*wt,zt+.018),(x,.3*wt,zt+.018),(x,.60*wt,zt+.004),(x,.55*wt,zt-.03),(x,-.55*wt,zt-.03),(x,-.60*wt,zt+.004)])
    if accent: loft(R,paint,'roof')
    for s in (-1,1):
        tube([(x,s*(wt*.93+.012),zt-.045) for x,wt,zb,zt in G],.028,paint,bz=3)
        tube([(-1.5,s*.80,.885),(-.6,s*.845,.855),(.3,s*.845,.825),(1.0,s*.80,.79)],.022,paint,bz=3)
        # mirrors, headlights, taillights, side blade
        box(.16,.12,.09,paint,(.72,s*.90,.86),(0,0,s*-8),bv=.03)
        hl=glow('hl%s'%s,(.75,.92,1.0),14); tube([(2.16,s*.30,.50),(2.10,s*.52,.55),(1.96,s*.72,.615),(1.72,s*.86,.665)],.030,hl,bz=3)
        tl=glow('tl%s'%s,(1.0,.05,.09),11); tube([(-2.205,s*.02,.70),(-2.21,s*.42,.705),(-2.15,s*.72,.705),(-1.98,s*.90,.69)],.032,tl,bz=3)
        tube([(-1.0,s*.955,.24),(0,s*.945,.20),(1.0,s*.955,.24)],.022,under or paint,bz=2)
    box(.10,1.45,.14,blk,(-2.20,0,.24),bv=.03); box(.12,1.2,.12,blk,(2.20,0,.24),bv=.03)
    tube([(-1.98,-.78,.90),(-2.12,-.5,.965),(-2.14,0,.975),(-2.12,.5,.965),(-1.98,.78,.90)],.026,paint,bz=3)
    for o in set(bpy.data.objects)-before-{e}: o.parent=e
    e.location=loc; e.rotation_euler=[math.radians(a) for a in rot]; e.scale=(sc,)*3; return e
def note(mt,loc,s=1,rot=0,double=True):
    e=bpy.data.objects.new('note',None); link(e); b4=set(bpy.data.objects)
    for x in ((-.22,.22) if double else (0,)): sph(.13,mt,(x-.08,0,0),(1.15,.55,.82),20,(0,-22,0)); cyl(.028,.62,mt,(x+.045,0,.03),n=14,bv=0)
    if double: box(.50,.07,.13,mt,(.045,0,.60),(0,8,0),bv=.02,base=False)
    else: tube([(.045,0,.63),(.16,0,.5),(.25,0,.40),(.20,0,.25)],.04,mt,radii=[1,1,.7,.2])
    for o in set(bpy.data.objects)-b4-{e}: o.parent=e
    e.location=loc; e.rotation_euler=(0,math.radians(rot),math.radians(rot*.6)); e.scale=(s,)*3; return e
def arch(loc,rot,mt,w=1.0,h=1.6,d=.34,blk=.24,portal=None,runes=None,seed=0,broken=False):
    """masonry arch from bevelled voussoirs; opening w, springing at h-w/2"""
    rng=random.Random(seed); e=bpy.data.objects.new('arch',None); link(e); b4=set(bpy.data.objects); r=w/2; hs=h-r; n=max(2,round(hs/blk))
    for s in (-1,1):
        for i in range(n): box(blk*1.35*rng.uniform(.92,1.06),d*rng.uniform(.92,1.08),hs/n*.97,mt,(s*(r+blk*.62),0,i*hs/n),(0,0,rng.uniform(-4,4)),bv=.03)
        box(blk*1.75,d*1.25,.14,mt,(s*(r+blk*.62),0,0),bv=.03); box(blk*1.6,d*1.15,.10,mt,(s*(r+blk*.62),0,hs-.02),bv=.025)
    k=9
    for i in range(k):
        a=math.pi*(i+.5)/k
        if broken and i in(2,3): continue
        o=box(2*(r+blk*.5)*math.tan(math.pi/k/2)*1.0,d*rng.uniform(.95,1.1),blk*1.25*rng.uniform(.95,1.08),mt,((r)*math.cos(a),0,hs+.06+(r)*math.sin(a)),bv=.025); o.rotation_euler=(0,math.pi/2-a,0)
        if i==k//2: o.scale=(1.25,1.2,1.25)
    if portal:
        P=[(-r,0,.02),(r,0,.02)]+[(r*math.cos(math.pi*i/24),0,hs+.05+r*math.sin(math.pi*i/24)) for i in range(25)]; mesh('portal',P,[tuple(range(len(P)))],portal)
    if runes:
        for s in (-1,1):
            for i in range(n): o=text(rng.choice('ᚠᛟ◇OXVZ')if 0 else rng.choice('XVZOHN'),runes,.13,.002,0,loc=(s*(r+blk*.62),-d/2-.025,(i+.5)*hs/n),rot=(90,0,0))
    for o in set(bpy.data.objects)-b4-{e}: o.parent=e
    e.location=loc; e.rotation_euler=[math.radians(a) for a in rot]; return e
def portal_mat(name,c1,c2,st=3.0,scale=2.2):
    m=M(name); m.n.remove(m.b); tc=m.new('TexCoord'); n=m.new('TexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=2.2; m.link(tc.outputs['Object'],n.inputs[0]); r=m.new('ValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72; r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*c2,1); m.link(n.outputs[0],r.inputs[0]); e=m.new('Emission'); e.inputs[1].default_value=st; m.link(r.outputs[0],e.inputs[0]); m.link(e.outputs[0],m.out.inputs[0]); return m.m
def leaflet(loc,mt,s=.1): pass
def flowers(h,rim,n,cols,seed=0,ry=1.0,size=(.035,.06),hh=(.12,.26),mask=None,qr=(.1,.95),clumps=9,name='flw',centre='#ffd86a'):
    """clumped five-petal flowers on stems, merged into one mesh"""
    rng=np.random.default_rng(seed+500); V=[];F=[];K=[]; cs=[]; t=0
    while len(cs)<clumps and t<900:
        t+=1; a=rng.uniform(0,2*math.pi); q=math.sqrt(rng.uniform(qr[0]**2,qr[1]**2)); r=rim(a)*q; p=(r*math.cos(a),r*math.sin(a)*ry)
        if mask is None or mask(*p): cs.append((*p,rng.uniform(.12,.30),rng.integers(len(cols))))
    k=0;t=0; G=np.array(lin('#2f7a3c'))
    def add(vs,fs,c):
        o=len(V); V.extend(vs); K.extend(c if len(c)==len(vs) else [c]*len(vs)); F.extend([tuple(i+o for i in f) for f in fs])
    while k<n and t<n*20:
        t+=1; cx,cy_,s,ci=cs[rng.integers(len(cs))]; x,y=rng.normal(cx,s),rng.normal(cy_,s); a=math.atan2(y/ry,x)
        if math.hypot(x,y/ry)>rim(a)*.96 or (mask and not mask(x,y)): continue
        k+=1; z=h(x,y); H=rng.uniform(*hh); R=rng.uniform(*size); n_=Vector((rng.normal()*.35,-.45+rng.normal()*.3,1)).normalized(); u=n_.cross(Vector((0,1,.2))).normalized(); v=n_.cross(u); c=Vector((x+n_.x*.05,y+n_.y*.05,z+H)); col=np.array(lin(cols[ci if rng.random()<.8 else rng.integers(len(cols))])); w=.006
        add([Vector((x-w,y,z)),Vector((x+w,y,z)),c+Vector((w,0,0)),c-Vector((w,0,0))],[(0,1,2,3)],G)
        for s_ in(-1,1): b=Vector((x,y,z+H*rng.uniform(.2,.5))); d=Vector((s_*.05,rng.uniform(-.03,.03),.03)); add([b,b+d*.5+Vector((0,.012,.008)),b+d,b+d*.5-Vector((0,.012,-.008))],[(0,1,2,3)],G*1.2)
        a0=rng.uniform(0,6)
        for i in range(5):
            a=a0+i*2*math.pi/5; d=u*math.cos(a)+v*math.sin(a); e=u*-math.sin(a)+v*math.cos(a); add([c,c+d*R*.6+e*R*.42+n_*R*.22,c+d*R*1.12+e*R*.14+n_*R*.12,c+d*R*1.12-e*R*.14+n_*R*.12,c+d*R*.6-e*R*.42+n_*R*.22],[(0,1,2,3),(0,3,4,0)] if 0 else [(0,1,2,3)],[col*.55,col,col*1.15,col*1.15,col]); o=len(V)-5; F.append((o,o+3,o+4,o))
        q=len(V); add([c+n_*R*.16+u*R*.26*math.cos(a)+v*R*.26*math.sin(a) for a in(0,1.57,3.14,4.71)],[(0,1,2,3)],np.array(lin(centre)))
    Q=[];T3=[]
    for f in F:
        if len(set(f))==3: T3.append(tuple(dict.fromkeys(f)))
        else: Q.append(f)
    T3+= [(a,b,c) for a,b,c,d in Q]+[(a,c,d) for a,b,c,d in Q]
    o=fastmesh(name,np.array([tuple(p) for p in V]),T3,leaf_mat(name+str(seed),.3),np.clip(np.array(K),0,1)); o.data.shade_flat(); return o
