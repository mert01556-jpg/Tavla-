# Rüya Adamız

Yan ekran, üçüncü kişi. Sol başparmak çubuk, sağ altta tek **bağlam düğmesi** (her an ne yapacağını yazar), boş yerde sürükle = kamera, iki parmak = yakınlaş, dokun = oraya yürü ya da oradaki işi yap. Masaüstünde WASD/oklar, Shift yürü, E düğme.

| | |
|---|---|
| Kod | `web/js/games/ada/` |
| Varlık | `web/assets/games/ada/` (2,5 MB) |
| Üretim | `tools/uretim/ada21/` |
| Ölçüm | `node tools/ada-olc.mjs [--sure 40] [--dolu]`, `node tools/olc.mjs island --yatay` |
| Test | `node tools/test-oyunlar.mjs island --hafif` |

## Kayıt defterindeki yeri
Kimlik `island`, klasör `ada` (`registry.js` → `kaynak: 'ada'`): kimlik değişmez ki eski kayıtlar, davetler ve bildirimler çalışsın. Eski adadan yalnız kıyafet (`isl/look/<rol>`) ve satın alınmış eşyalar gelir; eşyaları `ev/goc.js` bir kez depoya düşürür.

## Dosyalar
| Dosya | İş |
|---|---|
| `index.js` | açılış, kare döngüsü, `ada` nesnesi, oturaklar, kule |
| `modul.js` | takılı modüller (her biri bir satır) |
| `saat.js` | uykudan uyanan telefonun saat düzeltmesi: adadaki `ctx.now()` |
| `birlikte/` | selam, sarıl, el ele, dans. **Modül örneği** |
| `kisi.js` | yürüyüş, pozlar (`adaGez, adaTirman, adaTut, adaEgil`), partnerin ara değerlemesi |
| `kamera.js` `kumanda.js` | kamera; çubuk, sürükleme, dokunma, klavye |
| `arazi.js` `yol.js` | yükseklik, engel, basılabilir yüzey; dokununca yürüme (A*) |
| `gun.js` `ses.js` | gün, hava, ışık; ortam sesi |
| `dunya.js` `malzeme.js` `paket.js` | çizim, gölgelendiriciler, paket okuma |
| `yerlesim.js` | sonradan konan her şey (tek çizim çağrısı) |
| `etkilesim.js` `hud.js` `simge.js` `stil.css` | işler, düğmeler, panel, simgeler |
| `kayit.js` | kalıcı kayıt |

## Ada
Eksenler metre: +x doğu, +z güney (deniz, iskele), y yukarı. `yaw` 0 = +z'ye bakar. 128 × 104 m kutu. Bütün yerler evden en çok 18 saniye.

`ada.yerler[ad] = [x, z]` (önünde durulacak nokta):

| Ad | x, z | Not |
|---|---|---|
| ev | -11.6, 4.4 | arsa `veri.ev`: merkez -11.5, 0; 27 × 18 m; zemin y 2.6, dümdüz |
| bahce | -15.2, 9 | bank, posta kutusu -9.6, 8.3 |
| kavsak | -1, 12 | yol tabelası |
| ahir / agil | -35.6, 7.8 / -37, 14 | çitli mera çokgeni `veri.mera` |
| tarla | -5, 18 | 4 tarla `veri.tarla` [x, z, en, boy]: 7,5 × 5 m |
| kuyu / meyvelik | -19.8, 17.3 / -22.3, 27.4 | 6 elma ağacı |
| degirmen | 10.8, -11.8 | çark `dunya.cark` döner |
| kopru / gol / selale / magara | 9, 4.4 / -7.6, -11 / -6.2, -19.6 / -0.5, -23.4 | mağara şelalenin arkasında, içi boş |
| orman / ustkopru | -31.5, -19 / -12.6, -32.6 | parlayan mantarlar |
| kule | 11.4, -31 | seyir kulesi, balkon y 12.75 `veri.kule` |
| teras / cardak | 29.5, -6 / 26.6, -4.6 | taş teras; çardakta tavla masası `veri.cardak`, iki sandalye `otur0`, `otur1` |
| fener | 47, -6.6 | ışık odası `veri.fener`; içi yok |
| kumsal / sahil | 34.2, 8.4 / 12, 27 | |
| iskele / iskeleucu | 15.9, 24.8 / 29.5, 24.3 | kayıklar `dunya.kayik[0..1]`, yerleri `veri.tekne` |
| ates | 9.6, 29.6 | ocak `veri.ates`, 3 kütük, 6 oturak |
| gunbatimi | -51, -2 | batıya bakan bank |

