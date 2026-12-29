# Çiz Bakalım (`draw`)

Biri çizer, öteki çizgiyi canlı izleyip kelimeyi bulur. Sıra her resimde değişir. En çok puanı toplayan kazanır; oyunun sonunda sergi kurulur, en komik çizim seçilir ve albüme gider.

## Kurallar

1. **Kelime seç (20 sn).** Çizen kolay, orta ve zor üç kelimeden birini alır (60 / 90 / 130 puana kadar), kâğıdını seçer. Maçta bir kez "Başka kelime" diyebilir. Seçmezse ortadaki kelime gelir.
2. **Çiz ve bil (60 / 80 / 110 sn).** Tahminci harf taşlarını dizer ya da oyun içi Türkçe klavyeden serbest yazar. Zamanla kutularda ipucu harfleri açılır (çizenin kelime şeridinde de aynı harfler parlar); süre ilerledikçe kelimenin puanı düşer.
3. **Sıcak soğuk.** Her yanlış tahmin ısısıyla görünür: *soğuk, ılık, sıcak, kıl payı*. Anlamca yakın kelime sıcak, bir harf eksik ya da fazla kelime kıl payı sayılır. Çizen de alev ve kar düğmeleriyle yön verebilir. Tahminci resme dokunarak “burası ne?” diye sorar; soru işareti iki telefonda da aynı noktada çıkar (Baş Aşağı tuzağında da doğru yere düşer).
4. **Yazı yasak.** Kâğıda yan yana harf dizilirse hakem lambası önce sarı, sonra kırmızı yanar. Ceza puanı yoktur; ayıbı yeter.
5. **Tuzak.** Her oyuncu 2 jetonla başlar, bildiği her resim bir jeton getirir (en çok 3 birikir). Bir resimde en fazla bir tuzak atılır.
   - Ressama: Ters El, Tek Çizgi, Gözün Kapalı, 15 Saniye, Deprem, Dev Fırça.
   - Tahminciye: Baş Aşağı, Harf Fırtınası, Koca Leke.
6. **Damga.** Tur sonunda tahminci esere damga basar: Şaheser, İdare Eder, Buzdolabına, Bu Ne?
7. **Altın tur.** Son iki resimde puanlar iki kat (tek turluk maçta yoktur).
8. **Sergi.** Bütün resimler hızlandırılmış olarak baştan çizilir, ikiniz de en komiğini seçersiniz. Partnerinin resmini seçen de, o resmin ressamı da 30 puan alır; bu yüzden dürüst oy vermek kimseye kaybettirmez. İkiniz aynı resmi seçerseniz ressamı 30 puan daha alır. Kendine oy vermek puan getirmez.

### Puan

Hesap tek yerdedir: `kural.js` → `hesapla`, `toplam`, `odulle`.

| Durum | Tahminci | Çizen |
|---|---|---|
| Bildi | kelimenin puanı, süreyle azalır | tahmincinin yaklaşık %60’ı |
| Şimşek hızı (sürenin ilk beşte biri) | +10 | |
| Üst üste bilme | +10, +20, +30 | |
| Kendi attığı tuzağa rağmen bildi | 1,5 kat | 1,5 kat |
| Çizenin tuzağına rağmen bildi | +20 | |
| En çok 5 çizgiyle anlatıldı ve bilindi (Cimri fırça; kova ve silgi sayılmaz) | | +15 |
| Bilemedi | kelime puanının %35’i (ressamdan telafi) | |
| Bilemedi, kendi tuzağı vardı | | +25 |
| Kâğıt boş kaldı | kelime puanının %50’si | |
| Pes etti | +10 | |

Telafi iki işe yarar: zor kelime seçmek ressam için gerçek bir risk olur, bilerek kötü çizmek de fark açmaz.

Kazanan toplam puana göre belirlenir; eşitlik beraberliktir.

## Kalıcı kayıt (rövanş nedeni)

- **Resim defteri** (`g/draw/defter`, `defter.js`): birlikte bilinen her ayrı kelime bir sayfadır; sayı arttıkça çift rütbe atlar (Karalamacı → Efsane, 8 basamak). Rütbe atlayınca iki telefonda duyurulur.
- **Hız rekoru** (`g/draw/hizli`): yalnız iki telefonlu maçta. 20 saniyenin altında kırılınca “YENİ REKOR!”.
- İkisi de kurulum ekranında kartla görünür (`levels.js` → `extra`). Yazan yalnız kurucudur.

## Ağ ve senkron modeli

Ortak saat `ctx.time()`. Kurucu (tek telefonda insan tarafı) yalnız adımı ve sonuçları yazar; herkes kendi kararını yazar.

