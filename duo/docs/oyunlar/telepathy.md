# 5. Telepati Testi: Kalp Kalbe

Eşzamanlı tahmin oyunu. İki telefon aynı soruyu görür; roller tur tur değişir. Seçimler gizli kalır, ikisi de hazır olunca (ya da süre bitince) iki profil jetonu ekranın ortasında buluşup kendi seçimine uçar. Aynı karta düşerlerse kart altına döner.

Kod: `web/js/games/telepathy/` · Varlıklar: `web/assets/games/telepathy/`

| Dosya | Görev |
|---|---|
| `levels.js` | 40 bölümlük yolculuk + 6 serbest oyun (41–46; 46 = İddia), yıldız eşikleri, `renderMenu` köprüsü |
| `menu.js` | Kurulum ekranı: serbest oyunlar, yolculuk, konu seçimi, uyum haritası, soru yazma |
| `bank.js`, `q/*.js` | 862 soru, ad/ek yerleştirme, çiftin sorularına çizim eşleme |
| `plan.js` | Tur planı (kurucu), görülmüş soru takibi, sonuç, puan ve unvan hesabı (saf fonksiyonlar) |
| `index.js` | Oyun ekranı, kurucu hakem, açılış animasyonu, bot, test kancaları |
| `report.js` | Oyun sonu raporu ve albüm kartı |
| `iddia.js` | İddia kartları (40), puan, kim kimi tanıyor sayacı, borç senedi |
| `soz.js` | Atışma sözleri (16 an) ve hazır sözler. Derin Bağ’da şerit sohbet kartının üstünde durur (`data-atisma-kacin`) |
| `fx.js`, `style.css` | Parçacık, iz, nabız çizgisi, arka plan; görünüm |

## Soru bankası

| Havuz | Adet | Biçim |
|---|---|---|
| Günlük Hayat, Hayaller, Yemek, Romantik, Komik Senaryolar, Seyahat, Çocukluk, Alışkanlıklar, Ne Yapardı? | 9 × 42 | 4 şık, öznesi var (`{ad}`) |
| Biz | 42 | 4 şık, özne yok |
| Derin Bağ | 48 | 4 şık + sohbet sorusu |
| Yıldırım | 121 | 2 şık |
| Kim Daha? | 110 | iki kişi |

Metinde `{ad}`, `{ad:in}`, `{es:e}` gibi yer tutucular `ek()` ile doğru eke çevrilir. Her satırın sıra numarası kalıcı kimliktir: **yeni soru yalnızca dosya sonuna eklenir**, silinen sorunun yerine yenisi yazılır. Her şıkkın kendi 3B çizimi vardır (lucide çizgilerinden Blender ile üretildi, ISC lisansı).

## Tur türleri ve bölüm yapısı

| Harf | Tur | Kural |
|---|---|---|
| k | Telepati Turu | Biri kendi için seçer, diğeri tahmin eder |
| b | Biz Turu | İkisi aynı şıkkı bulmaya çalışır |
| i | Yıldırım | 2 şık, 6–8 sn |
| m | Kim Daha? | İkisi de aynı kişiyi göstermeli |
| c | Karşılıklı | Önce kendin, sonra partnerin; yarım puan mümkün |
| t | Ters Telepati | Farklı şık seçince kazanılır |
| d | Derin Bağ | Süre yok; açılıştan sonra sohbet kartı |

Ekler: `*` altın tur (iki kat ağırlık), `!` “Kalbim Emin” (tahmin eden isterse turu iki kat yapar), `~` sisli kart (şıklar birkaç saniye sonra bulanır).

| Kısım | Bölüm | Yeni mekanik | Hedef uyum | Açılış |
|---|---|---|---|---|
| İlk Kıvılcım | 1–8 | Telepati, Biz, Yıldırım, altın tur | %20–35 | 0 yıldız |
| Aynı Frekans | 9–16 | Kim Daha?, Kalbim Emin | %32–42 | 8 yıldız |
| Kalp Hafızası | 17–24 | Karşılıklı, sisli kart | %32–45 | 18 yıldız |
| Zıt Kutuplar | 25–32 | Ters Telepati, kısalan süre | %44–50 | 30 yıldız |
| Tek Kalp | 33–40 | Bütün mekanikler karışık | %48–58 | 44 yıldız |

