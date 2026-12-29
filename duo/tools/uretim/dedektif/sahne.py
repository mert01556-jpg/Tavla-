# Dedektif sahne kütüphanesi: oda kurma, dağınıklık serpme, çapa (anchor) çıkarma, UV geçişi
import sys,os,json,math,random,time; sys.path.insert(0,'/tmp/duo-uretim/dedektif/src')
import kit; DD='/tmp/duo-uretim/dedektif'; kit.PH=DD+'/ph'
from kit import *
import contextlib,io,cv2
W0='web/assets/games/detective/scenes/'
import bpy_extras
class St: pass
G=St()
_ph=kit.ph
def ph(name,want=None):
    yeni=name not in kit._c
    with contextlib.redirect_stdout(io.StringIO()): R=_ph(name)
    if yeni: # bellek: küçük eşyanın dokusunu küçült
        bu=max(float((r[3]-r[2]).max()) for r in R); L=512 if bu<.75 else 1024
        for r in R:
            for m in r[1].materials:
                if not m or not m.node_tree: continue
                for n in m.node_tree.nodes:
                    if n.type=='TEX_IMAGE' and n.image and max(n.image.size)>L: k=L/max(n.image.size); n.image.scale(max(1,int(n.image.size[0]*k)),max(1,int(n.image.size[1]*k)))
    return R
kit.ph=ph
# ------------------------------------------------------------ kurulum
def begin(id,seed=1,cam=(0,-6.6,2.05),look=(0,-1.2,.95),fov=66,world=((.10,.14,.32),.35)):
    cam=(cam[0],cam[1]-.55,cam[2]+.1); look=(look[0],look[1],look[2]-.14); sc=reset(); G.pools={}; G.sc=sc; G.id=id; G.r=random.Random(seed*7919+len(id)); G.renk=random.Random(len(id)*31+sum(map(ord,id))); G.surf=[]; G.anch=[]; G.fg=set(); G.norm=[]; G.uvl=[]; G.uvo=[]; G.free=[]; G.manual=[]
    sc.view_layers[0].use_pass_object_index=False
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; c.sensor_width=36; c.lens=18/math.tan(math.radians(fov/2)); o.location=cam; o.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); c.clip_end=400; c.clip_start=.05
    sc.render.resolution_x=2400; sc.render.resolution_y=1350
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*world[0],1); b.inputs[1].default_value=world[1]; G.wcol=world
    sc.render.film_transparent=False; sc.cycles.adaptive_threshold=.05; return sc
def _light(l,loc,rot=None,tgt=None,uv=False):
    o=bpy.data.objects.new('l',l); G.sc.collection.objects.link(o); o.location=loc
    if tgt is not None: o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    (G.uvl if uv else G.norm).append(o); 
    if uv: o.hide_render=True
    return o
WARM=(1,.66,.34); COOL=(.38,.62,1); CYN=(.25,.75,1); PNK=(1,.32,.60); WHT=(1,.93,.84); GRN=(.55,1,.72)
def area(loc,tgt,col=WARM,pw=60,size=1.2,sy=None,uv=False):
    l=bpy.data.lights.new('a','AREA'); l.energy=pw; l.color=col; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    return _light(l,loc,tgt=tgt,uv=uv)
def point(loc,col=WARM,pw=25,r=.08,uv=False):
    l=bpy.data.lights.new('p','POINT'); l.energy=pw; l.color=col; l.shadow_soft_size=r; return _light(l,loc,uv=uv)
def spot(loc,tgt,col=WARM,pw=120,ang=50,r=.08,blend=.5,uv=False):
    l=bpy.data.lights.new('s','SPOT'); l.energy=pw; l.color=col; l.spot_size=math.radians(ang); l.spot_blend=blend; l.shadow_soft_size=r; return _light(l,loc,tgt=tgt,uv=uv)
