import numpy as np, sys   # yan ekran masası için: renk.py -yan
ek=sys.argv[1] if len(sys.argv)>1 else ''
from PIL import Image
o='/home/user/Tavla-/duo/web/assets/games/okey/'; im=np.asarray(Image.open('masa.png').convert('RGB')).astype(np.float32)/255
def kay(a,n): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(o+f'masa-{n}{ek}.webp',quality=82 if ek else 84,method=6)
kay(im,'yesil'); L=im**2.2; m=np.asarray(Image.open('mask.png').convert('RGB').resize((im.shape[1],im.shape[0]))).astype(np.float32); mk=np.clip(1-(m[...,2]-m[...,0])/40,0,1)
r,g,b=L[...,0],L[...,1],L[...,2]; w=np.clip((g-1.15*np.maximum(r,b))/(g+1e-4)*2.2,0,1)*mk
for n,c in (('bordo',(1.45,.07,.18)),('gece',(.2,.33,1.6))):
    t=np.stack([g*c[0],g*c[1],g*c[2]],-1); out=L*(1-w[...,None])+t*w[...,None]; kay(out**(1/2.2),n)
