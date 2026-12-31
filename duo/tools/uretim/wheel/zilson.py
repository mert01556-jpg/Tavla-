# zil kubbesi son rötuş: yansıma lekesi silinir, kubbe hacmi + kabartma kalp çizilir
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
K='web/assets/games/wheel/'
C={'a':((26,176,255),(150,236,255),(6,70,170)),'b':((255,56,160),(255,178,220),(150,10,92))}
S=3
for k,(ana,acik,koyu) in C.items():
    im=Image.open(K+f'zil-{k}.webp').convert('RGBA'); W,H=im.size
    a=np.asarray(im).astype(float); d=np.abs(a[...,:3]-np.median(a[int(H*.3):int(H*.38),int(W*.3):int(W*.7),:3],axis=(0,1))).max(-1)<70
    m=d&(a[...,3]>200); ys=np.where(m.sum(1)>W*.12)[0]; xs=np.where(m.sum(0)>H*.12)[0]; x0,x1,y0,y1=xs[0],xs[-1],ys[0],ys[-1]; print(k,x0,x1,y0,y1,W,H)
    # maske: kubbenin kendi rengi, delikleri doldurulmuş
    M=np.zeros((H,W),bool)
    for y in range(y0,y1+1):
        r=np.where(m[y])[0]
        if len(r)>8: M[y,r[0]:r[-1]+1]=True
    if k=='a': M0=M
    else: M=M0
    mask=Image.fromarray((M*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.1))
    Y,X=np.mgrid[0:H,0:W]; cx,cy=(x0+x1)/2,(y0+y1)/2; rx,ry=(x1-x0)/2,(y1-y0)/2; u,v=(X-cx)/rx,(Y-cy)/ry
    ana,acik,koyu=[np.array(c,float) for c in (ana,acik,koyu)]
    t=np.clip((v+1)/2,0,1)[...,None]; r=np.sqrt(u*u+v*v)
    col=ana*(1-.0*t); ust=np.exp(-((u*.9)**2+((v+.62)/.5)**2))[...,None]; col=col+(acik-col)*ust*.62
    ken=np.clip((r-.55)/.5,0,1)[...,None]**1.7; alt=np.clip((v+.2)/1.2,0,1)[...,None]; col=col+(koyu-col)*np.clip(ken*(.35+.75*alt)+alt*.18,0,1)
    yan=np.exp(-((r-.9)/.05)**2)*np.clip(v,0,1); col=col+(acik-col)*(yan[...,None]*.55)
    dom=Image.fromarray(np.dstack([np.clip(col,0,255),np.full((H,W),255)]).astype('uint8'),'RGBA')
    L=Image.new('RGBA',(W*S,H*S)); D=ImageDraw.Draw(L)
    def kalp(ox,oy,b): return [((cx+ox+b*16*math.sin(t)**3/16)*S,(cy+oy-b*.74*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16)*S) for t in [i/120*math.tau for i in range(120)]]
    b=rx*.36; oy=-ry*.02
    g=Image.new('RGBA',L.size); ImageDraw.Draw(g).polygon(kalp(0,oy+7,b*1.06),fill=(*[int(c*.55) for c in koyu],190)); g=g.filter(ImageFilter.GaussianBlur(5*S/2)); L.alpha_composite(g)
    D.polygon(kalp(0,oy+3.5,b),fill=(190,104,20,255)); D.polygon(kalp(0,oy,b),fill=(255,206,96,255))
    hm=Image.new('L',L.size); ImageDraw.Draw(hm).polygon(kalp(0,oy,b*.86),fill=255); hm=hm.filter(ImageFilter.GaussianBlur(2))
    gy=np.linspace(0,1,H*S)[:,None]; y_=(gy*H-(cy+oy-b*.7))/(b*1.4); y_=np.clip(y_,0,1); hc=np.array([255,250,226])*(1-y_)[...,None]+np.array([255,196,84])*y_[...,None]; hi=Image.fromarray(np.broadcast_to(hc,(H*S,W*S,3)).astype('uint8')).convert('RGBA'); hi.putalpha(hm); L.alpha_composite(hi)
    p=Image.new('RGBA',L.size); q=ImageDraw.Draw(p); q.ellipse([(cx-rx*.62)*S,(cy-ry*.93)*S,(cx+rx*.62)*S,(cy-ry*.5)*S],fill=(255,255,255,150)); 
    pa=np.asarray(p).astype(float).copy(); f=np.clip(1-((np.mgrid[0:H*S,0:W*S][0]/S-(cy-ry*.93))/(ry*.43)),0,1); pa[...,3]*=f; p=Image.fromarray(pa.astype('uint8'),'RGBA').filter(ImageFilter.GaussianBlur(S*1.3)); L.alpha_composite(p)
    dom.alpha_composite(L.resize((W,H),Image.LANCZOS)); al=im.getchannel('A'); im.paste(dom,(0,0),mask); im.putalpha(al); im.save(K+f'zil-{k}.webp',quality=90,method=6)
