# Ada hayvanları: SDF heykel → yürüyen küpler → sadeleştirme. İki kemikli yumuşak deri; renk palet ağırlığıdır (a,b,c çalışma anında boyanır).
# Kullanım: python ciftlik_hayvan.py <çalışma> [ad…]   →   <çalışma>/hay/<ad>.npz + kemik.json;   sonra node ciftlik_paket.mjs <çalışma> <çıktı> <node_modules>
import sys, os, json, numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *; from isin import Sahne
from skimage.measure import marching_cubes
import bpy
GOV,BOY,BAS,KU1,KU2,FL1,FL2,FR1,FR2,BL1,BL2,BR1,BR2,KUL,KUR,CEN,GOZ=range(17); NB=17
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
def heykel(g,P,k=.05,tris=2400,boya=None,disp=None,ws=.035,res=96,yumus=.012):
    lo=np.min([(o['c']-o['r'].max()) if o['t']=='e' else np.minimum(o['a'],o['q'])-max(o['r0'],o['r1']) for o in P],0)-.06; hi=np.max([(o['c']+o['r'].max()) if o['t']=='e' else np.maximum(o['a'],o['q'])+max(o['r0'],o['r1']) for o in P],0)+.06
    st=(hi-lo).max()/res; n=np.ceil((hi-lo)/st).astype(int)+1; gr=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*st for i in range(3)],indexing='ij'),-1).reshape(-1,3); D=alan(P,gr,k,disp).reshape(n)
    V,F,_,_=marching_cubes(D,0,spacing=(st,)*3); V=V+lo
    me=bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in V],[],[tuple(int(q) for q in f) for f in F]); ob=bpy.data.objects.new('m',me); bpy.context.scene.collection.objects.link(ob); md=ob.modifiers.new('d','DECIMATE'); md.ratio=min(1,tris/len(F))
    dg=bpy.context.evaluated_depsgraph_get(); m2=ob.evaluated_get(dg).to_mesh(); m2.calc_loop_triangles(); V=A([v.co[:] for v in m2.vertices]); F=A([t.vertices[:] for t in m2.loop_triangles]); ob.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    e=.004; Nn=nrm(np.stack([alan(P,V+A(v)*e,k,disp)-alan(P,V-A(v)*e,k,disp) for v in((1,0,0),(0,1,0),(0,0,1))],1))
    DD=np.stack([dist(o,V) for o in P],1); mn=DD.min(1,keepdims=True)
    wc=np.exp(-(DD-mn)/yumus); wc/=wc.sum(1,keepdims=True); pal=A([o['col'] in KEY for o in P]); cc=A([KEY.get(o['col'],None) or hx(o['col']) for o in P],float); dom=DD.argmin(1); ispal=pal[dom]
    wp=wc*np.where(ispal[:,None],pal[None,:],~pal[None,:]); wp/=wp.sum(1,keepdims=True); col=wp@cc
    if boya is not None: col=np.where(ispal[:,None],boya(V,col,Nn),col)
    B=np.full((len(V),NB),9.)
    for i,o in enumerate(P): B[:,o['b']]=np.minimum(B[:,o['b']],DD[:,i])
    w=np.exp(-(B-B.min(1,keepdims=True))/ws); ix=np.argsort(-w,1)[:,:2]; w1=w[np.arange(len(V)),ix[:,0]]; w2=w[np.arange(len(V)),ix[:,1]]; w2=w2/(w1+w2); w2[w2<.02]=0
    g.raw(V,Nn,V[:,[2,1]],F,col,NEUT); b=g.b[-1]; b['P']=ix[:,0]; b['X']=(ix[:,1],w2,ispal.astype(int))
def bitir(ad,g,J,h,L,leg,**m):
    o=0; al={k:[] for k in 'VNCFBWP'}
    for b in g.b:
        n=len(b['V']); x=b.get('X') or (np.zeros(n,int),np.zeros(n),np.zeros(n,int)); al['V'].append(b['V']); al['N'].append(b['N']); al['C'].append(b['C']); al['F'].append(b['F']+o); al['B'].append(np.stack([np.broadcast_to(b['P'],(n,)),x[0]],1)); al['W'].append(x[1]); al['P'].append(np.stack([x[2],b['M'][:,2]],1)); o+=n
    a={k:np.concatenate(v) for k,v in al.items()}; T=a['V'][a['F']]; r=3.; yr=A([[[-r,-.005,-r],[-r,-.005,r],[r,-.005,r]],[[-r,-.005,-r],[r,-.005,r],[r,-.005,-r]]]); S=Sahne(np.concatenate([T,yr]),np.ones(len(T)+2),.12); ao=S.pisir(a['V'],a['N'],[(0,1,0)],64,.30,1,.02,.006)[:,0]; a['C']=np.c_[a['C'],np.clip(.30+.75*ao,0,1)]
    os.makedirs(OUT,exist_ok=True); np.savez(f'{OUT}/{ad}.npz',**{k:np.ascontiguousarray(v) for k,v in a.items()}); K={}; f=f'{OUT}/kemik.json'
    if os.path.exists(f): K=json.load(open(f))
    K[ad]=dict(k={str(i):[round(float(v),4) for v in p] for i,p in J.items()},h=round(float(h),3),L=L,leg=leg,**m); json.dump(K,open(f,'w')); return len(a['F'])
