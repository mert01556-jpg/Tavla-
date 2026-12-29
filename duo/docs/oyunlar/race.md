# Gece Sürüşü: Neon Bağı (race) — teknik ve tasarım notu

İki araba, tek yol. Herkes kendi telefonundan kendi arabasını sürer; aradaki camgöbeği-pembe bağ, yan yana kaldıkça güçlenir ve takımın puanını beşe katlar. Gaz otomatiktir, oyuncu yalnız yön verir. Kazanmak hızdan çok yakınlığa bağlıdır.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | bölge ve bölüm adları (menü okur) |
| `data.js` | 45 bölümün tanımı (bölge, uzunluk, hız, viraj, manzara dizisi, hedef, desen havuzu), geliştirmeler, hedef metinleri |
| `track.js` | tohumdan yol eğrisi: konum, yön, eğim, manzara türü (sahil, viyadük, şehir, asma köprü, dağ, tünel) |
| `gen.js` | desen kitaplığı ve bölüm kurucu; aynı tohum iki telefonda aynı yolu kurar |
| `core.js` | kurallar: kendi arabası, partner öngörüsü, çarpışma, bağ, hakem, sonuç. Çizim içermez, Node'da da çalışır |
| `auto.js` | otomatik sürücü (tek kişilik partner ve testler) |
| `glsl.js`, `geo.js`, `world.js` | gölgelendiriciler, düşük çokgenli nesneler, yol şeritleri, ufuk, su, yağmur |
| `carmodel.js`, `actors.js` | araba malzemesi, bağ, nesneler, parçacıklar, kamera |
| `hud.js`, `style.css` | gösterge paneli |
| `sound.js` | motor, rüzgâr ve yağmur sesi (Web Audio ile sentez) |
| `menu.js`, `menu.css`, `skins.js` | bölge haritası, garaj, 12 boya |
| `index.js` | dokunuş, olay → görüntü/ses/titreşim, ipuçları, bot, test kancaları |

Araba `assets/games/race/car.glb` (297 KB) Blender'da özgün olarak modellendi; üzerinde marka ya da logo yoktur.

## Ağ ve senkron veri modeli
| Kanal | Yazan | İçerik |
|---|---|---|
| `state 'c'` | iki taraf | `[t, s, x, v, vx, y, bayrak]`: oyun saati, yoldaki ilerleme, yanal konum, hızlar, yükseklik; fren, dokunulmazlık, savrulma, hız ve rüzgâr izi bayrakları |
| `state 't'` | kurucu | hakem durumu: bağ, kopma ve onarım, nitro dolumu, süre, puan |
| `send` | iki taraf | nitro dokunuşu (dokunuşun oyun saatiyle), yön çağrısı, toplanan altın kalp, kırılan bariyer, korna |
| `shared 'A.k'`, `'B.k'` | sahibi | sayaçlar ve konum: kalp, kıl payı, geçilen kapılar, süre kapısı, bitiş |
| `shared 'T'` | kurucu | hakem durumunun kalıcı kopyası |
| `shared 'end'` | kurucu | kesin sonuç; iki taraf da bunu görünce `ctx.finish` çağırır |

* **Kendi araban senindir.** Çarpışma, kalp ve kapı o arabayı süren telefonda hesaplanır; gecikme direksiyona yansımaz.
* **Partner öngörüsü:** son paketin hızı, paketin yaşı kadar ileri sarılır ve yumuşak yaklaşılır. 150 ms gecikmede iki ekranda ortalama ilerleme farkı 4 m dolayındadır.
* **Hız lastiği:** geride kalan en çok %16 hızlanır, öndeki en çok %5 yavaşlar. Bağı güçlü tutmak için öndeki frene basıp bekler; partner 13 metreden fazla geride kalınca fren düğmesi atar. Ayrı şeritlerdeyken arabalar kendiliğinden yan yana hizalanır.
* **Trafik, göktaşı ve dron** ikisinin ortalama ilerlemesinden (`R`) hesaplanır; ayrıca gönderilmez.
* **Fermuar:** şerit değiştirirken biri öne, öbürü arkaya süzülür, araçlar iç içe geçmez.
* **Ortak nitro:** herkes kendi dokunuş anını oyun saatiyle yollar. Aradaki fark 0,6 sn'den azsa nitro ateşlenir, 0,16 sn’den azsa “Kusursuz” sayılır. Kurucu eşleşmeyi göremezse ya da B önce görürse iki taraf `T.ni` sayacında birleşir; sayılar iki ekranda aynı kalır.

## Bağ
Hedef değer uzaklıktan gelir (yanal fark 1,6 kat sayılır; yol ayrımında sayılmaz): 5,6 metreden yakında 100, 16 metrede yaklaşık 60, 30 metrede yaklaşık 24, sonrası kopmaya gider. İkiz kapı, çift uçuş ve nitro bağı yükseltir; çarpma ve yanlış taraf düşürür. Çarpan bağa göre x1 ile x5 arasındadır. Bağ sıfırlanırsa **kopar**: çarpan x1 olur, nitro kapanır; yaklaşık 9 metreden yakın sürünce halka dolar ve bağ onarılır.

## Kazanma ve kaybetme
* **Bitiş:** ikisi de süre dolmadan çizgiyi geçmeli ve bölüm hedefi tutmalı. Süre dolarsa ya da hedef tutmazsa bölüm kaybedilir. Hedef metni sonuç ekranında sayıyla söylenir.
* **Hedefler:** yalnız süre, ortalama bağ (%68–78), ortak kalp, kıl payı geçiş, ikiz kapı.
* **Yıldız:** kazanmak 1; ortalama bağ eşiği +1; kalp eşiği +1.
* **Çarpma:** hız %38'e iner, 1,1 sn toparlanma, 1,5 sn dokunulmazlık. Kimse elenmez.
* **Sonsuz Gece:** 42 sn ile başlar, süre kapıları zaman ekler, eklenen süre giderek azalır. 3, 7 ve 12 km yıldız getirir. Rekor `g/race/rec`.

