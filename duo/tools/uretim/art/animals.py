from kit2 import *
which,q=sys.argv[1],sys.argv[2]; sc=reset(); rng=np.random.default_rng(4)
def ell(l,s,r=(0,0,0)): return sph(1,None_,l,s,40,r)
None_=mat('n',(.5,.5,.5))
C=lambda s:np.array(lin(s))
def ear_cat(s,h_=.62,w=.40,out=.52,z=.62,tilt=24):
    o=lathe([(w,0),(w*.86,h_*.35),(w*.55,h_*.72),(w*.16,h_*.98),(0,h_)],None_,30,(s*out,.05,z),(0,s*tilt,0),(1,.42,1)); return o
spec=dict(
 kedi=dict(ears=lambda s:[ear_cat(s,.66,.40,.55,.60,20)],bg=('#5b6fe0','#7fd0f0','#d6ecff'),scarf='#3fa7e8'),
 tilki=dict(ears=lambda s:[ear_cat(s,.84,.40,.56,.58,22)],bg=('#2f8f9a','#ffb36a','#ffe9c4'),scarf='#2fa88a'),
 panda=dict(ears=lambda s:[ell((s*.72,.10,.80),(.32,.20,.32))],bg=('#e07ac0','#ffb0c8','#ffe6ee'),scarf='#ee4f95'),
 tavsan=dict(ears=lambda s:[ell((s*.36,.12,1.16),(.20,.13,.62),(6,s*13,0))],bg=('#7d6be6','#c9a0f0','#f0e2ff'),scarf='#8f6bf0'))[which]
parts=[ell((0,.05,.0),(1.0,.86,.88)),ell((-.42,-.30,-.24),(.50,.46,.42)),ell((.42,-.30,-.24),(.50,.46,.42)),ell((0,-.62,-.20),(.36,.32,.25) if which!='tilki' else (.30,.50,.23)),ell((0,.05,.42),(.72,.66,.50))]
for s in(-1,1): parts+=spec['ears'](s)
bpy.context.view_layer.update()
def join(ps,vox=.035,sm=14):
    bpy.context.view_layer.update(); bm=bmesh.new()
    for o in ps:
        me=o.data.copy(); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('j'); bm.to_mesh(me); bm.free(); o=link(bpy.data.objects.new('j',me)); r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=vox; m=o.modifiers.new('sm','SMOOTH'); m.iterations=sm; m.factor=.5
    dg=bpy.context.evaluated_depsgraph_get(); me2=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); me2.shade_smooth(); return link(bpy.data.objects.new('jj',me2))
