# Dörtle (`four`)

İki kişilik kapışma. Kalın cam bir tahtaya sırayla ışıyan taş bırakılır; dördünü yatay, dikey ya da çapraz dizen eli alır.
Yıldızlı camgöbeği taş A'nın, kalpli pembe taş B'nindir. A solda, B sağda durur ve iki telefonda da aynı yöndedir (aynalama yok; "sağdaki sütun" iki kişi için de aynı sütundur).

## Kurallar

| Mod | Ne değişir | Süre |
|---|---|---|
| Karma (varsayılan) | İlk el klasik; sonra her elin kuralını **eli kaybeden**, önüne gelen iki karttan seçer | kurala göre |
| Klasik | 7×6 tahta, saf dört taş | 25 sn |
| Güçlü | Üç dizen güç taşı kazanır (cepte en çok 2) | 28 sn |
| Hızlı | Klasik kurallar, sayaçlı gerilim | 5 sn |

* El: ilk dörtlüyü dizen alır. Tahta dolarsa el berabere.
* Maç: 1, 2, 3 ya da 5 el alan kazanır. İlk eli kimin başlatacağı tohumdan gelir, sonra sırayla değişir. En çok `3 × hedef` el oynanır; o zaman önde olan alır, eşitse maç berabere.
* Süre dolarsa taş kendi düşer: parmak bir sütunun üstündeyse oraya, değilse makul bir sütuna. Oyuncu eli kaybetmez.

### Karma modun el kuralları (`kural.js`)
| Kural | Ne değişir | Süre |
|---|---|---|
| Sisli | Son üç taş dışındakiler “?” olur, kimin olduğu akılda tutulur; el bitince sis kalkar | 25 sn |
| Alttan Çek | Taş bırakmak yerine kendi en alt taşını çekebilirsin (oyuncu başına 3 hak), sütun bir iner. Çekiş dörtlü doğurursa sayılır: rakibin dördü doğarsa eli o alır, ikisininki birden doğarsa çeken alır | 28 sn |
| Güçlü | Aşağıdaki güç taşları; ikisi de birer taşla başlar | 28 sn |
| Buz Taşı | Tahtada iki yana eşit dizilmiş 2–4 sahipsiz taş vardır | 25 sn |
| Acele | Taş başına 5 saniye | 5 sn |

