from PIL import Image
import os
O='out/'; V='web/assets/games/words/'
a=Image.new('RGBA',(208*9,208*2))
for i,s in enumerate(('fildisi','bambu','gece','gul')):
    for r,y in enumerate('AB'):
        for k,q in enumerate(('','r')): a.paste(Image.open(f'{O}t-{s}-{y}{q}.png'),((i*2+k)*208,r*208))
a.paste(Image.open(O+'t-altin-P.png'),(8*208,0)); a.save(V+'taslar.webp',quality=90,method=6)
s=Image.new('RGBA',(800,320))
for i,n in enumerate('mayin cal buz bulut yarim bahsis tekrar takas yildiz torba'.split()): s.paste(Image.open(f'{O}s-{n}.png'),(i%5*160,i//5*160))
s.save(V+'surpriz.webp',quality=90,method=6)
h=Image.open(O+'h.png').convert('RGBA'); bg=Image.new('RGBA',h.size,(12,40,36,255)); bg.alpha_composite(h); bg.convert('RGB').save(V+'kareler.webp',quality=90,method=6)
Image.open(O+'cerceve.png').save(V+'cerceve.webp',quality=90,method=6); Image.open(O+'istaka.png').save(V+'istaka.webp',quality=90,method=6)
b=O+('bahce2.png' if os.path.exists(O+'bahce2.png') else 'bahce.png'); Image.open(b).convert('RGB').save(V+'bahce.webp',quality=82,method=6); print(b)
