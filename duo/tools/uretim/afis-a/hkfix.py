import sys; from post3 import *
p=f'{OUT}/hockey_h.npy'; g=grade(p); al=np.clip(np.nan_to_num(np.load(p).astype(np.float32)[...,3]),0,1)
P=g.copy(); P[...,:3]*=P[...,3:]; m=(1-al)>.98; W=m.astype(np.float32); s=13
num=cv2.GaussianBlur(P*W[...,None],(0,0),s); den=cv2.GaussianBlur(W,(0,0),s); B=num/np.maximum(den,1e-3)[...,None]
yy,xx=np.mgrid[0:900,0:900].astype(np.float32); far=np.clip((95-yy)/22,0,1)*np.exp(-((xx-450)/90)**2) # only the halo above the crown of the arch
w=cv2.GaussianBlur(cv2.erode(W,np.ones((3,3))),(0,0),1.2)*far; P=P*(1-w[...,None])+B*w[...,None]; g=P.copy(); g[...,:3]/=np.maximum(P[...,3:],1e-4)
g=clean(np.clip(g,0,1)); save(g,'hockey')