`veri.otur[i] = [x, y, z, yaw, oturakYüksekliği, küme]` (25 oturak). İşi `etkilesim.al('otur' + i)`.

## Modül
`js/games/ada/<ad>/index.js` yaz, `modul.js`'e bir satır ekle. Başka dosyaya dokunma; yetmeyen bir şey varsa önce burada ara.

```js
export default {
  id: 'ciftlik',
  async yukle(ada) { await ada.yerlesim.katalog('assets/games/ada/ciftlik.bin'); }, // perde kapalıyken: ağır iş burada
  kur(ada) { return {
    kare(dt, t) {},                // her kare. Nesne üretme, DOM'a yazma
    yavas() {},                    // saniyede 4: metin, sayaç, koşul
    dokun(x, z, cx, cy, o) {},     // true dönerse dokunuş senin (o: yerdeki nokta ya da null)
    partner(var) {},               // partner geldi / gitti
    kapat() {},                    // ada kapanırken
  }; },
};
```
Dönen nesneye eklediğin her işlev `ada.modul('ciftlik')` ile öteki modüllere açıktır. `kare` içinde her zaman `dt` ile çalış (60/90/120 Hz); üstel yaklaşma `x += (h - x) * (1 - Math.exp(-k * dt))`.

### `ada` nesnesi
| Üye | |
|---|---|
| `ctx` | oyun bağlamı (GAME_API.md): `send/on/state/onState`, `role`, `partner`, `partnerHere`, `now()`, `after`, `haptic`, `ek('e')` |
| `ben`, `es` | `x y z yaw hiz durum g(roup) c(hibi)`. `ben.koy(x,z,yaw,y)`, `ben.yerles({x,y,z,yaw,durum,poz,oturak})`, `ben.kalk(x,z)`, `ben.hareket('adaEgil')`, `ben.esya = 'ad'` (iki elle taşır, partner de görür) |
| `git(x, z, fn, dur)` | yolu bulup yürür; `fn(vardı)`; `dur`: şu kadar önce dur |
| `otur(oturak)`, `kalk()` | |
| `kamera` | `yaw pit uz`, `cevir`, `ozel({poz, bak, fov}, sn)` sinematik (null = geri), `kutu({x,z,w,d,aci,y0,y1})` kamera giremez, `bolge({x,z,r,uz,pit})` içeride yakınlaş |
| `kilit = true` | çubuk karakteri yürütmez (yerleştirme kipi) |
| `anaOzel = ['ikon', 'Yazı', fn]` | ana düğmeyi geçici olarak devral; `null` bırak |
| `gun` | `saat 0–24`, `evre`, `gece 0–1`, `yagmur 0–1`, `gun` (gün numarası), `atla(saat)` ikisinde birden |
| `isik.ekle({x,y,z,r,renk,guc,hale})` | lamba. Haritaya yazılır: gerçek ışık ve gölgelendirici eklenmez. Dönen işlev söndürür. En çok 160 hale |
| `dunya` | `model(ad)`, `M` (paylaşılan malzemeler), `cark`, `kayik` (`userData.serbest = true` → sallanmayı sen yönet), `gunesli(x,z)` |
| `ses.ton(f, f2, sn, gecikme, ses, tür, yön)` | küçük ses; ötekiler için `ctx.audio` |
| `olay` | `on/emit`: `otur`, `kalk`, `partner`, `birak` (ev açılışı gibi ortak sahneden önce: at, olta, tarla, düzen kipi hemen bırakılır; yeni kip ekleyen dinlesin) |
| `dilim(fn)` | işi kareler arasına yay (kare başına en çok 2 ms) |
| `kulubeKaldir()` | başlangıç kulübesi, engeli ve kamera kutusu kalkar. Ev modülü kendi evini koyunca çağırır |

