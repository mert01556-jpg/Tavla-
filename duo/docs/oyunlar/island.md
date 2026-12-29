# 10. Rüya Adamız ve Mağaza

Çiftin ortak evi. Kazanma ya da kaybetme yoktur; iki kişi ayrı zamanlarda girip çıkar, birlikteyken birbirini canlı görür. Ulu ağacın altındaki salıncak kapanış ve açılış karesidir: ada her girişte orada başlar.

- 83 ada eşyası (10 kategori), her karakter için kombin, aksesuar, saç modeli ve saç rengi, 12 araba boyası.
- 5 büyüme aşaması ortak seviyeyle açılır: Filiz Koyu (1), Çiçekli Bahçe (5), Işıklı Koru (10), Gün Batımı Sahili (18), Rüya Adası (28).
- İkisinin de adaya uğradığı her gün bahçeye yeni kır çiçekleri ekler.

## Dosyalar

| Dosya | Görev |
|---|---|
| `js/shared/items.js` | Katalog, sahiplik, görünüm ve yerleşim birleşimi; ada, mağaza ve hediyeler buradan okur |
| `island/index.js` | Kurulum, kameralar, dokunma, düzenleme, döngü |
| `island/world.js` | Arazi, deniz, gök, çimen, ışık, hava |
| `island/builder.js` | Eşyaların çizimi, yer kuralları, seçme, oturma yerleri |
| `island/actors.js`, `island/path.js` | İki karakter: yol bulma, yürüme, oturma, sarılma, dans |
| `island/pets.js`, `island/life.js` | Dostlar; sandık, dilek fenerleri, sinema, araba |
| `island/special.js` | Mevsim, hava, özel gün süsleri |
| `island/hud.js`, `island/style.css` | Arayüz |
| `island/pack.js`, `island/thumbs.js`, `island/icons.js` | Model paketi ve malzemeler, vitrin resimleri, simgeler |
| `js/screens/shop.js` | Mağaza |
| `assets/games/island/` | `ada.bin` (bütün modeller), 3 doku, vitrin ve araba atlası, pazar resmi: toplam 3 MB, hepsi kendi üretimimiz |

## Ağ ve senkron veri modeli

Kalıcı her şey ortak kasadadır (`store`): çevrimdışı yazılır, bağlanınca son yazan kazanır kuralıyla birleşir.

| Anahtar | İçerik |
|---|---|
| `isl/i/<kimlik>` | `{t, x, z, r}` yerleşmiş eşya; `x` yoksa çantada. Baştan gelen eşyaların kimliği sabittir (`d-…`), ilk taşınışta kasaya yazılır |
| `isl/own/<id>` | Alınmış kıyafet; `g/race/own/<id>` alınmış araba boyası (yarışla ortak) |
| `isl/look/<rol>` | Giyilenler; `g/race/skin<rol>` seçili boya; adadaki ortak araba en son seçilen boyayı taşır |
| `isl/ch/<gün>/<rol>` | Sandık: `{s: tap, done, solo; n; at}`. Her telefon yalnız kendi payını yazar, ödül iki kez verilemez |
| `isl/wish/<id>` | Dilek: metin, yazan, zaman |
| `isl/visit/<gün>/<rol>` | Uğranan günler; ikisinin de uğradığı günler bahçeyi büyütür |
| `isl/hug/<rol>` | Partner yokken bırakılan sarılma; partner girince gösterilir |
| `isl/sky`, `isl/music` | Ortak gökyüzü ve gramofon seçimi |

Canlı veriler (kaybolması sorun değildir, hep en yenisi geçerlidir):

- `state('p')`: karakterin konumu, oturduğu yer, hareketi.
- `state('c')`: düzenleme imleci ve elde tutulan eşya; partner eşyayı sürüklenirken görür.
- `send('hug')`, `send('act')`, `send('chest')`, `send('wish')`, `send('pet')`: anlık jestler.

Hareketli dostlar, film sırası, hava ve hediyeler ortak saatten ve günden hesaplanır; ağdan geçmez.

**Çakışma:** Partnerin tuttuğu eşya seçilemez. İkisi aynı anda tutarsa kurucu öncelik alır. Çevrimdışıyken aynı eşya iki yerde taşınırsa son taşıma geçerlidir; farklı eşyaların taşınması kaybolmaz.

## Günün sandığı

