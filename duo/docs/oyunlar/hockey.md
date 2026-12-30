# Masa Hokeyi (hockey) — Neon Buz

Gerçek zamanlı, dikey masa hokeyi düellosu. Herkes **kendi kalesini altta** görür (B'nin çerçevesi 180° dönüktür). Dosyalar `js/games/hockey/`, varlıklar `assets/games/hockey/`.

## Kurallar
* Raketini parmağınla sürükle, diski karşı kaleye sok. Raket orta çizgiyi geçemez; disk tamamı çizgiyi aşana kadar iki raketin de erişimindedir.
* **Hedef** 5 / 7 / 9 gol. **Tur**: tek tur ya da iki tur alan kazanır (en çok üç tur). Golü yiyen servis kullanır.
* **Oyalanma:** disk bir yarıda 5 sn kalırsa spiker uyarır, 8. sn'de masa diski karşıya iter (telefonu bırakan oyunu kilitleyemez).
* Maçı bitirecek gole kalınca “MAÇ SAYISI”, ikisi de bir gole kalınca “ALTIN GOL”: müzik değişir, kenarlar altın atar. Maç golü ağır çekimle yeniden gösterilir.

* **Başlama vuruşu:** iki taraf da raketine dokununca (en geç 7 sn sonra) ilk servis atılır; kimse hazır değilken gol yemez. Botla ilk maçta servis insandadır.
* **Altın kalp** (güçler açıkken): bir rallide 12 karşılıklı vuruştan sonra disk altına döner ve gol **2 sayı** olur (hedefi aşmaz). Ralli uzadıkça disk ısınır: vuruş başına %1 hızlanır (en çok %24).
* Şuttan sekip giren disk “kendi kalesine” sayılmaz; yalnız duran/uzaklaşan diski kendi kalesine vuran bu lafı yer.

### Buzdaki güçler (seçenek: açık/kapalı)
Diske **son vuran**, disk simgeye değince gücü **cebine** alır (tek cep). İstediği an kullanır: sol alttaki düğme ya da ikinci parmakla ekrana dokunuş. Cep doluyken yeni güç gelirse eskisi kendiliğinden kullanılır. Partnerin cebindeki güç sol üstte kesik çizgili halkada görünür. Goller cebi boşaltmaz, tur sonu boşaltır.
| anahtar | ad | süre | etki |
|---|---|---|---|
| `dev` | Dev raket | 9 sn | raket yarıçapı 8,2 → 12,4 |
| `cift` | Çift disk | 15 sn içinde ilk vuruş | sahibinin sonraki vuruşunda disk ikiye bölünür; her gol sayılır, öteki disk oyunda kalır |
| `duvar` | Buz duvarı | 12 sn / 3 vuruş | kalenin önünde kırılan levha |
| `hiz` | Turbo | 8 sn | vuruşlar ×1,32, tavan 385 → 530 birim/sn |
| `dar` | Küçük kale | 10 sn | kendi kalen %42 daralır |
| `hayalet` | Hayalet disk | 7 sn | diski yalnız gücün sahibi görür (rakip belli belirsiz bir ışıltı görür) |

### Sahneler
* **Kutup:** engelsiz, kaygan; yalnız el hızı.
* **Şehir:** orta çizgide iki tampon (x = ±26, r = 6,3) diski fırlatır; raket içinden geçemez.
* **Lav:** yan akıntılar. Sağ şerit diski ileri iter, sol şerit geri çeker (masa 180° döndüğü için iki oyuncuya da aynı). Bant sekmesi 1,03.
* **Uzay:** ortada kara delik (R = 33) yolu büker, yavaş diski yakalar. Falso iki kat kıvrılır.

Engeller 180° simetriktir ve `step()` içindedir (değerler `engine.js` → `ICE`); öngörü ve partner görüntüsü aynı kodla yürür.

## Fizik (`engine.js`)
DOM'suz saf modül; **sabit 240 Hz**. Masa 100×210 birim, disk r=5,4, raket r=8,2, kale 48. Raket–disk teması süpürmelidir (göreli harekette ikinci derece denklemle ilk temas anı) → hızlı savuruşta tünelleme yok. Raket hızı diske aktarılır, teğet hız falsoya döner; falso yolu hafifçe büker. Köşeler yaydır, kale direkleri nokta çarpışmadır. Bantla raket arasına sıkışan diskte raket geri itilir, disk yana fırlar.
Yörünge adımı yalnız `+ − × / √` kullanır → iki telefonda **bit bit aynı** yol.

## Ağ ve eşitleme modeli
Yaklaşım: *yerel algı süzgeci* + sahiplik devri. Bir disk her an tek telefonundur.

1. **Kendi raketim** daima sıfır gecikme. Partnerin raketi `D` kadar geriden, gelen örnekler arasında ara değerle çizilir (`D` = son 45 paketin gecikmesinin %85'lik dilimi + paket aralığının yarısı kadar pay; yukarı hızlı, aşağı orantılı uyarlanır: 0,7 sn'lik tek bir takılmanın izi ~3 sn'de silinir, yedek hattın 8 Hz'inde raket kesik kesik gitmez).
2. **Disk sahibi** = diskin bulunduğu yarının sahibi. Sahibi diski sıfır gecikmeyle yürütür; tüm vuruşlar ve o kaledeki gol **yalnız onun telefonunda** karara bağlanır → “ben vurdum ama saymadı” ve çift gol olmaz.
3. **Ağda konum değil parça gezer.** Yol belirlenimci olduğundan yalnız vuruş anları yollanır: `{sıra, adım, x, y, vx, vy, falso, tür}`. Her paket son 5 parçayı, vuruş sayacını ve son ~150 ms'nin seyreltilmiş (en çok 7) raket örneğini taşır (≈225 B, en çok ≈365 B); paket kaybolursa sonraki her şeyi içerir. 30 Hz `ctx.state('p')`, vuruş anında `ctx.send('h')` ile hemen boşaltılır.
4. **Devir:** disk çizgiyi tamamen geçince (merkez > 5,4) savunan, gösterdiği andan başlayarak yeni *çağ* (`e+1`) açar ve diski o andan itibaren gerçek hızında yürütür. Yani savunanın tepki süresi gecikmeden **kısalmaz**.
5. **Gecikmenin bedeli saldırana, yumuşakça:** vurduğum disk karşı yarıda `D₁+D₂` kadar geriden gösterilmelidir; bu fark sıçrama yerine zamanın hafif yavaşlatılmasıyla (varış süresine yayılarak, daha benim yarımdayken başlayarak) kapanır. Partnerin raketi ve disk aynı gecikmede çizildiği için vuruşları birbirine değer.
6. **Orta çizgi kapması:** disk ortadayken sahibi olmayan ona dokunursa hemen devralır (`tür 3`). İki taraf da vurduysa diskin kendi zaman çizgisinde **önce** olan geçerlidir (`pi`, `f` alanlarıyla iki telefon aynı sonuca varır).
7. **Bayat devir:** devralan, eski sahibin daha önceki bir vuruşunu sonradan öğrenirse devri geri verir.
8. Düzeltme farkı görüntüde 70 ms'lik üstel sönümle erir; fizik anında doğrudur.
9. **Gol:** yiyen telefon ilan eder (`gB`), kurucu `sk` kaydına bir kez işler (disk kimliğiyle tekilleştirme). Diğer telefon golü diskin kendi ekranında kaleye girdiği anda görür.
10. **Sahipsiz disk kalmaz:** paketleri geciken ya da takılan telefonda disk kendi kalemin ağzına kadar geri sarılırsa ve eski sahibinden yeni yol gelmezse kararı savunan verir (diski devralır); sahibi yolu sonradan sürdürmüşse o yola atlanır. Böylece disk kale ağzında donup 11 saniyelik bekçiye kalmaz.

### Ortak kayıt (`ctx.shared`)
`sk` (kurucu): `{n ralli, at servis adımı, side, A, B, rA, rB, rs turlar, done golü işlenen diskler, lg gol sırası, ph oyun|ara|bitti, tn, nb turun ilk rallisi}` · `gB` (B): B'nin yediği disk kimlikleri (altınsa `id*2`) · `hz/<rol>`: raketini tuttu · `tk` (kurucu): jeton · `al/<n>`: jetonu cebine alan (diskin sahibi yazar) · `kl/<n>`: gücü kullanan ve kullanıldığı adım (cebin sahibi yazar) · `dw/<n>`: kırılan duvar (duvarın sahibi) · `st`: B'nin istatistikleri.

### Ölçülen sonuçlar
`iki motor + yapay hat`, 60 fps, 15 ms saat hatası, satır başına 16 dk maç (4 × 240 sn, orta beceri iki oyuncu):

| tek yön | dalgalanma | kayıp | paket arası | gol | çift gol | çelişkili gol | silinen vuruş | düzeltme p50 / p95 (birim) | >6 birim sıçrama (kare) | karşı yarıda disk hızı |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 ms | 0 | %0 | 33 ms | 82 | 0 | 0 | 0 | 1,6 / 4,0 | 0 / 112.081 | ×0,82 |
| 50 ms | 10 | %1 | 33 ms | 74 | 0 | 0 | 0 | 2,6 / 10,2 | 0 / 112.666 | ×0,80 |
| 100 ms | 20 | %5 | 33 ms | 78 | 0 | 0 | 0 | 3,1 / 12,1 | 2 / 112.821 | ×0,67 |
| 150 ms | 30 | %5 | 33 ms | 74 | 0 | 0 | 0 | 3,8 / 18,8 | 3 / 113.205 | ×0,58 |
| 250 ms | 40 | %5 | 33 ms | 64 | 0 | 0 | 0 | 4,3 / 29,9 | 17 / 113.832 | ×0,46 |
| 100 ms | 30 | %20 | 33 ms | 88 | 0 | 0 | 0 | 4,3 / 30,9 | 10 / 112.599 | ×0,64 |
| 150 ms | 40 | %2 | 125 ms (yedek hat) | 77 | 0 | 0 | 0 | 5,5 / 42,7 | 22 / 113.447 | ×0,49 |

Her satır dört sahnede birer maçtır. Birim ≈ 3,5 px. Ölçüm, `engine.js` ile `brain.js`in Node altında yapay hatla koşturulmasıyla alındı (hat betiği depoda değildir). Eşit iki botun attığı gollerin yaklaşık dörtte biri altın kalptir.

## Kazanma – kaybetme
Kurucu karar verir: `finish({winner, points, rounds, stats})`. Tek turda puan = gol, çok turda puan = alınan tur. `view.skor()` pes etmede kullanılır.

## Kopma toleransı
* 5–8 sn'ye kadar hat sessizliği: kendi yarındaki disk oynanmaya devam eder, karşıdaki disk kale çizgisinde bekler.
* Kopma/yeniden açılma: skor, tur, jeton ve etkin güçler `shared`'dan geri gelir; kurucu aynı servis tarafıyla yeni servis açar (`n+1`), eski ralliye ait paketler ralli numarasıyla elenir.
* Yenilen ama kurucuya ulaşmamış gol `gB` içinde durur, dönüşte işlenir (bir önceki ralliye ait gol kabul edilir, tur sınırı `nb` aşılmaz). Tur biter bitmez öteki disk sayılmaz. Masada oynanacak disk kalmazsa kurucu 4,5 sn sonra kendiliğinden servis açar. Yeniden açılan katılan taraf açık ralliyi `sk`'dan kendisi kurar. Kurucu, partnerdeki diskin kıpırdamadığını görürse (kale çizgisinde 3,5 sn, başka yerde 11 sn) yeniden servis açar. Maç bittiyse kurucu sonucu yeniden açar.

## El ergonomisi
Raket parmağın 56–59 px üstünde durur (ekran boyuna göre): görünür kalır. Kalenin altında parmak payı bırakılır. Dokunuş ekranın her yerinden çalışır, raket parmağın altına koşar. Söz şeridi yalnız goller arasında çıkar, servisle kapanır.

## Arayüz bileşenleri
Skor şeridi (avatarlar, skor, hedef, tur noktaları) · buz üstünde neon skor rakamları · spiker satırı (konuşurken isimlerin yerine geçer, kaleyi örtmez) · cep düğmesi (sol alt, 58 px) · partnerin cebi · etkin güç çipleri (benimkiler altta, onunkiler sol üstte, süre halkalı) · bağlamsal ipucu ve hayalet parmak (cihaz başına iki kez) · km/sa çıkışı · “TEKRAR” rozeti.

## Görüntü
Tek WebGL bağlamı, **iki çizim çağrısı**. Masa Blender/Cycles'ta pişmiştir: `<sahne>.webp` taban + `<sahne>-isik.webp` üç ışık haritası (benim neonum | onunki | çizgiler). Işıklar canlı renklenir ve vuruşla parlar; darbe dalgası buzu kırar. Parçacık, iz, rakam ve gölge tek atlasta tek yığındır. Kare süresi 22 ms'yi aşarsa çözünürlük kendiliğinden düşer.

## Bot
`brain.js`: tepki gecikmesi (0,34 / 0,245 / 0,19 sn), el hızı ve ivmesi, nişan hatası, kurulup vurma, banttan şut, boş anda yerine dönme. Güçlerin yerini, senin elinden fazlasını bilmez. Hücum güçlerini disk kendindeyken, savunma güçlerini disk üstüne gelirken kullanır. Tek kişilikte iki raket de aynı motorda yürür (sıfır gecikme). `view.test.autoplay(true, 'kolay'|'orta'|'zor')` aynı beyni kullanır.

## Atışma
18 an (`sozler.js`): altinKalp, geri (3 farktan dönüş), gol, hizliGol, kendi, kurtaris, direk, fuze, bant, guc, cift, buz, seri, esit, macTopu, altin, oyalanma, tur. Ralli içindeki anlar biriktirilir, gol arasında sunulur.
