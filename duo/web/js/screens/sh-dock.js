// Alt gezinme: uygulama boyunca TEK çubuk vardır (#dock); ekranlar altında kayarken o yerinde durur, ışık damlası yeni sekmeye süzülür.
// Kaydırılan içeriğe alt boşluk ver: padding-bottom: var(--dock-h). Hangi ekranda görüneceğine yönlendirici (core/app.js) karar verir.
import { h, clamp } from '../core/util.js';
import { icon } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { session } from '../core/session.js';
import { runtime } from '../core/runtime.js';
import { spring, still, play, calm } from './sh-move.js';

export const TABS = [
  { id: 'home', label: 'Oyunlar', ic: 'gamepad-2' },
  { id: 'world', label: 'Dünyamız', ic: 'globe' },
  { id: 'voice', label: 'Sesli Sohbet', ic: 'mic' },
  { id: 'album', label: 'Anılar', ic: 'images' },
  { id: 'island', label: 'Adamız', ic: 'tree-palm' },
];
/** Sekme sırası; sekme değilse -1 */
export const tabOf = name => name === 'quests' ? 1 : TABS.findIndex(t => t.id === name);

/** Ada bir oyun gibi çalışır: iki telefon da bağlıysa birlikte gidilir. */
export function openIsland() { return runtime.play('island', 1, {}, { role: session.side }); }

let bar;
/** Kalıcı çubuk: {el, show(v), aim(sekme), drag(konum), pos} */
export function dockBar(app) {
  if (bar) return bar;
  const go = i => { const t = TABS[i], cur = app.cur?.name; haptic.tap(); if (cur === t.id) { audio.sfx('tick'); app.cur.onTab?.(); return; } audio.sfx('swoosh'); if (t.id === 'island') { bar.aim(i); return openIsland(); } app.go(t.id, {}, { root: t.id === 'home', tab: true }); };
  const btns = TABS.map((t, i) => h('button.dk-t', { 'aria-label': t.label, onclick: () => go(i) }, h('span.dk-i', icon(t.ic, 23)), h('span.dk-l', t.label)));
  // Kemer çubuktan geniş tek bir çizimdir; yalnız transform ile kayar (yeniden boyama yok)
  const mv = h('div.dk-mv'), el = h('nav.dock', { id: 'dock', 'aria-label': 'Ana menü', class: 'off' }, h('i.dk-sh'), mv, h('div.dk-row', btns)); document.getElementById('view').after(el);
  let W = 0, sp = still(0), on = -1;
  const paint = () => { const H = el.clientHeight || 84, w = W * 2 + 80, c = w / 2, y = 22, r = 46, top = 1.5, d = `M0 ${y}H${c - r - 8}C${c - r + 14} ${y} ${c - 34} ${top} ${c} ${top}S${c + r - 14} ${y} ${c + r + 8} ${y}H${w}`, st = (o, k, a = 1) => `<stop offset="${o}" stop-color="${k}" stop-opacity="${a}"/>`;
    mv.style.width = w + 'px'; mv.style.left = -c + 'px'; mv.innerHTML = `<svg viewBox="0 0 ${w} ${H + 4}" width="${w}" height="${H + 4}" aria-hidden="true"><defs><linearGradient id="dkg" gradientUnits="userSpaceOnUse" x1="${c - W * .62}" x2="${c + W * .62}" y1="0" y2="0">${st(0, '#6fdcf5', .25)}${st(.2, '#6fdcf5')}${st(.5, '#ffe0a0')}${st(.8, '#ff8fc4')}${st(1, '#ff8fc4', .25)}</linearGradient><linearGradient id="dkb" x1="0" x2="0" y1="0" y2="1">${st(0, '#25316f', .97)}${st(1, '#0d1434', .99)}</linearGradient></defs><path d="${d}V${H + 4}H0Z" fill="url(#dkb)"/><path d="${d}" fill="none" stroke="url(#dkg)" stroke-width="7" opacity=".2"/><path d="${d}" fill="none" stroke="url(#dkg)" stroke-width="2"/></svg><i class="dk-orb"></i>`; };
  const pose = (p, v = 0) => ({ transform: `translate3d(${((p + .5) * W / TABS.length).toFixed(2)}px,0,0) scaleX(${(1 + Math.min(.22, Math.abs(v) * .014)).toFixed(3)})` });
  const mark = i => { if (i === on) return; on = i; btns.forEach((b, j) => { b.classList.toggle('on', j === i); j === i ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); }); };
  bar = { el, get pos() { return sp.now(); }, show(v) { el.classList.toggle('off', !v); el.inert = !v; },
    aim(i, v) { if (i < 0) return; mark(i); const from = sp.now(); if (Math.abs(from - i) < .001 && !sp.speed()) { sp = still(i); Object.assign(mv.style, pose(i)); return; } sp = calm() || el.classList.contains('off') ? still(i) : spring(from, i, { v: v ?? sp.speed(), w: 15, z: .78 }); if (sp.dur) play(mv, sp, pose); else { mv._mv?.cancel(); Object.assign(mv.style, pose(i)); } },
    drag(p) { sp = still(p); mv._mv?.cancel(); Object.assign(mv.style, pose(p)); mark(clamp(Math.round(p), 0, TABS.length - 1)); } };
  new ResizeObserver(() => { const w = el.clientWidth; if (!w) return; W = w; paint(); mv._mv?.cancel(); Object.assign(mv.style, pose(sp.to)); }).observe(el);
  return bar;
}
/** Eski çağrı biçimi (el.append(dock('album', app))): çubuk artık kalıcı, burada yer tutucu döner. */
export function dock() { return h('i.dock-slot', { hidden: true }); }
