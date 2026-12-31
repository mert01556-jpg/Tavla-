// Okey bir kapışmadır: bölüm yok, kurallar “Meydan” ekranında seçilir.
import { h } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { icon } from '../../core/ui.js';
import { yonSecici } from '../../core/yon.js';
import { gameById } from '../registry.js';

export const TASLAR = [['kemik', 'Fildişi', '#f6ead0', '#c98a4c', '#cf1f2b'], ['sedef', 'Sedef', '#e6eef2', '#3f9aa8', '#1459c9'], ['gul', 'Gül Kurusu', '#fbdfda', '#c4567c', '#b3225a'], ['gece', 'Gece', '#2b3160', '#d9a34a', '#ffd27a']];
export const CUHA = [['yesil', 'Zümrüt', '#1a7c52'], ['bordo', 'Nar', '#8e1f38'], ['gece', 'Gece', '#26358a']];

export const setup = {
  options: [
    { key: 'hedef', label: 'Kaçtan geri?', def: 6, items: [{ v: 1, t: 'Tek el', d: 'Bir el, bir kazanan' }, { v: 6, t: '6 puan', d: 'Üç dört el; tatlı bir hesaplaşma' }, { v: 10, t: '10 puan', d: 'Orta boy masa, geri dönüşlere yer var' }, { v: 20, t: '20 puan', d: 'Kahvehane usulü, uzun gece' }] },
    { key: 'kat', label: 'Eli katlama', def: 'acik', items: [{ v: 'acik', t: 'Katlamalı', d: 'Eline güvenen ×2 ister; partner kabul eder ya da çekilir. Blöf serbest', ic: 'flame' }, { v: 'kapali', t: 'Katlamasız', d: 'Klasik okey, sade hesap', ic: 'layers' }] },
    { key: 'yardim', label: 'Istaka yardımı', def: 'acik', items: [{ v: 'acik', t: 'Yardımlı', d: 'Gruplar parlar, bitebilince haber verir', ic: 'lightbulb' }, { v: 'kapali', t: 'Yardımsız', d: 'Kendin say, kendin bitir. Yanlış bitiş 1 puan götürür', ic: 'eye-off' }] },
    { key: 'sure', label: 'Hamle süresi', def: 30, items: [{ v: 20, t: '20 sn', d: 'Şimşek: düşünen kaybeder', ic: 'zap' }, { v: 30, t: '30 sn', d: 'Tadında bir tempo', ic: 'timer' }, { v: 60, t: '60 sn', d: 'Çay eşliğinde, acelesiz', ic: 'clock' }] },
  ],
  extra(el, api) {
    if (!document.querySelector('link[data-okey]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { okey: 1 } }));
    const P = api.params, bolum = (baslik, key, def, liste, yuz) => { const bs = liste.map(x => h('button', { 'aria-label': x[1], 'aria-pressed': 'false', dataset: { v: x[0] }, onclick: () => { audio.sfx('page'); haptic.tap(); api.set(key, x[0]); sec(x[0]); } }, yuz(x), h('span', x[1]))), sec = v => bs.forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); sec(P[key] || def); return h('section.oky-sec', h('h4', baslik), h('div.oky-sr', { class: key }, bs)); };
    const ys = yonSecici(gameById('okey')); if (ys) el.append(ys);
    el.append(bolum('Taş takımı', 'taslar', 'kemik', TASLAR, x => h('i.oky-ts', { style: { '--y': x[2], '--a': x[3], '--n': x[4] } }, h('b', '8'))), bolum('Çuha', 'cuha', 'yesil', CUHA, x => h('i.oky-cu', { style: { '--k': x[2] } }, icon('check', 18))));
  },
};
