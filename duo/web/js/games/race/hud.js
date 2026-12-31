// Gösterge paneli: üst çerçeve (adlar, kazanılan yarışlar, fark, yol), dikiz aynası, sıra, direksiyon halkası, tuzak ve nitro düğmeleri, iletiler.
import { h, clamp } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import { voice } from '../../core/voice.js';
import { ITEMS, KMH } from './data.js';
import { CHG } from './core.js';
const svg = (s, c) => { const t = document.createElement('template'); t.innerHTML = s.trim(); const e = t.content.firstChild; if (c) e.setAttribute('class', c); return e; };
/** Tuzak simgeleri (oyuna özel çizim) */
export const GLYPH = {
  emp: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="none" stroke="#7fd8ff" stroke-width="3" stroke-dasharray="7 5" opacity=".75"/><path d="M27 7 13 27h9l-3 14 16-21h-10Z" fill="#dff6ff" stroke="#2a7fd0" stroke-width="2" stroke-linejoin="round"/></svg>',
  yag: '<svg viewBox="0 0 48 48"><path d="M24 5c6 9 12 14 12 22a12 12 0 0 1-24 0C12 19 18 14 24 5Z" fill="#8f6bff" stroke="#e2d6ff" stroke-width="2.4"/><path d="M17 28a7 7 0 0 0 6 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M6 41q9-5 18 0t18 0" fill="none" stroke="#c9b5ff" stroke-width="3" stroke-linecap="round"/></svg>',
  kalkan: '<svg viewBox="0 0 48 48"><path d="M24 5 40 11v12c0 10-7 17-16 20C15 40 8 33 8 23V11Z" fill="#2fbf96" stroke="#d6fff0" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 33c-9-6-9-14-4-14 2 0 4 2 4 3 0-1 2-3 4-3 5 0 5 8-4 14Z" fill="#fff"/></svg>',
  cengel: '<svg viewBox="0 0 48 48"><path d="M10 7v12a14 14 0 0 0 28 0V7" fill="none" stroke="#ffb03a" stroke-width="8"/><path d="M10 7v6M38 7v6" stroke="#fff" stroke-width="8"/><path d="M24 33v9M17 38l7 5 7-5" fill="none" stroke="#ffe2a8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sis: '<svg viewBox="0 0 48 48"><path d="M6 22c5-6 9-10 13-8 2 1 4 3 5 3s3-2 5-3c4-2 8 2 13 8-6 8-12 12-18 12S12 30 6 22Z" fill="#ff5f9e" stroke="#ffd9ea" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 22c6 2 10 0 16 1 6-1 10 1 16-1" fill="none" stroke="#8a1748" stroke-width="2.6" stroke-linecap="round"/><path d="M8 41h9M22 41h18" stroke="#ffd0e4" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>',
};
GLYPH.korna = '<svg viewBox="0 0 48 48"><path d="M15 20 34 9q4 14 0 28L15 27Z" fill="#dfe8ff" stroke="#7f96e8" stroke-width="2.2" stroke-linejoin="round"/><circle cx="10.5" cy="23.5" r="7" fill="#ff8fc4" stroke="#ffd9ea" stroke-width="2"/><path d="M39.5 17q3 6 0 12M43.5 13.5q5 9.5 0 19" fill="none" stroke="#ffd27a" stroke-width="2.6" stroke-linecap="round"/></svg>';
export const glyph = k => svg(GLYPH[k]);
const KISS = '<svg viewBox="0 0 100 64"><path d="M4 26C16 10 26 2 36 6c6 2 10 8 14 8s8-6 14-8c10-4 20 4 32 20-14 20-30 32-46 32S18 46 4 26Z" fill="#e0246c"/><path d="M8 27c16 6 26 1 42 3 16-2 26 3 42-3-14 7-28 9-42 7-14 2-28 0-42-7Z" fill="#5c0a2c"/><g stroke="#8d1246" stroke-width="1.6" opacity=".7"><path d="M22 16l3 9M34 11l1 13M46 17l1 9M56 17l-2 9M67 11l-1 13M79 16l-4 9M26 42l5-7M42 50l1-13M58 50l-1-13M74 42l-5-7"/></g></svg>';
const arc = (r, a, b) => { const p = d => [50 + r * Math.sin(d), 50 - r * Math.cos(d)].map(v => v.toFixed(2)).join(' '); return `M${p(a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${p(b)}`; };
/** dönüşüm yalnız değişince yazılır */
const kay = (el, v) => { if (el._k !== v) { el._k = v; el.style.transform = v; } };
const SEG = [0, 1, 2].map(i => arc(45, -2.35 + i * 1.6, -2.35 + i * 1.6 + 1.46));
const set = (el, v) => { if (el._v !== v) { el._v = v; el.textContent = v; } }, cls = (el, c, on) => { const k = '_c' + c; if (el[k] !== on) { el[k] = on; el.classList.toggle(c, on); } };
export const mmss = t => `${t / 60 | 0}:${(t % 60).toFixed(1).padStart(4, '0').replace('.', ',')}`;
export const mss = t => `${t / 60 | 0}:${(t % 60).toFixed(2).padStart(5, '0').replace('.', ',')}`;

