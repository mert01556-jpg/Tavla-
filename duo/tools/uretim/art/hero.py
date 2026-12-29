import cv2,numpy as np
S='/tmp/claude-0/s/958485513561/scratchpad'; O='/home/user/Tavla-/duo/web/assets/art'
im=cv2.imread(S+'/ref/baglan.jpg')[372:1008]
im=cv2.fastNlMeansDenoisingColored(im,None,2.2,3,5,15)
K=1.6; a=cv2.resize(im,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4)
a=cv2.bilateralFilter(a,5,12,3)
bl=cv2.GaussianBlur(a,(0,0),1.4); a=cv2.addWeighted(a,1.75,bl,-.75,0)
h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); x/=w;y/=h
s=lambda e0,e1,v:(lambda t:t*t*(3-2*t))(np.clip((v-e0)/(e1-e0),0,1))
al=s(0,.13,x)*s(0,.13,1-x)*s(0,.12,y)*s(0,.17,1-y)
# corners fade rounder
d=np.sqrt(((x-.5)/.5)**4+((y-.5)/.5)**4); al*=1-s(.86,1.16,d)
out=np.dstack([a,(al*255).astype(np.uint8)])
cv2.imwrite(O+'/hero.webp',out,[cv2.IMWRITE_WEBP_QUALITY,86]); print(out.shape)
