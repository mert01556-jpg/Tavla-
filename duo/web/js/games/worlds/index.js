// Boyutlar Arası: giriş. Kurallar logic.js, fizik sim.js, çizim view.js/scene.js, arayüz hud.js, otomatik oyuncu auto.js.
import { h, clamp, smooth } from '../../core/util.js';
import { parse } from './logic.js';
import { Sim } from './sim.js';
import { Auto, Planner } from './auto.js';
import { MAPS } from './maps.js';
import { PLANS } from './plans.js';
import { chapters } from './levels.js';
import { createView } from './view.js';
import { createHud } from './hud.js';
import { STORY, LESSON, NEARLOSS, BOTSAY, stepText, da } from './words.js';
const css = () => { if (!document.querySelector('link[data-worlds]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { worlds: 1 } })); };
const MUSIC = ['adventure', 'dream', 'mystery', 'sky', 'dream'], opp = d => d === 'A' ? 'B' : 'A', any = a => a[Math.random() * a.length | 0], r2 = v => Math.round(v * 100) / 100;
const flatLevels = chapters.flatMap(c => c.levels), setup = n => { const i = clamp(n, 1, MAPS.length) - 1; return { i, no: i + 1, world: i / 8 | 0, L: parse(MAPS[i]), plan: PLANS[i], title: flatLevels[i].title }; };

/** Partnerin konumu: zaman damgalı tampon + uyarlanan gecikme; paket boşluğunda kısa öngörü */
class Remote {
  constructor(sim, d) { const c = sim.center(sim.sh.get('c.' + d) ?? sim.L.start[d], d); this.buf = []; this.cell = sim.sh.get('c.' + d) ?? sim.L.start[d]; this.o = { x: c.x, y: c.y, z: c.z, f: Math.PI, v: 0, st: 'on', age: 0 }; this.gap = .06; this.delay = .12; this.last = -9; this.seen = false; }
  push(p, t) { const b = this.buf; if (b.length && p.t < b.at(-1).t - .001) { if (b.at(-1).t - p.t < 1.5) return; b.length = 0; } if (this.last > 0) this.gap += (clamp(t - this.last, .02, .4) - this.gap) * .12; this.last = t; b.push(p); if (b.length > 24) b.shift(); this.cell = p.c; this.seen = true; }
  sample(t, dt) { const b = this.buf, o = this.o; this.delay += (clamp(this.gap * 1.6 + .05, .09, .34) - this.delay) * Math.min(1, dt * 2); const q = t - this.delay; if (!b.length) return o; while (b.length > 2 && b[1].t <= q) b.shift(); const a = b[0], n = b[1]; let x, y, z, f, v, st = a.s; if (n && n.t > a.t) { const k = clamp((q - a.t) / (n.t - a.t), 0, 1.25); const far = Math.hypot(n.x - a.x, n.z - a.z) > 2.6 || (n.s === 'spawn' && a.s === 'fall'); if (far) { const w = k < 1 ? a : n; ({ x, y, z, f, v } = w); st = w.s; } else { x = a.x + (n.x - a.x) * k; y = a.y + (n.y - a.y) * k; z = a.z + (n.z - a.z) * k; f = a.f + Math.atan2(Math.sin(n.f - a.f), Math.cos(n.f - a.f)) * k; v = a.v + (n.v - a.v) * k; st = k > .5 ? n.s : a.s; } } else ({ x, y, z, f, v } = a); if (t - this.last > .8) v = 0; if (st !== o.st) o.age = 0; o.age += dt; o.x = x; o.y = y; o.z = z; o.f = f; o.v = v; o.st = st; return o; }
}
const packet = (sim, t) => { const b = sim.b; return { t: r2(t), x: r2(b.x), y: r2(b.y), z: r2(b.z), f: r2(b.face), v: r2(b.st === 'on' ? b.speed || 0 : 0), s: b.st, c: b.cell }; };

export default {
  create(ctx) {
    css(); const { i: li, no, world, L, plan, title } = setup(ctx.level), me = ctx.role, you = opp(me), ad = ctx.partner.name, isRef = ctx.isHost || ctx.solo, audio = ctx.audio, hap = ctx.haptic, sfx = (n, o) => audio.sfx(n, o), G = { A: L.dims.A.ch.indexOf('g'), B: L.dims.B.ch.indexOf('g') };
    let sim, view, hud, planner, remote, auto = null, autoOn = false, started = false, over = null, was = 0, intro = 0, lastW = 0, introOn = false, t0 = 0, dead = false, hintT = 0, calm = 0, calmN = 0, nudge = -99, calmKey = '', mine = -9, foot = 0, stepKey = '', stepT = 0, warned = false, finT = 0, finDone = false, lastE = 0, shSeen = 0;
    const ptr = { x: 0, y: 0, a: 0 }, tagP = { x: 0, y: 0 }, SP = {}; let tagOn = false; const buzz = k => (hap[k] || hap.tap)?.call(hap), now = () => ctx.time(), pos = c => view.at(c), mid = (o, d) => o.cells[d][o.cells[d].length >> 1];
    // ───────── olaylar → görüntü, ses, titreşim, söz ─────────
    const NM = { bridge: ['köprünü açtı', 'köprünü kapattı'], gate: ['kapını açtı', 'kapını kapattı'], lift: ['asansörünü çalıştırdı', 'asansörünü indirdi'], plat: ['yüzen taşını çağırdı', 'yüzen taşını geri yolladı'], door: ['kapının kilidini açtı', ''] };
    function wire() {
      sim.on((e, x) => { const b = sim.b, p = view.act[me].p;
        if (e === 'use') { const a = x.a, c = a.o.cells[me][0], q = pos(c); q.y += .9; mine = now(); hud.press(); view.reach(me, c, me); buzz('tap'); view.burst(q, me === 'A' ? '#8fe9ff' : '#ff9ad2', 16); view.glow(q, '#ffe0a0', 4); sfx({ flip: 'key', turn: 'tick', take: 'collect', put: a.o.t === 'altar' ? 'magic' : 'crystal', open: 'unlock', echo: 'magic', unecho: 'back', sync: 'heart' }[a.act] || 'tap', { vol: .8 }); if (a.act === 'sync') hud.say('Mühre bastın', `${da(ad)} bir saniye içinde basmalı.`, { pri: 2, t: 2.4 }); if (a.act === 'echo') hud.say('Yankın burada kaldı', 'Artık başka bir yere gidebilirsin.', { pri: 2, t: 3.5 }); if (a.act === 'put' && a.o.t === 'altar') view.glimpse(a.o.cells[you][0], you, 2); }
        else if (e === 'press') { mine = now(); sfx('key', { vol: .7, pitch: .8 }); buzz('tap'); view.glow(p, '#fff', 5); if (x.o?.t === 'goal') { if (!sim.pl[you] || L.dims[you].ch[sim.pl[you]] !== 'g') hud.say('Geçittesin!', `${da(ad)} gelince iki dünya birleşecek.`, { pri: 2, t: 5 }); sfx('magic', { vol: .5 }); } }
        else if (e === 'release') { mine = now(); sfx('key', { vol: .4, pitch: .65 }); } else if (e === 'hop') { sfx('whoosh', { vol: .4, pitch: 1.3 }); view.puff(p, 4); } else if (e === 'land') { sfx('thud', { vol: .3, pitch: 1.3 }); view.puff(p, 6); }
        else if (e === 'fall') { sfx('swoosh', { vol: .7, pitch: .7 }); buzz('bad'); hud.hurt(); hud.say('Boşluğa düştün', 'Ortak enerjiden %10 gitti.', { pri: 4, t: 2.6 }); } else if (e === 'spawn') { sfx('magic', { vol: .5, pitch: 1.2 }); view.glow(pos(b.cell).add({ x: 0, y: .5, z: 0 }), me === 'A' ? '#8fe9ff' : '#ff9ad2', 10); }
        else if (e === 'shard') { const q = pos(L.shards[x.i].c); q.y += .7; view.burst(q, '#ffd27a', 26, { speed: [1, 3.4] }); buzz('ok'); audio.chime(shSeen * 2 + 2); sfx('star', { vol: .7 }); }
        else if (e === 'crack') { sfx('tick', { vol: .8, pitch: .6 }); buzz('tap'); } else if (e === 'crumb') sfx('thud', { vol: .35, pitch: .6 });
        else if (e === 'sig' && x.o?.t === 'recv' && x.v) { sfx('crystal', { pitch: 1.2 }); if (x.o.d === me) view.burst(pos(x.o.cells[me][0]).add({ x: 0, y: .7, z: 0 }), '#c7a0ff', 18); } else if (e === 'sig' && x.o?.t === 'sync' && x.v) { sfx('unlock'); buzz('ok'); for (const r of [me, you]) view.P.success(view.act[r].p.clone().setY(view.act[r].p.y + .9), .8); hud.say('Aynı nefeste!', 'Mühür çözüldü.', { pri: 3, t: 2.6 }); }
        else if (e === 'shadow') { sfx('magic', { vol: .45, pitch: .8 }); const c = x.e.cells[0], d = x.e.d; if (c != null && started) d === you && now() - mine < 1.6 ? view.glimpse(c, you, 2) : d === me && view.glimpse(c, me, 1.2); }
        else if (e === 'on' || e === 'off') { const on = e === 'on', o = x.e.o, k = o.t, ms = now() - mine < 1.4, my = o.cells[me].length, yo = o.cells[you].length; if (!started || over) return; if (k === 'bridge') { sfx(on ? 'crystal' : 'swoosh', { vol: on ? .8 : .4 }); if (on && my) for (const c of o.cells[me]) view.burst(pos(c).setY(o.hd[me] * .5 + .1), me === 'A' ? '#bff4ff' : '#ffc6ea', 7, { delay: .4 }); } else if (k === 'gate' || k === 'door') sfx('thud', { vol: .6, pitch: on ? .8 : .7 }); else if (k === 'lift') sfx('whoosh', { vol: .4, pitch: .7 });
          if (on && ms && yo) view.glimpse(mid(o, you), you, 2.1); else if (!ms && my && NM[k]) { if (on) view.glimpse(mid(o, me), me, 1.4); const s = NM[k][on ? 0 : 1]; if (s) hud.say(`${ad} ${s}!`, '', { pri: 2, t: 2.4 }); } } });
      ctx.onState('p', v => remote.push(v, now()));
      ctx.shared.on('*', (k, v, far) => { if (k === 'f.' + you && far && started && !over) { const d = v - lastE; lastE = v; if (d === 8) hud.say(`${ad} başlangıca döndü`, '', { pri: 2, t: 2.4 }); else if (d > 0) hud.say(`${ad} boşluğa düştü`, 'Ortak enerjiden %10 gitti.', { pri: 2, t: 2.6 }); } if (k[0] === 's' && k[1] === '.' && far && started) { audio.chime(shSeen * 2 + 2); hud.say(`${ad} bir yıldız parçası buldu`, sim.energy() < 100 ? 'Ortak enerjiniz %5 arttı.' : '', { pri: 1, t: 2.6 }); } if (k[0] === 'i' && k[1] === '.' && far && started && !over && typeof v === 'string' && v.endsWith(':' + me)) { const o = L.objs[v[0]], q = pos(o.cells[me][0]); q.y += 1; hud.say(`${ad} sana ${L.items[k.slice(2)]?.kind === 'key' ? 'bir anahtar' : 'bir kristal'} yolladı!`, 'Taş halkaya gidip al.', { pri: 3, t: 4.5 }); view.burst(q, '#c7a0ff', 22); view.glimpse(o.cells[me][0], me, 1.6); sfx('magic', { vol: .7 }); buzz('ok'); }
        if (k === 'end' && v && !over) ending(v); });
    }
    // ───────── girdi ─────────
    const use = () => { if (!started || over) return; const a = sim.action(); if (a) sim.use(a); else lens(); };
    const lens = () => { if (!started || over) return; const on = view.toggleLens(() => view.act[you].p); sfx(on ? 'magic' : 'back', { vol: .5 }); buzz('tap'); if (on && !lens.n) { lens.n = 1; hud.say('Yarık açık', 'Parmağınla ekranda gezdirebilirsin.', { pri: 1, t: 3 }); } };
    const hint = () => { hintT = 6; calm = 0; view.closeLens(); };
    const home = () => { if (!started || over) return; if (sim.home()) { hud.say('Başlangıca döndün', 'Ortak enerjiden %8 gitti.', { pri: 4, t: 2.4 }); sfx('magic', { vol: .5, pitch: .8 }); } };
    const state = () => sim.state(remote.cell), cellOf = st => st.d === 'AB' ? null : st.k === 'use' ? L.objs[st.o].cells[st.d][0] : st.to;
    /** Yol göster: sıradaki adımı söyle ve feneri yak */
    function showStep(sec) { const p = planner.get(state()); if (!p) return false; const s = p[0]; if (!s) { hud.say('Buradan yol kapanmış', 'Pusuladan başlangıca dönebilirsin.', { pri: 3, t: 5 }); return true; } const x = stepText(L, s, me, ad); hud.say(x[0], x[1], { pri: 3, t: sec }); const c = cellOf(s); if (c != null) view.beacon(c, s.d, sec, '#ffd27a'); return true; }
    // ───────── kare ─────────
    function play(t) {
      let g = clamp(t - was, 0, .8); was = t; while (g > 1e-4) { const q = Math.min(g, .05); g -= q; if (autoOn && auto) auto.tick(q); else { const s = hud.stick; sim.input.x = s.x; sim.input.z = s.y; } sim.update(q); sim.collect(); if (sim.b.st === 'on') { foot += (sim.b.speed || 0) * q; if (foot > 1.25) { foot = 0; sfx('thud', { vol: .07, pitch: 1.7 + Math.random() * .4 }); } } }
      if (isRef && !over) { sim.judge(); const e = sim.energy(); if (sim.pl.A === G.A && sim.pl.B === G.B) { ctx.shared.set('end', { w: 1, t: r2(t) }); } else if (e <= 0) ctx.shared.set('end', { w: 0, t: r2(t) }); }
    }
    function guide(dt, t) {
      if (hintT > 0) { hintT -= dt; if (showStep(6)) hintT = 0; else if (hintT <= 0) hud.say('Yol aranıyor', 'Birazdan yeniden dene.', { pri: 2, t: 2 }); }
      calm += dt; if ((calmN += dt) > .25) { calmN = 0; const k = JSON.stringify([sim.S.v, sim.S.it, sim.pl, sim.S.e]); if (k !== calmKey) { calmKey = k; calm = 0; } }
      // ilk bölümler adım adım öğretir; sonrakilerde uzun duraksamada pusula parlar
      if (no <= 4 && !introOn && t - t0 > 9 && (stepT -= dt) <= 0) { stepT = .6; const p = planner.get(state()), s = p?.[0]; if (s && hud.talking <= 1) { const key = s.d + s.k + s.o + s.act + s.to, x = stepText(L, s, me, ad); hud.say(x[0], x[1], { pri: 1, t: 0, key }); if (key !== stepKey) { stepKey = key; if (s.d === me) view.beacon(cellOf(s), me, 7); } } }
      if (calm > 35 && calm - nudge > 50 && hud.talking < 1) { nudge = calm; hud.say('Takıldınız mı?', 'Pusulaya dokun, sıradaki adımı göstersin.', { pri: 1, t: 7 }); } else if (calm < 1) nudge = -99;
      if (!warned && sim.energy() <= 30) { warned = true; hud.say(...NEARLOSS, { pri: 4, t: 5 }); sfx('bad', { vol: .5 }); }
    }
    function pointer() { const s = view.stage, p = view.act[you].p, q = s.toScreen(p.clone().setY(p.y + .8), SP), W = s.width, H = s.height, T = 150, B = H - 38; tagOn = !q.behind && q.x > 34 && q.x < W - 34 && q.y > 190 && q.y < H - 40 && view.near > .75; if (tagOn) { const w = s.toScreen(p.clone().setY(p.y + 1.62), SP); tagP.x = w.x; tagP.y = w.y; return null; } if (!q.behind && q.x > 12 && q.x < W - 12 && q.y > T - 30 && q.y < H - 30) return null; const cx = W / 2, cy = (T + B) / 2; let dx = q.x - cx, dy = q.y - cy; if (q.behind) { dx = -dx; dy = Math.abs(dy) + 1; } const k = Math.min((W / 2 - 30) / Math.max(1, Math.abs(dx)), ((B - T) / 2) / Math.max(1, Math.abs(dy))); ptr.x = cx + dx * k; ptr.y = cy + dy * k; const lim = H - (ptr.x < 165 ? 205 : ptr.x > W - 135 ? 262 : 0); if (ptr.y > lim) { if (Math.abs(dy) > Math.abs(dx)) ptr.x = clamp(ptr.x, 172, W - 192); else ptr.y = lim; } // aşağıdaysa çubukla düğmenin arasına, yandaysa düğmelerin üstüne
      ptr.a = Math.atan2(dx, -dy); return ptr; }
    function frame() {
      if (dead) return; const w = performance.now(); if (!ctx.running && w - lastW < 45) return; const  dt = clamp((w - (lastW || w)) / 1000, 0, .3); lastW = w; const t = now(), run = ctx.running && started; if (introOn) { intro += dt; const k = smooth(clamp((intro - 1.5) / 1.5)); view.cam.intro = 1 - smooth(clamp((intro - .7) / 2.3)); view.split(k); if (intro > 3.1) { introOn = false; view.cam.intro = 0; view.unsplit(); } }
      if (run) { if (over) was = t; else play(t); ctx.state('p', packet(sim, t)); guide(dt, t); } else { was = t; sim.refresh(); }
      shSeen = sim.shards(); const o = remote.sample(t, dt), b = sim.b; if (over) end(dt);
      hud.tick(dt, { energy: sim.energy(), shards: shSeen, act: run && !over ? sim.action() : null, pulled, lens: view.lensOn, call: calm > 35 && !over, needle: Math.atan2(sim.wx(G[me] % L.W) - b.x, b.z - sim.wz(G[me] / L.W | 0)), ptr: over || introOn ? (tagOn = false, null) : pointer(), tag: tagOn ? tagP : null, hide: !started || !!over || (introOn && intro < 1.6) });
      if (hud.pop !== shSeen) { if (hud.pop != null && shSeen > hud.pop) hud.shard(shSeen - 1); hud.pop = shSeen; }
      Object.assign(mee, { x: b.x, y: b.y, z: b.z, f: b.face, v: b.st === 'on' ? Math.min(b.speed || 0, 3.6) : 0, st: b.st, age: b.t }); view.frame(dt, mee, o);
    } const mee = {};
    // ───────── bitiş ─────────
    function ending(v) { over = v; finT = 0; hud.release(); hud.hush(); view.beaconOff(); view.closeLens(); if (v.w) { view.finale(G[me]); audio.sfx('win', { vol: .7 }); buzz('big'); } else { sfx('lose'); hud.hurt(); } }
    function end(dt) {
      if (!ctx.running) return; finT += dt; if (over.w && finT > 2.9 && !end.s) { end.s = 1; hud.story(no === MAPS.length ? ['İki dünya, tek kalp.', 'Birbirinizi buldunuz.'] : STORY[li], 1); } if (finDone || finT < (over.w ? 6.2 : 1.4)) return; finDone = true; hud.storyOff(); const sh = sim.shards(), T = over.t, par = plan.par, en = Math.round(sim.energy()), m = Math.floor(T / 60), time = `${m}:${String(Math.floor(T % 60)).padStart(2, '0')}`;
      if (over.w && isRef && no % 8 === 0 && !ctx.progress.get('ani' + no)) { try { ctx.memory({ title: `${chapters[world].title} tamamlandı`, text: STORY[li].join(' '), image: view.stage.snapshot(720), key: 'worlds-' + world }); ctx.progress.set('ani' + no, 1); } catch { /* anı eklenemese de oyun biter */ } }
      ctx.finish(over.w ? { win: true, stars: 1 + (sh === L.shards.length ? 1 : 0) + (T <= par ? 1 : 0), score: Math.round(500 + en * 5 + sh * 150 + Math.max(0, par - T) * 8), sync: clamp(Math.round(100 - (100 - Math.min(100, en)) * .5 - Math.max(0, T - par) / par * 15), 40, 100), title: 'İki dünya birleşti', stats: [{ label: `Süre (hedef ${Math.floor(par / 60)}:${String(par % 60).padStart(2, '0')})`, value: time }, { label: 'Yıldız parçası', value: `${sh}/${L.shards.length}` }, { label: 'Kalan enerji', value: '%' + en }] } : { win: false, stars: 0, sync: 40, score: sh * 50, title: 'Ortak enerji tükendi', text: 'Biriniz yoldayken diğeriniz yerini korusun. Yıldız parçaları enerji verir.', stats: [{ label: 'Süre', value: time }, { label: 'Yıldız parçası', value: `${sh}/${L.shards.length}` }] });
    }
    const pulled = o => !!sim.S.v[o.ch];
    const self = {
      async preload() {
        sim = new Sim(ctx, L, me); planner = new Planner(L, plan.plan, no); remote = new Remote(sim, you); view = await createView(ctx, L, sim, { world }); if (dead) { view.dispose(); return; } hud = createHud(ctx, { no, title, shards: L.shards.length, onUse: use, onLens: lens, onLensMove: (x, y, dn) => { if (view.moveLens(x, y)) return; if (dn) hud.release(); }, onHint: hint, onHome: home }); wire(); view.split(0); await view.warm(); ctx.loop(frame, { always: true });
      },
      start({ resumed } = {}) {
        audio.music?.(MUSIC[world], { vol: .5, fade: 2 }); was = now(); t0 = was; lastE = ctx.shared.get('f.' + you) || 0; if (resumed) { sim.restore(); t0 -= 20; view.cam.intro = 0; view.cam.first = true; view.unsplit(); hud.say('Kaldığın yerdesin', `${ad} seni bekliyordu.`, { pri: 2, t: 3 }); } started = true; const e = ctx.shared.get('end'); if (e) return ending(e); if (resumed) return;
        introOn = true; intro = 0; hud.story(STORY[li]); ctx.after(3900, () => hud.storyOff()); if (LESSON[no]) ctx.after(4300, () => hud.say(...LESSON[no], { pri: 2, t: 6.5 }));
      },
      pause(why) { hud?.release(); auto?.stop(); if (why === 'end') hud?.storyOff(); }, resume() { was = now(); },
      destroy() { dead = true; planner?.destroy(); sim?.destroy(); view?.dispose(); },
      get sim() { return sim; }, get remote() { return remote; },
      test: { autoplay(on = true) { autoOn = on; if (on && !auto) auto = new Auto(sim, planner, () => remote.cell, { delay: .35 }); if (!on) auto?.stop(); }, get state() { return { t: now(), no, energy: sim.energy(), shards: sim.shards(), cell: sim.b.cell, st: sim.b.st, x: sim.b.x, y: sim.b.y, z: sim.b.z, pl: { ...sim.pl }, over, S: JSON.parse(JSON.stringify({ v: sim.S.v, it: sim.S.it, e: sim.S.e })), par: plan.par, peer: remote.cell, auto: auto && [auto.last, auto.wait, !!auto.shard], plan: [planner.map.size, planner.busy ? performance.now() - planner.busy.t : 0, planner.noWorker] }; }, hint, home, lens, use, get view() { return view; }, get sim() { return sim; } },
    }; return self;
  },
  createBot(ctx, view) {
    const { no, L, plan } = setup(ctx.level), me = ctx.role, you = opp(me), sim = new Sim(ctx, L, me), planner = new Planner(L, plan.plan, no); let peer = L.start[you], on = false, was = ctx.time(), said = -20, atGoal = false; const auto = new Auto(sim, planner, () => peer, { delay: 1.25 }), say = (k, p = .5) => { const t = ctx.time(); if (t - said < 11 || Math.random() > p) return; said = t; ctx.say(any(BOTSAY[k])); };
    ctx.onState('p', v => { peer = v.c; }); let mine = -9; sim.on((e, x) => { if (!on) return; const t = ctx.time(); if (e === 'use' && x.a.act !== 'sync') { mine = t; } else if (e === 'press') { mine = t; if (x.o?.t === 'sync') say('sync', .9); else if (x.o?.t === 'goal' && !atGoal) { atGoal = true; say('goal', .9); } } else if (e === 'fall') say('fall', .9); else if (e === 'on') { const yo = x.e.o.cells[you].length; if (t - mine < 1.4 && yo) say('open', .45); else if (t - mine > 1.4 && x.e.o.cells[me].length) say('done', .55); } });
    ctx.loop(() => { const t = ctx.time(); let g = clamp(t - was, 0, .8); was = t; if (!on || ctx.shared.get('end')) return; while (g > 1e-4) { const q = Math.min(g, .05); g -= q; auto.tick(q); sim.update(q); sim.collect(); } if (ctx.isHost) sim.judge(); ctx.state('p', packet(sim, t)); });
    if (view?.test) view.test.bot = { auto, sim, planner }; return { start() { was = ctx.time(); if (ctx.shared.get('c.' + me) != null) sim.restore(); else ctx.after(5200, () => say('start', .8)); on = true; }, pause() { on = false; }, resume() { was = ctx.time(); on = true; }, destroy() { on = false; planner.destroy(); sim.destroy(); } };
  },
};
