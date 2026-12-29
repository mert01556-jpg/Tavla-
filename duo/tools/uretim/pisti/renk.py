import numpy as np
from PIL import Image
o='web/assets/games/pisti/'; im=np.asarray(Image.open('masa.png').convert('RGB')).astype(np.float32)/255
def kay(a,n): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(o+f'masa-{n}.webp',quality=86,method=6)
kay(im,'yesil'); L=im**2.2; mk=np.asarray(Image.open('mask.png').convert('L').resize((im.shape[1],im.shape[0]))).astype(np.float32)/255
r,g,b=L[...,0],L[...,1],L[...,2]; w=np.clip((g-1.15*np.maximum(r,b))/(g+1e-4)*2.2,0,1)*mk
for n,c in (('bordo',(1.75,.09,.22)),('gece',(.2,.33,1.75))):
    t=np.stack([g*c[0]+0*g,g*c[1]+0*g,g*c[2]],-1); out=L*(1-w[...,None])+t*w[...,None]; kay(out**(1/2.2),n)
