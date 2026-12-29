from person import *
import extras as EX
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; sc.render.threads_mode='FIXED'; sc.render.threads=2
    c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_prefilter='FAST'; c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=4; c.transparent_max_bounces=24; c.sample_clamp_indirect=3; c.caustics_reflective=False; c.caustics_refractive=False
    sc.render.film_transparent=True; sc.render.image_settings.file_format='OPEN_EXR'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='16'; sc.view_settings.view_transform='Standard'; sc.render.use_persistent_data=True; return sc
def light(name,loc,tgt,col,pw,size):
    l=bpy.data.lights.new(name,'AREA'); l.energy=pw; l.color=col; l.size=size; o=bpy.data.objects.new(name,l); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
EXPR={ # birim hedefleri: l/r kısaltma '*' iki taraf
 'normal':{'mouth-corner-puller':.42,'mouth-elevation':.1,'eye-*-opened-up':.28,'eyebrows-*-up':.18,'browrot':-.06},
 'mutlu':{'mouth-corner-puller':1.45,'mouth-elevation':.35,'mouth-parling':.95,'mouth-retraction':.35,'eye-*-slit':.12,'eyebrows-*-up':.60,'cheek':.55,'browrot':-.17},
 'gergin':{'eyebrows-*-inner-up':1.15,'mouth-retraction':1.0,'mouth-compression':.5,'mouth-depression':.25,'eye-*-opened-up':.55,'gaze':(.34,-.04),'browrot':-.16,'ter':1},
 'kizgin':{'eyebrows-*-down':1.15,'nose-compression':.6,'mouth-depression':.55,'mouth-compression':.5,'eye-*-slit':.30,'nose-*-dilatation':.8,'browrot':.30},
 'uzgun':{'eyebrows-*-inner-up':1.25,'mouth-depression':.85,'mouth-corner-puller':-.25,'eye-*-closure':.30,'gaze':(-.10,-.22),'browrot':-.22,'lip':.4},
 'saskin':{'eyebrows-*-up':1.15,'eyebrows-*-inner-up':.75,'browrot':-.25,'eye-*-opened-up':1.0,'mouth-open':.75,'mouth-pursing':.35}}
def expr_targets(e,race='caucasian'):
    T={}; X={}
    for k,v in EXPR[e].items():
        if k in('gaze','browrot','cheek','lip','ter'): X[k]=v; continue
        for s in(('left','right') if '*' in k else ('',)): T[f'expression/units/{race}/{k.replace("*",s)}']=v
    return T,X
import zlib
JIT=[('head/head-scale-horiz-incr','head/head-scale-horiz-decr',.9),('head/head-scale-vert-incr','head/head-scale-vert-decr',.9),('nose/nose-scale-vert-incr','nose/nose-scale-vert-decr',1),('nose/nose-scale-horiz-incr','nose/nose-scale-horiz-decr',1),('nose/nose-point-up','nose/nose-point-down',.8),('chin/chin-width-incr','chin/chin-width-decr',1),('chin/chin-height-incr','chin/chin-height-decr',.8),('mouth/mouth-scale-horiz-incr','mouth/mouth-scale-horiz-decr',.9),('mouth/mouth-trans-up','mouth/mouth-trans-down',.5),('eyes/*-eye-corner2-up','eyes/*-eye-corner2-down',.8),('eyes/*-eye-scale-incr','eyes/*-eye-scale-decr',.6),('eyes/*-eye-trans-out','eyes/*-eye-trans-in',.5),('cheek/*-cheek-bones-incr','cheek/*-cheek-bones-decr',.8),('ears/*-ear-scale-incr','ears/*-ear-scale-decr',1)]
EXTRA_T={'cheek':[('cheek/l-cheek-volume-incr',.5),('cheek/r-cheek-volume-incr',.5),('cheek/l-cheek-trans-up',.4),('cheek/r-cheek-trans-up',.4)]}
def shape(sp,e):
    rj=np.random.default_rng(zlib.crc32(sp.get('id','x').encode())); fk=sp.get('facek',1.4); T=mh.macro(sp['sex'],sp['age'],sp.get('muscle',.5),sp.get('weight',.5),sp.get('prop',.6))
    for k,v in sp.get('face',{}).items():
        for s in(('l','r') if '*' in k else('',)): T[k.replace('*',s)]=v*fk if 'age' not in k else v*1.1
    for a,b,w in JIT:
        q=rj.normal(0,.30)*w; n=a if q>0 else b
        for s in(('l','r') if '*' in n else('',)): kk=n.replace('*',s); T[kk]=T.get(kk,0)+abs(q)
    ET,X=expr_targets(e)
    for k,v in ET.items(): T[k]=T.get(k,0)+v
    if 'cheek' in X:
        for k,v in EXTRA_T['cheek']: T[k]=T.get(k,0)+v*X['cheek']*1.4
    P=mh.apply(P0,T); return stylise(P,sp),X
