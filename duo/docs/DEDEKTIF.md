# Dedektif: vaka yazım kılavuzu

Bu belge `duo/web/js/games/detective/cases/cNN.js` dosyalarını yazacak kişi içindir. Şemanın **tek hakemi `validate.mjs`** dosyasıdır: belge ile doğrulayıcı çelişirse doğrulayıcı haklıdır. Örnek okumak isterseniz `cases/c01.js` (öğreten vaka) ile `cases/c05.js` (ara sahne, sahte saat) iyi başlangıçtır.

## 1. Çalışma sırası

```sh
cd duo/web/js/games/detective
node validate.mjs 7        # yalnız c07; hata varsa çıkış kodu 1
node validate.mjs          # bütün dosyalar
node build-index.mjs       # cases/index.js dosyasını yeniden üretir (yeni vaka ya da yeni başlık sonrası ŞART)
node kucuk.mjs             # sahne ve kişi küçük görselleri (sanat değişince; ImageMagick ister)
```

1. `plan.mjs` içinde kendi numaranızın satırını okuyun: başlık, yer, önerilen sahneler, özgün buluş, katilin yüzü ve rolü, Terzi hattına düşen ipucu. **Başlığa, katil yüzüne ve ize uyun**, gerisinde özgürsünüz. Katil yüzleri ellinin içinde tekrar etmez.
2. Önce çözümü kurun (katil, kurallar, kimin neden elendiği), sonra delilleri, en son diyaloğu yazın.
3. `validate.mjs` temiz çıkana kadar düzeltin. Sonra telefonda oynayın (bkz. 9).

`plan.mjs` oyuna hiç yüklenmez, çünkü katilleri söyler. Vaka dosyası da yalnız o vaka açılınca yüklenir. Dosyası olmayan bir numara arşivde planın başlığıyla görünür.

## 2. Oyun bu veriyi nasıl kullanır

Açılış → **masa** → adımlar (`sahne`, `lab`, `sorgu`, `ara`) → `pano` → suçlama → itiraf ve kapanış.

- İki oyuncu her yere **birlikte** gider: masada ikisi aynı dosyaya dokununca yola çıkılır.
- Bir adım, `gerek` listesindeki adımlar bitince açılır. Aynı anda 2–3 açık iş olması iyidir; çift neyi önce yapacağını konuşur.
- `A` feneri tutar, `B` mor ışığı. Laboratuvarda her birinin elinde yarım bilgi vardır. Sorguda biri sorar, öteki yüzü ve nabzı izler.
- Güven 5 puandır. Yanlış kanıt, iki kez yanılan laboratuvar, yanlış pano, avukat çağırtmak 1; yanlış kişiyi suçlamak 2 puan götürür.
- Delil eldeyse defterdedir. Bir delili yalnız `delil` alanı kazandırır; metinde söz etmek yetmez.

## 3. Açıklamalı örnek

Aşağıdaki örnek alanları gösterir; kısaltıldığı için tek başına doğrulamadan geçmez. Çalışan tam örnek `cases/c01.js` dosyasıdır.

