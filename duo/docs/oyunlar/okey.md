# Okey: Istaka Savaşı

İki kişilik okey, yeşil çuhada. Taşı istiften parmağınla kaldırır, ıstakanda yerine sürersin; komşu taşlar yer açar. Karşındaki ıstakada partnerinin taşları sırtı dönük durur: hangi taşı oynattığını, elinin nereye gittiğini canlı görürsün ama yüzünü göremezsin.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | Meydan seçenekleri (kaçtan geri, eli katlama, yardım, süre), ekran yönü ve kozmetikler: 4 taş takımı, 3 çuha |
| `motor.js` | Kurallar. Çizim, ağ, saat içermez; Node'da çalışır. `yeniEl`, `gecerli`, `uygula`, `bitis`, `bitisler`, `eksilt`, `elPuani`, `macSonu` |
| `zeka.js` | Ele bakan akıl: uzaklık (kaç taş kaldı), beklenen taşlar, seri/çift dizimi, üç zorlukta çekme, atma, katlama ve kabul kararı |
| `istaka.js` | Istaka yuvaları: grup ve yarım grup tanıma, sürüklerken yer açma (`yerAc`), kümeleri boşluklu döşeme (`dose`), başka boya taşıma (`boyla`), yeni taşa yer bulma (`ekle`) |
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
| `state 'rk'` | iki taraf | `{r: sıralar, boş yuva −1; s: [taş, enine 0–1, ıstakadan masaya 0–1]}` ıstaka dizilimi ve parmaktaki taş. Ekran yönü ve piksel girmez; alan telefon dizilimi `boyla` ile kendi yuvalarına taşır. Partnerde hep sırtı dönük çizilir |
| `send 'cay'` | iki taraf | çay bardağı şıngırdadı (süs) |

* Deste `ctx.seed` + el numarasından çıkar, ağdan geçmez. İki telefon hamleleri aynı motordan geçirip aynı duruma varır. Her hamle anahtarının **tek yazarı** vardır (o an sırası olan), çakışma olmaz.
* **Kendi hamlen beklemez:** taş parmağından çıkar çıkmaz uçar, kayıt arkadan gider.
* Puan ayrıca gönderilmez, hamlelerden hesaplanır. Sunum kuyruğu birikirse hızlanır.
* Istaka düzeni oyuncunundur: telefonda saklanır, yenilemede bozulmaz. Durum mesajı değiştikçe ve iki saniyede bir gider.

## Kopma ve yeniden açılış
`start({resumed})` bütün elleri kayıtlardan baştan oynatıp taşları yerine koyar; el sonunda kapandıysa el sonu paneli yeniden açılır. Partner koparsa kabuk oyunu duraklatır, parmaktaki taş ıstakaya döner, dönüşte kuyruk kaldığı yerden sürer. Hamle süresi (20/30/60 sn) son hamlenin ortak saatinden sayılır (ilk elin ilk taşında 8 sn fazladan): son 8 saniyede halka kızarır, son 5'te tıkırdar; dolunca taş kendiliğinden çekilir ve makul bir taş atılır. El sonunda ikisi de “Sıradaki el”e basınca ya da 24 sn sonra yeni el dağıtılır.

## Yerleşim
Istaka bir **yuva ızgarasıdır**: `raf[sıra][yuva]` taş numarası ya da −1 (boş). Bırakılan boşluk boşluk kalır. `olc()` ölçüleri `ctx.size`tan kurar; `R` benim ıstakam, `O` partnerinki (`u` taş eni, `slot` yuva aralığı).

| | Yan ekran | Dik ekran |
|---|---|---|
| Istakam | 2 sıra × 13–16 yuva, boydan boya | 3 sıra × 7 yuva |
| Taş eni / yuva | 844×390: 47,6 / 54 px; 915×412: 50 / 59 px; 640×360: 44 / 47 px | 390: 46,5 / 51,7 px; 360: 43 / 47,7 px |
| Partnerin ıstakası | üst orta, 2 × 15 | üst, 2 × 9 |
| Masa | solda partnerin atığı, istif, küp, gösterge, okey, sağda benim atığım | istif üstte, gösterge ortada, atıklar altta iki köşede |
| Düğmeler | solda künyem ile Seri / Çift, sağda Çek / Bitir | altta çubuk |

* İki telefon ayrı yönlerde olabilir. Maç ortasında yön değişirse `ctx.onResize` masayı yeniden kurar, taşların sırası ve kümeleri korunur; hiçbir taşa dokunulmadan geri dönülürse eski dizilim aynen gelir.
* Yan düzenin arayüzü `style.css` içinde `.yatay` kurallarıdır; `--iy` ıstakanın alttan boyu, `--yp` çentik payı (iki yanda eşit). Sağ üstteki kabuk düğmelerinin altına oyun parçası girmez.

