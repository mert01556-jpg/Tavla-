# Son Kat sahne kiti (Blender): ağ kurucu, lambalar, ışık haritası pişirme, glb dışa aktarma. Eksen: X sağ, Y ileri, Z yukarı (three'de x, y=z, z=-y).
import bpy, math, numpy as np, os, sys, subprocess, cv2
S='/tmp/duo-uretim/v21-sonkat'; PI=math.pi
OLCU={'bordo':1.2,'kagit':1.5,'dama':1.6,'ahsap':1.4,'hali':1.0,'fayans':.8,'tavan':1.1,'kadife':1.2}
PALAD=['pirinc','fildisi','petrol','kara','nar','beyaz','ceviz','celik','eskipirinc','krem','koyupetrol','kursun','altin','lacivert','bakir','gece']
V=lambda *a: np.array(a,float)
def rotz(p,a): c,s=math.cos(a),math.sin(a); p=np.asarray(p,float); return np.stack([p[...,0]*c-p[...,1]*s,p[...,0]*s+p[...,1]*c,p[...,2]],-1)
class Ag:
    """Malzeme başına tek ağ biriktirir. mat: doku adı ya da palet rengi adı."""
    def __init__(s): s.m={}; s.M=[]; s.k=np.eye(4)
    def it(s,x=0,y=0,z=0,a=0,o=1): # iç içe konum (with)
        ag=s
        class K:
            def __enter__(q): q.e=ag.k; c,n=math.cos(a)*o,math.sin(a)*o; ag.k=ag.k@np.array([[c,-n,0,x],[n,c,0,y],[0,0,o,z],[0,0,0,1]])
            def __exit__(q,*_): ag.k=q.e
        return K()
    def ekle(s,mat,vs,fs,uv=None,smooth=False,olcek=None):
        g=mat if mat in OLCU or mat.startswith('isik') or mat.startswith('oz_') else 'palet'; d=s.m.setdefault(g,dict(v=[],f=[],u=[],s=[])); vs=np.asarray(vs,float); vs=(s.k[:3,:3]@vs.T).T+s.k[:3,3]; b=len(d['v']); d['v']+=list(map(tuple,vs)); O=olcek or OLCU.get(mat,1)
        for f in fs:
            p=vs[list(f)]; n=np.zeros(3)
            for i in range(len(p)): n+=np.cross(p[i],p[(i+1)%len(p)])
            a=np.abs(n); d['f'].append([b+i for i in f]); d['s'].append(smooth)
            if g=='palet': i=PALAD.index(mat); c=((i%4+.5)/4,1-(i//4+.5)/4); d['u'].append([(c[0]+(q[0]*.37%1-.5)*.02,c[1]+(q[2]*.37%1-.5)*.02) for q in p])
            elif uv is not None: d['u'].append([tuple(uv[i]) for i in f])
            else: d['u'].append([((q[0],q[1]) if a[2]>=max(a[0],a[1]) else (q[0],q[2]) if a[1]>=a[0] else (q[1],q[2])) for q in p]); d['u'][-1]=[(u/O,v/O) for u,v in d['u'][-1]]
    def kutu(s,mat,x,y,z,w,d,h,p=0,uv=None): # merkez x,y; taban z. p: pah
        w/=2; d/=2
        if p<=0: v=[(x+a*w,y+b*d,z+c*h) for c in (0,1) for b in (-1,1) for a in (-1,1)]; s.ekle(mat,v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]); return
        p=min(p,w*.9,d*.9,h*.45); L=[]; c=[(-w,-d),(w,-d),(w,d),(-w,d)]
        def hal(i,zz): e=[]; [e.extend([(x+(cx+(p-i if cx<0 else -(p-i)) if k==0 else cx+(i if cx<0 else -i)),y+(cy+(i if cy<0 else -i) if k==0 else cy+(p-i if cy<0 else -(p-i))),zz) for k in ((1,0) if j%2==0 else (0,1))]) for j,(cx,cy) in enumerate(c)]; return e
        # basit: köşe pahlı sekizgen kesit, alt/üst içeri çekilmiş
        def sek(ic,zz): W,D=w-ic,d-ic; q=p*.7; return [(x-W+q,y-D,zz),(x+W-q,y-D,zz),(x+W,y-D+q,zz),(x+W,y+D-q,zz),(x+W-q,y+D,zz),(x-W+q,y+D,zz),(x-W,y+D-q,zz),(x-W,y-D+q,zz)]
        v=sek(p,z)+sek(0,z+p)+sek(0,z+h-p)+sek(p,z+h); f=[tuple(range(7,-1,-1)),tuple(range(24,32))]
        for r in range(3): f+=[(r*8+i,r*8+(i+1)%8,r*8+8+(i+1)%8,r*8+8+i) for i in range(8)]
        s.ekle(mat,v,f)
    def torna(s,mat,x,y,z,prof,n=20,eks='z',a0=0,a1=2*PI,smooth=True,kapak=False): # prof: [(r,h)]
        t=np.linspace(a0,a1,n+1); tam=abs(a1-a0-2*PI)<1e-6; K=n if tam else n+1; v=[]
        for r,h in prof:
            for i in range(K): a=t[i]; q=(r*math.cos(a),r*math.sin(a),h); q={'z':q,'-y':(q[0],-q[2],q[1]),'x':(q[2],q[0],q[1]),'y':(q[0],q[2],q[1])}[eks]; v.append((x+q[0],y+q[1],z+q[2]))
        f=[]
        for j in range(len(prof)-1):
            for i in range(n if tam else n): a,b=j*K+i,j*K+(i+1)%K; c,e=b+K,a+K; f.append((a,b,c,e) if eks!='y' else (a,e,c,b))
        # sivri uçlar: yarıçap 0 ise üçgene çöker (sorun değil)
        s.ekle(mat,v,f,smooth=smooth)
    def boru(s,mat,yol,r,n=8,kapa=True): # çoklu nokta boyunca boru
        P=np.array(yol,float); v=[]; up=V(0,0,1)
        for i,p in enumerate(P):
            t=P[min(i+1,len(P)-1)]-P[max(i-1,0)]; t/=np.linalg.norm(t); u=np.cross(t,up if abs(t[2])<.95 else V(0,1,0)); u/=np.linalg.norm(u); w=np.cross(u,t); rr=r[i] if hasattr(r,'__len__') else r; v+=[tuple(p+rr*(math.cos(a)*u+math.sin(a)*w)) for a in np.linspace(0,2*PI,n,endpoint=False)]
        f=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(len(P)-1) for j in range(n)]
        if kapa: f+=[tuple(range(n)),tuple(range(len(v)-1,len(v)-n-1,-1))]
        s.ekle(mat,v,f,smooth=True)
    def profil(s,mat,a,b,kes,uv=None): # a→b düz hat boyunca kesit (içeri, yukarı) çiftleri; iç taraf: hattın solu
        a,b=V(*a),V(*b); t=(b-a)/np.linalg.norm(b-a); n=V(-t[1],t[0],0); v=[tuple(q+n*i+V(0,0,u)) for q in (a,b) for i,u in kes]; k=len(kes); s.ekle(mat,v,[(j,k+j,k+j+1,j+1) for j in range(k-1)])
    def yuz(s,mat,v,uv=None): s.ekle(mat,v,[tuple(range(len(v)))],uv)
    def kure(s,mat,x,y,z,r,n=16,m=10,ya=1): s.torna(mat,x,y,z,[(r*math.sin(PI*i/m)+1e-5,-r*ya*math.cos(PI*i/m)) for i in range(m+1)],n)
