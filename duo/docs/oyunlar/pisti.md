# Pişti: Kap Kaç

İki kişilik klasik pişti, kadife masada. Kartı parmağınla fırlatırsın, partnerinin elindeki kart sen beklerken karşında kıpırdar. Üç tür var, her biri öncekinin üstüne koyar: **Klasik**, **Hileli** (kartı kapalı atıp “Eşi bende!” diyebilirsin; inanmayan “Yalan!” der) ve **Kahvehane** (hile serbest, her elin ayrı kuralı var, kuralı geride kalan seçer).

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | Meydan seçenekleri (hedef, tür, hafıza yardımı) ve kozmetikler: 5 kart sırtı, 3 örtü |
| `motor.js` | Kurallar. Çizim, ağ, saat içermez; Node'da çalışır. `yeniEl`, `gecerli`, `uygula`, `dokum`, `bilinen`, `kur`; el kuralları `KURAL` / `OZEL`, seçim `kuralAday`, `secici`; `huyYaz` açığa çıkan alışkanlıklar |
| `zeka.js` | Bot ve otomatik oyuncu: üç zorlukta hafıza, benzetim, blöf ve “Yalan!” kararı |
| `bot.js` | Botun eli: düşünme süresi, elini karıştırması, kartı sürükleyip atması |
| `masa.js` | 3B masa: fon, 52 kart ve gölgeleri (tek örneklemeli ağ, bir çizim çağrısı), altın yaldız, örtüde dalga, kamera, ekran ↔ dünya dönüşümü. Kural bilmez |
| `hud.js`, `style.css` | Levhalar, sayaçlar, çıkan kartlar şeridi, ipucu, karar paneli, el sonu sayımı, kural seçimi |
| `index.js` | Kayıt → kural → sunum kuyruğu, dokunuş, süre, atışma, ses, titreşim, test kancaları |
| `sozler.js` | 19 an için hazır laflar ve tepki yelpazesi |

## Kurallar
* 52 kart. Yere 3 kapalı, 1 açık kart; ellere 4'er. El bitince desteden 4'er kart daha, toplam 6 dağıtım. Dağıtan her el değişir, karşısındaki başlar. Yerdeki ilk açık kart Vale olmaz.
* Yerdeki üst kartın **eşini** ya da **Vale** atan yeri toplar. Yerde tek kart varken eşini atmak **pişti: 10**, Vale üstüne Vale **20**. Tek kartı Vale ile almak pişti değildir.
* Kapalı üç kartı yalnız toplayan görür (1,2 sn açılır); partnerde “göz attı” yazar.
* Son dağıtımdan sonra yerde kalanlar son toplayanındır.
* El sonu: her As 1, her Vale 1, sinek 2 (güzel ikili) 2, karo 10 (güzel onlu) 3, en çok kart 3. 26–26 olursa en çok kart puanı kimseye yazılmaz. Piştisiz bir elde 16 puan vardır.

### Hileli pişti
* Her elde 3 **kapalı atma** hakkı. Yer boşken kullanılamaz. Kapalı kart, iddia edilen kartın sayısını örtmeden yanına konur; karar panelinde o kart, yığın ve (hafıza yardımı açıksa) dördünden kaçının göründüğü yazar. Kart yüzü kapalı gider, iddia hep aynıdır: “Yerdekinin eşi bende.” Vale eş sayılmaz.
* Partner karar verir (12 sn, süre dolarsa inanır):

| | Kart gerçekten eş | Kart eş değil |
|---|---|---|
| **İnandım** | yeri alır; tek kartsa pişti 10 | yeri alır; kart kapalı kalır, kimse bilmez |
| **Yalan!** | iddia eden alır, +10; pişti iddiasıysa iki katı (20, Valede 40) | “Yalan!” diyen yeri alır, +5 |

* Karardan sonra sıra karar verende kalır, ayrıca bekleme olmaz.

Yanlış şüphe yakalamanın iki katı kadar pahalıdır: “hep Yalan de” ya da “hep inan” kazandırmaz, partnerin huyunu okumak gerekir.

### Kahvehane
Hileli piştinin üstüne her elde bir **masa kuralı**. İlk elinki tohumdan gelir; sonrakini el sonu sayımında toplamda **geride olan** üç adaydan seçer (son iki kural aday olmaz). Seçmezse kendiliğinden biri seçilir.

