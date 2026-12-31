import cv2,numpy as np
D='/tmp/duo-uretim/pool/'; O='web/assets/games/pool/'
im=cv2.imread(D+'full.png',cv2.IMREAD_UNCHANGED)[...,:3][...,::-1].astype(np.float32)/65535; m=cv2.imread(D+'mask.png',cv2.IMREAD_UNCHANGED).astype(np.float32); m=m[...,0] if m.ndim>2 else m; m/=m.max()
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-8,None)**(1/2.4)-.055)
L=lin(im); H,W=L.shape[:2]; y,x=np.mgrid[0:H,0:W]; X=(x/W-.5)*2.4; Y=(.5-y/H)*4.2
lum=(L*[.2126,.7152,.0722]).sum(-1)
ic=np.clip(np.minimum(.541-np.abs(X),1.036-np.abs(Y))/.004,0,1)          # oyun alanı (bant dahil)
qx=np.clip(np.abs(X)-(.619-.085),0,None); qy=np.clip(np.abs(Y)-(1.114-.085),0,None); sd=np.hypot(qx,qy)-.085; sd=np.where(sd<=-.085,np.maximum(np.abs(X)-.619,np.abs(Y)-1.114),sd); kas=np.clip(-sd/.003+.5,0,1); ahs=kas*(1-m)
havuz=sum(np.exp(-((X/.52)**2+((Y-c)/.50)**2)) for c in(-.62,0,.62)); havuz/=havuz.max()
def yap(ad,renk,doy):
    ref=np.percentile(lum[m>.9],55); g=(lum/ref); g=np.clip(g,0,None)**1.18; r=lin(np.array(renk)); f=g[...,None]*r*(.62+.62*havuz[...,None])
    f=f*(1-.10*havuz[...,None])+.10*havuz[...,None]*f.mean(-1,keepdims=True)*np.array([1.25,1.1,.8]) # lamba ılıklığı
    cz=np.clip((lum/ (ref*g.clip(.4,1.2)) -1.9),0,1)[...,None]                # çizgi / nokta
    c=L.copy(); g2=lum[...,None]; c=g2+(c-g2)*(1+.28*ahs[...,None]+.25*(1-kas[...,None])); c*=1+.22*ahs[...,None]
    dis=(1-kas)[...,None]; c=c*(1-dis)+dis*(c*np.array([.80,.82,1.22])*1.12)
    # masa çevresinde camgöbeği / pembe hale
    d=np.clip(sd,0,None); hale=np.exp(-d/.16)*(1-kas); t=np.clip((X*.9-Y*.35)+.5,0,1)[...,None]; c+=hale[...,None]*((1-t)*np.array([.010,.075,.115])+t*np.array([.115,.018,.065]))
    c=c*(1-m[...,None])+m[...,None]*(f*(1-cz*.55)+cz*.55*np.array([.42,.55,.50]))
    o=np.clip(srgb(np.clip(c,0,1)),0,1); o=(o*255+np.random.default_rng(1).random(o.shape)-.5).clip(0,255).astype(np.uint8); cv2.imwrite(O+f'masa-{ad}.webp',o[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,90]); cv2.imwrite(D+f'r-{ad}.jpg',cv2.resize(o[...,::-1],None,fx=.33,fy=.33,interpolation=cv2.INTER_AREA))
yap('yesil',(.08,.47,.32),1); yap('lacivert',(.085,.25,.56),1); yap('bordo',(.47,.10,.205),1)
