# Taş yüzleri: R mürekkep, G yükseklik (oyuk 0, düz 1), B ikinci renk (motif) — 5x4 hücre: 0-7 rakam+yıldız, 8-15 rakam+kalp, 16 limon taşı, 17 sırt deseni; ayrıca yaprak gölgesi ve ahşap
import numpy as np, cv2, math
from PIL import Image, ImageDraw, ImageFont
S='/tmp/duo-uretim'; O='web/assets/games/tassur/'; F=S+'/art/baloo800.ttf'
C=256; ss=4; W=C*ss
def bos(): im=Image.new('L',(W,W),0); return im,ImageDraw.Draw(im)
def yildiz(d,x,y,r,k=.44,n=5): d.polygon([(x+(r if i%2==0 else r*k)*math.sin(i*math.pi/n),y-(r if i%2==0 else r*k)*math.cos(i*math.pi/n)) for i in range(2*n)],fill=255)
def kalp(d,x,y,s): d.polygon([(x+s*16*math.sin(t)**3/17,y-s*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+1.5)/17) for t in np.linspace(0,2*math.pi,90)],fill=255)
cells=[]
for q in(0,1):
    for n in range(8):
        a,da=bos(); b,db=bos(); f=ImageFont.truetype(F,int(W*.80)); bb=da.textbbox((0,0),str(n+1),font=f); da.text((W/2-(bb[0]+bb[2])/2,W*.425-(bb[1]+bb[3])/2),str(n+1),font=f,fill=255)
        for s in(-1,1): db.rounded_rectangle([W/2+s*W*.20-W*.085,W*.865,W/2+s*W*.20+W*.085,W*.885],W*.01,fill=255)
        (yildiz(db,W/2,W*.88,W*.085) if q==0 else kalp(db,W/2,W*.88,W*.078)); cells.append((a,b))
# limon: gövde + yaprak
a,da=bos(); b,db=bos(); L=Image.new('L',(W,W),0); dl=ImageDraw.Draw(L); dl.ellipse([W*.20,W*.27,W*.80,W*.73],fill=255); dl.ellipse([W*.74,W*.44,W*.88,W*.56],fill=255); dl.ellipse([W*.13,W*.45,W*.25,W*.55],fill=255); L=L.rotate(28,center=(W/2,W/2)); a.paste(L)
Y=Image.new('L',(W,W),0); dy=ImageDraw.Draw(Y); P=[]; 
for i in range(41): t=i/40; P.append((W*.10+W*.34*t,W*.16-W*.085*math.sin(math.pi*t)))
for i in range(41): t=1-i/40; P.append((W*.10+W*.34*t,W*.16+W*.085*math.sin(math.pi*t)))
dy.polygon(P,fill=255); Y=Y.rotate(-22,center=(W*.27,W*.16)); b.paste(Y); a=Image.fromarray(np.where(np.array(b)>127,0,np.array(a)).astype(np.uint8)); cells.append((a,b))
# sırt: ince çerçeve + eşkenar dörtgen + çiçek
a,da=bos(); da.rounded_rectangle([W*.11,W*.11,W*.89,W*.89],W*.07,outline=255,width=int(W*.022)); 
for k in range(4):
    g=math.pi/2*k; 
    P=[(W/2+W*.235*r*math.cos(g+t),W/2+W*.235*r*math.sin(g+t)) for r,t in((0,0),(.55,-.42),(1.0,0),(.55,.42))]; da.polygon(P,fill=255)
    g+=math.pi/4; da.ellipse([W/2+W*.17*math.cos(g)-W*.022,W/2+W*.17*math.sin(g)-W*.022,W/2+W*.17*math.cos(g)+W*.022,W/2+W*.17*math.sin(g)+W*.022],fill=255)
for x in(.19,.81):
    for y in(.19,.81): da.ellipse([W*x-W*.02,W*y-W*.02,W*x+W*.02,W*y+W*.02],fill=255)
cells.append((a,bos()[0]))
A=np.zeros((C*4,C*5,3),np.uint8)
for i,(a,b) in enumerate(cells):
    a=np.array(a).astype(np.float32); b=np.array(b).astype(np.float32); u=np.maximum(a,b); h=255-cv2.GaussianBlur(u,(0,0),W*.011); r=[cv2.resize(x,(C,C),interpolation=cv2.INTER_AREA) for x in(a,h,b)]; y,x=(i//5)*C,(i%5)*C; A[y:y+C,x:x+C]=np.stack(r,-1)
for i in(18,19): y,x=(i//5)*C,(i%5)*C; A[y:y+C,x:x+C]=(0,255,0)
Image.fromarray(A).save(O+'yuz.webp',quality=92,method=6); Image.fromarray(A).save('yuz.png')
# yaprak gölgesi: döşenebilir, üç derinlikte bulanık yaprak kümeleri
rng=np.random.default_rng(4); N=512; out=np.ones((N,N),np.float32)
for bl,n,sz,al in((9,90,30,.75),(5,150,22,.85),(2.6,90,17,.8)):
    m=Image.new('L',(N*2,N*2),0); d=ImageDraw.Draw(m); cl=rng.uniform(0,N,(7,2))
    for _ in range(n):
        c=cl[rng.integers(7)]+rng.normal(0,46,2); a=rng.uniform(0,6.28); l=sz*rng.uniform(.7,1.4); w=l*.40; P=[(t*l,w*math.sin(math.pi*(t+1)/2)**.8*s) for s,T in((1,np.linspace(-1,1,12)),(-1,np.linspace(1,-1,12))) for t in T]
        for ox in(0,N):
            for oy in(0,N): d.polygon([(c[0]%N+ox-N*.0+x*math.cos(a)-y*math.sin(a),c[1]%N+oy+x*math.sin(a)+y*math.cos(a)) for x,y in P],fill=255)
    m=np.array(m).astype(np.float32)/255; t=np.maximum.reduce([m[:N,:N],m[N:,:N],m[:N,N:],m[N:,N:]]); t=np.tile(t,(3,3)); t=cv2.GaussianBlur(t,(0,0),bl)[N:2*N,N:2*N]; out*=1-al*t
out=np.clip((out-.08)/.92,0,1); Image.fromarray((out*255).astype(np.uint8)).resize((384,384),Image.LANCZOS).save(O+'yaprak.webp',quality=80); print('golge ort',out.mean())
w=cv2.imread(S+'/tavla/tex/smoked_walnut_veneer.jpg'); print(w.shape); w2=cv2.imread(S+'/tavla/tex/european_walnut_veneer_04.jpg'); w3=cv2.imread(S+'/tavla/tex/black_walnut_veneer_01.jpg')
cv2.imwrite('w.png',np.hstack([cv2.resize(x,(400,400)) for x in(w,w2,w3)]))
