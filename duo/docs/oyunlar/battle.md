# Amiral Battı (battle) — Gizli Filo

Fırtınalı gecede iki deniz: karşıda partnerin **radar denizi**, arkada kendi **filo diyoraması**. Dosyalar `js/games/battle/`, varlıklar `assets/games/battle/`.

## Kurallar
* Filonu gizlice diz (sürükle: taşı, dokun: döndür, Karıştır, Döndür). Gemiler taşmaz, üst üste binmez, **birbirine değmez** (çapraz dahil). Hazır rastgele diziliş gelir; ilk kez oynayan doğrudan “Hazırım” diyebilir.
* **Sırayla:** ateş et; vurursan bir atış daha. Karavana sırayı devreder.
* **Salvo:** iki taraf aynı anda 3 (8×8) ya da 4 (10×10) hedef kilitler; mermiler havada kesişir. Torpido ve bomba birer atış yerini kullanır. Sıra beklemek yok.
* Batan geminin çevresi kendiliğinden “temiz” işaretlenir.
* Bütün filoyu batıran savaşı alır. Salvoda ikisi aynı anda batarsa **fotofiniş**: son salvoya daha çok isabetle giren alır; o da eşitse berabere (2 alan maçta ikisine de yazılır).

| tahta | filo | salvo atışı | diziliş süresi | atış süresi |
|---|---|---|---|---|
| 8×8 | Zırhlı 4, Muhrip 3, Denizaltı 3, Hücumbot 2 | 3 | 60 sn | 25 sn |
| 10×10 | + Uçak Gemisi 5 | 4 | 75 sn | 30 sn |

Salvoda atış süresine 8 sn eklenir; partner kilitlediği an öbürünün süresi en çok 16 sn’ye iner. İki kez üst üste süresi dolan oyuncunun sonraki süreleri 9 sn olur, ilk dokunuşta normale döner. Sis seçilince en az 15 sn kalır; süre dolduğunda geçerli bir yere taşınmış gemi varsa sis uygulanır. Süre biterse top kendi ateşler (seçili hedef varsa oraya); diziliş süresi biterse filo olduğu gibi gizlenir.

### Enerji ve silahlar
Karavana +1, isabet +1 (çoklu isabette +2), batırma +1; vurulan taraf da her isabette +1 alır (geri dönüş payı). İlk atış sahibi 1, öteki 2 enerjiyle başlar. Tavan 8. Salvoda karavana enerji vermez; her atışma sonunda iki tarafa +1.

**Fırtına:** iki tarafın toplam atışı eşiği bulunca (sırayla 15 / 26, salvo 24 / 40; 8×8 / 10×10) kopar. Sonrasında her atış +1, salvoda her atışma +2 fazladan enerji verir; son gemi avı uzamaz. `durum()` içinde hesaplanır, iki telefonda aynıdır. Silahlar kapalıysa yoktur.

| silah | enerji | etki | atış hakkı |
|---|---|---|---|
| Sonar | 2 | seçilen kareye en yakın sağlam geminin kare uzaklığı; halkanın içi temizdir | harcamaz |
| Radar | 3 | 3×3 tarama, temas kareleri. **Denizaltıyı görmez** | harcamaz |
| Sis | 3 | yara almamış bir gemini vurulmamış karelere taşı; partnerin tarama izleri silinir | harcamaz |
| Torpido | 4 | sütun boyunca alttan yukarı, ilk sağlam gemi karesine çarpar; geçtiği yer karavana işaretlenir | atıştır |
| Bomba | 5 | artı biçiminde 5 kare | atıştır |

## Kazanma – kaybetme
Kurucu karar verir. `tur:1` → puan = batırılan gemi sayısı. `tur:3` → iki savaş alan kazanır; kaybeden sonraki savaşta önce ateş eder. Tur bitince iki filo açılır, kaybeden saklı kalan gemileri görür. Pes etmede `view.skor()` kullanılır. Tek gemi kaybetmeden kazanan için albüme “Yenilmez Filo” anısı eklenir (kazananın telefonu yazar).

## Gizli bilgi ve mühür
Filo **hiçbir zaman** oyun sürerken gönderilmez. `Hazırım` denince `sha256(tuz | filo)` mühür olarak yazılır; atışa savunanın telefonu kendi filosuna bakarak cevap verir. Sis taşımasında yeni filonun mühürü de yazılır (yeri değil). Tur sonunda filo + tuzlar açılır, kurucu bütün mühürleri ve verilen her cevabı yeniden hesaplayıp denetler (`denetle`), sonuç ekranında “Filo mührü: Sağlam” yazar. sha-256 kendi içindedir (`crypto.subtle` güvenli bağlam ister).

## Ağ ve eşitleme (`cekirdek.js`, `kural.js → durum()`)
Durum her zaman ortak kayıttan **baştan kurulur**; her anahtarın tek yazarı vardır (`t` = tur no):

