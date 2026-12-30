# Yıldız Haritası (stars), sürüm 2

Tür: işbirliği. İlerleme anahtarı `stars2`. 6 gök × 10 bölüm = 60 bölüm (48 gerçek takımyıldız + 12 özgün figür), ayrıca kuralsız serbest gök (`level 0`, `params.mode = 'free'`).

## Oyunun özü
Her çizgi **iki kişinin hamlesiyle** kazanılır:

1. **Fırlat.** Kendi rengindeki, ışık almış bir yıldızdan sapanla ışık (kuyruklu yıldız) atarsın. Ekranın herhangi bir boş yerinde parmağını çekip bırakmak yeter; parmak hedefi örtmez. Kısa bir nişan izi görünür, son ıskaladığın yol soluk noktalar olarak kalır. Başlangıç noktasına geri getirip bırakırsan atış iptal olur.
2. **Yol.** Gezegenler çeker, kara delik savurur ya da yutar, beyaz cüce iter, asteroitler, aylar, kapılar ve (duvar bölümlerinde) bitmiş çizgiler durdurur. 5. bölümden sonra uçuşta bir kez dokunarak **itki** verebilirsin.
3. **Yakala.** Partnerin ışık yıldızın halkasına girince dokunur. Tam ortada: *Kusursuz* (1 ışık geri), yakında: *Güzel* (½), kenarda: *Kıl payı* (0). Erken dokunuş yıldızı 0,9 sn kilitler. Yaklaşırken zaman ağırlaşır, kamera hafif yaklaşır, ses yükselir.
4. **Zincir.** 11 saniye içinde peş peşe bağlar zincir olur; üçüncüden itibaren her yakalayış +½ ışık.

**Süre ilk atışla başlar** (`model.clock`): tanıtım kartını okumak ve plan yapmak bedavadır. Şafak, tutulma gölgesi ve süre yıldızı bu saate bakar; taş, nabız ve meteor ise deneme saatine (`model.t`).

**Nokta gösterme:** atacak yıldızı olmayan oyuncu göğün boş bir yerine dokunursa iki telefonda da 9 sn'lik bir nişan işareti yanar (“buraya at”). Sis ve kapı bölümlerinde konuşmayı somutlaştırır.

**Kaybetme:** ışık biter ya da şafak söker (tutulmada gölge göğü örter). Panelden baştan ya da yarı yol kaydından (tutulmada son evreden) hemen yeniden denenir; kayıttan devam en çok 2 yıldız verir. Panel ışığı en çok neyin götürdüğünü söyler (`model.worst`, `NEDEN`); bir iki çizgi kaldıysa bunu vurgular. Nişanı doğru olduğu hâlde kimsenin dokunmadığı ışık “kaçtı” sayılmaz: nedeni `dokunma` olur (“Dokunan olmadı”), atana suç yazılmaz.
**Yıldızlar:** bitirmek 1, hedef kadar ışık artırmak +1, hedef sürenin altında kalmak +1.

