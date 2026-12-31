# Mini Golf (golf) — Dokuz Delik

Aynı parkurda iki kişilik 3B mini golf. Dosyalar `js/games/golf/`, varlıklar `assets/games/golf/` (≈2,8 MB). Kural tek cümle: **parmağını geriye çek ve bırak; az vuruşta sokan deliği alır.**

## Seçenekler (`levels.js`)
| anahtar | değerler | anlamı |
|---|---|---|
| `delik` | 3 / 6 / 9 | kaç delik; 9'da bütün parkurlar sırayla |
| `duzen` | `sira` / `birden` / `tek` | sırayla vuruş, aynı anda gizli vuruş, tek topla birlikte oynama |
| `dunya` | `karisik` / `bahce` / `fener` / `cati` | hangi dünyanın delikleri |
| `saka` | `acik` / `kapali` | küçük muziplikler |

## Neden sırayla? Bekleme nasıl yok oldu?
Topların çarpışması ancak ikisi de sahadayken ve sıra belliyken anlamlıdır: partnerinin topunu itmek bir karar olur. Bu yüzden varsayılan **birer birer vuruş**. Beklemek üç yolla kaldırıldı:
* **Önceden nişan.** Partnerinin topu yuvarlanırken kendi nişanını alıp parmağını bırakabilirsin; top, sıra gelir gelmez kendiliğinden gider (yeşil "Hazır!"). Tek istisna: yuvarlanan top seninkine değecekse nişan, topun durunca açılır.
* **Canlı izleme.** Onun nişan çizgisi, gücü ve sopası ekranında akar; bu sırada rüzgâr üfleyebilir, söz atabilirsin.
* **Kısa süre.** 20 saniye. Dolunca çekili olan vuruş gider, çekili değilse top deliğe doğru usulca itilir.
Hiç beklemek istemeyenlere **Aynı anda**: ikiniz de gizlice çekersiniz, iki top birlikte fırlar ve yolda çarpışabilir. Vuruş önce **mühür** (SHA-256 özeti) olarak yazılır, iki mühür de gelince açılır (`muhur.js`); partnerin ne çektiği önceden hiçbir yerde okunamaz. Bu kipte sandal ve kanatlar yalnız toplar yoldayken yürür, nişan alırken durur: bırakma anı belli olmadığı için zamanlama şansa kalmasın.

## Kurallar (`kural.js`, saf modül)
* Az vuruşta sokan deliğin puanını alır. İlk vuran delik delik değişir; biri soktuğunda öbürüne eşitleme şansı ("son şans") kalıyorsa vurur, kalmıyorsa delik biter.
* **Eşitlikte puan devreder:** sıradaki delik bir puan daha değerli olur.
* Bir delikte en çok 7 vuruş; dolduran 8 sayılır.
* **Su ve çatı kenarı:** bir ceza vuruşu, top vurulduğu yere döner. Partnerini suya itersen cezayı o yer, sen yemezsin. Partnerini deliğe itersen ona yarar.
* Maç sonunda puanlar eşitse **altın vuruş**: birer vuruş, deliğe en yakın kalan (ya da giren) kazanır.
* **Şakalar** (üç delikte bir dolar, ikinize de eşit): *Ağır Top* çarptığını daha uzağa iter; *Mıknatıs* deliğin dibinden geçen topu içeri çeker; *Rüzgâr* sırası olmayan oyuncunun üflediği hafif yan rüzgârdır, vuranın kılavuzunda kavisi görünür, yani önlenebilir. Çekiş başladıktan sonra gelen rüzgâr o vuruşu etkilemez.
* **İddia:** delik başına bir kez "bu girer" denir. Girerse +1, girmezse partnere +1.
* **Birlikte (`tek`):** tek top, sırayla vuruş; amaç toplam parın altında kalmak. Sonuç berabere yazılır, başlık ve metin parı anlatır.

## Dokuz delik (`parkur.js`)
| delik | dünya | fikir | par | iyi robot | orta robot |
|---|---|---|---|---|---|
| Köşe Dönüşü | bahçe | çapraz duvara vur, köşeyi kendi dönsün | 2 | 1,25 | 1,58 |
| Değirmen | bahçe | kanatlar açılınca kapıdan geç | 2 | 1,63 | 2,21 |
| Sandal Sefası | bahçe | yanaşan sandala bin | 3 | 1,83 | 2,08 |
| Kambur Köprü | fener | dar kısa yol, geniş güvenli yol | 2 | 1,58 | 2,04 |
| Ejder Tüneli | fener | üç ağızdan altın olan | 2 | 1,38 | 2,38 |
| Uyuyan Yanardağ | fener | kratere tırmanacak kadar hızlı, taşmayacak kadar yavaş | 3 | 1,67 | 2,38 |
| Buz Pisti | çatı | buzda yumuşak vur, halı tutar | 3 | 1,83 | 2,08 |
| Takla | çatı | halkayı dönecek güç | 2 | 1,67 | 1,96 |
| Çatıdan Çatıya | çatı | rampadan uç ya da kalastan usulca geç | 3 | 2,25 | 2,88 |
Ortalamalar `dev/cozucu.mjs` ile (aynı fizik, robotun el titremesiyle). Her delikte 6000 rastgele vuruşta sıkışan, dışarı kaçan ya da sayı hatası veren top yoktur.

