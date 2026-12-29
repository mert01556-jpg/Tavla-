import sys,os; sys.path.insert(0,'/tmp/duo-uretim/island')
from mk import *
SK=[ # (noktalar, yarıçaplar)
 ([(0,-.1,0),(.06,1.0,.02),(0,2.1,.0),(-.03,3.0,.0)],[.72,.56,.52,.50]),
 ([(-.05,2.2,.05),(-.55,3.15,.65),(-1.18,3.92,1.45),(-2.4,4.45,1.9),(-3.6,4.95,1.7),(-4.4,5.5,1.3)],[.40,.31,.245,.19,.12,.05]),
 ([(.08,2.3,.05),(.65,3.1,.7),(1.22,3.86,1.45),(2.5,4.35,1.85),(3.7,4.75,1.5),(4.5,5.4,1.0)],[.42,.32,.25,.19,.12,.05]),
 ([(-.03,2.7,0),(-.5,4.2,-.2),(-1.35,5.7,-.4),(-2.1,7.1,-.4)],[.40,.28,.18,.07]),
 ([(.02,2.7,0),(.55,4.3,-.1),(1.55,5.8,-.2),(2.3,7.2,0)],[.40,.29,.19,.07]),
 ([(0,2.8,.05),(.08,4.7,.35),(.05,6.6,.6),(-.1,8.3,.4)],[.36,.26,.17,.06]),
 ([(-.08,2.5,-.1),(-1.4,4.0,-1.4),(-2.9,5.2,-2.4),(-4.2,5.8,-2.7)],[.36,.26,.16,.05]),
 ([(.08,2.5,-.1),(1.5,4.1,-1.5),(3.0,5.3,-2.3),(4.3,5.9,-2.5)],[.36,.26,.16,.05]),
 ([(0,2.7,-.1),(.05,4.6,-1.8),(.2,6.3,-3.0)],[.32,.22,.07]),
 ([(-2.4,4.45,1.9),(-2.9,5.4,2.4),(-3.1,6.3,2.4)],[.12,.09,.04]),([(2.5,4.35,1.85),(2.9,5.4,2.5),(3.2,6.3,2.4)],[.12,.09,.04]),([(-.55,4.2,-.2),(-2.2,5.3,.3),(-3.6,6.6,.2)],[.14,.10,.04]),([(.55,4.3,-.1),(2.2,5.4,.3),(3.7,6.6,0)],[.14,.10,.04]),([(.08,4.7,.35),(-.7,5.8,1.6),(-1.2,6.8,2.0)],[.12,.08,.03]),([(.08,4.7,.35),(.9,5.9,1.7),(1.4,6.9,2.0)],[.12,.08,.03]),
]
g=np.random.default_rng(12)
for i in range(9):
    a=2*pi*(i+.3)/9+g.uniform(-.22,.22); L=g.uniform(1.75,2.7)*(1 if sin(a)<.2 or abs(cos(a))>.75 else .72); w=g.uniform(-.3,.3)
    SK.append(([(cos(a)*.28,.95,sin(a)*.28),(cos(a)*.62,.42,sin(a)*.62),(cos(a+w*.4)*L*.55,.12,sin(a+w*.4)*L*.55),(cos(a+w)*L*.8,.03,sin(a+w)*L*.8),(cos(a+w*1.3)*L,-.12,sin(a+w*1.3)*L)],[.30,.25,.15,.10,.05]))
