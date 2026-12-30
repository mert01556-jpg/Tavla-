# 10. Rüya Adamız ve Mağaza

Çiftin ortak evi. Kazanma ya da kaybetme yoktur; iki kişi ayrı zamanlarda girip çıkar, birlikteyken birbirini canlı görür. Ulu ağacın altındaki salıncak kapanış ve açılış karesidir: ada her girişte orada başlar.

Bahçeden köprülerle açılan **sekiz bölgelik bir takımada** vardır: Ev ve Bahçe, Bereket Tarlası, Fısıltı Ormanı, Köy Meydanı, Papatya Otlağı, İnci Plajı, Kristal Maden, Yıldız Tepesi. Çift burada kaynak toplar, tarla eker, üretim yapar, köye sipariş yetiştirir, köprüleri ve evini onarır, dilediği yere dilediği yapıyı kurar.

- 18 ekin, 4 meyve ağacı, 13 kaynak, 4 alet (üç basamak), 7 tarif, 28 yapı parçası (5 duvar ve 3 çatı malzemesi, renkleriyle), 5 hazır plan (kulübe, kümes, ahır, sera, çardak), üç aşamalı ev.
- 8 hayvan türü, 7 köpek ve kedi cinsi, 6 numara, 26 balık, 10 böcek, 12 kır çiçeği, 35 yemek, 8 adalı, 72 mobilya, 12 duvar kâğıdı, 8 zemin, 26 adımlık yol ve 72 uzun soluklu rozet.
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
| `island/actors.js` | İki karakter: yol bulma, yürüme, oturma, sarılma, dans |
| `island/pets.js`, `island/life.js` | Dostlar; sandık, dilek fenerleri, sinema, araba |
| `island/special.js` | Mevsim, hava, özel gün süsleri |
| `island/hud.js`, `island/style.css` | Arayüz |
| `island/pack.js`, `island/thumbs.js`, `island/icons.js` | Model paketi ve malzemeler, vitrin resimleri, simgeler |
| `island/geo.js` | Bölgelerin yeri, kıyısı, yüksekliği; köprüler ve iskele |
| `island/bolge.js` | Bölgelerin içeriği, yakın/uzak ayrıntı, köprüler, ev aşamaları, oyun kapıları |
| `island/carp.js` | Çarpışma, yürünür yüzeyler, dokunulan yere yol bulma |
| `island/data.js`, `island/econ.js` | Bütün ürün, tarif, bedel tabloları; kiler, altın, bağış, sipariş |
| `island/farm.js` | Tarla kareleri: büyüme, su, gübre, kalite, hasat, çizim |
| `island/yapi.js`, `island/insa.js` | Yapı verisi, kuralları, çizimi; inşa ekranı, geri alma, plan, partner imleci |
| `island/play.js` | Gezinti: kol, eylem düğmesi, hedef seçimi, kaynak toplama, kutlamalar |
| `island/panel.js`, `island/hedef.js` | Kiler, tezgâh, pazar, pano, demirci, ev, harita, kapı sayfaları; Ada Defteri |
| `island/sozler.js`, `island/simge.js` | Atışma sözleri; eşya resimleri |
| `island/eklenti.js`, `island/eklentiler.js` | Eklenti kaydı ve eklenti listesi |
| `island/yasamveri.js`, `island/ortak.js` | Yaşam tabloları (hayvan, balık, yemek, mobilya…); eklentilerin ortak yardımcıları (`sevgi`, `say`, `katman`, `perde`, `model`) |
| `island/demet.js` | Birleşik ağ: tek çağrıda çizilir; her karede görünmeyen eşya elenir, uzaktaki sade hâline geçer, gölgeye yalnız yakındakiler girer |
| `island/ayrinti.js`, `island/meshopt_simplifier.js` | Karakter, hayvan ve araba için ayrıntı basamakları (meshoptimizer, MIT) |
| `island/varlik.js`, `island/bakim.js` | Canlıların iskeleti ve duruşları; bakım kartı ve ad sorma |
| `island/hayvanlar.js`, `island/dostlar.js` | Otlak hayvanları, binek; köpek ve kediler, sahiplenme, okşama, numara, top |
| `island/egitim.js` | Altı numaranın altı ayrı eğitim oyunu, köpek ve kedi için farklı; cins yetenekleri |
| `island/balik.js`, `island/mutfak.js` | Olta ve iki kişilik dev balık; yemek defteri ve mutfak oyunları |
| `island/adalilar.js`, `island/sozler2.js` | Adalılar, dostluk, hediye, köy pazarı (çarşamba ve pazar); sözleri |
| `island/sohbet.js`, `island/konular.js` | Adalıların hafızası: seçimli sohbet, verilen söz, hatıralar; metinleri |
| `island/defter.js` | Yol, günlük ve haftalık çift görevleri, rozetler, müze, “Sen yokken” |
| `island/evici.js` | Evin üç odası, döşeme düzenleyicisi, uyku, müzik |
| `island/sosyal.js`, `island/ezgi.js` | El ele, piknik, kamp ateşi, takımyıldız, mektup, “Birlikte” menüsü; kamu malı ezgiler |
| `island/olay.js` | Kır çiçeği ve böcekler, mevsim şenlikleri, kardan adam, kartopu, iki yarış |
| `island/iz.js` | Yol gösterici: defterdeki sıradaki adımın yönü ve uzaklığı; köprüleri bilir (`YER`, `DUGUM`, `yeri()`), hedefi bilinmeyen adımda görünmez |
| `island/sesler.js` | Yere, saate ve havaya göre üretilen ortam sesi |
| `js/screens/shop.js` | Mağaza |
| `assets/games/island/` | `ada.bin`, `ada2.bin` (modeller), dokular, eşya, vitrin ve araba atlasları, pazar resmi; `hayvan.bin`, `mobilya.bin`, `yasam.bin`, `yasam.webp` (canlılar, mobilya, yemek, balık). Toplam 3,45 MB. Kaynaklar `CREDITS.json` içinde |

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

