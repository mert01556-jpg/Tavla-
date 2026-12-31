// Çizenin tezgâhı: alet kutusu, boya paleti, boy, geri al, temizle.
import { h } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import { ALET, ALET_AD, RENK, RENK_AD, renkCoz } from './tuval.js';
import { aletCiz } from './gorsel.js';
export function createAlet(ctx, root, { sec, geri, sil, tema }) {
  const d = { k: 'kalem', c: 0, s: 1 }; let kilit = null, kur_ = 0; const tuv = {}, dug = {}, boya = [];
  const kutu = h('div.dz-kutu', ALET.map(a => { const c = tuv[a] = h('canvas'); return dug[a] = h('button.dz-al', { 'aria-label': ALET_AD[a], dataset: { k: a }, onclick: () => { if (kilit === 'dev' && (a === 'kalem' || a === 'kova')) return ctx.audio.sfx('bad', { vol: .4 }); d.k = a; ctx.audio.sfx('pop', { vol: .6, pitch: 1.1 }); ctx.haptic(8); yaz(); } }, c); }), h('button.dz-ge', { 'aria-label': 'Geri al', onclick: () => { ctx.audio.sfx('swoosh', { vol: .5 }); ctx.haptic(8); geri(); } }, icon('undo-2', 24)));
  const boy = h('button.dz-by', { 'aria-label': 'Kalınlık', onclick: () => { if (kilit === 'dev') return ctx.audio.sfx('bad', { vol: .4 }); d.s = (d.s + 1) % 3; ctx.audio.sfx('tick'); ctx.haptic(6); yaz(); } }, h('i'));
  const sl = h('button.dz-sl', { 'aria-label': 'Kâğıdı temizle', onclick: () => { if (performance.now() - kur_ < 1800) { kur_ = 0; sl.classList.remove('emin'); ctx.audio.sfx('page'); ctx.haptic([10, 30, 10]); sil(); } else { kur_ = performance.now(); sl.classList.add('emin'); ctx.audio.sfx('tick'); setTimeout(() => sl.classList.remove('emin'), 1800); } } }, icon('trash-2', 21), h('small', 'Emin?'));
  const pal = h('div.dz-pal', RENK.map((r, i) => boya[i] = h('button.dz-bo', { 'aria-label': RENK_AD[i], style: { '--i': i }, onclick: () => { d.c = i; if (d.k === 'silgi') d.k = 'kalem'; if (kilit === 'dev' && d.k === 'kalem') d.k = 'firca'; ctx.audio.sfx('pop', { vol: .5, pitch: .9 + i * .03 }); ctx.haptic(7); yaz(); } }, h('i'))));
  pal.insertBefore(boy, boya[7]); pal.append(sl); const el = h('div.dz-tezgah', kutu, pal); root.append(el);
  function yaz() { const t = tema(); boya.forEach((b, i) => { b.style.setProperty('--r', renkCoz(i, t)); b.classList.toggle('on', i === d.c && d.k !== 'silgi'); }); for (const a of ALET) { aletCiz(tuv[a], a, renkCoz(d.c, t)); dug[a].classList.toggle('on', a === d.k); } boy.style.setProperty('--b', [8, 15, 26][d.s] + 'px'); boy.style.setProperty('--r', d.k === 'silgi' ? '#ff9fc6' : renkCoz(d.c, t)); sec({ ...d }); }
  return { el, yaz, get d() { return d; }, dev(v) { kilit = v ? 'dev' : null; el.classList.toggle('dev', !!v); if (v) { d.s = 2; if (d.k === 'kalem' || d.k === 'kova') d.k = 'firca'; } else d.s = 1; yaz(); } };
}
