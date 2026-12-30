// Çiz Bakalım bir kapışmadır: bölüm yok, kurallar “Meydan” ekranında seçilir.
import { h } from '../../core/util.js';
import { sayfa, rutbe, saniye } from './defter.js';
export const setup = {
  options: [
    { key: 'tur', label: 'Kaç resim?', def: 3, items: [
      { v: 2, t: '2’şer', d: 'Kahve molası, 4 dakika' }, { v: 3, t: '3’er', d: 'Tadında bir sergi, 7 dakika' }, { v: 5, t: '5’er', d: 'Büyük sergi, 12 dakika' }] },
    { key: 'seviye', label: 'Kelimeler', def: 'karma', items: [
      { v: 'kolay', t: 'Kolay', d: 'Kedi, ev, güneş: bol kahkaha', ic: 'smile' }, { v: 'karma', t: 'Karma', d: 'Biri kolay, biri orta, biri belalı', ic: 'palette' }, { v: 'zor', t: 'Zor', d: '“Trip atmak” nasıl çizilir?', ic: 'flame' }] },
    { key: 'sure', label: 'Çizim süresi', def: 80, items: [
      { v: 60, t: '60 sn', d: 'Hızlı eller', ic: 'zap' }, { v: 80, t: '80 sn', d: 'Dengeli', ic: 'timer' }, { v: 110, t: '110 sn', d: 'Keyfini çıkar', ic: 'clock' }] },
    { key: 'sabotaj', label: 'Tuzaklar', def: 'acik', items: [
      { v: 'acik', t: 'Tuzaklı', d: 'Ters el, göz bandı, deprem… fırlat!', ic: 'wand-sparkles' }, { v: 'kapali', t: 'Tuzaksız', d: 'Yalnız kalem konuşur', ic: 'lock' }] },
  ],
  /** Çiftin resim defteri ve hız rekoru */
  extra(el, { store }) {
    if (!document.querySelector('link[data-draw]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { draw: 1 } }));
    const n = sayfa(store.get('g/draw/defter')), r = rutbe(n), hz = store.get('g/draw/hizli'); if (!n && !hz) return;
    el.append(h('section.dz-dft', h('img', { src: new URL('../../../assets/games/draw/rozet.webp', import.meta.url).href, alt: '' }), h('div', h('b', r.ad), h('u', h('i', { style: { width: (r.ust ? Math.max(6, (n - r.alt) / (r.ust - r.alt) * 100) : 100) + '%' } })), h('small', `Defterinizde ${n} kelime` + (r.ust ? `, ${r.ust - n} kelime sonra ${r.sonra}` : '')), hz && h('small', `Hız rekoru: ${saniye(hz.sn)}, ${hz.ad} bildi`))));
  },
};
