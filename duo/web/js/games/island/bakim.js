// Hayvan ve dost bakımının ortak arayüzü: alt kart ve ad sorma sayfası.
import { h } from '../../core/util.js';
import { btn, sheet, ibtn } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';
import { aic } from './icons.js';
import { pr } from './ortak.js';
/** ciz() → {ad, alt, kalp, cub: [[simge, ad, oran]], ipucu, isler: [[ad, simge, f, sınıf]], ek} */
export function kart(ctx, { ciz, kapat }) {
  const el = h('div.yc'); ctx.root.append(el); let t = 0, sil = false; const yaz = () => { if (sil) return; const o = ciz(); el.replaceChildren(...[h('div.yc-u', h('div', h('b', o.ad), h('span', o.alt)), o.kalp != null && h('span.yk-k', Array.from({ length: 5 }, (_, i) => { const s = aic('heart', 19); if (i < o.kalp) s.classList.add('on'); return s; })), ibtn('x', kapat, { aria: 'Kapat', cls: 'yc-x', sfx: 'back' })), o.cub && h('div.yc-c', o.cub.map(([ic, n, k]) => h('div', { title: n }, aic(ic, 17), h('div.bar', h('i', { class: k < .25 ? 'az' : '', style: { width: Math.round(k * 100) + '%' } }))))), o.ek, o.ipucu && h('p.yc-i', o.ipucu), h('div.yc-b', o.isler.map(([a, ic, f, c]) => h('button', { class: c || 'ghost', onclick: pr(f) }, aic(ic, 24), h('span', a))))].filter(Boolean)); };
  yaz(); return { el, bas() { clearTimeout(t); t = setTimeout(yaz, 30); }, simdi: yaz, kapat() { sil = true; clearTimeout(t); el.classList.add('bye'); setTimeout(() => el.remove(), 220); }, gizle(b) { el.classList.toggle('gizli', b); } };
}
/** Ad koyma: öneriler + serbest yazı */
export function adSor(kime, simdi, oneri, tamam) {
  const g = h('input.yc-g', { type: 'text', maxlength: 14, value: simdi, autocomplete: 'off', enterkeyhint: 'done', 'aria-label': 'Ad' }); let bitti = false; const son = k => { if (bitti) return; bitti = true; const a = g.value.trim().replace(/\s+/g, ' ').slice(0, 14); tamam(a || simdi); audio.sfx('ok'); haptic.ok?.(); k(); };
  sheet((el, close) => { g.onkeydown = e => { if (e.key === 'Enter') { g.blur(); son(close); } }; return [h('h3.center', kime + ' bir ad verin'), g, h('div.yc-o', oneri.slice(0, 6).map(a => h('button', { onclick: pr(() => { g.value = a; }, 'pop') }, a))), btn('Bu ad çok yakıştı', () => son(close), { cls: 'primary block' })]; }, { cls: 'ada-sheet pn', onClose: () => { if (!bitti) { bitti = true; tamam(simdi); } } });
}
