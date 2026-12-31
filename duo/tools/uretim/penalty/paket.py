import numpy as np, cv2
O='web/assets/games/penalty/'; R='../out/'
a=cv2.imread(R+'s_renk.png',-1).astype(np.float32); m=cv2.imread(R+'s_mask.png',-1).astype(np.float32); print(a.shape,m.shape,m.max((0,1)))
al=a[...,3:]/255; c=a[...,:3]; # kenar rengi sızmasın: saydam yerleri yay
f=c.copy(); w=al.copy()
for k in range(6):
    b=cv2.blur(f*w,(5,5)); bw=cv2.blur(w,(5,5))[...,None]; nw=np.where(w>.02,w,np.minimum(1,bw)); f=np.where(w>.02,f,b/np.maximum(bw,1e-3)); w=nw
cv2.imwrite(O+'seyirci.webp',np.dstack([f,a[...,3]]).clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,88])
mm=m[...,:3]*0; mm[...,2]=m[...,2]; mm[...,1]=m[...,1]; mm=cv2.dilate(mm,np.ones((2,2))); cv2.imwrite(O+'seyirci-m.webp',mm.clip(0,255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,80])
