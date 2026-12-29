# Ortak Dalga (wave) — teknik ve tasarım notu

İki oyuncu, tek dalga. A soldaki camgöbeği yarıyı, B sağdaki pembe yarıyı yönetir. İki yarı aynı yükseklikte buluşunca dalga altına döner, iki kuş tek bir ışık kuşu olur ve mağarada yol alır. Yolun kendisi bir ezgidir: nota yıldızlarının yüksekliği gerçek notalardır, toplandıkça ezgi çalar.

## Dosyalar
| Dosya | Görev |
|---|---|
| `index.js` | ağ, akış, sesler, görev metinleri, bitiş, bot, test kancaları |
| `script.js` | 17 kamu malı ezgi, 5 mağara paleti, 40 bölüm betiği, `build(level)`, rüzgâr/karanlık bölgeleri, gam |
| `sim.js` | kurallar; saf hesap, Node'da da çalışır |
| `auto.js` | otomatik oyuncu (test + tek kişilik partner); yalnız kendi rolünün gördüğünü kullanır |
| `scene.js`, `gl.js` | WebGL2 çizim: 5 katman, dalga şeritleri, sprite yığını, karanlık |
| `hud.js`, `style.css` | üst bilgi, görev paneli, kaydırıcılar, tayf, ses ayarı |
| `pitch.js` | YIN perde algılama, oktav düzeltme, kişiye göre aralık |
| `tones.js` | iki dalganın sürekli sesi, çan ve akorlar |

Görseller Blender ile üretildi. Kaya ve kristallerde kırmızı kanal soldan, yeşil sağdan, mavi önden gelen ışıktır; gölgelendirici bunları mağara paletiyle boyar. Böylece tek görsel seti beş mağaraya ve canlı ışığa yeter.

## Ağ ve eşitleme
| Kanal | Yazan | İçerik |
|---|---|---|
| `state 'i'` | iki taraf, her kare | `{p, a, t, m, h}`: perde, güç, oyun saati, mikrofon, yön ipucu |
| `state 'w'` | kurucu, her kare | mesafe, hız, ışık, durak durumu, saat |
| `send 'ev'` | kurucu | yalnız efekt (nota, çarpma, kapı…); kalıcı bilgi taşımaz |
| `shared 'S'` | yalnız kurucu | bütün oyun durumu; her olayda ve 0,8 sn'de bir |
| `shared 'A.hold'`, `'B.hold'` | sahibi | ses ayarı açıkken oyunu bekletir |

* Bölüm iki telefonda bölüm numarasından aynı biçimde kurulur.
* Kurucu, partnerin örneğini kendi geçmişindeki **aynı ana** denk gelen değerle karşılaştırır; gecikme uyumu bozmaz.
* B mesafeyi hız × geçen süre ile öngörür, yumuşak düzeltir. Kendi kaydırıcısı anında tepki verir.
* Partnerin verisi 1,6 sn'den eskiyse kurallar durur, ışık azalmaz.

**Kopma ve yeniden açma:** `start()` `S`'den devam eder. A açılırsa en çok 0,8 sn'lik ilerleme tekrarlanır. Oyun bittikten sonra sonuç gelmeden kopulursa kurucu sonucu yeniden yollar.

## Kurallar
* **Işık (0–100):** uyumda dolar. Uzun ayrılıkta, çarpmada, kapıda çok beklemede ve gereksiz yüksek güçte azalır. İlk bölümlerde azalma yarı hızdadır; mağaralar ilerledikçe azalma artar (`drain` 0,45 → 2), dolma yavaşlar (`heal` 1 → 0,55).
* **Güç:** açtıkça nota yakalama halkası büyür (`reach`), ama ışık harcar. Ürkek ışıklarda işe yaramaz.
* **İlk buluşma:** 1. bölümde iki dalga uzak başlar; kuş ilk buluşmaya kadar bekler, ışık azalmaz.
* **Durak hedefleri** oyuncunun bulunduğu yükseklikten ve orta çizgiden uzakta seçilir; ortak nota kapısı ve kristal kendiliğinden açılmaz.
* **Son kıvılcım:** ışık bitince 8 sn içinde 1,3 sn aynı perdede buluşmak oyunu kurtarır (1. mağarada iki kez, sonra bir kez). Kuşların arasında ip, kalan süre ve buluşma halkası görünür. Olmazsa bölüm kaybedilir.
* **Kazanma:** hedef mesafeye ulaşmak.
* **Yıldız:** bitirmek 1; notaların %85'i +1; uyum hedefi (%78–85) +1.
* Kapılarda uyum yüzdesi sayılmaz; aralık kapısına yaklaşırken ve kapıdan sonra toparlanma payı vardır.
* Nota yakalama payı mağaralar ilerledikçe 0,095'ten 0,075'e (alan yüksekliğinin oranı) daralır.

