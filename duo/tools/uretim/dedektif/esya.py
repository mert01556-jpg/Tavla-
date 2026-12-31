"""eşya üretimi: esya.py oniz a:b | ids x,y [yakin] | final"""
import sys
from sahne import *; import doku; from defs import ITEMS,rows
from PIL import Image,ImageDraw
OUTI='web/assets/games/detective/items/'
br=lambda:mm('pirinc',(.80,.50,.18),.22,metal=1); alt=lambda:mm('altin',(1.0,.62,.18),.18,metal=1); cel=lambda:mm('celik',(.66,.70,.74),.20,metal=1); kara=lambda:mm('kara',(.018,.018,.022),.38,coat=.3); cam=lambda c=(.86,.95,1),t=.92:mm('cam%.2f%.2f'%(c[0],c[2]),c,.03,trans=t,coat=.3)
W_=lambda v=1.4:T_('dark_wood',1.2,val=v,tint=(1,.80,.62)); R_=lambda n,h,r=.5,**k:mm(n+h,lin(h),r,**k); DE=lambda h:T_('brown_leather',.8,val=1.0) if h is None else mm('deri'+h,lin(h),.55,sheen=.2,coat=.1)
def tex_mat(p,name,al=False,rough=.8,coat=0,emit=0):
    m=M(name); t=m.new('TexImage'); t.image=img(p); m.set(col=t.outputs[0],rough=rough,coat=coat)
    if al: m.link(t.outputs[1],m.b.inputs['Alpha'])
    if emit: m.link(t.outputs[0],m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value=emit
    return m.m
def kag(ad,w=.21,rot=0,curl=.012,z=0,burus=0,loc=(0,0),tex=None,flip=False,coat=0,kalin=0,rough=.8,kose=0,yirt=0,lift=0):
    """dokulu, hafif kıvrık kâğıt"""
    p=tex or doku.D_(ad); I=cv2.imread(p,cv2.IMREAD_UNCHANGED); hh=w*I.shape[0]/I.shape[1]; n=40; rg=np.random.default_rng(len(ad)+3); u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n)); X=(u-.5)*w; Y=(v-.5)*hh; Z=curl*(np.abs(u-.5)*2)**3*np.where(u>.5,1,.35)+curl*.8*(np.abs(v-.5)*2)**4*np.where(v>.5,.9,.3)+.0012
    if burus:
        q=cv2.resize(rg.random((9,9)).astype(np.float32),(n,n),interpolation=cv2.INTER_LINEAR); q2=cv2.resize(rg.random((17,17)).astype(np.float32),(n,n),interpolation=cv2.INTER_LINEAR); Z=Z+burus*(np.abs(q-.5)+.5*np.abs(q2-.5)); X=X*(1-burus*2*(q2-.5)); Y=Y*(1-burus*2*(q-.5))
    Z=Z+lift*v; V=np.stack([X,Y,Z],-1).reshape(-1,3); Ix=np.arange(n*n).reshape(n,n); F=np.stack([Ix[:-1,:-1],Ix[:-1,1:],Ix[1:,1:],Ix[1:,:-1]],-1).reshape(-1,4); m=tex_mat(p,'kag'+ad+str(z),I.shape[2]==4,rough,coat)
    if yirt:
        ek=.60+.05*np.sin(v*7)+.025*np.sin(v*23)+.012*np.sin(v*61)+.010*np.sin(v*97); 
        U_=u*(ek+.028+.008*np.sin(v*41)); fastmesh('yrt',np.stack([(U_-.5)*w,Y,Z-.0009],-1).reshape(-1,3),F,R_('yrt','#fbf7ee',.95)); G.sc.objects['yrt'].rotation_euler[2]=math.radians(rot); u=u*ek; V=np.stack([(u-.5)*w,Y,Z],-1).reshape(-1,3)
    o=fastmesh('kag',V,F,m); uv=o.data.uv_layers.new(); uv.data.foreach_set('uv',np.stack([u,v],-1).reshape(-1,2)[F.ravel()].astype(np.float32).ravel()); 
    if kalin: s=o.modifiers.new('k','SOLIDIFY'); s.thickness=kalin; s.offset=1
    T(o,(loc[0],loc[1],z),(0,0,rot)); return o
