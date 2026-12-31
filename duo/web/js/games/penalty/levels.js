// Penaltı Kapışması: kurulum seçenekleri (menü okur; hafif).
export const setup = {
  options: [
    { key: 'mod', label: 'Oyun', def: 'klasik', items: [{ v: 'klasik', t: 'Klasik', d: 'On bir metre, bir top, bir kaleci', ic: 'target' }, { v: 'kose', t: 'Köşe avı', d: 'Halkaları vur, 2 – 5 puan kap', ic: 'sparkles' }, { v: 'frikik', t: 'Frikik', d: 'Baraj var, falso şart. Uzaktan gol 2 puan', ic: 'wand-sparkles' }, { v: 'karma', t: 'Karma', d: 'Her tur başka oyun, son tur çift puan', ic: 'shuffle' }] },
    { key: 'atis', label: 'Kaçar atış?', def: 5, items: [{ v: 3, t: '3 atış', d: 'Çabucak' }, { v: 5, t: '5 atış', d: 'Tam seri, sonra altın gol' }, { v: 7, t: '7 atış', d: 'Uzun gece' }] },
    { key: 'guc', label: 'Özel hareketler', def: 'acik', items: [{ v: 'acik', t: 'Özel hareketli', d: 'Coşku topla: panenka, füze, dev eldiven…', ic: 'zap' }, { v: 'kapali', t: 'Sade atış', d: 'Yalnız sen, top ve kaleci', ic: 'hand' }] },
  ],
};