# ------------------------------------------------------------ yerleştirme
ALACA={'vintage_suitcase':(1.25,1.25),'rubber_boots':(1.25,1.4),'throw_pillows_01':(.85,1),'metal_toolbox':(1.1,1.1),'modified_thermos':(1.2,1.2),'plastic_thermos':(1.2,1.1),'metal_jug':(1.3,1),'jug_01':(1.6,.95),'book_encyclopedia_set_01':(1.15,1.2),'garden_gloves_01':(1.1,1.1),'boombox':(1.4,1.2),'vintage_flashlight':(1.1,1),'medical_tape':(1.2,1),'spray_paint_bottles_02':(1.2,1.1),'wicker_basket_01':(1.0,1.1),'Ottoman_01':(1.3,1.5)}
def alaca(name,e):
    '''aynı modelin renk çeşitleri: nesne rengi R=ton kayması G=doygunluk B=parlaklık'''
    r=getattr(G,'renk',None) or random.Random(1); S,V=ALACA[name]; dar=name in('wicker_basket_01','jug_01','Ottoman_01'); c=((r.uniform(.94,1.04) if dar else r.choice([0,.12,.28,.42,.55,.68,.82,.9]))/2,S*r.uniform(.85,1.15)/2,V*r.uniform(.8,1.2)/2,1)
    for o in e.children:
        o.color=c
        for m in o.data.materials:
            if not m or m.get('alaca'): continue
            m['alaca']=1; t=m.node_tree; b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if not b: continue
            i=b.inputs['Base Color']; N=t.nodes.new; h=N('ShaderNodeHueSaturation'); oi=N('ShaderNodeObjectInfo'); sp=N('ShaderNodeSeparateColor'); t.links.new(oi.outputs['Color'],sp.inputs[0])
            for k,(a,f,g) in enumerate((('Hue',2,.5),('Saturation',2,0),('Value',2,0))): q=N('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=f; q.inputs[2].default_value=g; t.links.new(sp.outputs[k],q.inputs[0]); w=N('ShaderNodeMath'); w.operation='FRACT' if k==0 else 'ADD'; w.inputs[1].default_value=0; t.links.new(q.outputs[0],w.inputs[0]); t.links.new(w.outputs[0],h.inputs[a])
            if i.is_linked: t.links.new(i.links[0].from_socket,h.inputs['Color'])
            else: h.inputs['Color'].default_value=i.default_value
            t.links.new(h.outputs[0],i)
def P(name,loc,rot=0,size=None,fg=False,idx=None,whole=True,scale=1,axis=2,tilt=(0,0),sink=0,mtl=None):
    if name=='book_encyclopedia_set_01': rot+=180
    e=put(name,loc,rot,size,scale,idx,axis,tilt,mtl,whole if idx is None else False,sink)
    if name in ALACA and not mtl and not (name=='vintage_suitcase' and idx in(None,1,4,5,6,7)): alaca(name,e)
    if fg: G.fg.update(o.name for o in e.children)
    return e
def FG(*obs):
    for o in obs: 
        if o is None: continue
        G.fg.add(o.name); G.fg.update(c.name for c in o.children)
def ext(name,idx=None):
    R=ph(name); R=R if idx is None else kit.secim(name,R,idx); a=np.min([r[2] for r in R],0); b=np.max([r[3] for r in R],0); return b-a
def surf(x0,x1,y0,y1,z,tag='masa',n=6,m=.05):
    """çapa yüzeyi; doluluk listesi ile"""
    s=dict(x0=min(x0,x1)+m,x1=max(x0,x1)-m,y0=min(y0,y1)+m,y1=max(y0,y1)-m,z=z,tag=tag,n=n,occ=[]); G.surf.append(s); return s
def occ(s,x,y,r): s['occ'].append((x,y,r))
def free(s,r,tries=60):
    for _ in range(tries):
        x,y=G.r.uniform(s['x0'],s['x1']),G.r.uniform(s['y0'],s['y1'])
        if all((x-a)**2+(y-b)**2>(r+c)**2 for a,b,c in s['occ']): return x,y
def item(name):
    """havuz girdisi: 'ad', 'ad:idx', 'ad@ölçek', fonksiyon"""
    if callable(name): return name
    sc=1.; idx=None
    if '@' in name: name,s=name.split('@'); sc=float(s)
    if ':' in name: name,i=name.split(':'); idx=int(i)
    return name,idx,sc
def fill(s,pool,n,rot=360,pad=.9,fg=False):
    k=0; G.pools.setdefault(s['tag'],[]).extend(pool)
    for _ in range(int(n*1.25)):
        it=item(G.r.choice(pool))
        if callable(it):
            p=free(s,.09); 
            if p: r=it(p[0],p[1],s['z']); occ(s,p[0],p[1],r or .09); k+=1
            continue
        nm,idx,sc=it; e=ext(nm,idx)*sc; r=float(max(.02,(e[0]+e[1])/4*pad)); p=free(s,r)
        if p: P(nm,(p[0],p[1],s['z']),G.r.uniform(-rot/2,rot/2),idx=idx,scale=sc,fg=fg); occ(s,p[0],p[1],r); k+=1
    return k
# ------------------------------------------------------------ malzeme yardımcıları
_m={}
def mm(name,*a,**k):
    if name not in _m or _m[name].name not in bpy.data.materials: _m[name]=mat(name,*a,**k)
    return _m[name]
def T_(n,sc=.5,**k): return tex(n,sc,**{'bump':.4,'ao':False,**k})
wood=lambda v=1.0,t=(1,.86,.72): T_('dark_wood',.9,val=v,tint=t)
def dirty(m): return m
# ------------------------------------------------------------ mimari
def room(w=7.4,d=4.6,h=3.1,wall=None,floor=None,ceil=None,dado=None,dadoh=.95,trim=None,side=None,crown=True,beams=0):
    G.w,G.d,G.h=w,d,h; box(w+.4,d+2.8,.1,floor,(0,-d/2-1.0,-.1),bv=0)
    side=side or wall; box(w+.4,.12,h,wall,(0,.06,0),bv=0); 
    for s in(-1,1): box(.12,d+2.8,h,side,(s*(w/2+.06),-d/2-1.0,0),bv=0)
    box(w+.4,d+2.8,.1,ceil or mm('tavan',lin('#4a4654'),.9),(0,-d/2-1.0,h),bv=0)
    trim=trim or wood(1.1)
    if dado:
        box(w,.05,dadoh,dado,(0,-.02,0),bv=0); box(w,.09,.06,trim,(0,-.045,dadoh),bv=.012)
        for s in(-1,1): box(.05,d+2,dadoh,dado,(s*(w/2-.02),-d/2-.6,0),bv=0); box(.09,d+2,.06,trim,(s*(w/2-.045),-d/2-.6,dadoh),bv=.012)
        n=int(w/.62)
        for i in range(n+1): box(.07,.07,dadoh,trim,(-w/2+i*w/n,-.035,0),bv=.01)
    box(w,.07,.14,trim,(0,-.03,0),bv=.015)
    for s in(-1,1): box(.07,d+2,.14,trim,(s*(w/2-.03),-d/2-.6,0),bv=.015)
    if crown:
        box(w,.13,.13,trim,(0,-.06,h-.13),bv=.03)
        for s in(-1,1): box(.13,d+2,.13,trim,(s*(w/2-.06),-d/2-.6,h-.13),bv=.03)
    for i in range(beams): box(.2,d+2.4,.22,trim,(-w/2+(i+.5)*w/beams,-d/2-.8,h-.22),bv=.03)
def sky_mat(top=(.03,.07,.26),bot=(.18,.32,.62),st=1.2,name='gok'):
    m=M(name); m.n.remove(m.b); tc=m.new('TexCoord'); sp=m.new('SeparateXYZ'); m.link(tc.outputs['Generated'],sp.inputs[0]); cr=m.new('ValToRGB'); cr.color_ramp.elements[0].color=(*bot,1); cr.color_ramp.elements[1].color=(*top,1); m.link(sp.outputs[2],cr.inputs[0]); e=m.new('Emission'); e.inputs[1].default_value=st; 
    # ay ışıklı bulutlar + yıldızlar
    big=name=='gokp'; mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(9,9,7) if big else (1.7,1.7,4.2); mp.inputs['Location'].default_value=(G.r.uniform(0,9),0,G.r.uniform(0,9)); m.link(tc.outputs['Generated'],mp.inputs[0]); nz=m.new('TexNoise'); nz.inputs['Scale'].default_value=1.6; nz.inputs['Detail'].default_value=6; m.link(mp.outputs[0],nz.inputs['Vector']); c2=m.new('ValToRGB'); c2.color_ramp.elements[0].position=.52; c2.color_ramp.elements[1].position=.74; c2.color_ramp.elements[0].color=(0,0,0,1); c2.color_ramp.elements[1].color=(.62,.62,.62,1); m.link(nz.outputs[0],c2.inputs[0])
    mx=m.new('MixRGB'); m.link(c2.outputs[0],mx.inputs[0]); m.link(cr.outputs[0],mx.inputs[1]); mx.inputs[2].default_value=(*[min(1,b*1.25+.16) for b in bot],1)
    ms=m.new('Mapping'); ms.inputs['Scale'].default_value=(46,.01,26) if big else (13,.01,17); m.link(tc.outputs['Generated'],ms.inputs[0]); vo=m.new('TexVoronoi'); vo.inputs['Scale'].default_value=1; m.link(ms.outputs[0],vo.inputs['Vector']); lt=m.new('Math'); lt.operation='LESS_THAN'; lt.inputs[1].default_value=.055; m.link(vo.outputs['Distance'],lt.inputs[0]); mu=m.new('Math'); mu.operation='MULTIPLY'; m.link(lt.outputs[0],mu.inputs[0]); m.link(sp.outputs[2],mu.inputs[1]); st_=m.new('MixRGB'); m.link(mu.outputs[0],st_.inputs[0]); m.link(mx.outputs[0],st_.inputs[1]); st_.inputs[2].default_value=(1.6,1.5,1.2,1); m.link(st_.outputs[0],e.inputs[0]); m.link(e.outputs[0],m.out.inputs[0]); return m.m
def onwall(wall,x,off=.0,z=0):
    """duvar koordinatı → (konum, dönüş). x: duvar boyunca, off: duvardan içeri"""
    if wall=='b': return (x,-off,z),0
    if wall=='l': return (-G.w/2+off,x,z),90
    return (G.w/2-off,x,z),-90
def grp(fn,loc,rot):
    b=set(bpy.data.objects); g=bpy.data.objects.new('g',None); link(g); fn()
    for o in set(bpy.data.objects)-b-{g}:
        if o.parent is None: o.parent=g
    g.location=loc; g.rotation_euler=(0,0,math.radians(rot)); return g
def window(wall='b',x=0,z=.95,w=1.3,h=1.5,frame=None,curtain='#5a1f34',panes=(2,3),moon=True,city=True,light=90,sky=None,blind=False,col=COOL):
    fr=frame or wood(1.3); loc,rot=onwall(wall,x,.0,z)
    def f():
        mesh('gok',[(-w/2,-.012,0),(w/2,-.012,0),(w/2,-.012,h),(-w/2,-.012,h)],[(0,1,2,3)],sky or sky_mat())
        if city=='bahce':
            r=G.r
            for k,(c,hh) in enumerate((((.035,.11,.14),.52),((.012,.05,.055),.34))):
                m=mm('agsil%d'%k,c,.9); q=-w/2
                while q<w/2:
                    R=r.uniform(.13,.26); X=q; H1=h*hh*r.uniform(.7,1.15); V=[];F=[]; Y=-.014-.003*k
                    def disk(x_,z_,t):
                        n=len(V); K=14; V.extend((min(w/2,max(-w/2,x_+t*(1+.10*math.sin(5*i+x_*40))*math.cos(6.283*i/K))),Y,min(h,max(0,z_+t*(1+.10*math.sin(3*i+z_*50))*math.sin(6.283*i/K)))) for i in range(K)); F.append(tuple(range(n,n+K)))
                    # dolu taç: gövde lobu + çevre lobları, her lobun kenarında ona bitişik yaprak öbekleri
                    cz=H1*.72; ry=H1*.24; disk(X,cz,R*.62); [disk(X+dx*R,cz+dz*ry,R*.55) for dx in(-.3,.3) for dz in(-.75,-.35,.35,.75)]
                    for j in range(9):
                        a=6.283*j/9+r.uniform(-.25,.25); lr=R*r.uniform(.30,.44); lx=X+R*.55*math.cos(a); lz=cz+ry*math.sin(a); disk(lx,lz,lr)
                        for e_ in range(9): b_=a+r.uniform(-1.5,1.5); disk(lx+lr*.93*math.cos(b_),lz+lr*.93*math.sin(b_),lr*r.uniform(.13,.26))
                    n=len(V); cl=lambda x_: min(w/2,max(-w/2,x_)); V+=[(cl(X-.035),Y,0),(cl(X+.035),Y,0),(cl(X+.015),Y,H1*.7),(cl(X-.015),Y,H1*.7)]; F.append((n,n+1,n+2,n+3))
                    for j in range(7): disk(q+(j-3)*.07,h*hh*r.uniform(.08,.26),r.uniform(.11,.16))
                    mesh('agac',V,F,m,smooth=False); q+=R*1.25
        elif city:
            r=G.r; m=mm('silh',(.012,.018,.05),.9); gl=glow('pen%d'%id(f),(1,.62,.25),2.2); q=-w/2
            while q<w/2-.02:
                bw=min(r.uniform(.08,.2),w/2-q); bh=r.uniform(.14,.42)*h*.8; box(bw,.004,bh,m,(q+bw/2,-.016,0),bv=0)
                for _ in range(4): box(.012,.002,.018,gl,(q+r.uniform(.02,max(.03,bw-.02)),-.02,r.uniform(.03,bh-.03)),bv=0)
                q+=bw
        if moon: sph(.085,glow('ay',(1,.95,.82),5),(w*.22,-.02,h*.76),(1,.1,1),20)
        for i in range(panes[0]+1): e=i in(0,panes[0]); box(.08 if e else .03,.07 if e else .045,h,fr,(-w/2+w*i/panes[0],-.035,0),bv=.008)
        for i in range(panes[1]+1): e=i in(0,panes[1]); box(w+.1,.07 if e else .045,.08 if e else .03,fr,(0,-.035,h*i/panes[1]-(.04 if e else .015)),bv=.008)
        box(w+.26,.2,.05,fr,(0,-.1,-.08),bv=.012)
        if curtain:
            c=mm('perde'+curtain,lin(curtain),.8,sheen=.5)
            for s in(-1,1):
                pts=[(s*(w/2+.12-.30*t/11),-.13-.03*math.sin(t*2.1)) for t in range(12)]; lv=[-z*.9 if z<1.1 else -.5,0,h*.4,h+.25]; v=[(a-s*0,b,zz) for zz in lv for a,b in pts]; o=mesh('perde',v,[(k*12+i,k*12+i+1,k*12+i+13,k*12+i+12) for k in range(3) for i in range(11)],c); o.modifiers.new('s','SUBSURF').render_levels=2
            tube([(-w/2-.3,-.13,h+.27),(w/2+.3,-.13,h+.27)],.02,mm('pirinc',(.75,.48,.18),.25,metal=1),smooth=False)
        if blind:
            b=mm('jaluzi',(.42,.40,.36),.6)
            for i in range(int(h/.075)): box(w-.06,.05,.006,b,(0,-.07,.05+i*.075),(28,0,0),bv=0)
    g=grp(f,loc,rot)
    if light:
        n={'b':(0,-1),'l':(1,0),'r':(-1,0)}[wall]; p=(loc[0]+n[0]*.25,loc[1]+n[1]*.25,z+h*.6); area(p,(p[0]+n[0]*2,p[1]+n[1]*2,.3),col,light,w*.9,h*.8)
    return g
def door(wall='b',x=0,w=.95,h=2.15,col=None,glass_=None,open_=0,knob=True):
    m=col or T_('wooden_panels',.55,val=1.2); fr=wood(1.0); loc,rot=onwall(wall,x,0,0)
    def f():
        box(w,.06,h,m,(0,-.03,0),bv=.01); 
        for s in(-1,1): box(.11,.12,h+.11,fr,(s*(w/2+.05),-.05,0),bv=.015)
        box(w+.32,.14,.13,fr,(0,-.06,h),bv=.02)
        if knob: k=mm('pirinc',(.75,.48,.18),.25,metal=1); sph(.035,k,(w*.40,-.10,1.0)); cyl(.045,.01,k,(w*.40,-.066,1.0),(90,0,0),bv=0)
        if glass_: # buzlu camlı, çıtalı kapı penceresi
            gw,gh=w*.62,h*.38; z0=h*.52; c=np.array(lin(glass_)[:3]); q=G.r
            for a in range(2):
                for b in range(3):
                    k=q.uniform(.16,.34)*(1.25-.22*(2-b)); X=(a-.5)*gw/2; Z=z0+b*gh/3; box(gw/2-.012,.014,gh/3-.012,glow('camk%.1f%d%d'%(x,a,b),tuple(c),k),(X,-.058,Z),bv=.003)
            for a in(-1,0,1): box(.026,.03,gh+.03,fr,(a*gw/2,-.066,z0-.015),bv=.005)
            for b in range(4): box(gw+.03,.03,.026,fr,(0,-.066,z0+b*gh/3-.013),bv=.005)
            tube([(-gw/2,-.09,z0+gh*.52),(gw/2,-.09,z0+gh*.52)],.007,mm('pirinc',(.75,.48,.18),.25,metal=1),smooth=False)
            v=[]; n=48
            for zz,f in((gh*.51,0),(gh*.02,1)):
                for t in range(n+1): v.append((-gw/2+gw*t/n,-.088+.012*math.sin(t*1.9)*(.6+.5*f),z0+zz))
            mesh('tul',v,[(t,t+1,n+2+t,n+1+t) for t in range(n)],mm('tulp',(.75,.68,.56),.9,sheen=.5))
    return grp(f,loc,rot)
def picture(wall,x,z,w=.7,h=.5,seed=0,kind='manzara',frame='#a8762c'):
    """kendi üretimimiz yağlıboya tablo dokusu"""
    p=DD+f'/cache/tablo_{kind}{seed}.png'
    if not os.path.exists(p): painting(p,kind,seed,w/h)
    loc,rot=onwall(wall,x,0,z); mf=mm('cerc'+frame,lin(frame),.35,metal=.6)
    def f():
        m=M('tb'); t=m.new('TexImage'); t.image=img(p); m.set(col=t.outputs[0],rough=.45); o=mesh('tablo',[(-w/2,-.03,0),(w/2,-.03,0),(w/2,-.03,h),(-w/2,-.03,h)],[(0,1,2,3)],m.m); u=o.data.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]
        for a,b,c,d in((0,-.035,w+.14,.07),(0,h-.035,w+.14,.07)): box(c,.06,d,mf,(a,-.03,b),bv=.018)
        for s in(-1,1): box(.07,.06,h+.1,mf,(s*(w/2+.035),-.03,-.05),bv=.018)
    return grp(f,loc,rot)
