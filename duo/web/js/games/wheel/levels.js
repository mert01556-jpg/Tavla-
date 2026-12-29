// Çarkıfelek bir kapışmadır: bölüm yok, kurallar “Meydan” ekranında seçilir.
export const setup = {
  options: [
    { key: 'tur', label: 'Kaç tur?', def: 3, items: [
      { v: 2, t: '2 tur', d: 'Kısa gösteri ve hız finali' }, { v: 3, t: '3 tur', d: 'Tur sürprizleri, son tur çift puan' }, { v: 5, t: '5 tur', d: 'Uzun gece, bol sürpriz, bol iflas' }] },
    { key: 'kat', label: 'Sözler', def: 'karisik', items: [
      { v: 'karisik', t: 'Karışık', d: 'Dokuz kategorinin hepsi', ic: 'shuffle' }, { v: 'romantik', t: 'Romantik', d: 'Aşk sözleri, şarkılar, sevgili hâlleri', ic: 'heart' }, { v: 'klasik', t: 'Söz ustası', d: 'Atasözü, deyim, günlük laf', ic: 'book-open' }, { v: 'gezi', t: 'Gezelim', d: 'Yerler, yemekler, filmler', ic: 'map' }] },
    { key: 'tempo', label: 'Tempo', def: 'normal', items: [
      { v: 'rahat', t: 'Rahat', d: 'Bol süre, çay eşliğinde', ic: 'clock' }, { v: 'normal', t: 'Normal', d: 'Karar için 20 saniye', ic: 'timer' }, { v: 'hizli', t: 'Hızlı', d: 'Karar için 12 saniye', ic: 'zap' }] },
  ],
};
