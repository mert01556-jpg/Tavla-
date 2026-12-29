# Kelime Labirenti: Ortak Hece

İki telefon, tek labirent. Can camgöbeği, Elif pembe harfleri toplar; kapılar, plakalar ve kollar **ancak ötekinin yardımıyla** aşılır. Kelime tamamlanınca ikisi altın kalp taşında buluşur.

## Oynanış
* Kelime hecelere bölünür (SEV-Gİ), heceler sırayla A ve B'ye dağılır. Herkes yalnız kendi rengindeki harfi görür ve alır; kendi harflerini sırayla toplar. Partnerin harfi küçük, renkli bir ışık olarak görünür.
* İkisi aynı anda yürür. Hareket: gitmek istediğin taşa **dokun** (en kısa yol bulunur) ya da ekranı **kaydır** (yol ayrımına kadar koşar). Tam yatay/dikey kaydırmada açık olan çapraz yön seçilir; parmağı kaldırmadan yön değiştirilebilir; yürürken erken kaydırılırsa ilk uygun ayrımda dönülür. Kaydırarak koşu sahte harfin önünde durur.
* **Eşine İpucu Ver**: bütün harita açılır, dokunduğun taşa 14 sn parlayan bir ayak izi düşer; partnerinin telefonu titrer. Cezası yoktur.
* **Asa** (−10 sn): sana ya da ikinize gereken sonraki yolu ışıklı izle gösterir. **Harita**: bütün labirent.
* **Işık tut** (yalnız hayaletli bölümler): partnerin çevresindeki hayaletleri 4,5 sn dondurur, 7 sn'de dolar.

## Kazanma, kaybetme, yıldız
* Kazanma: iki tarafın bütün harfleri tamam ve ikisi de altın kalp taşında.
* Kaybetme: süre biter. Süre cömerttir: temel sürenin 3 katı, en az 2:30.
* Temel süre = 38 sn + en kısa ortak çözümün hamlesi × 1,15 + mekanik payı (gizli kelime, ayna, sis…). 3 yıldız: temelin %78'i (ilk 3 bölümde tamamı); 2 yıldız: 1,5 katına kadar; sonrası 1.
* Cezalar süreden düşer: sahte harf 5 sn, hayalet teması 5 sn, asa 10 sn.
* **Kombo**: art arda harfler arasında 14 sn'den az geçerse x5'e kadar artar (iki oyuncunun harfleri tek sırada sayılır). Skor = harf başına 100 × kombo + yıldız + kalan süre.
* **Uyum**: 100'den, yavaş kalan aralıklar, cezalar ve asa düşülür (en az %40).

## Mekanikler
| Mekanik | Kural |
|---|---|
| Renk perdesi | yalnız kendi rengindeki oyuncu geçer |
| Plaka ve kapı | biri üstünde durdukça aynı işaretli kapı açık |
| Kum saati | plakadan ayrılınca kapı 5 sn daha açık |
| Hece kapısı | üstündeki hece tamamlanınca kalıcı açılır |
| Kol / çift yönlü kol | kapıyı açar-kapatır; çift yönlüde biri açılırken öteki kapanır |
| Rün geçidi | kemerler arası ışınlanma |
| Tek yön | yalnız ok yönünde |
| Işık köprüsü | belli aralıkla yanar, sönmeden önce titrer |
| Kayan taş | yürüyerek itilir, yuvaları arasında kayar |
| Dönen oda | kol çekilince çeyrek tur döner, geçitler değişir |
| Sahte harf | kelimede olmayan harf, −5 sn |
| Gizli kelime | ipucu cümlesi tek telefonda; konuşarak bulunur |
| Ayna harf | harflerini yalnız partnerin görür |
| Sis | bir oyuncu yakınını, öteki bütün haritayı görür |
| Hayalet | dokunursa 2 sn dondurur, −5 sn; partnerin ışığı durdurur |