## Mekanikler ve geldikleri bölüm
| Bölüm | Mekanik | İki kişilik yanı |
|---|---|---|
| 1–3 | fırlatma, kusursuz yakalayış, gezegen çekimi | atan ve yakalayan hep farklı kişi |
| 4 | raylı gezegen | sahibi sürükler, öbürünün yolunu açar ya da ışığını büker |
| 6 | gizli hedef | hedefi yalnız partner görür; anlatır ya da yıldıza dokunup parlatır |
| 7 | nabızlı yıldız | halka kapalıyken yakalanmaz |
| 11 | ışık kapısı | sahibi basılı tutar (en çok 1,3 sn, sonra 1,2 sn soğur) |
| 12 | asteroit kümesi ve yıldız saran kuşak | boşluğu birlikte sayarsınız |
| 13 | uyuyan dev | sahibi basılı tutunca uyanır ve çeker |
| 16 | kara delik | savrulma |
| 21 | tek gözlü bulutsu | her bulutsu yalnız bir kişiyi kör eder |
| 23 | ışık duvarı | bitmiş çizgi engeldir, sıra bulmacası |
| 25 | meteor yağmuru | herkes kendi rengindekini kırar, yoksa çizgi kopar |
| 31 | kör yıldız | ışık alır, fırlatamaz; hangisi olduğunu yalnız partner görür |
| 32 | ayna aylar | bir ay kayınca eşi ters yöne kayar |
| 34 | salınan yıldız | olacağı yere at |
| 41 | gök kadranı | biri göğü döndürür, öbürü atar |
| 51 / 53 | solucan deliği / beyaz cüce | |
| 10, 20 … 60 | **tutulma** | bağların 1/3, 2/3 ve tamamında taç 16 sn açılır; ikiniz 2,4 sn içinde kalbine vurursunuz (dış halka kalan süreyi gösterir, son 5 sn kızarır). Vuramazsanız gölge son çizgiyi yutar |

## Dosyalar
- `world.js` fizik (sabit adım 1/120 sn, belirlenimci), `model.js` kurallar ve ağ, `setup.js` bölüm kurulumu, `levels.js` bölüm tablosu, `maps.js` pişmiş haritalar (elle düzenleme)
- `scene.js` ortak sahne (gök, halka, final kartı, anı resmi), `view.js` oyun görünümü ve girdi, `free.js` serbest gök, `gfx.js` + `assets/games/stars/nesne` sprite'lar (Blender ile kendi üretimimiz)
- `auto.js` otomatik oyuncu (bot, test, ölçüm), `sozler.js` atışma sözleri (16 an), tanıtım kartları (`YENI`, role göre metin `SANA`), kayıp nedenleri, `menu.js` bölüm ekranı ve atlas Tek kişilik oyunda bot, insan göğe dokunmadan (`el`) atış yapmaz ve kendi her atışından sonra yeniden dokunuş bekler; ortak ışık okurken boşa gitmez.
- `dev/` yalnız geliştirme: `uret.mjs` harita üreticisi, `coz.mjs` çözücü, `sim.mjs` başsız ikili oyun, `kalibre.mjs` zorluk ayarı

## Ağ modeli
Kalıcı doğru `ctx.shared`: `at` (deneme no, başlangıç anı, kayıttan yük), `<n>:<rol>.c` fırlatış, `.f` ilk atış anı, `.q` itkiler, `.p` yakalama dokunuşları, `.u` denetimlerin son durumu, `.m` kırılan meteorlar; hakem (host) yazar: `<n>:r` sonuçlar, `<n>:br` kopan çizgiler, `<n>:x` tutulma, `<n>:e` bitiş, `ck` kayıt noktası. Akış (`u`, `d`, `ping`) yalnız canlı görüntü içindir.
Her olay zaman damgalıdır; iki telefon aynı olaylardan aynı yörüngeyi hesaplar. Geç gelen olayda uçuş fırlatıştan yeniden hesaplanır. Hakem sonucu, gecikmeye göre 0,28–1 sn bekleyip yazar; böylece partnerin kendi ekranında doğru anda yaptığı dokunuş geçerli kalır. Kopup dönen ya da uygulamayı yeniden açan telefon durumu `shared`'dan kurar.

## Kazanılabilirlik kanıtı
`node dev/coz.mjs 1 60` her bölümün bütün bağları için gerçek adımla bir atış, yakalama anı ve denetim olayları bulur, bunları **temiz bir dünyada yalnız gerçek olaylarla** yeniden oynatır ve kusursuz yakalandığını doğrular. Işık duvarı ve kör yıldız bölümlerinde geri izlemeli aramayla geçerli sıra (`ord`) çıkar; tutulmalarda iki rolün de kalbi vurabildiği denetlenir. Kusursuz yakalayış harcanan ışığı geri verdiğinden kanıt, ışık bütçesini de kapsar. Üretici, kanıtlanmayan haritayı kabul etmez.

