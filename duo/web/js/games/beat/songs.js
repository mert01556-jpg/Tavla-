// Şarkı listesi ve bölüm düzeni (menü de bunu okur; hafif kalsın).
export const ALBUMS = [
  { title: 'Kahve Molası', sub: 'Tahta çalgılar, yavaş tempo', color: '#ffc27a' },
  { title: 'Şehir Işıkları', sub: 'Kaydırmalar ve paslar', color: '#8fe0ff' },
  { title: 'Neon Rüya', sub: 'Çift basışlar başlıyor', color: '#c79bff' },
  { title: 'Kalp Çarpıntısı', sub: 'En hızlı üç parça', color: '#ff8fc4' },
];
/** c: kapak/sahne renkleri · real: eserin gerçek adı (Kevin MacLeod, incompetech.com, CC BY 4.0) */
export const SONGS = [
  { id: 'carefree', title: 'İlk Buluşma', real: 'Carefree', album: 0, bpm: 96, dur: 83, mood: 'Ukulele & marimba', c: ['#ffb36b', '#ff8fc4'] },
  { id: 'dreamer', title: 'Yıldızlara Fısıltı', real: 'Dreamer', album: 0, bpm: 100, dur: 79, mood: 'Piyano & fırça', c: ['#7f9cff', '#ffe7b0'] },
  { id: 'riley', title: 'Pazar Sabahı', real: 'Life of Riley', album: 0, bpm: 102, dur: 78, mood: 'Çan & gitar', c: ['#ffcf6e', '#ff9a7a'] },
  { id: 'wallpaper', title: 'Polaroid Günler', real: 'Wallpaper', album: 0, bpm: 93, dur: 85, mood: 'Sıcak synth', c: ['#6fa8ff', '#ff9fd0'] },
  { id: 'forecast', title: 'Asansörde İki Kişi', real: 'Local Forecast – Elevator', album: 1, bpm: 82, dur: 85, mood: 'Bossa caz', c: ['#ffd08a', '#c98bff'] },
  { id: 'glitter', title: 'Işıltı Yağmuru', real: 'Glitter Blast', album: 1, bpm: 100, dur: 79, mood: 'Çanlar & flüt', c: ['#8dffd8', '#b79bff'] },
  { id: 'beachfront', title: 'Sahil Şenliği', real: 'Beachfront Celebration', album: 1, bpm: 120, dur: 82, mood: 'Çelik davul', c: ['#ffb07a', '#5fd8d0'] },
  { id: 'disco', title: 'Disko Topu Altında', real: 'Disco con Tutti', album: 1, bpm: 115, dur: 86, mood: 'Disko orkestrası', c: ['#c08bff', '#ff8fc4'] },
  { id: 'nowhere', title: 'Bulutların Ötesi', real: 'Nowhere Land', album: 2, bpm: 120, dur: 82, mood: 'Parlak synth', c: ['#9fd0ff', '#ffc0e4'] },
  { id: 'newer', title: 'Neon Sahil Yolu', real: 'Newer Wave', album: 2, bpm: 110, dur: 81, mood: 'Synthwave', c: ['#ff6fb0', '#ffb468'] },
  { id: 'electro', title: 'Elektrikli Kalpler', real: 'Electrodoodle', album: 2, bpm: 120, dur: 82, mood: 'Elektro pop', c: ['#5ad7ff', '#ff5fa0'] },
  { id: 'tango', title: 'Elma Tangosu', real: 'Tango de Manzana', album: 3, bpm: 127, dur: 78, mood: 'Akordeon & keman', c: ['#ff6f7a', '#ffc27a'] },
  { id: 'polka', title: 'Piksel Polka', real: 'Pixel Peeker Polka – faster', album: 3, bpm: 145, dur: 81, mood: '8-bit neşe', c: ['#ff7fc0', '#7f9cff'] },
  { id: 'laser', title: 'Lazer Ufku', real: 'Neon Laser Horizon', album: 3, bpm: 160, dur: 86, mood: 'Hızlı elektronik', c: ['#6fdcf5', '#b06bff'] },
];
export const AUTHOR = 'Kevin MacLeod';
export const DIFFS = ['Kolay', 'Orta', 'Zor'];
export const ASSET = 'assets/games/beat/';
export const MARATHON = 14;               // renk/kapak dizini
// Albüm sırası: önce yeni albümün Kolay'ları, ardından Orta, eski albümün Zor'ları araya serpilir.
const by = a => SONGS.map((s, i) => i).filter(i => SONGS[i].album === a), row = (a, d) => by(a).map(i => ({ song: i, diff: d }));
export const SETS = [
  [...row(0, 0), ...row(0, 1)],
  [...row(1, 0), ...row(1, 1), ...row(0, 2)],
  [...row(2, 0), ...row(2, 1), ...row(1, 2)],
  [...row(3, 0), ...row(3, 1), ...row(2, 2), ...row(3, 2)],
  [0, 1, 2].map(diff => ({ marathon: true, diff })),
];
export const LEVELS = SETS.flat();        // LEVELS[n-1]
export const levelOf = (song, diff) => LEVELS.findIndex(l => l.song === song && l.diff === diff) + 1;
export const marathonLevel = diff => LEVELS.findIndex(l => l.marathon && l.diff === diff) + 1;
export const COVER = i => ASSET + 'art/c_' + (i === MARATHON ? 'marathon' : SONGS[i].id) + '.webp';
