// Tahta takımları: her telefon kendi görünümünü seçer (oyunu etkilemez).
export const TAKIMLAR = [
  { id: 'sedef', ad: 'Sedef', d: 'Ceviz ve gül ağacı, sedef kakma' },
  { id: 'gece', ad: 'Gece', d: 'Lacivert çuha, gümüş ve altın' },
  { id: 'cini', ad: 'Çini', d: 'İznik mavisi, lale motifi' },
  { id: 'kahve', ad: 'Kahvehane', d: 'Yeşil çuha, eski usul' },
];
/** Masanın çevresi: her telefon kendi seçer */
export const MASALAR = [{ id: 'cardak', ad: 'Çardak', d: 'Denize karşı gün batımı' }, { id: 'kilim', ad: 'Kilim', d: 'Gece, lamba ışığı' }];
export const TEMA = {
  sedef: { zemin: { img: 'gul', renk: '#6a361b', koyu: .52 }, hane: ['sedef', 'padok'], cizgi: '#eadfc9', altin: '#d9a75c', cerceve: { img: 'ceviz', renk: '#7d4522', koyu: .5 }, bant: ['#efe6d4', '#2a120a', '#c98d47'], orta: '#eadfc9',
    pul: [{ ana: '#eaddc4', kenar: '#b89c72', halka: '#128fae', ic: '#f6eedd', desen: 'sedef' }, { ana: '#5c1026', kenar: '#3d0817', halka: '#f08bb8', ic: '#7d1c39', desen: 'gul' }], zar: ['#fbf5e6', '#1c1230'], tepsi: '#3b1c12' },
  gece: { zemin: { cuha: '#18225a' }, hane: ['gumus', 'mor'], cizgi: '#c9d8ff', altin: '#ffd27a', cerceve: { img: 'ceviz', renk: '#2f3468', koyu: .5 }, bant: ['#dfe8ff', '#0b1030', '#ffd27a'], orta: '#ffd27a',
    pul: [{ ana: '#4fc4e6', kenar: '#1c86b4', halka: '#e9fbff', ic: '#8fe6fa', desen: 'yildiz' }, { ana: '#ea6aa8', kenar: '#ad3573', halka: '#fff0f8', ic: '#ffa3cd', desen: 'yildiz' }], zar: ['#fff7e2', '#2a1a55'], tepsi: '#171f4d' },
  cini: { zemin: { sir: '#efe7d3' }, hane: ['kobalt', 'mercan'], cizgi: '#1c4b98', altin: '#c98f3c', cerceve: { img: 'ceviz', renk: '#1d4a93', koyu: .35 }, bant: ['#f4eddb', '#153a7c', '#d64a35'], orta: '#1c4b98',
    pul: [{ ana: '#1aa3b8', kenar: '#0d6f86', halka: '#f6efdd', ic: '#46c8d6', desen: 'lale' }, { ana: '#cf3f4c', kenar: '#8f2130', halka: '#f6efdd', ic: '#e9707a', desen: 'lale' }], zar: ['#fdf8ea', '#173f86'], tepsi: '#143468' },
  kahve: { zemin: { cuha: '#1f6446' }, hane: ['krem', 'tugla'], cizgi: '#f0e2bd', altin: '#d8a24a', cerceve: { img: 'zeytin', renk: '#a86a35', koyu: .35 }, bant: ['#f2e3be', '#5a2c12', '#8c2a22'], orta: '#f0e2bd',
    pul: [{ ana: '#f6efe0', kenar: '#d5c8ab', halka: '#2a9dbd', ic: '#ffffff', desen: 'halka' }, { ana: '#2b1a1c', kenar: '#150b0d', halka: '#ec7fb0', ic: '#43282c', desen: 'halka' }], zar: ['#fffdf4', '#121212'], tepsi: '#173f2e' },
};
