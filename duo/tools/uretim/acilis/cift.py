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
C0=np.array([0,1.135,-.02])
def sac_oglan(rg):
    Rr=np.array([.262,.262,.268]); L=[];N_=[];rad=[];kk=[]; tepe=np.array([.10,.92,-.38]); tepe/=np.linalg.norm(tepe); S=9
    for i in range(1500):
        d=rg.normal(size=3); d/=np.linalg.norm(d)
        if d[1]<-.42 or (d[2]>.45 and d[1]<.35): continue
        if d[1]<-.05 and d[2]>-.1 and abs(d[0])>.75: continue # kulak önü
        p=C0+d*Rr; akis=d-tepe*(d@tepe); akis/=np.linalg.norm(akis)+1e-6; akis=akis+np.array([0,-.35,0])*max(0,1-d[1])+rg.normal(size=3)*.42; akis-=d*(akis@d); akis/=np.linalg.norm(akis)+1e-6; yan=np.cross(d,akis); boy=rg.uniform(.13,.21)*(1.1 if d[1]>.2 else .74); kiv=rg.uniform(1.0,3.4)*rg.choice([-1,1]); t=np.linspace(0,1,S)
        a=kiv*t*t*.95; yol=np.cumsum(np.concatenate([[0],np.full(S-1,1/(S-1))])*1.0); dx=np.cumsum(np.cos(a))/S; dy=np.cumsum(np.sin(a))/S; kalk=.004+.040*np.sin(np.pi*np.minimum(1,t*.95))*rg.uniform(.3,1.4)+.060*t*t*rg.uniform(-.2,1.3)
        c=p+boy*(dx[:,None]*akis+dy[:,None]*yan); u=(c-C0)/Rr; ul=np.linalg.norm(u,axis=1,keepdims=True); c=C0+u/ul*Rr*(1+kalk[:,None]/.262); L.append(c); N_.append(np.broadcast_to(d,(S,3))); rad.append(rg.uniform(.018,.034)); kk.append(d[1])
    t=np.linspace(0,1,S); prof=np.interp(t,[0,.12,.4,.75,1],[.55,.95,1,.66,.03]); return np.array(L),np.array(rad),np.array(N_),prof
def sac_kiz(rg):
    Rr=np.array([.268,.266,.268]); L=[];N_=[];rad=[]; S=18; t=np.linspace(0,1,S)
    for i in range(1150):
        az=rg.uniform(-2.35,2.35); el=rg.uniform(.05,1.45); d0=np.array([math.sin(az)*math.cos(el),math.sin(el),-math.cos(az)*math.cos(el)]); 
        ayr=np.array([.03,1,.12]); boy=rg.uniform(.40,.60)-.10*abs(az)/2.35; faz=rg.uniform(0,6.28); dis=rg.uniform(.0,.034); q=[]
        th0=math.acos(np.clip(d0[1],-1,1)); hd=np.array([d0[0],0,d0[2]]); hd/=np.linalg.norm(hd)+1e-6; uz=0; th=th0; y=None; p=None; adim=(boy+.27*(1.57-th0 if th0<1.57 else 0))/(S-1)
        for k in range(S):
            if th<1.62: r=1+dis/.268+.03; p=C0+np.array([hd[0]*math.sin(th)*Rr[0],math.cos(th)*Rr[1],hd[2]*math.sin(th)*Rr[2]])*r; th+=adim/.27
            else:
                g=k/(S-1); al=p+np.array([0,-adim,0]); inc=.10*adim if al[1]>.98 else (-.42*adim if al[1]>.86 else .05*adim); al=al+hd*inc*np.array([.8,0,1]); w=.0085*math.sin(faz+g*9.5)*g; al=al+np.cross(hd,[0,1,0])*w; al[2]=min(al[2],-.128-.012*math.sin(faz)) if al[1]<.92 and abs(al[0])<.22 else al[2]; p=al
            q.append(p)
        q=np.array(q); L.append(q); n=q-C0; n[:,1]*=.25; N_.append(n/np.linalg.norm(n,axis=1,keepdims=True)); rad.append(rg.uniform(.012,.023))
    prof=np.clip(1.25*np.sin(np.pi*np.clip(.16+.84*t,0,1))**.45,0,1); return np.array(L),np.array(rad),np.array(N_),prof
def teller(C,rad,N_,prof,rg,adet,kal,yassi,ac=1.18):
    """Her tutamın içine ince saç telleri: yüzey gerçek saç gibi görünür"""
    n,s,_=C.shape; T=np.gradient(C,axis=1); T/=np.linalg.norm(T,axis=2,keepdims=True)+1e-9; Nn=N_-(N_*T).sum(2,keepdims=True)*T; Nn/=np.linalg.norm(Nn,axis=2,keepdims=True)+1e-9; Bn=np.cross(T,Nn); out=[]; nn=[]; t=np.linspace(0,1,s)
    for j in range(adet):
        th=rg.uniform(-.35,np.pi+.35,n)[:,None]; r=rad[:,None]*np.maximum(prof[None],.10)*ac*rg.uniform(.80,1.12,n)[:,None]; kay=th+rg.normal(0,.5,n)[:,None]*t; q=C+(Bn*np.cos(kay)[...,None]+Nn*(np.sin(kay)*yassi)[...,None])*r[...,None]+Nn*(rg.uniform(0,.006,n)[:,None]*t*t)[...,None]; out.append(q); nn.append(N_)
    out=np.concatenate(out); return out,np.full(len(out),kal)*rg.uniform(.7,1.3,len(out)),np.concatenate(nn),np.interp(t,[0,.1,.7,1],[.7,1,.8,.12])
