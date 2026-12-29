import cv2,glob,os
for f in sorted(glob.glob('/home/user/Tavla-/duo/web/assets/art/**/*.*',recursive=True)):
    if f.endswith('json'): continue
    i=cv2.imread(f,-1); a=i[...,3] if i.shape[2]==4 else None; e=[int(a[0].max()),int(a[-1].max()),int(a[:,0].max()),int(a[:,-1].max())] if a is not None else ''; print(f.split('/art/')[1],i.shape,os.path.getsize(f)//1000,'KB edge',e)