Çiftlik ve yapı anahtarları:

| Anahtar | İçerik |
|---|---|
| `isl/t/<i>,<j>` | Tarla karesi `{k: 't' toprak \| 's' su arkı, c ekin, at, b gübre, id, hs}`; her kare ayrı kayıttır |
| `isl/tw/<i>,<j>/<rol>` | Sulama zamanları `{id, t: []}`; herkes yalnız kendi kaydını yazar |
| `isl/tf/<i>,<j>` | Aynı ekimin gübre kaydı `{id, r}` |
| `isl/b/<yuva>/<i>,<j>,<kat>` | Yapı parçası `{p, m, r, c}`: parça, malzeme, yön, renk. Yuva: `b f r x z ax az` |
| `isl/n/<eşya>`, `isl/u/<eşya>` | Giren ve çıkan sayaçları; kilerdeki = giren − çıkan |
| `isl/af/<eşya>` (en büyük değer) | Silinen açık: iki telefon aynı malı ya da altını çevrimdışıyken ayrı ayrı harcadıysa kasa eksiye iner; açık sıradaki kazançta buraya yazılıp kapanır, yeni gelen mal kaybolmaz. Altın için `isl/af/altin` |
| `isl/gold`, `isl/goldspent` | Altın = 150 + kazanılan − harcanan |
| `isl/r/<düğüm>` | Kaynağın tükendiği an; süresi dolunca yeniden çıkar |
| `isl/bg/<iş>/<eşya>` | Bağış sayaçları (`ev/1…3`, `kopru/plaj`, `kopru/maden`, `kopru/tepe`) |
| `isl/tool/<alet>`, `isl/or/<dilim>/<i>`, `isl/prod/<gün>` | Alet basamağı, teslim edilen sipariş, günün üretimden gelen sevgi puanı (üst sınır 150) |
| `isl/gez/<bölge>`, `isl/hd/<hedef>`, `isl/ilkk/<ekin>`, `isl/kp/<kimlik>` | Görülen bölge, alınan ödül, ilk kusursuz ürün, kompost zamanı |
| `isl/top/<tür>`, `isl/ekim`, `isl/hasat`, `isl/hs/<ekin>`, `isl/yapi`, `isl/plan`, `isl/teslim` | Hedeflerin saydığı sayaçlar |