Serbest oyunlar: **İddia** (aşağıda), Klasik (10 tur, konu seçilir), Yıldırım (14 tur, 6 sn), Kim Daha? (12), Derin Bağ (6, süresiz), Bizim Sorularımız (en az 3 soru yazılınca açılır, en çok 10 soru gelir; 5’ten azsa bankadan tamamlanır; “Ben cevaplarım” türü soruyu her zaman yazan kişi cevaplar).

## Ağ ve senkron veri modeli

Kurucu (A) hakemdir. Bütün kalıcı durum `ctx.shared` içindedir; `send` yalnızca geçici tepki balonları için kullanılır.

| Anahtar | Yazan | İçerik |
|---|---|---|
| `plan` | A | `{mode, r:[{k, q, s, T, m, c?}], g}` tür, soru kimliği, özne, süre, ek kurallar; `c` çiftin kendi sorusu |
| `st` | A | `{i, ph:'ask'|'rev'|'rep', t}` tur, evre, ortak oyun saatiyle başlangıç |
| `p<i>A`, `p<i>B` | kendi rolü | `{a, g?, e?}` seçim, karşılıklı turda tahmin, “eminim” |
| `r<i>` | A | `{a, b, ga, gb, m, w, hA, hB}` kesinleşmiş sonuç |
| `n<i>A`, `n<i>B` | kendi rolü | “Devam” |
| `hA`, `hB` | kendi rolü | `{i, w}` oyun başına tek kelimelik ipucu |
| `finA`, `finB` | kendi rolü | raporu okuyup “Devam”a bastığı oyun saati; ikisi de basınca (ya da ilkinden 25 sn sonra) sonuç açılır |

Uyum = Σ(eşleşme × ağırlık) / Σ ağırlık. Oyun içindeki çubuk birikimlidir: payda bütün turların ağırlığıdır, böylece alınan yıldız çubuktan geri düşmez (eminim denip kaçırılan tur dışında). Puan = 100 × eşleşme × ağırlık × seri çarpanı (2 → ×1,5; 3 → ×2; 4 → ×2,5; 6 → ×3). İki telefon da bunları `r<i>` listesinden aynı fonksiyonla hesaplar.

Kalıcı kayıt (`ctx.progress`): `seen/<havuz>` görülen sorular (havuz bitmeden soru tekrar etmez), `cat` konu bazlı toplam uyum, `unvan` en iyi unvan, `cats` seçili konular, `q/<id>` çiftin soruları (soru başına bir anahtar; iki telefonda aynı anda yazılsa da kaybolmaz). Tek başına oynanan turlar ayrı tutulur (`solo/…`) ve uyum haritasına girmez.

## Kazanma ve kaybetme

* Yolculukta hedef uyuma ulaşmak bölümü geçirir. Yıldızlar: hedef, hedef +14, hedef +28.
* Hedefin altında kalınırsa bölüm geçilmez; dil suçlayıcı değildir ve rapor yine öğretici bilgiyi gösterir (en net an, en büyük sürpriz).
* Geçilemeyen bölümde her deneme ilk yıldızın hedefini 4 puan indirir (en çok 16, taban %15); kayıt `f/<bölüm>`, geçilince sıfırlanır. Kimse bir bölümde takılı kalmaz.
* Serbest oyunlarda kaybetmek yoktur: %45 iki, %70 üç yıldız.
* Süre dolduğunda seçilmemiş cevap eşleşmez sayılır, oyun sürer.

## Kopma toleransı

