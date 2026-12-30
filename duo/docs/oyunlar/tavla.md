# Tavla (`tavla`) — Şeşbeş

Kapışma (`vs:true`). Sedef kakma tahtada gerçek tavla; yanında bir de “Hapis” çeşidi. Dosyalar: `js/games/tavla/`, `assets/games/tavla/` (≈ 2 MB).

| Modül | Görevi |
|---|---|
| `motor.js` | Saf kurallar: konum, yasal adımlar, hedefler, bütün oynayışlar, sonuç, zar adları |
| `adalet.js` | SHA-256, karma zinciri, iki halkadan zar |
| `mac.js` | Olay günlüğü → maç durumu; halkaları açma ve denetleme (insan ve bot aynı sınıfı kullanır) |
| `tahta.js`, `doku.js`, `zar.js`, `takim.js` | 3B tahta, tuvalde çizilen kakma/kilim dokuları, zar fiziği, dört tahta takımı |
| `masa.js` | Tahtanın çevresi: çardak (tabla, deniz manzarası, çaylar, gaz lambası) ya da kilim |
| `index.js`, `style.css` | Görünüm, dokunuş, akış, plakalar |
| `zeka.js`, `oyuncu.js` | Sinir ağı değerlendirmesi, bot ve otomatik oyuncu |
| `sozler.js`, `sesler.js` | Atışmalar, sesler |

## Kurallar
* **Klasik:** 24 hane, 15’er pul (24’te 2, 13’te 5, 8’de 3, 6’da 5). Açılışta herkes tek zar atar, büyük atan **iki zarı yeniden atıp** başlar; sonraki elleri kazanan başlatır. Çift zar dört hamledir. İki zar da oynanabiliyorsa ikisi de, yalnız biri oynanabiliyorsa **büyüğü** oynanır. Tek duran pul kırılır; kırık pul girmeden başka pul oynanmaz. Bütün pullar evdeyken toplanır.
* **Puan:** el 1, rakip hiç toplayamadıysa **mars** 2 sayı. Katlama zarı yoktur. Maç 1 / 3 / 5 / 7 sayıya oynanır.
* **Hapis:** 15 pulun hepsi en uzak hanede başlar. Pul kırılmaz; rakibin tek duran pulunun üstüne oturulur, üstteki kalkana kadar o pul oynayamaz ve hane kapalı sayılır. Başlangıç hanesindeki son (ana) pul hapsedilirse el 2 sayıyla biter; ikisi de hapisteyse el sayısız biter.
* “Kendi evinde kırıp kaçamazsın” gibi ev kuralları uygulanmaz.
* Zar adları: Hepyek, Dubara, Dü se, Dört cihar, Dü beş, Dü şeş; Şeşbeş, Şeş cihar, Şeş-ü se, Şeş-i dü, Şeş-i yek, Cihar-ı penç, Penç-ü se, Penç-i dü, Penç-i yek, Cihar-ı se, Cihar-ı dü, Cihar-ı yek, Seba-i dü, Se yek, Yek-i dü.

## Ağ ve senkron
Kalıcı doğru `ctx.shared` içindedir:

| Anahtar | Yazan | İçerik |
|---|---|---|
| `c/A`, `c/B` | kendisi | zincirin mührü `{h, n0}` |
| `r/A`, `r/B` | kendisi | açılan son halka `{n, v}` |
| `o/A`, `o/B` | kendisi | açılış zarımı attım `{n, v}` |
| `e/0…255` | o an sırası olan (açılış sonucu ve yeni el: kurucu) | olay günlüğü (halka: i. olay `e/<i mod 256>`, içinde `i`): `a` açılış, `z` zar, `h` hamle, `y` yeni el |
| `kok` | kurucu | her 96 olayda bir durumun anlık görüntüsü; yeniden açılan telefon buradan başlar. Ortak kayıt uzun maçta da ≈ 25 KB’yi geçmez |
| `sans` | kurucu | zar şansı toplamı (sonuç istatistiği) |