Yaşam anahtarları:

| Anahtar | İçerik |
|---|---|
| `isl/hay/l/<kimlik>`, `isl/hay/{y,f,u,s,b}/…` | Hayvan `{t, ad, p, d}`; besleme, fırça, ürün, sevgi, binici |
| `isl/dost/<kimlik>`, `isl/dpes/`, `isl/dbag/`, `isl/dnum/<kimlik>/<numara>` | Köpek ya da kedi, kimin peşinde, bağ, öğrenme sayacı |
| `isl/bal/r/<balık>`, `isl/bal/n/<balık>` | Rekor `{kg, r}` ve tutulan sayısı |
| `isl/ym/<yemek>`, `isl/ym/n/<yemek>`, `isl/etki/<rol>` | En iyi yıldız, pişirme sayısı, süren yemek etkisi |
| `isl/kisi/<adalı>`, `isl/kion/…`, `isl/kihe/…`, `isl/kiod/…` | Dostluk puanı, günün sohbeti, hediyesi, alınan ödül |
| `isl/soh/<adalı>/<soru>/<rol>`, `isl/sohg/…`, `isl/huy/<rol>/<ton>` | Verilen cevap `{c, t, s}`, günün sorusu soruldu mu, cevapların tonu (n neşeli, d dürüst, r yürekten) |
| `isl/soz/<adalı>` | Açık söz `{kim, t}`; kapandıysa ya da reddedildiyse `{b}` bekleme başlangıcı |
| `isl/ani/<tür>[.<adalı>]/<rol>`, `isl/anis/…` | Son hatıra `{t, x, y}`; hangi adalı kime söyledi |
| `isl/gl/<gün>`, `isl/gg/<gün>/<i>`, `isl/hg/<hafta>/<i>`, `isl/uz/<rozet>/<basamak>` | Günlük, haftalık görev ve rozet ödülleri |
| `isl/mz/<parça>`, `isl/mzo/<raf>` | Müzeye konan parça, tamamlanan raf |
| `isl/ic/<kimlik>`, `isl/oda/<i>`, `isl/odas/…` | Ev eşyası `{t, r, x, z, q, w?, p?}`, odanın kâğıdı ve zemini, alınmış döşemeler |
| `isl/mek/<zaman>-<rol>`, `isl/meko/<kimlik>` | Mektup `{r, y, k, h, at}` ve okunma anı |
| `isl/pik`, `isl/atyon/<yer>`, `isl/yild/<takımyıldız>` | Serili örtü, ateşte oturulan yön, bulunan takımyıldız |
| `isl/kir/<dilim>/<yuva>`, `isl/kar/<gün>`, `isl/yr/<yarış>/<rol>`, `isl/yrk/<yarış>` | Koparılan çiçek ya da böcek, kardan adam aşaması, rekor, son kazanan |

Sayaçlar cihaz başına tutulduğu için iki telefon çevrimdışıyken aynı kilerden harcasa bile hiçbir hareket kaybolmaz. Aynı yere iki farklı parça konursa son yazan kalır. v1 kayıtlarının anahtarları değişmedi; eski ada olduğu gibi açılır.

Canlı veriler (kaybolması sorun değildir, hep en yenisi geçerlidir):

- `state('p')`: karakterin konumu, oturduğu yer, hareketi.
- `state('c')`: düzenleme imleci ve elde tutulan eşya; partner eşyayı sürüklenirken görür.
- `state('i')`: inşa imleci ve seçili parça.
- `send('vur')`, `send('bit')`: ağaca, kayaya vuruş ve kaynağın bitişi.
- `send('hug')`, `send('act')`, `send('chest')`, `send('wish')`, `send('pet')`: anlık jestler.

Hareketli dostlar, film sırası, hava ve hediyeler ortak saatten ve günden hesaplanır; ağdan geçmez.

