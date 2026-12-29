// Arayüz: üst neon levha, bağlam mesajı, oynatma çubuğu, eylem/yarık/pusula düğmeleri, kenar göstergesi.
import { h, clamp } from '../../core/util.js';
import { icon } from '../../core/ui.js';
import { VERB } from './words.js';
const svg = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild; };
/** Yarık düğmesinin girdabı: bir kez çizilir, CSS döndürür */
function swirl() {
  const S = 176, c = h('canvas.wo-swirl', { width: S, height: S }), g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data, A = [111, 232, 255], V = [122, 84, 255], P = [255, 138, 214], mix = (a, b, t) => a + (b - a) * t;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = (x + .5) / S * 2 - 1, v = (y + .5) / S * 2 - 1, r = Math.hypot(u, v), i = (y * S + x) * 4; if (r > 1) continue; const t = Math.atan2(v, u) - Math.log(r + .06) * 2.1, w = .5 + .5 * Math.cos(t * 2), n = .5 + .5 * Math.cos(t * 5 + r * 9), k = w ** 2.6 * .85 + n ** 4 * .3 * w, s = .5 + .5 * Math.sin(t), core = Math.exp(-r * r * 46), rim = 1 - clamp((r - .74) / .26, 0, 1), hole = clamp((r - .05) / .16, 0, 1), a = clamp(k * hole + core * .9 + .16 * (1 - r), 0, 1) * rim, hi = clamp(k * 1.5 - .72, 0, 1); for (let q = 0; q < 3; q++) d[i + q] = mix(mix(V[q], s > .5 ? mix(V[q], A[q], s * 2 - 1) : mix(P[q], V[q], s * 2), .9), 255, Math.max(hi * .7, core)); d[i + 3] = a * 255; }
  g.putImageData(im, 0, 0); return c;
}
export function createHud(ctx, { no, title, shards, onUse, onLens, onLensMove, onHint, onHome }) {
  const me = ctx.role, pl = ctx.players, st = {}; let msgT = 0, msgKey = '', msgPri = 0;
  const fit = n => ({ fontSize: n.length > 12 ? '14px' : n.length > 8 ? '16px' : '18px' }), who = r => h('div.wo-who', { class: r === 'A' ? 'a' : 'b' }, h('b', { style: fit(pl[r].name) }, pl[r].name), h('small', r === 'A' ? 'Işık Boyutu' : 'Gölge Boyutu'));
  const enT = h('span', '%100'), enF = h('i'), sh = Array.from({ length: shards }, () => icon('star', 17));
  const top = h('div.wo-top', h('div.wo-plate', h('div.wo-names', who('A'), h('span.wo-dot'), who('B')), h('div.wo-en', h('div.wo-en-l', 'Ortak Enerji: ', enT), h('div.wo-bar', enF))), h('div.wo-tab', h('span.wo-lv', `Bölüm: ${no} - ${title}`), h('span.wo-sh', sh)));
  const m1 = h('b'), m2 = h('span'), msg = h('div.wo-msg', { role: 'status' }, m1, m2);
  const knob = h('div.wo-knob'), joy = h('div.wo-joy', svg('<svg viewBox="0 0 120 120"><g fill="currentColor"><path d="M60 9l8 11H52z"/><path d="M60 111l8-11H52z"/><path d="M9 60l11-8v16z"/><path d="M111 60l-11-8v16z"/></g></svg>'), knob), pad = h('div.wo-pad', joy);
  const actI = h('div.wo-act-i'), actL = h('span.wo-act-l'), act = h('button.wo-act', { type: 'button', 'aria-label': 'Eylem' }, swirl(), svg('<svg class="wo-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>'), actI, actL);
  const eye = h('button.wo-eye', { type: 'button', 'aria-label': 'Öteki boyuta bak' }, icon('eye', 24)), needle = svg('<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="none" stroke="#a9ccff" stroke-opacity=".75" stroke-width="4.5" stroke-dasharray="1.3 6.03"/><circle cx="32" cy="32" r="28" fill="none" stroke="#e6f2ff" stroke-width="7" stroke-dasharray="1.8 42.18" stroke-dashoffset=".9"/><g class="n"><path d="M32 9l6.5 23h-13z" fill="#ff7a6b"/><path d="M32 9v23h6.5z" fill="#d9503f"/><path d="M32 55l6.5-23h-13z" fill="#eaf1ff"/><path d="M32 55V32h6.5z" fill="#b9c9ea"/><circle cx="32" cy="32" r="3" fill="#18305e"/></g></svg>'), comp = h('button.wo-comp', { type: 'button', 'aria-label': 'Pusula' }, h('em', 'Geçit'), needle);
  const menu = h('div.wo-menu', { hidden: true }, h('button', { type: 'button', onclick: () => { close(); onHint(); } }, icon('lightbulb', 20), 'Yol göster'), h('button', { type: 'button', onclick: () => { close(); onHome(); } }, icon('undo-2', 20), h('span', 'Başlangıca dön', h('small', '−%8 enerji'))));
  const ptr = h('div.wo-ptr', { class: me === 'A' ? 'b' : 'a', hidden: true }, icon('chevron-up', 18)), low = h('div.wo-low'), tag = h('div.wo-tag', { class: me === 'A' ? 'b' : 'a' }, ctx.partner.name);
  const story = h('div.wo-story'), ui = h('div.wo-ui', low, tag, pad, top, msg, ptr, story, eye, comp, act, menu); ctx.root.append(ui);
  const close = () => { menu.hidden = true; }, tap = (el, f) => ctx.listen(el, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); el.classList.add('dn'); f(e); }); for (const el of [eye, comp, act]) for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) ctx.listen(el, ev, () => el.classList.remove('dn'));
  tap(act, () => { close(); onUse(); }); tap(eye, () => { close(); onLens(); }); tap(comp, () => { ctx.audio.sfx('tap'); ctx.haptic.tap(); menu.hidden = !menu.hidden; }); ctx.listen(menu, 'pointerdown', e => e.stopPropagation());
  // oynatma çubuğu: alt sol bölgede dokunulan yer merkez olur; üst bölge yarığı taşır
  let jid = null, cx = 0, cy = 0, lid = null; const out = { x: 0, y: 0 }, R = 46;
  const move = (x, y) => { let dx = x - cx, dy = y - cy; const l = Math.hypot(dx, dy); if (l > R * 1.45) { const k = (l - R * 1.45) / l; cx += dx * k; cy += dy * k; joy.style.translate = `${cx - bx}px ${cy - by}px`; } dx = x - cx; dy = y - cy; const q = Math.hypot(dx, dy) || 1, m = Math.min(1, q / R), k = m < .14 ? 0 : (m - .14) / .86; out.x = dx / q * k; out.y = dy / q * k; knob.style.translate = `${dx / q * m * R}px ${dy / q * m * R}px`; };
  const grab = e => { try { pad.setPointerCapture(e.pointerId); } catch { /* işaretçi çoktan kalktı */ } }; let bx = 0, by = 0; const base = () => { joy.style.translate = ''; const r = joy.getBoundingClientRect(), p = ui.getBoundingClientRect(); bx = r.left - p.left + r.width / 2; by = r.top - p.top + r.height / 2; };
  ctx.listen(pad, 'pointerdown', e => { close(); const p = ui.getBoundingClientRect(), x = e.clientX - p.left, y = e.clientY - p.top; if (jid === null && x < p.width * .62 && y > p.height * .52) { base(); jid = e.pointerId; cx = clamp(x, 62, p.width * .55); cy = clamp(y, p.height * .55, p.height - 62); joy.style.translate = `${cx - bx}px ${cy - by}px`; joy.classList.add('on'); move(x, y); grab(e); } else if (lid === null) { lid = e.pointerId; onLensMove(x, y, true); grab(e); } });
  ctx.listen(pad, 'pointermove', e => { const p = ui.getBoundingClientRect(); if (e.pointerId === jid) move(e.clientX - p.left, e.clientY - p.top); else if (e.pointerId === lid) onLensMove(e.clientX - p.left, e.clientY - p.top, false); });
  const up = e => { if (e.pointerId === jid) { jid = null; out.x = out.y = 0; joy.style.translate = ''; knob.style.translate = ''; joy.classList.remove('on'); } else if (e.pointerId === lid) lid = null; }; for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) ctx.listen(pad, ev, up);
  const keys = new Set(), K = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }; ctx.listen(window, 'keydown', e => { if (K[e.code]) keys.add(e.code); else if ((e.code === 'Space' || e.code === 'KeyE') && !e.repeat) onUse(); }); ctx.listen(window, 'keyup', e => keys.delete(e.code));
  const set = (k, v, f) => { if (st[k] !== v) { st[k] = v; f(v); } };
  const H = {
    ui, get stick() { if (keys.size && jid === null) { let x = 0, y = 0; for (const k of keys) { x += K[k][0]; y += K[k][1]; } const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; } return out; }, release() { jid = lid = null; keys.clear(); out.x = out.y = 0; joy.style.translate = knob.style.translate = ''; joy.classList.remove('on'); close(); },
    /** Bağlam mesajı. pri büyükse küçüğü bastırır; sn sonra söner (0 = kalıcı) */
    say(a, b, { pri = 1, t = 4, key = a + b } = {}) { if (msgT > 0 && pri < msgPri) return; if (msgKey === key && msg.classList.contains('on')) { msgT = t || 1e9; msgPri = pri; return; } msgKey = key; msgPri = pri; msgT = t || 1e9; m1.textContent = a; m2.textContent = b || ''; m2.hidden = !b; msg.classList.remove('on'); void msg.offsetWidth; msg.classList.add('on'); },
    hush(pri = 9) { if (msgPri <= pri) { msgT = 0; msgPri = 0; msgKey = ''; msg.classList.remove('on'); } }, get talking() { return msgT > 0 ? msgPri : 0; },
    story([a, b], low) { story.classList.toggle('low', !!low); story.replaceChildren(h('p', a), h('p', b)); story.classList.add('on'); }, storyOff() { story.classList.remove('on'); },
    tick(dt, s) {
      if (msgT > 0 && (msgT -= dt) <= 0) H.hush();
      set('en', Math.round(s.energy), v => { enT.textContent = '%' + v; enF.style.transform = `scaleX(${v / 100})`; ui.classList.toggle('warn', v <= 30); if (st.en0 != null) { const d = v - st.en0; const c = d < 0 ? 'hit' : 'heal'; top.classList.remove('hit', 'heal'); void top.offsetWidth; top.classList.add(c); } st.en0 = v; });
      set('sh', s.shards, v => sh.forEach((e, i) => e.classList.toggle('on', i < v)));
      set('act', !s.act ? '' : s.act.act === 'flip' && s.pulled(s.act.o) ? 'unflip' : s.act.act, v => { act.classList.toggle('on', !!v); act.classList.toggle('soft', v === 'unflip' || v === 'unecho'); actI.replaceChildren(v ? icon(VERB[v][1], 30) : ''); actL.textContent = v ? VERB[v][0] : 'Yarık'; act.setAttribute('aria-label', v ? VERB[v][0] : 'Öteki boyuta bak'); });
      set('lens', s.lens, v => eye.classList.toggle('on', v)); set('eye', !!s.act, v => eye.classList.toggle('show', v));
      set('call', s.call, v => comp.classList.toggle('call', v)); set('nd', Math.round(s.needle * 57.3 / 4), v => needle.lastElementChild.style.transform = `rotate(${v * 4}deg)`);
      const p = s.ptr; set('po', !!p, v => ptr.hidden = !v); if (p) ptr.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.a.toFixed(2)}rad)`;
      const tg = s.tag; set('to', tg ? 1 : 0, v => tag.classList.toggle('on', !!v)); if (tg) tag.style.transform = `translate(${tg.x.toFixed(1)}px,${tg.y.toFixed(1)}px) translate(-50%,-100%)`; set('hide', s.hide, v => ui.classList.toggle('off', v));
    },
    press() { act.classList.remove('go'); void act.offsetWidth; act.classList.add('go'); }, hurt() { low.classList.remove('go'); void low.offsetWidth; low.classList.add('go'); }, shard(i) { const e = sh[i]; e?.classList.remove('pop'); void e?.getBoundingClientRect(); e?.classList.add('pop'); },
  }; return H;
}
