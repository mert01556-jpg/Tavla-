# Google Play'e çıkarken

Bu sayfadaki hiçbir şey şimdi yapılmadı. Uygulama bugün APK olarak elden kuruluyor (`targetSdk 35`); mağazaya geçilecek gün sırayla bunlar gerekir. Kurallar sık değişir: her adımda Play Console'da yazan son hâline bak.

## 1. Hesap ve paket

- Geliştirici hesabı: bir kez 25 dolar, kimlik doğrulaması. Yeni kişisel hesapta yayından önce **en az 12 kişiyle, aralıksız 14 gün kapalı deneme** istenir.
- Mağaza APK değil **AAB** ister: `gradle bundleRelease`. Mağaza anahtarı Play App Signing'de durur. Elden kurulan sürümle aynı imza kullanılmazsa eski kurulum güncellenemez, kaldırıp kurmak gerekir ve kayıt silinir. Bu yüzden Play App Signing'e **bugünkü anahtarı yükle** (“mevcut anahtarı kullan”) ya da kullanıcılara önce Ayarlar > Yedekle ve geri yükle ile yedek aldır.
- `versionCode` her yüklemede artar (2.0.1 = 3, 2.1.0 deneme = 4, 2.1.0 = 5).

## 2. targetSdk 36

31 Ağustos 2026'dan beri yeni uygulama ve güncellemeler API 36 hedeflemek zorunda. `app/build.gradle` içinde `targetSdk 36` yapınca değişenler ve bizdeki durumu:

| Değişiklik | Bizde |
|---|---|
| Geri hareketi artık yalnız `OnBackInvokedCallback` ile gelir, `onBackPressed` çağrılmaz | `MainActivity` Android 13+ için zaten kaydediyor; açılış, oyun, panel ve menüde geri tuşunu bir kez dene |
| Kenardan kenara çizim kapatılamaz | Zaten tam ekranız |
| 600 dp ve üstü ekranlarda yön kilidi yok sayılır | `appCategory="game"` olduğu için oyunlar bu kuralın dışında; yine de bir tablette bak |
| Arka plandan başlatma, iş ve alarm sınırları | Servisin başlama yollarını yeniden dene: güncelleme, telefon açılışı, “son kullanılanlar”dan atma |
| 16 KB bellek sayfası | Pakette kendi yerel kitaplığımız yok, iş çıkmaz |

Bir sonraki hedef (API 37) yerel ağa erişim için ayrı izin ister. Aynı Wi-Fi'daki iki telefon doğrudan bağlanırken bu izne düşebilir; yedek yol (aracı) çalışmaya devam eder.

## 3. Ön plan servisi bildirimi (`specialUse`)

Play Console > Uygulama içeriği > Ön plan hizmeti izinleri. İstenen: neden gerekli olduğu, ertelenirse ya da durursa kullanıcının ne kaybedeceği ve özelliği gösteren kısa bir video (davet et, kapalı telefonda bildirim çıksın, dokununca oyun açılsın, Ayarlar'dan kapat).

Hazır metin (manifestteki `PROPERTY_SPECIAL_USE_FGS_SUBTYPE` ile aynı anlamda olmalı):

> Two paired players invite each other to live two-phone games. While the app is closed, the service keeps one idle, end-to-end encrypted connection so that an invitation from the paired person appears immediately. If it were deferred, the invitation would arrive after the other player has already left. The user starts it by pairing and allowing notifications, sees its notification, and can turn it off in Settings > Notifications.

**Reddedilme olasılığı yüksek:** Google, aynı işi Firebase ile yapabilen uygulamada bu türü genellikle kabul etmez. Önerilen yol önce [Firebase'e geçmek](BILDIRIM.md#google-playden-önce-firebase); o zaman servis, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_SPECIAL_USE`, `WAKE_LOCK` ve `RECEIVE_BOOT_COMPLETED` izinleri kalkar, bu bölüm de gerekmez. Pil kısıtlamasından muafiyet isteyen izin (`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`) hiçbir durumda eklenmemeli.

## 4. Veri güvenliği formu

Gizlilik politikası adresi zorunludur (herkese açık bir web sayfası). Formda söylenecekler, kodun bugün yaptığına göre:

| Veri | Durum |
|---|---|
| Ad, avatar, fotoğraf, sohbet, sesli not, oyun kaydı | Telefonda durur, yalnız eşleşilen kişiye uçtan uca şifreli gider. Bizim sunucumuz yok; Google uçtan uca şifreli aktarımı “toplama” saymaz |
| Canlı ses (mikrofon) | İki telefon arasında şifreli akar, kaydedilmez. Sesli notu kullanıcı kendisi kaydeder |
| Kamera | Yalnız eşleşme karekodunu okurken açılır, görüntü kaydedilmez |
| IP adresi, bağlanma zamanı | Buluşma için kullanılan açık hizmetler (MQTT aracıları, PeerJS, STUN) bunları görür; politikada adlarıyla yazılmalı |
| Reklam, izleme, analiz | Yok |
| Silme | Ayarlar'dan kişi ya da bütün kayıt silinir; uygulama kaldırılınca telefonda bir şey kalmaz |

Android'in otomatik yedeği açık (`allowBackup`): kayıt kullanıcının kendi Google hesabına şifreli gidebilir, eşleşme sırrı da bunun içindedir. İstenmezse `dataExtractionRules` ile kapatılır; o zaman yeni telefona geçişte yalnız uygulamanın kendi yedeği (Ayarlar > Yedekle ve geri yükle) kalır.

## 5. Öteki formlar ve mağaza kuralları

- **İçerik derecelendirmesi:** “kullanıcılar birbiriyle iletişim kurar” sorusuna evet (sohbet ve ses). Kalpler oyun içi puandır, parayla satılmaz; tavla, okey, pişti ve bilardoda para ya da ödül yoktur, “simüle kumar” sorusu buna göre yanıtlanır.
- **Hedef kitle:** çocuklara yönelik işaretleme; en küçük yaş grubu seçilirse ek kurallar gelir.
- **İzin gerekçeleri:** `RECORD_AUDIO`, `CAMERA`, `POST_NOTIFICATIONS`. Üçü de kullanılacağı anda soruluyor, reddedilince uygulama çalışmaya devam ediyor.
- **APK gönderme düğmesi:** “DUO'yu partnerine gönder” mağaza sürümünde mağaza bağlantısını paylaşmalı. Play, uygulamanın kendini mağaza dışından dağıtıp güncellemesini kabul etmez (`shareApk`, `web/js/core/native.js` → `canShareApk`, `core/surum.js`).
- **Jenerik:** açık lisanslı eserlerin adları mağaza sürümünde de Ayarlar > Jenerik'te durmalı.
- Mağaza görselleri: 512×512 simge, 1024×500 kapak, en az iki telefon ekran görüntüsü.

## 6. Elden dağıtım sürecekse

Google, mağaza dışı APK'lar için de geliştirici kimliği doğrulamasını 2027'de ülke ülke genişletiyor. Türkiye'nin tarihi belli olunca küçük dağıtımlar için ücretsiz “sınırlı dağıtım” hesabı açmak yeterli olabilir.
