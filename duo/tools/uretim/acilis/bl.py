"""Ortak Blender yardımcıları: ada paketindeki modelleri ve karakterleri içeri alır."""
import bpy,json,math,numpy as np,os
from mathutils import Matrix,Vector
from ortak import *
D=os.path.dirname(os.path.abspath(__file__)); EX=D+'/ex/'; PH=D+'/../dedektif/ph/'; ART=os.path.realpath(D+'/web')+'/assets/games/island/'
IX=json.load(open(EX+'index.json'))
def reset(samples=48,scale=1.0,threads=3):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; sc.render.threads_mode='FIXED'; sc.render.threads=threads
    c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.025; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=3; c.transmission_bounces=3; c.transparent_max_bounces=24; c.sample_clamp_indirect=3; c.sample_clamp_direct=12; c.caustics_reflective=False; c.caustics_refractive=False
    r=sc.render; r.resolution_x=W; r.resolution_y=H; r.resolution_percentage=int(scale*100); r.film_transparent=True; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='16'; sc.view_settings.view_transform='Standard'
    cam=bpy.data.cameras.new('k'); o=bpy.data.objects.new('k',cam); sc.collection.objects.link(o); sc.camera=o; o.location=CAM; o.rotation_euler=(math.pi/2,0,0); cam.sensor_fit='HORIZONTAL'; cam.angle=math.radians(HF); cam.shift_y=-(H*.5-HOR)/W; cam.clip_end=3000
    return sc
def img(p,nc=False):
    i=bpy.data.images.load(p,check_existing=True)
    if nc: i.colorspace_settings.name='Non-Color'
    return i
class Mt:
    def __init__(s,n):
        s.m=bpy.data.materials.new(n); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.n.clear(); s.o=s.n.new('ShaderNodeOutputMaterial'); s.b=s.n.new('ShaderNodeBsdfPrincipled'); s.l(s.b.outputs[0],s.o.inputs[0])
    def new(s,t,**k):
        x=s.n.new('ShaderNode'+t)
        for a,b in k.items(): setattr(x,a,b)
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def put(s,sock,v):
        if hasattr(v,'links') and hasattr(v,'is_output'): s.l(v,sock)
        else: sock.default_value=(*v,1) if isinstance(v,(tuple,list)) and len(v)==3 and sock.type=='RGBA' else v
    def set(s,**k):
        mp=dict(col='Base Color',rough='Roughness',metal='Metallic',spec='Specular IOR Level',emit='Emission Color',es='Emission Strength',trans='Transmission Weight',ior='IOR',alpha='Alpha',coat='Coat Weight',sheen='Sheen Weight',sheenr='Sheen Roughness',sss='Subsurface Weight',ssss='Subsurface Scale',normal='Normal',aniso='Anisotropic')
        for a,v in k.items(): s.put(s.b.inputs[mp[a]],v)
        return s
    def math(s,op,a,b=None,c=None,clamp=False):
        x=s.new('Math',operation=op,use_clamp=clamp)
        for i,v in enumerate((a,b,c)):
            if v is not None: s.put(x.inputs[i],v)
        return x.outputs[0]
    def mix(s,a,b,f,mode='MIX'):
        x=s.new('Mix',data_type='RGBA',blend_type=mode); s.put(x.inputs[0],f); s.put(x.inputs[6],a); s.put(x.inputs[7],b); return x.outputs[2]
    def attr(s,n): return s.new('Attribute',attribute_name=n)
    def tex(s,p,nc=False,vec=None,proj=None):
        x=s.new('TexImage'); x.image=img(p,nc)
        if proj: x.projection='BOX'; x.projection_blend=.3
        if vec is not None: s.l(vec,x.inputs[0])
        return x
def mesh(n,v,f,mats=(),smooth=True,uv=None,attrs=None,mi=None,nor=None):
    me=bpy.data.meshes.new(n); v=np.asarray(v,'f4'); f=np.asarray(f,'i4'); k=f.shape[1]; me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,k)); 
    try: me.polygons.foreach_set('loop_total',np.full(len(f),k))
    except Exception: pass
    if mi is not None: me.polygons.foreach_set('material_index',np.asarray(mi,'i4'))
    me.polygons.foreach_set('use_smooth',np.full(len(f),smooth))
    if uv is not None: u=me.uv_layers.new(name='uv'); u.data.foreach_set('uv',np.asarray(uv,'f4')[f.ravel()].ravel())
    for a,b in (attrs or {}).items(): t=me.attributes.new(a,'FLOAT_COLOR','POINT'); t.data.foreach_set('color',np.asarray(b,'f4').ravel())
    me.update(calc_edges=True); 
    if nor is not None and smooth: me.normals_split_custom_set_from_vertices(np.asarray(nor,'f4'))
    for m in mats: me.materials.append(m)
    return me