head=join(parts); body=join([ell((0,.18,-1.55),(1.0,.72,.98)),ell((-.72,.10,-1.75),(.40,.42,.75)),ell((.72,.10,-1.75),(.40,.42,.75))],.05,8)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def colour(P,N,isbody):
    x,y,z=P.T; n=len(P); ax=np.abs(x); L=lambda c:np.repeat(C(c)[None],n,0); mix=lambda a,b,k:a*(1-k[:,None])+b*k[:,None]
    j=np.array([mn.noise(Vector(p)*7) for p in P])*.05
    if which=='kedi':
        c=mix(L('#c9762e'),L('#f0a858'),sm(-.6,.8,z+j)); st=np.zeros(n)
        if not isbody:
            for k in(-1,0,1): st=np.maximum(st,sm(.055,.02,np.abs(x-k*.23+j*.5))*sm(.30,.42,z)*sm(.98,.7,z)*(y<.2))
            for k,zz in enumerate((-.02,-.22,.18)): st=np.maximum(st,sm(.05,.02,np.abs(z-zz-(ax-.7)*.35+j*.5))*sm(.58,.72,ax))
        c=mix(c,L('#8a4416'),st*.85); w=sm(.0,.12,.42-np.sqrt((x/.95)**2+((z+.30)/.72)**2)+j) if not isbody else sm(.42,.30,ax+j); c=mix(c,L('#fff3e2'),w*(y<.0)); ear=(sm(.05,.12,z-.66)*sm(.24,.14,np.abs(ax-.63-(z-.9)*.25))*(y<.0)) if not isbody else st; c=mix(c,L('#f2a6a0'),ear*.9)
    elif which=='tilki':
        c=mix(L('#c74a16'),L('#f58432'),sm(-.6,.7,z+j)); w=sm(-.02,.10,(ax*.62-.10)-z*1.0-.12+j)*(y<.12) if not isbody else sm(.46,.32,ax+j); c=mix(c,L('#fff4e6'),w*(1.0)); 
        if not isbody: tip=sm(1.12,1.22,z+j); ear=sm(.05,.12,z-.66)*sm(.22,.12,np.abs(ax-.66-(z-.9)*.28))*(y<.02); c=mix(c,L('#ffe6d0'),ear*.9); c=mix(c,L('#3a1c18'),tip)
    elif which=='panda':
        c=mix(L('#ddd8e4'),L('#ffffff'),sm(-.7,.5,z+j)); dk=L('#262233')
        if isbody: c=mix(c,dk,np.maximum(sm(.52,.62,ax+j),sm(-1.05,-.95,z+j*.5)*0+sm(-1.18,-1.08,z)))
        else: pt=sm(.33,.27,np.sqrt(((ax-.42-(-.0)+ (z-.05)*.28)/.86)**2+((z-.03)/1.15)**2)+j)*(y<0); c=mix(c,dk,pt); c=mix(c,dk,sm(.62,.70,z+ax*.35-.33+j)*sm(.50,.56,ax))
    else:
        c=mix(L('#cfc2dc'),L('#fffaff'),sm(-.7,.4,z+j)); ear=sm(.80,.92,z)*sm(1.68,1.56,z)*sm(.115,.07,np.abs(ax-.36-(z-1.16)*.22))*(y<.1) if not isbody else 0*z; c=mix(c,L('#f7a8bd'),ear)
    bl=0 if isbody else (1 if which!='panda' else 1-pt)*sm(.24,.05,np.sqrt((ax-.58)**2+((z+.24)*1.25)**2))*(y<0); c=mix(c,L('#ff8f9e'),np.asarray(bl)*(.5 if which!='tilki' else .35)*np.ones(n)); return c
