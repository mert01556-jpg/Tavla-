// Dörtle kurulum ekranı: mod, maç uzunluğu ve tahta.
import { h } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
export const TAHTA = [['bahce', 'Gece Bahçesi'], ['kutup', 'Buz Kristali'], ['aksam', 'Gün Batımı']];
const V = new URL('../../../assets/games/four/', import.meta.url).href;

export const setup = {
  options: [
    { key: 'mod', label: 'Nasıl oynansın?', def: 'karma', items: [{ v: 'karma', t: 'Karma', d: 'Kaybeden yeni kural seçer', ic: 'shuffle' }, { v: 'klasik', t: 'Klasik', d: 'Saf akıl, dördü dizen alır', ic: 'grid-2x2' }, { v: 'guclu', t: 'Güçlü', d: 'Üç dizen güç taşı kazanır', ic: 'flame' }, { v: 'hizli', t: 'Hızlı', d: 'Her taş için yalnız 5 saniye', ic: 'zap' }] },
    { key: 'tur', label: 'Kaç el alan kazanır?', def: 3, items: [{ v: 1, t: 'Tek el', d: 'Bulaşık kimde, buradan çıkar' }, { v: 2, t: '2 el', d: 'Kısa, üç dakikalık çekişme' }, { v: 3, t: '3 el', d: 'Tam maç, geri dönüşe yer var' }, { v: 5, t: '5 el', d: 'Uzun gece, büyük hesap' }] },
  ],
  extra(el, api) {
    if (!document.querySelector('link[data-dortle]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { dortle: 1 } }));
    const bs = TAHTA.map(([v, t]) => h('button', { 'aria-label': t, dataset: { v }, style: { backgroundImage: `url(${V}kucuk-${v}.webp)` }, onclick: () => { audio.sfx('page'); haptic.tap(); api.set('tema', v); sec(v); } }, h('span', t))), sec = v => bs.forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    sec(api.params.tema || 'bahce'); el.append(h('section.dt-ts', h('div.dt-tb', h('h4', 'Tahta')), h('div.dt-tm', bs)));
  },
};
