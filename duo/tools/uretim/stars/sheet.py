import cv2,numpy as np,json,sys
F=json.load(open('fig.json')); ids=sys.argv[2:]; C=5; S=.6; U=240
ims=[]
for id in ids:
    im=cv2.imread(f'out/{id}.webp',cv2.IMREAD_UNCHANGED).astype(np.float32); a=im[...,3:]/255; o=np.full((720,600,3),(48,18,11),np.float32)*(1-a)+im[...,:3]*a; o=np.ascontiguousarray(o); q=F[id]
    for x,y in q['E']: cv2.line(o,*[tuple(int(v) for v in (q['p'][k][0]*U+300,q['p'][k][1]*U+360)) for k in (x,y)],(120,210,255),1,cv2.LINE_AA)
    for p in q['p']: cv2.circle(o,(int(p[0]*U+300),int(p[1]*U+360)),4,(255,255,255),-1,cv2.LINE_AA)
    o=np.ascontiguousarray(np.clip(o,0,255).astype(np.uint8)); cv2.putText(o,id,(10,700),0,1,(255,255,255),2); ims.append(cv2.resize(np.clip(o,0,255).astype(np.uint8),None,fx=S,fy=S,interpolation=cv2.INTER_AREA))
while len(ims)%C: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(ims[i:i+C]) for i in range(0,len(ims),C)]))
