# Son Kat: Pervane Oteli

İki kişilik gerilim gecesi. 1930'lardan kalma bir İstanbul otelinde asansörle kat kat çıkarsınız; her katta başka bir oyun, kaybeden bir sigorta verir. Arada kasa kararı (paylaş ya da kap), en üstte **Son Sigorta**. Kaybeden pijamayla çamaşırhaneye kayar, kazanan Kral Dairesi'nde uyur ve yarının ev kuralını seçer. Ev sahibi beyaz eldivenli Zarif Bey'dir.

Türler: **Tam gece** (6 kat, ~15 dk), **Kısa gece** (4 kat, ~7 dk), **Tek oyun** (üçte iki).

| Kat | Tür | Oyun | Sonuç |
|---|---|---|---|
| 1 | `karsi` | Papaz Kaçtı, Birini Çek ya da Cam Koridor | kaybeden −1 sigorta |
| 2 | `masa` | Saatli Bavul, otelin konuklarıyla | kaybeden −1, bir konuk elenir |
| 3 | `omuz` | Davul Zurna, ikiniz takım | başaramazsanız ikiniz de −1 |
| 4 | `kasa` | Kasa kararı | paylaş/kap tablosu (`gece.js` `kasaSonuc`) |
| 5 | `karsi` | geride olan seçer | kaybeden −1 |
| 6 | `son` | Son Sigorta | kalan sigorta = finaldeki lamba (`finalKur`) |

Kısa gece: karşı, kasa, karşı, son. Zorluk basamağı 1-4 (`basamakBul`) gece sayısıyla artar; `basamak: rahat/oto/sert` ile sabitlenir.

## Kat oyunu yazmak: sözleşme
Oyununun dosyası `js/games/sonkat/<id>.js` (papaz, cek, bavul, davul, cam). Örnek: `sigorta.js`; gerçek zamanlı örnek: `davul.js`.

```js
export default {
  id: 'papaz',
  odalar: ['kasa'],                 // otel.js ODALAR (oda/<ad>.glb). Oyun odası İLK sırada
  kur(K) {                          // insan tarafı. K.kok (THREE.Group) ve K.el (div) senin; kat bitince motor kaldırır
    return {
      async hazirla() {},           // önceki kat oynanırken çağrılır: dosyaları yükle, ağları K.kok'a ekle. ~1 sn'yi aşma
      sahne() {},                   // kapı açılmadan hemen önce: kamera, kişiler, ışık
      basla({ devam }) {},          // K.dinle(...) ve K.muhur.bekle(...) BURADA. devam: yarım kalan kata dönüldü
      kare(dt, t, tOrtak) {},       // her kare; yeni nesne üretme
      dur() {}, sur() {}, sok() {}, // duraklat / sürdür / sök (kendi zamanlayıcın varsa)
      oto(acik) {},                 // test: kendi kendine oynasın. Zorunlu
      durum() { return {} },        // test: kısa özet
    };
  },
  bot(K) { return { basla({ devam }) {} }; },   // aynı kayıt, çizimsiz K. K.zeka: 'kolay' | 'orta' | 'zor'
};
```
`basla`'dan hemen sonra motor `K.ac()` çağırır: o ana kadarki satırlar `eski=true` ile yeniden oynatılır (durum kur, canlandırma yapma). Kurtarma ve yeniden bağlanma böyle bedava gelir; tek şart durumun **yalnız satırlardan** kurulmasıdır.

### Kim ne yapar
Kurucu telefon (ve tek kişilik oyunda bu telefon) **hakemdir**: `K.hakem`. İnsan, bot ve otomatik oyuncu aynı yoldan hamle yapar.

