// Işık Kuşları: bölüm listesi (menü okur). İçerik maps.js içinde, aynı sırayla. Menü ekranı menu.js (açılınca yüklenir).
const c = (title, sub, color, needStars, rows) => ({ title, sub, color, needStars, levels: rows.map(([title, tag, boss]) => ({ title, tag, boss: !!boss })) });
export const chapters = [
  c('Kristal Geçit', 'İki kuş, tek ışık bağı', '#6fdcf5', 0, [
    ['İlk Kanat', 'Basılı tut, yüksel; bırak, süzül'], ['Altın İplik', 'Yeni: altınları bağınızla süpürün'], ['Dolanma', 'Yeni: bağın takıldığı kayalar'], ['Cam Perde', 'Yeni: çift dokun, atıl, kır'],
    ['Uykulu Yarasalar', 'Yeni: üstünüze gelen yarasalar'], ['Senin Kapın, Benim Kapım', 'Yeni: renk kapıları'], ['Hepsi Bir Nefeste', 'Öğrendiğiniz ne varsa'], ['Yarasa Kraliçesi', 'Bekçi: dört yakut kalbi kesin', 1]]),
  c('Mantar Ormanı', 'Işınlar güzel, dokunması değil', '#7ff0b2', 10, [
    ['Nefes Alan Işınlar', 'Yeni: boyu değişen ışın sütunları'], ['Zıpla Bakalım', 'Yeni: zıplatan mantarlar'], ['Çılgın Fener', 'Yeni: dönen ışın'], ['Sis ve Spor', 'Kayalar yerinde durmuyor'],
    ['Kırmızı Çizgi', 'Yeni: önce uyarı, sonra ışın'], ['Mantar Dansı', 'Zıpla, eğil, kes'], ['Lazer Bahçesi', 'Ormanın en gür köşesi'], ['Dev Mantar', 'Bekçi: ışınların arasından beş yakut', 1]]),
  c('Rüzgâr Kuyusu', 'Rüzgâr ayırır, bağ birleştirir', '#8fb6ff', 26, [
    ['İlk Esinti', 'Yeni: iten hava sütunları'], ['Donan Kanat', 'Yeni: birin donar, öbürün taşır'], ['Sapan', 'Yeni: kalın duvarı gergin bağla kırın'], ['Hortumun Gözü', 'Yeni: birinizi yukarı, birinizi aşağı çeker'],
    ['Sırtımda Taşırım', 'Uzun buz, uzun nefes'], ['Fırtına Yolu', 'Rüzgârda sapan, rüzgârda kesme'], ['Uçurumun Şarkısı', 'Kuyunun dibi göründü'], ['Buz Yılanı', 'Bekçi: rüzgârda beş yakut', 1]]),
  c('Çöken Tüneller', 'Tavana güvenme, bana güven', '#ffb36b', 44, [
    ['Tavan Dökülüyor', 'Yeni: düşen sarkıtlar'], ['Dar Boğaz', 'Yeni: arkanızdan kapanan tünel'], ['Taş Çeneler', 'Yeni: açılıp kapanan kapılar'], ['Arkana Bakma', 'Yeni: soldan atılan gölge'],
    ['Kızgın Taşlar', 'Işın, buz, çene. Sırayla'], ['Son Merdiven', 'Hız arttı, yer daraldı'], ['Kor Yağmuru', 'Tünelin en öfkeli yeri'], ['Kaya Kurdu', 'Bekçi: kovalarken altı yakut kesin', 1]]),
  c('Gölgenin Kalbi', 'Burada tek ışık sizsiniz', '#c89bff', 62, [
    ['Karanlığa Dalış', 'Yeni: ışığınız kadar görürsünüz'], ['Parlayan Diken', 'Karanlıkta ışın, aydınlıkta kovalamaca'], ['Gölgeyle Yarış', 'Taşı, fırlat, kaç'], ['Üç Hamle', 'Gölge üç kez atılır'],
    ['Kör Uçuş', 'Birbirinizin gözü olun'], ['Kanat Kırıldı', 'Yalnız ustalar geçer'], ['Kalbin Eşiği', 'Mağaranın en hızlı yolu'], ['Işık Yiyen', 'Son bekçi: sekiz yakut', 1]]),
];
/** Yolculuk, Sonsuz ve Kapışma sekmeleri (menu.js yalnız açılınca yüklenir) */
export function renderMenu(el, api) { let off, dead; import('./menu.js').then(m => { if (!dead) off = m.mount(el, api, chapters); }); return () => { dead = true; off?.(); }; }
