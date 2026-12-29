import bpy, math, sys, random
from mathutils import Vector
pct=int(sys.argv[1]); samp=int(sys.argv[2]); out=sys.argv[3]; mode=sys.argv[4] if len(sys.argv)>4 else 'full'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=samp; c.use_denoising=True; c.max_bounces=8; c.transmission_bounces=8; c.caustics_refractive=False; c.caustics_reflective=False
sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.resolution_x=1080; sc.render.resolution_y=1688; sc.render.resolution_percentage=pct
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=-.45
def W(x,y,z): return Vector((x,-z,y))   # three → blender
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=W(0,12.2,6.6); d=W(0,0,.35)-co.location; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); cam.sensor_fit='VERTICAL'; cam.angle=math.radians(38); sc.camera=co
def mat(n,**k):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():
        b.inputs[a.replace('_',' ')].default_value=v
    return m,m.node_tree,b
def hexc(h): h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255)**2.2) for i in (0,2,4))+(1,)
def obj(me,m,name='o',smooth=True):
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); o.data.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    return o
def link(t,a,b): t.links.new(a,b)
# ---- kumaş
def rrshape(hw,z0,z1,r,n=24):
    p=[(-hw,z1)]
    for i in range(n+1): a=math.pi+ i/n*math.pi/2; p.append((-hw+r+r*math.cos(a), z0+r+r*math.sin(a)))
    for i in range(n+1): a=-math.pi/2+ i/n*math.pi/2; p.append((hw-r+r*math.cos(a), z0+r+r*math.sin(a)))
    p.append((hw,z1)); return p
def poly(pts,y,me='p'):
    m=bpy.data.meshes.new(me); m.from_pydata([W(x,y,z) for x,z in pts],[],[list(range(len(pts)))[::-1]]); m.update(); return m
