# sade.mjs'den sonra: paketleri zopfli ile yeniden sıkıştırır (HAM=1 ile yazılan .ham dosyalarından), dokuları gözle ayırt edilmeyen kalitede WebP yapar.
# Kullanım: python3 sikistir.py <sade çıktısı> <ilk dokuların klasörü> <hedef assets/games/island>   (pip: zopfli, pillow)
import os, sys
import zopfli.gzip as z
from PIL import Image
ham, tex, out = sys.argv[1:4]
for f in ('ada', 'ada2', 'hayvan', 'mobilya', 'yasam'):
    with open(f'{ham}/{f}.ham', 'rb') as i, open(f'{out}/{f}.bin', 'wb') as o: o.write(z.compress(i.read(), numiterations=8))
# ad: (kaynak uzantısı, kalite). detail/detail2 ailesi kayıpsız PNG'den, ötekiler elde olan WebP'den
for n, (e, q) in {'detail': ('png', 60), 'detail2': ('png', 72), 'detail2_h': ('png', 72), 'leaf': ('webp', 65), 'vitrin': ('webp', 60), 'yasam': ('webp', 64), 'esya': ('webp', 66), 'pazar': ('webp', 70)}.items():
    s = Image.open(f'{tex}/{n}.{e}'); s.convert('RGBA' if s.mode in ('RGBA', 'LA', 'P') else 'RGB').save(f'{out}/{n}.webp', 'WEBP', quality=q, method=6, alpha_quality=65)
print(sum(os.path.getsize(f'{out}/{f}') for f in os.listdir(out)) >> 10, 'KB')
