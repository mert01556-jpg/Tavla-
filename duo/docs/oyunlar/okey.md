# Okey: Istaka Savaşı

İki kişilik okey, yeşil çuhada. Taşı istiften parmağınla kaldırır, ıstakanda yerine sürersin; komşu taşlar yer açar. Karşındaki ıstakada partnerinin taşları sırtı dönük durur: hangi taşı oynattığını, elinin nereye gittiğini canlı görürsün ama yüzünü göremezsin.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | Meydan seçenekleri (kaçtan geri, yardım, süre) ve kozmetikler: 4 taş takımı, 3 çuha |
| `motor.js` | Kurallar. Çizim, ağ, saat içermez; Node'da çalışır. `yeniEl`, `gecerli`, `uygula`, `bitis`, `bitisler`, `eksilt`, `elPuani`, `macSonu` |
| `zeka.js` | Ele bakan akıl: uzaklık (kaç taş kaldı), beklenen taşlar, seri/çift dizimi, üç zorlukta çekme ve atma kararı |
| `istaka.js` | Istaka sıraları: grup tanıma, taş aralıkları, araya girme, yeni taşa yer bulma |
| `bot.js` | Botun eli: düşünme süresi, taşlarını kurcalaması, taşı sürükleyip atması |
| `masa.js` | 3B masa: fon, iki ıstaka, 106 taş, gölge, parıltı, kamera, ekran ↔ dünya dönüşümü. Kural bilmez |
| `hud.js`, `style.css` | Künyeler, süre halkası, ipucu, hedef halkaları, bekleme şeridi, amaç kartı, el sonu |
| `index.js` | Kayıt → kural → sunum kuyruğu, dokunuş, süre, atışma, ses, titreşim, test kancaları |
| `sozler.js` | 18 an için hazır laflar ve tepki yelpazesi |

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

## Kazanma ve kaybetme
Puanlar 6, 10 ya da 20'den **geri sayar**: puanı sıfıra inen kaybeder. Gösterge ve yanlış bitiş cezası kimseyi 1'in altına indirmez; maç yalnız bitişle biter. “Tek el”de ilk biten kazanır, berabere elde bir el daha oynanır. Kararı kurucu verir, el sonu panelinden 4,3 sn sonra `ctx.finish({winner, points, rounds, stats})` çağırır. Pes edilirse kabuk `skor()` ile kalan puanları alır.

## Yardım
| | Açık | Kapalı |
|---|---|---|
| Gruplar | altındaki çıta altın renginde parlar | işaret yok |
| Bitiş | taş yükselir, “Bitir” düğmesi yanar | oyuncu kendisi bilir |
| Bir taş kaldığında | beklenen taşlar ve dışarıda kaç tane kaldığı yazar | yazmaz |
| Yanlış bitiş | taş ıstakaya döner | “BİTMEDİ!”, 1 puan gider; bir elde en çok 3 deneme |

Bitiş denetimi iki durumda da aynıdır: `bitisler(15)` her taş için kalan 14'ü okeyler dâhil bütün bölünüşleriyle dener.

## Ağ ve senkron modeli
| Kayıt | Yazan | İçerik |
|---|---|---|
| `shared h/<el>/<n>` | sırası gelen oyuncu | `{t:'c',k:'d'|'y'}` çek, `{t:'a',i}` at, `{t:'b',i}` bitir, `{t:'g'}` gösterge, `{t:'y',i}` yanlış bitiş; `z` ortak saat |
| `shared e/<el>`, `no` | kurucu | elin başlama anı, süren elin numarası |
| `shared A.d`, `B.d` | sahibi | “Sıradaki el”e bastı |
| `state 'rk'` | iki taraf | `{r: iki sıradaki taşlar, s: [taş, x, y]}` ıstaka dizilimi ve parmaktaki taş. Partnerde hep sırtı dönük çizilir |
| `send 'cay'` | iki taraf | çay bardağı şıngırdadı (süs) |

