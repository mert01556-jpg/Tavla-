// XOX kurulum ekranı: kaç el, hangi tempo.
export const setup = { options: [
  { key: 'tur', label: 'Kaç el alan kazanır?', def: 3, items: [{ v: 1, t: 'Tek el', d: 'Bir dakikalık hesap' }, { v: 3, t: '3 el', d: 'Üç dört dakikalık çekişme' }, { v: 5, t: '5 el', d: 'Uzun gece, büyük rövanş' }] },
  { key: 'tempo', label: 'Ne kadar düşünelim?', def: 'sakin', items: [{ v: 'sakin', t: 'Sakin', d: 'Her hamle 10 saniye', ic: 'moon' }, { v: 'hizli', t: 'Çabuk', d: 'Her hamle 5 saniye', ic: 'zap' }] },
] };
