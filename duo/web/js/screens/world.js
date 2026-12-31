// Dünyamız: aşağı kaydırdıkça gökten yeryüzüne inen ortak hikâye.
// Kalplerin yörüngesi → mumlar → dilekler → kalp takımyıldızı → fenerler → hikâye → raflar → tepedeki ev.
import { esli } from './kisiler.js';
import { h, fmt, dayKey, clamp, lerp, hash } from '../core/util.js';
import { icon, ibtn, btn, sheet } from '../core/ui.js';
import { store } from '../core/store.js';
import { session } from '../core/session.js';
import { audio } from '../core/audio.js';
import { haptic } from '../core/native.js';
import { bond, daysTogether, streak, dailyQuests, ACHIEVEMENTS, achState, claimAch, totalStars, series } from '../core/progress.js';
import { GAMES } from '../games/registry.js';
import { css, addDock, A, wheel, burstAt, burst, dateTR, fit, calm, lowGfx, memo } from './lf-kit.js';
import { dongu } from './sh-move.js';
import { lifeSky } from './sh-sky.js';
import './lf-live.js';
import { upcoming, leftText, editDate, showDate, plusDays } from './lf-dates.js';
import { openQuests, openLevels, wishStar } from './quests.js';
import { duelScore, pairOrder } from './sh-couple.js';
import { GICON } from './sh-lib.js';

const names = () => session.partner ? `${session.me.name} & ${session.partner.name}` : session.me.name;
export function editSince(done) {
  sheet((el, close) => { const w = wheel(store.get('since', dayKey()), { min: 1960, future: false, onChange: v => { info.textContent = dateTR(v, { wd: true }); } }), info = h('p.dim.center', dateTR(store.get('since', dayKey()), { wd: true })); return [h('h3', 'Hikâyeniz ne zaman başladı?'), info, w.el, h('div.row', { style: { marginTop: '18px' } }, btn('Vazgeç', () => close(), { cls: 'ghost grow' }), btn('Kaydet', () => { store.set('since', w.value); audio.sfx('ok'); haptic.ok(); close(); done?.(); }, { cls: 'primary grow' }))]; });
}

/** Kalp bağı ve seviyenin ne olduğu, nasıl arttığı */
function bondSheet() {
  const p = (ic, c, t, x) => h('div.pv', h('span', { style: { color: c } }, icon(ic, 22)), h('div', h('b', t), h('p.dim', x))), a = store.get('syncs', []), L = store.level;
  sheet((el, close) => [h('h3', `Kalp bağınız %${bond()}`), h('p.dim', a.length ? 'Kalpler birbirine ne kadar yakınsa bağınız o kadar güçlü.' : 'Birlikte ilk oyununuzu bitirince kalpler birbirine yaklaşmaya başlar.'), h('div.scroll', { style: { margin: '10px 0 14px' } },
    p('heart-handshake', 'var(--gold)', 'Uyum', 'Birlikte oynadığınız son 20 oyunun uyum ortalaması bağın temelidir.'),
    p('flame', '#ffb066', 'Seri', `Üst üste oynadığınız her gün bağa %1 ekler, en çok %10. Şu an: ${streak().n} gün.`),
    p('sparkles', 'var(--cyan)', `Seviye ${L.level}`, `Sevgi puanları ortak seviyeyi yükseltir. ${L.level + 1}. seviyeye ${fmt(L.need - L.into)} puan kaldı.`)), btn('Anladım', () => close(), { cls: 'cyan block' })]);
}

