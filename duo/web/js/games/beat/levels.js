// Kalp Ritmi bölüm listesi + şarkı seçme ekranı.
import { ALBUMS, SETS, SONGS, DIFFS } from './songs.js';
export const NEW = { 1: 'Yeni: uzun notalar', 5: 'Yeni: 3 sütun', 9: 'Yeni: paslar', 13: 'Yeni: kaydırmalar', 17: 'Yeni: hızlı akış', 27: 'Yeni: çift basış', 43: 'Bitmeyen potpuri' };
let n = 0;
export const chapters = SETS.map((set, i) => {
  const a = ALBUMS[i] || { title: 'Kalp Maratonu', sub: 'Kalbiniz dayandığı kadar', color: '#ffd27a' };
  return { title: a.title, sub: a.sub, color: a.color, needStars: 0, levels: set.map(l => { n++; return { title: l.marathon ? 'Maraton' : SONGS[l.song].title, tag: NEW[n] || DIFFS[l.diff] }; }) };
});
export function renderMenu(el, api) { let off, dead; import('./menu.js').then(m => { if (!dead) off = m.render(el, api); }).catch(e => console.error(e)); return () => { dead = true; off?.(); }; }
