# Bilgi Düellosu (`quiz`)

İki telefonda aynı anda aynı soru. Hızlı ve doğru olan daha çok puan alır; jokerler partnere atılır; son soruda puan ortaya konur. Kod: `web/js/games/quiz/`, görseller: `web/assets/games/quiz/`.

## Kurallar
1. **Raunt başı, konu kapışması.** İkiniz dört konudan birini gizlice seçersiniz (9 sn). Aynı konu seçilirse o gelir. Farklıysa tek bir doğru/yanlış sorusu sorulur; önce bilen kendi konusunu getirir, bilen çıkmazsa kura.
2. **Raunt soruları.** Kısa maçta rauntta 3, diğerlerinde 4 soru: sonuncusu özel biçimli, öncekiler seçilen konudan dört şıklı. Son rauntta taban ve hız puanı iki kat (seri çarpanı ikiye katlanmaz, çığ olmasın).
   Raundu puanca alan, **konunun tahtına** oturur; taht partnerindeyse devirir ve +100 alır.
3. **Final.** Son sorunun yalnız konusu açıklanır. İkiniz de gizlice puanınızın 0, çeyrek, yarı ya da hepsini koyarsınız. Bilen koyduğunu kazanır, bilemeyen kaybeder (kendi puanından fazlasını değil). Gerideki oyuncuya **kasa desteği** var: “Hepsi” farkı kapatacak kadar büyür (`motor.js` → `kasa`), böylece final her maçta anlamlıdır.
4. **Bitiş.** Puanı yüksek olan kazanır. Eşitlikte en çok üç altın soru; hâlâ eşitse berabere.

| Uzunluk | Raunt | Final dahil soru |
|---|---|---|
| Kısa | 2 | 7 |
| Normal | 3 | 13 |
| Uzun | 5 | 21 |

Kurulum ayarları (`levels.js`): uzunluk, konu (kapışma ya da sürpriz), zorluk, joker açık/kapalı.

### Puan
Kesin sayılar tek yerde: `motor.js` → `hesap`. Doğru cevap bir taban puan + kalan süreyle orantılı hız payı getirir. Üst üste doğru cevap çarpanı: 2 seri ×1,2; 3 seri ×1,5; 4 ve üstü ×2. Yanlış ya da boş cevap seriyi sıfırlar. Üçün katı her seride harcanmış bir joker geri gelir. Partnerin 3+ serisi o yanlış yaparken sen bilirsen bozulur: +50. Son raunda 250+ puan geride girenin harcanmış bir jokeri geri gelir (`adim.des`).

### Konu tahtları
13 konunun sahibi maçlar arasında `progress` kaydında kalır (`g/quiz/taht` = `{konu:'A'|'B'}`). Kategori karolarında taç ve avatar, kurulum ekranında “Konu tahtları” paneli olarak görünür. Bota karşı maç tahtları değiştirmez.

### Soru biçimleri
| Biçim | Nasıl oynanır |
|---|---|
| dört şık | bir satır seç |
| resimli bulmaca | bayrak ya da simge toplamı; dört karo |
| doğru mu, yanlış mı? | iki büyük karo |
| hangisi önce? | iki büyük karo |
| sıraya diz | sırayla dokun (son kalan kendiliğinden dolar), “Kilitle” |
| kim yakın? | çubuk + eksi/artı, “Kilitle”; yakın olan daha çok alır |

### Jokerler
Beşi de maçta bir kez, soru başına en çok bir joker. Finalde ve hızlı soruda yok. İlk dördü partnere:

| Joker | Partnerde ne olur | Nasıl kurtulur |
|---|---|---|
| Dondur | seçenekler 3 sn buz altında | 7 dokunuşla buz kırılır |
| Karıştır | şıklar yer değiştirir | yeniden oku |
| Sis | seçenekleri sis basar | parmakla silinir, 6,5 sn’de dağılır |
| Çal | bilirse puanın yarısı atana geçer | bilmemek ya da göze almak |
| Yarı | (kendine) iki yanlış şık silinir | – |

Dondur, Karıştır ve Sis kilitlemiş partnere atılamaz. Anlamsız joker (tahminde Yarı gibi) sönük durur. Jokere basılı tutunca ne yaptığı yazılır, atılmaz.