cl=poly(rrshape(3.25,-4.15,7.6,2.4),0); uv=cl.uv_layers.new()
for l in cl.loops: v=cl.vertices[l.vertex_index].co; uv.data[l.index].uv=((v.x+4)/8, 1-((-v.y+6)/14))
m,t,b=mat('kumas',Roughness=.86,Sheen_Weight=.85,Sheen_Roughness=.38); b.inputs['Sheen Tint'].default_value=hexc('#7fe0b0'); b.inputs['Specular IOR Level'].default_value=.12
img=t.nodes.new('ShaderNodeTexImage'); img.image=bpy.data.images.load('/tmp/duo-uretim/pisti/art/orn.png'); img.interpolation='Cubic'
tc=t.nodes.new('ShaderNodeTexCoord'); n1=t.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.1; n1.inputs['Detail'].default_value=5; link(t,tc.outputs['Object'],n1.inputs['Vector'])
n2=t.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=95; n2.inputs['Detail'].default_value=3; link(t,tc.outputs['Object'],n2.inputs['Vector'])
rp=t.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.15; rp.color_ramp.elements[1].position=.85; rp.color_ramp.elements[0].color=hexc('#0c5037'); rp.color_ramp.elements[1].color=hexc('#1b7a53'); link(t,n1.outputs['Fac'],rp.inputs['Fac'])
gmx=t.nodes.new('ShaderNodeMath'); gmx.operation='MULTIPLY'; gmx.inputs[1].default_value=.8; link(t,img.outputs['Alpha'],gmx.inputs[0])
mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; link(t,gmx.outputs[0],mx.inputs['Factor']); link(t,rp.outputs['Color'],mx.inputs['A']); mx.inputs['B'].default_value=hexc('#e2a64a'); link(t,mx.outputs['Result'],b.inputs['Base Color'])
mt=t.nodes.new('ShaderNodeMath'); mt.operation='MULTIPLY'; mt.inputs[1].default_value=.75; link(t,img.outputs['Alpha'],mt.inputs[0]); link(t,mt.outputs[0],b.inputs['Metallic'])
ro=t.nodes.new('ShaderNodeMapRange'); link(t,img.outputs['Alpha'],ro.inputs['Value']); ro.inputs['To Min'].default_value=.86; ro.inputs['To Max'].default_value=.42; link(t,ro.outputs['Result'],b.inputs['Roughness'])
sh=t.nodes.new('ShaderNodeMapRange'); link(t,img.outputs['Alpha'],sh.inputs['Value']); sh.inputs['To Min'].default_value=.85; sh.inputs['To Max'].default_value=0; link(t,sh.outputs['Result'],b.inputs['Sheen Weight'])
ad=t.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.35; link(t,n2.outputs['Fac'],ad.inputs[0]); link(t,img.outputs['Alpha'],ad.inputs[2])
bp=t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.42; bp.inputs['Distance'].default_value=.02; link(t,ad.outputs[0],bp.inputs['Height']); link(t,bp.outputs['Normal'],b.inputs['Normal'])
obj(cl,m,'kumas',False)
# ---- ceviz çerçeve (içi oyuk şerit, yuvarlak kesit)
def rim(hw0,z0,r0,prof,m,name,z1=7.6,n=40):
    rings=[]
    for (o,y) in prof: rings.append([W(x,y,z) for x,z in rrshape(hw0+o,z0-o,z1,r0+o,n)])
    V=[v for r in rings for v in r]; k=len(rings[0]); F=[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(len(rings)-1) for j in range(k-1)]
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.update(); u=me.uv_layers.new(); L=[0]
    r=rings[0]
    for j in range(1,k): L.append(L[-1]+(r[j]-r[j-1]).length)
    for l in me.loops: vi=l.vertex_index; u.data[l.index].uv=(L[vi%k],(vi//k)/len(rings))
    return obj(me,m,name)
wm,wt,wb=mat('ceviz',Roughness=.28,Coat_Weight=.7,Coat_Roughness=.12)
uvn=wt.nodes.new('ShaderNodeUVMap'); mp=wt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.55,2.6,1); link(wt,uvn.outputs[0],mp.inputs[0]); wn=wt.nodes.new('ShaderNodeTexNoise'); wn.inputs['Scale'].default_value=3; wn.inputs['Detail'].default_value=8; wn.inputs['Distortion'].default_value=1.6; link(wt,mp.outputs[0],wn.inputs['Vector']); wr=wt.nodes.new('ShaderNodeValToRGB'); wr.color_ramp.elements[0].position=.32; wr.color_ramp.elements[1].position=.7; wr.color_ramp.elements[0].color=hexc('#2c1008'); wr.color_ramp.elements[1].color=hexc('#8a4522'); link(wt,wn.outputs['Fac'],wr.inputs['Fac']); link(wt,wr.outputs['Color'],wb.inputs['Base Color'])
gm,_,_=mat('pirinc',Base_Color=hexc('#f0b85a'),Metallic=1,Roughness=.24)
rim(3.25,-4.15,2.4,[(-.03,.0),(-.03,.05),(0,.075),(.04,.075),(.07,.05)],gm,'serit1')
rim(3.25,-4.15,2.4,[(.06,.03),(.08,.12),(.14,.19),(.24,.22),(.36,.2),(.44,.13),(.5,0),(.52,-.2),(.5,-.5)],wm,'cerceve')
rim(3.25,-4.15,2.4,[(.225,.216),(.23,.232),(.25,.236),(.27,.232),(.275,.212)],gm,'serit2')
# ---- zemin halısı ve perde
fm,ft,fb=mat('hali',Roughness=.95,Sheen_Weight=.4); fn=ft.nodes.new('ShaderNodeTexNoise'); fn.inputs['Scale'].default_value=60; ft2=ft.nodes.new('ShaderNodeTexCoord'); link(ft,ft2.outputs['Object'],fn.inputs['Vector']); fr=ft.nodes.new('ShaderNodeValToRGB'); fr.color_ramp.elements[0].color=hexc('#1a0a1c'); fr.color_ramp.elements[1].color=hexc('#4a1730'); link(ft,fn.outputs['Fac'],fr.inputs['Fac']); link(ft,fr.outputs['Color'],fb.inputs['Base Color'])
me=bpy.data.meshes.new('z'); me.from_pydata([W(-14,-3,-12),W(14,-3,-12),W(14,-3,10),W(-14,-3,10)],[],[(3,2,1,0)]); obj(me,fm,'zemin',False)
pm,pt,pb=mat('perde',Base_Color=hexc('#a3122f'),Roughness=.7,Sheen_Weight=.9,Sheen_Roughness=.35); pb.inputs['Sheen Tint'].default_value=hexc('#ff8fa0')
def perde(x0,x1,z,yb,yt,sweep,seed):
    n=150; k=26; V=[];F=[]; random.seed(seed); ph=[random.random()*6 for _ in range(4)]
    for j in range(k+1):
        v=j/k; y=yb+(yt-yb)*v
        for i in range(n+1):
            u=i/n; x=x0+(x1-x0)*u; f=math.sin(u*46+ph[0]+.5*math.sin(u*9+ph[1]))*.2+math.sin(u*21+ph[2])*.12; V.append(W(x+sweep*(1-v)*(1-v)*0,y+math.sin(u*46+ph[0])*.05*(1-v),z+f))
    for j in range(k):
        for i in range(n): a=j*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1))
    me=bpy.data.meshes.new('pe'); me.from_pydata(V,[],F); me.update(); obj(me,pm,'perde')
    # altın saçak
    V=[];F=[]
    for i in range(n+1):
        u=i/n; x=x0+(x1-x0)*u; f=math.sin(u*46+ph[0]+.5*math.sin(u*9+ph[1]))*.2+math.sin(u*21+ph[2])*.12+.03; yy=yb+math.sin(u*46+ph[0])*.05; V+= [W(x,yy+.1,z+f),W(x,yy+.24,z+f)]
    F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; me=bpy.data.meshes.new('sa'); me.from_pydata(V,[],F); me.update(); obj(me,gm,'sacak')
