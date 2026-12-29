import cv2,numpy as np,os,sys
S='/tmp/claude-0/s/958485513561/scratchpad'; W=S+'/art/av'; os.makedirs(W,exist_ok=True)
im=cv2.imread(S+'/ref/baglan.jpg'); K=4
def cut(name,c,r,fgpts,bgpolys,fgpoly):
    x0,y0=c[0]-r,c[1]-r
    a=im[y0:y0+2*r,x0:x0+2*r]
    a=cv2.resize(a,None,fx=K,fy=K,interpolation=cv2.INTER_LANCZOS4)
    m=np.full(a.shape[:2],cv2.GC_PR_BGD,np.uint8)
    P=lambda p:(np.array([[(x-x0)*K,(y-y0)*K] for x,y in p])).astype(np.int32)
    cv2.fillPoly(m,[P(fgpoly)],cv2.GC_PR_FGD)
    for p in fgpts: cv2.fillPoly(m,[P(p)],cv2.GC_FGD)
    for p in bgpolys: cv2.fillPoly(m,[P(p)],cv2.GC_BGD)
    bg=np.zeros((1,65));fg=np.zeros((1,65))
    b=cv2.bilateralFilter(a,9,25,9)
    cv2.grabCut(b,m,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
    k=((m==1)|(m==3)).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(k); i=1+np.argmax(st[1:,4]); k=(l==i).astype(np.uint8)
    # fill holes
    n,l,st,_=cv2.connectedComponentsWithStats(1-k)
    for j in range(1,n):
        if st[j,4]<9000: k[l==j]=1
    k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    al=cv2.GaussianBlur(k.astype(np.float32),(0,0),2.2); al=np.clip((al-.5)*2.2,0,1); 
    np.savez(f'{W}/{name}.npz',a=a,al=al)
    v=a*al[...,None]+np.array([60,220,60])*(1-al[...,None]); cv2.imwrite(f'{W}/{name}_cut.png',v.astype(np.uint8))
# crops: slightly generous
cut('can',(205,622),98,
 [[(160,560),(230,552),(255,590),(248,650),(215,685),(170,640),(155,600)],[(178,665),(212,680),(212,712),(170,712)],[(163,689),(150,697),(133,707),(132,719),(245,719),(230,703),(212,690),(200,706),(175,706)]],
 [[(107,524),(130,524),(134,610),(107,610)],[(248,622),(275,622),(262,675),(232,690),(247,650)],[(252,680),(303,660),(303,719),(262,719)],[(274,524),(303,524),(303,700),(274,680)],[(107,620),(150,650),(158,680),(130,703),(107,719)]],
 [(136,540),(255,540),(275,600),(250,660),(225,690),(262,719),(130,719),(130,706),(165,688),(162,655),(136,620)])
cut('elif',(546,634),98,
 [[(490,580),(530,556),(575,565),(600,620),(605,680),(560,700),(500,640)],[(530,690),(575,690),(590,730),(520,730)],[(500,650),(520,680),(505,695),(490,680)]],
 [[(448,536),(480,536),(478,640),(476,732),(448,732)],[(604,536),(644,536),(644,640),(620,600)],[(628,640),(644,640),(644,732),(626,732)]],
 [(478,600),(500,552),(560,548),(598,580),(618,680),(614,732),(486,732),(478,680)])