**Çakışma:** Partnerin tuttuğu eşya seçilemez. İkisi aynı anda tutarsa kurucu öncelik alır. Çevrimdışıyken aynı eşya iki yerde taşınırsa son taşıma geçerlidir; farklı eşyaların taşınması kaybolmaz.

## Günün sandığı

1. Dokunan ilk kişinin dokunuşu gün boyu bekler; partner aynı anda adada olmak zorunda değildir.
2. İkinci dokunuşla açılır: 120 puan, ortak seri günü başına 8 fazlası (en çok 10 gün) ve 60–260 puanlık, adada henüz olmayan sürpriz bir eşya. Kamera sandığa yaklaşır, kapak açılır, sonra ödül sayfası gelir.
3. Tek başına açan kendi payının yarısını alır. Sandık gece yarısı yenilenir.

## Gezinti

- Solda kol, sağda **eylem düğmesi**: en yakın işi kendi seçer (Çapala, Ek, Sula, Topla, Kes, Kır, Aç…); basılı tutunca sürer. İş yoksa zıplar.
- Boş yere dokununca karakter yolunu bulup gider; tek parmak görüntüyü çevirir, iki parmak yaklaştırır.
- Uzak bölgelere haritadan anında gidilir. Plaj, maden ve tepe köprüleri bağışla onarılır.
- Aynı ağaca ya da kayaya yirmi saniye içinde ikisi de vurursa “Birlikte!” olur, ürün fazladan çıkar.

## Çiftlik

Büyüme telefon kapalıyken de sürer; durum her an kayıtlı zamanlardan hesaplanır, saklanmaz.

| Etken | Büyüme hızı |
|---|---|
| Susuz | ×0,4 |
| İkisi de suladı | ×1,25 |
| Gübre | ×1,25 |
| Mevsiminde / mevsim dışı | ×1,12 / ×0,8 |
| Serada | ×1,1, her mevsim uygun |

Kalite üç basamaktır: normal, güzel (×1,5), kusursuz (×2,2 fiyat). İki sulama ve gübre kusursuz ürün getirir. Su arkı ve fıskiye toprağı nemli tutar, korkuluk çevresindeki ekinden bir fazla ürün verir, kompost yarım saatte bir gübre çıkarır. Yağmur çift için ortak tohumdan üç saatlik dilimlerle hesaplanır ve tarlayı sular.

## İnşa

- Izgara 1,25 m. Parçaya dokunup yere dokunmak koyar; basılı tutup sürüklemek sıra döşer; Geri al, Sil, Döndür, Kat, Çatı var/yok, Çevir düğmeleri yandadır.
- Çatının yönü duvarlardan kendiliğinden bulunur; Döndür'e basınca elle seçilir. Dokunulan katı oyun bulur, istenirse Kat düğmesiyle sabitlenir.
- Silinen parçanın malzemesi tam geri gelir. Duvarlar yürümeyi keser, kapıdan geçilir, merdivenle üst kata çıkılır; içeri girince önü kapatan duvar ve çatı saydamlaşır.
- Hazır planlar tek parça gibi yerleştirilir, sonra parça parça değiştirilebilir.

## Ekonomi

Altın üretimle (satış, sipariş, hedef), sevgi puanı oyunlarla ve siparişlerle gelir. Ekin kilidi ortak seviyedir. Siparişler dört saatlik dilimde yenilenir, gözde ürünler yüzde 60 fazlaya satılır. Üretimden gelen sevgi puanı günde 150 ile sınırlıdır; oyun oynamak hep en kazançlı yoldur.

## Eklenti noktaları

Yeni bir sistem (hayvanlar, balıkçılık, mutfak, adalılar, görevler, ev içi, mevsim şenlikleri) çekirdek dosyalara dokunmadan takılır: kendi dosyasını yaz, `eklentiler.js` içinde içe aktar.

