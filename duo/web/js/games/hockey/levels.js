// Masa Hokeyi: kurulum seçenekleri (menü okur; hafif).
export const setup = {
  options: [
    { key: 'hedef', label: 'Kaç gol?', def: 7, items: [{ v: 5, t: '5 gol', d: 'Kısa ve sert' }, { v: 7, t: '7 gol', d: 'Tam kıvamında' }, { v: 9, t: '9 gol', d: 'Nefes meselesi' }] },
    { key: 'tur', label: 'Tur', def: 1, items: [{ v: 1, t: 'Tek tur', d: 'İlk ulaşan kazanır' }, { v: 3, t: '2 tur alan', d: 'En çok üç tur oynanır' }] },
    { key: 'guc', label: 'Buzdaki güçler', def: 'acik', items: [{ v: 'acik', t: 'Güçler açık', d: 'Cebe at, tam zamanında kullan', ic: 'zap' }, { v: 'kapali', t: 'Güçler kapalı', d: 'Yalnız el hızı', ic: 'hand' }] },
    { key: 'sahne', label: 'Sahne', def: 'kutup', items: [{ v: 'kutup', t: 'Kutup', d: 'Engelsiz, kaygan buz', ic: 'sparkles' }, { v: 'sehir', t: 'Şehir', d: 'Tamponlar diski fırlatır', ic: 'zap' }, { v: 'lav', t: 'Lav', d: 'Yan akıntılar diski sürükler', ic: 'flame' }, { v: 'uzay', t: 'Uzay', d: 'Kara delik yolu büker', ic: 'rocket' }] },
  ],
};