İki telefon günlüğü baştan işleyip aynı duruma varır; her hamle iki tarafta da kurala göre denetlenir. Canlı izleme `ctx.state('h')` ile gider: taslak hamleler, sürüklenen pul, avuçtaki zarlar. Konumlar öbür telefonda aynalanır (herkes evini sağ altta görür). Sıra dönünce partnerin son hamlesi (kalktığı yer kesikli, vardığı pul düz halka) ilk hamlene kadar tahtada kalır.

**Zar adaleti (önce mühürle, sonra aç):** Her telefon maç başında gizli tohumdan 1600 halkalık karma zinciri kurar, yalnız son halkayı yollar. n. zarda iki taraf bir önceki halkayı açar; zar = SHA-256(A halkası, B halkası, n), taraflı baytlar atılır. Halkalar baştan mühürlü olduğu için kimse sonucu seçemez. Bekleyen taraf halkasını sıra geçer geçmez açar, bu yüzden atarken ağ beklenmez. Yuvarlanma fizikle hesaplanır, küpün yüzleri adil sonuca göre etiketlenir. Oyundaki rozet düğmesi bunu anlatır, doğrulanan zar sayısını ve dağılımı gösterir.

**Kopma ve yeniden açılış:** Gizli tohum `local`’de durur (`tavla/zar/<tohum>/…`); uygulama kapanıp açılırsa aynı zincirle sürer, atılmış ama ulaşmamış zar değişmez. Tohum kaybolursa o andan başlayan yeni mühür yollanır. Onaylanmamış taslak silinir, onaylanan her hamle günlüktedir. Süre `ctx.time()` ile ölçülür, duraklatmada akmaz.

## Gerilim katmanı
* **Çekişme çubuğu** (çerçevenin sağ pervazı; yan ekranda sol pervaz, ben altta): botun ağı, onaylanan her hamleden sonra elin kimden yana olduğunu hesaplar; iki telefon aynı sonucu bulur. %28’in altından %56’nın üstüne çıkan için “MASA DÖNDÜ!”. Hamle önermez, taslakta değişmez. Kazananın en dip olasılığı %20’nin altındaysa sonuçta “En dipten dönüş” yazar.
* **Nesine?** Kurulumda Şerefine (iddiasız) / Çayına / Bulaşığa / Öpücüğe. Açılışta duyurulur, atışmaya özel söz ekler, sonuç cümlesini kurar (`sozler.js` `NESINE`). `finish({extra:{bahis}})` ile kabuğa da verilir; sonuç ekranı rastgele bahis yerine bunu yazar.
* **Maç sayısı / son el** duyuruları; her zarın hicaz dizisinde iki notalık ezgisi; zar adı, zarların durduğu yarının karşısına yazılır.

## Yan ekran ve masa
* **Yan:** tahta masaya boylu boyunca yatar; 24 hane uzun üst ve alt kenarda, bar ortada, toplama gözleri sağda. Benim evim sağ altta. Solda üstte partnerin, altta benim plakam (avatar, süre halkası, sayı, kalan mesafe, durum), aralarında iki çay; sağda rayın altında adalet, geri/Topla ve onay düğmeleri. Zarlar barın ortasında durur. Yığın 5 pul sıra, sonrası üstüne 4, 3, 2, 1 basamaktır. Söz şeridi solda alt alta üç balondur.
* **Dik:** eski düzen durur. Maç ortasında yön değişince `boyut()` masayı eldeki durumla yeniden dizer.
* **Tahta uzayı:** kuralların, dokunuşun ve zar fiziğinin konumu her iki yönde aynıdır (z haneler boyunca, x hane boyunca, y yukarı). Yan ekranda `kok` kümesi 90° döner, `th.A` (dik 1, yan -1) x'in işaretini çevirir. `th.ekran`, `parcacik` ve `nokta` çevrimi yapar.
* **Ağdaki konumlar yönden bağımsızdır:** sürükleme ve sallama x'i yarı genişliğin oranıdır, + gönderenin kendi yanı. Atış vektörü `[x, z, hx, hz]` de atanın yanından ölçülür (`atisVer` çevirir). Biri dik, öbürü yan oynayabilir.
* **Masa** (`local 'tavla/masa'`, her telefon kendi seçer): **Çardak** açılışta denize bakar, geri sayım bitince kamera tahtaya süzülür (`vistaYap`, `girisYap`), maç sonunda manzaraya çekilir. **Kilim** eski masadır. Hareketi azalt açıkken süzülme yoktur.
* Görüntüler `tools/uretim/tavla/cardak.py` (manzara) ve `tabla.py` (masa tablası) ile Blender'da üretilir; `PH` ortam değişkeni Poly Haven dosyalarının klasörüdür.

