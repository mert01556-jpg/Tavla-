# 7. Yıldız Haritası: Gökyüzü Çizgisi

İki telefon aynı göğe bakar, ama yıldızların yarısı bir oyuncuya, yarısı diğerine aittir. Çift, yıldızdan yıldıza çizgi çekerek takımyıldızı tamamlar; son çizgi iki uçtan aynı anda çekilir, ortada buluşunca şekil altına döner ve arkasındaki resim açılır.

- 60 bölüm, 7 gök: İlkbahar (9), Yaz (12), Sonbahar (11), Kış (11), Kutup (6), Güney (7), Kalbin Göğü (4). Göğe giriş yıldız eşikleri: 0, 12, 30, 48, 68, 80, 96.
- 48 gerçek takımyıldız (gerçek gök koordinatlarından, okunurluk için aralıkları açılmış; Argo eski haritalardaki birleşik hâliyle) ve 12 özgün figür. Her birinin adı, Latince adı ve iki cümlelik mit kartı vardır.
- “Bizim Takımyıldızımız”: 40 yıldızlık boş gök; birlikte çizilir, adlandırılır, atlasa ve albüme kaydedilir.

## Dosyalar

| Dosya | Görev |
|---|---|
| `figures.js` | 60 figürün yıldızları, çizgileri, renk sınıfları, sahipleri, metinleri |
| `levels.js` | Bölüm tablosu ve kural bayrakları; `renderMenu` |
| `model.js` | Bütün kurallar (çizimden bağımsız) |
| `auto.js` | Otomatik oyuncu: bot partner ve test. Yalnız kendi rolünün gördüğünü kullanır |
| `view.js`, `gfx.js`, `style.css` | Sahne, arayüz, girdi, efektler |
| `menu.js`, `menu.css` | Yolculuk, Gök Atlasımız, Bizim Göğümüz |
| `assets/games/stars/` | 7 gök, 7 ufuk, pirinç halka, 60 figür resmi (hepsi kendi üretimimiz) |

## Ağ ve senkron veri modeli

Kalıcı doğru `ctx.shared` içindedir; her anahtarı tek taraf yazar.

| Anahtar | İçerik | Yazan |
|---|---|---|
| `A.l`, `B.l` | Çizgiler `[çizgi no, oyun saati, altın mı]`; serbest gökte `[a, b, t]` | ilgili rol |
| `A.m`, `B.m` | Yanlış bağlar `[a, b, t, uzunluk]` | ilgili rol |
| `A.c`, `B.c` | Partner için silinen bulutlar `{no: t}` | ilgili rol |
| `A.r`, `B.r` | Halka açısı `{e: kayma no, a: derece}` | ilgili rol |
| `A.p`, `B.p` | “Göster” kullanım zamanları | ilgili rol |
| `A.w`, `B.w` | Yakalanan kayan yıldızlar | ilgili rol |
| `A.ok`, `B.ok` | Mit kartında “Devam”; serbest gökte onaylanan şeklin imzası | ilgili rol |
| `A.n`, `B.n` | Serbest gökte önerilen ad ve zamanı (en yenisi geçerli) | ilgili rol |
| `al` | Son hizalama `{e, t}` | hakem |
| `end` | Kaybetme `{win: 0, why, t}` | hakem |

- Hakem kurucudur; tek başına oyunda insandır.
- `state('d')`: canlı parmak ucu, bağlı yıldız, fener konumu, halka açısı. Yaklaşık 60 bayt; alıcı yumuşatır.
- `send('ping')`: partnere yıldız, çizgi ya da dönüş yönü göstermek. Kaybolması oyunu bozmaz, yeniden gösterilir.
- Gezegen, bulut, salınım, kayan yıldız ve yabancı yıldızlar `ctx.time()` ile bölüm tohumundan hesaplanır, ağdan geçmez.
- İki taraf aynı çizgiyi birlikte kaydederse tek çizgi sayılır; sonuç sıradan bağımsızdır.
- İki oyuncu aynı ortak çizgiyi 1,5 sn içinde ayrı ayrı tamamlarsa (gecikme yüzünden buluşma görülmediyse) çizgi yine altın olur.

## Kazanma ve kaybetme

