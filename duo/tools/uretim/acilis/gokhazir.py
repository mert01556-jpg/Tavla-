import cv2,numpy as np
for n in ('kloppenheim_06','evening_road_01'):
    a=cv2.imread(f'hdr/{n}_puresky_8k.hdr',-1)[:2100]; np.save(f'hdr/{n}.npy',a.astype('f2')); a=a/np.percentile(a.mean(2),85)*.75; b=(np.clip(a/(1+a*.35),0,1)**(1/2.2)*255).astype('uint8'); cv2.imwrite(f'hdr/{n}_p.jpg',cv2.resize(b,(2400,615)))
