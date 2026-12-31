# 8. Sırlar Defteri: Doğruluk & Cesaret

Mum ışığında deri bir masa, iki deste kart ve ortak bir defter. Çift sırayla kart çeker; biri anlatır, diğeri cevaba balmumu mührünü basar. Beğenilen anlar ikisinin defterine yazılır ve orada kalır.

- 916 özgün kart: 275 doğruluk, 235 cesaret, 104 “ya bu ya şu”, 84 “şunu tamamla”, 65 iltifat, 65 anı, 58 mühürlü sır, 22 mini düello, 8 zaman kapsülü. Sürüm 2 ile gelen **Doğruluk mu, cesaret mi?** üçlemesi: Flört Gecesi (75), Çılgın Gece (76), Gözü Kara (76).
- 12 deste × 3 derinlik × 3 oturum boyu = 108 bölüm. Desteler toplam yıldızla açılır.
- Ton: sıcak, meraklı, esprili. Cinsellik, alkol, küçük düşürme ve tehlikeli görev yoktur; her soru pas geçilebilir.

## Oynanış

1. **Çek.** Sırası gelen, doğruluk ya da cesaret destesinden kartı parmağıyla sürükler (dokunmak da yeter). Kart iki telefonda birlikte döner, çekenin eli partnerin ekranında canlı görünür.
2. **Anlat.** Yazı, en çok 30 saniyelik ses notu ya da “Anlattım / Yaptım”. Oturum başına 3 pas ve 2 kart değiştirme hakkı vardır.
3. **Mühürle.** Partner üç mühürden birini basar: Gülümsetti, İçimi ısıttı, Kalbimi eritti. İsterse önce bir devam sorusu sorar.
4. **Deftere yaz.** İkisinden biri o anı deftere işleyebilir. Kart yukarı ya da yana fırlatılınca sıradakine geçilir.

| Özel kart | Mekanik |
|---|---|
| Ya bu ya şu | İkisi de gizli seçer, seçimler aynı anda açılır; aynıysa 3 kalp |
| Mühürlü sır | İkisi de gizlice yazar, mühür karşılıklı basılı tutularak kırılır |
| Mini düello | Taş kağıt makas (2 kazanan), içinden saniye sayma, 10 saniye mühür basma, oylamalı meydan okuma. Kazanana +1 pas |
| Zaman kapsülü | Sıradaki oyuncu tarihi seçer, ikisi de not bırakır; o güne kadar kimse okuyamaz |

## Kazanma ve kaybetme

- Her kart en çok 3 kalp verir; devam sorusu +0,5. Toplam ÷ (kart sayısı × 3) = mumun sıcaklığı.
- Eşikler: %30 = 1 yıldız ve kazanma, %62 = 2, %82 = 3. HUD'daki üç küçük yıldız bu eşiklerdir; geçilince yanar. Kazanılan kalpler karttan muma uçar, alev kabarır.
- %30'un altında kalırsa **mum erken söner** ve oturum kaybedilir. Bu ancak kartların çoğu pas geçilirse olur; düşük mühür tek başına kaybettirmez.
- Puan: kalp × 100 + defter sayfası × 40 + aynı seçim × 60 + derinlik ödülü.

## Bölümler

`bölüm = deste × 9 + (derinlik − 1) × 3 + boy + 1`

| Deste | Açılış yıldızı | | Deste | Açılış yıldızı |
|---|---|---|---|---|
| Isınma | 0 | | Çocukluk Albümü | 18 |
| Komik | 0 | | Gece Yarısı | 30 |
| Derin Sohbet | 3 | | Oyun Gecesi | 45 |
| Romantik | 6 | | Altın Mühür | 64 |
| Hayallerimiz | 10 | | Flört Gecesi | 0 |
| Çılgın Gece | 0 | | Gözü Kara | 8 |

Derinlik: Kıvılcım, Alev, Yürek (destede 3 ve 8 yıldızla ya da bir önceki derinlik bitince). Boy: 8, 12, 20 kart. Kart seçimi daha önce görülenleri sona bırakır; “Uzaktayız” seçiliyken yan yana gerektiren kart çıkmaz.

## Ağ ve senkron veri modeli

Kalıcı her şey `ctx.shared` içindedir ve her anahtarın tek yazarı vardır; aşama saklanmaz, bu anahtarlardan türetilir (`logic.js`).

| Anahtar | İçerik | Yazan |
|---|---|---|
| `plan` | Deste, derinlik, slotlar, kart sıraları (yaklaşık 400 bayt) | A |
| `adv.A`, `adv.B` | “Sıradaki kart”; geçerli kart = büyük olan (iki kişi aynı anda basarsa kart atlanmaz) | ilgili rol |
| `r.<i>.A`, `r.<i>.B` | O rolün i. kartta yaptıkları: çekilen deste, cevap, soru, mühür, seçim, düello, kapsül | ilgili rol |

Geçici mesajlar (`ctx.state`): `hand` sürüklenen kart, `act` “yazıyor / kaydediyor”, `tc` dokunma sayacı. Kaybolmaları oyunu bozmaz. Ses notu bayt olarak `blob` mesajıyla gider, `shared` içinde yalnız kimliği ve dalga biçimi durur; eksikse `blob?` ile istenir.

Kalıcı defter (`store`, iki telefon arasında eşitlenir): `g/secrets/d/<oturum>-<i>` sayfa, `g/secrets/cap/<id>` kapsül, `g/secrets/seen/<deste>` görülen kartlar. Oturumun en güzel anı ayrıca ortak albüme eklenir.

**Kopma.** Yeniden bağlanan telefon sahneyi `plan` ve kayıtlardan kurar: kart, cevap, mühür ve kalan pas aynen döner. Yazılmakta olan metin taslak olarak saklanır. Süreye bağlı tek an düellodur; başlangıcı ortak oyun saatiyle yazılır.

