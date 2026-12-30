# Kelime Kapışması

İki kişilik Türkçe kelime tahtası. Tahta küçük, maç hızlı: yıldızlardan mayın, buz ve bulut çıkar, partnerinin taşları tahtada gezerken sırtları sana dönüktür. İkinci türü “Hızlı Kelime”de ise ikiniz aynı sekiz harfe aynı anda bakarsınız.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | Meydan seçenekleri (tür, uzunluk, süre, yıldızlar), yarım maç kartları, günün kelimesi, 4 taş takımı |
| `motor.js` | Tahta kuralları. Çizim, ağ, saat içermez; Node'da çalışır. `yeni`, `bak`, `gecerli`, `uygula` (olay listesi döner) |
| `zeka.js` | Yerleşim arayan akıl: `hamleler`, `karar`, `mayinYeri`, üç zorluğun ayarı (`AYAR`) |
| `bot.js` | Botun eli: iki türde de düşünme süresi, taşı kaldırıp gezdirmesi, vazgeçmesi |
| `tahta.js` | Tahta türü: kayıt → kural → sunum kuyruğu, dokunuş, süre, fısıltı, dürtme, test kancaları |
| `hizli.js` | Hızlı Kelime türü: harf dağıtımı, kilitleme, fırtına, tur açılışı |
| `masa.js`, `tas.js` | Tahta tuvali ve kamerası; yaylı taş (yaylanma, dönme, eğilme, kalkma) |
| `hud.js`, `style.css` | Levhalar, küçük ıstaka, torba, düğmeler, sürpriz kartı, joker ve geçmiş sayfaları, maç sonu |
| `kayit.js`, `gunun.js` | Maçı kayıttan kurma, yarım maç gözleri; günün kelimesi |
| `ses.js`, `sozler.js` | Sesler; 25 an için hazır laflar ve cevaplar |

## Kurallar: Tahta
* Kısa maç 11×11 ve 64 taş, uzun maç 13×13 ve 102 taş. Istaka 7 harf. İkisinde de 2 joker (kalpli taş, puanı 0).
* İlk kelime kalpten geçer ve iki kat sayılır. Sonrakiler tahtadaki bir taşa değer; oluşan **bütün** kelimeler sözlükte olmalı. Yanlış kelime gönderilmez, sıra yanmaz; ama partnerin denediğin kelimeyi görür.
* H² H³ harfi, K² K³ kelimeyi katlar; kare yalnız ilk kullanıldığında sayar.
* **Yedi harf** birden: +40. **Seri:** arka arkaya en az 4 harfli kelime; ikinciden başlayarak +3, +6, en çok +9. **Günün kelimesi**ni içeren ilk söz +30.
* Torbada en az 7 taş varken istediğin harfleri **değiştir** (sıra geçer). **Pas** için iki kez dokunulur. Arka arkaya 4 boş sıra maçı bitirir; torba boşsa 2 yeter.
* Açılış ıstakaları dengeli dağıtılır (2–4 sesli, en çok iki pahalı harf); kimse ilk elde kilitlenmez.
* **İddia:** sıra partnerdeyken "Sence kaç yapar?" diye sorulur: 0–12 (+3), 13–24 (+4), 25+ (+8). İlk taşını tahtaya koyana kadar girilir, tutarsa puan bekleyenindir. Partner iddia olduğunu bilir, ne dendiğini hamleden sonra görür. Yıldızlar kapalıysa iddia da yoktur.
* **Fısıltı:** maç başına 2 kez, sana iyi bir kelime dizer; göndermek sana kalır. Partnerin aldığını duyar.

### Yıldızlardan çıkanlar
Kısa maçta en çok 8, uzunda 10 yıldız vardır; dördü ortaya yakındır. Kullanılanın yerine, kelimelerin yetişebileceği bir karede yenisi doğar (maç başına ortalama 5–6 açılır). Geride kalana işe yarayan sürprizlerin şansı artar.

