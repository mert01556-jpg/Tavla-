import sys; sys.dont_write_bytecode=True; sys.path.insert(0,'/tmp/duo-uretim/art/src'); sys.path.insert(0,'/tmp/duo-uretim/quiz/src')
from son import *; O='web/assets/games/quiz/'
k=sys.argv[1]; g=yap(k,'h',bloom=.9)
if k=='bg':
    im=np.clip(g[...,:3]*g[...,3:],0,1); im=cv2.GaussianBlur(im,(0,0),.5)*-.35+im*1.35; im=np.clip(im,0,1); im=im+np.random.default_rng(1).uniform(-.5,.5,im.shape)/255*1.2; d=cv2.imencode('.webp',(np.clip(im,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])[1]; open(O+'sahne.webp','wb').write(d.tobytes()); print(len(d))
else:
    a=g[...,3]; ys,xs=np.where(a>.02); x0,x1,y0,y1=max(0,xs.min()-2),xs.max()+3,max(0,ys.min()-2),ys.max()+3; print(k,x0,x1,y0,y1,g.shape); c=(np.clip(g[y0:y1,x0:x1],0,1)*255).astype(np.uint8); d=cv2.imencode('.webp',c,[cv2.IMWRITE_WEBP_QUALITY,90])[1]; open(O+f'kursu-{k[1]}.webp','wb').write(d.tobytes()); print(len(d))
