import numpy as np, cv2, os
PH='/tmp/duo-uretim/art/ph/t/'
N=512
def load(n,k,flag=1):
    for e in('.jpg','.png'):
        p=PH+n+'/'+k+e
        if os.path.exists(p): return cv2.imread(p,flag)
def tile(n,crop=1.0,hue=.5,con=1.0,hp=90):
    d=load(n,'Diffuse').astype(np.float32)/255; h=load(n,'Displacement',0); h=(h if h is not None else (d.mean(2)*255)).astype(np.float32)/255
    s=int(d.shape[0]*crop); d=cv2.resize(d[:s,:s],(N,N),interpolation=cv2.INTER_AREA); h=cv2.resize(h[:int(h.shape[0]*crop),:int(h.shape[0]*crop)],(N,N),interpolation=cv2.INTER_AREA)
    pad=lambda a:cv2.copyMakeBorder(a,N,N,N,N,cv2.BORDER_WRAP); lo=cv2.GaussianBlur(pad(d),(0,0),hp)[N:2*N,N:2*N]
    d=d/np.maximum(lo,.02); l=d.mean(2,keepdims=True); d=l+(d-l)*hue; d=1+(d-1)*con
    h=h-cv2.GaussianBlur(pad(h),(0,0),40)[N:2*N,N:2*N]; h=np.clip(.5+h/(h.std()*5+1e-4),0,1)
    return np.clip(d*.5,0,1),h
rng=np.random.default_rng(1)
def neutral():
    a=np.zeros((N,N),np.float32)
    for s,k in((3,.4),(12,.35),(40,.25)): g=cv2.GaussianBlur(np.tile(rng.normal(size=(N,N)).astype(np.float32),(3,3)),(0,0),s)[N:2*N,N:2*N]; a+=k*g/g.std()
    return np.repeat((.5+a*.018)[...,None],3,2),np.clip(.5+a*.1,0,1)
def fabric():
    y,x=np.mgrid[0:N,0:N].astype(np.float32); k=2*np.pi/16
    a=np.abs(np.sin(x*k/2)); b=np.abs(np.sin(y*k/2)); ck=((x//16+y//16)%2)
    h=np.where(ck>0,a**.6*(.7+.3*np.sin(y*k/2)**2),b**.6*(.7+.3*np.sin(x*k/2)**2)); n=cv2.GaussianBlur(rng.normal(size=(N,N)).astype(np.float32),(0,0),1.2); 
    l=.36+.17*h+n*.05; return np.clip(np.repeat(l[...,None],3,2),0,1),np.clip(h,0,1)
L=[neutral(),tile('wood_floor_deck',1,.8,1.0),tile('wood_table_001',1,.9,1.1),tile('jolcham_oak_bark_01',1,.7,1.25),tile('rock_face_03',.7,.8,1.2),tile('white_plaster_02',1,.8,1.1),fabric(),tile('forrest_ground_01',1,.6,1.0),tile('leafy_grass',.75,.7,1.05,60)]
C=np.zeros((N*3,N*3,3),np.float32); H=np.zeros((N*3,N*3),np.float32)
for i,(d,h) in enumerate(L): y,x=i//3*N,i%3*N; C[y:y+N,x:x+N]=d; H[y:y+N,x:x+N]=h; print(i,d.mean((0,1)),h.mean())
cv2.imwrite('out/detail.png',(C*255).astype(np.uint8)); cv2.imwrite('out/detail_h.png',(H*255).astype(np.uint8))
