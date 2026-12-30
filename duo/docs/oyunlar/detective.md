# Dedektif

İki kişilik ortak polisiye. İki telefon, iki yarım gerçek: birinin gördüğünü öteki görmez, dosya ancak konuşarak kapanır. 50 dosya, 5 bölüm. Eski “Gizem Odası”nın yerini alır; ondan alınan hiçbir şeye çalışma anında bağlı değildir.

Kod: `web/js/games/detective/` · Sanat: `web/assets/games/detective/` (bkz. `docs/DEDEKTIF_SANAT.md`) · Vaka yazımı: `docs/DEDEKTIF.md`

| Dosya | Görev |
|---|---|
| `core.js` | Saf kurallar: adımlar, deliller, sorgu, pano, suçlama, güven, yıldız. `hakem(X)` yalnız patron telefonda döner. Node’da da çalışır |
| `index.js` | Oyun yaşam döngüsü, yer geçişi, kayıt, Atışma şeridi, sonuç, test kancaları |
| `hikaye.js` `masa.js` `scene.js` `exam.js` `iz.js` `sorgu.js` `pano.js` `suc.js` | Ekranlar: açılış/ara/itiraf, masa, olay yeri, elle inceleme, iz çizimi, sorgu, pano, suçlama |
| `lab/` | 10 laboratuvar: kurallar `index.js`, görünüm `gorsel.js`, çizim `cizim.js`, ses kaydı `ses.js` |
| `agent.js` | Yardımcı ortak (bot) ve otomatik oyuncu |
| `ui.js` `simge.js` `sozler.js` `style.css` `a/` | Ortak arayüz, simgeler, Atışma sözleri, görünüm, yazı tipi ve doku |
| `levels.js` `menu.js` `rutbe.js` | 50 bölüm, arşiv ekranı, rütbeler |
| `cases/cNN.js` `cases/index.js` | Vakalar ve arşivin yüklediği küçük özet (**üretilir**) |
| `validate.mjs` `build-index.mjs` `plan.mjs` `kucuk.mjs` | Geliştirme araçları; oyun bunları yüklemez |

## Akış ve asimetri

Açılış → masa → olay yeri, laboratuvar, sorgu (ikisi birlikte seçer) → kanıt panosu → suçlama → itiraf → “Dosya notu”.

- **Olay yeri:** listedeki bazı eşyaların adını yalnız ortağın bilir, eşyayı yalnız sen görürsün. A’da fener, B’de mor ışık. Karanlık sahnede A’nın feneri B’nin ekranını da aydınlatır. Basılı tutmak ortağa yer gösterir. Üst üste boş dokunuş merceği 3 saniye buğular.
- **Laboratuvar:** parmak izi, DNA, yırtık belge, ses kaydı, şifre, zaman çizelgesi, ayak izi, kamera, zehir, otopsi. Sonuç ikisi aynı yanıtı seçince çıkar.
- **Sorgu:** Sorgucu konuyu ve üslubu seçer (nazik, sert, blöf); Gözlemci yüzü, nabzı ve ses gerilimini izler, işareti yakalar; yakaladığı her işaret harcanan sabırdan bir puanı geri verir. Alttaki Nazik, Sert, Blöf düğmeleriyle Sorgucuya yaklaşım fısıldar: o düğme öteki telefonda ışıldar. Roller sorgudan sorguya değişir. “Yalan!” denince ikisi aynı delili seçmelidir. Sabır bitince avukat gelir.
- **İlk his:** ilk sorgudan sonra her oyuncu gizlice bir ad yazar; panoya kadar değiştirebilir. Zarflar kapanış kartında açılır, bilene 150 puan.
- **Pano:** her şüpheli için sebep, araç, fırsat; her masuma onu aklayan delil. Denetimde bütünüyle doğru çıkan satır yeşil mühürlenir ve kilitlenir.
- **Suçlama:** ayrı ayrı karar, sonra kartlar açılır. Kişi, sebep ve kilit delil aynı olmadan gönderilmez.

## Güven, yıldız, ipucu

Güven 5. Yanlış kanıt, laboratuvarda ya da panoda ikinci yanlış (panoda yanlış sayısı önceki denetime göre azaldıysa ceza yok), avukat, yanlış sebep/delil 1; yanlış kişi 2 götürür. İlk sıfırda müdür son uyarıyı verir (güven 2), ikincisinde dosya alınır; ilerleme silinmez, masadan sürer.

