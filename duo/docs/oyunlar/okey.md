# Okey: Istaka Savaşı

İki kişilik okey, yeşil çuhada. Taşı istiften parmağınla kaldırır, ıstakanda yerine sürersin; komşu taşlar yer açar. Karşındaki ıstakada partnerinin taşları sırtı dönük durur: hangi taşı oynattığını, elinin nereye gittiğini canlı görürsün ama yüzünü göremezsin.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | Meydan seçenekleri (kaçtan geri, eli katlama, yardım, süre) ve kozmetikler: 4 taş takımı, 3 çuha |
| `motor.js` | Kurallar. Çizim, ağ, saat içermez; Node'da çalışır. `yeniEl`, `gecerli`, `uygula`, `bitis`, `bitisler`, `eksilt`, `elPuani`, `macSonu` |
| `zeka.js` | Ele bakan akıl: uzaklık (kaç taş kaldı), beklenen taşlar, seri/çift dizimi, üç zorlukta çekme, atma, katlama ve kabul kararı |
| `istaka.js` | Istaka sıraları: grup ve yarım grup tanıma, taş aralıkları, araya girme, yeni taşa yer bulma |
| `bot.js` | Botun eli: düşünme süresi, taşlarını kurcalaması, taşı sürükleyip atması |
| `masa.js` | 3B masa: fon, iki ıstaka, 106 taş, gölge, parıltı, kamera, ekran ↔ dünya dönüşümü. Kural bilmez |
| `hud.js`, `style.css` | Künyeler, süre halkası, ipucu, hedef halkaları, bekleme şeridi, amaç kartı, el sonu |
| `index.js` | Kayıt → kural → sunum kuyruğu, dokunuş, süre, atışma, ses, titreşim, test kancaları |
| `sozler.js` | 23 an için hazır laflar ve tepki yelpazesi |

## Kurallar
* 106 taş: dört renkten 1–13, ikişer takım, iki sahte okey. Renkler simgeyle de ayrılır: kırmızı kalp, sarı yıldız, mavi damla, siyah ay.
* Açılan **göstergenin bir büyüğü o elin okeyidir** (13 açılırsa 1). Okey her taşın yerine geçer. Sahte okey, okey olan taşın kendisi sayılır.
* Başlayan 15, öteki 14 taş alır; başlayan çekmeden bir taş atar. Sonra her sırada bir taş çekilir (istiften ya da partnerin son attığı taş), bir taş atılır. Yerden alınan taş aynı sırada atılamaz. Başlayan her el değişir.
* **Seri:** aynı renkten ardışık en az üç taş. 12-13-1 olur, 13-1-2 olmaz. **Per:** aynı sayıdan, ayrı renklerde üç ya da dört taş.
* **Bitiş:** 14 taş gruplara bölünüyorsa ya da yedi çift oluyorsa, kalan taş kapalı olarak göstergenin üstüne vurulur.
* **Gösterge gösterme:** göstergenin eşi elindeyse, ilk taşını atmadan önce gösterirsin; partner 1 puan verir.
* İstif biterse el berabere sayılır, puan değişmez.

| Bitiş | Partnerden düşen |
|---|---|
| Düz | 2 |
| Okey atarak | 4 |
| Yedi çift | 4 |
| Yedi çift, okey atarak | 8 |

### Eli katlama
Seçenek açıkken (varsayılan) ortadaki küp elin çarpanını gösterir.
* En az bir taş atmış oyuncu, sırası gelince **taş çekmeden önce** eli katlamayı isteyebilir. Partner ya **kabul eder** (o elin bitiş puanı ×2) ya **çekilir** (el biter, o anki çarpan × 2 puan verir).
* Aynı kişi üst üste isteyemez; ikinci katlama hakkı partnere geçer. 6’lık maçta tavan ×2, 10 ve 20’likte ×4. “Tek el”de katlama yoktur.
* Çekilme olunca isteyenin eli açılır. Bitişe üç ya da daha çok taşı varsa “BLÖFMÜŞ!” duyurusu çıkar.
* Karar süresi hamle süresiyle aynıdır; dolunca masa ele bakıp makul kararı verir. Çekilme maçı bitirebilir.