## El ergonomisi
* **Sürükle:** taş parmağın üstüne kalkar ve her karede tam altındadır. Komşular en az yol giderek yer açar, oturacağı yuva kesik çizgiyle görünür, bırakınca “tık” diye oturur.
* **Grubu taşı:** taşa 0,34 sn basılı tut ya da grubun altındaki çıtadan sürükle. Yardımlıda tanınan grup, yardımsızda yan yana duran taşlar kalkar. Biten taş hep tek kalkar. Küme atılmaz: atma yerine bırakılırsa geri döner ve “Tek taş atılır” denir.
* **Atmak** için taş sağdaki “Buraya at” bölgesine bırakılır ya da oraya doğru savrulur. Başka yere bırakılan taş ıstakaya döner. Göstergeye bırakmak bitirir.
* **Dokun:** taşı seç, sonra atık bölgesine ya da göstergeye dokun. İstife ya da partnerin attığı taşa dokun: çekilir, akrabasının yanına yerleşir. İstiften sürükleyip istediğin yuvaya da koyabilirsin.
* **Çek düğmesi:** sıra sende ve taş çekilecekken “Bitir” düğmesi altın “Çek”e döner.
* “Seri” ve “Çift” bütün ıstakayı kümeler arasında boşluk bırakarak dizer. Sıra partnerdeyken de dizebilirsin.

## Akıcılık
* `pointermove` yalnız konumu yazar; yer açma, parmak başka yuvaya geçince bir kez hesaplanır. Parmaktaki taşın durumu ağa saniyede 30 kez gider.
* Duran taşın matrisi hesaplanmaz. Masa durgunken 30, bir şey oynarken ekranın hızında çizilir. Gölgelendiriciler önyüklemede derlenir, oyunda derleme olmaz.

## Arayüz bileşenleri
Partner künyesi ve süre halkası (sol üst), partnerin ıstakası (üst), istif ve kalan taş sayısı, gösterge ve “Okey” kartı, iki atık köşesi (sağda benim, solda partnerin), ipucu balonu, bekleme şeridi (ıstakanın üstü), kendi künyem ile Seri / Çift / Bitir çubuğu (alt), katlama küpü ve kartı, el sonu paneli.

El sonu panelinde kaybedene bir taş kalmışsa beklediği taşlar, istifte sıradaki taş onlardan biriyse “Sıradaki taş oydu!” yazar. Okey çekince sevinç yalnız çekenin ekranında ve sessizdir (yan yana oynayanlara ele vermez). Okeye ya da sahte okeye dokununca ne işe yaradığı söylenir (ilk üç kez).

El sonu paneli kendi ıstakanı örter; sağ üstündeki **Masaya bak** düğmesi paneli indirir (elin ve açılan taşlar görünür), “Sonuca dön” geri getirir.

**Çizim yükü:** masa 6 saniye kıpırdamazsa `masa.js` çizmeyi bırakır (`sessiz`); okey taşının parıltısı geçerken 30 fps, sedef takımda sürekli çizilir. Taşı, kamerayı ya da ışığı değiştiren her yeni iş `sessiz = 0` demeli.

İlk iki elde taşlar dağıtılırken örnek taşlarla amaç kartı açılır; ilk çekiş ve atışlarda ok nereye dokunulacağını gösterir, sonra bir daha çıkmaz.

## Atışma
23 an: `katla, kabul, cekil, blof, katli, basla, goster, yerden, jokerat, bitti, okeybitti, cifte, verdi, kilpayi, hizli, yanlis, berabere, az, geri, ustuste, son, cay, bekle`. Bitiş anlarında yalnız en özel olanı seçilir: okeyle bitiş, yedi çift, partnerin attığı taşla bitiş, katlanmış bitiş, hızlı bitiş, kıl payı.

## Bot
Partnerin elini okumaz; kendi elini, açık taşları ve atılanları bilir. **Kolay** sık yanılır, yerdeki işe yarar taşı kaçırır. **Orta** arada bir yanılır. **Zor** kalan taşları sayar, partnere yarayacak taşı atmaktan kaçınır. Üçü de güçlü elde katlar, arada bir blöf yapar (zor en çok); kabul ederken yalnız kendi eline bakar.

## Görseller
Masa ve ıstakalar Blender'da oyundaki kamerayla çizilmiş resimlerdir: kamera (0, 18.2, 8) noktasından merkeze bakar. Dik masa `masa-<çuha>.webp` 1080×2460, yan masa `masa-<çuha>-yan.webp` 2160×1080'dir; üste yaslanır, eni doldurur. `masa.js` içindeki `KAM`, `KADRAJ` ve `IST` değerleri resimlerle birlikte değişmelidir. Istaka tek resimdir (`istaka-a`, `istaka-b`: 17,6 taş eninde, iki sıra); `masa.istaka` ortasını kırpar, üç sıra için orta basamağı yineler. Taşlar tek `InstancedMesh`tir, yüzleri `yuz.webp` atlasından gelir (9×6 hücre).

Üretim (`tools/uretim/okey/`): `masa.py <yüzde> <örnek> masa.png`, `masa.py … mask.png 1`, `renk.py`; yan masa için hepsi `YAN=1` ile (önce `orn.py`), sonra `renk.py -yan`. Istaka: `ist.py 1760 40 ist-A.png A` (ve B), `istw.py`.

## Test kancaları
`view.test`: `autoplay(on)`, `durum()`, `atla(kosul)` (eli koşula dek anında oynatır), `yer(tas)` (taşın ekrandaki yeri), `hiz(k)`, `raf()`, `koy(raf)` (dizilimi elle ver), `R`, `O`, `Y` (ölçüler).
