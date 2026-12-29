// Işık Kuşları: iki kuş, tek ışık bağı. Kural: core.js + world.js · bölümler: maps.js, chunks.js · çizim: scene.js · bot: auto.js · belge: docs/oyunlar/birds.md
import { h, fmt } from '../../core/util.js';
import { local } from '../../core/store.js';
import { createAtisma } from '../../shared/atisma.js';
import { chapters } from './levels.js';
import { level, endless, duel, weekNo, COUNT } from './maps.js';
import { Core, advance } from './core.js';
import { Auto } from './auto.js';
import { Scene, loadArt } from './scene.js';
import { Hud, BEKCI } from './hud.js';
import { Ses } from './ses.js';
import { SOZLER, RAY } from './sozler.js';

const flat = chapters.flatMap(c => c.levels), css = () => new Promise(r => { const href = new URL('./style.css', import.meta.url).href; if ([...document.styleSheets].some(s => s.href === href)) return r(); document.head.append(h('link', { rel: 'stylesheet', href, onload: r, onerror: r })); });
const TURSN = 45, modeOf = ctx => ctx.params?.mode === 'vs' ? 'vs' : ctx.params?.mode === 'sonsuz' || !ctx.level ? 'sonsuz' : 'yol';
const world = ctx => { const m = modeOf(ctx); if (m === 'vs') return duel(ctx.seed, Math.max(0, (ctx.shared.get('run')?.n || 1) - 1), TURSN); if (m === 'sonsuz') return endless(ctx.params?.hafta ?? weekNo(ctx.now())); return level(Math.min(COUNT, ctx.level)); };
const opts = ctx => { const m = modeOf(ctx), p = ctx.params || {}; return m === 'vs' ? { rounds: +p.tur || 3, tether: p.bag === 'serbest' ? 0 : 1 } : { lives: m === 'sonsuz' ? 3 : 4 }; };
/** Kapışmada tur değişince aynı çekirdek yeni mağaraya geçer */
const rounds = (ctx, core, then) => { core.onRound = r => { const L = duel(ctx.seed, r.n - 1, TURSN); core.swap(L); then?.(L); core.newRun(r); }; };

