import numpy as np,sys,cv2
from PIL import Image
O='/tmp/duo-uretim/wheel/out/'
def grade(n,ex=.80,sat=1.28,con=1.0,bloom=0):
    a=np.load(O+n+'.npy').astype(np.float32); al=np.clip(a[...,3:],0,1); rgb=a[...,:3][...,::-1]
    m=np.where(al>0.002,rgb/np.maximum(al,2e-3),0)*ex
    if bloom:
        hi=np.clip(m*al-.9,0,3); s=m.shape[0]/900
        m=m+bloom*(cv2.GaussianBlur(hi,(0,0),6*s)*.6+cv2.GaussianBlur(hi,(0,0),26*s)*.5)
    # yumusak omuz: .75 ustunu sikistir
    k=.72; m=np.where(m>k,k+(1-k)*(1-np.exp(-(m-k)/(1-k)/1.6)),m)
    g=np.clip(m,0,1)**(1/2.2); l=(g*[.3,.59,.11]).sum(-1,keepdims=True); g=np.clip(l+(g-l)*sat,0,1); g=np.clip((g-.5)*con+.5,0,1)
    return g,al
def save(n,out=None,size=None,q=88,bg=(.1,.05,.2),**k):
    g,al=grade(n,**k); im=Image.fromarray((np.concatenate([g,al],-1)*255+.5).astype(np.uint8),'RGBA')
    if size:
        pm=np.asarray(im).astype(np.float32); pm[...,:3]*=pm[...,3:]/255; ch=[Image.fromarray(pm[...,i]).resize(size,Image.LANCZOS) for i in range(4)]; pm=np.stack([np.asarray(c) for c in ch],-1); A=np.clip(pm[...,3:],0,255); pm=np.concatenate([np.clip(pm[...,:3]/np.maximum(A/255,1e-3),0,255),A],-1); im=Image.fromarray(pm.astype(np.uint8),'RGBA')
    if out: im.save(out,'WEBP',quality=q,method=6,alpha_quality=92)
    v=np.asarray(im)/255.; Image.fromarray(((v[...,:3]*v[...,3:]+np.array(bg)*(1-v[...,3:]))*255).astype(np.uint8)).save(O+n+'_v.png')
if __name__=='__main__':
    for n in sys.argv[1:]: save(n,bloom=.0 if n!='perde' else .8)
