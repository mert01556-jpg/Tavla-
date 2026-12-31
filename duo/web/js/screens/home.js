// Ana menü: yaşayan gece göğünde iki ışık ipine asılı adalar. Dikey kaydırdıkça oyundan oyuna geçilir; türe göre süzülür.
// Yalnızca yakındaki adalar kurulur (en çok 5 bölüm DOM'da). Yatay kaydırma sekmelere (sola) ve yan menüye (sağa) aittir.
import { h, fmt, clamp } from '../core/util.js';
import { icon, ibtn, toast } from '../core/ui.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { store, local } from '../core/store.js';
import { session } from '../core/session.js';
import { GAMES, KINDS } from '../games/registry.js';
import { totalStars, dailyQuests, series } from '../core/progress.js';
import { Sky } from './sh-sky.js';
import { openIsland } from './sh-dock.js';
import { coupleCard, duelScore } from './sh-couple.js';
import { calm, trail, wait } from './sh-move.js';
import { durum } from './sh-duel.js';
import { loadLevels, nextLevel, launch, quickPlay, worldArt, bestSync, heartIcon, countUp, setupText, warmArt, adiyla } from './sh-lib.js';

const bosta = f => (globalThis.requestIdleCallback || (g => setTimeout(g, 60)))(f, { timeout: 900 });
const starIc = s => { const i = icon('star', s); i.classList.add('fillh'); return i; };
const CHIPS = [{ id: '', title: 'Hepsi', icon: 'sparkles' }, ...KINDS], listOf = k => k ? GAMES.filter(g => g.kind === k) : GAMES;
/** İki rengin üç çizgisi: yan menü simgesi */
export const menuIcon = () => h('span.mnu-i', { html: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 6.500h16" stroke="#6fdcf5"/><path d="M4 12h10" stroke="#ffd27a"/><path d="M4 17.500h13" stroke="#ff8fc4"/></svg>' });

export function mount(el, p, app) {
  audio.music?.('menu', { vol: .7 });
  const want = p.game || local.get('homeWorld'); let kind = local.get('homeKind', ''); if (!CHIPS.some(c => c.id === kind) || (p.game && kind && !listOf(kind).some(g => g.id === p.game))) kind = '';
  let list = listOf(kind), idx = clamp(list.findIndex(g => g.id === want), 0, list.length - 1), S = 0, W = 0, tp = 130, mapOpen = false; const off = [], secs = new Map();
  const sky = new Sky(el, list[idx]), scroll = h('div.hm-scroll');
  // --- üst bölüm ---
  const [card, offCard] = coupleCard(app); off.push(offCard);
  const hv = h('b', fmt(store.hearts)); let hearts = store.hearts;
  const hBtn = h('button.hm-chip.hrt', { 'aria-label': 'Sevgi puanı ve mağaza', onclick: () => { audio.sfx('tap'); haptic.tap(); app.go('shop').catch(() => toast('Mağaza açılamadı, bir daha dener misin?', { ic: 'shopping-bag' })); } }, heartIcon(19), hv, h('span.plus', icon('shopping-bag', 15)));
  const qv = h('b'), qBtn = h('button.hm-chip.qst', { onclick: () => { audio.sfx('tap'); haptic.tap(); import('./quests.js').then(m => el.isConnected && m.openQuests(app)); } }, icon('gift', 19), qv);
  const drawQ = () => { const q = dailyQuests(), n = q.filter(x => x.have >= x.need).length, c = q.some(x => x.have >= x.need && !x.claimed); qv.replaceChildren(c ? 'Ödül hazır' : h('span.lg', 'Görevler '), c ? '' : `${n}/${q.length}`); qBtn.classList.toggle('hot', c); qBtn.setAttribute('aria-label', 'Günlük görevler'); }; drawQ();
  const mnu = h('button.hm-mnu', { 'aria-label': 'Yan menü', onclick: () => { audio.sfx('whoosh', { vol: .6 }); haptic.tap(); app.drawer(); } }, menuIcon());
  const dice = h('button.hm-dice', { 'aria-label': 'Bu akşam ne oynasak?', onclick: () => { audio.sfx('tap'); haptic.tap(); import('./sh-rulet.js').then(m => m.openRulet({ kind })); } }, icon('dices', 23));
  const ink = h('i.hm-kink'), chips = CHIPS.map(c => h('button.hm-kd', { 'aria-pressed': c.id === kind, class: c.id === kind ? 'on' : '', onclick: () => pick(c.id) }, icon(c.icon, 17), h('span', c.title))), kinds = h('div.hm-kinds', { role: 'group', 'aria-label': 'Oyun türü' }, ink, chips);
  const top = h('div.hm-top', h('div.hm-chips', mnu, hBtn, qBtn, h('i.grow'), dice), card, kinds);
  // --- sağdaki yıldız dizisi ---
  const rail = h('button.hm-rail', { 'aria-label': 'Gökyüzü haritası', onclick: () => { audio.sfx('tap'); openMap(); } }), map = skyMap(g => { closeMap(); if (!list.includes(g)) setKind(''); jump(list.indexOf(g), false); }, () => closeMap());
  const drawRail = () => { rail.replaceChildren(...list.map((g, i) => h('i', { class: i === idx ? 'on' : '' }))); rail.style.setProperty('--n', list.length); }; drawRail();
  el.append(scroll, rail, top, map.el);

  // Sayfalama elle yapılır: parmağı bire bir izler, bırakınca yaylanır.
  let N = list.length - 1, pos = idx, goal = idx, vel = 0, spring = 0, lt = 0, dead = false, wt = 0;
  const jump = (i, smooth = true) => { goal = clamp(i, 0, N); if (!smooth || calm()) { cancelAnimationFrame(spring); spring = 0; vel = 0; pos = goal; apply(); return; } if (!spring) { lt = performance.now(); spring = requestAnimationFrame(tick); } };
  const tick = t => { let dt = Math.min(.064, Math.max(.001, (t - lt) / 1000)); lt = t; const w = 13.5; /* kritik sönümlü yay */ const x = pos - goal, c = vel + w * x, e = Math.exp(-w * dt); pos = goal + (x + c * dt) * e; vel = (vel - w * c * dt) * e;
    if (Math.abs(pos - goal) < .0012 && Math.abs(vel) < .02) { pos = goal; vel = 0; spring = 0; } else spring = requestAnimationFrame(tick); apply(); };
  const need = i => { let s = secs.get(i); if (!s && list[i]) { secs.set(i, s = section(list[i], app)); scroll.append(s.el); s.threads(W, S, tp, i); } return s; };
  const setIdx = i => { const s = secs.get(i); if (i === idx && s?.el.classList.contains('on')) return; if (!s) return; const ch = i !== idx, onceki = idx; idx = i; local.d.homeWorld = list[i].id; for (const [j, x] of secs) x.on(j === i); if (ch) rail.children[onceki]?.classList.remove('on'); rail.children[i]?.classList.add('on'); sky.tint(list[i]); clearTimeout(wt); wt = setTimeout(() => { for (const g of [...KINDS.map(k => listOf(k.id)[0]), list[i - 2], list[i + 2]]) warmArt(g?.id); bosta(() => { if (dead || P || spring || idx !== i) return; for (const j of [i - 2, i + 2]) if (list[j] && !secs.has(j)) { need(j); apply(); } }); /* sonraki adalar parmak dururken kurulur, kaydırma sırasında iş kalmaz */ }, 260); if (ch) { audio.sfx('swoosh', { vol: .35 }); haptic(6); } };
  const apply = () => { if (!S || dead) return; const f = pos, c = Math.round(f); sky.scroll = f; for (let i = Math.max(0, c - 1); i <= Math.min(N, c + 1); i++) need(i);
    for (const [i, s] of secs) { const d = i - f, a = Math.abs(d), vis = a < 1.05; if (a > 2.6) { s.on(false); s.el.remove(); secs.delete(i); continue; } if (vis !== s.vis) s.el.style.visibility = (s.vis = vis) ? '' : 'hidden'; if (!vis) continue; s.el.style.transform = `translate3d(0,${(d * S).toFixed(1)}px,0)`; s.art.style.transform = `translate3d(0,${(-d * S * (d > 0 ? .3 : .07)).toFixed(1)}px,0) scale(${(1 - Math.min(1, a) * .2).toFixed(3)})`; s.art.style.opacity = clamp(1.25 - a * .9).toFixed(3); s.info.style.transform = `translate3d(0,${(d * 90).toFixed(1)}px,0)`; s.info.style.opacity = clamp(1 - a * 2.1).toFixed(3); }
    setIdx(clamp(c, 0, N)); };
  // --- tür süzgeci: ada göğe karışır, yenisi süzülerek gelir ---
  const moveInk = snap => { const b = chips[CHIPS.findIndex(c => c.id === kind)]; if (!b?.offsetWidth) return; if (snap) ink.style.transition = 'none'; ink.style.width = b.offsetWidth + 'px'; ink.style.transform = `translateX(${b.offsetLeft}px)`; if (snap) { void ink.offsetWidth; ink.style.transition = ''; } };
  function setKind(k) { const g = list[idx]; kind = k; local.set('homeKind', k); list = listOf(k); N = list.length - 1; chips.forEach((b, i) => { const on = CHIPS[i].id === k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); moveInk(); const i = list.indexOf(g); idx = -1; pos = goal = Math.max(0, i); vel = 0; cancelAnimationFrame(spring); spring = 0; for (const s of secs.values()) { s.on(false); s.el.remove(); } secs.clear(); idx = pos; drawRail(); return i >= 0; }
  function pick(k) {
    if (k === kind) { audio.sfx('tick'); return jump(0); } audio.sfx('pop'); haptic.tap(); const dir = CHIPS.findIndex(c => c.id === k) > CHIPS.findIndex(c => c.id === kind) ? 1 : -1, old = secs.get(idx), oldEl = old?.el, keep = setKind(k); apply();
    const ne = secs.get(idx); if (keep || !oldEl || calm()) return; scroll.append(oldEl); old.on(false); oldEl.style.pointerEvents = 'none'; const y = 'translate3d(', o = { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' };
    oldEl.animate([{ transform: y + '0,0,0)', opacity: 1 }, { transform: y + `${-dir * W * .8}px,0,0) scale(.8)`, opacity: 0 }], { ...o, duration: 300, easing: 'cubic-bezier(.4,0,.8,.6)' }).finished.catch(() => {}).finally(() => oldEl.remove()); const a = ne.el.animate([{ transform: y + `${dir * W * .8}px,0,0) scale(.8)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { ...o, fill: 'backwards' }), im = ne.el.querySelector('.w-art img'); a.pause(); Promise.all([wait(90), Promise.race([im?.decode().catch(() => {}), wait(260)])]).then(() => a.play()); // ada görseli hazır olunca gelsin
  }
  // Dikey kaydırma bir oyun ilerletir. Kısa bir fiske yeter; uçlarda lastik gibi direnir.
  let P = null, eat = 0;
  scroll.addEventListener('pointerdown', e => { if (P && e.isPrimary) up({ pointerId: P.id, timeStamp: e.timeStamp }); if (P || (e.pointerType === 'mouse' && e.button)) return; P = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, base: 0, from: goal, s: trail(e.timeStamp), m: 0 }; });
  scroll.addEventListener('pointermove', e => { if (!P || e.pointerId !== P.id) return; const dx = P.x - e.clientX, dy = P.y - e.clientY;
    if (!P.on) { if (Math.hypot(dx, dy) < 9) return; if (Math.abs(dx) > Math.abs(dy)) { P = null; return; } P.on = true; cancelAnimationFrame(spring); spring = 0; vel = 0; P.base = pos; P.o = Math.sign(dy) * 9; try { scroll.setPointerCapture(P.id); } catch {} }
    const m = dy - P.o, len = S * .8; let q = P.base + m / len; if (q < 0) q = q / (1 - q * 4); else if (q > N) q = N + (q - N) / (1 + (q - N) * 4); P.m = m; P.len = len; P.s.add(e.timeStamp, m); pos = q; apply(); });
  const up = e => { if (!P || e.pointerId !== P.id) return; const p = P; P = null; if (!p.on) return; eat = performance.now(); if (!hinted) { hinted = true; local.set('swiped', true); hint?.classList.add('bye'); setTimeout(() => hint?.remove(), 400); }
    const v = p.s.speed(e.timeStamp); let to = p.from; if (Math.abs(p.m) > p.len * .16 || (Math.abs(v) > .28 && Math.abs(p.m) > 14)) to += Math.sign(Math.abs(v) > .28 ? v : p.m) * (Math.abs(v) > 1.7 ? 2 : 1); jump(to); vel = clamp(v * 1000 / p.len, -9, 9); };
  scroll.addEventListener('pointerup', up); scroll.addEventListener('pointercancel', up);
  scroll.addEventListener('click', e => { if (performance.now() - eat < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  let wh = 0; scroll.addEventListener('wheel', e => { if (performance.now() - wh < 420 || Math.abs(e.deltaY) < 8) return; wh = performance.now(); jump(goal + Math.sign(e.deltaY)); }, { passive: true });
  let hinted = !!local.get('swiped'), hint = null; if (!hinted) { hint = h('div.hm-hint', h('i'), h('span', 'Kaydır, diğer oyunları gör')); el.append(hint); }
  const fitAll = () => { const s = scroll.clientHeight, w = scroll.clientWidth, t = Math.round(top.offsetHeight + 4); if (!s || !w || (s === S && w === W && Math.abs(t - tp) < 2)) return; S = s; W = w; tp = t; for (const [i, x] of secs) x.threads(W, S, tp, i); moveInk(true); apply(); }, ro = new ResizeObserver(fitAll); ro.observe(scroll); ro.observe(top); document.fonts?.ready.then(() => !dead && moveInk(true));
  // --- genel bakış ---
  function openMap() { map.draw(list[idx]); map.focus(); mapOpen = true; document.getElementById('app').classList.add('mapping'); haptic.tap(); }
  function closeMap() { mapOpen = false; document.getElementById('app').classList.remove('mapping'); }
  app.cur && (app.cur.onBack = () => { if (!mapOpen) return false; closeMap(); }, app.cur.onTab = () => { if (mapOpen) closeMap(); else jump(0); });
  let tm; off.push(store.on('change', () => { tm ||= setTimeout(() => { tm = 0; if (store.hearts !== hearts) { countUp(hv, store.hearts, { from: hearts, ms: 700 }); hearts = store.hearts; hBtn.classList.remove('bump'); void hBtn.offsetWidth; hBtn.classList.add('bump'); } drawQ(); for (const s of secs.values()) s.draw(); }, 150); }), session.on('partner', () => { for (const s of secs.values()) s.draw(); }));
  return () => { dead = true; off.forEach(f => f()); clearTimeout(tm); clearTimeout(wt); cancelAnimationFrame(spring); ro.disconnect(); closeMap(); sky.destroy(); local.flush(); };
}

let gid = 0;
function section(g, app) {
  const uid = 'th' + (++gid), thr = h('div.hm-thr'), art = h('div.hm-art', h('div.hm-swing', h('i.hm-glow'), worldArt(g.id))), meta = h('div.hm-meta'), tag = h('p.hm-tag', g.tag), lab = h('small'), play = h('button.hm-play', { onclick: () => { audio.sfx('go'); haptic.ok(); start(); } }, h('span.hm-pi', icon(g.hub ? 'tree-palm' : g.vs ? 'swords' : 'play', 24)), h('span', h('b', g.hub ? 'Adaya git' : g.vs ? 'Kapış' : 'Oyna'), lab));
  const open = () => { audio.sfx('tap'); haptic.tap(); g.hub ? openIsland() : app.go('levels', { game: g.id }); }, lv = h('button.hm-lv', { 'aria-label': g.vs ? `${g.title} ayarları` : `${g.title} bölümleri`, onclick: open }, icon(g.vs ? 'sliders-horizontal' : 'map', 22), h('span', g.vs ? 'Meydan' : 'Bölümler'));
  const info = h('div.hm-info', h('h1', g.title), h('p.hm-sub', g.sub), tag, meta, h('div.hm-act', play, !g.hub && lv));
  const el = h('section.hm-w', { style: { '--c1': g.c1, '--c2': g.c2 }, dataset: { game: g.id } }, thr, art, info); let L;
  const start = async () => { if (g.hub) return openIsland(); if (!L) L = await loadLevels(g.id); if (!el.isConnected) return; g.vs ? quickPlay(g.id) : L.renderMenu ? app.go('levels', { game: g.id }) : launch(g.id, nextLevel(g.id, L)); };
  art.addEventListener('click', open);
  const draw = () => {
    if (g.hub) { lab.textContent = 'Seviye ' + store.level.level; meta.replaceChildren(h('span', icon('users', 17), store.count('plays') ? `${fmt(store.count('plays'))} oyun birlikte` : 'İlk ışıkları yakın')); return; }
    if (g.vs) { const s = series(g.id), n = s.A + s.B + s.draw; tag.textContent = n && session.paired ? durum(g.id) : g.tag; tag.classList.toggle('laf', !!n && session.paired); lab.textContent = L ? setupText(g.id, L) : ''; lab.hidden = !lab.textContent; meta.replaceChildren(n ? duelScore(s) : h('span', icon('swords', 17), 'İlk kapışma sizi bekliyor')); return; }
    if (!L) { lab.textContent = ''; return; } const s = totalStars(g.id), b = bestSync(g.id), n = nextLevel(g.id, L), T = L.total * 3; lab.textContent = L.flat[n - 1] && !adiyla(L.flat[n - 1]) ? 'Bölüm ' + n : ''; lab.hidden = !lab.textContent;
    meta.replaceChildren(...[(T || s > 0) && h('span.st', starIc(17), h('b', fmt(s)), T ? ` / ${fmt(T)}` : ' yıldız'), h('span', icon('heart-handshake', 17), b ? h('b', 'En iyi uyum %' + b) : 'Henüz oynanmadı')].filter(Boolean)); };
  if (!g.hub) loadLevels(g.id).then(x => { L = x; draw(); }); draw();
  const threads = (W, S, tp, i) => { if (!S) return; const cx = W / 2, k = tp + 6, amp = W * .44, dir = i % 2 ? -1 : 1, x = (y, s) => cx + s * dir * amp * Math.sin(Math.PI * (y - k) / S); const path = s => { let d = ''; for (let j = 0; j <= 28; j++) { const y = -2 + (S + 4) * j / 28; d += (j ? 'L' : 'M') + x(y, s).toFixed(1) + ' ' + y.toFixed(1); } return d; };
    const A = path(1), B = path(-1), gr = (n, c) => `<linearGradient id="${uid + n}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${S}"><stop offset="0" stop-color="${c}"/><stop offset="${((k - 34) / S).toFixed(3)}" stop-color="${c}"/><stop offset="${(k / S).toFixed(3)}" stop-color="#ffe2a0"/><stop offset="${((k + 46) / S).toFixed(3)}" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    const st = (d, n) => `<path d="${d}" stroke="url(#${uid + n})" stroke-width="9" opacity=".10"/><path d="${d}" stroke="url(#${uid + n})" stroke-width="4" opacity=".25"/><path d="${d}" stroke="url(#${uid + n})" stroke-width="1.7"/>`;
    thr.innerHTML = `<svg viewBox="0 0 ${W} ${S}" width="${W}" height="${S}" fill="none" stroke-linejoin="round"><defs>${gr('a', '#6fdcf5')}${gr('b', '#ff8fc4')}</defs>${st(A, 'a')}${st(B, 'b')}</svg><i class="hm-knot" style="top:${k}px"></i>` + '<i class="hm-sp a"></i><i class="hm-sp b"></i>'.repeat(3); el.style.setProperty('--tp', k + 'px');
    yol = [1, -1].map(s => { const p = []; let L = 0; for (let j = 0; j <= 28; j++) { const y = -2 + (S + 4) * j / 28, q = [x(y, s), y]; if (j) L += Math.hypot(q[0] - p[j - 1][0], q[1] - p[j - 1][1]); p.push([...q, L]); } return p.map(q => ({ transform: `translate3d(${(q[0] - 6).toFixed(1)}px,${(q[1] - 6).toFixed(1)}px,0)`, offset: q[2] / L })); }); if (acik) kivilcim(true); };
  // İplerde akan kıvılcımlar: yol boyunca hazır konumlar, bileşik katmanda yürür (ana iş parçacığı kare üretmez)
  let yol = null, acik = false, akan = []; const kivilcim = v => { akan.forEach(a => a.cancel()); akan = []; if (!v || !yol || calm()) return; [...thr.querySelectorAll('.hm-sp')].forEach((e, i) => { const b = i % 2, o = { duration: 7200, iterations: Infinity, delay: -(i >> 1) * 2400 - b * 1100 }; akan.push(e.animate(yol[b], o), e.animate([{ opacity: 0 }, { opacity: 1, offset: .08 }, { opacity: 1, offset: .92 }, { opacity: 0 }], o)); }); };
  const on = v => { if (v === acik) return; acik = v; el.classList.toggle('on', v); kivilcim(v); };
  return { el, art, info, draw, threads, on };
}

/** Bütün oyunların takımyıldızı (sağdaki noktalara dokununca) */
function skyMap(pick, close) {
  const body = h('div.mp-b'), sub = h('p.dim'), el = h('div.hm-map', { role: 'dialog', 'aria-label': 'Gökyüzü haritası' }, h('div.mp-h', h('div.grow', h('h2', 'Göğümüz'), sub), ibtn('x', close, { aria: 'Kapat' })), h('div.scroll.grow', body)), RH = 104;
  const draw = cur => {
    const H = GAMES.length * RH + 60, pts = GAMES.map((g, i) => [i % 2 ? 73 + (i % 4 === 1 ? -4 : 3) : 27 + (i % 4 ? 4 : -3), 62 + i * RH]), curve = s => { let d = `M${pts[0]}`; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i]; d += `C${(a + c) / 2 + s * 7} ${b} ${(a + c) / 2 - s * 7} ${e} ${c} ${e}`; } return d; }; body.style.height = H + 'px';
    body.replaceChildren(h('div.mp-l', { html: `<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" fill="none"><path d="${curve(1)}" stroke="#6fdcf5" vector-effect="non-scaling-stroke" stroke-width="1.8" opacity=".75"/><path d="${curve(-1)}" stroke="#ff8fc4" vector-effect="non-scaling-stroke" stroke-width="1.8" opacity=".75"/></svg>` }),
      ...GAMES.map((g, i) => { const v = g.vs && series(g.id); return h('button.mp-n', { class: g === cur ? 'on' : '', style: { left: pts[i][0] + '%', top: pts[i][1] + 'px', '--c1': g.c1, '--c2': g.c2 }, onclick: () => { audio.sfx('whoosh'); haptic.tap(); pick(g); } }, worldArt(g.id, { small: true, lazy: true }), h('b', g.title), h('span', g.hub ? 'Ortak köşeniz' : v ? v.A + v.B ? [h('i.cA', v.A), '–', h('i.cB', v.B)] : 'Yeni kapışma' : [starIc(14), ' ' + fmt(totalStars(g.id))])); }));
    const s = GAMES.reduce((s, g) => s + totalStars(g.id), 0), v = series(); sub.textContent = [s && `${fmt(s)} yıldız`, v.A + v.B + v.draw && `${fmt(v.A + v.B + v.draw)} kapışma`].filter(Boolean).join(' • ') || 'Hangi adadan başlayalım?';
  };
  const focus = () => { const n = body.querySelector('.mp-n.on'), sc = body.parentElement; if (n) sc.scrollTop = n.offsetTop - sc.clientHeight / 2; };
  return { el, draw, focus };
}
