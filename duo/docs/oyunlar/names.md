# İsim Şehir (`names`)

Harfi makine çeker, ikiniz aynı anda yazarsınız, ilk bitiren “DUR!” der. Sonra cevaplar sütun sütun açılır; sözlüğün bilmediği cevaba partner karar verir. Kod: `web/js/games/names/`, görsel ve ses: `web/assets/games/names/`.

## Kurallar
1. **Harf.** Kol iki oyuncu arasında dönüşümlüdür: biri çeker, öbürü durdurur. Harf maçın tohumundan bellidir, dokunma anı sonucu değiştirmez. Herkesin maç boyunca **bir vetosu** vardır (“Bu harfi istemem”).
2. **El sürprizi.** Makinenin alt penceresi o elin kuralını açar (aşağıda). İlk el hep klasiktir; son el hep çift puandır ve sütunu **geride olan** seçer (eşitlikte harfi durduran). Fark 60 ve üstüyse o sütun **üç** kattır: son ele kadar umut biter gibi olmaz.
3. **Yazma.** 5–8 sütun, sütun başına 20/14/9 saniye. Bütün sütunlar **kurala uygun** dolunca “DUR!” açılır (yanlış harf, yasak harf ve kısa cevap kırmızıdır, düğmeyi açmaz: rastgele tuşlayıp partnerin süresi kesilemez); ilk basan herkese **10 saniye** bırakır. İkisi de basarsa el hemen biter.
4. **Aynı kafa mı?** (`tah`, en çok 11 sn) Herkes kendi kâğıdına bakar, partneriyle aynı şeyi yazdığını düşündüğü **bir** sütuna kalp koyar ya da “Bu el yok” der. Yanılmak puan götürmez. Tahmin açılışta kartın üstünde kalp olarak durur; tutarsa “KALP KALBE!” ve +15. Böylece aynı cevap (5) tahminle birlikte tek başına bulmak (20) kadar değerlidir: özgün mü yazayım, onun yazacağını mı?
5. **Açılış.** Sütun sütun: iki kart açılır, damga vurulur, puan yukarı uçar.
6. **Oylama.** Listede olmayan cevap partnere sorulur: “Var öyle bir şey” / “Yok artık!” (16 sn, susan onaylamış sayılır). Cevap sahibi hazır sözlerle savunur ya da maçta bir kez **yemin eder**: cevap kesin sayılır. İkisi de aynı bilinmeyen cevabı yazdıysa oylamasız geçer.
7. **Karne.** El toplamı, öğretmenin elde olanlara göre yazdığı kırmızı not (`NOTLAR`), tertemiz defter ek puanı, genel durum. İkisi de hazır deyince (en çok 14 sn) yeni el.

### Puan
| Durum | Puan |
|---|---|
| Sütunda geçerli tek cevap | 20 |
| İkisi de geçerli, farklı | 10 |
| İkisi de geçerli, aynı | 5 |
| Boş, yanlış harf, kısa, reddedilmiş | 0 |
| Aynı cevap ve sütuna kalp koymuş | +15 (kalbi koyana) |
| İlk “DUR!” diyen ve bütün cevapları sayılan (tertemiz) | +10 |

Çift sütunda ilk üç satır iki katıdır. Kazanan toplam puanı yüksek olandır; eşitlik beraberedir.

### El sürprizleri
| Kural | Etkisi |
|---|---|
| En az 4 harf | kısa cevap sayılmaz |
| Ters sıra | son sütundan başa yazılır, üsttekiler kilitlidir |
| Çift puan | bir sütun ×2 |
| Joker | bir cevabın harfi serbest (yazma çubuğundaki yıldız) |
| Şimşek | süre ×0,58 |
| Boy ölçüsü | ikisi de geçerli ve farklıysa uzun yazan +5 |
| Yasak harf | bir ünlü ya da R, L cevaplarda geçemez; harf, üç aday harfte de her sütuna en az iki cevap kalacak biçimde seçilir |
| Zincir | her cevap bir önceki sütundaki cevabın son harfiyle başlar (boşsa elin harfi, Ğ yerine G); süre ×1,2. Altın harf sıradaki harfi gösterir |

### Kurulum (`levels.js`)
El sayısı 3/5, kalem hızı, sürprizler açık (ilk el sade) / dolu dolu (ilk elden) / kapalı. `extra`: üç hazır sütun takımı ya da on sütundan 5–8 tanesi (`params.kat`, `kat.js` temizler).

### Sizin sözlüğünüz
Partnerin **oyla** onayladığı kelime çiftin kalıcı kaydına girer (`g/names/soz/<kategori>` = `{anahtar: yazılış}`) ve sonraki maçlarda doğrudan geçerlidir. Kurulum ekranından silinebilir. Yeminle ya da partner susunca geçen kelime o el sayılır ama sözlüğe yazılmaz. Botla oynarken yazılmaz. Maçın ilk kabulü albüme bir anı ekler.

