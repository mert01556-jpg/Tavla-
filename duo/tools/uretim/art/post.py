import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np,sys
S='/tmp/claude-0/s/958485513561/scratchpad'; O='/home/user/Tavla-/duo/web/assets/art/worlds'; os.makedirs(O,exist_ok=True)
def neutral(c):
    s=.8-.04; d=.15; x=c.min(-1,keepdims=True); off=np.where(x<.08,x-6.25*x*x,.04); c=c-off; p=c.max(-1,keepdims=True)
    e=1-s; np_=1-e*e/(p+e-s); cc=c*np_/np.maximum(p,1e-6); g=1-1/(d*(p-np_)+1); cc=cc*(1-g)+np_*g; return np.where(p<s,c,cc)
def srgb(c): c=np.clip(c,0,1); return np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
def grade(path,exposure=1.0,bloom=1.0,sat=1.08,gamma=.94,thr=1.0):
    im=np.load(path).astype(np.float32); im=np.nan_to_num(im); rgb,al=im[...,:3]*exposure,np.clip(im[...,3],0,1) # premultiplied
    k=im.shape[0]/1080
    l=rgb.max(-1,keepdims=True); hot=rgb*np.clip((l-thr)/np.maximum(l,1e-5),0,1); hot=hot*np.minimum(1,8/np.maximum(l,1e-5))
    bl=.42*cv2.GaussianBlur(hot,(0,0),5*k)+.30*cv2.GaussianBlur(hot,(0,0),16*k)+.22*cv2.GaussianBlur(hot,(0,0),44*k)
    st=rgb/np.maximum(al,1e-4)[...,None]; st=np.where(al[...,None]>1e-3,st,0)
    g=srgb(neutral(st))**gamma; y=g@np.array([.07,.72,.21],np.float32); g=np.clip(y[...,None]+(g-y[...,None])*sat,0,1); 
    g=np.clip(g+.05*(np.sin((g-.5)*np.pi)*.5+.5-g)*2,0,1)
    b=srgb(neutral(bl*bloom*1.1)); 
    P=g*al[...,None]; P=1-(1-P)*(1-b); ga=b.max(-1); A=1-(1-al)*(1-ga); C=np.clip(P/np.maximum(A,1e-4)[...,None],0,1); return np.dstack([C,A])
def clean(img):
    img=img.copy(); h,w=img.shape[:2]; m=(img[...,3]>.45).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(m); big=1+np.argmax(st[1:,4]) if n>1 else 0
    for j in range(1,n):
        x,y,ww,hh,ar=st[j]
        if j!=big and (x<=1 or y<=1 or x+ww>=w-1 or y+hh>=h-1): k=cv2.dilate((l==j).astype(np.uint8),np.ones((9,9),np.uint8)); k=cv2.GaussianBlur(k.astype(np.float32),(0,0),1.5); img[...,3]*=np.clip(1-k*1.6,0,1); print('  removed cut debris',ar)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); d=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy))/(h*.022); t=np.clip(d,0,1); img[...,3]*=t*t*(3-2*t); return img
def save(img,name,sizes=((900,''),(320,'-s')),maxkb=138,sharp=.35):
    for sz,suf in sizes:
        P=img.copy(); P[...,:3]*=P[...,3:]; r=cv2.resize(P,(sz,sz),interpolation=cv2.INTER_AREA if sz<P.shape[0] else cv2.INTER_CUBIC); b=cv2.GaussianBlur(r,(0,0),1.0); r[...,:3]=np.clip(r[...,:3]+sharp*(r[...,:3]-b[...,:3]),0,1); r[...,:3]=np.minimum(r[...,:3],r[...,3:]); r[...,:3]/=np.maximum(r[...,3:],1e-4); u=(np.clip(r,0,1)*255+.5).astype(np.uint8); u[u[...,3]<2]=0
        for q in (90,86,82,78,74,70,66,60,52):
            d=cv2.imencode('.webp',u,[cv2.IMWRITE_WEBP_QUALITY,q])[1]
            if len(d)<maxkb*1000: break
        open(f'{O}/{name}{suf}.webp','wb').write(d.tobytes()); print(name+suf,q,len(d)//1000,'KB')
def on(img,sz=900):
    h=img.shape[0]; bg=cv2.imread('/home/user/Tavla-/duo/web/assets/art/bg-night.webp'); bg=cv2.resize(bg[500:1580],(h,h)).astype(np.float32)/255*.85; return (np.clip(img[...,:3]*img[...,3:]+bg*(1-img[...,3:]),0,1)*255).astype(np.uint8)
if __name__=='__main__':
    q=sys.argv[1]
    for a in sys.argv[2:]:
        n,*o=a.split(':'); kw=dict((x.split('=')[0],float(x.split('=')[1])) for x in o); g=clean(grade(f'{S}/art/out/{n}_{q}.npy',**kw)); save(g,n); cv2.imwrite(f'{S}/art/out/{n}_{q}.png',on(g))
