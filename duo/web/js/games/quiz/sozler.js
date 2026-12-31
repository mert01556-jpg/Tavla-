// Bilgi Düellosu’nun lafları. `ben`: anın sahibi söyler, `o`: karşısındaki. '!' ile başlayanlar yalnız “İğneli” tonda çıkar.
export const SOZLER = {
  basla: {
    ben: ['Ansiklopedimi yastık yapmıştım', 'Sorular gelsin, ben hazırım {ad}', 'Bugün aklım başımda, dikkat', 'Kalbini bildim, bunu da bilirim', '!Beyin jimnastiğine hoş geldin', '!Tahminle nereye kadar {ad}?'],
    o: ['Ben senin cevaplarını da bilirim', 'Isınma sorusu isteyen var mı?', 'Bilene öpücük, bilmeyene iki', 'Zile parmağım yapıştı bile', '!Kopya çekecek yer kalmadı', '!Bol şans, bilgi zaten bende'] },
  simsek: {
    ben: ['Soru bitmeden cevap hazırdı', 'Işık hızı mı? Benden sorulur', 'Şimşek çaktı, görebildin mi?', 'Parmağım aklımdan hızlı', '!Sen okurken ben kutluyordum', '!Gözlüğünü mü aradın {ad}?'],
    o: ['Dur, daha soruyu okuyordum!', 'Soruyu sen mi yazdın?', 'Bu hız yasal mı?', 'Parmağına ceza keseceğim', '!Acele eden çayı döker', '!Bir de doğruyu bilerek bassan'] },
  onceki: {
    ben: ['Aynı cevap, ama önce ben', 'Bir nefes farkıyla benim', 'Ruh eşiyiz, ben biraz öndeyim', 'Kıl payı! Yine de benim', '!Fotoğraf çekin, bitiş bu'],
    o: ['Aklımı okudun, üstelik önce', 'Bir göz kırpma kadar geç kaldım', 'Aynı şeyi düşündük, ne tatlı', 'O salise bana borcun', '!Parmağım kibarlık etti'] },
  yanlis: {
    ben: ['Doğrusu bu değil miydi? Hay Allah', 'Bilerek yaptım, denge olsun', 'Gözüm sana takıldı {ad}', 'O şık bana göz kırptı', '!Soru yanlış, ben değil', '!Kitabı baştan yazdırırım'],
    o: ['Olsun, tahmin de bir sanattır', 'Gel, kulağına fısıldayayım', 'O cevap çok yaratıcıydı', 'Bunu akşam birlikte çalışırız', '!Coğrafya kaderdir, bu değil', '!Sessizlikte bile puan vardı'] },
  ikisi: {
    ben: ['İkimiz de bilemedik, sarılalım', 'Birlikte öğrendik, romantik', 'Bunu bilen var mı acaba?', 'Soru bizi yendi, el ele verelim', '!Seni yalnız bırakmak istemedim'],
    o: [] },
  seri: {
    ben: ['Üst üste geldi, durduramazsın', 'Seri yakaladım, tut elimi', 'Bugün ansiklopedi benim', 'Isındım, ceketimi tut {ad}', '!Sayıyor musun, ben sayamadım', '!Alev aldım, su getirme'],
    o: ['Biri şu seriyi durdursun!', 'Joker nerede, joker?', 'Nazar değmesin. Değse de olur', 'Bu kadar bilgi yorucu olmalı', '!Seri biter, ben buradayım', '!Balon da şişer, sonra pat'] },
  buz: {
    ben: ['Serinle biraz {ad}', 'Buz gibi bir sürpriz', 'Üşürsen gel, ısıtırım', 'Dondun kaldın, ne hoş', '!Kombiyi açmayı unuttun mu?', '!Penguen selam söyledi'],
    o: ['Brrr! Eldivenimi getir', 'Buzu kırdım, sıra sende', 'Kalbim sıcak, bana işlemez', 'Bunun yazı da var', '!Buzdolabı mısın mübarek?'] },
  karistir: {
    ben: ['Tombala! Şıklar yer değiştirdi', 'Aklın mı karıştı, ben karıştırdım', 'Bul karayı, al parayı', 'Şıklar dansa kalktı {ad}', '!Parmağın havada kaldı mı?'],
    o: ['Şık buradaydı, nereye gitti?', 'Başım döndü, elimi tut', 'Ev taşınır gibi taşındı bunlar', 'Karıştır, ben yine bulurum', '!Karışık işler hep sende zaten'] },
  sis: {
    ben: ['Hava muhalefeti, kusura bakma', 'Sisler Bulvarı’na hoş geldin', 'Farlarını yak {ad}', 'Görünmeyen şık en güzelidir', '!Vapur seferleri iptal'],
    o: ['Göz gözü görmüyor, el ver', 'Siler geçerim, cam bezim var', 'Sis dağılınca görüşürüz', 'Seni sisin içinden de bulurum', '!Meteoroloji bunu yazmamıştı'] },
  cal: {
    ben: ['Yarı yarıya, evlilik gibi', 'Senin puanın, bizim puanımız', 'Ortak hesap açtım {ad}', 'Kalbini çalmıştım, sıra puanda', '!Cüzdanına bak istersen', '!Teşekkürler, çok çalışkansın'],
    o: ['Tutun, puanımı kaçırıyor!', 'Ben bildim, sen harcadın', 'Kapkaç! Hem de evin içinde', 'Sen çal, ben gülümserim', '!Emek hırsızı diye buna derim', '!Alın teri nedir, bilir misin?'] },
  tamisabet: {
    ben: ['Metreyi gözümde taşırım', 'On ikiden vurdum!', 'Göz kararı dediğin böyle olur', '!Cetvelini kıskandın mı?'],
    o: ['Ölçüp de mi geldin?', 'Bu tahmin değil, fal', 'Kahve falıma da bakar mısın?', '!Bozuk saat meselesi işte'] },
  konu: {
    ben: ['Benim sahama hoş geldin', 'Konuyu seçtim, keyfini çıkar', 'Bu konuda kitap yazdım sayılır', '!Ders notlarımı ister misin?'],
    o: ['Senin sahanda da yenerim', 'Konuya da konuğa da hazırım', 'Bunu sen istedin {ad}', '!Ev sahibi avantajı yetmez'] },
  boz: {
    ben: ['Serinin fişini ben çektim', 'Balon güzeldi, iğne bendeydi', 'Dur bakalım, nereye böyle?', 'O alevi ben üfledim {ad}', '!Seri mi? Hangi seri?', '!Güzel rüyaydı, uyandırdım'],
    o: ['Tam da ısınmıştım!', 'Serimin katili bulundu', 'Nazar değdi işte, biliyordum', 'Bozan yapar, gel barışalım', '!Kıskançlığın bu kadarı {ad}', '!Yenisini yaparım, malzeme bende'] },
  taht: {
    ben: ['Bu taht tek kişilik, kusura bakma', 'Tacım düz mü {ad}?', 'Kraliyet selamımı yolluyorum', 'Koltuğu ısıttım, sakın kalkma', '!El öpme saatleri: her an', '!Tahtın bu yanı bana ayrıldı'],
    o: ['Koltuğa alışma, sıradaki benim', 'Yanına bir sandalye çekeyim', 'Taç yakıştı, hakkını vereyim', 'Kraliyet kahvesi nasıl olsun?', '!O taç emanet, bil', '!Tahtlar da sallanır {ad}'] },
  devirdi: {
    ben: ['Saltanat bitti, cumhuriyet geldi', 'Tahtını aldım, gönlün kalsın', 'Kalkar mısın? Orası benim', 'Taç el değiştirdi {ad}', '!Eşyalarını kapıya koydurdum', '!Devrim dediğin böyle olur'],
    o: ['İsyan var! Hem de evin içinde', 'Tacımı çaldın, kalbimi geri ver', 'Sürgüne de beraber gideriz', 'Bir raunt sonra geri alırım', '!Tahtı al, faturaları da öde', '!Tarih bunu yazacak {ad}'] },
  gecti: {
    ben: ['Merhaba, ben geçiyordum da', 'Öne geçtim, arkadan el salla', 'Yol ver {ad}, acelem var', '!Dikiz aynasında güzelsin'],
    o: ['Az önce geçen sen miydin?', 'Manzarayı izle, geliyorum', 'Seni öne ben buyur ettim', '!Bu şerit uzun, acele etme'] },
  sonraunt: {
    ben: ['Puanlar iki kat, heyecan üç kat', 'Asıl gösteri şimdi başlıyor', 'Son raundun ustası geldi', '!Farkı kapatmak ister misin?'],
    o: ['Beklediğim raunt buydu', 'Kemerini bağla {ad}', 'Bir raunt çok şeyi değiştirir', '!Rahatlamak için çok erken'] },
  hepsi: {
    ben: ['Ya hep ya hiç, hayat bu', 'Hepsini koydum, elimi tut', 'Cesaretim cüzdanımdan büyük', 'Kalbimi de koyayım mı?', '!Sen kuruşları say {ad}'],
    o: ['Hepsini mi? Deli misin, tatlı mı?', 'Bu cesarete hayran kaldım', 'Kalbim ağzıma geldi', '!Yarın kahveleri ben mi alacağım?'] },
  pas: {
    ben: ['Sağlamcıyım, evi ben geçindiririm', 'Bir kuruş bile riske atmam', 'Temkinli sevgili iyi sevgilidir', '!Kumar kötü şey {ad}'],
    o: ['Hani risk? Hani macera?', 'Bu temkin hoşuma gitti', 'Çeyizini mi biriktiriyorsun?', '!Korktun mu yoksa {ad}?'] },
  kazandi: {
    ben: ['Kupa bende, sen de bende', 'Bilgi güçtür, öpücük ödüldür', 'Sormak ayıp değil {ad}, sor', 'En doğru cevabım sensin', '!Diplomanı imzalayayım mı?', '!Kütüphane kartımı vereyim mi?'],
    o: ['Tebrikler profesör', 'Zeki sevgilim benim', 'Rövanş! Bu sefer kitap okudum', 'Kazandın ama soruyu ben sevdim', '!Şıklar senden yanaydı', '!Bir dahakine interneti keserim'] },
};
export const TEPKI = ['Bunu biliyordum!', 'Emin misin?', 'Kopya yok!', 'Şık buldum', 'Bilgi küpüsün', 'Zili çalsana!', 'Son karar mı?', 'Alkış isterim'];
