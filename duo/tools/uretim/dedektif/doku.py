"""belge dokuları: hepsi kendi çizimimiz; yazılar bilerek okunaksız"""
import numpy as np,cv2,os
DT='/tmp/duo-uretim/dedektif/cache/dk_'
H=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],float)
INK='#1f2a4a'; SEP='#4a2f1f'; RED='#a8242c'; KAR='#26242a'
def base(W,Hh,col='#efe4c8',seed=1,age=.5,grid=None,kenar=.35):
    r=np.random.default_rng(seed); n=lambda s:cv2.resize(r.random((s,s)).astype(np.float32),(W,Hh),interpolation=cv2.INTER_CUBIC); I=np.ones((Hh,W,3))*H(col); I*=(1-.10*age+.16*age*(n(6)-.5)*2*.6+.05*(n(40)-.5))[...,None]; Y,X=np.mgrid[0:Hh,0:W]; e=np.minimum(np.minimum(X,W-X),np.minimum(Y,Hh-Y)); I*=(1-kenar*age*np.exp(-e/28.))[...,None]*np.array([.94,.98,1]); I+=r.normal(0,2.2,(Hh,W,1)); return np.clip(I,0,255).astype(np.uint8).copy()
def el(I,x0,x1,y,h,col=INK,seed=0,t=None,k=.85):
    """el yazısı taklidi: kelime kelime dalgalı çizgi"""
    r=np.random.default_rng(seed); x=x0; c=H(col).tolist(); t=t or max(1,int(h/11))
    while x<x1-h:
        w=r.uniform(1.2,4.2)*h; w=min(w,x1-x); n=int(w/(h*.16)); ph=r.uniform(0,6); xs=np.linspace(x,x+w,n*4+2); u=(xs-x)/h; ys=np.sin(u*r.uniform(8,12)+ph)*h*.20+np.sin(u*3.1+ph*2)*h*.09
        for _ in range(int(w/h*.8)): q=r.integers(0,len(xs)); ys=ys-np.exp(-((xs-xs[q])/(h*.10))**2)*h*r.choice([.55,.6,-.5])
        cv2.polylines(I,[np.stack([xs,y+ys],1).astype(np.int32)],False,c,t,cv2.LINE_AA); 
        if r.random()<.35: cv2.circle(I,(int(x+w*.6),int(y-h*.55)),max(1,t),c,-1,cv2.LINE_AA)
        x+=w+h*.55
def bas(I,x0,x1,y,h,col=KAR,seed=0):
    """matbaa yazısı taklidi: anlamsız küçük harf biçimleri"""
    r=np.random.default_rng(seed); x=x0; c=H(col).tolist(); t=max(1,int(h/7))
    while x<x1-h*.6:
        for _ in range(r.integers(2,9)):
            if x>x1-h*.6: break
            w=h*.52; k=r.integers(6); a=(int(x),int(y)); b=(int(x+w),int(y-h*.7))
            if k==0: cv2.ellipse(I,(int(x+w/2),int(y-h*.35)),(int(w*.42),int(h*.32)),0,0,360,c,t,cv2.LINE_AA)
            elif k==1: cv2.line(I,(a[0],a[1]),(a[0],b[1]),c,t); cv2.line(I,(a[0],int(y-h*.35)),(b[0],int(y-h*.35)),c,t); cv2.line(I,(b[0],a[1]),(b[0],int(y-h*.35)),c,t)
            elif k==2: cv2.line(I,(int(x+w/2),a[1]),(int(x+w/2),int(y-h)),c,t)
            elif k==3: cv2.ellipse(I,(int(x+w/2),int(y-h*.35)),(int(w*.42),int(h*.32)),0,40,320,c,t,cv2.LINE_AA)
            elif k==4: cv2.polylines(I,[np.array([[a[0],b[1]],[int(x+w/2),a[1]],[b[0],b[1]]])],False,c,t,cv2.LINE_AA)
            else: cv2.line(I,a,(a[0],b[1]),c,t); cv2.line(I,(b[0],a[1]),(b[0],b[1]),c,t); cv2.line(I,(a[0],b[1]),(b[0],b[1]),c,t)
            x+=h*.66
        x+=h*.5
