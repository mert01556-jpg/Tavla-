// Pişti bir kapışmadır: bölüm yok, kurallar “Meydan” ekranında seçilir.
import { h } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { icon } from '../../core/ui.js';

export const SIRT = [['lale', 'Lale'], ['cini', 'Çini'], ['kilim', 'Kilim'], ['kalp', 'İki Kalp'], ['gece', 'Ay Işığı']];
export const ORTU = [['yesil', 'Zümrüt', '#1a7c52'], ['bordo', 'Nar', '#8e1f38'], ['gece', 'Gece', '#26358a']];

export const setup = {
  options: [
    { key: 'hedef', label: 'Ne kadar sürsün?', def: 51, items: [{ v: 1, t: 'Tek el', d: 'Tek dağıtımda hızlı hesaplaşma' }, { v: 51, t: 'Kısa', d: 'Klasikte 51, hilelide 101 puan' }, { v: 101, t: 'Orta', d: 'Klasikte 101, hilelide 201 puan' }, { v: 151, t: 'Uzun', d: 'Klasikte 151, hilelide 301 puan' }] },
    { key: 'tarz', label: 'Nasıl oynansın?', def: 'klasik', items: [{ v: 'klasik', t: 'Klasik', d: 'Eşini at, yeri topla', ic: 'layers' }, { v: 'hileli', t: 'Hileli', d: 'Kartı kapalı atıp “Eşi bende” diyebilirsin. İnanmayan “Yalan!” der', ic: 'eye-off' }, { v: 'kahve', t: 'Kahvehane', d: 'Hile serbest. Her elin ayrı kuralı var, geride kalan seçer', ic: 'dices' }] },
    { key: 'yardim', label: 'Hafıza yardımı', def: 'acik', items: [{ v: 'acik', t: 'Yardımlı', d: 'Çıkanlar sayılır, alan kart parlar', ic: 'lightbulb' }, { v: 'kapali', t: 'Yardımsız', d: 'Her şey aklında; unutan yanar', ic: 'flame' }] },
  ],
  extra(el, api) {
    if (!document.querySelector('link[data-pisti]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { pisti: 1 } }));
    const P = api.params, bolum = (baslik, key, def, liste, yuz) => { const bs = liste.map(x => h('button', { 'aria-label': x[1], 'aria-pressed': 'false', dataset: { v: x[0] }, onclick: () => { audio.sfx('page'); haptic.tap(); api.set(key, x[0]); sec(x[0]); } }, yuz(x), h('span', x[1]))), sec = v => bs.forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); sec(P[key] || def); return h('section.ps-sec', h('h4', baslik), h('div.ps-sr', { class: key }, bs)); };
    el.append(bolum('Kâğıtların sırtı', 'sirt', 'lale', SIRT, (x) => h('i.ps-sirt', { style: { backgroundPosition: `${SIRT.indexOf(x) * 25}% 0` } })), bolum('Masa örtüsü', 'ortu', 'yesil', ORTU, x => h('i.ps-ortu', { style: { '--k': x[2] } }, icon('check', 18))));
  },
};