| Çağrı | Anlamı |
|---|---|
| `K.ben, K.o` | `'A'` / `'B'` |
| `K.iste({e:'tak', i:3})` | hakemden hamle iste |
| `K.dinle(fn(e, n, eski), karar(istek, rol))` | onaylı satırları sırayla al. `karar` yalnız hakemde çalışır, denetler ve `K.yaz` der |
| `K.yaz({e:'tak', …})` | hakem: satır ekle (`z` = kat saati kendiliğinden) |
| `K.sir.yaz(ad, x)`, `K.sir.oku(ad)` | hakemin sırrı. Paylaşılan duruma yalnız özeti yazılır, asıl değer telefonunda kalır |
| `K.sir.ver(ad, rol, d)` → `K.sir.benim(ad, fn)` | sırdan bir parçayı yalnız o oyuncuya ver |
| `K.muhur.sec(ad, x)` / `.bekle(ad, fn({A,B}), konan)` / `.kapat(ad, varsayilan)` / `.durum(ad)` | aynı anda gizli seçim: iki özet de gelmeden kimse değeri açmaz. `kapat`: süre dolunca hakem |
| `K.gizliRng()` | saklanacak şans. `K.rng(tuz)` iki telefonda **bilinir**, gizli bilgi için kullanma |
| `K.t()`, `K.zamanla(t, fn)`, `K.sonra(sn, fn)` | kat saati (0 = başlangıç). Bağlantı kopunca ya da duraklatınca durur |
| `K.sure(sn)` | hamle süresi; “Acele Servis” kuralında kısalır. **Hep bunu kullan** |
| `K.sayac(bitis, toplam)` / `K.sayac(null)` | süre çubuğu (son 5 saniyede tik tak) |
| `K.bitir({k, p:{A,B}, …})` | hakem: kat bitti. `k`: kazanan, `null` = berabere |
| `K.state(ad, x)` / `K.onState(ad, fn)` | sürükleme gibi geçici, sık veri |

`K.bitir` ek alanları: `omuz` katında `g: true/false` (takım başardı mı) ve `e:{A,B}` (kişisel katkı); `masa` katında `cik:[konukId]` (elenenler), `kin:{konukId:'A'}` (konuk kime küstü); `not` sonuç kartının altına cümle, `bekle` sn.

### Sahne ve yardımcılar
- `K.bas` 1-4 zorluk, `K.tur` kat türü, `K.kural` ev kuralı, `K.tek`, `K.hesap.sig` sigortalar, `K.konuklar` `[{id, ad, unvan, huy, soz, gor(), eski}]` (`konuk.js`; `huy.cesaret`, `huy.sebat`…).
- `K.kamera.git({p, h, yat, dik}, sn)`: `yat` yatay görüş açısı, dar ekranda da aynı genişlik görünür. `K.otel.isik(0..1)`, `.isikAni(k)`, `.titret(sn)`, `.parla(0|1, {x,y,z}, renk, güç, sn, yayılma)`, `.parca.kiv/.cam/.duman/.kon.emit({...})`, `.hale(renk, boy, opaklık)`, `.eldiven.koy(p, r, 'acik'|'isaret'|'tut')`, `.levha(g, y)`, `.resim('oda/gece')`, `.ekran(v3)`, `.stage.pickPlane(x, y, yükseklik)`.
- Malzeme: `K.otel.esya({ renk | doku: K.otel.doku.palet, parlak: 0..1 })`. Odanın pişmiş ışığıyla uyumlu tek gölgelendiricidir; başka PBR malzeme ekleme (oyun içinde derleme sıfır kalmalı). Tek renkli parçalar için `esya.js`: `boya(geo, renk)`, `birles([...])`, `torna(...)`, `PALET`.
- Kişiler `K.kisi.A/B` (chibi): görünür yapıp yerleştir; kat bitince motor kaldırır. `K.otel.kisiIsik({...})`.
- `K.ui.can(rol, n, en, 'sig'|'lam'|'el')`, `K.ui.sira(rol)`, `K.ui.son(rol, yazı)`, `K.ipucu(yazı|[düğümler]|null)`, `K.ogret(ad, n)` (ilk n seferde true).
- `K.zarif.soyle(an, {k, y, n}, {onem})`, `K.an(atismaAni, kim)`, `K.duyur(yazı, {alt, ton, kim, sure})`, `K.ses.cal(ad, {vol, pitch, when})`, `K.muzik('sus'|'bitis')`, `K.haptic(ms)`, `K.defter.say(rol, anahtar, n)` (Rakip Defteri; `defter.js` `SATIR`).

