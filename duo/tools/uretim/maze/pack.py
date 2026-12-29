import numpy as np, cv2, os
S='/tmp/duo-uretim/maze/tex/'; O='web/assets/games/maze/'
def rd(p,g=False,n=1024):
    im=cv2.imread(S+p,cv2.IMREAD_GRAYSCALE if g else cv2.IMREAD_COLOR); return cv2.resize(im,(n,n),interpolation=cv2.INTER_AREA).astype(np.float32)/255
def flat(l,s=60):  # büyük ölçekli ton farkını al, ortalama .5
    b=cv2.GaussianBlur(np.tile(l,(3,3)),(0,0),s)[l.shape[0]:2*l.shape[0],l.shape[1]:2*l.shape[1]]; return l-b
def nrm(x,k): return np.clip(.5+x/(x.std()+1e-6)*k,0,1)
def pack(name,diff,nor,h,size,k,q):
    d=rd(diff,n=size); l=d@np.array([.11,.59,.3],np.float32); n=rd(nor,n=size); hh=rd(h,True,size)
    # R: ton ayrıntısı, G/B: normal xy. (h ayrı dokuda)
    r=nrm(flat(l,size/12),k); out=np.dstack([n[:,:,1],n[:,:,2],r]) # BGR: B=ny(G kanalı), G=nx(R kanalı), R=ton
    cv2.imwrite(O+name,(out*255).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q]); return l,hh
_,h1=pack('kaya.webp','p_rock_face_03.jpg','n_rock_face_03.jpg','h_rock_face_03.jpg' if os.path.exists(S+'h_rock_face_03.jpg') else 'h_rock_face_03.png',512,.17,84)
hp=[f for f in os.listdir(S) if f.startswith('h_grey')][0]
_,h2=pack('zemin.webp','p_grey_stone_path.jpg','n_grey_stone_path.jpg',hp,1024,.15,80)
# yardımcı doku: R yosun kadifesi, G döşenebilir bulut gürültüsü, B zemin derz (yükseklik)
n=512; rs=np.random.RandomState(4)
def fbm(n,o0,o1):
    t=np.zeros((n,n),np.float32);a=1
    for o in range(o0,o1):
        c=2**o; g=rs.rand(c,c).astype(np.float32); g=np.pad(g,2,mode='wrap'); u=cv2.resize(g,None,fx=n/c,fy=n/c,interpolation=cv2.INTER_CUBIC); s=int(2*n/c); t+=a*u[s:s+n,s:s+n]; a*=.55
    return (t-t.min())/(t.max()-t.min())
m=rd('p_concrete_moss.jpg',n=n)@np.array([.11,.59,.3],np.float32); moss=np.clip(nrm(flat(m,30),.13)*.6+fbm(n,5,9)*.4,0,1)
hz=cv2.resize(h2,(n,n),interpolation=cv2.INTER_AREA); hz=(hz-np.percentile(hz,1))/(np.percentile(hz,99)-np.percentile(hz,1))
cv2.imwrite(O+'yosun.webp',(np.clip(np.dstack([hz,fbm(n,2,8),moss]),0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