## Kazanma ve kaybetme
Puanlar 6, 10 ya da 20'den **geri sayar**: puanı sıfıra inen kaybeder. Gösterge ve yanlış bitiş cezası kimseyi 1'in altına indirmez; maç yalnız bitişle biter. “Tek el”de ilk biten kazanır, berabere elde bir el daha oynanır. Kararı kurucu verir, el sonu panelinden 4,3 sn sonra `ctx.finish({winner, points, rounds, stats})` çağırır. Pes edilirse kabuk `skor()` ile kalan puanları alır.

## Yardım
| | Yardımlı | Yardımsız |
|---|---|---|
| Gruplar | altındaki çıta altın renginde parlar | işaret yok |
| Bitişe kalan | ıstakanın üstünde “Bitişe 3 taş”; yaklaşınca şerit sıçrar | yazmaz |
| İkililer | bir taş bekleyen komşuların altında kesik çizgi | işaret yok |
| Bitiş | taş yükselir, “Bitir” düğmesi yanar | oyuncu bilir: taşı ortaya bırakır ya da seçip “Bitir”e basar |
| Bir taş kaldığında | beklenen taşlar ve dışarıda kaç tane kaldığı yazar | yazmaz |
| Yanlış bitiş | taş ıstakaya döner | “BİTMEDİ!”, 1 puan gider; bir elde en çok 3 deneme |

Bitiş denetimi iki durumda da aynıdır: `bitisler(15)` her taş için kalan 14'ü okeyler dâhil bütün bölünüşleriyle dener.

## Ağ ve senkron modeli
| Kayıt | Yazan | İçerik |
|---|---|---|
| `shared h/<el>/<n>` | sırası gelen oyuncu | `{t:'c',k:'d'|'y'}` çek, `{t:'a',i}` at, `{t:'b',i}` bitir, `{t:'g'}` gösterge, `{t:'y',i}` yanlış bitiş, `{t:'k'}` katla, `{t:'v',k:1|0}` kabul ya da çekil (bunu partner yazar, sıra o an ondadır); `z` ortak saat |
| `shared e/<el>`, `no` | kurucu | elin başlama anı, süren elin numarası |
| `shared A.d`, `B.d` | sahibi | “Sıradaki el”e bastı |
| `state 'rk'` | iki taraf | `{r: iki sıradaki taşlar, s: [taş, x, y]}` ıstaka dizilimi ve parmaktaki taş. Partnerde hep sırtı dönük çizilir |
| `send 'cay'` | iki taraf | çay bardağı şıngırdadı (süs) |

* Deste `ctx.seed` + el numarasından çıkar, ağdan geçmez. İki telefon hamleleri aynı motordan geçirip aynı duruma varır. Her hamle anahtarının **tek yazarı** vardır (o an sırası olan), çakışma olmaz.
* **Kendi hamlen beklemez:** taş parmağından çıkar çıkmaz uçar, kayıt arkadan gider.
* Puan ayrıca gönderilmez, hamlelerden hesaplanır. Sunum kuyruğu birikirse hızlanır.
* Istaka düzeni oyuncunundur: telefonda saklanır, yenilemede bozulmaz. Durum mesajı değiştikçe ve iki saniyede bir gider.

## Kopma ve yeniden açılış
`start({resumed})` bütün elleri kayıtlardan baştan oynatıp taşları yerine koyar; el sonunda kapandıysa el sonu paneli yeniden açılır. Partner koparsa kabuk oyunu duraklatır, parmaktaki taş ıstakaya döner, dönüşte kuyruk kaldığı yerden sürer. Hamle süresi (20/30/60 sn) son hamlenin ortak saatinden sayılır (ilk elin ilk taşında 8 sn fazladan): son 8 saniyede halka kızarır, son 5'te tıkırdar; dolunca taş kendiliğinden çekilir ve makul bir taş atılır. El sonunda ikisi de “Sıradaki el”e basınca ya da 24 sn sonra yeni el dağıtılır.