```js
export default {
  v: 1,                          // şema sürümü, hep 1
  n: 7,                          // dosya adıyla aynı (c07.js)
  title: 'Acı Badem',            // en çok 28 harf
  tag: 'Kadıköy’de eski bir pastane',      // arşivdeki alt satır, 30
  yer: 'Badem Pastanesi, Kadıköy',         // açılış kartı, 34
  zaman: 'Cuma, 16.45',          // 30; saatler noktayla: 21.40
  sure: 22,                      // hedef dakika (8–45). Süre yıldızı buna göre
  ozet: 'Herkes aynı pastayı yedi, biri zehirlendi.',   // arşiv sayfası, 95

  kurban: { kisi: 'hanimefendi',           // manifest people kimliği
    ad: 'Süheyla Aksoy', yas: 68, is: 'Yarışma jürisi',
    not: 'Son lokmada yığıldı. Hastanede, durumu iyi.' },          // 150. Kurban yaşayabilir!

  acilis: {
    sahne: 'pastane',                      // manifest scenes kimliği
    hava: 'kar',                           // isteğe bağlı: kar | yagmur. Yoksa içeride toz, `yagmur: true` sahnede yağmur
    ihbar: [                               // en az 3 satır, her biri 170
      { k: 'telsiz', m: 'Kadıköy’de bir pastane, bir zehirlenme.' },
      { k: 'mudur', yuz: 'gergin', m: 'Kimse çatalına dokunmasın.' },
      { k: 'A', m: 'Duydun mu {o}? Tatlı yok.' },
    ],                                     // k: bölüm 5. yuz: bölüm 6
    gorev: 'Zehir pastaya nasıl girdi?',   // 110
  },

  supheliler: [                            // 3–6 kişi
    { id: 'nuri', kisi: 'asci',            // id kısa ve kalıcı; kisi yerine img (eşya kimliği) de olur, o zaman sorgulanamaz
      ad: 'Nuri Kaya', yas: 52, is: 'Tatlı ustası',                // ad 22, is 30
      bag: 'Yarışmayı üç yıldır ikinci bitiriyor.',                // 100
      nitelik: { mutfakta: true, solak: false },                   // GERÇEKLER. Çözüm bunlarla denetlenir
      pano: { sebep: 1, arac: 1, firsat: 1 },                      // katilde üçü de 1
      neden: { sebep: '…', arac: '…', firsat: '…' } },             // pano ipucu, her biri 92, hepsi zorunlu
    { id: 'ece', kisi: 'kadin_ressam', /* … */
      nitelik: { mutfakta: false },
      pano: { sebep: 1, arac: 0, firsat: 0 },                      // masumda EN AZ BİR 0
      temize: ['d_foto'] /* … */ },                                // masumu aklayan delil(ler). Katilde yazılmaz
  ],

  deliller: {                              // anahtar: d_ (olay yeri, ifade) ya da r_ (rapor) ile başlasın
    d_catal: { ad: 'Kararmış çatal',       // 26
      img: 'catal',                        // manifest items kimliği. img yoksa kisi zorunlu (yüzü gösterilir)
      tur: 'esya',                         // esya | iz | belge | lab | ifade
      kisi: 'nuri',                        // isteğe bağlı: defterde kime bağlı
      m: 'Yalnız bu çatal kararmış. Zehir pastada değil, çataldaymış.',   // 185
      incele: { tip: 'sil', yazi: 'N.K.' } },                      // isteğe bağlı elle inceleme, bölüm 7
    d_foto: { ad: 'Jüri fotoğrafı', img: 'fotograf', tur: 'belge', kisi: 'ece', m: '…' },
  },

  adimlar: [
    // ---- OLAY YERİ ----
    { id: 's1', t: 'sahne', sahne: 'pastane',
      giris: '{A} feneri alsın, {B} mor ışığı.',                   // 130
      esyalar: [                                                   // aranan önemli eşyalar
        { i: 'catal', delil: 'd_catal', ad: 'Kararmış çatal' },    // i: items kimliği. ad: listede görünen ad (22)
        { i: 'fotograf', delil: 'd_foto', gor: 'A' },              // gor: yalnız o oyuncunun ışığında görünür
      ],                                                           // yer: 'masa' yüzey ister; a: 0–23 belli bir çapa; x,y (0–1), s, rot elle yer
      izler: [{ iz: 'parmak', ad: 'Parmak izi', delil: 'd_iz' }],  // HEP mor ışıkta. ayak el parmak leke surukleme yazi ok
                                                                   // iz: 'yazi' ise metin: 'İKİNCİ KAPI' (18)
      dolgu: 6,                  // aranacak sıradan eşya: sayı ya da kimlik listesi
      kalabalik: 5,              // aranmayan süs: sayı ya da kimlik listesi
      ozel: 2,                   // dolgunun kaçı tek kişiye görünsün
      olmasin: ['bicak'],        // rastgele dolguya girmesin
      karanlik: true, yagmur: true },                              // isteğe bağlı hava
      // aranacak toplam (esyalar+izler+dolgu) 8–18; kalabalık ile birlikte en çok 24

    // ---- LABORATUVAR ----
    { id: 'l1', t: 'lab', tip: 'zehir', gerek: ['s1'], zor: 1, ad: 'Çataldaki madde',      // zor 1–3, ad 30
      dogru: 'Baldıran',
      sonuc: { m: 'Baldıran. Çok az bir miktar.', delil: 'r_zehir' } },                    // m 150; delil raporu verir
      // tür başına alanlar: bölüm 4

    // ---- ARA SAHNE (isteğe bağlı) ----
    { id: 'a1', t: 'ara', ad: 'Yonca’dan haber', ust: 'Merkezden telefon', gerek: ['l1'], sahne: 'restoran',
      delil: 'd_kayit', satirlar: [{ k: 'yonca', yuz: 'mutlu', m: '…' }] },

    // ---- SORGU ----
    { id: 'q1', t: 'sorgu', kisi: 'nuri', gerek: ['l1'],
      sabir: 7,                  // 4–12. Bitince avukat gelir
      taban: 74,                 // dinlenme nabzı, 58–98
      yuz: 'normal', giris: 'Önlüğü bembeyaz. Fazla bembeyaz.',    // 130
      profil: ['Övülünce gevşer.', 'Suçlanınca susar.'],           // 1–3 cümle, yalnız gözlemci görür, her biri 90
      sorgucu: 'A',              // isteğe bağlı; yazılmazsa sırayla değişir
      konular: [                 // 2–8 konu
        { id: 'catal', ad: 'Çatallar',                             // 24
          sart: false,           // isteğe bağlı konu: sormadan da sorgu biter
          kosul: { delil: 'd_catal' },                             // delil | konu | yalan | ifade (hepsi birden sağlanmalı)
          yol: {                 // nazik | sert | blof  — ya da yalnız başına tek
            nazik: { s: 'Sofrayı kim kurdu?',                      // soru 84
              c: ['“Ben kurdum.”', '“Her çatalı tek tek sildim.”'],// cevap: metin ya da sıralı metinler, her biri 175
              yuz: 'mutlu', nabiz: 6,                              // nabiz: nabza eklenir (+/-)
              sabir: 0,          // 0 ya da eksi: sabırdan düşer
              ifade: 'i_sildim', // söylenen iddia (ifadeler anahtarı)
              delil: 'd_not',    // bu cevap bir delil kazandırıyorsa
              iz: { yer: 'goz', m: 'Gözü çatala kaydı.' } },       // gözlemcinin yakalayacağı işaret: goz agiz ter el ses nabiz (64)
            sert: { s: '…', c: '…', sabir: -2, olur: false },      // olur:false = konu kapanmaz, başka yol denenir
          } },
        { id: 'ilac', ad: 'Bahçedeki bitki', kosul: { yalan: 'i_sildim' }, yol: { tek: { s: '…', c: '…' } } },
      ],
      ifadeler: {                // kimlikler bütün vakada tek olmalı
        i_sildim: { m: 'Bütün çatalları kendim sildim.',           // 90
          yalan: {               // yazılmazsa ifade doğrudur
            kanit: ['d_catal'],  // herhangi biri yeter
            neden: 'Kararmış çatalda başka birinin izi var.',      // 92
            ipucu: 'Çatallardan biri ötekilere benzemiyor.',       // 95
            sart: false,         // isteğe bağlı yalan
            kir: { c: ['“Peki…”'], yuz: 'saskin', delil: 'd_itiraf' } } },   // çözülme sözü zorunlu; delil isteğe bağlı
      },
      savunma: '“Bununla mı geldiniz?”',   // yanlış kanıt gösterilince
      avukat: '“Müvekkilim yoruldu.”',     // sabır bitince
      bitis: 'Nuri’nin elleri artık temiz değil.' },               // 130

    { id: 'pano', t: 'pano', gerek: ['q1', 'q2'] },                // tam bir tane, id'si pano
  ],

  cozum: {
    katil: ['nuri'],                       // iki kişi olabilir (kurallarda rol gerekir)
    kilit: ['r_zehir'],                    // suçlamada kabul edilen kilit deliller
    motif: { secenek: ['…', '…', '…'], dogru: 1 },                 // en az 3, her biri 56
    kurallar: [{ delil: 'd_catal', nit: 'mutfakta', deger: true, m: 'Çatallar mutfakta hazırlandı.' }],
    bilgiler: [{ delil: 'd_foto', kisi: 'ece', nit: 'mutfakta', deger: false }],
  },

  yanlis: { ece: '“Ben fotoğraftaydım!”', genel: '…' },            // masum suçlanınca; her masuma ya da genel
  itiraf: [{ yuz: 'gergin', m: '“…”' }, { k: 'A', m: '…' }],       // en az 4 satır, 175. k yazılmazsa katil konuşur
  son: ['…', '…'],                         // epilog, her biri 230
  dosyaNotu: '{A} ile {B} pastayı yine de yedi.',                  // 200, çifte özel küçük şaka
  iz: { m: 'Tarif defterinin arasında bir mezura vardı.' },        // Terzi hattı, 200
  sonSahne: 'sorgu',                       // isteğe bağlı, itirafın geçtiği yer
};
```

