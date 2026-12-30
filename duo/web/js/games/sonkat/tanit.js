// İki saniyelik canlı tanıtım: kat kartında oyunun kuralını gösteren küçük sahne. HTML parçaları, yalnız transform/opacity canlanır (stil: kart.css).
// Yeni oyun: TANIT.<id> = () => düğüm. Yoksa kartta yalnız cümle görünür.
import { h } from '../../core/util.js';
const V = new URL('../../../assets/games/sonkat/oda/', import.meta.url).href;
const D = new URL('../../../assets/games/sonkat/doku/', import.meta.url).href;
export const kartStil = () => { if (!document.querySelector('link[data-sonkat-kart]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./kart.css', import.meta.url).href, dataset: { sonkatKart: 1 } })); };
/** simge.webp hücresi: 0 taş, 1 kâğıt, 2 makas, 3 bavul */
export const simge = (i, k = '') => h('i.kt-s' + k, { style: { backgroundImage: `url(${V}simge.webp)`, backgroundPosition: `${i * 33.333}% 0` } });
/** kart.webp hücresi: 0 arka, 1 papaz, 2 anahtar … */
const kart = (i, k = '') => h('i.kt-k' + k, { style: { backgroundImage: `url(${V}kart.webp)`, backgroundPosition: `${(i % 4) * 33.333}% ${(i / 4 | 0) * 100}%` } });
export const TANIT = {
  papaz: () => h('div.kt.kt-papaz', {}, h('div', kart(0)), h('div', kart(0)), h('div.c', kart(1, '.on'), kart(0, '.ar')), h('div', kart(0)), h('b', simge(1))),
  cek: () => h('div.kt.kt-cek', {}, h('span.ra', simge(0, '.x'), simge(1)), h('em'), h('span.rb', simge(2, '.y'), simge(0))),
  davul: () => h('div.kt.kt-davul', {}, h('span', h('i', { style: { backgroundImage: `url(${D}guve.webp)` } }), h('i', { style: { backgroundImage: `url(${D}guve.webp)` } })), h('p', h('b')), h('em', 'KOŞ'), h('em.d', 'DUR')),
  cam: () => h('div.kt.kt-cam', {}, [0, 1, 2].map(i => h('span', [0, 1].map(j => h('i', { class: i === 1 && j ? 'k' : '', style: { backgroundImage: `url(${D}cam.webp)` } }, i === 1 && j ? h('u', { style: { backgroundImage: `url(${D}catlak.webp)` } }) : '')))), h('b')),
  bavul: () => h('div.kt.kt-bavul', {}, h('span.ra', h('u', '+1'), h('u', '+1')), h('div', simge(3)), h('span.rb'), h('em')),
};
kartStil();
export const tanit = id => TANIT[id]?.() || null;