```js
import { eklentiKaydet } from './eklenti.js';
import { esyaEkle, tarifEkle } from './data.js';
esyaEkle('yumurta', { ad: 'Yumurta', sat: 8, tur: 'urun' });
eklentiKaydet({
  id: 'hayvanlar',
  bolge({ id, put, node, yer, sac, h }) { if (id === 'tarla') yer('kumesim', 44, 12, { ad: 'Kümes', r: 1.6 }); },
  async kur(api) { return { tick(dt, t) {}, ziyaret(y) { if (y.id === 'kumesim') { /* sayfayı aç */ return true; } }, dispose() {} }; },
});
```

`bolge(o)` dünya kurulurken her bölge için bir kez çalışır: `put` model koyar, `node` kaynak düğümü, `yer` ziyaret noktası ekler, `sac` rastgele serper, `h(x, z)` yüksekliği verir.

`kur(api)` dünya hazır olunca çalışır, olay işlevlerini döndürür. `api`: `ctx, S, E, stage, world, scene, P, P2, M, carp, bolge, farm, yapi, actors, life, builder, hud, gezi, panel, insa, cam, at, setMode, eklenti`.

| Olay | Ne zaman |
|---|---|
| `tick(dt, t)` | Her karede |
| `degisti(anahtar)` | Ortak kasada bir ada anahtarı değişince (iki telefonda da) |
| `duzen()` | Bahçe eşyaları yeniden dizilince |
| `topladi(düğüm)`, `ekti({i, j, c})`, `suladi({i, j})`, `hasat(sonuç)` | İşi yapan telefonda |
| `uretti(tarif, adet)`, `satti(eşya, adet, fiyat)`, `teslim(sipariş)` | Tezgâh, pazar, pano |
| `bolgeye(id)`, `ev(aşama)`, `kopru()` | Bölge değişince, ev büyüyünce, köprü açılınca |
| `cikis(sert)` | Kapanması gereken her şey kapansın (başka yere gidilirken, partner çağırınca) |
| `besledi`, `urunaldi`, `yavru`, `sahiplendi`, `topoyna`, `ogrendi`, `baliktutuldu(id, kg, birlikte)`, `pisti(yemek, yıldız)`, `yedi`, `konustu`, `hediyeverdi`, `cicekti`, `bocekti`, `mektup`, `uyudu` | Yaşam olayları; görevler bunları sayar |
| `dispose()` | Adadan çıkarken |

| Soru | Yanıt |
|---|---|
| `etkilesim(konum)` | Eylem düğmesine aday işler: `[{x, z, r, etiket, ic, yap(), d?}]`; `d` küçükse öne geçer |
| `dokunulur()` | Parmakla dokunulabilen noktalar `[{x, y?, z, etiket, yap()}]`; karakter önce yanına yürür |
| `ziyaret(yer)` | `true` dönerse o yerin sayfasını eklenti açar |
| `hareketler()` | “Birlikte” menüsüne ek düğmeler `[[simge, ad, işlev]]` |
| `sansK()`, `gucK()` | Süren yemek etkisinin çarpanı |
| `evAc()` | `true` dönerse evin sayfası yerine eklenti (ör. ev içi) açılır |

Tablo ekleme: `esyaEkle`, `tarifEkle`, `kaynakEkle`, `parcaEkle`, `planEkle`, `bagisEkle`, `ekinEkle` (`data.js`), `hedefEkle` (`hedef.js`), `simgeEkle` (`simge.js`). Yeni model paketi `readPack(dosya)` ile okunur. Olta gibi yeni bir alet `ALET` tablosuna satır eklenerek gelir. Eklentideki hata adayı durdurmaz, konsola yazılır.

Kendi kamerası ya da paneli olan sahneler `api.ozelAc({cam, bas, kay, kaldir, geri, gizle, kes})` ile açılır, `api.ozelKapat()` ile kapanır. Evin içi `api.cam.ic` kamerasını ve `world.ic({...})` ışığını kullanır.

## Yaşam