## El ergonomisi
* Istaka ekranın en altında, iki sırada. Taş eni ekranın 1/8,6'sı: 390 pikselde 45, 360 pikselde 42 piksel. Bir sıraya 8 taş yan yana, 10 taş sıkışarak sığar.
* **Sürükle:** taş parmağın üstüne kalkar, komşular yer açar, bırakınca “tık” diye oturur. Istakanın dışına bırakmak atar; ortadaki göstergeye bırakmak bitirir.
* **Çek düğmesi:** sıra sende ve taş çekilecekken alttaki “Bitir” düğmesi altın “Çek”e döner; başparmak yukarı uzanmaz.
* **Dokun:** taşı seç, masaya dokun: atılır. İstife ya da partnerin attığı taşa dokun: çekilir, akrabasının yanına kendisi yerleşir. İstiften sürükleyip istediğin yuvaya da koyabilirsin.
* “Seri” ve “Çift” bütün ıstakayı dizer. Sıra partnerdeyken de dizebilirsin.
* Sağ üstteki kabuk düğmelerinin altına hiçbir şey gelmez; `--st` ve `--sb` boşluklarına uyulur.

## Arayüz bileşenleri
Partner künyesi ve süre halkası (sol üst), partnerin ıstakası (üst), istif ve kalan taş sayısı, gösterge ve “Okey” kartı, iki atık köşesi (sağda benim, solda partnerin), ipucu balonu, bekleme şeridi (ıstakanın üstü), kendi künyem ile Seri / Çift / Bitir çubuğu (alt), katlama küpü ve kartı, el sonu paneli.

El sonu panelinde kaybedene bir taş kalmışsa beklediği taşlar, istifte sıradaki taş onlardan biriyse “Sıradaki taş oydu!” yazar. Okey çekince sevinç yalnız çekenin ekranında ve sessizdir (yan yana oynayanlara ele vermez). Okeye ya da sahte okeye dokununca ne işe yaradığı söylenir (ilk üç kez).

İlk iki elde taşlar dağıtılırken örnek taşlarla amaç kartı açılır; ilk çekiş ve atışlarda ok nereye dokunulacağını gösterir, sonra bir daha çıkmaz.

## Atışma
23 an: `katla, kabul, cekil, blof, katli, basla, goster, yerden, jokerat, bitti, okeybitti, cifte, verdi, kilpayi, hizli, yanlis, berabere, az, geri, ustuste, son, cay, bekle`. Bitiş anlarında yalnız en özel olanı seçilir: okeyle bitiş, yedi çift, partnerin attığı taşla bitiş, katlanmış bitiş, hızlı bitiş, kıl payı.

## Bot
Partnerin elini okumaz; kendi elini, açık taşları ve atılanları bilir. **Kolay** sık yanılır, yerdeki işe yarar taşı kaçırır. **Orta** arada bir yanılır. **Zor** kalan taşları sayar, partnere yarayacak taşı atmaktan kaçınır. Üçü de güçlü elde katlar, arada bir blöf yapar (zor en çok); kabul ederken yalnız kendi eline bakar.

## Görseller
Masa ve ıstakalar Blender'da oyundaki kamerayla çizilmiş resimlerdir: kamera (0, 18.2, 8) noktasından merkeze bakar, resim oranı 1080×2460'tır, üste yaslanır ve eni doldurur. `masa.js` içindeki `KAM`, `HED`, `ORAN`, `YATAY` değerleri resimle birlikte değişmelidir. Taşlar tek `InstancedMesh`tir, yüzleri `yuz.webp` atlasından gelir (9×6 hücre). Duran taşın matrisi yeniden hesaplanmaz, hiçbir taş oynamıyorsa ekran kartına veri gitmez.

## Test kancaları
`view.test`: `autoplay(on)`, `durum()`, `atla(kosul)` (eli koşula dek anında oynatır), `yer(tas)` (taşın ekrandaki yeri), `hiz(k)`.