## Denetim (`kural.js` → `denetle`)
`sozluk.check` sonucu şu durumlara iner: `ok`, `sor` (partnere), `harf`, `kisa`, `yasak`, `bos`, `ayip`. Yazarken yalnız ilk harf, yasak harf ve uzunluk uyarısı verilir (`ilkHarf`: S ile “sahin” yazana “Bu Ş ile başlıyor” der). Sözlükte olmayan yaygın cevaplar (Side, Kore, Alya…) `kural.js` `EK` listesindedir. Sözlük uzun metinde iki harfe kadar düzeltir; harf farkı (Türkçe işaretler hariç) birden çoksa düzeltme kabul edilmez, partnere “Yoksa Kına Çiçeği mi?” ipucuyla sorulur. Yazılan söz harfi harfine başka bir sütunun cevabıysa da (hayvana “Paris”, ülkeye “Konya”) düzeltilmez, sorulur.
Harf havuzu seçili sütunların hepsinde en az 3–4 cevap bulunan harflerdir; kolay harfler dörtte üç ağırlıkla gelir, bir maçta harf tekrar etmez.

## Ağ ve senkron
Ekran her an ortak kayıttan ve `ctx.time()`’dan kurulur; kalıcı olay mesajı yoktur. `f` değişince sahne `ac(f)` ile baştan kurulur, yani yeniden açılışla olağan geçiş aynı yoldur.

| Anahtar | Yazan | İçerik |
|---|---|---|
| `f` | kurucu | şu anki adım `{n, ad:'mak'|'yaz'|'tah'|'ac'|'ara', r:el, k:sütun, t:başlangıç}` |
| `kol/<el>/<rol>`, `hd/<el>/<rol>`, `vt/<el>/<rol>` | rolün kendisi | kol, durdurma, veto anları. Süre dolarsa kurucu kendi anahtarına yazar; en erken an geçerlidir |
| `cs/<el>` | geride olan (süre dolunca kurucu) | çift puan sütunu |
| `d/<el>/<rol>` | rol | taslak `{y:[…], j:joker}`, en çok 0,7 sn’de bir |
| `b/<el>/<rol>` | rol | “DUR!” anı |
| `c/<el>/<rol>` | rol | son cevaplar; süre dolunca bir kez |
| `s/<el>` | kurucu | denetlenmiş hücreler |
| `ka/<el>/<rol>` | rol | kalp konan sütun `{k}`, −1 yok |
| `o/<el>/<k>/<rol>`, `y/…`, `sv/…` | rol | oy, yemin, savunma |
| `p/<el>/<k>` | kurucu | puan ve damga anı |
| `hz/<el>/<rol>` | rol | karnede hazır |

* `ctx.state('p')`: partnerin etkin sütunu, sütun başına **harf sayısı**, yazıyor mu. Cevap metni yazma sırasında partnerin ekranında hiç gösterilmez. `ctx.state('k')`: kolun çekilme miktarı (canlı izlenir).
* **Gecikme:** Harf makinesinin bütün hareketi ortak saatten hesaplanır. “DUR!” anı basanın kendi saatidir. Kurucu cevapları bitişten sonra 3,5 sn bekler; gelmezse taslağı kullanır.
* **Kopma:** Oyun durur. Yeniden açan telefon taslağından ve `f`’den sürer; saatin birkaç saniye geri sarması yalnız süreyi uzatır.

## El ergonomisi ve klavye (`defter.js`)
* Tek bir gerçek `<input>` vardır ve hep odaktadır; satır değişince değeri değişir. Klavye kapanıp açılmaz. Düğmeler `mousedown`’u engeller, odak kaçmaz.
* `yerlesim()` ekranı **klavye üstünde kalan alana** göre kurar ve son klavye yüksekliğini telefonda saklar (`klavyeY`). Klavye açılıp kapanınca hiçbir satır yer değiştirmez. Alan darsa (360×640) satırlar iki sütuna geçer.
* Enter ya da ok sıradaki boş sütuna gider; hepsi doluyken ok düğmesi “DUR!” olur. Yanlış ilk harf anında söylenir, sözlük bilgisi verilmez.
* Klavye kapalıyken altta büyük “DUR!” düğmesi ve “Klavyeyi aç” durur.

## Dosyalar
`index.js` giriş ve sahne geçişi · `akis.js` ortak kayıt, hakemlik, yazma kapıları · `kural.js` saf kurallar · `kat.js` sütunlar · `makine.js` / `defter.js` / `acilis.js` sahneler · `beyin.js` insan gibi oynayan oyuncu (bot ve `test.autoplay`) · `bot.js` · `sozler.js` atışma, tepkiler, savunmalar · `ses.js` · `ikon.js` · `style.css`, `kurulum.css`.

## Bot
Cevaplarını `sozluk.ornek`’ten alır, harf harf yazar, bazen boş bırakır, yazım yanlışı yapar, bazen uydurur (“Kapı kuşu”) ve savunur. İnsanın cevaplarını görmez; yalnız oylamada açılan cevaba bakar. Zorluk: düşünme süresi, yazma hızı, boş ve uydurma oranı, oylamadaki hoşgörü.

## Atışma
19 an (`basla harf zor veto dur bos tek ayni kalp kalpyok sorgu kabul red yemin tertemiz elim yakala sonel berabere`; sonuç ekranı ortak sözleri kullanır), 8 tepki sözü, kategori başına 4 savunma. “DUR!” sonrası söz şeridi defterin ilk satırına çıkar, harfi ve sayacı örtmez; ve partnere karşılık şeridi açılmaz.

## Test
`view.test.autoplay(on, 'kolay'|'orta'|'zor')` gerçek giriş olaylarıyla yazar. `test.S` akış, `test.f` şu anki adım.