### Kurallar
1. Partnerin gizli bilgisi hiçbir zaman satıra, `state`'e ya da `shared`'a açık yazılmaz. Bot da yalnız kendi gördüğüyle düşünür.
2. İlk hamle 10 saniyede; kural tek cümle (`oyunlar.js` `cumle`).
3. Yalnız `transform`/`opacity` canlandır; kare başına nesne üretme; süreler saniyeye bağlı.
4. Alttaki 62 px atışma şeridinindir; üstteki kontrol levhası `data-atisma-kacin` alır.

Deneme: `?bot&game=sonkat&level=0&params={"gece":"tek","oyun":"papaz"}`, `__duo.runtime.cur.view.test.autoplay(true)`, `.test.durum()`.

## Son Sigorta
Sekiz sigorta; kaçının canlı olduğu açıkça söylenir. Herkes ikisinin (basamak 3'ten sonra birinin) içine gizlice bakar. Sırayla bir sigortayı ya kendine ya ona takarsın: canlıysa takılanın lambası söner; **kendine taktığın boşsa sıra sende kalır**. Son lambası sönen kaybeder. Basamak 3: bir sigorta çift hatlı (−2). Basamak 4: canlı sayısı aralık olarak söylenir. Eşya: **Fener** (bir sigortanın içi), **Bant** (sıradaki canlı lamba söndürmez).

Kurallar `sigorta-kural.js`, düşünen taraf `sigorta-zeka.js`, denge benzetimi `dev/denge.mjs` (`node js/games/sonkat/dev/denge.mjs 20000`): eşit lambada ilk başlayan %52-58 (bu yüzden 1-2. basamakta ikinci oynayan bir Fener alır, sonuç %50-55), bir lamba önde olan %61-66, liderlik oyunların %42-59'unda el değiştirir, ortalama 10-17 hamle, 1,3-2,2 dk. Gecede finale önde giren %57-60 kazanır; tam gecelerin %20'si, kısa gecelerin %36'sı finale eşit gelir. Tek oyunda 4'er lamba; ikinci ve üçüncü eli önceki eli kaybeden açar.

## Cam Koridor
Işık kuyusunun üstünde yan yana iki cam köprü, yedi sıra. Önce gizlice **onun** yolundaki çürük camları seçersin (20 sn, ilk dokunuş ilk saniyede); sonra her sırada ikiniz aynı anda bir cama basarsınız. Çürük cama basan ipin ucunda sallanır ve 1 lamba kaybeder; yedi sıra sonunda lambası çok olan kazanır. Beraberse en çok dört **beraberlik camı**. Yetişilemeyecek fark açılınca kalan sıralar oynanmaz.
- **Buraya bas:** onun camına dokunursan ekranında ok çıkar. Doğru da olabilir, yalan da. Canlı parmak: partnerin seçtiği cam çerçevesiyle görünür.
- **Fener** (gecede bir kat, 1 kez): o sıranın çürüğünü gösterir. Cevabı partnerin telefonu kendiliğinden verir. **Eminim** (1 kez): sağlamsa +1, çürükse −2. Aynı sırada ikisi birden olmaz.
- Basamak: 1) 9 sn · 2) 6,5 sn · 3) üç sırada (3, 5, 7) üç cam, ikisi çürük · 4) dört üçlü sıra, ışık söner, kendi tuzağının yerini de göremezsin.
- Gizlilik: yerleşim yalnız kuranın telefonunda (mühür `k<rol>`, hiç açılmaz). Her sıranın tuzağı ve adımı `r<sıra>` mühründedir; ikisi de basınca açılır. Satırlar: `kur, yuru, sira, fener, isik, ac`.
- Dosyalar: `cam.js` akış ve arayüz, `cam-kural.js` kural (saf), `cam-zeka.js` bot, `cam-sahne.js` camlar, kırıklar, ip. Oda `kuyu`.

