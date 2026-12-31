import bpy, json, sys, math, numpy as np, cv2, os
from mathutils import Vector
data=json.load(open(sys.argv[1])); outd=sys.argv[2]; pal=json.load(open(sys.argv[3])) if len(sys.argv)>3 else {}
RES=int(os.environ.get('RES','224')); SMP=int(os.environ.get('SMP','40'))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=SMP; sc.cycles.use_denoising=True; sc.render.threads_mode='FIXED'; sc.render.threads=2
sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=RES; sc.view_settings.view_transform='Standard'; sc.cycles.max_bounces=5
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.use_persistent_data=False
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.5,.55,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
def light(loc,e,size,col):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
light((-14,-22,20),5200,9,(1,.95,.88)); light((18,-10,-6),1900,8,(1,.35,.6)); light((-18,-6,-8),1100,8,(.45,.75,1)); light((2,-26,2),1100,14,(1,.9,.85))
cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); co.location=(0,-74,0); co.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(co); sc.camera=co
def lin(h): h=h.lstrip('#'); return [((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4)]
P={ # tüp üst, tüp alt, dolgu üst, dolgu alt
 'peach':('#ffe9cf','#ff9d86','#ff8f8a','#d9487f'),'gold':('#fff0c4','#ffb052','#ffc25e','#e87a3a'),'rose':('#ffe0ea','#ff7fae','#ff6b9d','#c23a80'),
 'mint':('#e2fff0','#6fd6ac','#4cc79a','#23836f'),'sky':('#e6f7ff','#7cc4f5','#5aa9ee','#3a62c4'),'violet':('#f1e6ff','#b48cf5','#9a74ec','#5f43b8'),
 'cream':('#ffffff','#f3d3bd','#f6e4d2','#c9947c'),'cocoa':('#f6ddc4','#c98a63','#9a5b41','#5e3230'),'red':('#ffe3dc','#ff7566','#f25555','#a92850')}
def mat(name,a,b,em=.0,rough=.28):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; bs=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeNewGeometry'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); mr=nt.nodes.new('ShaderNodeMapRange'); cr=nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Position'],sx.inputs[0]); nt.links.new(sx.outputs['Z'],mr.inputs[0]); mr.inputs[1].default_value=-10; mr.inputs[2].default_value=10; nt.links.new(mr.outputs[0],cr.inputs[0]); cr.color_ramp.elements[0].color=(*lin(b),1); cr.color_ramp.elements[1].color=(*lin(a),1); cr.color_ramp.elements[0].position=.08; cr.color_ramp.elements[1].position=.92
    nt.links.new(cr.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=rough; bs.inputs['Coat Weight'].default_value=.5; bs.inputs['Coat Roughness'].default_value=.12; bs.inputs['Subsurface Weight'].default_value=.0
    nt.links.new(cr.outputs[0],bs.inputs['Emission Color']); bs.inputs['Emission Strength'].default_value=em; return m
M={k:(mat(k+'t',v[0],v[1],.10),mat(k+'f',v[2],v[3],.10,.38)) for k,v in P.items()}
S=32
LINE=set("person-walking person-running person-arms-spread footprints feather leafy-green wind waves-horizontal zzz activity music list list-checks wheat hand arrow-left arrow-right arrow-up arrow-up-0-1 check x repeat undo-2 infinity phone-call tornado sparkles roller-coaster flower-2 trees biceps-flexed fishing-hook utensils utensils-crossed cable umbrella hand-coins hand-helping waves-ladder bike motorbike plug-zap users user user-round thermometer-sun thermometer-snowflake snowflake sprout sun wand-sparkles ear".split())
def fills(strokes,name):
    n=28*S; img=np.zeros((n,n),np.uint8)
    for s in strokes:
        pts=np.round((np.array(s)+2)*S).astype(np.int32).reshape(-1,1,2); cv2.polylines(img,[pts],False,255,int(1.9*S))
        for e in (s[0],s[-1]): cv2.circle(img,(int((e[0]+2)*S),int((e[1]+2)*S)),int(.95*S),255,-1)
    for gap in ([0] if name in LINE else [0,1.6,3.0,4.2]):
        im=img
        if gap:
            k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(gap*S)|1,)*2); im=cv2.morphologyEx(img,cv2.MORPH_CLOSE,k)
        ff=im.copy(); cv2.floodFill(ff,None,(0,0),128); inn=((ff!=128)&(img==0)).astype(np.uint8)*255
        if gap: inn=cv2.morphologyEx(inn,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(.5*S)|1,)*2))
        num,lab,st,_=cv2.connectedComponentsWithStats(inn); out=[]; tot=0
        for i in range(1,num):
            if st[i,4]<S*S*.5: continue
            tot+=st[i,4]; m=cv2.dilate((lab==i).astype(np.uint8)*255,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(.9*S)|1,)*2))
            cs,hi=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
            out.append([ (cv2.approxPolyDP(c,.02*S,True).reshape(-1,2)/S-2).tolist() for c in cs if len(c)>12])
        if tot>26*S*S: break
    return out