* Deste `ctx.seed` + el numarasından çıkar, ağdan geçmez. İki telefon hamleleri aynı motordan geçirip aynı duruma varır. Her hamle anahtarının **tek yazarı** vardır (o an sırası olan), çakışma olmaz.
* **Kendi hamlen beklemez:** taş parmağından çıkar çıkmaz uçar, kayıt arkadan gider.
* Puan ayrıca gönderilmez, hamlelerden hesaplanır. Sunum kuyruğu birikirse hızlanır.
* Istaka düzeni oyuncunundur: telefonda saklanır, yenilemede bozulmaz. Durum mesajı değiştikçe ve iki saniyede bir gider.

## Kopma ve yeniden açılış
`start({resumed})` bütün elleri kayıtlardan baştan oynatıp taşları yerine koyar; el sonunda kapandıysa el sonu paneli yeniden açılır. Partner koparsa kabuk oyunu duraklatır, parmaktaki taş ıstakaya döner, dönüşte kuyruk kaldığı yerden sürer. Hamle süresi (20/30/60 sn) son hamlenin ortak saatinden sayılır: son 8 saniyede halka kızarır, son 5'te tıkırdar; dolunca taş kendiliğinden çekilir ve makul bir taş atılır. El sonunda ikisi de “Sıradaki el”e basınca ya da 24 sn sonra yeni el dağıtılır.

## El ergonomisi
* Istaka ekranın en altında, iki sırada. Taş eni ekranın 1/8,6'sı: 390 pikselde 45, 360 pikselde 42 piksel. Bir sıraya 8 taş yan yana, 10 taş sıkışarak sığar.
* **Sürükle:** taş parmağın üstüne kalkar, komşular yer açar, bırakınca “tık” diye oturur. Istakanın dışına bırakmak atar; ortadaki göstergeye bırakmak bitirir.
* **Dokun:** taşı seç, masaya dokun: atılır. İstife ya da partnerin attığı taşa dokun: çekilir, akrabasının yanına kendisi yerleşir. İstiften sürükleyip istediğin yuvaya da koyabilirsin.
* “Seri” ve “Çift” bütün ıstakayı dizer. Sıra partnerdeyken de dizebilirsin.
* Sağ üstteki kabuk düğmelerinin altına hiçbir şey gelmez; `--st` ve `--sb` boşluklarına uyulur.

## Arayüz bileşenleri
Partner künyesi ve süre halkası (sol üst), partnerin ıstakası (üst), istif ve kalan taş sayısı, gösterge ve “Okey” kartı, iki atık köşesi (sağda benim, solda partnerin), ipucu balonu, bekleme şeridi (ıstakanın üstü), kendi künyem ile Seri / Çift / Bitir çubuğu (alt), el sonu paneli.

İlk iki elde taşlar dağıtılırken örnek taşlarla amaç kartı açılır; ilk çekiş ve atışlarda ok nereye dokunulacağını gösterir, sonra bir daha çıkmaz.

## Atışma
18 an: `basla, goster, yerden, jokerat, bitti, okeybitti, cifte, verdi, kilpayi, hizli, yanlis, berabere, az, geri, ustuste, son, cay, bekle`. Bitiş anlarında yalnız en özel olanı seçilir: okeyle bitiş, yedi çift, partnerin attığı taşla bitiş, hızlı bitiş, kıl payı.

## Bot
Partnerin elini okumaz; kendi elini, açık taşları ve atılanları bilir. **Kolay** sık yanılır, yerdeki işe yarar taşı kaçırır. **Orta** arada bir yanılır. **Zor** kalan taşları sayar, partnere yarayacak taşı atmaktan kaçınır.

## Görseller
Masa ve ıstakalar Blender'da oyundaki kamerayla çizilmiş resimlerdir: kamera (0, 18.2, 8) noktasından merkeze bakar, resim oranı 1080×2460'tır, üste yaslanır ve eni doldurur. `masa.js` içindeki `KAM`, `HED`, `ORAN`, `YATAY` değerleri resimle birlikte değişmelidir. Taşlar tek `InstancedMesh`tir, yüzleri `yuz.webp` atlasından gelir (9×6 hücre).

## Test kancaları
`view.test`: `autoplay(on)`, `durum()`, `atla(kosul)` (eli koşula dek anında oynatır), `yer(tas)` (taşın ekrandaki yeri), `hiz(k)`.
