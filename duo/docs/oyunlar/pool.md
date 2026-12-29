# Bilardo (pool) — Sekiz Top

Dikey masada, iki telefonla sırayla oynanan bilardo düellosu. Dosyalar `js/games/pool/`, varlıklar `assets/games/pool/` (≈1,7 MB).

## Modlar ve seçenekler (`levels.js`)
| anahtar | değerler | anlamı |
|---|---|---|
| `tip` | `8` / `9` / `h` | 8 Top, 9 Top, Hüner (tek vuruşluk numaralar) |
| `tur` | 1 / 3 / 5 | en çok kaç el (1, 2, 3 el alan kazanır); Hüner'de 4 / 8 / 12 numara |
| `nisan` | `uzun` / `normal` / `usta` | uzun: topun bütün yolu ve bant dönüşü; normal: kısa yön çizgisi; usta: yalnız ıstakanın ucu |
| `muz` | `acik` / `kapali` | muziplikler |

Istaka (6 görünüm) ve çuha (Zümrüt, Gece, Nar) her telefonda ayrı seçilir: `local 'pool/istaka'`, `local 'pool/cuha'`. Partner senin ıstakanı görür, çuhayı kendi seçtiği renkte görür.

## Kurallar (`kural.js`)
**8 Top.** Masa açılıştan sonra açıktır; açılış dışında kurallı sokulan ilk top grubu belirler (1–7 düz, 9–15 çizgili). Kendi topunu sokan devam eder. Grubu biten siyaha oynar ve **cebi söyler** (cebe dokunur; dokunmazsa nişana en yakın cep seçilir).
* Eli kazandıran: siyahı söylenen cebe kurallı sokmak.
* Eli kaybettiren: siyahı erken sokmak, başka cebe sokmak, beyazla birlikte ya da faulle sokmak. Açılışta giren siyah ayak noktasına geri konur, kaybettirmez.

**9 Top.** Önce hep masadaki en küçük numaraya değilir. 9'u kurallı vuruşla (kombo ve açılış dahil) sokan eli alır; faulle giren 9 geri konur.

**Hüner.** 34 hazır diziliş, her biri 1–3 puan. Aynı numarayı iki oyuncu da birer kez dener, başlayan her numarada değişir. Eşitlikte bir “altın numara” daha açılır.

**Faul** (rakibe top elde): beyaz cebe girdi, hiçbir topa değmedi, önce yanlış topa değdi, temastan sonra ne bant ne cep, açılışta dörtten az top banda değdi, 30 saniye doldu. Boşa giden açılışta (faul, giren top yok, dörtten az top banda değdi) toplar yeniden dizilir ve açılış rakibe geçer. Saat, vuruş sonrası anlatım bitince işler. Süre dolduğunda güç kolu çekiliyse vuruş o güçle yapılır, faul olmaz.

## El ergonomisi
* **Nişan:** masanın her yerinde parmağı gezdir; çizgi beyazın çevresinde parmağın döndüğü kadar döner. Parmak beyazdan uzaksa hareket kendiliğinden incelir, 80 px'ten yakında ise yavaşlatılır. Bir noktaya dokunmak oraya nişan aldırır.
* **Güç:** sağ kenardaki kolu aşağı çek, bırak. Kol nereden tutulursa tutulsun dibe varınca güç %100 olur (yol en az 150 px); başparmak yukarı uzanmak zorunda kalmaz. %4'ün altında bırakmak vuruşu iptal eder. Kolda her adımda hafif titreşim.
* **İnce ayar:** alttaki teker, piksel başına 0,03°. Nişan incelirken temas noktasını büyüten mercek açılır.
* **Falso:** sol alttaki beyaz topa dokun, büyüyen topta noktayı seç.
* **Top elde:** beyazı tutup sürükle; başka topun içine ya da bandın üstüne bırakılamaz.
Bütün kumandalar başparmak bölgesinde ve en az 44 px; sağ üst 64×170 px kabuğa boş bırakılır. İlk oyunda kısa ipuçları yalnız gerektiği anda çıkar ve yapılınca kaybolur (`local 'pool/ogr/*'`).

## Fizik (`fizik.js`)
DOM'suz saf modül, SI birimleri, sabit adım. Kayma → yuvarlanma geçişi, yuvarlanma sürtünmesi, üst/alt/yan falso, bantta falsoyla açı değişimi, toplar arası küçük sürtünme kayması (throw), köşeli cep ağızları ve yarım çevrilme. Yol hesabı yalnız `+ − × / √` kullanır. `vurus()` son konumları, olay listesini (`t` top, `b` bant, `c` cep) ve 60 Hz görüntü karelerini (konum + dönüş) verir; ekrandaki toplar bu karelerdeki dönüşle gerçekten yuvarlanır.