def painting(p,kind,seed,asp):
    import ressam
    H=512; W=int(H*asp)
    if kind=='manzara': cv2.imwrite(p,ressam.manzara(H,W,seed)); return
    if kind not in('portre','soyut'): 
        if kind!='deniz': cv2.imwrite(p,ressam.cicek(H,W,seed)); return
    if kind=='deniz': cv2.imwrite(p,ressam.deniz(H,W,seed)); return
    _ham(p,kind,seed,asp); I=cv2.imread(p); I=cv2.resize(I,(W,H),interpolation=cv2.INTER_CUBIC); cv2.imwrite(p,ressam.firca(I,seed,((22,700),(12,3200),(6,9000),(3,14000)) if kind=='portre' else ((26,900),(15,3200),(8,9000),(4,9000)),.8 if kind=='portre' else 1))
def _ham(p,kind,seed,asp):
    r=np.random.default_rng(seed*31+len(kind)); H=512 if kind=='portre' else 256; W=int(H*asp); y,x=np.mgrid[0:H,0:W]/H; 
    def N(s,o=4):
        a=np.zeros((H,W)); 
        for k in range(o): q=r.random((int(s*2**k)+2,int(s*asp*2**k)+2)); a+=cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC)/2**k
        return a/2
    C=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],float)
    pal=[('#1f3a5c','#e0a35a','#3f5a3a','#1f2d2a'),('#5b7fa0','#f0d9b0','#6a7f4a','#33402c'),('#3a2348','#f08a5a','#2a3f58','#141a2c'),('#8fb0b8','#e9e0c8','#8a7a52','#4a4030')][seed%4]
    if kind=='manzara':
        t=(y/.55).clip(0,1)[...,None]; I=C(pal[0])*(1-t)+C(pal[1])*t+(N(4)[...,None]-.9)*60
        for k,c,h in((0,pal[2],.50),(1,pal[2],.62),(2,pal[3],.76)): l=h+.10*(N(3+k)[H//2]-.9); I=np.where((y>l[None,:])[...,None],C(c)*(.7+.5*N(9)[...,None]),I)
        I=np.where((((x-asp*.7)**2+(y-.2)**2)<.003)[...,None],(210,240,255),I)
    elif kind=='deniz':
        t=(y/.45).clip(0,1)[...,None]; I=C('#6f8fa8')*(1-t)+C('#f3cf9a')*t; w=C('#1f4e63')*(.6+.6*N(14)[...,None]); I=np.where((y>.48)[...,None],w+((np.sin(y*150+N(6)*8)>.6)*50)[...,None],I)
        s=(np.abs(x-asp*.45)<(y-.12)*.35)&(y<.50)&(y>.14)&(x<asp*.45+.02+(y-.12)*.3); I=np.where(s[...,None],(225,235,240),I); I=np.where(((np.abs(x-asp*.46)<.2)&(y>.50)&(y<.56))[...,None],(35,45,80),I)
    elif kind=='portre':
        import glob
        L=['hanimefendi','is_adami','dede','aktris','kaptan','kutuphaneci','profesor','kuyumcu','babaanne','sosyetik','antikaci','tiyatrocu']; f=W0+'../people/'+L[seed%12]+'-normal.webp'
        if os.path.exists(f):
            from PIL import Image
            q=Image.open(f).convert('RGBA'); S_=int(max(W,H)*1.12); q=q.resize((S_,S_)); bg=Image.new('RGBA',(W,H),[(58,42,30,255),(30,44,46,255),(52,28,30,255)][seed%3]); bg.alpha_composite(q.crop(((S_-W)//2,int(S_*.03),(S_-W)//2+W,int(S_*.03)+H))); I=np.asarray(bg)[...,2::-1].astype(np.float32)*np.array([.62,.86,1.0]); g=np.hypot((x-asp/2)/asp,(y-.5))[...,None]; cv2.imwrite(p,(I*(1.05-.9*g**1.6)).clip(0,255).astype(np.uint8)); return
        I=np.ones((H,W,3))*C('#3a2a22')*(.6+.6*N(4)[...,None]); cx=asp/2; b=((x-cx)/.34)**2+((y-1.02)/.38)**2<1; I=np.where(b[...,None],C(['#22304a','#5a1f2a','#2f3a2a','#1f1a22'][seed%4])*(.7+.5*N(8)[...,None]),I); I=np.where(((((x-cx)/.055)**2+((y-.62)/.12)**2)<1)[...,None],C('#c89a78'),I); hr=((x-cx)/.165)**2+((y-.38)/.20)**2<1; I=np.where(hr[...,None],C(['#3a2820','#c8c2b8','#1c1614','#7a4a2a'][seed%4]),I); f=((x-cx)/.115)**2+((y-.42)/.155)**2<1; sh=(1.12-.9*(x-cx+.02))[...,None]; I=np.where(f[...,None],C('#d8a884')*sh,I)
        for s in(-1,1): I=np.where(((((x-cx-s*.045)/.017)**2+((y-.41)/.010)**2)<1)[...,None],(30,30,40),I)
        I=np.where(((((x-cx)/.035)**2+((y-.50)/.008)**2)<1)[...,None],(70,70,150),I)
    elif kind=='soyut':
        I=np.ones((H,W,3))*C('#e8dcc4')
        for k in range(9): c=C(['#c23b5a','#1f4e63','#e0a53a','#2a2438','#4fb0c8','#8a5a22'][r.integers(6)]); X,Y,R=r.random()*asp,r.random(),r.uniform(.06,.3); I=np.where(((x-X)**2+(y-Y)**2<R*R)[...,None] if k%2 else ((abs(x-X)<R)&(abs(y-Y)<R*.4))[...,None],c,I)
        I=I+(N(20)[...,None]-.9)*30
    else: # natürmort
        I=C('#2a2018')*(.7+.6*N(4)[...,None]); I=np.where((y>.66)[...,None],C('#6a4426')*(.7+.5*N(8)[...,None]),I)
        for X,Y,R,c in((.3,.62,.10,'#b8402a'),(.45,.60,.12,'#d88a2a'),(.62,.64,.08,'#7a8a2a'),(.75,.5,.09,'#8fa0a8')): d=((x-X*asp)**2+(y-Y)**2)/R**2; I=np.where((d<1)[...,None],C(c)*(1.25-.7*d[...,None]),I)
    I=np.clip(I,0,255).astype(np.uint8)
    for _ in range(3): I=cv2.medianBlur(I,5)
    I=cv2.stylization(I,sigma_s=12,sigma_r=.35); cv2.imwrite(p,I)
def rug(x,y,w,d,c1='#6a1f2c',c2='#1f3352',c3='#d0a35a',rot=0,z=.004,seed=0):
    p=DD+f'/cache/hali_{c1[1:]}{c2[1:]}{seed}.png'
    if not os.path.exists(p):
        W,H=768,int(768*d/w); C=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],float); Y,X=np.mgrid[0:H,0:W]; e=np.minimum(np.minimum(X,W-1-X),np.minimum(Y,H-1-Y)); I=np.ones((H,W,3))*C(c1); I[e<90]=C(c2); I[(e>84)&(e<92)]=C(c3); I[(e<14)]=C(c3); 
        t=(np.abs(((X+Y)%60)-30)+np.abs(((X-Y)%60)-30)); I[(e>22)&(e<78)&(t<22)]=C(c3); I[(e>30)&(e<70)&(t>44)]=C(c1)
        u=np.abs((X-W/2)/(W/2-90)); v=np.abs((Y-H/2)/(H/2-90)); q=u+v; I[(q<.95)&(q>.88)&(e>92)]=C(c3); I[(q<.6)]=C(c2); I[(q<.6)&(q>.54)]=C(c3); a=np.arctan2(Y-H/2,X-W/2); rr=np.hypot((X-W/2)/W,(Y-H/2)/H); I[(rr<.10+.03*np.cos(8*a))]=C(c1); I[(rr<.05+.015*np.cos(8*a))]=C(c3); s=(np.sin(X*.21)*np.sin(Y*.21)>.72)&(e>95)&(q>.95); I[s]=C(c3)
        n=np.random.default_rng(1).normal(0,9,(H,W,1)); I=np.clip(I*(.92+.1*np.sin(Y*1.6)[...,None])+n,0,255); cv2.imwrite(p,I.astype(np.uint8))
    m=M('hali'); t=m.new('TexImage'); t.image=img(p); m.set(col=t.outputs[0],rough=.95,sheen=.4); o=mesh('hali',[(-w/2,-d/2,0),(w/2,-d/2,0),(w/2,d/2,0),(-w/2,d/2,0)],[(0,1,2,3)],m.m); u=o.data.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]; T(o,(x,y,z),(0,0,rot)); s=o.modifiers.new('k','SOLIDIFY'); s.thickness=.012; return o
# ------------------------------------------------------------ küçük eşya (kendi üretimimiz)
BC=['#7a2430','#1f4e63','#2c5a3c','#8a5a22','#4a2f66','#b08a4a','#34406e','#6a3a22','#8a8f98','#c9b48a','#a34a2a','#22606a','#d9cdb4','#5a2440']
def bookm(i): return mm('bk%d'%(i%len(BC)),lin(BC[i%len(BC)]),.5,coat=.15)
def multi(name,L,parent=None):
    """çok kutulu tek ağ: L=[(malz,sx,sy,sz,(x,y,z),ry)]"""
    if not L: return None
    U=np.array([(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)],float); FQ=np.array([(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); V=[];F=[];mi=[];ms=[]
    for k,(m,sx,sy,sz,l,ry) in enumerate(L):
        q=U*[sx/2,sy/2,sz]; a=math.radians(ry); c,s_=math.cos(a),math.sin(a); q=np.stack([q[:,0]*c+q[:,2]*s_,q[:,1],-q[:,0]*s_+q[:,2]*c],1)+np.array(l); V.append(q); F.append(FQ+8*k)
        if m not in ms: ms.append(m)
        mi+= [ms.index(m)]*6
    o=fastmesh(name,np.concatenate(V),np.concatenate(F)); o.data.shade_flat(); [o.data.materials.append(m) for m in ms]; o.data.polygons.foreach_set('material_index',mi); return o
_bk={}
def book(x,y,z,rot=0,w=.16,l=.23,t=.035,i=None):
    i=(G.r.randrange(99) if i is None else i)%len(BC); d=_bk.get(i)
    if d is None:
        m=bookm(i); pg=mm('sayfa',(.80,.72,.56),.9); o=multi('kitap',[(m,1,1,.10,(0,0,0),0),(m,1,1,.10,(0,0,.90),0),(m,.04,1,1,(-.48,0,0),0),(pg,.93,.95,.8,(.0,0,.10),0)]); _bk[i]=o.data
    else: o=bpy.data.objects.new('kitap',d); link(o)
    return T(o,(x,y,z),(0,0,rot),(w,l,t))
def stack(x,y,z,n=4):
    q=z
    for k in range(n): t=G.r.uniform(.022,.05); book(x+G.r.uniform(-.01,.01),y+G.r.uniform(-.01,.01),q,G.r.uniform(-25,25)+90*G.r.randrange(2),G.r.uniform(.13,.18),G.r.uniform(.19,.25),t); q+=t+.005
    return .13
def openbook(x,y,z,rot=0):
    pg=mm('sayfa',(.80,.72,.56),.9)
    def f():
        for s in(-1,1): v=[];n=8
        for s in(-1,1):
            v=[(s*.15*k/7,yy,.004+.022*math.sin(min(1,k/3)*1.57)*(1-.75*k/7)) for yy in(-.105,.105) for k in range(8)]; mesh('ob',v,[(k,k+1,k+9,k+8) for k in range(7)],pg)
            for j in range(7): box(.11,.003,.0005,mm('murekkep',(.05,.04,.06),.8),(s*.08,-.08+.025*j,.027-.004),bv=0)
        box(.31,.22,.004,bookm(G.r.randrange(9)),(0,0,0),bv=0)
    return grp(f,(x,y,z),rot)
def paper(x,y,z,rot=None,w=.15,l=.21,col=(.84,.79,.68),lines=True):
    rot=G.r.uniform(-60,60) if rot is None else rot; q=z+.002+G.r.uniform(0,.003)
    def f():
        n=5; v=[(-w/2+w*i/(n-1),-l/2+l*j/(n-1),.004*abs(math.sin(i*1.7+j))) for j in range(n) for i in range(n)]; o=mesh('kagit',v,[(j*n+i,j*n+i+1,j*n+n+i+1,j*n+n+i) for j in range(n-1) for i in range(n-1)],mm('kagit%.2f%.2f'%col[:2],col,.9))
        if lines:
            for j in range(9): ll=w*.76*(1 if j%4<3 else .55); box(ll,.0028,.0006,mm('murekkep',(.05,.04,.06),.8),(-w*.38+ll/2,l*.36-j*l*.085,.0046),bv=0)
    return grp(f,(x,y,q),rot) and .07
def bottle(x,y,z,h=None,col=None,lab=True):
    h=h or G.r.uniform(.2,.33); r=h*.13; c=col or G.r.choice([(.02,.10,.04),(.16,.05,.01),(.10,.02,.03),(.25,.30,.32),(.02,.07,.13)]); m=mm('sise%.2f%.2f'%c[:2],c,.05,coat=.8,trans=.35); lathe([(0,0),(r,0),(r,h*.58),(r*.9,h*.66),(r*.36,h*.78),(r*.34,h*.95),(r*.44,h*.96),(r*.44,h),(0,h)],m,24,(x,y,z)); cyl(r*.33,h*.05,mm('mantar',(.42,.25,.12),.9),(x,y,z+h*.99),n=12,bv=0)
    if lab: cyl(r*1.015,h*.26,mm('etiket%d'%G.r.randrange(4),lin(G.r.choice(['#e6d8b8','#b8322a','#26405a','#d8a24a'])),.8),(x,y,z+h*.2),n=24,bv=0)
    return r*1.3
def jar(x,y,z,h=None):
    h=h or G.r.uniform(.12,.2); r=h*.36; cyl(r,h,mm('kavanoz',(.55,.62,.66),.05,trans=.75,coat=.5),(x,y,z),n=24,bv=.01); cyl(r*.9,h*G.r.uniform(.4,.75),mm('ic%d'%G.r.randrange(6),lin(G.r.choice(['#c8862a','#8a2a2a','#5a7a2a','#d8c08a','#3a2418','#a85a8a'])),.6),(x,y,z+.005),n=20,bv=.005); cyl(r*1.04,h*.14,mm('kapak%d'%G.r.randrange(3),lin(G.r.choice(['#b8322a','#c9a24a','#7a8088'])),.4,metal=.5),(x,y,z+h*.95),n=24,bv=.004); return r*1.2
def boxy(x,y,z,s=None,col=None):
    """kapaklı, kurdeleli ya da etiketli karton kutu"""
    s=s or G.r.uniform(.08,.2); C=['#8a6a44','#5a3a2a','#3f5a6a','#8a3a3a','#c9a868','#4a5a3a','#6a5a7a','#a8a090']; c=col or G.r.choice(C); m=mm('kutu'+c,lin(c),.7); h=s*G.r.uniform(.4,.8); t=G.r.random(); a=G.r.uniform(-40,40); w,d=s*1.3,s*.9
    def f():
        box(w,d,h,m,(0,0,0),bv=.004); box(w*1.03,d*1.04,h*.28,mm('kapak'+c,tuple(min(1,q*1.35+.01) for q in lin(c)[:3]),.65),(0,0,h*.76),bv=.004)
        if t<.45:
            k=mm('kurd%d'%int(t*9),lin(['#c23b5a','#e8dcc0','#d8a040','#3f8a8a','#efe6d8'][int(t*9)]),.45,sheen=.4); box(w*.13,d*1.055,h*1.052,k,(0,0,0),bv=.002); box(w*1.045,w*.13,h*1.052,k,(0,0,0),bv=.002); [torus(s*.13,s*.028,k,(q*s*.11,0,h*1.05+s*.05),(70,0,q*24),18,6) for q in(-1,1)]
        elif t<.85:
            box(w*.42,.002,h*.34,mm('etk0',(.80,.74,.60),.8),(0,-d/2-.001,h*.26),bv=0); [box(w*.30,.001,h*.03,mm('murek',(.06,.05,.09),.8),(0,-d/2-.0025,h*(.36+.09*q)),bv=0) for q in(0,1)]
    grp(f,(x,y,z),a); return s*.75
def mug(x,y,z):
    c=G.r.choice(['#d8d0c4','#b8433a','#3a6a8a','#e0b04a','#4a6a4a']); m=mm('kupa'+c,lin(c),.25,coat=.6); lathe([(0,.004),(.036,0),(.040,.09),(.035,.09),(.032,.012),(0,.012)],m,24,(x,y,z)); torus(.024,.006,m,(x+.05,y,z+.045),(90,0,0),20,8); return .055
def tcup(x,y,z):
    """ince belli çay bardağı"""
    g=mm('camb',(.85,.92,.95),.03,trans=.9,coat=.5); lathe([(0,.004),(.022,.0),(.024,.02),(.018,.05),(.026,.088),(.0245,.088),(.0165,.05),(.022,.02),(0,.012)],g,24,(x,y,z+.008)); lathe([(0,0),(.021,0),(.016,.032),(.0225,.066),(0,.066)],mm('cay',(.45,.07,.01),.1,coat=.5),20,(x,y,z+.018)); lathe([(0,0),(.035,.002),(.055,.012),(.052,.013),(0,.006)],mm('tabakb',(.82,.78,.74),.2,coat=.5),28,(x,y,z)); return .06
def plate(x,y,z,r=.11,col='#e8e2d6'): lathe([(0,.004),(r*.6,.002),(r,.016),(r*.98,.019),(r*.58,.008),(0,.008)],mm('tabak'+col,lin(col),.2,coat=.6),36,(x,y,z)); return r
def candle(x,y,z,h=.14,lit=True,r=.018):
    lathe([(0,0),(r*2.6,.0),(r*2.4,.012),(r*1.2,.015),(r*1.2,.03),(0,.03)],mm('pirinc',(.75,.48,.18),.25,metal=1),24,(x,y,z)); cyl(r,h,mm('mumm',(.85,.74,.55),.5,sss=.3),(x,y,z+.025),n=16)
    if lit: sph(r*.55,glow('alev',(1,.55,.15),30),(x,y,z+.025+h+.018),(1,1,2.1),12); point((x,y,z+h+.08),(1,.55,.2),4,.02)
    return .05
def frame_s(x,y,z): P('standing_picture_frame_0%d'%G.r.choice([1,2]),(x,y,z),G.r.uniform(60,120)-0,scale=.8); return .1
def coins(x,y,z):
    m=mm('sikke',(.72,.45,.14),.3,metal=1)
    for _ in range(7): cyl(.012,.002,m,(x+G.r.uniform(-.05,.05),y+G.r.uniform(-.04,.04),z+G.r.uniform(0,.006)),(G.r.uniform(-8,8),0,0),n=14,bv=0)
    return .07
def pencil(x,y,z): 
    a=G.r.uniform(0,3.14); c=G.r.choice(['#d8a22a','#b8322a','#26405a','#3a6a3a']); tube([(x-.08*math.cos(a),y-.08*math.sin(a),z+.005),(x+.08*math.cos(a),y+.08*math.sin(a),z+.005)],.004,mm('kalem'+c,lin(c),.5),smooth=False,bz=2); return .05
def rope(x,y,z,r=.13,n=4,col=(.42,.30,.16)):
    pts=[]; 
    for i in range(n*18): a=i/18*6.283; q=r*(1-.10*(i/18)%1); pts.append((x+q*math.cos(a)+.01*math.sin(i*.9),y+q*.9*math.sin(a),z+.018+.022*(i/18)))
    pts+= [(x+r*1.5,y-r*.4,z+.018),(x+r*2.1,y+.02,z+.018)]; tube(pts,.016,mm('ip',col,.95),bz=3,res=4); return r*1.4
def cloth(x,y,z,col='#8a3040',s=.35):
    n=16; r=np.random.default_rng(G.r.randrange(999)); h=cv2.resize(r.random((5,5)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC); v=[((i/(n-1)-.5)*s*1.3+.03*math.sin(j),(j/(n-1)-.5)*s+.03*math.cos(i*1.3),max(.004,float(h[j,i])*.09)) for j in range(n) for i in range(n)]; o=mesh('bez',v,[(j*n+i,j*n+i+1,j*n+n+i+1,j*n+n+i) for j in range(n-1) for i in range(n-1)],mm('bez'+col,lin(col),.9,sheen=.4)); o.modifiers.new('s','SUBSURF').render_levels=1; T(o,(x,y,z),(0,0,G.r.uniform(0,360))); return s*.5
OF=[paper,paper,pencil,stack,mug,frame_s,openbook,coins]; 
def opb(x,y,z): openbook(x,y,z,G.r.uniform(-40,40)); return .16
OF[6]=opb
# ------------------------------------------------------------ mobilya
def shelf(wall,x,w=1.1,h=2.2,rows=5,dp=.32,mt=None,pool=None,books=.75,z0=0,back=True,tag='raf',off=.02,anch=1):
    """dolu raf; her rafta çapa bırakır"""
    m=mt or wood(1.1); loc,rot=onwall(wall,x,off,z0); r=G.r; bm=[]; BL=[]
    def f():
        if back: box(w,.03,h,m,(0,-.015,0),bv=.004)
        for s in(-1,1): box(.05,dp,h,m,(s*(w/2-.025),-dp/2,0),bv=.01)
        box(w+.08,dp+.05,.06,m,(0,-dp/2,h),bv=.015); top=(h-.08)/rows
        for k in range(rows):
            z=.08+(h-.08)*k/rows; box(w-.06,dp-.01,.028,m,(0,-dp/2,z),bv=.004); q=-w/2+.06; z+=.028
            while q<w/2-.09:
                if r.random()<books:
                    n=r.randint(3,9)
                    for _ in range(n):
                        t=r.uniform(.02,.05); bh=min(top-.05,r.uniform(.19,.29)); 
                        if q+t>w/2-.05: break
                        ln=r.choice([0,0,0,0,r.uniform(-6,9)]); BL.append((bookm(r.randrange(99)),t*.95,min(.2,dp*.7),bh,(q+t/2,-dp*.5,z),ln)); 
                        if r.random()<.6: (lambda pr: BL.append((pr,t*.97,.003,.008,(q+t/2+math.sin(math.radians(ln))*bh*.8,-dp*.5-min(.2,dp*.7)/2-.001,z+bh*.8),ln)))(mm('pirinc',(.75,.48,.18),.25,metal=1))
                        q+=t+.001
                    q+=r.uniform(0,.03)
                else:
                    g=r.uniform(.14,.24); 
                    if q+g>w/2-.04: break
                    if r.random()<.30: bm.append((q+g/2,-dp*.62,z)); 
                    else:
                        it=item(r.choice(pool or [bottle,jar,boxy,stack,'brass_vase_04','ceramic_vase_03@.6']))
                        if callable(it): it(q+g/2,-dp*.5,z)
                        else:
                            nm,idx,sc=it; e=ext(nm,idx)*sc; k_=min(1,(top-.05)/float(e[2]),g*1.0/float(max(e[0],.01)),dp*.9/float(max(e[1],.01))); P(nm,(q+g/2,-dp*.5,z),r.uniform(-20,20),idx=idx,scale=sc*k_)
                    q+=g
        multi('kitaplar',BL)
    g=grp(f,loc,rot); a=math.radians(rot)
    for bx,by,bz in bm[:9]: G.manual.append((loc[0]+bx*math.cos(a)-by*math.sin(a),loc[1]+bx*math.sin(a)+by*math.cos(a),bz+z0,tag))
    return g
def table(x,y,w,d,h=.75,mt=None,rot=0,fg=False,leg=.07,apron=True,n=6,tag='masa'):
    m=mt or wood(1.2)
    def f():
        box(w,d,.045,m,(0,0,h-.045),bv=.012)
        if apron: box(w-.14,d-.14,.09,m,(0,0,h-.13),bv=.005)
        for a in(-1,1):
            for b in(-1,1): box(leg,leg,h-.045,m,(a*(w/2-.09),b*(d/2-.09),0),bv=.01,taper=1)
    g=grp(f,(x,y,0),rot); 
    if fg: FG(g)
    c=abs(math.cos(math.radians(rot)))>.5; ww,dd=(w,d) if c else (d,w); return surf(x-ww/2,x+ww/2,y-dd/2,y+dd/2,h,tag,n)
def counter(x,y,w,d,h=.95,mt=None,top=None,fg=False,n=8,panels=True):
    m=mt or T_('wooden_panels',.6,val=1.1); t=top or wood(1.4)
    def f():
        box(w,d,h-.05,m,(0,0,0),bv=.008); box(w+.08,d+.08,.05,t,(0,0,h-.05),bv=.012)
        if panels:
            k=max(1,int(w/.5))
            for i in range(k+1): box(.05,.03,h-.05,t,(-w/2+w*i/k,-d/2-.012,0),bv=.006)
    g=grp(f,(x,y,0),0)
    if fg: FG(g)
    return surf(x-w/2,x+w/2,y-d/2,y+d/2,h,'masa',n)
def lamp(x,y,z,name='desk_lamp_arm_01',rot=0,size=None,pw=14,h=None,col=WARM,scale=1):
    P(name,(x,y,z),rot,size,scale=scale); e=float(ext(name)[2])*scale if not size else size; point((x,y,z+(h if h else e*.75)),col,pw,.05)
def shade(x,y,z,h=.45,col='#e8b06a',pw=18,base='#3a2a22',r=.14,floor=False):
    m=mm('ayak'+base,lin(base),.35,coat=.4); hh=1.35 if floor else h*.55; lathe([(0,0),(r*.7,0),(r*.6,.02),(.018,.04),(.022,hh*.4),(.012,hh),(0,hh)],m,28,(x,y,z)); s=M('abaj%d'%id(m)+col); s.set(col=lin(col),rough=.9,emit=lin(col),es=2.0); lathe([(r*1.25,hh-.03),(r*.75,hh+h*.42)],s.m,36,(x,y,z)); point((x,y,z+hh+.05),WARM,pw,.05); return r*1.1
def pendant(x,y,z,h=None,col=WARM,pw=45,shape='kase',c='#20353a',r=.2):
    h=h or G.h; tube([(x,y,h),(x,y,z+.1)],.008,mm('kablo',(.02,.02,.02),.6),smooth=False); m=mm('avize'+c,lin(c),.3,coat=.5); lathe([(.02,.14),(.04,.13),(r*.7,.07),(r,-.02),(r*.96,-.02),(r*.66,.06),(.02,.11)],m,40,(x,y,z)); sph(.04,glow('ampul',(1,.72,.4),25),(x,y,z+.0),n=16); spot((x,y,z-.01),(x,y,0),col,pw,130,.06,.6); point((x,y,z-.06),col,pw*.12,.05)
def plant(x,y,z=0,name='potted_plant_01',idx=1,size=None,rot=0,fg=False): return P(name,(x,y,z),rot,size,fg,idx)
def crate(x,y,z=0,s=.5,rot=0,mt=None,fg=False,h=None):
    m=mt or T_('wood_planks_grey',1.2,val=1.3,tint=(1,.82,.62)); h=h or s*.75
    def f():
        box(s*1.2-.02,s-.02,h-.02,mm('kasaic',(.05,.03,.02),.9),(0,0,.01),bv=0)
        for k in range(4):
            zz=h*k/4+.01
            for a in(-1,1): box(s*1.2,.02,h/4-.015,m,(0,a*s/2,zz),bv=.004,seg=1); box(.02,s,h/4-.015,m,(a*s*.6,0,zz),bv=.004,seg=1)
        for a in(-1,1):
            for b in(-1,1): box(.05,.05,h,m,(a*s*.6,b*s/2,0),bv=.005,seg=1)
        for k in range(4): box(s*1.2/4-.012,s,.02,m,(-s*.6+s*1.2*(k+.5)/4,0,h),bv=.004,seg=1)
    g=grp(f,(x,y,z),rot); 
    if fg: FG(g)
    return z+h+.02
def floor_items(pool,n,x0=None,x1=None,y0=None,y1=None,na=14,z=0.0):
    s=surf(x0 if x0 is not None else -G.w/2+.2,x1 if x1 is not None else G.w/2-.2,y0 if y0 is not None else -G.d,y1 if y1 is not None else -.3,z,'zemin',na); return s
# ------------------------------------------------------------ UV izleri
def _trace_tex(kind,seed=0):
    p=DD+f'/cache/iz_{kind}{seed}.png'
    if os.path.exists(p): return p
    N=512; a=np.zeros((N,N),np.float32); r=np.random.default_rng(seed+5); el=lambda x,y,rx,ry,an=0,v=1:cv2.ellipse(a,(int(x*N),int(y*N)),(int(rx*N),int(ry*N)),an,0,360,v,-1,cv2.LINE_AA)
    if kind=='ayak': 
        el(.5,.30,.13,.22); el(.5,.80,.10,.12); cv2.rectangle(a,(int(.42*N),int(.45*N)),(int(.58*N),int(.66*N)),0,-1)
        for k in range(14): cv2.line(a,(int(.3*N),int((.08+k*.066)*N)),(int(.7*N),int((.05+k*.066)*N)),0,7)
    elif kind=='el':
        el(.5,.66,.17,.18)
        for i,(x,y,l,an) in enumerate(((.27,.56,.13,-50),(.36,.30,.17,-14),(.48,.23,.19,-3),(.60,.27,.18,8),(.70,.38,.14,20))): el(x,y,.045,l,an)
        a*=(.55+.45*(cv2.resize(r.random((40,40)).astype(np.float32),(N,N))>.35))
    elif kind=='sicrama':
        for _ in range(130): d=abs(r.normal(0,.2)); t=r.uniform(0,6.28); s=max(.004,.045*math.exp(-d*6)*r.uniform(.3,1.3)); el(.5+d*math.cos(t),.5+d*math.sin(t),s*r.uniform(1,1.8),s,math.degrees(t))
    elif kind=='surukle':
        for k in range(26): y=.3+.4*r.random(); x0=r.uniform(0,.2); cv2.line(a,(int(x0*N),int(y*N)),(int(r.uniform(.6,1)*N),int((y+r.uniform(-.05,.05))*N)),float(r.uniform(.3,1)),int(r.integers(3,16)),cv2.LINE_AA)
    elif kind=='parmak':
        Y,X=np.mgrid[0:N,0:N]/N-.5; q=np.sqrt((X*1.35)**2+(Y+.05*np.sin(X*9))**2); a=((np.sin(q*150+3*np.sin(X*6)+2*Y)>0)*(q<.42)).astype(np.float32)
    elif kind=='ok': cv2.arrowedLine(a,(40,256),(470,256),1,34,cv2.LINE_AA,tipLength=.32)
    elif kind=='yazi':
        for l in range(3):
            pts=[]; x=50
            while x<460: pts.append((int(x),int(130+l*120+r.uniform(-34,34)*(1 if r.random()<.8 else 1.6)))); x+=r.uniform(9,17)
            cv2.polylines(a,[np.array(pts,np.int32)],False,1,9,cv2.LINE_AA)
    a=cv2.GaussianBlur(a,(0,0),2.2); n=cv2.resize(r.random((64,64)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC); a=np.clip(a*(.55+.65*n),0,1); cv2.imwrite(p,(a*255).astype(np.uint8)); return p
def trace(kind,x,y,z=.006,rot=0,s=.3,wall=None,col=(.25,1,.75),st=5,seed=0,asp=1):
    m=M('iz'); t=m.new('TexImage'); t.image=img(_trace_tex(kind,seed),True); m.n.remove(m.b); e=m.new('Emission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=st*(.38 if kind in('surukle','sicrama') else .8); tr=m.new('BsdfTransparent'); mx=m.new('MixShader'); m.link(t.outputs[0],mx.inputs[0]); m.link(tr.outputs[0],mx.inputs[1]); m.link(e.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.out.inputs[0]); h=s*asp
    o=mesh('iz',[(-s/2,-h/2,0),(s/2,-h/2,0),(s/2,h/2,0),(-s/2,h/2,0)],[(0,1,2,3)],m.m); u=o.data.uv_layers.new(); [setattr(u.data[i],'uv',c) for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)])]
    if wall: loc,r=onwall(wall,x,.045+y,z); o.matrix_world=Matrix.Translation(loc)@Euler((0,0,math.radians(r))).to_matrix().to_4x4()@Euler((math.radians(90),0,0)).to_matrix().to_4x4()@Euler((0,0,math.radians(rot))).to_matrix().to_4x4()
    else: T(o,(x,y,z),(0,0,rot))
    o.hide_render=True; o.visible_shadow=False; G.uvo.append(o); return o
def steps(pts,s=.27,z=.012,col=(.25,1,.75),st=5):
    """noktalar boyunca ayak izleri"""
    pts=[Vector((*p,0)) for p in pts]; d=0; k=0
    for a,b in zip(pts[:-1],pts[1:]):
        v=(b-a); n=max(1,int(v.length/.36)); r=math.degrees(math.atan2(v.y,v.x))-90
        for i in range(n): p=a+v*(i/n); q=Vector((-v.y,v.x,0)).normalized()*(.09 if k%2 else -.09); trace('ayak',p.x+q.x,p.y+q.y,z,r+(5 if k%2 else -5),s,col=col,st=st*(1-.35*(k%5)/5),asp=1.05); k+=1
# ------------------------------------------------------------ çapalar + render
def _vis(sc,dg,cam,p,targetskip=.03):
    o=cam.location; d=(p-o); L=d.length; d.normalize(); q=o; 
    h=sc.ray_cast(dg,o,d,distance=L-targetskip); return (not h[0]),(h[4].name if h[0] else None)
def _ray(sc,dg,cam,u,v,skip=False):
    """görüntü noktası -> (nokta, normal, nesne, ön plan arkasında mı)"""
    a=math.tan(cam.data.angle/2); d=cam.matrix_world.to_quaternion()@Vector(((u*2-1)*a,(1-2*v)*a*1350/2400,-1)); d.normalize(); o=cam.matrix_world.translation.copy(); beh=False
    for _ in range(14):
        h=sc.ray_cast(dg,o,d,distance=30)
        if not h[0]: return None
        if skip and h[4].name in G.fg: beh=True; o=h[1]+d*.004; continue
        return h[1],h[2],h[4],beh
def _flat(sc,dg,p,r,hh,n=6,tol=.022):
    for i in range(n):
        a=6.283*i/n; h=sc.ray_cast(dg,p+Vector((r*math.cos(a),r*math.sin(a),hh)),Vector((0,0,-1)),distance=hh+tol)
        if not h[0] or abs(h[1].z-p.z)>tol: return False
    return True
def _hide(f):
    for o in G.uvo: o.hide_viewport=f
GEN_Z=['cardboard_box_01@.7','wicker_basket_01','vintage_suitcase:0@.7','vintage_suitcase:1@.6','rubber_boots:0','rubber_boots:1','baseball_01','dirty_football','Megaphone_01','metal_toolbox@.8','vintage_flashlight','modified_thermos','postcard_set_01:0','postcard_set_01:3','postcard_set_01:7','book_encyclopedia_set_01:1','book_encyclopedia_set_01:4','book_encyclopedia_set_01:9','boombox@.6','garden_gloves_01','fishermans_hat','vintage_oil_lamp@.8','wooden_lantern_01@.8','cassette_player','stone_01' if 0 else 'jug_01','binder_notebook','clipboard','umbrella' if 0 else 'wooden_handle_saber@.7','brass_pot_02@.8','metal_jug','cigarette_pack','vintage_hand_drill','wooden_stool_02','dustpan','lifebuoy' if 0 else 'ceramic_vase_03@.8','brass_candleholders:1','vintage_radio_transceiver:0','horse_statue_01','small_plastic_torch','mousetrap@1.4','wooden_bowl_01','CheeseBox_01','carved_wooden_plate','plastic_thermos','Camera_01:0','measuring_tape_01','lambis_shell@1.4','sungka_board@.6','tea_set_01:4']
GEN_U=['Camera_01:0','Camera_01:1','alarm_clock_01','brass_diya_lantern','cassette_player','cigarette_case','vintage_flashlight','small_plastic_torch','postcard_set_01:2','postcard_set_01:6','food_apple_01','food_pomegranate_01','lambis_shell','lightbulb_01','magnifying_glass_01','measuring_tape_01','medical_tape@1.4','metal_jug','modified_thermos','portable_cassette_player:0','rubber_duck_toy@.4','screwdriver','signal_flashlight:0','small_oil_can_01','spray_paint_bottles_02','vintage_video_camera','wooden_candlestick','wooden_bowl_02','carved_wooden_elephant','round_spectacles','vintage_stapler','brass_vase_04','jug_01@.8','horse_statue_01','tea_set_01:3','tea_set_01:6','book_encyclopedia_set_01:2','book_encyclopedia_set_01:12','wine_bottles_01:1','modified_thermos@.7','baseball_01','lemon','CheeseBox_01@.6','mousetrap','croissant','standing_picture_frame_02@.7','seadogs_compass']
def autofill(target=70,tries=1500):
    """boş kalan düz yüzeylere sahnenin kendi havuzundan küçük eşya serpiştir"""
    if G.id in('park','sokak','iskele'): target,tries=100,3200
    sc=G.sc; r=G.r; _hide(True); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); cam=sc.camera; f=1200/math.tan(cam.data.angle/2); PO=[]; n=0
    zem=G.pools.get('zemin') or []; ust=(G.pools.get('masa') or [])+(G.pools.get('raf') or []); 
    zem=[z for z in zem]+r.sample(GEN_Z,26); ust=ust+r.sample(GEN_U,28); use={}
    for _ in range(tries):
        if n>=target: break
        u,v=r.uniform(.02,.98),r.uniform(.30,.985); h=_ray(sc,dg,cam,u,v,True)
        if not h or h[1].z<.97 or h[0].z>2.3 or h[0].z<-.05 or h[2].name.startswith('su') or (h[0].y>.6 and G.id=='park'): continue # denize eşya koyma
        p=h[0]; fl=p.z<.06; pool=zem if fl else ust
        if not pool: continue
        ch=r.choice(pool); it=item(ch); ky=ch if callable(ch) else it[0]
        if use.get(ky,0)>=(5 if ky in(paper,book) else 3 if callable(ch) else 2): continue
        if callable(it): e=(.2,.2,.12); rad=.11
        else: e=ext(it[0],it[1])*it[2]; rad=float((e[0]+e[1])/4*.95)
        if rad>(.36 if fl else .17) or e[2]>.75 or rad<.012 or any((p.x-a)**2+(p.y-b)**2<(rad+c)**2 and abs(p.z-z)<.3 for a,b,z,c in PO): continue
        if not _flat(sc,dg,p,rad*.92,max(.06,float(e[2]))+.03): continue
        if callable(it): it(p.x,p.y,p.z)
        else: P(it[0],(p.x,p.y,p.z),r.uniform(-55,55),idx=it[1],scale=it[2])
        PO.append((p.x,p.y,p.z,rad)); n+=1; use[ky]=use.get(ky,0)+1
    _hide(False); return n
def anchors(want=28):
    sc=G.sc; _hide(True); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); cam=sc.camera; r=G.r; f=1200/math.tan(cam.data.angle/2); out=[]
    def proj(p): c=bpy_extras.object_utils.world_to_camera_view(sc,cam,p); return c.x,1-c.y,c.z
    q_=cam.matrix_world.to_quaternion(); R=q_@Vector((1,0,0)); U=q_@Vector((0,1,0)); cand=[(Vector((x,y,z+.006)),t) for x,y,z,t in G.manual]; nm=len(cand); nw=0
    for k in range(5200):
        if k<nm: p,tag=cand[k]
        else:
            u,v=r.uniform(.03,.97),r.uniform(.13,.965); h=_ray(sc,dg,cam,u,v,True)
            if not h: continue
            p,nn,ob,beh=h
            if p.z<-.05 or p.y>4 or ob.name.startswith(('su','silu')): continue # deniz ve uzak şehir
            if nn.z>.95: tag='zemin' if p.z<.08 else 'raf' if p.z>1.15 or (p.y>-.45 and p.z>.95) else 'masa'
            elif abs(nn.z)<.12 and (ob.name.startswith(('gok','agac','tablo','perde','tul','pencere','tente','kos','aynap','bez')) or any(sl.material and any(k.type=='EMISSION' for k in (sl.material.node_tree.nodes if sl.material.node_tree else ())) for sl in ob.material_slots)): continue # cam, tablo, perde üstüne belge asma
            elif abs(nn.z)<.12 and v<.62 and nw<3 and p.z>.7 and nn.dot((cam.location-p).normalized())>.55: tag='duvar'
            else: continue
        x,y,d=proj(p)
        if not(.03<x<.97 and .11<y<.965) or d<.6: continue
        ppm=f/d; s=float(np.clip(.44*ppm/430,.27,.70)); hw=100*s/2400; hh=90*s/1350; near=min([((x-a['x'])*1.78)**2+(y-a['y'])**2 for a in out] or [9])**.5
        if near<(.075 if tag=='zemin' else .066): continue
        rr=.055 if tag!='zemin' else .09
        if tag=='duvar':
            t=Vector((-nn.y,nn.x,0)); ok=True
            for a,b in((-1,0),(1,0),(0,1),(0,-1),(.7,.7),(-.7,-.7)):
                c=p+t*a*.13+Vector((0,0,b*.15))+nn*.12; hh_=sc.ray_cast(dg,c,-nn,distance=.2)
                if not hh_[0] or abs((hh_[1]-p).dot(nn))>.012: ok=False; break
            if not ok or not _vis(sc,dg,cam,p+nn*.01)[0]: continue
            nw+=1; z=0
        else:
            if k>=nm and not _flat(sc,dg,p,rr,.14,8,.02): continue
            hits=[_vis(sc,dg,cam,p+R*a*hw*2400/ppm+U*b*hh*1350/ppm+Vector((0,0,.004)),.07) for a in(-.7,0,.7) for b in(.10,.45,.9)]; oc=[n for v_,n in hits if not v_]; c0=_vis(sc,dg,cam,p+Vector((0,0,.012)))
            if len(oc)<=1 and c0[0]: z=0
            elif 3<=len(oc)<=5 and all(n in G.fg for n in oc) and sum(a['z'] for a in out)<6: z=1
            else: continue
        out.append(dict(x=round(x,4),y=round(y,4),s=round(s*(1.08 if tag=='zemin' else 1),3),rot=r.randint(-28,28),z=z,tag=tag))
    A=[a for a in out if a['z']==1][:7]; B=[a for a in out if a['z']==0]; by={}
    for a in B: by.setdefault(a['tag'],[]).append(a)
    # yüzeyler arasında dengeli seçim
    res=[]; 
    while len(res)<want-len(A) and any(by.values()):
        for k in list(by):
            if by[k]: res.append(by[k].pop(0))
    _hide(False); return A+res
def tonemap(a,exp=1.0,sat=1.08,warm=0):
    c=np.maximum(a[...,:3],0)*exp; b=cv2.GaussianBlur(np.clip(c-1.1,0,6),(0,0),a.shape[1]/160)*.30+cv2.GaussianBlur(np.clip(c-1.1,0,6),(0,0),a.shape[1]/50)*.16; c=c+b; c=np.clip((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0,1); l=(c*[.3,.59,.11]).sum(-1,keepdims=True); c=np.clip(l+(c-l)*sat,0,1)
    sh=np.array([.030,.036,.085]); c=c+sh*(1-l)**4*.55; s=np.where(c<=.0031308,c*12.92,1.055*np.power(np.maximum(c,1e-6),1/2.4)-.055); return np.clip(s,0,1).astype(np.float32)
def paint_fx(s,k=.42):
    """hafif yağlıboya dokunuşu: yönlü kuwahara karışımı"""
    r=4; I=s; m=[];v=[]; ks=r+1; g=cv2.cvtColor(I,cv2.COLOR_RGB2GRAY); K=np.ones((ks,ks),np.float32)/ks**2
    for ax,ay in((0,0),(r,0),(0,r),(r,r)): m.append(cv2.filter2D(I,-1,K,anchor=(ax,ay))); q=cv2.filter2D(g,-1,K,anchor=(ax,ay)); v.append(cv2.filter2D(g*g,-1,K,anchor=(ax,ay))-q*q)
    ix=np.argmin(np.stack(v),0); M_=np.stack(m); o=np.take_along_axis(M_,ix[None,...,None],0)[0]; o=o*k+I*(1-k); b=cv2.GaussianBlur(o,(0,0),1.6); return np.clip(o+(o-b)*.35,0,1)
def exr(p):
    im=bpy.data.images.load(p); w,h=im.size; a=np.empty(w*h*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h,w,4)[::-1].copy()
def savew(s,p,q,al=None,maxkb=None):
    from PIL import Image
    a=(s*255+.5).astype(np.uint8); 
    if al is not None: a=np.dstack([a,(al*255+.5).astype(np.uint8)])
    I=Image.fromarray(a)
    while True:
        I.save(p,'WEBP',quality=q,method=6); kb=os.path.getsize(p)//1024
        if not maxkb or kb<=maxkb or q<40: return kb
        q-=4
def camgolge(k=.86):
    '''cam: gölge ışınları içinden geçsin (kostiksiz çizimde kararmasın)'''
    for m in bpy.data.materials:
        if not m.node_tree or m.get('cg'): continue
        N=m.node_tree.nodes; b=next((n for n in N if n.type=='BSDF_PRINCIPLED'),None); o=next((n for n in N if n.type=='OUTPUT_MATERIAL'),None)
        if not b or not o or b.inputs['Transmission Weight'].is_linked or b.inputs['Transmission Weight'].default_value<.3 or not b.outputs[0].is_linked or b.outputs[0].links[0].to_node!=o: continue
        m['cg']=1; L=m.node_tree.links; t=N.new('ShaderNodeBsdfTransparent'); c=b.inputs['Base Color'].default_value; t.inputs[0].default_value=(*[min(1,x**.5) for x in c[:3]],1); lp=N.new('ShaderNodeLightPath'); mu=N.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=k*b.inputs['Transmission Weight'].default_value; L.new(lp.outputs['Is Shadow Ray'],mu.inputs[0]); mx=N.new('ShaderNodeMixShader'); L.new(mu.outputs[0],mx.inputs[0]); L.new(b.outputs[0],mx.inputs[1]); L.new(t.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],o.inputs[0])
def shoot(spp=48,exp=1.0,prev=False,want=28,light=None,sat=1.08):
    camgolge(); sc=G.sc; t=time.time(); nf=autofill(G.dol if hasattr(G,'dol') else 70); G.dol=70; A=anchors(want); print(G.id,'dolgu',nf,'çapa',len(A),'z1',sum(a['z'] for a in A),{t_:sum(a['tag']==t_ for a in A) for t_ in set(a['tag'] for a in A)},'fg',len(G.fg),round(time.time()-t),'sn',flush=True)
    tmp=DD+f'/cache/sc_{G.id}'; cy=sc.cycles; cy.samples=spp; cy.max_bounces=4; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transmission_bounces=4; cy.adaptive_threshold=.05; cy.adaptive_min_samples=5; res=(640,360) if prev else (1600,900); sc.render.resolution_x,sc.render.resolution_y=res; sc.render.filepath=tmp+'.exr'; bpy.ops.render.render(write_still=True); a=exr(tmp+'.exr')
    if not prev: a=np.maximum(cv2.resize(a,(2400,1350),interpolation=cv2.INTER_LANCZOS4),0)
    v=float(np.exp(np.log(np.maximum(a[...,:3].mean(-1),1e-4)).mean())); k=exp*(.115/v)**.55; s=tonemap(a,k,sat); s=paint_fx(s) if not prev else s; print(G.id,'log-ort',round(v,4),'poz',round(k,2),'ort',round(float(s.mean()),3),round(time.time()-t),'sn',flush=True)
    # ışık örnekleme (kil geçişi)
    w=bpy.data.materials.new('kil'); w.use_nodes=True; b=w.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(.8,.8,.8,1); b.inputs['Roughness'].default_value=1; vl=sc.view_layers[0]; vl.material_override=w; sc.render.resolution_x,sc.render.resolution_y=480,270; sc.cycles.samples=6; sc.render.filepath=tmp+'_l.exr'; bpy.ops.render.render(write_still=True); L=tonemap(exr(tmp+'_l.exr'),k*1.25,1.0); vl.material_override=None
    for q in A:
        x,y=int(q['x']*480),int(q['y']*270); c=L[max(0,y-5):y+6,max(0,x-5):x+6].reshape(-1,3).mean(0); c=c/max(.55,c.max())*min(1,.42+c.max()*.62); q['c']='#%02x%02x%02x'%tuple(int(min(1,x)*255) for x in c)
    if prev:
        from PIL import Image,ImageDraw
        I=Image.fromarray((s*255).astype(np.uint8)); d=ImageDraw.Draw(I)
        if prev==2:
            for q in A: x,y=q['x']*640,q['y']*360; h=34*q['s']; d.rectangle((x-h,y-h,x+h,y+h*.4),outline=(255,80,80) if q['z'] else (90,255,160)); d.text((x-4,y-8),q['tag'][0],fill='white')
        I.save(DD+f'/out/sc/{G.id}_p.png'); 
        if prev!=3: return A
    else: print('KB',savew(s,W0+G.id+'.webp',80,maxkb=350),flush=True)
    # ön katman
    if G.fg and not prev and any(a['z'] for a in A):
        for o in bpy.data.objects: 
            if o.type in('MESH','CURVE'): o.is_holdout=o.name not in G.fg
        sc.render.film_transparent=True; sc.render.resolution_x,sc.render.resolution_y=2400,1350; sc.cycles.samples=3; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.render.filepath=tmp+'_f.exr'; bpy.ops.render.render(write_still=True); al=np.clip(exr(tmp+'_f.exr')[...,3],0,1); sc.cycles.use_denoising=True; sc.render.film_transparent=False
        for o in bpy.data.objects:
            if o.type in('MESH','CURVE'): o.is_holdout=False
        # yalnız z=1 çapaların çevresi kalsın
        mk=np.zeros(al.shape,np.float32)
        for q in A:
            if q['z']: x,y=int(q['x']*2400),int(q['y']*1350); h=int(190*q['s'])+20; mk[max(0,y-h):y+h,max(0,x-h):x+h]=1
        al=al*mk; al=cv2.GaussianBlur(al,(0,0),.7); al[al<.02]=0; print('fg KB',savew(s*(al>0)[...,None],W0+G.id+'-fg.webp',70,al,120),flush=True)
        J=dict(fg=f'scenes/{G.id}-fg.webp')
    else: J={}
    J.update(w=2400,h=1350,anchors=A,light=light or dict(dir='sol',col='#ffcf9a',amb='#33406e'))
    if G.uvo:
        for l in G.norm: l.hide_render=True
        for o in G.uvo+G.uvl: o.hide_render=False
        off=[]
        for m in bpy.data.materials:
            if m.use_nodes and not m.name.startswith('iz'):
                for n in m.node_tree.nodes:
                    if n.type=='EMISSION': n.inputs[1].default_value=0
                    if n.type=='BSDF_PRINCIPLED': n.inputs['Emission Strength'].default_value=0
        b=sc.world.node_tree.nodes['Background']; b.inputs[0].default_value=(.10,.05,.42,1); b.inputs[1].default_value=.16
        area((0,-G.d-1.2,2.6),(0,-1,.6),(.32,.10,1),150,2.4,uv=True).hide_render=False
        for x in(-.32,.32): spot((x*G.w,-G.d*.5,G.h-.15),(x*G.w*.9,-G.d*.4,0),(.30,.16,1),90,120,.1,uv=True).hide_render=False
        sc.render.resolution_x,sc.render.resolution_y=(480,270) if prev else (1280,720); sc.cycles.max_bounces=3; sc.cycles.samples=5 if prev else 10; sc.render.filepath=tmp+'_u.exr'; bpy.ops.render.render(write_still=True); u=exr(tmp+'_u.exr'); s=tonemap(u,{'sokak':3.4,'depo':2.2,'antikaci':2.2}.get(G.id,1.7),1.15)
        if prev:
            from PIL import Image
            Image.fromarray((s*255).astype(np.uint8)).save(DD+f'/out/sc/{G.id}_pu.png'); return A
        print('uv KB',savew(s,W0+G.id+'-uv.webp',72,maxkb=150),flush=True); J['uv']=f'scenes/{G.id}-uv.webp'
    if not prev: json.dump(J,open(DD+f'/out/sc/{G.id}.json','w'))
    print(G.id,'BİTTİ',round(time.time()-t),'sn',flush=True)