BL=[(-1.2,5.9,2.1,1.55,1.05,1.35),(1.3,5.95,2.1,1.6,1.05,1.35),(-3.1,5.75,2.0,1.45,1.0,1.3),(3.3,5.65,1.9,1.45,1.0,1.3),(-3.9,6.9,.4,1.5,1.1,1.4),(4.0,6.9,.3,1.5,1.1,1.4),(-2.3,7.3,.6,1.6,1.15,1.5),(2.5,7.4,.6,1.6,1.15,1.5),(0,7.4,1.5,1.6,1.1,1.3),(0,8.6,.4,1.75,1.1,1.6),(-1.6,8.4,-.6,1.5,1.05,1.5),(1.7,8.4,-.6,1.5,1.05,1.5),(-4.3,6.2,-1.8,1.5,1.1,1.5),(4.4,6.2,-1.7,1.5,1.1,1.5),(-2.9,6.3,-2.7,1.6,1.15,1.4),(3.0,6.3,-2.6,1.6,1.15,1.4),(.2,7.0,-3.0,1.7,1.2,1.4),(-1.9,7.6,-2.0,1.6,1.1,1.4),(2.0,7.6,-2.0,1.6,1.1,1.4),(-4.6,5.55,1.0,.95,.75,.9),(4.75,5.45,.8,.95,.75,.9),(-2.2,5.1,3.0,.95,.6,.8),(2.3,5.05,3.0,.95,.6,.8),(0,6.2,2.9,1.2,.75,.8)]
def trunk(cache='out/trunk.npz'):
    if os.path.exists(cache): d=np.load(cache); return d['V'],d['F']
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); t=G()
    for P,R in SK: Q,rr=spline(P,5,R); t.tube(Q,1,n=14,rad=rr)
    V=np.concatenate([b['V'] for b in t.b]);o=0;F=[]
    for b in t.b: F.append(b['F']+o);o+=len(b['V'])
    F=np.concatenate(F); me=bpy.data.meshes.new('t'); me.from_pydata([tuple(v) for v in V],[],[tuple(int(x) for x in f) for f in F]); ob=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=.045; s=ob.modifiers.new('s','SMOOTH'); s.iterations=9; s.factor=.5
    dg=bpy.context.evaluated_depsgraph_get(); m2=bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); co=np.empty(len(m2.vertices)*3); m2.vertices.foreach_get('co',co); co=co.reshape(-1,3); no=np.empty_like(co).ravel(); m2.vertices.foreach_get('normal',no); no=no.reshape(-1,3)
    # damar/oluk: gövde boyunca dikey sırt gürültüsü
    q=co*A([3.2,.75,3.2]); rd=1-np.abs(noise3(q,3)); rd2=1-np.abs(noise3(co*A([7,1.6,7]),5)); k=np.clip((4.6-co[:,1])/2.5,.25,1); co=co+no*((rd-.6)*.12+(rd2-.6)*.045)[:,None]*k[:,None]; m2.vertices.foreach_set('co',co.ravel()); o2=bpy.data.objects.new('t2',m2); bpy.context.scene.collection.objects.link(o2)
    d=o2.modifiers.new('d','DECIMATE'); d.ratio=15000/max(1,len(m2.polygons)*2); dg.update(); m3=bpy.data.meshes.new_from_object(o2.evaluated_get(bpy.context.evaluated_depsgraph_get())); m3.calc_loop_triangles(); V=np.empty(len(m3.vertices)*3); m3.vertices.foreach_get('co',V); V=V.reshape(-1,3); F=np.empty(len(m3.loop_triangles)*3,np.int32); m3.loop_triangles.foreach_get('vertices',F); F=F.reshape(-1,3); np.savez(cache,V=V,F=F); print('gövde',len(V),len(F)); return V,F
def warp(g): # taç biraz toplansın: yatayda sıkıştır, tepeyi indir (düşey ipler düşey kalır)
    def w(V):
        V=np.array(V,float); r=np.hypot(V[...,0],V[...,2]); q=np.where(r>1.3,1.3+(r-1.3)*.66,r)/np.maximum(r,1e-6); y=V[...,1]; b=np.clip((y-1.6)/1.2,0,1); q=1+(q-1)*b; V[...,0]*=q; V[...,2]*=q; V[...,1]=np.where(y>4.4,4.4+(y-4.4)*.80,y); return V
    for b in g.b: b['V']=w(b['V'])
    g.leafs=[(w(l[0]),*l[1:]) for l in g.leafs]
    for l in g.lights: l[:3]=[round(float(x),3) for x in w(A(l[:3]))]
