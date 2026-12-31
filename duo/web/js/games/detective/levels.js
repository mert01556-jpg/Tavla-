// 50 dosya, 5 bölüm. Başlıklar cases/index.js dosyasından gelir (build-index.mjs üretir).
import CASES from './cases/index.js';
const B = [
  ['İlk Dosyalar', 'Rozet yeni, merak taze', '#e8b765', 0], ['Derin Sular', 'Sahilde kimse masum görünmez', '#6fc9d8', 10], ['İpek ve Yalan', 'Dikişler birbirine benzemeye başlıyor', '#e58aa8', 24],
  ['Kapalı Kapılar', 'Eski bir yangının kokusu', '#b69cf0', 40], ['Son Prova', 'Terzi iğnesini kaldırdı', '#f0805f', 58],
];
export const chapters = B.map(([title, sub, color, needStars], i) => ({ title, sub, color, needStars, levels: CASES.slice(i * 10, i * 10 + 10).map(c => ({ title: c.title, tag: c.tag })) }));
/** Dosya arşivi (menu.js gerektiğinde yüklenir) */
export function renderMenu(el, api) { let un, dead; import('./menu.js').then(m => { if (!dead && el.isConnected) un = m.render(el, api, chapters, CASES); }).catch(e => console.error(e)); return () => { dead = true; un?.(); }; }
