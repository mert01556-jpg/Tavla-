# Bildirimler

Biri seni oyuna çağırınca ya da sana yazınca telefonun haber verir; DUO kapalı olsa bile. Şu an hesap, sunucu ve ücret gerekmez: oyunun zaten kullandığı açık MQTT aracıları üzerinden, uçtan uca şifreli gider. İleride Firebase'e geçmek için yalnız "taşıyıcı" değişir (aşağıda).

## Kim ne yapar

| Dosya | İş |
|---|---|
| `web/js/core/bildirim.js` | Çağırma, onay, mesaj, gelen iletileri karşılama. Taşıyıcı tek sınıftır: `Tasiyici` (`gonder`, `sil`, `dinle`, `bagla`) |
| `web/js/screens/sh-bildirim.js`, `css/bildirim.css` | Çağrı kartı, gelen davet kartı, izin sayfası, pil rehberi, ayarlar bölümü |
| `android/.../Zil.java` | Telefon kapalıyken gelen iletiyi açar, ne gösterileceğine karar verir. Yolu da çizimi de bilmez |
| `android/.../Haberci.java` | Kanallar ve bildirimlerin görünüşü |
| `android/.../ZilServis.java`, `MqttHat.java` | Kapalıyken dinleyen tek bağlantı (`:zil` süreci). **Firebase gelince kalkacak olan ikisi** |
| `android/.../Muhur.java` | `core/net/crypto.js` ile aynı mühür |
| `android/.../ZilAyar.java`, `ZilAlici.java`, `ZilKopru.java` | Ayar dosyaları, açılış ve alarm olayları, `window.DuoZil` köprüsü |

Ekrandan çağırmak için: `cagir({ game, level, params })` (`sh-bildirim.js`). Oyunların kendisi bildirimle ilgilenmez. Bağlı ama ekranı kapalı partnere `runtime.play` ile giden davet kendiliğinden bildirime döner.

## Akış

1. İki telefon da açıksa bildirim yoktur; oyun daveti ve sohbet her zamanki hattan gider.
2. Partner yoksa davet onun zil konusuna saklı (retained) bırakılır. Karşıdaki telefon alınca saklananı siler ve "aldım" der. Çağıran bunu görünce "Elif'e bildirim gitti" yazar. 9 saniyede yanıt gelmezse "telefonu şu an ulaşılamıyor" yazar; davet 15 dakika bekler ve telefon ağa gelince düşer, kart kendini düzeltir.
3. Bildirime dokunan doğru defterde açılır, "geliyorum" haberi gider, bağlantı kurulunca oyun iki telefonda birden başlar.
4. Geri alma, "Şimdi değil", süre dolması ve bağlantı kurulması bildirimi ve saklananı kaldırır. Geç kalan davet "kaçan çağrı" olur.
5. Uygulama öndeyken servis bağlantısını kapatır, iletileri sayfa karşılar. Aynı haber iki kez çıkmaz (son 80 kimlik hatırlanır).
6. Açık olmayan bir defterdeki kişiden gelen davet, uygulama öndeyken de gerçek davet kartıdır (“Şimdi değil” / “Kabul et”): kabul edince o deftere geçilir ve oyun açılır. Oyun ortasında kart açılmaz, küçük bir haber düşer, kart oyundan sonra gelir. Çağırana yalnız “bildirim gitti” denir; başka biriyle olduğun söylenmez.

## Biçim

Konu `duokk/<oda>/n<gönderen yan>/<yuva>`. Oda, eşleşme sırrından türeyen 24 onaltılık hanedir. Yuva: `d` davet (saklı), `m` mesaj (saklı), `o` anlık. Gövde `~` + AES-256-GCM(`N` + JSON). Boş gövde saklananı siler.

| t | alanlar |
|---|---|
| `davet` | `id, at, exp, dev, game, level` |
| `mesaj` | `id, at, dev, n, l:[{x, at}], ops` (`ops`: sohbet kayıtları; uygulama açılınca yalnız `chat/` anahtarları ve yalnız bilinen telefondan işlenir) |
| `aldi` | `id, nasil`: `gosterildi`, `ekranda`, `kapali`. Başka bir kişinin defteri açıkken `ekranda` değil `gosterildi` denir: karşı taraf başka biriyle olduğunu öğrenmez |
| `iptal`, `sonra`, `geliyor`, `yokla` | `id, at` |

Aracı ne yazıldığını göremez; yalnız rastgele bir konuya ne zaman, kaç baytlık veri geldiğini görür.

## Pil

Boşta tek iş, alarmla 9 dakikada bir 8 baytlık yoklamadır. Bağ sağlam kaldıkça aralık 20 dakikaya uzar, ağ sessiz bağları koparıyorsa 4 dakikaya kadar iner. Ağ yokken hiç denenmez. Aracı yanıt vermezse bekleme 3 saniyeden 15 dakikaya uzar ve sıradaki aracıya geçilir. Servis türü `specialUse`: `dataSync` günde 6 saatle sınırlı ve Android 15'te telefon açılışında başlatılamaz.