**Tek seferlik kayıtlar.** Kapsül ve defter sayfası, kart bittiği anda yazılır. Telefon o sırada kapalıysa yeniden açılışta biten kartlar taranır ve eksik kayıt tamamlanır.

**Bot.** Bot partner de `logic.js` eylemlerini kullanır. Botun cevapları deftere yazılmaz.

## El ergonomisi

- Bütün kararlar ekranın alt 190 pikselinde (kısa ekranda 172); üst köşe yalnız bilgi verir, sağ üstteki 64 × 170 alan kabuğa aittir.
- Dokunma hedefleri en az 44 px. Her sürüklemenin dokunarak yapılan karşılığı vardır; defter de oklarla çevrilebilir.
- Basılı tutma (mühür kırma, içinden sayma) sürerken alt bölüm yeniden çizilmez; partnerden gelen değişiklik parmak kalkınca işlenir. Duraklatma basılı tutmayı iptal eder.
- Karttaki düğmeler (ya bu ya şu, ses) tarayıcının tıklama hedefine değil parmağın konumuna göre çalışır; eğik 3B yüzeyde yerleşik tıklama kaçabiliyordu. Kart durunca düz katmana geçer.
- Telefonun geri tuşu önce açık yazma, kayıt ya da soru sayfasını kapatır (taslak saklanır), sonra oyunu duraklatır.
- Uzun cevapta el yazısı okunaklı boyun altına inmez; kalan kısım kartın ve defter sayfasının içinde dikey kaydırılır.
- İlk oturumda (1-3. bölüm, yıldız yokken) cevap, mühür ve deftere yazma için birer cümlelik ipucu çıkar.
- Yazma sayfası klavye açıkken kalan yüksekliğe (330 px'e kadar) sığar. Dar ekran (360 × 640) için ayrı ölçüler bulunur.

## UI bileşenleri

| Dosya | Bileşenler |
|---|---|
| `index.js` | Masa, mum alevi, HUD (sıra, kart noktaları, sıcaklık), deste yığınları, kart, alt bölüm, düellolar, kapanış |
| `kit.js` | Yaylı 3B kart, parçacıklar, mühür, ses düğmesi, kayıt |
| `face.js` | Kart yüzleri (türe göre) |
| `writer.js` | Yazma, ses kaydı, tarih seçme, devam sorusu katmanları |
| `menu.js` | Masadaki defter, deste yelpazesi, derinlik / boy / mesafe seçimi |
| `book.js` | Defter: parmakla kıvrılan sayfa, tarih gösteren gezinme şeridi, kapak, anı sayfaları, sayfa koparma, kapsül listesi, kapsül açma |
| `diary.js`, `cards.js`, `levels.js`, `decks/` | Kalıcı kayıt, kart havuzu ve oturum planı, bölümler, kart metinleri |
| `agent.js` | Bot partner ve otomatik test (`test.autoplay(true)`; `'cold'` kaybetme yolunu oynar) |

## Görsel ve ses

Masa, defter, mühürler ve kart arkaları Blender'da bu oyun için üretildi; sesler sentezlendi. Yazı tipleri: Fraunces (kart), Caveat (A'nın el yazısı), Kalam (B'nin el yazısı). Kaynaklar `assets/games/secrets/CREDITS.json` içindedir. Toplam yaklaşık 1,3 MB.

## Kart eklemek

`decks/<deste>.js` içindeki bir satır bir karttır: `<tür><derinlik>[n|u|:düello[*]] metin`. Düelloda `*`, yalnızca yan yanayken çıkar demektir. `n` yan yana, `u` uzaktan da olur; `{p}` partnerin adı, `{p:in}` ekli hâli; “ya bu ya şu” seçenekleri `|` ile ayrılır. Yeni satır listenin **sonuna** eklenir, çünkü görülen kartlar sıra numarasıyla tutulur.

## Ceza çarkı, seri, cesaret (sürüm 2)

- **Ceza çarkı** (`ceza.js`): pas geçen kartın yerine 8 dilimli çark döner (24 cezadan; uzaktayken yan yana gerektirenler çıkmaz). Çark ve sonucu `ctx.rng('ceza' + i)` ile iki telefonda aynıdır; dönüşün başlangıcı pas kaydındaki `pt`. Pas geçen “Yaptım!” (`cy`), partneri “Ödendi” (`cok:1`, 1 kalp) ya da “Affettim” (`cok:2`, 0 kalp) der. Derin Sohbet ve Gece Yarısı destelerinde çark yoktur, pas cezasızdır (`plan.cz = 0`).
- **Seri:** pas geçilmeden biten kart sayısı. 3. karttan sonra kart başına +0,25, 6.’dan sonra +0,5 kalp.
- **Meydan oku:** partnerin cesaret kartı açıkken bekleyen oyuncu “Yapamazsın!” diyebilir (oturumda 2 hak, `mo` = an). Kart yapılırsa yapana, pas geçilirse meydan okuyana +2 cesaret. Pastan sonra ulaşan meydan okuma sayılmaz.
- **Cesaret puanı:** cevaplanan kart derinliği kadar, cesaret kartı +1, kalbi eriten cevap +1, düello +2. Oturumun cesuru `g/secrets/cesur` içinde birikir ve menüde görünür.
- **Atışma:** `soz.js`, 17 an. Derin ve gece destelerinde yalnız yumuşak anlar konuşur. Aşama değişince açık şerit kapanır; yenisi alt bölüm yerine oturduktan (0,34 sn) sonra açılır, böylece soru ve düğmelerin üstüne binmez.
- Menü sırası `SIRA` ile verilir; deste numaraları (ve eski bölümler) değişmez.
