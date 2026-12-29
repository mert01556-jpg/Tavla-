import cv2,numpy as np
P='/tmp/duo-uretim/secrets/'; O='web/assets/games/secrets/'
rng=np.random.default_rng(1); W,H=840,1176
def blur(a,s): return cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
lin=cv2.imread(P+'ph/rough_linen/Displacement.jpg',0).astype(np.float32)/255; lin=cv2.resize(lin,(1500,1500),interpolation=cv2.INTER_AREA)[:H,:W]; lin=(lin-blur(lin,30)); lin/=lin.std()
def nrm(h,k): gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3); gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3); n=np.stack([-gx*k,-gy*k,np.ones_like(h)],-1); return n/np.linalg.norm(n,axis=-1,keepdims=True)
L=np.array([-.5,-.62,.62]); L/=np.linalg.norm(L); HV=(L+np.array([0,0,1])); HV/=np.linalg.norm(HV)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); 
rr=np.minimum.reduce([xx,yy,W-1-xx,H-1-yy]); 
def round_alpha(r=46):
    qx=np.abs(xx-W/2+.5)-(W/2-r); qy=np.abs(yy-H/2+.5)-(H/2-r); d=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r; return np.clip(.5-d,0,1),-d
AL,ED=round_alpha()
def back(k,col,out,foil=((.42,.24,.08),(.98,.78,.42),(1.,.95,.74))):
    m=cv2.imread(P+f'm/b_{k}.png',0).astype(np.float32)/255
    h=lin*.05-blur(m,1.2)*1.4; n=nrm(h,.55); dif=np.clip((n@L),0,1)/L[2]; sp=np.clip(n@HV,0,1)**26
    big=blur(rng.normal(0,1,(H,W)),60); big/=np.abs(big).max(); base=np.array(col)*(.82+.16*big[...,None])*(1.18-.42*(np.hypot((xx-W*.38)/W,(yy-H*.3)/H))[...,None])
    im=base*(dif[...,None]**1.4)+sp[...,None]*.10
    # varak
    g=np.clip(.5+.32*np.sin((xx*.55+yy)*.0062+1)+.22*np.sin((xx-yy*.4)*.013)+.10*big+ (n[...,0]*-1.5+n[...,1]*-1.5)*.5+rng.normal(0,.035,(H,W)),0,1)[...,None]
    a,b,c=map(np.array,foil); fo=np.where(g<.5,a+(b-a)*g*2,b+(c-b)*(g-.5)*2)
    wear=np.clip(.93+blur(rng.normal(0,1,(H,W)),1.6)*1.1,.55,1); M=(np.clip(blur(m,.6),0,1)*wear)[...,None]; im=im*(1-M)+fo*M
    edge=np.clip(ED/7,0,1); im*= (.62+.38*edge)[...,None]; im+= (np.exp(-((ED-3)/2.2)**2)*.12*np.clip(-(xx/W+yy/H-1),0,1))[...,None]
    im=np.clip(im,0,1); rgba=np.dstack([im[...,::-1]*255,AL*255]).astype(np.uint8); rgba=cv2.resize(rgba,(420,588),interpolation=cv2.INTER_AREA); cv2.imwrite(P+f'r/{out}.png',rgba); cv2.imwrite(O+f'{out}.webp',rgba,[cv2.IMWRITE_WEBP_QUALITY,74])
C=dict(D=(.075,.15,.36),C=(.46,.045,.12),X=(.20,.08,.31),w=(.58,.24,.09),k=(.05,.32,.33),e=(.06,.12,.33),r=(.52,.05,.16),h=(.25,.16,.45),o=(.17,.33,.17),g=(.055,.06,.16),n=(.55,.11,.07),mm=(.11,.075,.055))
if __name__=='__main__':
    for k,c in C.items(): back(k,c,'back-'+dict(mm='m').get(k,k) if k not in 'DCX' else 'pile-'+k.lower())
    # kâğıt
    W2,H2=720,1008; f=np.zeros((H2,W2),np.float32)
    for i in range(2600): x,y=rng.uniform(0,W2),rng.uniform(0,H2); a=rng.uniform(0,6.28); l=rng.uniform(6,34); c=rng.uniform(-.5,.5); pts=np.array([[x+l*t*np.cos(a+c*t),y+l*t*np.sin(a+c*t)] for t in np.linspace(0,1,6)],np.int32); cv2.polylines(f,[pts],False,float(rng.uniform(-1,1)),1,cv2.LINE_AA)
    no=rng.normal(0,1,(H2,W2)); h=blur(no,1.1)*2.2+blur(no,3)*4+f*.35; n=nrm(h.astype(np.float32),.026); lit=np.clip(n@L,0,1)/L[2]
    b1=blur(rng.normal(0,1,(H2,W2)),90); b1/=np.abs(b1).max(); b2=blur(rng.normal(0,1,(H2,W2)),22); b2/=np.abs(b2).max()
    y2,x2=np.mgrid[0:H2,0:W2].astype(np.float32); e=np.minimum.reduce([x2,y2,W2-1-x2,H2-1-y2])+b2*16; vg=np.clip(e/90,0,1)**.6
    col=np.array([.965,.905,.79])*(1+.03*b1[...,None]+.02*b2[...,None])*(lit[...,None]*.5+.5); burn=np.array([.80,.62,.42]); col=col*(vg[...,None]*.42+.58)+burn*col*(1-vg[...,None])*.42; col+=f[...,None]*.012
    im=(np.clip(col,0,1)[...,::-1]*255).astype(np.uint8); cv2.imwrite(P+'r/paper.png',im); cv2.imwrite(O+'paper.webp',cv2.resize(im,(600,840),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,80])
    # deri döşeme
    d=cv2.imread(P+'ph/leather_red_02/Displacement.jpg',0).astype(np.float32)/255; d=cv2.resize(d,(512,512),interpolation=cv2.INTER_AREA); n=nrm(d*.8,1.1); l=np.clip(n@L,0,1)/L[2]; sp=np.clip(n@HV,0,1)**18
    im=np.array([.30,.075,.10])*(l[...,None]**1.5)+sp[...,None]*.045; cv2.imwrite(O+'leather.webp',(np.clip(im,0,1)[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78]); cv2.imwrite(P+'r/leather.png',(np.clip(im,0,1)[...,::-1]*255).astype(np.uint8))
