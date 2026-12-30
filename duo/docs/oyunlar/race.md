# Gece Sürüşü (race): teknik ve tasarım notu

İki telefon, iki araba, neon bir gece. Seviye yok: zorluk ve pist seçilir, kapışılır. Gaz otomatiktir; oyuncu yön verir, drift yapar, nitro basar, rakibini iter.

## Kurallar
- **Yarış:** 8 pist. Dördü tek yön (Sahil Otoyolu, Boğaz Köprüsü, Dağ Virajları, Fırtına Geçidi), üçü 3 turluk (Neon Çarşı, Liman, Yeraltı Halkası), biri 2 turluk (İki Yaka Turu).
- **Seçenekler:** `zorluk` kolay/orta/zor, `tur` 1/3 (üçte iki alan kazanır), `silah` var/yok, `pist` kimliği ya da `rastgele` (dizide her yarış başka pist). Hepsi `setup/race` altında saklanır ve `ctx.params` ile gelir.
- **Nitro:** drift, kıl payı geçiş, rüzgâr izi, tüpler ve başarılı itişle dolar. Basılı tutulur ya da ekrana çift dokunulur.
- **Drift:** virajda direksiyonu sonuna kadar çekmek başlatır, bırakmak itiş verir (üç kademe). İç kenara yaklaşınca araç çizgiyi izler; tam kırık tutan acemi duvara girmez.
- **Temas:** yandan omuz, arkadan tampon, döndürme, duvara yapıştırma.
- **Rövanş:** sert darbe yiyen 14 saniye borçludan alacaklıdır, partnerin ad etiketi altın olur. Bu sürede karşılık veren nitro kazanır; karşılık alan da yeniden alacaklı olur.
- **Korna:** tuzak düğmesi boşken kornadır. Partner düdüğü uzaklığa göre duyar, etiketi ya da aynası “Dıt dıt!” der, farlar selektör yapar.
- **Dokunulmazlık:** kaza, yeniden yükleme ya da uzun sessizlik sonrası yanıp sönen araçla temas olmaz (iki yönlü).
- **Tuzaklar:** EMP, yağ, kalkan, çengel, öpücük sisi. Öndekine savunma, geridekine yakalama ağırlıklı çıkar.
- **Zorluk:** hız, trafik sıklığı, sürüş yardımı, geride kalana destek ve kutu bolluğu değişir. Polis ve engel orta ile zorda, ters yönden gelen araç yalnız zorda vardır.

## Kazanma ve kaybetme
Süre her telefonun kendi oyun saatindeki çizgi geçişidir (kare arası pay düşülür). Küçük süre kazanır. İlk araç bitirdikten 22 saniye sonra hakem yarışı keser, yetişemeyenin kartında “Yolda kaldı” yazar. 0,35 saniyenin altı foto finiştir: kare, hakemin iki süresinden kurulur, kurucunun telefonu yeni en yakın farkı albüme koyar.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | kurulum seçenekleri, pist kartları, garaj düğmesi |
| `garaj.js`, `menu.css`, `skins.js` | üç boyutlu garaj, 12 boya (anahtarlar `g/race/skinA`, `skinB`, `own/<id>`; mağaza da kullanır) |
| `data.js`, `track.js`, `gen.js` | pist tarifi, eğri, tohumdan trafik ve kutu dizilişi |
| `core.js` | bütün kurallar ve hakemlik. Çizim bilmez, Node'da çalışır |
| `auto.js` | otomatik sürücü: bot ve testler |
| `world.js`, `geo.js`, `glsl.js`, `actors.js`, `carmodel.js` | dünya, nesneler, araçlar, parçacıklar, kamera |
| `hud.js`, `kart.js`, `harita.js`, `style.css` | gösterge, yarış arası kart (süreler, üç kıyas, sıradaki pist), mini harita |
| `sozler.js` | 21 atışma anı (`ben` ve `o`) ve 8 hazır söz |
| `sound.js`, `index.js` | motor sesi; dokunuş, olay → görüntü/ses/titreşim, ipuçları, bot, test kancaları |

Araba `assets/games/race/car.glb` özgün modeldir, marka taşımaz. Kaynağı `tools/uretim/race/car.py`; dosyada yakın ve uzak (36 metreden sonra) gövde ile teker ayrı durur. Boya, cam, far, jant, egzoz bölgeleri köşe özniteliğiyle (`ma`) ayrılır, hepsi tek çizimdir.

