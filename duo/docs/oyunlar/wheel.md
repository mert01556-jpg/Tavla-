# Çarkıfelek (`wheel`)

İki kişilik yarışma programı. Çarkı parmağınla savur, harf söyle, puanı kasana topla, sözü çöz. Beklerken de oyundasın: çarkın nereye duracağını tahmin edersin ve sözü bilirsen zile basıp partnerinin kasasına ortak olursun.

## Kurallar
* **Maç:** 2, 3 ya da 5 tur + **hız finali**. Her turda yeni bir söz ve kategori. İlk çevireni kura belirler, sonraki turlara puanı geride olan başlar (eşitse sıra değişir). 3 ve 5 turluk maçta son turun bütün puanları iki kat. (Motor `tur:1`’i test için kabul eder.)
* **Tur sürprizi:** 2. turdan başlayarak (oyunu tanıyan çiftte ilk turdan) her tura bir sürpriz düşer; bir maçta aynısı iki kez gelmez, çift puanlı son turda yoktur.

| Sürpriz | Etkisi |
|---|---|
| Altın harf | Yıldızlı karedeki sessiz harfi açana +1.000 |
| Sesli indirimi | Sesli harf 100 puan |
| Çifte zil | O tur herkes iki kez zile basabilir |
| Büyük soygun | Çal dilimi kasanın tamamını alır |
| Dört hak | Bir sırada dört çevirme |
| Dolu kasa | İki kasa da 500 puanla açılır |

* **Sıra:** Bir sırada en çok **3 çevirme** hakkı var. Doğru harf sırayı sürdürür, yanlış harf karşıya geçirir. Hak bitince: en çok bir sesli al, sözü çöz ya da sırayı devret (kasa sende kalır).
* **Kasa ve hane:** Turda kazanılan puan kasada durur. Sözü çözen kasasını + çözme bonusunu (500 + kapalı harf başına 100) hanesine yazar; ötekinin kasası silinir.
* **Sesli harf:** 250 puana alınır. Yoksa sıra geçer.

| Dilim (14 eşit) | Etkisi |
|---|---|
| 200 · 250 · 300 · 400 · 500 · 600 · 800 | Panodaki her harf başına |
| 3.000 (dilimin orta yarısı; iki kenarı iflas) | Harf tutarsa tek seferde |
| İflas | Kasa sıfır, sıra geçer |
| Pas | Sıra geçer |
| Çift | Harf tutarsa kasa katlanır (en az +500, en çok +4.000) |
| Çal | Harf tutarsa partnerin kasasının yarısı (boşsa stüdyodan 300) |
| Hediye | Rastgele kapalı bir harf bedava açılır |
| Joker | Saklanır (en çok 2; dolu cebe +500). İflas, pas ya da yanlış harfte sorulur: kullan ya da sakla |

* **Zil (“Ben biliyorum!”):** Sırası olmayan oyuncu, çark dururken her an basabilir; tur başına bir hak (Çifte zil turunda iki). Sıra yeni geçtiyse zil ve tahminler ilk 1 sn ölü durur: süresi dolarken “Sakla” ya da “Devret”e uzanan parmak zile çarpmaz. Doğruysa kendi kasası + partnerin kasasının yarısı + bonus. Yanlışsa 500 puan (kasadan, yetmezse haneden) partnerin kasasına geçer ve oyun kaldığı yerden sürer.
* **Tahmin:** Bekleyen oyuncu her çevirmede iki tahmin yapar. Çark için (dönmeden ya da döndükten sonra 1,3 sn içinde): Düşük +150, Yüksek +200, Sürpriz +150, Batar +300. Partner harf seçerken: Tutar +50, Iskalar +200. Tutarsa puan doğrudan **haneye** yazılır, silinmez. Üst üste tutan tahmin ×2, sonra ×3 olur; bozulunca başa döner.
* **Söz yazma:** Eksik harfler sırayla klavyeden yazılır; süre kapalı harf sayısına göre (9–45 sn). Son harf girilince yarım saniye sonra kendiliğinden gönderilir (bu arada silinebilir). “Bilemedim” süreyi beklemeden bırakır.
* **Hız finali:** Harfler 1,7 sn arayla kendi açılır, değer düştükçe düşer. İkisi de zile koşar. Yanlış yazan 4 harf bekler. Değerler: 2 turlukta 2.000 / 3.500, diğerlerinde 2.000 / 3.000 / 4.500. **Son sözün değeri** en az puan farkının 1,6 katıdır (en çok 20.000): geride olan yeterince erken basarsa maçı çevirebilir. Benzetimde final öncesi önde olan maçların yaklaşık %70’ini kazanır. Berabere kalınırsa en çok iki altın söz (1.000).
* **Tıkanma:** Art arda 4 sıra harf açılmadan geçerse Mikro bir harf ikram eder; iki farklı harften azı kaldıysa söz kapanır, herkes kasasının yarısını alır.
* **Kazanma:** Hanesi yüksek olan. `points` = hane, `rounds` = tur tur kazanç (son sıra hız finali).

