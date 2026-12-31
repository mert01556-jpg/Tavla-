// Masa hokeyi atışması. ben: anın sahibi söyler, o: karşı taraf. '!' iğneli sözler.
export const SOZLER = {
  gol: { ben: ['Kaleyi havalandırayım dedim', 'File sesi ne güzel, değil mi?', 'Selam söyle ağlara', 'Bir tane de sana ısmarladım', 'Elim değil, kalbim vurdu', '!Kalen açık kalmış, üşütürsün', '!Kaleci mi tuttun, seyirci mi?'], o: ['Kaleyi süslüyordum, kaçtı', 'Bunu misafir golü sayalım', 'Tamam, uyandım şimdi', 'Güzel vuruştu, kabul', 'Faiziyle geri alacağım', '!Bir gol attın, şarkı besteleme', '!Tadını çıkar, sonuncusuydu'] },
  hizliGol: { ben: ['Göz kırptın, kaçırdın', 'Servis hızlı, sevgi sonsuz', 'Daha yeni başlamıştık, pardon', '!Kronometre bile yetişemedi', '!Nefes aldın, gol oldu'], o: ['Dur, daha ısınmadım!', 'Sevgilim, bir nefes alsaydık', 'Hazır değildim, sayılmaz', '!Acelen ne, tren mi kaçıyor?'] },
  kendi: { ben: ['Hediye paketi de yapayım mı?', 'Sevgiden gözüm döndü', 'Bu, jest kategorisine girer', 'Kaleyi test ettim, çalışıyor', '!Seni sevindirmek de bana düştü'], o: ['Çok naziksin, teşekkürler', 'Hediyeni aldım, öpüyorum', 'Benim takıma hoş geldin', '!En iyi oyuncum sensin', '!Beni yormadın, sağ ol'] },
  kurtaris: { ben: ['Duvar ördüm, kapı yok', 'Geçemezsin güzelim', 'Bu elden disk kaçmaz', 'Kalbimi alırsın, kalemi asla', '!Mektup atsan daha hızlı gelirdi'], o: ['Refleks mi, şans mı?', 'O nasıl tutuştu öyle!', 'Bir dahakine selam gönderirim', '!Panikle savurdun, gördüm'] },
  direk: { ben: ['Direk aramıza girdi', 'Milim hesabı tutmadı', 'Direğin de gönlü olsun', 'Uyarı atışıydı o', '!Kalen küçük, suç bende değil'], o: ['Direğim sadık çıktı', 'Direğe bir çay ısmarlarım', 'Metal ses sana yakıştı', '!Hedef kaleydi, hatırlatayım'] },
  fuze: { ben: ['Radara yakalandım galiba', 'Buz eridi, kusura bakma', 'Rüzgârını hissettin mi?', '!Diski arama, duvardan geçti'], o: ['Ceza yazarım, hız sınırı var', 'Saçım dağıldı!', 'Kim kızdırdı seni?', '!Güç var, isabet nerede?'] },
  bant: { ben: ['Bilardo dersi de veriyorum', 'Geometri sevdiğim ders', 'Dolaştırdım, yine buldu', '!Açı hesabı, kâğıt vereyim mi?'], o: ['Bunu bilerek yapmadın', 'Duvarla iş birliği yasak', 'Hesap makinesi mi yuttun?', '!Şansına matematik deme'] },
  guc: { ben: ['Bu benim, sen beğen dur', 'Hediyemi buzdan aldım', 'Elimde bir sürpriz var', '!Sen seyret, ben kullanırım'], o: ['Onu ben görmüştüm önce!', 'Paylaşmak güzeldir, biliyorsun', 'Oyuncağınla iyi eğlen', '!Desteksiz oynayamıyor musun?'] },
  cift: { ben: ['İki disk, bir sen. Kolay gelsin', 'Hangisine bakacaksın?', 'Birini tut, ötekini öp', '!Gözlerin çapraz bakacak'], o: ['Hile bu, güzel hile', 'İkisi de sana dönecek', 'Çift gördüm, aşktan sandım', '!İki kat atsan da geçmez'] },
  buz: { ben: ['Buzları erittim, sıcak geldim', 'Duvarın çok ince çıktı', 'Aramızda duvar istemem', '!Kapıyı çalmadan girdim'], o: ['O duvara emek vermiştim!', 'Yenisini örerim, sabırlı ol', 'Buzdan kalpsiz bir vuruş', '!Kapı vardı, zile bassaydın'] },
  seri: { ben: ['Üst üste geldi, durduramıyorum', 'Seri başladı, kemerini bağla', 'Bugün elim sıcak', '!Kalene kapı takalım mı?'], o: ['Mola! Su içeceğim', 'Bir el tutsan da yavaşlasan', 'Seri bozmak benim işim', '!Bu kadar gol nazar getirir'] },
  esit: { ben: ['Arkandaydım, yanına geldim', 'Fark kapandı, kalpler açık', 'Yan yana daha güzeliz', '!Rahatını bozduysam pardon'], o: ['Heyecan olsun diye bekledim', 'Güzel yakaladın, hakkını veririm', 'Şimdi asıl maç başlıyor', '!Eşitledin diye anıt dikme'] },
  macTopu: { ben: ['Bir gol kaldı, elim titriyor', 'Son golü sana adıyorum', 'Kutlama şarkısını seçtin mi?', '!Teslim ol, sarılarak bitirelim'], o: ['Buradan dönmek benim sanatım', 'Son gol en zorudur, bilirsin', 'Kapı duvar, geçiş yok', '!Kupa siparişini iptal et'] },
  altin: { ben: ['Bir gol, bütün hikâye bu', 'Nefesini tut, bitiriyorum', 'Kaybeden kahvaltıyı hazırlar', '!Dizlerin mi titriyor?'], o: ['Kalp atışını buradan duyuyorum', 'Kahvaltımı şimdiden söyledim', 'Bu golü yıllarca anlatırım', '!Heyecandan diski görme'] },
  oyalanma: { ben: ['Diskle dertleşiyorduk', 'Kusursuz an için bekledim', 'Seni özletiyorum', '!Seyret, belki öğrenirsin'], o: ['Diski evlat mı edindin?', 'Ver artık, yaşlandık', 'O disk ikimizin, haberin olsun', '!Korkma, ısırmaz, vur'] },
  altinKalp: { ben: ['Altın kalp, çifte sevinç', 'Birlikte ısıttık, ben attım', 'İki sayı, tek kalp: seninki', 'O kadar vuruştuk, değdi', '!Kampanya: bir gole iki sayı'], o: ['O kalbi beraber ısıtmıştık!', 'İki sayı mı? Kalbim kırıldı', 'Altını aldın, beni bıraktın', 'Bu ralliyi unutmam', '!Kuyumcu musun, golcü mü?'] },
  geri: { ben: ['Bitti demeden bitmez', 'Filmin sonunu değiştirdim', 'Farkı sevgiyle kapattım', '!Kupayı erken parlatmışsın'], o: ['Fark az önce buradaydı!', 'Öndeydim, şahidim de var', 'Geri dönüş sana yakıştı', '!Acıdım da bıraktım, alışma'] },
  tur: { ben: ['Bir tur cepte', 'İlk perde benim', 'Isınma bitti sayılır', '!Bavulunu topla istersen'], o: ['Maraton bu, koşu değil', 'Bir tur borç, geri isterim', 'Sahneyi sana bıraktım, azıcık', '!Erken öten horozu bilirsin'] },
};
export const SOZ_RAY = ['Hadi be!', 'Duvar gibiyim', 'Direğe say', 'O gol müydü şimdi?', 'Elim kaydı, valla', 'Yavaş, buz çatlayacak', '!Kaleni ben mi tutsam?', '!Isınman bitti mi {ad}?'];
/** Spiker: kısa saha içi cümleler. {k}: vuran, {o}: karşısı */
export const SPIKER = {
  servis: ['{k} servis atıyor', 'Disk {k.in} önünde', 'Söz {k.in} raketinde'],
  kurtaris: ['{o} kapıyı kapattı!', 'Son anda çıkardı {o}!', 'Refleks şaheseri: {o}!'],
  direk: ['Direkten döndü!', 'Direk izin vermedi!', 'Milimlerle dışarıda!'],
  fuze: ['Füze gibi geldi!', 'Bu nasıl vuruş, {k}!', 'Buz çatladı!'],
  ralli: ['Nefis bir ralli!', 'Kimse pes etmiyor!', 'Salon ayakta!'],
  oyalanma: ['{k}, oyalanma! Vur artık', 'Seyirci sabırsızlanıyor!'],
  altin: ['Altın kalp! Bu gol 2 sayı', 'Disk ısındı: sıradaki gol 2 sayı'],
  cift: ['Disk ikiye bölündü!', 'İki disk birden, gözünü aç!'],
};
