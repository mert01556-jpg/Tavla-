import sys,os,math,json; sys.path.insert(0,'/tmp/duo-uretim/dedektif/src')
import bpy,bmesh,numpy as np,cv2
import mh
from mathutils import Vector
D='/tmp/duo-uretim/dedektif'; TX=mh.A+'textures/'
def lin(h):
    h=h.lstrip('#'); return tuple((lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)(int(h[i:i+2],16)/255) for i in (0,2,4))
# ---------------------------------------------------------------- geometri
_,A0=mh.pack('base.pack'); W_OFF,W_B,W_V=A0['wOff'],A0['wBone'],A0['wVal']
P0,F0,FU0,UV0,REG,META=mh.base(); BN=[b['name'] for b in META['bones']]; PAR={b['name']:b['parent'] for b in META['bones']}
def bone_w(pred):
    ids={i for i,n in enumerate(BN) if pred(n)}; v=np.repeat(np.arange(len(P0)),np.diff(W_OFF.astype(np.int64))); m=np.isin(W_B,list(ids)); r=np.zeros(len(P0)); np.add.at(r,v[m],W_V[m]); return r
def desc(n,root):
    while n:
        if n==root: return True
        n=PAR.get(n)
    return False
J=lambda P,n:P[META['joints'][n]].mean(0)
def rotz(P,w,c,a):
    d=P-c; ca,sa=math.cos(a),math.sin(a); q=np.stack([d[:,0]*ca-d[:,1]*sa,d[:,0]*sa+d[:,1]*ca,d[:,2]],1)+c; return P+(q-P)*w[:,None]
WARM={s:bone_w(lambda n,s=s:desc(n,'upperarm01.'+s)) for s in 'LR'}; WCLAV={s:bone_w(lambda n,s=s:desc(n,'clavicle.'+s)) for s in 'LR'}
WHEAD=bone_w(lambda n:desc(n,'head')); WNECK=bone_w(lambda n:desc(n,'neck01'))
def smooth(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def stylise(P,sp):
    for s,sg in(('L',1),('R',-1)): P=rotz(P,WARM[s],J(P,'upperarm01.'+s+'____head'),-sg*sp.get('arm',.62)); 
    P=P.copy(); hp=J(P,'head____head'); k=sp.get('headk',1.20)
    w=smooth(P[:,1],hp[1]-.55,hp[1]+.05)*(np.abs(P[:,0])<1.6); P+= (P-hp)*(k-1)*w[:,None]
    P[:,1]+=0; ek=sp.get('eyek',1.34)
    for s in 'LR':
        c=J(P,f'eye.{s}____head'); c=c.copy(); d=P-c; r=np.sqrt((d[:,0]/1.12)**2+d[:,1]**2+(np.minimum(d[:,2],0)*.6+np.maximum(d[:,2],0)*.35)**2); f=1-smooth(r,.20,.52); out=np.clip(d[:,0]*(1 if s=='L' else -1)-.16,0,1); f=f*(1-.55*smooth(out,0,.22))
        P[:,0]+=d[:,0]*(ek-1)*f*.98; P[:,1]+=d[:,1]*(ek-1)*f*1.08; P[:,2]+=(d[:,2])*(ek-1)*f*.62
        P[:,0]+=(1 if s=='L' else -1)*.03*f
    hb=P[:13380]; ann=np.zeros(len(hb))
    for s in 'LR':
        c=J(P,f'eye.{s}____head'); d=hb-c; r=np.linalg.norm(d*[.9,1,.6],axis=1); ann=np.maximum(ann,smooth(r,.38,.50)*(1-smooth(r,.80,1.05))*(hb[:,2]>c[2]-.6))
    P[:13380]=lap_smooth(hb,F0,5,.55,ann); return P
def lap_smooth(V,F,it=2,l=.5,mask=None):
    n=len(V); e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]); e=np.concatenate([e,e[:,::-1]]); c=np.bincount(e[:,0],minlength=n)[:,None].clip(1)
    for _ in range(it):
        s=np.zeros_like(V); np.add.at(s,e[:,0],V[e[:,1]]); q=s/c; q[c[:,0]==0]=V[c[:,0]==0]; m=l if mask is None else (l*mask)[:,None]; V=V+(q-V)*m
    return V