def XYZ(p,y=0): return (p[0]-12,y,12-p[1])
for name,strokes in data.items():
    if os.path.exists(os.path.join(outd,name+'.png')): continue
    objs=[]; tm,fm=M[pal.get(name,'peach')]
    piv=bpy.data.objects.new('piv',None); sc.collection.objects.link(piv); objs.append(piv)
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1.12; cu.bevel_resolution=5; cu.materials.append(tm)
    dots=[]
    for s in strokes:
        L=sum(math.dist(s[i],s[i+1]) for i in range(len(s)-1))
        if L<.3: dots.append((s[0],1.35)); continue
        closed=math.dist(s[0],s[-1])<.05 and len(s)>8; q=s[:-1] if closed else s
        sp=cu.splines.new('POLY'); sp.points.add(len(q)-1)
        for i,p in enumerate(q): sp.points[i].co=(*XYZ(p),1)
        sp.use_cyclic_u=closed; sp.use_smooth=True
        # köşe ve uçlara küre: yuvarlak birleşim
        if not closed: dots+= [(s[0],1.12),(s[-1],1.12)]
        for i in range(1,len(q)-1):
            a=np.subtract(q[i],q[i-1]); b=np.subtract(q[i+1],q[i]); c=np.dot(a,b)/(np.linalg.norm(a)*np.linalg.norm(b)+1e-9)
            if c<.75: dots.append((q[i],1.12))
    o=bpy.data.objects.new('s',cu); sc.collection.objects.link(o); o.parent=piv; objs.append(o)
    me=None
    for p,r in dots:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=r,location=XYZ(p)); d=bpy.context.object; me=d
        for f in d.data.polygons: f.use_smooth=True
        d.data.materials.append(tm); d.parent=piv; objs.append(d)
    for comp in fills(strokes,name):
        c2=bpy.data.curves.new('f','CURVE'); c2.dimensions='2D'; c2.fill_mode='BOTH'; c2.extrude=.25; c2.bevel_depth=.3; c2.bevel_resolution=3; c2.offset=-.3; c2.materials.append(fm)
        for c in comp:
            sp=c2.splines.new('POLY'); sp.points.add(len(c)-1)
            for i,p in enumerate(c): sp.points[i].co=(p[0]-12,12-p[1],0,1)
            sp.use_cyclic_u=True
        f=bpy.data.objects.new('f',c2); f.rotation_euler=(math.pi/2,0,0); f.location=(0,.25,0); sc.collection.objects.link(f); f.parent=piv; objs.append(f)
    piv.rotation_euler=(math.radians(9),math.radians(-3),math.radians(-20))
    sc.render.filepath=os.path.join(outd,name+'.png'); bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o,do_unlink=True)
    bpy.ops.outliner.orphans_purge(do_recursive=True) if False else None
    print('OK',name,flush=True)
