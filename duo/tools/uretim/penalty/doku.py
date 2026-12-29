import numpy as np, cv2
O='web/assets/games/penalty/'
rs=np.random.RandomState(4); S=1024; im=np.zeros((S,S,3),np.float32)+np.array([.10,.20,.11])
n=26000
for i in range(n):
    q=i/n; x,y=rs.rand(2)*S; a=rs.normal(-np.pi/2,.75); L=rs.uniform(16,38); w=rs.choice([1,2,2,3]); base=np.array([.14,.36,.15]) if rs.rand()<.55 else np.array([.20,.46,.18]); 
    if rs.rand()<.06: base=np.array([.42,.56,.24])
    v=(.45+.55*q)*rs.uniform(.75,1.2); bend=rs.normal(0,.35); pts=[]; px,py,aa=x,y,a
    for k in range(4): pts.append((px,py,k/3)); px+=np.cos(aa)*L/3; py+=np.sin(aa)*L/3; aa+=bend/3
    for ox in(-S,0,S):
        for oy in(-S,0,S):
            if not(-50<x+ox<S+50 and -50<y+oy<S+50): continue
            for k in range(3):
                t=pts[k][2]; c=base*v*(.55+.75*t); cv2.line(im,(int((pts[k][0]+ox)*16),int((pts[k][1]+oy)*16)),(int((pts[k+1][0]+ox)*16),int((pts[k+1][1]+oy)*16)),c.tolist(),max(1,w-(k==2)),cv2.LINE_AA,4)
im=np.clip(im,0,1); im=cv2.resize(im,(512,512),interpolation=cv2.INTER_AREA); im=im/ im.mean((0,1))*np.array([.5,.5,.5])*.9; im=np.clip(im,0,1)
cv2.imwrite(O+'cim.webp',(im[...,::-1]*255).astype('uint8'),[cv2.IMWRITE_WEBP_QUALITY,82]); print(im.std())