S2B=lambda V:np.stack([V[:,0],-V[:,2],V[:,1]],1)   # y-up -> blender z-up, yüz -y'ye bakar
def mk(name,V,F,FU=None,UV=None,mat=None,sub=0,yup=True,FS=None,solid=0,colors=None):
    V=S2B(np.asarray(V,np.float32)) if yup else np.asarray(V,np.float32)
    faces=[tuple(f[:3]) if (FS is not None and FS[i]==3) else tuple(f) for i,f in enumerate(F.tolist())]
    me=bpy.data.meshes.new(name); me.from_pydata(V.tolist(),[],faces)
    if FU is not None:
        u=me.uv_layers.new(name='UV'); idx=np.concatenate([FU[i][:len(f)] for i,f in enumerate(faces)]); u.data.foreach_set('uv',UV[idx].astype(np.float32).ravel())
    if colors is not None:
        for k,c in colors.items(): a=me.attributes.new(k,'FLOAT','POINT'); a.data.foreach_set('value',c.astype(np.float32))
    me.shade_smooth(); 
    if mat: me.materials.append(mat)
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if solid: s=o.modifiers.new('so','SOLIDIFY'); s.thickness=solid; s.offset=1
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=s.render_levels=sub
    return o
def clean(o,dele=None):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
    if dele is not None and len(dele): bmesh.ops.delete(bm,geom=[bm.verts[i] for i in dele if i<len(bm.verts)],context='VERTS')
    lo=[v for v in bm.verts if not v.link_faces]; bmesh.ops.delete(bm,geom=lo,context='VERTS'); bm.to_mesh(o.data); bm.free()
# ---------------------------------------------------------------- malzeme
class N:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.n=s.t.nodes; s.n.clear(); s.o=s.n.new('ShaderNodeOutputMaterial'); s.b=s.n.new('ShaderNodeBsdfPrincipled'); s.t.links.new(s.b.outputs[0],s.o.inputs[0])
    def new(s,t,**k):
        n=s.n.new('ShaderNode'+t); [setattr(n,a,b) for a,b in k.items()]; return n
    def L(s,a,b): s.t.links.new(a,b)
    def inp(s,n,v):
        i=s.b.inputs[n]
        if hasattr(v,'links'): s.L(v,i)
        else: i.default_value=(*v,1) if isinstance(v,tuple) and len(v)==3 and i.type=='RGBA' else v
    def mix(s,a,b,f,mode='MIX'):
        x=s.new('Mix',data_type='RGBA',blend_type=mode)
        for v,i in((f,x.inputs[0]),(a,x.inputs[6]),(b,x.inputs[7])):
            if hasattr(v,'links'): s.L(v,i)
            else: i.default_value=(*v,1) if isinstance(v,tuple) else v
        return x.outputs[2]
    def attr(s,n): return s.new('Attribute',attribute_name=n).outputs['Fac']
    def math(s,op,a,b=0):
        x=s.new('Math',operation=op)
        for v,i in((a,x.inputs[0]),(b,x.inputs[1])):
            if hasattr(v,'links'): s.L(v,i)
            else: i.default_value=v
        return x.outputs[0]
def img(p,nc=False):
    i=bpy.data.images.load(p,check_existing=True)
    if nc: i.colorspace_settings.name='Non-Color'
    return i
def kuwahara_tex(name,r=7,size=1024):
    c=D+f'/cache/kw_{name}.png'
    if not os.path.exists(c):
        a=cv2.imread(TX+f'skin_{name}.jpg'); a=cv2.resize(a,(size,size),interpolation=cv2.INTER_AREA); 
        for _ in range(3): a=cv2.bilateralFilter(a,9,28,7)
        cv2.imwrite(c,a)
    return c
def skin_mat(sp):
    m=N('skin'); base=lin(sp.get('skin','#e2ab86')); t=m.new('TexImage'); t.image=img(kuwahara_tex(sp['tex']))
    # doku: yalnız göreli renk değişimi (ortalama = base)
    a=cv2.imread(kuwahara_tex(sp['tex']))[...,::-1]/255.; av=np.median(a[120:420,380:640].reshape(-1,3),0); av=[((x+.055)/1.055)**2.4 for x in av]
    d=m.new('Mix',data_type='RGBA',blend_type='DIVIDE'); d.inputs[0].default_value=1; m.L(t.outputs[0],d.inputs[6]); d.inputs[7].default_value=(*av,1); d.clamp_result=False
    rel=m.mix((1,1,1),d.outputs[2],sp.get('texk',.55)); c=m.mix(base,rel,1.0,'MULTIPLY')
    c=m.mix(c,lin(sp.get('blush','#d9603f')),m.math('MULTIPLY',m.attr('blush'),sp.get('blushk',.34)))
    c=m.mix(c,lin(sp.get('lip','#b4543f')),m.math('MULTIPLY',m.attr('lip'),sp.get('lipk',.5)))
    if sp.get('stub'): c=m.mix(c,lin(sp.get('stubc','#4a3a34')),m.math('MULTIPLY',m.attr('beard'),sp['stub']))
    if sp.get('scalpc'): c=m.mix(c,lin(sp['scalpc']),m.math('MULTIPLY',m.attr('scalp'),sp.get('scalpk',.6)))
    ao=m.new('AmbientOcclusion',samples=4); ao.inputs['Distance'].default_value=.35; k=m.new('MapRange'); m.L(ao.outputs[1],k.inputs[0]); k.inputs[1].default_value=.25; k.inputs[3].default_value=1; k.inputs[4].default_value=0; c=m.mix(c,m.mix(c,(.62,.20,.14),1.0,'MULTIPLY'),m.math('MULTIPLY',k.outputs[0],.5))
    m.inp('Base Color',c); m.inp('Roughness',sp.get('skr',.46)); m.inp('Subsurface Weight',.22); m.b.inputs['Subsurface Radius'].default_value=(1,.32,.18); m.inp('Subsurface Scale',.10); m.inp('Specular IOR Level',.38); m.inp('Coat Weight',.05)
    return m.m