## Kazanma, süre
Kurucu, son elin töreninden sonra `finish` çağırır (kazanan, sayılar, eller, istatistik). Hamle süresi 25 / 60 / 90 sn; son 10 saniye plakada sayılır, dolunca o telefon elde kalan zarları makul biçimde oynar.

## Ergonomi
Dik ekranda tahta döndürülmüştür: haneler yatay, satır yüksekliği 34–48 px, dokunma alanı yarım tahta genişliğidir. İki ev alttadır, toplama gözleri evlerin altındadır. Onay ve geri al sağ altta, başparmağın yanında; atışma şeridi yalnız kendi plakamı örter. Pul dokunarak ya da sürüklenerek oynanır, tek hedefi olan pul dokununca gider, bir pul iki zarı birden de oynayabilir. Temas bitip bütün pullar eve girince “Topla” düğmesi zarları kendisi atıp pulları toplar.

## Arayüz bileşenleri
Plaka (avatar + süre halkası, kalan mesafe, durum, sayı), zar tepsisi (oynanan zar kararır), hane ışıkları (altın: gidilebilir, soluk: iki zarla, kızıl: kırar), 6+ pul sayacı, zar söyleyişi, bağlamsal ipucu (en çok iki kez), adalet sayfası, çay bardağı (partnere çay ısmarlar). Meydan ekranında tahta takımı seçimi: Sedef, Gece, Çini, Kahvehane; her telefon kendi takımını görür.

## Bot
`zeka-*.bin`, kendi yazdığımız C eğiticisiyle kendi kendine oynayarak (klasik 700 bin, hapis 350 bin el) eğitilen 128 düğümlü ağlardır; kazanma, mars yapma ve mars olma olasılığını verir. **Acemi** gürültülü tek adım, **Usta** hafif gürültülü tek adım, **Canavar** en iyi 6 adayı rakibin 21 zarına karşı dener. Zarı önceden bilmez, düşünme süresi insan gibidir. Ölçüm (klasik, bilgisayarda karşılıklı): Usta Acemi’yi 200 elde %73, Canavar Usta’yı 120 elde %57 yendi.

## Başarım notları
* Tahta yalnız değişince çizilir. Parıltı nabzı 30 ms, boşta tazeleme 1 sn: ikisi de zamana bağlıdır, 90/120 Hz ekranda hızlanmaz. Tutulan pul parmağa yapışıktır (gecikmesiz); partnerin pulu iki ağ örneği arasında ölçülen aralığa göre düz akar. Atlanan kareler `stage.quality.last = 0` ile kalite ölçerinden gizlenir; yoksa ortak otomatik kalite bunu yavaş telefon sanıp çözünürlüğü (bütün oyunlar için) düşürür.
* Zar yolu (`zar.js` `yuvarla`) ve zar şansı (`zeka.js` `sans`) parça parça hesaplanır, kare kaçırtmaz. Yarıda kesilen zar animasyonu sözünü yine tutar (`birakZar`); ekran boyu değişince akış kilitlenmez.

## Test
`view.test.autoplay(true, {hiz, zor})` bu tarafı oynatır. `node` ile `motor.js` ve `zeka.js` doğrudan içe aktarılabilir (tarayıcı gerekmez).
