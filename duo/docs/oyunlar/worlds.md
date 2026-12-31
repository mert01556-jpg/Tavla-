# 6. Boyutlar Arası: İki Dünya (sürüm 2)

Yandan görünüşlü, gerçek zamanlı iki kişilik platform. A (Işık) gündüz boyutunda, B (Gölge) gece boyutunda yürür; ikisi aynı haritadadır. Her telefon dünyayı kendi boyutunun ışığıyla çizer, partnerin çevresinde öteki boyuta açılan bir hâle görünür. İkisi de geçide varınca iki dünya birleşir.

Kod: `web/js/games/worlds/` · Varlıklar: `web/assets/games/worlds/` (≈ 580 KB) · İlerleme anahtarı: `worlds2`

| Dosya | Görev |
|---|---|
| `levels.js` | 5 dünya × 8 bölüm: ad, etiket, gereken yıldız (menü okur, hafif) |
| `maps/w1–w5.js`, `maps/build.js` | Haritalar: her bölüm yan yana (ya da üst üste) dizilen odalardan kurulur; her odada bir ateş (kontrol noktası) |
| `engine.js` | Kurallar ve fizik. Çizim, DOM, ağ bilmez; tarayıcıda ve node'da aynı kod |
| `pilot.js` | Otomatik oyuncu: haritadaki kısa planı okur, yolu kendi bulur, her hamleyi önce motorda dener. Bot ve testler kullanır |
| `check.mjs`, `logic.js` | Denetçi (aşağıda) |
| `par.js` | Denetçinin ürettiği bitirme süreleri; hedef süre = süre × 1,9 + 22 sn |
| `index.js` | Ağ, olay → ses/titreşim/söz, bitiş, bot |
| `view.js`, `scene.js`, `terrain.js`, `mat.js`, `kit.js`, `looks.js` | Kamera, karakterler, düzenekler, kaya heykeli, malzemeler, dünya renkleri |
| `hud.js`, `words.js`, `style.css` | Arayüz, bütün metinler, görünüm |

## Kurallar

- Çubuk yürütür, sağ alttaki büyük düğme zıplatır (basılı tutma süresi yüksekliği belirler), onun yanındaki düğme bağlama göre değişir: Çek, Bas, Birlikte bas, Çevir, Al, Fırlat, Bırak, Kaldır, İn. Yapacak iş yoksa “Buraya” partnere işaret yollar.
- Zıplama 2 kare. Partnerin başından 3 kare, sandık elindeyken 1 kare. Fırlatılan partner yaklaşık 4,7 kare yükselir ya da 6–7 kare ileri gider.
- **Düşen** kendi son ateşinde doğar (≈ 1 sn). Kovalamacada biri, bekçide ikisi birden düşerse ikili ortak son ateşten başlar.
- **Yeniden dene** (dönen ok): ikisi de onaylayınca düzenekler başa döner, ikisi birden *ikisinin de ulaştığı* son ateşte başlar. Taşlar ve süre korunur. Biri düştükten sonra 32 sn, normalde 75 sn ilerleme olmazsa düğme kendini hatırlatır.
- **Suçlu kim:** düşmeye partner yol açtıysa (kapıyı/eziciyi/köprüyü bırakmak, siperi çekmek, kötü fırlatmak, omuz ya da sandığı ayağın altından almak) iki telefonda ayrı mesaj çıkar, partner sahnede “SUÇLU” diye duyurulur (25 sn’de en çok bir kez, kovalamaca ve bekçide yok), sonuç metni kimin kimi kaç kez düşürdüğünü söyler. Bırakma penceresi 1,7 sn + plakanın `lag` süresi. Yalnız partnerin gördüğü dikene basmak `sus` sayılır, suç yazılmaz. Kod: `World.blame`.
- **İşaret:** dünyaya kısa dokunuş (< 280 ms, ekranın %16–66 yüksekliği) iki telefonda numaralı iğne bırakır; kişi başı en çok 3, ömür 6 sn. Tek kişilik oyunda bot, insanın göremediği dikenleri ve taşları böyle gösterir.
- **Nişan:** elinde bir şey varken çubuk yukarı/çapraz itilirse karakter yerinde durur. Fırlatılan oyuncu çubuğa dokunmazsa ön izleme yayını izler.
- **Aşağı in:** tek yönlü platformda çubuğu 0,3 sn aşağı tutmak, altta güvenli zemin varsa indirir (elinde eşya varken çalışmaz). Öldürücü havuzda yüzen sandık, üstündeyken alınamaz. Elinde sandıkla uygulaması kapanıp açılan oyuncu sandığı aldığı yerde bulur.
- Bölüm başına en iyi süre `sure<no>` ilerleme anahtarında durur; hedef geçildiyse üst şeritte “rekor” yazar.
- Yıldız: bitirmek, bütün taşlar, hedef süre. Taşı yalnız kendi renginin sahibi alır.