def masks(P,sp):
    m=lambda ns:np.max([np.linalg.norm(np.bincount(mh.target(n)[0],minlength=len(P))[:,None]*1.0,axis=1)*0+_mag(n,len(P)) for n in ns],0)
    lip=m(['mouth/mouth-lowerlip-volume-incr','mouth/mouth-upperlip-volume-incr']); 
    ch=m(['cheek/l-cheek-volume-incr','cheek/r-cheek-volume-incr'])
    ey=[J(P,f'eye.{s}____head') for s in 'LR']; ec=(ey[0]+ey[1])/2; ni=mh.target('nose/nose-point-up')[0]; nt=np.array([0,P[ni][np.argmax(P[ni,2]),1],0])
    face=(np.arange(len(P))<13380)
    noseY=nt[1]; r=np.sqrt((P[:,0]/.20)**2+((P[:,1]-noseY)/.16)**2); nose=np.exp(-r**2)*(P[:,2]>ec[2]+.2)
    blush=np.clip(ch*1.0+nose*.75,0,1)
    li=mh.target('mouth/mouth-lowerlip-volume-incr')[0]; my=P[li,1].mean(); mz=P[li,2].mean()
    hd=WHEAD+WNECK; x=np.abs(P[:,0]); y=P[:,1]; z=P[:,2]; ear=ec[2]-1.05
    top=noseY-.13+smooth(x,.35,1.1)*.62             # yanakta yükselen çizgi
    b=smooth(-(y-top),0,.14)*smooth(z,ear,ear+.35)*smooth(y,my-1.05,my-.75)*(1-np.clip(lip*1.6,0,1))*face*(hd>.3)
    lt=P[mh.target('mouth/mouth-upperlip-volume-incr')[0],1]; lt=np.percentile(lt,80); hh=max(noseY-.10-lt,.12); mou=np.exp(-((x/.52)**4))*smooth(y,lt-.04,lt+.02)*smooth(-(y-(lt+hh)),0,.05)*(z>mz-.35)*face*(1-np.clip(lip*1.3,0,1))
    f_=np.interp(z,[ec[2]-1.5,ec[2]-1.05,ec[2]-.72,ec[2]-.45,ec[2]-.2],[-.75,-.55,-.05,.50,.66]); sc_=smooth(y-ec[1]-f_,-.03,.07)*(hd>.3)*face; sc_[_mag('ears/l-ear-scale-incr',len(P))+_mag('ears/r-ear-scale-incr',len(P))>.02]=0
    return dict(scalp=sc_,lip=np.clip(lip*1.5,0,1)*face,blush=blush*face,beard=b,mous=mou),dict(ec=ec,noseY=noseY,my=my,mz=mz,ey=ey)
def _mag(n,N_):
    i,d=mh.target(n); q=np.zeros(N_); q[i]=np.linalg.norm(d,axis=1); return q/max(q.max(),1e-6)
HAIRN={}
def vnorm(P,F):
    n=np.cross(P[F[:,2]]-P[F[:,0]],P[F[:,3]]-P[F[:,1]]); N_=np.zeros_like(P); [np.add.at(N_,F[:,k],n) for k in range(4)]; return N_/np.maximum(np.linalg.norm(N_,axis=1),1e-9)[:,None]