## Davul Zurna
Biri sahnede sırtı dönük davul çalar, öbürü 30 adımlık halıda ona koşar. Basılı tut: koş; bırak: kayarak dur. Zurna susunca güve kanat açar, kıpırdayan 8 adım geri gider. 40 saniyelik iki tur, roller değişir; çizgiye önce varan, varan yoksa uzağa giden kazanır. Davulcu ayak sesini duyar (beş çubuk: yakınlaştıkça dolar), iki kez **yalandan** dönebilir; 6-7 saniye dönmezse güve kendi uyanır.
- **Omuz omuza** (`K.tur === 'omuz'`): çift düğümlü çarşafla bağlı koşar (en çok 4 adım ara, geride kalan %12 hızlı), davulcu birinci konuk, iki konuk rakip çift. İkiniz de onlardan önce varırsanız kat sizin. 70 saniye.
- Basamak: 1) yavaş · 2) müzik hızlanır · 3) halı kaygan (0,5 sn) · 4) bakılırken burun kaşınır, halkayı basılı tutmazsan hapşırırsın.
- **Adalet:** kıpırdama koşanın telefonunda ölçülür. Pencere, dönüş satırının o telefona ulaştığı andan sonra dönüş süresi (0,58-0,74 sn) ve 0,12 sn hoşgörü geçince açılır; gecikme koşanın aleyhine işlemez. Partnerin konumu saniyede 12 kez `kos` ile gider, karşıda hızla uzatılıp yumuşatılır. Fizik saate bağlıdır: 60 ve 120 karede yol farkı 0.
- Satırlar: `tur, don, yalan, arka, yak, var, bit`. Ara kayıt `x/<tur><rol>` saniyede bir. Konukların koşusu yalnız `don` satırlarındaki zarlardan hesaplanır, iki telefonda aynıdır (`konukYer`).
- Dosyalar: `davul.js`, `davul-kural.js`, `davul-zeka.js`, `davul-sahne.js`. Oda `balo`. Ortak stil `hareket.css`.

Denge: `node js/games/sonkat/dev/denge-hareket.mjs davul|cam 3000`. Deneme biçimi: `params={"gece":"tek","oyun":"davul","bicim":"omuz","basamak":4}`.

Ölçüm (`node tools/olc.mjs sonkat:cam,sonkat:davul --sure 60`, iki telefon, kartsız ve kalabalık makine, çizim atlanarak):

| | Cam Koridor | Davul Zurna |
|---|---|---|
| kare başına betik, orta / %95 | 2,0 / 7,4 ms | 1,8 / 7,2 ms |
| işlemci, kare başına | 1,9 ms | 1,9 ms |
| çizim, üçgen | 35, 65 bin | 35, 51 bin |
| oyunda derlenen program | 0 | 0 |
| kare başına bellek, doku | 36 KB, 46 MB | 37 KB, 42 MB |

Tek sayfada, oyun başladıktan sonra 50 ms'yi aşan iş: ikisinde de 0 (25 ve 60 sn). Benzetim: Cam'da eşit botlar %49-51, beraberlik %1-2, düşüş kişi başı 3-3,6; Davul'da koşanın varma oranı %90-96, varış 28-30 sn; omuz omuza orta ikili %68-77, acemi %34-62, usta %74-83 kazanır, kat 26-48 sn. Konuklar gerideyken toparlanır, öndeyken tökezler (`konukZar` `fark`): fark `don` satırındaki zarlara işlendiği için iki telefonda aynıdır.

