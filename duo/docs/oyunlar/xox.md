# XOX (`xox`)

Yalnız “Kaybolan” türü: her oyuncunun tahtada en çok üç işareti durur, dördüncüyü koyunca en eskisi uçar. Üçü yan yana gelen eli alır.
A mavi X, B pembe O çizer. Çizgiler ışıktan; göl gecesinde suya yansır.

## Kurallar
* Sırayla boş bir kareye dokunulur. Oyuncunun üç işareti varken en eskisi titrer ve solar; yenisi çizilince ateş böceklerine dağılır.
* Uçacak işaretin karesine de konabilir (eskisi gider, yenisi aynı yere çizilir).
* **Gece yarısı** (17. hamle): çan çalar, artık titreyen kareye konamaz ve süre kısalır. Üstteki küçük ay hamle hamle bu ana yürür.
* **Gün ağarması** (40. hamle): kimse kazanamadıysa el sayılmaz.
* Maç: 1, 3 (varsayılan) ya da 5 el alan. Berabere biten dört elden sonra önde olan alır. Eli kaybeden sonrakini başlatır.
* Tempo: Sakin 10 sn, Çabuk 5 sn (gece yarısından sonra en çok 5 sn). Süre dolarsa kare kendi seçilir, el kaybedilmez.

## Neden gece yarısı?
Oyun tümüyle çözüldü (66 682 durum):
* Uçacak kareye konabiliyorsa kusursuz iki oyuncu sonsuza kadar oynar.
* Konamıyorsa başlayan 13 hamlede hep kazanır.

İkisini birleştirmek dengeyi verdi. `node web/js/games/xox/dev/olc.mjs` (1500 el):

| Eşleşme | Başlayan | Berabere | Hamle |
|---|---|---|---|
| kolay–kolay | %58,1 | %0 | 11,2 |
| orta–orta | %57,4 | %0,5 altı | 15,5 |
| zor–zor | %50,3 | %0,5 altı | 19,2 |

Zor bot ortayı %76, kolayı %90 yener; orta kolayı %73. Zor bot kısa bir arama yapar (hamle başına 1,5 ms) ve yirmi hamlede bir dalgın oynar: güçlü ama yenilir. Aynı tahta bilgisini görür, gizli bilgi yoktur.

## Kayıt ve eşitleme
`el {n,t,b}` · `s` biten eller `{k,n,ks,ct}` · `m/<el>/<n> {c,at,s?}` (`s`: süre doldu) · `A.d`, `B.d` hazır. Kapanıp açılınca el kayıttan kurulur. `ctx.state('n')`: karşının parmağının durduğu kare, soluk ön çizim olarak görünür.

## Dosyalar
| Dosya | İş |
|---|---|
| `motor.js` | Kurallar ve arama (saf) |
| `sahne.js` | Göl arka planı, bütün çizgiler tek örneklenmiş şeritte, yansıma ikinci çizimde, ateş böcekleri |
| `hud.js`, `style.css` | Kartlar, gece çizgisi, ipucu, el sonu şeridi |
| `oyuncu.js`, `bot.js` | İnsan zamanlı oyuncu |
| `ses.js`, `sozler.js`, `levels.js` | Kare notaları ve müzik · atışma · kurulum |
| `dev/olc.mjs` | Çözüm ve denge ölçümü |

Üretim: `tools/uretim/xox/`.