| Anahtar | Yazan | İçerik |
|---|---|---|
| `f` | kurucu | `{n, p, at, w, y, s}`; `p`: `sec` `ciz` `son` `galeri` `odul` |
| `s/<n>` | kurucu | turun sonucu ve puan dökümü |
| `odul` | kurucu | en komik çizim(ler) |
| `gordu` | kurucu | son kelimeler; seçenekler iki telefonda aynı üretilir |
| `<rol>.sec/<n>`, `<rol>.yeni`, `kg/<n>` | çizen | kelime, yenileme hakkı, kâğıt |
| `c/<n>/<i>` | çizen | biten işlem: çizgi, kova, geri al, temizle |
| `r/<n>` | çizen | tur bitince sadeleştirilmiş resim; `c/<n>/*` boşaltılır |
| `<rol>.t/<n>`, `<rol>.pes/<n>`, `<rol>.dam/<n>` | tahminci | tahminler, pes, damga |
| `<rol>.kap/<n>` | tahminci | “masam kapandı”: süre bitti, bekleyen tahminim yok |
| `<rol>.lk/<n>` | tahminci | leke silindi (yeniden açılışta geri gelmez) |
| `<rol>.sab/<n>`, `<rol>.hz`, `<rol>.oy` | herkes | tuzak, hazır, oy |

Mesajlar: `sor` (tahmincinin dokunduğu nokta), `c` (canlı noktalar, `[n, sıra, bilgi|0, paket]`), `isi` (alev/kar), `lamba` (yazı uyarısı). Durum: `yaz` (tahmincinin o an dizdiği harfler).

**Çizgi akışı.** Noktalar yaklaşık 42 ms'de bir toplu gider (gecikme 160 ms üstündeyse 95 ms). Her nokta 5 karakterdir. Alan taraf noktaları bir kuyruktan sabit hızla oynatır; paketler düzensiz gelse de çizgi kesintisiz akar. Çizgi bitince tam hâli paylaşılan kayda yazılır; canlı akışta kaybolan nokta buradan tamamlanır.

**Aynı pikseller.** Çizenin noktaları da ağdaki yuvarlamayla çizilir; iki kâğıt piksel piksel aynıdır, kova iki telefonda aynı yeri doldurur.

**Boyut.** Rejoin mesajı bütün kaydı taşır. Bu yüzden biten resim RDP ile sadeleştirilip tek anahtara iner.

## Kopma toleransı

- Ekran her an `f` + kayıtlardan kurulur. Uygulamayı yeniden açan telefon çizimi, tahminleri, ipuçlarını, tuzağı ve kalan süreyi aynı yerden bulur.
- Yarım kalan çizgi, parmak kalkmadan koptuysa kaybolur; biten çizgiler kalır.
- Bağlantı kopunca ortak saat durur, süre yanmaz.
- Tahminin zamanı tahmincinin telefonunda damgalanır; kurucu turu kapatmadan önce tahmincinin `kap` kaydını bekler (en çok 6 sn). Son saniyede yazılan doğru cevap yavaş hatta da sayılır; 1,8 sn tek yön gecikmeyle denendi.

## El ergonomisi

- Alet kutusu, palet, harf taşları ve klavye ekranın altındadır; hepsi başparmak menzilinde.
- Sistem klavyesi açılmaz; ekran zıplamaz.
- Sağ üst 64×170 px boş kalır. 735 px'ten kısa ekranlarda (`.kisa`) kâğıt sola yaslanır, kelime şeridi tahmin satırına iner.
- "Temizle" ve "Pes" iki dokunuş ister.

## Arayüz parçaları

| Dosya | İş |
|---|---|
| `index.js` | akış, hakemlik, sonuç, tuzak eli, ipuçları |
| `kagit.js` | parmakla çizim, partnerin çizgisi, tuzak etkileri, leke ovalama |
| `tuval.js` | çizim motoru: altı alet, kova, geri al, kâğıtlar, zaman atlaması |
| `alet.js` · `tahta.js` · `sergi.js` | alet kutusu ve palet · harf taşları ve klavye · sergi, ödül, albüm kartı |
| `kelime.js` | seçenekler, harf taşları, ipuçları, ısı ölçümü |
| `harf.js` | yazı dedektifi |
| `eskiz.js` | botun 162 elle çizilmiş eskizi |
| `beyin.js` | bot ve otomatik oyun |
| `defter.js` | resim defteri, rütbe, hız rekoru |
| `kural.js` · `sozler.js` · `ses.js` · `gorsel.js` | puan ve tuzak · atışma sözleri · çizim sesleri · simgeler |

Görseller `assets/games/draw/`: Blender ile üretilmiş arka plan, altı alet (boya maskeleriyle) ve rozet. Dışarıdan alınmış dosya yoktur.

## Bot

Çizerken eskizlerden birini insan hızında ve hafif titrek çizer. Tahmin ederken resmi gerçekten tanımaz: sürenin ve çizgi sayısının ilerlemesine göre önce komik ve uzak, sonra yakın kelimeler söyler, zorluğa göre er ya da geç bilir. Üç zorluk hızını, isabetini ve tuzak kullanımını değiştirir. İnsanın alev işareti botu ısıtır, kar işareti aklındakinden vazgeçirir; bot da çizerken yanlış tahmine alev ya da kar yollar, “burası ne?” sorusuna laf yetiştirir.

## Test

`view.test.autoplay(true, 'kolay'|'orta'|'zor')` iki telefonda maçı sonuna kadar oynar. Telefonlu maçta seçilen kelimenin eskizi yoksa başka bir eskiz çizer. `view.test.durum` adımı, kelimeyi ve skoru verir.
