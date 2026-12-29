// Ana menü: yaşayan gece göğü. On dünya iki ışık ipine asılı; dikey kaydırdıkça dünyadan dünyaya geçilir.
import { h, fmt, clamp } from '../core/util.js';
import { icon, ibtn, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store, local } from '../core/store.js';
import { session } from '../core/session.js';
import { GAMES } from '../games/registry.js';
import { totalStars, dailyQuests } from '../core/progress.js';
import { Sky } from './sh-sky.js';
import { dock, openIsland } from './sh-dock.js';
import { coupleCard } from './sh-couple.js';
import { loadLevels, nextLevel, launch, worldArt, bestSync, heartIcon, countUp } from './sh-lib.js';

const starIc = s => { const i = icon('star', s); i.classList.add('fillh'); return i; };
export function mount(el, p, app) {
  audio.music?.('menu', { vol: .7 });
  let idx = clamp(GAMES.findIndex(g => g.id === (p.game || local.get('homeWorld'))), 0, 9), S = 0, W = 0, mapOpen = false; const off = [];
  const sky = new Sky(el, GAMES[idx]);
  const secs = GAMES.map((g, i) => section(g, i, app)), scroll = h('div.hm-scroll', secs.map(s => s.el));
  // --- üst bölüm ---
  const [card, offCard] = coupleCard(app); off.push(offCard);
  const hv = h('b', fmt(store.hearts)); let hearts = store.hearts;
  const hBtn = h('button.hm-chip.hrt', { 'aria-label': 'Sevgi puanı ve mağaza', onclick: () => { audio.sfx('tap'); haptic.tap(); app.go('shop').catch(() => toast('Mağaza birazdan burada olacak', { ic: 'shopping-bag' })); } }, heartIcon(19), hv, h('span.plus', icon('shopping-bag', 15)));
  const qv = h('b'), qBtn = h('button.hm-chip.qst', { onclick: () => { audio.sfx('tap'); haptic.tap(); app.go('quests'); } }, icon('gift', 19), qv);
  const drawQ = () => { const q = dailyQuests(), n = q.filter(x => x.have >= x.need).length, c = q.some(x => x.have >= x.need && !x.claimed); qv.replaceChildren(c ? 'Ödül hazır' : h('span.lg', 'Görevler '), c ? '' : `${n}/${q.length}`); qBtn.classList.toggle('hot', c); qBtn.setAttribute('aria-label', 'Günlük görevler'); }; drawQ();
  const mapBtn = ibtn('compass', () => openMap(), { aria: 'Tüm dünyalar' }), setBtn = ibtn('settings', () => app.go('settings'), { aria: 'Ayarlar' });
  const top = h('div.hm-top', card, h('div.hm-chips', hBtn, qBtn, h('i.grow'), mapBtn, setBtn));
  // --- sağdaki yıldız dizisi ---
  const dots = GAMES.map((g, i) => h('i', { style: { '--c': g.c1 } })), rail = h('button.hm-rail', { 'aria-label': 'Tüm dünyalar', onclick: () => { audio.sfx('tap'); openMap(); } }, dots);
  const map = skyMap(i => { closeMap(); jump(i, false); }, () => closeMap());
  el.append(scroll, rail, top, dock('home', app), map.el);

  // Sayfalama elle yapılır: parmağı bire bir izler, bırakınca yaylanır. (Tarayıcının snap'i kaydırma sonunda eski dünyaya geri çekebiliyordu.)
  const N = GAMES.length - 1; let pos = idx, goal = idx, vel = 0, spring = 0, lt = 0;
  const jump = (i, smooth = true) => { goal = clamp(i, 0, N); if (!smooth) { cancelAnimationFrame(spring); spring = 0; vel = 0; pos = goal; apply(); return; } if (!spring) { lt = performance.now(); spring = requestAnimationFrame(tick); } };
  const tick = t => { let dt = Math.min(.064, Math.max(.001, (t - lt) / 1000)); lt = t; const w = 13.5; /* kritik sönümlü yay */ const x = pos - goal, c = vel + w * x, e = Math.exp(-w * dt); pos = goal + (x + c * dt) * e; vel = (vel - w * c * dt) * e;
    if (Math.abs(pos - goal) < .0012 && Math.abs(vel) < .02) { pos = goal; vel = 0; spring = 0; } else spring = requestAnimationFrame(tick); apply(); };
  const setIdx = i => { if (i === idx && secs[i].el.classList.contains('on')) return; const ch = i !== idx; idx = i; local.d.homeWorld = GAMES[i].id; secs.forEach((s, j) => s.el.classList.toggle('on', j === i)); dots.forEach((d, j) => d.classList.toggle('on', j === i)); sky.tint(GAMES[i]); if (ch) { audio.sfx('swoosh', { vol: .35 }); haptic(6); } };
  const apply = () => { if (!S) return; const f = pos; sky.scroll = f;
    secs.forEach((s, i) => { const d = i - f, a = Math.abs(d), vis = a < 1.05; if (vis !== s.vis) s.el.style.visibility = (s.vis = vis) ? '' : 'hidden'; if (!vis) return; s.el.style.transform = `translate3d(0,${(d * S).toFixed(1)}px,0)`; s.art.style.transform = `translate3d(0,${(-d * S * (d > 0 ? .3 : .07)).toFixed(1)}px,0) scale(${(1 - Math.min(1, a) * .2).toFixed(3)})`; s.art.style.opacity = clamp(1.25 - a * .9).toFixed(3); s.info.style.transform = `translate3d(0,${(d * 90).toFixed(1)}px,0)`; s.info.style.opacity = clamp(1 - a * 2.1).toFixed(3); });
    setIdx(clamp(Math.round(f), 0, N)); };
  // Dikey ya da yatay kaydırma: ikisi de bir dünya ilerletir. Kısa bir fiske yeter; uçlarda lastik gibi direnir.
  let P = null, eat = 0;
  scroll.addEventListener('pointerdown', e => { if (P || (e.pointerType === 'mouse' && e.button)) return; P = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: 0, base: 0, from: goal, s: [] }; });
  scroll.addEventListener('pointermove', e => { if (!P || e.pointerId !== P.id) return; const dx = P.x - e.clientX, dy = P.y - e.clientY;
    if (!P.ax) { if (Math.hypot(dx, dy) < 9) return; P.ax = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; cancelAnimationFrame(spring); spring = 0; vel = 0; P.base = pos; P.o = P.ax === 'x' ? dx : dy; try { scroll.setPointerCapture(P.id); } catch {} }
    const m = (P.ax === 'x' ? dx : dy) - P.o, len = P.ax === 'x' ? W * .95 : S * .8; let q = P.base + m / len; if (q < 0) q = q / (1 - q * 4); else if (q > N) q = N + (q - N) / (1 + (q - N) * 4); P.m = m; P.len = len; P.s.push([e.timeStamp, m]); if (P.s.length > 6) P.s.shift(); pos = q; apply(); });
  const up = e => { if (!P || e.pointerId !== P.id) return; const p = P; P = null; if (!p.ax) return; eat = performance.now(); if (!hinted) { hinted = true; local.set('swiped', true); hint?.classList.add('bye'); setTimeout(() => hint?.remove(), 400); }
    const [t0, m0] = p.s[0] || [0, 0], [t1, m1] = p.s[p.s.length - 1] || [0, 0], v = t1 > t0 && e.timeStamp - t1 < 90 ? (m1 - m0) / (t1 - t0) : 0; let to = p.from; if (Math.abs(p.m) > p.len * .16 || (Math.abs(v) > .28 && Math.abs(p.m) > 14)) to += Math.sign(Math.abs(v) > .28 ? v : p.m); jump(to); vel = clamp(v * 1000 / p.len, -9, 9); };
  scroll.addEventListener('pointerup', up); scroll.addEventListener('pointercancel', up);
  scroll.addEventListener('click', e => { if (performance.now() - eat < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  let wh = 0; scroll.addEventListener('wheel', e => { if (performance.now() - wh < 420 || Math.abs(e.deltaY) < 8) return; wh = performance.now(); jump(goal + Math.sign(e.deltaY)); }, { passive: true });
  let hinted = !!local.get('swiped'), hint = null; if (!hinted) { hint = h('div.hm-hint', h('i'), h('span', 'Kaydır, diğer dünyaları gör')); el.append(hint); }
  const ro = new ResizeObserver(() => { const s = scroll.clientHeight, w = scroll.clientWidth; if (!s || !w || (s === S && w === W)) return; S = s; W = w; const tp = parseFloat(getComputedStyle(top).height) + 4; secs.forEach((x, i) => x.threads(W, S, tp, i)); apply(); }); ro.observe(scroll);
  // --- genel bakış ---
  function openMap() { map.draw(idx); map.focus(); mapOpen = true; el.classList.add('mapping'); haptic.tap(); }
  function closeMap() { mapOpen = false; el.classList.remove('mapping'); }
  app.cur && (app.cur.onBack = () => { if (!mapOpen) return false; closeMap(); });
  let tm; off.push(store.on('change', () => { tm ||= setTimeout(() => { tm = 0; if (store.hearts !== hearts) { countUp(hv, store.hearts, { from: hearts, ms: 700 }); hearts = store.hearts; hBtn.classList.remove('bump'); void hBtn.offsetWidth; hBtn.classList.add('bump'); } drawQ(); secs.forEach(s => s.draw()); }, 150); }));
  return () => { off.forEach(f => f()); clearTimeout(tm); cancelAnimationFrame(spring); ro.disconnect(); sky.destroy(); local.flush(); };
}

function section(g, i, app) {
  const thr = h('div.hm-thr'), art = h('div.hm-art', h('div.hm-swing', h('i.hm-glow'), worldArt(g.id))), meta = h('div.hm-meta'), lab = h('small'), play = h('button.hm-play', { onclick: () => { audio.sfx('go'); haptic.ok(); start(); } }, h('span.hm-pi', icon(g.hub ? 'tree-palm' : 'play', 24)), h('span', h('b', g.hub ? 'Adaya git' : 'Oyna'), lab));
  const lv = h('button.hm-lv', { 'aria-label': `${g.title} bölümleri`, onclick: () => { audio.sfx('tap'); haptic.tap(); app.go('levels', { game: g.id }); } }, icon('map', 22), h('span', 'Bölümler'));
  const info = h('div.hm-info', h('h1', g.title), h('p.hm-sub', g.sub), h('p.hm-tag', g.tag), meta, h('div.hm-act', play, !g.hub && lv));
  const el = h('section.hm-w', { style: { '--c1': g.c1, '--c2': g.c2 }, dataset: { game: g.id } }, thr, art, info); let L;
  const start = async () => { if (g.hub) return openIsland(); if (!L) L = await loadLevels(g.id); if (!el.isConnected) return; L.renderMenu ? app.go('levels', { game: g.id }) : launch(g.id, nextLevel(g.id, L)); };
  art.addEventListener('click', () => { audio.sfx('tap'); g.hub ? openIsland() : app.go('levels', { game: g.id }); });
  const draw = () => { if (g.hub) { lab.textContent = 'Seviye ' + store.level.level; meta.replaceChildren(h('span', icon('users', 17), store.count('plays') ? `${fmt(store.count('plays'))} oyun birlikte` : 'İlk ışıkları yakın')); return; } if (!L) { lab.textContent = ''; return; }
    const s = totalStars(g.id), b = bestSync(g.id), n = nextLevel(g.id, L); lab.textContent = L.flat[n - 1] ? 'Bölüm ' + n : ''; lab.hidden = !lab.textContent;
    meta.replaceChildren(h('span.st', starIc(17), h('b', fmt(s)), L.total ? ` / ${fmt(L.total * 3)}` : ' yıldız'), h('span', icon('heart-handshake', 17), b ? h('b', 'En iyi uyum %' + b) : 'Henüz oynanmadı')); };
  loadLevels(g.id).then(x => { L = x; draw(); }); draw();
  const threads = (W, S, tp, i) => { const cx = W / 2, k = tp + 6, amp = W * .44, dir = i % 2 ? -1 : 1, x = (y, s) => cx + s * dir * amp * Math.sin(Math.PI * (y - k) / S); const path = s => { let d = ''; for (let j = 0; j <= 28; j++) { const y = -2 + (S + 4) * j / 28; d += (j ? 'L' : 'M') + x(y, s).toFixed(1) + ' ' + y.toFixed(1); } return d; };
    const A = path(1), B = path(-1), id = 'th' + i, gr = (n, c) => `<linearGradient id="${id + n}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${S}"><stop offset="0" stop-color="${c}"/><stop offset="${((k - 34) / S).toFixed(3)}" stop-color="${c}"/><stop offset="${(k / S).toFixed(3)}" stop-color="#ffe2a0"/><stop offset="${((k + 46) / S).toFixed(3)}" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    const st = (d, n) => `<path d="${d}" stroke="url(#${id + n})" stroke-width="9" opacity=".10"/><path d="${d}" stroke="url(#${id + n})" stroke-width="4" opacity=".25"/><path d="${d}" stroke="url(#${id + n})" stroke-width="1.7"/>`;
    thr.innerHTML = `<svg viewBox="0 0 ${W} ${S}" width="${W}" height="${S}" fill="none" stroke-linejoin="round"><defs>${gr('a', '#6fdcf5')}${gr('b', '#ff8fc4')}</defs>${st(A, 'a')}${st(B, 'b')}</svg><i class="hm-knot" style="top:${k}px"></i>` + [0, 1, 2].map(j => `<i class="hm-sp a" style="offset-path:path('${A}');animation-delay:${-j * 2.4}s"></i><i class="hm-sp b" style="offset-path:path('${B}');animation-delay:${-j * 2.4 - 1.1}s"></i>`).join(''); el.style.setProperty('--tp', k + 'px'); };
  return { el, art, info, draw, threads };
}

/** On dünyanın takımyıldızı */
function skyMap(pick, close) {
  const body = h('div.mp-b'), el = h('div.hm-map', { role: 'dialog', 'aria-label': 'Tüm dünyalar' }, h('div.mp-h', h('div.grow', h('h2', 'Göğümüz'), h('p.dim')), ibtn('x', close, { aria: 'Kapat' })), h('div.scroll.grow', body));
  const draw = idx => {
    const pts = GAMES.map((g, i) => [i % 2 ? 73 + (i % 4 === 1 ? -4 : 3) : 27 + (i % 4 ? 4 : -3), 8 + i * 8.8]), curve = s => { let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i], m = (b + e) / 2 + s * 1.7; d += `C${(a + c) / 2 + s * 7} ${b} ${(a + c) / 2 - s * 7} ${e} ${c} ${e}`; } return d; };
    body.replaceChildren(h('div.mp-l', { html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none"><path d="${curve(1)}" stroke="#6fdcf5" vector-effect="non-scaling-stroke" stroke-width="1.8" opacity=".75"/><path d="${curve(-1)}" stroke="#ff8fc4" vector-effect="non-scaling-stroke" stroke-width="1.8" opacity=".75"/></svg>` }),
      ...GAMES.map((g, i) => h('button.mp-n', { class: i === idx ? 'on' : '', style: { left: pts[i][0] + '%', top: pts[i][1] + '%', '--c1': g.c1, '--c2': g.c2, '--i': i }, onclick: () => { audio.sfx('whoosh'); haptic.tap(); pick(i); } }, worldArt(g.id, { small: true }), h('b', g.title), h('span', g.hub ? 'Ortak köşeniz' : [starIc(14), ' ' + fmt(totalStars(g.id))]))));
    el.querySelector('.mp-h p').textContent = `${fmt(GAMES.reduce((s, g) => s + totalStars(g.id), 0))} yıldız topladınız`;
  };
  const focus = () => { const n = body.querySelector('.mp-n.on'), sc = body.parentElement; if (n) sc.scrollTop = n.offsetTop - sc.clientHeight / 2; };
  return { el, draw, focus };
}
