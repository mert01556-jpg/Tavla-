// “Bu akşam ne oynasak?”: adalardan bir halka döner, öne gelen oyun başlar. İki telefon aynı dönüşü aynı anda görür:
// yalnız dönüşün tarifi yollanır ('rl:spin'), konum iki tarafta da ortak saatten (session.now) hesaplanır.
// Çeviren telefon oyunu başlatır. İletiler: rl:open {k} • rl:kind {k} • rl:spin {id,k,p0,win,at,by} • rl:go {id} • rl:stay {id} • rl:here (geldim) • rl:busy • rl:bye
import { h, clamp, uid, ek } from '../core/util.js';
import { icon, btn, ibtn, toast, topSheet, closeSheets } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { session } from '../core/session.js';
import { store } from '../core/store.js';
import { runtime } from '../core/runtime.js';
import { app } from '../core/app.js';
import { GAMES, KINDS, gameById } from '../games/registry.js';
import { series, totalStars } from '../core/progress.js';
import { worldArt, quickPlay, pName, pEk, loadLevels, setupText, nextLevel, bolumAdi, recents } from './sh-lib.js';
import { durum } from './sh-duel.js';
import { duelScore } from './sh-couple.js';
import { burst } from './sh-sky.js';
import { calm, trail } from './sh-move.js';

const DUR = 5200, COUNT = 4000, CH = [{ id: '', title: 'Hepsi', icon: 'sparkles' }, ...KINDS], pool = k => GAMES.filter(g => !g.hub && (!k || g.kind === k));
const mod = (a, n) => ((a % n) + n) % n, okKind = k => CH.some(c => c.id === k) ? k : '';
/** Hızlı başlar, uzun uzun yavaşlar; sonda bir parmak geri yaslanır */
const turn = t => t >= 1 ? 1 : 1 - (1 - t) ** 3.6 + Math.sin(Math.PI * clamp((t - .86) / .14)) * .0022;
const LAF = ['Yıldızlar düşünüyor…', 'Ne çıkarsa bahtımıza…', 'İtiraz eden çayı koyar…', 'Mızıkçılık yok, söz verdik…', 'Kader zarını atıyor…', 'Göz kırpan kaybeder…', 'Çıkan oyundan kaçmak yok…'];
/** Dönüş sırasındaki söz iki telefonda aynıdır */
const lafOf = sp => LAF[[...String(sp.id)].reduce((a, c) => a + c.charCodeAt(0), 0) % LAF.length];
let R = null; // açık rulet