def kagi(ad,kw={}): return lambda:kag(ad,**kw)
def stones(n,R,c='#dff2ff',r=.008,z=.01): [sph(r,mm('elmas'+c,lin(c),.02,metal=.35,coat=1,emit=.0) if 0 else mm('elmas'+c,lin(c),.03,coat=1,trans=.35),(R*math.cos(6.283*i/n),R*math.sin(6.283*i/n),z),(1,1,.8),10) for i in range(n)]
def zinc(pts,r=.006,m=None,k=None):
    """bakla bakla zincir"""
    P=np.array(pts,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; L=r*4.2; n=int(d[-1]/L); m=m or alt()
    for i in range(n):
        a=np.array([np.interp((i+.5)*L,d,P[:,j]) for j in range(3)]); b=np.array([np.interp(min(d[-1],(i+.9)*L),d,P[:,j]) for j in range(3)]); o=torus(r*1.7,r*.55,m,(0,0,0),n=14,k=6,sc=(1.35,1,1)); an=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])); T(o,tuple(a+[0,0,r]),(90 if i%2 else 12,0,an),(1.35,1,1))
def egri(n=40,a=.10,b=.07,w=.25,t0=0,t1=6.283,z=.004): return [((a*(1+w*math.sin(2*t)))*math.cos(t),(b*(1+w*math.cos(3*t)))*math.sin(t),z) for t in np.linspace(t0,t1,n)]
def yildiz(r,h,m,loc=(0,0,0),k=5,ic=.45): v=[((r if i%2==0 else r*ic)*math.sin(i*math.pi/k),(r if i%2==0 else r*ic)*math.cos(i*math.pi/k),0) for i in range(2*k)]; n=len(v); V=v+[(x*.86,y*.86,h) for x,y,_ in v]+[(0,0,h*1.5)]; return T(mesh('yil',V,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n) for i in range(n)],m,smooth=False),loc)
def yassi(pts,h,m,loc=(0,0,0),bv=.003,rot=0):
    """kapalı 2B çizgiden kalınlıklı levha"""
    n=len(pts); V=[(x,y,0) for x,y in pts]+[(x,y,h) for x,y in pts]; o=mesh('yassi',V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,smooth=False); bevel(o,bv,2); return T(o,loc,(0,0,rot))
