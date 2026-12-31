// Pis Yedili bir kapışmadır: bölüm yok, kurallar “Meydan” ekranında seçilir. Mahalleden mahalleye değişen kurallar “Ev kuralları”nda.
import { h } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { icon } from '../../core/ui.js';

export const SIRT = [['yedi', 'Pis Yedi'], ['gazoz', 'Gazoz'], ['seksek', 'Seksek'], ['kedi', 'Kedi'], ['papatya', 'Papatya']];
export const ZEMIN = [['aksam', 'Akşamüstü', '#8a5fb8', '#4a3f86'], ['gece', 'Sokak lambası', '#3c4f9e', '#1f2c62'], ['gunduz', 'Öğle vakti', '#8d9be0', '#5a68b4']];
/** Tartışmalı kurallar: [anahtar, soru, varsayılan, seçenekler] */
export const EV = [
  ['yedi', '7 kaç kart çektirir?', 3, [[2, 'İki'], [3, 'Üç']]],
  ['yig', '7’ye 7 ile karşılık', 'acik', [['acik', 'Var, ceza büyür'], ['kapali', 'Yok, çekilir']]],
  ['pas', 'Bekleten kart', 'sekiz', [['sekiz', '8'], ['on', '10'], ['iki', '8 ve 10']]],
  ['as', 'As ne yapar?', 'bir', [['bir', 'Bir çektirir'], ['renk', 'Renk seçer'], ['yok', 'Düz kart']]],
  ['cek', 'Atacak kart yoksa', 'bir', [['bir', 'Bir kart çek'], ['bulana', 'Bulana kadar çek']]],
  ['tek', '“Tek!” demek', 'acik', [['acik', 'Unutan iki çeker'], ['kapali', 'Gerek yok']]],
];

export const setup = {
  options: [
    { key: 'tarz', label: 'Nasıl oynansın?', def: 'hizli', items: [{ v: 'hizli', t: 'Hızlı el', d: 'Beşer kart, elini bitiren kazanır', ic: 'zap' }, { v: 'mac', t: 'Mahalle maçı', d: 'Yedişer kart. Karşında kalan kartlar sana puan', ic: 'award' }, { v: 'cezali', t: 'Cezalı', d: '7 ile As birbirine eklenir, ceza dağ olur. Bir kez Rövanş: ikiniz de çekersiniz', ic: 'flame' }] },
    { key: 'uzun', label: 'Ne kadar sürsün?', def: 1, items: [{ v: 1, t: 'Kısa', d: 'Tek el ya da 100 puan' }, { v: 2, t: 'Orta', d: '2 el ya da 150 puan alan' }, { v: 3, t: 'Uzun', d: '3 el ya da 250 puan alan' }] },
  ],
  extra(el, api) {
    if (!document.querySelector('link[data-yedili]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { yedili: 1 } }));
    const P = api.params, tik = (key, v) => { audio.sfx('page'); haptic.tap(); api.set(key, v); }, bolum = (baslik, key, liste, yuz) => { const bs = liste.map(x => h('button', { 'aria-label': x[1], dataset: { v: x[0] }, onclick: () => { tik(key, x[0]); sec(x[0]); } }, yuz(x), h('span', x[1]))), sec = v => bs.forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); sec(P[key] || liste[0][0]); return h('section.yd-sec', h('h4', baslik), h('div.yd-sr', { class: key }, bs)); };
    // ev kuralları: kapalı durur, başlığında kaç şeyin değiştiği yazar
    const ozet = h('small'), kutu = h('div'), ev = h('section.yd-ev', h('button', { 'aria-expanded': 'false', onclick: e => { const a = ev.classList.toggle('ac'); e.currentTarget.setAttribute('aria-expanded', a); audio.sfx('tap'); } }, icon('house', 20), h('span', 'Ev kuralları', ozet), icon('chevron-down', 20)), kutu), yaz = () => { const n = EV.filter(([k, , d]) => P[k] != null && String(P[k]) !== String(d)).length; ozet.textContent = n ? `${n} kural sizin mahalleden` : 'En yaygın kurallar seçili'; };
    kutu.append(...EV.map(([key, soru, def, l]) => { const bs = l.map(([v, t]) => h('button', { onclick: () => { P[key] = v; tik(key, v); sec(v); yaz(); } }, t)), sec = v => bs.forEach((b, i) => { const on = String(l[i][0]) === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); sec(P[key] ?? def); return h('div.yd-kr', h('p', soru), h('div', bs)); })); yaz();
    el.append(h('div.yd-sec', ev), bolum('Kâğıtların sırtı', 'sirt', SIRT, x => h('i.yd-sirt', { style: { backgroundPosition: `${SIRT.indexOf(x) * 25}% 0` } })), bolum('Sokak', 'zemin', ZEMIN, x => h('i.yd-zem', { style: { '--a': x[2], '--b': x[3], '--i': ZEMIN.indexOf(x) } }, icon('check', 18))));
  },
};