def tree():
    V,F=trunk(); fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [np.add.at(N,F[:,k],fn) for k in range(3)]; N=nrm(N)
    # yüzey uv: en yakın iskelet parçası
    seg=[];
    for i,(P,R) in enumerate(SK):
        Q,_=spline(P,5,R); l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))])
        for j in range(len(Q)-1): seg.append((Q[j],Q[j+1],l[j],R[0],i))
    c=V[F].mean(1); best=np.full(len(F),1e9); bi=np.zeros(len(F),int)
    for i,(a,b,l,r,_) in enumerate(seg): d=b-a; t=np.clip(((c-a)@d)/(d@d),0,1); dd=np.linalg.norm(c-a-t[:,None]*d,axis=1); m=dd<best; best[m]=dd[m]; bi[m]=i
    U=np.zeros((len(F),3,2))
    for f in range(len(F)):
        a,b,l,r,k=seg[bi[f]]; d=nrm(b-a); x=nrm(np.cross(d,A([.13,.2,1.0]))); y=np.cross(d,x); rep=max(1,round(2*pi*r*.75)); q=c[f]-a; a0=math.atan2(q@y,q@x)
        for j in range(3): q=V[F[f,j]]-a; an=math.atan2(q@y,q@x); an=a0+((an-a0+pi)%(2*pi)-pi); U[f,j]=(an/(2*pi)*rep,(l+q@d)*.62)
    VV=V[F].reshape(-1,3); NN=N[F].reshape(-1,3); h=VV[:,1:2]; col=hx('#7d5642')*(1-np.clip(h/6,0,1))+hx('#5c4032')*np.clip(h/6,0,1); mo=np.clip(NN[:,1]*1.4-.35+noise3(VV*2.2,4)*.5,0,1)*np.clip(1.5-h[:,0],0,1); col=col*(1-mo[:,None]*.7)+hx('#66763c')*mo[:,None]*.7
    g=G(); g.raw(VV,NN,U.reshape(-1,2),np.arange(len(VV)).reshape(-1,3),col,BARK,.88)
    g.canopy(BL,2500,1.0,[0,1,1],['#1c4224','#30652f','#4a8238','#7aa646'],4,wind=.55,shell=.50,dark=.20,up=.30)
    # ip ışıklar: dallar arası sarkıtlar + gövde sarması
    pts=lambda i,t:spline(SK[i][0],8,SK[i][1])[0][int(t*8)]
    La,Lb,Lc=pts(1,1.9),pts(1,3),pts(1,4.2); Ra,Rb,Rc=pts(2,1.9),pts(2,3),pts(2,4.2); f=A([0,-.16,.22])
    def cat(a,b,sag,n): 
        a,b=A(a,float),A(b,float); P=[a+(b-a)*t-A([0,sag*4*t*(1-t),0]) for t in np.linspace(0,1,max(5,n+1))]; g.tube(P,.011,n=4,col='#3a2c26',rough=.6)
        for k in range(1,n): t=k/n; p=a+(b-a)*t-A([0,sag*4*t*(1-t),0]); bulb(p)
    def bulb(p):
        g.cyl(.022,.05,p-A([0,.055,0]),n=6,bv=.004,col='#4a3a30'); g.sph(.05,p-A([0,.10,0]),(1,1.25,1),n=8,col='#ffcf8a',em=1); g.light(p-A([0,.10,0]),.35,.42)
    cat(Lc+f,Lb+f,.42,7); cat(Lb+f,A([-.25,3.5,.75]),.55,9); cat(A([-.25,3.5,.75]),Rb+f,.62,10); cat(Rb+f,Rc+f,.40,7); cat(La+f,A([.55,2.55,.62]),.35,6); cat(A([-.52,2.0,.62]),Ra+f,.45,7); cat(pts(1,2.4)+A([0,.7,1.0]),pts(2,2.4)+A([0,.75,1.0]),.55,9)
    sp=[(.70*cos(a),.75+a*.20,.70*sin(a)) for a in np.linspace(-.5,8.4,46)]; g.tube(sp,.010,n=4,col='#3a2c26')
    for i in range(2,46,3):
        if sp[i][2]>-.35: p=A(sp[i])*A([1.04,1,1.04]); g.sph(.045,p,(1,1.2,1),n=8,col='#ffcf8a',em=1); g.light(p,.3,.36)
    rg=np.random.default_rng(3)
    for i in range(26): b=BL[rg.integers(len(BL))]; a=rg.uniform(.1,pi-.1); p=A([b[0]+cos(a)*b[3]*.9,b[1]+rg.uniform(-.8,.2)*b[4],b[2]+sin(a)*b[5]*.92]); g.light(p,.10,.34)
    def jar(p,L):
        p=A(p,float); q=p-A([0,L,0]); g.tube([p,q+A([0,.13,0])],.009,n=4,col='#4a382c'); g.torus(.085,.009,q+A([0,.02,0]),(90,0,0),n=16,m=5,a0=pi,a1=2*pi,col='#8a6a48',rough=.4); g.lathe([(0,-.30),(.105,-.30),(.125,-.27),(.125,-.07),(.085,-.02),(.085,.03),(0,.03)],q,n=14,col='#ffdca6',em=.42,rough=.15); g.torus(.09,.013,q,n=14,m=5,col='#b08a58',rough=.35); g.sph(.055,q-A([0,.19,0]),(1,1.5,1),n=8,col='#fff0c0',em=1); g.light(q-A([0,.17,0]),1.5,1.35)
    jar(pts(1,3.6),.95); jar(pts(1,2.7),1.35); jar(pts(1,4.4),.75); jar(pts(2,2.6)+A([.1,0,0]),1.05); jar(pts(2,3.4),1.45); jar(pts(2,4.3),.9); jar(pts(5,.9)+A([.5,.5,1.3]),.75)
    g.meta.update(r=1.15,anch=[[round(float(x),3) for x in pts(1,2.0)],[round(float(x),3) for x in pts(2,2.0)]]); warp(g); return g.done(rays=48,dist=1.6,aomin=.18)
