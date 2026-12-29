# 6. Boyutlar Arası: İki Dünya

Gerçek zamanlı 3B bulmaca-platform. A (Işık) gündüz boyutunda, B (Gölge) gece boyutunda yürür; iki boyut aynı ızgarada üst üste durur. Birinin kolu, plakası ya da kristali ötekinin yolunu açar. İkisi de geçide varınca iki dünya tek kareye birleşir ve sarılırlar.

Kod: `web/js/games/worlds/` · Varlıklar: `web/assets/games/worlds/` (≈ 560 KB)

| Dosya | Görev |
|---|---|
| `levels.js` | 5 dünya × 8 bölüm: ad, etiket, gereken yıldız (menü okur) |
| `maps.js`, `maps1–5.js` | 40 el yapımı harita: `{A:[satır], B:[satır], o:{harf: öğe}}` |
| `logic.js` | Saf kurallar: sinyaller, zemin, eylemler, çözücü, denetim |
| `check.mjs` | Denetçi: `node check.mjs [n…] [-v] [--write]`; `--write` → `plans.js` (hedef süre + hazır çözüm) |
| `sim.js` | Kendi karakterinin fiziği ve düzeneklerin canlandırması (çizim bilmez) |
| `auto.js`, `worker.js` | Otomatik oyuncu, bot ve “Yol göster” planı; çözücü ayrı iş parçacığında |
| `index.js` | Ağ, ara değerleme, hakem, olay → ses/titreşim/görüntü, bot |
| `view.js`, `scene.js` | Kamera, karakterler, yarık, final / bir boyutun bütün nesneleri |
| `terrain.js`, `mat.js`, `kit.js`, `looks.js`, `icons.js` | Ada heykeli (surface nets), malzemeler, model takımı, dünya renkleri, plaka simgeleri |
| `hud.js`, `words.js`, `style.css` | Arayüz, bütün metinler, görünüm |

**Harita değişirse `node check.mjs --write` yeniden çalıştırılmalı**; yoksa hedef süre ve ipuçları eski haritaya göre kalır.

## Bölümler ve mekanikler

| Dünya | Yeni gelenler |
|---|---|
| 1 Uyanan Adalar | kol + kristal köprü, basınç plakası, taş kapı, anahtar + kilit, ters köprü, ortak mühür (1 sn) |
| 2 Kristal Şelaleler | kristal + yuva, boyutlar arası geçit (eşya yollama), yüzen taş, kütleçekim asansörü |
| 3 Gölge Bahçesi | gölgesi öteki boyutta köprü olan nokta, güneş çarkı + dikilitaş, dökülen taş, süreli kol |
| 4 Işık Rasathanesi | ışın, ayna, alıcı, prizma, dönen ada, renkli kristal |
| 5 Zamanın Kalbi | yankı (geçmişteki kendin plakada kalır) ve hepsinin birleşimi |

Hücre 1,4 birim, basamak 0,5 birim. Bir basamak çıkılır, üç basamak inilir, tek hücrelik boşluk kendiliğinden atlanır.

Denetçi her bölümde şunları kanıtlar: çözülebilir; hiçbir durumda çıkmaz yok (başlangıca dönme hakkı dahil); oyunculardan hiçbiri tek başına bitiremez; üç parça da alınabilir. 24’teki D ve 40’taki F öğesi çözüm için şart değildir, alternatif yol olarak bırakıldı.

## Kazanma, kaybetme, yıldız

- Ortak enerji %100 ile başlar. Düşmek −10, pusuladan başlangıca dönmek −8, yıldız parçası +5. Sıfırda bölüm kaybedilir.
- 1 yıldız bitirmek, 1 yıldız üç parçayı da toplamak, 1 yıldız hedef süre.
- Kenardan yürüyerek düşülmez; düşme yalnız zemin kaybolunca olur. Zemin kaybolduktan sonra 0,32 sn tolerans, ardından son sağlam hücrede yumuşak doğuş.

## Ağ ve eşitleme

Her telefon kendi karakterini yerelde yürütür. Kalıcı doğru `ctx.shared` içindedir:

