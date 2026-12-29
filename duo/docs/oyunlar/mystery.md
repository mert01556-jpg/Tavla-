# Gizem Odası: İki Bakış

Asimetrik kaçış odası. Biri **odadadır** (araştırmacı), öteki **masadadır** (arşivci). Kilitler odada, cevaplar masada durur; hiçbir ekran tek başına yetmez. 12 vaka tek bir hikâye anlatır: 1934'te Akçakıyı'da tanışan Selim ile Nermin, yerine ulaşmayan bir mektup ve on iki yıllık bekleyiş.

## Oynanış
* **Araştırmacı** 3B odayı kaydırarak gezer, parlayan halkaya dokunup aygıta yaklaşır, gördüğünü anlatır. Karanlık odada el feneri kullanılır.
* **Arşivci** günlük, cetvel, harita, plan, telgraf ve yırtık kâğıtları okur. Belgedeki satıra dokunmak o satırı partnerin ekranına yazar (sesli konuşma kapalıyken de oyun oynanır).
* **Fotoğraf gönder**: o anki görüntü (oda ya da yakın plan) gerçekten resim olarak masaya düşer. Arşivci fotoğrafa dokununca aynı nokta araştırmacının ekranında parlar.
* **Sor / Yaz**: hazır sorular, "gördüğümü anlat" ve serbest metin (90 harf).
* **Geri tuşu**: önce açık kart, sonra yakın plan kapanır; ikisi de yoksa oyun durur. Sembollü dolapta ve kitaplıkta son seçime yeniden dokunmak onu geri alır.
* Eşya kullanılınca çantadan kilide, kazanılınca karttan çantaya uçar.
* Roller her vakada değişir: tek sayılı vakada A, çift sayılıda B araştırmacıdır. 12. vakada 2. kilitten sonra **oyun ortasında** yer değiştirilir.

## Kazanma, kaybetme, yıldız
* Kazanma: vakadaki bütün kilitler sırayla açılır; kapı gün ışığına açılır (7. vakada fener yanar), sonra hikâyenin mektubu gelir. Kaybetme: süre biter.
* Süre = 180 sn + kilit başına 150 sn (10 dk 30 sn – 18 dk). Sayaç iki taraf da giriş kartını kapatınca başlar (en geç 45 sn). Yanlış deneme −10 sn.
* 3 yıldız: sürenin en az %35'i kalmış, en çok 1 ipucu. 2 yıldız: en az %10, en çok 4 ipucu. Gerisi 1.
* İpucu kilit başına 3 kademedir (yön → yöntem → cevaba çok yakın); her zaman istenebilir, süre almaz.
* Kodlar `seed` ile üretilir; aynı vaka her seferinde başka cevap ister.

## Bulmacalar (21 tür)
| Tür | Odadaki | Masadaki |
|---|---|---|
| sym | dokuz sembollü dolap | şiirli sıra + sembol cetveli |
| clock | durmuş saat, kurma kolu | günlük ipucu + tren tarifesi |
| safe | 40'lık kadran | zarf, fotoğraf, telgraftaki sayılar |
| books | amblemli sırtlar | ödünç kartlarının tarih sırası |
| uv | dört haneli kutu, boş mektup | mor ışıkla okunan mürekkep |
| acro / cipher | harfli kilit | mektubun baş harfleri / şifre çarkı |
| fuse | renkli kablolar | mekâna uygun odaları olan bina planı |
| slide / chess | kayan tablo / taşlar | resim / tahta şeması |
| torn | bavul kilidi | parçalarını birleştirdiği fiş |
| morse / radio | lamba, telsiz | Mors alfabesi / yayın akışı, kod defteri |
| valve | birbirini etkileyen üç vana | hava durumuna göre basınç cetveli |
| music | sekiz çubuk | nota kâğıdı (dinlenebilir) |
| gears | miller ve çarklar | mekanizma çizimi |
| scope | yön kadranlı teleskop | kıyı haritası + flama cetveli |
| beam | aynalar | taşların sırası |
| scale / tiles | terazi (kefede emanet eşya görünür, ağırlıklar hafiften ağıra dizilir) / karo pano | emanet defteri / yol krokisi |
| twin | iki anahtar: ikisi **aynı anda** (fark ≤ 0,7 sn) 1,3 sn basılı tutar | |

