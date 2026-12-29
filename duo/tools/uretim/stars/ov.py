import cv2,numpy as np
A='/home/user/Tavla-/duo/web/assets/games/stars/'; r=[]
for k in 'ilkbahar yaz sonbahar kis kutup guney kalp'.split():
    s=cv2.imread(A+f'gok-{k}.webp').astype(float); l=cv2.imread(A+f'ufuk-{k}.webp',-1).astype(float); a=l[...,3:]/255; H=1680; s[H-520:]=s[H-520:]*(1-a)+l[...,:3]*a; r.append(cv2.resize(s[:,:].astype(np.uint8),(432,672),interpolation=cv2.INTER_AREA))
cv2.imwrite('ov.png',np.vstack([np.hstack(r[:4]),np.hstack(r[4:]+[r[0]*0])]))
