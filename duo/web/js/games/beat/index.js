// Kalp Ritmi: Senkron Beat — sahne kurulumu, HUD, dokunuş, müzik akışı, bot.
import { h, fmt, clamp, rng as mkRng } from '../../core/util.js';
import { avatar, icon } from '../../core/ui.js';
import { local } from '../../core/store.js';
import { LEVELS, SONGS, DIFFS, ASSET, MARATHON, COVER, AUTHOR } from './songs.js';
import { buildNotes, AutoPlayer, DUO, PASS, SLIDE, HOLD, PENDING, HOLDING } from './logic.js';
import { Duet, CHARGE } from './duet.js';
import { Scene, TEACH } from './render.js';
import { graph, loadSong, Track, hitSound, tapSoundOn, latency, outLatency } from './sound.js';

const LEAD = 3.2, APP = [1.95, 1.6, 1.28], COLS = [2, 3, 3], MISS = [7, 8, 8.5], B36 = '0123456789abcdefghijklmnopqrstuvwxyz', STAR2 = .7, STAR3 = .88, MAR_STAR = [3, 6, 10];
export const SPEEDS = [['Yavaş', 1.25], ['Normal', 1], ['Hızlı', .8]];
const chartCache = new Map(), getChart = id => { let p = chartCache.get(id); if (!p) { p = fetch(ASSET + 'charts/' + id + '.json').then(r => { if (!r.ok) throw new Error('Nota dosyası bulunamadı'); return r.json(); }).then(J => { J.envA = Float32Array.from(J.env, c => B36.indexOf(c) / 35); J.bassA = Float32Array.from(J.bass, c => B36.indexOf(c) / 35); return J; }); chartCache.set(id, p); p.catch(() => chartCache.delete(id)); } return p; };
let cssP; const css = () => { let l = document.getElementById('beat-css'); if (!l) document.head.append(l = h('link', { id: 'beat-css', rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href })); return cssP ||= l.sheet ? Promise.resolve() : new Promise(r => { l.addEventListener('load', r); l.addEventListener('error', r); setTimeout(r, 4000); }); };

/** Bölümün parça planı: tek şarkı ya da maraton (iki telefonda aynı) */
async function plan(ctx) {
  const L = LEVELS[ctx.level - 1] || LEVELS[0], segs = [];
  if (!L.marathon) { const J = await getChart(SONGS[L.song].id), spb = 60 / J.bpm; segs.push({ k: 0, song: L.song, J, diff: L.diff, at: LEAD, from: 0, to: 1e9, a: 0, b: J.dur, spb, b0: LEAD + J.off / 1000, cols: COLS[L.diff], fade: 0, end: LEAD + J.dur }); return { L, segs }; }
  const R = ctx.rng('maraton'), Js = await Promise.all(SONGS.map(s => getChart(s.id))); let order = [...R.shuffle([0, 1, 2, 3, 4, 5]), ...R.shuffle([6, 7, 8, 9, 10]), ...R.shuffle([11, 12, 13])], at = LEAD; const used = {};
  for (let k = 0; k < 26; k++) {
    if (k >= order.length) order = [...order, ...R.shuffle(SONGS.map((_, i) => i))]; const song = order[k], J = Js[song], spb = 60 / J.bpm, bar = spb * 4, opts = []; for (let b = 0; b + 16 <= J.bars; b += 8) opts.push(b); const st = used[song] !== undefined && opts.length > 1 ? R.pick(opts.filter(b => b !== used[song])) : R.pick(opts); used[song] = st;
    const diff = clamp(L.diff + (L.diff === 0 ? (k >= 8 ? 2 : k >= 3 ? 1 : 0) : L.diff === 1 ? (k >= 5 ? 1 : 0) : 0), 0, 2), a = Math.max(0, J.off / 1000 + st * bar - .02), len = 16 * bar;
    segs.push({ k, song, J, diff, at, from: a * 1000, to: (a + len) * 1000 - 40, a, b: Math.min(J.dur, a + len + spb), spb, b0: at + J.off / 1000 + st * bar - a, cols: COLS[diff], fade: spb * 1.2, end: at + len, st }); at += len + (k + 1 < 26 ? Math.max(1.9, 4 * 60 / Js[order[k + 1] ?? 0].bpm) : 0);
  }
  return { L, segs };
}
const notesFor = (segs, r, swap) => buildNotes(segs.map(s => ({ raw: s.J.ch[s.diff][swap ? (r === 'A' ? 'B' : 'A') : r], at: s.at, from: s.from, to: s.to, diff: s.diff, k: s.k })));
const SKILL = [{ sd: .030, miss: .035 }, { sd: .027, miss: .03 }, { sd: .024, miss: .03 }];