### İş kaydetmek
```js
const e = ada.etkilesim.ekle({ id: 'kuyu', x: -19.8, z: 15.9, r: 1.6, ad: 'Su çek', ikon: 'su',
  git: [-19.8, 17.3], kosul: () => !ada.ben.esya, oncelik: 0, yap(o) {} });
e.tasi(x, z); e.sil();
```
`ad` ve `ikon` işlev de olabilir. Yazı en çok iki kelime ve bir eylem ("Su çek", "Kuyu" değil). `kosul` saniyede 8 kez çağrılır, ucuz olsun. Üst üste binen işlerde `oncelik` belirler (partner daveti 6). `y` verilirse yalnız o katta görünür. Yeni ikon `simge.js`'e çizilir (24 × 24, 2 px çizgi).

### Arayüz
`hud.dugme({id, ikon, ad, yap, sira})` yan düğme (en çok 3), `hud.bildir('Kısa yazı', 'ikon')`, `hud.panel({baslik, ikon, icerik, genis})` tek panel (`.kapat()`), `hud.gizle(true)` fotoğraf. Sağ üstte 60 × 150 px uygulamanın düğmeleridir, boş bırak. Çentik payı `stil.css`'te. Yazı en az 14 px, dokunma alanı en az 44 px. `hud.bas(el, fn)` tıklamayı kameraya sızdırmadan bağlar.

### Engel, kat, merdiven
`arazi.engel({x,z,r})` ya da `({x,z,w,d,aci,y0,y1})`; `arazi.zemin({x,z,w,d,aci,y})` döşeme ya da üst kat; `y2` verilirse rampa (yerel z boyunca `y`→`y2`). Hepsi kaldıran işlev döner. `arazi.yer(x, z, y)` o yükseklikten basılan yüzey, `toprak(x, z)` çizilen arazi, `acik(x, z, y)` engele uzaklık (m). Üst katta kenardan düşülmez. Dokununca yürüme üst katta yalnız düz çizgidir; katlar arası yol aranmaz.

## Eşya (yerleştirme)
1. Modelleri `kit.py` ile yaz, bir katalog dosyasına koy (örnek: `tools/uretim/ada21/ornek-katalog.py`). Önü +z, tabanı y 0, metre; `kutu` ve `cyl` verilen noktadan yukarı doğru uzar.
2. `python esya.py <katalog.py> <çalışma>` ışığı pişirir; `node paketle.mjs <çalışma> web/assets/games/ada <node_modules> --esya <ad>` → `<ad>.bin`.
3. Yüklemede `await ada.yerlesim.katalog('assets/games/ada/<ad>.bin')`.

`yerlesim.ekle({tur, x, z, y, r, k, renk})` → nesne. `tasi(o, x, z, r, y)` sürüklerken (yalnız matris), bırakınca `kesin(o)` (engel ve ışık). `bosMu(tur, x, z, r, haric, y)`, `renk(o, '#…')` (modelin rengiyle çarpılır: boyanacak parçayı açık renk yap), `goster(o, bool)`, `sil(o)`. `turler.get(tur)` → `{kutu, oz}`. Hepsi tek çizim çağrısıdır (yapraklılar ikinci): 250 nesne ölçüldü, sınır tür başına değil toplam 600. Büyük ve tek parça şeyler (ev) için `dunya.model` gibi ayrı ağ kullan. Kalın duvar dışında gölge: yalnız 7,5 m yakındaki `castShadow` nesneler.

Sürüklerken A* haritası bozulmasın diye engel yalnız `kesin`de değişir. Her engel değişikliği bir sonraki dokunuşta haritayı yeniden kurar (~6 ms); döngü içinde engel ekleyip çıkarma.

## Kayıt
`ada.kayit` → her şey `ada/` altında, `core/store.js` CRDT. İki telefon ayrı ayrı oynar, buluşunca kayıpsız birleşir.