* Seçimler ve evre ortak sözlükte olduğundan telefon kapanıp açılınca `create()` aynı turdan, kalan süreyle devam eder. Açılış anında dönülürse animasyon atlanır, sonuç doğrudan gösterilir.
* Süre dolunca hakem 0,7 sn daha bekler; son anda basılan ama geç gelen seçim sayılır.
* Kopmada kabuk oyunu dondurur; süre işlemez.
* “Devam”a yalnız biri basarsa tur kendi süresi bitince ilerler. Derin Bağ’da iki onay beklenir.

## El ergonomisi

* Tek el, dikey. Kartlar ekranın ortasında ve seçim sırasında 360×640 ekranda bile yaklaşık 125 px yüksekliğinde; tepki, ipucu ve “Devam” alt kısımda, en az 44 px.
* Seçim değiştirilebilir (ikisi de hazır olana kadar), yanlış dokunuş cezalandırılmaz. Karşılıklı turda “Cevabımı değiştir” ilk adıma döndürür.
* Rol her tur başında kişisel afişle söylenir: “Bu soru sana!” ya da “Elif’in aklını oku!”.
* Sağ üst köşe kabuğun rayına bırakıldı; soru metni 25 px’ten başlayıp sığana kadar küçülür.
* Renk tek işaret değildir: seçim onay simgesiyle, sonuç jeton ve yazıyla da belirtilir. Hareket azaltma ayarına uyulur.

## Arayüz bileşenleri

Üst panel (iki profil, tur ve durum) · rol etiketi · soru · 4’lü / alt alta 2’li (“ya da” düğümlü) / portreli kişi kart ızgarası · nabız çizgili süre · sonuç satırı ve dolan “Devam” · uyum çubuğu (yıldız eşikli, seri çarpanlı) · tepki düğmeleri ve “İpucu Ver / İste” · tur kalpleri · konuşma balonu · tanıtım kartı · sohbet kartı · ipucu yazma penceresi · rapor ekranı.

## İddia (sürüm 2)

1. Üç iddia kartı açılır, ikisi 20 sn içinde birer kart seçer. Aynı kartsa kabul; farklıysa kura çekilir. Çiftin kendi yazdığı iddialar da kartların arasına karışır, en az bir kart uzaktan da ödenebilir.
2. 10 tur: sırayla birbirini tahmin etme, araya karşılıklı turlar, sonda altın tur. Doğru tahmin 1 puan, “Kalbim Emin” ile 2 puan; emin olup yanılmak ötekine puan yazar.
3. Çok bilen kazanır. Borç senedi çıkar, borç **İddia defteri**ne yazılır (`g/telepathy/borc`), ödenince işaretlenir. Bitirilen İddia yolculuğa 3 yıldız katar.

**İtiraz.** Kendi cevabını çarpıtıp puan kaçırmak bedava değildir: bilemeyen oyuncunun oyun başına bir “İtiraz et” hakkı vardır. Cevabın sahibi 14 sn içinde “Yemin ederim” (cevap geçerli) ya da “Yakalandım” (puan tahmin edene geçer) der; süre dolarsa yemin sayılır. Hakem açık itiraz varken turu geçirmez. Anahtarlar: `it<rol>` {i,t} itiraz eden, `iy<rol>` {i,v} cevap sahibi, karar `r<i>.itz`/`itt` (A).

**Uzatma.** 10 tur sonunda eşitlik varsa en çok iki karşılıklı tur daha oynanır (plan 12 turdur, `plan.n` = 10); yine eşitse borç ikisinindir.

Ortak anahtarlar: `bk` kartlar (A), `bA`/`bB` seçimler (kendi rolü), `bet` sonuç (A). Kalıcı: `bil {A:[doğru, toplam], B:[…]}` bütün oyunlarda birikir ve menüde “Kim kimi daha iyi tanıyor?” olarak durur; `iddiam` çiftin kendi iddiaları.
Sonuç `finish({vs:true, winner, points, extra:{bahis}})` ile verilir. Kabuğun rastgele bahsi bu sonuçta `tp-bahis` sınıfıyla gizlenir.
