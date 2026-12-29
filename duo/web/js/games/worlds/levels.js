// Boyutlar Arası: bölüm adları (menü okur; hafif). Haritalar maps/ içinde, aynı sırayla.
const c = (title, sub, color, needStars, rows) => ({ title, sub, color, needStars, levels: rows.map(([title, tag]) => ({ title, tag })) });
export const chapters = [
  c('Uyanan Adalar', 'Işık ona dost, sana düşman', '#7fe9a8', 0, [
    ['İlk Adım', 'Işık havuzu ve gölge lavı'], ['Bekle Beni', 'Plakada dur, partnerin geçsin'], ['Omuz Omuza', 'Partnerinin başına bas, duvarı aş'], ['Renkli Taşlar', 'Taş, yalnız kendi renginde katı'],
    ['Sandık', 'Taşı, fırlat, basamak yap'], ['Çift Kilit', 'Aynı saniyede basılan mühürler'], ['Adım Adım', 'Sırayla yol açın'], ['Şafak Kapısı', 'Finale kaçış: karanlık alttan geliyor']]),
  c('Kristal Şelaleler', 'Taş oynar, yol dökülür, rüzgâr eser', '#6fdcf5', 8, [
    ['Yüzen Taş', 'Yeni: hareketli platformlar'], ['Kırılgan Yol', 'Yeni: dökülen taşlar'], ['Yarık', 'Yeni: eşyayı öteki yana fırlat'], ['Rüzgârın Sırtında', 'Yeni: seni kaldıran rüzgâr'],
    ['Renkli Küpler', 'Küpü yalnız sahibi taşır'], ['Taş Kervanı', 'Bir sandık, uzun bir yol'], ['Şelalenin Ardı', 'Rüzgâr, yarık ve sabır'], ['Kristal Kalp', 'Finale kaçış: karanlık arkanda']]),
  c('Gölge Bahçesi', 'Senin görmediğini o görür', '#ffb46b', 18, [
    ['Güven Bana', 'Yeni: görünmeyen dikenler'], ['Bekçi Böceği', 'Yeni: birinin gördüğü yaratık'], ['Taş Yumruk', 'Yeni: tepeden inen eziciler'], ['Terazi', 'Yeni: biri iner, öteki çıkar'],
    ['Körebe', 'Sen gör, o yürüsün'], ['Gölge Avı', 'Böcekler, eziciler, terazi'], ['Kör Kule', 'Görünmez basamaklar, yükselen karanlık'], ['Bahçenin Bekçisi', 'Bekçiyle ilk karşılaşma']]),
  c('Işık Rasathanesi', 'Işını kes, çevir, partnerini uçur', '#b79bff', 29, [
    ['Kalkan', 'Yeni: gövdenle kestiğin ışınlar'], ['Ayna Oyunu', 'Yeni: aynalar ve alıcılar'], ['Kum Saati', 'Yeni: süreli düğmeler'], ['Uçuş', 'Yeni: partnerini fırlat'],
    ['Sönen Işık', 'Işık sönünce kapı açılır'], ['Fırlat Beni', 'Kat kat yukarı'], ['Gök Merdiveni', 'Düğmeler ve yükselen karanlık'], ['Merceğin Gözü', 'Işın saçan bekçi']]),
  c('Zamanın Kalbi', 'Yankın, ikizin ve son kaçış', '#ff8fc4', 40, [
    ['Yankı', 'Yeni: üç saniye önceki sen'], ['İkiz Oda', 'Yeni: ters yürüyen ikizin'], ['Üç Saniye', 'Yankılar da ağırlık yapar'], ['Çapraz', 'İkizin için zıpla'],
    ['Işık Bekçileri', 'Yankın sana siper olur'], ['Zaman Fırtınası', 'Uzun soluklu kaçış'], ['Son Kilit', 'Bildiğiniz her şey bir arada'], ['Zamanın Kalbi', 'Son bekçi, son koşu']]),
];