## Bölümler (70)
| Biyom | Bölümler | Yıldız kilidi | Yenilik |
|---|---|---|---|
| Fısıldayan Orman | 1–10 | 0 | renk perdesi, plaka, hece kapısı, kol, çift yönlü kol |
| Buz Tapınağı | 11–20 | 10 | rün geçidi, tek yön, ışık köprüsü |
| Çöl Harabesi | 21–30 | 22 | kayan taş, dönen oda, kum saati |
| Mercan Şehri | 31–40 | 36 | sahte harf, gizli kelime, ayna harf |
| Gökyüzü Bahçesi | 41–50 | 50 | sis (sırayla B ve A'da), üçlü köprü, çift oda |
| Ay Mabedi | 51–60 | 66 | hayalet ve ışık, hepsinin karışımı |
| Zaman Kulesi | 61–70 | 84 | en zorları: bütün mekanikler, uzun kelimeler |

Her bölümün 3 hazır haritası vardır; harita ve kelime tohumdan seçilir, tekrar oynayınca değişir. Kelime listesi 564 kelime ve ipucu cümlesidir (`words.js`).

## Harita üretimi ve çözücü
* `gen/build.mjs` haritaları çevrimdışı üretir, `data.js` içine yazar. `gen/verify.mjs` hepsini yeniden doğrular, `gen/play.mjs` gerçek oyun mantığını sanal saat ve ağ gecikmesiyle iki oyuncuya oynatır.
* Çözücü iki oyuncunun ortak durum uzayını (konumlar, harfler, kollar, taşlar) tarar: çözüm var mı, ulaşılan **her** durumdan hâlâ çözülebiliyor mu (kilitlenme yok), her plaka/kol/geçit/taş gerçekten gerekli mi, partner hiç kımıldamazsa öteki kendi harflerini bitirebiliyor mu.
* Köprü zamanlaması ve hayaletler zamana bağlı olduğu için çözücüde yok sayılır; ikisi de yolu kalıcı kapatmaz. Bunları `gen/play.mjs` sınar.
* Oyun içi yönlendirme ve bot aynı çözücü modelini (`model.js`) bir işçi iş parçacığında kullanır (`planner.js`).

## Ağ / senkron veri modeli
Her anahtarı tek taraf yazar; tek ortak yazılan `sl.<i>`dir (son yazan kazanır). Kapı, plaka, köprü, oda ve hayalet durumu gönderilmez, iki telefonda da aynı kayıt ve ortak saatten hesaplanır.

| Kanal | Yazan | İçerik |
|---|---|---|
| `state('p')` | iki taraf, her kare | `{x, z, s}` anlık konum ve geçit ölçeği; yalnız görüntü için, kaybolursa sorun olmaz |
| `<rol>.m` | kendi rolü, her adımda | `{c: hücre, t: son ≤34 hücrelik iz}` |
| `<rol>.n`, `<rol>.tk` | kendi rolü | toplanan harf sayısı ve anları (kombo, uyum) |
| `<rol>.lv` | kendi rolü | kol başına çekiş sayısı; kolun durumu iki tarafın toplamıdır, aynı anda çekiş kaybolmaz |
| `<rol>.pl` | kendi rolü | kum saatli plakadan ayrılma anı |
| `<rol>.dc`, `.gh`, `.gd` | kendi rolü | yanan sahte harfler, hayalet teması, asa kullanımı |
| `<rol>.fz` | kendi rolü | `[hayalet, an]` ışık tutma; hayaletin yolu bundan hesaplanır |
| `<rol>.hi` | kendi rolü | son 3 ayak izi `{id, c, t, r}` |
| `sl.<i>` | iten | taşın yuvası |
| `end` | hakem (kurucu telefon) | `{t}` bitiş anı; iki telefonda final sahnesini başlatır |

Kalan süre = sınır − ortak oyun saati − cezalar. Sonucu yalnız hakem `finish` ile bildirir.

## Kopma toleransı
* Bağlantı kopunca kabuk iki tarafı dondurur; saat, hayaletler ve köprüler de durur.
* Uygulama kapanıp açılırsa konum, harfler, kollar, taşlar, izler, cezalar ve süre `shared` üzerinden geri gelir. Yarım kalan adım, hedef hücrede tamamlanmış sayılır.
* Kelime tamamlandıktan sonra dönülürse final sahnesi yeniden oynar ve sonuç gelir.

## El ergonomisi
* Dikey, tek elle. Bütün düğmeler alt yarıda: tepside ipucu, sağ altta asa ve harita, sol altta “Işık tut”. En küçük hedef 48 px.
* Yürümek için labirentin herhangi bir taşına dokunmak yeter; kaydırma ekranın her yerinde çalışır. Kol, yanına dokununca kendiliğinden çekilir; yanındayken alt ortada “Kolu çek” düğmesi de çıkar (haritadaki taşları örtmez).
* Üst bant yalnız bilgi; sağ üstte kabuğun duraklat / tepki / mikrofon düğmeleri için yer ayrılmıştır.

## UI bileşenleri
Üst bant (isimler, bölüm, kalan süre, ortak/gizli kelime) · olay kartı · altıgen kelime zinciri · yönlendirme paneli · harf tepsisi · “Eşine İpucu Ver” · kombo halkası · asa · harita · “Işık tut” · “Kolu çek” · partner ad etiketi ve ekran dışı oku · “Sen” etiketi (ilk adımlara kadar) · ekran dışındaki sıradaki harfin oku (kelime bitince altın kalp) · 1. bölümde dokunma eli · uçan harf · final kelimesi.

## Dosyalar
`index.js` giriş · `setup.js` bölüm, kelime, süre, öğretici metin · `core.js` oyuncu mantığı · `agent.js` otomatik oyuncu ve bot · `model.js` kurallar ve yol bulma · `planner.js`, `planwork.js` çözücü işçisi · `world.js`, `stone.js`, `props.js` 3B sahne · `hud.js`, `style.css` arayüz · `levels.js`, `words.js`, `data.js` içerik · `gen/` üretim ve doğrulama (oyun çalışırken yüklenmez).

Taş, zemin ve yosun dokuları Poly Haven (CC0): rock_face_03, grey_stone_path, concrete_moss. Duvarlardaki rünler tek çizim çağrısıdır (`runeMesh`): yanından geçince parlar, hece tamamlanınca bir an, kelime tamamlanınca kalıcı altın olur; harfe benzeyen rün kullanılmaz. Bitkiler, taş işçiliği, işaretler ve ışıklar kodla üretilir.

## Yarış (sürüm 2)

Menüde “Yarış” sekmesi (bölüm 0, `params:{yaris:1|3|5}` = tur sayısı). İki oyuncu aynı simetrik labirentte **kendi kelimesinin** harflerini sırayla toplar, altın kalbe ilk varan turu alır. Sandıklardan güç çıkar: Buz (rakip donar), Sis (rakibin görüşü kapanır), Kanat (hızlanma), Hırsız (son harfini geri düşürür). Sonuç `finish({vs:true, winner, points, rounds})`.

| Dosya | Görev |
|---|---|
| `yaris.js` | Yarış mantığı: labirent üretimi, tur, puan, güçler |
| `yarisgor.js` | Yarış görünümü ve HUD |
| `guc.js` | Güç tanımları ve simgeleri |
| `soz.js` | Atışma sözleri (birlikte 12, yarış 14 an) |
| `gen/yaris.mjs` | Ekransız yarış denemesi: `node gen/yaris.mjs [maç] [gecikmeMs] [B hızı]`; takılma, skor farkı, geri dönüş ve güç sayımı yazar |
| `menu.js` | “Birlikte” ve “Yarış” sekmeleri |

**Kapan** (beşinci güç): bulunduğun taşa tuzak kurar (en çok 2 açık tuzak). Yalnız kuran görür; rakip arada bir soluk yeşil bir pırıltı seçer, basarsa 1,7 sn takılır. Anahtarlar: `tz.<rol>` kurulan tuzaklar, `ty.<rol>` basılan tuzaklar.

**Dokunma sınırı:** yarışta taşa dokunmak yalnız 5 adım içinde yol bulur; daha uzağa dokununca yalnız o yöne koşulur. Uzaktaki harfe dokunmak labirenti çözmesin diye.

**Hakem payı:** kalbe varışlar 1 sn beklenerek karşılaştırılır, gecikmesi yüksek telefon haksız kaybetmez.

Birlikte oynanan bölümlerin sonucunda en hızlı toplayan kutuda; daha çok yol açan ve daha az tökezleyen sonuç cümlesinde dostça anılır (kutular tek satırda kalır, kısa ekranda başlık kesilmez).
Menü görselleri `assets/games/maze/b-<biyom>.webp` oyunun kendi sahnesinden alınmıştır.
