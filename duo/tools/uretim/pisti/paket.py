from PIL import Image
import os
o='web/assets/games/pisti/'; os.makedirs(o,exist_ok=True)
Image.open('deste.png').convert('RGB').save(o+'deste.webp',quality=90,method=6)
Image.open('sirt.png').convert('RGB').save(o+'sirt.webp',quality=90,method=6)
m=Image.open('deste-m.png').convert('L').resize((2048,880),Image.LANCZOS); m.save(o+'deste-altin.webp',quality=70,method=6)
m=Image.open('sirt-m.png').convert('L').resize((780,218),Image.LANCZOS); m.save(o+'sirt-altin.webp',quality=70,method=6)
for f in sorted(os.listdir(o)): print(f,os.path.getsize(o+f)//1024,'KB')