def goz(g,hc,J,x,y,z,r,iris=None,yaw=24,col='#1c1214',beyaz=False):
    """hc'ye göre göz yeri; kırpma için kendi kemiğinde. iris: palet dışı renk"""
    J[GOZ]=(0,hc[1]+y,hc[2]+z)
    for s in(-1,1):
        c=hc+A([s*x,y,z]); d=A([sin(math.radians(s*yaw)),0,cos(math.radians(yaw))]); t=A([d[2],0,-d[0]])
        g.sph(r,c,(.90,1.08,.55),(0,s*yaw,0),n=11,col=col,part=GOZ)
        if iris: g.sph(r*.80,c+d*r*.20,(.90,1.04,.5),(0,s*yaw,0),n=10,col=iris,part=GOZ); g.sph(r*.50,c+d*r*.40,(.88,1.1,.42),(0,s*yaw,0),n=8,col='#140d0e',part=GOZ)
        q=.44 if not iris else .56; g.sph(r*.27,c+d*r*q+t*r*.24+A([0,r*.40,0]),n=7,col='#ffffff',em=.55,part=GOZ); g.sph(r*.13,c+d*r*q-t*r*.30-A([0,r*.38,0]),n=5,col='#ffffff',em=.4,part=GOZ)
n3=lambda P,f,s=0:noise3(P*f,s)
def karis(col,m,to): m=np.clip(m,0,1); return col*(1-m[:,None])+A(KEY[to])*m[:,None]
SM=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def bacak(P,J,yer,leg,r,kol='a',pati='c',pr=1.15,dirsek=.5,arka=True,ust=1.45,tirnak=None):
    """yer: [(x,z) ön, (x,z) arka]"""
    for (x,z),kem,on in((yer[0],((FL1,FL2),(FR1,FR2)),1),(yer[1],((BL1,BL2),(BR1,BR2)),0)):
        for s,(b1,b2) in zip((-1,1),kem):
            kz=z+(.010 if on else -.030)*leg/.25; kn=leg*dirsek; P+=[C((s*x,leg*1.0,z),(s*x,kn,kz),r*ust*(1 if on else 1.25),r*1.02,b1,kol,k=r),C((s*x,kn,kz),(s*x,r*.85,z),r,r*.88,b2,kol,k=r*.4)]
            if tirnak: P+=[C((s*x,r*.9,z+r*.1),(s*x,r*.35,z+r*.16),r*1.02,r*1.16,b2,tirnak,k=r*.12)]
            else: P+=[E((s*x,r*.62,z+r*.55),(r*1.05*pr,r*.72,r*1.40*pr),b2,pati,k=r*.4)]
            J[b1]=(s*x,leg*.98,z); J[b2]=(s*x,kn,kz)