- **Balık:** Gücü ayarla, şamandıra batınca çek, gerilimi yeşilde tut, balığın tersine yaslan. Kırmızıda çok kısa bir pay vardır. Üç dev balık (Yayın, Kılıç, Orkinos) tek kişiyle çekilemez; partner çağrılır (kendi oltası sudayken de çağrı görür), ritimle asılır. Üç vuruş üst üste tutarsa büyük asılış olur, kaçan vuruş misinayı gerer. Çağrıdan sonra 16 sn, yardım gelince 2,6 sn misina kopmaz.
- **Mutfak:** Adımlar ikiye bölünür, herkes kendi tezgâhında çalışır; yıldız ortak ortalamadan çıkar. Süreli işlerin (`sure: 1`: karıştırma, ateş) saati ilk dokunuşu bekler, en fazla 8 sn.
- **Yarışlar:** Kaçan Tavuklar ve Fırtına Hasadı. İki telefon aynı tohumdan, davetle gelen aynı yerlerle, aynı ortak saatle kurulur. Her kapış `ctx.now()` damgası taşır: erken olan kazanır, eşitlikte kurucu. Kapışlar iki saniyede bir ve bitişte yeniden yollanır, bu yüzden canlı skor iki ekranda aynıdır; kapışı kaybeden “Kıl payı!” görür. Partner ancak “Koş!” derse yarış iki kişilik sayılır (`yo`), geç katılana önceki kapışlar bildirilir (`als`). Sonucu kurucu yollar (`bit`).
- **Eğitim:** Ders dört turdur. Otur: ödülü yavaşça kaldır. Pati ver: uzanan patiyi yakala (kedi blöf yapar). Yat: basılı tut, kalkarken aşağı kaydır (kedide kıpırdama). Zıpla: üç vuruş say, yukarı kaydır. Bayıl: göbeğinde daire çiz, kedinin kuyruğu kırbaçlarsa çek. Ayağa kalk: dengede tut. Duruş partnere `ds {d, h}` ile gider.
- **Adalı sohbeti:** Günde bir soru sorulur; üç cevabın karşılığı, puanı ve ertesi günlerdeki devamı farklıdır. Partner aynı soruyu cevapladıysa adalı ikisini karşılaştırır. Birinci dostluk basamağından sonra söz istenir (aynı anda en çok iki söz, üç gün); sözü ikisinden biri tutabilir, unutulursa adalı bunu söyler. Rekor balık, öğrenilen numara, yarış, yemek, yavru, hediye beş gün hatırlanır. Üç cevaptan sonra ağır basan ton adada huy olarak konuşulur. Yeni soru `konular.js` içindeki `KONU` listesinin **sonuna** eklenir; sıra kimliktir.
- **Uyku:** Eşi sonra yatsa da ikisi beş saniye yan yana kalınca birlikte sayılır. Yorgan yatanlara göre kabarır, düğme “Kalk” olur.
- **Yağmur:** Damlalar, yerde halkalar, soğuk griye çekilen gök ve deniz (`world.js` içindeki `gri`).
- **Mutfak daveti:** 45 sn geçerlidir, kendiliğinden başlamaz. Biri çıkarsa kalan kişi yemeği tek başına bitirir ve tabak kilere girer.
- **Marşmelov:** İki yüzü ayrı kızarır, “Çevir” ile döner; alev harlayınca 2,7 kat hızlı pişer. Oturma yönünü `atYon()` iki telefonda aynı hesaplar, kamerayı ağaçtan uzak tutar.
- **Kış:** Uğur böceği her mevsim çıkar; aralık, ocak ve şubatta böcek görevi ve böcek yarışı seçilmez.
- **Sahne kuralı:** Tam ekran sahne açan işlev, `api.ozel` doluysa önce `eklenti.cagir('cikis')` çağırır; kendi kapatma işlevini modülde tutar ve `kur()` içinde sıfırlar.
- **Kır:** Çiçekler iki saatte, böcekler on dakikada bir ortak tohumdan yenilenir. Böceğe koşarak yaklaşılmaz.
- **Şenlikler:** Yılbaşı (15 Aralık–8 Ocak), Hıdırellez (20 Nisan–20 Mayıs), Yakamoz (1 Temmuz–20 Ağustos), Hasat (15 Eylül–25 Ekim).

## Başarım