Telefon servisi öldürürse sistem onu kendisi geri kurar. Kurmazsa (bazı markalar) Android 12'den beri alarmdan ön plan servisi başlatılamaz: o zaman alarm 9-15 dakikada bir servise 25 saniyeliğine bağlanır (`ZilServis.kisa`), saklı davetler alınır ve kapanır; uygulama açılınca ya da telefon yeniden başlayınca sürekli dinlemeye döner. Uygulamadan çıkılırken (çoğu zaman ekran kapanırken) servis bağlanana dek işlemciyi kısa süre uyanık tutar.

"Ayarlar > Uygulamalar > Durmaya zorla" yapılırsa hiçbir yöntem (Firebase de) uygulama yeniden açılana dek haber getiremez. Xiaomi, Samsung, Huawei, Oppo ve vivo için Ayarlar > Bildirimler > "Haber gelmiyorsa" yol gösterir.

## Sınama

`JSON_JAR=<org.json jar> NODE_MODULES=<aedes, ws> node tools/test-bildirim.mjs [resim klasörü]` gerçek sayfayı, JVM'de çalışan gerçek Java kodunu ve yerel bir aracıyı birlikte dener (JDK 17).

Android 14 öykünücüsünde (yerel aracıyla) görüldü: bildirimin görünüşü ve düğmeleri, derin uykuda (Doze) davet, bağlantı kopunca ve süreç öldürülünce kendini toplama, uygulama öne gelince susma, arkaya gidince yeniden bağlanma, bildirime dokununca uygulamanın açılması. 2.1.0'da WebView 113 ile uçtan uca da görüldü: 2.0.1 üstüne güncelleme (kayıt yerinde, zil kendiliğinden başlar), izin penceresi, uygulama kapalıyken davet ve dokununca davete varma, ekran kapanınca bağlanma, telefon yeniden başlayınca uygulama açılmadan bağlanıp davet alma.

Yalnız gerçek telefonda görülebilecekler: gece boyu gecikme (Doze), üretici pil kısıtlamaları, saatlik pil payı, operatör ağının sessiz bağı ne kadar tuttuğu, açık aracıların o günkü durumu. Kontrol listesi: (1) iki telefonda "Bildirimi dene" yeşil, (2) uygulama son kullanılanlardan atılmışken davet, (3) ekran kapalı 1 saat sonra davet, (4) telefon yeniden başlatılıp uygulama açılmadan davet, (5) Wi-Fi'dan mobil veriye geçince davet.

## Google Play'den önce: Firebase

Açık aracılar teslim sözü vermez ve Google, `specialUse` servisini bir oyunda reddedebilir. Mağaza sürümünden önce geçilmesi önerilir. Hesaplar ücretsizdir. Adımları uygularken resmî belgelerden sürüm ve alan adlarını doğrula; 2026'da değişti.

1. **Firebase:** console.firebase.google.com'da proje aç (Spark, ücretsiz). Android uygulaması ekle: `com.duo.kalptenkalbe`. `google-services.json` dosyasını `android/app/` içine koy.
2. **Gönderen (Cloudflare Workers, ücretsiz):** Telefon Firebase'e doğrudan gönderemez; servis anahtarı APK'dan çıkarılabilir. Firebase > Proje ayarları > Servis hesapları'ndan anahtar üret ve **yalnız** Worker sırrı olarak sakla (`wrangler secret put FIREBASE_SERVICE_ACCOUNT`). Bu anahtar depoya, APK'ya ya da sohbete konmaz. Worker `{fid, govde, at}` alır, eski `at` değerini ve sık isteği reddeder, HTTP v1 `messages:send` ile **veri iletisi** olarak, yüksek öncelikle yollar. `govde` bizim mühürlü metnimizdir; Worker ve Google içeriği göremez. Sınır 4096 bayt: `mesaj` için `ops` gönderme.
3. **Android:** `android.useAndroidX=true`, `google-services` eklentisi, `firebase-messaging`. `FirebaseMessagingService` türeten küçük bir sınıf yaz; gelen `govde` için `zil.duy(konu, govde)` çağır, `Zil.Cikis.yayinla` yanıtı Worker'a yollasın. `ZilServis`, `MqttHat`, onların manifest satırları ve `FOREGROUND_SERVICE*`, `WAKE_LOCK`, `RECEIVE_BOOT_COMPLETED` izinleri kalkar. `Zil`, `Haberci`, `Muhur`, `ZilAyar`, `ZilKopru` kalır.
4. **Adres:** Her telefon kendi Firebase kurulum kimliğini (FID) bağlanınca partnerine yollar (`session.send`), partner deftere yazar.
5. **JS:** `bildirim.js` içindeki `Tasiyici` yerine aynı işlevleri taşıyan, `gonder` içinde Worker'a `fetch` yapan sınıf. Ekranlar ve `bildirim` nesnesi değişmez. Google servisleri olmayan telefonlar (yeni Huawei) için MQTT taşıyıcısı yedek kalabilir.
6. **Play Console:** hedef API 36, ön plan servisi beyanı, veri güvenliği ve öteki formlar: [MAGAZA.md](MAGAZA.md).
