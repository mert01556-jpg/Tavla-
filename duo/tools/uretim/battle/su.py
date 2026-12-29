import numpy as np; from PIL import Image
N=512; rng=np.random.default_rng(4)
def tile(peak,wind,spread,seed):
    r=np.random.default_rng(seed); k=np.fft.fftfreq(N)*N; kx,ky=np.meshgrid(k,k); K=np.hypot(kx,ky)+1e-6
    P=np.exp(-(peak/K)**2*1.0)/K**3.6; c=(kx*wind[0]+ky*wind[1])/K; P*=(.12+.88*np.abs(c)**spread); P*=np.exp(-(K/150)**2)
    a=(r.normal(size=(N,N))+1j*r.normal(size=(N,N)))*np.sqrt(P); h=np.real(np.fft.ifft2(a)); return h/h.std(),kx,ky
h,kx,ky=tile(7,(.92,.39),2,3); H=np.fft.fft2(h)
# keskin tepe: yatay yer değiştirme (choppy)
K=np.hypot(kx,ky)+1e-6; dx=np.real(np.fft.ifft2(-1j*kx/K*H)); dy=np.real(np.fft.ifft2(-1j*ky/K*H)); lam=-3.0
X,Y=np.meshgrid(np.arange(N),np.arange(N)); 
from scipy.ndimage import map_coordinates,gaussian_filter
qx,qy=X-lam*dx,Y-lam*dy
hc=map_coordinates(h,[qy%N,qx%N],order=1,mode='wrap'); hc=gaussian_filter(hc,.7,mode='wrap')
gx=(np.roll(hc,-1,1)-np.roll(hc,1,1))/2; gy=(np.roll(hc,-1,0)-np.roll(hc,1,0))/2; s=1.0/np.percentile(np.hypot(gx,gy),99.5)
gx*=s; gy*=s; hn=(hc-np.percentile(hc,.5))/(np.percentile(hc,99.5)-np.percentile(hc,.5))
# köpük: jakobiyen
jx=np.real(np.fft.ifft2(kx*kx/K*H)); jy=np.real(np.fft.ifft2(ky*ky/K*H)); jac=-(jx+jy); jac=(jac-jac.mean())/jac.std(); foam=np.clip((jac-1.3)/2.2,0,1)
print(foam.mean())
img=np.stack([np.clip(gx*.5+.5,0,1),np.clip(gy*.5+.5,0,1),np.clip(hn,0,1)],-1); Image.fromarray((img*255).astype('u1')).save('web/assets/games/battle/su.webp',quality=88,method=6)
Image.fromarray((np.clip(hn,0,1)*255).astype('u1')).save('h.png')
