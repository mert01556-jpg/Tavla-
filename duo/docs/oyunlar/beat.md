# Kalp Ritmi: Senkron Beat

İki telefonda aynı şarkı, iki ayrı partisyon. A camgöbeği (mavi) şeridi, B pembe şeridi çalar; **altın** notalarda ikisi aynı anda dokunur. Partnerin şeridi kendi ekranında canlı akar.

## Oynanış
* Notalar perspektifli şeritten aşağı akar, halkaya değdiğinde o sütuna dokunulur. Kolay 2, Orta ve Zor 3 sütun.
* Nota türleri: **dokunuş**, **uzun nota** (basılı tut), **kaydırma** (parmağı kaldırmadan izi takip et), **altın / İkili Ritim** (ikiniz aynı anda), **pas** (üstünde altın kalp: partnerin bir önceki notası Harika veya Mükemmel ise senin puanın ×1,5 ve enerji bonusu), **çift basış** (Zor, 2. albümden itibaren iki sütun birden).
* Yargı pencereleri (±ms): Kolay 58 / 100 / 150, Orta 50 / 88 / 130, Zor 44 / 78 / 115 → Mükemmel / Harika / İyi; ötesi Kaçtı. “İyi” vuruşta ekranda yönü yazar: **Erken** ya da **Geç**.
* **Tek Kalp**: senkronu %60 ve üstü olan 5 altın dokunuş kalbin çevresindeki ışıkları doldurur; 16 vuruş boyunca iki tarafın puanı ×2, sahne altına döner.
* **Ortak seri**: iki oyuncunun vuruşları tek sayaçta birikir; birinin kaçırması sıfırlar. Sayım haberin geliş sırasına değil **notanın zamanına** göre yapılır, iki telefonda aynı sayı görünür. Puan çarpanı kişisel seriden gelir (100'lük seride ×2).

## Kazanma, kaybetme, yıldız
* Her oyuncunun 0–100 enerjisi vardır (avatar halkası). Kaçan nota −7…−8,5 (1. bölümde yaklaşık −4,5); iyi vuruş +0,5…+2,4. Partnerin iyi vuruşu da seni iyileştirir.
* Enerjisi biten “yorulur”: şeridi solar, yarım puan alır, çalmaya devam eder. Partneri iyi çaldıkça 35'e ulaşır ve geri döner.
* **Kaybetme yalnız ikisi birden yorulursa** (0,7 sn) olur. Şarkının sonuna varan kazanır.
* Yıldız: takımın topladığı isabet puanı ÷ en yüksek puan → bitirmek 1, %70 2, %88 3 yıldız. İlerleme çubuğundaki yıldızlar bu eşiklerdir.
* **Kalp Maratonu**: 16 ölçülük parçalar aralıksız dizilir, zorluk kademeli artar. 3. parçadan itibaren enerji kendiliğinden azalır, pencereler daralır; eninde sonunda biter. 3 / 6 / 10 parça → 1 / 2 / 3 yıldız.

## Bölümler (45)
| Grup | Bölümler | Yenilik |
|---|---|---|
| Kahve Molası | 1–4 Kolay, 5–8 Orta | uzun nota, 3 sütun, Orta'da ilk paslar ve tek tük kaydırma |
| Şehir Işıkları | 9–12 Kolay, 13–16 Orta, 17–20 Zor (1. albüm) | paslar, kaydırmalar, 16'lık akış |
| Neon Rüya | 21–23 Kolay, 24–26 Orta, 27–30 Zor (2. albüm) | çift basış |
| Kalp Çarpıntısı | 31–33 Kolay, 34–36 Orta, 37–42 Zor | 145–160 BPM |
| Kalp Maratonu | 43–45 | sonsuz potpuri |

Kilit: sıradaki bölüm bir öncekinin yıldızıyla açılır. Ayrıca bir şarkının Kolay'ı bir önceki şarkının Kolay'ıyla, Orta ve Zor'u bir alt seviyeyle açılır. Maraton 12 / 40 / 70 toplam yıldızla da açılır. “Partisyonları değiştir” ile iki oyuncu birbirinin notalarını çalar (`params.swap`).

## Müzik ve nota haritaları
* 14 parça, hepsi Kevin MacLeod (incompetech.com), CC BY 4.0. Gerçek adlar şarkı kartında, tam künye `assets/games/beat/CREDITS.json` içinde. 75–86 sn'lik kesit, −14 LUFS, 94 kbps mp3 (14 MB bütçesi için).
* Haritalar çevrimdışı üretildi: tempo ve vuruş fazı spektral akıdan, melodi harmonik CQT'den. Her 4 ölçülük cümleye bir doku verilir: *soru-cevap, melodi/ritim, birlikte, paslaşma, yarım ölçü*. Benzer cümleler aynı dokuyla, **roller değişerek** geri gelir. Sütunlar melodinin iniş çıkışını izler.
* Güvenceler: ızgaraya oturma, en küçük aralık, ölçü başına üst sınır, aynı sütunda sınırlı tekrar, tutarken ikinci nota yok.
* `charts/<id>.json`: `{bpm, off(ms), bars, dur, env, bass (20 Hz, base36), wave, ch:[{A,B}×3]}`. Nota: `[ms, sütun, bayrak, süre?, (dt, sütun)…]`; bayrak 1 altın, 2 pas, 4 kaydırma, 8 uzun.

## Ağ / senkron veri modeli
| Kanal | Yazan | İçerik |
|---|---|---|
| `send('h')` | her iki taraf, ~50 ms'de bir toplu | `[nota, yargı, sapma(ms)]…` yargı 0 kaçtı, 1–3 vuruş, 4 uzun tamam, 5 koptu |
| `shared 'A.s'`, `'B.s'` | yalnız kendi rolü, ~0,7 sn | imleç, sonraki 10 notanın durumu, puan, isabet, seri, enerji, sayaçlar, son 10 altın sapması |
| `shared 'D'` | kurucu | hesaplanan altın sayısı, senkron toplamı, bonus, Tek Kalp doluluğu |
| `shared 'fv'` | kurucu | Tek Kalp başlangıç ve bitişi (oyun saati) |
| `shared 'J'` | kurucu | ortak seri ve rekoru |

* Herkes **kendi dokunuşunun oyun saatini** ölçer; ağ gecikmesi yargıyı etkilemez. Altın senkronu iki sapmanın farkıdır: 15 ms ve altı %100, 250 ms %0.
* Müzik `ctx.time()` üzerinden AudioContext'e programlanır: şarkının *t* anı, oyun saatinin *t* anında kulakta olacak biçimde (`outputLatency` + oyuncunun ölçtüğü gecikme kadar erken). Sapma en çok ‰8 hız farkıyla eritilir, 120 ms'yi aşarsa parça doğru yerden yeniden başlar.
* **Kendiliğinden gecikme ayarı**: elle ölçüm yapılmadıysa şarkı sonunda oyuncunun dokunuş sapmasının ortancası alınır; 26 ms'yi aşıyorsa farkın %60'ı (en çok 60 ms) `beat.lat` değerine eklenir. Bir sonraki şarkıda sapma azalmadıysa düzeltme geri alınır ve bırakılır (`beat.auto`, `beat.cal`).
* **Ritim ayarı**: 100 BPM metronoma 14 dokunuş, ortanca alınır, `local 'beat.lat'`. Nota hızı `beat.speed`, dokunuş sesi `beat.tap`. Üçü de yalnız o telefonda saklanır.

## Kopma toleransı
* Duraklatma ve kopmada ses susar, durum yazılır. Dönüşte müzik aynı andan 220 ms'lik açılışla girer, ilk 1,1 sn'de kaçan notalar cezasızdır.
* Telefon yeniden açılırsa puan, seri, enerji ve imleç `shared`'dan kurulur; son kayıttan sonraki belirsiz notalar cezasız atlanır.
* Partnerin vuruşu geç gelirse notası halkada en çok 0,5 sn bekler. Altın nota için karar partnerin sonucu gelene dek (en çok 8 sn) bekletilir; bağlantı takılması senkron yüzdesini düşürmez.

## El ergonomisi
* Kendi şeridin ekranın %57'sini kaplar; dokunma alanı kenarlara kadar uzar ve sütun sınırına yakın dokunuş affedilir. Vuruş çizgisi yüksekliğin %79'unda, başparmak menzilinde.
* A'nın şeridi solda, B'ninki sağda: tek başparmak ya da iki elle çalınır. Uzun notada parmak 0,3 sn kayarsa yeniden yakalanır.

## Arayüz bileşenleri
Ortak skor, senkron yüzdesi, canlı dalga, şarkı adı, yıldızlı ilerleme • avatarlar ve enerji halkaları • ikili kalp, dalga kolları, Tek Kalp ışıkları • “İkili Ritim” uyarısı, +800 / +1.500 açılırları • ortak seri • başlık alanında açılan ipucu kartı (her tür için bir kez) ve ilk üç notada pedin üstünde “Dokun! / Basılı tut / Kaydır / Birlikte!” sözcüğü • vuruş anına doğru daralan yaklaşma halkası • şarkı rafı (plak, kapak, ön dinleme), zorluk kartları, çalma ayarları, ritim ölçümü.

## Dosyalar
`js/games/beat/`: `songs.js` şarkı ve bölüm düzeni, `levels.js` liste, `menu.js` seçim ekranı, `calib.js` ayar ve ölçüm, `logic.js` yargı, puan, otomatik oyuncu, `duet.js` ağ ve ortak kararlar, `sound.js` saat kilitli çalma, `render.js` WebGL sahnesi (tek yığın), `index.js` birleştirme ve bot.

## Çizim notları
Tek doku atlası (1024×2048) ve arka plan: kare başına 2 çizim çağrısı, yaklaşık 550 dörtgen, nesne üretimi yok. Işık şeritleri (`pt`/`line`) köşe paylaşan kesintisiz şeritlerdir. Yavaş telefonda çözünürlük kademeli düşer. Yargı sözcükleri notaların altında çizilir, gelen notayı örtmez. Kaçan notada şerit kısa süre kızarır, tok ses ve titreşim verilir.