Yıldız puanı: güven kaybı (≤1: 2, ≤3: 1), ipucu (≤2: 2, ≤5: 1), süre (≤hedef: 2, ≤1,6×hedef: 1). 5+ puan ve yanlış suçlama yoksa 3 yıldız; 3+ puan 2 yıldız; son uyarı alındıysa 1. İpucu üç kademelidir, kademeyi iki oyuncu ortak açar.

Bölüm kapıları: 0, 10, 24, 40, 58 yıldız. Rütbe toplam yıldıza bağlıdır (`rutbe.js`).

## Eşitleme

Bütün kalıcı durum `ctx.shared` içindedir; ekranlar ondan yeniden kurulur. Kararı patron telefondaki `hakem` verir, bu yüzden kopma ve geri dönüş özel iş istemez.

| Anahtar | İçerik |
|---|---|
| `hz` | tohum ve saat tabanı |
| `yer` | açık ekran: `acilis masa suc son` ya da adım kimliği |
| `ok.<yer>.<rol>` · `bit.<adım>` | hazır işareti · adımın bittiği an |
| `f.<sahne>.<k>` · `x.<delil>` · `hg.<sahne>` | bulan ve an · incelendi · parlayan ipucu |
| `l.<lab>.*` | laboratuvar durumu (`p.A/B` seçim, `n` tur, `y` yanlış, `ok`, `v.*` ayar, `k.*` parça, `s` sıra, `h` harf, `t` tüp) |
| `q.<sorgu>.l / .sw / .av / .w` | sorulanlar · yer değişimi · avukat · sabır cezası |
| `c.<ifade>` · `y` `y.A` `y.B` · `iz.<ifade>.<rol>` | çürütüldü · yüzleştirme ve gösterilen deliller · gözlemci işareti |
| `p.<kişi>.<sütun>` · `p.ip.<kişi>` · `p.n p.r p.ok p.k` | pano; `p.k` mühürlü satırlar |
| `his.A his.B` | ilk his zarfları |
| `s.A s.B s.n s.yan s.r s.son` | suçlama |
| `guv gk ult kayip` · `ip.A ip.B h.<yer>` | güven · ipucu |

Anlık şeyler durum kanalındadır: `b` (büyüteç yeri), `pr` (sürüklenen parça). Mesajlar: `ping`, `soyle`, `sor`, `not`, `fisil`, `laf`.

## Kayıt

Her yer değişiminde ve oynarken yaklaşık 9 saniyede bir `ctx.progress` içine `dosya.N` yazılır: `{ v, seed, t, d, p, n }`. Çift dosyaya ertesi gün kaldığı yerden döner. Tek kişilik oyun yalnız o telefonda `dedektif.solo.N` olarak durur. Arşivde “Baştan başla” `params.yeni` gönderir. Dosya kapanınca kayıt silinir. Arşivdeki kişisel not `not.N` anahtarındadır.

## Yardımcı ortak

Bot kendi yarısını yavaşça oynar, senin seçimini onaylar, bulamadığın adı söyler, sorguda gözlem notu bırakır; çözümü kendiliğinden söylemez. Tek başına oynarken laboratuvarda “Ortağının yarısı”, olay yerinde ve sorguda çevir düğmesi öteki rolün ekranını açar.

## Bellek

Kartlarda `a/t/` altındaki küçük görseller kullanılır (`kucuk.mjs` üretir; yeni sahne ya da kişi eklenince yeniden çalıştırın). Olay yeri kapanınca 2400 px sahne görselleri önbellekten bırakılır.

## Deneme

```sh
node web/js/games/detective/validate.mjs   # şema, tek çözüm, çıkmaz sokak, dosya başına 24 rastgele oyun
```

İki telefon: `tools/duo.mjs` ile `D.pair('detective', n)`. `__duo.runtime.cur.view.test.autoplay(true)` iki tarafta açılınca dosyayı baştan sona oynar; `test.durum()` bulunduğu yeri verir. Otomatik oyuncu ekrana dokunmaz, `core.js` işlevlerini çağırır: dokunma hatalarını yakalamaz, onlar için gerçek dokunuşla denemek gerekir.
