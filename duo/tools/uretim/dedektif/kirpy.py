"""yakın plan: soluk gölge halesini kes, eşyaya göre kırp (kaynak: items_yedek)"""
import sys,os,glob,numpy as np; from PIL import Image
A='web/assets/games/detective/items/'; Y='../cache/items_yedek/'; atla=set(sys.argv[1].split(',')) if len(sys.argv)>1 else set(); t0=t1=0
for f in sorted(glob.glob(Y+'*-yakin.webp')):
    n=os.path.basename(f)[:-11]
    if n in atla: continue
    a=np.array(Image.open(f).convert('RGBA')).astype(float); al=a[...,3]; h,w=al.shape
    ys,xs=np.where(al>150); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; p=max(y1-y0,x1-x0)*.07
    # kenara doğru sönen maske: gölge yakında kalır, uzakta kaybolur
    X=np.arange(w); Yy=np.arange(h); dx=np.maximum(np.maximum(x0-X,X-x1+1),0)[None]; dy=np.maximum(np.maximum(y0-Yy,Yy-y1+1),0)[:,None]; m=np.clip(1-np.hypot(dx,dy)/p,0,1); m=m*m*(3-2*m)
    al=np.where(al<150,np.clip((al-14)/(150-14),0,1)*150,al)*m; a[...,3]=al
    c=a[max(0,int(y0-p)):int(y1+p)+1,max(0,int(x0-p)):int(x1+p)+1]; im=Image.fromarray(c.round().astype('uint8'),'RGBA'); b=im.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox(); im=im.crop(b); im.save(A+n+'-yakin.webp','WEBP',quality=90,method=6,alpha_quality=95); t0+=os.path.getsize(f); t1+=os.path.getsize(A+n+'-yakin.webp')
print(t0>>20,t1>>20)