def build(sp,e,sub=1):
    P,X=shape(sp,e); K,I=masks(P,sp); I['P']=P; I['X']=X; I['sp']=sp; I['K']=K
    body=np.arange(13380); keep=(P[:,1]>I['my']-4.6)
    # giysi
    dele=[]; hidden=np.zeros(len(P),bool)
    if sp.get('outfit'):
        o=sp['outfit']; x=mh.proxy(f'proxies/outfit_{o}.pack',P); ma=x['meta']['material']; bn=ma['diffuse'].rsplit('.',1)
        dn=sp.get('dyetex') or (bn[0]+'_dye.'+bn[1]); 
        if sp.get('outfitc'): mt=tint_mat('giysi',dn if os.path.exists(TX+dn) else ma['diffuse'],sp['outfitc'],rough=.82,normal=ma.get('normal'),contrast=sp.get('ocon',.75),sheen=.25)
        else: mt=tint_mat('giysi',ma['diffuse'],'#bbbbbb',rough=.82,normal=ma.get('normal')); 
        if not sp.get('outfitc'):
            n=N('giysi_d'); t=n.new('TexImage'); t.image=img(TX+ma['diffuse']); h=n.new('HueSaturation'); h.inputs['Saturation'].default_value=sp.get('osat',1.05); h.inputs['Value'].default_value=sp.get('oval',1.15); n.L(t.outputs[0],h.inputs['Color']); n.inp('Base Color',h.outputs[0]); n.inp('Roughness',.8); n.inp('Sheen Weight',.2); mt=n.m
            if ma.get('normal'): z=n.new('TexImage'); z.image=img(TX+ma['normal'],True); q=n.new('NormalMap'); q.inputs[0].default_value=.8; n.L(z.outputs[0],q.inputs[1]); n.L(q.outputs[0],n.b.inputs['Normal'])
        V=x['V']; I['cloth']=mk('giysi',V,x['F'],x['FU'],x['UV'],mt,sub=1); hidden[x['dele'][x['dele']<len(P)]]=True; I['clothV']=V; I['clothF']=x['F']
    F=F0; ff=~hidden[F].all(1) if sp.get('outfit') else np.ones(len(F),bool); ff&=keep[F].all(1); 
    if 'bodyoff' in sp: ff&=(P[F,1].mean(1)>sp['bodyoff'])
    if sp.get('outfit'):
        # giysinin örttüğü deriyi içeri it (taşma ve delik olmasın), derindekileri sil
        nk=J(P,'neck01____head'); ff=keep[F].all(1); NV=vnorm(P,F); cb=EX.BVHTree.FromPolygons([Vector(v) for v in V.tolist()],x['F'].tolist()); cov=np.zeros(len(P)); 
        for i in np.where((P[:,1]<nk[1]+.45)&keep&(np.arange(len(P))<13380))[0]:
            n_=Vector(NV[i]); p_=Vector(P[i])
            h=cb.ray_cast(p_-n_*.10,n_,.36)
            if h[0] is not None: cov[i]=.10+max(0,.10-h[3])*1.0 if h[3]<.36 else 0
        e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,3]],F[:,[3,0]]]); e=np.concatenate([e,e[:,::-1]]); cnt=np.bincount(e[:,0],minlength=len(P)).clip(1); c0=cov.copy()
        for _ in range(2): cov=np.maximum(cov*.0+np.bincount(e[:,0],cov[e[:,1]],minlength=len(P))/cnt,c0)
        P=P-NV*(cov*1.15)[:,None]; I['P']=P; fc=P[F].mean(1); ff&=~((c0[F]>0).all(1)&(fc[:,1]<nk[1]-1.6))
    b=mk('govde',P[:13380],F[ff],FU0[ff],UV0,skin_mat(sp),sub=sub,colors={k:v[:13380] for k,v in K.items() if k!='mous'}); clean(b); I['bodyF']=F[ff]
    # göz
    x=mh.proxy('proxies/eyes_high-poly.pack',P); V=x['V']; g=X.get('gaze',(0,0)); em=eye_mat(sp.get('eye','#6b4022')); I['eyeC']=[]
    for lo in(0,532):
        q=V[lo:lo+256].copy(); f=x['F']; f=f[(f>=lo).all(1)&(f<lo+256).all(1)]-lo; s=1 if q[:,0].mean()>0 else -1; a,bb=q.min(0),q.max(0); c=(a+bb)/2; R=(bb-a)/2; c[2]=bb[2]-R[0]; R[2]=R[0]
        q=c+(q-c)*sp.get('eyefit',.975); q[:,2]-=.012; I['eyeC'].append((c,R)); d=(q-c)/R; gx,gy=g[0]-s*.05,g[1]; er=np.sqrt((d[:,0]-gx)**2+(d[:,1]-gy)**2); er=np.where(d[:,2]<0,1,er); mk('goz',q,f,mat=em,sub=2,colors={'er':er*.94})
    # diş/dil
    for f,cc in(('teeth_teeth_base',None),):
        x=mh.proxy(f'proxies/{f}.pack',P); mt=N('dis'); t=mt.new('TexImage'); t.image=img(TX+x['meta']['material']['diffuse']); mt.inp('Base Color',mt.mix(t.outputs[0],(.9,.86,.78),.35)); mt.inp('Roughness',.3); mk('dis',x['V'],x['F'],x['FU'],x['UV'],mt.m)
    # kaş
    if sp.get('brow'):
        x=mh.proxy(f"proxies/eyebrows_eyebrow{sp['brow']:03d}.pack",P); V=x['V'].copy(); c0=V[:,1].mean()
        for s in(1,-1):
            mm=V[:,0]*s>0; cx=np.abs(V[mm,0]).mean(); ang=X.get('browrot',0)+sp.get('browa',-.16 if sp['sex']=='k' else -.06); V[mm,1]+=(np.abs(V[mm,0])-cx)*ang*.9; cy=V[mm,1].mean(); V[mm,1]=cy+(V[mm,1]-cy)*sp.get('browt',1.35)
        V[:,2]+=.022; t=x['meta']['material']['diffuse']; m=N('kas'); ti=m.new('TexImage'); ti.image=img(TX+t); m.inp('Base Color',lin(sp.get('browc',sp.get('hairc','#33231c')))); m.inp('Roughness',.75); m.inp('Alpha',m.math('MINIMUM',m.math('MULTIPLY',ti.outputs['Alpha'],1.7),1)); mk('kas',V,x['F'],x['FU'],x['UV'],m.m,sub=1)
    x=mh.proxy(f"proxies/eyelashes_eyelashes0{sp.get('lash',2)}.pack",P); m=N('kirpik'); ti=m.new('TexImage'); ti.image=img(TX+x['meta']['material']['diffuse']); m.inp('Base Color',(.012,.008,.008)); m.inp('Alpha',m.math('MINIMUM',m.math('MULTIPLY',ti.outputs['Alpha'],sp.get('lashk',1.4 if sp['sex']=='k' else .8)),1)); mk('kirpik',x['V'],x['F'],x['FU'],x['UV'],m.m)
    # saç
    if sp.get('hair'):
        x=mh.proxy(f"proxies/hair_{sp['hair']}.pack",P); V=x['V']; ma=x['meta']['material']; bn=ma['diffuse'].rsplit('.',1); dn=bn[0]+'_dye.'+bn[1]
        if sp.get('hairfit'): V=sp['hairfit'](V,I)
        m=tint_mat('sac',dn,sp.get('hairc','#33231c'),rough=.50,alpha=True,contrast=sp.get('hcon',.9),hue2=sp.get('hair2')); I['hairV']=V; I['hair_F']=x['F']; I['hair']=mk('sac',V,x['F'],x['FU'],x['UV'],m,sub=1)
    for f,k in sp.get('extra',[]): getattr(EX,f)(I,**k)
    if 'ter' in X: EX.ter(I)
    return I