1. Dokunan ilk kişinin dokunuşu gün boyu bekler; partner aynı anda adada olmak zorunda değildir.
2. İkinci dokunuşla açılır: 120 puan, ortak seri günü başına 8 fazlası (en çok 10 gün) ve 60–260 puanlık, adada henüz olmayan sürpriz bir eşya. Kamera sandığa yaklaşır, kapak açılır, sonra ödül sayfası gelir.
3. Tek başına açan kendi payının yarısını alır. Sandık gece yarısı yenilenir.

## Etkileşimler

| Dokunulan | Sonuç |
|---|---|
| Yer | Karakter yürür, kamera izler |
| Partner | Sarılma; ikisi 8 saniye içinde dokunursa birlikte sarılırlar (telefon saatine değil, haberin varışına bakılır) |
| Salıncak, bank, şezlong, hamak, masa… | Yan yana oturma |
| Dostlar | Sevilir, tepki verir |
| Sinema | Albüm fotoğrafları perdede; ileri, geri |
| Teleskop, gözlemevi, kulübe, köşk, labirent, çadır, mağara, kapı, gramofon | İlgili oyunun bölüm haritası |
| Dilek kuyusu, El menüsü | Yazılı dilek feneri; gökte dokununca okunur |
| Künye kartı | Oturum süresi, biten oyunlar, puan, yaklaşan özel gün, son anılar |

## Gökyüzü ve mevsim

Gök telefonun saatine göre akar: şafak, gündüz, gün batımı, yıldızlı gece. İstenirse çift bir göğü sabitler. Kışın kar, ilkbaharda taç yaprağı, sonbaharda dökülen yaprak vardır. Yılbaşında süslü çam ve hediyeler, Sevgililer Günü ile çiftin özel günlerinde kalp balonlar ve taç yaprakları gelir.

## Düzenleme

Üstten görünüm; tek parmak eşyayı ya da görüntüyü sürükler, iki parmak yakınlaştırır. Döndürme 22,5 derece, ızgara 25 cm (kapatılabilir). Eşya ekran kenarına sürüklenince görüntü de kayar. Uygun olmayan yerde halka kırmızı olur ve nedeni yazar: deniz, güverte, ağacın kökleri, salıncak, salıncak manzarası (yüksek eşya kamerayla çiftin arasına giremez) ya da başka bir eşya. Orada bırakılan eşya eski yerine döner. Ele alınan eşya birleşik ağdan yalnız kendi üçgenleri kapatılarak kalkar; ağ, bırakınca yeniden kurulur.

## El ergonomisi

- Dikey, tek elle. Bütün eylemler alt üçte birdedir; üstte yalnız künye kartı ve kabuğun üç düğmesi durur.
- Alt menü 54 px, araç düğmeleri 52 px, en küçük hedef 40 px.
- Sürükleme 9 px sonra başlar; dokunma ile karışmaz.
- 360×640 ve 390×844 ölçülerinde denenmiştir.

## Geri tuşu ve kamera

Android geri tuşu sırayla el menüsünü, seçili eşyayı, düzenlemeyi, sinemayı ve bilgi kartını kapatır; hiçbiri açık değilse adadan çıkar. Yürüyüş kamerası araya giren yüksek eşyaya göre yaklaşır, kameranın dibine gelen karakter gizlenir.

## Kopma toleransı

- Bağlantı kopunca partnerin karakteri köşesinde dinlenir, tuttuğu eşya bırakılır. Ada çalışmaya devam eder.
- Çevrimdışı düzenleme, alışveriş ve dilekler bağlanınca birleşir.
- Uygulamayı yenileyen kişi adaya döndüğünde yerleşim, sandık ve görünüm olduğu gibidir; diğeri hiç kesilmez.

## Arayüz bileşenleri

Künye kartı, sandık kartı, el menüsü, alt menü (Adamız, Oyun Seç, Anı Albümü, Sesli Sohbet, Özelleştir), eşya kartı, düzenleme çekmecesi (Çanta, Gökyüzü, Kıyafet, Mağaza), eşya araçları, partner imleci, isim etiketi, sinema denetimleri, sandık, özet ve dilek sayfaları.

**Mağaza:** gece pazarı girişi, ortak kese, yapışkan kategori şeridi, 12 tezgâh, ürün kartı (fiyat, adet, seviye kilidi, üzerinde), döner 3B önizleme sayfası, satın alma onayı. Tek para sevgi puanıdır; gerçek para yoktur.
