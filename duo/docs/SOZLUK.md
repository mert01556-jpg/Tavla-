# Türkçe sözlük (js/shared/sozluk.js)

Kelime Kapışması, İsim Şehir, Çarkıfelek ve Çiz Bakalım bu modülü paylaşır. Her şey yereldir, internet istemez.
Veri: `web/assets/shared/sozluk/` · `kelime.bin` 440 KB, `isim.json` 354 KB, `cark.json` 38 KB, `cizim.json` 15 KB.

```js
import { sozluk, upper, lower, letters, baslik, ALFABE } from '../../shared/sozluk.js';
await sozluk.load();                      // kelime + İsim Şehir. Yalnız biri: load('kelime') / load('isim'); her şey: load('hepsi')

// ── Kelime
sozluk.has('KİTAPLAR')                    // true (büyük/küçük harf ve şapka fark etmez)
sozluk.has('kitaplar', { temel:true })    // false: yalnız sözlük maddesi (yalın hâl, mastar)
sozluk.info('kitabım')                    // { ok, temel, kok:'kitap', neden }  neden: null | 'yok' | 'kisa' | 'uzun' | 'harf' | 'ayip'
sozluk.common('ev')                       // 0..1 yaygınlık. Bot eşiği: kolay ≥ .6, orta ≥ .35, zor 0
sozluk.anagram('KTİAPE?', { min:2, max:15, pattern:'..A..', limit, temel, common, sirala:'uzun'|'yaygin', agir })
                                          // ['katiple', …] küçük harf; '?' = joker; pattern: '.' boş kare, harf = tahtada duran taş
// Tahtada bir satır ya da sütun için bütün yerleşimler (bot, ipucu):
const izin = satir.map((c, i) => c ? null : sozluk.capraz(ustundekiHarfler, altindakiHarfler)); // null = serbest
sozluk.yerlestir(satir, 'elmtiş?', { izin, capa, common, temel })
   // satir: ['', '', 'k', …]; capa: [bool] en az birine değmek gereken hücreler
   // → [{ bas, kelime, yeni:[{ i, h, joker }] }]  iki uçta taş kalmaz, en az bir taş elden çıkar

// ── İsim Şehir
sozluk.kategoriler                        // [{id,ad}] isim, sehir, hayvan, bitki, esya, ulke, yemek, meslek, unlu, film
sozluk.check('hayvan', 'kopek', 'K')      // { ok, known, olasi, norm:'Köpek', ayni:'kopek', neden, oneri, duzeltildi, bilgi, cins }
sozluk.ornek('sehir', 'K', { rng, zorluk:'kolay'|'orta'|'zor', haric:['Konya'] })  // bot cevabı ya da ipucu; yoksa null
sozluk.harfler(['isim','sehir','hayvan'], 6)   // bu kategorilerin hepsinde en az 6 cevabı olan harfler (Ğ hiç gelmez)

// ── Çark ve çizim
await sozluk.cark()                       // [{ id, k:'Atasözü', t:'DAMLAYA DAMLAYA GÖL OLUR', y? }]
await sozluk.cizim()                      // { kolay:[{ t:'kedi', y? }], orta:[…], zor:[…] }
upper('ısırgan')  lower('IŞIK')  letters('Kâğıt')  baslik('ıhlamur')   // 'ISIRGAN' 'ışık' ['K','A','Ğ','I','T'] 'Ihlamur'
```

## Kelime kuralları
- 2–15 harf, yalnızca 29 harf. Şapkalı harfler şapkasız sayılır (kâğıt → kağıt).
- Kabul: sözlük maddeleri, mastarlar ve düzenli çekimler: çoğul, iyelik, hâl ekleri, -ki, bütün zaman ve kişiler, birleşik zamanlar (gidiyordu, gelseydi), ortaç ve ulaçlar, yeterlik, ek fiil (güzeldi, evdir).
- Ret: özel adlar, kısaltmalar, q/w/x, bitişik yazım yanlışları (birşey, herkez), kaba ve aşağılayıcı sözler (`neden: 'ayip'`; "Bu kelimeyi sayamayız" gibi kibar bir ileti göster).
- Ağır ama geçerli sözler (hastalık, şiddet, cinsellik, hakaret) `has` ile kabul edilir; `anagram`, `yerlestir` ve `ornek` bunları önermez (`agir:true` ile gelir).
- `kok` ek çözümlemesiyle tahmin edilir (sık 6000 çekimde yaklaşık %98,6 doğru); kabul kararını etkilemez, yalnızca yaygınlık ve gösterim içindir.