| | Ne yapar |
|---|---|
| Mayın | Boş bir kareye gömersin. Partnerin basarsa o hamlenin puanının yarısı sana geçer |
| Harf Mıknatısı | Partnerin ıstakasından bir harf kapar, o torbadan yenisini çeker |
| Buz | Partnerin en değerli harfi iki tur kullanılamaz |
| Altın Bulut | 3×3 bulut: iki tur içinde oraya değen kelimen iki kat |
| Kum Saati | Partnerin sıradaki süresi yarıya iner (süresiz maçta çıkmaz) |
| Bahşiş | 6–14 puan |
| Bir Daha | Sıra yine sende (aynı sözle mayın da çıktıysa, mayın gömüldükten sonra) |
| Istaka Takası | Istakalar yer değiştirir |

## Kurallar: Hızlı Kelime
* 5 ya da 9 tur. İki telefona aynı 8 harf gelir, süre 60 sn. Biri altın harftir, üç kat sayar; uzun kelimeye ek puan vardır.
* İlk ve son tur düzdür, aradakilerin her birinin kendi **kuralı** vardır (maç içinde karışık gelir, tohumdan çıkar): *Kısa ve Öz* en çok 5 harf · *Uzun Laf* uzunluk ödülü iki kat · *Çifte Altın* iki altın harf · *Geç Gelen Altın* altın harf 30. saniyede açılır · *Elini Çabuk Tut* en az 4 harfi ilk kilitleyene +6.
* Bir kelimeyi **kilitle**, daha iyisini bulursan üstüne kilitle. Partnerin kaç harf kilitlediğini görür, hangi kelime olduğunu görmez.
* İkisi de “Bitti” derse tur erken kapanır. Süre dolunca dizili geçerli kelime kendiliğinden kilitlenir.
* **Fırtına** (maç başına 2): partnerin dizdiği harfleri dağıtır. Kilitlediğine dokunmaz.
* En yüksek puanlı söz turu alır; eşit puanda önce kilitleyen alır (çeyrek saniyeden yakınsa ya da söz aynıysa berabere). **Son tur iki sayılır.** Fark kapanmayacaksa maç erken biter.

## Kazanma ve kaybetme
* **Tahta:** torba boşken harflerini bitiren, partnerinde kalan harflerin puanını ondan alır. Pasla biten maçta herkes kendi kalan harfini öder. Yüksek puan kazanır, eşitse berabere.
* **Hızlı:** tur puanı, eşitse bütün turların söz puanı toplamı (sonuç ekranı bunu yazar).
* “Pes et” kabuğun duraklatma menüsündedir. Kararı kurucu yazar: `ctx.finish({winner, points, rounds, stats})`.
* Maç sonunda herkes “Gözünden kaçan” en iyi kelimesini görür.

## Ağ ve senkron modeli
| Kayıt | Yazan | İçerik |
|---|---|---|
| `shared bas` | kurucu | `{id, seed, g, hm}` maç kimliği, tohum, günün kelimesi, sürdürülen maçta önceki hamleler |
| `shared m/<n>` | sırası gelen | `{t:'k', p:[[kare, harf, joker]…]}`, `{t:'d', i}` değiştir, `{t:'p'}` pas, `{t:'m', c}` mayın; `q` varsa o hamleye yetişen iddia |
| `shared q/<n>` | bekleyen | iddia (0, 1, 2). Geçerli olan, hamleyi yapanın kendi kaydına yazdığıdır; geç ulaşan sayılmaz ve bekleyene söylenir |
| `shared A.f`, `B.f` | sahibi | kullanılan fısıltı ya da fırtına |
| `state 'el'` | sırası gelen | `{n, c:[kareler], t:[x, y]}` tahtaya konan ve parmaktaki taşın **yeri**. Harfi gitmez |
| `shared tur`, `son/<r>` | kurucu | hızlı tur: harfler, altın harf, başlangıç anı; tur sonucu |
| `shared A.k`, `A.h`, `A.z` (B de) | sahibi | hızlı tur: kilitlenen söz, “Bitti”, “süre doldu, son sözüm bu” |
| `state 'hz'` | iki taraf | kaç harf dizdiği |
| `send durt, olmaz, fisilti, firtina` | iki taraf | anlık dürtme ve haberler |

