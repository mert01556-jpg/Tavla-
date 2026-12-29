import sys; sys.path.insert(0,'/tmp/duo-uretim/art/src')
sys.dont_write_bytecode=True
from kit2 import *
OUT=S+'/artA/out'
def grp(fn,loc=(0,0,0),rot=(0,0,0),sc=1):
    """run fn, parent everything it made to one empty"""
    e=bpy.data.objects.new('grp',None); link(e); b=set(bpy.data.objects); fn()
    for o in set(bpy.data.objects)-b:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=[math.radians(a) for a in rot]; e.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc; return e
def poly(pts,mt,z=0,name='poly'):
    return mesh(name,[(x,y,z) for x,y in pts],[tuple(range(len(pts)))],mt,smooth=False)
def extr(pts,d,mt,bv=.0,name='ext'):
    """flat outline in xy, thickness d along z"""
    n=len(pts); v=[(x,y,0) for x,y in pts]+[(x,y,d) for x,y in pts]; o=mesh(name,v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mt); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if bv: bevel(o,bv,2,angle=30)
    else: o.data.shade_flat()
    return o
def rrect(w,h,r,n=6):
    P=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): a=math.radians(a0+90*i/n); P.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return P
def pearl(name='pearl',base=(.86,.84,.80)):
    m=M(name); tc=m.new('TexCoord'); n=m.new('TexNoise'); n.inputs['Scale'].default_value=9; n.inputs['Detail'].default_value=3; n.inputs['Distortion'].default_value=1.5; m.link(tc.outputs['Object'],n.inputs[0]); r=m.new('ValToRGB'); e=r.color_ramp.elements; e[0].position=.30; e[1].position=.72; e[0].color=(.55,.82,.92,1); e[1].color=(.98,.70,.80,1); x=e.new(.5); x.color=(*base,1); m.link(n.outputs[0],r.inputs[0]); m.set(col=r.outputs[0],rough=.16,coat=.7,spec=.7,emit=r.outputs[0],es=.05); return m.m
def imgmat(path,name,rough=.4,coat=.4,es=0,uv='UV'):
    m=M(name); t=m.new('TexImage'); t.image=img(path); t.extension='CLIP' if 0 else 'EXTEND'; tc=m.new('TexCoord'); m.link(tc.outputs[uv],t.inputs[0]); m.set(col=t.outputs[0],rough=rough,coat=coat)
    if es: m.set(emit=t.outputs[0],es=es)
    return m.m
def mosaic(name,cols,st=2.4,scale=9):
    m=M(name); tc=m.new('TexCoord'); v=m.new('TexVoronoi',feature='F1'); v.inputs['Scale'].default_value=scale; m.link(tc.outputs['Object'],v.inputs[0]); d=m.new('TexVoronoi',feature='DISTANCE_TO_EDGE'); d.inputs['Scale'].default_value=scale; m.link(tc.outputs['Object'],d.inputs[0])
    s=m.new('SeparateColor'); m.link(v.outputs['Color'],s.inputs[0]); r=m.new('ValToRGB'); r.color_ramp.interpolation='CONSTANT'; e=r.color_ramp.elements; e[0].color=(*cols[0],1); e[1].color=(*cols[1],1); e[1].position=1/len(cols)
    for i,c in enumerate(cols[2:]): x=e.new((i+2)/len(cols)); x.color=(*c,1)
    m.link(s.outputs[0],r.inputs[0]); g=m.new('Math',operation='GREATER_THAN'); g.inputs[1].default_value=.045; m.link(d.outputs[0],g.inputs[0]); mu=m.new('Math',operation='MULTIPLY'); mu.inputs[1].default_value=st; m.link(g.outputs[0],mu.inputs[0]); m.set(col=(.03,.025,.03),rough=.25,emit=r.outputs[0],es=mu.outputs[0],coat=.5); return m.m
