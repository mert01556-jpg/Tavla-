# Pencerenin arkasındaki gece: ay, yıldız, boğaz, kubbe ve minareler, sönük pencereler
import numpy as np, cv2, math
S='/tmp/duo-uretim/v21-sonkat'; W,H=2048,1152; r=np.random.default_rng(3); y=np.linspace(0,1,H)[:,None]
hx=lambda s: np.array([int(s[i:i+2],16) for i in (1,3,5)],float)
st=[(0,'#050b18'),(.35,'#0b1b30'),(.6,'#1a3446'),(.72,'#3a4a4c'),(.78,'#4a4a42')]; im=np.zeros((H,W,3)); 
for c in range(3): im[...,c]=np.interp(y,[a for a,_ in st],[hx(b)[c] for _,b in st])
for _ in range(420): a,b=r.integers(0,W),int(r.random()**1.5*H*.62); k=r.random()**3*170+30; cv2.circle(im,(int(a),b),int(r.random()>.94)+1,(k*.85,k*.93,k),-1,cv2.LINE_AA)
m=np.zeros((H,W)); cv2.circle(m,(1500,250),62,1,-1,cv2.LINE_AA); m2=np.zeros((H,W)); cv2.circle(m2,(1524,238),56,1,-1,cv2.LINE_AA); ay=np.clip(m-m2,0,1); im+=cv2.GaussianBlur(m,(0,0),90)[...,None]*np.array([70,84,92])+cv2.GaussianBlur(ay,(0,0),18)[...,None]*np.array([110,110,96]); im=im*(1-ay[...,None])+ay[...,None]*np.array([248,238,208])
bl=cv2.GaussianBlur(r.random((H//8,W//8)),(0,0),9); bl=cv2.resize((bl-bl.min())/np.ptp(bl),(W,H)); im+=(np.clip(bl-.5,0,1)*70*np.exp(-((y-.42)/.2)**2))[...,None]*np.array([.6,.8,.9])
def kat(ufuk,renk,isik,k,cami):
    s=np.zeros((H,W),np.uint8); x=-40
    while x<W+40: w=int(r.integers(26,86)*k); h=int((r.random()**1.4*90+26)*k); cv2.rectangle(s,(x,ufuk-h),(x+w,H),255,-1); 
    if False: pass
    return s
def bina(ufuk,k,renk,pen):
    s=np.zeros((H,W),np.uint8); L=[]; x=-40
    while x<W+40:
        w=int(r.integers(34,96)*k); h=int((r.random()**1.4*100+24)*k); cv2.rectangle(s,(x,ufuk-h),(x+w,H),255,-1)
        if r.random()<.4: cv2.fillPoly(s,[np.array([(x-2,ufuk-h),(x+w//2,ufuk-h-int(18*k)),(x+w+2,ufuk-h)])],255)
        for yy in range(ufuk-h+int(8*k),ufuk+int(30*k),int(13*k)):
            for xx in range(x+int(6*k),x+w-int(8*k),int(12*k)):
                if r.random()<pen: L.append((xx,yy))
        x+=w+int(r.integers(-6,10))
    return s,L
def cami(s,cx,uf,k,mn):
    e=lambda x,y,a,b: cv2.ellipse(s,(int(cx+x*k),int(uf+y*k)),(int(a*k),int(b*k)),0,180,360,255,-1,cv2.LINE_AA); R=lambda x0,y0,x1,y1: cv2.rectangle(s,(int(cx+x0*k),int(uf+y0*k)),(int(cx+x1*k),int(uf+y1*k)),255,-1)
    R(-90,-46,90,60); e(0,-62,52,46); R(-52,-64,52,-40); e(-62,-44,28,24); e(62,-44,28,24); e(-88,-34,16,14); e(88,-34,16,14); cv2.line(s,(int(cx),int(uf-108*k)),(int(cx),int(uf-124*k)),255,max(1,int(2*k)),cv2.LINE_AA)
    for m in mn: R(m-4,-150,m+4,60); R(m-8,-112,m+8,-106); R(m-7,-78,m+7,-72); cv2.fillPoly(s,[np.array([(cx+(m-5)*k,uf-150*k),(cx+m*k,uf-196*k),(cx+(m+5)*k,uf-150*k)],np.int32)],255,cv2.LINE_AA)
def bas(s,renk,sis=0): 
    global im; a=(cv2.GaussianBlur(s,(0,0),.8)/255.)[...,None]; im=im*(1-a)+a*hx(renk)
def isik(L,g,ren=(255,196,120)):
    global im; q=np.zeros((H,W,3)); 
    for xx,yy in L: k=.45+.55*r.random(); cv2.rectangle(q,(xx,yy),(xx+g,yy+int(g*1.5)),tuple(c*k for c in ren),-1)
    im=np.maximum(im,q*.8)+cv2.GaussianBlur(q,(0,0),g*1.6)*.35
s,L=bina(840,.62,None,.10); cami(s,560,800,.95,(-112,112)); cami(s,1330,806,.72,(-108,-84,84,108)); bas(s,'#20323a'); isik(L,3)
# boğaz
su=np.zeros((H,W)); su[850:905]=1; im=im*(1-su[...,None])+su[...,None]*np.array([30,48,58]); 
for _ in range(160): a=int(r.integers(0,W)); b=int(r.integers(852,900)); cv2.line(im,(a,b),(a+int(r.integers(10,60)),b),(96,104,96),1,cv2.LINE_AA)
s,L=bina(985,1.15,None,.16); cami(s,1010,930,1.25,(-118,118)); bas(s,'#0c1a20'); isik(L,5); s,L=bina(1105,1.7,None,.10); bas(s,'#070f13'); isik(L,8,(255,180,96))
cv2.imwrite(S+'/out/gece.webp',cv2.resize(np.clip(im,0,255),(1024,576),interpolation=cv2.INTER_AREA)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84]); cv2.imwrite(S+'/out/gece.png',cv2.resize(np.clip(im,0,255),(1024,576),interpolation=cv2.INTER_AREA)[...,::-1])