## 4. Laboratuvar türleri

Hepsinde `tip`, `zor` (1–3), `gerek`, `sonuc: { m, delil }` bulunur. Vaka başına en az 2; aynı türü bir vakada iki kez kullanmayın.

| tip | Kim ne görür | Ek alanlar |
|---|---|---|
| `parmakizi` | A izin üst yarısı, B alt yarısı | `kisiler: [şüpheli…]`, `dogru` (sicil kayıtları kendiliğinden eklenir) |
| `dna` | A bir bant, B öteki; ikisi de hizalar | `kisiler`, `dogru` |
| `ayakizi` | A izi ölçer, B ayakkabı rafına bakar | `kisiler`, `dogru`; isteğe bağlı `numara: { kisi: 37 }` ve `desen` (0 zikzak, 1 kareli, 2 enine çizgili, 3 petek, 4 yuvarlak): metinde ölçü ya da taban adı geçiyorsa mutlaka yazın |
| `belge` | Yırtık kâğıdın parçaları ikiye bölünür | `metin`: 5–11 satır, satır en çok 32 harf |
| `ses` | Herkes bir ayarı çevirir, ötekinin göstergesini görür | `kayit` (130), `soru` (60), `secenek` (en az 3, 24), `dogru` (sıra no), `arka` (lab/index.js içindeki `SESLER`), `kadin` |
| `sifre` | A işaretleri, B cetveli görür | `kelime`: büyük Türk harfleri, en çok 9 |
| `zaman` | Tanık sözleri ikiye bölünür, sıra ortaktır | `olaylar: [{ id, s: '21.10', m (52), k }]` doğru sırada (en çok 8), `ipucu: [{ kim: 'A', m (110), k: [[…]] }]` |
| `kamera` | A görüntüyü, B düğmeleri ve araç kaydını | `saat`, `gizli: [plaka harf sıraları]`, `araclar: [{ plaka, renk, tip, kim }]` (en az 4), `dogru` (sıra no) |
| `zehir` | A damlatır, B çizelgeyi okur | `dogru` (madde adı), isteğe bağlı `maddeler` |
| `otopsi` | A ölçümü, B soğuma çizelgesini | `ortam` (5 10 15 20 25 30), `kalin`, `bulunma: '01.30'`, `olum: '23.30'` (fark yarım saatin katı) |