* Torba, yıldızlar ve sürprizler tohumdan çıkar. İki telefon aynı hamleleri aynı motordan geçirir. Her hamle anahtarının **tek yazarı** vardır, çakışma olmaz.
* Hızlı turda kurucu, iki telefonun da `z` kaydını görmeden hüküm vermez (en çok 9 sn bekler); son saniyede hattı kopanın kilidi yanmaz.
* Kendi hamlen beklemez; kural durumu anında ilerler, **sunum kuyruğu** arkadan gelir. Puanlar olayın taşıdığı fotoğraftan yazılır.
* **Gizli bilgi:** partnerin harfi, kilitlediği söz ve mayının yeri ekranda gösterilmez. Kayıtta ise vardır; iki telefon da aynı durumu tuttuğundan bu bir güven oyunudur.

## Kopma, yeniden açılış, yarım maç
* `start({resumed})` maçı `bas` ve `m/<n>` kayıtlarından kurar; konmuş taşlar anında yerindedir. Kopmada saat durur, tahtaya dizili ama gönderilmemiş taşlar ıstakaya döner. Süre yeniden başlar.
* Süre dolarsa: tahtadaki dizi geçerliyse gönderilir, değilse pas geçilir; bekleyen mayın kendiliğinden gömülür.
* Tahta maçı her hamlede saklanır (`ctx.progress 'mac'`). Yeni maç açılırsa eskisi `mac2` gözüne geçer; en çok iki yarım maç durur. Meydan ekranındaki **Devam et**, `params.devam` ile sürdürür. Botla olanlar yalnız o telefondadır (`local wordsBot`, `wordsBot2`). Hızlı Kelime saklanmaz.

## El ergonomisi
* Istaka ve düğmeler ekranın alt üçte birindedir; “Gönder” sağ başparmağın altında, 52 px (kısa ekranda 46 px).
* İki yol: taşı **sürükle** (parmağın üstünde durur, hedef kare parlar) ya da **kareye dokun, sonra harflere** sırayla dokun. Aynı kareye yeniden dokunmak yönü çevirir.
* Tahtadaki taşa dokunmak onu ıstakaya döndürür. Istakada sürükleyerek sıralanır. İki parmakla 2,3 kata kadar yakınlaşılır; sıra geçince görünüm toparlanır.
* Sıra partnerdeyken de taş dizilir (“Plan”); partnerin o kareyi doldurursa taş ıstakaya döner.

## Arayüz
* **Levhalar:** puan, seri alevi, bulut / buz / kum saati işaretleri, avatar çevresinde süre halkası. Partnerin levhasına dokunmak **dürter**.
* **Küçük ıstaka:** partnerin taşlarının sırtı; tahtaya taş koydukça oradan eksilir.
* **Canlı puan:** dizi kurulurken balonda toplam, düğmede kazanç; geçersizse “?”.
* **Son söz şeridi:** dokununca maçın bütün sözleri ve henüz görmediğin harfler açılır.
* **İpuçları** yalnız gerektiğinde çıkar (`local wordsIpucu`): ilk taş, kalp, yıldız, joker, mayın, H/K kareleri.
* Sözlükte anlam verisi yoktur; geçmişte kelime ve puan gösterilir.

## Bot
Yalnız kendi ıstakasını ve açık tahtayı kullanır. **Kolay** gündelik ve kısa kelimeler kurar (söz başına 13 puan dolayı). **Orta** 7 harfe kadar bilir, iyi hamlelerin çoğunu kaçırır (18–20). **Zor** 9 harfe kadar, az bilinen kelimeleri de görür ve ıstakada kalan harflerin dengesini hesaba katar (30 ve üstü). Ölçümler Node benzetimindendir. Bot, partnerinin ortalamasına bakarak iddiaya da girer.

## Sanat ve ses
Taşlar, kareler, sürprizler, çerçeve, ıstaka ve taş bahçesi Blender'da özgün modellendi; harfler tuvalde yazılır. Kaynaklar `assets/games/words/CREDITS.json` içinde.

## Test
`view.test`: `autoplay(on)`, `durum()`, `hizli(k)` (0,2 = beş kat hızlı sunum), tahtada ayrıca `hamleler()`, `diz(koy)`, `yaz(hamle)`. `D.pair('words', 0, 'params=' + encodeURIComponent('{"boy":"kisa","mod":"hizli"}'))`.
