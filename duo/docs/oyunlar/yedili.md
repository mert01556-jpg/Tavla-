# Pis Yedili

Mahalle kaldırımında, tebeşir halkasının içinde iki kişilik pis yedili. Tek cümlelik kural: **yerdekiyle aynı takımı ya da aynı sayıyı at, elini ilk bitiren kazanır.** Eğlence saldırıda: 7 çektirir, 7 ile karşılık verilince ceza büyür, sonunda biri hepsini alır. Dikey oynanır; el büyüdükçe kartlar satırlara dizilir.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | Meydan seçenekleri (tür, uzunluk), açılır “Ev kuralları” (tartışmalı altı kural), 5 kart sırtı, 3 sokak |
| `motor.js` | Kurallar. Çizim, ağ, saat içermez, Node'da çalışır: `kurallar`, `yeniEl`, `atilanlar`, `gecerli`, `uygula`, `gorus`, `kur`, `macSonu`, `istYaz` |
| `zeka.js`, `bot.js` | Bot ve otomatik oyuncu. Yalnız `gorus()` görür: kendi eli, yer, partnerin kart sayısı |
| `index.js` | Kayıt → kural → sunum kuyruğu, dokunuş, süre, atışma, ses, test kancaları |
| `tebesir.js` | Yere tebeşirle çizilen işaretler (istenen takım, surat, DUR, çizgiler): tek çizim çağrısı |
| `hud.js`, `style.css` | Levhalar, düğmeler, renk seçici, ceza rozeti, amaç kartı, el sonu sayımı |
| `sozler.js` | 16 an için hazır laflar ve tepki yelpazesi |

Kartlar `games/pisti/masa.js` ile çizilir. `createMasa(ctx, { ozel })` seçeneği başka oyunun kendi dokusunu, gölgelendirici ekini ve sahnesini vermesini sağlar; pişti bu seçenek olmadan eskisi gibi çalışır.

## Türler
| Tür | El | Kazanan |
|---|---|---|
| **Hızlı el** | 5'er kart | 1 / 2 / 3 el alan |
| **Mahalle maçı** | 7'şer kart; eli bitiren, karşıda kalan kartların puanını alır | 100 / 150 / 250 puan |
| **Cezalı** | 7'şer kart; 7 ile As birbirine eklenir; maç boyunca bir kez **Rövanş**: cezayı alırsın, aynısı partnerine de gider | 100 / 150 / 250 puan |

## Kurallar
* **7** çektirir (3). 7'ye 7 ile karşılık verilir, ceza büyür; karşılık veremeyen hepsini alır ve sırası geçer.
* **As** bir çektirir. **8** bekletir, sıra sende kalır. **Vale** her şeyin üstüne gider (Vale hariç) ve takımı seçtirir.
* Atacak kart yoksa bir kart çekilir; o kart uyuyorsa hemen atılabilir, uymuyorsa sıra geçer.
* **Tek!** İki kartın varken “Tek” düğmesine basıp atarsın. Unutursan kısa bir an açılır: sen “Tek!” demeden partnerin “Yakaladım!” derse iki kart çekersin.
* Son kart 7 ya da As ise ceza yine çekilir (“son darbe”) ve puana sayılır.
* Deste bitince yerdekiler karılır. El uzarsa puanı az olan alır.
* Kalan kartın puanı: As 11, 7 = 15, Vale 25, Kız ve Papaz 10, ötekiler sayısı kadar (`motor.js` `deger`).