## Dosyalar
| Dosya | Görev |
|---|---|
| `index.js` | Gecenin akışı: evreler (`lobi`, `asansor`, `oyun`, `sonuc`, `ara`, `gece`), kurtarma, final töreni, bot |
| `gece.js` | Plan ve hesap (saf): katlar, sigortalar, kasa tablosu, final kurulumu |
| `cekirdek.js` | Hakemli kayıt, mühür, sır, durabilen saat |
| `otel.js` | Tek 3B sahne: odalar, ışık haritası gölgelendiricisi, asansör, eldiven, kişiler, parçacıklar, parça parça ısıtma |
| `arayuz.js`, `style.css` | Levhalar, süre, Zarif'in kartı, kat kartı, kapı geçişi |
| `ses.js` | Kat kat gerilen müzik, efektler, Zarif'in mırıltısı |
| `kasa.js`, `konuk.js`, `defter.js`, `oyunlar.js`, `sozler.js` | Kasa kararı, konukların huyu ve hafızası, Rakip Defteri, oyun ve ev kuralı listesi, sözler |

**Anahtar tablosu** (`defter.js` `ANAHTAR`): iki kişinin ayrı ayrı kazandığı on pirinç anahtar; sayaçlar defterdedir, oyun kurma ekranında görünür, yeni kazanılan sonuç ekranında söylenir. Yalnız oynayanın telefonunda belli olan sayaçlar (`gec`, `davYalan`) hakeme `sk-df` iletisiyle gider. Ortak madalyalar `core/progress.js`: `sk1` (ilk gece), `sk10` (10 gece).

Kayıt (`ctx.progress`, tek başına oynarken `solo/` önekiyle): `kayit {n, kural, kuralKim, ilk, son, kral}`, `konuk` (hafıza), `defter`.

Paylaşılan durum: `p {n, kat, evre, t0}`, `plan`, `s/<kat>` kat sonucu, `sec/<kat>` seçilen oyun, `k<kat>/…` katın kendi kaydı. Yarım gece kaldığı katın kaldığı satırından açılır.

## Varlıklar
Odalar, eldiven ve ışık haritaları `tools/uretim/sonkat/` betikleriyle üretilir (kendi modellerimiz). Kaynaklar ve lisanslar `assets/games/sonkat/CREDITS.json`.

## Akıcılık
Oyun içinde derleme sıfırdır: `otel.programlar()` kullanılabilecek bütün malzeme türlerini yükleme ekranında derler, `otel.isit(kok)` sıradaki katın dokularını ve ağlarını oyun akarken nesne nesne karta gönderir. Yeni bir malzeme türü gerekiyorsa `programlar()` listesine ekle.

`node tools/olc.mjs sonkat:sigorta sonkat:kisa` (iki telefon, kartsız makine, çizim komutları atlanarak; ekran kartı yükü ve gerçek fps ölçülmedi): kare başına betik 2,1-2,7 ms (orta), işlemci 2,3-2,5 ms, çizim 37-48, üçgen 44-45 bin, oyunda derlenen program 0, kare başına ayrılan bellek 39-45 KB.

## Denetim
`node tools/test-oyunlar.mjs sonkat --hafif` (kısa, tam altı tek oyun, `masa` ve `omuz`; `--hafif` ile kopma ve yeniden açılma yalnız `kisa` türünde denenir), `node tools/test-yarim-oyun.mjs sonkat`.