Kartlar tohumdan karışır, oynanmamış kural öne geçer, son oynanan gelmez (`secenekler`). El berabereyse sıradaki eli başlatacak olan seçer. 10 sn içinde seçilmezse rastgele biri seçilir. Tek ellik karma maç doğrudan özel kuralla açılır.
Ölçüm (orta–orta, 30'ar el; başlayan / ikinci / berabere): klasik 17/11/2, çekme 17/13/0, buz taşı 10/17/3, sis 19/10/1, güçlü 16/13/1; ortalama 21–32 hamle.

### Güç taşları
Normal taş (ya da ağır taş) ile üçlü kurunca bir tane kazanılır. Tür, oyuncu başına karıştırılmış beşli torbadan gelir; beşi de çıkmadan tekrar etmez.

| Taş | Etki | Ayrıntı |
|---|---|---|
| Bomba | Sütunun en üst taşını patlatır | Sırayı kullanır |
| Buz | Sütunu dondurur | Sırayı **kullanmaz**, ardından taşını bırakırsın. Rakibin bir, senin bir hamlen boyunca kimse dokunamaz |
| Kaydırma | Bir satırı bir hücre sağa/sola iter, kenardan çıkan öbür uçtan girer, altı boşalan düşer | Donmuş sütun satırı tutuyorsa olmaz |
| Ağır Taş | Sütunu bir kat ezer, en alttaki taş yok olur, üstüne seninki oturur | Dolu sütunda da çalışır |
| Renk | En üstteki rakip taşı senin rengine çevirir | Az önce düşen taş boyanamaz |

**Denge kuralı: güçle kurulur, dördüncüyü normal taş koyar.** Dörtlü doğuran güç hamlesi geçersizdir. Önceki eli kaybeden sıradaki ele bir güç taşıyla başlar.
Kendi kendine oyunla ölçüm (orta–orta, 80 el): başlayan 42, ikinci 34, berabere 4; ilk gücü kazanan 41/80 aldı; beş taşın beşi de 39–51 kez kullanıldı.

## Ağ ve eşitleme

Ortak kayıt (`ctx.shared`) tek doğrudur; tahta her telefonda buradan kurulur.

| Anahtar | Yazan | İçerik |
|---|---|---|
| `el` | kurucu | `{n, t, x, g}` el numarası, başlangıç anı; karma modda elin kuralı ve önceki kurallar |
| `m/<el>/<sıra>` | sırası gelen | `{t, c, r, d, at, s}` hamle; `at` = ctx.time(), `s` = süre dolduğu için |
| `s` | kurucu | biten ellerin özeti `[{k, n, kes, guc, yon}]` |
| `A.d` / `B.d` | sahibi | "sıradaki ele hazırım" (el numarası) |
| `A.x` / `B.x` | sahibi | `[el, kural]` kaybedenin sıradaki el için seçimi (`d`'den önce yazılır; geçersizse kurucu ilk kartı alır) |

* Süre sınırı son hamlenin `at` değerinden + canlandırma payından hesaplanır, iki telefonda aynıdır. Hamle geç ulaştıysa sırası gelen oyuncuya kaybı en çok 3 sn geri verilir (yalnız kendi telefonunda; karar zaten onundur). Süre dolunca hamleyi yalnız sırası gelen telefon yazar.
* Canlı nişan `ctx.state('n', {k, c, o, g, r, d})`: partnerin taşı hangi sütunda gezdirdiği, hangi gücü seçtiği, satırı ne kadar ittiği görülür. `k` (el:sıra) eskiyse yok sayılır. Kaybolması oyunu bozmaz.
* Hamleler görüntü kuyruğunda sırayla oynar. Üçten fazla hamle birikirse canlandırmadan tahta doğrudan kurulur. Her hamleden sonra görüntü kayıtla karşılaştırılır; fark varsa yeniden kurulur.
* Uygulama kapanıp açılırsa `el` + `m/…` yeniden oynatılır; el bitmişse kazanan dizi ve el sonu şeridi geri gelir.

## Kazanma ve kaybetme
`finish` kurucudan çıkar: `points` el sayısı, `rounds` el el sonuç, `stats` en hızlı dörtlü, kesilen üçlüler, kullanılan güç ya da çapraz bitiriş. "Pes et" için `view.skor()` canlı skoru verir. İki el geriden gelip kazanılan maç albüme anı olur.

## El ergonomisi
* Dokunma alanı bütün ekrandır; başparmak tahtanın altında gezse de taş sütunu izler. Bırakınca düşer, parmağı kartların üstüne çıkarınca vazgeçilir. En alttaki söz şeridi bölgesine kısa dokunuş taş düşürmez, yalnız nişan alır.
* Güç cebi iki chibinin arasında, başparmak hizasında (66 px düğme). Cebin üstünden başlayan sürükleme de geçerlidir: boş yuvadan taş, dolu yuvadan o güç parmağa gelir. Kaydırmada satır tutulup yana itilir.
* Sağ üstteki kabuk düğmelerinin altı boştur; alt kenar atışma şeridine ayrılmıştır.

## Arayüz parçaları
`hud.js`: oyuncu kartı (isim, el noktaları, süre halkası, güçler), skor, güç cebi, ipucu satırı, öğreten parmak, son 5 saniye sayacı, el sonu şeridi (karmada kaybedene iki kural kartı), elin kuralını gösteren ve dokununca anlatan çip. Son oynanan taşın çevresinde nabız atan halka durur. İpuçları bağlamsaldır, her biri en çok iki kez çıkar (`local: dortle/ip`).
`levels.js`: mod (varsayılan karma), maç uzunluğu ve tahta seçimi (Gece Bahçesi, Buz Kristali, Gün Batımı).

## Dosyalar
| Dosya | İş |
|---|---|
| `motor.js` | Kurallar (saf, DOM'suz) |
| `kural.js` | Karma modun el kuralları, kart seçimi, sahipsiz taş dizilişleri |
| `zeka.js`, `isci.js` | Klasikte bit tahtalı alfa-beta, öteki kurallarda genel arama; ayrı iş parçacığı |
| `oyuncu.js`, `bot.js` | İnsan gibi düşünüp gezinen oyuncu; bot ve `test.autoplay` ortak kullanır |
| `sahne.js`, `glsl.js` | three.js sahnesi, cam/taş/buz gölgelendiricileri, yıldırım, chibiler |
| `ses.js` | Vuruş sesleri ve gerilime göre açılan üç eş uzunlukta müzik katmanı |
| `sozler.js` | 21 an için atışma sözleri |

## Bot
Kolay: çaprazı sık kaçırır, altına oynayınca rakibe yol açtığını her zaman görmez. Orta: açık tehditleri görür, birkaç hamle ileri bakar. Zor: ~1 sn arama, oyun sonunu tam çözer. Sisli elde bot da unutur: eski taşların sahibini zorluğa göre karıştırabilir. Hiçbiri gizli bilgi kullanmaz.