## Ağ ve eşitleme modeli (`mac.js`)
* Maç, ortak kayıttaki sıralı bir **olay günlüğüdür**: `e/0`, `e/1`, … Durum her zaman bu günlüğün saf bir fonksiyonla katlanmasıdır (`isle(D, e)`), ayrıca saklanmaz.
* Her olayı tek taraf yazar: vuruş (`v`) ve süre dolması (`s`) sırası olanın, sonraki el (`y`) kurucunun. Çakışma olmaz.
* `v` olayı yön (1e-7 tam sayı), güç, falso, beyazın yeri, söylenen cep ile birlikte **vuranın hesapladığı son konumları ve özeti** taşır. Öteki telefon aynı fiziği oynatır, vuruş bitince vuranın son konumlarına oturur; kural kararı da bu özetten verilir. Yani iki telefon asla farklı sonuç göremez.
* **Canlı izleme:** nişan, güç, falso, beyazın yeri ve cep `ctx.state('n')` ile akar, karşıda yumuşatılarak çizilir. Kaybolan paket önemsizdir.
* Bekleyenin tahmini `t/<olay no>` anahtarında durur (`e` girer, `h` kaçar); yalnız sırası olmayan taraf yazar. Doğruluğu günlükten hesaplanır (`Mac.bildi`, `Mac.falci`), yeniden açılışta kaybolmaz.
* Muziplik `ctx.send('muz')`; hakkın kullanıldığı `z/<rol>/<el>/<ad>` anahtarında durur.

### Kopma toleransı
Sayfa yenilenince ya da uygulama kapanıp açılınca günlük sessizce baştan katlanır ve oyun aynı vuruştan sürer; el arası ve maç sonu ekranları da kaldığı yerden devam eder. Kısa kopmada kabuk oyunu duraklatır; saat `ctx.time()` ile çalıştığından kimsenin süresi yanmaz. Geride kalan telefon biriken vuruşları hızlı oynatır.

## Bot (`zeka.js`, `oyuncu.js`)
Aday vuruşları geometriden çıkarır, en iyilerini aynı fizikte dener; sokma olasılığını ve beyazın kalacağı yeri tartar. Zorluk = el titremesi + güç hatası + konum düşünme payı + savunma eğilimi.
| düzey | el titremesi | ıstaka |
|---|---|---|
| kolay | 1,15° | Gül Kurusu |
| orta | 0,5° | Gece Yarısı |
| zor | 0,2° | Ejder |

Bot da canlı nişan yayınlar: düşünür, çizgiyi gezdirir, kolu çeker. `test.autoplay(on, {zor, hiz})` aynı oyuncuyu insan yerine oynatır.

## Atışma ve muziplik (`sozler.js`)
26 an, 245 söz: açılış, bomba açılış, sokma, ikili, banko, kombo, seri, kaçırma, kıl payı, hediye, beyazı düşürme, faul, süre, siyaha kalma, siyahı kaçırma, erken siyah, kazanma, masayı silme, numara, muziplik, bekletme, doğru tahmin, boşa giden açılış.
**Girer mi, kaçar mı?** Sıra partnerdeyken her vuruş için bir tahmin yapılır; seçim vuranın ekranında rozet olarak görünür (“Kaçar diyor”), vuruştan sonra “Bildi!” ya da “Tutmadı” olur. Üç doğru tahmin, harcanan muziplikleri geri verir; toplamlar maç sonu tablosunda yazar. Bot da iddiaya girer.
Sıra partnerdeyken el başına birer kez: **Öpücük** (masaya ruj izi), **Işığı kıs** (lamba 2,6 sn kısılır), **Kediyi sal** (kedi masadan geçer). Hepsi yalnız görüntüyü etkiler, toplara dokunmaz.

## Arayüz bileşenleri
`hud.js`: oyuncu plakaları (süre halkası, kalan toplar, el puanı), durum satırı, güç kolu, falso topu, ince ayar tekeri, tahmin ve muziplik düğmeleri, tahmin rozeti, mercek, el sonu kartı, numara kartı, ipuçları.
`sahne.js`: three.js sahnesi. Masa, Blender'da ışıklandırılıp üç çuha renginde fırınlanmış tek dokudur (`masa-*.webp`); toplar tek çizimde (instanced) gölgelendirici küreler, gölgeler ve parıltılar gerçek zamanlıdır. Siyah, 9 ya da numara topu cebe giderken kamera yaklaşır, zaman yavaşlar.

## Sınırlar
Masse ve sıçratma yok (ıstaka hep yatay). 9 topta “push out” ve üç faul kuralı yok.
