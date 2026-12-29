// Çiz Bakalım’ın lafları. `ben`: anın sahibi söyler, `o`: karşısındaki. '!' ile başlayanlar yalnız “İğneli” tonda çıkar.
export const SOZLER = {
  basla: {
    ben: ['Çöp adamın babası benim', 'Parmağım bugün çok sanatçı {ad}', 'Louvre’u ara, yer ayırtsınlar', 'Kalemi yonttum, geliyorum', '!Çizimimi beğenmek serbest', '!Sanattan anlar mıydın sen?'],
    o: ['Gözlüğümü taktım, bekliyorum', 'Ne çizsen kalp görüyorum zaten', 'Resim dersinden kaçtın mı hiç?', 'Boya kalemin kırılmasın da', '!Çöp adamlara merhamet et', '!Tercüman da getirdin mi?'] },
  kolay: {
    ben: ['Isınma turu, elim açılsın', 'Kolayı seçtim, sana kıyamadım', 'Bunu bilmezsen küserim', 'Bebek işi, al bakalım {ad}', '!Sana göre bir şey buldum'],
    o: ['Kolayı seçtin, gördüm onu', 'Güvenli liman, akıllıca', 'Cesaret yarın gelir belki', '!Zoru görünce elin mi titredi?', '!Bunu kedim de çizer'] },
  zor: {
    ben: ['Kemerini bağla, zor geliyor', 'Bunu bilirsen seninle evlenirim', 'Hayatta bilemezsin {ad}', 'Büyük oynadım, izle', '!Beynini ısıt, lazım olacak'],
    o: ['Kahraman olmaya geldin demek', 'Bunu çizersen heykelini dikerim', 'Bakalım parmağın yetecek mi', '!Cesur, ama akıllı mı?', '!Bu iş çöp adamla olmaz'] },
  simsek: {
    ben: ['İki çizgi yetti bana', 'Daha kalem ısınmadan bildim', 'Senin aklını okuyorum {ad}', 'Gözlerinden anladım', '!Yavaş çiz de keyfini çıkaralım', '!Çok kolaydın, afedersin'],
    o: ['Yok artık, daha başlamıştım!', 'Aklımda kamera mı var?', 'Bari bitirseydim resmi', 'Kalp kalbe karşı derler', '!Kelimeyi önceden mi gördün?', '!Bir dahakine soyut çizeceğim'] },
  bildi: {
    ben: ['Sanatından ben anlarım', 'O çizgiyi nerede olsa tanırım', 'Bildim! Alkış alayım', 'Senin dilinden ben anlarım {ad}', '!Zor oldu ama çözdüm seni', '!Çizim değil bilmece çözdüm'],
    o: ['Ben çizdim, o yüzden bildin', 'Beni bir tek sen anlıyorsun', 'Ressamına da bir alkış', 'Bildin ya, gel öpeyim', '!Bu kadar iyi çizince bilinir', '!Sonunda! Saç ağarttım burada'] },
  kil: {
    ben: ['Dilimin ucunda, dur!', 'Buradan çıkmam, buldum sayılır', 'Kokusunu aldım, geliyor', 'Bir harf ver, bir öpücük al', '!Çizim net olsa bilmiştim'],
    o: ['Azıcık daha, hadi canım!', 'Tam üstündesin, zıpla', 'Heyecandan kalemi yiyeceğim', 'Bir adım sağa bak', '!Bilmemek için çabalıyorsun', '!O harfi de ben mi yazayım?'] },
  soguk: {
    ben: ['Bana öyle göründü, ne yapayım', 'Sen onu bir de bana sor', 'Hayal gücüm geniş {ad}', 'Yan çevirince tam o işte', '!Suç bakanda değil çizende'],
    o: ['Neresi ona benziyor, göster', 'Gözlerini öpeyim ama yanlış', 'Bunu çerçeveletip asacağım', 'Bir daha bak, sevgiyle bak', '!Göz doktoruna selam söyle', '!Resmim de ben de kırıldık'] },
  soru: {
    ben: ['Şurası ne, itiraf et', 'Bu kısım resme dâhil mi?', 'Orayı sevdim ama anlamadım', 'Parmağımla gösterdim, bak', '!Bu leke mi, sanat mı?', '!Kâğıdın kendi izi mi o?'],
    o: ['Orası ruh hâlim, dokunma', 'En can alıcı yeri sordun', 'Soru sorma, hisset', 'Birazdan anlam kazanacak', '!Parmağını çek, manzara kapandı', '!Ben de bilmiyorum, sen söyle'] },
  rekor: {
    ben: ['Rekor kırdım, çerçevesi nerede?', 'Işık hızından bir tık yavaşım', 'Kronometre bile şaşırdı', 'Telepati bu {ad}, başka değil', '!Çizmesen de bilirdim galiba'],
    o: ['Rekorun yarısı ressamındır', 'Bir bakışımdan anlıyorsun ya', 'Hız cezası keserim sana', 'Bunu kimse geçemez. Ben hariç', '!Acele etme, ömür kısa zaten'] },
  bilemedi: {
    ben: ['Çağımın ilerisindeyim, normal', 'Beni öldükten sonra anlarlar', 'Çok açıktı, gerçekten çok açık', 'Van Gogh’u da anlamadılar', '!Resim güzeldi, bakan bakmamış', '!Bunu çocuklar bilir {ad}'],
    o: ['O ne öyle, patates mi?', 'Kalbinle çizmişsin, elinle değil', 'Bir ipucu versen ölür müydün?', 'Yine de buzdolabına asarız', '!Ressamlık senden uzak dursun', '!Buna tablo değil, vaka denir'] },
  sabotaj: {
    ben: ['Ufak bir sanat desteği yolladım', 'Hayat zor {ad}, alış', 'Sürpriz! Sevgiyle hazırladım', 'Büyük sanatçı engel tanımaz', '!Şimdi görelim o yeteneği', '!Bahanen hazır, teşekkür et'],
    o: ['Bunun intikamı renkli olacak', 'Ben bunu ters elle de yaparım', 'Kalleş! Ama tatlı bir kalleş', 'Not aldım, faiziyle dönecek', '!Yenemeyince tuzak, anladım', '!Korktun, itiraf et'] },
  ragmen: {
    ben: ['Engel mi? Fark etmedim bile', 'Tuzağın bana puan oldu', 'Zorluk sanatı besler {ad}', 'Gözüm kapalı da çizerim seni', '!Tuzağın bana yaradı, sağ ol'],
    o: ['Kendi tuzağıma düştüm mü ben?', 'Bu hesapta yoktu', 'Tamam, saygı duydum', 'Bir dahaki daha acımasız', '!Şanslı fırça darbeleri bunlar'] },
  saheser: {
    ben: ['Müzeye kaldırıyorum bunu', 'Bu tablo salona yakışır', 'Ellerine sağlık ressamım', 'Kıskandım, çok güzel olmuş', '!Bugün cömert günümdeyim'],
    o: ['Zevkin var, hep söylerim', 'İmzamı da ister misin?', 'Seni çizdim sayılır {ad}', 'Bu damgayı çerçeveletirim', '!Geç de olsa fark ettin'] },
  bune: {
    ben: ['Çok anlamlı. Anlamı neydi?', 'Bunu ters mi tutuyorum?', 'Evde bunu kimseye gösterme', 'Seviyorum ama seni, resmi değil', '!Kalemi senden saklayacağım', '!Kâğıda yazık, ağaca yazık'],
    o: ['Soyut o, sen anlamazsın', 'Eleştirmen dediğin kalpsiz olur', 'Damgan da çizimim kadar yamuk', 'Bunu akşam konuşuruz {ad}', '!Senin çöp adamın topallıyor', '!Sıra sende, görelim ustayı'] },
  yazi: {
    ben: ['Yazı değil o, süsleme', 'Elim kaydı, harf oldu', 'Hat sanatı da sanattır', '!Çok dikkatlisin, sıkıldım'],
    o: ['Hakem! Harf yazıyor bu!', 'Resim dersi bu, Türkçe değil', 'Yakaladım seni, dur orada', '!Kopya da çektin, tam oldu', '!Çizemeyince yazarsın tabii'] },
  pes: {
    ben: ['Pes! Aklım da gözüm de döndü', 'Beyaz bayrak, bir de öpücük', 'Bunu Picasso bile çözemez', '!Çizene mi şifreciye mi pes?'],
    o: ['Hemen mi? Daha gölge atacaktım', 'Pes edeni gıdıklarlar', 'Gel, kulağına söyleyeyim', '!Kolay kelimeydi, üzüldüm'] },
  altin: {
    ben: ['Çift puan benim göbek adım', 'Son fırça darbesi, dikkat', 'Şimdi asıl eserimi çiziyorum', 'Her şey bu tura kaldı {ad}', '!Farkı şimdi görürsün'],
    o: ['Çift puan, çift heyecan', 'Elin titremesin sakın', 'Son sözü kalem söyler', '!Ben seni son turda severim', '!Umudunu fazla açma'] },
  silgi: {
    ben: ['Bunu hiç görmedin, anlaştık mı?', 'Silmek de sanatın parçası', 'Sil baştan, aşk gibi', '!Fazla iyiydi, zorlaştırdım'],
    o: ['Dur, tam çözüyordum!', 'Güzelim resme yazık oldu', 'Kâğıt senden davacı', '!İlk hâli de zaten kötüydü'] },
  komik: {
    ben: ['Güldürdüysem ne mutlu bana', 'Ödülümü anneme armağan ediyorum', 'Komik değil, derin o', 'Altın palet, altın kalp', '!Taklidimi yapma, tescilli'],
    o: ['Karnım ağrıdı gülmekten', 'Bunu duvara asıyoruz, kesin', 'Bir tane de bana çizsene', 'Seninle gülmek en güzeli', '!Komik diye değil, acı diye verdim'] },
  one: {
    ben: ['Öne geçtim, manzara renkli', 'Fırçam da puanım da kabarık', 'Paletin tozunu al {ad}', '!Skoru da ben çizeyim mi?'],
    o: ['Kısa süreli sergi o', 'Renklerin solar birazdan', 'Bırak, boyası kurusun önce', '!Astarı yüzünden pahalı olur'] },
};
export const TEPKI = ['O ne öyle?', 'Isındın, ısındın!', 'Ellerine sağlık ressamım', 'Patates mi o?', 'Gülmekten bilemiyorum', 'Bana güven, benziyor', '!Kalemi yavaşça yere bırak', '!Çöp adam bile ağladı'];

/** Bot çizerken “burası ne?” sorusuna verdiği cevaplar */
export const BOT_CEVAP = ['Orası işin sırrı', 'Onu geç, yanına bak', 'En iyi yerini buldun', 'Orada elim kaydı', 'Sabret, daha bitmedi', 'Ben de merak ediyorum', 'Orası süs, süs'];
