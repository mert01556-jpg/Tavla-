import cv2,sys,numpy as np
o=sys.argv[1]; L=[cv2.imread(f) for f in sys.argv[2:]]; h=max(i.shape[0] for i in L); L=[cv2.copyMakeBorder(i,0,h-i.shape[0],0,6,cv2.BORDER_CONSTANT) for i in L]; cv2.imwrite(o,np.hstack(L))
