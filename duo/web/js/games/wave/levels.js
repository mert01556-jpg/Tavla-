// Ortak Dalga: bölüm listesi (menü okur; oynanış betikleri script.js içinde, aynı sırayla).
const c = (title, sub, color, needStars, rows) => ({ title, sub, color, needStars, levels: rows.map(([title, tag]) => ({ title, tag })) });
export const chapters = [
  c('Fısıltı Mağarası', 'İki ses ilk kez buluşuyor', '#6fd0ff', 0, [
    ['İlk Nefes', 'Aynı yüksekliğe gelin'], ['Küçük Yıldız', 'Notaları toplayıp ezgiyi kurun'], ['Dar Geçit', 'Yeni: sarkıtlar'], ['Kristal Kapı', 'Yeni: herkes kendi çizgisine'],
    ['Titreşen Kristal', 'Yeni: aynı notayı 2 saniye tutun'], ['Beşinci Basamak', 'Yeni: beşli aralık'], ['Uzun Koridor', 'Hepsi bir arada'], ['Yankı Uyanıyor', 'Mağaranın bekçisi: Yankı']]),
  c('Ametist Dehlizi', 'Sesler dinler, sesler cevap verir', '#b48cff', 8, [
    ['Dinle ve Söyle', 'Yeni: partnerinin ezgisini tekrarla'], ['Sekiz Basamak', 'Yeni: oktav kapısı'], ['Oynak Taşlar', 'Yeni: hareketli sarkıtlar'], ['Yarım Harita', 'Yeni: yolun yarısı sende'],
    ['Karşılıklı Fısıltı', 'Sıra sende, sıra bende'], ['Üç Kristal', 'Titreşimi art arda kurun'], ['Mor Akıntı', 'Hızlı ve uyumlu'], ['Yankı’nın Şarkısı', 'Yankı’nın ezgisini birlikte söyleyin']]),
  c('Zümrüt Derinlik', 'Rüzgâr ezgiyi savurmaya çalışır', '#5fe3b8', 20, [
    ['İlk Esinti', 'Yeni: rüzgâra karşı güç'], ['Uyum Frekansı', '500 metre, tek dalga'], ['Güçlü Ses', 'Yeni: güç kapısı'], ['Onun Çizgisi Sende', 'Yeni: partnerini sen yönlendir'],
    ['Çapraz Rüzgâr', 'Birini yukarı, birini aşağı iter'], ['Yosunlu Yankı', 'Uzun ezgiler, sağlam hafıza'], ['Zümrüt Kuyu', 'Rüzgârda dar geçitler'], ['Fırtınanın Sesi', 'Yankı rüzgârı çağırıyor']]),
  c('Kor Kuyusu', 'Bazen güçlü, bazen fısıltı gibi', '#ffb072', 34, [
    ['Ürkek Işıklar', 'Yeni: fısıldarsan kaçmazlar'], ['Sus ve Parla', 'Yeni: fısıltı kapısı'], ['Üçlü Uyum', 'Yeni: üçlü aralık'], ['Kızıl Harita', 'Yarım yol, dar geçit'],
    ['Köz Rüzgârı', 'Güç ile fısıltı arasında'], ['İki Kişilik Kanon', 'Söyle, dinle, birleş'], ['Lav Nehri', 'Hareketli taşlar, hızlı akış'], ['Yankı’nın Öfkesi', 'Sakin kalan kazanır']]),
  c('Gece Yarısı Kalbi', 'Burayı yalnız sesiniz aydınlatır', '#9aa8ff', 50, [
    ['Karanlıkta İki Ses', 'Yeni: karanlığı sesinizle açın'], ['Kör Uçuş', 'Karanlıkta dar geçit'], ['Fısıltı ve Çığlık', 'Işığı idareli kullanın'], ['Görünmez Köprü', 'Karanlıkta yarım harita'],
    ['Yıldız Tozu', 'Uzun ve parlak bir ezgi'], ['Altın Oran', 'Bütün aralıklar bir arada'], ['Son Koridor', 'Öğrendiğiniz her şey'], ['Kalpten Kalbe', 'Yankı ile son düet']]),
];
