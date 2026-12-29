# Yıldız Haritası (stars), sürüm 2

Tür: işbirliği. İlerleme anahtarı `stars2`. 6 gök × 10 bölüm = 60 bölüm (48 gerçek takımyıldız + 12 özgün figür), ayrıca kuralsız serbest gök (`level 0`, `params.mode = 'free'`).

## Oyunun özü
Her çizgi **iki kişinin hamlesiyle** kazanılır:

1. **Fırlat.** Kendi rengindeki, ışık almış bir yıldızdan sapanla ışık (kuyruklu yıldız) atarsın. Ekranın herhangi bir boş yerinde parmağını çekip bırakmak yeter; parmak hedefi örtmez. Kısa bir nişan izi görünür, son ıskaladığın yol soluk noktalar olarak kalır. Başlangıç noktasına geri getirip bırakırsan atış iptal olur.
2. **Yol.** Gezegenler çeker, kara delik savurur ya da yutar, beyaz cüce iter, asteroitler, aylar, kapılar ve (duvar bölümlerinde) bitmiş çizgiler durdurur. 5. bölümden sonra uçuşta bir kez dokunarak **itki** verebilirsin.
3. **Yakala.** Partnerin ışık yıldızın halkasına girince dokunur. Tam ortada: *Kusursuz* (1 ışık geri), yakında: *Güzel* (½), kenarda: *Kıl payı* (0). Erken dokunuş yıldızı 0,9 sn kilitler. Yaklaşırken zaman ağırlaşır, kamera hafif yaklaşır, ses yükselir.
4. **Zincir.** 11 saniye içinde peş peşe bağlar zincir olur; üçüncüden itibaren her yakalayış +½ ışık.

**Kaybetme:** ışık biter ya da şafak söker (tutulmada gölge göğü örter). Panelden baştan ya da yarı yol kaydından (tutulmada son evreden) hemen yeniden denenir; kayıttan devam en çok 2 yıldız verir.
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
| 10, 20 … 60 | **tutulma** | bağların 1/3, 2/3 ve tamamında taç 16 sn açılır; ikiniz 2,4 sn içinde kalbine vurursunuz. Vuramazsanız gölge son çizgiyi yutar |

## Dosyalar
- `world.js` fizik (sabit adım 1/120 sn, belirlenimci), `model.js` kurallar ve ağ, `setup.js` bölüm kurulumu, `levels.js` bölüm tablosu, `maps.js` pişmiş haritalar (elle düzenleme)
- `scene.js` ortak sahne (gök, halka, final kartı, anı resmi), `view.js` oyun görünümü ve girdi, `free.js` serbest gök, `gfx.js` + `assets/games/stars/nesne` sprite'lar (Blender ile kendi üretimimiz)
- `auto.js` otomatik oyuncu (bot, test, ölçüm), `sozler.js` atışma sözleri (16 an), tanıtım kartları, `menu.js` bölüm ekranı ve atlas
- `dev/` yalnız geliştirme: `uret.mjs` harita üreticisi, `coz.mjs` çözücü, `sim.mjs` başsız ikili oyun, `kalibre.mjs` zorluk ayarı

## Ağ modeli
Kalıcı doğru `ctx.shared`: `at` (deneme no, başlangıç anı, kayıttan yük), `<n>:<rol>.c` fırlatış, `.q` itkiler, `.p` yakalama dokunuşları, `.u` denetimlerin son durumu, `.m` kırılan meteorlar; hakem (host) yazar: `<n>:r` sonuçlar, `<n>:br` kopan çizgiler, `<n>:x` tutulma, `<n>:e` bitiş, `ck` kayıt noktası. Akış (`u`, `d`, `ping`) yalnız canlı görüntü içindir.
Her olay zaman damgalıdır; iki telefon aynı olaylardan aynı yörüngeyi hesaplar. Geç gelen olayda uçuş fırlatıştan yeniden hesaplanır. Hakem sonucu, gecikmeye göre 0,28–0,5 sn bekleyip yazar; böylece partnerin kendi ekranında doğru anda yaptığı dokunuş geçerli kalır. Kopup dönen ya da uygulamayı yeniden açan telefon durumu `shared`'dan kurar.

## Kazanılabilirlik kanıtı
`node dev/coz.mjs 1 60` her bölümün bütün bağları için gerçek adımla bir atış, yakalama anı ve denetim olayları bulur, bunları **temiz bir dünyada yalnız gerçek olaylarla** yeniden oynatır ve kusursuz yakalandığını doğrular. Işık duvarı ve kör yıldız bölümlerinde geri izlemeli aramayla geçerli sıra (`ord`) çıkar; tutulmalarda iki rolün de kalbi vurabildiği denetlenir. Kusursuz yakalayış harcanan ışığı geri verdiğinden kanıt, ışık bütçesini de kapsar. Üretici, kanıtlanmayan haritayı kabul etmez.

## Zorluk ölçümü
`dev/kalibre.mjs` her bölümde otomatik çiftlerin ışık ve süre ihtiyacını ölçer, ışık payını (`en`), şafağı (`gece`) ve yıldız hedeflerini (`hl`, `par`) buna göre koyar, sonra **ayrı oyunlarla** ilk denemede kazanma oranını yeniden ölçer. Beceriler nişan, güç ve zamanlama hatasıyla ayrılır (`auto.js` → `SKILL`). Oranlar gerçek insan verisi değildir; eğrinin biçimini gösterir. Süre hedefleri, insanlar konuşarak oynadığı için otomatik sürenin 1,7 katıdır.

TABLO