| Kural | Etkisi |
|---|---|
| Çifte Ateş | Pişti 20, Valeyle 40 |
| Kızlar da Kapar | Kız da Vale gibi yeri toplar |
| Vale Grevde | Vale yalnız Valeyi alır |
| Kalabalık Sofra | En çok kart 3 değil 10 |
| Güzeller Pahalı | Karo onlu 10, sinek ikili 8 |
| Son Lokma | Yeri son toplayana +8 |
| Zincir | Araya partner girmeden üst üste her toplayışa +2 |
| Papaz Kaçtı | Alınan her Papaz −3 (el puanı eksiye düşebilir) |

## Kazanma ve kaybetme
Uzunluk Kısa / Orta / Uzun: klasikte hedef 51 / 101 / 151, hileli türlerde 101 / 201 / 301 (`hedefi`; bir elde iki katı puan döndüğü için el sayısı aynı kalır, “kısa” üç dört el sürer). El sonunda hedefi geçen ve önde olan kazanır; ikisi de geçtiyse yüksek olan; eşitlikte bir el daha. “Tek el”de el puanı yüksek olan kazanır, eşitlikte uzatma eli. Kararı kurucu verir, el sonu sayımından 6 sn sonra `ctx.finish({winner, points, rounds, stats})` çağırır. Benzetimde klasikte bir elde iki tarafın toplam puanı ortalama 25–28, hilelide 49–60, Kahvehane’de kurala göre 43–82 çıkar.

## Ağ ve senkron modeli
| Kayıt | Yazan | İçerik |
|---|---|---|
| `shared h/<el>/<n>` | sırası gelen oyuncu | `{k, f, p:[dx, dz, dönüş, güç]}` atış ya da `{y:0|1}` karar. `p` yalnız görüntüdür: kart iki telefonda aynı yere, aynı hızla düşer |
| `shared no` | kurucu | süren elin numarası |
| `shared A.ku`, `B.ku` | geride olan | `{n, id}` n. el için seçtiği kural |
| `shared ku/<el>` | kurucu | kesinleşen kural; `no`dan hemen önce yazılır, öbür telefon ikisi de gelmeden yeni ele geçmez |
| `shared A.d`, `B.d` | sahibi | “Sıradaki el”e bastı (geçmek istediği el) |
| `state 'el'` | iki taraf | `{i: yuva, x, y}` parmağın altındaki kart; hangi kart olduğu değil, yalnız eldeki yeri gider |
| `state 'kr'` | karar veren | parmağı hangi düğmenin üstünde; öbür telefonda gerilim yaratır |
| `send 'cay'` | iki taraf | çay bardağı şıngırdadı (süs) |

* Deste `ctx.seed` + el numarasından çıkar, ağdan geçmez. İki telefon hamleleri aynı motordan geçirip aynı duruma varır. Her hamle anahtarının **tek yazarı** vardır (o an sırası olan), çakışma olmaz.
* **Kendi hamlen beklemez:** kart parmağından çıkar çıkmaz uçar, kayıt arkadan gider. Gecikme yalnız partnerin haberini geciktirir.
* Kural durumu anında ilerler, **sunum kuyruğu** arkasından gelir. Puanlar ve çıkan kartlar şeridi olayla birlikte taşınan anlık fotoğraftan yazılır, sunum gerideyken sonraki kart sızmaz. Kuyruk uzarsa hızlanır.
* **Gizli bilgi:** partnerin eli hep sırtı dönük çizilir. İnanılan kapalı kart partnere hiç açılmaz, hafıza şeridinde sayılmaz, değerli olsa bile puanı el sonuna dek görünmez. Kapalı üç karttan çıkan puan da uçan “+puan” yazısında ve atışma sözlerinde partnere belli edilmez.

## Kopma ve yeniden açılış
`start({resumed})` bütün elleri `motor.kur` ile kayıtlardan yeniden kurar ve kartları yerine koyar; el sonu sayımında kapandıysa sayım hazır açılır. Süre yeniden başlar. Duraklatmada elde tutulan kart ele döner. Atış süresi 25 sn: son 6 saniyede uyarı ve tıkırtı, dolunca makul bir kart kendiliğinden atılır; kart parmaktayken 8 sn ek süre vardır. Sayımda iki taraf da “Sıradaki el”e basınca ya da 18 sn (Kahvehane’de 27 sn) sonra yeni el dağıtılır.

