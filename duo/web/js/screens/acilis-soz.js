// Açılış ekranının sözleri. {ad} partnerin adı; {ad:in} {ad:e} {ad:i} {ad:le} {ad:de} {ad:den} Türkçe ekiyle; {gun} birlikte geçen gün.
// Ad ya da tarih bilinmiyorsa onları isteyen sözler hiç seçilmez. Söz eklemek için satır eklemek yeter; kısa tut: telefonda en çok iki satır (yaklaşık 62 harf).
// Başında ~ olan sözler yalnız sevgililere: açık defterin kişisi anne, kardeş, dost diye etiketliyse seçilmez.

export const SOZLER = [
  // ---- sevgi ----
  'İki telefon, tek kalp.',
  '~Bir kalbin iki yarısı buluşuyor…',
  'Mesafe dediğin, iki kalp arasında tek adım.',
  'Bu iskelede ikinize de yer var.',
  'Güneş batıyor ama siz parlıyorsunuz.',
  'Aynı göğe bakan iki kişi hiç uzak sayılmaz.',
  'Dünyanın en küçük ülkesi: ikiniz.',
  '~İyi ki denk geldiniz.',
  'Küçük bir oyun, kocaman bir “iyi ki”.',
  '~Bugün de birbirinizi seçtiniz.',
  'El ele verince bütün ada aydınlanıyor.',
  'Sevmek, aynı şakaya yüzüncü kez gülmektir.',
  '~Gün batımı iki kişilik ayırtıldı.',
  'Bir demlik çay, iki bardak, uzun bir akşam.',
  'Ev bazen bir yer değil, bir insandır.',
  'Bir dilek tutun, yıldızlar birazdan çıkıyor.',
  '~Kalbin en rahat köşesi, onun yanı.',
  'Bazı akşamlar hiç bitmesin diye oyun var.',
  'Yan yana oturmak da bir “seni seviyorum”dur.',
  // ---- partnerin adıyla ----
  '{ad} gülünce bu ada biraz daha aydınlanıyor.',
  '{ad:e} bugün “iyi ki varsın” dedin mi?',
  '{ad:in} gülüşü yükleniyor… Güzel şeyler biraz sürer.',
  '~Kalbinin adresi belli: {ad:in} yanı.',
  '~Manzara güzel. {ad} daha güzel.',
  '{ad:den} gelen her mesaj küçük bir gün doğumu.',
  'Fener bu akşam {ad} için yanıyor.',
  '~En güzel dileğin zaten gerçek oldu: {ad}.',
  '{ad:le} her yer iki kişilik bir ada.',
  '{ad:e} bir sarılma borcun var. Süresiz geçerli.',
  '~Şu an yüzündeki gülümsemenin sebebi {ad}, değil mi?',
  '{ad:i} özlemek de sevmenin bir çeşidi.',
  // ---- birlikte geçen günler ----
  '~{gun} gündür birliktesiniz. İyi ki.',
  '~{gun} gün, sayısız gülüş, tek bir siz.',
  '~Bugün {gun}. gününüz. Kutlamak için sebep aranmaz.',
  '~{gun} gündür aynı takımdasınız. Skor: hep sevgi.',
  '~{ad:le} {gun}. gün. Daha yeni başlıyorsunuz.',
  '~Bir “merhaba” ile başladı, {gun}. güne geldi.',
  '~Takvim {gun} diyor, kalp hâlâ ilk gün.',
  // ---- takılma, partnerin adıyla ----
  'Söylenti: {ad} gizli gizli antrenman yapıyormuş.',
  '{ad:e} bugün acıma. Sonra sarılırsın.',
  '{ad} kazanırsa surat asmak yok, söz mü?',
  '{ad:in} “son bir el daha” deyişine inanma.',
  'Zarlar {ad:i} tutuyor ama belli etmiyor.',
  '{ad:i} yen, çayı o koysun.',
  '{ad} hile yapmaz. Yaparsa da çok tatlı yapar.',
  'Dikkat: {ad} kazanınca dans edebilir.',
  '{ad:de} joker varsa o masum bakıştan anlarsın.',
  '{ad:le} rövanş, tatlıdan önce gelir.',
  '{ad:in} bahaneleri de yükleniyor: %100.',
  // ---- komik ----
  'Kaybeden çayı demler. Kural değil, gelenek.',
  'Adanın köpeği ikinizi de eşit seviyor. Şimdilik.',
  'Kalpler şişiriliyor, balonlar sırada…',
  'Martılar simit istiyor, siz oyuna bakın.',
  'Zarlar sallanıyor, bahaneler hazırlanıyor…',
  'Okey taşları diziliyor. Kimse ıstakaya bakmasın!',
  'Son bir el daha, söz. (Kimse inanmadı.)',
  'Yenen sarılır, yenilen naz yapar.',
  'Bulaşık kimdeyse rövanş hakkı onun.',
  'Penaltı kaçıran, kaleciyi övmek zorunda.',
  '~Yanağından öpülen rakip hamlesini unuturmuş.',
  'Dedektif notu: Son çikolatayı kimin yediği meçhul.',
  '~Kazanmak güzel, kaybedip barışmak daha güzel.',
  '~Martılar fısıldaşıyor: “Bunlar çok yakışmış.”',
  // ---- ipuçları ----
  'İpucu: Tavlada kapı almak, şanslı zardan iyidir.',
  'İpucu: Piştide yere atılan son kâğıdı aklında tut.',
  'İpucu: Bilardoda hafif vuruş çoğu zaman yeter.',
  'İpucu: Okeyde çifte gitmek cesaret ister.',
  'İpucu: Penaltıda hep aynı köşe olmaz, kaleci ezberler.',
  'İpucu: Masa hokeyinde önce kaleni koru, sonra gülümse.',
  'İpucu: Konuşmak için oyundan çıkma, ses hattı içeride.',
  'İpucu: Kararsızsanız ana ekrandaki zara dokunun.',
  'İpucu: Yarım kalan oyun kaybolmaz, ikiniz dönünce sürer.',
  'İpucu: Dedektifte ipuçları bölüşülür, anlatmadan çözülmez.',
  'İpucu: Albüme bir sesli not bırak, akşama gülümsetir.',
  'İpucu: Oyunların hepsi ana ekranda, aşağı kaydır yeter.',
];