## Zorluk ölçümü
`dev/kalibre.mjs` her bölümde otomatik çiftlerin ışık ve süre ihtiyacını ölçer, ışık payını (`en`), şafağı (`gece`) ve yıldız hedeflerini (`hl`, `par`) buna göre koyar, sonra **ayrı oyunlarla** ilk denemede kazanma oranını yeniden ölçer. Beceriler nişan, güç ve zamanlama hatasıyla ayrılır (`auto.js` → `SKILL`). Oranlar gerçek insan verisi değildir; eğrinin biçimini gösterir. Süre hedefleri, insanlar konuşarak oynadığı için otomatik sürenin 2,5 katıdır; şafak, orta çiftin uzun oyununun 2,3 katıdır.

İlk denemede kazanma oranı, gök ortalaması (acemi 12, orta 16, iyi 8 [120 ms gecikmeli], usta 4 oyun/bölüm, kayıt noktası kullanılmadan):

| Gök | Usta | İyi | Orta | Acemi | İyi 3★ |
|---|---|---|---|---|---|
| 1 | 100 | 100 | 98 | 71 | 80 |
| 2 | 100 | 100 | 80 | 34 | 78 |
| 3 | 100 | 100 | 75 | 23 | 79 |
| 4 | 100 | 99 | 65 | 16 | 69 |
| 5 | 98 | 96 | 58 | 18 | 70 |
| 6 | 100 | 100 | 52 | 12 | 76 |

Bölüm bölüm:

