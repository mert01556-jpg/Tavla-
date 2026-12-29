# Dörtle (`four`)

İki kişilik kapışma. Kalın cam bir tahtaya sırayla ışıyan taş bırakılır; dördünü yatay, dikey ya da çapraz dizen eli alır.
Yıldızlı camgöbeği taş A'nın, kalpli pembe taş B'nindir. A solda, B sağda durur ve iki telefonda da aynı yöndedir (aynalama yok; "sağdaki sütun" iki kişi için de aynı sütundur).

## Kurallar

| Mod | Ne değişir | Süre |
|---|---|---|
| Klasik | 7×6 tahta, saf dört taş | 25 sn |
| Güçlü | Üç dizen güç taşı kazanır (cepte en çok 2) | 28 sn |
| Hızlı | Klasik kurallar, sayaçlı gerilim | 5 sn |

* El: ilk dörtlüyü dizen alır. Tahta dolarsa el berabere.
* Maç: 1, 2, 3 ya da 5 el alan kazanır. İlk eli kimin başlatacağı tohumdan gelir, sonra sırayla değişir. En çok `3 × hedef` el oynanır; o zaman önde olan alır, eşitse maç berabere.
* Süre dolarsa taş kendi düşer: parmak bir sütunun üstündeyse oraya, değilse makul bir sütuna. Oyuncu eli kaybetmez.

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
| `el` | kurucu | `{n, t}` el numarası ve başlangıç anı |
| `m/<el>/<sıra>` | sırası gelen | `{t, c, r, d, at, s}` hamle; `at` = ctx.time(), `s` = süre dolduğu için |
| `s` | kurucu | biten ellerin özeti `[{k, n, kes, guc, yon}]` |
| `A.d` / `B.d` | sahibi | "sıradaki ele hazırım" (el numarası) |

* Süre sınırı son hamlenin `at` değerinden + canlandırma payından hesaplanır, iki telefonda aynıdır. Süre dolunca hamleyi yalnız sırası gelen telefon yazar.
* Canlı nişan `ctx.state('n', {k, c, o, g, r, d})`: partnerin taşı hangi sütunda gezdirdiği, hangi gücü seçtiği, satırı ne kadar ittiği görülür. `k` (el:sıra) eskiyse yok sayılır. Kaybolması oyunu bozmaz.
* Hamleler görüntü kuyruğunda sırayla oynar. Üçten fazla hamle birikirse canlandırmadan tahta doğrudan kurulur. Her hamleden sonra görüntü kayıtla karşılaştırılır; fark varsa yeniden kurulur.
* Uygulama kapanıp açılırsa `el` + `m/…` yeniden oynatılır; el bitmişse kazanan dizi ve el sonu şeridi geri gelir.

## Kazanma ve kaybetme
`finish` kurucudan çıkar: `points` el sayısı, `rounds` el el sonuç, `stats` en hızlı dörtlü, kesilen üçlüler, kullanılan güç ya da çapraz bitiriş. "Pes et" için `view.skor()` canlı skoru verir. İki el geriden gelip kazanılan maç albüme anı olur.

## El ergonomisi
* Dokunma alanı bütün ekrandır; başparmak tahtanın altında gezse de taş sütunu izler. Bırakınca düşer, parmağı kartların üstüne çıkarınca vazgeçilir.
* Güç cebi iki chibinin arasında, başparmak hizasında (66 px düğme). Kaydırmada satır tutulup yana itilir.
* Sağ üstteki kabuk düğmelerinin altı boştur; alt kenar atışma şeridine ayrılmıştır.

## Arayüz parçaları
`hud.js`: oyuncu kartı (isim, el noktaları, süre halkası, güçler), skor, güç cebi, ipucu satırı, öğreten parmak, son 5 saniye sayacı, el sonu şeridi. İpuçları bağlamsaldır, her biri en çok iki kez çıkar (`local: dortle/ip`).
`levels.js`: mod, maç uzunluğu ve tahta seçimi (Gece Bahçesi, Buz Kristali, Gün Batımı).

## Dosyalar
| Dosya | İş |
|---|---|
| `motor.js` | Kurallar (saf, DOM'suz) |
| `zeka.js`, `isci.js` | Klasikte bit tahtalı alfa-beta, Güçlü'de genel arama; ayrı iş parçacığı |
| `oyuncu.js`, `bot.js` | İnsan gibi düşünüp gezinen oyuncu; bot ve `test.autoplay` ortak kullanır |
| `sahne.js`, `glsl.js` | three.js sahnesi, cam/taş/buz gölgelendiricileri, yıldırım, chibiler |
| `ses.js` | Vuruş sesleri ve gerilime göre açılan üç eş uzunlukta müzik katmanı |
| `sozler.js` | 17 an için atışma sözleri |

## Bot
Kolay: çaprazı sık kaçırır, altına oynayınca rakibe yol açtığını her zaman görmez. Orta: açık tehditleri görür, birkaç hamle ileri bakar. Zor: ~1 sn arama, oyun sonunu tam çözer. Hiçbiri gizli bilgi kullanmaz (oyunda gizli bilgi yoktur).
