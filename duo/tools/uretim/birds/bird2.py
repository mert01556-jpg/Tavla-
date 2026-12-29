import sys;sys.path.insert(0,'/tmp/duo-uretim/birds')
from common import *
OUT='/tmp/duo-uretim/birds/out/'
def bm(col=.55,rim=.55,em=.0):
    def f(nt,n,l):
        o=n.new('ShaderNodeOutputMaterial');b=n.new('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(col,col,col*.75,1);b.inputs['Roughness'].default_value=.5
        lw=n.new('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.35;m=n.new('ShaderNodeMath');m.operation='MULTIPLY_ADD';m.inputs[1].default_value=rim;m.inputs[2].default_value=.05+em;l.new(lw.outputs['Facing'],m.inputs[0]);e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(.10,.10,1,1);l.new(m.outputs[0],e.inputs[1]);a=n.new('ShaderNodeAddShader');l.new(b.outputs[0],a.inputs[0]);l.new(e.outputs[0],a.inputs[1]);l.new(a.outputs[0],o.inputs[0])
    return mat('b%g'%(col+em),f)
def flat(name,c):
    def f(nt,n,l):
        o=n.new('ShaderNodeOutputMaterial');e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*c,1);l.new(e.outputs[0],o.inputs[0])
    return mat(name,f)
NF=16
def feather(V,F,base,dirv,nrm,ln,w,curl):
    """ince uzun tüy: base'den dirv yönünde"""
    b=len(V);side=dirv.cross(nrm).normalized();seg=7
    for i in range(seg+1):
        t=i/seg;ww=w*(.35+1.15*t**.6)*(1-t**5)**.6 if t<1 else w*.05;c=base+dirv*ln*t+nrm*curl*t*t
        V+= [tuple(c-side*ww*.5),tuple(c+nrm*w*.12),tuple(c+side*ww*.5)]
    for i in range(seg):
        for q in range(2):a=b+i*3+q;F.append((a,a+1,a+4,a+3))
def wing(V,F,sd,a1,a2,sweep):
    # x: ileri, y: yana (kameraya -y), z: yukarı
    def rot(a):return Vector((0,sd*math.cos(a),math.sin(a)))
    sh=Vector((.12,sd*.10,.12));d1=rot(a1);l1=.62;fw=Vector((1,0,0));el=sh+d1*l1+fw*.16;d2=(rot(a2)*(1-sweep*.35)+fw*(-.12-sweep*.5)).normalized();l2=.60;wr=el+d2*l2
    n1=d1.cross(fw).normalized()*(-sd);n2=d2.cross(fw).normalized()*(-sd)
    if n1.z*math.cos(a1)<0:n1=-n1
    if n2.dot(n1)<0:n2=-n2
    for i in range(9): # ikincil
        t=i/8;b=sh.lerp(el,t);dv=(Vector((-1,0,0))+d1*(.02+.22*t)).normalized();feather(V,F,b+fw*.07,dv,n1,.50+.10*t,.155,-.05)
    for i in range(11): # birincil: yelpaze
        t=i/10;b=el.lerp(wr,t);ang=t**1.25;dv=(Vector((-1,0,0))*(1-ang*.86)+d2*(.25+ang*1.0)).normalized();feather(V,F,b+fw*.05,dv,n2,.62+.34*math.sin(t*2.3),.145,-.07)
    for lay,(ln,k) in enumerate(((.30,.02),(.19,.035))): # örtü tüyleri
        for i in range(13):
            t=i/12;b=(sh.lerp(el,t*2) if t<.5 else el.lerp(wr,t*2-1));n=n1 if t<.5 else n2;dv=(Vector((-1,0,0))+(d1 if t<.5 else d2)*(.1+.5*t)).normalized();feather(V,F,b+fw*.09+n*k,dv,n,ln*(1-.2*t),.13,-.02)
    return [sh,el,wr]
for fr in ([int(a) for a in sys.argv[1:]] or range(NF)):
    s=reset(300,300,3.75,28);s.camera.location=(-14,-52,17);s.camera.rotation_euler=(Vector((-.32,0,.26))-s.camera.location).to_track_quat('-Z','Y').to_euler();m=bm()
    sun((.9,.55,-.45),(1,0,0),3.0);sun((-.7,.6,-.55),(0,1,0),3.2);sun((-.1,.8,-.5),(0,0,1),1.0)
    ph=2*math.pi*fr/NF;a1=.16+.62*math.cos(ph);a2=.10+.95*math.cos(ph-.95);sw=.5-.5*math.cos(ph-.4)
    V=[];F=[]
    wing(V,F,-1,a1,a2,sw);wing(V,F,1,a1,a2,sw)
    lag=ph-1.3
    for i,(u,ln) in enumerate(((-.6,1.0),(0,1.45),(.6,1.12))): # uzun kuyruk telleri
        P=[Vector((-.45-ln*t,u*.30*t,.02+.16*math.sin(lag-t*2.6)*t+(.10-.16*i)*t)) for t in [k/7 for k in range(8)]]
        for q in range(7):
            d=(P[q+1]-P[q]);w=.020;sd=Vector((0,.5,1)).normalized();b=len(V);V+=[tuple(P[q]-sd*w),tuple(P[q]+sd*w),tuple(P[q+1]+sd*w*(1.0 if q<6 else .2)),tuple(P[q+1]-sd*w*(1.0 if q<6 else .2))];F.append((b,b+1,b+2,b+3))
        feather(V,F,P[6]-(P[7]-P[6])*.6,(P[7]-P[6]).normalized(),Vector((0,-1,.35)).normalized(),.40,.10,.0)
    for i in range(4): # tepelik
        feather(V,F,Vector((.62-.05*i,0,.25-.005*i)),Vector((-1,0,.75-.2*i)).normalized(),Vector((0,1,0)),.30-.03*i,.07,.0)
    for i in range(9): # kuyruk
        u=(i-4)/4;feather(V,F,Vector((-.42,0,.0)),Vector((-1,u*.42,.04)).normalized(),Vector((0,0,1)),.62-.08*abs(u),.15,.03)
    link('w',V,F,m,True)
    # gövde: halkalar (x, yarıçap y, yarıçap z, merkez z)
    pr=[(-.62,.02,.02,.0),(-.5,.07,.06,.0),(-.3,.13,.13,-.01),(-.05,.18,.19,-.02),(.18,.185,.19,.0),(.36,.14,.15,.05),(.46,.115,.12,.105),(.56,.125,.125,.14),(.66,.115,.115,.15),(.74,.075,.075,.14),(.78,.035,.035,.125),(.86,.004,.004,.095)]
    V=[];F=[];K=16
    for x,ry,rz,cz in pr:
        for k in range(K):a=2*math.pi*k/K;V.append((x,math.cos(a)*ry,cz+math.sin(a)*rz))
    for i in range(len(pr)-1):
        for k in range(K):q=(k+1)%K;F.append((i*K+k,i*K+q,(i+1)*K+q,(i+1)*K+k))
    o=link('b',V,F,m,True);q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=2
    for sy in(-1,1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.034,location=(.665,sy*.098,.175));bpy.context.object.data.materials.append(flat('eye',(.0,.0,.01)))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=6,radius=.012,location=(.675,sy*.128,.19));bpy.context.object.data.materials.append(flat('gl',(1,1,1)))
    render(OUT+f'bird{fr}.png')