**Kazanma:** Bütün çizgiler ve en son altın çizgi çekilir. Altın çizgide iki parmak yolun toplam %93’ünü kaplayınca buluşma sayılır; ağ gecikmesi için pay bırakır.

**Kaybetme** (bölümde varsa): hata hakkı biter, kalan mürekkep şekli tamamlamaya yetmez ya da şafak söker. İlk iki bölümde kaybetme yoktur.

**Yıldızlar:** 3 yıldızla başlanır. Hedef süre aşılırsa ve ikiden çok yanlış yapılırsa birer yıldız düşer. Ortak çizgilerin en az yarısını birlikte altın çekmek bir eksiği bağışlar. İki tarafın da yakaladığı kayan yıldız altı saniye kazandırır.

## Mekanikler

| Mekanik | İlk bölüm | Açıklama |
|---|---|---|
| İz ve altın çizgi | 1–2 | Herkes kendi izini görür; ortak çizgi iki uçtan çekilir |
| Yabancı yıldız | 3 | Şekle ait olmayan yıldızlar |
| Sıra numarası | 4 | Çizgiler sırayla çekilir |
| İpucu partnerde | 6 | Senin izini partnerin görür, dokunarak gösterir |
| Renk ve parlaklık | 10 | “Parlak mavi” ile “sönük kızıl”ı bağla; partnerin yıldızları gri görünür |
| Bulut | 12 | Bulutunu yalnız partnerin silebilir; 16. bölümden sonra geri gelebilir |
| Dönen gök | 15 | İki oyuncu kendi halkasını hizalar; hedefi partner görür |
| Sınırlı mürekkep | 22 | Yanlış çizgi mürekkep harcar |
| Hafıza | 24 | Şekil baştaki birkaç saniye görünür, sonra dört “Göster” hakkı |
| Gezgin gezegen | 26 | Kırpışmaz, çizgiyi keser |
| Kesişmeyen çizgiler | 33 | Yıldızın altındaki sayı, ondan çıkan çizgi sayısıdır |
| Fener | 35 | Bastığın yer partnerinin göğünü aydınlatır |
| Salınan gök | 44 | Bütün gök yavaşça salınır |

Sonraki bölümler bunları birleştirir. Dördüncü bölümden itibaren kayan yıldız geçer.

## El ergonomisi

Tek başparmakla oynanır. Yıldız yakalama yarıçapı yaklaşık 30 px, bırakma çekimi cömerttir. Halka tek parmakla sürüklenerek ya da iki parmakla çevrilir. Düğmeler altta ve en az 44 px; sağ üst köşe kabuğun düğmelerine boş bırakılır. Çizerken açı ve uzaklık etiketi parmağın altında değil, başlangıç yıldızının yanında durur. İlk parmak boşta dururken ikinci parmak çizgi çekebilir. Kısa ekranlarda sahne, sağ üstteki mikrofon düğmesi hiçbir yıldızı örtmeyecek kadar küçülür (`view.js` → `layout`).

## Yönlendirme

Yeni hareketin geldiği 1, 2, 6, 12 ve 15. bölümlerde beyaz el hareketi gösterir: sürükle, dokun, ovala, çevir. Oyuncu hareketi yapınca el kaybolur. Partner ortak bir çizgiyi uzattığında karşılanacak yıldız altın halkayla parlar. Finalde ve atlas kartında ünlü yıldızların adları yazar (`figures.js` → `NAMES`).

## Kopma toleransı

Kopmada kabuk oyunu ve ortak saati durdurur, süre işlemez. Uygulama yeniden açılırsa model `shared` içeriğinden kurulur: çizgiler, hatalar, bulutlar, halka, kullanılan haklar ve final kartı yerinde kalır. Yarım kalan parmak hareketi iptal edilir, hata sayılmaz.

## Arayüz bileşenleri

Bölüm adı, renkli ilerleme şeridi, hata hakkı, şafak sayacı, mürekkep göstergesi, tek cümlelik yönlendirme, renk kartları ve gönder düğmesi, “Göster”, “Sola / Sağa”, açıölçer, mit kartı, serbest gökte ad alanı, “Geri al” ve “Göğe as”. Menüde mevsim haritası, bölüm kartı, atlas sayfaları ve kendi gökleriniz.