## El ergonomisi
* Kartlar ekranın alt dörtte birinde, 390 px telefonda 117 px genişlikte; tek başparmakla uzanılır.
* Üç atış yolu: yukarı **fırlat** (hız güce, falsoya ve sese yansır), masaya **sürükleyip bırak**, ya da **dokun, bir daha dokun** (ya da ortaya dokun).
* Partnerin kartı indikten sonra, masa toparlanırken fırlatılan kart kaybolmaz; hareket biter bitmez gider.
* Sıra sende değilken de kartlarını kaldırabilirsin; partner bunu görür. Yanıltmak serbest.
* “Kapalı at” sağ başparmağın üstünde, karar düğmeleri 56 px ve elin hemen üstünde. Alt kenardaki söz şeridi kartların sıra sayılarını kapatmaz.

## Arayüz
* **Levhalar:** maç puanı, altın renkte bu elin puanı, çevresinde süre halkası.
* **Çıkan kartlar** (hafıza yardımı açıkken): 13 sıra, dörder göz; kırmızı çıktı, altın sende. Yerdekinin sırası çerçevelidir. Yeri alabilen kartların çevresi altın parlar.
* **İpuçları** duruma göre çıkar, her biri en çok iki kez (`local pistiIpucu`): eşi sende, eşi yok, tek kart, vale, boş yer, kapalı at, karar.
* **Toplanan desteler:** pişti kartı desteye çapraz ve yüzü açık konur, sayısı uzaktan okunur.
* **El sonu:** satır satır sayım, dolan puan çubukları. Kısa ekranda çubuklar başlığın altına çıkar, sağ üstteki kabuk düğmeleriyle çakışmaz.
* **Masa kuralı:** puanın altındaki altın etiket; dokununca açıklaması çıkar.
* **Kart yarışı:** son dağıtımda iki tarafın kart sayısı söylenir, 27. kartı geçen “Kart çoğunluğu!” görür.
* **Çay:** beklerken bardağına dokun, iki telefonda da şıngırdar.

## Bot
Yalnız `bilinen()` kümesini kullanır: kendi eli, açık atılanlar, kendi topladıkları. **Kolay** son dört kartı ve eskilerin üçte birini hatırlar, ara sıra eşini kaçırır. **Orta** son sekizi ve eskilerin çoğunu hatırlar, 20 olası dağılım dener, arada şaşar. **Zor** bütün kartları sayar, hamle başına 200 olası dağılımı elin sonuna dek oynatır (Node'da hamle başına birkaç ms; telefonda ölçülmedi). Masa kurallarını da hesaba katar.

Hilelide “Yalan!” kararı üstteki kartın eşinin rakipte olma olasılığından, yığının değerinden ve rakibin **açığa çıkmış huyundan** (yakalanan ve doğru çıkan iddiaları) çıkar; karar kesin değil olasılıklıdır. Çok şüphelenen rakibe doğruyu kapalı atar, çabuk inanana blöf yapar.

## Sanat
Deste `deste.webp` (13 × 4 hücre, 312 × 436) özgün SVG çizimdir: padişahlar, hotozlu ve taçlı kızlar, göz kırpan valeler (börk, fes, kalpak, sarık), lale ve çintemani motifleri. `*-altin.webp` yaldız maskesidir; gölgelendirici yaldızı kartın açısına göre parlatır. Masa Blender'da modellendi; kamerası `masa.js` içindeki `CAM/HED/FOV` ile aynıdır, kartlar bu yüzden örtüye oturur. Fon değişirse bu üç değer birlikte değişmeli. Kartlar derinlik tamponu yerine elle verilen sırayla çizilir (`sira`).

## Test
`view.test`: `autoplay(on)`, `durum()`, `konumlar()`, `yavas(k)` (sunum hızı), `olcum()` (çizim çağrısı, geometri, doku). `D.pair('pisti', 0, 'params=' + encodeURIComponent('{"hedef":1,"tarz":"hileli"}'))`.