## Bölümler
| Bölüm | Vakalar | Mekân |
|---|---|---|
| Kilitli Kütüphane | 1 Saat Kulesinin Gizli Kodu (3 kilit), 2 Kayıp Mektup (3), 3 Yarım Madalyon (4, karanlık) | kütüphane, sahaf |
| Gece Treni | 4 Gece Treni (4), 5 Yedi Numaralı Vagon (4), 6 Durmuş Saat (4) | vagon, saat kulesi |
| Deniz Feneri | 7 Fener Bekçisi (4, karanlık), 8 Fırtına Gecesi (4, şimşek), 9 Sahaf (4) | fener, sahaf |
| Buluşma | 10 Sahafın Sırrı (5), 11 Sekizi Kırk Yedi Geçe (5, karanlık), 12 İki Bakış (6, rol değişimi, çift anahtar) | sahaf, kule, kütüphane |

## Ağ ve senkron
Vaka her telefonda `seed + level` ile aynı kurulur; ağdan yalnız durum geçer.

| `ctx.shared` anahtarı | İçerik |
|---|---|
| `s.<i>` | kilit i çözüldü |
| `w.<i>` | aygıtın durumu (kadran, vana, taş…) |
| `u.<i>`, `f.<i>` | eşya kullanıldı / bulunan kâğıt masaya yollandı |
| `h.A.<i>`, `h.B.<i>` | ipucu kademesi (büyük olan geçerli) |
| `p.A`, `p.B` | ceza saniyesi (her taraf yalnız kendininkini yazar) |
| `n.A`, `n.B` | son 24 mesaj |
| `ph.0…2`, `ph.n` | son üç fotoğraf (WebP 320×408 + kamera açısı) |
| `d.<belge>` | arşivcinin belge durumu (çark açısı, birleşen parçalar) |
| `i.*`, `o.*`, `tw.*` | giriş/çıkış kartı onayı, çift anahtarın basılma anı |

* `state('v')`: partnerin baktığı yer; yeşil düğmenin alt satırında görünür. `send('ping')`: fotoğraf işareti.
* Etkin kilit `s.*` değerlerinden hesaplanır, ayrıca saklanmaz; bu yüzden sıra bozulamaz. Sonucu ve çift anahtarı yalnız ev sahibi (A) karara bağlar.

## Kopma toleransı
* Bağlantı kopunca çekirdek oyunu duraklatır; süre işlemez. Yazılan mesaj ve aygıt durumu geri gelince karşıya ulaşır.
* Uygulaması kapanan taraf geri dönünce rolü, çözülen kilitler, kalan süre, yarım aygıt, mesajlar ve fotoğraflar yerindedir. Önce B, sonra A yeniden yüklenerek denendi; vaka kazanıldı.
* WebGL bağlamı kaybolursa (Android belleği boşaltırsa) oda yeniden kurulur.

## El ergonomisi
* Dikey ekran, tek başparmak: çanta/belgeler ve iki büyük düğme en altta. Sağ üstte çekirdek düğmeleri için yer boş bırakılır; aygıtlar o şeride girmez.
* Yakın planda boşluk, üst panelin ölçülen alt kenarından (`--hb`) hesaplanır; uzun ad ve 360×640 ekranda aygıtın üstü örtülmez.
* Uzun iki sözcüklü adların yalnız ilk sözcüğü gösterilir; 7 harften uzunsa düğmede "Soru sor / Telgraf yaz" yazar.

## Arayüz parçaları (dosyalar)
`index.js` kurallar ve akış · `case.js` hikâye ve vaka kurucu · `types.js` bulmaca üretici, çözücü, belge ve ipucu · `room.js` WebGL2 panorama (ay/lamba katmanları, fener, şimşek, toz) · `inv.js` oda ekranı · `close.js`, `widgets.js` yakın plan aygıtları · `arc.js`, `desk.js` masa ve belgeler · `hud.js` üst panel, ipucu, kartlar, konuşma · `agent.js` bot ve otomatik oyuncu · `glyphs.js`, `ic.js` semboller.

## Bot
Bot iki rolü de oynar. Arşivciyken sorulara belgeden cevap verir; araştırmacıyken gördüğünü anlatır, fotoğraf yollar ve **ancak cevabı alınca** kilidi açar (satıra dokunarak ya da yazarak). Kendiliğinden çözüm söylemez, uzun sessizlikte sayfa numarası hatırlatır.

## Görseller
Beş oda ve 95 aygıt parçası Blender'da bu oyun için işlendi. Odalar 3600/2800 piksellik iki ışık katmanıdır (ay ışığı ve lamba); pencerelerin dışı her mekâna özel gece manzarasıdır (dağ ve çamlar, deniz, kasaba, trenden göl), ay huzmesi ve lamba parıltısı katmanlara işlenmiştir. Açılan kapı, kasa ve dolap ayrı yama olarak gelir. Kütüphanede kapı yamasından sonra kasa yaması yeniden basılır ki açık kasa kapanmış görünmesin. Toplam 6,1 MB. Kaynaklar `CREDITS.json` içindedir.
