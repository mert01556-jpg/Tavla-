import { h } from '../../core/util.js';
import { local } from '../../core/store.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
export const setup = {
  options: [
    { key: 'tip', label: 'Oyun', def: '8', items: [{ v: '8', t: '8 Top', d: 'Grubunu bitir, siyahı söylediğin cebe yolla', ic: 'target' }, { v: '9', t: '9 Top', d: 'Hep en küçük sayıya vur; 9’u cebe atan alır. Hızlı biter', ic: 'zap' }, { v: 'h', t: 'Hüner', d: 'Aynı numarayı ikiniz de tek vuruşta deneyin', ic: 'wand-sparkles' }] },
    { key: 'tur', label: 'Kaç el?', def: 3, items: [{ v: 1, t: 'Tek el', d: 'Hüner modunda 4 numara' }, { v: 3, t: '3 el', d: 'İki el alan kazanır; Hüner’de 8 numara' }, { v: 5, t: '5 el', d: 'Üç el alan kazanır; Hüner’de 12 numara' }] },
    { key: 'nisan', label: 'Nişan çizgisi', def: 'normal', items: [{ v: 'uzun', t: 'Uzun', d: 'Topun yolu ve bant dönüşü görünür' }, { v: 'normal', t: 'Normal', d: 'Topun gideceği yön görünür' }, { v: 'usta', t: 'Usta', d: 'Yalnız ıstakanın ucu: açıyı sen gör' }] },
    { key: 'muz', label: 'Muziplik', def: 'acik', items: [{ v: 'acik', t: 'Muziplik serbest', d: 'Sıra ondayken öpücük at, ışığı kıs, kediyi sal', ic: 'smile' }, { v: 'kapali', t: 'Muziplik yok', d: 'Yalnız bilardo', ic: 'target' }] },
  ],
  /** Istaka ve çuha: her telefon kendi seçer; ıstakanı partnerin de görür */
  async extra(el) {
    if (!document.querySelector('link[data-pool]')) document.head.append(h('link', { rel: 'stylesheet', href: 'js/games/pool/style.css', dataset: { pool: 1 } }));
    const { ISTAKALAR, istakaResim } = await import('./istaka.js'); if (!el.isConnected && !el.parentNode) return;
    const sec = (anahtar, def, l, ciz, ad, cls) => { let s = local.get(anahtar, def); const ac = h('small'), k = h('div.plk-l', { class: cls, role: 'radiogroup', 'aria-label': ad }, l.map(t => h('button.plk', { role: 'radio', dataset: { id: t.id }, onclick: () => { if (s === t.id) return; s = t.id; local.set(anahtar, s); audio.sfx('tick'); haptic.tap(); cek(); } }, ciz(t), h('b', t.ad)))); const cek = () => { k.querySelectorAll('button').forEach(b => { const on = b.dataset.id === s; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); ac.textContent = l.find(t => t.id === s)?.d || ''; }; cek(); return h('section.plk-s', h('div.plk-b', h('h4', ad), ac), k); };
    el.append(sec('pool/istaka', 'akca', ISTAKALAR, t => h('i.ist', { style: { backgroundImage: `url(${istakaResim(t.id)})` } }), 'Senin ıstakan', 'ist'),
      sec('pool/cuha', 'yesil', [{ id: 'yesil', ad: 'Zümrüt', d: 'Klasik salon yeşili' }, { id: 'lacivert', ad: 'Gece', d: 'Turnuva mavisi' }, { id: 'bordo', ad: 'Nar', d: 'Aşk masası' }], t => h('i.cuh', { class: t.id }), 'Masanın çuhası', 'cuh'));
  },
};