def obj(me,mat=None,col=None):
    o=bpy.data.objects.new(me.name if hasattr(me,'name') else 'o',me); (col or bpy.context.scene.collection).objects.link(o)
    if mat is not None: o.matrix_world=mat
    return o
def s2l(c): c=np.asarray(c,'f4'); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
B=lambda p:np.stack([-p[:,0],p[:,2],p[:,1]],1) # three (+z ileri, y yukarı) → Blender (y uzak, z yukarı)
# ---- katı malzemeler: 12 doku katmanı
_solid={}
def katmanlar():
    from PIL import Image
    if os.path.exists(D+'/tx/d11.png'): return
    a=Image.open(ART+'detail.webp').convert('RGB'); b=Image.open(ART+'detail2.webp').convert('RGB'); n=a.width//3
    for l in range(9): a.crop((l%3*n,l//3*n,l%3*n+n,l//3*n+n)).save(f'{D}/tx/d{l}.png')
    m=b.width//3
    for l in range(3): b.crop((l*m,0,l*m+m,b.height)).save(f'{D}/tx/d{9+l}.png')
def solid(l,em=2.2):
    if l in _solid: return _solid[l]
    katmanlar(); m=Mt(f'k{l}'); c=m.attr('col').outputs[0]; q=m.attr('mat'); sp=m.new('SeparateColor'); m.l(q.outputs[0],sp.inputs[0])
    if l:
        t=m.tex(f'{D}/tx/d{l}.png',True); u=m.new('UVMap'); u.uv_map='uv'; m.l(u.outputs[0],t.inputs[0]); two=m.mix(t.outputs[0],(2,2,2),1.0,'MULTIPLY'); al=m.mix(c,two,.92,'MULTIPLY'); bp=m.new('Bump'); bp.inputs[0].default_value=.35; bp.inputs[1].default_value=.03; m.l(t.outputs[0],bp.inputs['Height']); m.set(normal=bp.outputs[0])
    else: al=c
    m.set(col=al,rough=sp.outputs[1],emit=al,es=m.math('MULTIPLY',sp.outputs[2],em*3)); _solid[l]=m.m; return m.m
_leaf=[]
def leaf():
    if _leaf: return _leaf[0]
    m=Mt('yaprak'); u=m.new('UVMap'); u.uv_map='uv'; from PIL import Image
    if not os.path.exists(D+'/tx/leaf.png'): Image.open(ART+'leaf.webp').save(D+'/tx/leaf.png')
    t=m.tex(D+'/tx/leaf.png'); m.l(u.outputs[0],t.inputs[0]); c=m.attr('col').outputs[0]; sp=m.new('SeparateColor'); m.l(t.outputs[0],sp.inputs[0]); ye=m.math('MULTIPLY_ADD',m.math('SUBTRACT',sp.outputs[0],sp.outputs[2]),2.6,-.28,True); al=m.mix(t.outputs[0],m.mix(c,(1,1,1),ye),1.0,'MULTIPLY'); al=m.mix(al,(1.12,1.12,1.12),1.0,'MULTIPLY')
    q=m.attr('mat'); s2=m.new('SeparateColor'); m.l(q.outputs[0],s2.inputs[0])
    d=m.new('BsdfDiffuse'); tr=m.new('BsdfTranslucent'); m.l(al,d.inputs[0]); m.l(al,tr.inputs[0]); mx=m.new('MixShader'); mx.inputs[0].default_value=.38; m.l(d.outputs[0],mx.inputs[1]); m.l(tr.outputs[0],mx.inputs[2]); em=m.new('Emission'); m.l(al,em.inputs[0]); m.l(m.math('MULTIPLY',s2.outputs[2],2.),em.inputs[1]); ad=m.new('AddShader'); m.l(mx.outputs[0],ad.inputs[0]); m.l(em.outputs[0],ad.inputs[1])
    tp=m.new('BsdfTransparent'); a=m.new('MixShader'); m.l(m.math('GREATER_THAN',t.outputs[1],.42),a.inputs[0]); m.l(tp.outputs[0],a.inputs[1]); m.l(ad.outputs[0],a.inputs[2]); m.l(a.outputs[0],m.o.inputs[0]); m.n.remove(m.b); _leaf.append(m.m); return m.m
_me={}
def al(n):
    if n in _me: return _me[n]
    out=[]
    for k in IX[n]['g']:
        nv,ni=IX[n]['g'][k]; r=lambda a,t:np.fromfile(f'{EX}{n}.{k}.{a}',t); P=B(r('pos','f4').reshape(-1,3)); N=B(r('nor','i1').reshape(-1,4)[:,:3].astype('f4')); C=r('col','u1').reshape(-1,4)/255.; M=r('mat','u1').reshape(-1,4)/255.; U=r('uv','f4').reshape(-1,2).copy(); U[:,1]=1-U[:,1]; F_=r('ix','u2').reshape(-1,3).astype('i4')
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-6; ao=C[:,3:4]; col=np.concatenate([s2l(C[:,:3])*(.35+.65*ao),ao],1); 
        if k=='s':
            lay=np.round(M[:,0]*255).astype(int)[F_[:,0]]; ul=sorted(set(lay)); mi=np.array([ul.index(x) for x in lay]); mats=[solid(x) for x in ul]; mt=np.stack([M[:,0],M[:,1],M[:,2],M[:,3]],1)
        else: mats=[leaf()]; mi=np.zeros(len(F_),int); mt=M
        out.append(mesh(f'{n}_{k}',P,F_,mats,True,U,{'col':col,'mat':mt},mi,N))
    _me[n]=out; return out
def koy(n,x,y,z=0,rot=0,k=1.0,tilt=(0,0),isik=1.0):
    """rot: derece; 0 = nesnenin önü kameraya bakar"""
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot+180),4,'Z')@Matrix.Rotation(math.radians(tilt[0]),4,'X')@Matrix.Rotation(math.radians(tilt[1]),4,'Y')@Matrix.Scale(k,4); os_=[obj(m,M) for m in al(n)]
    if isik:
        for l in IX[n]['meta'].get('lights',[])[:14]: p=M@Vector((-l[0],l[2],l[1])); isikk(p,l[3]*isik*k*k*8,lin(l[5]),.12*k)
    return os_