def skin(o,isbody):
    me=o.data; n=len(me.vertices); co=np.empty(n*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=colour(co,None,isbody)*.75; a.data.foreach_set('color',np.concatenate([c,np.ones((n,1))],1).astype(np.float32).ravel()); m=M('sk%d'%isbody); v=m.new('VertexColor',layer_name='Col'); m.set(col=v.outputs[0],rough=.9); me.materials.append(m.m)
def fur(o,N,L,isbody,avoid):
    me=o.data; me.calc_loop_triangles(); nt=len(me.loop_triangles); tri=np.empty(nt*3,np.int32); me.loop_triangles.foreach_get('vertices',tri); tri=tri.reshape(-1,3); co=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty(len(me.vertices)*3,np.float32); me.vertex_normals.foreach_get('vector',no); no=no.reshape(-1,3)
    A,B,D=co[tri[:,0]],co[tri[:,1]],co[tri[:,2]]; ar=np.linalg.norm(np.cross(B-A,D-A),axis=1); i=rng.choice(nt,N,p=ar/ar.sum()); u,v=rng.random((2,N)); f=u+v>1; u[f],v[f]=1-u[f],1-v[f]; P=A[i]+(B[i]-A[i])*u[:,None]+(D[i]-A[i])*v[:,None]; nn=no[tri[i,0]]*(1-u-v)[:,None]+no[tri[i,1]]*u[:,None]+no[tri[i,2]]*v[:,None]; nn/=np.linalg.norm(nn,axis=1)[:,None]
    k=(nn[:,1]<.45)&avoid(P); P,nn=P[k],nn[k]; n=len(P); c=colour(P,nn,isbody)
    # combing: away from the nose, slightly down
    d=P-np.array([0,-.95,-.12]) if not isbody else np.repeat([[0,-.2,-1.]],n,0); d=d-(d*nn).sum(1)[:,None]*nn; d/=np.maximum(np.linalg.norm(d,axis=1)[:,None],1e-5); d+=rng.normal(size=(n,3))*.28; l=L*rng.uniform(.6,1.3,n)[:,None]; near=np.clip((np.linalg.norm(P-np.array([0,-.95,-.15]),axis=1)-.15)/.7,.28,1)[:,None] if not isbody else 1; l=l*near
    t1=P+nn*l*.55+d*l*.40; t2=P+nn*l*.72+d*l*1.05; s=np.cross(nn,d); s/=np.maximum(np.linalg.norm(s,axis=1)[:,None],1e-5); w=.0085*rng.uniform(.7,1.3,n)[:,None]
    V=np.stack([P-s*w,P+s*w,t1-s*w*.8,t1+s*w*.8,t2],1).reshape(-1,3); b=np.arange(n)*5; F=np.concatenate([np.stack([b,b+1,b+3],1),np.stack([b,b+3,b+2],1),np.stack([b+2,b+3,b+4],1)]); g=rng.normal(size=n)[:,None]*.07; Cc=np.stack([c*.74,c*.74,c*(.92+g),c*(.92+g),np.minimum(1,c*(1.1+g))],1).reshape(-1,3); m=M('fur%d'%isbody); vc=m.new('VertexColor',layer_name='Col'); m.set(col=vc.outputs[0],rough=.62,spec=.25,sheen=.25); tr=m.new('BsdfTranslucent'); m.link(vc.outputs[0],tr.inputs[0]); mx=m.new('MixShader'); mx.inputs[0].default_value=.25; m.link(m.b.outputs[0],mx.inputs[1]); m.link(tr.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.out.inputs[0]); return fastmesh('fur',V,F,m.m,np.clip(Cc,0,1))
ey=.80; ez=.06; ex=.42 if which!='tilki' else .40
# ray-cast eye depth
def surfy(o,x,z):
    ok,p,n,_=o.ray_cast(Vector((x,-4,z)),Vector((0,1,0))); return (p.y,n) if ok else (-.8,Vector((0,-1,0)))
bpy.context.view_layer.update(); yE,nE=surfy(head,ex,ez); yN,_=surfy(head,0,-.12)
def avoid(P):
    ax=np.abs(P[:,0]); e=((ax-ex)/.185)**2+((P[:,2]-ez)/.215)**2<1; no=((P[:,0])/.125)**2+((P[:,2]+.10)/.085)**2<1; return ~((e|no)&(P[:,1]<0))
skin(head,0); skin(body,1); D=1 if q!='l' else .5
Lh=.115 if which in('kedi','panda') else .13 if which=='tilki' else .12
fur(head,int(230000*D),Lh,False,avoid); fur(body,int(110000*D),.15,True,lambda P:P[:,2]<-.70)
blk=mat('eye',(.010,.008,.014),.06,coat=1,spec=.8); wh=glow('hi',(1,1,1),3.2); iris={'kedi':'#3f9a4a','tilki':'#b8661a','panda':'#5a3420','tavsan':'#8a3f6a'}[which]
im=M('iris'); im.set(rough=.1,coat=1.0,coatr=.02); tc=im.new('TexCoord'); sp=im.new('SeparateXYZ'); im.link(tc.outputs['Object'],sp.inputs[0]); mr=im.new('MapRange'); mr.inputs[1].default_value=-.9; mr.inputs[2].default_value=.35; im.link(sp.outputs[2],mr.inputs[0]); cr=im.new('ValToRGB'); cr.color_ramp.elements[0].color=(*lin(iris),1); cr.color_ramp.elements[1].color=(.02,.012,.02,1); im.link(mr.outputs[0],cr.inputs[0]); im.set(col=cr.outputs[0],emit=cr.outputs[0],es=.35)
for s in(-1,1):
    c=(s*ex,yE+.075,ez); sph(1,im.m,c,(.188,.135,.222),40); sph(1,blk,(s*ex,yE+.045,ez+.02),(.120,.118,.152),36); sph(.050,wh,(s*ex-.055,yE-.068,ez+.085),(1,.45,1.1),16); sph(.022,wh,(s*ex+.058,yE-.060,ez-.065),(1,.45,1),12)
    if which!='panda': tube([(s*ex+.19*math.cos(a)*1.0,yE-.03+.05*abs(math.cos(a)),ez+.015+.215*math.sin(a)) for a in np.linspace(.35,math.pi-.35,9)],.020,blk,radii=[.4]+[1]*7+[.4])
nc={'kedi':'#e87f86','tilki':'#1f1720','panda':'#1f1a28','tavsan':'#f08aa6'}[which]; nm=mat('nose',lin(nc),.18,coat=.9); sph(1,nm,(0,yN-.02,-.095),(.105,.07,.070),30); sph(.014,wh,(-.03,yN-.092,-.068),(1.8,.4,.8),10)
mth=mat('mth',lin('#4a2030'),.5)
def onf(x,z,d=.045): return (x,surfy(head,x,z)[0]-d,z)
tube([onf(0,-.16),onf(0,-.235)],.013,mth,smooth=False)
for s in(-1,1): tube([onf(s*t*.19,-.235-.055*math.sin(math.pi*min(1,t*.9)),.05) for t in np.linspace(0,1,8)],.014,mth)
if which=='tavsan': box(.085,.03,.075,mat('tooth',(.95,.94,.92),.2,coat=.6),(0,yN+.03,-.325),bv=.012)
if which in('kedi','tilki'):
    for s in(-1,1):
        for k in(-1,0,1): p=Vector(onf(s*.24,-.20+k*.05,.02)); tube([p,p+Vector((s*.25,-.10,k*.035+.02)),p+Vector((s*.50,-.06,k*.09-.01))],.0055,mat('wsk%d%d'%(s,k),(1,1,1),.4),radii=[1,.8,.25],bz=2)
# knitted scarf
sm_=M('scarf'); wv=sm_.new('TexWave',bands_direction='DIAGONAL'); wv.inputs['Scale'].default_value=9; tc=sm_.new('TexCoord'); sm_.link(tc.outputs['Object'],wv.inputs[0]); bp=sm_.new('Bump'); bp.inputs['Strength'].default_value=.8; bp.inputs['Distance'].default_value=.04; sm_.link(wv.outputs[0],bp.inputs['Height']); sm_.link(bp.outputs[0],sm_.b.inputs['Normal']); sm_.set(col=lin(spec['scarf']),rough=.85,sheen=.6)
for z,r,k,t in((-.86,.60,.17,5),(-1.02,.66,.17,-5)): torus(r,k,sm_.m,(0,.02,z),(t,t,0),70,18,(1,.86,.85))
kx=.36; sph(.16,sm_.m,(kx,-.62,-1.0),(1,.8,1),24); o=box(.26,.09,.62,sm_.m,(kx+.05,-.66,-1.66),(-6,-8,6),bv=.04,seg=3)
if which=='tavsan' or which=='panda':
    fm=mat('fl',lin('#ff8fbe' if which=='panda' else '#ffd27a'),.5,sss=.2); fx,fz=(-.62,.70) if which=='panda' else (-.46,.72); fy=-.42
    for k in range(5): a=2*math.pi*k/5; sph(1,fm,(fx+.115*math.cos(a),fy-.05,fz+.115*math.sin(a)),(.095,.04,.095),20)
    sph(.065,mat('fc',lin('#fff2c0'),.5),(fx,fy-.10,fz),n=16)
sc.cycles.max_bounces=5
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.62,.66,.95,1); bg.inputs[1].default_value=.72
def area(l,s,c,e):
    d=bpy.data.lights.new('a','AREA'); d.size=s; d.color=c; d.energy=e; o=link(bpy.data.objects.new('a',d)); o.location=l; o.rotation_euler=(Vector((0,0,-.1))-Vector(l)).to_track_quat('-Z','Y').to_euler()
area((-2.2,-4.5,3.4),2.6,(1,.95,.90),330); area((-4.5,1.6,1.6),1.6,(.30,.72,1.0),330); area((4.5,1.4,1.6),1.6,(1.0,.35,.62),330); area((0,-3,-3.4),2,(1,.7,.7),40)
c=bpy.data.cameras.new('c'); c.lens=85; o=link(bpy.data.objects.new('c',c)); cz=.10 if which!='tavsan' else .30; o.location=(0,-(7.4 if which!='tavsan' else 8.6),cz+.35); o.rotation_euler=(Vector((0,0,cz-.05))-o.location).to_track_quat('-Z','Y').to_euler(); sc.camera=o
sc.render.resolution_x=sc.render.resolution_y=400; sc.cycles.samples=dict(l=20,h=64)[q]; sc.render.filepath=f'{S}/art/out/av_{which}.exr'; bpy.ops.render.render(write_still=True); tonpy(sc.render.filepath)
import json; json.dump(spec['bg'],open(f'{S}/art/out/av_{which}.json','w')); print('RENDER',which)
