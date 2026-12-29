// İsim Şehir atışma sözleri. '!' ile başlayanlar yalnız “İğneli” tonda çıkar. ≤ 34 karakter.
export const SOZLER = {
  basla: { ben: ['Kalemimi açtım, geliyorum', 'Silgine sıkı sarıl {ad}', 'Defterin kenarına kalp çizdim', 'Ben dört yaşımdan beri çalışıyorum', '!Boş kâğıt vermek serbest', '!Kopya çekmek için geç kaldın'], o: ['Kalemin yazıyor mu, bir bak', 'Sıra arkadaşım çok iddialı', 'Zil çaldı, laf bitti', 'Kaybeden tahtayı siler', '!Uçlu kalemle bile kurtaramazsın', '!Velini çağıracağım sonra'] },
  harf: { ben: ['Bu harf benim mahalleden', 'Beş tane hazır bile', 'Bu harfi rüyamda gördüm', 'İçimden bir şarkı geldi', '!Bu harfle seni gömerim', '!Sözlük benden sorulur'], o: ['Yüzün düştü sanki {ad}', 'Bu harf sana yaramaz', 'Aklına bir şey geldi mi?', 'Derin nefes al, geçer', '!Boş bırakma hakkın var', '!Harfi heceleyeyim mi sana?'] },
  zor: { ben: ['Bu harfi kim icat etti?', 'Zor harf, zor insan sever', 'Olsun, ben zoru severim', '!Bu harfte sen yoksun, bitti'], o: ['Hadi bakalım, görelim', 'Bu harfte kaç kelime var ki?', 'Birlikte acı çekelim', '!Şimdiden pes et, üşütme'] },
  veto: { ben: ['Göz göze geldik, sevmedim', 'Bu harf bana ters bakıyor', 'Bir harfi bile seçerim ben', 'Alfabede 28 tane daha var', '!Sana kolay gelecekti, izin yok'], o: ['Harften mi korktun {ad}?', 'Ayıp oldu harfe, küstü', 'Kaçış yok, gelen de zor', 'Tam da beş kelimem vardı', '!Kork kork, haklısın', '!Alfabe bitince ne yapacaksın?'] },
  dur: { ben: ['Dur! Kalemler masaya', 'Bitti bile, sen neredesin?', 'Çay koyayım mı {ad}?', 'On saniyen var, öptüm', '!Kâğıdını uzat, ödevini yapayım', '!Hâlâ isim sütununda mısın?'], o: ['Hemen mi? Daha ısınıyordum', 'Kalemin ateş aldı galiba', 'Acele işe şeytan karışır', 'Bakalım hepsi doğru mu', '!Çöp yazıp dur demek kolay', '!Hızlısın da, isabet nerede?'] },
  bos: { ben: ['Orayı özellikle boş bıraktım', 'Kalemim küstü o sütunda', 'Sanatsal bir boşluk', 'Biliyordum, dilimin ucundaydı', '!Sana puan bağışladım, afiyet'], o: ['O boşluk ne güzel duruyor', 'Kelime mi bitti, mürekkep mi?', 'Oraya bir çiçek çizseydin', '!Boş sütun, dolu bahane', '!Rüzgârdan mı uçtu cevap?'] },
  tek: { ben: ['Yirmi puan, teşekkürler', 'Kimse bilemedi, ben bildim', 'Bu sütun benim üstüme tapulu', 'Bunu sana öğreteyim bir ara', '!Yalnız kaldım zirvede, soğuk', '!Sen o sırada neredeydin?'], o: ['Onu ben de yazacaktım', 'Ansiklopedi mi yuttun?', 'Tamam, bunu iyi buldun', 'Not aldım, bir daha olmaz', '!Bir kere bildin, çerçevelet', '!Şans kelimeyi de bulurmuş'] },
  ayni: { ben: ['Aklın aklıma değdi', 'Kopya mı çektin, aşk mı bu?', 'Aynı kafa, aynı kalp', 'Beşer puan, birer öpücük', '!Kâğıdımı kapatsam iyi olacak', '!Biraz özgün ol {ad}'], o: ['Aklımı okumayı bırak', 'Ruh eşi diye buna denir', 'Defterimi mi gözetliyorsun?', 'Aynı şeyi düşünmek güzel', '!Taklitlerinden sakınınız', '!Önce ben yazdım, tanığım var'] },
  sorgu: { ben: ['Bana güven, var öyle bir şey', 'Dedemin köyünde herkes bilir', 'Belgeselde izledim, gerçek', 'Kaynağım çok sağlam: ben', '!Bilmemek ayıp değil {ad}'], o: ['Gözümün içine bak ve söyle', 'Bunu şimdi mi uydurdun?', 'Sözlük de ben de şaşkınız', 'Tarif et bakalım, nasıl bir şey?', '!Uydurma üniversitesi mezunu', '!Bunu yazarken utandın mı?'] },
  kabul: { ben: ['Adalet yerini buldu', 'Sözlüğe geçtim, sıra tarihte', 'Güzel gözlerin için, sağ ol', 'Biliyordum, bana kıyamazsın', '!Nasıl da inandın'], o: ['Hatırın için kabul ettim', 'Bu iyiliğimi unutma', 'Yarın arayıp bulacağım onu', 'Gönlüm razı, aklım değil', '!Acıdım, yanlış anlama', '!Bunun faizi var, bilesin'] },
  red: { ben: ['Kalbim kırıldı, puanım da', 'Bir gün sözlüğe girecek o', 'İtiraz ediyorum hâkim bey', 'Beni en iyi sen tanırsın hani', '!Kıskançlığın kör etmiş seni'], o: ['Yok artık! Hayal gücün güçlü', 'Güzel denemeydi, yazılsın', 'Öyle bir şey yok, sen varsın', 'Uydurma ama tatlı uydurma', '!Kendi dilini mi kurdun?', '!Sözlük ağladı, duydun mu?'] },
  yemin: { ben: ['Yemin ettim, bitti', 'Kalbimin üstüne elim', 'Bu yemin sana değer', '!Yeminimi geri almam, uğraşma'], o: ['Yemin büyük laf, inandım', 'Parmaklarını çapraz tuttun mu?', 'Gözlerin öyle demiyor ama', '!Bu yemin akşama sorulur'] },
  tertemiz: { ben: ['Pekiyi! Yıldızımı isterim', 'Hatasız kul olurmuş demek', 'Öğretmenim beni gösterdi mi?', 'Hem hızlı hem doğru, buyur', '!Defterimi örnek al, çekinme'], o: ['Çalışkan şey seni', 'Tamam, kırmızı kurdele senin', 'Bu kadarı da biraz fazla', '!Öğretmenin gözdesi olmuşsun', '!Bir hatan olsun, insanlık hâli'] },
  elim: { ben: ['Bu el benim, sonraki de', 'Karneyi buzdolabına as', 'İyi oynadım, kabul et', 'Sevgim tam, puanım da tam', '!Sıradaki derse çalış da gel', '!Bütünlemede görüşürüz'], o: ['Daha zil çalmadı', 'Bir el sana, gerisi bana', 'Alkışladım, içimden', 'Isınma eliydi, sayma', '!Bu sevinç kısa sürer', '!Karneni ailene göstermeden sevinme'] },
  yakala: { ben: ['Arka sıradan geliyorum', 'Geri dönüşüm muhteşem oldu', 'Özledin mi beni?', '!Fark kapandı, bahane de bitti'], o: ['Hop, sen uyumuyor muydun?', 'Heyecan arttı, sevdim', 'Biraz bekledim, yetiş diye', '!Son nefesin güzelmiş'] },
  sonel: { ben: ['Son zil, son şans', 'Çift puan benim sütunuma', 'Şimdi ciddileştim', '!Son elde ağlatırım, uyarayım'], o: ['Son el, son sözüm hazır', 'Elim titriyor, heyecandan', 'Ne olursa olsun sarılıyoruz', '!Son dakikaya kaldın yine'] },
  kalp: { ben: ['Kalbinin içini okudum', 'Seni ezbere biliyorum', 'Aklından geçeni duydum', 'Telepati kursunu bitirdim', '!Şeffafsın {ad}, haberin olsun', '!On beş puanı aklından aldım'], o: ['Beni bu kadar mı tanıyorsun?', 'Kalbimin şifresini değiştireyim', 'Tamam, bu çok tatlıydı', 'Aklıma kilit takacağım', '!Defterime mi baktın, itiraf et', '!Casusluk ayrı ders, ayrı not'] },
  kalpyok: { ben: ['Kalp koydum, boşa gitti', 'Bir an aynı düşündük sandım', 'Demek o an başka yerdeydin', '!Benim cevabım daha güzeldi ama'], o: ['Kalbin yanlış sütuna düştü', 'Yaklaştın, ısınıyorsun', 'Beni daha çözememişsin {ad}', '!Yıllar geçti, hâlâ tahmin'] },
  berabere: { ben: ['Aynı sıranın iki çalışkanı', 'Berabere, o zaman bir öpücük', 'Bir el daha, şimdi', '!Seni bilerek bekledim'], o: ['Aynı puan, aynı kalp', 'İkimize de pekiyi', 'Rövanşsız olmaz bu', '!Son anda kurtuldun'] },
};
/** Karnedeki öğretmen notu. {x} konu olan oyuncu, {y} öbürü, {soz} uydurduğu kelime */
export const NOTLAR = {
  uydurdu: ['“{soz}” kabul edildi. Ben bile inandım.', '{x} “{soz}” dedi, {y} kandı. Sevgi kördür.', '“{soz}” için kurul toplandı, karar: var.', '{xin} hayal gücü pekiyi, sözlüğü orta.'],
  yakalandi: ['“{soz}” için velisiyle görüşülecek.', '{x} “{soz}” yazmış. Tahtaya kalksın.', '“{soz}” bulunursa bana da haber verin.', '{y} affetmedi. “{soz}” sınıfta kaldı.'],
  ayni: ['Bu ikisi ayrı sıralara oturtulsun.', 'Kâğıtlar aynı, kalpler de öyle.', 'Kopya mı, aşk mı? Rapor bekliyorum.', 'İki defter, tek beyin.'],
  bos: ['{x} beyaz sayfaları çok seviyor.', '{xin} defteri tasarruflu kullanılmış.', '{x} derste camdan dışarı bakıyor.', '{x} boşlukları {ye} mi bıraktı?'],
  fark: ['{x} bugün kahvaltı yapmış, belli.', '{y} bu akşam {xle} çalışsın.', '{x} pekiyi. {y} için ek ders açıldı.', '{x} parmak kaldırmadan duramıyor.'],
  yakin: ['Aranızdan su sızmıyor, puan da öyle.', 'Fark bir silgi boyu.', '{y} bir kelimeyle kaçırdı.', 'Kıl payı. İkiniz de teneffüse çıkın.'],
  esit: ['Aynı puan. Kim kime baktı?', 'Terazi şaşırdı, ikiniz de pekiyi.', 'Eşitlik güzel şey, evde de olsun.'],
  genel: ['{x} iyi, {y} daha iyi olabilir.', '{y} zeki ama kendini vermiyor.', '{x} derse katılıyor, {y} {xe} bakıyor.', '{xin} yazısı kötü, cevapları iyi.'],
};
export const TEPKI = ['Kopya yok!', 'Kalemim kırıldı', 'Çabuk çabuk!', 'Var öyle bir şey!', 'Yok artık!', 'Dilimin ucunda', 'Öğretmenim, bakıyor!', 'Zil çalsın!'];
/** Oylamada savunma ve sorgu sözleri: dokununca partnerin ekranında konuşma balonu olur */
export const SAVUN = {
  isim: ['Halamın görümcesinin adı', 'Yeni moda bir isim bu', 'Kedimizin adı olacaktı', 'Sınıfta iki tane vardı'],
  sehir: ['Oraya balayına gideriz işte', 'Otobüsle iki kere geçtim', 'Haritanın kıvrıldığı yerde', 'Askerliğini orada yapan var'],
  hayvan: ['Belgeselde izledim, çok tatlı', 'Nesli tükeniyor, saygı lütfen', 'Dedemin köyünde sürüsü vardı', 'Gözleri sana benziyor'],
  bitki: ['Annemin balkonunda yetişiyor', 'Çayı boğaza iyi gelir', 'Aktarda satıyorlar', 'Baharda mis gibi kokar'],
  esya: ['Çeyizimizde vardı ya', 'Mutfakta ikinci çekmecede', 'Kargosu yolda, görürsün', 'Eskiden her evde olurdu'],
  ulke: ['Dün kuruldu, haberin yok', 'Bayrağı da çok güzel', 'Komşusu kabul etti bile', 'Okyanusta, küçücük bir yer'],
  yemek: ['Anneannemin tarifi, efsane', 'Akşama yapayım, gör', 'Yanında ayranla çok gider', 'Bol tereyağlısı makbul'],
  meslek: ['Eniştem yıllardır bu işte', 'Maaşı da fena değil', 'Eskiden çok değerli meslekti', 'Çocukken hayalim buydu'],
  unlu: ['Bir ara çok meşhurdu', 'Annem bütün filmlerini izledi', 'İmzasını almıştım', 'Sen o sırada küçüktün'],
  film: ['Sinemada birlikte izledik ya', 'Sonunda herkes ağlıyor', 'İkinci sezonu daha güzel', 'Festivalde ödül aldı'],
};