## Dosyalar
| | |
|---|---|
| `motor.js` | Saf kurallar: `donus()`, `uygun()`, `uygula()`, `kendiliginden()`. Ekran bilmez, Node’da da çalışır |
| `oyun.js` | Durum, hamle yazma, hakemlik (`createHakem`), söz seçimi ve görülen sözler |
| `index.js` | Ekran, akış, efektler, test kancası |
| `tahta.js` `cark.js` `klavye.js` `sunucu.js` | Pano, çark + fiske, Türkçe Q klavye, sunucu Mikro |
| `sozler.js` | Atışma (20 an), tepki yelpazesi, Mikro’nun replikleri |
| `beyin.js` `bot.js` | Oyuncu aklı (bot ve `autoplay` ortak), bot partner |

## Ağ ve senkron modeli
* Tek doğru, kurucunun yazdığı olay dizisidir: `e/<n>` (1’den başlar, silinmez, değişmez). İki telefon ve bot aynı `uygula()` işlevinden geçirir; durum hiçbir zaman ayrıca yollanmaz.
* Oyuncu yalnız kendi anahtarlarını yazar: `<rol>.h` = son hamlesi `{i, t, hn, at, …}`, `<rol>.k` = son tahmini (ayrı durur ki hemen ardından gelen zil onu ezmesin), `<rol>.g` = tur sonu “devam” (`hn`). `hn` karar numarasıdır; bayat hamle böyle elenir. Tahmin `hn`’yi artırmaz, o yüzden çeviren oyuncunun hamlesini bozmaz.
* **Çark:** Fiskenin hızı ve bırakıldığı açı + `seed` + `hn` → `donus()` iki telefonda aynı dönüşü verir. Hız gösteriyi, tohum sonucu belirler; nişan alınamaz. Çeviren, onayı beklemeden kendi ekranında başlatır; öbür telefon ortak saatten aynı açıya 0,3 sn’de yumuşakça yetişir.
* **Zil:** Sıralama basılan ana (`at`) göredir, paketin geliş sırasına göre değil. Hakem, öbür telefonun ölçülen gecikmesi kadar (0,25–0,7 sn) bekler; bu sırada sonraki hamleler de bekler. Kurucunun kendi hamlesi işlendikten sonra partnerin daha önce basılmış zili gelirse (1,2 sn içinde) hakem olayı `geri:1` ile yazar: `S.once` anlık görüntüsüne dönülür, dönen çark durur, açılmaya başlayan kareler kapanır, çevirme hakkı geri verilir. Böylece kurucu olmak zilde üstünlük sağlamaz.
* Canlı izleme `ctx.state('el')`: çark sürükleme açısı `a`, yazılan harfler `y`, parmağın üstünde durduğu harf `k`.
* Görülen sözler çiftin kaydında (`progress` → `gor`, son 420).

## Kopma ve yeniden açma
Duraklatma ve kopmada ortak saat durur, süre yanmaz. Yeniden açılan telefon olayları baştan sessizce uygular ve dönüşün ortasına, yazma ekranına ya da tur sonuna kaldığı yerden girer (yazılmakta olan harfler telefonda saklanır, kaldığı yerden sürer). Süre dolarsa hakem makul hamleyi yapar: çevirir, sık geçen bir harf seçer, iflasta 500 ve üstü kasa için jokeri kullanır.

## El ergonomisi
Üstte yalnız bakılacak şeyler (haneler, Mikro, pano), altta dokunulacaklar. Çark başparmak alanında; savurma ya da ortadaki kalbe dokunma. Klavye her zaman aynı düzende, harf seçerken parmak kaydırılıp düzeltilebilir. Sağ üstteki kabuk alanı boştur. Ölçüler `index.js → yerlesim()` içinde hesaplanır (360×640 – 430×932).

## İpuçları
Her biri telefonda bir kez, gerektiği anda: savurma, harf değeri, çark tahmini, harf tahmini, seri, zil, sesli harf, sözü çözme. Çarkı iki kez nazlı bırakan için ikinci deneme kendiliğinden hızlanır.

## Bot
Cevaba bakmaz. Görünen harflere uyan sözleri tarar ve bir kısmını “duymuş” sayar (kolay %50, orta %74, zor %93). Çözmek ve zile basmak için panonun ne kadarının açık olması gerektiği, düşünme ve yazma hızı ve yanlış harf seçme payı zorluğa bağlıdır. İnsan gibi yanılır da: bazen emin olmadan basar, birkaç harfi karıştırır (`yanil`). Son sözde puan farkına göre risk alır. Çarkı parmağıyla çekip bırakır, tahmin yapar, laf atar.

## Varlıklar
Çark, çember, ibre, göbek, sahne, ziller ve Mikro Blender’da bu oyun için üretildi. Müzik CC BY 4.0, seyirci sesleri CC0: `assets/games/wheel/CREDITS.json`.
Çarkın dilim sırası `motor.js → CARK` ile `cark.webp` arasında ortaktır; biri değişirse öbürü de değişmeli.
