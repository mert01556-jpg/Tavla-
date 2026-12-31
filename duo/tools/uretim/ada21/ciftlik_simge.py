# Çiftlik simge atlası: kendi eski çizimlerimizden seçilen kareler. python ciftlik_simge.py <depo/duo> → web/assets/games/ada/ciftlik-simge.webp (8 sütun, 96 px). Sıra: web/js/games/ada/ciftlik/veri.js → SIRA
import sys
from PIL import Image, ImageChops
D=sys.argv[1]; E=Image.open(D+'/web/assets/games/island/esya.webp').convert('RGBA'); Y=Image.open(D+'/web/assets/games/island/yasam.webp').convert('RGBA'); P=96
def al(i,c,x,y): return i.crop((x*c,y*c,x*c+c,y*c+c)).resize((P,P),Image.LANCZOS)
def e(x,y): return al(E,128,x,y)
def s(x,y): return al(Y,112,x,y)
def boya(i,c): r=ImageChops.multiply(i.convert('RGB'),Image.new('RGB',i.size,c)); r.putalpha(i.getchannel('A')); return r
def lav():
    q=s(12,12); o=Image.new('RGBA',(P,P))
    for a,dx in((14,-17),(-14,17),(0,0)): o.alpha_composite(q.rotate(a,Image.BICUBIC,center=(P/2,P)),(max(0,dx),0)) if dx>=0 else o.alpha_composite(q.rotate(a,Image.BICUBIC,center=(P/2,P)).crop((-dx,0,P,P)),(0,0))
    return o
L=[e(1,0),e(0,0),e(2,0),e(4,0),e(5,0),e(3,0),e(8,0),e(7,0),e(11,0),lav(),e(1,1),e(4,1), e(6,1),s(8,11),s(11,11),s(13,11),e(1,2),boya(s(12,11),(255,205,70)),s(3,12), s(6,9),s(2,9),s(1,9),s(8,10),s(12,10),s(10,10),s(5,10),s(3,10),s(2,11),s(13,10),s(1,11),boya(s(4,11),(255,140,140)), e(4,3),e(7,3),s(3,6),s(6,12),s(4,12),s(9,11),s(4,6),s(0,6)]
n=(len(L)+7)//8; A=Image.new('RGBA',(8*P,n*P)); [A.paste(q,(i%8*P,i//8*P)) for i,q in enumerate(L)]; A.save(D+'/web/assets/games/ada/ciftlik-simge.webp',quality=86,method=6); print(len(L),A.size)
A2=Image.new('RGBA',A.size,(90,60,80,255)); A2.alpha_composite(A); len(sys.argv)>2 and A2.convert('RGB').save(sys.argv[2])