**Ev kuralları** (Meydan'da, kapalı başlar): 7 kaç çektirir 2/3 · 7'ye karşılık var/yok · bekleten 8 / 10 / ikisi · As çektirir / renk seçer / düz · bir kart çek / bulana dek çek · “Tek!” cezası var/yok.

## Ağ ve senkron modeli
| Kayıt | Yazan | İçerik |
|---|---|---|
| `shared h/<el>/<n>` | sırası gelen | `{k, r, t, p}` atış (r: Vale'nin takımı, t: tek dedi, p: yalnız görüntü), `{c, v}` çekiş (v: Rövanş), `{g}` pas |
| `shared h/<el>/<n>` (tek anı) | kurucu | `{q: 'dedi' \| 'yaka' \| 'gecti'}` |
| `shared A.tk`, `B.tk` | sahibi | `{a: 'el:n', t}` düğmeye bastığı an; kurucu erken olanı seçer |
| `shared no` | kurucu | süren el |
| `shared A.d`, `B.d` | sahibi | sıradaki ele hazır |
| `state el`, `state rs` | iki taraf | kaldırılan kartın **yalnız yeri** (dağıtım sırası; eldeki dizilişten bilgi sızmaz), “renk seçiyor” |
| `send gaz` | iki taraf | gazoz tokuşturma (süs) |

Deste `ctx.seed` + el numarasından çıkar; şansı hakem verir, iki telefon aynı sonuca varır. Partnerin eli hep sırtı dönük çizilir; çektiği kart yalnız ondadır. Kart parmaktan çıkar çıkmaz uçar, ağ beklenmez.

## Kopma ve yeniden açılış
`motor.kur` eli kayıtlardan baştan kurar, kartlar yerine oturur; sayımda kapandıysa sayım açılır. Hamle süresi 25 sn, son 6 sn'de uyarı; dolunca makul kart kendiliğinden atılır, ceza varsa alınır.

## El ergonomisi
* 8 karta kadar tek yelpaze, 18'e kadar iki, 27'ye kadar üç, sonrası dört satır. Her satırda kartın sayısı ve takımı görünür; 360×640'ta 32 kartla da.
* Atılabilenler parlar, ötekiler hafif kararır. Dokununca kart öne çıkıp büyür; satırda parmağını gezdirerek seçersin. Atış: yukarı **fırlat**, **iki kez dokun** ya da yere dokun. Desteye ya da “Kart çek”e dokunmak çeker.
* **Diz** takıma göre ↔ sayıya göre dizer (hatırlanır).
* Sıra gelmeden kaldırılan ve ikinci kez dokunulan kart, sıra gelince kendiliğinden gider.

## Ceza anı
Ceza kartları desteden çıkıp kurbanın önünde havada bekler, rozet büyür, ışık kızarır. Alınca kartlar tek tek ele çarpar (ses her kartta tizleşir), 6 ve üstünde iki telefonda da büyük yazı, titreşim, trombon ve laf seçenekleri gelir. Çektirende konfeti, çekende ağlayan tebeşir surat olur.

## Bot
**Kolay** çoğu zaman ilk uyan kartı atar, “Tek!”i unutur. **Orta** özel kartını saklar, çok kartı olduğu takımı ister. **Zor** görmediği kartlardan olası dağılımlar kurup elin devamını dener. Düşünme süresi insan gibidir: açık hamlede kısa, ceza ya da Vale'de uzun; kartını kaldırıp vazgeçebilir. Benzetimde orta kolayı %56, zor ortayı hızlıda %58, cezalıda %63 yener.

## Sanat ve ses
Deste, “Pis Yedi” karakteri, levhalar ve tebeşir çizimleri özgündür (`tools/uretim/yedili/kart.mjs`, `glif.py`, `tebesir.py`). Dört takım dört renktir: maça lacivert, kupa kırmızı, sinek yeşil, karo turuncu. Sokak Blender'da modellendi (`zemin.py`), kamerası oyunla aynıdır. Menü adası ve şerit `afis.py` ile gerçek desteden çizilir. Sesler `ses.py` ile sentezlenir, müzik `muz.py` ile kesilip döngüye alınır. Kaynaklar `assets/games/yedili/CREDITS.json`.

## Akıcılık
Kartların hepsi tek örneklemeli ağdır. Hareket süreye bağlıdır, 60/90/120 Hz'de aynı hızdadır. Hiçbir şey kımıldamıyorsa kare çizilmez (`ozel.uyku`), telefon ısınmaz. Gölgelendiriciler yüklemede ısıtılır; oyun sırasında derleme olmaz.

## Test
`view.test`: `autoplay(on)`, `durum()`, `konumlar()`, `atilan()`, `yavas(k)`, `ornek(n)` (eli n karta doldurur), `olcum()`. `node tools/test-oyunlar.mjs yedili` dört türü iki telefonda bitirir.
