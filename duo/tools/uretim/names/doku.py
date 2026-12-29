import numpy as np, cv2
rg=np.random.default_rng(2); n=512
def gur(s,a):
    x=rg.standard_normal((n,n)); X=np.fft.fft2(x); f=np.fft.fftfreq(n); r=np.hypot(*np.meshgrid(f,f))*n; y=np.fft.ifft2(X*np.exp(-(r/s)**2)).real; return y/np.std(y)*a
g=gur(4,1.3)+gur(16,.9)+gur(120,1.7)+gur(300,1.2)
lif=np.zeros((n,n),np.float32)
for _ in range(240):
    x,y=rg.integers(0,n,2); a=rg.uniform(0,3.14); l=rg.integers(6,20); 
    for ox in(-n,0,n):
        for oy in(-n,0,n): cv2.line(lif,(int(x+ox),int(y+oy)),(int(x+ox+l*np.cos(a)),int(y+oy+l*np.sin(a))),float(rg.uniform(-5,3)),1,cv2.LINE_AA)
v=g+lif; img=np.stack([232+v*1.05,246+v,254+v*.9],-1); cv2.imwrite('out/kagit.png',np.clip(img,0,255).astype(np.uint8))