## Papaz Kaçtı
Kart salonu (`salon`). Biri kartlarını dizer, öbürü birini kendine çeker; papaz çekenin bir mumu söner; basamak 1-2'de 2, 3-4'te (yemin iki mum götürebildiği için) 3 mum (`mumSay`). Ortalama 8-10 çekiş, 1,7-2,4 dk. Eller 4, 3, 2 kart diye küçülür, sıra her elde değişir. İkiniz birer kez çekmeden kimse elenmez; ikiniz birden sönerseniz birer mumla devam (ilk çekenin üstünlüğü yok).
- **Kaldır:** tutan, bir kartı yukarı kaldırır (tuzak ya da iyilik), parmak üstündeyken de. Çekenin parmağı canlı görünür; portrenin gözleri onu izler.
- **Yemin et!** (basamak 3'ten sonra 1 kez): tutan "temiz" ya da "papaz" der. Yalana kanan 2 mum verir; yakalanan yalancı 1 mum.
- Basamak: 1) 9 + 10 sn · 2) 7 + 7 sn · 3) yemin · 4) 5 kart, iki papaz.
- Gizlilik: dizilim ve çekiş aynı mühürde (`t<el>`), ikisi de basınca açılır; hakem de önceden bilmez. Satırlar: `el, hazir, yemin, soz, ac`. Geçici: `k` kalkık kart, `p` parmak, `y` botun yüzü.

## Birini Çek
Kukla tiyatrosu (`tiyatro`). İki farklı el seç, eller açılınca birini çek; kalanlar taş, kâğıt, makas dövüşür. Yenilen kendi panosundan bir şalter indirir (ilk pano 5, yenisi 4 şalter); arızalı olan bir lamba söndürür. 2 lamba. Üç kez üst üste berabere: ikiniz de indirirsiniz.
- Basamak: 1) 7 + 3,6 sn · 2) 5 + 2,4 sn · 3) aynı ikili art arda yasak · 4) ilk çekişin rakibe gölge gibi görünür, bir kez değiştirebilirsin.
- Gizlilik: ikili `a<el>`, kalan el `b<el>` mühründe; arızalı şalter hakemin sırrı (`p<rol><pano>`). Satırlar: `el, ac, son, cevir`. Geçici: `f` parmak, `g` gölge.

## Saatli Bavul
Emanet odası (`emanet`); ikili düello 5 tur, 4-6 konuklu masa 3 tur. Bavul elindeyken saniyede 1 anahtar. Yollamak için mandalları kaydırırsın; açarken kazanç durur. Kimde patlarsa o turda topladıkları ve 3 anahtar bavulu yollayana geçer (0'ın altına inmez). Yolda patlarsa alan yanar. Masada herkes 5 anahtarla başlar (`CEP`), ilk bavul hep ikinizden birindedir, yollanacak kişiye dokunulur; **sana yollayana geri veremezsin** (`olur`), böylece bavul masayı dolaşır. En az anahtarlı konuk elenir. Benzetim: yollamaların %60'ı insanda, konuk ortalama 4,7 sn tutar, kat 90 sn.
- Basamak: 1) 3 mandal · 2) yalancı hızlanma · 3) 4 mandal, yönleri değişir · 4) iki bavul, biri gerçek. 5 ve fazla konukta da iki bavul.
- Gizlilik: patlama anı, hızlanma anları ve gerçek bavul hakemin sırrı (`s<tur>`). Konuklar da yalnız tıkırtıyı duyar. Satırlar: `tur, hiz, yav, kilit, yol, pat`. Bavulun yeri her karede satırlardan hesaplanır.

Bu üçünün dosyaları: `<ad>.js` akış ve sahne, `<ad>-kural.js` kural ve düşünen taraf (saf), ortak `arac.js` (canlandırıcı, dokunma, eldiven), `kart.css`. Denge: `node js/games/sonkat/dev/denge-kart.mjs 20000`. Sınama türleri: `sonkat:papaz`, `sonkat:cek`, `sonkat:bavul` (düello), `sonkat:omuz` (davul, 4 konuk), `sonkat:masa` (bavul, 6 konuk, 4. basamak). Deneme: `params={"gece":"tek","oyun":"bavul","bicim":"masa","konuk":4,"basamak":2}`.

## Kat kartındaki canlı tanıtım
`tanit.js` `TANIT.<id> = () => düğüm`: iki saniyelik döngü, yalnız `transform`/`opacity`. Yoksa kartta yalnız cümle görünür.
