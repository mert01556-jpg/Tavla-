# nesne görüntülerinde temas gölgesinin dış halesini sıfıra indirir, boş kenarı kırpar (tekrar çalıştırmak zararsız: işaret dosyası)
import glob,os,json,sys,numpy as np
from PIL import Image
P='web/assets/games/detective/items/'; K='../cache/temiz.json'; Z=json.load(open(K)) if os.path.exists(K) else {}
n=0
for f in sorted(glob.glob(P+'*.webp')):
    b=os.path.basename(f); st=os.stat(f)
    if Z.get(b)==[st.st_size,int(st.st_mtime)]: continue
    im=Image.open(f).convert('RGBA'); a=np.asarray(im).astype(float); A=a[...,3]/255; lum=a[...,:3].max(-1)/255; h,w=A.shape; Y,X=np.mgrid[0:h,0:w]; ke=np.minimum(np.minimum(X,w-1-X),np.minimum(Y,h-1-Y))/(.10*max(h,w)); ke=np.clip(ke,0,1)
    golge=(A<.62)&(lum<.35); B=np.where(golge,np.clip((A-.10*(1-ke*.5))/.90,0,1)*ke**.7,A); B[B<.015]=0
    ys,xs=np.where(B>.03); 
    if not len(ys): print('BOŞ',b); continue
    x0,x1,y0,y1=max(0,xs.min()-1),min(w,xs.max()+2),max(0,ys.min()-1),min(h,ys.max()+2); a[...,3]=B*255; im=Image.fromarray(a[y0:y1,x0:x1].round().astype(np.uint8),'RGBA'); q=90
    while True:
        im.save(f,'WEBP',quality=q,method=6,alpha_quality=90)
        if os.path.getsize(f)<(42 if 'yakin' in b else 15)*1024 or q<60: break
        q-=6
    st=os.stat(f); Z[b]=[st.st_size,int(st.st_mtime)]; n+=1
json.dump(Z,open(K,'w')); print('temizlendi',n)