## Dünyalar

| Dünya | Yeni gelenler | Final |
|---|---|---|
| 1 Uyanan Adalar | ışık havuzu, gölge lavı, zehir, plaka, kapı, köprü, omuz basamağı, renkli taşlar, sandık, çift mühür | yükselen karanlık |
| 2 Kristal Şelaleler | hareketli ve dökülen platform, yarık (eşya geçidi), rüzgâr, sahipli küpler | yandan kovalayan karanlık |
| 3 Gölge Bahçesi | yalnız partnerin gördüğü diken ve taşlar, bekçi böceği, ezici, terazi | Bahçenin Bekçisi (4 vuruş) |
| 4 Işık Rasathanesi | renkli ışın ve gövdeyle siper, ayna, alıcı, ayna küpü, kum saati, partneri fırlatma | Merceğin Gözü (3 vuruş) |
| 5 Zamanın Kalbi | üç saniye gecikmeli yankı, ters yürüyen ikiz, hepsinin birleşimi | Zamanın Kalbi (4 vuruş) + son koşu |

## Harita yazmak

```js
level({ echo: 3, up: false, rooms: [{ m: [satırlar], o: { p: {t:'plate'}, d: {t:'door', on:'p&!q|r'} }, A: 'plan', B: 'plan', n: { p: ['Başlık','Açıklama'] } }] })
```
Karolar: `#` kaya, `=` tek yönlü, `%` dökülen, `L` ışık havuzu, `S` gölge lavı, `T` zehir, `^ v` diken, `p q` A'nın / B'nin göremediği diken, `a b` yalnız A'yı / B'yi taşıyan, `x y` aynısı ama sahibi görmez, `o` sandık, `u w` A / B küpü, `m` ayna küpü, `* +` A / B taşı, `C` ateş, `A B` doğuş, `E F` geçitler. Odanın `o` listesinde tanımlanan harf karonun önüne geçer.

Öğeler: `plate {w2, keep, lag, who, need}`, `lever`, `btn {T}`, `sync`, `door`, `bridge {who}`, `mov {to, T | on}`, `scale {with, d}`, `wind {f}`, `rift {with, out}`, `laser {dir, col, T, duty, on}`, `mir {s}`, `recv {col, keep}`, `crush {d, T, ph, on}`, `bug {to, T, seen, stun}`; bölümde `mirror`, `chase`, `boss`.

Plan adımları `;` ile ayrılır: `x,y` git, `@h` harfe git, `?koşul` bekle (`P@x,y`, `P>x`, `c0>x`, sinyal, `!`), `use`, `take`, `toss ur`, `on P`, `stomp`, `launch ur x,y`, `flyto`, `till`, `wait`, `exit`. Odada yazılan koordinatlar odaya göredir.

**Harita değişirse** `node check.mjs --write` çalıştırılır (≈ 1–2 dk).

## Denetçi