## Soru bankası
`soru/*.js`, hepsi özgün: 13 konuda 1.536 dört şıklı soru, 457 özel biçimli soru (72 resimli, 162 doğru/yanlış, 84 tahmin, 73 “hangisi önce”, 66 sıralama). Resimlerin tamamı kod içinde SVG.
* Satır düzeni `zorluk|soru|doğru|yanlış|yanlış|yanlış|bilgi`. Doğru şık her zaman ilk yazılır; ekrandaki yeri maç tohumundan karıştırılır (iki telefonda aynı).
* Zorluk 1–3. Ayar ve rauntta kaçıncı soru olduğuna göre ağırlıklı seçilir.
* **Tekrar yok:** sorulan her soru `progress` içinde banka başına bir bit dizisine işlenir; bir banka bitmeden aynı soru aynı çifte dönmez. Zorluk ağırlığı yetmezse komşu zorluğa geçilir.
* Yeni soru eklerken **sona ekle** (sıra numarası kayıttaki kimliktir), zamana dayanıklı bilgi kullan, “yaklaşık” gereken yerde yaz.

## Ağ ve senkron
Ekran her an ortak kayıttan ve ortak saatten yeniden kurulur; olay mesajı yoktur.

| Anahtar | Yazan | İçerik |
|---|---|---|
| `adim/<n>` | kurucu | adım: tür (`kat hizli soru bahis final altin`), soru kimliği, başlangıç saati `at` |
| `n` | kurucu | şu anki adım (önce `adim/<n>`, sonra `n` yazılır) |
| `r/<n>` | kurucu | sonuç: kim bildi, puan, yeni toplam ve seri |
| `taht0` | kurucu | maç başındaki tahtlar; değişim `r/<n>.taht` = `{k, w, eski}` |
| `son` | kurucu | maç bitti: saat, kazanan |
| `<rol>.c/<n>` | sahibi | cevap `{i, t}`; `t` kendi telefonunda şıklar açıldıktan sonra geçen süre |
| `<rol>.j/<n>` | sahibi | joker `{j, t}` |
| `<rol>.g` | sahibi | “Geç” dediği son adım |

* Hız kendi telefonunda ölçülür; ağ gecikmesi kimseyi cezalandırmaz.
* Sonuç, iki cevap gelince ya da süre + pay dolunca yazılır.
* `goz` durumu (30 Hz) parmağın üstünde gezdiği şık: yalnız kendi cevabını kilitlemiş partner görür, böylece kopya çekilemez ama beklerken karşı tarafın kararsızlığı canlı izlenir.

### Kopma ve geri dönüş
Kopunca oyun çatının duraklatma ekranına geçer, ortak saat durur, süre yanmaz. Yenilenen telefon ortak kaydı geri alır; `n` ve saatten doğru aşamaya girer, verdiği cevap ve kullandığı joker yerindedir, eski saldırılar yeniden oynatılmaz.

## El ergonomisi
Şıklar ve jokerler ekranın alt yarısında, en küçük hedef 45 px. **Bas, kaydır, bırak:** parmak basılıyken üstündeki şık yanar, bırakınca kilitlenir; seçeneklerin dışında bırakmak vazgeçmektir. Sis silen parmak yanlışlıkla cevap vermez. Sağ üst köşe çatının düğmelerine boş.

## Dosyalar
| Dosya | Görev |
|---|---|
| `index.js` | akış: kurucu adımları, aşamalar, sonuç gösterisi, duyuru ve ipuçları |
| `motor.js` | saf kurallar (DOM yok): süreler, puan, joker, sıradaki adım |
| `kart.js` | soru kartı, bütün biçimler, joker etkileri, alt çubuk |
| `sahne.js`, `kursu.js` | arka plan, 3B yarışmacılar ve kristal, kürsüler, sayaç, enerji hüzmeleri |
| `beyin.js`, `bot.js` | botun kararları; `test.autoplay` aynı aklı kullanır |
| `soru/banka.js`, `kat.js` | soru bankası; konu adları ve renkleri (kurulum ekranı bankayı yüklemesin diye ayrı) |
| `ikon.js`, `sozler.js`, `levels.js` | özgün simgeler, atışma sözleri (20 an), kurulum ve taht paneli |

Sahne Blender’da tek kamerayla çizildi: arka plan ve iki kürsü ayrı katman. 3B yarışmacılar aynı kamera sayılarıyla (`CAMZ, UZAK, DH, VH`) kürsülerin arkasına oturur. Resim yeniden çizilirse `kursu.js` kutuları da yenilenmeli.

## Bot
| | Bilme (kolay/orta/zor soru) | Düşünme |
|---|---|---|
| Kolay | %70 / 46 / 26 | 4–9 sn |
| Orta | %88 / 68 / 45 | 3–7 sn |
| Zor | %97 / 87 / 70 | 1,5–5 sn |

Her maçta sevdiği dört, zayıf olduğu üç konu vardır. Kararsızca şıkların üstünde gezinir, joker yiyince gecikir, seri yakalayan partnere joker atmaya meyillidir, bahsi puan farkına göre koyar.