def kumas_(w,h,m,amp=.012,seed=1,freq=5,kat_=0,edge=None,loc=(0,0,0),rot=0,n=70):
    r=np.random.default_rng(seed); u,v=np.meshgrid(np.linspace(0,1,n),np.linspace(0,1,n)); q=cv2.resize(r.random((freq,freq)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC); q2=cv2.resize(r.random((freq*3,freq*3)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC); X=(u-.5)*w+amp*1.6*(q2-.5); Y=(v-.5)*h+amp*1.6*(q-.5); Z=np.maximum(.002,amp*(np.abs(np.sin(q*7))*1.3+q2*.5)*(1-.55*(np.maximum(np.abs(u-.5),np.abs(v-.5))*2)**6)); 
    if edge: e=1+edge*(r.random((n,n))-.5)*((np.maximum(np.abs(u-.5),np.abs(v-.5))*2)**12); X*=e;Y*=e
    I=np.arange(n*n).reshape(n,n); F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); o=fastmesh('kumas',np.stack([X,Y,Z],-1).reshape(-1,3),F,m); uv=o.data.uv_layers.new(); uv.data.foreach_set('uv',np.stack([u,v],-1).reshape(-1,2)[F.ravel()].astype(np.float32).ravel()); s=o.modifiers.new('k','SOLIDIFY'); s.thickness=.002; o.modifiers.new('s','SUBSURF').render_levels=1; return T(o,loc,(0,0,rot))
def serit(P,w,m,kat=4,amp=.006,rep=3,seed=1,loc=(0,0,0),rot=0,z=.0):
    '''yol boyunca pileli kumaş şerit: P 2B noktalar, w genişlik (sayı ya da liste)'''
    from scipy.interpolate import CubicSpline as CS
    r=np.random.default_rng(seed); P=np.array(P,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; L=t[-1]; N=140; M=36; tt=np.linspace(0,L,N); C=CS(t,P)(tt); D_=np.gradient(C,axis=0); D_/=np.linalg.norm(D_,axis=1)[:,None]; nn=np.stack([-D_[:,1],D_[:,0]],1); W=np.interp(tt/L,np.linspace(0,1,len(w)),w) if hasattr(w,'__len__') else np.full(N,w); v=np.linspace(-.5,.5,M); ph=np.cumsum(r.normal(0,.10,N)); V=np.zeros((N,M,3)); zb=np.array([0.0]*N)
    for i in range(N): # üst üste binince yüksel
        j=np.where(np.linalg.norm(C[:max(0,i-26)]-C[i],axis=1)<W[i]*.62)[0]; zb[i]=(zb[j].max()+amp*2.6) if len(j) else 0
    zb=np.convolve(np.pad(zb,8,'edge'),np.ones(17)/17,'valid')
    for k in range(M): a=v[k]; V[:,k,:2]=C[:,:2]+nn*(a*W*(1+.05*np.sin(tt*40+k)))[:,None]; V[:,k,2]=z+zb+.002+amp*(1+np.sin(a*kat*6.283+ph+.7*np.sin(tt*22)))*(1-.75*(abs(a)*2)**5)
    I=np.arange(N*M).reshape(N,M); F=np.stack([I[:-1,:-1],I[1:,:-1],I[1:,1:],I[:-1,1:]],-1).reshape(-1,4)[:,::-1]; o=fastmesh('serit',V.reshape(-1,3),F,m); uv=o.data.uv_layers.new(); U=np.stack([np.repeat((v+.5)[None],N,0),np.repeat((tt/L*rep)[:,None],M,1)],-1).reshape(-1,2); uv.data.foreach_set('uv',U[F.ravel()].astype(np.float32).ravel()); s=o.modifiers.new('k','SOLIDIFY'); s.thickness=.002; o.modifiers.new('s','SUBSURF').render_levels=1; return T(o,loc,(0,0,rot))
def desen(ad,fn,W=512,H_=512):
    p=doku.DT+'ds_'+ad+'.png'; I=np.zeros((H_,W,3),np.uint8); fn(I); cv2.imwrite(p,I); return tex_mat(p,'ds'+ad,rough=.85)
def cizgi_d(I,c1,c2,k=8,d=1): Y,X=np.mgrid[0:I.shape[0],0:I.shape[1]]; I[:]=np.where((((X*d+Y)//(I.shape[0]//k))%2==0)[...,None],doku.H(c1),doku.H(c2))
def cicek_d(I,bg,cs,n=26,seed=1):
    I[:]=doku.H(bg); r=np.random.default_rng(seed)
    for i in range(n):
        x,y=int(r.integers(0,I.shape[1])),int(r.integers(0,I.shape[0])); s=int(r.integers(16,34)); c=doku.H(cs[i%len(cs)]).tolist(); [cv2.circle(I,(int(x+s*math.cos(a)),int(y+s*math.sin(a))),int(s*.62),c,-1,cv2.LINE_AA) for a in np.linspace(0,6.28,6)[:-1]]; cv2.circle(I,(x,y),int(s*.5),doku.H('#f0c860').tolist(),-1,cv2.LINE_AA)
def el_(m,sc=1,sag=1,loc=(0,0,0),rot=0,sis=0):
    """yatan eldiven: kapsüllerden metaball"""
    mb=bpy.data.metaballs.new('el'); mb.resolution=.004; mb.render_resolution=.0025; mb.threshold=.12; o=bpy.data.objects.new('el',mb); link(o); mb.materials.append(m)
    def cap(a,b,r):
        a=np.array(a);b=np.array(b); n=max(2,int(np.linalg.norm(b-a)/(r*.45))); 
        for t in np.linspace(0,1,n): e=mb.elements.new(); e.co=tuple(a*(1-t)+b*t); e.radius=r*2.0
    for x,l,k in((-.030,.066,-.012),(-.011,.080,-.003),(.010,.076,.005),(.029,.058,.014)): cap((x*sag,.045,.012),((x+k)*sag,.045+l,.011),.0092)
    cap((-.034*sag,.0,.012),(-.075*sag,.045,.014),.011); [cap((x,-.045,.012),(x,.040,.013),.014) for x in(-.024,-.008,.008,.024)]; [cap((x,-.085,.012),(x,-.04,.012),.012) for x in(-.020,0,.020)]
    return T(o,loc,(0,0,rot),(sc,sc,sc*.95))
def ayak(m,tab,loc=(0,0,0),rot=0,ic='#1a1416',bag=True):
    """bağcıklı erkek ayakkabısı"""
    st=[(-.135,.030,.030,.062),(-.12,.040,.034,.070),(-.08,.040,.036,.072),(-.03,.037,.034,.075),(.02,.040,.030,.066),(.07,.046,.024,.050),(.11,.043,.020,.040),(.145,.030,.014,.030),(.158,.010,.008,.018)]; n=28; V=[]
    for x,w,_,h in st: V+=[(x,w*np.sign(math.cos(a))*abs(math.cos(a))**.8,.014+h*max(0,math.sin(a))**.75+(0 if math.sin(a)>0 else .0)) for a in np.linspace(0,6.283,n,endpoint=False)]
    F=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(len(st)-1) for j in range(n)]+[tuple(range(n))[::-1],tuple((len(st)-1)*n+j for j in range(n))]
    def f():
        o=mesh('ayk',V,F,m); o.modifiers.new('s','SUBSURF').render_levels=2; q=[(x,w*1.10) for x,w,_,h in st]; P=q+[(a,-b) for a,b in q[::-1]]; yassi(P,.016,tab,bv=.004); box(.075,.074,.014,tab,(-.098,0,-.012),bv=.004)
        lathe([(0,0),(.028,0),(.030,.004),(.024,.007)],R_('icayk',ic,.9),30,(-.078,0,.082),(0,6,0),(1.55,1,1)); torus(.030,.005,m,(-.078,0,.085),(0,6,0),sc=(1.5,1.05,1))
        if bag: [tube([(-.02+.022*i,-.018,.090-.0085*i),(-.012+.022*i,0,.093-.0085*i),(-.02+.022*i,.018,.090-.0085*i)],.0024,R_('bag','#2a2426' if ic!='#2a2426' else '#d8c8a8',.8)) for i in range(4)]
    g=grp(f,(loc[0],loc[1],loc[2]+.012),rot); return g
def sise(prof,m,sivi=None,k=.88,h=.6,et=None,loc=(0,0,0),kapak=None):
    lathe(prof,m,48,loc); H1=max(z for _,z in prof)
    if sivi: ps=[(max(0,r*k),z+.003) for r,z in prof if z<H1*h]; r=np.interp(H1*h,[z for _,z in prof],[r for r,_ in prof]); lathe([(0,.003)]+ps+[(r*k,H1*h),(0,H1*h)],R_('sivi',sivi,.15,coat=.3),40,loc)
    if et: c,z0,z1=et; r=max(r for r,_ in prof); p=doku.DT+'et_%s.png'%c[1:]; I=doku.base(760,340,c,3,.4); cv2.rectangle(I,(14,14),(746,326),doku.H('#4a2a1a').tolist(),4); doku.bas(I,150,620,150,64,'#3a2018',2); doku.bas(I,200,560,230,34,'#3a2018',3); cv2.imwrite(p,I); n=40; V=[];F=[]
    if et:
        for i in range(n+1): a=math.radians(-160+140*i/n); V+=[(r*1.012*math.cos(a)+loc[0],r*1.012*math.sin(a)+loc[1],z0+loc[2]),(r*1.012*math.cos(a)+loc[0],r*1.012*math.sin(a)+loc[1],z1+loc[2])]
        F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; o=mesh('etk',V,F,tex_mat(p,'etk'+c)); u=o.data.uv_layers.new(); [setattr(u.data[l.index],'uv',(l.vertex_index//2/n,l.vertex_index%2)) for l in o.data.loops]
    if kapak: kapak()
def ph1(n,s=.2,rot=0,idx=None,ax=None,tilt=(0,0),scale=1,val=None):
    def f():
        e=ext(n,idx); a=int(np.argmax(e)) if ax is None else ax
        if val: tone(n,**val)
        return P(n,(0,0,0),rot,s,idx=idx,axis=a,tilt=tilt,scale=scale)
    return f
def yat(n,s=.2,rot=0,idx=None,**k):
    """uzun ekseni düşeyse yatırarak koy"""
    def f():
        e=ext(n,idx); a=int(np.argmax(e)); o=P(n,(0,0,0),0,s,idx=idx,axis=a,whole=idx is None)
        if a==2: o.rotation_euler=(math.radians(90),0,math.radians(rot))
        elif e[2]>2*min(e): o.rotation_euler=(0,0,math.radians(rot)); q=bpy.data.objects.new('y',None); link(q); o.parent=q; o.rotation_euler=(math.radians(90),0,0) if a==0 else (0,math.radians(90),0); q.rotation_euler=(0,0,math.radians(rot-(90 if a==1 else 0))); bpy.context.view_layer.update(); mn=min((c.matrix_world@Vector(b)).z for c in o.children for b in c.bound_box); q.location.z-=mn; return q
        else: o.rotation_euler=(0,0,math.radians(rot))
        bpy.context.view_layer.update(); mn=min((c.matrix_world@Vector(b)).z for c in o.children for b in c.bound_box); o.location.z-=mn; return o
    return f
def cok(*fs):
    def f():
        for q in fs: q()
    return f
def kirik(R=.055,n=7,seed=2,m=None,h=.0):
    r=np.random.default_rng(seed)
    for i in range(n): a=r.uniform(0,6.28); d=R*r.uniform(.15,1.5); k=r.integers(3,5); q=sorted(r.uniform(0,6.28,k)); s=r.uniform(.012,.034); pts=[(s*r.uniform(.6,1.3)*math.cos(t),s*r.uniform(.6,1.3)*math.sin(t)) for t in q]; o=yassi(pts,.0035,m or cam((.70,.90,.95),.6),(d*math.cos(a),d*math.sin(a),.001+.004*r.random()),.0006,r.uniform(0,360)); o.rotation_euler[0]=r.uniform(-.25,.25)
sys.modules.setdefault("esya",sys.modules[__name__]); from esya2 import KUR
AYAR={} # id: (eğim, dönüş)
def sahnele(yer,yakin,id):
    sc=G.sc; vl=bpy.context.view_layer; vl.update(); g=bpy.data.objects; bb=[]
    dg=bpy.context.evaluated_depsgraph_get()
    for o in list(sc.objects):
        if o.type in('MESH','CURVE','META','CURVES'):
            
            e=o.evaluated_get(dg); me_=e.to_mesh(); 
            if me_ is None or not len(me_.vertices): continue
            co=np.empty(len(me_.vertices)*3,np.float32); me_.vertices.foreach_get('co',co); M4=np.array(e.matrix_world); co=co.reshape(-1,3)@M4[:3,:3].T+M4[:3,3]; a_,b_=co.min(0),co.max(0); bb+=[a_,b_,np.array([a_[0],b_[1],a_[2]]),np.array([b_[0],a_[1],b_[2]])]; e.to_mesh_clear()
    bb=np.array(bb); c=(bb.min(0)+bb.max(0))/2; R=np.linalg.norm(bb.max(0)-bb.min(0))/2; z0=bb[:,2].min()
    el=dict(duz=58,dik=24)[yer]; 
    if yakin: el=dict(duz=74,dik=20)[yer]
    el=AYAR.get(id,{}).get('yakin' if yakin else 'el',el); e=math.radians(el); d=np.array([0,-math.cos(e),math.sin(e)]); cam_=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',cam_); sc.collection.objects.link(o); sc.camera=o; cam_.lens=100; cam_.sensor_width=36; cam_.clip_end=1000; cam_.clip_start=.001; D_=R*2.55*100/36
    if yakin: # kadrajı eşyanın gerçek siluetine oturt
        up=np.array([0,math.sin(e),math.cos(e)]); px=(bb-c)@np.array([1,0,0]); pu=(bb-c)@up; c=c+np.array([1,0,0])*(px.min()+px.max())/2+up*(pu.min()+pu.max())/2; D_=max(np.ptp(px),np.ptp(pu))*1.17*100/36+R*.3
    o.location=tuple(c+d*D_); o.rotation_euler=(Vector(-d)).to_track_quat('-Z','Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=R*14,location=(c[0],c[1],z0-.0002)); pl=bpy.context.object; pl.is_shadow_catcher=True; pl.data.materials.append(mm('zemin_',(.4,.36,.34),.9))
    def ar(n,p,col,pw,s): l=bpy.data.lights.new(n,'AREA'); l.energy=pw*R*R; l.color=col; l.size=s*R; q=bpy.data.objects.new(n,l); sc.collection.objects.link(q); q.location=tuple(c+np.array(p)*R); q.rotation_euler=(Vector(tuple(-np.array(p)))).to_track_quat('-Z','Y').to_euler()
    ar('k',(-2.6,-1.6,4.2),(1,.86,.70),130,3.0); ar('f',(3.6,-2.6,2.2),(.66,.74,1),42,4); ar('r1',(2.2,3.6,2.4),(1,.50,.72),70,1.6); ar('r2',(-3.2,3.0,2.0),(.45,.82,1),70,1.6)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.55,.58,.70,1); b.inputs[1].default_value=.55
def cek(id,yer,yakin=False,spp=20,res=None):
    G.sc=sc=reset(); G.r=random.Random(sum(map(ord,id))); G.surf=[];G.fg=set();G.norm=[];G.uvl=[];G.uvo=[];G.manual=[];G.pools={}; import kit,sahne; kit._c.clear(); sahne._bk.clear(); sahne._m.clear(); 
    KUR[id](); sahne.camgolge(); sc.cycles.film_transparent_glass=True; sc.cycles.film_transparent_roughness=.12; sahnele(yer,yakin,id); sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=res or (740 if yakin else 380); sc.cycles.samples=spp; p=DD+f'/cache/es_{os.getpid()}.exr'; sc.render.filepath=p; bpy.ops.render.render(write_still=True); a=exr(p); al=np.clip(a[...,3:4],0,1); al=np.clip((al-.055)/.945,0,1) if yakin else al; rgb=np.where(al>1e-3,a[...,:3]/np.maximum(al,1e-3),0); s=tonemap(rgb,1.15,1.10); im=(np.concatenate([s,al],-1)*255+.5).astype(np.uint8); ys,xs=np.where(im[...,3]>14); im=im[ys.min():ys.max()+1,xs.min():xs.max()+1]; return Image.fromarray(im,'RGBA')
def kaydet(im,id,wh,yakin):
    k=(640/max(im.size)) if yakin else min(wh[0]/im.size[0] if wh[0]>=wh[1] else 9,wh[1]/im.size[1] if wh[1]>=wh[0] else 9); k=min(k,256/max(im.size)) if not yakin else min(k,1); im=im.resize((max(1,round(im.size[0]*k)),max(1,round(im.size[1]*k))),Image.LANCZOS); q=86; f=OUTI+id+('-yakin' if yakin else '')+'.webp'
    while True:
        im.save(f,'WEBP',quality=q,method=6,alpha_quality=88)
        if os.path.getsize(f)<(42 if yakin else 15)*1024 or q<56: break
        q-=6
    return os.path.getsize(f)
if __name__=='__main__':
    R=[(r[0],r[1],tuple(map(int,r[2].split(','))),r[3],r[5]) for r in rows(ITEMS)]; m=sys.argv[1]; import traceback
    if m=='final':
        only=sys.argv[2].split(',') if len(sys.argv)>2 else None; yy='yakin' in sys.argv
        for yk in(False,True):
            for id,ad,wh,yer,k in R:
                f=OUTI+id+('-yakin' if yk else '')+'.webp'
                if (yy and not yk) or (yk and not k) or (only and id not in only) or (not only and os.path.exists(f)): continue
                try: print(id,yk,kaydet(cek(id,yer,yk,10),id,wh,yk)//1024,'KB',flush=True)
                except Exception: print('HATA',id,traceback.format_exc()[-500:],flush=True)
    else:
        L=R[slice(*map(int,sys.argv[2].split(':')))] if m=='oniz' else [r for r in R if r[0] in sys.argv[2].split(',')]; yk='yakin' in sys.argv; s=300 if yk else 210; c=6 if yk else 9; S=Image.new('RGB',(c*s,-(-len(L)//c)*(s+14)),(120,92,70)); d=ImageDraw.Draw(S)
        for i,(id,ad,wh,yer,k) in enumerate(L):
            try: im=cek(id,yer,yk,8,300)
            except Exception: print('HATA',id,traceback.format_exc()[-600:],flush=True); continue
            im.thumbnail((s-8,s-8)); x,y=i%c*s,i//c*(s+14); S.paste(im,(x+(s-im.size[0])//2,y+(s-im.size[1])//2),im); d.text((x+3,y+s-2),id,fill='white')
        S.save(DD+'/cache/esya_%s.png'%(sys.argv[2].replace(':','_') if m=='oniz' else 'ids')); print('ok esya',flush=True)