| İşlev | Ne zaman |
|---|---|
| `yaz/al/sil(k)` | son yazan kazanır: ayar, bir eşyanın yeri |
| `artir(k, n)/say(k)` | sayaç: iki telefonun artışı toplanır (hasat, para) |
| `enCokYaz/enCok(k)` | yalnız büyüyen (ev aşaması) |
| `liste('esya/')` | önek; değişene kadar aynı dizi, her karede çağrılabilir |
| `dinle('k' ya da 'onek*', fn)` | partnerden gelen değişiklikte de çağrılır |

Kurallar:
- **Her nesne ayrı anahtar.** `esya/<id>` = `{t, x, z, r, …}`. Listeyi tek anahtara yazma: iki telefonun eklediğinden biri kaybolur.
- **Kimlik çakışmaz:** `ctx.role + Date.now().toString(36)`.
- **Bir kez olan ödeme ve ödül adıyla yazılır** (`harcaTek`, `kazanTek`): iki telefon ayrıyken ikisi de tarlayı açsa ya da aynı sırrı bulsa, birleşince tek sayılır. Sayaca yazılırsa iki kez sayılır.
- **Saat:** her yerde `ctx.now()`. `saat.js` uykuda duran telefonu düzeltir; saati ileri olan telefonun damgaları `kayit.onar('önek/')` ile on saniyede bir şimdiye çekilir. Zamanı `enCokYaz` ile yazma: ileri damga bir daha geri alınamaz.
- **Sayılan şey sayaçtır.** `yaz('para', al('para') + 5)` yazma; `artir('para/kazanc', 5)`.
- **Bir kez verilen ödül** anahtarıyla verilir: `odul/<iş>` var mı diye bak, yoksa yaz ve öde.
- **Zaman `ctx.now()`** ile damgalanır, büyüme damgadan hesaplanır; açık durmayı gerektirmez, yokluk cezalandırılmaz.
- Sürüklerken yazma, bırakınca yaz. Her karede kayıt yok.

Bugünkü anahtarlar: `gun` {t0}, `ilk`, `son/A`, `son/B` [x, z]. Ayrılan önekler: `ev/`, `esya/` (ada-ev), `ciftlik/`, `para/`, `is/` (çiftlik), `kesif/`, `foto/`, `not/` (keşif). `goc/<id>`: eski eşya taşındı işareti.

### Ekonomi arayüzü
Ada parası çiftlik modülünündür ve şu üç işlevle dışarı açılır; ev ve keşif yalnız bunları kullanır:
```js
ada.modul('ciftlik').para()            // bakiye = 60 + para/kazanc - para/harcama + para/k/* - para/o/*
ada.modul('ciftlik').kazan(n, x, z)    // artir('para/kazanc', n)
ada.modul('ciftlik').harca(n)          // yeterse artir('para/harcama', n) → true
ada.modul('ciftlik').harcaTek(ad, n)   // bir kez ödenen (tarla, ev basamağı): yaz('para/o/<ad>', n)
ada.modul('ciftlik').kazanTek(ad, n)   // ömürde bir kez kazanılan (sır, mektup): yaz('para/k/<ad>', n), ikincide false
```
**Gelir ölçüsü** (iki kişi, günde 10 dakika; tohum, tarla ve hayvan parası düştükten sonra eve kalan; fiyat koyarken buna bakın): ilk akşam ~250, ilk hafta toplam ~2 500, ilk ay ~16 000, iki ay ~47 000. Benzetim: `node tools/uretim/ada21/ciftlik_denge.mjs [gün]`. Ev basamakları (`ev/plan.js` `EVRE.f`): kulübe bedava · köy evi 900 · teras ve üst kat 4 000 · havuzlu taş ev 11 000; benzetimde 5–8, 19–25 ve 30–40. gün. Eşya 20–600 (küçük süs 20–60, mobilya 80–250, özel parça 300–600). Böylece ilk akşam bir basamak, sonra yaklaşık 12., 24. ve 42. günde birer basamak düşer (seyrek oynayanda 15., 32., 57.). Başlangıç parası 60. `ciftlik.para()` her karede çağrılabilir; `harca` yetmezse `false` döner ve kendisi “Paran yetmiyor” der. Mutfak penceresi: `ada.modul('ciftlik').mutfak()` (ocak ya da tezgâh eşyası bunu açar).