def turkish_lamp(loc,mt,brass,s=1,chain=.6,light=None):
    x,y,z=loc
    lathe([(0,-.17),(.07,-.165),(.15,-.10),(.18,0),(.15,.10),(.08,.165),(.06,.17)],mt,40,loc,sc=s)
    lathe([(.0,.26),(.03,.26),(.05,.20),(.09,.165),(.085,.15),(.0,.15)],brass,30,loc,sc=s); lathe([(0,-.27),(.012,-.25),(.03,-.20),(.075,-.165),(.07,-.15),(0,-.15)],brass,30,loc,sc=s)
    torus(.182,.008,brass,loc,sc=s,n=40,k=8); tube([(x,y,z+.26*s),(x,y,z+.26*s+chain)],.009*s,brass,smooth=False)
    if light: plight((x,y-.24*s,z),light,5*s*s,.12)
def tea(loc,s=1,sc_=1,spoon=True,plate=None,rot=0):
    """ince belli cay"""
    def f():
        if 'tealiq' in bpy.data.materials: tl,gl,pt,pr,si=[bpy.data.materials[k] for k in('tealiq','teagl','teapl','teared','teasi')]
        else:
            tl=mat('tealiq',(.50,.030,.004),.07,trans=.45,ior=1.2,coat=.8,emit=(1.0,.09,.008),es=.17); gl=mat('teagl',(.95,.98,1),.02,trans=1.0,ior=1.12,coat=.5,spec=.6); pt=mat('teapl',(.86,.88,.92),.15,coat=.7); pr=mat('teared',(.72,.03,.05),.2,coat=.5); si=mat('teasi',(.85,.85,.9),.18,metal=1)
        lathe([(0,.0),(.13,0),(.15,.01),(.235,.045),(.24,.055),(.14,.024),(0,.02)],pt,48); torus(.215,.008,pr,(0,0,.044),n=48,k=8); torus(.15,.005,mat('teagold',(1,.62,.2),.2,metal=1) if 'teagold' not in bpy.data.materials else bpy.data.materials['teagold'],(0,0,.028),n=48,k=8)
        pf=[(.085,.03),(.115,.045),(.118,.10),(.098,.17),(.078,.225),(.086,.29),(.112,.355),(.128,.42)]
        lathe([(0,.045)]+[(r-.010,z+.012) for r,z in pf[:-1]]+[(.114,.385),(0,.385)],tl,40)
        lathe([(0,.026),(.085,.026)]+pf+[(.123,.42)],gl,40); torus(.126,.0055,mat('teagold2',(1,.72,.35),.15,metal=1,emit=GO,es=.25) if 'teagold2' not in bpy.data.materials else bpy.data.materials['teagold2'],(0,0,.42),n=40,k=8)
        if spoon: tube([(.03,-.05,.40),(.10,-.09,.47),(.17,-.13,.54)],.009,si); 
        for k in(0,1): box(.05,.05,.04,mat('sugar',(.95,.95,.97),.7) if 'sugar' not in bpy.data.materials else bpy.data.materials['sugar'],(-.165+.03*k,-.07-.055*k,.05),(0,0,20*k),bv=.006)
    return grp(f,loc,(0,0,rot),s)
def steam(loc,h=.5,s=1,mt=None):
    m=mt or (bpy.data.materials.get('steam') or glow('steam',(.75,.85,1),.35,.5))
    x,y,z=loc
    for k,(dx,a) in enumerate(((-.05,.0),(.05,1.7))): tube([(x+dx*s+.035*s*math.sin(a+i*1.1)*(1+i*.12),y,z+h*i/9) for i in range(10)],.012*s,m,radii=[.2,.8,1,1,.9,.8,.6,.45,.25,.02])