## Bölüm kurucu
* Desenler torbadan çekilir: havuz bitmeden aynı desen ağırlığından fazla gelmez, iki uzun bölüm (yol ayrımı, kör bölge, dron, rüzgâr, sis, göktaşı) art arda gelmez.
* Gökten gelen engeller (göktaşı, yan rüzgâr) tünele konmaz; yağmur da tünelde diner, sesi kısılır.
* Yeni mekaniğin `must` listesi her bölümde en az bir kez karşınıza çıkar.
* Denge ölçümü (Node benzetimi, dikkati dağılan iki sürücü): 45 bölümün hepsi kazanılabilir; ortalama yıldız ilk bölgede 3'e yakın, Fırtına'da 1–2.

## Bölüm ve mekanik listesi
| Bölge | Bölüm | Açılış | Yenilik |
|---|---|---|---|
| Sahil Yolu | 1–9 | 0 | kalp dizileri, trafik, ortak nitro, ikiz kapı, su birikintisi, kıl payı |
| Neon Merkez | 10–18 | 12 yıldız | hız şeridi, yol ayrımı (herkes kendi tarafında), rüzgâr izi, bağ duvarı (%55), devriye dronu |
| Boğaz Köprüsü | 19–27 | 28 | rampa ve çift uçuş, yan rüzgâr |
| Dağ Tüneli | 28–36 | 48 | kör bölge, yağ, sis |
| Fırtına | 37–45 | 72 | yağmur, göktaşı, hepsi bir arada |
| Sonsuz Gece | 46 | toplam 9 yıldız | sonsuz yol, süre kapıları |

**Kör bölge:** önündeki engeli sen göremezsin, yalnız partnerin görür. Alt düğmeler Sola, Sağa ve Düz çağrısına dönüşür; çağrı partnerin ekranında büyük okla ve titreşimle belirir. Sesle konuşmak da yeterlidir. Hız bu bölümde düşer.

## El ergonomisi
* Direksiyon ekranın her yerinde **göreli** sürüklemedir: başparmak nereye konursa oradan başlar. Ekranın %60'ı yolun tamamıdır.
* İlk bölümde sürükleme öğretmeni çıkar, oyuncu ilk kez sürükleyince kaybolur.
* Parmak kalkınca araç en yakın şeride oturur.
* Düğmeler alt %25 içindedir: fren solda, “Yanıma gel” sağda, nitro ortada. Direksiyon ve nitro iki parmakla birlikte kullanılabilir.
* Sağ üstteki 64×170 piksel kabuk düğmelerine bırakılmıştır; hız ve bağ bunun altından başlar.
* Denenen boyutlar: 390×844 ve 360×640.

## Kopma toleransı
* Paket gecikirse partner son hızıyla sürmeyi sürdürür; 2,5 sn sonra yavaşlar.
* Kabuk oyunu duraklatınca iki taraf da durur ve kendi durumunu `shared` içine yazar.
* B yenilenirse `B.k` ve `T` ile kaldığı yerden döner. A yenilenirse `A.k`, `T` ve partnerin konumu okunur; geride kaldıysa partnerin en çok 4 m gerisine alınır.
* Toplanan kalpler ve kırılan engeller sayaçlardan geri kurulur, iki kez sayılmaz.

## UI bileşenleri
Üst çerçeve (adlar, süre, iki taraflı ses dalgası, hedef, yol çizgisi), TAKIM HIZI, Sinerji Bağı, partner etiketi, ekran dışı partner oku, bölge duyurusu, kısa ileti, ipucu balonu, hedef kartı, onarım halkası, yön çağrısı, fren, yanıma gel, nitro düğmesi (doluyor, hazır, bastın, partnerin bastı, ateş), Bitiş, ÇARPAN. Menü: bölge sayfaları, bölüm kartı, garaj (iki araba, boya şeridi, takım geliştirmeleri).

## İlerleme anahtarları (`g/race/…`)
`skinA`, `skinB` seçili boya · `own/<id>` alınan boya · `up/motor`, `up/bag`, `up/nitro` 0–5 · `rec` en uzun yol (m) · `t.<ad>` gösterilmiş ipuçları. Boyalar ve geliştirmeler ortak kalp kasasından (`store.spend`) alınır; geliştirmeler iki arabaya birden işler.

## Başarım
Kare başına yaklaşık 45 çizim çağrısı ve 85–110 bin üçgen. Yol yansımaları gerçek zamanlı ayna değildir: lamba, tabela, tünel ışığı, stop lambası ve ufuk, gölgelendiricide yansıma ışınıyla hesaplanır. Nesneler örneklemeyle, manzara 24 metrelik dilimlerle çizilir. Yol şeritlerinin yalnız yeni satırları hesaplanır, eskiler tamponda kaydırılır. Kameraya çok yaklaşan araba noktalı saydamlaşır, yolu kapatmaz. Kayan noktanın bozulmaması için dünya merkezi 6 km'de bir kaydırılır.

## Test
`tools/duo.mjs` ile: `D.pair('race', 20)`, ardından `__duo.runtime.cur.view.test.autoplay(true)`. `core.js` arayüzsüz çalıştığı için iki telefon Node içinde de benzetilebilir (gecikme, paket sıklığı, sürücü becerisi).