Modül henüz yoksa (`ada.modul('ciftlik')` boşsa) fiyat 0 sayılır. İki telefon ayrıyken aynı parayı harcarsa bakiye eksiye düşebilir: 0 göster, kimseden eşya geri alma. Uygulamanın ortak kalpleri (`core`) adada harcanmaz.

## Akıcılık bütçesi
| | Sınır | Ölçülen |
|---|---|---|
| Üçgen | 100 bin | gezerken en çok 95 bin; 200 bakışın 191'i iki sınırın da altında, en çok 103 bin (`agil`, `orman`) |
| Çizim çağrısı | 60 | gezerken en çok 57; en geniş bakışlarda 64 (`orman`, `iskeleucu`) |
| JS / kare (%95) | 5 ms | 1,6–2,0 ms (yazılım çizimiyle) |
| Oyunda gölgelendirici derleme | 0 | 0 |
| 50 ms üstü iş | 0 | 0 |

- Yeni malzeme açma: `dunya.M.kati` (düz ve parlayan) ve `M.yaprak` yeter. Zorunluysa ağı `yukle`de sahneye koy ki `stage.warm()` derlesin.
- Aynı malzemeyi hem düz ağda hem `BatchedMesh`/`InstancedMesh`te kullanma, gölgesi olan toplu ağa kendi `customDepthMaterial`ini ver: yoksa three her karede programı yeniden arar (kare başına ~30 KB çöp).
- `yerlesim.buda` uzakta birkaç pikseli geçmeyen eşyayı çizdirmez; görünürlüğü yalnız `yerlesim.goster` ile değiştir.
- Gerçek ışık ekleme, `isik.ekle` kullan. Işık sayısının değişmesi bütün gölgelendiricileri yeniden derletir.
- Kalabalık (ekin, tavuk) için `yerlesim` ya da `InstancedMesh`; tek tek ağ koyma.
- `kare` içinde `new`, `{}`, `[]`, `.map`, `.filter` yok.
- DOM'a yalnız değer değişince yaz.
- Bir kerede 5 ms'den uzun iş `ada.dilim`e.

## Çiftlik ve hayvanlar (`ciftlik/`)
Ekim, hayvanlar, dostlar, at, değirmen, mutfak, siparişler ve para. Kural sayıları yalnız `veri.js`tedir (ekin, ürün, yemek, hayvan, sipariş, hedef, seviye); öteki dosyalar oradan okur.

| Dosya | İş |
|---|---|
| `canli.js` | Bütün hayvanlar tek BatchedMesh, kemikler tek veri dokusunda (56 × 40). `ekle({ad, pal, k, kafa})` → `x y z yaw hiz mut`, `dur(duruş)`, `bak(x, y)`, `nokta(kemik, çıkış)`. Üç ayrıntı basamağı |
| `tarla.js` | 4 tarla × 24 kare; `gir(b)` üstten bakışlı süpürme kipi: ek, sula, topla tek parmak hareketi. `pointermove` yolu 14 px adımla taranır, kare atlanmaz |
| `hayvan.js` | Ağıl: gezinme 36 sn'lik dilimlerde sunucu saatinden hesaplanır, iki telefonda aynıdır, ileti istemez. Yem, yumurta, süt, yün, yavru |
| `dost.js` | Köpek ve kedi: peşinden gelir, oturur, uyur, top getirir. Sahibi (`ciftlik/dt/<dost>`) hesaplar, `cfd` durumuyla öteki telefona gider |
| `sahne.js` | Yakın sahne: sevme, sağma, kırkma, hünerler. Kamerayla ikilinin arasına giren hayvan sahne boyunca görünmez |
| `binek.js` | At; atın yeri binicinin yeridir. Partner arkaya binebilir |
| `mutfak.js`, `kiler.js`, `panel.js`, `gorsel.js`, `efekt.js` | Değirmen ve fırın, stok/para/seviye/hedef/sipariş, pencereler, simgeler ve sesler, tek çizimlik parçacık |