def pip_die(loc,s,rot,body,pip,top=6,front=5,right=3):
    """die, edge s; top/front/right faces towards camera"""
    G={1:[(0,0)],2:[(-1,-1),(1,1)],3:[(-1,-1),(0,0),(1,1)],4:[(-1,-1),(1,-1),(-1,1),(1,1)],5:[(-1,-1),(1,-1),(-1,1),(1,1),(0,0)],6:[(-1,-1),(-1,0),(-1,1),(1,-1),(1,0),(1,1)]}
    def f():
        box(1,1,1,body,bv=.17,seg=6,base=False)
        for n,fr in((top,lambda u,v:(u,v,.5)),(front,lambda u,v:(u,-.5,v)),(right,lambda u,v:(.5,u,v)),(7-right,lambda u,v:(-.5,u,v))):
            for a,b in G[n]:
                p=fr(a*.25,b*.25); q=[abs(c)>.49 for c in p]; sph(.088 if n>1 else .13,pip,p,[.35 if c else 1 for c in q],16)
    return grp(f,loc,rot,s)
def finish(name,qs,ban=None,nogloss=(),**rk):
    """rk -> rig(); qs like 'l' 'h' 'b' 'c' comma separated"""
    rig(**rk)
    for o in bpy.data.objects:
        if o.type=='LIGHT' and o.data.type=='AREA' and o.name.split('.')[0] in nogloss: o.visible_glossy=False
    sc=bpy.context.scene; cam=sc.camera; import time; base=(cam.location.copy(),cam.rotation_euler.copy(),cam.data.lens)
    for q in qs.split(','):
        cam.location,cam.rotation_euler,cam.data.lens=base
        if q in('b','c'):
            B=dict(span=7.4,elev=17,az=0,tx=-1.25,ty=0,tz=.75,lens=60); B.update(ban or {})
            w,h,sp={'b':(1120,374,36),'c':(660,220,18)}[q]; e=math.radians(B['elev']); a=math.radians(-90+B['az']); D=B['span']*B['lens']/36; t=Vector((B['tx'],B['ty'],B['tz'])); cam.data.lens=B['lens']; cam.location=t+Vector((D*math.cos(e)*math.cos(a),D*math.cos(e)*math.sin(a),D*math.sin(e))); cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler()
        else: w,sp={'l':(512,20),'m':(720,36),'h':(900,40)}[q]; h=w
        sc.render.resolution_x,sc.render.resolution_y=w,h; sc.cycles.samples=sp; p=f'{OUT}/{name}_{q}.exr'; sc.render.filepath=p; t0=time.time(); bpy.ops.render.render(write_still=True); tonpy(p); print('RENDER',name,q,round(time.time()-t0,1),'s',flush=True)
from PIL import Image,ImageDraw,ImageFont
TX=S+'/artA/tex'; os.makedirs(TX,exist_ok=True); BF=S+'/art/baloo800.ttf'
def uvshape(pts,mt,z=0,flip=False,name='uv',ext=None):
    """flat ngon with 0..1 uv over bbox"""
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]; x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
    if ext: x0,x1,y0,y1=ext
    n=len(pts); o=mesh(name,[(x,y,z) for x,y in pts],[tuple(range(n))[::-1] if flip else tuple(range(n))],mt,smooth=False); u=o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: v=o.data.vertices[l.vertex_index].co; a=(v.x-x0)/(x1-x0); u.data[l.index].uv=(1-a if flip else a,(v.y-y0)/(y1-y0))
    return o
def suit(d,k,x,y,s,col):
    """draw suit k centred, height ~2s"""
    if k=='h': P=heart_pts(60,1); d.polygon([(x+a*s*.98,y-(b+.12)*s*1.0) for a,b in P],fill=col)
    elif k=='d': d.polygon([(x,y-s*1.1),(x+s*.82,y),(x,y+s*1.1),(x-s*.82,y)],fill=col)
    elif k=='s': P=heart_pts(60,1); d.polygon([(x+a*s*.98,y+(b+.02)*s*.95-s*.12) for a,b in P],fill=col); d.polygon([(x,y+s*.1),(x+s*.42,y+s*1.08),(x-s*.42,y+s*1.08)],fill=col)
    else:
        for a,b in((0,-.52),(-.52,.22),(.52,.22)): d.ellipse([x+(a-.47)*s,y+(b-.47)*s,x+(a+.47)*s,y+(b+.47)*s],fill=col)
        d.polygon([(x,y-s*.1),(x+s*.40,y+s*1.05),(x-s*.40,y+s*1.05)],fill=col)
