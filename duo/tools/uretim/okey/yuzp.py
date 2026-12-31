import numpy as np, cv2; from PIL import Image
a=np.asarray(Image.open('yuz.png').convert('RGBA')).astype(np.float32)/255; m=a[...,3]; rgb=a[...,:3]
f=rgb*m[...,None]; w=m.copy()
for k in (3,7,15,31): 
    fb=cv2.GaussianBlur(f,(k,k),0); wb=cv2.GaussianBlur(w,(k,k),0); t=np.where(w[...,None]>.02,f/np.maximum(w,1e-3)[...,None],fb/np.maximum(wb,1e-4)[...,None]); g=(wb>1e-3).astype(np.float32); w2=np.maximum(w,g); f=t*w2[...,None]; w=w2
col=np.clip(f/np.maximum(w,1e-3)[...,None],0,1); h=cv2.GaussianBlur(m,(0,0),2.2)
sh=lambda x,dx,dy: cv2.warpAffine(x,np.float32([[1,0,dx],[0,1,dy]]),(x.shape[1],x.shape[0]))
ic=np.clip(1-sh(h,3,4.5),0,1); col=col*(1-.5*ic*m)[...,None]
im=Image.fromarray((np.clip(np.dstack([col,m]),0,1)*255+.5).astype(np.uint8)); im.save('web/assets/games/okey/yuz.webp',quality=88,method=6,exact=True,alpha_quality=90)
iv=np.array([.95,.90,.79]); o=iv*(1-m[...,None])+col*m[...,None]; Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).resize((864,804),Image.LANCZOS).save('yuzo.png')