def isikk(p,w,c,r=.1):
    d=bpy.data.lights.new('i','POINT'); d.energy=w; d.color=c; d.shadow_soft_size=r; o=bpy.data.objects.new('i',d); bpy.context.scene.collection.objects.link(o); o.location=p; o.visible_camera=False; o.visible_glossy=False; return o
def gunes(az,el,w,c,ang=2):
    d=bpy.data.lights.new('g','SUN'); d.energy=w; d.color=c; d.angle=math.radians(ang); o=bpy.data.objects.new('g',d); bpy.context.scene.collection.objects.link(o); v=Vector((math.sin(math.radians(az))*math.cos(math.radians(el)),math.cos(math.radians(az))*math.cos(math.radians(el)),math.sin(math.radians(el)))); o.rotation_euler=v.to_track_quat('Z','Y').to_euler(); return o
def dunya(k=1.0,cevre='cevre.hdr'):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; t=w.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputWorld'); b=t.nodes.new('ShaderNodeBackground'); e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=img(D+'/tx/'+cevre); b.inputs[1].default_value=k; m=t.nodes.new('ShaderNodeMapping'); c=t.nodes.new('ShaderNodeTexCoord'); m.inputs['Rotation'].default_value=(0,0,math.radians(-90)); t.links.new(c.outputs['Generated'],m.inputs[0]); t.links.new(m.outputs[0],e.inputs[0]); t.links.new(e.outputs[0],b.inputs[0]); t.links.new(b.outputs[0],o.inputs[0]); return b
def pbr(name,scale=1.0,tint=(1,1,1),val=1.0,sat=1.0,rough=None,bump=.6,rot=0):
    d=f'{PH}t/{name}/'; m=Mt(name); tc=m.new('TexCoord'); mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(scale,)*3; mp.inputs['Rotation'].default_value=(0,0,math.radians(rot)); m.l(tc.outputs['Object'],mp.inputs[0]); v=mp.outputs[0]
    f=lambda k:next((d+k+e for e in('.jpg','.png') if os.path.exists(d+k+e)),None)
    h=m.new('HueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; m.l(m.tex(f('Diffuse'),False,v,1).outputs[0],h.inputs['Color']); c=m.mix(h.outputs[0],tint,1.0,'MULTIPLY'); m.col=c; m.vec=v; m.set(col=c,rough=rough if rough is not None else m.tex(f('Rough'),True,v,1).outputs[0])
    bp=m.new('Bump'); bp.inputs[0].default_value=bump; bp.inputs[1].default_value=.02; 
    if f('Displacement'): m.l(m.tex(f('Displacement'),True,v,1).outputs[0],bp.inputs['Height'])
    m.bump=bp; m.set(normal=bp.outputs[0]); return m
def yaz(sc,p): sc.render.filepath=p; bpy.ops.render.render(write_still=True); np.save(p[:-4]+'.npy',oku(p))
def oku(p):
    i=bpy.data.images.load(p); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,'f4'); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1]
