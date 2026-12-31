// Günün üç dileği: gece göğüne asılı üç yıldız. openQuests(app) her yerden açılabilir.
import { h, fmt, ek } from '../core/util.js';
import { sheet, btn, icon, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store } from '../core/store.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { dailyQuests, claimQuest } from '../core/progress.js';
import { css, burstAt, calm } from './lf-kit.js';

const STAR = 'M50 6c3.6 0 5.7 2.5 7.2 5.800l8.9 18.7 20.6 2.900c7.2 1 10.1 9.8 4.9 14.900L76.5 62.600l3.7 20.500c1.3 7.200-6.2 12.600-12.7 9.200L50 82.4 31.5 92.300c-6.5 3.400-14-2-12.700-9.200l3.700-20.500L7.4 48.300C2.2 43.2 5.1 34.4 12.3 33.400l20.600-2.9 9.900-18.700C44.3 8.5 46.4 6 50 6z';
let n = 0;
/** Dolan dilek yıldızı (0-1) */
export function wishStar(f, claimed, size = 64) {
  const id = 'wq' + (++n), w = h('span.wq-star', { class: claimed ? 'got' : f >= 1 ? 'full' : '', style: { width: size + 'px', height: size + 'px' } });
  w.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".45" stop-color="#ffd27a"/><stop offset="1" stop-color="#f2913c"/></linearGradient><clipPath id="${id}c"><rect x="0" y="${100 - 94 * f - 3}" width="100" height="100"/></clipPath></defs><path d="${STAR}" fill="rgba(110,130,220,.2)" stroke="rgba(170,190,255,.55)" stroke-width="3"/><path d="${STAR}" fill="url(#${id})" clip-path="url(#${id}c)"/><path d="M30 38c6-3 11-7 14-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${f > .7 ? .75 : .18}"/></svg>`;
  if (claimed) w.append(icon('check', size * .42)); return w;
}
export async function openLevels(app, id) { try { await app.go('levels', { game: id }); } catch { runtime.play(id, 1); } }
const left = () => { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); const m = Math.max(0, Math.round((e - d) / 6e4)); return m >= 60 ? `${m / 60 | 0} sa ${m % 60} dk` : `${m} dk`; };

export async function openQuests(app, { onClose } = {}) {
  await css(); let off = [], iv;
  return sheet((el, close) => {
    el.classList.add('wq'); const list = h('div.wq-list'), hearts = h('b', fmt(store.hearts)), time = h('span'), foot = h('p.wq-foot');
    const draw = () => {
      const qs = dailyQuests(), done = qs.filter(q => q.claimed).length; time.textContent = left(); hearts.textContent = fmt(store.hearts);
      foot.textContent = done === qs.length ? 'Bugünün dilekleri tamam. Yarın gökyüzü yeniden dolacak.' : session.partner ? `İlerleme ortak: ${ek(session.partner.name, 'in')} oynadıkları da sayılır.` : 'İlerlemeniz iki telefonda da birlikte sayılır.';
      list.replaceChildren(...qs.map((q, i) => { const full = q.have >= q.need, st = wishStar(q.have / q.need, q.claimed, 66);
        const act = q.claimed ? h('span.wq-ok', 'Alındı') : full ? btn('Al', () => { if (!claimQuest(q)) return; audio.sfx('collect'); haptic.big(); burstAt(st, { n: 30 }); toast(`+${q.pay} sevgi puanı`, { ic: 'heart', color: 'var(--gold)' }); list.classList.add('still'); setTimeout(draw, calm() ? 0 : 260); }, { cls: 'gold sm' }) : q.game ? btn('Oyna', () => { close('go'); openLevels(app, q.game); }, { cls: 'cyan sm' }) : h('span.wq-n', `${q.have} / ${q.need}`);
        return h('div.wq-row', { class: q.claimed ? 'got' : full ? 'full' : '', style: { '--i': i } }, h('div.wq-hang', st), h('div.grow', h('p.wq-t', q.text), h('p.wq-p', icon('heart', 15), `${q.pay} sevgi puanı`, !full && q.need > 1 && q.game ? ` • ${q.have} / ${q.need}` : '')), act); }));
    };
    draw(); setTimeout(() => list.classList.add('still'), 700); off.push(store.on('change', k => k === '*' || /^(#|quest)/.test(k) ? draw() : 0)); iv = setInterval(() => time.textContent = left(), 20000);
    return [h('div.wq-top', h('div.grow', h('h3', 'Günün üç dileği'), h('p.dim', 'Yeni dileklere ', time, ' var')), h('span.chip.gold', icon('heart', 16), hearts)), list, foot, btn('Kapat', () => close(), { cls: 'ghost block' })];
  }, { onClose: v => { off.forEach(f => f()); clearInterval(iv); onClose?.(v); } });
}
/** app.go('quests'): arkada Dünyamız, önde dilekler. Kapanınca gelinen ekrana döner. */
export async function mount(el, params, app) {
  const { mount: world } = await import('./world.js'), un = await world(el, {}, app); if (el.isConnected) openQuests(app, { onClose: v => v !== 'go' && el.isConnected && app.cur?.el === el && app.back() }); return un;
}
