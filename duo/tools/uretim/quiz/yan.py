import sys,cv2,numpy as np
o=sys.argv[1]; ims=[cv2.imread(f) for f in sys.argv[2:]]; h=min(i.shape[0] for i in ims); ims=[cv2.resize(i,(int(i.shape[1]*h/i.shape[0]),h),interpolation=cv2.INTER_AREA) for i in ims]; cv2.imwrite(o,np.hstack(ims))
