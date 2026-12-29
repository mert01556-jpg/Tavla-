import cv2,numpy as np,os
S='/tmp/claude-0/s/958485513561/scratchpad'; W=S+'/art/av'; O='/home/user/Tavla-/duo/web/assets/art/avatars'; os.makedirs(O,exist_ok=True)
def load(n): d=np.load(f'{W}/{n}.npz'); return d['a'].astype(np.float32)/255,d['al'].astype(np.float32)
N=784
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)/N
hexc=lambda s:np.array([int(s[i:i+2],16) for i in (5,3,1)],np.float32)/255
def bg(c1,c2,glow,side):
    g=c1*(1-yy[...,None])+c2*yy[...,None]
    r=np.exp(-(((xx-.5)**2+(yy-.42)**2)/.12)); g=g+r[...,None]*(glow-g)*.55
    rng=np.random.default_rng(3+side)
    for i in range(9):
        x,y,s=rng.random(),rng.random()*.6,rng.uniform(.004,.03)
        d=np.sqrt((xx-x)**2+(yy-y)**2); g=g+(np.clip((s-d)/.004,0,1)*.10)[...,None]
    return g
def comp(a,al,b,rimc=None):
    # decontaminate the edge: shrink alpha slightly
    al=np.clip((cv2.GaussianBlur(al,(0,0),1.5)-.25)/.7,0,1)
    r_=np.roll(al,14,0); r_[:14]=0; sh=cv2.GaussianBlur(r_,(0,0),22)*.32
    b=b*(1-sh[...,None])
    halo=cv2.GaussianBlur(al,(0,0),9)*(1-al)
    b=b+halo[...,None]*.35*(hexc('#ffffff')-b)
    return a*al[...,None]+b*(1-al[...,None])
def poly(p,blur=3):
    m=np.zeros((N,N),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],255); return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),blur)
def lab(a): return cv2.cvtColor(np.clip(a,0,1),cv2.COLOR_BGR2Lab)
def unlab(l): return np.clip(cv2.cvtColor(l.astype(np.float32),cv2.COLOR_Lab2BGR),0,1)
def recol(a,m,target,lgain=1,lgam=1,keep=.35,loff=0):
    l=lab(a); t=lab(np.full((1,1,3),target,np.float32))[0,0]
    n=l.copy(); w=m>.5; mean=l[w].mean(0)
    L=(l[...,0]-mean[0])*lgain+t[0]+loff
    n[...,0]=L; n[...,1]=t[1]*np.clip(L/max(t[0],1),.35,1.4)+(l[...,1]-mean[1])*keep; n[...,2]=t[2]*np.clip(L/max(t[0],1),.35,1.4)+(l[...,2]-mean[2])*keep
    m=m[...,None]; return a*(1-m)+unlab(n)*m
def out(n,img,crop=(0,0,784)):
    x,y,s=crop; img=img[y:y+s,x:x+s]
    r=cv2.resize((np.clip(img,0,1)*255).astype(np.uint8),(256,256),interpolation=cv2.INTER_AREA)
    r=cv2.addWeighted(r,1.25,cv2.GaussianBlur(r,(0,0),1),-.25,0)
    cv2.imwrite(f'{O}/{n}.webp',r,[cv2.IMWRITE_WEBP_QUALITY,90]); return r
def fixshoulder(a,al):
    # extend Can's cropped left sleeve so the bust reads complete
    b=a.copy(); 
    return a,al
can,cal=load('can'); eli,eal=load('elif')
_s=poly([(80,790),(80,735),(215,662),(262,712),(330,752),(330,790)],6)*np.clip((300-xx*N)/140,0,1)*.85
can=recol(can,_s,hexc('#5b8db4'),lgain=.45,keep=.1)
R=[]
R.append(out('can',comp(can,cal,bg(hexc('#7d9df0'),hexc('#4fb6e6'),hexc('#b9e4ff'),0)),(20,24,752)))
R.append(out('elif',comp(eli,eal,bg(hexc('#d58ae8'),hexc('#ff8fb4'),hexc('#ffd3e8'),1)),(16,16,752)))
# hair masks
def hairmask(a,al,face,sweat):
    hsv=cv2.cvtColor(np.clip(a,0,1),cv2.COLOR_BGR2HSV)
    sk=np.clip((hsv[...,2]-.80)/.06,0,1); v=1-sk
    fp=poly(face,3)*np.clip((yy*N-352)/14,0,1); m=v*al*(1-fp)*(1-sweat)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9))); return cv2.GaussianBlur(m,(0,0),1.5)
