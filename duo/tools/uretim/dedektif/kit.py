import bpy,bmesh,numpy as np,math,os,sys,random
from mathutils import Vector,Matrix,Euler,noise as mn
S='/tmp/duo-uretim'; PH=S+'/art/ph'
CY=(0.10,0.62,1.0); PK=(1.0,0.16,0.48); GO=(1.0,0.56,0.14)
def lin(h): 
    h=h.lstrip('#'); return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (0,2,4))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'
    sc.render.threads_mode='FIXED'; sc.render.threads=2
    c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_prefilter='FAST'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'
    c.max_bounces=7; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=6; c.transparent_max_bounces=12; c.sample_clamp_indirect=4; c.sample_clamp_direct=0; c.caustics_reflective=False; c.caustics_refractive=False
    sc.render.film_transparent=True; sc.render.image_settings.media_type='IMAGE' if hasattr(sc.render.image_settings,'media_type') else None
    sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='16'
    sc.render.use_persistent_data=False; sc.view_settings.view_transform='Standard'
    return sc
def link(o,col=None): (col or bpy.context.scene.collection).objects.link(o); return o
# ---------- materials
class M:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.n.clear()
        s.out=s.n.new('ShaderNodeOutputMaterial'); s.b=s.n.new('ShaderNodeBsdfPrincipled'); s.t.links.new(s.b.outputs[0],s.out.inputs[0])
    def new(s,t,**k):
        n=s.n.new('ShaderNode'+t)
        for a,b in k.items(): setattr(n,a,b)
        return n
    def link(s,a,b): s.t.links.new(a,b)
    def set(s,**k):
        mp=dict(col='Base Color',rough='Roughness',metal='Metallic',spec='Specular IOR Level',emit='Emission Color',es='Emission Strength',trans='Transmission Weight',ior='IOR',alpha='Alpha',coat='Coat Weight',coatr='Coat Roughness',sheen='Sheen Weight',sss='Subsurface Weight',sssr='Subsurface Radius',ssss='Subsurface Scale')
        for a,b in k.items():
            i=s.b.inputs[mp[a]]
            if hasattr(b,'links'): s.link(b,i)
            else: i.default_value=(*b,1) if isinstance(b,tuple) and len(b)==3 and i.type=='RGBA' else b
        return s
def mat(name,col=(.5,.5,.5),rough=.5,**k): return M(name).set(col=col,rough=rough,**k).m
def glow(name,col,st=6,mixwhite=0.0):
    m=M(name); m.n.remove(m.b); e=m.new('Emission'); c=tuple(a*(1-mixwhite)+mixwhite for a in col); e.inputs[0].default_value=(*c,1); e.inputs[1].default_value=st; m.link(e.outputs[0],m.out.inputs[0]); return m.m
def glass(name,col,es=.5,rough=.08,core=None,ior=1.35,trans=.85):
    m=M(name); m.set(col=col,rough=rough,trans=trans,ior=ior,coat=.3)
    lw=m.new('LayerWeight'); lw.inputs[0].default_value=.35
    cr=m.new('ValToRGB'); cr.color_ramp.elements[0].color=(*(core or col),1); cr.color_ramp.elements[1].color=(*[min(1,c*1.0+.25) for c in col],1); m.link(lw.outputs['Facing'],cr.inputs[0]); m.set(emit=cr.outputs[0],es=es); return m.m
def img(path,nc=False):
    i=bpy.data.images.load(path,check_existing=True)
    if nc: i.colorspace_settings.name='Non-Color'
    return i
