// Araç boyaları. price 0 = baştan açık. A camgöbeği, B pembe kimliğini alt ışık ve bağ üzerinden korur.
// c: ana renk · c2: eğimde dönen renk (sedefli geçiş) · m: metalik · r: pürüz · pat: desen · trim: jant rengi · glow: alt ışık (yoksa oyuncu rengi)
export const SKINS = [
  { id: 'okyanus', name: 'Okyanus', price: 0, c: '#0c78d8', c2: '#4b5cff', m: .62, r: .26, rim: '#aab6cc' },
  { id: 'gul', name: 'Gül Kurusu', price: 0, c: '#e23a80', c2: '#a04cff', m: .6, r: .26, rim: '#c9b6c6' },
  { id: 'inci', name: 'İnci', price: 150, c: '#dfe6f5', c2: '#ffb9dd', m: .35, r: .22, rim: '#6d7690' },
  { id: 'gece', name: 'Gece Mavisi', price: 180, c: '#0c1746', c2: '#27c4e8', m: .7, r: .2, rim: '#39d0f0' },
  { id: 'gunbatimi', name: 'Gün Batımı', price: 260, c: '#ff6a2e', c2: '#d6249a', m: .55, r: .26, rim: '#ffd0a0', pat: 'fade', p: '#7a1f9c' },
  { id: 'zumrut', name: 'Zümrüt', price: 260, c: '#0a8f6c', c2: '#2fd0ff', m: .68, r: .24, rim: '#c8e8d8' },
  { id: 'kiraz', name: 'Kiraz Şeridi', price: 320, c: '#b5122e', c2: '#ff4a3a', m: .5, r: .2, rim: '#d8d8e0', pat: 'stripe', p: '#fff2ee' },
  { id: 'lavanta', name: 'Lavanta', price: 320, c: '#9a7bff', c2: '#ff9ad8', m: .5, r: .26, rim: '#f0e6ff' },
  { id: 'kalpli', name: 'Kalp Rotası', price: 420, c: '#f4f0fa', c2: '#ffd0ea', m: .25, r: .22, rim: '#ff7fb8', pat: 'heart', p: '#ff4f98' },
  { id: 'karbon', name: 'Karbon', price: 480, c: '#15171f', c2: '#3a4664', m: .55, r: .32, rim: '#ffcf6e', pat: 'carbon', p: '#ffcf6e' },
  { id: 'devre', name: 'Neon Devre', price: 600, c: '#0b0f24', c2: '#1a2c78', m: .6, r: .22, rim: '#46e6ff', pat: 'neon', p: '#3fe4ff' },
  { id: 'altin', name: 'Altın Bağ', price: 900, c: '#d99a2b', c2: '#ffdf8a', m: .85, r: .2, rim: '#fff0c8' },
];
export const skinById = id => SKINS.find(s => s.id === id);
export const DEFAULT = { A: 'okyanus', B: 'gul' };
/** Oyuncunun seçili boyası; get: progress.get ya da store okuyucusu */
export const skinOf = (get, role) => skinById(get('skin' + role, DEFAULT[role])) || skinById(DEFAULT[role]);
export const owns = (get, id) => skinById(id)?.price === 0 || !!get('own/' + id, 0);
