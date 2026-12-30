# Taş Sür (`tassur`)

Elindeki taşı kendi sayısının sütununa üstten it, alttan düşen taş senin rengindeyse devam et; sekiz sütunun altısını ilk kilitleyen eli alır.
Mavi yıldızlı taşlar A'nın, pembe kalpli taşlar B'nindir (renk körleri için sembol de değişir). Her telefonda kendi tahtan altta ve büyüktür, karşınınki yukarıda.

## Kurallar
* Taşlar: iki renk × 8 sayı × 4 taş + 1 limon (boş taş). Oyuncu başına 8 sütun × 4 sıra, hepsi kapalı. Limon başlayanın elindedir.
* Hamle: eldeki taş kendi sayısının sütununa üstten itilir. En alttaki taş düşer ve açılır.
  * Kendi rengin: yeni taşla devam edersin (zincir). Tık sesi her adımda bir perde yükselir.
  * Karşının rengi: taş ve sıra ona geçer. Elinde takas hakkı varsa önce iki seçenek çıkar: **ver** ya da **takas**.
  * Limon: istediğin sütuna itilir. Elin ilk hamlesinde kendi tahtana, sonra karşının tahtasına (onun düzenini bir adım ilerletir ama kapalı taş açtırır).
* Kilit: bir sütunda dört taşı da tamamlayan sütunu kilitler, taşlar altına döner. Altı kilit eli kazandırır.
* **Takas** (bizim eklediğimiz karar): el başına 2 hak. Düşen rakip taşını vermek yerine tahtandaki kapalı bir taşla değiştirirsin; açılan taş senin rengindeyse zincir sürer, değilse yine sıra geçer.
* Süre: taş itme, takas kararı ve zincir adımları için ayrı sayaç. Süre dolarsa taş kendi sütununa itilir, kararda taş verilir.

| Seçenek | Değerler |
|---|---|
| Tahta | Klasik 8 sütun, 6 kilit · Hızlı 6 sütun, 4 kilit |
| Maç | 1, 2 (varsayılan) ya da 3 el alan |
| Bahçe | Öğle güneşi · Fener ışığı |

İlk eli başlatan tohumdan gelir, sonra eli kaybeden başlar.

## Ölçüm (`node web/js/games/tassur/dev/olc.mjs`, 4000 el, orta–orta)
| | Klasik | Hızlı |
|---|---|---|
| Başlayanın kazanması | %51,4 | %51,3 |
| İtiş / sıra | 59 / 29 | 43 / – |
| Tahmini süre | 2,8 dk (2,6–3,1) | 2,1 dk (1,8–2,3) |
| 3+ zincir (el başına) | 7,4 | – |
| En uzun zincir | 6,3 | – |
| 2 kilit geriden dönüş | %34 | – |
| Son sütuna kalan el | %44 | – |

Takas kullanımı el başına 3,8. Takası olan, olmayanı %67,5 yener: karar gerçekten önemlidir. Zor ve orta bot kolayı %60 yener; oyun büyük ölçüde şanstır, beceri takasın zamanıdır.

## Şans ve gizlilik
Kapalı taşların ne olduğunu **hiçbir telefon bilmez**. Bir taş açılacağı an kurucu, ortada kalan taşlardan birini çeker (`a/<el>/<n>`). Matematikte bu, desteyi baştan karıştırmakla aynıdır; bakılacak gizli bir kayıt yoktur. Bot da yalnız açık taşları görür.

## Kayıt ve eşitleme
`el {n,t,b}` el sırası ve başlayan · `s` biten eller · `m/<el>/<n>` hamle · `a/<el>/<n>` açılan taş (kurucu) · `A.d`, `B.d` el sonu hazır. Uygulama kapanıp açılırsa el bu kayıttan yeniden kurulur.
Canlı ipucu `ctx.state`: karşının parmağı hangi sütunda, taşı ne kadar itmiş; alıcıda yumuşatılır, sonucu değiştirmez.

## Dokunuş
Taşı tut, sütununa götür, aşağı it: sütun parmakla birlikte iner, yarıyı geçince “tak” diye oturur. Yalnız dokunmak da yeter (taşa ya da doğru sütuna). Yanlış sütuna bırakılan taş ele döner ve doğru sütun yanıp söner.

## Dosyalar
| Dosya | İş |
|---|---|
| `motor.js` | Kurallar (saf) |
| `zeka.js` | Takas kararı ve limon seçimi, üç zorluk |
| `oyuncu.js`, `bot.js` | İnsan zamanlı oyuncu; bot ve `test.autoplay` ortak kullanır |
| `sahne.js` | three.js masası: örneklenmiş taşlar (tek çizim), tahtalar, ışık, parçacık |
| `hud.js`, `style.css` | Kartlar, kilit sayacı, takas hakları, süre halkası, el sonu şeridi |
| `ses.js`, `sozler.js`, `levels.js` | Sesler ve iki katmanlı müzik · atışma · kurulum |
| `dev/olc.mjs` | Denge ölçümü |

Üretim: `tools/uretim/tassur/` (kapak, afiş, masa görüntüleri, taş yüzü atlası, sesler).