SUPURGE=[(0,0),(.03,0),(.03,.12),(.02,.14),(.02,.17),(0,.185)]; KORNIS=[(0,-.26),(.03,-.25),(.03,-.2),(.07,-.17),(.08,-.11),(.15,-.07),(.16,-.02),(.18,-.02),(.18,0)]; BEL=[(0,-.05),(.02,-.045),(.03,-.02),(.05,-.01),(.05,.015),(.02,.03),(0,.035)]
def duvar(A,a,b,h,lamb=1.05,ust='kagit',alt='ahsap',pano=.62,tav=True): # a→b duvar; iç taraf solda
    a,b=V(*a,0),V(*b,0); L=np.linalg.norm(b-a); t=(b-a)/L; n=V(-t[1],t[0],0); P=lambda u,i,z: tuple(a+t*u+n*i+V(0,0,z))
    A.yuz(ust,[P(0,0,lamb),P(L,0,lamb),P(L,0,h),P(0,0,h)],[(0,lamb/1.5),(L/1.5,lamb/1.5),(L/1.5,h/1.5),(0,h/1.5)]); 
    if lamb>0:
        A.yuz(alt,[P(0,0,0),P(L,0,0),P(L,0,lamb),P(0,0,lamb)],[(0,0),(L/1.4,0),(L/1.4,lamb/1.4),(0,lamb/1.4)]); A.profil('ahsap',a,b,SUPURGE); A.profil('ahsap',a+V(0,0,lamb),b+V(0,0,lamb),BEL)
        k=max(1,round(L/pano)); w=L/k
        for i in range(k): # kabartma çerçeveli pano
            x0,x1,z0,z1=i*w+.09,(i+1)*w-.09,.27,lamb-.13; e=.035; q=[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]; c=[(x0+e,z0+e),(x1-e,z0+e),(x1-e,z1-e),(x0+e,z1-e)]; c2=[(x0+e*2.2,z0+e*2.2),(x1-e*2.2,z0+e*2.2),(x1-e*2.2,z1-e*2.2),(x0+e*2.2,z1-e*2.2)]
            for j in range(4): J=(j+1)%4; A.yuz('ahsap',[P(q[j][0],.001,q[j][1]),P(q[J][0],.001,q[J][1]),P(c[J][0],.022,c[J][1]),P(c[j][0],.022,c[j][1])]); A.yuz('ahsap',[P(c[j][0],.022,c[j][1]),P(c[J][0],.022,c[J][1]),P(c2[J][0],.006,c2[J][1]),P(c2[j][0],.006,c2[j][1])])
            A.yuz('ahsap',[P(x,.006,z) for x,z in c2])
    if tav: A.profil('fildisi',a+V(0,0,h),b+V(0,0,h),KORNIS); A.profil('pirinc',a+V(0,0,h-.33),b+V(0,0,h-.33),[(0,-.012),(.012,-.01),(.012,.01),(0,.012)])