CW,CH=360,520
def cardimg(rank,su):
    p=f'{TX}/c_{rank}{su}.png'
    R=(206,28,58); K=(30,26,52); col=R if su in 'hd' else K; gold=(196,140,48)
    im=Image.new('RGB',(CW*2,CH*2),(236,218,186)); d=ImageDraw.Draw(im); W,H=CW*2,CH*2
    def corner(im):
        d=ImageDraw.Draw(im); f=ImageFont.truetype(BF,190 if len(rank)==1 else 150); d.text((96,112),rank,font=f,fill=col,anchor='mm'); suit(d,su,96,258,50,col)
    if rank=='A': 
        for r in(210,222): d.ellipse([W/2-r,H/2-r,W/2+r,H/2+r],outline=gold,width=5)
        for i in range(24): a=i*math.pi/12; d.ellipse([W/2+250*math.cos(a)-8,H/2+250*math.sin(a)-8,W/2+250*math.cos(a)+8,H/2+250*math.sin(a)+8],fill=gold)
        suit(d,su,W/2,H/2,150,col)
    elif rank in 'JQK':
        d.rounded_rectangle([176,120,W-176,H-120],36,fill=(58,24,64) if su in 'hd' else (22,40,84),outline=gold,width=10); d.rounded_rectangle([196,140,W-196,H-140],26,outline=(236,190,96),width=3)
        for i in range(12): a=i*math.pi/6; d.polygon([(W/2+60*math.cos(a-.12),H/2+60*math.sin(a-.12)),(W/2+175*math.cos(a),H/2+175*math.sin(a)),(W/2+60*math.cos(a+.12),H/2+60*math.sin(a+.12))],fill=(120,44,84) if su in 'hd' else (40,84,140))
        d.text((W/2,H/2+22),rank,font=ImageFont.truetype(BF,330),fill=(255,214,130),anchor='mm')
        for s_ in(1,-1):
            y=H/2-s_*270; d.polygon([(W/2-90,y+s_*40),(W/2-105,y-s_*40),(W/2-50,y),(W/2,y-s_*62),(W/2+50,y),(W/2+105,y-s_*40),(W/2+90,y+s_*40)],fill=(255,206,104)); d.ellipse([W/2-14,y-s_*70-14,W/2+14,y-s_*70+14],fill=(255,120,150) if su in 'hd' else (120,220,255))
    else:
        n=int(rank); L={2:[(0,-1),(0,1)],3:[(0,-1),(0,0),(0,1)],7:[(-1,-1),(1,-1),(-1,0),(1,0),(-1,1),(1,1),(0,-.5)],10:[(-1,-1),(1,-1),(-1,-.34),(1,-.34),(-1,.34),(1,.34),(-1,1),(1,1),(0,-.67),(0,.67)],5:[(-1,-1),(1,-1),(0,0),(-1,1),(1,1)],8:[(-1,-1),(1,-1),(-1,0),(1,0),(-1,1),(1,1),(0,-.5),(0,.5)]}[n]
        for a,b in L: suit(d,su,W/2+a*118,H/2+b*320,62 if n>3 else 84,col)
    corner(im); r=im.rotate(180); corner(r); im=r.rotate(180); d=ImageDraw.Draw(im); d.rounded_rectangle([14,14,W-14,H-14],40,outline=(214,190,150),width=5)
    im.resize((CW,CH),Image.LANCZOS).save(p); return p
