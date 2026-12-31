import bpy,math,sys,random
import numpy as np
from mathutils import Vector,noise
def reset(w,h,ow,samples=40):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True
    try:s.cycles.denoiser='OPENIMAGEDENOISE'
    except Exception as e:print(e)
    s.render.threads_mode='FIXED';s.render.threads=2;s.cycles.max_bounces=5;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard'
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(ow,ow*h/w);c.clip_end=200;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(0,-60,0);o.rotation_euler=(math.pi/2,0,0);s.camera=o
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(0,0,.35,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.35
    return s
def sun(d,col,e,ang=.15):
    l=bpy.data.lights.new('l','SUN');l.color=col;l.energy=e;l.angle=ang;o=bpy.data.objects.new('l',l);bpy.context.scene.collection.objects.link(o);o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler();return o
def mat(name,fn):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();fn(nt,nt.nodes,nt.links);return m
def rockmat(scale=1.,bump=.35):
    def f(nt,n,l):
        o=n.new('ShaderNodeOutputMaterial');b=n.new('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.62
        tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(2.2*scale,2.2*scale,.55*scale)
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.6;t.inputs['Detail'].default_value=7;t.inputs['Distortion'].default_value=.6
        l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],t.inputs['Vector'])
        r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[0].color=(.42,.42,.42,1);r.color_ramp.elements[1].position=.72;r.color_ramp.elements[1].color=(.95,.95,.95,1)
        l.new(t.outputs[0],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
        bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.12;l.new(t.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal']);l.new(b.outputs[0],o.inputs[0])
    return mat('rock',f)
def crysmat():
    # R/G: yönlü faset ışığı, B: iç ışıma + kenar
    def f(nt,n,l):
        o=n.new('ShaderNodeOutputMaterial');b=n.new('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(.75,.75,.55,1);b.inputs['Roughness'].default_value=.12;b.inputs['Specular IOR Level'].default_value=.9
        g=n.new('ShaderNodeNewGeometry');lw=n.new('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.42
        tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Generated'],sp.inputs[0])
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=3.2;t.inputs['Detail'].default_value=5;t.inputs['Distortion'].default_value=1.4;l.new(tc.outputs['Generated'],t.inputs['Vector'])
        m1=n.new('ShaderNodeMath');m1.operation='MULTIPLY';m1.inputs[1].default_value=.55;l.new(lw.outputs['Facing'],m1.inputs[0])
        m2=n.new('ShaderNodeMath');m2.operation='POWER';m2.inputs[1].default_value=3.;l.new(t.outputs[0],m2.inputs[0])
        m3=n.new('ShaderNodeMath');m3.operation='ADD';l.new(m1.outputs[0],m3.inputs[0]);l.new(m2.outputs[0],m3.inputs[1])
        m4=n.new('ShaderNodeMath');m4.operation='MULTIPLY_ADD';l.new(sp.outputs['Z'],m4.inputs[0]);m4.inputs[1].default_value=.22;l.new(m3.outputs[0],m4.inputs[2])
        e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(.10,.10,1,1);l.new(m4.outputs[0],e.inputs[1])
        a=n.new('ShaderNodeAddShader');l.new(b.outputs[0],a.inputs[0]);l.new(e.outputs[0],a.inputs[1]);l.new(a.outputs[0],o.inputs[0])
    return mat('crys',f)
def link(name,verts,faces,m,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();me.validate()
    if smooth:me.shade_smooth()
    o=bpy.data.objects.new(name,me);o.data.materials.append(m);bpy.context.scene.collection.objects.link(o);return o
def crystal(m,r,h,sides=6,seed=0,tip=.28,taper=.86,loc=(0,0,0),rot=(0,0,0)):
    """tabanı 0'da, ucu +Z'de kristal"""
    R=random.Random(seed);v=[];f=[];off=R.random()*6.28;rad=[r*(.8+.4*R.random()) for _ in range(sides)];an=[off+(i+.3*(R.random()-.5))*2*math.pi/sides for i in range(sides)]
    tx,ty=(R.random()-.5)*r*.7,(R.random()-.5)*r*.7
    for z,k in((0,.72),(h*.25,1.),(h*(1-tip),taper)):
        for i in range(sides):v.append((math.cos(an[i])*rad[i]*k,math.sin(an[i])*rad[i]*k,z+(R.random()-.5)*h*tip*.45*(z>h*.5)))
    v.append((tx,ty,h));v.append((0,0,0))
    for a in range(2):
        for i in range(sides):j=(i+1)%sides;f.append((a*sides+i,a*sides+j,(a+1)*sides+j,(a+1)*sides+i))
    for i in range(sides):f.append((2*sides+i,2*sides+(i+1)%sides,3*sides));f.append(((i+1)%sides,i,3*sides+1))
    o=link('cr',v,f,m);md=o.modifiers.new('b','BEVEL');md.width=r*.045;md.segments=1;o.location=loc;o.rotation_euler=rot;return o
def strands(paths,vox,m,disp=.16,dscale=1.1,stretch=.35,smooth=6,name='rk',deci=None):
    """paths: [(noktalar Nx3, yarıçaplar N)] → voxel remesh ile kaynaşmış kaya"""
    V=[];F=[];K=10
    for P,Rr in paths:
        base=len(V);n=len(P)
        for i in range(n):
            t=Vector(P[min(n-1,i+1)])-Vector(P[max(0,i-1)]);t.normalize();u=t.cross(Vector((0,1,0)));u.normalize();w=t.cross(u)
            for k in range(K):a=2*math.pi*k/K;V.append(tuple(Vector(P[i])+u*math.cos(a)*Rr[i]+w*math.sin(a)*Rr[i]))
        for i in range(n-1):
            for k in range(K):j=(k+1)%K;F.append((base+i*K+k,base+i*K+j,base+(i+1)*K+j,base+(i+1)*K+k))
        F.append(tuple(base+k for k in range(K))[::-1]);F.append(tuple(base+(n-1)*K+k for k in range(K)))
    o=link(name,V,F,m);bpy.context.view_layer.objects.active=o;o.select_set(True)
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;s=o.modifiers.new('s','SMOOTH');s.iterations=smooth;s.factor=.5
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
    co=np.empty(len(me.vertices)*3,np.float32);no=np.empty_like(co);me.vertices.foreach_get('co',co);me.vertex_normals.foreach_get('vector',no);co=co.reshape(-1,3);no=no.reshape(-1,3)
    d=np.array([noise.fractal(Vector((c[0]*dscale,c[1]*dscale,c[2]*dscale*stretch)),1.,2.,5)+.5*noise.ridged_multi_fractal(Vector((c[0]*dscale*1.4+9,c[1]*dscale*1.4,c[2]*dscale*stretch*1.2)),1.,2.,4,1.,2.)-.5 for c in co],np.float32)
    me.vertices.foreach_set('co',(co+no*d[:,None]*disp).ravel());me.update();me.shade_smooth();o.select_set(False)
    if not me.materials:me.materials.append(m)
    return o
def dup(o,dx):
    c=bpy.data.objects.new(o.name+'d',o.data);bpy.context.scene.collection.objects.link(c);c.location=(o.location[0]+dx,o.location[1],o.location[2]);c.rotation_euler=o.rotation_euler;c.scale=o.scale
    for m in o.modifiers:
        if m.type=='BEVEL':q=c.modifiers.new('b','BEVEL');q.width=m.width;q.segments=1
    return c
def lights(front=1.6):
    sun((1,.55,-.45),(1,0,0),4.2);sun((-1,.55,-.45),(0,1,0),4.2);sun((0,1,.35),(0,0,1),front)
def render(p):
    bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True);print('ok',p,flush=True)