def aplik(A,x,y,z,yon=0): # duvar lambası; yon: duvarın iç normal açısı
    with A.it(x,y,z,yon): # yerel +X içeri
        A.torna('pirinc',.0,0,0,[(.0,.028),(.05,.026),(.062,.012),(.066,0)],16,'x'); A.boru('pirinc',[(.02,0,0),(.09,0,-.05),(.15,0,-.03),(.15,0,.03)],.011); A.torna('pirinc',.15,0,.02,[(.001,0),(.028,.004),(.034,.03),(.02,.045)],14)
        A.torna('isik_abajur',.15,0,.05,[(.035,0),(.055,.03),(.075,.085),(.098,.13),(.104,.135),(.092,.125),(.03,.01)],18); A.kutu('pirinc',.012,0,.12,.012,.05,.3,.004); A.kure('pirinc',.012,0,.44,.02,10,6)
def lamba(ad,x,y,z,guc,renk=(1,.62,.28),r=.05,tip='POINT',**k):
    L=bpy.data.lights.new(ad,tip); L.energy=guc; L.color=renk
    if tip=='POINT' or tip=='SPOT': L.shadow_soft_size=r
    for a,b in k.items():
        if a!='rot': setattr(L,a,b)
    o=bpy.data.objects.new(ad,L); o.location=(x,y,z); o.rotation_euler=k.get('rot',(0,0,0)); bpy.context.scene.collection.objects.link(o); return o