def tint_mat(name,dye,col,rough=.7,normal=None,alpha=False,contrast=1.0,sheen=0,flat=0,gloss=None,hue2=None):
    """dye dokusu (gri) × renk"""
    m=N(name); t=m.new('TexImage'); t.image=img(TX+dye); g=m.new('RGBToBW'); m.L(t.outputs[0],g.inputs[0]); v=m.new('MapRange'); m.L(g.outputs[0],v.inputs[0]); a=cv2.imread(TX+dye,cv2.IMREAD_UNCHANGED); 
    al=a[...,3]>128 if a.ndim==3 and a.shape[2]==4 else np.ones(a.shape[:2],bool); y=((cv2.cvtColor(a[...,:3],cv2.COLOR_BGR2GRAY) if a.ndim==3 else a)[al]/255.)**2.2; md=float(np.median(y)); 
    v.clamp=False; v.inputs[1].default_value=0; v.inputs[2].default_value=max(md,.01); v.inputs[3].default_value=1-contrast; v.inputs[4].default_value=1
    cl=m.math('MINIMUM',v.outputs[0],1.9); cc=m.new('CombineColor'); [m.L(cl,cc.inputs[i]) for i in range(3)]
    c=m.mix(lin(col),cc.outputs[0],1.0,'MULTIPLY'); 
    if hue2: 
        lw=m.new('LayerWeight'); lw.inputs[0].default_value=.4; c=m.mix(c,lin(hue2),m.math('MULTIPLY',lw.outputs['Facing'],.55))
    m.inp('Base Color',c); m.inp('Roughness',rough)
    if sheen: m.inp('Sheen Weight',sheen)
    if alpha:
        bb=m.new('Bump'); bb.inputs['Strength'].default_value=.30; bb.inputs['Distance'].default_value=.03; m.L(g.outputs[0],bb.inputs['Height']); m.L(bb.outputs[0],m.b.inputs['Normal'])
    if normal: n=m.new('TexImage'); n.image=img(TX+normal,True); q=m.new('NormalMap'); q.inputs[0].default_value=.8; m.L(n.outputs[0],q.inputs[1]); m.L(q.outputs[0],m.b.inputs['Normal'])
    if alpha: m.inp('Alpha',m.math('MINIMUM',m.math('MULTIPLY',t.outputs['Alpha'],1.25),1.0))
    return m.m
def flat(name,col,rough=.6,**k):
    m=N(name); m.inp('Base Color',lin(col) if isinstance(col,str) else col); m.inp('Roughness',rough); 
    for a,b in k.items(): m.inp({'metal':'Metallic','sheen':'Sheen Weight','coat':'Coat Weight','trans':'Transmission Weight','alpha':'Alpha','sss':'Subsurface Weight','spec':'Specular IOR Level'}[a],b)
    return m.m
def eye_mat(col):
    m=N('iris'); r=m.attr('er')
    cr=m.new('ValToRGB'); e=cr.color_ramp.elements; c=np.array(lin(col)); 
    st=[(.0,(.004,.003,.004)),(.205,(.004,.003,.004)),(.235,tuple(c*.55)),(.36,tuple(np.minimum(c*1.9,1))),(.46,tuple(c*1.1)),(.525,tuple(c*.16)),(.565,(.70,.66,.64)),(.80,(.80,.76,.74)),(1,(.66,.50,.47))]
    while len(e)<len(st): e.new(.5)
    for a,(p,k) in zip(e,st): a.position=p; a.color=(*k,1)
    m.L(r,cr.inputs[0]); m.inp('Base Color',cr.outputs[0]); m.inp('Roughness',.18); m.inp('Coat Weight',1.0); m.b.inputs['Coat Roughness'].default_value=.02; m.inp('Subsurface Weight',.05); return m.m