function create(ctx) {
  const mode = modeOf(ctx), L = world(ctx), pn = ctx.partner.name, my = ctx.role, still = !!local.get('calm') || matchMedia('(prefers-reduced-motion:reduce)').matches; let scene, hud, auto = null, dead = false, hudT = 0, tipI = 0, best = 0, bestSaid = false, lead = null, sonT = 0, dusen = my;
  const box = h('div.bk'), cv = h('canvas'); box.append(cv); ctx.root.append(box); ctx.phrases(RAY); const at = createAtisma(ctx, { sozler: SOZLER, yer: 'ust', alt: 92, y: 30 });
  const core = new Core(ctx, L, { ...opts(ctx), on: fx }), ses = new Ses(core); core.pose(); if (mode === 'vs') rounds(ctx, core, N => { scene?.deco(); scene?.setBiome(N.biome, 1); tipI = 0; }); if (mode === 'sonsuz') best = ctx.progress.get('hafta/' + L.week, 0);
  const layout = () => { const p = h('div', { style: { position: 'absolute', height: 'var(--st)', width: 'var(--sb)', visibility: 'hidden' } }); box.append(p); box.style.setProperty('--stp', p.offsetHeight); box.style.setProperty('--sbp', p.offsetWidth); p.remove(); scene?.resize(); }; const ro = new ResizeObserver(layout); ro.observe(box); ctx.onCleanup(() => ro.disconnect());

  // ---------- dokunuş: basılı tut = yüksel · çift dokunuş, sağa kaydırma ya da ikinci parmak = atıl ----------
  let pid = null, t0 = 0, x0 = 0, dur = 9, lastDown = -9, swiped = false; const dash = () => { core.dash(); }, down = e => { if (!ctx.running || auto) return; if (e.cancelable) e.preventDefault(); const t = performance.now() / 1000; if (pid !== null && e.pointerId !== pid) { dash(); return; } core.tick(); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch {} x0 = e.clientX; swiped = false; if (t - lastDown < .23 && dur < .13) { dash(); lastDown = -9; } else lastDown = t; t0 = t; core.press(true); };
  const up = e => { if (e.pointerId !== pid) return; pid = null; dur = performance.now() / 1000 - t0; if (auto) return; if (ctx.running) core.tick(); core.press(false); }, move = e => { if (e.pointerId !== pid || swiped || auto) return; if (e.clientX - x0 > 44 && performance.now() / 1000 - t0 < .26) { swiped = true; dash(); } };
  ctx.listen(cv, 'pointerdown', down); ctx.listen(cv, 'pointermove', move); ctx.listen(window, 'pointerup', up); ctx.listen(window, 'pointercancel', up); ctx.listen(cv, 'contextmenu', e => e.preventDefault());
  ctx.listen(window, 'keydown', e => { if (e.repeat || auto || !ctx.running) return; if (e.code === 'Space') core.press(true); else if (e.code === 'ArrowRight') core.dash(); }); ctx.listen(window, 'keyup', e => { if (e.code === 'Space' && !auto) core.press(false); });

  // ---------- olaylar ----------
  function fx(k, v) {
    scene?.on(k, v); ses.on(k, v); const H = ctx.haptic, mine = v?.who === my, vs = core.vs;
    if (k === 'orb') { if (v.mine) H(v.e.big ? 22 : 7); }
    else if (k === 'cut') { H(v.e.boss ? 45 : 18); if (v.e.boss && core.bossHit < core.L.boss?.hp) { if (core.bossHit + 1 === core.L.boss.hp) at.duyur('SON KALP!', { ton: 'kirmizi', sure: 800 }); else hud?.say('Kestiniz!', `${core.L.boss.hp - core.bossHit} yakut kaldı`, 'gold', 1300, 1); if (core.bossHit % 3 === 1) at.an('bekci'); } else if (!v.e.boss && Math.random() < .12) at.an('makas'); }
    else if (k === 'break') { H(v.w === 'sling' ? 50 : 24); if (v.w === 'sling') { hud?.say('Sapan!', v.e.big ? 'Kalın duvar tek vuruşta' : '', 'gold', 1100); at.an('sapan', { kim: v.who }); } }
    else if (k === 'crack') { H.bad(); hud?.say('Çatladı!', 'Bir atılış daha ya da gergin bağla sapan', '', 1700, 1); }
    else if (k === 'kill') H(14); else if (k === 'dash') { if (mine) H(v.s ? 26 : 12); } else if (k === 'nodash') H(5); else if (k === 'flutter') H(8);
    else if (k === 'down') { H.bad(); dusen = v.r; if (vs) at.an('dustuVs', { kim: v.r }); }
    else if (k === 'up') { if (v.by) { H.big(); hud?.say(v.by === my ? 'Yakaladın!' : `${pn} seni yakaladı!`, '', 'gold', 1200, 1); if (Math.random() < .6) at.an('kurtardi', { kim: v.by }); } }
    else if (k === 'hot') { H.ok(); hud?.bump(); } else if (k === 'fever') { H.big(); at.duyur('ALTIN UÇUŞ!', { alt: 'Hiçbir şey sizi durduramaz', ton: 'altin', sure: 1100 }); at.an('kavusma'); }
    else if (k === 'combo' && v.up) { hud?.bump(); hud?.say(`${v.n} ışık üst üste!`, `Çarpan x${core.mult}`, '', 1100); if (v.n >= 36) at.an('seri'); }
    else if (k === 'snag') hud?.say('Bağ takıldı!', 'Aynı tarafa geçin', '', 900, 1);
    else if (k === 'cp') { if (!vs) { H.ok(); hud?.say('Fener yandı', 'Düşerseniz buradan devam', '', 1500); } }
    else if (k === 'pad') H(20); else if (k === 'kick') { H.bad(); hud?.say(mine ? 'Tekme! +2 ışık' : 'Ah, kanadım! −2 ışık', mine ? `${pn} yalpaladı` : `${pn} seni itti`, mine ? 'gold' : 'bad', 1100); at.an('tekme', { kim: v.who }); }
    else if (k === 'power') { const N = { miknatis: ['Mıknatıs', 'Işıklar sana koşuyor'], kement: ['Kement', '3 ışık çaldın'], golge: ['Karartma', `${pn} biraz karanlıkta kaldı`], kalkan: ['Kalkan', 'Bir çarpmayı yutar'] }[v.ty], O = { kement: ['Kement yedin!', `${pn} 3 ışığını çaldı`], golge: ['Işıklar söndü!', 'Birkaç saniye idare et'], miknatis: [`${pn} mıknatıs aldı`, 'Işıklara ondan önce yetiş'], kalkan: [`${pn} kalkan aldı`, ''] }[v.ty]; const q = mine ? N : O; hud?.say(q[0], q[1], mine ? 'gold' : 'bad', 1900, 1); if (mine) H.ok(); else H(16); if (Math.random() < .5) at.an('guc', { kim: v.who }); }
    else if (k === 'shield') H.big();
    else if (k === 'run') { auto?.reset(); tipI = 0; const n = v.r.n; if (vs) { if (!v.resumed) at.duyur(core.rounds > 1 ? `${n}. TUR` : 'KAPIŞMA', { alt: 'Işıkları kap, partnerini it', ton: 'altin', sure: 1500 }); } else if (n > 1 && !v.resumed) { hud?.veil('rgba(255,225,160,.9)'); H(20); if (v.r.tur) hud?.say(`${BEKCI[core.L.boss.ty]} kaçmıyor`, 'Kalan yakutlar için bir tur daha', 'bad', 2600, 1); else hud?.say(v.r.hp === 1 ? 'Son can!' : 'Fenerden devam', v.r.hp === 1 ? 'Yakın uçun, birbirinizi tutun' : `${v.r.hp} canınız var`, v.r.hp === 1 ? 'bad' : '', 2000, 1); if (v.r.hp === 1) at.an('sonCan'); else if (v.r.hp % 2) at.an('dustu', { kim: dusen }); else at.an('can'); } }
    else if (k === 'round') { const w = v.p.A === v.p.B ? null : v.p.A > v.p.B ? 'A' : 'B'; tur(v.p, w, v.done); }
    else if (k === 'end' && !v.vs) { if (v.win) { H.big(); at.duyur(v.boss ? 'BEKÇİ YENİLDİ!' : mode === 'yol' ? 'BAŞARDINIZ!' : 'BRAVO!', { ton: 'altin', sure: 1500 }); if (v.boss) at.an('bekciBitti', { onem: true }); } else at.duyur(v.kac ? 'BEKÇİ KAÇTI' : 'IŞIK SÖNDÜ', { ton: 'mavi', sure: 1300 }); }
  }
  let turN = 0; const tur = (p, w, done) => { if (turN === core.run.n) return; turN = core.run.n; at.duyur(w ? '{kim}' : 'BERABERE!', { alt: `${p.A} – ${p.B}`, ...(w ? { kim: w } : { ton: 'altin' }), sure: 2100 }); if (w && !done) setTimeout(() => dead || at.an('tur', { kim: w }), 600); };
  if (mode === 'vs' && !core.host) ctx.shared.on('rs', r => { const p = r?.[r.length - 1]; if (p && r.length === core.run?.n) { ses.on('round'); tur(p, p.A === p.B ? null : p.A > p.B ? 'A' : 'B', !!ctx.shared.get('end')); } });

  // ---------- sonuç (yalnız kurucu) ----------
  core.onFinish = r => {
    if (r.vs) { const S = core.stat, w = x => r.rs.filter(q => q[x] > q[x === 'A' ? 'B' : 'A']).length, sum = x => r.rs.reduce((a, q) => a + q[x], 0), a = w('A'), b = w('B'), sa = sum('A'), sb = sum('B'), win = a !== b ? (a > b ? 'A' : 'B') : sa !== sb ? (sa > sb ? 'A' : 'B') : null, one = r.rs.length === 1; return ctx.finish({ vs: true, winner: win, points: one ? r.rs[0] : { A: a, B: b }, rounds: one ? undefined : r.rs, stats: [{ label: 'Toplam ışık', value: `${sa} – ${sb}` }, { label: 'Tekme', value: `${S.A.kick} – ${S.B.kick}` }, { label: 'Düşüş', value: `${S.A.fall} – ${S.B.fall}` }] }); }
    const S = r.stat, st = [{ label: 'Toplanan ışık', value: '%' + r.pct }, { label: 'Kesilen kristal', value: r.cuts }, { label: `Kurtaran: ${ctx.players.A.name}`, value: S.A.save }, { label: `Kurtaran: ${ctx.players.B.name}`, value: S.B.save }, { label: 'En uzun seri', value: r.best }, { label: 'Düşüş', value: r.falls }];
    if (mode === 'sonsuz') { const m = r.meters, rec = m > best && !ctx.solo; if (rec) ctx.progress.set('hafta/' + L.week, m); const stars = m >= 2000 ? 3 : m >= 1000 ? 2 : m >= 400 ? 1 : 0; if (m >= 2000 && !ctx.solo) ctx.memory({ key: 'sonsuz2000', title: `${fmt(m)} metre, tek ışık bağı`, text: 'Işık Kuşları’nda sonsuz mağaranın en derinine birlikte uçtunuz.' }); return ctx.finish({ win: stars > 0, stars, score: m, sync: r.sync, stats: st, title: rec && best ? 'Haftanın rekoru!' : `${fmt(m)} metre`, text: rec && best ? `Eski rekorunuz ${fmt(best)} metreydi.` : stars ? 'Mağara bitmez, siz de pes etmezsiniz.' : 'İlk yıldız 400 metrede. Bir daha!' }); }
    const win = !!r.e.win, stars = win ? 1 + (r.pct >= 75) + (r.lost === 0) : 0; if (win && ctx.level === COUNT && !ctx.solo) ctx.memory({ key: 'golge', title: 'Gölgenin Kalbi aydınlandı', text: 'Işık Yiyen’i bağınızla kestiniz ve mağaranın son kapısından birlikte geçtiniz.' });
    ctx.finish({ win, stars, score: win ? r.sc + (r.lost === 0 ? 500 : 0) : r.sc, sync: r.sync, stats: st, ...(win ? { title: L.boss ? 'Bekçi yenildi!' : undefined, text: stars === 3 ? 'Hiç can vermeden, ışıl ışıl geçtiniz.' : r.pct < 75 ? '%75 ışık toplayın, yıldızınız artsın.' : 'Can vermeden geçin, yıldızınız artsın.' } : { title: 'Işık söndü', text: r.e.kac ? 'Yakutların biriniz üstünden, biriniz altından geçin.' : `Yolun %${Math.min(99, Math.round(core.cam / L.goal * 100))} kadarını geçtiniz.` }) });
  };

  // ---------- kare ----------
  let idleT = 0; ctx.loop((dt, t) => {
    if (dead || !scene) return; const now = performance.now(), run = ctx.running; if (run) { advance(core, auto); tips(); if (scene.pace) scene.pace(now); } else { idleT += dt; if (idleT < .06) return; dt = Math.min(.1, idleT); idleT = 0; scene._pt = 0; }
    scene.draw(dt, run ? ses.beat() : 0); if (now - hudT > 90) { hudT = now; hud.tick(best); if (run) extra(t); }
  }, { always: true });
  function tips() { const T = core.L.tips, cam = core.cam; while (tipI < T.length && T[tipI].x < cam) { const q = T[tipI++]; if (cam - q.x < 260) hud.hint(q.k); } }
  function extra() { if (mode === 'sonsuz' && best && !bestSaid && core.meters > best) { bestSaid = true; at.duyur('YENİ REKOR!', { alt: `${fmt(best)} metreyi geçtiniz`, ton: 'altin' }); at.an('rekor'); ctx.haptic.big(); } if (mode === 'vs' && core.run?.n) { const p = core.points(), w = p.A === p.B ? lead : p.A > p.B ? 'A' : 'B'; if (w !== lead) { if (lead && core.lt > 8) at.an('oneGecti', { kim: w }); lead = w; } const left = core.L.len + 2 - core.lt, s = Math.ceil(left); if (left > 0 && left < 5 && s !== sonT) { sonT = s; ctx.audio.sfx('count', { vol: .6 }); } } }

  return {
    async preload() { const [art] = await Promise.all([loadArt(), css(), ses.preload()]); if (dead) return; layout(); hud = new Hud(ctx, core); scene = new Scene(cv, core, art, { still }); scene.draw(.016, 0); hud.tick(best); },
    start() { core.start(); ses.music(); if (mode === 'yol' && !ctx.resumed) { const l = flat[ctx.level - 1]; at.duyur(l.title, { alt: core.L.boss ? 'Bölgenin bekçisi' : `Bölüm ${ctx.level}`, ton: core.L.boss ? 'kirmizi' : 'mavi', sure: 1500 }); } else if (mode === 'sonsuz' && !ctx.resumed) at.duyur(L.twist.t, { alt: L.twist.d, ton: 'altin', sure: 1700 }); },
    pause() { pid = null; if (core.run?.n) core.me.hold = false; }, resume() { if (core.run?.n && !core.over) { for (const b of [core.me, core.peer]) { b.inv = Math.max(b.inv, core.time + 1.4); if (!b.limp) { b.idle = 1; } else b.tl += .8; } core.idleTo = core.time + .9; } },
    destroy() { dead = true; ses.destroy(); scene?.destroy(); box.remove(); },
    test: { autoplay(on, skill = .85) { auto = on ? new Auto(core, skill, ctx.rng('oto' + my)) : null; core.press(false); }, core, get scene() { return scene; }, get hud() { return hud; } },
  };
}
function createBot(ctx) {
  const mode = modeOf(ctx), core = new Core(ctx, world(ctx), opts(ctx)), skill = mode === 'vs' ? { kolay: .2, orta: .55, zor: .92 }[ctx.params?.bot] ?? .55 : .86, auto = new Auto(core, skill, ctx.rng('bot')); core.emit = k => { if (k === 'run') auto.reset(); }; if (mode === 'vs') rounds(ctx, core); let id;
  return { start() { core.start(); ctx.loop(() => advance(core, auto)); }, pause() { core.me.hold = false; }, resume() { if (core.run?.n && !core.over) { for (const b of [core.me, core.peer]) { b.inv = Math.max(b.inv, core.time + 1.4); if (!b.limp) b.idle = 1; } core.idleTo = core.time + .9; } }, destroy() { clearTimeout(id); } };
}
export default { create, createBot };