def kuyruk(P,J,tb,noktalar,rr,col='a',uc=None,k=.02):
    T=[A(tb,float)]+[A(tb,float)+A(q) for q in noktalar]; n=len(T); J[KU1]=tuple(tb); J[KU2]=tuple(T[n//2])
    for i in range(n-1): P.append(C(T[i],T[i+1],rr[i],rr[i+1],KU1 if i<n//2 else KU2,uc if uc and i>=n-2 else col,k=k))
def tasma(g,J,r,col,y=.04,z=.03,eg=32,madal='#ffd27a'):
    p=A(J[BOY])+A([0,y,z]); g.torus(r,.013,p,(eg,0,0),n=20,m=5,col=col,part=BOY); q=p+A([0,-r*sin(math.radians(eg))-.022,r*cos(math.radians(eg))+.006]); g.sph(.022,q,(1,1,.35),n=10,col=madal,part=BOY)

# ───────── köpek (golden) ─────────
def kopek(ad='kopek'):
    g=G(); J={}; leg=.25; y=.335; P=[]
    # gövde: derin göğüs, hafif çekik karın, tüylü ense
    P+=[E((0,y+.005,.115),(.128,.150,.150),GOV),E((0,y+.012,-.04),(.112,.122,.19),GOV),E((0,y+.012,-.175),(.122,.128,.120),GOV),E((0,y-.055,.135),(.096,.118,.095),GOV,'c',k=.05),E((0,y-.020,.215),(.080,.110,.060),GOV,'c',k=.04)]
    nb=A([0,y+.085,.165]); ne=A([0,y+.215,.235]); P+=[C(nb-A([0,.03,.03]),ne,.112,.094,BOY),E(nb+A([0,.0,.070]),(.078,.105,.055),BOY,'c',k=.04)]; J[BOY]=tuple(nb-A([0,.02,.02])); J[BAS]=tuple(ne)
    hc=ne+A([0,.085,.045]); P+=[E(hc,(.142,.128,.132),BAS,k=.045),E(hc+A([0,.045,-.012]),(.112,.095,.10),BAS,k=.04)]
    mz=hc+A([0,-.040,.150]); P+=[E(mz+A([0,.006,-.03]),(.070,.056,.080),BAS,'c',k=.035),E(mz+A([0,.018,.030]),(.048,.036,.054),BAS,'c',k=.025)]
    for s in(-1,1): P+=[E(mz+A([s*.030,-.014,.030]),(.038,.037,.050),BAS,'c',k=.018),E(hc+A([s*.075,-.045,.055]),(.056,.052,.060),BAS,'a',k=.03),E(hc+A([s*.052,.066,.088]),(.030,.018,.024),BAS,'a',k=.022)]
    P+=[E(mz+A([0,-.050,-.012]),(.044,.020,.062),CEN,'c',k=.012)]; J[CEN]=tuple(mz+A([0,-.030,-.075]))
    for s,b in((-1,KUL),(1,KUR)):
        o=hc+A([s*.118,.062,-.008]); J[b]=tuple(o); P+=[E(o+A([s*.016,-.038,-.004]),(.024,.066,.058),b,'b',(4,s*8,s*16),k=.012),E(o+A([s*.030,-.106,.012]),(.021,.066,.050),b,'b',(12,s*10,s*8),k=.022)]
    bacak(P,J,[(.072,.135),(.078,-.185)],leg,.040,pr=1.12)
    P+=[E((s*.088,y-.03,-.18),(.056,.095,.085),GOV,'a',k=.04) for s in(-1,1)]
    kuyruk(P,J,(0,y+.075,-.27),[(0,.035,-.080),(0,.085,-.155),(0,.150,-.205),(0,.215,-.215)],[.034,.046,.054,.046,.014],uc='c')
    P+=[E((0,y+.085,-.41),(.022,.060,.070),KU2,'c',(38,0,0),k=.03)]
    def disp(p):
        q=p*A([34,20,16]); w=SM(.10,.20,p[:,1])*np.where(p[:,2]>hc[2]+.03,.12,1); return .0042*w*(noise3(q,3)+.5*noise3(q*2.1,5))
    def boya(V,c,N):
        q=V-hc; c=karis(c,SM(.02,.09,-(V[:,1]-(y-.055)))*(V[:,2]<.30)*.8,'c'); sirt=SM(y+.06,y+.13,V[:,1]+.012*n3(V,14))*(V[:,2]<hc[2]-.11)*(V[:,2]>-.27); c=karis(c,sirt*.45,'b'); c=karis(c,SM(.045,.10,np.abs(q[:,0]))*SM(.02,.07,q[:,1])*(q[:,2]<.07)*(V[:,2]>hc[2]-.14)*.25,'b')
        return karis(c,SM(.030,.0,np.abs(q[:,0]))*SM(.03,.09,q[:,2])*SM(-.02,.03,q[:,1])*SM(.13,.07,q[:,1])*.75,'c')
    heykel(g,P,k=.05,boya=boya,disp=disp,tris=4600,res=120,ws=.030)
    goz(g,hc,J,.060,.018,.114,.0235,yaw=20,iris='#6a3d20'); g.sph(.0265,mz+A([0,.028,.078]),(1.22,.86,.80),n=14,col='#241618',part=BAS); g.sph(.007,mz+A([.008,.040,.095]),(1.5,.7,.6),n=6,col='#ffffff',em=.12,part=BAS)
    g.sph(1,mz+A([0,-.036,.030]),(.026,.007,.054),(10,0,0),n=12,col='#f2798a',part=CEN); g.tube([mz+A([0,.004,.080]),mz+A([0,-.018,.078])],.0032,n=4,col='#4a2a28',part=BAS)
    for s in(-1,1): g.tube([mz+A([0,-.018,.078]),mz+A([s*.026,-.036,.058]),mz+A([s*.058,-.020,.012])],.0030,n=4,smooth=3,col='#4a2a28',part=BAS)
    tasma(g,J,.112,'#3f8fb8',y=.055,z=.028); return bitir(ad,g,J,.72,.42,leg,bas=[0,round(hc[1]+.10,3),round(hc[2],3)])
# ───────── kedi ─────────
def kedi(ad='kedi'):
    g=G(); J={}; leg=.185; y=.262; P=[]
    P+=[E((0,y+.002,.085),(.088,.104,.110),GOV),E((0,y+.006,-.045),(.086,.096,.150),GOV),E((0,y+.004,-.140),(.095,.102,.095),GOV),E((0,y-.045,.110),(.066,.082,.070),GOV,'c',k=.04),E((0,y-.010,.150),(.058,.080,.050),GOV,'c',k=.03)]
    nb=A([0,y+.055,.115]); ne=A([0,y+.145,.165]); P+=[C(nb-A([0,.02,.02]),ne,.078,.066,BOY),E(nb+A([0,.005,.045]),(.054,.074,.040),BOY,'c',k=.03)]; J[BOY]=tuple(nb-A([0,.02,.02])); J[BAS]=tuple(ne)
    hc=ne+A([0,.068,.030]); P+=[E(hc,(.128,.106,.108),BAS,k=.03),E(hc+A([0,.022,-.01]),(.106,.090,.09),BAS,k=.03)]
    for s in(-1,1): P+=[E(hc+A([s*.062,-.030,.034]),(.054,.046,.054),BAS,'a',k=.025),E(hc+A([s*.022,-.034,.096]),(.026,.021,.024),BAS,'c',k=.014)]
    P+=[E(hc+A([0,-.012,.090]),(.024,.026,.026),BAS,'c',k=.02),E(hc+A([0,-.055,.078]),(.030,.016,.028),CEN,'c',k=.012)]; mz=hc+A([0,-.026,.105]); J[CEN]=tuple(hc+A([0,-.045,.045]))
    for s,b in((-1,KUL),(1,KUR)):
        o=hc+A([s*.074,.070,-.006]); J[b]=tuple(o); u=o+A([s*.028,.094,-.004]); P+=[dict(t='c',a=o-A([0,.010,0]),q=u,r0=.048,r1=.010,b=b,col='a',k=.018)]; g.sph(1,o+A([s*.012,.036,.036]),(.026,.042,.010),(-8,s*10,-s*15),n=9,col='#f2a9a4',part=b)
    bacak(P,J,[(.050,.105),(.058,-.145)],leg,.029,pr=1.12); P+=[E((s*.066,y-.03,-.135),(.044,.078,.070),GOV,'a',k=.03) for s in(-1,1)]
    kuyruk(P,J,(0,y+.055,-.215),[(0,.040,-.075),(0,.115,-.125),(0,.215,-.130),(0,.290,-.085)],[.024,.026,.027,.027,.018],uc='c')
    def disp(p): q=p*A([44,26,22]); return .0026*SM(.08,.16,p[:,1])*np.where(p[:,2]>hc[2]+.05,.1,1)*(noise3(q,3)+.5*noise3(q*2.1,5))
    def boya(V,c,N):
        q=V-hc; b=np.clip((np.sin(V[:,2]*50+np.abs(V[:,0])*14+1.6*n3(V,9))-.10)*2.4,0,1)*SM(y-.02,y+.04,V[:,1])*(V[:,2]<hc[2]-.09); kf=np.clip((np.sin(V[:,0]*74+1.57)-.15)*2.6,0,1)*SM(.045,.075,q[:,1])*SM(-.05,.0,q[:,2]); ya=np.clip((np.sin(q[:,1]*95+.8)-.3)*2.6,0,1)*SM(.075,.105,np.abs(q[:,0]))*(q[:,2]>-.02)*(q[:,1]<.03); t=(V[:,2]<-.24)&(V[:,1]>y+.04); b=np.where(t,np.clip((np.sin(V[:,1]*70+V[:,2]*30))*3,0,1),np.maximum(np.maximum(b,kf),ya)); c=karis(c,b*.85,'b')
        return karis(c,SM(.0,.06,-(V[:,1]-(y-.055)))*.85,'c')
    heykel(g,P,k=.045,boya=boya,disp=disp,tris=4200,res=120,ws=.024,yumus=.009)
    goz(g,hc,J,.055,.004,.092,.0275,yaw=22,iris='#7fbf4a'); g.sph(.0115,mz+A([0,.014,.010]),(1.25,.80,.8),n=9,col='#e07f86',part=BAS); g.sph(1,hc+A([0,-.050,.090]),(.013,.005,.020),(10,0,0),n=8,col='#f28a98',part=CEN)
    for s in(-1,1):
        g.tube([mz+A([0,.002,.014]),mz+A([s*.012,-.010,.013]),mz+A([s*.026,-.006,.004])],.0022,n=3,smooth=3,col='#5a3c40',part=BAS)
        for j in(-1,0,1): g.tube([hc+A([s*.036,-.030+.008*j,.112]),hc+A([s*.090,-.026+.018*j,.112]),hc+A([s*.150,-.030+.026*j,.080])],.0013,n=3,smooth=3,rad=[1.2,1,.4],col='#fffaf2',part=BAS)
    tasma(g,J,.078,'#e0607a',y=.035,z=.018); return bitir(ad,g,J,.52,.30,leg,bas=[0,round(hc[1]+.08,3),round(hc[2],3)])
# ───────── inek ─────────
def yankulak(g,P,J,o,h,w,egim,col='a',ic='#eeb0a4',kal=.42):
    for s,b in((-1,KUL),(1,KUR)):
        p=A([s*o[0],o[1],o[2]]); J[b]=tuple(p); P.append(E(p+A([s*h*.55,-h*.10,0]),(h*.62,w*.62,w*kal),b,col,(0,0,-s*egim),k=.02)); g.sph(1,p+A([s*h*.60,-h*.10-.004,w*.30]),(h*.44,w*.40,w*.12),(0,s*8,-s*egim),n=9,col=ic,part=b)
def boynuz(g,hc,pts,r,col,rad):
    for s in(-1,1): g.tube([hc+A([s*x,yy,z]) for x,yy,z in pts],r,n=8,rad=rad,smooth=3,col=col,part=BAS)
def inek(ad='inek'):
    g=G(); J={}; leg=.46; y=.66; P=[E((0,y+.02,.22),(.235,.265,.24),GOV),E((0,y-.01,-.04),(.262,.262,.34),GOV),E((0,y+.03,-.30),(.235,.240,.20),GOV),E((0,y-.16,.24),(.13,.13,.14),GOV,k=.07),E((0,y-.215,-.22),(.125,.095,.135),GOV,'c',k=.045)]
    [g.sph(.017,(q*.05,y-.300,-.22+w),(1,1.7,1),n=7,col='#ef9aa2',part=GOV) for q in(-1,1) for w in(-.05,.05)]
    nb=A([0,y+.13,.36]); ne=A([0,y+.255,.53]); P+=[C(nb-A([0,.04,.05]),ne,.165,.120,BOY),E(nb+A([0,-.10,.08]),(.055,.13,.09),BOY,k=.06)]; J[BOY]=tuple(nb-A([0,.03,.03])); J[BAS]=tuple(ne); hc=ne+A([0,.055,.085])
    P+=[E(hc,(.142,.150,.150),BAS,k=.06),E(hc+A([0,-.050,.115]),(.098,.092,.120),BAS,'a',k=.05),E(hc+A([0,.095,-.02]),(.105,.065,.085),BAS,k=.04)]; mz=hc+A([0,-.082,.190]); P+=[E(mz,(.116,.078,.074),BAS,'c',k=.03),E(mz+A([0,-.055,-.030]),(.078,.036,.080),CEN,'c',k=.02)]; J[CEN]=tuple(mz+A([0,-.03,-.11]))
    yankulak(g,P,J,(.122,hc[1]+.075,hc[2]-.035),.135,.070,4); bacak(P,J,[(.135,.24),(.140,-.33)],leg,.060,pr=1,tirnak='#4a3836',dirsek=.47)
    kuyruk(P,J,(0,y+.17,-.475),[(0,-.05,-.055),(0,-.20,-.075),(0,-.36,-.068),(0,-.47,-.06)],[.030,.022,.019,.046,.030],uc='b')
    def boya(V,c,N):
        q=n3(V*A([1.0,1,1.05]),3.1,5)+.30*n3(V,8,3); m=SM(.02,.10,q)*(V[:,2]<hc[2]-.10); f=V-hc; m=np.where(V[:,2]>hc[2]-.16,SM(.052,.082,np.abs(f[:,0]+.012))*SM(.15,.10,f[:,2])*(f[:,1]>-.10),m); m=np.where(V[:,1]<.34,0,m); return karis(c,m*(c[:,2]<.5),'b')
    heykel(g,P,k=.08,boya=boya,tris=3600,res=112,ws=.055,yumus=.014); goz(g,hc,J,.104,.030,.098,.030,yaw=36); [g.sph(.017,mz+A([q*.052,.022,.066]),(1,.75,.5),(0,q*18,0),n=8,col='#b0626c',part=BAS) for q in(-1,1)]
    boynuz(g,hc,[(.085,.105,-.03),(.140,.140,-.02),(.172,.200,.0),(.158,.250,.02)],.024,'#eadcc0',[1.15,1,.72,.22]); g.torus(.178,.016,A(J[BOY])+A([0,.035,.055]),(40,0,0),n=26,m=6,col='#d8536a',part=BOY); g.lathe([(0,0),(.050,0),(.040,.066),(.018,.082),(0,.082)],A(J[BOY])+A([0,-.175,.195]),n=12,col='#f4bd48',part=BOY)
    return bitir(ad,g,J,1.18,.78,leg,sirt=[0,.93,-.02],meme=[0,round(y-.32,3),-.22],bas=[0,round(hc[1]+.16,3),round(hc[2],3)])
# ───────── koyun ─────────
def koyun(ad='koyun',kirkik=False):
    g=G(); J={}; leg=.28; y=.43; s0=.80 if kirkik else 1; P=[E((0,y,.10),(.185*s0,.185*s0,.19),GOV),E((0,y+.005,-.10),(.20*s0,.195*s0,.21),GOV),E((0,y,-.21),(.165*s0,.165*s0,.13),GOV)]
    nb=A([0,y+.075,.215]); ne=A([0,y+.185,.29]); P+=[C(nb-A([0,.03,.05]),ne,.115*s0,.085,BOY)]; J[BOY]=tuple(nb-A([0,.02,.02])); J[BAS]=tuple(ne); hc=ne+A([0,.035,.06]); P+=[E(hc,(.092,.102,.108),BAS,'b',k=.03),E(hc+A([0,-.040,.082]),(.062,.056,.070),BAS,'b',k=.035),E(hc+A([0,-.074,.068]),(.045,.022,.052),CEN,'b',k=.014)]; mz=hc+A([0,-.036,.118]); J[CEN]=tuple(hc+A([0,-.05,.02]))
    if not kirkik: P+=[E(hc+A([0,.088,-.030]),(.092,.056,.082),BAS,'a',k=.02),E(hc+A([0,.045,-.075]),(.088,.085,.050),BAS,'a',k=.03)]
    else: P+=[E(hc+A([0,.082,-.022]),(.052,.034,.050),BAS,'a',k=.02)]
    yankulak(g,P,J,(.080,hc[1]+.040,hc[2]-.018),.105,.046,16,'b','#d9958f'); bacak(P,J,[(.092,.12),(.098,-.17)],leg,.036,kol='b',pr=1,tirnak='#33262a',ust=1.3)
    kuyruk(P,J,(0,y+.07,-.31),[(0,-.02,-.045),(0,-.09,-.055)],[.040,.045,.030]); c0=ico(2)[0]
    # bukleler: gövde yüzeyine dağılmış yumuşak toplar
    fi=np.arange(92)*2.399963; uy=1-2*(np.arange(92)+.5)/92; ur=np.sqrt(1-uy**2); top=np.stack([.185*s0*ur*np.cos(fi),y+.185*s0*uy,-.055+.285*ur*np.sin(fi)],1); fi=fi[:26]; uy=np.linspace(.95,-.1,26); ur=np.sqrt(1-uy**2); kafa=hc+A([0,.075,-.035])+np.stack([.095*ur*np.cos(fi),.065*uy,.085*ur*np.sin(fi)],1); top=np.concatenate([top,kafa])
    from scipy.spatial import cKDTree; tr=cKDTree(top)
    def disp(p):
        f=p-hc; w=SM(leg*.72,leg*1.12,p[:,1])*np.where(p[:,2]>hc[2]-.07,SM(.045,.075,f[:,1]),1)
        if kirkik: return -w*.003*noise3(p*26,2)
        d=tr.query(p,distance_upper_bound=.14)[0]; d=np.minimum(d,.14); return -w*(.056*np.sqrt(np.clip(1-(d/.086)**2,0,1))-.020)
    heykel(g,P,k=.06,disp=disp,tris=4600 if not kirkik else 2600,res=130,ws=.040,yumus=.006); goz(g,hc,J,.070,.012,.062,.0205,yaw=38,col='#1a1012'); [g.sph(.008,mz+A([q*.020,.014,.028]),n=6,col='#2a1a1c',part=BAS) for q in(-1,1)]
    return bitir(ad,g,J,.84,.50,leg,sirt=[0,.62,-.05],bas=[0,round(hc[1]+.12,3),round(hc[2],3)])
# ───────── keçi ─────────
def keci(ad='keci'):
    g=G(); J={}; leg=.36; y=.50; P=[E((0,y,.13),(.125,.150,.155),GOV),E((0,y-.008,-.05),(.138,.150,.20),GOV),E((0,y+.012,-.19),(.122,.132,.115),GOV)]; nb=A([0,y+.09,.21]); ne=A([0,y+.245,.30]); P+=[C(nb-A([0,.03,.05]),ne,.092,.066,BOY)]; J[BOY]=tuple(nb-A([0,.02,.02])); J[BAS]=tuple(ne); hc=ne+A([0,.045,.045])
    P+=[E(hc,(.084,.092,.100),BAS,k=.04),E(hc+A([0,-.034,.092]),(.054,.050,.070),BAS,'c',k=.035),E(hc+A([0,-.066,.070]),(.038,.020,.052),CEN,'c',k=.014),C(hc+A([0,-.075,.085]),hc+A([0,-.165,.075]),.022,.006,CEN,'b',k=.016)]; mz=hc+A([0,-.030,.130]); J[CEN]=tuple(hc+A([0,-.045,.02])); yankulak(g,P,J,(.074,hc[1]+.035,hc[2]-.028),.135,.044,26); bacak(P,J,[(.074,.15),(.078,-.18)],leg,.032,pr=1,tirnak='#3f302e')
    kuyruk(P,J,(0,y+.10,-.29),[(0,.040,-.035),(0,.090,-.050)],[.030,.030,.010]); P+=[E((0,y-.145,-.13),(.060,.045,.065),GOV,'c',k=.03)]
    def boya(V,c,N): f=V-hc; m=SM(.040,.018,np.abs(V[:,0]))*(V[:,1]>y+.07)*(V[:,2]<.24); m=np.maximum(m,SM(.17,.12,V[:,1])); m=np.maximum(m,SM(.036,.046,np.abs(f[:,0]))*SM(.080,.066,np.abs(f[:,0]))*(f[:,2]>.02)*(f[:,1]<.07)*(f[:,1]>-.07)*(V[:,2]>hc[2]-.05)*.85); return karis(c,m,'b')
    disp=lambda p:.004*noise3(p*A([30,16,16]),3)*SM(.12,.25,p[:,1])
    heykel(g,P,k=.055,boya=boya,disp=disp,tris=3000,res=104,ws=.036); goz(g,hc,J,.064,.016,.060,.0205,yaw=38,iris='#e2ad42'); [g.sph(.008,mz+A([q*.018,.010,.022]),n=6,col='#4a3434',part=BAS) for q in(-1,1)]; boynuz(g,hc,[(.036,.080,-.01),(.054,.155,-.045),(.074,.195,-.115),(.090,.175,-.180)],.019,'#b9a07c',[1.2,1,.72,.24])
    g.torus(.080,.010,A(J[BOY])+A([0,.075,.045]),(34,0,0),n=20,m=6,col='#5aa8d0',part=BOY); g.lathe([(0,0),(.028,0),(.021,.040),(.009,.048),(0,.048)],A(J[BOY])+A([0,-.018,.128]),n=10,col='#f4bd48',part=BOY); return bitir(ad,g,J,1.0,.48,leg,sirt=[0,.66,-.03],meme=[0,round(y-.19,3),-.13],bas=[0,round(hc[1]+.12,3),round(hc[2],3)])
# ───────── at ─────────
def at(ad='at'):
    g=G(); J={}; leg=.66; y=.86; P=[E((0,y,.24),(.190,.235,.23),GOV),E((0,y-.01,-.06),(.198,.215,.33),GOV),E((0,y+.02,-.31),(.200,.225,.20),GOV)]; nb=A([0,y+.12,.33]); ne=A([0,y+.46,.58]); P+=[C(nb-A([0,.04,.06]),(nb+ne)/2+A([0,.0,.0]),.165,.118,BOY),C((nb+ne)/2,ne,.118,.092,BOY)]; J[BOY]=tuple(nb-A([0,.03,.03])); J[BAS]=tuple(ne); hc=ne+A([0,.060,.065])
    P+=[E(hc,(.098,.118,.125),BAS,k=.05),C(hc+A([0,-.02,.05]),hc+A([0,-.120,.190]),.090,.074,BAS,k=.04),E(hc+A([0,-.130,.212]),(.080,.070,.066),BAS,'c',k=.03),E(hc+A([0,-.178,.180]),(.048,.028,.055),CEN,'c',k=.016)]; mz=hc+A([0,-.135,.215]); J[CEN]=tuple(hc+A([0,-.10,.07]))
    for s,b in((-1,KUL),(1,KUR)): o=hc+A([s*.050,.098,-.020]); J[b]=tuple(o); P.append(E(o+A([s*.010,.055,0]),(.026,.070,.020),b,'a',(-6,0,-s*10),k=.014)); g.sph(1,o+A([s*.010,.054,.014]),(.015,.050,.008),(-6,0,-s*10),n=8,col='#d9a08c',part=b)
    bacak(P,J,[(.112,.27),(.116,-.33)],leg,.052,pr=1,tirnak='#3d2e2a',dirsek=.50,ust=1.55); P+=[E((s*.115,y-.06,-.33),(.085,.17,.125),GOV,k=.06) for s in(-1,1)]
    kuyruk(P,J,(0,y+.13,-.49),[(0,.005,-.075),(0,-.13,-.135),(0,-.34,-.140),(0,-.54,-.105)],[.046,.056,.068,.062,.016],col='b',k=.03)
    for i in range(8): t=i/7; q=nb*(1-t)+(ne+A([0,.13,.0]))*t+A([0,.115-.02*t,-.125+.045*t]); P.append(E(q,(.034,.086,.060),BOY if t<.8 else BAS,'b',(-34,0,0),k=.022))
    P+=[E(hc+A([0,.118,.030]),(.036,.036,.070),BAS,'b',(30,0,0),k=.02),E(hc+A([0,.070,.088]),(.030,.050,.026),BAS,'b',(24,0,0),k=.02)]
    def boya(V,c,N): f=V-hc; c=karis(c,SM(.27,.19,V[:,1]+.02*n3(V,11)),'c'); return karis(c,SM(.034,.018,np.abs(f[:,0]))*SM(.05,.10,f[:,2])*(c[:,1]<.4),'c')
    def disp(p): f=p-hc; return .007*np.sin(p[:,1]*52+p[:,2]*40+4*n3(p,9))*(SM(.06,.03,np.abs(p[:,0]))*((p[:,2]<-.50)|((p[:,1]>y+.25)&(p[:,2]<hc[2]-.06))))
    heykel(g,P,k=.075,boya=boya,disp=disp,tris=4200,res=120,ws=.050); goz(g,hc,J,.080,.012,.062,.027,yaw=48); [g.sph(.013,mz+A([q*.034,.008,.052]),(1,.8,.6),(0,q*24,0),n=7,col='#5a3f3c',part=BAS) for q in(-1,1)]
    sy=y+.205; K='#b8455a'; g.sph(1,(0,sy-.020,-.04),(.190,.048,.235),n=18,col=K,lay=FAB,part=GOV); [g.sph(1,(q*.192,sy-.150,-.04),(.030,.135,.185),n=14,col=K,lay=FAB,part=GOV) for q in(-1,1)]; [g.sph(1,(q*.200,sy-.265,-.04),(.028,.012,.170),n=12,col='#f0c878',part=GOV) for q in(-1,1)]; g.sph(1,(0,sy+.024,-.05),(.110,.032,.17),n=16,col='#8a5232',part=GOV); g.sph(1,(0,sy+.060,-.205),(.096,.046,.028),n=12,col='#7a4628',part=GOV); g.sph(1,(0,sy+.060,.095),(.034,.050,.030),n=10,col='#e8b45a',part=GOV)
    for q in(-1,1): g.tube([(q*.150,sy-.02,.0),(q*.225,sy-.18,.02),(q*.232,sy-.33,.03)],.008,n=5,col='#7a4628',part=GOV); g.torus(.040,.008,(q*.236,sy-.37,.03),(90,0,90),n=14,m=5,col='#c9c4c0',part=GOV)
    g.torus(.080,.008,mz+A([0,.040,-.045]),(56,0,0),n=20,m=5,col='#7a4628',part=BAS); [g.tube([mz+A([q*.078,.040,-.045]),hc+A([q*.098,.0,.01]),hc+A([q*.075,.095,-.035])],.007,n=5,smooth=3,col='#7a4628',part=BAS) for q in(-1,1)]
    return bitir(ad,g,J,1.78,.86,leg,sirt=[0,round(sy+.045,3),-.05],bas=[0,round(hc[1]+.13,3),round(hc[2],3)])
# ───────── tavuk, horoz, civciv ─────────
def kanatli(ad):
    g=G(); J={}; hr=ad=='horoz'; cv=ad=='civciv'; by,br,bl,nk,hd,ly=(.098,.068,.070,.050,.062,.045) if cv else (.250,.128,.155,.155,.066,.15) if hr else (.215,.128,.152,.115,.066,.12)
    P=[E((0,by,-.01),(br,br*.98,bl),GOV,k=.04),E((0,by-.006,bl*.45),(br*.84,br*.90,br*.72),GOV,'c',k=.05)]; nb=A([0,by+br*.45,bl*.52]); hc=nb+A([0,nk,.035]); P+=[C(nb-A([0,.02,.02]),hc,br*.66,hd*.84,BOY,'a' if not hr else 'c'),E(hc,(hd*.94,hd,hd),BAS,'a' if not hr else 'c')]; J[BOY]=tuple(nb-A([0,.01,.01])); J[BAS]=tuple(hc-A([0,hd*.6,.01]))
    if not cv:
        n=6 if hr else 5
        for i in range(n): a=math.radians(26+(17 if hr else 19)*i); L=.26 if hr else .155; q=A([0,by+.050,-bl*.60]); u=q+A([0,sin(a)*L,-cos(a)*L]); P.append(C(q,u+(A([0,-.05,-.035]) if hr else 0),.040,.022 if hr else .030,KU1 if i<3 else KU2,'b' if hr or i%2 else 'a',k=.014))
    J[KU1]=(0,by+.04,-bl*.6); J[KU2]=(0,by+.09,-bl*.62)
    for s,b in((-1,KUL),(1,KUR)): J[b]=(s*br*.80,by+.045,.03); w=.72 if cv else 1; P+=[E((s*br*.96,by+.006,-.018),(.024*w,br*.54,bl*.60),b,'a' if cv else 'b',(14,0,s*8),k=.010)]+([] if cv else [E((s*br*.99,by-.018,-.075),(.018,br*.36,bl*.52),b,'b',(26,0,s*8),k=.010)])
    boya=None if cv else lambda V,c,N: karis(c,SM(.25,.6,np.sin(V[:,2]*95+np.abs(V[:,0])*10)*np.sin(V[:,1]*95))*(V[:,1]<nb[1]+.04)*(V[:,2]<.07)*.45,'b')
    heykel(g,P,k=.032,boya=boya,tris=1700 if not cv else 900,res=88,ws=.020,yumus=.006); goz(g,hc,J,hd*.86,hd*.16,hd*.52,.0135 if not cv else .0125,yaw=50); o='#f2a02e'; q=.70 if cv else 1
    g.lathe([(.020*q,0),(.014*q,.026*q),(0,.052*q)],hc+A([0,-hd*.06,hd*.84]),(98,0,0),n=8,col=o,part=BAS); g.lathe([(.015*q,0),(0,.034*q)],hc+A([0,-hd*.26,hd*.80]),(110,0,0),n=7,col='#d9851f',part=CEN); J[CEN]=tuple(hc+A([0,-hd*.2,hd*.7]))
    if not cv:
        k=1.5 if hr else 1; [g.sph(1,hc+A([0,hd*.92+dy*k,dz*k]),(.012*k,ry*k,.021*k),n=9,col='#dc3440',part=BAS) for dz,dy,ry in((.032,.002,.022),(.004,.012,.031),(-.028,.004,.025))]; [g.sph(1,hc+A([s*.016,-hd*.66-.010*(k-1),hd*.70]),(.012*k,.022*k,.011),n=8,col='#dc3440',part=CEN) for s in(-1,1)]
    for s,(b1,b2) in((-1,(FL1,FL2)),(1,(FR1,FR2))):
        x=s*br*.46; J[b1]=(x,ly+.03,-.005); J[b2]=(x,ly*.45,-.005); lr=.007 if cv else .0115; g.tube([(x,ly+.05,-.005),(x,ly*.45,-.005)],lr,n=6,col=o,part=b1); g.tube([(x,ly*.45,-.005),(x,.008,.0)],lr,n=6,col=o,part=b2); f=.55 if cv else 1; [g.tube([(x,.009,.0),(x+dx*f,.006,dz*f)],lr*.8,n=5,col=o,part=b2) for dx,dz in((-.028,.045),(0,.055),(.028,.045),(0,-.032))]
    return bitir(ad,g,J,hc[1]+hd*1.4,bl*2,ly,kus=1,bas=[0,round(hc[1]+hd*1.2,3),round(hc[2],3)])
HEP=dict(kopek=kopek,kedi=kedi,inek=inek,koyun=koyun,koyunk=lambda:koyun('koyunk',True),keci=keci,at=at,**{t:(lambda t=t:kanatli(t)) for t in('tavuk','horoz','civciv')})
if __name__=='__main__':
    import time; OUT=sys.argv[1]+'/hay'
    for n,f in HEP.items():
        if sys.argv[2:] and n not in sys.argv[2:]: continue
        t=time.time(); print(n,f(),'üçgen',round(time.time()-t,1),'sn',flush=True)