390×844, yüksek basamak, gezinti görünümü (çağrı / bin üçgen; gölge geçişi ayrı):

| Bölge | Sahne | Gölge | Toplam üçgen | Önceki toplam |
|---|---|---|---|---|
| Ev | 39 / 69 | 26 / 53 | 122 | 594 |
| Tarla | 31 / 52 | 10 / 18 | 69 | 390 |
| Orman | 38 / 62 | 13 / 32 | 94 | 488 |
| Köy | 42 / 67 | 23 / 37 | 105 | 510 |
| Otlak | 33 / 54 | 21 / 20 | 73 | 382 |
| Plaj | 28 / 41 | 7 / 17 | 58 | 350 |
| Maden | 26 / 60 | 6 / 39 | 99 | 500 |
| Tepe | 31 / 49 | 8 / 19 | 68 | 364 |

Betik süresi kare başına 0,1–0,6 ms mantık, 0,04–0,3 ms seçim (masaüstü işlemci). Ayrıntı eşikleri `stage.quality.detail` ile ölçeklenir. Gerçek telefonda ölçülmedi. `renderer.info` gölge geçişini saymaz; ölçüm `renderBufferDirect` sarılarak yapıldı. Her çizimden önce `sec()` çalışmalıdır: `demet` ve çim, seçilmeden görünmez.

**Model paketi:** `.bin` başlığı düzlem uzunluklarını (`_`) taşır, dizinler MeshoptDecoder ile açılır, her parçanın sade basamakları `lod: [{ix, e}]` içindedir. Üretim: `HAM=1 node tools/uretim/island/sade.mjs <kaynak> <çıkış>`, sonra `sikistir.py <çıkış> <dokular> <assets>`. İkincisi bir buçuk dakikayı aşabilir.

## Etkileşimler

| Dokunulan | Sonuç |
|---|---|
| Yer | Karakter yürür, kamera izler |
| Partner | Sarılma; ikisi 8 saniye içinde dokunursa birlikte sarılırlar (telefon saatine değil, haberin varışına bakılır) |
| Salıncak, bank, şezlong, hamak, masa… | Yan yana oturma |
| Dostlar | Sevilir, tepki verir |
| Sinema | Albüm fotoğrafları perdede; ileri, geri |
| Teleskop, gözlemevi, kulübe, köşk, labirent, çadır, mağara, kapı; bölgelerdeki oyun evleri | İlgili oyunun bölüm haritası |
| Dilek kuyusu, El menüsü | Yazılı dilek feneri; gökte dokununca okunur |
| Künye kartı | Oturum süresi, biten oyunlar, puan, yaklaşan özel gün, son anılar |

## Gökyüzü ve mevsim

Gök telefonun saatine göre akar: şafak, gündüz, gün batımı, yıldızlı gece. İstenirse çift bir göğü sabitler. Kışın kar, ilkbaharda taç yaprağı, sonbaharda dökülen yaprak vardır. Yılbaşında süslü çam ve hediyeler, Sevgililer Günü ile çiftin özel günlerinde kalp balonlar ve taç yaprakları gelir.

## Düzenleme

Üstten görünüm; tek parmak eşyayı ya da görüntüyü sürükler, iki parmak yakınlaştırır. Döndürme 22,5 derece, ızgara 25 cm (kapatılabilir). Eşya ekran kenarına sürüklenince görüntü de kayar. Uygun olmayan yerde halka kırmızı olur ve nedeni yazar: deniz, güverte, ağacın kökleri, salıncak, salıncak manzarası (yüksek eşya kamerayla çiftin arasına giremez) ya da başka bir eşya. Orada bırakılan eşya eski yerine döner. Ele alınan eşya birleşik ağdan yalnız kendi üçgenleri kapatılarak kalkar; ağ, bırakınca yeniden kurulur.

## El ergonomisi

- Dikey, tek elle. Bütün eylemler alt üçte birdedir; üstte yalnız künye kartı ve kabuğun üç düğmesi durur.
- Alt menü 54 px, araç düğmeleri 52 px, en küçük hedef 44 px.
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
