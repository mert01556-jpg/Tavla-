// Boyutlar Arası: bölüm adları (menü okur; hafif). Haritalar maps.js içinde, aynı sırayla.
const c = (title, sub, color, needStars, rows) => ({ title, sub, color, needStars, levels: rows.map(([title, tag]) => ({ title, tag })) });
export const chapters = [
  c('Uyanan Adalar', 'İki dünya ilk kez birbirini duyuyor', '#7fe9a8', 0, [
    ['İlk Adım', 'Yeni: kollar ve kristal köprüler'], ['Bekle Beni', 'Yeni: basınç plakaları'], ['Teras Bahçesi', 'Yeni: taş kapılar'], ['Altın Anahtar', 'Yeni: anahtar ve kilitli kapı'],
    ['Ver Elini', 'Yeni: ters çalışan köprüler'], ['Aynı Nefeste', 'Yeni: birlikte basılan mühür'], ['Adım Adım', 'Sırayla birbirinize yol açın'], ['Şafak Kapısı', 'Öğrendiğiniz her şey bir arada']]),
  c('Kristal Şelaleler', 'Işığı elden ele taşıyın', '#6fdcf5', 8, [
    ['Kristalin Sesi', 'Yeni: kristal ve yuva'], ['Paralel Geçit', 'Yeni: boyutlar arası geçit'], ['Yüzen Taş', 'Yeni: hareketli platformlar'], ['Hafifle', 'Yeni: kütleçekim asansörü'],
    ['Kristal Kervanı', 'Taş, kristal ve sabır'], ['Çifte Kat', 'İki asansör, tek ritim'], ['Şelalenin Ardı', 'Anahtar öteki dünyada'], ['Kristal Kalp', 'Şelalelerin son geçidi']]),
  c('Gölge Bahçesi', 'Birinin gölgesi, ötekinin yolu', '#ffb46b', 18, [
    ['Gölgen Yeter', 'Yeni: gölgen ona köprü olur'], ['Güneş Saati', 'Yeni: dönen gölgeler'], ['Kırılgan Yol', 'Yeni: dökülen taşlar'], ['Kum Saati', 'Yeni: süreli kollar'],
    ['Dikilitaşlar', 'Aynı güneş, iki gölge'], ['Uyanan Heykel', 'Gölgeyi kristalle uyandırın'], ['Akşam Telaşı', 'Kum akarken gölge dönerken'], ['Gölgenin Kalbi', 'Bahçenin son geçidi']]),
  c('Işık Rasathanesi', 'Bir ışık, iki gökyüzü', '#b79bff', 29, [
    ['İlk Işın', 'Yeni: aynalar ve ışık alıcısı'], ['Prizma', 'Yeni: boyut değiştiren ışın'], ['Dönen Ada', 'Yeni: dönen adalar'], ['Işık Zinciri', 'Aynadan aynaya'],
    ['Döner Köprü', 'Dönüşü partnerin yönetir'], ['İki Renk', 'Yeni: renkli kristaller'], ['Kırık Işık', 'Kapılar ışını keser'], ['Rasathane', 'Gökyüzünün son geçidi']]),
  c('Zamanın Kalbi', 'Yankılar, anılar ve tek bir dünya', '#ff8fc4', 40, [
    ['Yankı', 'Yeni: geçmişteki sen'], ['İki Yankı', 'İkinizin de izi kalsın'], ['Dünkü Işık', 'Yankı aynaların arasında'], ['Zaman Adası', 'Dönen ada, bekleyen yankı'],
    ['Son Kum Tanesi', 'Yankı ve kum saati'], ['Unutma Beni', 'Kristaller, gölgeler, yankılar'], ['Kavuşma', 'Az kaldı, elini uzat'], ['Tek Dünya', 'İki dünya, tek kalp']]),
];