## İsim Şehir denetimi
- Sıra: birebir → eksik Türkçe harf ve boşluk (kopek, buz dolabı) → çoğul (kediler) → yazım kayması (5+ harfte 1, 10+ harfte 2). Çok kelimeli adlarda pay kelime başınadır ve değişen kelime sözlükte varsa düzeltilmez: “Kova çiçeği” → `known:false`, `oneri:"Kına Çiçeği"`.
- Harf kuralı katıdır: I ile İ, S ile Ş ayrıdır; ama klavyeden "sahin" yazan Ş harfinde Şahin sayılır.
- `ok:false, neden:'bilinmiyor'`: listede yok demektir, kesin yanlış demek değildir. Partnere "Sayılsın mı?" diye sor.
- `ok:true, olasi:true`: listede yok ama kalıba uyuyor (… çorbası, … kuşu, … mühendisi) ya da bilinen bir ada çok yakın.
- `neden:'harf'`: cevap başka harfle başlıyor. `neden:'bos'`: boş.
- İki oyuncunun cevabı aynı mı diye `ayni` alanlarını karşılaştır (urfa = Şanlıurfa, sokrates = socrates).
- Ünlü listesi tarih ve kültür kişileridir; yaşayan pek çok sanatçı bilerek yoktur, partner onaylar.

## Çark
`t` büyük harf ve boşluktur; birkaç bulmacada kesme işareti ’ vardır (ÜSKÜDAR’I). Harf olmayan her şeyi baştan açık göster. `y` varsa şapkalı doğru yazımdır, çözüm ekranında kullan. 704 bulmaca, 9 kategori, 8–40 harf, en uzun kelime 14 harf.

## Çizim
804 kelime: 218 kolay, 282 orta, 304 zor. En uzunu 26 karakter.

## kelime.bin biçimi
`SZL1`, uint32 ağ uzunluğu, uint32 madde sayısı, ağ, maddelerin yaygınlığı (yarım bayt, alfabetik sıra).
Ağ: uint32 düğüm sayısı, çocuk önce sıralı düğümler. Kenar: bayt = harf(5 bit) | 32 son kenar | 64 kelime sonu | 128 madde; ardından çocuğa geri uzaklık (varint, 0 = çocuk yok). Kök son düğümdür.

## Ölçümler
46 bin madde, 4,92 milyon biçim. Elle hazırlanan örneklemde: 336 gerçek kelimenin 334'ü bulundu (%99,4), 301 uydurma ya da yanlış yazımın 8'i kabul edildi; kesinlik %97,7. Kabul edilenler başka bir kelimenin geçerli çekimidir (emre = emir+e, borduk = bor+duk, burunu = buru+n+u). Sonradan yazılan 115 günlük çekimin tümü bulundu.
İsim Şehir: 197 doğal cevabın 193'ü bilindi, 50 yanlış cevabın hiçbiri geçmedi.
`anagram` 7 taş: ortanca < 0,1 ms, jokerle 10–25 ms (Node). Tarayıcıda, işlemci 4 kat yavaşlatılmışken: bütün veriler ~1 sn, jokerli 15 satır taraması 0,5–1 sn. Zor botta satırları karelere bölüştür.

## Kaynaklar
Zeyrek/Zemberek (MIT, Apache-2.0), dictionary-tr (MIT), turkish-names (Apache-2.0), turkey-neighbourhoods (MIT), i18n-iso-countries (MIT), GeoNames (CC BY 4.0). Ayrıntı: `assets/shared/sozluk/CREDITS.json`. Hayvan, bitki, eşya, yemek, meslek, ünlü, film, çark ve çizim listeleri bu oyun için yazıldı.
