# Işık Kuşları (birds)

İki kuş, tek ışık bağı. İki telefon aynı mağarada aynı anda uçar. Basılı tut: yüksel. Bırak: süzül. Sol alttaki düğme, çift dokunuş, sağa kaydırma ya da ikinci parmak: atıl. Düğme o anda ne yapacağını yazar (Atıl, Sapan!, Çek!, Birlikte!, Sallan, İt!) ve bekleme halkasını gösterir; geçilmiş yolun üstünde durur, önü kapatmaz. İlk iki kayıptan sonra öğretici yazılar yeniden görünür.

## Kurallar
* **Bağ** 118 birimden sonra gerilir ve çeker. 205 birimden uzakken atılan kuş **sapan** gibi fırlar (kalın duvarı tek vuruşta kırar).
* **Kesme:** altın kristal ve bekçi yakutu, kuşlar karşı taraflarındayken gergin bağla kesilir. Yarasa, renk kapısının ortası ve altın ışık da bağla alınır.
* **Kaya:** kuşlar kayanın iki yanındaysa bağ takılır (en çok 0,75 sn), sonra kayar.
* **Düşme:** çarpan kuş bağda sallanır. Öbürü 3,4 sn içinde yanına uçar ya da çift dokunup çeker. İkisi birden düşerse ya da süre dolarsa bir can gider, son fenerden devam edilir.
* **Kavuşma:** halka dolunca ikisi 0,6 sn içinde atılırsa 7,5 sn **Altın Uçuş**: çarpma yok, her şey kırılır, ışık çekilir, çarpan ikiye katlanır.
* **Kıl payı:** engelin 15 birim yakınından çarpmadan geçen +15 × çarpan ve biraz kavuşma ışığı alır (0,4 sn'de en çok bir).
* **Buz:** adı geçen kuş uçamaz, öbürü taşır.

## Yapı (`params.mode`)
| | |
|---|---|
| Yolculuk (`level` 1–40) | 5 bölge × 8. 8/16/24/32/40 bekçi. 4 can. Yıldız: bitir, %75 ışık, hiç can verme |
| Sonsuz (`mode:'sonsuz', hafta`) | Haftalık tohum + haftalık huy (`TWISTS`). 3 can. Skor = varılan en uzak metre (son canda daha geride düşmek azaltmaz); 400 / 1000 / 2000 m. Rekor `g/birds/hafta/<no>` (botla yazılmaz) |
| Kapışma (`mode:'vs', tur, bag, bot`) | 45 sn'lik turlar. Işık ilk dokunanın. Tekme ±2, kement ±3, düşüş −4'e kadar. `finish({vs:true, …})` |

## Dosyalar
`world.js` engel ve fizik (saf hesap) · `chunks.js` 24 yapı taşı · `maps.js` bölümler, sonsuz, kapışma · `core.js` simülasyon, ağ, hakem · `auto.js` otomatik oyuncu (bot + sınav) · `scene.js`, `gl.js` çizim · `hud.js`, `ses.js`, `sozler.js` · `menu.js` üç sekmeli menü · `dev/` başsız sınav.

## Eşitleme
* Kamera ve bütün engeller yalnız ortak saatin işlevidir: `lt = T(fener) + (ctx.time() − t0)`. Çıkış `shared.run {n, cp, hp, t0}`; kurucu yazar.
* Herkes kendi kuşunu hesaplar ve yalnız kendi çarpmasına karar verir. Partner `state 'b'` ile gelir, geldiği andan şimdiye (en çok 0,4 sn) aynı fizikle ilerletilir, görsel fark sönerek kapanır.
* Işık, kesme, kırma, yakalama `send 'e'` olaylarıdır; kümelere yazıldığı için tekrar ve sıra önemsizdir, iki telefondan birinin görmesi yeter. Kapışmada dokunma zamanı da gider, erken olan kazanır.
* Açılan telefon `e {k:'?'}` yollar, öbürü `{k:'S'}` ile bütün kümeleri (ışık, kesik, kırık, puan) verir; iki taraf tam eşitlenir.
* Yeniden açılış: `run`, `sv` (4 sn'de bir toplananlar), `h` (skor, 0,5 sn), `rs` (tur sonuçları), `end`.

## Zorluk sınavı
`node js/games/birds/dev/sinav.mjs 1 40 0.5 6 0.15` iki çekirdeği gecikmeli hatla oynatır; geçme oranını, can kaybını ve en çok düşülen taşları yazar. Yeni bölümde bunu çalıştırın. Taşlar arasında adalet kuralı: önceki taştan çıkan kuşa, dönen ışın, şerit ve düşen sarkıt için en az yarım saniyelik pay bırakın (chunks.js içinde taşın başındaki `B.x +=`).

## Görseller ve ses
`atlas.webp` (Blender çizimleri: kuş 16 kare, yarasa, kraliçe, mantar, kaya, yılan, duvar; kırmızı/yeşil/mavi kanal = sol/sağ/orta ışık, renk oyunda verilir), `far/mid/ceil/floor.webp`, menü için `m0–m4.webp` (oyunun kendi sahnesi). `ucus.ogg`, `kovala.ogg`: Kevin MacLeod, CC BY 4.0 (`CREDITS.json`).
