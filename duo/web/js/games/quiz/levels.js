// Bilgi Düellosu bir kapışmadır: bölüm yok, kurallar “Meydan” ekranında seçilir.
export const setup = {
  options: [
    { key: 'uzunluk', label: 'Ne kadar sürsün?', def: 'normal', items: [
      { v: 'kisa', t: 'Kısa', d: '7 soru, bir çay molası' }, { v: 'normal', t: 'Normal', d: '13 soru, tadında bir düello' }, { v: 'uzun', t: 'Uzun', d: '21 soru, beş raunt, tam gösteri' }] },
    { key: 'kat', label: 'Konular', def: 'duello', items: [
      { v: 'duello', t: 'Kategori düellosu', d: 'Her raunt ikiniz de konu seçer, hızlı olanınki gelir', ic: 'swords' }, { v: 'karisik', t: 'Karışık', d: 'Konular sırayla ve sürprizli gelir', ic: 'shuffle' }] },
    { key: 'seviye', label: 'Sorular', def: 'karma', items: [
      { v: 'kolay', t: 'Kolay', d: 'Isınmalık, bol doğru cevap', ic: 'lightbulb' }, { v: 'karma', t: 'Karma', d: 'Kolay başlar, raunt sonunda zorlaşır', ic: 'sparkles' }, { v: 'zor', t: 'Zor', d: 'Bilgi yarışması kurtlarına', ic: 'flame' }] },
    { key: 'joker', label: 'Jokerler', def: 'acik', items: [
      { v: 'acik', t: 'Açık', d: 'Dondur, karıştır, sis, çal, yarı yarıya', ic: 'sparkles' }, { v: 'kapali', t: 'Kapalı', d: 'Yalnız bilgi ve hız konuşur', ic: 'lock' }] },
  ],
};
