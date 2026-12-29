import cv2,numpy as np
im=cv2.imread('out/leaf_raw.png',-1).astype(np.float32)/255; a=im[...,3]; c=im[...,:3]
# koyuluk/kontrast: yaprak arası gölge belirgin olsun
w=(a>.6).astype(np.float32); acc=c*w[...,None]; ww=w.copy(); out=c.copy(); done=w>0
for s in(3,9,27,81): b=cv2.GaussianBlur(acc,(0,0),s); bw=cv2.GaussianBlur(ww,(0,0),s); m=(~done)&(bw>.02); out[m]=(b/np.maximum(bw,1e-4)[...,None])[m]; done|=m
m=out.reshape(-1,3)[(a>.6).ravel()].mean(0); print('ort',m)
out=np.clip(out,0,1); a=np.clip((a-.05)/.9,0,1); cv2.imwrite('out/leaf.png',(np.dstack([out,a])*255).astype(np.uint8))