| Bölüm | Figür | Bağ | Işık | Şafak (sn) | Süre yıldızı (sn) | Işık yıldızı | Usta % | İyi % | Orta % | Acemi % | Orta 3★ % | İyi 3★ % | Atış (orta) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Yengeç | 4 | 9 | – | 60 | 8 | 100 | 100 | 100 | 100 | 100 | 100 | 4 |
| 2 | Kuzey Tacı | 6 | 11 | – | 70 | 10 | 100 | 100 | 100 | 100 | 100 | 100 | 6 |
| 3 | Karga | 5 | 17,5 | – | 90 | 13 | 100 | 100 | 100 | 83 | 6 | 75 | 11,9 |
| 4 | Çoban | 6 | 9,5 | – | 45 | 8 | 100 | 100 | 88 | 58 | 13 | 75 | 9 |
| 5 | Kupa | 6 | 13,5 | – | 45 | 12 | 100 | 100 | 100 | 75 | 0 | 75 | 11,2 |
| 6 | Aslan | 7 | 12 | – | 55 | 11 | 100 | 100 | 100 | 50 | 0 | 88 | 12,1 |
| 7 | Başak | 7 | 10 | – | 55 | 9 | 100 | 100 | 100 | 75 | 0 | 63 | 11,2 |
| 8 | Suyılanı | 6 | 11 | – | 45 | 9 | 100 | 100 | 100 | 58 | 19 | 75 | 10,5 |
| 9 | Sabah Kahvesi | 8 | 14,5 | – | 85 | 13 | 100 | 100 | 94 | 67 | 0 | 63 | 15,4 |
| 10 | Kalbimiz | 9 | 10,5 | 175 | 90 | 9 | 100 | 100 | 100 | 42 | 13 | 88 | 21 |
| 11 | Okçuk | 3 | 4 | 95 | 40 | 3 | 100 | 100 | 100 | 83 | 88 | 100 | 3,1 |
| 12 | Çalgı | 6 | 13,5 | 160 | 55 | 12 | 100 | 100 | 81 | 50 | 0 | 63 | 13,5 |
| 13 | Yunus | 5 | 12,5 | 130 | 55 | 11 | 100 | 100 | 94 | 25 | 0 | 88 | 11,4 |
| 14 | Kuğu | 7 | 7,5 | 130 | 60 | 6 | 100 | 100 | 94 | 8 | 13 | 88 | 9,9 |
| 15 | Kartal | 6 | 13 | 135 | 55 | 12 | 100 | 100 | 75 | 42 | 0 | 63 | 12,2 |
| 16 | Terazi | 5 | 10 | 135 | 45 | 9 | 100 | 100 | 75 | 8 | 0 | 88 | 10,9 |
| 17 | Yay | 8 | 13 | 190 | 90 | 11 | 100 | 100 | 75 | 25 | 0 | 63 | 13,7 |
| 18 | Akrep | 6 | 8 | 100 | 45 | 7 | 100 | 100 | 56 | 33 | 0 | 25 | 9,6 |
| 19 | Kâğıt Gemi | 8 | 10 | 140 | 60 | 8 | 100 | 100 | 69 | 25 | 0 | 100 | 13,1 |
| 20 | Kuğu Çifti | 9 | 7 | 160 | 85 | 6 | 100 | 100 | 81 | 42 | 6 | 100 | 18 |
| 21 | Koç | 3 | 7 | 140 | 25 | 6 | 100 | 100 | 75 | 33 | 6 | 88 | 6,3 |
| 22 | Güneybalığı | 6 | 4,5 | 95 | 45 | 3 | 100 | 100 | 63 | 42 | 44 | 100 | 7,1 |
| 23 | Oğlak | 6 | 9,5 | 150 | 55 | 8 | 100 | 100 | 56 | 8 | 0 | 88 | 11,8 |
| 24 | Kova | 6 | 10 | 135 | 55 | 9 | 100 | 100 | 81 | 17 | 0 | 63 | 10,9 |
| 25 | Kanatlıat | 8 | 9 | 180 | 55 | 8 | 100 | 100 | 81 | 25 | 0 | 88 | 13,1 |
| 26 | Kahraman | 7 | 9 | 155 | 60 | 8 | 100 | 100 | 75 | 50 | 0 | 38 | 12,3 |
| 27 | Andromeda | 6 | 9 | 175 | 70 | 8 | 100 | 100 | 69 | 17 | 0 | 88 | 10,6 |
| 28 | Balina | 6 | 5,5 | 95 | 40 | 4 | 100 | 100 | 94 | 17 | 13 | 100 | 8,8 |
| 29 | Balıklar | 7 | 6,5 | 120 | 55 | 5 | 100 | 100 | 88 | 8 | 25 | 50 | 9,3 |
| 30 | Uçurtmamız | 9 | 9 | 270 | 100 | 8 | 100 | 100 | 69 | 17 | 0 | 88 | 24,4 |
| 31 | Güvercin | 5 | 6 | 95 | 40 | 5 | 100 | 100 | 94 | 25 | 6 | 88 | 7,6 |
| 32 | Büyükköpek | 7 | 10,5 | 150 | 70 | 9 | 100 | 100 | 38 | 25 | 0 | 100 | 13 |
| 33 | Boğa | 6 | 5 | 95 | 45 | 4 | 100 | 100 | 75 | 50 | 19 | 88 | 8,9 |
| 34 | Tavşan | 7 | 10 | 170 | 60 | 9 | 100 | 100 | 69 | 0 | 0 | 100 | 11,8 |
| 35 | Arabacı | 7 | 11,5 | 170 | 85 | 10 | 100 | 100 | 69 | 17 | 0 | 50 | 13,4 |
| 36 | Tekboynuz | 6 | 10,5 | 190 | 55 | 9 | 100 | 100 | 75 | 17 | 0 | 75 | 12,7 |
| 37 | İkizler | 8 | 10 | 160 | 70 | 9 | 100 | 100 | 75 | 0 | 0 | 50 | 13,8 |
| 38 | Irmak | 6 | 5 | 100 | 60 | 4 | 100 | 88 | 50 | 17 | 31 | 63 | 7,6 |
| 39 | Avcı | 9 | 9,5 | 195 | 90 | 8 | 100 | 100 | 63 | 8 | 0 | 38 | 14,9 |
| 40 | Söz Yüzüğü | 9 | 11 | 265 | 120 | 10 | 100 | 100 | 38 | 0 | 0 | 38 | 24,6 |
| 41 | Kraliçe | 4 | 5,5 | 100 | 30 | 4 | 100 | 100 | 38 | 0 | 0 | 75 | 5,9 |
| 42 | Küçükayı | 6 | 4 | 95 | 45 | 3 | 100 | 88 | 75 | 33 | 6 | 75 | 6,8 |
| 43 | Kral | 7 | 11,5 | 170 | 60 | 10 | 100 | 100 | 50 | 17 | 0 | 88 | 13,9 |
| 44 | Büyükayı | 8 | 5 | 130 | 70 | 4 | 100 | 88 | 44 | 17 | 13 | 50 | 9 |
| 45 | Ejderha | 6 | 6 | 140 | 55 | 5 | 75 | 100 | 63 | 25 | 13 | 50 | 9,3 |
| 46 | Yılan | 6 | 7,5 | 95 | 45 | 6 | 100 | 88 | 75 | 17 | 13 | 63 | 9,9 |
| 47 | Yılancı | 8 | 5,5 | 120 | 60 | 4 | 100 | 100 | 56 | 17 | 6 | 75 | 10 |
| 48 | Herkül | 9 | 9 | 225 | 85 | 8 | 100 | 100 | 75 | 25 | 6 | 75 | 14,4 |
| 49 | Kalbin Anahtarı | 8 | 8 | 140 | 70 | 7 | 100 | 100 | 69 | 25 | 6 | 63 | 10,8 |
| 50 | Kızıl Gül | 9 | 6,5 | 245 | 90 | 5 | 100 | 100 | 38 | 0 | 0 | 88 | 24,7 |
| 51 | Güneyhaçı | 5 | 14,5 | 245 | 55 | 13 | 100 | 100 | 63 | 25 | 0 | 63 | 14,3 |
| 52 | Turna | 7 | 7 | 150 | 60 | 6 | 100 | 100 | 75 | 8 | 13 | 75 | 10,4 |
| 53 | Anka | 7 | 7 | 135 | 60 | 6 | 100 | 100 | 31 | 25 | 0 | 100 | 10,2 |
| 54 | Tavus | 8 | 9,5 | 195 | 70 | 8 | 100 | 100 | 50 | 8 | 0 | 75 | 13,9 |
| 55 | Erboğa | 8 | 7 | 175 | 85 | 6 | 100 | 100 | 56 | 25 | 0 | 38 | 11,4 |
| 56 | Argo Gemisi | 9 | 8 | 160 | 75 | 7 | 100 | 100 | 31 | 0 | 0 | 100 | 12 |
| 57 | Aşk Mektubu | 8 | 10,5 | 180 | 75 | 9 | 100 | 100 | 56 | 0 | 0 | 88 | 13,6 |
| 58 | Sonsuzluk | 9 | 6 | 135 | 70 | 5 | 100 | 100 | 44 | 25 | 13 | 75 | 9,8 |
| 59 | Yuvamız | 9 | 12 | 235 | 90 | 10 | 100 | 100 | 56 | 8 | 0 | 50 | 16,3 |
| 60 | İki Kalp, Tek Gök | 10 | 9 | 235 | 130 | 8 | 100 | 100 | 56 | 0 | 0 | 100 | 27,6 |

## Söz şeridi ve dokunuş
Yakalama için ekranın her yerine dokunulabildiğinden söz şeridi, partnerin ışığı yoldayken ve taç açıkken çıkmaz; açıksa kapanır (`View.an`, `_ui`). Böylece başparmak yakalama yerine yanlışlıkla söz göndermez.
