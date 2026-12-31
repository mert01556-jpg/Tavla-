// İsim Şehir bir kapışmadır: bölüm yok, kurallar ve sütunlar “Meydan” ekranında seçilir.
import { h } from '../../core/util.js';
import { KATLAR, HAZIR, EN_AZ, EN_COK, kategoriler } from './kat.js';
import { kIkon } from './ikon.js';

export const setup = {
  options: [
    { key: 'tur', label: 'Kaç el?', def: 3, items: [{ v: 3, t: '3 el', d: 'Bir çay içimlik, 8 dakika' }, { v: 5, t: '5 el', d: 'Tam teneffüs, 13 dakika' }] },
    { key: 'hiz', label: 'Kalem hızı', def: 'normal', items: [
      { v: 'rahat', t: 'Rahat', d: 'Sütun başına 20 saniye', ic: 'smile' }, { v: 'normal', t: 'Normal', d: 'Sütun başına 14 saniye', ic: 'pencil' }, { v: 'hizli', t: 'Hızlı', d: 'Sütun başına 9 saniye, parmaklar yansın', ic: 'flame' }] },
    { key: 'surpriz', label: 'El sürprizleri', def: 'acik', items: [
      { v: 'acik', t: 'Sürprizli', d: 'İkinci elden başlar', ic: 'sparkles' }, { v: 'dolu', t: 'Dolu dolu', d: 'Daha ilk elden başlar', ic: 'flame' }, { v: 'kapali', t: 'Sürprizsiz', d: 'Dededen kalma usul, süs yok', ic: 'notebook-pen' }] },
  ],
  /** Sütun seçimi ve çiftin kendi sözlüğü */
  extra(el, api) {
    const { ui, store } = api, link = h('link', { rel: 'stylesheet', href: new URL('./kurulum.css', import.meta.url).href }); el.append(link);
    const say = h('small'), liste = h('div.nmk-l'), hazir = h('div.nmk-h'), soz = h('div.nmk-s'), kutu = h('section.du-op.nmk', h('div.du-ol', h('h4', 'Sütunlar'), say), hazir, liste, soz); el.append(kutu);
    const yaz = l => { api.set('kat', KATLAR.map(k => k.id).filter(k => l.includes(k))); ciz(); };
    function ciz() {
      const l = kategoriler(api.params); say.textContent = `${l.length} sütun seçili (en az ${EN_AZ}, en çok ${EN_COK})`;
      hazir.replaceChildren(...HAZIR.map(x => { const on = x.l.length === l.length && x.l.every(k => l.includes(k)); return h('button', { class: on ? 'on' : '', 'aria-pressed': on, onclick: () => yaz(x.l) }, h('b', x.t), h('small', x.d)); }));
      liste.replaceChildren(...KATLAR.map(k => { const on = l.includes(k.id); return h('button', { class: on ? 'on' : '', style: { '--k': k.renk }, 'aria-pressed': on, onclick: () => {
        if (on && l.length <= EN_AZ) return ui.toast(`En az ${EN_AZ} sütun kalsın`, { ic: 'info' }); if (!on && l.length >= EN_COK) return ui.toast(`En çok ${EN_COK} sütun sığar`, { ic: 'info' }); yaz(on ? l.filter(x => x !== k.id) : [...l, k.id]); } }, kIkon(k.id, 20), h('span', k.ad)); }));
      const n = KATLAR.reduce((a, k) => a + Object.keys(store.get(`g/names/soz/${k.id}`, {}) || {}).length, 0);
      soz.replaceChildren(...(n ? [h('button', { onclick: ac }, ui.icon('book-open', 20), h('span', h('b', 'Sizin sözlüğünüz'), h('small', `Birbirinize onaylattığınız ${n} kelime artık geçerli`)), ui.icon('chevron-right', 20))] : []));
    }
    function ac() {
      ui.sheet((s, close) => { const g = h('div.scroll.nmk-soz'); const doldur = () => { const sat = KATLAR.map(k => [k, store.get(`g/names/soz/${k.id}`, {}) || {}]).filter(x => Object.keys(x[1]).length);
        g.replaceChildren(...(sat.length ? sat.map(([k, o]) => h('div', h('h4', kIkon(k.id, 18), k.ad), h('div', Object.keys(o).map(a => h('button', { 'aria-label': `Sil: ${o[a]}`, onclick: () => { const y = { ...store.get(`g/names/soz/${k.id}`, {}) }; delete y[a]; store.set(`g/names/soz/${k.id}`, y); doldur(); ciz(); } }, o[a], ui.icon('x', 14)))))) : [h('p.dim', 'Sözlük boşaldı. Yeni uydurmalar bekleniyor.')])); }; doldur();
        return [h('h3', 'Sizin sözlüğünüz'), h('p.dim', '“Var öyle bir şey” dediğiniz kelimeler. Pişman olduğunuzu silebilirsiniz.'), g, ui.btn('Tamam', () => close(), { cls: 'cyan block' })]; });
    }
    ciz(); return store.on('setup/names', (v, uzak) => uzak && setTimeout(ciz, 0));
  },
};
