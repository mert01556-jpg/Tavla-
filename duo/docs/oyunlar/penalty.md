# Penaltı Kapışması (penalty): On İkiden

Işıklı stadda iki kişilik penaltı düellosu. Sırayla biri şutör, öteki kaleci olur; ikisi de aynı anda oynar. Dosyalar `js/games/penalty/`, varlıklar `assets/games/penalty/` (≈0,8 MB).

| dosya | iş |
|---|---|
| `kural.js` | DOM'suz, belirlenimci kurallar + fizik: atış düzeni, şut, dalış, sonuç, sonraki yol, maç durumu |
| `akis.js` | görüntüden bağımsız durum makinesi + ağ; `kurOyna` bot ve otomatik oyuncu |
| `beyin.js` | üç zorluk için şut ve kurtarış kararı |
| `index.js` | sahne yönetimi, dokunuş, duyuru, sonuç |
| `saha.js` `kale.js` `top.js` `oyuncu.js` `kamera.js` | stat ve seyirci, kale + kumaş ağ + baraj + halkalar, top, futbolcular, kamera |
| `nisan.js` | canlı nişan: şutun gideceği yol, sapma halkası, topun çevresindeki güç halkası, parmak izi (hepsi GPU'da) |
| `defter.js` | kaleci defteri: çiftin son şutları ve uçuşları, seri rekoru |
| `hud.js` `style.css` `ses.js` `sozler.js` `levels.js` | arayüz, ses, atışma ve spiker, kurulum seçenekleri |

## Kurallar
* **Atış:** 3 / 5 / 7'şer. İlk atan kura ile (tohumdan) belirlenir, sonra sıra değişir. Fark kapanamaz hâle gelirse maç erken biter.
* **Altın gol:** Eşitlikte birer atış; biri atar öteki kaçırırsa biter. En çok 6 çift, sonra beraberlik.
* **Klasik:** 1 gol = 1 puan.
* **Köşe avı:** Kalede üç halka var (2, 3, 5 puan). Halkasız gol 1, kurtarış kaleciye 1 puan. Fark, kalan atışların en yüksek puanıyla bile kapanamıyorsa maç biter.
* **Frikik:** Üç uzaklık, 3 ya da 4 kişilik zıplayan manken barajı. En uzaktan gol 2 puan. Baraj yakın direği kapatır. Üç yol açık: yumuşak vurup üstünden aşırtmak, uzak köşeye kavisli dolandırmak, yakın yandan çok kavisli kıvırmak; sert ve düz şut barajda kalır.
* **Karma:** İlk tur klasik, sonra köşe avı ve frikik, sonra baştan. Halkalar burada 2, 2, 3 puan. Son tur hep köşe avıdır ve **çift puandır**; geriden gelen son şuta kadar umutludur. Altın gol hep klasik.
* Aynı çiftteki iki atışın koşulları (uzaklık, baraj, halkalar) birebir aynıdır.

### Şutör
| hareket | sonuç |
|---|---|
| Kaleye dokun | Karakter orayı gösterir ve bakar. Kaleci bunu canlı görür: blöf |
| Toptan kaleye kaydır | Bitiş noktası yön + yükseklik, son 70 ms içindeki en hızlı 140 ms'lik dilim güç, yolun kavisi falso |
| Kaleci daha yerleşmeden kaydır | Şut sırada bekler, kaleci hazır olunca kendiliğinden çıkar |
| Koşarken dokun | Çalım: 0,46 sn durur (atış başına bir kez) |
| Koşarken yeniden kaydır | Yön değiştirir; isabet biraz düşer. Vuruşa 0,27 sn kala kilitlenir |

Parmağın bittiği yer nişandır; hızlı savuruşta nişan parmağa yaklaşır. Direğe yakın taşan parmak biraz bağışlanır, çok taşan yine dışarı gider. Güç arttıkça top hızlanır ama şaşar; en sert vuruşta üstten gitme payı büyür (nişan yeşil → altın → kırmızı).

**Canlı nişan:** Parmak oynadıkça karede bir kez `sutYap(..., () => .5)` çağrılır: çizilen yol gerçek şutla aynı fiziktir, yalnız rastgele sapması yoktur. Halkanın yarıçapı o güç ve hareketin sapma payıdır (`sacilma()`), topun çevresindeki yay güçtür. Kırmızıya girerken telefon hafifçe titrer. Önizleme yalnız şutörün telefonundadır, kaleciye gitmez.

### Kaleci
| hareket | sonuç |
|---|---|
| Hazırken sürükle | Çizgide ±1 m yürür |
| Dokun / hızlı savur | Zıplayıp dans eder / sahte dalış yapar |
| Koşu başladıktan sonra kaydır | Uçar (tek hak). Yukarı: zıpla, aşağı: çömel. 28 px yeter, parmağı kaldırmak gerekmez; koşu başlarken yürüyen parmakta eşik 60 px |

Top vurulmadan uçan kaleciyi şutör görür ve yönünü çevirebilir. Şutörün gövdesi vuruştan hemen önce (son 0,25 sn) vuracağı yöne döner; dikkatli kaleci oradan okur. Dalış anı, dokunuşun gerçek zamanından alınır (yavaş kare kaleciden çalmaz). Vuruştan sonra uçan kalecinin eli, parmağın yönüyle uyuştuğu ölçüde topun **görünen** gidişine yönelir; falso bu yüzden kandırır.

### Coşku ve özel hareketler (seçenek)
1 coşkuyla başlanır, en çok 3 birikir, hareket 2 coşku ister. Gol +1 (doksan ya da değerli halka +2), kurtarış +1 (kucaklama +2), kaçan şut kaleciye +1.

| şutör | kaleci |
|---|---|
| **Panenka** ortaya süzülür | **Dev eldiven** yarıçap 0,345 → 0,60 |
| **Füze** şaşmaz, çok hızlı, eldivene az takılır | **Altıncı his** vuruştan hemen önce yön parlar |
| **Muz** bir köşeye gider gibi yapıp ötekine kıvrılır | **Islık** şutörün isabeti düşer |

Şutörün seçimi gizlidir, vuruşla açığa çıkar. Kalecininki açıktır (altıncı his yalnız ad olarak görünür).

### Kaleci defteri
Kaleci hazırlıkta şutörün son 8 şutunu, şutör de kalecinin son 8 uçuşunu küçük bir kale üstünde görür ("Sağa düşkün: 5/8"); yönler bakanın ekranına göredir. En az 3 kayıt gerekir. Kayıtlar maçtan maça sürer: `ctx.progress` `df` = `{A:{s,d,seri,en}, B, m}` (kişi başı son 20; kurucu maç sonunda yazar, `m` aynı maçı iki kez eklemeyi önler). Üst üste gol rekoru kırılınca spiker duyurur. Botla oynarken yalnız o maçın kayıtları kullanılır ve saklanmaz; botun da bir köşeye düşkünlüğü vardır, usta bot insanın son şutlarına bakar.

## Ağ ve eşitleme
Sonuç hiçbir zaman ağdan gelmez: iki kayıttan **iki telefonda ayrı ayrı** hesaplanır.

| anahtar (`ctx.shared`) | yazan | içerik |
|---|---|---|
| `h/<rol>` | kendisi | hazır olduğu atış numarası; şutör partner hazır olmadan koşamaz |
| `w/<n>` | kaleci | kaleci gücü |
| `s/<n>` | şutör | şut: `{x, y, T, h, c, p, sp}` (rastgelelik içine işlenmiş) |
| `k/<n>` | kaleci | dalış: `{t, x, y, x0, pw}`; `t:null` = kıpırdamadı |

Mesajlar: `kos` (koşu başladı), `fe` (çalım), `hz` (şutör yeniden açıldı, hazırlığa dön). `state('p')`: kalecinin yeri ve şakası, şutörün işareti.

**Adil zaman:** Kaleci topu kendi ekranında, tam hızda görür; dalış anı `t` kendi vuruş anından ölçülür. Gecikme ondan çalmaz.
1. Şutör koşuya başlar → `kos`. Kaleci koşuyu aldığı andan oynatır.
2. Kilit anında (−0,27 sn) `s/n` yazılır. Kaleciye geç ulaşırsa koşu, ayak topa değmeden hemen önce bekler.
3. Kaleci uçunca (ya da top gelince) `k/n` yazılır.
4. Şutörün ekranında `k/n` gelene dek top son metrelerde ağırlaşır; gelince top ve kaleci aynı anda buluşur. Gecikme sinema gibi görünür, donma gibi değil.

**Sonrası:** `sonuc()` ve 60 Hz'lik `sonrasi()` yolu iki telefonda aynıdır; ağır çekim tekrar bu yolu yeniden oynatır. Skor, coşku ve sıra her zaman `mac()` ile kayıtlardan baştan kurulur, ayrıca saklanmaz.

## Kopma ve yeniden açılma
* `s/n` ve `k/n` varsa atış bitmiştir, sonrakinden sürer.
* Yalnız `s/n` varsa aynı şut koşudan başlayarak yeniden oynanır (şut değişmez).
* Yalnız `k/n` varsa (şut kilitlenmeden erken uçulmuş ve biri yeniden açılmış) kayıt geçersizdir: kaleci siler, şutör de unutur.
* İkisi de yoksa atış nişan aşamasından başlar; şutör `hz` yollar, kaleci koşudan geri döner ve erken dalışı silinir.
* Duraklatmada akış saati durur; dönüşte kaldığı yerden sürer.
* Koşu 1 sn sürer (`KOSU`). Atış arası bekleme 0,7 sn; kaçan toplar 1,7, goller 2,3 sn gösterilir; giriş, sonuç ve tekrar dokununca geçer. Partner sonraki atışa geçtiyse tekrar temas anından hemen sonra biter.
* 10 sn içinde vurmayan şutör, son 5 sn'de sayaçla uyarılır; süre dolunca zayıf bir vuruş yapılır.

## Kazanma ve kaybetme
Kurucu (ya da tek kişilik oyunda telefon) `finish({winner, points, stats})` çağırır. İstatistik: goller, kurtarışlar, en sert şut, özel hareket. `view.skor()` pes etmede kullanılır. Altın golle biten maç albüme fotoğraf bırakır.

## El ergonomisi
Bütün hareketler tek başparmakla. Şut topun durduğu alt üçte birden başlar; kaleci ekranın herhangi bir yerinden kaydırabilir. Özel hareket düğmeleri en altta, 56 px (kısa ekranda 50 px). Nişan parmağın biraz üstünde çıkar, parmak hedefi örtmez. Sağ üst köşe kabuğa bırakılmıştır.

## Arayüz
Yayın tarzı skor tablosu (oyuncu başına satır, atış noktaları, altın golde yenilenir), spiker şeridi, rol kartı (“Şut sende / Kale sende”), coşku + üç düğme, bağlamsal ipucu ve hayalet parmak (her biri birkaç kez görünür, sonra susar), hız yazısı, süre halkası, tekrar etiketi (dokununca geçer). Sıradan goller tekrar edilmez; özel vuruş, doksan, halka, kıl payı, ters köşe, kurtarış, direk ve maç topu gösterilir. Dev ekranda karşı tarafın canlı yakın çekimi: kaleci şutörün yüzünü puan tablosunun altında görür. Şutörün ipuçları üstte (top örtülmesin), kalecininkiler düğmelerin üstünde. Maç topunda kalp atışı sesi ve titreşimi. Atışma: 18 an (`sozler.js`). Söz şeridi şut beklenirken şutörün topunun üstünde durur, topu ve kaydırma yerini örtmez.

## Görüntü ve akıcılık
* **Zaman:** Kareler rAF damgasıyla (`document.timeline.currentTime`) ilerler; işlemcinin geç uyanması harekete yansımaz. Bütün hareketler zamana bağlıdır, 60/90/120 Hz'de aynı görünür. 60 Hz'lik `sonrasi()` yolu Catmull-Rom ile ara değerlenir: ağır çekimde de kırılmaz. Partnerin yürüyüşü kritik sönümlü yayla kesintisizdir.
* **Kamera (`kamera.js`):** 7 sayının (yer, bakış, açı) kritik sönümlü yayı. `cerceve()` topu ve kaleyi ekranın sabit yüksekliklerine oturtur; şutör solda durur, kaleyi örtmez. Koşuda sokulur, vuruşta tepki verir, topu izler, sonuçta yaklaşır. Tekrar iki açıdır: önce ayak hizası, sonra kale önü.
* **Oyuncular (`oyuncu.js`):** Poz geçişleri `gec(sure)` ile kemik kemik karışır. Yedi sevinç: diz kayması, dans, coşku, uçak, kalp, ters takla, yumruk. Hangisinin çıkacağı tohumdan gelir, iki telefonda aynıdır.
* **Ağ (`kale.js`):** Üç yüz tek ağda, tek çizim; yay adımı en çok 1/110 sn. Top değince dalga yayılır, durulunca uyur ve hiç yükleme yapmaz.
* **Hava (`saha.js`):** Maçın tohumundan: açık gece (iki kat olası), gün batımı, yağmur, kar. Yalnız görüntüdür, topu etkilemez.
* **Tribün:** Koşuda birlikte tempo tutar, golde dalga geçer, büyük bayraklar sallanır; projektörler golü atanın rengine döner, panolar GOOOL yazar, özel gollerde havai fişek atılır.
* **Isınma:** `isit()` yüklerken bütün gizli parçaları (baraj, halkalar, eldiven, nişan) ve dev ekran kartlarını bir kez çizer. Bütün maç boyunca derlenen program 0, yeni doku 0.
* **Ölçü (karma, 390 genişlik oranı):** 54–60 çizim, ≈62 bin üçgen, köşe yüklemesi ≈0 KB/kare. Yeni parça eklerken: taraf ağlarına `parca()` ile kat, iki yüzlü saydam malzemeye `forceSinglePass: true` ver (yoksa üçgenler her karede iki kez çizilir ve malzeme her karede yenilenir), oyun sırasında doku ya da malzeme oluşturma.

## Bot
| | tepki (sn) | yön sapması | köşe tahmini | nişan titremesi |
|---|---|---|---|---|
| kolay | 0,50 | 0,38 | %30 | 0,34 |
| orta | 0,39 | 0,20 | %34 | 0,17 |
| zor | 0,32 | 0,10 | %30 | 0,085 |

Bot, insanın kullandığı `akis` hareketlerini kullanır; şutun yönünü top vurulmadan bilmez. Blöf yapar, çalım atar, usta seviyede erken uçan kalecinin tersine çevirir.

Ölçüm (eşit güçte iki bot, 150'şer maç, `kural.js` + `beyin.js`):

| | kolay | orta | zor |
|---|---|---|---|
| Klasik gol | %58 | %53 | %47 |
| Köşe avı gol | %65 | %57 | %48 |
| Frikik gol | %65 | %54 | %43 |
| Karma gol | %56 | %49 | %43 |

5 atışlık maç ortalama 9–10 atış sürer.

## Test
`view.test.autoplay(on, 'kolay'|'orta'|'zor')`, `view.test.akis` (durum). `akis.js` tarayıcısız da çalışır: sahte `ctx` ve sanal saatle 20–300 ms gecikme ve yeniden açılma denenebilir.
