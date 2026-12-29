# Sanat varlıkları

Menü ve kimlik görselleri. Yollar `duo/web/` köküne göredir; hepsi APK içinde çevrimdışı gelir. `worlds/`, logo, simgeler, hayvan avatarları ve gökyüzü sıfırdan üretildi. `hero.webp` ile insan avatarları kullanıcının kendi mockup'ından türetildi.

## Oyun dünyaları: `assets/art/worlds/`

Her oyun için iki boy: `<id>.webp` (900×900, saydam, ≤140 KB) ve `<id>-s.webp` (320×320, saydam). Kimlikler `js/games/registry.js` ile aynıdır.

| id | Sahne |
|---|---|
| `race` | Neon viyadük, ışık bağıyla bağlı mavi ve pembe araç, gökdelenler |
| `maze` | Yosunlu taş labirent, parlayan harf taşları, iki rünlü geçit |
| `beat` | Kalp biçimli sahne, iki ışık şeridi, cam kalp, hoparlörler, notalar |
| `mystery` | Kesit kütüphane: kitaplıklar, çalışma masası, kasa, küre, ay ışığı alan pencere |
| `telepathy` | Karşılıklı iki koltuk, kalpli düşünce bulutları, altın bağ |
| `worlds` | Aydınlık ada ve gölge ada, kristal köprü, mor geçit |
| `stars` | Gözlemevi, büyük teleskop, kalp takımyıldızı |
| `secrets` | Dev açık günlük, dolma kalem, mühürlü zarf, üç kart |
| `wave` | Kristal mağara ağzı, birleşince altına dönen iki dalga, kâğıt ışık kuşu |
| `island` | Büyük ağaç, ışık zincirleri, salıncak, kulübe, küçük gözlemevi, gölet |

Kompozisyon: ada karenin ortasındadır, kenarlarda en az birkaç piksel boşluk kalır. Parıltılar alfa kanalına işlenmiştir; koyu zeminde kullanın (açık zeminde ışık haleleri soluk görünür). Yavaş dikey salınım (±6 px, 5–7 sn) havada asılı hissini güçlendirir.

## Kimlik: `assets/art/`

| Dosya | Boyut | Kullanım |
|---|---|---|
| `logo.webp` | 1100 px geniş, saydam | “DUO / KALPTEN KALBE” 3B yazı ve iki kalp |
| `hero.webp` | 1210×1018, saydam | Açılış ve bağlanma ekranı; kenarları yumuşakça silinir |
| `bg-night.webp` | 1080×1920 | Kutup ışıklı gece göğü; `background: center/cover` |
| `icon-512.png`, `icon-192.png` | yuvarlatılmış kare, saydam köşe | Mağaza, eski Android, favicon |
| `icon-fg-432.png`, `icon-bg-432.png` | 432×432 (108 dp @4x) | Android uyarlanabilir simge katmanları; ön plan güvenli dairenin içindedir |

## Avatarlar: `assets/art/avatars/`

256×256 webp, tam dolu zemin (yuvarlak kırpma için). Kimlikler `js/core/ui.js` içindeki `AVATARS` ile aynıdır.

* `can`, `elif`: kullanıcının `baglan.jpg` görselinden ayıklandı; telefon çerçevesi ve ışık izi temizlendi, zemin yenilendi.
* `deniz`, `mira`: aynı portrelerden türetildi (ayna, saç, ten, kazak renkleri; gözlük; çil ve çiçek).
* `kedi`, `tilki`, `panda`, `tavsan`: Blender'da kürklü 3B render.

## Üretim ve lisans

* Blender 5.3 Cycles, OIDN gürültü giderme, saydam film. Ortak ışık düzeni: soldan camgöbeği, sağdan pembe, arkadan altın; 85 mm kamera, yaklaşık 26° yukarıdan. Renk eşleme ve parıltı (bloom) numpy ile eklenir.
* Bazı sahnelerdeki kaya, eğrelti, koltuk, sandık, fener ve benzeri modeller ile taş, ahşap, deri dokuları **Poly Haven**'dandır (CC0, atıf gerekmez). Araçlar, binalar, ağaçlar, kitaplar, kasa, gözlemevi, kristaller, çim ve çiçekler bu proje için modellendi.
* Yazı tipi: Baloo 2 (SIL OFL 1.1).
* Jenerik ekranı bu bilgileri `assets/art/CREDITS.json` dosyasından okur.
* Sahne kaynakları (Blender Python betikleri) repoda değildir; repoda yalnızca bitmiş görseller bulunur.
