"""Ön katman: rıhtım ucu ve sırtı dönük çiftimiz (kapüşonlu Can ve Elif, uygulamadaki karakterlerin kendisi)."""
import sys
from bl import *
SEAT=.30; OLC=1.0
def oku_k(n):
    r=lambda a,t,k:np.fromfile(f'{EX}{n}.{a}',t).reshape(-1,k); return dict(P=r('pos','f4',3),R=r('rest','f4',3),F=r('ix','u4',3).astype('i4'),A=r('cA','f4',4),Bc=r('cB','f4',4),X=r('fx','f4',4))
def kabsch(a,b): # a→b katı dönüşüm
    ca,cb=a.mean(0),b.mean(0); u,_,vt=np.linalg.svd((a-ca).T@(b-cb)); d=np.sign(np.linalg.det(vt.T@u.T)); R=vt.T@np.diag([1,1,d])@u.T; return R,cb-R@ca
def lif_bump(m,sc=1.0):
    u=m.new('UVMap'); u.uv_map='uv'; mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(9*sc,1.1,1); m.l(u.outputs[0],mp.inputs[0]); n=m.new('TexNoise'); n.inputs['Scale'].default_value=3; n.inputs['Detail'].default_value=3; m.l(mp.outputs[0],n.inputs[0]); b=m.new('Bump'); b.inputs[0].default_value=.55; b.inputs[1].default_value=.006; m.l(n.outputs[0],b.inputs['Height']); return n.outputs[0],b.outputs[0]
def sacmat(n,c0,c1):
    m=Mt(n); a=m.attr('col').outputs[0]; f,b=lif_bump(m); s=m.new('SeparateColor'); m.l(a,s.inputs[0]); t=m.math('MULTIPLY_ADD',f,.55,m.math('MULTIPLY',s.outputs[0],.55),True); c=m.mix(lin(c0),lin(c1),t); c=m.mix((0.01,.006,.006),c,s.outputs[1]); m.set(col=c,rough=.40,spec=.55,normal=b,sheen=.25,sheenr=.4); return m.m
def lule(noktalar,yari,yassi=.55,ks=8):
    """noktalar: (n, seg, 3) eğriler; yari: (n,) en kalın yarıçap → tüp ağları"""
    n,s,_=noktalar.shape; T=np.gradient(noktalar,axis=1); T/=np.linalg.norm(T,axis=2,keepdims=True)+1e-9; return T
def tupler(C,rad,nrm,prof,ks=7,yassi=.6):
    n,s,_=C.shape; T=np.gradient(C,axis=1); T/=np.linalg.norm(T,axis=2,keepdims=True)+1e-9; Nn=nrm-(nrm*T).sum(2,keepdims=True)*T; Nn/=np.linalg.norm(Nn,axis=2,keepdims=True)+1e-9; Bn=np.cross(T,Nn); th=np.arange(ks)/ks*2*np.pi; r=rad[:,None]*prof[None]
    V=C[:,:,None]+(Bn[:,:,None]*np.cos(th)[None,None,:,None]+Nn[:,:,None]*np.sin(th)[None,None,:,None]*yassi)*r[:,:,None,None]; V=V.reshape(-1,3); b=np.arange(n)[:,None,None]*s*ks+np.arange(s-1)[None,:,None]*ks; k=np.arange(ks)[None,None]; k2=(k+1)%ks; F=np.stack([b+k,b+k2,b+ks+k2,b+ks+k],-1).reshape(-1,4)
    U=np.stack([np.broadcast_to(np.arange(ks)/ks,(n,s,ks)),np.broadcast_to((np.arange(s)/(s-1))[None,:,None],(n,s,ks))],-1).reshape(-1,2).copy(); U[:,1]+=np.repeat(np.arange(n)*.37,s*ks); U[:,0]+=np.repeat(np.arange(n)*1.7,s*ks); return V,F,U
KIT=os.path.realpath(D+'/web')+'/../tools/uretim/kit3d'; sys.path.insert(0,KIT); BOY=.055
def tutamlar(tur,ad):
    """Oyundaki saç modelinin kendisi (kit3d/saclar.py), sık halkayla: [(yüzey (s,m,3), normal, uç)], kabuk"""
    import sac,saclar; sac.HR=sac.HRS[tur]; L=[]
    class Sik(sac.Kafa):
        def tutam(s,*a,**k): k['seg'],k['m']=22,(14 if k.get('tam') else 11); super().tutam(*a,**k); m=k['m']; L.append((s.V[-1][:-1].reshape(22,m,3),s.N[-1][:-1].reshape(22,m,3),s.V[-1][-1]))
        def kep(s,*a,**k): super().kep(*a,**k); s.kb=(s.V[-1],s.F[-1])
    k=Sik(); saclar.SAC[tur][ad](k); return L,k.kb