| Anahtar | Yazan | Anlam |
|---|---|---|
| `v.<öğe>` | kullanan taraf (mühürde kurucu) | `[değer, ortak zaman]` |
| `i.<n>` | eşyayı alan/bırakan | `@A` elde, `T:B` geçidin B yüzü, `-` kullanıldı |
| `p.A/B`, `e.A/B`, `c.A/B`, `f.A/B` | yalnız kendi rolü | basılan hücre, yankı, güvenli hücre, harcanan enerji |
| `y.<mühür>.A/B` | yalnız kendi rolü | basış zamanı; fark ≤ 1 sn ise kurucu açar |
| `s.<n>` | parçayı alan | yıldız parçası |
| `end` | kurucu | `{w, t}`; iki telefonda da finali başlatır |

Konum `ctx.state('p')` ile gider (≈ 80 B). Alıcı zaman damgalı tampondan, paket aralığına göre 90–340 ms geriden ara değer üretir. Köprü, asansör ve platformların yeri ortak saatten ve sinyallerden hesaplanır, ayrıca yollanmaz.

**Kopma:** Yeniden açılan telefon kolları, eşyaları, enerjiyi ve parçaları ortak kayıttan kurar, son güvenli hücrede doğar. Final sırasında kapanırsa `end` kaydından finale döner.

## El ergonomisi

- Sol başparmak: alt sol bölgede dokunulan yer çubuğun merkezi olur.
- Sağ başparmak: 88–96 px eylem düğmesi. Yakında düzenek varsa eylemi (Çek, Çevir, Al…), yoksa yarığı açar.
- Yarık: öteki boyuta bakan mercek; ekranda sürüklenir. Bir kol karşı tarafta bir şey açınca kendiliğinden 2 sn açılır. Elle açıldığında, yürümüyorsan kamera partnere doğru süzülür.
- Çekilmiş kolda düğme “Geri çek” olur ve çağırmayı (altın nabız) bırakır; köprü yanlışlıkla kapatılmasın.
- Çubuk ve düğme aynı anda iki parmakla çalışır; çubuğun %14’ü ölü bölgedir.
- Pusula: iğnesi geçidi gösterir; menüsünde “Yol göster” ve “Başlangıca dön” vardır. 35 sn ilerleme olmazsa parlar ve “Takıldınız mı?” mesajı pusulayı anlatır.
- Adlandırma: bölüm çıkışı “geçit”, eşya yollayan düzenek “taş halka”dır; ikisi metinlerde karıştırılmaz.
- Titreşim: eylem `tap`, düşme `bad`, parça/mühür/gelen eşya `ok`, final `big`.
- Sağ üst 64×170 px kabuğa bırakılmıştır.

UI bileşenleri: neon levha (adlar, enerji çubuğu), bölüm sekmesi + 3 parça, bağlam mesajı, çubuk, eylem düğmesi, göz düğmesi, pusula ve menüsü, partner ad etiketi, ekran dışındaki partner için yön göstergesi, bölüm dizeleri. Klavye: ok/WASD, boşluk/E.

## Görsel üretim

- `kit.bin`: Blender’da prosedürel üretilen 50 model (42 bin üçgen, gzip). Kendi üretimimiz.
- `detail.webp`: kaya dokusu Poly Haven *rock_face_03* ve *rock_wall_10* (CC0) üzerinden boyandı; taş döşeme ve çimen kanalları kendi üretimimiz.
- Adalar telefonda haritadan heykellenir. İki boyut aynı karede çizilir; mercek ve bölünmüş ekran parça gölgelendiricide `discard` ile ayrılır. Yarık kapalıyken öteki boyut hiç çizilmez.

## Okunurluk

- Partner üst üste gelince saydamlaşır (`view.js` `ghost`): kendi karakterin hep seçilir.
- Kamera ile oyuncu arasına giren yüksek kalıntı, ağaç ve duvarlar noktalı eriyerek açılır (`mat.js` `reveal`, `uWho`).
- Final gökyüzünde oynanır: ikisi geçitten süzülüp yarısı gündüz, yarısı gece olan taşta buluşur. Araya duvar ya da kapı giremez; sarılınca dikiş altına döner.
- Bulut denizi (`seaMat`) bir kez üretilen döşenebilir gürültüyü kullanır. Oyun akmıyorken (hazır, duraklatma, sonuç) çizim ~20 kare/sn ile sınırlanır.

## Test

`view.test`: `autoplay(on)`, `state`, `hint()`, `home()`, `lens()`, `use()`. Kaybetme yolu `home()` ile gerçek enerji bedeli üzerinden sınanır.