def stage(sc,I,res=600,spp=48):
    P=I['P']; ec=I['ec']; cy=ec[1]-.62+I['sp'].get('cy',0); H=I['sp'].get('H',4.55)
    bpy.context.view_layer.update(); tp=max((max((ob.matrix_world@Vector(b)).z for b in ob.bound_box) for ob in sc.objects if ob.type in('MESH','CURVE','CURVES')),default=0); bot=cy-H/2
    if tp+.10>cy+H/2 and 'H' not in I['sp']: H=min(5.3,tp+.10-bot); cy=bot+H/2
    cam=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',cam); sc.collection.objects.link(o); sc.camera=o; cam.sensor_width=36; cam.lens=95; dist=H*95/36; o.location=(-.55,-dist-ec[2]+.6,cy+.25); o.rotation_euler=(Vector((0,-.35,cy))-o.location).to_track_quat('-Z','Y').to_euler(); cam.clip_end=200
    sc.render.resolution_x=sc.render.resolution_y=res; sc.cycles.samples=spp
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.36,.40,.62,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
    t=(0,-.6,ec[1]-.3)
    light('key',(-4.2,-7.5,ec[1]+3.6),t,(1,.80,.60),520,3.2); light('fill',(5.5,-7,ec[1]-.6),t,(.62,.66,1),130,5)
    light('rimc',(-5.0,3.6,ec[1]+2.2),t,(.25,.78,1.0),620,1.6); light('rimp',(5.0,3.2,ec[1]+1.8),t,(1.0,.30,.62),640,1.6); light('top',(0,1.5,ec[1]+6),t,(1,.78,.5),200,2)
def grade(exr,out,q=80,bloom=.0):
    os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'; a=load_exr(exr) if isinstance(exr,str) else exr; rgb,al=a[...,:3],a[...,3:4]; al=np.clip(al,0,1); c=np.where(al>1e-4,rgb/np.maximum(al,1e-4),0)
    c=c*1.02; c=np.clip((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0,1)**.98; l=c.mean(-1,keepdims=True); c=np.clip(l+(c-l)*1.10,0,1); s=np.where(c<=.0031308,c*12.92,1.055*np.power(np.maximum(c,1e-6),1/2.4)-.055)
    im=(np.concatenate([s,al],-1)*255+.5).astype(np.uint8); from PIL import Image; I=Image.fromarray(im,'RGBA')
    if out: I.save(out,'WEBP',quality=q,method=6,alpha_quality=85) if out.endswith('webp') else I.save(out)
    return I
def load_exr(p):
    im=bpy.data.images.load(p); w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h,w,4)[::-1]
def render(sc,p): sc.render.filepath=p; bpy.ops.render.render(write_still=True)