`zaman` ipucundaki `k` makine içindir: `['a','<','b']` a önce, `['a','|','b']` b hemen sonra, `['a','=',1]` a birinci sırada. İpuçları sırayı **tek türlü** belirlemelidir; doğrulayıcı bütün dizilişleri dener. `m` metni ile `k` aynı şeyi söylemelidir, bunu makine denetleyemez.

`kamera` için gizlenen harflerden sonra plaka + renk + araç tipi tek aracı göstermelidir. Renk ve tip adları `lab/index.js` içindeki `RENK` ve `TIP` listelerindendir (`kirmizi`, `yesil`, `sari` anahtar olarak yazılır, ekranda Türkçe görünür).

## 5. Konuşanlar ve yer tutucular

`k`: `mudur` (Müdür Kenan: kuru, babacan), `leyla` (Dr. Leyla, adli tıp: net, soğukkanlı şakalar), `yonca` (Memur Yonca: hızlı, neşeli), `rifki` (Rıfkı Bey, arşivci: kibar, hep çay teklif eder), `telsiz`, `telefon`, `A`, `B` ya da bir şüphelinin `id` değeri.

`komiser`, `bilim_kadini`, `kadin_polis`, `emekli_ogretmen` yüzleri karargâha ayrılmıştır; kurban ya da şüpheli olamazlar (tek istisna: 50. dosyada `emekli_ogretmen`).