def yuzeyler(L,rg):
    V=[];F=[];U=[];K=[];n=0
    for P,N,uc in L:
        s,m,_=P.shape; P=np.concatenate([P,np.broadcast_to(uc,(1,m,3))]); s+=1; j,i=np.meshgrid(np.arange(m-1),np.arange(s-1)); a=(i*m+j).ravel()+n; F.append(np.stack([a,a+1,a+m+1,a+m],1)); V.append(P.reshape(-1,3)); u,v=np.meshgrid(np.linspace(0,1,m),np.linspace(0,1,s)); U.append(np.stack([u.ravel()*1.3+rg.uniform(0,50),v.ravel()+rg.uniform(0,9)],1)); tn=rg.random()*.35; dip=np.clip(.30+v.ravel()*.9,0,1)*np.clip(1.25-.6*np.abs(u.ravel()*2-1)**3,0,1); K.append(np.stack([dip*0+tn,dip,dip,dip*0+1],1)); n+=s*m
    return np.concatenate(V),np.concatenate(F),np.concatenate(U),np.concatenate(K)
def telleri(L,rg,sik,kal,S=16):
    """Tutam yüzeyinde kökten uca yürüyen ince teller; birkaçı uçta ayrılır"""
    C=[];Nn=[];tn=[]; q=np.linspace(0,1,S)
    for P,N,uc in L:
        s,m,_=P.shape; P=np.concatenate([P,uc[None,None].repeat(m,1)]); N=np.concatenate([N,N[-1:]]); en=np.linalg.norm(np.diff(P[s//3],axis=0),axis=1).sum(); n=max(8,int(en*sik)); u0=rg.uniform(0,m-1.001,n); u=np.clip(u0[:,None]+rg.normal(0,.55,n)[:,None]*q+rg.normal(0,.25,n)[:,None]*np.sin(q*rg.uniform(2,6,n)[:,None]),0,m-1.001); bit=rg.uniform(.80,1.0,n)**.5; r=np.clip(q[None]*bit[:,None]+rg.uniform(0,.12,n)[:,None]*(1-q),0,.999)*s
        i,j=r.astype(int),u.astype(int); a,b=(r-i)[...,None],(u-j)[...,None]; al=lambda X:(X[i,j]*(1-b)+X[i,j+1]*b)*(1-a)+(X[i+1,j]*(1-b)+X[i+1,j+1]*b)*a
        p,nn=al(P),al(N); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)+1e-9; kac=np.where(rg.random(n)<.10,rg.uniform(.004,.016,n),0); p=p+nn*(rg.uniform(-.0006,.0020,n)[:,None]+kac[:,None]*q**2.2)[...,None]; C.append(p); Nn.append(nn); tn.append(np.clip(rg.random()*.45+rg.random(n)**1.6*1.05-.08,0,1.15))
    return np.concatenate(C),kal*rg.uniform(.7,1.35,sum(map(len,C))),np.concatenate(Nn),np.interp(q,[0,.1,.7,1],[.7,1,.85,.12]),np.concatenate(tn)
def tasi(R,P,olc):
    """Dinlenme pozundaki noktaları, oyundaki saçın kemiklerle geldiği yere götürür (en yakın köşelerin hareketi)"""
    from scipy.spatial import cKDTree
    t=cKDTree(R); ust=R[:,1]>1.24+BOY; Q,_=kabsch(R[ust]*olc,P[ust]); D_=P-(R*olc)@Q.T
    def f(V): V=V+np.array([0,BOY,0]); d,i=t.query(V,k=12); w=1/(d+.012)**2; w/=w.sum(1,keepdims=True); return (V*olc)@Q.T+(D_[i]*w[...,None]).sum(1)
    return f
def amblem():
    """Sırttaki iki kalp: chibi.js'teki amb() ile aynı biçim"""
    def kalp(p): p=p.copy(); p[...,1]+=.25; x=np.abs(p[...,0]); y=p[...,1]; h=.5*np.maximum(x+y,0); return np.where(x+y>1,np.hypot(x-.25,y-.75)-.3536,np.sqrt(np.minimum(x*x+(y-1)**2,(x-h)**2+(y-h)**2))*np.sign(x-y))
    n=512; g=(np.arange(n)+.5)/n*4-2; q=np.stack(np.meshgrid(g,g),-1); q=np.stack([.985*q[...,0]-.174*q[...,1],.174*q[...,0]+.985*q[...,1]],-1); a=np.abs(kalp(q)+.03)-.082; b=kalp((q-np.array([-.66,-.36]))/.44)*.44; d=np.minimum(np.maximum(a,.11-b),b); m=np.clip(.5-d/(8/n),0,1); im=bpy.data.images.new('amblem',n,n,float_buffer=True); im.colorspace_settings.name='Non-Color'; im.pixels.foreach_set(np.stack([m,m,m,m*0+1],-1).astype('f4').ravel()); return im
def kisi(n,tur,gizli=False):
    k=oku_k(n); t=np.round(k['X'][:,0]).astype(int); T=lambda p:B(p)-np.array([0,0,SEAT]); O=[]
    ty=t[k['F'][:,0]]; ink=ty==2; hv=np.unique(k['F'][ink]); git=tasi(k['R'][hv],k['P'][hv],.86); rd=k['R'].copy(); rd[:,1]=np.interp(rd[:,1],[-1,.16,.46+BOY,3],[-1,.16,.46,3-BOY])
    # gövde: tür başına malzeme
    ten=Mt('ten'+n); ten.set(col=ten.attr('col').outputs[0],rough=.55,sss=.25,ssss=.02)
    kum=Mt('kumas'+n); c=kum.attr('col').outputs[0]; g=kum.new('TexCoord'); n1=kum.new('TexNoise'); n1.inputs['Scale'].default_value=9; n1.inputs['Detail'].default_value=4; kum.l(g.outputs['Object'],n1.inputs[0]); n2=kum.new('TexNoise'); n2.inputs['Scale'].default_value=160; n2.inputs['Detail'].default_value=2; kum.l(g.outputs['Object'],n2.inputs[0]); bp=kum.new('Bump'); bp.inputs[0].default_value=.5; bp.inputs[1].default_value=.012; kum.l(kum.math('MULTIPLY_ADD',n2.outputs[0],.12,n1.outputs[0]),bp.inputs['Height'])
    rs=kum.attr('dl'); sx=kum.new('SeparateXYZ'); kum.l(rs.outputs['Vector'],sx.inputs[0]) # sırttaki kalp: dinlenme pozunda x,y,z
    uv=kum.new('CombineXYZ'); kum.l(kum.math('MULTIPLY_ADD',sx.outputs[0],1/(4*.064),.5),uv.inputs[0]); kum.l(kum.math('MULTIPLY_ADD',kum.math('SUBTRACT',sx.outputs[1],.622),1/(4*.064),.5),uv.inputs[1]); am=kum.new('TexImage'); am.image=amblem(); am.extension='CLIP'; kum.l(uv.outputs[0],am.inputs[0]); ic=kum.math('MULTIPLY',am.outputs[0],kum.math('LESS_THAN',sx.outputs[2],-.02)); renk=lin('#ffd27a' if tur=='boy' else '#fff2f8'); c=kum.mix(c,renk,kum.math('MULTIPLY',ic,.95)); kum.set(col=c,rough=.86,sheen=.55,sheenr=.45,normal=bp.outputs[0],emit=kum.mix((0,0,0),renk,ic),es=.10)
    diger=Mt('diger'+n); diger.set(col=diger.attr('col').outputs[0],rough=.5)
    ao=k['A'][:,3:4]; col=np.concatenate([s2l(k['A'][:,:3])*(.45+.55*ao),ao],1); F=k['F']
    keep=~ink; Fb=F[keep]; tb=ty[keep]; mi=np.where(tb==1,0,np.where(tb==3,1,2)); O.append(obj(mesh('g'+n,T(k['P']),Fb,[ten.m,kum.m,diger.m],True,None,{'col':col,'dl':np.concatenate([rd,np.ones((len(ao),1))],1)},mi)))
    s=sacmat('sac'+n,'#2c1c16' if tur=='boy' else '#38201a','#7d5136' if tur=='boy' else '#a7633f'); rg=np.random.default_rng(5 if tur=='boy' else 8); L,(kv,kf)=tutamlar(tur,'kivircik' if tur=='boy' else 'uzun')
    V,Fh,U,kr=yuzeyler(L,rg); O.append(obj(mesh('s'+n,T(git(V)),Fh,[s],True,U,{'col':kr})))
    Ct,rt,Nt,pt,tn=telleri(L,rg,2600,.00105); m_,s_=Ct.shape[:2]; Ct=git(Ct.reshape(-1,3)).reshape(m_,s_,3); V,Fh,U=tupler(Ct,rt,Nt,pt,4,1); dip=np.tile(np.repeat(np.clip(.50+np.linspace(0,1,s_)*.9,0,1),4),m_); O.append(obj(mesh('t'+n,T(V),Fh,[s],True,U,{'col':np.stack([np.repeat(tn,s_*4),dip,dip,dip*0+1],1)}))); print(n,'tutam',len(L),'tel',m_)
    # dipteki kabuk: kafa derisi görünmesin
    b=Mt('dip'+n); b.set(col=lin('#1e1310'),rough=.8); O.append(obj(mesh('d'+n,T(git(kv)),kf-kf.min(),[b.m])))
    return O
def ahsap():
    m=Mt('ahsap'); tc=m.new('TexCoord'); oi=m.new('ObjectInfo'); mp=m.new('Mapping'); mp.inputs['Scale'].default_value=(1.1,16,16); ad=m.new('VectorMath',operation='ADD'); m.l(tc.outputs['Object'],ad.inputs[0]); q=m.math('MULTIPLY',oi.outputs['Random'],37.); cx=m.new('CombineXYZ'); m.l(q,cx.inputs[0]); m.l(q,cx.inputs[1]); m.l(cx.outputs[0],ad.inputs[1]); m.l(ad.outputs[0],mp.inputs[0])
    n=m.new('TexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=6; n.inputs['Distortion'].default_value=.9; m.l(mp.outputs[0],n.inputs[0]); w=m.new('TexNoise'); w.inputs['Scale'].default_value=1.3; w.inputs['Detail'].default_value=2; m.l(ad.outputs[0],w.inputs[0])
    f=m.math('MULTIPLY_ADD',m.math('SUBTRACT',n.outputs[0],.5),2.1,.5,True); c=m.mix(lin('#4a2c26'),lin('#a87358'),f); v=m.math('MULTIPLY_ADD',oi.outputs['Random'],.55,.62); v=m.math('MULTIPLY',v,m.math('MULTIPLY_ADD',w.outputs[0],.7,.65)); h=m.new('HueSaturation'); m.l(v,h.inputs['Value']); m.l(c,h.inputs['Color']); m.set(col=h.outputs[0],rough=m.math('MULTIPLY_ADD',f,-.18,.62)); b=m.new('Bump'); b.inputs[0].default_value=.55; b.inputs[1].default_value=.006; m.l(n.outputs[0],b.inputs['Height']); m.set(normal=b.outputs[0]); return m
def tuy(o_,adet=110000,boy=.0125,kal=.00115,renk=('#c98a45','#ffdf9e')):
    """Hayvana kısa tüy: yüzeyden örneklenen teller"""
    rg=np.random.default_rng(6); out=[]
    for o in o_:
        me=o.data; me.calc_loop_triangles(); M=np.array(o.matrix_world); v=np.array([x.co for x in me.vertices],'f8'); v=v@M[:3,:3].T+M[:3,3]; f=np.array([t.vertices for t in me.loop_triangles]); n=np.array([x.normal for x in me.vertices])@M[:3,:3].T; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; col=np.empty(len(v)*4,'f4'); me.attributes['col'].data.foreach_get('color',col); col=col.reshape(-1,4)[:,:3]
        ar=np.linalg.norm(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),axis=1); i=rg.choice(len(f),adet,p=ar/ar.sum()); w=rg.dirichlet((1,1,1),adet)[...,None]; p=(v[f[i]]*w).sum(1); q=(n[f[i]]*w).sum(1); c=(col[f[i]]*w).sum(1); mavi=c[:,2]>c[:,0]; p,q,c=p[~mavi],q[~mavi],c[~mavi]
        yon=q*.42+np.array([0,.05,-.85])+rg.normal(size=p.shape)*.13; yon/=np.linalg.norm(yon,axis=1,keepdims=True); L=boy*rg.uniform(.5,1.2,len(p))[:,None]; t=np.linspace(0,1,4)[None,:,None]; C=p[:,None]+q[:,None]*.022*t*(1.6-t)*boy/.03+yon[:,None]*L[:,None]*t; V,F,U=tupler(C,np.full(len(p),kal),np.broadcast_to(q[:,None],C.shape),np.array([1,1,.8,.1]),3,1); k=np.repeat(np.clip(c*np.array([1.12,1.16,1.0])*rg.uniform(.85,1.30,len(p))[:,None],0,1),12,0); out.append((V,F,U,k))
    m=Mt('tuy'); m.set(col=m.attr('col').outputs[0],rough=.6,sheen=.5,sheenr=.4); return [obj(mesh('tuy',V,F,[m.m],True,None,{'col':np.concatenate([k,np.ones((len(k),1))],1)})) for V,F,U,k in out]
def rihtim():
    O=[]; rg=np.random.default_rng(3); t=ahsap(); t2=pbr('brown_planks_08',.8,(1.0,.74,.60),.95,1.0,None,.9,0)
    def kutu(c,s,m,rot=0,bv=.008):
        bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(scale=True,location=False,rotation=False); o.location=c; o.rotation_euler=rot if isinstance(rot,tuple) else (0,0,rot); o.data.materials.append(m); b=o.modifiers.new('b','BEVEL'); b.width=bv; b.segments=2; O.append(o); return o
    y=.12; i=0; EN=1.66
    while y>-3.4:
        w=rg.uniform(.125,.150); o=kutu((rg.uniform(-.012,.012),y-w/2,-.032+rg.uniform(-.003,.003)),(EN+rg.uniform(-.03,.05),w-.012,.045),t.m,(rg.uniform(-.006,.006),rg.uniform(-.004,.004),rg.uniform(-.004,.004))); y-=w; i+=1
        for x in(-.66,.66): 
            bpy.ops.mesh.primitive_cylinder_add(radius=.006,depth=.006,location=(x+rg.uniform(-.01,.01),y+w/2,-.008),vertices=10); q=bpy.context.object; q.data.materials.append(solid_metal()); O.append(q)
    for x in(-.62,0,.62): kutu((x,-1.6,-.12),(.10,3.5,.13),t2.m)
    kutu((0,.09,-.13),(EN,.07,.13),t2.m)
    def direk(x,yy,h,r=.075):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h+1.6,location=(x,yy,h/2-.8),vertices=28); o=bpy.context.object; o.data.materials.append(t2.m); b=o.modifiers.new('b','BEVEL'); b.width=.012; b.segments=3; bpy.ops.object.shade_smooth(); O.append(o)
        ip=Mt('ip').set(col=lin('#c9a77a'),rough=.95).m
        for j in range(3): bpy.ops.mesh.primitive_torus_add(location=(x,yy,h-.13+j*.028),major_radius=r+.010,minor_radius=.015,major_segments=36,minor_segments=8); q=bpy.context.object; q.data.materials.append(ip); bpy.ops.object.shade_smooth(); O.append(q)
    direk(-.80,.05,.34); direk(.80,.05,.34); direk(-.92,-1.5,.30); direk(.92,-1.5,.30)
    return O
_mt=[]
def solid_metal():
    if not _mt: _mt.append(Mt('civi').set(col=(.12,.09,.08),metal=.9,rough=.5).m)
    return _mt[0]
def kur(gizli=False):
    O=rihtim()+kisi('sit-boy','boy')+kisi('sit-girl','girl')
    if not gizli or 1:
        O+=koy('fener',-.63,-.50,0,12,.40,isik=.10); g_=koy('golden',.66,-.13,0,180+14,.62,isik=0); bpy.context.view_layer.update(); O+=g_+tuy(g_); O+=koy('tekir',-.62,-.10,0,180-16,.62,isik=0) if 0 else []
    if gizli:
        for o in O: o.visible_camera=False
    return O
if __name__=='__main__':
    Q=float(sys.argv[1]); N=int(sys.argv[2]); OUT=sys.argv[3]; sc=reset(N,Q,4); dunya(.85); from su import su
    s=su(); s.visible_camera=False
    gunes(-9.5,7,4.6,lin('#ffb271'),1.5); gunes(180+30,38,1.35,lin('#ffc2d4'),40); gunes(180-55,50,.8,lin('#a8b2ff'),50); gunes(-62,24,3.6,lin('#ffa468'),6).data.energy=3.0; gunes(58,30,2.4,lin('#ff8fc8'),8); isikk((-.52,-.62,.30),2.2,lin('#ffb45e'),.10); kur()
    if '--yakin' in sys.argv: sc.render.use_border=True; sc.render.use_crop_to_border=True; sc.render.border_min_x=.70 if '--kopek' in sys.argv else .12; sc.render.border_max_x=1; sc.render.border_min_y=.26; sc.render.border_max_y=.57
    yaz(sc,f'{D}/out/{OUT}.exr')
