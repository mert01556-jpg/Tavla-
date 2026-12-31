// Son Kat'ın kurulum ekranı: gece mi, tek oyun mu; zorluk; yarının kuralı, kral ve Rakip Defteri.
import { h, dayKey, ek } from '../../core/util.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { icon } from '../../core/ui.js';
import { OYUNLAR, KURALLAR } from './oyunlar.js';
import { defterSatir, ANAHTAR, anahtarlar } from './defter.js';
export const setup = {
  options: [
    { key: 'gece', label: 'Bu gece ne oynayalım?', def: 'tam', items: [{ v: 'tam', t: 'Tam gece', d: 'Altı kat ve büyük final, 15 dakika', ic: 'moon-star' }, { v: 'kisa', t: 'Kısa gece', d: 'Dört kat ve final, 7 dakika', ic: 'moon' }, { v: 'tek', t: 'Tek oyun', d: 'Sevdiğiniz kat oyunu, üçte iki', ic: 'zap' }] },
    { key: 'basamak', label: 'Ne kadar gergin olsun?', def: 'oto', items: [{ v: 'rahat', t: 'Rahat', d: 'Bütün katlar en kolay hâliyle', ic: 'leaf' }, { v: 'oto', t: 'Otelin seçimi', d: 'Geceler geçtikçe katlar zorlaşır', ic: 'trending-up' }, { v: 'sert', t: 'Sert', d: 'Çift hatlar, eksik bilgiler', ic: 'flame' }] },
  ],
  extra(el, api) {
    if (!document.querySelector('link[data-sonkat]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { sonkat: 1 } }));
    const on = (api.session.online ? '' : 'solo/'), al = k => api.store.get('g/sonkat/' + on + k), k = al('kayit') || {}, d = al('defter'), ben = api.session.side || 'A', ad = r => r === ben ? api.session.me?.name || 'Sen' : api.session.online ? api.session.partner?.name || 'Partnerin' : 'Bot', kutu = h('div.sk-kur');
    const bs = Object.entries(OYUNLAR).map(([v, x]) => h('button', { dataset: { v }, 'aria-pressed': 'false', onclick: () => { audio.sfx('page'); haptic.tap(); api.set('oyun', v); sec(); } }, icon(x.ic, 24), h('div', h('b', x.ad), h('small', x.kisa)))), oy = h('section', h('h4', 'Hangi oyun?'), h('div.sk-oyunlar', {}, bs)), lev = h('div.sk-levha'); const sec = () => bs.forEach(b => { const s = b.dataset.v === (api.params.oyun || 'sigorta'); b.classList.toggle('on', s); b.setAttribute('aria-pressed', s); });
    const satir = []; if (k.kral) satir.push(h('p', icon('crown', 16), ' Kral Dairesi: ', h('b', ad(k.kral.r)), k.kral.seri > 1 ? ` · ${k.kral.seri} gecedir` : '')); if (k.kural && KURALLAR[k.kural]) satir.push(h('p', 'Bu gecenin ev kuralı: ', h('b', KURALLAR[k.kural].ad), '. ' + KURALLAR[k.kural].d)); if (k.ilk && OYUNLAR[k.ilk]) satir.push(h('p', 'İlk kat: ', h('b', OYUNLAR[k.ilk].ad))); const ds = d ? defterSatir(d, ad, +dayKey().slice(-2)) : []; lev.append(h('h4', k.n ? `Pervane Oteli · ${k.n + 1}. geceniz` : 'Pervane Oteli'), ...(satir.length ? satir : [h('p', 'Asansör çalışıyor, sigortalar sayılı. Kazanan Kral Dairesi’nde uyur, kaybeden pijamayla çamaşırhaneye kayar.')]), ...(ds.length ? [h('p', h('b', 'Rakip Defteri')), ...ds.map(x => h('p', '· ' + x))] : []));
    const o = ben === 'A' ? 'B' : 'A', var_ = { [ben]: anahtarlar(d, ben), [o]: anahtarlar(d, o) }, not = h('p.sk-anot'), tab = h('div.sk-anahtar', {}, ANAHTAR.map((x, i) => { const a = var_[ben].includes(x), b = var_[o].includes(x), e = h('button', { class: (a || b ? 'var' : ''), 'aria-label': x[1], onclick: () => { audio.sfx('page'); haptic.tap(); tab.querySelector('.sec')?.classList.remove('sec'); e.classList.add('sec'); const n = Math.min(x[4], d?.[ben]?.[x[3]] || 0); not.replaceChildren(h('b', x[1]), ': ' + x[2] + '. ', a ? 'Sende var' : `Sende ${n}/${x[4]}`, b ? `, ${ek(ad(o), 'da')} aldı` : ''); } }, icon(x[0], 20), h('span', {}, h('i', { class: 'r' + ben + (a ? ' y' : '') }), h('i', { class: 'r' + o + (b ? ' y' : '') }))); return e; })), tablo = h('section', h('h4', `Anahtar tablosu · ${ad(ben)} ${var_[ben].length}, ${ad(o)} ${var_[o].length}`), tab, not);
    const ciz = () => { oy.hidden = api.params.gece !== 'tek'; lev.hidden = api.params.gece === 'tek'; }; kutu.append(lev, oy, tablo); el.append(kutu); sec(); ciz(); const eski = api.set; api.set = (x, v) => { eski(x, v); ciz(); }; return () => { api.set = eski; };
  },
};