**Dışarı açılan** (`ada.modul('ciftlik')`): `para() kazan(n, x, z) harca(n)`, `ekle(ürün, n) var(ürün)`, `seviye() xp(n)`, `hayvanlar() dostlar()`, `mutfak()` (pencere), `defter('bugun'|'kiler'|'hayvan')`, `efekt`, `test`.

**Anahtarlar** (`ciftlik/`): `t/<i>` {k, t, r} ekili kare, `s/<i>` {t, r} sulama, `yatak` (en çok), `yagmur`, `elma` (son zaman), `g|c/<ürün>` giren/çıkan sayaçları, `xp`, `gh/<iş>/<rol>` günün işi, `odul/s<sv>` (en çok), `odul/g`, `odul/g-<iş>` ödülü alınan son gün, `sip/<yuva>`, `h|hu|hs|hp/<id>` hayvan, `yem`, `dost/kopek|kedi` {ad, renk, t}, `dt/<dost>`, `degirmen/<rol>`, `firin/<rol><0|1>` (her telefon kendi gözüne yazar, ekranda birleşimi görünür; birlikteyken toplam iki yemek, bir öğütme), `ikram/<rol>`, `tohum/<rol>`.

**İletiler**: `cf` {e: tut, birak, hal, at, arka, yedi…}; kaybolursa oyun bozulmaz, `at` binerken 2,5 sn'de bir yinelenir. `cfd` dostların konumu.

**Yokluk cezalandırılmaz**: ekin solmaz, hayvan hastalanmaz, sipariş süresi dolmaz, fırındaki yemek yanmaz. Sulama ve yem yalnız hızlandırır.

**Varlıklar** `hayvan.bin`, `ekin.bin`, `ciftlik.bin`, `ciftlik-simge.webp`; kaynakları `tools/uretim/ada21/ciftlik_*` (`<ç>` bu klasörün dışında bir çalışma klasörüdür):
```
python ciftlik_hayvan.py <ç>            && node ciftlik_paket.mjs <ç> ../../../web/assets/games/ada <node_modules>
python esya.py ciftlik_ekin.py <ç>/ekin && node paketle.mjs <ç>/ekin ../../../web/assets/games/ada <node_modules> --esya ekin
python esya.py ciftlik_katalog.py <ç>/c && node paketle.mjs <ç>/c ../../../web/assets/games/ada <node_modules> --esya ciftlik
python ciftlik_simge.py <duo klasörü>
```

## Keşif ve birliktelik (`kesif/`)
| Dosya | İş |
|---|---|
| `index.js` | Parçaları kurar, `ks` iletisini `X.al[t]` işlevlerine dağıtır |
| `araclar.js` | Ortak yardımcılar: ek, para, kart, uğraş katmanı (`X.kip`: basılı düğme, gösterge, yan düğmeler), sıcak örtü, yandan kadraj |
| `veri.js` | Balıklar, buluntular, manzaralar, sırlar, mektuplar, ilk adımlar, ezgiler, masalar |
| `balik.js` | Balık tutma: nişan → uçuş → bekle → savaş → tuttu. Dev balığa partner yardım eder |
| `tekne.js` | İki kişilik kürekli kayık, dümen suyu, iskele ve kıyı çarpışması |
| `manzara.js` | Dürbün, takımyıldızlar, fenere çıkış ve balkon, ışıkla selam, fok, yunus, kaplumbağa |
| `sir.js` | Ezgi mantarları, mağara kristalleri, üç saatte bir yenilenen buluntular, mektuplar, günlük hazine |
| `masa.js` | Çardak ve teras masaları: gerçek oyun başlatır, bitince masaya döndürür |
| `keyif.js` | Kamp ateşi ve marşmelov, ezgiler, gramofon ve dans, piknik, havai fişek, dilek feneri, oturma kadrajları |
| `foto.js` | Geri sayımlı fotoğraf (albüme de girer), notlar |
| `defter.js` | Ada defteri, ilk adımlar kartı, karşılama, "sen yokken" özeti |

Kanallar: olay `ks` (`{t, …}`), durum `b` (olta), `kb` (kayık), `m` (marşmelov).

