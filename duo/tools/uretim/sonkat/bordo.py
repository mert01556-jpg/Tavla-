# Bordo kadife: petrol kadifenin nar tonu (kart masası, tiyatro perdesi)
import numpy as np, cv2, sys
S='/tmp/duo-uretim/v21-sonkat'; N=1024
m=cv2.resize(cv2.imread(S+'/dl/ph/velour_velvet.jpg'),(N,N)); g=cv2.cvtColor(m,cv2.COLOR_BGR2GRAY).astype(np.float32); g=(g-g.mean())/g.std(); c=np.array([0x24,0x17,0x74],np.float32); im=np.clip(c*(1+.17*g[...,None]),0,255); im=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA).astype(np.uint8)
cv2.imwrite(S+'/tex/bordo_rgb.png',im); a=np.dstack([im,np.full((512,512),6,np.uint8)]); cv2.imwrite(S+'/tex/bordo.png',a); cv2.imwrite(S+'/out/bordo.webp',a,[cv2.IMWRITE_WEBP_QUALITY,86])