def tex(name,scale=1.0,tint=None,sat=1,val=1,rough=None,bump=.5,coords='Object',blend=.3,moss=None,mossamt=.5,hue=.5,disp=0,vary=.15,ao=True):
    """PolyHaven PBR, box projected"""
    d=f'{PH}/t/{name}/'; f=lambda k:next((d+k+e for e in('.jpg','.png') if os.path.exists(d+k+e)),None)
    m=M('t_'+name); tc=m.new('TexCoord'); mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(scale,)*3; m.link(tc.outputs[coords],mp.inputs[0])
    def T(p,nc):
        t=m.new('TexImage',projection='BOX',projection_blend=blend); t.image=img(p,nc); m.link(mp.outputs[0],t.inputs[0]); return t
    c=T(f('Diffuse'),False).outputs[0]
    h=m.new('HueSaturation'); h.inputs['Hue'].default_value=hue; h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; m.link(c,h.inputs['Color']); c=h.outputs[0]
    def mix(a,b,fac,mode='MIX'):
        x=m.new('Mix',data_type='RGBA',blend_type=mode); 
        for v,i in((fac,x.inputs[0]),(a,x.inputs[6]),(b,x.inputs[7])):
            if hasattr(v,'links'): m.link(v,i)
            else: i.default_value=(*v,1) if isinstance(v,tuple) else v
        return x.outputs[2]
    if tint: c=mix(c,tint,1.0,'MULTIPLY')
    if vary:
        ns=m.new('TexNoise'); ns.inputs['Scale'].default_value=1.1; m.link(tc.outputs[coords],ns.inputs[0]); mr=m.new('MapRange'); mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7; mr.inputs[3].default_value=1-vary*2; mr.inputs[4].default_value=1+vary; m.link(ns.outputs[0],mr.inputs[0]); 
        cc=m.new('CombineColor'); [m.link(mr.outputs[0],cc.inputs[i]) for i in range(3)]; c=mix(c,cc.outputs[0],1.0,'MULTIPLY')
    if ao:
        a=m.new('AmbientOcclusion',samples=4); a.inputs['Distance'].default_value=.35; r=m.new('MapRange'); r.inputs[3].default_value=.3; m.link(a.outputs[1],r.inputs[0]); cc=m.new('CombineColor'); [m.link(r.outputs[0],cc.inputs[i]) for i in range(3)]; c=mix(c,cc.outputs[0],1.0,'MULTIPLY')
    if moss:
        g=m.new('NewGeometry'); sp=m.new('SeparateXYZ'); m.link(g.outputs['Normal'],sp.inputs[0]); ns=m.new('TexNoise'); ns.inputs['Scale'].default_value=2.6; ns.inputs['Detail'].default_value=6; m.link(tc.outputs[coords],ns.inputs[0])
        ad=m.new('Math',operation='MULTIPLY_ADD'); ad.inputs[1].default_value=2.0; m.link(ns.outputs[0],ad.inputs[0]); m.link(sp.outputs[2],ad.inputs[2])
        mr=m.new('MapRange'); mr.inputs[1].default_value=2.05-mossamt*1.1; mr.inputs[2].default_value=2.35-mossamt*1.1; m.link(ad.outputs[0],mr.inputs[0]); c=mix(c,moss,mr.outputs[0])
    m.set(col=c)
    if rough is not None: m.set(rough=rough)
    elif f('Rough'): m.set(rough=T(f('Rough'),True).outputs[0])
    bp=m.new('Bump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.05
    if f('Displacement'): m.link(T(f('Displacement'),True).outputs[0],bp.inputs['Height']); m.link(bp.outputs[0],m.b.inputs['Normal'])
    return m.m
# ---------- geometry
def mesh(name,v,f,mt=None,smooth=True,col=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(map(int,p)) for p in f]); me.validate()
    if smooth: me.shade_smooth()
    if mt: me.materials.append(mt)
    o=bpy.data.objects.new(name,me); return link(o,col)
def fastmesh(name,V,F,mt=None,colors=None):
    V=np.asarray(V,np.float32); F=np.asarray(F,np.int32); k=F.shape[1]; me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype=np.int32)); me.update(calc_edges=True)
    if colors is not None: a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([colors,np.ones((len(V),1))],1).astype(np.float32).ravel())
    me.shade_smooth(); 
    if mt: me.materials.append(mt)
    return link(bpy.data.objects.new(name,me))
def bevel(o,w=.03,seg=3,sub=0,angle=35):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=math.radians(angle); b.harden_normals=False
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    o.data.shade_smooth(); 
    try: o.modifiers.new('wn','WEIGHTED_NORMAL').keep_sharp=True
    except Exception: pass
    return o