def backimg(name,c,c2):
    p=f'{TX}/b_{name}.png'; W,H=CW*2,CH*2; im=Image.new('RGB',(W,H),(250,240,220)); d=ImageDraw.Draw(im); g=(255,206,110); d.rounded_rectangle([34,34,W-34,H-34],40,fill=c,outline=g,width=8)
    for i in range(-2,16):
        for j in range(-2,20):
            x,y=80+i*56+(j%2)*28,80+j*50
            if 70<x<W-70 and 70<y<H-70: d.polygon([(x,y-20),(x+20,y),(x,y+20),(x-20,y)],outline=c2,width=5)
    d.ellipse([W/2-150,H/2-150,W/2+150,H/2+150],fill=c,outline=g,width=8); suit(d,'h',W/2,H/2,92,g); im.resize((CW,CH),Image.LANCZOS).save(p); return p
def card(face,back,loc,rot,s=.55,es=.06,edge=None):
    """standing in local xy, face +z; s=width"""
    w,h=1,CH/CW; o=rrect(w,h,.075); m=lambda p:bpy.data.materials.get('i_'+os.path.basename(p)) or imgmat(p,'i_'+os.path.basename(p),.38,.35,es)
    def f(): uvshape(o,m(face),.008); uvshape(o,m(back),-.008,True); extr(rrect(w-.004,h-.004,.075),.0156,edge or bpy.data.materials.get('cedge') or mat('cedge',(.85,.78,.65),.6)).location=(0,0,-.0078)
    return grp(f,loc,rot,s)
def rep(path,name,scale,rough=.3,coat=.5,es=0,bump=0,val=1):
    """planar xy repeating image in object space"""
    m=M(name); t=m.new('TexImage'); t.image=img(path); tc=m.new('TexCoord'); mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(scale,)*3; m.link(tc.outputs['Object'],mp.inputs[0]); m.link(mp.outputs[0],t.inputs[0]); hs=m.new('HueSaturation'); hs.inputs['Value'].default_value=val; m.link(t.outputs[0],hs.inputs['Color']); m.set(col=hs.outputs[0],rough=rough,coat=coat)
    if es: m.set(emit=t.outputs[0],es=es)
    return m.m
def iznik():
    p=TX+'/iznik.png'; n=1024; im=Image.new('RGB',(n,n),(226,232,236)); d=ImageDraw.Draw(im); B=(24,66,158); T_=(26,150,170); R=(196,44,40); c=n/2
    def star(cx,cy,r1,r2,k,col,a0=0): d.polygon([(cx+(r1 if i%2==0 else r2)*math.cos(a0+i*math.pi/k),cy+(r1 if i%2==0 else r2)*math.sin(a0+i*math.pi/k)) for i in range(2*k)],fill=col)
    for x in(0,n):
        for y in(0,n): star(x,y,330,230,8,B); star(x,y,270,170,8,(226,232,236)); star(x,y,220,120,8,T_); d.ellipse([x-90,y-90,x+90,y+90],fill=R)
    star(c,c,400,250,8,B,.39); star(c,c,330,190,8,(226,232,236),.39)
    for i in range(8): a=i*math.pi/4; x,y=c+190*math.cos(a),c+190*math.sin(a); d.ellipse([x-62,y-62,x+62,y+62],fill=R if i%2 else T_); d.ellipse([x-26,y-26,x+26,y+26],fill=(240,240,236))
    d.ellipse([c-100,c-100,c+100,c+100],fill=B); star(c,c,86,44,8,(240,240,236))
    d.rectangle([0,0,n-1,n-1],outline=(120,130,140),width=7); im.save(p); return p
def velvet(name,col,sh=(1,1,1)):
    m=M(name); m.set(col=col,rough=.9,sheen=1.0,spec=.1); i=m.b.inputs.get('Sheen Tint'); i.default_value=(*sh,1); m.b.inputs['Sheen Roughness'].default_value=.35; return m.m
