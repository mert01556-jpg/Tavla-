import numpy as np,cv2,sys
for p in sys.argv[1:]:
    a=np.load(p).astype(np.float32); c=a[...,:3]; al=a[...,3:]; c=c+(1-al)*np.array([.10,.05,.03]); m=c.max(-1,keepdims=True); f=lambda x:np.where(x>.55,.55+.45*(1-np.exp(-(x-.55)/.45)),x); c=f(c); c=np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,None)**(1/2.4)-.055); cv2.imwrite(p[:-4]+'.png',np.clip(c*255,0,255).astype(np.uint8))