perde(-5.5,5.5,-7.4,-2.95,3,0,3)
# ---- çay bardakları
def lathe(prof,m,pos,s=1,n=64,name='l'):
    V=[];F=[]
    for r,y in prof:
        for i in range(n): a=i/n*2*math.pi; V.append(W(pos[0]+r*s*math.cos(a),pos[1]+y*s,pos[2]+r*s*math.sin(a)))
    for j in range(len(prof)-1):
        for i in range(n): F.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.update(); me.validate(); return obj(me,m,name)
def sm(pts,k=6):
    P=[]
    for i in range(len(pts)-1):
        p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(len(pts)-1,i+2)]
        for j in range(k):
            t_=j/k; P.append(tuple(.5*((2*p1[a])+(-p0[a]+p2[a])*t_+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t_**2+(-p0[a]+3*p1[a]-3*p2[a]+p3[a])*t_**3) for a in (0,1)))
    return P+[pts[-1]]
cm,_,_=mat('cam',Base_Color=(1,1,1,1),Roughness=.02,Transmission_Weight=1,IOR=1.45); tm,_,_=mat('cay',Base_Color=hexc('#f0641e'),Roughness=.0,Transmission_Weight=1,IOR=1.33,Emission_Color=hexc('#c23a0c'),Emission_Strength=.35); sm_,st,sb=mat('porselen',Base_Color=hexc('#f3ead9'),Roughness=.18,Coat_Weight=.6); rm,_,_=mat('kirmizi',Base_Color=hexc('#b31d35'),Roughness=.25)
def cay(x,z,s,rot):
    lathe(sm([(.02,.03),(.3,.03),(.44,.05),(.6,.1),(.78,.17),(.8,.185),(.77,.19),(.6,.13),(.44,.085),(.3,.07),(.02,.07)]),sm_,(x,0,z),s,name='tabak')
    lathe([(.7,.168),(.755,.186),(.79,.196)],gm,(x,.004,z),s); lathe([(.5,.108),(.62,.142)],rm,(x,.006,z),s)
    outer=[(.02,.09),(.3,.09),(.36,.14),(.38,.3),(.31,.58),(.3,.7),(.34,.95),(.42,1.28),(.43,1.32)]; inner=[(.41,1.31),(.395,1.25),(.315,.94),(.272,.7),(.28,.56),(.345,.3),(.325,.18),(.02,.16)]
    lathe(sm(outer,5)+sm(inner,5),cm,(x,0,z),s,name='bardak'); lathe([(.424,1.3),(.436,1.33),(.42,1.335),(.408,1.31)],gm,(x,0,z),s)
    lathe(sm([(.02,.165),(.32,.185),(.34,.3),(.276,.56),(.268,.7),(.31,.94),(.352,1.08)],5)+[(.02,1.08)],tm,(x,0,z),s,name='cay')
    # kaşık
    a=math.radians(rot); 
    bpy.ops.mesh.primitive_cylinder_add(radius=.022*s,depth=.95*s,location=W(x+.56*s*math.cos(a),.24*s,z+.56*s*math.sin(a))); o=bpy.context.object; o.data.materials.append(gm); o.rotation_euler=(math.pi/2-.1,0,-a+0); 
cay(1.74,-2.05,.6,75); cay(-1.66,.95,.6,-60)
# ---- ışık
def area(pos,to,size,power,col,spread=180):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=col[:3]; l.spread=math.radians(spread); o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=W(*pos); o.rotation_euler=(W(*to)-o.location).to_track_quat('-Z','Y').to_euler()
l=bpy.data.lights.new('s','SPOT'); l.energy=4600; l.spot_size=math.radians(76); l.spot_blend=.95; l.shadow_soft_size=.5; l.color=hexc('#ffdcaa')[:3]; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.location=W(0,8.6,-1.2); o.rotation_euler=(W(0,0,-.5)-o.location).to_track_quat('-Z','Y').to_euler()
area((-7,4,3),(0,0,0),4,130,hexc('#6fc8ff')); area((7,4,-3),(0,0,-1),4,150,hexc('#ff7fc0')); area((3,6,4),(0,0,1),3,220,hexc('#ffe2c0')); area((0,3,-4.6),(0,-1.6,-7.4),5,520,hexc('#ffb890'))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=hexc('#1c2350'); w.node_tree.nodes['Background'].inputs[1].default_value=.55
if mode=='mask':
    for o in list(sc.collection.objects):
        if o.type=='MESH':
            mm=bpy.data.materials.new('m'); mm.use_nodes=True; nt=mm.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); q=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],q.inputs[0]); e.inputs[0].default_value=(1,1,1,1) if o.name=='kumas' else (0,0,0,1); o.data.materials.clear(); o.data.materials.append(mm)
    sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; c.use_denoising=False
sc.render.image_settings.file_format='PNG'; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
