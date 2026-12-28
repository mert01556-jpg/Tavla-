// Logo (canlı metin: her çözünürlükte net) ve iki telefonlu kahraman görseli
import { h } from '../core/util.js';
export function logo() { return h('div.logo', { role: 'img', 'aria-label': 'DUO: Kalpten Kalbe' }, h('div.lg-1', ['D', 'U', 'O'].map((c, i) => h('span', { style: { '--i': i }, dataset: { t: c } }, c))), h('div.lg-2', { dataset: { t: 'Kalpten Kalbe' } }, 'Kalpten Kalbe')); }
export function heroArt() { const im = h('img', { src: 'assets/art/hero.webp', alt: '', draggable: false }), el = h('div.hero-art', im); im.onerror = () => el.classList.add('none'); return el; }
