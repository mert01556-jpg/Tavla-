# Üretilen png'leri oyunun webp'lerine çevirir: python paket.py <çalışma> <assets/games/yedili>
import sys,os; from PIL import Image,ImageEnhance
a,b=sys.argv[1:3]
def y(ad,q,o=None,boy=None,**k):
    p=f'{a}/{ad}.png'
    if not os.path.exists(p): return print('yok',ad)
    im=Image.open(p); im=im.convert('RGB') if o=='rgb' else im.convert('RGBA'); im=im.resize(boy,Image.LANCZOS) if boy else im; h=f'{b}/{k.get("isim",ad)}.webp'; im.save(h,quality=q,method=6,alpha_quality=80); print(h,round(os.path.getsize(h)/1024))
y('deste',80,'rgb'); y('sirt',80,'rgb'); y('levha',86); y('glif',62)
for v in('aksam','gece','gunduz'): y('zemin-'+v,78,'rgb')
# Meydan ekranındaki sokak seçimi: üç zeminin küçük kesiti yan yana
if all(os.path.exists(f'{a}/zemin-{z}.png') for z in ('aksam','gece','gunduz')):
    o=Image.new('RGB',(720,150))
    for i,z in enumerate(('aksam','gece','gunduz')):
        im=Image.open(f'{a}/zemin-{z}.png').convert('RGB'); w,h=im.size; k=int(w*.62); hh=int(k*150/240); x,y=int(w*.36),int(h*.06); o.paste(im.crop((x,y,x+k,y+hh)).resize((240,150),Image.LANCZOS),(i*240,0))
    o.save(f'{b}/zemin-s.webp',quality=84,method=6); print('zemin-s')
