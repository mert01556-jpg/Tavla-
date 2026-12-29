import numpy as np, cv2
N=512
def tile(n,crop,hue,con,hp=90,rot=0,scale=1):
    d=cv2.imread(f'ph/{n}/diff.jpg').astype(np.float32)/255; h=cv2.imread(f'ph/{n}/disp.jpg',0).astype(np.float32)/255
    if rot: d=np.rot90(d,rot).copy(); h=np.rot90(h,rot).copy()
    s=int(d.shape[0]*crop); d=cv2.resize(d[:s,:s],(N,N),interpolation=cv2.INTER_AREA); h=cv2.resize(h[:s,:s],(N,N),interpolation=cv2.INTER_AREA)
    pad=lambda a:cv2.copyMakeBorder(a,N,N,N,N,cv2.BORDER_WRAP); lo=cv2.GaussianBlur(pad(d),(0,0),hp)[N:2*N,N:2*N]; d=d/np.maximum(lo,.02); l=d.mean(2,keepdims=True); d=l+(d-l)*hue; d=1+(d-1)*con
    h=h-cv2.GaussianBlur(pad(h),(0,0),60)[N:2*N,N:2*N]; h=np.clip(.5+h/(h.std()*5+1e-4),0,1); return np.clip(d*.5,0,1),h
L=[tile('red_brick_03',1,.35,1.0),tile('clay_roof_tiles_02',1,.12,1.0),tile('thatch_roof_angled',1,.5,.9)]
L[1]=(np.clip(L[1][0]*(.55+.75*L[1][1][...,None]),0,1),L[1][1])
cv2.imwrite('shot/det2.png',np.concatenate([(np.concatenate([d for d,_ in L],1)*255),np.repeat(np.concatenate([h for _,h in L],1)[...,None]*255,3,2)],0).astype(np.uint8))
cv2.imwrite('out/d2.png',(np.concatenate([d for d,_ in L],1)*255).astype(np.uint8)); cv2.imwrite('out/d2h.png',(np.concatenate([h for _,h in L],1)*255).astype(np.uint8))
