// Penaltı atışması. ben: anın sahibi söyler, o: karşı taraf. '!' iğneli sözler. Spiker cümlelerinde {k}: şutör, {o}: kaleci.
export const SOZLER = {
  gol: { ben: ['Fileler sana selam söyledi', 'Kalbine de böyle girmiştim', 'Bir top, bir köşe, bir de sen', 'Alkışı buradan duyuyorum', 'O gol sana armağan', '!Kaleci mi, süs mü o?', '!Uçtun da nereye uçtun?'], o: ['Ağı test ettirdim, sağlammış', 'Bilerek yer açtım sana', 'Tamam, bu şut güzeldi', 'Bir gol, bir öpücük eder', '!Şanslı günün, tadını çıkar', '!Sevinme, sıra bana geliyor'] },
  doksan: { ben: ['Örümcek ağını da temizledim', 'Doksana posta bıraktım', 'Oraya kuş bile konamaz', 'Cetvelle çizsem olmazdı', '!Merdiven getireyim mi sana?', '!Fotoğrafını çek, çalışırsın'], o: ['Oraya boyum yetmez ki', 'Buna kaleci değil, uçak lazım', 'Doksana kira mı ödüyorsun?', 'Bunu alkışlarım, hak ettin', '!Bir daha at da görelim', '!Gözünü kapatıp vurdun, gördüm'] },
  panenka: { ben: ['Tüy gibi bıraktım, uyanma', 'Kahvemi içerek attım', 'Sen uçarken ben gülümsedim', 'Aceleye gerek yoktu', '!Orada boş yer mi arıyordun?', '!Sen köşeye, top ortaya'], o: ['Bunu bana nasıl yaparsın!', 'Kalbim o topla süzüldü', 'Yerden izledim, çok güzeldi', 'Bunu torunlara anlatırsın artık', '!Bir dahakine ayakta beklerim', '!Hava atmanın bedeli olur'] },
  fuze: { ben: ['Radara yakalandım galiba', 'Topu bulursan haber ver', 'Rüzgârını hissettin mi?', '!Eldivenin hâlâ tütüyor', '!Göz kırptın, bitti'], o: ['Top muydu o, kuyruklu yıldız mı?', 'Elimi iyi ki koymamışım', 'Hız cezası kesiyorum sana', '!Güç var, nezaket yok', '!Ağı sen dikeceksin'] },
  muz: { ben: ['Top bile yolunu şaşırdı', 'Düz gitmek bana göre değil', 'Fizik hocama selam olsun', '!Sen sola, top sefere', '!Boynun tutuldu mu {ad}?'], o: ['Bu top nereden döndü öyle?', 'Pergelle mi vurdun?', 'Yolda fikir değiştiren top', '!Manavdan mı aldın o vuruşu?', '!Bir kere yutarım, iki değil'] },
  kurtaris: { ben: ['Bu kapı sana bile kapalı', 'Kalbimi alırsın, kalemi asla', 'Elim hep sana uzanıyor zaten', 'Uçtum, tuttum, özledim', '!Mektupla atsan hızlı gelirdi', '!Isınıyordum, asıl şut ne zaman?'], o: ['O nasıl uzandı öyle?', 'Kolunu ne ara uzattın?', 'Seni sevindirmek istedim', 'Refleksine âşık oldum', '!Panikle uçtun, top çarptı', '!Bir dahakine selam vermem'] },
  yakala: { ben: ['Topu kucakladım, sıra sende', 'Paketi teslim aldım', 'Bu top artık benim yastığım', '!Pas mı verdin bana?', '!Buyur, tekrar dene istersen'], o: ['Sıkı sarıldın topa, kıskandım', 'Kucağında yer var mıydı?', 'Al, sana hediyem olsun', '!Eline doğru attım, sağ ol de', '!Bir kere tuttun, abartma'] },
  direk: { ben: ['Direk aramıza girdi', 'Milim hesabı tutmadı', 'Direğin de gönlü olsun', 'Uyarı atışıydı o', '!Kale küçük, suç bende değil'], o: ['Direğime akşam çay ısmarlarım', 'En sadık defansım o benim', 'O ses kalbimi durdurdu', '!Çaldın ama kimse açmadı', '!Hedef kaleydi, hatırlatayım'] },
  disari: { ben: ['Tribüne hatıra gönderdim', 'Kuşlar rahatsız olmuştur', 'Gözüm sana takıldı, ondan', 'Top fazla heyecanlandı', '!Kaleyi yanlış yere koymuşlar'], o: ['Topu komşudan isteyelim mi?', 'Aya da selam söyleseydin', 'Kıpırdamadım bile, sağ ol', 'Olur öyle, gel sarılayım', '!Kale burada, el sallıyorum', '!Uçuş izni aldın mı buna?'] },
  baraj: { ben: ['Mankenlerin bakışı beni yıktı', 'Barajla tanışmak istedim', 'Duvarı ölçüyordum, sağlammış', '!Onları sen mi ayarttın?'], o: ['Ekip arkadaşlarım harika', 'Barajıma dokunma, alınırlar', 'Kıpırdamadan kurtardım', '!Plastik adamı geçemedin', '!Üstünden de yol vardı hani'] },
  ters: { ben: ['Sen oraya, top buraya', 'Gözümle kandırdım seni', 'Yanlış durakta indin {ad}', 'Seni iyi tanıyorum, değil mi?', '!Orada ne vardı, merak ettim', '!Köşede çiçek mi topladın?'], o: ['Bakışına kandım yine', 'O gözlere kim kanmaz ki', 'Haritayı ters tutmuşum', 'Manzara o köşede güzeldi', '!Sahte bakış ha, not ettim'] },
  calim: { ben: ['Bir durdum, dünya durdu', 'Kalbin hopladı mı?', 'Tango yapıyoruz sandım', '!Uçuş iptal, yere in', '!Fren sesi bile yetti sana'], o: ['O duraklama neydi öyle?', 'Az daha düşüyordum', 'Dans mı ediyoruz, maç mı?', '!Tiyatro bitti mi, vur hadi', '!Durma öyle, üşürsün'] },
  seri: { ben: ['Üst üste geldi, elim ısındı', 'Durdur beni, durdurabilirsen', 'Bugün ayağım şiir yazıyor', '!Kaleye turnike mi koysak?'], o: ['Mola! Bir bardak su alayım', 'Seri bozmak benim işim', 'Bacağına bir şey mi sürdün?', '!Bu kadarı nazar getirir'] },
  duvar: { ben: ['Bu kale kiralık değil', 'Bugün eldivenim mıknatıs', 'Seni ezbere biliyorum artık', '!Kapıya zil taktım, çalarsın'], o: ['Kaleye tuğla mı ördün?', 'Eldivenlerini kontrol edeceğim', 'Bir çatlak bulurum elbet', '!Duvarın da yıkıldığı olur'] },
  esit: { ben: ['Yakaladım seni!', 'Yan yana daha güzeliz', 'Eşitlik bize yakışıyor', '!Ensendeyim, hissettin mi?'], o: ['Heyecan olsun diye bekledim', 'Hoş geldin yanıma', 'Şimdi asıl maç başlıyor', '!Eşitledin diye heykel dikme'] },
  macTopu: { ben: ['Bir vuruş, bütün gece benim', 'Nefesini tut {ad}', 'Kutlama şarkısını seçtin mi?', 'Dizlerim titriyor, itiraf', '!Teslim ol, sarılarak bitsin'], o: ['Bu topu geçirirsem küserim', 'Buradan dönmek benim sanatım', 'Bana bak, topa değil', '!Ayağın titriyor, görüyorum', '!Kupa siparişini iptal et'] },
  altin: { ben: ['Altın gol, altın kalp', 'Kaybeden kahvaltıyı hazırlar', 'Bu geceyi hep anlatacağız', '!Terledin mi {ad}, mendil var'], o: ['Kalp atışını buradan duyuyorum', 'Kahvaltımı şimdiden söyledim', 'Son sözü ben söylerim', '!Altın sana yakışmaz, bana gelir'] },
  hedef: { ben: ['On ikiden, tam kalbinden', 'Halkayı parmağına takayım mı?', 'Nişan alırım, laf almam', '!Gözüm kapalıydı, bir de açsam'], o: ['O halkayı geri isterim', 'Yüzük mü attın, top mu?', 'Lunaparkta seninle gezerim', '!Hedef büyüktü, şımarma'] },
};
export const SOZ_RAY = ['Hadi, vur artık!', 'Sağa atacaksın, biliyorum', 'Gözlerime bak', 'Kalem dolu, geçemezsin', 'Topu öp de vur', 'Ayağın mı titriyor {ad}?', '!Tribüne atma da', '!Uçmayı ben mi öğreteyim?'];

