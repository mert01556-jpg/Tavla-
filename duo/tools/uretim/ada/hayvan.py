# Hayvanlar: SDF heykel + marching cubes + sadeleştirme; yumuşak iki kemikli deri; palet kanallı renk (a,b,c çalışma anında boyanır)
import sys; from mk import *; from pets import eyes
from skimage.measure import marching_cubes
import bpy
GOV,BOY,BAS,KU1,KU2,FL1,FL2,FR1,FR2,BL1,BL2,BR1,BR2,KUL,KUR,CEN=range(16)
KEY={'a':(1,0,0),'b':(0,1,0),'c':(0,0,1)}
def E(c,r,b,col='a',rr=(0,0,0),k=None): return dict(t='e',c=A(c,float),r=A(r,float),b=b,col=col,R=rot(*rr),k=k)
def C(p,q,r0,r1,b,col='a',k=None): return dict(t='c',a=A(p,float),q=A(q,float),r0=r0,r1=r1,b=b,col=col,k=k)
def dist(o,p):
    if o['t']=='e':
        q=(p-o['c'])@o['R']; k0=np.linalg.norm(q/o['r'],axis=1); k1=np.linalg.norm(q/o['r']**2,axis=1); return k0*(k0-1)/np.maximum(k1,1e-6)
    ab=o['q']-o['a']; t=np.clip(((p-o['a'])@ab)/(ab@ab),0,1); return np.linalg.norm(p-(o['a']+t[:,None]*ab),axis=1)-(o['r0']+(o['r1']-o['r0'])*t)
def alan(P,p,k,disp=None):
    d=None
    for o in P:
        x=dist(o,p); kk=o['k'] or k
        if d is None: d=x; continue
        h=np.clip(.5+.5*(d-x)/kk,0,1); d=d*(1-h)+x*h-kk*h*(1-h)
    return d+(disp(p) if disp is not None else 0)
def heykel(g,P,k=.05,tris=2400,boya=None,disp=None,rough=.85,lay=NEUT,ws=.035,res=80,jit=.05,us=2.2):
    lo=np.min([ (o['c']-o['r'].max()) if o['t']=='e' else np.minimum(o['a'],o['q'])-max(o['r0'],o['r1']) for o in P],0)-.06; hi=np.max([ (o['c']+o['r'].max()) if o['t']=='e' else np.maximum(o['a'],o['q'])+max(o['r0'],o['r1']) for o in P],0)+.06
    st=(hi-lo).max()/res; n=np.ceil((hi-lo)/st).astype(int)+1; gr=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*st for i in range(3)],indexing='ij'),-1).reshape(-1,3); D=alan(P,gr,k,disp).reshape(n)
    V,F,_,_=marching_cubes(D,0,spacing=(st,)*3); V=V+lo
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V],[],[tuple(int(q) for q in f) for f in F]); ob=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(ob); md=ob.modifiers.new('d','DECIMATE'); md.ratio=min(1,tris/len(F)); md.use_symmetry=False
    dg=bpy.context.evaluated_depsgraph_get(); m2=ob.evaluated_get(dg).to_mesh(); m2.calc_loop_triangles(); V=A([v.co[:] for v in m2.vertices]); F=A([t.vertices[:] for t in m2.loop_triangles]); ob.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    e=.004; Nn=nrm(np.stack([alan(P,V+A(v)*e,k,disp)-alan(P,V-A(v)*e,k,disp) for v in((1,0,0),(0,1,0),(0,0,1))],1))
    DD=np.stack([dist(o,V) for o in P],1); mn=DD.min(1,keepdims=True)
    # renk: palet ağırlığı (yumuşak) ya da sabit
    wc=np.exp(-(DD-mn)/.012); wc/=wc.sum(1,keepdims=True); pal=A([o['col'] in KEY for o in P]); cc=A([KEY.get(o['col'],None) or hx(o['col']) for o in P],float); dom=DD.argmin(1); ispal=pal[dom]
    wp=wc*np.where(ispal[:,None],pal[None,:],~pal[None,:]); wp/=wp.sum(1,keepdims=True); col=wp@cc
    if boya is not None: col=np.where(ispal[:,None],boya(V,col,Nn),col)
    # deri: kemik başına en yakın uzaklık
    nb=16; B=np.full((len(V),nb),9.); 
    for i,o in enumerate(P): B[:,o['b']]=np.minimum(B[:,o['b']],DD[:,i])
    w=np.exp(-(B-B.min(1,keepdims=True))/ws); ix=np.argsort(-w,1)[:,:2]; w1=w[np.arange(len(V)),ix[:,0]]; w2=w[np.arange(len(V)),ix[:,1]]; w2=w2/(w1+w2); w2[w2<.02]=0
    g.raw(V,Nn,V[:,[2,1]]*us,F,col,lay,rough,part=0); b=g.b[-1]; b['P']=ix[:,0]; b['X']=(ix[:,1],w2,ispal.astype(int))
def bitir(g,bones,r,h,dist_=.16,**k):
    ex=[[],[],[]]
    for b in g.b:
        n=len(b['V']); x=b.get('X') or (np.zeros(n,int),np.zeros(n),np.zeros(n,int)); [ex[i].append(np.asarray(x[i])) for i in range(3)]
    g.meta.update(r=r,h=h,bones={str(i):[round(float(v),4) for v in p] for i,p in bones.items()},**k); o=g.done(ground=False,dist=dist_,aomin=.5,rays=48); o['geo']['s']=(*o['geo']['s'],*[np.concatenate(e) for e in ex]); return o
