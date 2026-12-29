from PIL import Image, ImageOps
import os
O='web/assets/games/draw/'; I='out/'
for a in 'kalem firca neon sprey kova silgi'.split():
    im=Image.open(I+a+'.png').convert('RGBA'); im.save(O+f'alet-{a}.webp',quality=88,method=6)
    if a!='silgi':
        m=Image.open(I+a+'_m.png').convert('RGBA'); L=m.convert('L'); al=m.split()[3]
        from PIL import ImageChops
        o=Image.new('RGBA',m.size,(255,255,255,0)); o.putalpha(ImageChops.multiply(L,al)); o.save(O+f'alet-{a}-m.webp',quality=80,method=6)
z=I+'zemin.png'
if not os.path.exists(z): z=I+'zemin_t.png'
Image.open(z).convert('RGB').resize((860,1864),Image.LANCZOS).save(O+'zemin.webp',quality=84,method=6)
