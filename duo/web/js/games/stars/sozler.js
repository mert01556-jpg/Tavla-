// Yıldız Haritası'nın atışma sözleri ve tepki yelpazesi. Üslup: gök ve nişan argosu, tatlı kızdırma.
export const SOZLER = {
  kusursuz: { ben: ['Tam kalbinden yakaladım', 'Eldivenle doğmuşum ben', 'Gözüm kapalı tutarım seni', 'Işığın bana koşuyor {ad}', '!Sen at, gerisini usta halleder'], o: ['Ellerine sağlık, tam isabet', 'Bu nasıl refleks {ad}?', 'Kalbimi de böyle yakaladın', 'Tuttun ya, akşama tatlı benden', '!Pası böyle verince herkes tutar'] },
  zincir: { ben: ['Bizi kim durdurur?', 'Gökte trafik bizden sorulur', 'Nefes alma, devam {ad}', 'Bu zincir kopmaz', '!Bana ayak uydurabiliyorsun demek'], o: ['Aynı kalp, aynı ritim', 'Işık hızında çift!', 'Seninle seri bozulmaz', 'Sakın bırakma elimi', '!Hızını ben ayarlıyorum, bil'] },
  kacti: { ben: ['Yıldız kaydı, dilek tut', 'Uzaylılara selam yolladım', 'Isınma atışıydı o', 'Gökyüzü çok büyükmüş', '!Hedefi yanlış tarif ettin'], o: ['Neptün teşekkür etti {ad}', 'Nişan kursu veriyorum, bedava', 'Güzel uçtu, hakkını yemeyelim', 'Bir dahaki kesin senin', '!Gözlük mü alsak sana?'] },
  dokunma: { ben: ['Dalmışım, sana bakıyordum', 'Gözümü kırptım, kaçtı', 'Çok güzel geçti, seyrettim', 'Bir daha at, bu sefer söz', '!Geliyorum diye bağırsaydın'], o: ['Üstünden geçti {ad}!', 'Kapıya kadar getirdim, açmadın', 'Bir dokunuş yeterdi', 'El sallamadın bile ışığıma', '!Uyuyan güzel, uyan!'] },
  erken: { ben: ['Heyecandan atıldım', 'Sana koşarken takıldım', 'Parmağım benden hızlı', 'Prova diyelim buna', '!Yavaş atarsan böyle olur'], o: ['Acele etme, kaçmıyorum', 'Bekle beni, geliyorum', 'Sabır {ad}, sabır', 'Randevuya da böyle erken gelsen', '!Refleks mi o, tik mi?'] },
  gezegen: { ben: ['Gezegene selam verdim', 'Çekimine kapıldım, suç mu?', 'O gezegen kendi atladı', 'Rayı ben mi çektim oraya?', '!Gezegeni çekmek senin işindi'], o: ['Gezegen de seni seviyor', 'İniş başarılı kaptan', 'Tabela mı assak oraya?', 'Krater adını sen koy {ad}', '!Koca gezegeni de mi görmedin?'] },
  delik: { ben: ['Karanlık tarafa geçtim', 'Kara delik ikramı kaptı', 'Geri gelirse haber verin', 'Biraz fazla yaklaştım', '!Bana delik var demedin!'], o: ['Elveda güzel ışık', 'Oradan dönüş yok {ad}', 'Çorap tekleri de orada', 'Ben sana yaklaşma dedim', '!Süpürgeye tuttun ışığı'] },
  kapi: { ben: ['Kapıda kaldım!', 'Zile bastım, açan yok', 'Anahtarı mı unuttum?', 'İçeri alsana beni {ad}', '!Kapıcı uyuyor galiba'], o: ['Parola neydi parola?', 'Geliyorum, geliyorum!', 'Pardon, saçımı düzeltiyordum', 'Bir dahakine kırmızı halı', '!Biraz geç kapıyı çalsaydın'] },
  duvar: { ben: ['Kendi duvarımıza tosladım', 'Bu çizgi hep burada mıydı?', 'Yol yapım çalışması var', 'Önce öbürünü çizmeliymişiz', '!Sırayı sen seçmiştin'], o: ['Kendi evimizde kaybolduk', 'Navigasyonu güncelle {ad}', 'O duvarı beraber ördük', 'Bir dahaki sefere üstünden', '!Mimarlık hayali suya düştü'] },
  yanlis: { ben: ['Yanlış adrese kargo', 'Ay, o değil miydi?', 'Benzettim, pardon', 'O da güzel yıldızdı ama', '!Tarif eden utansın'], o: ['Komşunun yıldızını tuttuk', 'Sağdaki dedim, senin sağın', 'Yıldızlar da şaşırdı {ad}', 'Tutmasam da olurdu, haklısın', '!Pusulan bozuk mu senin?'] },
  meteor: { ben: ['Un ufak ettim', 'Çizgimize kimse dokunamaz', 'Taş kır, kalp kırma', 'Koruma görevi tamam', '!Seninkileri de ben mi vurayım?'], o: ['Kahramanım benim', 'Arkamı kollayan var', 'Bir taş, bir öpücük', 'Refleksine hayranım {ad}', '!Benimkiler daha büyüktü'] },
  koptu: { ben: ['Çizgi gitti, umut bitmedi', 'Gözümden kaçtı, affet', 'Tamirciyi çağırıyorum', 'Yeniden bağlarız biz', '!O taş senin rengindi sanki'], o: ['Kopan ip bağlanır {ad}', 'Olsun, sıkı düğüm atarız', 'Bir gözün bende kalmış', 'Bunu telafi edersin', '!Nöbette uyunmaz ki'] },
  tac: { ben: ['Açıldı! Birlikte vuralım', 'Üç, iki, bir, ateş!', 'Gölgenin sonu geldi', 'Hazır ol {ad}, şimdi!', '!Geç kalma da utanmayalım'], o: ['Aynı anda, söz mü?', 'Say, ben hazırım', 'İki kalp bir gölgeyi yener', 'Sen başla, ben yetişirim', '!Bu sefer ıskalamak yok'] },
  vurus: { ben: ['Karanlığa tam isabet!', 'Gölge ağlıyor şu an', 'Bu ışık ikimizin', 'Bir daha, bir daha!', '!Asıl vuran bendim, yazın'], o: ['Birlikte her şeyi yeneriz', 'Aynı anda attı kalbimiz', 'Tam zamanında {ad}!', 'Gölge bizden korkuyor', '!Benimki önce değdi, bil'] },
  kurtardi: { ben: ['Son anda kıvırdım', 'Direksiyon bende, korkma', 'Dramı severim', 'Planlıydı hepsi', '!Attığın gibi kalsa kaçardı'], o: ['Kalbim ağzıma geldi', 'Bu dönüş film gibiydi', 'Yarışçı mısın sen {ad}?', 'Bunu tekrar izlemek isterim', '!Baştan düzgün atsan yeterdi'] },
  bitti: { ben: ['Göğe imzamızı attık', 'Bu gece bizim için parlıyor', 'Haritacıyım ben, haritacı', 'Yıldızlar şahidimiz {ad}', '!Yarısını ben, yarısını yine ben'], o: ['Seninle gök daha güzel', 'Bir gök daha çizelim mi?', 'Bu yıldızlar sana benziyor', 'Birlikte parlıyoruz', '!Sensiz iki kat hızlı biterdi'] },
  olmadi: { ben: ['Bir nefes, sonra yeniden', 'Işık bitti, inat bitmedi', 'Yıldızlar yerinde duruyor', 'Bu sefer konuşarak atalım', '!Bu denemeyi saymıyoruz'], o: ['Gel, bir daha deneyelim', 'Az kalmıştı {ad}', 'Gece uzun, biz inatçıyız', 'Sen iste, sabaha kadar atarım', '!Işığı sen mi yaktın hep?'] },
};
export const SOZ_YELPAZE = ['Şimdi yakala!', 'Biraz sola', 'Biraz sağa', 'Daha hafif at', 'Bekle, açıyorum', 'Harika yakaladın!', 'Bu taraftan', 'Bir daha!'];
/** Yeni mekaniğin geldiği bölümde gösterilen kısa kart: [ikon, başlık, metin]; role göre değişen metin SANA'da */
export const YENI = {
  1: ['sparkles', 'Fırlat, yakala', 'Boş bir yere bas, geri çek ve bırak: ışık ters yöne fırlar. Partnerin yıldıza değdiği an ekrana dokunup onu yakalar.'],
  2: ['star', 'Kusursuz yakalayış', 'Kuyruklu yıldız tam ortadayken dokunursan harcanan ışık geri gelir. Üst üste yakalayışlar zincir olur.'],
  3: ['moon', 'Gezegen çekimi', 'Gezegenler ışığı kendine büker. Kısa nişan izine bak; ıskaladığın yol soluk kalır, ona göre düzelt.'],
  4: ['refresh-cw', 'Raylı gezegen', 'Kendi renginde halkası olan gezegeni ray boyunca sürükle. Partnerinin yolunu açabilir ya da ışığını bükebilirsin.'],
  5: ['zap', 'Uçuşta itki', 'Işığın yoldayken bir kez ekrana dokun: dokunduğun noktaya doğru itilir. Son çare değil, silahın olsun.'],
  6: ['eye', 'Hedefi partnerin görür', 'Kendi hedefin sende görünmez. Partnerin söylesin ya da yıldıza dokunup sana parlatsın.'],
  7: ['heart', 'Nabızlı yıldızlar', 'Halkası atan yıldız ışığı yalnız açıkken kabul eder. Fırlatmadan önce ritmini sayın.'],
  11: ['lock', 'Işık kapısı', 'Perde ışığı söndürür. Kendi rengindeki kapıyı, partnerinin ışığı geçerken basılı tutup aç; bir saniyecik açık kalır.'],
  12: ['rotate-ccw', 'Asteroit kuşağı', 'Taşlar döner, aralarında boşluk vardır. Boşluğu bekle, sonra fırlat.'],
  13: ['cloud', 'Uyuyan dev', 'Dev uyurken çekmez. Basılı tutup uyandırırsan geçen ışığı kendine büker; zamanı iyi seç.'],
  16: ['compass', 'Kara delik', 'Yakınından geçen ışığı savurur, ortasına düşeni yutar. Uzaktan dolaş ya da savrulmayı kullan.'],
  21: ['cloud', 'Tek gözlü bulutsu', 'Sisin içindekini yalnız biriniz görür. Kesikli çember, partnerinin göremediği yerdir: ona anlat.'],
  23: ['link', 'Işık duvarı', 'Bitmiş çizgiler artık ışığı durdurur. Uzun çizgiyi erken çekersen yolu kapatırsın: sırayı konuşun.'],
  25: ['flame', 'Meteor yağmuru', 'Meteorlar çizgilerinizi koparır. Kendi rengindekine dokun, parçala.'],
  31: ['eye', 'Kör yıldızlar', 'Bazı yıldızlar ışık alır ama fırlatamaz. Hangilerinin kör olduğunu yalnız partnerin görür.'],
  32: ['moon', 'Ayna aylar', 'Bir ay kayınca aynadaki eşi ters yöne kayar. Bir yolu açarken öbürünü kapatma.'],
  34: ['refresh-cw', 'Salınan yıldızlar', 'Hedef yerinde durmaz. Olduğu yere değil, olacağı yere at.'],
  41: ['compass', 'Gök kadranı', 'Kadranı çeviren bütün yıldızları döndürür; gezegenler yerinde kalır. Biriniz çevirsin, öbürü anı kollasın.'],
  51: ['refresh-cw', 'Solucan deliği', 'Bir ağızdan giren ışık öbüründen aynı yöne çıkar. Kapalı yolu buradan aşın.'],
  53: ['sun', 'Beyaz cüce', 'Çekmez, iter. Işığını kenarından sektirebilirsin.'],
  10: ['moon', 'Tutulma', 'Gölge Ay göğü örtüyor. Bağları tamamladıkça tacı açılır; o an ikiniz birden kalbine ışık atın.'],
};
/** Tanıtım kartının role göre metni: bölüm → [ölçüt, bu iş bendeyse, partnerdeyse] */
export const SANA = {
  1: ['atan', 'İlk atış senin: boş bir yere bas, geri çek, bırak. Işık ters yöne fırlar, {ad} yıldızda yakalar.', 'İlk atış {de}. Onun ışığı yıldızın tam üstündeyken ekrana dokun, yakala. Sonra sıra sana geçer.'],
  4: ['ray', 'Halkalı gezegen senin: ray boyunca sürükle. {in} yolunu açabilir ya da ışığını bükebilirsin.', 'Raydaki gezegeni yalnız {ad} kaydırır. Yolunu kapatıyorsa söyle, çeksin.'],
  6: ['atan', 'Hedefin sende görünmez, {ad} görüyor. Sor ya da sana parlatmasını iste.', '{in} hedefini yalnız sen görüyorsun. Tarif et ya da o yıldıza dokun, onda parlasın.'],
  13: ['dev', 'Dev senin. Uyurken çekmez; basılı tutup uyandırırsan geçen ışığı kendine büker. Zamanı sen seç.', 'Devi yalnız {ad} uyandırır. Uyurken çekmez, uyanınca ışığı büker: ne zaman istediğini söyle.'],
  32: ['ay', 'Aylar senin. Birini kaydırınca aynadaki eşi ters yöne gider: bir yolu açarken öbürünü kapatma.', 'Ayları {ad} kaydırır, ikisi birbirinin tersine gider. Hangi yolun açılacağını söyle.'],
  41: ['kadran', 'Kadran sende: bütün yıldızları döndürürsün, gezegenler yerinde kalır. {e} temiz bir yol aç.', 'Kadranı {ad} çevirir: yıldızlar döner, gezegenler yerinde kalır. Yol açılınca fırlat.'],
};
/** Kaybedince en çok ışık götüren neden: # kaç kez */
export const NEDEN = {
  gezegen: 'Işığı en çok gezegenler yuttu (# kez). Uzaktan dolaşın, çekimi sizin için çalışsın.',
  delik: 'Kara delik # ışık yuttu. Hızlı geçin ya da uzağından dolaşın.',
  kapi: 'Işık # kez kapıda kaldı. “Üç, iki, bir” diye sayın, kapı atışla birlikte açılsın.',
  duvar: 'Işık # kez kendi duvarınıza çarptı. Önce o çizginin arkasında kalanı bağlayın.',
  tas: 'Taşlar # ışığı durdurdu. Boşluk gelene kadar bekleyin, sonra atın.',
  ay: 'Işık # kez aya çarptı. Ayları atıştan önce yoldan çekin.',
  golge: 'Gölge # ışık yuttu. O geçerken bekleyin.',
  kacti: '# ışık yıldızı kaçırdı. Soluk iz son atışınızı gösterir, ona göre düzeltin.',
  dokunma: 'Işık # kez yıldızın halkasından geçti, dokunan olmadı. Halka kapanırken göğe dokunup yakalayın.',
  yanlis: 'Işık # kez yanlış yıldızda yakalandı. Kesikli çizgiyi izleyin.',
};
export const KAYIP = {
  light: ['Işık tükendi', 'Kusursuz yakalayış harcanan ışığı geri verir. Acele etmeyin, önce konuşun.'],
  dawn: ['Şafak söktü', 'Yıldızlar gün ışığında kayboldu. Biriniz atarken öbürünüz sıradakini hazırlasın.'],
  boss: ['Tutulma tamamlandı', 'Gölge göğü örttü. Taç açılınca ikiniz de hazır bekleyin, aynı anda vurun.'],
};
