# Sanat varlıkları

Menü ve kimlik görselleri. Yollar `duo/web/` köküne göredir; hepsi APK içinde çevrimdışı gelir. `worlds/`, `banner/`, logo, simgeler ve hayvan avatarları sıfırdan üretildi. Ekrandaki gece göğü kodla çizilir (`js/screens/sh-sky.js`). `hero.webp` ile insan avatarları ilk maketlerden türetildi.

## Oyun dünyaları: `assets/art/worlds/`

Her oyun için iki boy: `<id>.webp` (900×900, saydam, ≤140 KB) ve `<id>-s.webp` (320×320, saydam). Kimlikler `js/games/registry.js` ile aynıdır.

| id | Sahne |
|---|---|
| `race` | Gökdelenler arasında kıvrılan neon yol, mavi ve pembe araç |
| `tavla` | Çiçekli çardak altında açık tavla, zarlı fenerler, iki çay |
| `hockey` | Karlı adada neon hokey masası, skor tabelası, iki kardan adam |
| `words` | Harf taşlarından kapı ve köprü, küçük gölet, dizili kelimeler |
| `pisti` | Kırmızı perdeli yeşil masa, iskambilden kule |
| `yedili` | Tebeşir halkasında pis pis sırıtan pembe 7, uçuşan ceza kartları, gazozlar |
| `golf` | Yel değirmeninden öne açılan yeşil parkur, kalpli bayrak, iki top, sakura ve kardan adam (oyunun kendi eşyalarıyla: `tools/uretim/golf/afis.py`) |
| `sonkat` | Petrol yeşili asansör kulesi, pirinç katlanır kapı, kırmızı neon, dev sigortalar, yanan ampuller |
| `pool` | Ahşap salonda yeşil çuhalı masa, asma lambalar, 8 numaralı neon |
| `okey` | Çini zeminde okey masası, ıstakalar, çaydanlık, ışık dizisi |
| `penalty` | Işıklı küçük stadyum, tribün, kale, falsolu top |
| `wheel` | Ampullü büyük çark, harf kutuları, basamaklı sahne |
| `four` | Mavi dörtle tahtası, düşen taş, iki yanda taş yığınları |
| `tassur` | Limon ağaçları arasında dev taş tahtası, tepeden inen 6, alttan düşen 4, limonatalar |
| `xox` | Ay ışığında göl, suyun üstünde ışıkla çizilmiş üç taş tahtası, iskele ve fener |
| `battle` | Deniz feneri, fırtına bulutu, iki filo, şelaleyle dökülen deniz |
| `quiz` | Neon kemer, soru işaretli kristal, karşılıklı iki kürsü |
| `draw` | Şövalede kedi resmi, dev kalemler, palet |
| `names` | Açık defter, altın A, küre, kale, fil: ad, şehir, hayvan |
| `detective` | Yağmurda dedektif bürosu, pano, olay yeri şeridi, iki şemsiye |
| `worlds` | Aydınlık ada ve gölge ada, kristal köprü, mor geçit |
| `birds` | Kristal mağara, taş kalp, mavi ve pembe kâğıt kuş |
| `telepathy` | Karşılıklı iki koltuk, kalpli düşünce bulutları, altın bağ |
| `secrets` | Dev açık günlük, dolma kalem, mühürlü zarf, üç kart |
| `island` | Oyunun kendi sahnesi: ışıkları yanan taş ve ahşap ev, havuz, tezgâh, posta kutusunun yanında çift (`tools/uretim/ada21/afis.mjs`, `afis.py`) |

Kompozisyon: ada karenin ortasındadır, kenarlarda en az birkaç piksel boşluk kalır. Parıltılar alfa kanalına işlenmiştir; koyu zeminde kullanın (açık zeminde ışık haleleri soluk görünür). Yavaş dikey salınım (±6 px, 5–7 sn) havada asılı hissini güçlendirir.

## Yan menü afişleri: `assets/art/banner/`