def pack2(items,path):
    head={};blob=[]
    d8=lambda a:(np.diff(np.asarray(a,np.int64),prepend=0)&255).astype(np.uint8).tobytes()
    def d16(a): d=(np.diff(np.asarray(a,np.int64),prepend=0)&65535).astype(np.uint16); return (d&255).astype(np.uint8).tobytes()+(d>>8).astype(np.uint8).tobytes()
    for name,it in items.items():
        h={k:v for k,v in it.items() if k!='geo'}; h['g']={}
        for k,T in it['geo'].items():
            V,N,Cc,ao,M,U,F,P=T[:8]; X=T[8:]; lo=V.min(0); sz=max(float((V.max(0)-lo).max()),1e-3); q=np.round((V-lo)/sz*65535).astype(np.int64); nx,ny=octa(nrm(N)); c=np.round(np.clip(Cc,0,1)*255).astype(np.int64); a=np.round(np.clip(ao,0,1)*255).astype(np.int64); m=np.stack([M[:,0],np.round(np.clip(M[:,1],0,1)*255),np.round(np.clip(M[:,2],0,1)*255),np.round(np.clip(M[:,3],0,1)*255)],1).astype(np.int64)
            uv=np.round(U*16384).astype(np.int64) if k=='l' else np.clip(np.round((U-np.floor(U.min(0)))*512).astype(np.int64),0,65535)
            ex=[np.asarray(X[0]).astype(np.int64)[:,None],np.round(np.asarray(X[1])*255).astype(np.int64)[:,None],np.asarray(X[2]).astype(np.int64)[:,None]] if X else []
            key=np.concatenate([q,nx[:,None],ny[:,None],c,a[:,None],m,uv,np.asarray(P,np.int64)[:,None],*ex],1); un,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel(); f=inv[F]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
            order=np.full(len(un),-1,np.int64); seq=f.ravel(); _,first=np.unique(seq,return_index=True); used=seq[np.sort(first)]; order[used]=np.arange(len(used)); un=un[used]; f=order[f]; assert len(un)<65536,name
            h['g'][k]=[len(un),len(f),*[round(float(x),4) for x in lo],round(sz,5)]+([1] if ex else [])
            blob+=[d16(un[:,j]) for j in range(3)]+[d8(un[:,j]) for j in range(3,13)]+[d16(un[:,j]) for j in(13,14)]+[d8(un[:,15])]+([d8(un[:,j]) for j in(16,17,18)] if ex else [])+[d16(f.ravel())]
        head[name]=h
    j=json.dumps(head,separators=(',',':'),default=float).encode(); raw=struct.pack('>I',len(j))+j+b''.join(blob); z=gzip.compress(raw,9,mtime=0); open(path,'wb').write(z); print('paket',path,len(z)//1024,'KB',sum(sum(h['g'][k][1] for k in h['g']) for h in head.values()),'üçgen')
# ── dört ayaklı ──
def dort(L=.36,bw=.13,bh=.13,leg=.24,lr=.045,ch=1.12,neck=(.10,.13),nr=.085,head=.155,hz=.10,muz=(.075,.055,.09),mzd=-.045,cmuz='c',tail=None,k=.055,g=None,paw=1.15,sk=1.0,leg_c='a',paw_c='c',chest_c='c',belly='c',extra=(),earf=None,hsc=(1.05,.95,.95),lx=.62,cen=1):
    y=leg+bh*.72; zf,zb=L*.5,-L*.5; P=[E((0,y,zb*.62),(bw*1.0,bh*1.0,L*.34),GOV),E((0,y+.008,zf*.45),(bw*ch*.96,bh*ch,L*.36),GOV),E((0,y-.03,.0),(bw*.86,bh*.86,L*.52),GOV,belly,k=.03),E((0,y-.01,zf*.92),(bw*.68,bh*.72,.055),GOV,chest_c,k=.04)]
    nb=A([0,y+bh*.45,zf*.72]); ne=nb+A([0,neck[1],neck[0]]); P.append(C(nb-A([0,.03,.02]),ne,nr*1.15,nr,BOY)); hc=ne+A([0,head*.38,hz*.5])
    P.append(E(hc,(head*hsc[0],head*hsc[1],head*hsc[2]),BAS)); mz=hc+A([0,mzd,head*hsc[2]*.72+muz[2]*.35]); P.append(E(mz,muz,BAS,cmuz,k=.035))
    if cen: P.append(E(mz+A([0,-muz[1]*.62,-.012]),(muz[0]*.72,muz[1]*.42,muz[2]*.78),CEN,cmuz,k=.018))
    x=bw*lx; J={}
    for s,(b1,b2),z in((-1,(FL1,FL2),zf*.60),(1,(FR1,FR2),zf*.60),(-1,(BL1,BL2),zb*.66),(1,(BR1,BR2),zb*.66)):
        kn=leg*.50; P+=[C((s*x,leg*1.02,z),(s*x,kn,z-.004),lr*1.35,lr,b1,leg_c,k=.045),C((s*x,kn,z-.004),(s*x,lr*.72,z),lr*.98,lr*.92,b2,leg_c,k=.02),E((s*x,lr*.62,z+lr*.42),(lr*1.02*paw,lr*.72,lr*1.35*paw),b2,paw_c,k=.018)]; J[b1]=(s*x,leg*.98,z); J[b2]=(s*x,kn,z-.004)
    J[BOY]=tuple(nb); J[BAS]=tuple(ne+A([0,head*.02,0])); J[CEN]=tuple(mz+A([0,-muz[1]*.35,-muz[2]*.8])); tb=A([0,y+bh*.45,zb*.98]); J[KU1]=tuple(tb); J[KU2]=tuple(tb+A([0,.08,-.08]))
    if tail: tp,tr=tail; T=[tb]+[tb+A(q) for q in tp]; n=len(T); [P.append(C(T[i],T[i+1],tr[i],tr[i+1],KU1 if i<n//2 else KU2,'c' if (len(tr)>n and i==n-2) else 'a',k=.02)) for i in range(n-1)]; J[KU2]=tuple(T[n//2])
    P+=list(extra(hc,y,zf,zb,x) if callable(extra) else extra); return P,J,hc,mz,y
def kulak(P,J,hc,head,tip,x=.62,y=.62,h=.11,w=.05,cin='#f2b3a8',g=None,z=-.02,col='a',tilt=18):
    for s,b in((-1,KUL),(1,KUR)):
        o=hc+A([s*head*x,head*y,z]); J[b]=tuple(o)
        if tip=='sivri': u=o+A([s*h*.28,h,0]); P.append(dict(t='c',a=o-A([0,.012,0]),q=u,r0=w*.92,r1=w*.16,b=b,col=col,k=.022)); g.sph(1,o+A([s*h*.10,h*.36,w*.62]),(w*.50,h*.40,w*.20),(-6,s*8,-s*15),n=9,col=cin,rough=.8,part=b)
        elif tip=='sarkik': P+= [E(o+A([s*w*.55,-h*.42,.012]),(w*.52,h*.62,w*1.05),b,col,(8,0,s*tilt),k=.02)]
        elif tip=='yan': P+= [E(o+A([s*h*.55,-.012,0]),(h*.62,w*.62,w*.42),b,col,(0,0,-s*tilt),k=.02)]; g.sph(1,o+A([s*h*.60,-.016,w*.34]),(h*.44,w*.40,w*.12),(0,s*8,-s*tilt),n=9,col=cin,rough=.8,part=b)
        elif tip=='uzun': u=o+A([s*h*.22,h,-.01]); m=(o+u)/2; P+= [E(m,(w*.72,h*.60,w*.5),b,col,(-4,0,-s*13),k=.02)]; g.sph(1,m+A([0,-.004,w*.42]),(w*.44,h*.46,w*.12),(-4,0,-s*13),n=9,col=cin,rough=.8,part=b)
def goz(g,hc,head,x=.42,y=.06,r=.030,z=.82,col='#2a1a14',iris=None,hs=(1.05,.95,.95)): eyes(g,hc[1]+head*y,hc[2]+head*hs[2]*z,head*x,r,part=BAS,col=col,iris=iris)
def burun(g,mz,muz,r=.026,col='#2a1a1a',sc=(1.25,.85,.8),dy=.35): g.sph(r,mz+A([0,muz[1]*dy,muz[2]*.90]),sc,n=9,col=col,rough=.25,part=BAS)
def dil(g,mz,muz,w=.024): g.sph(1,mz+A([0,-muz[1]*.50,muz[2]*.42]),(w,.008,muz[2]*.52),(14,0,0),n=8,col='#ff7f92',rough=.4,part=CEN)
def tasma(g,J,r,col='#e0506a'): p=A(J[BOY])+A([0,.05,.03]); g.torus(r,.014,p,(32,0,0),n=20,m=6,col=col,part=BOY); g.sph(.021,p+A([0,-r*.62,r*.86]),n=8,col='#ffd27a',rough=.25,part=BOY)
n3=lambda P,f,s=0:noise3(P*f,s)
def karis(col,m,to): return col*(1-m[:,None])+A(KEY[to])*m[:,None]
# ── köpekler ──
def kopek(tur):
    g=G()
    if tur=='kangal': kw=dict(L=.44,bw=.135,bh=.145,leg=.29,lr=.05,neck=(.09,.14),nr=.10,head=.165,muz=(.088,.066,.10),mzd=-.05,cmuz='b',tail=([(0,.05,-.07),(0,.15,-.12),(0,.24,-.07),(0,.23,.01)],[.045,.046,.044,.036,.022])); ear=('sarkik',dict(x=.86,y=.52,h=.115,w=.052,col='b',tilt=22)); ey=dict()
    if tur=='golden': kw=dict(L=.42,bw=.135,bh=.14,leg=.25,lr=.048,neck=(.09,.12),nr=.10,head=.165,muz=(.082,.064,.10),mzd=-.045,cmuz='c',tail=([(0,.02,-.09),(0,.06,-.19),(0,.13,-.27),(0,.20,-.30)],[.040,.052,.055,.042,.015])); ear=('sarkik',dict(x=.92,y=.42,h=.15,w=.060,col='b',tilt=12)); ey=dict()
    if tur=='husky': kw=dict(L=.40,bw=.13,bh=.135,leg=.27,lr=.046,neck=(.08,.13),nr=.10,head=.16,muz=(.076,.060,.095),mzd=-.05,cmuz='c',tail=([(0,.07,-.06),(0,.17,-.08),(0,.24,-.01),(0,.20,.06)],[.046,.056,.058,.046,.022])); ear=('sivri',dict(x=.50,y=.70,h=.125,w=.058)); ey=dict(iris='#7cc8f0')
    if tur=='sosis': kw=dict(L=.56,bw=.105,bh=.105,leg=.125,lr=.040,neck=(.09,.11),nr=.076,head=.142,muz=(.064,.050,.115),mzd=-.032,cmuz='c',tail=([(0,.03,-.08),(0,.08,-.16),(0,.15,-.21)],[.030,.025,.020,.009])); ear=('sarkik',dict(x=.92,y=.44,h=.15,w=.055,col='b',tilt=12)); ey=dict()
    P,J,hc,mz,y=dort(**kw); hd=kw['head']; kulak(P,J,hc,hd,ear[0],g=g,**ear[1])
    if tur=='golden': P+=[E((0,y-.04,.17),(.10,.13,.07),GOV,'c',k=.04)]
    if tur=='husky': P+=[E(hc+A([q*hd*.60,-hd*.30,hd*.18]),(.062,.066,.06),BAS,'c',k=.03) for q in(-1,1)]
    P+=[E(hc+A([0,hd*.20,hd*.62]),(.040,.085,.055),BAS,'c' if tur in('golden','husky') else 'a',k=.04)]
    def boya(V,c,N):
        if tur=='husky': m=np.clip((-(V[:,1]-y)-.012+.02*n3(V,16))*40,0,1)*(V[:,2]<hc[2]-.09); c=karis(c,m,'c'); q=V-hc; br=np.hypot(np.abs(q[:,0])-.052,(q[:,1]-.075)*1.15)<.030; c=karis(c,(br&(q[:,2]>.05)).astype(float),'c')
        if tur=='sosis': c=karis(c,np.clip((-(V[:,1]-(y-.045))+.012*n3(V,14))*50,0,1)*(V[:,1]<y),'c')
        if tur=='kangal': c=karis(c,np.clip((-(V[:,1]-(y-.075))+.016*n3(V,13))*40,0,1)*(V[:,1]<y),'c'); q=V-hc; c=karis(c,np.clip((q[:,2]-.105)*30,0,1)*np.clip((.055-np.abs(q[:,1]+.02))*40,0,1)*(np.abs(q[:,0])<.10)*.9,'b')
        return c
    heykel(g,P,boya=boya,tris=2500); goz(g,hc,hd,r=.030,x=.45,y=.10,**ey); burun(g,mz,kw['muz'],r=.030); dil(g,mz,kw['muz']); tasma(g,J,kw['nr']*1.20,dict(kangal='#e0506a',golden='#3fb0c8',husky='#ff8fc4',sosis='#ffb84a')[tur])
    return bitir(g,J,.34,y+.42,len=kw['L'],leg=kw['leg'])
def kedi(tur):
    g=G(); kw=dict(L=.34,bw=.11,bh=.115,leg=.185,lr=.037,neck=(.06,.08),nr=.075,head=.155,hz=.09,muz=(.062,.044,.050),mzd=-.045,cmuz='c',hsc=(1.10,.94,.90),tail=([(0,.05,-.06),(0,.14,-.10),(0,.25,-.09),(0,.32,-.03)],[.030,.030,.029,.027,.020]),cen=1)
    if tur=='van': kw.update(tail=([(0,.05,-.06),(0,.13,-.13),(0,.24,-.15),(0,.34,-.09)],[.034,.052,.062,.054,.024]),bw=.118,nr=.09)
    if tur=='siyam': kw.update(L=.36,bw=.100,bh=.105,leg=.205,lr=.033,head=.146,muz=(.054,.042,.056),leg_c='a',paw_c='b',cmuz='b')
    P,J,hc,mz,y=dort(**kw); hd=kw['head']; kulak(P,J,hc,hd,'sivri',g=g,x=.58,y=.62,h=.115 if tur!='siyam' else .13,w=.060,col='b' if tur=='siyam' else 'a'); P+=[E(hc+A([q*hd*.52,-hd*.32,hd*.40]),(.055,.045,.05),BAS,'c' if tur!='siyam' else 'a',k=.03) for q in(-1,1)]
    if tur=='van': P+=[E((0,y-.02,.13),(.095,.11,.07),GOV,'a',k=.04)]
    def boya(V,c,N):
        if tur=='tekir': b=np.clip((np.sin(V[:,2]*44+np.abs(V[:,0])*12)-.30)*3,0,1)*np.clip((V[:,1]-y+.03)*14,0,1)*(V[:,2]<hc[2]-.10); q=V-hc; b=np.maximum(b,np.clip((np.sin(V[:,0]*62+1.57)-.2)*3,0,1)*np.clip((q[:,1]-.055)*14,0,1)*np.clip((q[:,2]+.03)*12,0,1)); tl=(V[:,2]<-.20)&(V[:,1]>y+.05); b=np.where(tl,np.clip((np.sin(V[:,1]*70)-.0)*3,0,1),b); return karis(c,b,'b')
        if tur=='van': q=V-hc; m=np.clip((q[:,1]-.050+.02*n3(V,18))*40,0,1)*np.clip((np.abs(q[:,0])-.022)*60,0,1); m=np.maximum(m,((V[:,2]<-.22)&(V[:,1]>y+.03)).astype(float)); return karis(c*0+A(KEY['a']),m,'b')
        q=V-hc; m=np.clip((q[:,2]-.055)*22,0,1)*np.clip((.085-np.hypot(q[:,0],q[:,1]+.02))*26,0,1); m=np.maximum(m,np.clip((.105-V[:,1]+.01*n3(V,20))*26,0,1)); m=np.maximum(m,((V[:,2]<-.21)&(V[:,1]>y+.02)).astype(float)); return karis(c,m,'b')
    heykel(g,P,boya=boya,tris=2300); z=.80
    if tur=='van':
        eyes(g,hc[1]+hd*.06,hc[2]+hd*.9*z,hd*.46,.032,part=BAS,iris='#6cc6f2'); # sağ göz kehribar
        s=1; r=.032*1.22; g.sph(r*.82,(hd*.46*1.01,hc[1]+hd*.06-.1*r,hc[2]+hd*.9*z+r*.235),(.86,1.0,.5),(0,24,0),n=12,col='#f0b13c',rough=.12,part=BAS); g.sph(r*.49,(hd*.46*1.01,hc[1]+hd*.06-.02*r,hc[2]+hd*.9*z+r*.44),(.86,1.1,.5),(0,24,0),n=10,col='#17100f',rough=.12,part=BAS); g.sph(r*.27,(hd*.46+r*.22,hc[1]+hd*.06+r*.42,hc[2]+hd*.9*z+r*.64),n=6,col='#ffffff',em=.9,part=BAS)
    else: eyes(g,hc[1]+hd*.06,hc[2]+hd*.9*z,hd*.46,.032,part=BAS,iris={'tekir':'#8fce5a','siyam':'#6fb8f0'}[tur])
    g.sph(.014,mz+A([0,kw['muz'][1]*.42,kw['muz'][2]*.90]),(1.25,.8,.8),n=7,col='#e8788a' if tur!='siyam' else '#4a3030',part=BAS); g.sph(1,mz+A([0,-kw['muz'][1]*.5,.02]),(.016,.006,.024),(14,0,0),n=7,col='#ff8fa0',part=CEN)
    for q in(-1,1): [g.tube([mz+A([q*.045,.006+.010*j,.034]),mz+A([q*.135,.012+.026*j,.015])],.0022,n=3,col='#ffffff',part=BAS) for j in(-1,0,1)]
    tasma(g,J,kw['nr']*1.16,{'tekir':'#6fb8e8','van':'#ff8fc4','siyam':'#ffd27a'}[tur]); return bitir(g,J,.27,y+.36,len=kw['L'],leg=kw['leg'])
# ── çiftlik ──
def boynuz(g,hc,pts,r,col='#e8d8b8',rad=None):
    for s in(-1,1): g.tube([hc+A([s*x,yy,z]) for x,yy,z in pts],r,n=7,rad=rad or [1.1,1,.75,.25],smooth=3,col=col,rough=.5,part=BAS)
def inek():
    g=G(); kw=dict(L=.78,bw=.25,bh=.25,leg=.40,lr=.072,neck=(.13,.12),nr=.15,head=.205,hz=.16,muz=(.135,.098,.11),mzd=-.085,cmuz='c',hsc=(.94,.98,1.02),ch=1.02,paw_c='#4a3a38',paw=1.05,k=.08,chest_c='a',belly='a',tail=([(0,-.02,-.05),(0,-.16,-.09),(0,-.32,-.08),(0,-.42,-.07)],[.026,.022,.020,.046,.040]),lx=.60); P,J,hc,mz,y=dort(**kw); kulak(P,J,hc,.205,'yan',g=g,x=.86,y=.42,h=.13,w=.062,z=-.03,tilt=6)
    P+=[E((0,y-.20,-.16),(.11,.09,.13),GOV,'c',k=.05)]; [g.sph(.018,(q*.05,y-.295,-.16+w),(1,1.5,1),n=6,col='#f29aa0',part=GOV) for q in(-1,1) for w in(-.05,.05)]
    def boya(V,c,N):
        q=n3(V*A([1.1,1,1]),3.4,5)+.35*n3(V,8,3); m=np.clip((q-.05)*12,0,1)*(V[:,2]<hc[2]+.02); f=V-hc; m=np.where(V[:,2]>hc[2]-.16,np.clip((np.abs(f[:,0]+.03)-.075)*30,0,1)*(f[:,2]<.17),m); m=np.where(V[:,1]<.30,0,m); return karis(c,m,'b')
    heykel(g,P,k=.08,boya=boya,tris=2600,res=84,ws=.06); goz(g,hc,.205,x=.56,y=.10,r=.036,z=.72); [g.sph(.018,mz+A([q*.055,.035,.098]),(1,.8,.5),n=7,col='#b8606e',part=BAS) for q in(-1,1)]; boynuz(g,hc,[(.11,.15,-.02),(.18,.19,-.01),(.215,.26,.02),(.20,.32,.04)],.026)
    g.torus(.168,.018,A(J[BOY])+A([0,.03,.05]),(38,0,0),n=22,m=6,col='#e0506a',part=BOY); g.lathe([(0,.0),(.052,.0),(.040,.07),(.018,.085),(0,.085)],A(J[BOY])+A([0,-.185,.16]),n=12,col='#ffc94a',rough=.28,part=BOY); return bitir(g,J,.62,y+.62,.3,len=.78,leg=.40,sirt=[0,round(y+.25,3),-.02])
def koyun():
    g=G(); kw=dict(L=.50,bw=.20,bh=.20,leg=.24,lr=.045,neck=(.10,.08),nr=.10,head=.135,hz=.13,muz=(.072,.062,.085),mzd=-.045,cmuz='b',hsc=(.92,1.0,1.02),leg_c='b',paw_c='#3a2e30',chest_c='a',belly='a',tail=([(0,-.02,-.05),(0,-.09,-.07)],[.045,.050,.035]),lx=.56,k=.07); P,J,hc,mz,y=dort(**kw); P[5]['col']='b'; P[4]['col']='a'; kulak(P,J,hc,.135,'yan',g=g,x=.80,y=.30,h=.10,w=.045,col='b',tilt=-14)
    P+=[E(hc+A([0,.105,-.03]),(.095,.065,.09),BAS,'a',k=.03)]
    pts,_=ico(2); yk=lambda p:(np.cos(p[:,0]*34)*np.cos(p[:,1]*34+1)*np.cos(p[:,2]*34)); 
    def disp(p): f=p-hc; w=np.clip((y-.18-p[:,1])*-14,0,1)*np.where(p[:,2]>hc[2]-.07,np.clip((f[:,1]-.075)*20,0,1),1); return -w*(.012+.016*yk(p))
    heykel(g,P,k=.07,disp=disp,tris=3000,res=92,lay=FAB,rough=1,ws=.045,us=3); goz(g,hc,.135,x=.52,y=.05,r=.027,z=.74); [g.sph(.010,mz+A([q*.025,.024,.080]),n=6,col='#4a3434',part=BAS) for q in(-1,1)]; return bitir(g,J,.42,y+.42,.2,len=.50,leg=.24)
def keci():
    g=G(); kw=dict(L=.46,bw=.145,bh=.155,leg=.31,lr=.042,neck=(.12,.16),nr=.082,head=.135,hz=.13,muz=(.066,.058,.095),mzd=-.045,cmuz='c',hsc=(.90,.98,1.05),paw_c='#4a3a38',tail=([(0,.05,-.05),(0,.11,-.06)],[.034,.030,.014]),lx=.60,k=.06); P,J,hc,mz,y=dort(**kw); kulak(P,J,hc,.135,'yan',g=g,x=.80,y=.35,h=.125,w=.045,tilt=22); P+=[C(mz+A([0,-.055,-.01]),mz+A([0,-.155,-.02]),.026,.008,CEN,'b',k=.02)]
    def boya(V,c,N): f=V-hc; m=np.clip((np.abs(V[:,0])*-1+.035)*40,0,1)*(V[:,1]>y+.06)*(V[:,2]<.2); m=np.maximum(m,np.clip((.13-V[:,1])*30,0,1)); m=np.maximum(m,np.clip((np.abs(f[:,0])-.045)*40,0,1)*(np.abs(f[:,0])<.085)*(f[:,2]>.02)*(f[:,1]<.10)*(V[:,2]>hc[2]-.05)*.85); return karis(c,m,'b')
    heykel(g,P,k=.06,boya=boya,tris=2400,ws=.04); goz(g,hc,.135,x=.56,y=.12,r=.026,z=.70,col='#2a1a14',iris='#e8b84a'); [g.sph(.010,mz+A([q*.024,.022,.090]),n=6,col='#4a3434',part=BAS) for q in(-1,1)]; boynuz(g,hc,[(.045,.11,-.01),(.065,.20,-.05),(.085,.25,-.13),(.10,.23,-.20)],.024,'#c8b48c'); g.torus(.092,.012,A(J[BOY])+A([0,.05,.03]),(28,0,0),n=18,m=6,col='#6fb8e8',part=BOY); g.lathe([(0,.0),(.032,.0),(.024,.045),(.010,.055),(0,.055)],A(J[BOY])+A([0,-.045,.12]),n=10,col='#ffc94a',rough=.28,part=BOY); return bitir(g,J,.38,y+.55,.2,len=.46,leg=.31)
def at_(tur):
    g=G(); es=tur=='esek'; kw=dict(L=.86 if not es else .70,bw=.215 if not es else .19,bh=.23 if not es else .20,leg=.56 if not es else .42,lr=.066 if not es else .056,neck=(.22,.30) if not es else (.20,.22),nr=.115 if not es else .10,head=.17 if not es else .175,hz=.17,muz=(.090,.082,.15) if not es else (.092,.080,.13),mzd=-.085,cmuz='c',hsc=(.86,1.0,1.10),paw_c='#4a3a34',chest_c='a',belly='c' if es else 'a',k=.08,paw=1.06,lx=.58,tail=([(0,.01,-.07),(0,-.10,-.14),(0,-.30,-.15),(0,-.46,-.11)],[.05,.062,.070,.062,.018]) if not es else ([(0,-.02,-.05),(0,-.15,-.08),(0,-.28,-.07),(0,-.36,-.06)],[.024,.020,.018,.044,.030])); P,J,hc,mz,y=dort(**kw)
    if not es: [o.update(col='b') for o in P if o['b'] in(KU1,KU2)]
    kulak(P,J,hc,kw['head'],'uzun',g=g,x=.40 if not es else .46,y=.80,h=.13 if not es else .25,w=.050 if not es else .062); nb=A(J[BOY]); ne=A(J[BAS])
    # yele
    for i in range(6 if not es else 5): t=i/(5 if not es else 4); q=nb*(1-t)+(ne+A([0,.17,.03]))*t+A([0,.05,-.10+.02*t]); P.append(E(q,(.040,.075,.062) if not es else (.026,.045,.045),BOY if t<.8 else BAS,'b',(-30,0,0),k=.025))
    P.append(E(hc+A([0,.155,.05]),(.045,.040,.085) if not es else (.03,.035,.05),BAS,'b',(24,0,0),k=.025))
    def boya(V,c,N):
        f=V-hc; m=np.clip((.20-V[:,1]+.02*n3(V,11))*26,0,1); c=karis(c,m,'c')
        if es: c=karis(c,np.clip((.030-np.abs(V[:,0]))*60,0,1)*(V[:,1]>y+.1)*(V[:,2]<nb[2]),'b'); c=karis(c,np.clip((.030-np.abs(V[:,2]-.16))*60,0,1)*(V[:,1]>y-.05)*(V[:,2]<nb[2]+.1),'b')
        else: c=karis(c,np.clip((.030-np.abs(f[:,0]))*60,0,1)*np.clip((f[:,2]-.02)*20,0,1)*(f[:,1]<.13)*(f[:,1]>-.10),'c')
        return c
    heykel(g,P,k=.08,boya=boya,tris=2900,res=92,ws=.055); goz(g,hc,kw['head'],x=.60,y=.12,r=.036,z=.62); [g.sph(.016,mz+A([q*.040,.020,.128 if not es else .11]),(1,.8,.6),n=6,col='#5a4040',part=BAS) for q in(-1,1)]
    # eyer
    sy=y+kw['bh']*.98; s=1 if not es else .86; g.sph(1,(0,sy-.030,-.03),(.205*s,.055,.24*s),n=16,col='#c84a62',lay=FAB,rough=.9,part=GOV); [g.sph(1,(q*kw['bw']*1.02,sy-.13,-.03),(.030,.13*s,.19*s),n=12,col='#c84a62',lay=FAB,rough=.9,part=GOV) for q in(-1,1)]; g.sph(1,(0,sy+.020,-.05),(.115*s,.035,.17*s),n=14,col='#8a5232',lay=WOOD,rough=.6,part=GOV); g.sph(1,(0,sy+.060,-.19*s),(.10*s,.05,.03),n=10,col='#8a5232',rough=.6,part=GOV); g.sph(1,(0,sy+.055,.09*s),(.035,.05,.03),n=8,col='#e8b45a',rough=.4,part=GOV)
    a=mz+A([0,.0,.02]); g.torus(.098,.010,a,(78,0,0),n=16,m=5,col='#8a5232',part=BAS); return bitir(g,J,.55,y+kw['neck'][1]+.45,.3,len=kw['L'],leg=kw['leg'],sirt=[0,round(sy+.05,3),-.05])
# ── kanatlılar ──
def kanatli(tur):
    g=G(); J={}; hr=tur=='horoz'; od=tur=='ordek'; cv=tur=='civciv'
    if od: by,br,bl,nk,hd,ly=.175,.115,.165,.17,.088,.075
    elif cv: by,br,bl,nk,hd,ly=.098,.066,.070,.052,.062,.045
    else: by,br,bl,nk,hd,ly=.215 if not hr else .245,.125 if not hr else .13,.150,.115 if not hr else .15,.078,.12 if not hr else .15
    P=[E((0,by,-.01),(br,br*.98,bl),GOV),E((0,by-.012,bl*.42),(br*.84,br*.86,br*.72),GOV,'c' if od or not hr else 'c',k=.05)]; nb=A([0,by+br*.42,bl*.50]); hc=nb+A([0,nk,.045]); P+=[C(nb-A([0,.02,.01]),hc,br*.60 if not od else .052,hd*.70 if not od else .046,BOY,'a' if not hr else 'c'),E(hc,(hd*.96,hd,hd*1.0),BAS,'a' if not hr else 'c')]; J[BOY]=tuple(nb); J[BAS]=tuple(hc-A([0,hd*.6,.01]))
    if cv: pass
    elif od: P+=[E((0,by+.045,-bl*.95),(.055,.042,.075),KU1,'a',(-32,0,0))]
    else:
        n=5 if not hr else 6
        for i in range(n): a=math.radians(28+ (20 if not hr else 17)*i); q=A([0,by+.055,-bl*.62]); u=q+A([0,math.sin(a)*(.15 if not hr else .24),-math.cos(a)*(.15 if not hr else .24)]); P.append(C(q,u if not hr else u+A([0,-.03,-.03]),.036,.026 if not hr else .020,KU1 if i<3 else KU2,'b' if hr or i%2 else 'a',k=.014))
    J[KU1]=(0,by+.04,-bl*.6); J[KU2]=(0,by+.09,-bl*.62)
    for s,b in((-1,KUL),(1,KUR)):
        J[b]=(s*br*.80,by+.045,.03); w=.98 if not cv else .72; P.append(E((s*br*.97,by+.004,-.022),(.026*w if not od else .024,br*.56,bl*.62),b,'b' if not cv else 'a',(14,0,s*8),k=.010))
    def boya(V,c,N):
        if cv: return c
        m=np.zeros(len(V)); 
        if tur=='tavuk': q=np.sin(V[:,2]*88+np.abs(V[:,0])*10)*np.sin(V[:,1]*88); m=np.clip((q-.35)*4,0,1)*np.clip((nb[1]+.02-V[:,1])*30,0,1)*(V[:,2]<.05)*(np.abs(V[:,0])<br*.98)*.55
        return karis(c,m,'b')
    heykel(g,P,k=.035 if not cv else .03,boya=boya,tris=1500 if not cv else 900,res=72,ws=.022)
    r=dict(tavuk=.0165,horoz=.017,ordek=.018,civciv=.0165)[tur]; eyes(g,hc[1]+hd*.14,hc[2]+hd*.70,hd*.60,r,part=BAS); o='#ffab2e' if not od else '#ff9a3a'
    if od: g.sph(1,hc+A([0,-hd*.22,hd*1.05]),(.042,.014,.050),n=10,col=o,rough=.4,part=BAS); g.sph(1,hc+A([0,-hd*.40,hd*.95]),(.034,.010,.040),n=8,col='#e07a28',part=CEN); J[CEN]=tuple(hc+A([0,-hd*.35,hd*.6]))
    else:
        q=1 if not cv else .72; g.lathe([(.022*q,0),(.014*q,.03*q),(0,.056*q)],hc+A([0,-hd*.06,hd*.84]),(96,0,0),n=8,col=o,rough=.4,part=BAS); g.lathe([(.016*q,0),(0,.036*q)],hc+A([0,-hd*.24,hd*.80]),(108,0,0),n=7,col='#e88a20',part=CEN); J[CEN]=tuple(hc+A([0,-hd*.2,hd*.7]))
    if tur in('tavuk','horoz'):
        k=1 if tur=='tavuk' else 1.55; [g.sph(1,hc+A([0,hd*.92+dy*k,dz*k]),(.013*k,ry*k,.022*k),n=8,col='#e8323c',rough=.5,part=BAS) for dz,dy,ry in((.032,.004,.024),(.004,.014,.032),(-.028,.006,.026))]; [g.sph(1,hc+A([q*.018,-hd*.62-.012*(k-1),hd*.72]),(.013*k,.024*k,.012),n=8,col='#e8323c',rough=.5,part=CEN) for q in(-1,1)]
    for s,(b1,b2) in((-1,(FL1,FL2)),(1,(FR1,FR2))):
        x=s*br*.46; J[b1]=(x,ly+.03,-.005); J[b2]=(x,ly*.45,-.005); lr=.0125 if not cv else .008; g.tube([(x,ly+.05,-.005),(x,ly*.45,-.005)],lr,n=6,col=o,part=b1); g.tube([(x,ly*.45,-.005),(x,.008,.0)],lr,n=6,col=o,part=b2)
        if od: g.sph(1,(x,.010,.030),(.036,.009,.046),n=9,col=o,part=b2)
        else: [g.tube([(x,.010,.0),(x+dx*(1 if not cv else .6),.007,dz*(1 if not cv else .6))],lr*.85,n=5,col=o,part=b2) for dx,dz in((-.030,.045),(0,.056),(.030,.045),(0,-.032))]
    return bitir(g,J,.22 if not cv else .1,hc[1]+hd*1.4,.12,len=bl*2,leg=ly)
def ari():
    g=G(); P=[E((0,0,0),(.050,.050,.066),GOV,'#ffc93a')]
    g.sph(1,(0,0,0),(.050,.048,.066),n=12,col='#ffc93a',part=GOV); [g.torus(.047-.004*abs(i),.008,(0,0,-.022+.024*i),(90,0,0),n=14,m=5,col='#3a2a24',part=GOV) for i in(0,1)]; eyes(g,.012,.052,.022,.011,part=GOV)
    for s,b in((-1,KUL),(1,KUR)): g.sph(1,(s*.045,.052,-.005),(.045,.006,.026),(0,s*18,s*18),n=8,col='#e8f6ff',em=.2,rough=.3,part=b)
    return bitir(g,{KUL:(-.012,.045,0),KUR:(.012,.045,0)},.05,.1,.05,len=.1,leg=0)
ALL={**{'kop_'+t:(lambda t=t:kopek(t)) for t in('kangal','golden','husky','sosis')},**{'ked_'+t:(lambda t=t:kedi(t)) for t in('tekir','van','siyam')},'inek':inek,'koyun':koyun,'keci':keci,'at':lambda:at_('at'),'esek':lambda:at_('esek'),**{t:(lambda t=t:kanatli(t)) for t in('tavuk','horoz','civciv','ordek')},'ari':ari}
if __name__=='__main__':
    import pickle,os,re,time,traceback
    f='out/hay.pkl'; I=pickle.load(open(f,'rb')) if os.path.exists(f) else {}
    for n,fn in ALL.items():
        if sys.argv[1:] and not any(re.fullmatch(p,n) for p in sys.argv[1:]): continue
        t=time.time()
        try: I[n]=fn(); print(n,round(time.time()-t,1),len(I[n]['geo']['s'][6]),flush=True)
        except Exception: print('HATA',n); traceback.print_exc(limit=4)
    I={n:I[n] for n in ALL if n in I}; pickle.dump(I,open(f,'wb')); pack2(I,'out/hayvan.bin')
