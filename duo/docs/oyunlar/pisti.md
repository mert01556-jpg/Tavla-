# Pişti: Kap Kaç

İki kişilik klasik pişti, kadife masada. Kartı parmağınla fırlatırsın, partnerinin elindeki kart sen beklerken karşında kıpırdar. “Hileli” türde kartı kapalı atıp “Eşi bende!” diyebilirsin; inanmayan “Yalan!” der.

## Dosyalar
| Dosya | Görev |
|---|---|
| `levels.js` | Meydan seçenekleri (hedef, tür, hafıza yardımı) ve kozmetikler: 5 kart sırtı, 3 örtü |
| `motor.js` | Kurallar. Çizim, ağ, saat içermez; Node'da çalışır. `yeniEl`, `gecerli`, `uygula`, `dokum`, `bilinen`, `kur` |
| `zeka.js` | Bot ve otomatik oyuncu: üç zorlukta hafıza, benzetim, blöf ve “Yalan!” kararı |
| `bot.js` | Botun eli: düşünme süresi, elini karıştırması, kartı sürükleyip atması |
| `masa.js` | 3B masa: fon, 52 kart, gölge, altın yaldız, örtüde dalga, kamera, ekran ↔ dünya dönüşümü. Kural bilmez |
| `hud.js`, `style.css` | Levhalar, sayaçlar, çıkan kartlar şeridi, ipucu, karar paneli, el sonu sayımı |
| `index.js` | Kayıt → kural → sunum kuyruğu, dokunuş, süre, atışma, ses, titreşim, test kancaları |
| `sozler.js` | 17 an için hazır laflar ve tepki yelpazesi |

## Kurallar
* 52 kart. Yere 3 kapalı, 1 açık kart; ellere 4'er. El bitince desteden 4'er kart daha, toplam 6 dağıtım. Dağıtan her el değişir, karşısındaki başlar. Yerdeki ilk açık kart Vale olmaz.
* Yerdeki üst kartın **eşini** ya da **Vale** atan yeri toplar. Yerde tek kart varken eşini atmak **pişti: 10**, Vale üstüne Vale **20**. Tek kartı Vale ile almak pişti değildir.
* Kapalı üç kartı yalnız toplayan görür (1,2 sn açılır); partnerde “göz attı” yazar.
* Son dağıtımdan sonra yerde kalanlar son toplayanındır.
* El sonu: her As 1, her Vale 1, sinek 2 (güzel ikili) 2, karo 10 (güzel onlu) 3, en çok kart 3. 26–26 olursa en çok kart puanı kimseye yazılmaz. Piştisiz bir elde 16 puan vardır.

### Hileli pişti
* Her elde 3 **kapalı atma** hakkı. Yer boşken kullanılamaz. Kart yüzü kapalı gider, iddia hep aynıdır: “Yerdekinin eşi bende.” Vale eş sayılmaz.
* Partner karar verir (12 sn, süre dolarsa inanır):

| | Kart gerçekten eş | Kart eş değil |
|---|---|---|
| **İnandım** | yeri alır; tek kartsa pişti 10 | yeri alır; kart kapalı kalır, kimse bilmez |
| **Yalan!** | iddia eden alır, +5; pişti iddiasıysa iki katı (20, Valede 40) | “Yalan!” diyen yeri alır, +5; tek kartsa +10 |

* Karardan sonra sıra karar verende kalır, ayrıca bekleme olmaz.

## Kazanma ve kaybetme
Hedef 51 / 101 / 151: el sonunda hedefi geçen ve önde olan kazanır; ikisi de geçtiyse yüksek olan; eşitlikte bir el daha. “Tek el”de el puanı yüksek olan kazanır, eşitlikte uzatma eli. Kararı kurucu verir, el sonu sayımından 6 sn sonra `ctx.finish({winner, points, rounds, stats})` çağırır. Benzetimde bir elde iki tarafın toplam puanı ortalama 27–30, hilelide 52–65 çıkar.

## Ağ ve senkron modeli
| Kayıt | Yazan | İçerik |
|---|---|---|
| `shared h/<el>/<n>` | sırası gelen oyuncu | `{k, f, p:[dx, dz, dönüş, güç]}` atış ya da `{y:0|1}` karar. `p` yalnız görüntüdür: kart iki telefonda aynı yere, aynı hızla düşer |
| `shared no` | kurucu | süren elin numarası |
| `shared A.d`, `B.d` | sahibi | “Sıradaki el”e bastı (geçmek istediği el) |
| `state 'el'` | iki taraf | `{i: yuva, x, y}` parmağın altındaki kart; hangi kart olduğu değil, yalnız eldeki yeri gider |
| `state 'kr'` | karar veren | parmağı hangi düğmenin üstünde; öbür telefonda gerilim yaratır |
| `send 'cay'` | iki taraf | çay bardağı şıngırdadı (süs) |

