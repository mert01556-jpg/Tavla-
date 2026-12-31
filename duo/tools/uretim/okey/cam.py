import math,sys,os
import numpy as np
P=np.array([0,18.2,8.0]); T=np.array([0,0,0.0]); YAN=os.environ.get('YAN')=='1'; HW=.49 if YAN else 5.35/ np.linalg.norm(P-T); AS=2.0 if YAN else 1080/2460   # YAN=1: yan ekran kadrajı (aynı bakış, geniş açı)
f=(T-P)/np.linalg.norm(T-P); r=np.array([1,0,0]); u=np.cross(r,f)
def pr(x,y,z,W=390,H=None,off=0):
    H=W/AS
    d=np.array([x,y,z])-P; k=d@f; return (W/2+ (d@r)/k/HW*W/2, H/2-(d@u)/k/HW*W/2+off, W/2/k/HW)
if __name__=='__main__':
    print('hfov',2*math.degrees(math.atan(HW)),'vfov',2*math.degrees(math.atan(HW/AS)))
    for z in (-14,-13,-12,-11,-9,-7,-5,-3,-1,1,3,5,7,8): print(z,[round(v,1) for v in pr(1,0,z)],'yarı en',round(195/pr(0,0,z)[2],2))