sw=poly([(95,790),(95,735),(215,662),(262,700),(330,748),(400,745),(432,700),(418,662),(520,700),(610,790)],2)
face=[(182,420),(235,500),(262,560),(270,700),(420,700),(420,655),(480,650),(560,500),(575,400),(510,335),(500,350),(430,330),(345,290),(310,370),(275,465),(240,410),(205,395)]
hm=hairmask(can,cal,face,sw)
# ear stays skin
hm*=1-poly([(178,440),(195,395),(240,400),(262,470),(255,515),(215,500)],3)
d=recol(can,hm,hexc('#2a2533'),lgain=.8,keep=.2)
d=recol(d,sw*cal,hexc('#4fae8d'),lgain=1.0,keep=.2)
skin=cal*(1-hm)*(1-sw); 
l=lab(d); l2=l.copy(); l2[...,0]=l[...,0]*.93; l2[...,2]=l[...,2]+3; w=(skin*(l[...,0]>45))[...,None]; d=d*(1-w)+unlab(l2)*w
ov=(d*255).astype(np.uint8).copy(); T=16
def el(img,c,r,ang,col,th): cv2.ellipse(img,(int(c[0]*T),int(c[1]*T)),(int(r[0]*T),int(r[1]*T)),ang,0,360,col,th,cv2.LINE_AA,4)
ln=lambda img,p,col,th: cv2.polylines(img,[(np.array(p)*T).astype(np.int32)],False,col,th,cv2.LINE_AA,4)
tint=ov.copy()
for c,r in (((374,437),(68,63)),((524,441),(47,61))): el(tint,c,r,0,(255,240,225),-1)
ov=cv2.addWeighted(ov,.88,tint,.12,0)
for col,th,dy in (((38,30,34),13,0),((92,78,120),4,-3)):
    for c,r in (((374,437),(68,63)),((524,441),(47,61))): el(ov,(c[0],c[1]+dy),r,0,col,th)
    ln(ov,[(442,428+dy),(458,418+dy),(477,428+dy)],col,th); ln(ov,[(306,428+dy),(250,420+dy),(226,424+dy)],col,th)
for x in (346,508): ln(ov,[(x,412),(x+22,398)],(255,255,255),5)
d=ov.astype(np.float32)/255
gl=np.zeros((N,N),np.uint8)
for c,r in (((374,437),(68,63)),((524,441),(47,61))): el(gl,c,r,0,255,13)
cal2=np.maximum(cal,(gl/255.).astype(np.float32))
R.append(out('deniz',comp(d,cal2,bg(hexc('#5a6fd8'),hexc('#3fd0bd'),hexc('#b8f5e6'),2))[:,::-1],(12,24,752)))
# Mira
sw=poly([(150,790),(158,745),(205,690),(290,660),(318,700),(395,725),(450,715),(448,740),(480,784),(510,760),(560,690),(585,655),(650,690),(700,780)],2)
face=[(195,400),(215,500),(280,590),(330,612),(358,640),(330,690),(400,720),(450,700),(490,600),(490,480),(560,460),(565,380),(530,355),(510,430),(480,430),(500,340),(420,320),(340,335),(320,310),(250,230),(215,290)]
hm=hairmask(eli,eal,face,sw*0)
hs=cv2.cvtColor(eli,cv2.COLOR_BGR2HSV); hm=np.maximum(hm,np.clip((.8-hs[...,2])/.1,0,1)*eal*poly([(110,150),(330,60),(250,230),(185,350),(195,440),(160,560),(200,680),(130,690)],4)*(1-poly(face,3))); hm*=1-sw*(cv2.cvtColor(eli,cv2.COLOR_BGR2HSV)[...,2]>.62)
hm=cv2.GaussianBlur(hm.astype(np.float32),(0,0),1.5)
m=recol(eli,hm,hexc('#a8492a'),lgain=1.25,keep=.3)
m=recol(m,sw*eal*(1-hm),hexc('#f3dfc0'),lgain=.95,keep=.15)
ov=(np.clip(m,0,1)*255).astype(np.uint8); fr=ov.copy(); rng=np.random.default_rng(5)
for cx,cy,rx in ((262,462,36),(415,470,48)):
    for i in range(11): cv2.circle(fr,(int((cx+rng.normal()*rx*.55)*T),int((cy+rng.normal()*10)*T)),int(rng.uniform(2.2,3.8)*T),(70,100,185),-1,cv2.LINE_AA,4)
ov=cv2.addWeighted(ov,.45,fr,.55,0)
def flower(img,c,s,rot):
    for k,(col,ex) in enumerate((((60,40,90),5),((235,238,255),0))):
        for i in range(5):
            t=rot+i*72; p=(c[0]+np.cos(np.radians(t))*s*.62,c[1]+np.sin(np.radians(t))*s*.62)
            cv2.ellipse(img,(int(p[0]*T),int(p[1]*T)),(int((s*.55+ex)*T),int((s*.43+ex)*T)),t,0,360,col,-1,cv2.LINE_AA,4)
    for i in range(5):
        t=np.radians(rot+i*72); ln(img,[(c[0]+np.cos(t)*s*.3,c[1]+np.sin(t)*s*.3),(c[0]+np.cos(t)*s*.75,c[1]+np.sin(t)*s*.75)],(200,190,250),3)
    cv2.circle(img,(int(c[0]*T),int(c[1]*T)),int(s*.3*T),(60,40,90),-1,cv2.LINE_AA,4); cv2.circle(img,(int(c[0]*T),int(c[1]*T)),int(s*.24*T),(90,200,255),-1,cv2.LINE_AA,4)
flower(ov,(548,318),46,-20)
m=ov.astype(np.float32)/255
R.append(out('mira',comp(m,eal,bg(hexc('#8f7bea'),hexc('#ffb27a'),hexc('#ffe6c9'),3))[:,::-1],(16,16,752)))
cv2.imwrite(W+'/sheet.png',np.hstack(R))