Yer tutucular: `{A}` `{B}` oyuncu adları; `{ben}` ekrana bakan; `{o}` ortağı (sorgu konularında `{ben}` iki telefonda da soruyu soran, `{o}` gözlemcidir; `{ben}` ile başlayan soru tırnaksız, eylem olarak yazılır). Ekler kendiliğinden uyar: `{A.in}` (Can’ın), `{A.i}`, `{A.e}`, `{A.le}`, `{A.de}`, `{A.den}`. Eki elle yazmayın. Oyuncuların cinsiyetini, ilişkisini varsaymayın.

## 6. Yüzler

`yuz`: `normal mutlu gergin kizgin uzgun saskin`. Yaş, manifestteki yaştan en çok 9 yıl sapsın. Kişi, sahne ve eşya kimlikleri: `web/assets/games/detective/manifest.js` (açıklaması `docs/DEDEKTIF_SANAT.md`). Belge görsellerinin üstündeki yazılar okunmaz; metni siz yazarsınız.

## 7. Elle inceleme (`incele`)

| tip | Oyuncu ne yapar | Alan |
|---|---|---|
| `cevir` | Eşyayı döndürüp arkasını okur | `yazi`: satır en çok 34 |
| `sil` | Tozu ovalar | `yazi` (isteğe bağlı) |
| `yakin` | Büyüteçle gezer | `noktalar: [{ x, y, m, not }]` (.1–.9; m 22, not 40) |
| `uv` | Yalnız B mor ışıkla görür | `noktalar` |
| `ac` | Üç kez dokunup açar | `yazi`: içindeki kâğıt, satır en çok 200 |

Sahne başına 2–4 inceleme yeter; hepsi inceleme isterse arama yavaşlar. `yakin` noktaları eşyanın çizili olduğu yere düşmeli: görselin kutusunda sol üst 0,0, sağ alt 1,1.

### Fotoğraf delilleri (`foto`)

`img: 'fotograf'` görseli bir manzaradır. Metin başka bir şey anlatıyorsa delile `foto` ekleyin; oyun baskıyı sahne ve portrelerden kendisi üretir:

```js
foto: { sahne: 'garaj', kes: [0, .3, .5], kisi: ['dede', 'yazar'], kazi: 1, renk: 1, yuz: 'normal' }
```

`kes`: sahneden alınan parça (sol, üst, genişlik; oran). `kisi`: en çok dört yüz. `kazi`: yüzü kazınmış kişinin sırası. `renk`: sepya yerine renkli. `yuz`: ifade (varsayılan `mutlu`). Sahne yerine çizim: `fon: 'dag' | 'peri' | 'kazi'`.

## 8. Adil çözüm kuralları

