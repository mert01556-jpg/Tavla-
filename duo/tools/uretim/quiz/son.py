import sys; sys.dont_write_bytecode=True; sys.path.insert(0,'/tmp/duo-uretim/art/src')
from post import *
D='/tmp/duo-uretim/quiz/out/'
def yap(k,q,**kw): g=grade(D+f'{k}_{q}.npy',**kw); return g
if __name__=='__main__':
    k,q=sys.argv[1:3]; g=yap(k,q,bloom=.9); im=g[...,:3]*g[...,3:]+(0 if k=='bg' else .1)*(1-g[...,3:]); cv2.imwrite(D+f'{k}_{q}.png',(np.clip(im,0,1)*255).astype(np.uint8))