## El ve kamera
Ekranın **her yerinde** geriye çekilir; top, parmağın zemindeki izinin tam tersine gider. Tam güç yolu başlangıç noktasına göre 118–225 px'tir, yani parmak ekranın altına sığar. İlk 15 px ölü bölge: oraya dönüp bırakmak iptaldir. Her %10 güçte hafif tık ve ses. Çekerken kamera kıpırdamaz. Kamera hep topun arkasında, deliğe giden yola bakar; iki parmakla döndürülür; delik adına dokunmak kuşbakışını açar. Araya giren değirmen, ejder ve ağaçlar topun önünde yumuşak noktalarla saydamlaşır. Kılavuz aynı fizikle hesaplanan kısa bir başlangıçtır (en çok bir buçuk adım, ilk sekmeden az sonra biter); kalan yol senin gözüne kalır.

## Fizik ve eşitlik (`fizik.js`, `mac.js`)
DOM'suz, sabit adım (240 Hz), yalnız `+ − × / √` ve kendi sinüs yaklaşımı: iki telefonda bit bit aynıdır. En yüksek hızda bir adımda alınan yol top yarıçapından küçük, bu yüzden duvardan geçemez. Vuran telefon vuruşun **girdisini** (yön, güç, şaka, rüzgâr, zaman) ve **son yerleri** ortak kayda yazar; iki telefon da aynı vuruşu oynatır, son yer tutmazsa birlikte yollanan ana kareler kullanılır. Hareketliler (sandal, kanat) oyun saatine bağlıdır; vuruş kaydındaki saatle oynatılır.
Oynatım 120 Hz kayıttan ara değerlenir, her ekran hızında akıcıdır. İzleyen telefon hareketlileri 0,35 sn geriden gösterir: vuruş haberi yoldayken bile top tam vuruş anından başlar, atlama olmaz.

## Robot (`zeka.js`, `oyuncu.js`)
Aynı fizikte aday vuruşları dener, birkaçını kendi el titremesiyle tekrarlar, en sağlam olanı seçer. Kolay, orta, zor: titreme, güç ve zaman hatası, deneme sayısı ve itme isteği. Hesap karelere bölünür (kare başına en çok birkaç benzetim). "Aynı anda"da senin girdini **okumaz**. Düşünür, sopayı yavaşça çeker, bazen vazgeçip düzeltir.

## Sahne
`sahne.js` tek ışık, tek su, tek eşya malzemesi; delik başına yüzey, kenar ve eşyalar birleştirilmiş gövdeler (`dunya.js`, `dekor.js`). Gölge ve ortam karartması yükleme sırasında dokuya hesaplanır. Bütün programlar `stage.warm()` ile yüklemede derlenir. Eşyalar `tools/uretim/golf/esya.py` ile kendi üretimimiz (`esya.bin`, 41 parça); sesler `ses.py` ile sentez; müzik kaydı ve lisansı `assets/games/golf/CREDITS.json`.

## Kayıt ve test
Yerel: `golf/ogr/*` (bir kez gösterilen ipuçları). Ortak kayıt: vuruşlar, `n/<olay>/<rol>` (aynı anda: mühür), `a/<olay>/<rol>` (iki mühür de gelince açılan vuruş), `r/<olay>` (rüzgâr), `kk` (son vuruşun ana kareleri); yarım kalan maç bunlardan kurulur.
* `node tools/test-oyunlar.mjs golf` (`sira`, `birden`, `tek`, `dokuz`)
* `node js/games/golf/dev/cozucu.mjs` parkur denetimi, `dev/mac-sina.mjs` iki tarafı ağsız oynatır, `dev/bak.html` delikleri gezer. Bu klasör pakete girmez.
* `view.test`: `autoplay(on, {hiz, zor})`, `durum()`, `vur({c, s, g, j, b})`, `sapma` (ana kareye düşen vuruş sayısı; 0 olmalı).