/** Yalnız ilk açılış: daha ad da partner de yok */
export const ILK = ['Hoş geldin. Burası iki kişilik bir dünya.', 'Bir iskele, bir ada, iki kalp…', 'Yanına oturacak kişiyi çoktan biliyorsun.', 'Birazdan tanışıyoruz.'];

/** Günün saatine ya da takvime uygun sözler: açılışın ilk sözü bazen buradan gelir. s: {saat, gun, yil, ay, gunu, ad} */
export function ozelSoz(s) {
  if (s.yil > 0 && s.yilDonumu) return [`~Bugün ${s.yil}. yıl dönümünüz! İyi ki, iyi ki, iyi ki.`];
  if (s.gun >= 100 && s.gun % 100 === 0) return ['~Bugün tam {gun}. gününüz! Pastayı hak ettiniz.'];
  if (s.ay === 2 && s.gunu === 14) return ['~Sevgililer Gününüz kutlu olsun. Size her gün öyle ya…'];
  if (s.ay === 12 && s.gunu === 31) return ['Yılın son günü, en güzel yerdesin: onun yanında.'];
  if (s.ay === 1 && s.gunu === 1) return ['Yeni yılın ilk oyunu sizden!'];
  if (s.saat < 5) return ['Geç oldu ama bir oyunluk gece hep vardır.', 'Uyku tutmadıysa ada zaten uyanık.', '{ad:e} iyi geceler demeden kapatma.'];
  if (s.saat < 11) return ['Günaydın! Kahvaltıdan önce bir el?', '{ad:e} günaydın demeyi unutma.', 'Günün ilk güzel haberi: buradasın.'];
  if (s.saat < 17) return ['Günün ortasına küçük bir mola.', '{ad:e} günün nasıl geçtiğini sor.'];
  if (s.saat < 22) return ['Akşam oldu, çay demlendi, sıra oyunda.', 'Günün yorgunluğu iskelede bırakılır.', 'Bu akşam {ad:le} neyi kapışıyorsunuz?'];
  return ['Yıldızlar çıktı, bir el daha oynanır.', '{ad:in} uykusu gelmeden bir oyun?', 'Gece, iki kişilik en güzel saat.'];
}