def par(I,x0,x1,y0,y1,h,f=el,col=INK,seed=0,gap=1.7):
    y=y0; k=0
    while y<y1: f(I,x0,x1-(0 if (k+1)%4 else (x1-x0)*.35),y,h,col,seed*97+k); y+=h*gap; k+=1
def damga(I,x,y,r,col='#a8242c',seed=0,a=.75):
    L=I.copy(); c=H(col).tolist(); cv2.circle(L,(x,y),r,c,max(2,r//12),cv2.LINE_AA); cv2.circle(L,(x,y),int(r*.72),c,max(1,r//22),cv2.LINE_AA)
    for i in range(18): t=i/18*6.28; p=(int(x+r*.86*np.cos(t)),int(y+r*.86*np.sin(t))); cv2.circle(L,p,max(1,r//18),c,-1,cv2.LINE_AA)
    P=np.array([[x+r*.5*(1 if k%2==0 else .42)*np.sin(k*np.pi/5),y-r*.5*(1 if k%2==0 else .42)*np.cos(k*np.pi/5)] for k in range(10)],np.int32); cv2.fillPoly(L,[P],c,cv2.LINE_AA); q=np.random.default_rng(seed).random((I.shape[0]//3+1,I.shape[1]//3+1)).astype(np.float32); q=cv2.resize(q,(I.shape[1],I.shape[0]))[...,None]; I[:]=(I*(1-a*(q>.25))+L*a*(q>.25)).astype(np.uint8)
def leke(I,x,y,r,col='#6a3a1a',a=.35,halka=True):
    Y,X=np.mgrid[0:I.shape[0],0:I.shape[1]]; d=np.hypot(X-x,Y-y)+6*np.sin(np.arctan2(Y-y,X-x)*5); m=np.exp(-((d-r)/(r*.07))**2) if halka else (d<r)*(.7+.3*(d/r)**3); I[:]=(I*(1-a*m[...,None])+H(col)*a*m[...,None]).astype(np.uint8)
def kat(I,xs=(),ys=()):
    h,w=I.shape[:2]; m=np.ones((h,w),np.float32)
    for x in xs: X=np.arange(w); m*=(1-.22*np.exp(-((X-x*w)/3.)**2)+.10*np.exp(-((X-x*w-5)/4.)**2))[None]
    for y in ys: Y=np.arange(h); m*=(1-.22*np.exp(-((Y-y*h)/3.)**2)+.10*np.exp(-((Y-y*h-5)/4.)**2))[:,None]
    I[:]=np.clip(I*m[...,None],0,255).astype(np.uint8)
def barkod(I,x,y,w,h,seed=0):
    r=np.random.default_rng(seed); q=x
    while q<x+w: t=int(r.integers(1,5)); cv2.rectangle(I,(q,y),(q+t,y+h),(35,32,32),-1); q+=t+int(r.integers(2,6))
def manzara(I,x,y,w,h,seed=0,sepya=False):
    r=np.random.default_rng(seed); Y,X=np.mgrid[0:h,0:w]/float(h); a=w/h; c1,c2=[('#3f6f9a','#f0c890'),('#26345a','#e88a6a'),('#7fb0c8','#f3e6c8')][seed%3]; t=(Y/.6).clip(0,1)[...,None]; P=H(c1)*(1-t)+H(c2)*t
    P[((X-a*.72)**2+(Y-.24)**2)<.006]=(220,245,255)
    for k,(c,b) in enumerate((('#5a6a8a',.46),('#3a4a5a',.56))): l=b-.12*np.abs(np.sin(X[0]*(3+k)+seed))-.03*np.sin(X[0]*17); P=np.where((Y>l[None])[...,None],H(c),P)
    P=np.where((Y>.64)[...,None],H('#1f5a72')*(.85+.3*(np.sin(Y*140+np.sin(X*30))>.5))[...,None],P)
    for q in(.25,.55): hx=q*a; P=np.where(((abs(X-hx)<.05*a)&(Y>.42)&(Y<.64))[...,None],H('#d8b890'),P); P=np.where(((abs(X-hx)<(Y-.30)*.55)&(Y>.30)&(Y<.42))[...,None],H('#8a3a2a'),P)
    if seed%2==0: P=np.where((((X-a*.8)**2/.02+(Y-.70)**2/.0016)<1)[...,None],H('#7a2f1f'),P); P=np.where(((X>a*.8)&(X<a*.8+(Y-.40)*.4)&(Y>.40)&(Y<.67))[...,None],H('#f2ede0'),P)
    if sepya: g=P.mean(-1,keepdims=True); P=g*np.array([.62,.80,.98])+12
    I[y:y+h,x:x+w]=np.clip(P+r.normal(0,4,P.shape),0,255).astype(np.uint8)
def kisi(I,x,y,w,h,kim,sepya=False,bg='#7a8a92'):
    """kitaplıktaki kurgusal karakterlerden vesikalık"""
    from PIL import Image
    P=np.ones((h,w,3))*H(bg)*np.linspace(1.12,.75,h)[:,None,None]; f='web/assets/games/detective/people/%s-normal.webp'%kim
    if os.path.exists(f):
        q=Image.open(f).convert('RGBA'); s=int(max(w,h)*1.08); q=np.asarray(q.resize((s,s))).astype(float); ox=(s-w)//2; q=q[int(s*.02):int(s*.02)+h,ox:ox+w]; a=q[...,3:4]/255; hh=q.shape[0]; P[:hh]=P[:hh]*(1-a)+q[...,2::-1]*a
    if sepya: g=P.mean(-1,keepdims=True); P=g*np.array([.62,.82,1.0])+10
    I[y:y+h,x:x+w]=np.clip(P,0,255).astype(np.uint8)
def cizgili(I,h=26,col='#9fb4c8',mar=True):
    for y in range(int(h*2.2),I.shape[0]-8,h): cv2.line(I,(0,y),(I.shape[1],y),H(col).tolist(),1,cv2.LINE_AA)
    if mar: cv2.line(I,(int(I.shape[1]*.13),0),(int(I.shape[1]*.13),I.shape[0]),H('#d88a8a').tolist(),1,cv2.LINE_AA)
def kaydet(ad,I): p=DT+ad+'.png'; cv2.imwrite(p,I); return p
def D_(ad):
    W=lambda a,b:(int(a),int(b)); r=np.random.default_rng(sum(map(ord,ad)))
    if ad=='mektup': I=base(840,630,'#f2e8d0',3,.8); el(I,560,790,70,26,INK,1); el(I,60,300,120,30,INK,2); par(I,60,780,185,500,25,seed=3,gap=1.85); el(I,520,760,570,36,INK,9,3); kat(I,(.5,),(.5,)); leke(I,140,520,58)
    elif ad=='zarf': I=base(840,590,'#e9dcc0',5,.7); [cv2.line(I,a,b,H('#b8a888').tolist(),2,cv2.LINE_AA) for a,b in(((0,0),(420,320)),((840,0),(420,320)))]
    elif ad=='gunluk': I=base(680,800,'#f3ead2',7,.7); cizgili(I,30); el(I,440,640,48,24,SEP,1); par(I,105,640,88,740,24,seed=5,gap=1.25,col=SEP); cv2.circle(I,(560,700),34,H('#c23b5a').tolist(),2,cv2.LINE_AA)
    elif ad=='fotograf': I=base(720,560,'#efe6d2',9,.8); manzara(I,34,34,652,492,2,True); kisi(I,90,150,250,376,'yasli_denizci',True) if 0 else None; leke(I,610,480,60,'#5a3a20',.3)
    elif ad=='foto2': I=base(720,560,'#f1ece0',10,.4); kisi(I,34,34,652,492,'aktris',False,'#4a6a7a')
    elif ad=='tren_bileti': I=base(900,450,'#e8d3a0',11,.6); cv2.rectangle(I,(22,22),(878,428),H('#7a3a24').tolist(),4); cv2.rectangle(I,(22,22),(878,96),H('#7a3a24').tolist(),-1); bas(I,250,680,76,36,'#f0dfb8',1); [bas(I,60,x,y,h,'#4a2418',k) for k,(x,y,h) in enumerate(((420,160,26),(360,215,22),(480,268,30),(330,330,22)))]; barkod(I,60,360,330,46,3); cv2.line(I,(640,96),(640,428),H('#7a3a24').tolist(),2); bas(I,670,850,200,46,'#7a3a24',9); bas(I,680,840,270,26,'#4a2418',10); damga(I,720,345,56,'#2f4a8a',2)
    elif ad=='tiyatro_bileti': I=base(900,450,'#c43a44',13,.5); cv2.rectangle(I,(20,20),(880,430),H('#f0cf80').tolist(),5); [cv2.ellipse(I,(x,190),(58,72),0,0,360,H('#f3dfa8').tolist(),-1,cv2.LINE_AA) for x in(150,)]; [cv2.ellipse(I,(150+s*24,172),(12,8),0,0,360,H('#7a1f2a').tolist(),-1,cv2.LINE_AA) for s in(-1,1)]; cv2.ellipse(I,(150,205),(28,20),0,10,170,H('#7a1f2a').tolist(),5,cv2.LINE_AA); bas(I,250,640,130,54,'#f6e6bc',4); bas(I,250,600,200,28,'#f6e6bc',5); bas(I,250,560,250,24,'#f0cf80',6); bas(I,60,620,350,24,'#f6e6bc',7); [cv2.circle(I,(690,y),4,H('#f6e6bc').tolist(),-1) for y in range(40,430,18)]; bas(I,720,860,200,60,'#f6e6bc',8); barkod(I,725,300,120,80,5)
    elif ad in('harita','kroki'):
        k=ad=='kroki'; I=base(920,690,'#e9d9b0' if not k else '#eef0ea',15,1.0 if not k else .3); q=r
        if not k:
            pts=np.array([[int(460+300*np.cos(t)*(1+.22*np.sin(3*t)+.1*np.sin(7*t))),int(345+220*np.sin(t)*(1+.18*np.cos(4*t)))] for t in np.linspace(0,6.28,90)]); [cv2.polylines(I,[((pts-[460,345])*f+[460,345]).astype(np.int32)],True,H(c).tolist(),t,cv2.LINE_AA) for f,c,t in((1,'#5a3a20',5),(1.05,'#6f9aa0',2),(1.11,'#8fb0b0',2),(1.18,'#a8c0b8',1))]
            for i in range(9): x,y=int(q.uniform(260,640)),int(q.uniform(220,440)); cv2.polylines(I,[np.array([[x-22,y+18],[x,y-20],[x+22,y+18]])],False,H('#6a4a2a').tolist(),3,cv2.LINE_AA)
            y=[(250,470),(330,400),(420,430),(500,340),(600,300),(660,240)]; [cv2.line(I,a,tuple(int((a[j]+b[j])/2) for j in(0,1)),H(RED).tolist(),5,cv2.LINE_AA) for a,b in zip(y[:-1],y[1:])]; [cv2.line(I,(660-22,240-s*22),(660+22,240+s*22),H(RED).tolist(),9,cv2.LINE_AA) for s in(-1,1)]
            for i in range(8): t=i*.785; cv2.line(I,(810,580),(int(810+(70 if i%2==0 else 40)*np.cos(t)),int(580+(70 if i%2==0 else 40)*np.sin(t))),H('#5a3a20').tolist(),4,cv2.LINE_AA)
            cv2.circle(I,(810,580),30,H('#5a3a20').tolist(),2,cv2.LINE_AA); el(I,60,300,80,34,SEP,3); kat(I,(.33,.66),(.5,))
        else:
            c=H('#2f4a8a').tolist(); [cv2.rectangle(I,a,b,c,5,cv2.LINE_AA) for a,b in(((90,90),(430,330)),((430,90),(820,400)),((90,330),(430,600)),((430,400),(820,600)))]; [cv2.rectangle(I,a,b,H('#eef0ea').tolist(),-1) for a,b in(((230,322),(300,338)),((422,180),(438,250)),((560,392),(630,408)))]; [cv2.ellipse(I,p,(70,70),0,0,90,c,2,cv2.LINE_AA) for p in((230,330),(430,180),(560,400))]; cv2.rectangle(I,(520,150),(660,230),c,3); cv2.circle(I,(200,460),50,c,3,cv2.LINE_AA); el(I,130,330,210,26,INK,1); el(I,560,800,340,26,INK,2); el(I,150,390,560,26,INK,3); [cv2.line(I,(740-24,520-s*24),(740+24,520+s*24),H(RED).tolist(),9,cv2.LINE_AA) for s in(-1,1)]; cv2.polylines(I,[np.array([[265,290],[265,380],[380,460],[520,480],[690,515]])],False,H(RED).tolist(),4,cv2.LINE_AA); kat(I,(.5,),(.5,))
    elif ad=='kartvizit': I=base(840,540,'#f4efe2',17,.25); cv2.rectangle(I,(0,0),(210,540),H('#1f3a4a').tolist(),-1); cv2.circle(I,(105,270),58,H('#e0a53a').tolist(),6,cv2.LINE_AA); cv2.line(I,(70,305),(140,235),H('#e0a53a').tolist(),6,cv2.LINE_AA); bas(I,270,760,190,52,'#1f3a4a',2); bas(I,270,620,250,28,'#8a6a2a',3); [bas(I,270,q,y,24,'#3a3a40',y) for q,y in((700,370),(640,415),(740,460))]
    elif ad=='fis':
        I=base(420,860,'#f6f4ee',19,.2); bas(I,80,350,70,38,KAR,1); bas(I,110,320,110,20,KAR,2); y=170
        while y<600: bas(I,40,220,y,22,KAR,y); bas(I,300,390,y,22,KAR,y+1); y+=44
        cv2.line(I,(30,620),(390,620),(50,50,50),2); bas(I,40,170,670,34,KAR,8); bas(I,250,390,670,34,KAR,9); barkod(I,70,730,280,80,4)
    elif ad=='recete': I=base(680,860,'#eef3ef',21,.3); cv2.rectangle(I,(0,0),(680,110),H('#2f7f7a').tolist(),-1); cv2.rectangle(I,(40,45),(90,65),(245,250,245),-1); cv2.rectangle(I,(55,30),(75,80),(245,250,245),-1); bas(I,120,560,66,34,'#f0f6f2',1); [bas(I,50,300,y,22,KAR,y) for y in(160,200)]; [cv2.line(I,(50,y+10),(630,y+10),H('#a8c0b8').tolist(),1) for y in(160,200)]; par(I,70,620,290,600,36,seed=6,gap=1.7); el(I,360,620,740,56,INK,5,4); damga(I,190,720,80,'#2f4a8a',3)
    elif ad=='vasiyet': I=base(700,900,'#ecdcb4',23,1.0); cv2.rectangle(I,(30,30),(670,870),H('#8a5a2a').tolist(),3); cv2.rectangle(I,(42,42),(658,858),H('#8a5a2a').tolist(),1); bas(I,170,540,120,46,SEP,1); par(I,85,620,190,640,24,seed=4,gap=1.5,col=SEP); el(I,90,300,740,44,INK,7,3); el(I,390,620,740,40,INK,8,3); cv2.line(I,(80,765),(300,765),H(SEP).tolist(),1); cv2.line(I,(380,765),(620,765),H(SEP).tolist(),1); damga(I,540,800,56,'#a8242c',2); kat(I,(),(.33,.66))
    elif ad in('kupur','gazete'):
        g=ad=='gazete'; I=base(900,800 if not g else 640,'#ddd6c2',25,.7); w,h=900,I.shape[0]; bas(I,40,860,96 if not g else 80,66 if not g else 52,KAR,3); cv2.line(I,(30,116),(870,116),(60,60,60),3); manzara(I,40,150,390,250,1 if not g else 2,True); 
        for c,(x0,x1,y0) in enumerate(((40,430,430),(460,650,170),(675,865,170))): par(I,x0,x1,y0,h-30,15,bas,'#4a464a',c+1,1.55)
        bas(I,460,860,150,24,KAR,8)
    elif ad=='burusuk_not': I=base(640,600,'#f0ead8',27,.4); cizgili(I,40,mar=False); par(I,70,590,130,480,42,seed=8,gap=1.9); cv2.line(I,(80,520),(420,528),H(RED).tolist(),5,cv2.LINE_AA)
    elif ad=='kimlik': I=base(860,560,'#cfe0e4',29,.15); cv2.rectangle(I,(0,0),(860,90),H('#2f5f7a').tolist(),-1); bas(I,250,620,62,34,'#eef6f8',1); kisi(I,46,130,250,330,'banker',False,'#a8bcc4'); [bas(I,340,q,y,s,'#26343c',y) for q,y,s in((560,165,18),(760,205,32),(520,265,18),(700,305,32),(560,365,18),(680,405,32))]; bas(I,46,820,520,30,'#26343c',4); damga(I,740,420,62,'#2f8f8a',2,.4)
    elif ad=='pasaport': I=base(660,860,'#6a1f2c',31,.3,kenar=.5); cv2.circle(I,(330,390),120,H('#e0b050').tolist(),6,cv2.LINE_AA); [cv2.ellipse(I,(330,390),(a,120),0,0,360,H('#e0b050').tolist(),3,cv2.LINE_AA) for a in(40,80)]; [cv2.line(I,(330-int((120**2-d*d)**.5),390+d),(330+int((120**2-d*d)**.5),390+d),H('#e0b050').tolist(),3,cv2.LINE_AA) for d in(-60,0,60)]; bas(I,130,560,180,52,'#e0b050',2); bas(I,170,520,640,44,'#e0b050',3); bas(I,220,450,710,26,'#e0b050',4)
    elif ad=='ajanda': I=base(680,840,'#f4eedc',33,.4); cv2.rectangle(I,(0,0),(680,90),H('#c8584a').tolist(),-1); bas(I,60,360,62,40,'#f8f0e0',1); [cv2.line(I,(0,y),(680,y),H('#b8c4c8').tolist(),2) for y in range(150,840,86)]; [bas(I,24,80,y,24,'#c8584a',y) for y in range(136,840,86)]; [el(I,110,q,y,34,INK,y) for q,y in((560,215),(420,301),(600,473),(380,645))]; cv2.ellipse(I,(330,462),(270,44),0,0,360,H(RED).tolist(),5,cv2.LINE_AA)
    elif ad=='kartpostal': I=base(900,610,'#f3ead4',35,.5); manzara(I,24,24,852,562,0); bas(I,560,850,560,44,'#f8f0dc',2)
    elif ad=='nota':
        I=base(700,900,'#f1e6ca',37,.7); bas(I,180,520,80,44,KAR,1); 
        for k in range(8):
            y0=150+k*90; [cv2.line(I,(50,y0+j*11),(650,y0+j*11),(80,75,75),1) for j in range(5)]; cv2.ellipse(I,(75,y0+22),(9,22),0,0,300,(45,42,45),3,cv2.LINE_AA)
            for i in range(13): x=110+i*41; q=int(r.integers(-1,9)); y=y0+int(q*5.5); cv2.ellipse(I,(x,y),(7,5),-20,0,360,(40,38,42),-1,cv2.LINE_AA); s=-1 if q>3 else 1; cv2.line(I,(x-s*6,y),(x-s*6,y+s*34),(40,38,42),2); 
            if k==4: cv2.ellipse(I,(400,y0+20),(120,44),0,0,360,H(RED).tolist(),4,cv2.LINE_AA)
    elif ad=='sozlesme': I=base(700,900,'#f3f0e6',39,.25); bas(I,150,560,90,44,KAR,1); par(I,60,640,150,640,18,bas,'#3a3a40',5,1.6); cv2.line(I,(60,770),(290,770),(70,70,70),2); cv2.line(I,(400,770),(640,770),(70,70,70),2); el(I,80,290,745,50,INK,6,4); el(I,420,640,745,46,INK,7,4); bas(I,90,260,800,18,KAR,8); bas(I,430,600,800,18,KAR,9); damga(I,350,790,70,'#2f4a8a',4)
    elif ad=='otel_karti': I=base(840,540,'#1f3a4a',41,.2); [cv2.circle(I,(640,270),q,H('#2f5a6a').tolist(),3,cv2.LINE_AA) for q in range(60,400,34)]; bas(I,70,470,170,60,'#e8c878',2); bas(I,70,330,240,28,'#e8c878',3); cv2.rectangle(I,(0,400),(840,480),(24,22,24),-1); P=np.array([[640+90*(1 if k%2==0 else .42)*np.sin(k*np.pi/5),200-90*(1 if k%2==0 else .42)*np.cos(k*np.pi/5)] for k in range(10)],np.int32); cv2.fillPoly(I,[P],H('#e8c878').tolist(),cv2.LINE_AA)
    elif ad=='iskambil':
        I=base(560,800,'#f7f3ea',43,.2)
        def kalp(x,y,s,f=1): t=np.linspace(0,6.283,60); P=np.stack([x+s*16*np.sin(t)**3/16,y-f*s*(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t))/16],1).astype(np.int32); cv2.fillPoly(I,[P],H('#c0242e').tolist(),cv2.LINE_AA)
        kalp(280,400,120); kalp(70,170,30); kalp(490,630,30,-1); [cv2.polylines(I,[np.array(p)],False,H('#c0242e').tolist(),9,cv2.LINE_AA) for p in([[48,120],[70,50],[92,120]],[[56,98],[84,98]],[[512,680],[490,750],[468,680]],[[504,702],[476,702]])]; cv2.rectangle(I,(12,12),(548,788),H('#c8b898').tolist(),2)
    elif ad=='banknot': I=base(900,420,'#a8c4a0',45,.3); cv2.rectangle(I,(20,20),(880,400),H('#3f6a4a').tolist(),4); [cv2.ellipse(I,(450,210),(a,int(a*.55)),0,0,360,H('#5a8a62').tolist(),2,cv2.LINE_AA) for a in range(60,300,18)]; kisi(I,330,60,240,300,'dede',True,'#8aac88'); bas(I,50,300,110,60,'#2f5a3a',1); bas(I,620,850,360,60,'#2f5a3a',1); bas(I,620,840,80,24,'#2f5a3a',3); [cv2.circle(I,p,40,H('#3f6a4a').tolist(),3,cv2.LINE_AA) for p in((110,320),(790,170))]
    elif ad=='rontgen':
        I=np.zeros((900,740,3),np.float32)+np.array([46,26,12]); Y,X=np.mgrid[0:900,0:740]; g=lambda x,y,a,b,s=1:np.exp(-(((X-x)/a)**2+((Y-y)/b)**2)**s)
        m=g(370,470,40,420,3)*.55+g(370,120,110,60)*.3
        for k in range(9):
            for s in(-1,1): yy=200+k*62; t=np.clip(s*(X-370)/250.,0,1.2); cy=yy-40*np.sin(t*2.6)+60*t; m+=.42*np.exp(-((Y-cy)/11)**2)*(t>0)*(t<1.02)
            m+=.35*g(370,200+k*70,34,20,2)
        m+=.35*g(420,540,110,130,2); m=cv2.GaussianBlur(m,(0,0),3); I+=m[...,None]*np.array([235,215,190]); I=np.clip(I,0,255).astype(np.uint8); bas(I,560,710,60,28,'#dfeaf0',2); cv2.rectangle(I,(24,30),(110,70),(230,235,235),2)
    elif ad=='negatif':
        I=np.zeros((400,980,3),np.uint8)+np.array([24,34,52],np.uint8); [cv2.rectangle(I,(18+k*44,16),(42+k*44,44),(170,200,225),-1) is None or cv2.rectangle(I,(18+k*44,356),(42+k*44,384),(170,200,225),-1) for k in range(22)]
        for k in range(3): manzara(I,24+k*318,70,296,260,k,True); q=I[70:330,24+k*318:320+k*318]; q[:]=np.clip((255-q.astype(float))*np.array([.45,.70,1.0]),0,255).astype(np.uint8)
    elif ad=='defter': I=base(720,680,'#f4eedc',47,.4); cizgili(I,34); par(I,110,680,96,420,28,seed=9,gap=1.22)
    elif ad=='kitap': I=base(600,800,'#2f5a4a',49,.4,kenar=.5); cv2.rectangle(I,(40,40),(560,760),H('#e0b050').tolist(),5); cv2.rectangle(I,(58,58),(542,742),H('#e0b050').tolist(),2); bas(I,110,500,240,60,'#e0b050',1); bas(I,160,440,330,40,'#e0b050',2); [cv2.circle(I,(300,520),q,H('#e0b050').tolist(),3,cv2.LINE_AA) for q in(80,60,24)]
    elif ad in('parmak_izi','ayak_izi','lastik_izi','kan_lekesi','leke2'):
        if ad=='parmak_izi':
            S=760; Y,X=np.mgrid[0:S,0:640]; x=(X-320)/230.; y=(Y-380)/320.; d=np.hypot(x*1.25,y*1.0+.12*np.cos(x*2)); a=np.sin(d*62+3*np.sin(np.arctan2(y,x)*2+d*3)+1.6*cv2.resize(r.random((7,7)).astype(np.float32),(640,S),interpolation=cv2.INTER_CUBIC)*3); m=(a>.0)*(d<1.02-.05*np.sin(np.arctan2(y,x)*7))*(cv2.resize(r.random((60,60)).astype(np.float32),(640,S))>.18); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.6); c='#16181c'
        elif ad=='ayak_izi':
            m=np.zeros((900,470),np.float32); cv2.ellipse(m,(235,300),(150,245),0,0,360,1,-1); cv2.ellipse(m,(235,730),(112,130),0,0,360,1,-1); cv2.rectangle(m,(150,470),(320,560),0,-1); T=np.ones_like(m); 
            for k in range(-4,22): cv2.polylines(T,[np.array([[40,60+k*42],[235,20+k*42],[430,60+k*42]])],False,0,13)
            m=m*T; cv2.ellipse(m,(235,300),(150,245),0,0,360,1,14); cv2.ellipse(m,(235,730),(112,130),0,0,360,1,14); m*=(cv2.resize(r.random((40,26)).astype(np.float32),(470,900),interpolation=cv2.INTER_CUBIC)>.16); m=cv2.GaussianBlur(m,(0,0),2); c='#4a2f1c'
        elif ad=='lastik_izi':
            m=np.zeros((560,920),np.float32)
            for k in range(-1,22):
                for s in(0,1): cv2.fillPoly(m,[np.array([[k*46+(18 if s else 0),70+s*220],[k*46+28+(18 if s else 0),70+s*220],[k*46+58-(0 if s else 0),270+s*220],[k*46+30,270+s*220]])],1)
            m[262:300]=0; m[60:76]=1; m[484:500]=1; m*=(cv2.resize(r.random((24,40)).astype(np.float32),(920,560),interpolation=cv2.INTER_CUBIC)>.2); X=np.arange(920); m*=np.clip(np.minimum(X,920-X)/110.,0,1)[None]; m=cv2.GaussianBlur(m,(0,0),2); c='#2a2420'
        else:
            m=np.zeros((560,760),np.float32); t=np.linspace(0,6.283,200); R=150*(1+.16*np.sin(3*t+1)+.12*np.sin(5*t)+.06*np.sin(11*t)); cv2.fillPoly(m,[np.stack([370+R*1.5*np.cos(t),280+R*np.sin(t)],1).astype(np.int32)],1); 
            for _ in range(26): a=r.uniform(0,6.28); q=r.uniform(190,340); s=r.uniform(3,20); cv2.ellipse(m,(int(370+q*1.1*np.cos(a)),int(280+q*.72*np.sin(a))),(int(s*1.7),int(s)),np.degrees(a),0,360,1,-1)
            m=cv2.GaussianBlur(m,(0,0),2); c='#8a1020'
        I=np.zeros((*m.shape,4),np.uint8); I[...,:3]=H(c); I[...,3]=(m*235).clip(0,255); return kaydet(ad,I)
    else: I=base(600,600)
    return kaydet(ad,I)
if __name__=='__main__':
    L='mektup zarf gunluk fotograf foto2 tren_bileti tiyatro_bileti harita kroki kartvizit fis recete vasiyet kupur gazete burusuk_not kimlik pasaport ajanda kartpostal nota sozlesme otel_karti iskambil banknot rontgen negatif defter kitap parmak_izi ayak_izi lastik_izi kan_lekesi'.split(); S=np.zeros((5*260,7*260,3),np.uint8)+90
    for i,a in enumerate(L):
        q=cv2.imread(D_(a),cv2.IMREAD_UNCHANGED); 
        if q.shape[2]==4: al=q[...,3:]/255.; q=(q[...,:3]*al+200*(1-al)).astype(np.uint8)
        k=250/max(q.shape[:2]); q=cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); y,x=i//7*260,i%7*260; S[y:y+q.shape[0],x:x+q.shape[1]]=q
    cv2.imwrite(DT+'hepsi.png',S)