Her oyun için `<id>.webp` (960×320, tam kare, solunda başlık için yumuşak alan).

## Kimlik: `assets/art/`

| Dosya | Boyut | Kullanım |
|---|---|---|
| `logo.webp` | 1100 px geniş, saydam | “DUO / KALPTEN KALBE” 3B yazı ve iki kalp |
| `hero.webp` | 1210×1018, saydam | Açılış ve bağlanma ekranı; kenarları yumuşakça silinir |
| `icon-512.png`, `icon-192.png` | yuvarlatılmış kare, saydam köşe | Mağaza, eski Android, favicon |
| Android uyarlanabilir simge katmanları | 432×432 (108 dp @4x) | Pakette değil: `android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_{fg,bg}.png`; ön plan güvenli dairenin içindedir |

## Açılış sahnesi: `assets/art/acilis/`

Gün batımında iskelede oturan iki kişi, yanlarında köpekleri, karşıda adaları. Resim 1080×2250 kadrajında (12:25), uzaklığa göre katmanlıdır; yerleri `index.html` içindeki `#acilis` sahnesinde yüzde olarak yazar.

| Dosya | Katman |
|---|---|
| `gok.webp` | gökyüzü ve güneş (üst %52) |
| `ada.webp` | deniz, ada, ev, fener, balon (%21,5–80, saydam) |
| `pul1–4.webp` | sudaki güneş kırıntıları; sırayla parlar |
| `on.webp` | iskele, çift, köpek, fener (%42–100, saydam) |
| `dizi.webp` | üstteki ampul dizisi |
| Pakette değil: `android/app/src/main/res/drawable-nodpi/kapak.webp` | katmanların birleşmiş ilk karesi; sayfa yüklenene dek Android gösterir |

Karakterler, ada yapıları ve hayvanlar oyunun kendi modelleridir (`disaaktar.mjs`, `hayvan.mjs` paketten çıkarır); saçlar oyundaki tutamların sık halkalı hâlidir (`tools/uretim/kit3d/saclar.py`), üstlerine saç ve tüy telleri render sırasında eklenir. Üretim: `tools/uretim/acilis/` → `gok.py`, `ada.py`, `cift.py`, `dizi.py`, sonra `paketle.py` ve `html.py`. Katman değişirse kapak da yenilenmelidir (`paketle.py` ikisini birlikte yazar).

## Avatarlar: `assets/art/avatars/`

256×256 webp, tam dolu zemin (yuvarlak kırpma için). Kimlikler `js/core/ui.js` içindeki `AVATARS` ile aynıdır.

* `can`, `elif`: ilk maketteki portrelerden ayıklandı; telefon çerçevesi ve ışık izi temizlendi, zemin yenilendi.
* `deniz`, `mira`: aynı portrelerden türetildi (ayna, saç, ten, kazak renkleri; gözlük; çil ve çiçek).
* `kedi`, `tilki`, `panda`, `tavsan`: Blender'da kürklü 3B render.

## Üretim ve lisans

* Blender 5.3 Cycles, OIDN gürültü giderme, saydam film. Ortak ışık düzeni: soldan camgöbeği, sağdan pembe, arkadan altın; 85 mm kamera, yaklaşık 26° yukarıdan. Renk eşleme ve parıltı (bloom) numpy ile eklenir.
* Bazı sahnelerdeki kaya, eğrelti, koltuk, sandık, fener ve benzeri modeller ile taş, ahşap, deri dokuları **Poly Haven**'dandır (CC0, atıf gerekmez). Araçlar, binalar, ağaçlar, kitaplar, kasa, gözlemevi, kristaller, çim ve çiçekler bu proje için modellendi.
* Yazı tipi: Baloo 2 (SIL OFL 1.1).
* Jenerik ekranı bu bilgileri `assets/art/CREDITS.json` dosyasından okur.
* Sahne kaynakları (Blender Python betikleri) `tools/uretim/` altındadır; dokular ve modeller CC0 kaynaklardan indirilir.