export function openRulet({ kind = '', remote } = {}) {
  if (R) { if (remote) return R; if (!R.spin) R.setKind(okKind(kind)); return R; }
  const el = h('div.rl', { role: 'dialog', 'aria-label': 'Bu akşam ne oynasak?' }), ring = h('div.rl-r'), name = h('h1'), sub = h('p.rl-s'), meta = h('div.hm-meta'), foot = h('div.rl-f'), who = h('p.rl-w');
  const ink = h('i.hm-kink'), chips = CH.map(c => h('button.hm-kd', { onclick: () => { if (S.spin || S.kind === c.id) return; audio.sfx('pop'); haptic.tap(); S.setKind(c.id); session.send('rl:kind', { k: c.id }); } }, icon(c.icon, 17), h('span', c.title)));
  const S = R = { el, kind: '', spin: null, list: [], pos: 0, items: [], busy: false, here: !!remote, free: 0, done: null };
  el.append(h('i.rl-g'), h('div.topbar.rl-top', ibtn('x', () => S.close(), { aria: 'Kapat', sfx: 'back' }), h('div.grow', h('h2', 'Bu akşam ne oynasak?'), who)), h('div.hm-kinds', { role: 'group', 'aria-label': 'Oyun türü' }, ink, chips), h('div.rl-st', h('div.rl-o', { html: orbit() }), ring, h('div.rl-m', { html: '<svg viewBox="0 0 40 34"><defs><linearGradient id="rlm" x1="0" x2="1"><stop offset="0" stop-color="#6fdcf5"/><stop offset=".5" stop-color="#ffe0a0"/><stop offset="1" stop-color="#ff8fc4"/></linearGradient></defs><path d="M20 32C14 24 4 18 4 10a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 8-10 14-16 22Z" fill="url(#rlm)" stroke="#fff6dc" stroke-width="2" stroke-linejoin="round"/></svg>' })), h('div.rl-i', name, sub, meta), foot);
  document.getElementById('app').append(el); requestAnimationFrame(() => el.classList.add('on')); const un = app.layer({ close: () => S.close(), back: () => S.close() }), off = [un];

  // --- halka ---
  let front = -1, W = 0, H = 0, raf = 0, lastTick = 0;
  const size = () => { W = ring.clientWidth; H = ring.clientHeight; const b = chips[CH.findIndex(c => c.id === S.kind)]; if (b) { ink.style.transform = `translateX(${b.offsetLeft}px)`; ink.style.width = b.offsetWidth + 'px'; } }, ro = new ResizeObserver(size); ro.observe(ring); off.push(() => ro.disconnect());
  S.setKind = k => { S.kind = k; S.list = pool(k); front = -1; S.done = null; el.classList.remove('land'); chips.forEach((b, i) => { b.classList.toggle('on', CH[i].id === k); b.setAttribute('aria-pressed', CH[i].id === k); }); S.items = S.list.map((g, i) => { const e = h('div.rl-n', { style: { '--c1': g.c1, '--c2': g.c2 } }, h('div', { style: { '--i': i } }, worldArt(g.id, { small: true }))); return e; }); ring.replaceChildren(...S.items); S.pos = mod(Math.round(S.pos), S.list.length); size(); draw(); drawFoot(); };
  const place = () => { const N = S.items.length, n = S.pos, big = Math.min(W * .72, H * .68), rx = W * .395, ry = H * .235; for (let i = 0; i < N; i++) { let d = mod(i - n, N); if (d > N / 2) d -= N; const th = d / N * Math.PI * 2, near = Math.exp(-((d / .62) ** 2)), z = (Math.cos(th) + 1) / 2, push = Math.sign(d) * Math.min(1, Math.abs(d)) * W * .17 * z, s = .24 + .1 * z * z + .66 * near, e = S.items[i];
    e.style.width = e.style.height = big + 'px'; e.style.transform = `translate3d(${(W / 2 - big / 2 + Math.sin(th) * rx + push).toFixed(1)}px,${(H * .39 - big / 2 + Math.cos(th) * ry + near * H * .03).toFixed(1)}px,0) scale(${s.toFixed(3)})`; e.style.opacity = (.42 + .58 * Math.max(z ** 1.6, near)).toFixed(2); e.style.zIndex = Math.round((z + near) * 100); }
    const f = mod(Math.round(n), N); if (f !== front) { if (front >= 0 && S.spin) { const t = performance.now(); if (t - lastTick > 45) { lastTick = t; audio.sfx('tick', { vol: .5, pitch: .9 + .5 * Math.random() }); haptic(6); } } front = f; label(S.list[f]); } };
  const label = g => { name.textContent = g.title; name.classList.toggle('s', g.title.length > 13); sub.textContent = g.sub; el.style.setProperty('--c1', g.c1); el.style.setProperty('--c2', g.c2); };
  const draw = () => { if (W && S.items.length) place(); };
  let sonT = 0; const tick = t0 => { raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t0 - sonT) / 1000 || 0); sonT = t0; const N = S.items.length, now = session.now(), sp = S.spin; if (sp) { const t = (now - sp.at) / DUR; if (t < 0) { draw(); return; } const k = calm() ? (t > .12 ? 1 : 0) : turn(t); S.pos = sp.p0 + sp.way * k; if (k >= 1) { S.pos = sp.win; S.spin = null; land(sp); } } else if (G) { S.pos = G.p - G.dx / (W * .34); } else if (!S.done && performance.now() > S.free && !calm()) S.pos += .27 * dt; if (S.pos > 1e6) S.pos = mod(S.pos, N); draw(); };

  // --- çevirme ---
  S.start = sp => { // iki telefonda da aynı tarif
    if (S.spin && (S.spin.at < sp.at || (S.spin.at === sp.at && S.spin.by <= sp.by))) return false; clearTimeout(S.tm); clearInterval(S.iv); G = null; if (S.kind !== sp.k || !S.items.length) S.setKind(sp.k); const N = S.items.length; S.done = null; el.classList.remove('land'); el.classList.add('spin'); const p0 = mod(sp.p0, N); S.spin = { ...sp, p0, way: (N > 9 ? 3 : 5) * N + mod(sp.win - p0, N) }; meta.replaceChildren(); audio.sfx('whoosh'); haptic.ok(); drawFoot(); return true;
  };
  S.throw = () => { if (S.spin) return; const N = S.list.length, skip = new Set([S.done?.g.id, ...recents().slice(0, 2)]), fresh = S.list.map((_, i) => i).filter(i => !skip.has(S.list[i].id)), from = fresh.length ? fresh : S.list.map((_, i) => i), win = from[crypto.getRandomValues(new Uint32Array(1))[0] % from.length]; const sp = { id: uid(6), k: S.kind, p0: mod(S.pos, N), win, at: session.now() + (session.online ? 260 : 0), by: session.side || 'A' }; if (S.start(sp)) session.send('rl:spin', sp); };
  const land = sp => {
    const g = S.list[sp.win], mine = sp.by === (session.side || 'A'); S.done = { ...sp, g, mine }; el.classList.remove('spin'); el.classList.add('land'); audio.sfx('win'); haptic.ok(); if (!calm()) { const r = ring.getBoundingClientRect(), q = el.getBoundingClientRect(); burst(el, r.left - q.left + r.width / 2, r.top - q.top + r.height * .55, { n: 46, v: 300, g: 160, colors: [g.c1, g.c2, '#ffd27a', '#fff3d0'] }); }
    const s = g.vs && series(g.id); sub.textContent = g.vs && session.paired ? durum(g.id) : g.tag; meta.replaceChildren(...[s && s.A + s.B + s.draw ? duelScore(s) : !(g.vs && session.paired) && h('span', icon(g.vs ? 'swords' : 'users', 16), g.vs ? 'İlk kapışma' : KINDS.find(k => k.id === g.kind).sub)].filter(Boolean)); if (!g.vs) loadLevels(g.id).then(L => { if (S.done?.id === sp.id && L.flat.length && totalStars(g.id)) meta.append(h('span', bolumAdi(L.flat[nextLevel(g.id, L) - 1]))); }); else loadLevels(g.id).then(L => { const t = setupText(g.id, L); if (S.done?.id === sp.id && t) meta.append(h('span', t)); });
    if (session.online && !S.busy) { S.end = session.now() + COUNT; S.iv = setInterval(() => { const n = Math.ceil((S.end - session.now()) / 1000); if (n !== S.n && n > 0) { S.n = n; audio.sfx('tick', { pitch: 1.2 }); drawFoot(); } if (n <= 0) { clearInterval(S.iv); S.iv = 0; if (mine) S.go(); else S.tm = setTimeout(() => R === S && S.done && drawFoot(S.end = 0), 3500); } }, 100); S.n = Math.ceil(COUNT / 1000); } else S.end = 0; drawFoot();
  };
  S.go = () => { const g = S.done?.g; if (!g || runtime.active) return; clearInterval(S.iv); audio.sfx('go'); if (!session.online) S.close(); quickPlay(g.id); };
  S.stay = (send = true) => { clearInterval(S.iv); clearTimeout(S.tm); S.iv = 0; S.end = 0; if (send && S.done) session.send('rl:stay', { id: S.done.id }); drawFoot(); };
  function drawFoot() {
    const on = session.online, p = pName(), bir = on && S.here && !S.busy; who.textContent = S.busy ? `${p} şu an bir oyunda` : bir ? `${pEk('le')} aynı göğe bakıyorsunuz` : on && S.cagir < 4 ? `${p} çağrılıyor…` : 'Çevirin, kararı yıldızlar versin'; who.className = 'rl-w' + (bir ? ' on' : '');
    if (S.spin) return foot.replaceChildren(h('p.rl-c', lafOf(S.spin)), h('p.rl-h', on ? S.spin.by !== session.side ? `${p} çevirdi` : bir ? `${ek(p, 'da')} aynı anda izliyor` : '' : ''));
    if (!S.done) return foot.replaceChildren(btn('Çevir', S.throw, { cls: 'primary block big', ic: 'refresh-cw', sfx: 'go' }), h('p.rl-h', 'ya da halkayı parmağınla fırlat'));
    const again = btn('Bir daha', S.throw, { cls: 'ghost grow', ic: 'refresh-cw' }); if (S.end && S.iv) return foot.replaceChildren(h('p.rl-c', 'Başlıyor ', h('b', S.n)), h('div.row', btn('Dur, bakalım', () => S.stay(), { cls: 'ghost grow', ic: 'hand' }), again));
    foot.replaceChildren(btn(S.done.g.vs ? 'Kapışalım' : 'Oynayalım', () => { S.done.mine || !session.online ? S.go() : session.send('rl:go', { id: S.done.id }); }, { cls: 'primary block big', ic: S.done.g.vs ? 'swords' : 'play' }), h('div.row', again));
  }
  // --- parmakla fırlatma ---
  let G = null; ring.addEventListener('pointerdown', e => { if (e.isPrimary) G = null; if (S.spin || G || (S.done && S.iv)) return; G = { id: e.pointerId, x: e.clientX, p: S.pos, dx: 0, s: trail(e.timeStamp) }; if (S.done) { S.done = null; el.classList.remove('land'); meta.replaceChildren(); drawFoot(); } try { ring.setPointerCapture(e.pointerId); } catch {} });
  ring.addEventListener('pointermove', e => { if (!G || G.id !== e.pointerId) return; G.dx = e.clientX - G.x; G.s.add(e.timeStamp, G.dx); });
  const up = e => { if (!G || G.id !== e.pointerId) return; const g = G, v = g.s.speed(e.timeStamp); S.pos = g.p - g.dx / (W * .34); G = null; S.free = performance.now() + 1600; if (Math.abs(v) > .55 && Math.abs(g.dx) > 16 && e.type !== 'pointercancel') S.throw(); }; ring.addEventListener('pointerup', up); ring.addEventListener('pointercancel', up);

  // Çağrıyı karşı telefon duydu mu? Uygulamayı yeni açtıysa ilk ileti boşa düşebilir: gelene dek birkaç kez yinele
  S.cagir = 0; const cagir = setInterval(() => { if (S.here || S.busy || !session.online || S.cagir > 3) return; if (++S.cagir < 4) session.send('rl:open', { k: S.kind }); drawFoot(); }, 2600);
  S.close = (send = true) => { if (R !== S) return; R = null; if (send && session.online) session.send('rl:bye'); clearTimeout(S.tm); clearInterval(S.iv); clearInterval(cagir); cancelAnimationFrame(raf); off.forEach(f => f()); el.classList.remove('on'); setTimeout(() => el.remove(), calm() ? 120 : 300); };
  off.push(session.on('status', () => { if (!session.online) { S.busy = S.here = false; S.cagir = 0; if (S.iv) S.stay(false); } drawFoot(); }), session.on('online', () => session.send('rl:open', { k: S.kind })), session.on('partner', () => drawFoot()));
  S.foot = drawFoot; S.pos = remote?.p0 ?? Math.random() * pool(okKind(kind)).length; S.setKind(okKind(kind)); raf = requestAnimationFrame(tick); audio.sfx('magic', { vol: .7 }); if (!remote) session.send('rl:open', { k: S.kind }); return S;
}
const orbit = () => '<svg viewBox="0 0 400 200" preserveAspectRatio="none" fill="none"><defs><linearGradient id="rlo"><stop offset="0" stop-color="#6fdcf5"/><stop offset=".5" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff8fc4"/></linearGradient></defs><ellipse cx="200" cy="100" rx="192" ry="92" stroke="url(#rlo)" stroke-width="7" opacity=".13" vector-effect="non-scaling-stroke"/><ellipse cx="200" cy="100" rx="192" ry="92" stroke="url(#rlo)" stroke-width="1.8" opacity=".8" vector-effect="non-scaling-stroke"/></svg>';