## Mekanikler
Nota yolu, sarkıt, hareketli sarkıt, ortak nota kapısı, üçlü/beşli/oktav kapısı (her telefonda yalnız kendi çizgisi), çapraz kapı (partnerin çizgisi sende, Yüksel/Alçal düğmeleriyle yönlendirirsin), titreşim kristali (2 sn), yankı ezgisi (biri söyler, öteki tekrarlar), rüzgâr ve çapraz rüzgâr (güç direnç verir), güç ve fısıltı kapısı, ürkek ışıklar, yarım harita, karanlık (güç ışığı büyütür), Yankı (ses dalgaları, düet, kalbini üç kez titreştirme).

| Mağara | Bölüm | Açılış | Yenilik |
|---|---|---|---|
| Fısıltı Mağarası | 1–8 | 0 | temel, sarkıt, kapılar, kristal, beşli, Yankı |
| Ametist Dehlizi | 9–16 | 8 yıldız | yankı ezgisi, oktav, hareketli sarkıt, yarım harita, düet |
| Zümrüt Derinlik | 17–24 | 20 | rüzgâr, güç kapısı, çapraz kapı, çapraz rüzgâr |
| Kor Kuyusu | 25–32 | 34 | ürkek ışıklar, fısıltı kapısı, üçlü |
| Gece Yarısı Kalbi | 33–40 | 50 | karanlık, karanlıkta yarım harita, final |

## Ses
* Mikrofon hiçbir zaman şart değildir. Kaydırıcıya dokunmak perdede 2,2 sn, güçte 4 sn mikrofonun önüne geçer.
* İlk açılışta iki adımlı tanıma: rahat bir “mmm”, sonra biraz ince ve kalın. Aralık telefonda saklanır (`wave.range`), oyunda yavaşça uyum sağlar.
* Nefes arasında perde korunur. Hassasiyet ve dalga sesi ayarlanabilir.
* Mikrofon açıkken dalga sesleri kısılır; kulaklık önerilir.

## El ergonomisi
Kaydırıcılar altta, kendi renginde ve büyüktür (sütunun tamamı dokunma alanı). Parmak nerede tutarsa oradan sürükler, uzağa dokununca düğme yumuşakça gelir. A için solda, B için sağda durur; ses ayarından taraf değiştirilir. Kısa ekranda parmak yolu raydan uzundur (en az 150 px), böylece ince ayar kolaydır. Mağaranın herhangi bir yerinde dikey sürükleme de perdeyi değiştirir: parmak ne kadar giderse dalga o kadar gider. İki kaydırıcı aynı anda tutulabilir; duraklatmada basılı kalan parmak bırakılır. Kendi hedefine oturunca kısa titreşim ve tık sesi gelir. Perde ve gücün aynı anda hızlı değişmesi istenmez, tek başparmak yeter.

## Arayüz bileşenleri
Üst bilgi (isimler, bölüm adı, ilerleme, uyum, mesafe, ışık, nota), görev paneli, yön düğmeleri, kaydırıcı bloğu, partner özeti, ses tayfı, “Sesle yönet” düğmesi, ses ayarı sayfası (kabuğun `sheet` bileşeni; geri tuşu kapatır).

## Test
`view.test`: `autoplay(on, skill)`, `set(p, a)`, `state`, `jump(x)` (yalnız kurucu, görsel denetim için). `sim.js` + `auto.js` ile 40 bölüm Node'da birkaç saniyede baştan sona oynatılabilir.
