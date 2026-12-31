# Rüya Adamız (yeni ada)

Yan ekran, üçüncü kişi. Sol başparmak çubuk, sağ altta tek **bağlam düğmesi** (her an ne yapacağını yazar), boş yerde sürükle = kamera, iki parmak = yakınlaş, dokun = oraya yürü ya da oradaki işi yap. Masaüstünde WASD/oklar, Shift yürü, E düğme.

| | |
|---|---|
| Kod | `web/js/games/ada/` |
| Varlık | `web/assets/games/ada/` (2,5 MB) |
| Üretim | `tools/uretim/ada21/` |
| Ölçüm | `node tools/ada-olc.mjs [--sure 40]`, `node tools/olc.mjs island:yeni --yatay` |
| Test | `node tools/test-oyunlar.mjs island:yeni --hafif` |

## Açmak
Şimdilik adresle: `?ada=yeni` (`registry.js`, `gameById`'den hemen önceki iki satır). Kalıcı geçiş: `island` kaydına `kaynak: 'ada', yon: 'yatay'` yaz, o iki satırı sil, `js/games/island` ve `assets/games/island` klasörlerini sil. Kimlik `island` kalır. Silmeden önce: `grep -rn "games/island" web tools` (kıyafet ve kapak gibi başka kullananlar taşınmalı).

## Dosyalar
| Dosya | İş |
|---|---|
| `index.js` | açılış, kare döngüsü, `ada` nesnesi, oturaklar, kule |
| `modul.js` | takılı modüller (her biri bir satır) |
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
| `olay` | `on/emit`: `otur`, `kalk`, `partner` |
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
- **Sayılan şey sayaçtır.** `yaz('para', al('para') + 5)` yazma; `artir('para/kazanc', 5)`.
- **Bir kez verilen ödül** anahtarıyla verilir: `odul/<iş>` var mı diye bak, yoksa yaz ve öde.
- **Zaman `ctx.now()`** ile damgalanır, büyüme damgadan hesaplanır; açık durmayı gerektirmez, yokluk cezalandırılmaz.
- Sürüklerken yazma, bırakınca yaz. Her karede kayıt yok.

Bugünkü anahtarlar: `gun` {t0}, `ilk`, `son/A`, `son/B` [x, z]. Ayrılan önekler: `ev/`, `esya/` (ada-ev), `ciftlik/`, `para/`, `is/` (çiftlik), `kesif/`, `foto/`, `not/` (keşif). Eski adanın `isl/` anahtarları okunmaz; yalnız kıyafet `isl/look/<rol>` sürer (Dolap yazar).

### Ekonomi arayüzü
Ada parası çiftlik modülünündür ve şu üç işlevle dışarı açılır; ev ve keşif yalnız bunları kullanır:
```js
ada.modul('ciftlik').para()            // bakiye = say('para/kazanc') - say('para/harcama')
ada.modul('ciftlik').kazan(n, x, z)    // artir('para/kazanc', n)
ada.modul('ciftlik').harca(n)          // yeterse artir('para/harcama', n) → true
```
**Gelir ölçüsü** (iki kişi, günde 10 dakika; fiyat koyarken buna bakın): ilk akşam ~250, ilk hafta toplam ~2 500, ilk ay ~16 000, iki ay ~42 000. Önerilen ev basamakları: kulübe 200 · köy evi 1 800 · teras ve üst kat 7 000 · havuzlu taş ev 18 000. Eşya 20–600 (küçük süs 20–60, mobilya 80–250, özel parça 300–600). Böylece ilk akşam bir basamak, sonra yaklaşık 5., 17. ve 38. günde birer basamak düşer. Başlangıç parası 60. `ciftlik.para()` her karede çağrılabilir; `harca` yetmezse `false` döner ve kendisi “Paran yetmiyor” der. Mutfak penceresi: `ada.modul('ciftlik').mutfak()` (ocak ya da tezgâh eşyası bunu açar).

Modül henüz yoksa (`ada.modul('ciftlik')` boşsa) fiyat 0 sayılır. İki telefon ayrıyken aynı parayı harcarsa bakiye eksiye düşebilir: 0 göster, kimseden eşya geri alma. Uygulamanın ortak kalpleri (`core`) adada harcanmaz.

## Akıcılık bütçesi
| | Sınır | Ölçülen |
|---|---|---|
| Üçgen | 100 bin | en çok 98 bin (tek bakışta, `orman`, 102 bin) |
| Çizim çağrısı | 60 | en çok 59 |
| JS / kare (%95) | 5 ms | 0,9–2,7 ms (yazılım çizimiyle) |
| Oyunda gölgelendirici derleme | 0 | 0 |
| 50 ms üstü iş | 0 | 0 |

- Yeni malzeme açma: `dunya.M.kati` (düz ve parlayan) ve `M.yaprak` yeter. Zorunluysa ağı `yukle`de sahneye koy ki `stage.warm()` derlesin.
- Gerçek ışık ekleme, `isik.ekle` kullan. Işık sayısının değişmesi bütün gölgelendiricileri yeniden derletir.
- Kalabalık (ekin, tavuk) için `yerlesim` ya da `InstancedMesh`; tek tek ağ koyma.
- `kare` içinde `new`, `{}`, `[]`, `.map`, `.filter` yok.
- DOM'a yalnız değer değişince yaz.
- Bir kerede 5 ms'den uzun iş `ada.dilim`e.

## Gün ve hava
Bir ada günü 24 dakika: sabah 4, öğle 6, akşam 7, gece 7. Saat `ada/gun.t0` ve `ctx.now()`'dan çıkar, iki telefonda aynıdır. Yaklaşık beş günde bir öğleden sonra kısa yağmur yağar. Dört güneş yönünün gölgesi pişmiştir ve saate göre karışır; tek gerçek gölge iki karakterin çevresindedir. Test için `gun.sabitle(saat, yagmur)`.

## Varlık üretimi
```
python yap.py <çalışma> [--hizli]          # arazi, yapılar, ışık pişirme, yürüme ızgarası, dokular
node paketle.mjs <çalışma> web/assets/games/ada <node_modules>
```
Python: numpy, scipy, pillow, numba. Node: meshoptimizer. Önce `doku.py` (ayrıntı atlası) ve `bulut.py` (gök) bir kez çalışır. Yerleri `yap.py` dizer: yeni bir yapı `ekle(M.yapi(), x, z, aci, eng=[…])` satırıdır. Kameranın arkasında kaldığı direk ve ağaçlar `AG` listesindedir; karaktere bakışı kapatınca noktalı saydamlaşır.

## Test
`__duo.runtime.cur.view.test.ada` bütün nesnedir; `test.autoplay(true)` yerleri sırayla koşar.