- `node check.mjs [bölüm…]`: iki otomatik oyuncu, gecikmeli bir ağ üzerinden bölümü baştan sona oynar; bitiş ve bütün taşlar şarttır. `--gecikme=300 --paket=125` yedek hattı taklit eder, `--tekrar=n` farklı rastgelelik, `-v` olay dökümü.
- `node check.mjs --kapi`: kapıların ayırdığı bölmelerde, birinin ölmesi ikiliyi çaresiz bırakıyor mu diye bütün durumları tarar. Köprü, zıplama ve sandık için iyimserdir: bulduğu çıkmaz gerçektir, bulamaması kanıt değildir. Kapısız 8 bölümü denetlemez. Kalan ayrılıkları (ör. biri köprüyü geçip düşer, öteki ilerlemiştir) geri yürümek ya da “Yeniden dene” çözer.

- `node check.mjs --kaza=4 [bölüm…]`: her bölümde, eşit aralıklı 4 anda önce A'yı sonra B'yi düşürür. İkili takılırsa ikisi adına “Yeniden dene”ye basar (en çok 4). `×n` kaç kez basıldığını, `KİLİT` kurtulamadığını gösterir. Otomatik oyuncu geri yürümeyi bilmediği için insan ikiliden daha sık basar.

## Ağ ve eşitleme

Her telefon kendi karakterini 120 Hz sabit adımla yürütür ve kendi ölümüne kendi karar verir. Platform, ezici, böcek, ışın ve bekçi saldırıları ortak saatin saf fonksiyonudur. Konum `ctx.state('p')` ile gider (≈ 90 B); alıcı uyarlanan gecikmeyle ara değer üretir.

Kalıcı doğru `ctx.shared` içindedir. `ep` deneme sayısıdır; düzenek anahtarları `ep:` önekini taşır, yeniden denemede kendiliğinden eskir.

| Anahtar | Yazan | Anlam |
|---|---|---|
| `ep:p.A/B` | kendi rolü | basılı plakalar (kendi bedeni, yankısı, ikizi, sahip olduğu eşya) |
| `ep:v.<öğe>` | kullanan (mühürde kurucu) | kol, ayna, düğme zamanı |
| `ep:y.<mühür>.A/B` | kendi rolü | basış zamanı; fark ≤ 0,9 sn ise kurucu açar |
| `ep:c.<n>` | eşyanın sahibi | konum, taşıyan, sahip, yön, zaman |
| `ep:b.` `r.` `l.` `ch.` `bs` | olayı yapan / kurucu | sersemleme, dökülme, kalıcı plaka, kovalamaca, bekçi aşaması |
| `k.A/B`, `d.A/B`, `w.A/B` | kendi rolü | ateş, düşme sayısı, son düşme `[neden, zaman, suç türü ya da 0]` |
| `f.A/B` | düşen | partnerin beni kaç kez düşürdüğü |
| `g.<n>`, `again.A/B`, `rq`, `t0`, `end` | alan / kendi rolü / ölen / kurucu | taş, yeniden deneme onayı, ortak yenileme, başlangıç, bitiş |

İşaretler kalıcı değildir: tek seferlik `w:im` iletisiyle gider.

Yeniden açılan telefon her şeyi bu kayıttan kurar ve son ateşinde doğar.

## Görsel

- `kit.bin`: Blender'da üretilen model takımı (kendi üretimimiz). `detail.webp`: R kaya (prosedürel, `tools/uretim/worlds/detail_r.py`), G döşeme (Poly Haven Rock Wall 10, CC0) ve B çimen (`tex.py`). Işık efektleri kayayı değil, yumuşak bulut gürültüsünü (`cloudTex`, `tC`) okur.
- Aynı kaynağa bağlı düzenekler aynı renkte yanar; kayanın önünde kaynaktan hedefe noktalı hat akar. Plakanın üstünde renkli ışık perdesi vardır ve önünde çimen bitmez.
- İkiz odalarında, ikizini yakacak karonun simetriğinde eğik uyarı şeritleri yükselir.
- Gündüz görünümünde gökyüzü açık olduğu için ışınlar ve kristal taşlar doygun, koyu kenarlı çizilir (`mat.js`: `beamMat`, `crystalMat`, `dk`).
- Bekçi her vuruştan sonra 6 sn kalkan açar (yüzünün çevresindeki yay azalır); kalkan inmeden vuruş sayılmaz. Vuruşlar yeniden denemede silinmez.
- Bekçide sıradaki hedefin üstünde altın işaret durur; kalan vuruş bölüm sekmesinde görünür.
- Sağ üst 64×170 px kabuğa bırakılmıştır.