def T(o,loc=(0,0,0),rot=(0,0,0),sc=1):
    o.location=loc; o.rotation_euler=[math.radians(a) for a in rot]; o.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc; return o
def box(sx,sy,sz,mt,loc=(0,0,0),rot=(0,0,0),bv=.03,seg=3,base=True,taper=1):
    z0=0 if base else -sz/2; v=[]
    for z,k in((z0,1),(z0+sz,taper)):
        for x,y in((-1,-1),(1,-1),(1,1),(-1,1)): v.append((x*sx/2*k,y*sy/2*k,z))
    o=mesh('box',v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],mt)
    if bv: bevel(o,bv,seg)
    return T(o,loc,rot)
def lathe(prof,mt,n=48,loc=(0,0,0),rot=(0,0,0),sc=1,bv=0,sub=0):
    v=[];f=[]; P=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        j=(i+1)%n
        for k in range(P-1): f.append((i*P+k,j*P+k,j*P+k+1,i*P+k+1))
    o=mesh('lathe',v,f,mt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()
    if bv: bevel(o,bv,2)
    return T(o,loc,rot,sc)
def cyl(r,h,mt,loc=(0,0,0),rot=(0,0,0),n=40,r2=None,bv=.02): 
    r2=r if r2 is None else r2; o=lathe([(0,0),(r,0),(r2,h),(0,h)],mt,n); 
    if bv: bevel(o,bv,3)
    return T(o,loc,rot)
def sph(r,mt,loc=(0,0,0),sc=1,n=32,rot=(0,0,0)):
    me=bpy.data.meshes.new('sph'); bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=n//2,radius=r); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(mt); return T(link(bpy.data.objects.new('sph',me)),loc,rot,sc)
def torus(R,r,mt,loc=(0,0,0),rot=(0,0,0),n=64,k=14,sc=1):
    pr=[(R+r*math.cos(2*math.pi*i/k),r*math.sin(2*math.pi*i/k)) for i in range(k+1)]; return lathe(pr,mt,n,loc,rot,sc)
def tube(pts,r,mt,cyclic=False,res=8,smooth=True,radii=None,bz=4):
    cu=bpy.data.curves.new('tube','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=bz; cu.resolution_u=res; cu.use_fill_caps=True
    if smooth:
        s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.order_u=4; s.use_endpoint_u=True
    else: s=cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=1 if radii is None else radii[i]
    s.use_cyclic_u=cyclic; s.use_smooth=True; cu.materials.append(mt); return link(bpy.data.objects.new('tube',cu))
def ribbon(pts,widths,mt,up=(0,0,1),name='rib'):
    v=[];f=[]; P=[Vector(p) for p in pts]; n=len(P)
    for i in range(n):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized(); s=t.cross(Vector(up)).normalized(); w=widths[i] if hasattr(widths,'__len__') else widths
        v+= [P[i]-s*w/2,P[i]+s*w/2]
        if i: f.append((2*i-2,2*i-1,2*i+1,2*i))
    return mesh(name,v,f,mt)
def text(s,mt,size=1,depth=.08,bv=.02,font=None,loc=(0,0,0),rot=(0,0,0),align='CENTER'):
    c=bpy.data.curves.new('txt','FONT'); c.body=s; c.size=size; c.extrude=depth; c.bevel_depth=bv; c.bevel_resolution=4; c.align_x=align; c.align_y='CENTER'; c.font=bpy.data.fonts.load(font or S+'/art/baloo800c.ttf',check_existing=True); c.materials.append(mt); return T(link(bpy.data.objects.new('txt',c)),loc,rot)
def heart_pts(n=64,s=1):
    P=[]
    for i in range(n):
        t=2*math.pi*i/n; P.append((s*16*math.sin(t)**3/16, s*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16))
    return P
def heart(s,d,mt,loc=(0,0,0),rot=(90,0,0),puff=True):
    """puffy heart: layered outline"""
    P=heart_pts(72,1); v=[];f=[]; L=14; cy=.12
    rings=[]
    for k in range(2*L+1):
        a=math.pi*k/(2*L)-math.pi/2; r=math.cos(a)**.55 if puff else 1; z=math.sin(a)*d; r=max(r,0.0)
        rings.append(len(v))
        for x,y in P: v.append((x*r*s,(y-cy)*r*s+cy*s*0+0,z))
    n=len(P)
    for k in range(2*L):
        for i in range(n): j=(i+1)%n; f.append((k*n+i,k*n+j,(k+1)*n+j,(k+1)*n+i))
    o=mesh('heart',v,f,mt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth(); s_=o.modifiers.new('s','SUBSURF'); s_.levels=s_.render_levels=1
    return T(o,loc,rot)
# ---------- noise helpers
def fbm(p,oct=4): return mn.fractal(Vector(p),1.0,2.0,oct)
# ---------- PolyHaven models
_c={}
def ph(name,want=None):
    """list of (mesh) normalised: base at z=0 centred, height kept; cached"""
    if name not in _c:
        before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/m/{name}/{name}.gltf'); new=[o for o in bpy.data.objects if o not in before]
        bpy.context.view_layer.update(); R=[]
        for o in sorted([o for o in new if o.type=='MESH'],key=lambda o:o.name):
            me=o.data.copy(); me.transform(o.matrix_world); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); a,b=co.min(0),co.max(0); R.append([o.name,me,a,b])
        for o in new: bpy.data.objects.remove(o,do_unlink=True)
        _c[name]=R; print('PH',name,[(r[0],[round(float(x),2) for x in r[3]-r[2]],len(r[1].polygons)) for r in R],flush=True)
    return _c[name]
def secim(name,R,idx):
    # bavul: gövde+toka+kulp+kapak bir arada
    if name=='vintage_suitcase': k=0 if idx in(0,1,2,3) and idx!=1 else 4; return R[k:k+4]
    return [R[idx%len(R)]]
def put(name,loc=(0,0,0),rot=0,size=None,scale=1,idx=None,axis=2,tilt=(0,0),mtl=None,whole=False,sink=0,center=False):
    """place model idx (or whole set) scaled so that extent on axis = size"""
    R=ph(name); sel=R if (whole or idx is None) else secim(name,R,idx)
    a=np.min([r[2] for r in sel],0); b=np.max([r[3] for r in sel],0); k=size/float((b-a)[axis]) if size else 1
    k3=np.array([k]*3)*np.array(scale if hasattr(scale,'__len__') else [scale]*3)
    e=bpy.data.objects.new('e_'+name,None); link(e); e.location=loc; e.rotation_euler=(math.radians(tilt[0]),math.radians(tilt[1]),math.radians(rot)); e.scale=k3
    for n,me,_,_ in sel:
        o=bpy.data.objects.new(n,me); link(o); o.parent=e; o.location=(-(a[0]+b[0])/2,-(a[1]+b[1])/2,-a[2]-sink if not center else -(a[2]+b[2])/2)
        if mtl: 
            o.data=me=me.copy(); me.materials.clear(); me.materials.append(mtl)
    return e
def tone(name,val=1,sat=1,tint=None,hue=.5,emit=0):
    """tweak PH materials in place"""
    done=set()
    for r in ph(name):
        for m in r[1].materials:
            if not m or m.name in done: continue
            done.add(m.name); t=m.node_tree; b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if not b: continue
            i=b.inputs['Base Color']; h=t.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value=val; h.inputs['Saturation'].default_value=sat; h.inputs['Hue'].default_value=hue
            if i.is_linked: t.links.new(i.links[0].from_socket,h.inputs['Color'])
            else: h.inputs['Color'].default_value=i.default_value
            s=h.outputs[0]
            if tint: x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*tint,1); t.links.new(s,x.inputs[6]); s=x.outputs[2]
            t.links.new(s,i)
# ---------- floating island
def island(R=3.0,depth=2.7,seed=1,top=None,rock=None,ry=1.0,irregular=.10,flat=.04,boulders=9,boulder_mat=None,hfun=None,edge=.16):
    """returns (surface height function, rim radius function)"""
    depth*=1.32; rng=np.random.default_rng(abs(seed)); off=Vector((seed*7.3,seed*3.1,seed*1.7))
    def rim(a): 
        d=Vector((math.cos(a),math.sin(a),0)); return R*(1+irregular*(1.3*mn.noise(d*1.3+off)+.7*mn.noise(d*3.1+off)+.3*mn.noise(d*8+off)))
    def h(x,y):
        a=math.atan2(y/ry,x); q=math.hypot(x,y/ry)/rim(a); z=flat*2*mn.noise(Vector((x*.7,y*.7,seed)))+flat*mn.noise(Vector((x*2.1,y*2.1,seed+4)))
        if hfun: z+=hfun(x,y)
        return z-edge*max(0,(q-.86)/.14)**2
    N=220; tr=26; br=70; v=[];f=[];mi=[]
    v.append((0,0,h(0,0)))
    for k in range(1,tr+1):
        q=k/tr
        for i in range(N): a=2*math.pi*i/N; r=rim(a)*q; x,y=r*math.cos(a),r*math.sin(a)*ry; v.append((x,y,h(x,y)))
    for k in range(1,br+1):
        t=k/br
        for i in range(N):
            a=2*math.pi*i/N; d=Vector((math.cos(a),math.sin(a),0)); q=(1-t)**.82
            dep=depth*(.78+.42*mn.noise(d*1.7+off*2))
            z=-edge-.02-dep*t**1.05
            r=rim(a)*q
            # vertical ridges + chunky strata
            rd=1-abs(mn.noise(Vector((d.x*3.2,d.y*3.2,z*.35))+off)); st=mn.voronoi(Vector((d.x*2.4,d.y*2.4,z*1.1))+off)[0]; c=(st[1]-st[0])
            r+= R*min(1,t*9)*q*(.16*(rd-.75)+.30*(min(c,.35)-.17)+.05*mn.noise(Vector((d.x*9,d.y*9,z*3))+off))
            x,y=r*math.cos(a),r*math.sin(a)*ry
            v.append((x,y,z+.10*min(1,t*6)*mn.noise(Vector((x*2,y*2,z*2)))))
    for i in range(N): f.append((0,1+i,1+(i+1)%N)); mi.append(0)
    for k in range(tr+br-1):
        for i in range(N): j=(i+1)%N; b=1+k*N; f.append((b+i,b+N+i,b+N+j,b+j)); mi.append(0 if k<tr-1+1 else 1)
    o=mesh('island',v,f); o.data.materials.append(top); o.data.materials.append(rock); o.data.polygons.foreach_set('material_index',mi)
    for i in range(boulders*2):
        t=[.08,.27,.48,.72][i*4//(boulders*2)]+rng.uniform(-.07,.07); a=2.399*i+rng.uniform(-.3,.3)
        r=rim(a)*(1-t)**.82*rng.uniform(.66,.84); s=R*rng.uniform(.27,.42)*(1-.62*t)
        put(['namaqualand_boulder_03','namaqualand_boulder_04'][i%2],(r*math.cos(a),r*math.sin(a)*ry,-edge-.12-s*.42-depth*t*.92),rng.uniform(0,360),size=s*1.25,axis=0,scale=(.85,.85,1.75),tilt=(rng.uniform(-28,28)+180*(i%3==0),rng.uniform(-22,22)),mtl=boulder_mat or rock,center=True)
    # small floating debris
    for i in range(6):
        a=rng.uniform(0,2*math.pi); r=R*rng.uniform(.75,1.12); s=rng.uniform(.1,.3)
        put('namaqualand_boulder_03',(r*math.cos(a),r*math.sin(a)*ry,-depth*rng.uniform(.30,.78)),rng.uniform(0,360),size=s,axis=0,scale=(1,1,1.5),tilt=(rng.uniform(0,360),rng.uniform(0,90)),mtl=boulder_mat or rock)
    return h,rim
def grass_mat(name='grass',tip=1.0):
    m=M(name); a=m.new('VertexColor',layer_name='Col'); m.set(col=a.outputs[0],rough=.55,spec=.3,sheen=.0)
    tr=m.new('BsdfTranslucent'); m.link(a.outputs[0],tr.inputs[0]); mx=m.new('MixShader'); mx.inputs[0].default_value=.35; m.link(m.b.outputs[0],mx.inputs[1]); m.link(tr.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.out.inputs[0]); return m.m
def grass(h,rim,ry=1.0,n=26000,H=.16,seed=0,cols=('#1f5a38','#3f8f4a','#8fc45a'),mask=None,W=.016,edge=1.0,clump=.5,region=None):
    rng=np.random.default_rng(abs(seed)); V=[];F=[];Cc=[]; c0,c1,c2=[np.array(lin(c)) for c in cols]; made=0; tries=0
    while made<n and tries<n*5:
        tries+=1
        if region: x,y=region(rng)
        else:
            a=rng.uniform(0,2*math.pi); q=math.sqrt(rng.random())*edge; r=rim(a)*q; x,y=r*math.cos(a),r*math.sin(a)*ry
        cl=mn.noise(Vector((x*1.6,y*1.6,seed+.5)))*.5+.5
        if rng.random()<clump*(1-cl): continue
        k=1.0
        if mask:
            k=mask(x,y)
            if k<=0 or rng.random()>k: continue
        made+=1; z=h(x,y)-.01; hh=H*rng.uniform(.5,1.25)*(.55+.9*cl)*(.45+.55*k); w=W*rng.uniform(.7,1.4); t=rng.uniform(0,2*math.pi); b=rng.uniform(.15,.6)*hh; dx,dy=math.cos(t),math.sin(t); sx,sy=-dy*w,dx*w; i=len(V)
        g=rng.uniform(-.12,.12)+cl*.35
        for q,wq in((0,1),(.5,.75),(1,.05)):
            bx,by=x+dx*b*q*q,y+dy*b*q*q; bz=z+hh*q*(1-.12*q); V.append((bx-sx*wq,by-sy*wq,bz)); V.append((bx+sx*wq,by+sy*wq,bz)); c=(c0*(1-q)+c1*q) if q<=.5 else c1*.4+c2*.6; c=(c if q<=.5 else c)*(1+g); Cc+=[c,c]
        F+= [(i,i+1,i+3,i+2),(i+2,i+3,i+5,i+4)]
    return fastmesh('grass',V,F,grass_mat('grass%d'%seed),np.clip(np.array(Cc),0,1))
def scatter(names,h,rim,n,size,ry=1.0,seed=0,mask=None,qr=(0,.95),axis=2,idxs=None,tilt=8):
    rng=np.random.default_rng(abs(seed)); k=0; t=0
    while k<n and t<n*40:
        t+=1; a=rng.uniform(0,2*math.pi); q=math.sqrt(rng.uniform(qr[0]**2,qr[1]**2)); r=rim(a)*q; x,y=r*math.cos(a),r*math.sin(a)*ry
        if mask and not mask(x,y): continue
        nm=names[rng.integers(len(names))]; put(nm,(x,y,h(x,y)-.01),rng.uniform(0,360),size=rng.uniform(*size),axis=axis,idx=int(rng.integers(len(ph(nm)))) if idxs is None else int(rng.choice(idxs)),tilt=(rng.uniform(-tilt,tilt),rng.uniform(-tilt,tilt))); k+=1
def crystal(loc,h,r,mt,rot=(0,0,0),n=6,seed=0):
    rng=random.Random(seed); v=[];f=[]
    A=[2*math.pi*(i+rng.uniform(-.18,.18))/n for i in range(n)]
    for z,k in((0,.72),(h*.72,1),): v+=[(r*k*math.cos(a)*rng.uniform(.9,1.1),r*k*math.sin(a)*rng.uniform(.9,1.1),z+(rng.uniform(-.05,.05)*h if z else 0)) for a in A]
    v+=[(r*rng.uniform(-.25,.25),r*rng.uniform(-.25,.25),h)]
    for i in range(n): j=(i+1)%n; f+=[(i,j,n+j,n+i),(n+i,n+j,2*n)]
    f.append(tuple(range(n))[::-1]); o=mesh('cr',v,f,mt,smooth=False); b=o.modifiers.new('b','BEVEL'); b.width=r*.05; b.segments=2; return T(o,loc,rot)
def cluster(loc,mt,n=6,h=(.4,1.1),r=(.07,.16),spread=.28,lean=26,seed=0,dirn=1):
    rng=random.Random(seed)
    for i in range(n):
        a=2*math.pi*i/n+rng.uniform(-.4,.4); q=0 if i==0 else rng.uniform(.4,1); k=rng.uniform(*h)*(1.0 if i==0 else .8*(1-.35*q)) if i else h[1]; L=lean*q
        crystal((loc[0]+math.cos(a)*spread*q,loc[1]+math.sin(a)*spread*q,loc[2]-.04*dirn),k,rng.uniform(*r)*(1.25 if i==0 else 1),mt,rot=((180 if dirn<0 else 0)+math.degrees(0)-L*math.sin(a),L*math.cos(a),rng.uniform(0,60)),seed=seed*31+i)
def sparkles(n,box_,mts,size=(.012,.035),seed=0):
    rng=random.Random(seed)
    for i in range(n): sph(rng.uniform(*size),mts[i%len(mts)],[rng.uniform(*b) for b in box_],n=10)
# ---------- light rig, shared by the whole collection
def rig(fill=1.0,cy=1.0,pk=1.0,go=1.0,top=1.0,world=.30,tz=.25,span=8.0,elev=26,wcol='#5a6bd0'):
    sc=bpy.context.scene
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background'] if 'Background' in w.node_tree.nodes else w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(*lin(wcol),1); bg.inputs[1].default_value=world
    def area(name,loc,size,col,e,tgt=(0,0,.3)):
        l=bpy.data.lights.new(name,'AREA'); l.size=size; l.color=col; l.energy=e; o=link(bpy.data.objects.new(name,l)); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
    area('cyan',(-6.5,-1.8,3.2),3.2,(.18,.66,1.0),900*cy)
    area('pink',(6.5,-1.4,3.0),3.2,(1.0,.22,.52),900*pk)
    area('gold',(1.5,6.5,5.5),2.4,(1.0,.62,.25),1000*go)
    area('key',(-2.0,-6.5,7.5),4.5,(.93,.92,1.0),520*fill)
    area('under',(0,-4.0,-6.0),4.0,(.45,.32,1.0),260*fill,(0,0,-1))
    area('topf',(0,0,9),4.5,(.75,.82,1.0),260*top)
    c=bpy.data.cameras.new('cam'); c.lens=85; c.sensor_width=36; o=link(bpy.data.objects.new('cam',c)); D=span*85/36
    e=math.radians(elev); az=math.radians(-90+0); o.location=(D*math.cos(e)*math.cos(az),D*math.cos(e)*math.sin(az),tz+D*math.sin(e)); o.rotation_euler=(Vector((0,0,tz))-o.location).to_track_quat('-Z','Y').to_euler(); sc.camera=o
    return area
def plight(loc,col,e,r=.08):
    l=bpy.data.lights.new('pt','POINT'); l.color=col; l.energy=e; l.shadow_soft_size=r; o=link(bpy.data.objects.new('pt',l)); o.location=loc; return o
def tonpy(p):
    i=bpy.data.images.load(p); w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); np.save(p[:-4]+'.npy',a.reshape(h,w,4)[::-1,:,[2,1,0,3]].astype(np.float16)); bpy.data.images.remove(i); os.remove(p)
def render(name,q):
    sc=bpy.context.scene; res,sp={'l':(512,20),'m':(720,40),'h':(900,48)}[q]; sc.render.resolution_x=sc.render.resolution_y=res; sc.cycles.samples=sp; sc.render.filepath=f'{S}/art/out/{name}_{q}.exr'; os.makedirs(S+'/art/out',exist_ok=True)
    import time; t=time.time(); bpy.ops.render.render(write_still=True); tonpy(sc.render.filepath); print('RENDER',name,q,round(time.time()-t,1),'s',flush=True)