def sifirla(): bpy.ops.wm.read_factory_settings(use_empty=True); w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.004,.007,.012,1)
def malzeme(g,isik):
    m=bpy.data.materials.new(g); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.7
    if g.startswith('isik'): c=isik.get(g,((1,.72,.38),4)); b.inputs['Base Color'].default_value=(1,.9,.7,1); b.inputs['Emission Color'].default_value=(*c[0],1); b.inputs['Emission Strength'].default_value=c[1]; return m
    t=nt.nodes.new('ShaderNodeTexImage'); ad=g[3:] if g.startswith('oz_') else g; t.image=bpy.data.images.load(f'{S}/tex/{ad}_rgb.png',check_existing=True); u=nt.nodes.new('ShaderNodeUVMap'); u.uv_map='UVMap'; nt.links.new(u.outputs[0],t.inputs[0]); nt.links.new(t.outputs[0],b.inputs['Base Color']); return m
def nesneler(A,isik={},on=''):
    out=[]
    for g,d in A.m.items():
        me=bpy.data.meshes.new(on+g); me.from_pydata(d['v'],[],d['f']); me.polygons.foreach_set('use_smooth',d['s']); uv=me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv',[c for f in d['u'] for p in f for c in p]); me.uv_layers.new(name='LM'); me.materials.append(bpy.data.materials.get(g) or malzeme(g,isik)); o=bpy.data.objects.new(on+g,me); bpy.context.scene.collection.objects.link(o); me.validate(); out.append(o)
    return out
def sec(l): bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active=l[0]
GOZ=[]
def yonelt(l): # kameranın arkadan gördüğü yüzleri çevir (pişirme ön yüze göre yapılır)
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    vs=[];fs=[]
    for o in l: b=len(vs); vs+=[v.co.copy() for v in o.data.vertices]; fs+=[tuple(b+i for i in p.vertices) for p in o.data.polygons]
    t=BVHTree.FromPolygons(vs,fs); g=[Vector(p) for p in GOZ]; top=0
    for o in l:
        ters=[]
        for p in o.data.polygons:
            n=p.normal; on=ar=0; V_=[vs_[i].co for i in p.vertices] if False else [o.data.vertices[i].co for i in p.vertices]
            for c in [p.center]+([p.center.lerp(v,.72) for v in V_] if p.area>.02 else []):
                for q in g:
                    d=q-c; L=d.length; d=d/L; k=d.dot(n)
                    if abs(k)<.03: continue
                    h=t.ray_cast(c+d*.0015,d,L-.003)
                    if h[0] is None:
                        if k>0: on+=1
                        else: ar+=1
            if ar>on: ters.append(p.index)
        for i in ters: o.data.polygons[i].flip()
        top+=len(ters); o.data.update()
    print('çevrilen yüz',top)
def ac(l,aci=66,pay=.003):
    if GOZ: yonelt(l)
    ac_(l,aci,pay)
def ac_(l,aci=66,pay=.003): # ışık haritası UV'si: hepsi tek atlasta, ortak ölçekle
    sec(l); 
    for o in l: o.data.uv_layers.active=o.data.uv_layers['LM']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(aci),island_margin=pay,area_weight=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=pay,rotate=True,shape_method='AABB'); bpy.ops.object.mode_set(mode='OBJECT')
def cycles(ornek): s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=ornek; s.render.threads_mode='FIXED'; s.render.threads=4; s.cycles.use_denoising=True; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=4; s.cycles.sample_clamp_indirect=6
def temizle(q): # karekök uzayında: ateşböceği kırp, sonra adaları koruyarak yumuşat
    q=q.astype(np.float32); m=(q.sum(2)>1e-4).astype(np.float32); lum=q.mean(2); med=cv2.medianBlur(lum,5); k=np.minimum(1,(med*1.18+.012)/np.maximum(lum,1e-5)); k[med<1e-4]=1; q=q*k[...,None]
    for sr in (.10,.06):
        lum=q.mean(2); P=np.zeros_like(q); W=np.zeros_like(lum); lb=cv2.GaussianBlur(lum,(0,0),1.2)/np.maximum(cv2.GaussianBlur(m,(0,0),1.2),1e-3)
        for y in range(-4,5):
            for x in range(-4,5):
                w=math.exp(-(x*x+y*y)/9); T=np.float32([[1,0,x],[0,1,y]]); g=lambda z: cv2.warpAffine(z,T,(z.shape[1],z.shape[0]),flags=cv2.INTER_NEAREST); f=w*g(m)*np.exp(-((g(lb)-lb)/sr)**2); P+=g(q)*f[...,None]; W+=f
        q=np.where((m*(W>1e-4))[...,None]>0,P/np.maximum(W,1e-4)[...,None],q)
    return (np.clip(q,0,1)*255+.5).astype(np.uint8)