* Deste `ctx.seed` + el numarasından çıkar, ağdan geçmez. İki telefon hamleleri aynı motordan geçirip aynı duruma varır. Her hamle anahtarının **tek yazarı** vardır (o an sırası olan), çakışma olmaz.
* **Kendi hamlen beklemez:** kart parmağından çıkar çıkmaz uçar, kayıt arkadan gider. Gecikme yalnız partnerin haberini geciktirir.
* Kural durumu anında ilerler, **sunum kuyruğu** arkasından gelir. Puanlar ve çıkan kartlar şeridi olayla birlikte taşınan anlık fotoğraftan yazılır, sunum gerideyken sonraki kart sızmaz. Kuyruk uzarsa hızlanır.
* **Gizli bilgi:** partnerin eli hep sırtı dönük çizilir. İnanılan kapalı kart partnere hiç açılmaz, hafıza şeridinde sayılmaz, değerli olsa bile puanı el sonuna dek görünmez.

## Kopma ve yeniden açılış
`start({resumed})` bütün elleri `motor.kur` ile kayıtlardan yeniden kurar ve kartları yerine koyar; el sonu sayımında kapandıysa sayım hazır açılır. Süre yeniden başlar. Duraklatmada elde tutulan kart ele döner. Atış süresi 25 sn: son 6 saniyede uyarı ve tıkırtı, dolunca makul bir kart kendiliğinden atılır; kart parmaktayken 8 sn ek süre vardır. Sayımda iki taraf da “Sıradaki el”e basınca ya da 18 sn sonra yeni el dağıtılır.

## El ergonomisi
* Kartlar ekranın alt dörtte birinde, 390 px telefonda 117 px genişlikte; tek başparmakla uzanılır.
* Üç atış yolu: yukarı **fırlat** (hız güce, falsoya ve sese yansır), masaya **sürükleyip bırak**, ya da **dokun, bir daha dokun** (ya da ortaya dokun).
* Sıra sende değilken de kartlarını kaldırabilirsin; partner bunu görür. Yanıltmak serbest.
* “Kapalı at” sağ başparmağın üstünde, karar düğmeleri 56 px ve elin hemen üstünde. Alt kenardaki söz şeridi kartların sıra sayılarını kapatmaz.

## Arayüz
* **Levhalar:** maç puanı, altın renkte bu elin puanı, çevresinde süre halkası.
* **Çıkan kartlar** (hafıza yardımı açıkken): 13 sıra, dörder göz; kırmızı çıktı, altın sende. Yerdekinin sırası çerçevelidir. Yeri alabilen kartların çevresi altın parlar.
* **İpuçları** duruma göre çıkar, her biri en çok iki kez (`local pistiIpucu`): eşi sende, eşi yok, tek kart, vale, boş yer, kapalı at, karar.
* **Toplanan desteler:** pişti kartı desteye çapraz ve yüzü açık konur, sayısı uzaktan okunur.
* **El sonu:** satır satır sayım, dolan puan çubukları.
* **Çay:** beklerken bardağına dokun, iki telefonda da şıngırdar.

## Bot
Yalnız `bilinen()` kümesini kullanır: kendi eli, açık atılanlar, kendi topladıkları. **Kolay** son dört kartı ve eskilerin üçte birini hatırlar, ara sıra eşini kaçırır. **Orta** son sekizi ve eskilerin çoğunu hatırlar, 12 olası dağılım dener. **Zor** bütün kartları sayar, hamle başına 240 olası dağılımı elin sonuna dek oynatır (Node'da hamle başına birkaç ms; telefonda ölçülmedi). Hilelide üstteki kartın eşinin rakipte olma olasılığına göre inanır ya da “Yalan!” der.

## Sanat
Deste `deste.webp` (13 × 4 hücre, 312 × 436) özgün SVG çizimdir: padişahlar, hotozlu ve taçlı kızlar, göz kırpan valeler (börk, fes, kalpak, sarık), lale ve çintemani motifleri. `*-altin.webp` yaldız maskesidir; gölgelendirici yaldızı kartın açısına göre parlatır. Masa Blender'da modellendi; kamerası `masa.js` içindeki `CAM/HED/FOV` ile aynıdır, kartlar bu yüzden örtüye oturur. Fon değişirse bu üç değer birlikte değişmeli. Kartlar derinlik tamponu yerine elle verilen sırayla çizilir (`sira`).

## Test
`view.test`: `autoplay(on)`, `durum()`, `konumlar()`, `yavas(k)` (ağır çekim). `D.pair('pisti', 0, 'params=' + encodeURIComponent('{"hedef":1,"tarz":"hileli"}'))`.