/** İki kalp ortak merkezin çevresinde döner; bağ güçlendikçe yaklaşırlar. Dış halka ortak seviyedir. */
function orbit(box) {
  const cv = h('canvas'), g = cv.getContext('2d'); box.append(cv); let W = 0, H = 0, D = 1, dead, last = 0, a = -.5, spin = 0, val = { b: 0, l: 0 }; const im = {};
  for (const k of ['a', 'b', 'g']) { im[k] = new Image(); im[k].src = A(`heart-${k}.webp`); }
  const dust = Array.from({ length: lowGfx() ? 24 : 54 }, (_, i) => ({ a: Math.random() * 7, r: .3 + Math.random() * .75, s: .12 + Math.random() * .3, z: Math.random() * 1.7 + .4, p: Math.random() * 7, c: i % 3 ? (i % 2 ? '#8fe4fa' : '#ffa8d0') : '#ffdf9e' }));
  const ro = new ResizeObserver(() => { D = Math.min(2, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight; cv.width = W * D; cv.height = H * D; frame(performance.now(), 1); }); ro.observe(box);
  // Hazır lekeler: her karede renk geçişi kurmak yerine bir kez çizilir, sonra yalnız kopyalanır
  const leke = (n, st) => { const c = document.createElement('canvas'); c.width = c.height = n; const q = c.getContext('2d'), r = q.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); for (const [o, k] of st) r.addColorStop(o, k); q.fillStyle = r; q.fillRect(0, 0, n, n); return c; }, nokta = c => leke(24, [[0, c], [.62, c], [1, c + '00']]);
  const DUST = Object.fromEntries(['#8fe4fa', '#ffa8d0', '#ffdf9e'].map(c => [c, nokta(c)])), IZ = [nokta('#6fdcf5'), nokta('#ff8fc4')], HALE = [leke(128, [[0, 'rgba(80,190,255,.42)'], [1, 'rgba(80,190,255,0)']]), leke(128, [[0, 'rgba(255,90,170,.42)'], [1, 'rgba(255,90,170,0)']])]; let arka = null, ak = -1;
  let dial = null, dk = '';
  /** Kadran yalnız değer değişince yeniden çizilir */
  function paintDial(cx, cy, R) {
    const key = W + '|' + H + '|' + D + '|' + Math.round(val.l * 240); if (key === dk) return; dk = key; dial ||= document.createElement('canvas'); if (dial.width !== cv.width || dial.height !== cv.height) { dial.width = cv.width; dial.height = cv.height; } const g = dial.getContext('2d'); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    // seviye kadranı
    g.lineCap = 'round'; const s0 = -Math.PI * 1.25, sw = Math.PI * 1.5; for (let i = 0; i <= 60; i++) { const q = s0 + sw * i / 60, on = i / 60 <= val.l, big = i % 10 === 0, r1 = R + (big ? -7 : -3), r2 = R + 5; g.strokeStyle = on ? '#ffd68a' : 'rgba(165,185,255,.26)'; g.lineWidth = big ? 2.4 : 1.5; g.beginPath(); g.moveTo(cx + Math.cos(q) * r1, cy + Math.sin(q) * r1); g.lineTo(cx + Math.cos(q) * r2, cy + Math.sin(q) * r2); g.stroke(); }
    const lg = g.createLinearGradient(cx - R, 0, cx + R, 0); lg.addColorStop(0, '#6fdcf5'); lg.addColorStop(.5, '#ffd27a'); lg.addColorStop(1, '#ff8fc4'); g.strokeStyle = lg; g.lineWidth = 3; g.shadowColor = '#ffcf7a'; g.shadowBlur = 10; g.beginPath(); g.arc(cx, cy, R + 12, s0, s0 + sw * Math.max(.004, val.l)); g.stroke(); g.shadowBlur = 0; g.strokeStyle = 'rgba(165,185,255,.16)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, R + 12, s0, s0 + sw); g.stroke();
    const tip = s0 + sw * val.l; g.fillStyle = '#fff4d6'; g.shadowColor = '#ffc35c'; g.shadowBlur = 14; g.beginPath(); g.arc(cx + Math.cos(tip) * (R + 12), cy + Math.sin(tip) * (R + 12), 4.2, 0, 7); g.fill(); g.shadowBlur = 0;
  }
  function draw(t) {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const cx = W / 2, cy = H / 2, R = Math.min(W * .4, H * .43), k = clamp((val.b - 30) / 70), dist = lerp(R * .72, R * .245, k), T = .42;
    // hale
    const kk = Math.round(k * 50) / 50; if (kk !== ak) { ak = kk; arka = leke(256, [[0, `rgba(255,205,130,${.12 + kk * .34})`], [.45, `rgba(190,110,220,${.12 + kk * .06})`], [1, 'rgba(60,60,160,0)']]); } g.drawImage(arka, cx - R * 1.25, cy - R * 1.25, R * 2.5, R * 2.5);
    paintDial(cx, cy, R); if (dial.width) g.drawImage(dial, 0, 0, W, H); g.lineCap = 'round';
    // yörünge
    g.strokeStyle = 'rgba(190,200,255,.17)'; g.lineWidth = 1.2; g.setLineDash([2, 7]); g.beginPath(); g.ellipse(cx, cy, dist * 1.25, dist * 1.25 * T, -.18, 0, 7); g.stroke(); g.setLineDash([]);
    g.globalCompositeOperation = 'lighter'; for (const d of dust) { const q = d.a + t * d.s, x = cx + Math.cos(q) * R * d.r, y = cy + Math.sin(q) * R * d.r * .5 + Math.sin(t + d.p) * 6; g.globalAlpha = .25 + .55 * Math.abs(Math.sin(t * .8 + d.p)); const z = d.z * 1.25; g.drawImage(DUST[d.c], x - z, y - z, z * 2, z * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const pos = q => { const x = Math.cos(q) * dist * 1.25, y = Math.sin(q) * dist * 1.25 * T, c = Math.cos(-.18), s = Math.sin(-.18); return [cx + x * c - y * s, cy + x * s + y * c, Math.sin(q)]; }, p = pos(a), q = pos(a + Math.PI);
    // iz
    g.globalCompositeOperation = 'lighter'; for (let y = 0; y < 2; y++) for (let i = 1; i < 26; i++) { const e = pos(a + y * Math.PI - i * .042), r = (3.4 * (1 - i / 26) + .5) * 1.25; g.globalAlpha = (1 - i / 26) * .5; g.drawImage(IZ[y], e[0] - r, e[1] - r, r * 2, r * 2); }
    // aralarındaki bağ
    g.globalAlpha = .35 + k * .6; const gr = g.createLinearGradient(p[0], p[1], q[0], q[1]); gr.addColorStop(0, '#6fdcf5'); gr.addColorStop(.5, '#ffdf9a'); gr.addColorStop(1, '#ff8fc4'); g.strokeStyle = gr; for (let j = 0; j < 3; j++) { g.lineWidth = j ? 1.3 : 2.6; g.beginPath(); for (let i = 0; i <= 26; i++) { const f = i / 26, w = Math.sin(f * Math.PI) * Math.sin(f * 9 + t * 3 + j * 2.1) * (4 + j * 3), x = lerp(p[0], q[0], f), y = lerp(p[1], q[1], f) + w; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const beat = 1 + .055 * Math.max(0, Math.sin(t * 3.4)) ** 6, put = ([x, y, z], i, gl) => { const s = R * .74 * (1 + z * .13) * beat, q = s * .78; g.drawImage(HALE[gl], x - q, y - q, q * 2, q * 2); if (i.complete && i.naturalWidth) g.drawImage(i, x - s / 2, y - s / 2, s, s); };
    const A_ = () => put(p, im.a, 0), B_ = () => put(q, im.b, 1); if (p[2] < q[2]) { A_(); B_(); } else { B_(); A_(); }
  }
  let gorunur = true, akis = null; const io = new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v === gorunur) return; gorunur = v; if (v) { last = performance.now(); akis?.uyan(); } }); io.observe(box); // sahne kaydırılıp gözden çıkınca çizim durur
  function frame(t) { if (dead || !gorunur) return null; if (!W) return 60; const dt = Math.min(.08, (t - last) / 1000); last = t; const lv = store.level, still = calm(); val.b = still ? bond() : lerp(val.b, bond(), 1 - Math.exp(-dt * 1.8)); val.l = still ? lv.into / lv.need : lerp(val.l, lv.into / lv.need, 1 - Math.exp(-dt * 2.2)); spin *= Math.exp(-dt * 1.4); if (!still) a += dt * (.42 + spin); draw(still ? 1 : t / 1000); return still ? 500 : Math.abs(spin) > .12 || px != null ? lowGfx() ? 24 : 0 : lowGfx() ? 40 : 24; } // ağır ağır dönerken ~30 kare, parmakla çevrilince ekranın hızı
  let px = null; akis = dongu(frame);
  cv.addEventListener('pointerdown', e => { px = e.clientX; spin += 2.2; akis.uyan(); haptic([20, 90, 14]); audio.sfx('heart', { vol: .6 }); }); cv.addEventListener('pointermove', e => { if (px != null) { spin = clamp(spin + (px - e.clientX) * .02, -7, 7); px = e.clientX; } }); for (const e of ['pointerup', 'pointercancel']) cv.addEventListener(e, () => px = null);
  return () => { dead = true; akis.dur(); ro.disconnect(); io.disconnect(); };
}

/** Bölüm toplamları (oyun kodu yüklenmeden levels.js'ten) */
const tot = {};
async function maxStars(id) { if (id in tot) return tot[id]; try { const m = await import(`../games/${id}/levels.js`); return tot[id] = (m.chapters || []).reduce((s, c) => s + (c.levels?.length || 0), 0) * 3; } catch { return tot[id] = 0; } }

/** Kalbin çevresine eşit aralıklarla dizilen, birbirine değmeyen n nokta (yüzde) */
const HEART = (n => { const P = Array.from({ length: 721 }, (_, i) => { const t = i / 720 * Math.PI * 2; return [50 + 16 * Math.sin(t) ** 3 * 2.75, 42 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.95]; }), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const N = Array.from({ length: n }, (_, k) => [...P[L.findIndex(l => l >= L[720] * k / n)]]), D = Math.min(12.6, L[720] / n * .97);
  for (let t = 0; t < 60; t++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = N[i], b = N[j], x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1, k = (D - d) / d / 2; if (k > 0) { a[0] -= x * k; a[1] -= y * k; b[0] += x * k; b[1] += y * k; } } // çentikte ve uçta karşılıklı kollar birbirine değmesin
  return N; })(GAMES.length);
function constellation(app) {
  let sel = 0; const box = h('div.co-map.many'), cap = h('div.co-cap'), nodes = [], svg = h('div.co-svg'); box.append(svg);
  const plays = g => store.count('plays/' + g.id), size = g => clamp(.42 + (g.hub || g.vs ? plays(g) / 20 : totalStars(g.id) / Math.max(30, (tot[g.id] || 60) * .55)), .42, 1);
  const lines = () => { let s = ''; HEART.forEach((p, i) => { const q = HEART[(i + 1) % HEART.length], a = GAMES[i], b = GAMES[(i + 1) % GAMES.length], on = plays(a) > 0 && plays(b) > 0; s += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="${on ? 'on' : ''}" style="--d:${i * .12}s"/>`; }); svg.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${s}</svg>`; };
  const show = async i => { sel = i; nodes.forEach((n, j) => n.classList.toggle('sel', j === i)); const g = GAMES[i], st = totalStars(g.id), mx = g.vs || g.hub ? 0 : await maxStars(g.id), v = g.vs && series(g.id); if (sel !== i) return; const n = plays(g), f = mx ? st / mx : 0;
    cap.style.setProperty('--c1', g.c1); cap.replaceChildren(h('div.grow', h('h4', g.title), h('p.dim', n ? `${fmt(n)} kez oynadınız` : g.hub ? 'Henüz uğramadınız' : 'Bu dünya henüz karanlık'), v ? v.A + v.B + v.draw > 0 && h('div.hm-meta', { style: { justifyContent: 'flex-start', marginTop: '7px' } }, duelScore(v)) : !g.hub && h('div.co-bar', mx > 0 && h('div.bar', h('i', { style: { width: Math.max(f * 100, st ? 3 : 0) + '%' } })), h('span', icon('star', 15), mx ? `${fmt(st)} / ${fmt(mx)}` : fmt(st)))), btn(g.hub ? 'Git' : g.vs ? 'Kapış' : 'Oyna', () => g.hub ? import('./sh-dock.js').then(m => m.openIsland()).catch(() => openLevels(app, g.id)) : openLevels(app, g.id), { cls: 'cyan sm' })); };
  GAMES.forEach((g, i) => { const b = h('button.co-n', { 'aria-label': g.title, style: { left: HEART[i][0] + '%', top: HEART[i][1] + '%', '--c1': g.c1, '--c2': g.c2, '--p': hash(g.id) % 30 / 10 + 's' }, onclick: () => { audio.sfx('star', { vol: .6 }); haptic.tap(); show(i); } }, h('i'), h('span', h('img', { src: `assets/art/worlds/${g.id}-s.webp`, alt: '', draggable: false, decoding: 'async', onerror: e => e.target.replaceWith(icon(GICON[g.id] || 'sparkles', 17)) }))); nodes.push(b); box.append(b); });
  const upd = () => { lines(); GAMES.forEach((g, i) => { nodes[i].style.setProperty('--s', size(g)); nodes[i].classList.toggle('dim', !plays(g)); }); show(sel); }; upd(); Promise.all(GAMES.filter(g => !g.hub && !g.vs).map(g => maxStars(g.id))).then(upd);
  return { el: h('div', box, cap), upd };
}

function medalSheet(a, redraw) {
  sheet((el, close) => {
    let s = achState(a), rot = 0; const ready = () => s.have >= s.need && !s.claimed, face = h('div.md.big', { class: s.claimed ? 'got' : ready() ? 'ready' : 'off' }, h('img', { src: A(s.claimed ? 'medal.webp' : ready() ? 'medal-ready.webp' : 'medal-off.webp'), alt: '', draggable: false }), icon(a.icon)), foot = h('div.col', { style: { marginTop: '18px' } });
    let px; face.addEventListener('pointerdown', e => { px = e.clientX; face.setPointerCapture(e.pointerId); }); face.addEventListener('pointermove', e => { if (px == null) return; rot = clamp((e.clientX - px) * .7, -60, 60); face.style.transform = `perspective(600px) rotateY(${rot}deg)`; }); face.addEventListener('pointerup', () => { px = null; face.style.transition = 'transform .7s var(--pop)'; face.style.transform = ''; setTimeout(() => face.style.transition = '', 700); });
    const f = () => foot.replaceChildren(...(s.claimed ? [h('p.gold.center', 'Bu madalya sizin'), btn('Harika', () => close(), { cls: 'ghost block' })] : ready() ? [btn(`Madalyayı al (+${a.pay})`, () => { if (!claimAch(a)) return close(); audio.sfx('win'); haptic.big(); s = achState(a); if (!calm()) face.animate([{ transform: 'perspective(600px) rotateY(0) scale(1)' }, { transform: 'perspective(600px) rotateY(360deg) scale(1.22)' }, { transform: 'perspective(600px) rotateY(720deg) scale(1)' }], { duration: 1100, easing: 'cubic-bezier(.3,.6,.2,1)' }); setTimeout(() => { face.classList.replace('ready', 'got'); face.firstChild.src = A('medal.webp'); burstAt(face, { n: 40, power: 1.5 }); }, calm() ? 0 : 420); f(); redraw(); }, { cls: 'gold block', ic: 'award' })] : [h('div.bar', h('i', { style: { width: s.have / s.need * 100 + '%' } })), h('p.dim.center', `${fmt(s.have)} / ${fmt(s.need)} • Ödül ${fmt(a.pay)} sevgi puanı`), btn('Kapat', () => close(), { cls: 'ghost block' })])); f();
    return [h('div.md-wrap', face), h('h3.center', a.title), h('p.dim.center', a.text), foot];
  }, { mid: true });
}

export async function mount(el, params, app) {
  await css(); el.classList.add('wd'); const sc = h('div.scroll.fill.wd-sc'); el.append(sc); const stop = [lifeSky(el, 'world', { scroll: sc })];
  const orb = h('div.wd-orb'), lvl = h('div.wd-lvl'), bnd = h('button.wd-bond', { 'aria-label': 'Kalp bağı nedir?', onclick: () => { haptic.tap(); audio.sfx('tap'); bondSheet(); } }), day = h('button.wd-day', { onclick: () => { haptic.tap(); audio.sfx('tap'); editSince(draw); } }), can = h('div.wd-can'), wish = h('button.wd-wish', { onclick: () => { audio.sfx('tap'); haptic.tap(); openQuests(app); } }), co = constellation(app), lan = h('div.wd-lan.scroll'), story = h('p.wd-story'), shelf = h('div.wd-shelf'), acN = h('span.dim');
  const nm = h('h2', names());
  sc.append(h('header.wd-top', h('div.grow', nm, h('p.dim', 'Dünyamız')), ibtn('settings', () => app.go('settings'), { aria: 'Ayarlar' })),
    h('section.wd-hero', orb, bnd, lvl), day, can,
    h('section', h('h3.wd-h', 'Günün üç dileği'), wish),
    h('section', h('h3.wd-h', 'Kalbimizin takımyıldızı'), h('p.wd-p', 'Her oyun bir dünya. Oynadıkça büyür, komşusuna ışıkla bağlanır.'), co.el),
    h('section.wd-dates', h('div.wd-hr', h('h3.wd-h', 'Yaklaşan günler'), btn('Ekle', () => editDate(), { cls: 'ghost sm', ic: 'plus' })), lan),
    h('section', h('h3.wd-h', 'Hikâyemiz'), story),
    h('section', h('div.wd-hr', h('h3.wd-h', 'Madalya rafı'), acN), shelf),
    h('footer.wd-hill', h('img', { src: A('hill.webp'), alt: 'Tepede ışıkları yanan bir ev, ağacın altında yan yana oturan iki kişi', loading: 'lazy' }), h('p', 'Aynı gökyüzünün altında')));
  let EN = 0;
  function draw() {
    nm.textContent = names(); nm.style.fontSize = fit(names(), 25, (EN ||= app.boyut().w) - 100, 15); const L = store.level, d = daysTogether(), b = bond(), s = streak(), t = dayKey();
    lvl.replaceChildren(h('b', 'Seviye ' + L.level), h('span', `${L.level + 1}. seviyeye ${fmt(L.need - L.into)} puan`)); bnd.replaceChildren(h('b', '%' + b), h('span', 'kalp bağı', icon('info', 14)));
    day.hidden = !d && !esli(); day.replaceChildren(...(d ? [h('b', fmt(d)), h('span', 'gündür birlikteyiz', icon('pencil', 15)), h('small', dateTR(store.get('since')) + ' tarihinden beri')] : [h('span.big', 'Hikâyeniz ne zaman başladı?'), h('span', 'Tarihi seçin, günleri birlikte sayalım', icon('chevron-right', 16))]));
    // mumlar: son 7 gün
    const days = Array.from({ length: 7 }, (_, i) => plusDays(t, i - 6)); can.replaceChildren(h('div.cn-row', { dataset: { vxKacin: 1 } }, days.map((k, i) => { const on = store.count(`day/${k}/n`) > 0 || (s.n > 0 && i > 6 - s.n - (s.day === t ? 0 : 1) && i <= (s.day === t ? 6 : 5)); return h('div.cn', { class: (on ? 'on' : '') + (i === 6 ? ' now' : ''), style: { '--h': 26 + hash(k) % 13 + 'px', '--p': '-' + hash(k) % 20 / 10 + 's' } }, h('i.fl'), h('i.wx'), h('span', i === 6 ? 'Bugün' : ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][new Date(k + 'T12:00').getDay()])); })), h('p.cn-t', s.n ? [h('b', s.n + ' günlük seri'), s.day === t ? ' Bugünün mumu yandı' : ' Bugün oynayın, sönmesin'] : [h('b', 'Mumlar sönük'), ' Bir oyun oynayın, ilkini yakın'], s.best > s.n ? h('span.mute', ` • rekor ${s.best}`) : ''));
    const q = dailyQuests(), rdy = q.filter(x => !x.claimed && x.have >= x.need).length, dn = q.filter(x => x.claimed).length; memo(wish, JSON.stringify(q), () => wish.replaceChildren(h('div.ws-row', q.map((x, i) => h('span.ws', { style: { '--l': [26, 44, 30][i] + 'px', '--p': i * -1.3 + 's' } }, wishStar(x.have / x.need, x.claimed, i === 1 ? 74 : 64)))), h('span.ws-t', rdy ? h('b.gold', `${rdy} dilek gerçekleşti, dokunup alın`) : dn === 3 ? h('b', 'Bugünün dilekleri tamamlandı') : h('b', `${dn} / 3 dilek tamam`), icon('chevron-right', 18))));
    const up = upcoming(t); memo(lan, t + JSON.stringify(up), () => { const sx = lan.firstChild ? lan.scrollLeft : 0; lan.replaceChildren(...up.map((o, i) => h('button.ln', { class: o.left === 0 ? 'today' : o.left <= 30 ? 'near' : '', style: { '--p': i * -.9 + 's' }, onclick: () => { audio.sfx('tap'); haptic.tap(); if (o.left === 0) burst(innerWidth / 2, innerHeight * .4, { n: 40, power: 1.6 }); showDate(o); } }, h('span.ln-w', { html: '<svg viewBox="0 0 124 40" preserveAspectRatio="none"><path d="M0 6Q62 44 124 6"/></svg>' }), h('span.ln-b', h('img', { src: A(o.left <= 30 ? 'lantern.webp' : 'lantern-off.webp'), alt: '' })), h('b', leftText(o.left)), h('span.ln-t', o.title), h('small', dateTR(o.day, { year: false })))), h('button.ln.add', { onclick: () => { audio.sfx('tap'); editDate(); } }, h('span.ln-w', { html: '<svg viewBox="0 0 124 40" preserveAspectRatio="none"><path d="M0 6Q62 44 124 6"/></svg>' }), h('span.ln-b', h('i', icon('plus', 26))), h('span.ln-t', 'Kendi gününüzü asın'))); if (sx) lan.scrollLeft = sx; });
    // hikâye
    const pl = store.count('plays'), kp = series(), kn = kp.A + kp.B + kp.draw, ad = pairOrder().map(q => q.name === '?' ? 'Partnerin' : q.name), mi = store.count('min'), fav = GAMES.map(g => [store.count('plays/' + g.id), g]).sort((a, z) => z[0] - a[0])[0], bs = store.getMax('bestSync', 0) || Math.max(0, ...store.get('syncs', [])), mem = store.list('album/').length, wins = store.count('wins'), B = x => h('b', x);
    if (!pl) story.replaceChildren('Bu sayfa henüz boş. İlk oyununuzu bitirdiğinizde ', B('hikâyeniz'), ' burada yazılmaya başlayacak.');
    else story.replaceChildren(...['Bugüne kadar birlikte ', B(mi >= 60 ? `${fmt(mi / 60 | 0)} saat${mi % 60 ? ' ' + mi % 60 + ' dakika' : ''}` : `${Math.max(1, mi)} dakika`), ' oynadınız, ', B(fmt(pl) + ' oyun'), wins ? [' bitirip ', B(fmt(wins) + ' kez'), ' birlikte kazandınız. '] : ' bitirdiniz. ', kn ? [B(fmt(kn) + ' kapışmada'), ` ${ad[0]} ${fmt(kp.A)}, ${ad[1]} ${fmt(kp.B)} kez güldü`, kp.draw ? `, ${fmt(kp.draw)} kez berabere kaldınız. ` : '. '] : '', fav[0] ? ['En çok ', B(fav[1].title), ' için buluştunuz. '] : '', bs ? ['En uyumlu anınızda kalpleriniz ', B('%' + bs), ' aynı attı. '] : '', mem ? ['Albümünüzde ', B(mem + ' anı'), ' birikti.'] : 'Albümünüz ilk anısını bekliyor.'].flat());
    const ac = ACHIEVEMENTS.map(achState), got = ac.filter(a => a.claimed || a.have >= a.need).length; acN.textContent = `${got} / ${ac.length}`; const rows = []; for (let i = 0; i < ac.length; i += 4) rows.push(ac.slice(i, i + 4));
    memo(shelf, ac.map(a => a.have + '|' + a.claimed).join(), () => shelf.replaceChildren(...rows.map(r => h('div.sh-r', r.map(a => { const rd = !a.claimed && a.have >= a.need; return h('button.md', { class: a.claimed ? 'got' : rd ? 'ready' : 'off', 'aria-label': a.title, onclick: () => { audio.sfx('tap'); haptic.tap(); medalSheet(a, draw); } }, h('span.md-m', h('img', { src: A(a.claimed ? 'medal.webp' : rd ? 'medal-ready.webp' : 'medal-off.webp'), alt: '' }), icon(a.icon)), h('span.md-t', a.title), !a.claimed && !rd && h('span.md-b', h('i', { style: { width: a.have / a.need * 100 + '%' } }))); })))));
  }
  draw(); const io = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('rest', !e.isIntersecting); }, { root: sc, rootMargin: '60px' }); for (const c of sc.children) io.observe(c); stop.push(() => io.disconnect()); stop.push(orbit(orb)); let tm; const later = () => { clearTimeout(tm); tm = setTimeout(() => { draw(); co.upd(); }, 120); };
  stop.push(store.on('change', later), session.on('partner', later), session.on('profile', later), () => clearTimeout(tm));
  if (params?.to === 'quests') openQuests(app); await addDock(el, 'world', app); const un = () => { stop.forEach(f => f()); stop.length = 0; }; if (!el.isConnected) un(); return un;
}