| anahtar | yazan | içerik |
|---|---|---|
| `r` | kurucu | `{t, ilk}` tur ve ilk atış |
| `p/t/R` | R | `{h}` mühür = hazır |
| `n/t/i` | sıradaki | `{k, w, c}` i. hamle (sis: `h` yeni mühür) |
| `c/t/i` | savunan | `{h:[isabet], m:[karavana], s:[[gemi, kare, yön]]}`; radar `{b}`, sonar `{d}` |
| `v/t/k/R`, `w/t/k/R` | R / savunan | salvo emri ve cevabı |
| `i/t/R/j`, `j/t/R/j` | R / savunan | salvoda bilgi silahı ve cevabı |
| `f/t/R` | R | tur sonunda açılan filo |
| `sk` | kurucu | biten turların skoru |

* **Gecikme:** mermi, cevap gelene dek tepe noktasında yavaşlar; 1,1 sn’lik uçuş ~500 ms’ye kadar gidiş-dönüşü tamamen örter. Salvo emirleri iki taraf da kilitleyince görünür.
* **Canlı nişan:** `state('n', {u, v, on})`. Partnerin nişangâhı filonun üstünde gezer; sağlam geminin üstündeyken kalp atışı + titreşim + kırmızı kenar. Ateş edene bilgi sızmaz.
* **Kopma / yeniden açılış:** filo ve tuzlar telefonda `local 'amiral'` altında (`tohum/rol` ile). Açılınca `durum()` haritaları, batıkları ve yangınları çizer; cevap bekleyen atış varsa savunan hemen cevaplar. Uygulama verisi silinmişse önceki cevaplarla çelişmeyen bir filo kurulur (`_kurtar`), denetim o tur için atlanır.
* **Sıra kimliği** (`siraKimi`): ortak kayıttaki ilgisiz değişiklikler (partnerin kilidi, yeniden bağlanma) süreyi, seçimi ve sürüklemeyi sıfırlamaz. Salvoda ben seçerken partnerin sonar/radar/sisi kamerayı çalmaz, yazı ve sesle geçer.
* Canlı nişan yalnız değişince, durağanken saniyede bir gider.
* 3’ten fazla olay birikirse canlandırma atlanır, durum doğrudan işlenir.

## El ergonomisi
Dikey ekranda tahta tam genişlik (10×10’da kare ≈ 37 px, 8×8’de ≈ 46 px); parmak basılıyken satır ve sütun ışır, nişangâh karenin adını düğmeye yazar. Bir kareye dokun → Ateş; aynı kareye ikinci dokunuş da ateşler. Bütün düğmeler alt %25’te. Beklerken “Düşman” düğmesiyle karşı denize bakıp sıradaki hedef önceden seçilebilir. Sağ üst 64×170 px boş.

## Arayüz bileşenleri (`arayuz.js`)
Sıra göstergesi + süre halkası, filo siluetleri (batan çizilir, kendi gemilerinde yara çubuğu), enerji çubuğu, beş silah, Ateş düğmesi (hedef/durum yazar), bilgi balonu, bağlamsal ipucu (oyun boyunca en çok 2 kez), film kipi (batışta raf iner, sinema şeridi, ızgara söner, geminin bir ucu kalkıp suya kayar). Sonarın söylediği sayı, dinlenen karede durur (partner sis atarsa silinir). Beklerken halka partnerin süresini gösterir.

## Sahne
`deniz.js` tek düzlem shader’ı: FFT dalga dokusu, ay, şimşek, fener huzmesi, patlama ışığı, ızgara, radar taraması ve kare işaretleri (kare durumu 10×10 veri dokusu). `gemi.js` ortak gövde shader’ı (takım neonu, yanık bölmeler). `efekt.js` alev (tek çizim), patlama, su sütunu, mermi/torpido, yağmur, şimşek. `sahne.js` kamera tahtayı verilen dikdörtgene sayısal olarak oturtur. Çizim çağrısı ≈ 25–40.

## Bot (`bot.js` + `zeka.js`)
Yalnız kamusal bilgiyi kullanır. Kalan gemilerin bütün olası yerlerinden olasılık haritası; `zor` ayrıca bilinenlerle uyumlu 40 rastgele filo örnekler, silahı doğru yerde kullanır, taranan gemisini sisle kaçırır. `orta` gürültülü, `kolay` çoğu zaman sezgiyle atar. Nişangâhı birkaç kare üstünde gezdirir, insan gibi düşünür. Otomatik oyuncu ve süre dolunca yapılan atış da aynı aklı kullanır.

## Test
`view.test.autoplay(true, {zor, hiz})` gerçek arayüz yolunu kullanır (nişan → düğme). `view.test.durum()` anlık özet.