// ---------- partnerin ruleti ----------
/** Partner bir şey yazıyor, oynuyor ya da açık bir sayfadaysa araya girme */
const inGame = () => runtime.active || app.cur?.name === 'game', typing = () => /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '') || topSheet()?.lock || ['welcome', 'connect'].includes(app.cur?.name);
const join = k => { if (inGame()) { session.send('rl:busy'); return null; } if (R) return R; if (typing()) return null; closeSheets(); app.closeLayers(); const s = openRulet({ kind: k, remote: { p0: 0 } }); toast(`${pName()} ruleti açtı`, { ic: 'dices' }); return s; };
const geldim = s => { session.send('rl:here'); if (!s.here) { s.here = true; s.foot(); } };
const valid = d => d && typeof d === 'object' && okKind(d.k) === d.k;
session.onMsg('rl:open', d => { if (!valid(d)) return; const was = !!R, s = join(d.k); if (s) geldim(s); if (s && was && !s.spin && !s.done && session.side === 'B') s.setKind(d.k); });
session.onMsg('rl:kind', d => { if (valid(d) && R && !R.spin) R.setKind(d.k); });
session.onMsg('rl:spin', d => { if (!valid(d) || !Number.isFinite(d.at) || !Number.isFinite(d.p0) || !pool(d.k)[d.win] || !/^[AB]$/.test(d.by)) return; const s = join(d.k); if (s) { geldim(s); s.busy = false; s.start({ id: String(d.id), k: d.k, p0: d.p0, win: d.win | 0, at: Math.min(d.at, session.now() + 1500), by: d.by }); } });
session.onMsg('rl:stay', d => { if (R?.done && R.done.id === d?.id) { R.stay(false); toast(`${pName()} biraz düşünmek istiyor`, { ic: 'hand' }); } });
session.onMsg('rl:go', d => { if (R?.done?.id === d?.id && R.done.mine) R.go(); });
session.onMsg('rl:busy', () => { if (!R) return; R.busy = true; if (R.iv) R.stay(false); R.foot(); });
session.onMsg('rl:here', () => { if (R && !R.here) { R.here = true; R.busy = false; R.foot(); } });
session.onMsg('rl:bye', () => { if (!R) return; R.here = false; R.cagir = 9; if (R.iv) R.stay(false); else R.foot(); });
