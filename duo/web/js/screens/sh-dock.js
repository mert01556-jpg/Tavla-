// Alt gezinme. Kullanım: el.append(dock('album', app))  → .screen içinde en altta mutlak konumlanır.
// Kaydırılan içeriğe alt boşluk ver: padding-bottom: var(--dock-h)
// Mavi ip soldan, pembe ip sağdan gelir; açık sekmenin üstünde altın bir kemerde buluşurlar.
import { h, lerp, ease } from '../core/util.js';
import { icon } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';

export const TABS = [
  { id: 'home', label: 'Oyunlar', ic: 'gamepad-2' },
  { id: 'world', label: 'Dünyamız', ic: 'globe' },
  { id: 'voice', label: 'Sesli Sohbet', ic: 'mic' },
  { id: 'album', label: 'Anılar', ic: 'images' },
  { id: 'island', label: 'Adamız', ic: 'tree-palm' },
];
let last = 0, gid = 0;
const NS = 'http://www.w3.org/2000/svg';
const svg = (t, a, ...k) => { const e = document.createElementNS(NS, t); for (const n in a) e.setAttribute(n, a[n]); e.append(...k); return e; };

/** Ada bir oyun gibi çalışır: iki telefon da bağlıysa birlikte gidilir. */
export function openIsland() { return runtime.play('island', 1, {}, { role: session.side }); }

export function dock(active, app) {
  const idx = Math.max(0, TABS.findIndex(t => t.id === active)), id = 'dk' + (++gid);
  const go = (t, i) => {
    haptic.tap(); if (t.id === active) { audio.sfx('tick'); return; }
    audio.sfx('swoosh');
    if (t.id === 'island') return openIsland();
    app.go(t.id, {}, { root: t.id === 'home' });
  };
  const btns = TABS.map((t, i) => h('button.dk-t', { class: i === idx ? 'on' : '', 'aria-label': t.label, 'aria-current': i === idx ? 'page' : null, onclick: () => go(t, i) }, h('span.dk-i', icon(t.ic, 23)), h('span.dk-l', t.label)));
  const stop = (o, c, a = 1) => svg('stop', { offset: o, 'stop-color': c, 'stop-opacity': a });
  const grad = svg('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 390, y1: 0, y2: 0 }, stop(0, '#6fdcf5', .25), stop(.2, '#6fdcf5'), stop(.5, '#ffe0a0'), stop(.8, '#ff8fc4'), stop(1, '#ff8fc4', .25));
  const body = svg('linearGradient', { id: id + 'b', x1: 0, x2: 0, y1: 0, y2: 1 }, stop(0, '#25316f', .97), stop(1, '#0d1434', .99));
  const pFill = svg('path', { fill: `url(#${id}b)` }), pGlow = svg('path', { fill: 'none', stroke: `url(#${id}g)`, 'stroke-width': 7, opacity: .2 }), pLine = svg('path', { fill: 'none', stroke: `url(#${id}g)`, 'stroke-width': 2, 'stroke-linecap': 'round' });
  const art = svg('svg', { class: 'dk-svg', 'aria-hidden': 'true' }, svg('defs', {}, grad, body), pFill, pGlow, pLine), orb = h('i.dk-orb');
  const el = h('nav.dock', { 'aria-label': 'Ana menü' }, art, orb, h('div.dk-row', btns));
  let pos = last, W = 0, H = 0, raf;
  const draw = () => {
    if (!W) return; const x = (pos + .5) * W / TABS.length, y = 22, r = 46, top = 1.5;
    const d = `M-4 ${y}H${x - r - 8}C${x - r + 14} ${y} ${x - 34} ${top} ${x} ${top}S${x + r - 14} ${y} ${x + r + 8} ${y}H${W + 4}`;
    pLine.setAttribute('d', d); pGlow.setAttribute('d', d); pFill.setAttribute('d', d + `V${H + 4}H-4Z`);
    grad.setAttribute('x1', x - W * .62); grad.setAttribute('x2', x + W * .62); orb.style.transform = `translateX(${x}px)`;
  };
  const ro = new ResizeObserver(() => { W = el.clientWidth; H = el.clientHeight; art.setAttribute('viewBox', `0 0 ${W} ${H}`); draw(); }); ro.observe(el);
  if (last !== idx) { const from = last, t0 = performance.now(); last = idx; const step = t => { const k = Math.min(1, Math.max(0, (t - t0 - 60) / 420)); pos = lerp(from, idx, ease.outBack(k) * .35 + ease.outCubic(k) * .65); draw(); if (k < 1 && (el.isConnected || t - t0 < 500)) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step); } else pos = idx;
  return el;
}