**Masadan maça:** `runtime.play(oyun, 0, {…kurallar, ada: {m, A, B, hazir}})`. `params.ada` varsa ada bırakılmadan maça geçilir (`core/runtime.js`), karşılıklı oturanlar hazır ekranını atlar, maçtan çıkınca `screens/game.js` adayı `params.masa` ile yeniden açar ve iki telefon aynı oturağa oturur. Sonuç ekranında düğme "Adaya dön" olur; "Başka oyun" yine çalışır.

**Kayıt:** `kesif/balik/<tür>` sayı, `kesif/rekor/<tür>` en ağır (gram), `kesif/bul/<tür>`, `kesif/gor/<manzara>`, `kesif/sir/<sır>`, `kesif/hik/<n>`, `kesif/hz/<A|B>` [gün, hazine adımı], `kesif/gun/<iş>` günlük ödülün alındığı son gün, `kesif/al/<A|B>` bu dilimde toplananlar, `kesif/bas/<A|B>/<adım>`, `kesif/rs/<A|B>/…` sayaçlar, `foto/<id>`, `not/m/<id>` not ve `not/o/<id>` okundu.

Öteki modüller için: `ada.modul('kesif').balikSay(tür)`, `.defter(sekme)`. Yeni balık ya da buluntu: `tools/uretim/ada21/kesif-katalog.py` içine model, `veri.js` içine satır.

## Gün ve hava
Bir ada günü 24 dakika: sabah 4, öğle 6, akşam 7, gece 7. Saat `ada/gun.t0` ve `ctx.now()`'dan çıkar, iki telefonda aynıdır. Yaklaşık beş günde bir öğleden sonra kısa yağmur yağar. Dört güneş yönünün gölgesi pişmiştir ve saate göre karışır; tek gerçek gölge iki karakterin çevresindedir. Test için `gun.sabitle(saat, yagmur)`.

## Kapak ve afiş
`afis.mjs` gerçek sahneyi istenen kadrajdan çeker (renk + daire maskesi), `afis.py` kapağı uçan ada tabanına oturtur. Taban: önceki kapak (`git show d8aa7e1:duo/web/assets/art/worlds/island.webp`).

## Varlık üretimi
```
python yap.py <çalışma> [--hizli]          # arazi, yapılar, ışık pişirme, yürüme ızgarası, dokular
node paketle.mjs <çalışma> web/assets/games/ada <node_modules>
```
Python: numpy, scipy, pillow, numba. Node: meshoptimizer. Önce `doku.py` (ayrıntı atlası) ve `bulut.py` (gök) bir kez çalışır. Yerleri `yap.py` dizer: yeni bir yapı `ekle(M.yapi(), x, z, aci, eng=[…])` satırıdır. Kameranın arkasında kaldığı direk ve ağaçlar `AG` listesindedir; karaktere bakışı kapatınca noktalı saydamlaşır.

## Test
`__duo.runtime.cur.view.test.ada` bütün nesnedir; `test.autoplay(true)` yerleri sırayla koşar.

## Kamera, lamba, rehber
- `kamera.kutu` bakışı kapatırsa kamera başa yapışmaz, yükselir ve duvarın üstünden bakar (`kamera.yukselme`). Ev odaları yalnız dışarıdayken kutudur (`E.kutuAc`). Yumuşak dönüş: `kamera.don(yaw)`; parmak değince bırakır.
- Lambalar geceyi beklemez: `uLam` 16.7'de başlar, 18.4'te 0,58'e çıkar, geceyle 1 olur. Cam, lamba, hale buna bakar; `isik` haritası `uGece`'de kalır (gündüz duvarı patlatmasın).
- İlk adımlar (`kesif/veri.js` `ADIM`) paylaşılan kayıttan kendiliğinden tamamlanır (`kesif/defter.js`): partnerin kurduğu ev, sahiplendiği köpek sayılır.
- Uzak dal ayrıntısı 14 m (geri dönüş 11 m); partner karakteri `lod: 1`.

Ev modülü: [ada-ev.md](ada-ev.md)
