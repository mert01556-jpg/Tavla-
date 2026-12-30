// Taş Sür kurulum ekranı: tahta boyu, maç uzunluğu ve ışık.
import { h } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
const V = new URL('../../../assets/games/tassur/', import.meta.url).href;
export const setup = {
  options: [
    { key: 'boy', label: 'Hangi tahta?', def: 'klasik', items: [{ v: 'klasik', t: 'Klasik', d: '8 sütun, altısını kilitleyen alır', ic: 'grid-2x2' }, { v: 'hizli', t: 'Hızlı', d: '6 sütun, dördünü kilitleyen alır', ic: 'zap' }] },
    { key: 'tur', label: 'Kaç el alan kazanır?', def: 2, items: [{ v: 1, t: 'Tek el', d: 'Bir limonata molası' }, { v: 2, t: '2 el', d: 'Üç elin ikisini alan' }, { v: 3, t: '3 el', d: 'Uzun öğleden sonra' }] },
  ],
  extra(el, api) {
    if (!document.querySelector('link[data-tassur]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { tassur: 1 } }));
    const bs = [['gunduz', 'Öğle güneşi'], ['aksam', 'Fener ışığı']].map(([v, t]) => h('button', { 'aria-label': t, dataset: { v }, style: { backgroundImage: `url(${V}kucuk-${v}.webp)` }, onclick: () => { audio.sfx('page'); haptic.tap(); api.set('tema', v); sec(v); } }, h('span', t))), sec = v => bs.forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    sec(api.params.tema || 'gunduz'); el.append(h('section', h('div.ts-tb', h('h4', 'Bahçe')), h('div.ts-tm', bs)));
  },
};
