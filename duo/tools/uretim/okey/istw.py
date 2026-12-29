import os
from PIL import Image
for a,b in (('A','a'),('B','b')):
    if os.path.exists(f'ist-{a}.png'):
        i=Image.open(f'ist-{a}.png').convert('RGBA'); i.save(f'web/assets/games/okey/istaka-{b}.webp',quality=86,method=6); print(a,i.size)