export const SPIKER = {
  giris: ['{k} topun başında, {o} kalede', '{k} topu öptü, noktaya koydu', 'Göz göze geldiler: {k} ve {o}', '{o} çizgide zıplıyor', 'Stat sustu, söz {kin} ayağında'],
  mac: ['Gol olursa {k} kazanıyor!', '{k} bitirebilir, stat nefesini tuttu'],
  son: ['{k} atmak zorunda!', 'Kaçarsa bitti! {k} topun başında'],
  altin: ['Altın gol! Artık hata yok', 'Tek vuruş, tek nefes: {k}'],
  gol: ['Goool! {k} affetmedi!', '{k} ağları havalandırdı!', 'Kaleci başka, top başka yerde!', 'Nefis vuruş, {k}!'],
  doksan: ['Doksana astı! {k}!', 'Bu golün çerçevesi hazır!'],
  pan: ['Panenka! {k} buz gibi!', 'Tüy gibi süzüldü, içeride!'],
  fuze: ['Füze! Ağlar zor tuttu!', 'O topu gören var mı?'],
  muz: ['Top yolda fikir değiştirdi!', 'Bu falso ders kitabına girer!'],
  ucunda: ['Eldivenin ucundan geçti!', '{o} değdi değecekti!'],
  dondu: ['{o} yerinden kıpırdayamadı!', '{o} donup kaldı, gol!'],
  kurtar: ['{o} uçtu ve çıkardı!', 'İnanılmaz kurtarış, {o}!', '{o} kapıyı kapattı!'],
  yakala: ['{o} topu kucakladı!', '{o} topa sarıldı, bırakmıyor!'],
  govde: ['Göğsüyle durdurdu {o}!', '{o} yerinden oynamadı, kurtardı!'],
  direk: ['Direkten döndü!', 'Direk izin vermedi {k}!', 'Milimlerle! O nasıl ses!'],
  disari: ['Dışarı! {k} inanamıyor', 'Top kaleyi bulmadı!'],
  tribun: ['Top tribünde, çay getirsinler!', 'O top şehri terk etti!'],
  baraj: ['Baraja çarptı!', 'Mankenler korkudan zıpladı!'],
  hedef: ['Halkanın tam ortasından!', '{k} on ikiden vurdu!'],
  calim: ['{k} durdu! {o} ne yapacak?'],
  oyalanma: ['{k}, hakem saatine bakıyor'],
};
/** Dev ekran + büyük duyuru yazıları */
export const DUYURU = {
  gol: ['GOOOL!', 'GOL OLDU!', 'AĞLARDA!'], doksan: ['DOKSANA!'], pan: ['PANENKA!'], fuze: ['FÜZE!'], muz: ['MUZ GİBİ!'], kurtar: ['KURTARDI!', 'NE UÇTU!', 'GEÇİT YOK!'], yakala: ['KUCAKLADI!'], govde: ['DUVAR!'], direk: ['DİREK!'], disari: ['AUT!'], tribun: ['TRİBÜNE!'], baraj: ['BARAJ!'],
};
export const EKRAN = { gol: 'GOL!', kurtar: 'KURTARIŞ!', direk: 'DİREK!', disari: 'AUT', baraj: 'BARAJ' };
