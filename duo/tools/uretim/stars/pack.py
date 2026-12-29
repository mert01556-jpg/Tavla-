from PIL import Image; import numpy as np, glob, os
O='/home/user/Tavla-/duo/web/assets/games/stars/fig'; os.makedirs(O,exist_ok=True); t=0
for f in sorted(glob.glob('out/*.webp')):
    im=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255; rgb=im[...,:3]*im[...,3:]; rgb=np.clip(rgb*1.12,0,1)**1.04; rgb[rgb.max(-1)<.012]=0
    p=f'{O}/{os.path.basename(f)}'; Image.fromarray((rgb*255+.5).astype(np.uint8)).save(p,quality=66,method=5); t+=os.path.getsize(p)
print(t/1e6)