function create(ctx) {
  css(); const { root, audio } = ctx, swap = !!ctx.params?.swap, reduced = matchMedia('(prefers-reduced-motion:reduce)').matches; root.classList.add('beat', 'k' + ctx.role); const TX = ctx.role === 'A' ? '0' : '-100%';
  const cv = h('canvas.kr-cv'), scene = new Scene(cv, ctx.role, reduced); let P, N, duet, segs, L, seg, ready = false, started = false, live = false, dead = false, auto = null, over = false, t = 0, frameAt = performance.now();
  // --- HUD ---
  const el = {}; const A = ctx.players.A, B = ctx.players.B;
  const av = (p, r) => { const b = avatar({ ...p }, 46), n = h('b.kr-nm', r === ctx.role ? 'Sen' : p.name), w = h('div.kr-av', { class: r === 'A' ? 'l' : 'r' }, h('div.kr-ring', b, h('i.kr-note', icon('music', 19))), n); el['av' + r] = w; el['nm' + r] = n; return w; };
  root.append(cv, h('div.kr-head', el.score = h('div.kr-score', h('span', 'Ortak Skor: '), el.sv = h('b', '0')), el.sync = h('div.kr-sync', el.ss = h('span', 'Senkronizasyon: —'), el.sw = h('b', '')), el.wave = h('div.kr-wave'), el.song = h('div.kr-song'), h('div.kr-prog', el.pf = h('i'), el.st2 = star(STAR2), el.st3 = star(STAR3))), av(A, 'A'), av(B, 'B'),
    el.duo = h('div.kr-duo', h('b', 'İKİLİ RİTİM:'), h('span', 'Aynı Anda Bas!')), el.pops = h('div.kr-pops'), el.combo = h('div.kr-combo', el.cl = h('span', 'Seri: '), el.cv = h('b', '0x')), el.tip = h('div.kr-tip'), el.ban = h('div.kr-ban'));
  function star(at) { const s = icon('star', 17); s.classList.add('kr-star'); s.style.left = at * 100 + '%'; return s; }
  const pops = Array.from({ length: 4 }, () => { const e = h('div.kr-pop', h('b'), h('span')); el.pops.append(e); return e; }); let popI = 0;
  const pop = (big, small, cls) => { const e = pops[popI++ % 4]; e.className = 'kr-pop ' + cls; e.firstChild.textContent = big; e.lastChild.textContent = small; e.animate([{ opacity: 0, transform: `translate(${TX},16px) scale(.6)` }, { opacity: 1, transform: `translate(${TX},0) scale(1.14)`, offset: .14 }, { opacity: 1, transform: `translate(${TX},-4px) scale(1)`, offset: .28 }, { opacity: 1, transform: `translate(${TX},-8px) scale(1)`, offset: .74 }, { opacity: 0, transform: `translate(${TX},-14px) scale(.96)` }], { duration: 1300, easing: 'ease-out', fill: 'forwards' }); };
  const banner = (a, b, cls = '', ms = 1900) => { el.ban.className = 'kr-ban ' + cls; el.ban.replaceChildren(h('b', a), b ? h('span', b) : ''); el.ban.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.06)', offset: .14 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .8 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.08)' }], { duration: ms, fill: 'forwards', easing: 'ease-out' }); };
  const S = { t: 0, dt: 0, N: [], st: [], cur: [0, 0], cols: 2, app: 1.9, envArr: null, envPos: 0, amp: 0, bass: 0, fever: false, charge: 0, chargeMax: CHARGE, en: [100, 100], low: [false, false], beatPos: 0, spb: .6, live: false, down: new Uint8Array(6), duoCur: 0, waveY: 100, teach: -1, teachW: 8, boost: (s, i) => duet.boosted(s ? 'B' : 'A', i) };
  const me = ctx.role === 'A' ? 0 : 1, him = 1 - me;
  function layout() { if (dead) return; const r = root.getBoundingClientRect(), W = Math.round(r.width) || 390, H = Math.round(r.height) || 844, w = el.wave.getBoundingClientRect(), pr = root.querySelector('.kr-prog').getBoundingClientRect(); S.waveY = w.top - r.top + w.height / 2; scene.resize(W, H, dpr, pr.bottom - r.top + 16, el.sb.offsetHeight); const yd = scene.hy + scene.hs * .56, edge = y => { const s = (y - scene.yV) / (scene.yH - scene.yV); return (me ? scene.xOf(1, 0, s) - 9 : scene.xOf(0, 1, s) + 9) + 'px'; }; el.duo.style.left = edge(yd + 46); el.duo.style.top = yd + 'px'; el.pops.style.left = edge(yd + 108); el.pops.style.top = yd + 58 + 'px'; el.ban.style.top = scene.yT + (scene.yH - scene.yT) * .16 + 'px';  el.combo.style.top = scene.yH + (H - scene.yH) * .56 + 'px'; const ay = Math.max(scene.yT - 10, el.safe.offsetHeight + 186); el.avA.style.top = el.avB.style.top = ay + 'px'; el.tip.style.top = el.sync.getBoundingClientRect().top - r.top - 1 + 'px'; }
  root.append(el.sb = h('i.kr-sb'), el.safe = h('i.kr-st')); let dpr = Math.min(2, devicePixelRatio || 1);
  // --- oyun olayları ---
  const own = scene.side; const fx = (s, i, q, col) => { const n = N[s ? 'B' : 'A']; scene.hitFx(s, ((col ?? n.c[i]) + .5) / S.cols, q, n.f[i] & DUO); };
  let lastWord = -9;
  const ui = {
    hit(i, q, off, b) { fx(me, i, q); if (!auto) offs.push(off * 1000); const x = scene.xOf(me, .5, 1); scene.word(b ? 4 : q > 1 ? 3 - q : off < 0 ? 6 : 7, x, scene.yH - 62, b ? 33 : 31); if (tapOn) hitSound(q > 1 ? 'tap' : 'good', q > 1 ? .5 : .3); N[ctx.role].f[i] & DUO ? ctx.haptic(24) : ctx.haptic(q === 3 ? 12 : 8); },
    miss(i) { scene.word(3, scene.xOf(me, .5, 1), scene.yH - 62, 29); hurt(); },
    end(i, ok) { const n = N[ctx.role], c = n.path[i] ? n.path[i][n.path[i].length - 1] : n.c[i]; if (ok) { fx(me, i, 3, c); ctx.haptic(6); } else { scene.word(5, scene.xOf(me, .5, 1), scene.yH - 62, 29); hurt(); } },
    remote(i, q) { if (q >= 1 && q < 4) fx(him, i, q); else if (q === 4) { const n = N[duet.other], c = n.path[i] ? n.path[i][n.path[i].length - 1] : n.c[i]; fx(him, i, 2, c); } },
    duo(k, s, bonus, ms) { if (s < 0) return; const f = duet.fever ? 2 : 1; scene.heart = 1; const cl = s >= 85 ? 'g' : 'c'; pop('+' + fmt(bonus * f), s >= 85 ? 'İkili Dokunuş!' : s >= 50 ? 'Senkron' : 'Biraz daha yakın', cl); scene.part(scene.hx, scene.hy, s >= 85 ? 30 : 14, 2, 170, 13, 30); if (s >= 85) { ctx.haptic([18, 30, 26]); if (tapOn) hitSound('duo', .55); } lastSync = s; },
    fever() { banner('TEK KALP!', 'Puanlar ikiye katlandı', 'gold'); scene.flash = 1; ctx.haptic.big(); },
    broke() { el.combo.animate([{ transform: 'translate(-50%,-50%)' }, { transform: 'translate(-56%,-50%)' }, { transform: 'translate(-44%,-50%)' }, { transform: 'translate(-50%,-50%)' }], { duration: 240 }); },
    streak(n) { banner(n + ' seri!', '', 'streak', 1100); scene.part(scene.hx, scene.hy, 24, 2, 200, 12, 40); },
    low(v) { if (v) { banner('Kalbin yoruldu', `${partnerName} iyi çaldıkça toparlanırsın`, 'low', 2200); ctx.haptic.bad(); } else banner('Geri döndün!', `${partnerName} seni ayağa kaldırdı`, 'gold', 1700); },
    over: ended,
  };
  const offs = []; let hurtT = -9; const hurt = () => { scene.hurt = 1; const n = performance.now(); if (n - hurtT < 260) return; hurtT = n; if (tapOn) hitSound('miss', .32); ctx.haptic(18); };
  const partnerName = ctx.partner.name; let tapOn = tapSoundOn(), lastSync = -1;
  function ended(win) {
    if (over) return; over = true; learn(); const mar = L.marathon, done = mar ? segs.filter(s => s.end <= t + .1).length : 0, r = duet.ratio, cnt = duet.me.cnt.map((v, i) => v + (duet.him.cnt[i] || 0)), tot = cnt[0] + cnt[1] + cnt[2] + cnt[3], acc = tot ? Math.round(100 * (cnt[3] + cnt[2] * .8 + cnt[1] * .5) / tot) : 0, sync = Math.max(0, duet.sync);
    let res; const stats = [{ label: 'Doğruluk', value: '%' + acc }, { label: 'En uzun seri', value: Math.max(duet.jmax, duet.me.max, duet.him.max) + 'x' }, { label: 'Mükemmel', value: fmt(cnt[3]) }];
    if (mar) { const st = MAR_STAR.filter(x => done >= x).length; stats[0] = { label: 'Çalınan bölüm', value: String(done) }; res = { win: st > 0, stars: st, score: duet.score, sync, stats, title: st > 0 ? 'Ne maratondu!' : 'Kalpleriniz yoruldu', text: st > 0 ? `${done} parçayı hiç durmadan birlikte çaldınız.` : 'İlk yıldız için en az 3 parça dayanın.' }; }
    else if (win) { const st = r >= STAR3 ? 3 : r >= STAR2 ? 2 : 1; res = { win: true, stars: st, score: duet.score, sync, stats, title: st === 3 ? 'Kusursuz düet!' : st === 2 ? 'Harika çaldınız!' : 'Şarkıyı tamamladınız!', text: `“${SONGS[L.song].title}” • ${DIFFS[L.diff]}` }; if (st === 3 && L.diff === 2) keep(SONGS[L.song], duet.score, sync); }
    else { res = { win: false, stars: 0, score: duet.score, sync, stats, title: 'Ritim koptu', text: 'İkinizin de enerjisi bitti. Biriniz iyi çaldıkça diğeri toparlanır, birbirinizi kollayın.' }; tracks.forEach(x => x.stop(.9)); banner('Ritim koptu…', '', 'low', 2000); }
    ctx.after(win && !mar ? 250 : 1150, () => ctx.finish(res));
  }
  /** Elle ölçüm yapılmadıysa gecikmeyi şarkının sonunda oyuncunun dokunuşlarından yavaşça öğren. Düzeltme işe yaramıyorsa geri alıp bırakır. */
  function learn() {
    if (offs.length < 25 || local.get('beat.cal')) return; const s = offs.slice().sort((a, b) => a - b), m = s[s.length >> 1], p = local.get('beat.auto'); offs.length = 0;
    if (p && Math.abs(p.m) - Math.abs(m) < Math.abs(p.d) * .35) { local.set('beat.lat', p.was); local.set('beat.cal', 'son'); return; }
    if (Math.abs(m) < 26) { local.set('beat.auto', null); return; } const was = local.get('beat.lat', 0), d = clamp(Math.round(m * .6), -40, 60), v = clamp(was + d, -40, 260); if (v !== was) { local.set('beat.lat', v); local.set('beat.auto', { m, d: v - was, was }); }
  }
  async function keep(s, score, sync) { try { const c = document.createElement('canvas'); c.width = c.height = 480; const x = c.getContext('2d'), i = new Image(); i.src = COVER(SONGS.indexOf(s)); await i.decode(); x.drawImage(i, 0, 0, 480, 480); const g = x.createLinearGradient(0, 260, 0, 480); g.addColorStop(0, 'rgba(10,8,34,0)'); g.addColorStop(1, 'rgba(10,8,34,.92)'); x.fillStyle = g; x.fillRect(0, 260, 480, 220); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '800 36px "Baloo 2"'; x.fillText('“' + s.title + '”', 240, 396); x.fillStyle = '#ffd27a'; x.font = '700 25px "Baloo 2"'; x.fillText(`${A.name} & ${B.name} • %${sync} uyum`, 240, 436, 440); ctx.memory({ key: 'duet-' + s.id, title: 'Kusursuz düet', text: `“${s.title}” şarkısını Zor’da üç yıldızla çaldınız. Skor: ${fmt(score)}`, image: c.toDataURL('image/webp', .82) }); } catch (e) { console.warn(e); } }
  // --- müzik ---
  const tracks = [], bufs = new Map(); const need = k => { const s = segs[k]; if (!s || bufs.has(s.k)) return bufs.get(s?.k)?.p; const o = { b: null }; bufs.set(s.k, o); o.p = loadSong(SONGS[s.song].id).then(b => { o.b = b; }).catch(e => { console.error(e); bufs.delete(s.k); }); return o.p; };
  function music(time) { // çalması gereken parçaları başlat, eskileri bırak
    const g = graph(); if (!g) return; if (g.ac.state === 'suspended' && !g.asked) { g.asked = 1; g.ac.resume?.().catch(() => {}); }
    for (let k = Math.max(0, seg.k - 1); k <= seg.k + 1 && k < segs.length; k++) { const s = segs[k]; if (time > s.at - 1 && time < s.at + (s.b - s.a) - .1) { const o = bufs.get(k); if (!o) need(k); else if (o.b && !s.tr) { s.tr = new Track(o.b, s.at, s.a, s.b, s.fade); tracks.push(s.tr); s.tr.start(g, time); } } if (s.tr) s.tr.sync(g, time); if (k < seg.k && time > s.end + 3 && bufs.has(k)) { s.tr?.stop(); bufs.delete(k); } }
    if (segs[seg.k + 1] && time > seg.at + 4) need(seg.k + 1);
  }
  const silence = () => { for (const s of segs || []) if (s.tr) { s.tr.stop(); s.tr = null; } tracks.length = 0; };
  // --- akış ---
  function setSeg(s, first) { seg = s; S.cols = s.cols; S.spb = s.spb; S.app = APP[s.diff] * (SPEEDS[local.get('beat.speed', 1)] || SPEEDS[1])[1] * (s.J.bpm > 140 ? .92 : 1); S.envArr = s.J.envA; const so = SONGS[s.song]; el.song.textContent = `Çalan: “${so.title}”`; if (L.marathon) { scene.setBg(first ? 4 : so.album); if (duet) { duet.me.missCost = MISS[s.diff] * (1 + .12 * s.k); duet.me.tight = Math.max(.72, 1 - .025 * s.k); } if (!first && live) banner(so.title, `${s.k + 1}. parça • ${DIFFS[s.diff]}`, 'next', 2100); } }
  const decay = L0 => L0 ? x => { const k = seg.k; return k < 2 || x < seg.at || x > seg.end ? 0 : .28 * (k - 1); } : null;
  // --- öğreten ipuçları ---
  const TIPS = [['tap', n => !(n & 15), 'Nota halkaya değince o sütuna dokun'], ['duo', n => n & DUO, `Altın nota: ${partnerName} ile tam aynı anda dokun`], ['hold', n => n & HOLD && !(n & DUO), 'Uzun nota: iz bitene kadar basılı tut'], ['slide', n => n & SLIDE, 'Parmağını kaldırmadan izi takip et'], ['pass', n => n & PASS, `Kalpli nota: ${partnerName} iyi vurursa puanın büyür`]], told = { ...local.get('beat.tips', {}) }; let tipT = -9, tipOn = false;
  const taught = { ...local.get('beat.teach', {}) }; let tk = '';
  function teach() { // ilk birkaç notada pedin üstünde kısa sözcük
    if (auto) { S.teach = -1; return; } const n = N[ctx.role], p = duet.me; let i = p.cur; while (i < n.n && p.st[i] !== PENDING && p.st[i] !== HOLDING) i++; if (i === S.teachAt) return; S.teachAt = i;
    if (S.teach >= 0) { taught[tk] = (taught[tk] || 0) + 1; local.set('beat.teach', { ...taught }); } S.teach = -1; if (i >= n.n) return; const f = n.f[i]; tk = f & DUO ? 'duo' : f & SLIDE ? 'slide' : f & HOLD ? 'hold' : 'tap'; if ((taught[tk] || 0) < 3) { S.teach = i; S.teachW = TEACH[tk]; }
  }
  function tips(time) { teach(); if (tipOn && time > tipT) { tipOn = false; el.tip.classList.remove('on'); root.classList.remove('tipon'); } if (tipOn || auto) return; const n = N[ctx.role], p = duet.me; for (let i = p.cur; i < n.n && n.t[i] < time + 2.3; i++) if (p.st[i] === PENDING && n.t[i] > time + .9) for (const [k, f, tx] of TIPS) if (!told[k] && f(n.f[i]) && !(k !== 'tap' && !told.tap)) { told[k] = 1; local.set('beat.tips', { ...told }); el.tip.textContent = tx; el.tip.classList.add('on'); root.classList.add('tipon'); tipOn = true; tipT = n.t[i] + 1.6; return; } }
  // --- dokunuş ---
  const fingers = new Map(), colAt = x => { const g = scene.g[me]; return clamp((x - g.h0) / (g.h1 - g.h0), 0, .9999) * S.cols; }, evT = e => t + clamp((e.timeStamp - frameAt) / 1000, -.12, .12), rx = e => e.clientX - root.getBoundingClientRect().left;
  const down = e => { if (!live || over || auto) return; if (e.clientY - root.getBoundingClientRect().top < scene.yT + 40) return; e.preventDefault?.(); let f = 0; while ([...fingers.values()].includes(f)) f++; if (f > 9) return; fingers.set(e.pointerId, f); const x = colAt(rx(e)); S.down[me * 3 + (x | 0)] = 1; scene.press[me * 3 + (x | 0)] = 1; scene.beamA[x | 0] = Math.max(scene.beamA[x | 0], .6); duet.me.press(x, evT(e), f); };
  const move = e => { const f = fingers.get(e.pointerId); if (f === undefined) return; const x = colAt(rx(e)), o = duet.me.fcol[f]; if ((o | 0) !== (x | 0)) { if (o >= 0) S.down[me * 3 + (o | 0)] = 0; S.down[me * 3 + (x | 0)] = 1; } duet.me.move(x, f); };
  const up = e => { const f = fingers.get(e.pointerId); if (f === undefined) return; fingers.delete(e.pointerId); const o = duet.me.fcol[f]; if (o >= 0) S.down[me * 3 + (o | 0)] = 0; duet.me.release(evT(e), f); };
  ctx.listen(root, 'pointerdown', down); ctx.listen(root, 'pointermove', move); for (const n of ['pointerup', 'pointercancel']) ctx.listen(window, n, up); ctx.listen(root, 'touchstart', e => { if (live && e.cancelable && !e.target.closest('button')) e.preventDefault(); }, { passive: false });
  const KEY = { a: 0, s: 1, d: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 }, kf = {}; ctx.listen(window, 'keydown', e => { const c = KEY[e.key]; if (c === undefined || e.repeat || !live || over || auto || c >= S.cols) return; kf[e.key] = 1; S.down[me * 3 + c] = 1; duet.me.press(c + .5, evT(e), 10 + c); }); ctx.listen(window, 'keyup', e => { if (!kf[e.key]) return; kf[e.key] = 0; const c = KEY[e.key]; S.down[me * 3 + c] = 0; duet.me.release(evT(e), 10 + c); });
  const lift = () => { fingers.clear(); S.down.fill(0); if (duet) for (let f = 0; f < 14; f++) duet.me.release(t, f); };
  // --- HUD yenileme (yalnız değişince) ---
  const last = {}; const set = (k, v, f) => { if (last[k] !== v) { last[k] = v; f(v); } }; const evalTxt = s => s < 0 ? '' : s >= 90 ? 'MÜKEMMEL UYUM!' : s >= 75 ? 'HARİKA UYUM' : s >= 50 ? 'İYİ GİDİYOR' : 'RİTMİ YAKALAYIN'; let shown = 0, hudT = 0;
  function hud(dt) {
    shown += (duet.score - shown) * Math.min(1, dt * 9); if (Math.abs(duet.score - shown) < 6) shown = duet.score; hudT -= dt; if (hudT > 0) return; hudT = .06;
    set('sc', Math.round(shown / 10) * 10, v => el.sv.textContent = fmt(v)); set('sy', duet.sync, v => { el.ss.textContent = v < 0 ? 'Senkronizasyon: —' : `Senkron: %${v}`; el.sw.textContent = evalTxt(v); el.sync.classList.toggle('top', v >= 75); }); set('cb', duet.joint, v => { el.cv.textContent = v + 'x'; el.combo.classList.toggle('on', v >= 5); el.combo.classList.toggle('hot', v >= 50); if (v && v % 10 === 0) el.cv.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); });
    const r = L.marathon ? Math.min(1, (seg.k + clamp((t - seg.at) / (seg.end - seg.at))) / MAR_STAR[2]) : duet.ratio; set('pr', Math.round(r * 200) / 2, v => el.pf.style.width = Math.min(100, v) + '%'); set('s2', r >= +el.st2.dataset.at, v => el.st2.classList.toggle('on', v)); set('s3', r >= +el.st3.dataset.at, v => el.st3.classList.toggle('on', v));
    for (const r of ['A', 'B']) { const p = r === ctx.role ? duet.me : duet.him, w = el['av' + r]; set('e' + r, Math.round(p.en / 2) * 2, v => w.style.setProperty('--e', v)); set('l' + r, p.low, v => { w.classList.toggle('low', v); if (r === ctx.role) el['nm' + r].textContent = v ? 'Yoruldun' : 'Sen'; }); }
    const on = t - duet.him.at < .9 && duet.him.at > 0; set('pb', (duet.him.low ? 2 : on ? 1 : 0), v => { const n = el['nm' + duet.other]; n.textContent = v === 2 ? 'Yoruldu' : partnerName; el['av' + duet.other].classList.toggle('play', v === 1); });
    set('fv', duet.fever, v => root.classList.toggle('fever', v)); const dk = duet.duoCur, dl = dk < duet.nDuo ? duet.duoT[dk] - t : 9; set('dw', dl < 1.25 && dl > -.12, v => el.duo.classList.toggle('on', v));
  }
  let slow = 0, frames = 0;
  ctx.loop((dt, now) => {
    if (!ready || dead) return; const pn = performance.now(), real = Math.min(.25, (pn - frameAt) / 1000); frameAt = pn; if (live) { t += real; const e = now - t; t += Math.abs(e) > .09 ? e : e * Math.min(1, real * 4); } else t = now;
    if (live && !over) { while (segs[seg.k + 1] && t > segs[seg.k + 1].at - Math.max(1.35, 0) && t > seg.end + .2) setSeg(segs[seg.k + 1]); auto?.tick(t); duet.update(t, real); music(t); tips(t); } else if (live) music(t);
    if (duet && live) hud(real);
    // sahne durumu
    const a = Math.max(0, t - seg.at + seg.a), ep = a * 20, i0 = ep | 0; S.t = t; S.dt = real; S.live = live; S.beatPos = (t - seg.b0) / seg.spb; S.envPos = ep; const pl = t >= seg.at - .05, tgtA = live && pl ? seg.J.envA[i0] || 0 : .12, tgtB = live && pl ? seg.J.bassA[i0] || 0 : 0; S.amp += (tgtA - S.amp) * Math.min(1, real * 14); S.bass += (tgtB - S.bass) * Math.min(1, real * 16);
    S.fever = duet.fever; S.charge = duet.D.ch; S.duoCur = Math.max(0, duet.duoCur | 0); S.en[me] = duet.me.en; S.en[him] = duet.him.en; S.low[me] = duet.me.low; S.low[him] = duet.him.low; S.cur[me] = duet.me.cur; S.cur[him] = duet.him.cur; scene.draw(S);
    if (live && !document.hidden) { frames++; slow += real; if (frames >= 80) { const f = slow / frames; frames = slow = 0; if (f > .0235 && dpr > 1) { dpr = Math.max(1, dpr - .35); layout(); } } }
  }, { always: true });
  const go = (resumed) => { tapOn = tapSoundOn(); t = ctx.time(); frameAt = performance.now(); let k = 0; while (segs[k + 1] && t > segs[k].end + .2) k++; setSeg(segs[k], k === 0); live = true; layout(); if (resumed) duet.me.grace = t + 1.1; audio.stopMusic?.(.2); silence(); music(t); };
  return {
    async preload() {
      audio.stopMusic?.(.4); P = await plan(ctx); if (dead) return; L = P.L; segs = P.segs; await Promise.all([scene.load(L.marathon ? 4 : SONGS[L.song].album), need(0), document.fonts?.ready, css()]); if (dead) { scene.destroy(); return; }
      N = { A: notesFor(segs, 'A', swap), B: notesFor(segs, 'B', swap) }; duet = new Duet(ctx, N, ui, { missCost: MISS[segs[0].diff] * (ctx.level === 1 ? .65 : 1), spb: () => seg.spb, end: L.marathon ? segs[segs.length - 1].end + 1 : Math.max(N.A.end, N.B.end) + 1.5, decay: decay(L.marathon) }); if (L.marathon) duet.maxPts = 1e9;
      S.N[0] = N.A; S.N[1] = N.B; S.st[me] = duet.me.st; S.st[him] = duet.him.st; if (L.marathon) { el.st2.style.left = '60%'; el.st3.style.left = '100%'; el.st2.dataset.at = .6; el.st3.dataset.at = 1; } else { el.st2.dataset.at = STAR2; el.st3.dataset.at = STAR3; } setSeg(segs[0], true); layout(); ready = true; ctx.listen(window, 'resize', layout);
    },
    start({ resumed } = {}) { if (resumed) { t = ctx.time(); duet.restore(t); } started = true; go(resumed); if (!resumed && !L.marathon) banner(SONGS[L.song].title, `${DIFFS[L.diff]} • ${SONGS[L.song].mood}`, 'next', 2300); },
    pause(why) { live = false; lift(); if (why === 'end') { for (const s of segs || []) s.tr?.stop(1.2); } else { silence(); if (duet && !over) duet.save(); } },
    resume() { go(true); },
    destroy() { dead = true; live = false; silence(); bufs.clear(); scene.destroy(); },
    /** Bot için: aynı notalar, aynı kurallar */
    _bot(bctx) { return { N, D: new Duet(bctx, N, {}, { missCost: MISS[segs[0].diff], spb: () => seg.spb, end: 1e9, decay: decay(L.marathon) }), seg: () => seg, L }; },
    test: {
      autoplay(on = true, skill) { if (!on) { auto = null; duet.me.auto = false; return; } auto = new AutoPlayer(duet.me, mkRng(ctx.seed + ctx.role), skill || { sd: .02, miss: .01 }); },
      state: () => ({ t: +t.toFixed(3), time: ctx.time(), score: duet.score, sync: duet.sync, joint: duet.joint, jmax: duet.jmax, me: { ...duet.me.pack(), cnt: duet.me.cnt }, him: { sc: duet.him.sc, en: duet.him.en, low: duet.him.low, cnt: duet.him.cnt }, D: duet.D, fv: duet.fv, ratio: duet.ratio, seg: seg.k, n: N[ctx.role].n, end: duet.o.end }),
      audio: () => { const g = graph(), tr = seg.tr; return { state: g?.ac.state, playing: !!tr?.src, err: tr?.err, rate: tr?.rate, lat: latency(), out: g ? outLatency(g.ac) : 0 }; }, duet: () => duet, scene, S, segs: () => segs,
    },
  };
}

function createBot(ctx, view) {
  let b, ap, off; const begin = () => { if (!b) { b = view._bot(ctx); const sk = { ...SKILL[Math.min(2, b.seg().diff)] }; ap = new AutoPlayer(b.D.me, ctx.rng('bot'), sk); } off ||= ctx.every(24, step); last = performance.now(); }; let last = 0;
  const step = () => { const n = performance.now(), dt = Math.min(.3, (n - last) / 1000); last = n; if (!ctx.running) return; const t = ctx.time(); if (b.L.marathon) b.D.me.missCost = MISS[b.seg().diff] * (1 + .12 * b.seg().k); ap.tick(t); b.D.update(t, dt); };
  return { start: begin, pause() { off?.(); off = null; b?.D.save(); }, resume: begin, destroy() { off?.(); } };
}
export default { create, createBot };