- **Katmanlar:** gökyüzü iki boyut için ayrı küçük hedefe 8 karede bir çizilir (`S.skyTick`), ekrana tek dörtgenle basılır (gündüz ışık huzmeleri, gece ay). Üç sıra uzak tepe (`ridgeQuad`) kayadan sonra, en uzak derinlikte çizilir. Gündüz kelebek, gece ateşböceği.
- **Tehlike:** beni yakan havuzun üstünde alev/buhar perdesi (`fringeMat`), dikenlerde nabız. Partnerin havuzu sakin görünür.
- **Karakterler:** boyları 1 kare, dolu renkli, rol renginde parlak dış çizgili. Yankı ve ikiz hologram kalır.
- **Üçgen bütçesi:** her bölüm karede ≤ ~110 bin. Arazi görünmeyen arka yüzleri kurmaz, gölge geçişi seyrek dizinle çizilir (`assets/games/worlds/kit-seyrek.bin`, üretim `tools/uretim/worlds/seyrek.mjs`), karakterler `lod: 1` kullanır. Ölçüm: `node tools/olc.mjs worlds:bolum1 --bolum 40`.
- **Derleme:** ışın, dikit, dalga `S.prime()` ile `warm` öncesi kurulur. Duran nesnelerin malzemesi `shadowSide: BackSide` kullanır: three, ortak gölge malzemesinde yüz değişimini izlemediği için sıraya göre oyunun ortasında derliyordu.

## Hareket ve akıcılık

- Fizik 120 Hz sabit adım. Zıplama yayları sürüm 2 ile aynıdır (bölüm zamanlamaları buna bağlı); hızlanma, dönüş (yerde 120, havada 58), erken basma payı .14 sn ve kenar payı .11 sn iyileştirildi. Zıplarken ≤ .2 kare eksik kalan kenar tamamlanır, tavan köşesi kaydırır.
- Çizim konumu adımlar arasında ara değerdir (`World.at`). Partner: hızlı Hermite ara değeri, en çok .12 sn sönümlü ileri tahmin, saat düzeltmesi ± %12. Partnerin taşıdığı sandık aynı saatle oynar.
- Kare zamanı `document.timeline.currentTime`dan okunur, ortak saate yumuşak yaklaşır.
- Kamera kritik sönümlü yaydır: koşu yönüne 1,9 kare bakar, zıplarken yere bağlı kalır, partner uzaklaşınca 7 birime kadar açılır.
- Çubuk: 6 px ölü bölge, 26 px'te tam hız, taban parmağı izler. Zıplama düğmesi 110 px (kısa ekranda 102); sağ altta düğmeyi ıskalayan dokunuş da zıplama sayılır.
- Adım döngüsü kalıcı dizi ve işlevler kullanır (`q_`, `M0–M2`, `gs`, `gf`): orada yeni nesne üretme.

- Otomatik oyuncu saniyede en çok ~60 karar verir (`drive`), aradaki karede girdiyi aynen sürer: 60, 120 ve 144 Hz telefonda aynı oynar.
- Eylem düğmesi: yarım kareden uzak bir kol, ayağının dibindeki sandığın önüne geçmez (`World.action`).

## Test

`view.test`: `autoplay(on)`, `state`, `retry()`, `world`, `view`, `hud`. Otomatik oyuncu yalnız kendi rolünün girdilerini üretir; partneri ağdan görür.