export function createHud(ctx, core, act) {
  const { root } = ctx, me = core.role, ot = core.other, A = ctx.players.A, B = ctx.players.B, first = n => n.length > 11 ? (n.split(/\s+/)[0].length <= 11 && /\s/.test(n) ? n.split(/\s+/)[0] : n.slice(0, 10) + '…') : n, e = {}, pn = first(ctx.partner.name), mirror = h('canvas.rc-mir');
  const hold = (el, dn, up) => { el.addEventListener('pointerdown', q => { q.stopPropagation(); q.preventDefault(); try { el.setPointerCapture(q.pointerId); } catch {} el.classList.add('dn'); dn(q); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, () => { if (!el.classList.contains('dn')) return; el.classList.remove('dn'); up?.(); }); return el; };
  const pips = r => core.heats.n > 1 ? h('i.pp', { class: r }, Array.from({ length: core.heats.need }, () => h('u'))) : null;
  const el = h('div.rc-hud', { class: 'r' + me },
    e.fog = h('div.rc-fog'), e.vig = h('div.rc-vig'), e.line = h('div.rc-dmg'),
    h('div.rc-top', e.nA = h('div.nm.a', h('b', first(A.name)), e.pA = pips('A')), e.nB = h('div.nm.b', h('b', first(B.name)), e.pB = pips('B')), h('div.gp', e.gap = h('b', '0 m'), e.gs = h('span', '')), e.trk = h('div.trk', h('i.bg0'), e.lp = h('span.lps'), e.dA = h('i.a'), e.dB = h('i.b'), h('span.fl', icon('chevron-right', 13)))),
    e.cap = h('div.rc-cap', { class: ot }), e.pos = h('div.rc-pos', e.posn = h('b', '1'), h('span', '.')), e.time = h('div.rc-tm', e.tl = h('span', ''), e.tt = h('b', '0:00,0')), h('div.rc-mw', { class: ot }, mirror, e.mt = h('span')), e.tag = h('div.rc-tag', { class: ot }, e.tagb = h('b', pn)), e.off = h('div.rc-off', { class: ot }, icon('chevron-down', 18), e.offt = h('span')),
    e.pop = h('div.rc-pop'), e.tip = h('div.rc-tip'), e.lights = h('div.rc-li', h('i'), h('i'), h('i')), e.kiss = h('div.rc-ks'),
    e.coach = h('div.rc-coach', h('i', icon('chevron-left', 30), h('u', h('s')), icon('chevron-right', 30)), h('span', 'Parmağını sağa sola sürükle')),
    e.jy = h('div.rc-jy', svg(`<svg viewBox="0 0 100 100"><path d="${arc(46, -1.15, 1.15)}" class="b"/><circle class="c" cx="50" cy="50" r="22" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 50 50)"/></svg>`), e.kn = h('i')),
    e.spd = h('div.rc-spd', e.sv = h('b', '0'), h('small', 'km/sa')),
    e.it = hold(h('button.rc-it', { 'aria-label': 'Tuzağı kullan, tuzak yoksa korna' }, e.ii = h('i'), e.in = h('span', '')), () => act.use()),
    e.n = hold(h('button.rc-n', { 'aria-label': 'Nitro' }, svg(`<svg viewBox="0 0 100 100">${SEG.map(d => `<path d="${d}" class="g"/><path d="${d}" class="p" pathLength="100" stroke-dasharray="0 101"/>`).join('')}</svg>`, 'rg'), h('i.co', icon('flame', 34)), h('span', 'NİTRO')), () => act.nitro(true), () => act.nitro(false)),
    e.wait = h('div.rc-wait', h('span'), h('b')));
  root.append(el); e.ii.append(glyph('korna')); e.in.textContent = e.in._v = 'Korna'; const seg = [...e.n.querySelectorAll('.p')], cring = e.jy.querySelector('.c'), g = mirror.getContext('2d'); let mt = 0, tipT = 0, item = null, posT = 0, posV = 0, posC = 0, kissOn = false, mirOn = false, hornT = 0, tagOn = false, tw = 0, tW = 0, svT = 0;
  const setPips = () => { for (const [r, p] of [['A', e.pA], ['B', e.pB]]) if (p) [...p.children].forEach((u, i) => u.classList.toggle('on', i < core.wins[r])); };
  const drawMirror = (dt, ds, dx) => { // arkadaki partner: farlar yaklaştıkça büyür
    const W = 172, H = 46, D = 2; if (mirror.width !== W * D) { mirror.width = W * D; mirror.height = H * D; } g.setTransform(D, 0, 0, D, 0, 0); const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#1b1c4e'); s.addColorStop(.5, '#3b2a6a'); s.addColorStop(.52, '#141a38'); s.addColorStop(1, '#0b0f26'); g.fillStyle = s; g.fillRect(0, 0, W, H); const hy = H * .5, k = core.track.kAt(core.me.s - 40) * 9000; g.strokeStyle = 'rgba(190,205,255,.45)'; g.lineWidth = 1.2; for (const x of [-1.6, -.55, .55, 1.6]) { g.beginPath(); g.moveTo(W / 2 + k * .2, hy); g.quadraticCurveTo(W / 2 + x * 26, H * .72, W / 2 + x * 92, H + 2); g.stroke(); }
    for (const [c, off, cop] of [[core.copView(), 0, 1], [core.pt, 0, 0]]) { if (!c) continue; const d = core.me.s - c.s; if (d < 1 || d > 140) continue; const z = 9 / (d + 5), x = W / 2 - (c.x - core.me.x) * z * -15 * 1 + k * .2 * (1 - z), y = hy + z * 26, w = z * 46 + 3; g.fillStyle = cop ? '#101a34' : ot === 'A' ? '#0c78d8' : '#e23a80'; g.globalAlpha = .95; g.beginPath(); g.roundRect(x - w / 2, y - w * .42, w, w * .42, w * .1); g.fill(); g.beginPath(); g.roundRect(x - w * .34, y - w * .64, w * .68, w * .3, w * .1); g.fillStyle = '#0a0e22'; g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; const lit = c.nit ? '255,205,120' : '225,235,255'; for (const q of [-.36, .36]) { const r = w * .42 + 5 + (c.horn > 0 ? 13 : 0), G2 = g.createRadialGradient(x + q * w, y - w * .22, 0, x + q * w, y - w * .22, r); G2.addColorStop(0, `rgba(${lit},1)`); G2.addColorStop(.25, `rgba(${lit},.55)`); G2.addColorStop(1, `rgba(${lit},0)`); g.fillStyle = G2; g.fillRect(x + q * w - r, y - w * .22 - r, r * 2, r * 2); } if (cop) { const b = performance.now() % 260 < 130; g.fillStyle = b ? 'rgba(60,120,255,.8)' : 'rgba(255,50,70,.8)'; g.beginPath(); g.arc(x, y - w * .7, w * .2 + 3, 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; void off; }
    void dt; void ds; void dx; };
  const hud = { el, e, setPips,
    pop(text, c = '', sub) { const p = h('div', { class: c }, h('b', text), sub && h('span', sub)); e.pop.append(p); while (e.pop.children.length > 1) e.pop.firstChild.remove(); setTimeout(() => p.remove(), 1250); },
    /** küçük kazançlar yazıyla değil, nitro halkasının parlamasıyla söylenir */
    kazan() { const c = e.n.classList; c.remove('up'); void e.n.offsetWidth; c.add('up'); },
    tip(text, ms = 4000, k, yer = '') { e.tip.className = 'rc-tip ' + yer; e.pop.classList.toggle('dn', !yer); void e.tip.offsetWidth; e.tip.replaceChildren(...[k && glyph(k), h('span', text)].filter(Boolean)); e.tip.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(hud.tipOff, ms); }, tipOff() { clearTimeout(tipT); e.tip.classList.remove('on'); e.pop.classList.remove('dn'); },
    /** partner kornaya bastı: adı “Dıt dıt!” olur */
    honk() { hornT = .95; if (!mirOn && !tagOn) hud.pop('Dıt dıt!', ot === 'A' ? 'cy' : 'pk', pn); }, pulse() { e.vig.classList.remove('nab'); void e.vig.offsetWidth; e.vig.classList.add('nab'); }, get tipping() { return e.tip.classList.contains('on'); },
    coach(on) { e.coach.classList.toggle('on', on); },
    /** n: 3,2,1 kırmızı ışık; 0 yeşil */
    light(n) { e.lights.className = 'rc-li on' + (n ? '' : ' go'); [...e.lights.children].forEach((i, k) => i.classList.toggle('r', n > 0 && k < 4 - n)); if (!n) setTimeout(() => e.lights.classList.remove('on'), 900); }, lightsOff() { e.lights.className = 'rc-li'; },
    joy(on, x, y) { cls(e.jy, 'on', on); if (on) kay(e.jy, `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`); }, knob(v) { kay(e.kn, `translate3d(${(v * 46).toFixed(1)}px,${(-10 * (1 - v * v)).toFixed(1)}px,0)`); },
    kiss() { e.kiss.replaceChildren(...[[18, 30, 128, -18], [62, 44, 150, 14], [30, 62, 118, 9]].map(([x, y, w, r], i) => h('i', { html: KISS, style: { left: x + '%', top: y + '%', width: w + 'px', '--r': r + 'deg', animationDelay: i * .16 + 's' } }))); }, unkiss() { for (const k of e.kiss.children) k.classList.add('bye'); setTimeout(() => e.kiss.replaceChildren(), 700); },
    dmg(sg = 0) { e.line.className = 'rc-dmg'; void e.line.offsetWidth; e.line.className = 'rc-dmg on ' + (sg > 0 ? 'r' : sg < 0 ? 'l' : 'c'); },
    update(dt, stage, P3) {
      const m = core.me, p = core.pt, T = core.track, ds = p.s - m.s, rt = core.rt, ad = Math.abs(ds), closed = T.closed, fin = !!m.fin;
      const run = core.started && rt > 0; set(e.gap, !run ? 'Hazır' : fin || p.fin ? (fin && p.fin ? 'Bitti' : fin ? 'Vardın' : 'Vardı') : ad < 3 ? 'Baş başa' : `${ds > 0 ? '−' : '+'}${Math.round(ad)} m`); set(e.gs, !run ? core.def.ad : fin ? mss(m.fin) : ''); cls(e.gap, 'bad', run && !fin && ds >= 3); cls(e.gap, 'gold', run && !fin && ds <= -3);
      if (tW !== stage.width) { tW = stage.width; tw = e.trk.clientWidth; } const q = s => `translate3d(${(clamp(s / T.len) * tw).toFixed(1)}px,0,0)`, a = me === 'A' ? m.s : p.s, b = me === 'A' ? p.s : m.s; kay(e.dA, q(a)); kay(e.dB, q(b));
      const pos = ds > 0 ? 2 : 1; if (run) { posT = pos === posV ? 0 : posT + clamp(core.t - posC, 0, .3); posC = core.t; if (posT > .3 || !posV) { posV = pos; posT = 0; set(e.posn, String(pos)); e.pos.classList.toggle('p2', pos === 2); e.pos.classList.remove('hop'); void e.pos.offsetWidth; e.pos.classList.add('hop'); } } cls(e.pos, 'on', run && !fin); cls(e.time, 'on', run); set(e.tl, closed ? `Tur ${Math.min(T.laps, core.lapN + 1)}/${T.laps}` : `${Math.max(0, (T.len - m.s) / 1000).toFixed(1).replace('.', ',')} km kaldı`); set(e.tt, mmss(Math.max(0, m.fin || rt)));
      if ((svT -= dt) < 0) { svT = .08; set(e.sv, String(Math.round(m.v * KMH))); } cls(e.spd, 'hot', !!m.nit || m.boost > 0); cls(e.spd, 'on', core.started && !fin);
      // nitro ve tuzak düğmesi
      for (let i = 0; i < 3; i++) { const v = clamp(m.n * 3 - i); const w = Math.round(v * 100); if (seg[i]._w !== w) { seg[i]._w = w; seg[i].setAttribute('stroke-dasharray', w ? `${w} 101` : '0 101'); seg[i].style.opacity = w ? 1 : 0; seg[i].classList.toggle('f', w >= 100); } } cls(e.n, 'rdy', m.n > .32); cls(e.n, 'fire', !!m.nit); cls(e.n, 'emp', m.emp > 0); cls(e.n, 'gone', fin); cls(e.it, 'gone', fin);
      if (item !== m.item) { item = m.item; e.ii.replaceChildren(glyph(item || 'korna')); set(e.in, item ? ITEMS[item].ad : 'Korna'); e.it.classList.toggle('has', !!item); if (item) { e.it.classList.remove('hop'); void e.it.offsetWidth; e.it.classList.add('hop'); } }
      // direksiyon halkası: drift gücü
      const ch = m.dr ? m.ch >= CHG[2] ? 1 : m.chl === 0 ? m.ch / CHG[0] : (m.ch - CHG[m.chl - 1]) / (CHG[m.chl] - CHG[m.chl - 1]) : 0; { const w = Math.round(clamp(ch) * 100); if (cring._w !== w) { cring._w = w; cring.setAttribute('stroke-dasharray', `${w} 100`); } } if (e.jy._l !== m.chl + (m.dr ? 1 : 0) * 10) { e.jy._l = m.chl + (m.dr ? 1 : 0) * 10; e.jy.dataset.l = m.dr ? m.chl : ''; }
      // ayna
      if (hornT > 0) hornT -= dt; const dit = hornT > 0; set(e.tagb, dit ? 'Dıt dıt!' : pn); cls(e.tag, 'dit', dit); cls(e.tag, 'rev', core.rev > 0);
      const cb = core.copView(), beh = run && !fin && (ds < -5 && ds > -130 || cb && cb.s < m.s - 4 && m.s - cb.s < 100); if (beh !== mirOn) { mirOn = beh; mirror.parentNode.classList.toggle('on', beh); } if (mirOn && (mt += dt) > .05) { drawMirror(mt, ds, p.x - m.x); mt = 0; set(e.mt, dit && ds < 0 ? `${pn}: Dıt dıt!` : ds < 0 ? `${pn} ${Math.round(-ds)} m` : 'Polis peşinde'); }
      // partner etiketi / ekran dışı oku
      const o = stage.toScreen(P3, hud._o ||= {}), W = stage.width, H = stage.height, y = o.y - 1.75 * o.scale, vis = !o.behind && o.x > -10 && o.x < W + 10 && o.y > 40 && o.y < H + 40; const tg = vis && (o.depth > (tagOn ? 15 : 18) || dit || core.rev > 0) && o.depth < 420 && run && !fin; if (tg !== tagOn) { tagOn = tg; e.tag.style.opacity = tg ? 1 : 0; } if (tg) kay(e.tag, `translate3d(${clamp(o.x, 50, W - 50).toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%)`); hud._off = vis || !run || fin || (ds < -5) ? 0 : (hud._off || 0) + dt; cls(e.off, 'on', hud._off > .25 && ad < 12); if (hud._off) { set(e.offt, `${pn} ${p.x < m.x ? 'solunda' : 'sağında'}`); e.off.dataset.d = p.x < m.x ? 'l' : 'r'; }
      // konuşan oyuncunun adı parlar
      const v1 = voice.enabled ? voice.level : 0, v2 = voice.partnerTalking ? .4 + voice.remoteLevel : 0, vA = me === 'A' ? v1 : v2, vB = me === 'A' ? v2 : v1; for (const [k, v] of [[e.nA, vA], [e.nB, vB]]) { const w = Math.round(clamp(v) * 8); if (k._g !== w) { k._g = w; k.style.setProperty('--v', w / 8); } }
      cls(e.vig, 'nit', !!m.nit); cls(e.vig, 'emp', m.emp > 0); const ks = m.mist > 0; if (ks !== kissOn) { kissOn = ks; e.fog.classList.toggle('on', ks); ks ? hud.kiss() : hud.unkiss(); }
      const w = fin && !p.fin && !core.done; cls(e.wait, 'on', w); if (w) { set(e.wait.firstChild, `${pn} yolda, canlı izliyorsun`); set(e.wait.lastChild, `${Math.max(0, Math.round(T.len - p.s))} m kaldı`); }
    } };
  setPips(); return hud;
}
