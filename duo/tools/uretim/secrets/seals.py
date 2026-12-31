import sys; sys.path.insert(0,'/tmp/duo-uretim/secrets'); from lib import *
import cv2
K=['d','c','t','a','i','y','m','s','z','h1','h2','h3','A','B','hh']
COL=dict(d=(.02,.10,.34),c=(.52,.012,.05),t=(.02,.20,.11),a=(.56,.20,.02),i=(.62,.06,.20),y=(.20,.05,.36),m=(.02,.22,.27),s=(.13,.008,.03),z=(.62,.33,.05),h1=(.70,.12,.25),h2=(.52,.012,.06),h3=(.70,.36,.05),A=(.03,.26,.50),B=(.72,.10,.30),hh=(.42,.01,.05))
q=float(sys.argv[1]); s=reset(int(1300*q),int(780*q),int(sys.argv[2]),True)
N=260; rng=np.random.default_rng(3)
for idx,k in enumerate(K):
    X,Y=np.meshgrid(np.linspace(-1.25,1.25,N),np.linspace(-1.25,1.25,N)); R=np.hypot(X,Y); T=np.arctan2(Y,X)
    ph=rng.uniform(0,6.28,6); rad=1+sum(a*np.sin(f*T+p) for a,f,p in zip((.045,.04,.03,.018,.012,.01),(2,3,5,7,9,13),ph))
    d=rad-R # kenardan içeri uzaklık
    h=np.where(d>0,.17*np.sqrt(np.clip(1-(1-np.clip(d/.16,0,1))**2,0,1)),-.02)
    inner=1/(1+np.exp((R-.74)/.018)); h=h*(1-inner)+inner*.105
    ring=np.exp(-((R-.66)/.016)**2)*.018; h+=ring
    im=cv2.imread(R_+f'm/s_{k}.png',0) if False else cv2.imread('/tmp/duo-uretim/secrets/m/s_%s.png'%k,0)
    im=cv2.GaussianBlur(im.astype(np.float32)/255,(0,0),2.2); sz=int(N*1.06/2.5); e=cv2.resize(im,(sz,sz),interpolation=cv2.INTER_AREA)[::-1]; o0=(N-sz)//2; EM=np.zeros((N,N),np.float32); EM[o0:o0+sz,o0:o0+sz]=e; h+=np.clip(EM*1.25,0,1)*.085*inner
    h+=cv2.GaussianBlur(rng.normal(0,1,(N,N)).astype(np.float32),(0,0),7)*.05*(d>0)
    keep=(d>-.004); vid=-np.ones((N,N),int); vid[keep]=np.arange(keep.sum()); v=np.stack([X[keep],Y[keep],h[keep]],1)
    f=[]; a=vid[:-1,:-1];b=vid[:-1,1:];c=vid[1:,1:];dd=vid[1:,:-1]; ok=(a>=0)&(b>=0)&(c>=0)&(dd>=0); f=np.stack([a[ok],b[ok],c[ok],dd[ok]],1)
    me=bpy.data.meshes.new(k); me.from_pydata(v.tolist(),[],f.tolist()); me.update(); [setattr(p,'use_smooth',True) for p in me.polygons]
    o=link(bpy.data.objects.new(k,me)); o.location=((idx%5-2)*2.6,(1-idx//5)*2.6,0); me.materials.append(mat(k,COL[k],.3,0,Subsurface_Weight=.12,Subsurface_Scale=.08,Coat_Weight=.35,Coat_Roughness=.12))
area((-7,8,9),(0,0,0),3.5,1500,(1,.86,.7)); area((8,-5,6),(0,0,0),3,350,(.6,.7,1)); area((0,0,12),(0,0,0),8,500,(1,.92,.85))
cam((0,0,20),(0,0,0),ortho=13); s.camera.data.sensor_fit='HORIZONTAL'
render(sys.argv[3])