Doğrulayıcı bunları denetler:

- **Tek çözüm.** `kurallar` suçlunun niteliklerini, `bilgiler` kimin hangi niteliği taşıdığını delille kanıtlar. Kurallara çelişmeyen tek şüpheli katil olmalıdır. İki katilde her kurala `rol` yazın; her role tek kişi uymalıdır.
- `bilgiler[].deger`, şüphelinin `nitelik` değeriyle aynı olmalıdır.
- Her masumun `temize` delillerinden en az biri, onu eleyen bir `bilgi`ye bağlı olmalıdır.
- **Çıkmaz yok.** En kötü soru yolundan gidilse bile çözümün dayandığı bütün deliller ele geçmelidir. Bir konunun `delil` alanını bütün geçerli yollara yazın.
- Zorunlu bir yalanın kanıtı, o sorgudan **önce** (ya da aynı sorguda kesin) bulunmalıdır. Gerekirse `gerek` ekleyin.
- En iyi yolların toplam sabır kaybı `sabir` değerinden az olmalıdır.
- Her delili bir adım vermelidir.

Doğrulayıcının göremedikleri, yani sizin işiniz:

- Yanlış iz de anlamlı olsun: masumun yalanı utançtan, korkudan ya da sevgiden gelsin.
- İpucu, cevabı söylemesin; nereye bakılacağını göstersin.
- Suçlamada yalnız `kilit` kabul edilir. Katili gösteren başka güçlü delil varsa onu da listeye ekleyin, yoksa oyuncu haklıyken kaybeder.
- Olay saati, bilet saati, çizelge ve ifade saatleri birbirini tutsun.

## 9. Dil ve ton

- Sürükleyici, hafif mizahlı, sıcak. Kan, ayrıntılı şiddet, cinsellik, gerçek kişi ve gerçek marka yok. Çocuk kurban yok.
- Kusursuz Türkçe yazım. `“ ”` ve `’` kullanın; düz tırnak, `...`, emoji yok (`…` var). Saatler `21.40` biçiminde.
- Cümleler kısa olsun: telefonda okunuyor. Şüpheli sözleri “ ” içinde; hareket betimlemesi tırnaksız.
- Her karakterin bir takıntısı olsun: Hacer Usta’nın dizleri, Selin’in elma çizemeyen öğrencileri gibi.

Oynayarak deneme (iki telefon, `duo/tools/duo.mjs`): `D.pair('detective', 7)`, sonra iki sayfada `__duo.runtime.cur.view.test.autoplay(true)`. Otomatik oyun yalnız akışı sınar; metni ve zorluğu elle oynayıp görün.

## 10. Sezon hattı

Her vakanın arkasında **Terzi** vardır: “Herkese ölçüsüne göre bir suç diker.” İnsanlara plan verir, kendisi hiç görünmez. İşareti kırmızı iplikle dikilmiş sedef düğme ve “Prova bitti” sözüdür.

- **1–10** işaretler rastlantı gibi durur. 10. dosyada düğmelerin tek alıcısı olduğu anlaşılır.
- **11–20** planların hepsi “ölçü” diliyle yazılmıştır; ilk el yazısı gelir.
- **21–35** 1998’deki okul yangını belirir. Beş kişi yalan tanıklık etmiştir.
- **36–49** kurbanların ve katillerin o yangına bağı çıkar; Terzi karargâhın içinden haber alıyordur.
- **50** Terzi, arşivci **Rıfkı Karan**’dır. Kızı Defne yangında ölmüş, beş yalancı tanık yüzünden dosya kapanmıştır.

Rıfkı Bey 1–49 arasında sıcak, yardımsever ve biraz fazla bilgili görünsün. İpuçları geriye bakınca adil olsun: dosyaları kırmızı iple diker, “ölçüp biçilmiş” der, gelmediği yeri tarif eder. **50’den önce onu açıkça suçlayan bir cümle yazmayın.** Vaka başına `iz.m` alanındaki tek küçük parça yeter.