def kisi(n,tur,gizli=False):
    k=oku_k(n); t=np.round(k['X'][:,0]).astype(int); T=lambda p:B(p)-np.array([0,0,SEAT]); O=[]
    ty=t[k['F'][:,0]]; ink=ty==2; hv=np.unique(k['F'][ink]); R,tr=kabsch(k['R'][hv],k['P'][hv]); 
    # gövde: tür başına malzeme
    ten=Mt('ten'+n); ten.set(col=ten.attr('col').outputs[0],rough=.55,sss=.25,ssss=.02)
    kum=Mt('kumas'+n); c=kum.attr('col').outputs[0]; g=kum.new('TexCoord'); n1=kum.new('TexNoise'); n1.inputs['Scale'].default_value=9; n1.inputs['Detail'].default_value=4; kum.l(g.outputs['Object'],n1.inputs[0]); n2=kum.new('TexNoise'); n2.inputs['Scale'].default_value=160; n2.inputs['Detail'].default_value=2; kum.l(g.outputs['Object'],n2.inputs[0]); bp=kum.new('Bump'); bp.inputs[0].default_value=.5; bp.inputs[1].default_value=.012; kum.l(kum.math('MULTIPLY_ADD',n2.outputs[0],.12,n1.outputs[0]),bp.inputs['Height'])
    rs=kum.attr('dl'); sx=kum.new('SeparateXYZ'); kum.l(rs.outputs['Vector'],sx.inputs[0]) # sırttaki kalp: dinlenme pozunda x,y,z
    X=kum.math('DIVIDE',sx.outputs[0],.050); Y=kum.math('DIVIDE',kum.math('SUBTRACT',sx.outputs[1],.612),.050); ax=kum.math('ABSOLUTE',X); q=kum.math('SUBTRACT',kum.math('MULTIPLY',Y,1.12),kum.math('MULTIPLY',kum.math('SQRT',ax),.72)); kh=kum.math('ADD',kum.math('MULTIPLY',ax,ax),kum.math('MULTIPLY',q,q)); arka=kum.math('LESS_THAN',sx.outputs[2],-.02); ic=kum.math('MULTIPLY',kum.math('LESS_THAN',kh,1.0),arka); cizgi=kum.math('MULTIPLY',ic,kum.math('GREATER_THAN',kh,.60)); renk=lin('#7fe3f7' if tur=='boy' else '#fff2f8'); c=kum.mix(c,renk,kum.math('MULTIPLY',ic if tur!='boy' else ic,.95)); kum.set(col=c,rough=.86,sheen=.55,sheenr=.45,normal=bp.outputs[0],emit=kum.mix((0,0,0),renk,ic),es=.10)
    diger=Mt('diger'+n); diger.set(col=diger.attr('col').outputs[0],rough=.5)
    ao=k['A'][:,3:4]; col=np.concatenate([s2l(k['A'][:,:3])*(.45+.55*ao),ao],1); F=k['F']
    keep=~ink; Fb=F[keep]; tb=ty[keep]; mi=np.where(tb==1,0,np.where(tb==3,1,2)); O.append(obj(mesh('g'+n,T(k['P']),Fb,[ten.m,kum.m,diger.m],True,None,{'col':col,'dl':np.concatenate([k['R'],np.ones((len(ao),1))],1)},mi)))
    s=sacmat('sac'+n,'#2c1c16' if tur=='boy' else '#38201a','#7d5136' if tur=='boy' else '#a7633f'); rg=np.random.default_rng(5 if tur=='boy' else 8); C,rad,N_,prof=(sac_oglan if tur=='boy' else sac_kiz)(rg)
    V,Fh,U=tupler(C,rad,N_,prof,7,.40 if tur=='boy' else .6); m_=len(C); s_=C.shape[1]; tn=np.repeat(rg.random(m_)**1.3,s_*7); dip=np.tile(np.repeat(np.clip(.45+np.linspace(0,1,s_)*.9,0,1),7),m_); V=V@R.T+tr; O.append(obj(mesh('s'+n,T(V),Fh,[s],True,U,{'col':np.stack([tn,dip,dip,dip*0+1],1)})))
    Ct,rt,Nt,pt=teller(C,rad,N_,prof,rg,14 if tur=='boy' else 16,.0021,.40 if tur=='boy' else .6); V,Fh,U=tupler(Ct,rt,Nt,pt,4,1); tn=np.repeat(np.clip(rg.random(len(Ct))**1.1*1.25,0,1),s_*4); dip=np.tile(np.repeat(np.clip(.6+np.linspace(0,1,s_)*.8,0,1),4),len(Ct)); V=V@R.T+tr; O.append(obj(mesh('t'+n,T(V),Fh,[s],True,U,{'col':np.stack([tn,dip,dip,dip*0+1],1)})))
    # altta kalan özgün saç: kafa derisi görünmesin
    b=Mt('dip'+n); b.set(col=lin('#1e1310'),rough=.8); rp=(k['R']-C0)*.93; rl=np.linalg.norm(rp,axis=1,keepdims=True); rp=rp*np.minimum(1,.262/np.maximum(rl,1e-6))+C0; O.append(obj(mesh('d'+n,T(rp@R.T+tr),F[ink],[b.m])))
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
