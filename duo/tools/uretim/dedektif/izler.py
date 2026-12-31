"""iz eşyaları: sahnede açık renkli toz izi, yakın planda delil kartı (kaynak: ilk çizimin saydamlığı)"""
import os,shutil,numpy as np; from PIL import Image,ImageDraw,ImageFilter
A='web/assets/games/detective/items/'; C='../cache/iz/'; os.makedirs(C,exist_ok=True)
T=dict(parmak_izi=(92,(232,240,252),(34,38,58)),lastik_izi=(230,(222,198,158),(58,48,44)),ayak_izi=(180,(214,160,112),(104,58,44)))
def al(n):
    s=C+n+'.webp'
    if not os.path.exists(s): shutil.copy(A+n+'-yakin.webp',s)
    a=Image.open(s).convert('RGBA').getchannel('A'); a=a.point(lambda v:0 if v<90 else min(255,int((v-90)*1.7))); return a.crop(a.getbbox())
r=np.random.default_rng(3)
for n,(boy,ac,ko) in T.items():
    a=al(n); k=boy/max(a.size); b=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS); p=7; Z=(b.width+2*p,b.height+2*p)
    m=Image.new('L',Z,0); m.paste(b,(p,p)); hal=m.filter(ImageFilter.GaussianBlur(3)).point(lambda v:min(150,int(v*.75))); o=Image.new('RGBA',Z,(22,16,30,0)); o.putalpha(hal); tz=np.array(m).astype(float)*r.uniform(.78,1,(Z[1],Z[0])); u=Image.new('RGBA',Z,(*ac,0)); u.putalpha(Image.fromarray(tz.clip(0,255).astype('uint8'))); o.alpha_composite(u); o.save(A+n+'.webp',quality=88,method=6)
    # delil kartı
    W,H=(620,430) if n=='lastik_izi' else (440,600); q=2; K=Image.new('RGBA',(W*q,H*q),(0,0,0,0)); d=ImageDraw.Draw(K); d.rounded_rectangle((0,0,W*q-1,H*q-1),26*q,fill=(244,238,224,255)); g=r.normal(0,2.2,(H*q//2,W*q//2)); g=np.kron(g,np.ones((2,2)))
    c=np.array(K).astype(float); c[...,:3]+=g[...,None]; K=Image.fromarray(c.clip(0,255).astype('uint8'),'RGBA'); d=ImageDraw.Draw(K); d.rounded_rectangle((14*q,14*q,(W-14)*q,(H-14)*q),16*q,outline=(196,176,140,255),width=2*q)
    d.rounded_rectangle((14*q,14*q,(W-14)*q,54*q),16*q,fill=(176,44,58,255)); d.rectangle((14*q,36*q,(W-14)*q,54*q),fill=(176,44,58,255))
    for i in range(6): d.line([((34+i*13)*q,34*q-5*q),((41+i*13)*q,34*q+5*q)],fill=(255,226,170,255),width=3*q)
    d.ellipse(((W-52)*q,24*q,(W-32)*q,44*q),fill=(255,210,110,255))
    y0=H-34 # cetvel
    for i in range(0,(W-60)//8+1): L=15 if i%10==0 else 11 if i%5==0 else 7; d.line([((30+i*8)*q,y0*q),((30+i*8)*q,(y0-L)*q)],fill=(70,60,66,255),width=round(1.4*q))
    d.line([(30*q,y0*q),((30+(W-60)//8*8)*q,y0*q)],fill=(70,60,66,255),width=round(1.6*q))
    bx,by=W-90,H-150; k=min(bx/a.width,by/a.height)*q; b=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS); u=Image.new('RGBA',b.size,(*ko,0)); u.putalpha(b.point(lambda v:int(v*.93))); K.alpha_composite(u,((W*q-b.width)//2,(66+(H-66-58-b.height/q)/2).__int__()*q))
    K=K.rotate({'parmak_izi':4,'lastik_izi':-3,'ayak_izi':-4}[n],Image.BICUBIC,expand=True); pd=22*q; S=Image.new('RGBA',(K.width+2*pd,K.height+2*pd),(0,0,0,0)); sh=Image.new('RGBA',S.size,(14,8,26,0)); sa=Image.new('L',S.size,0); sa.paste(K.getchannel('A'),(pd,pd+8*q)); sh.putalpha(sa.filter(ImageFilter.GaussianBlur(8*q)).point(lambda v:int(v*.5))); S.alpha_composite(sh); S.alpha_composite(K,(pd,pd)); S=S.crop(S.getbbox()); S.thumbnail((640,640),Image.LANCZOS); S.save(A+n+'-yakin.webp',quality=84,method=6); print(n,o.size,S.size,os.path.getsize(A+n+'-yakin.webp')//1024)
S=Image.new('RGB',(1500,640),(58,50,82)); ImageDraw.Draw(S).rectangle((750,520,1500,640),fill=(190,160,130))
x=0
for i,n in enumerate(T):
    y=Image.open(A+n+'-yakin.webp'); y.thumbnail((490,500)); S.paste(y,(i*500,0),y); s=Image.open(A+n+'.webp'); s=s.rotate(0 if n=='lastik_izi' else 90,expand=True); S.paste(s,(20+i*240,540),s); S.paste(s,(770+i*240,540),s)
S.save('../cache/kirp.png')