def pisir(ad,l,boy=1024,ornek=96,M=5,ek=''):
    cycles(ornek); im=bpy.data.images.new('lm'+ek,boy,boy,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'; ns=[]
    for m in {o.data.materials[0] for o in l}: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n; ns.append((m,n))
    sec(l); b=bpy.context.scene.render.bake; b.use_pass_direct=b.use_pass_indirect=True; b.use_pass_color=False; b.margin=6; bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,use_clear=True)
    for m,n in ns: m.node_tree.nodes.remove(n)
    a=np.array(im.pixels[:],np.float32).reshape(boy,boy,4)[::-1,:,:3]; a=np.nan_to_num(a); d=temizle(np.sqrt(np.clip(a/M,0,1)));  np.save(f'{S}/out/{ad}{ek}-ham.npy',a.astype(np.float16)); cv2.imwrite(f'{S}/out/{ad}{ek}-isik.png',d[...,::-1]); print('pişti',ad,ek,'ort',a.mean(),'99',np.percentile(a,99),'doluluk',(a.sum(2)>1e-5).mean()); subprocess.run([ 'cwebp','-quiet','-q','88',f'{S}/out/{ad}{ek}-isik.png','-o',f'{S}/out/{ad}{ek}-isik.webp']) if False else cv2.imwrite(f'{S}/out/{ad}{ek}-isik.webp',d[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,88])
def cevre(ad,x,y,z,ornek=24,M=8): # yansıma için panorama (kareköklü)
    s=bpy.context.scene; cycles(ornek); c=bpy.data.cameras.new('p'); c.type='PANO'; c.panorama_type='EQUIRECTANGULAR'; o=bpy.data.objects.new('p',c); o.location=(x,y,z); o.rotation_euler=(PI/2,0,0); s.collection.objects.link(o); s.camera=o; s.render.resolution_x=512; s.render.resolution_y=256; s.render.image_settings.file_format='OPEN_EXR'; s.view_settings.view_transform='Raw'; s.render.filepath=f'{S}/out/{ad}-cevre.exr'; bpy.ops.render.render(write_still=True)
    os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'; im=bpy.data.images.load(f'{S}/out/{ad}-cevre.exr'); im.colorspace_settings.name='Non-Color'; a=np.array(im.pixels[:],np.float32).reshape(256,512,-1)[::-1,:,:3]; d=(np.sqrt(np.clip(a/M,0,1))*255).astype(np.uint8); cv2.imwrite(f'{S}/out/{ad}-cevre.webp',d[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,86]); bpy.data.objects.remove(o)
def aktar(ad,l): # yalnız geometri + UV; doku yok
    for o in l:
        for m in o.data.materials: m.node_tree.nodes.clear() if m and m.use_nodes else None
    sec(l); f=f'{S}/out/{ad}-ham.glb'; bpy.ops.export_scene.gltf(filepath=f,export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_animations=False,export_materials='EXPORT',export_image_format='NONE',export_normals=True,export_texcoords=True)
    subprocess.run(['node',S+'/py/kucult.mjs',f,f'{S}/out/{ad}.glb'],check=True); print(ad+'.glb',os.path.getsize(f'{S}/out/{ad}.glb')//1024,'KB',sum(len(o.data.polygons) for o in l),'yüz')
def bak(ad,kon,hed,w=390,h=844,fov=60,ornek=24): # hızlı önizleme
    from mathutils import Vector; s=bpy.context.scene; cycles(ornek); c=bpy.data.cameras.new('b'); c.sensor_fit='HORIZONTAL'; c.angle=math.radians(fov); o=bpy.data.objects.new('b',c); o.location=kon; o.rotation_euler=(Vector(hed)-Vector(kon)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o); s.camera=o; s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.file_format='PNG'; s.view_settings.view_transform='AgX'; s.render.filepath=f'{S}/out/{ad}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