## Çizim ve akıcılık
- **Yol hiç yeniden kurulmaz.** Pistin omurgası `trk`, zemin yükseklikleri `gtx` dokusundadır; şeritler durağan geometridir, ilerleme tek uniform'dur (`tp.x`). Yansımalar (korkuluk neonu, lamba, tabela, kemer, stop, egzoz) yol gölgelendiricisinde hesaplanır, ikinci çizim yoktur.
- **Çevre nesneleri 24 metrelik dilimlerle** girer ve çıkar; karede en çok bir dilim, yalnız değişen örnek aralığı yüklenir. Kare başına yükleme 3–4 KB'tır, bütçeyi bozma.
- **Renkli ve renksiz örnekli ağlar ayrı malzeme kullanır** (`prop`, `propC`; gövde ve teker de öyle). Tek malzeme iki türe hizmet ederse three her karede programı yeniden arar.
- **Isıtma:** `world.isit` ve `act.isit` her havuzu `stage.warm()` sırasında görünür yapar; oyun içinde program derlenmez. Çok yarışlı maçta bütün pistlerin gökyüzü baştan kurulur, sıradaki pistin omurgası ve ufku kart açıkken `world.hazirla` ile küçük adımlarla hazırlanır.
- **Sıradaki pist** sonuç kartı açıkken dilim dilim kurulur (`world.hazirla`); yavaş telefonda iş bitene dek kart en çok 5 sn daha kalır (`hzr`), öteki telefon hazır haberini bekler.
- **Zaman:** adım değişkendir (kare başına bir, uzun karede bölünür), saat yumuşatılır, bütün yumuşatmalar `yak(k, dt)` ile üsteldir. 60, 90 ve 120 Hz'de aynı sürüş çıkar; sabit kare varsayımı ekleme.
- **Yazı az tutulur.** Küçük kazançlar (kıl payı, drift, kestirme) yazı yerine nitro halkasını parlatır (`hud.kazan()`); aynı anda tek yazı görünür. Gösterge konumları `transform` ile, yalnız değişince yazılır.
- `view.skor()` maç içindeki yarış sayısını kabuğa verir: pes edince sonuç ekranında görünür.

## Ağ ve senkron
Her telefon yalnız kendi aracını hesaplar; rakip, pist eğrisi üzerinde öngörülür.

| Kanal | Yazan | İçerik |
|---|---|---|
| `state 'c'` | iki taraf | `[yarış, saat, s, x, hız, yanal hız, yükseklik, bayraklar]` |
| darbe iletisi | vuran | yarış, kimlik, tür, yön, şiddet, döndürme. Vuran anında görür, yiyen kendi aracına uygular; kimlik ikinci kez işlenmez. Kimlik sayacı her açılışta rastgele bir yerden başlar: yarış ortasında uygulamasını yeniden açanın darbe ve tuzakları “görülmüş” sayılmaz |
| `fx`, tuzak iletileri | iki taraf | dönme, duvar, tuzak kullanımı, kalkan |
| `shared A.f<n>`, `B.f<n>` | sahibi | bitiş süreleri |
| `shared res` | kurucu | yarış sonuçları; iki ekran da buradan okur |
| `shared A.r`, `B.r`, `g<n>` | sahibi / kurucu | sonraki yarışa hazır, ortak başlama anı |
| `shared A.k`, `B.k` | sahibi | konum, nitro, tuzak, tur (0,6 saniyede bir) |

Aynı tohum iki telefonda aynı trafiği ve kutuları kurar. Dizideki her yarışın tohumu ayrıdır.

## Kopma toleransı
- 1,1 saniyeden uzun sessizlikte partnerin aracı yolunda sürüyor sayılır ve hayalet olur (temas yok).
- Kısa kopmada iki taraf da sürer, bağlantı gelince konumlar yakınsar.
- Yeniden yüklenen telefon son kayıttan, kısa süreli dokunulmazlıkla döner. Yarış arasında yüklenirse sıradaki yarışa katılır.
- Bitiş süreleri ve sonuç `shared` içinde olduğundan kaybolmaz.

## El ergonomisi
Parmak ekranın neresine değerse orası direksiyonun ortasıdır. Nitro sağ altta, tuzak ya da korna sol altta, başparmak yayında. İpuçları parmağın altında kalmasın diye üstte, söz şeridinin altında çıkar. Parmağı aşağı çekmek frendir. Sağ üst köşe (duraklat, tepki, mikrofon) çekirdeğe aittir, boş bırakılır: süre sıranın yanında, ayna onun sağında durur.

## Ekran öğeleri
Fark göstergesi ve ilerleme çizgisi, sıra, tur ya da kalan yol, geri görüş aynası, son 520 metrede kafa kafaya giderken kalp atışı, ekran dışı oku, ad etiketi, tuzak düğmesi, nitro halkası, hız, başlangıç ışıkları, atışma şeridi. Bitiren, partnerini canlı izler. İpuçları ilgili an geldiğinde bir kez çıkar (`ipucu/<rol>/<ad>`).

## Kayıtlar
En iyi tur ya da süre: `g/race/iyi/<pist>/<zorluk>/<A|B>`. En yakın foto finiş: `g/race/foto`.

## Test
`view.test.autoplay(true, 'kolay'|'orta'|'zor')` aracı otomatik sürer. `core.js` ile `auto.js` tarayıcısız çalıştığı için gecikme, kayıp ve yeniden yükleme senaryoları Node'da oynatılabilir.


## Denge ölçümleri (`core.js` + `auto.js`, Node)
Orta zorlukta iki orta sürücü: yarış 106 sn, 12 lider değişimi, 16 vuruş, 1,5 duvara yapıştırma. 60 ve 120 Hz'de aynı (106 / 107 sn). Geride kalana destek hızda en çok %9 × `rubber`, 60 metreden sonra nitro da daha hızlı dolar. Botlar: orta acemiyi 32 yarışta 25, zor ortayı 24 kez yener. Acemi bot arada dalıp yolu geç görür (`dal`).
