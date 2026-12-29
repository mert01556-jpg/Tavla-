// Boyutlar Arası: giriş. Kurallar engine.js, haritalar maps/, çizim view.js/scene.js, arayüz hud.js, otomatik oyuncu pilot.js. Belgesi: docs/oyunlar/worlds.md
import { h, clamp, smooth } from '../../core/util.js';
import { createAtisma } from '../../shared/atisma.js';
import { World, Remote, parse, opp } from './engine.js';
import { Pilot, drive } from './pilot.js';
import { MAPS } from './maps.js';
import { AUTO } from './par.js';
import { chapters } from './levels.js';
import { createView } from './view.js';
import { createHud, saat } from './hud.js';
import { STORY, THEEND, DEATH, BOTSAY, PHRASES, SOZLER } from './words.js';
import { HUE } from './scene.js';
const css = () => { if (!document.querySelector('link[data-worlds]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { worlds: 1 } })); };
const MUSIC = ['adventure', 'dream', 'mystery', 'sky', 'dream'], any = a => a[Math.random() * a.length | 0], flat = chapters.flatMap(c => c.levels);
const setup = n => { const i = clamp(n, 1, MAPS.length) - 1; return { i, no: i + 1, world: i / 8 | 0, L: parse(MAPS[i]), plan: MAPS[i].plan, title: flat[i].title, par: Math.ceil((AUTO[i] * 1.9 + 22) / 5) * 5 }; };
/** Motorun ağ yüzü: ortak sözlük + olay kanalı */
const netOf = ctx => ({ get: k => ctx.shared.get(k), set: (k, v) => ctx.shared.set(k, v), send: (k, v) => ctx.send('w:' + k, v) });
/** World + partner tamponu + ağ dinleyicileri (hem oyuncu hem bot kurar) */
function rig(ctx, L) {
  const w = new World(L, netOf(ctx), ctx.role, { host: ctx.role === 'A' }), rem = new Remote(w.p.x, w.p.y), now = () => ctx.time(); for (const k of ['lift', 'lifted', 'free', 'toss']) ctx.on('w:' + k, d => w.onMsg(k, d)); ctx.onState('p', v => rem.push(v, now(), (...a) => w.crateState(...a)));
  ctx.shared.on('*', (k, v, far) => { const i = k.indexOf(':'); if (far && i > 0 && +k.slice(0, i) === w.ep && k.startsWith('c.', i + 1)) w.onCrate(+k.slice(i + 3), v); }); return { w, rem };
}

export default {
  create(ctx) {
    css(); const { i: li, no, world, L, plan, title, par } = setup(ctx.level), me = ctx.role, you = opp(me), ad = ctx.partner.name, audio = ctx.audio, hap = ctx.haptic, sfx = (n, o) => audio.sfx(n, o), gemsOf = r => L.gems.filter(g => g.who === r).length, buzz = k => (hap[k] || hap.tap)?.call(hap), now = () => ctx.time();
    let w, rem, view, hud, at, auto = null, started = false, over = null, was = 0, t0 = 0, lastW = 0, dead = false, intro = 0, introOn = false, finT = 0, finDone = false, calm = 0, sig = '', tip = false, foot = 0, streak = {}, seen = new Set(), chased = false, pingAt = null, pingT = 0, bonk = 0, waitT = 0, lastDie = { A: -99, B: -99 }, kafaT = 0; const none = { x: 0, y: 0, jump: false, jp: false, act: false };
    const vol = (x, y) => clamp(1.15 - Math.hypot(x - w.c.x, y - w.c.y) / 11, 0, 1), snd = (n, x, y, o = {}) => { const v = vol(x, y) * (o.vol ?? .7); if (v > .04) sfx(n, { ...o, vol: v }); };
    // ───────── motorun yerel olayları → ses, titreşim, parçacık ─────────
    function events() {
      const c = w.c; for (const [e, x] of w.evs.splice(0)) {
        if (e === 'die') { const d = DEATH[x.why] || DEATH.fall; view.pop(me, x.why); sfx(x.why === 'crush' ? 'thud' : 'swoosh', { vol: .8, pitch: x.why === 'crush' ? .6 : .75 }); sfx('bad', { vol: .35 }); buzz('bad'); hud.hurt(); hud.say(d[0][0], d[0][1], { pri: 4, t: 2.2 }); }
        else if (e === 'spawn') { view.spawn(me); sfx('magic', { vol: .4, pitch: 1.3 }); }
        else if (e === 'jump') sfx('whoosh', { vol: .22, pitch: 1.35 + Math.random() * .15 }); else if (e === 'land') { if (x > 6) sfx('thud', { vol: clamp(x / 40, .08, .3), pitch: 1.3 }); }
        else if (e === 'cp') { view.burst(x.k.x + .5, x.k.y + 1.1, '#ffd27a', 26, { speed: [.8, 3] }); view.cheer(me, 'cheer', .7); sfx('heart', { vol: .7 }); buzz('ok'); }
        else if (e === 'gem') { const g = x.g; view.burst(g.x + .5, g.y + .5, HUE[me], 26, { speed: [1, 3.6] }); buzz('ok'); audio.chime?.(w.gems() * 2); sfx('collect', { vol: .7 }); }
        else if (e === 'use') { const o = x.o, [cx, cy] = o.cells[x.i || 0]; hud.press(); buzz('tap'); view.burst(cx + .5, cy + .8, '#ffe0a0', 14); sfx(x.a === 'btn' ? 'key' : x.a === 'sync' ? 'heart' : 'tick', { vol: .8, pitch: x.a === 'lever' ? .8 : 1 }); if (x.a === 'sync' && w.S('v.' + o.k) == null) hud.say('Mühre bastın', `${ad} aynı anda basmalı. Sayın: üç, iki, bir!`, { pri: 2, t: 1.8 }); }
        else if (e === 'deny') { sfx('bad', { vol: .4 }); hud.say('Bu sana göre değil', x.a === 'take' ? `Bu küpü yalnız ${ad} taşıyabilir.` : `Bunu yalnız ${ad} kullanabilir.`, { pri: 2, t: 2.2 }); }
        else if (e === 'take') { sfx('pop', { vol: .7, pitch: .8 }); buzz('tap'); } else if (e === 'toss') { sfx('whoosh', { vol: .7, pitch: x.P ? .7 : 1 }); buzz(x.P ? 'ok' : 'tap'); view.cheer(me, 'push', .35); if (x.P) { ctx.send('w:fly', 1); at.an('firlat', { kim: me }); } } else if (e === 'put') sfx('thud', { vol: .35, pitch: 1.1 }); else if (e === 'thud') snd('thud', x.q.x, x.q.y, { vol: .5, pitch: .9 });
        else if (e === 'lift') { sfx('pop', { vol: .7 }); hud.say(`${ad} ellerinde`, 'Çubukla nişan al, düğmeyle fırlat.', { pri: 2, t: 3 }); } else if (e === 'held') { sfx('pop', { vol: .7, pitch: 1.2 }); buzz('tap'); hud.say(`${ad} seni kaldırdı`, 'Hazır ol, uçuyorsun!', { pri: 2, t: 2.4 }); } else if (e === 'thrown') { sfx('whoosh', { vol: .9, pitch: .8 }); buzz('big'); view.emo(me, 'surprised', 1.2); } else if (e === 'freed' || e === 'free') sfx('back', { vol: .5 });
        else if (e === 'stun') { const p = w.bugPos(x.o, w.t); view.burst(p[0], p[1] + .5, '#ffe08a', 24); sfx('pop', { vol: .9, pitch: .6 }); buzz('ok'); hud.say('Sersemledi!', 'Beş saniye içinde geçin.', { pri: 2, t: 2.4 }); }
        else if (e === 'rift') { (view.S.riftK ||= {})[x.a.k] = 1; view.S.riftK[x.b.k] = 1; const q = x.b.cells[0]; view.burst(q[0] + .5, q[1] + .5, '#c7a0ff', 26); snd('magic', q[0], q[1], { vol: .8 }); view.glimpse(q[0], q[1], 1); }
        else if (e === 'crack') snd('tick', c.x, c.y, { vol: .8, pitch: .6 }); else if (e === 'crategone') { snd('swoosh', x.q.x, x.q.y, { vol: .6, pitch: .6 }); hud.say('Eşya yandı', 'Birazdan ilk yerinde belirir.', { pri: 2, t: 2.6 }); } else if (e === 'crateback') { view.burst(x.q.x, x.q.y + .4, '#ffd27a', 20); snd('magic', x.q.x, x.q.y, { vol: .6 }); }
        else if (e === 'sig') sigEvent(x.k, x.o, x.v); else if (e === 'on' || e === 'off') { const o = x.o, ox = (o.x0 + o.x1) / 2, on = e === 'on'; if (!started) continue; if (o.t === 'door') { snd('thud', ox, o.y0, { vol: .8, pitch: on ? .75 : .6 }); if (on) { view.puffAt(ox, o.y0, 7); view.glimpse(ox, o.y0 + 1, .9); } } else if (o.t === 'bridge') { snd(on ? 'crystal' : 'swoosh', ox, o.y0, { vol: .7 }); if (on) for (const q of o.cells) view.burst(q[0] + .5, q[1] + 1, o.who ? HUE[o.who] : '#ffe0a0', 5); } else if (o.t === 'mov') snd('whoosh', ox, o.y0, { vol: .4, pitch: .7 }); }
        else if (e === 'ping') { hud.press(); sfx('pop', { vol: .5, pitch: 1.4 }); view.emo(me, 'wink', 1); view.cheer(me, 'wave', .9); ctx.send('w:ping', { x: Math.round(c.x * 10) / 10, y: c.y }); } else if (e === 'reset') { calm = 0; if (started) { view.spawn(me); sfx('back', { vol: .7, pitch: .8 }); hud.say('Baştan alıyoruz', 'Son ateşten devam.', { pri: 3, t: 2 }); chased = false; } }
        else if (e === 'exit') { sfx('magic', { vol: .7 }); buzz('ok'); if (!w.net.get('x.' + you)) { hud.say('Geçittesin!', `${ad} gelince iki dünya birleşecek.`, { pri: 2, t: 4 }); } }
      }
    }
    function sigEvent(k, o, v) {
      if (!started || !o) return; const x = (o.x0 + o.x1) / 2, y = o.y0; if (o.t === 'plate') { snd('key', x, y, { vol: .6, pitch: v ? .8 : .6 }); if (v) view.glowAt(x, y + .2, '#ffe0a0', 4); } else if (o.t === 'recv' && v) { snd('crystal', x, y, { vol: .8, pitch: 1.2 }); view.burst(x, y + .5, '#ffe9b0', 16); } else if (o.t === 'sync' && v) { sfx('unlock'); buzz('ok'); for (const q of o.cells) view.burst(q[0] + .5, q[1] + 1, '#ffd27a', 24); hud.say('Aynı nefeste!', 'Mühür çözüldü.', { pri: 3, t: 2 }); at.an('muhur', { kim: Math.random() < .5 ? 'A' : 'B' }); } else if ((o.t === 'btn' || o.t === 'lever' || o.t === 'mir') && !v) snd('tick', x, y, { vol: .4, pitch: .7 });
    }
    // ───────── ortak olaylar (iki telefonda da) ─────────
    function wire() {
      ctx.on('w:ping', p => { pingAt = p; pingT = 2.2; sfx('pop', { vol: .6, pitch: 1.5 }); buzz('tap'); }); ctx.on('w:fly', () => at.an('firlat', { kim: you }));
      ctx.shared.on('*', (k, v, far) => {
        if (k === 'end' && v && !over) return ending(v); if (!started || over) return; const r = k.at(-1);
        if (k === 'w.A' || k === 'w.B') { if (!Array.isArray(v)) return; const t = now(), both = Math.abs(t - lastDie[opp(r)]) < 2.5; lastDie[r] = t; streak[r] = (streak[r] || 0) + 1; streak[opp(r)] = 0; if (far) { const d = DEATH[v[0]] || DEATH.fall; view.pop(you, v[0]); snd('swoosh', w.p.x, w.p.y, { vol: .5, pitch: .8 }); hud.say(`${ad} ${d[1][0]}`, d[1][1], { pri: 3, t: 2.2 }); } const key = both ? 'ikimiz' : streak[r] >= 3 ? 'seri' : 'oldum'; ctx.after(700, () => !over && at.an(key, { kim: r })); }
        else if ((k === 'k.A' || k === 'k.B') && v) { streak[r] = 0; calm = 0; if (far) { const q = L.cps.find(z => z.n === v); if (q) view.burst(q.x + .5, q.y + 1.1, '#ffd27a', 16); } if ((w.net.get('k.' + opp(r)) | 0) >= v) at.an('ates', { kim: r }); }
        else if (k.startsWith('g.') && v) { const g = L.gems[+k.slice(2)]; calm = 0; if (far && g) { view.burst(g.x + .5, g.y + .5, HUE[g.who], 22); audio.chime?.(w.gems() * 2); } if (g && Math.random() < .4) at.an('tas', { kim: g.who }); }
        else if (k === 'x.' + you && far && v) hud.say(`${ad} geçitte seni bekliyor`, 'Son birkaç adım!', { pri: 2, t: 4 }); else if ((k === 'x.A' || k === 'x.B') && v) at.an('kapi', { kim: r });
        else if (k === 'again.' + you && far && v === w.ep) { sfx('pop', { vol: .7 }); hud.say(`${ad} yeniden denemek istiyor`, 'Sağdaki düğmeyle onayla.', { pri: 3, t: 6 }); } else if (k === 'ep' && v) { streak = {}; }
      });
    }
    const act = () => { if (started && !over) acted = true; }; let acted = false;
    const retry = () => { if (!started || over) return; sfx('tap'); buzz('tap'); tip = false; calm = 0; const mine = w.net.get('again.' + me) === w.ep; w.net.set('again.' + me, mine ? -1 : w.ep); if (!mine && w.net.get('again.' + you) !== w.ep) hud.say('Yeniden deneme istendi', `${ad} de onaylayınca son ateşten başlarsınız.`, { pri: 3, t: 3.5 }); };
    // ───────── kare ─────────
    const near = o => Math.abs(o.x + .5 - w.c.x) < 2.6 && Math.abs(o.y - w.c.y) < 3;
    function play(dt, t) {
      w.peer(rem.sample(t, dt), t); let inp; if (auto) { inp = drive(w, auto, t, dt); hud.read(); } else { inp = hud.read(); if (acted) inp.act = true; } acted = false; const c = w.c, g0 = c.g, vy0 = c.vy, r0 = c.ride, y0 = c.y; w.tick(t, inp);
      if (g0 && !c.g && c.vy > 4) w.evs.push(['jump']); else if (!g0 && c.g) w.evs.push(['land', -vy0]); if (c.g && Math.abs(c.vx) > 1) { foot += Math.abs(c.vx) * dt; if (foot > 1.15) { foot = 0; sfx('thud', { vol: .06, pitch: 1.7 + Math.random() * .4 }); } } if (c.ride === 'P' && r0 !== 'P' && t - kafaT > 20) { kafaT = t; ctx.send('w:kafa', 1); at.an('kafa', { kim: me }); } events();
      for (const n of L.notes) { const q = n[me]; if (q && !seen.has(n) && near(n) && !introOn && hud.talking < 2) { seen.add(n); hud.say(q[0].replaceAll('{ad}', ad), (q[1] || '').replaceAll('{ad}', ad), { pri: 1, t: 6.5 }); } }
      const ch = w.chasing(t); if (ch !== chased) { chased = ch; if (ch) { at.duyur('KAÇIN!', { ton: 'kirmizi', sure: 1100 }); sfx('thud', { vol: .9, pitch: .5 }); buzz('big'); at.an('kovala', { kim: Math.random() < .5 ? 'A' : 'B' }); } else if (c.mode === 'ok' && w.p.on) at.an('kovalabitti', { kim: 'A', onem: true }); } if (ch && Math.random() < dt * 5) view.stage.shake(.14, .3);
      // uzun süre ilerleme yoksa yeniden denemeyi hatırlat
      calm += dt; const s = `${w.ep}|${w.cpOf('A')}|${w.cpOf('B')}|${w.gems()}|${w.press}|${(w.S('bs') || [0])[0]}`; if (s !== sig) { sig = s; if (calm < 40) calm = Math.max(0, calm - 14); else calm = 20; tip = false; } if (calm > 75 && !tip) { tip = true; hud.say('Takıldınız mı?', 'İkiniz onaylayınca son ateşten yeniden başlar.', { pri: 1, t: 7 }); }
      if (w.p.on && w.cpOf(me) > w.cpOf(you) && Math.abs(c.vx) < .3) { waitT += dt; if (waitT > 14) { waitT = -30; at.an('bekletti', { kim: you }); } } ctx.state('p', w.packet(t));
    }
    const ptr = { x: 0, y: 0, a: 0 }, tagP = { x: 0, y: 0 }, pg = { x: 0, y: 0 }; let tagOn = false;
    function pointer() { const s = view.stage, q = view.screen(view.act[you].p, .55), W = s.width, H = s.height, T0 = 150, B = H * .70; tagOn = false; if (!w.p.on) return null; if (q.x > 14 && q.x < W - 14 && q.y > T0 - 40 && q.y < H - 40) { const d = Math.hypot(w.p.x - w.c.x, w.p.y - w.c.y); if (d > 1.1) { const z = view.screen(view.act[you].p, 1.38); tagP.x = clamp(z.x, 40, W - 40); tagP.y = z.y; tagOn = true; } return null; } const cx = W / 2, cy = (T0 + B) / 2, dx = q.x - cx, dy = q.y - cy, k = Math.min((W / 2 - 26) / Math.max(1, Math.abs(dx)), (B - T0) / 2 / Math.max(1, Math.abs(dy))); ptr.x = cx + dx * k; ptr.y = cy + dy * k; ptr.a = Math.atan2(dx, -dy); return ptr; }
    const deaths = { A: 0, B: 0 }, got = { A: 0, B: 0 };
    function frame() {
      if (dead) return; const pw = performance.now(); if (!ctx.running && pw - lastW < 45) return; const rdt = clamp((pw - (lastW || pw)) / 1000, 0, .3); lastW = pw; const t = now(), run = ctx.running && started; if (introOn) { intro += rdt; view.split(smooth(clamp((intro - 1.1) / 1.3))); view.cam.intro = 1 - smooth(clamp((intro - .4) / 2)); if (intro > 2.6) { introOn = false; view.cam.intro = 0; view.unsplit(); } }
      if (run && !over) play(clamp(t - was, 0, .3) || rdt, t); else if (!over) w.peer(rem.sample(t, rdt), t); else { w.evs.length = 0; end(rdt); } was = t;
      for (const r of 'AB') { deaths[r] = w.net.get('d.' + r) | 0; let n = 0; L.gems.forEach((g, i) => { if (g.who === r && w.net.get('g.' + i)) n++; }); got[r] = n; } if (pingT > 0) { pingT -= rdt; const q = view.screen(pingAt, .6); pg.x = clamp(q.x, 34, view.stage.width - 34); pg.y = clamp(q.y, 150, view.stage.height * .72); }
      const a = run && !over ? w.action() : null, ag = w.net.get('again.' + me) === w.ep ? 'mine' : w.net.get('again.' + you) === w.ep ? 'yours' : tip ? 'tip' : 'no'; hud.tick(rdt, { deaths, gems: got, time: over ? over.t - (w.net.get('t0') ?? 0) : started ? Math.max(0, t - (w.net.get('t0') ?? t)) : 0, boss: L.boss && w.S('bs') ? [w.S('bs')[0], L.boss.hits.length] : null, act: a, down: hud.aim[1] < -.5, again: ag, ptr: over || introOn ? (tagOn = false, null) : pointer(), tag: tagOn ? tagP : null, ping: pingT > 0 ? pg : null, hide: !started || !!over || (introOn && intro < 1.4) });
      view.frame(rdt, w, t, a?.a === 'throw' ? auto ? [auto.out.x, auto.out.y] : hud.aim : null);
    }
    // ───────── bitiş ─────────
    function ending(v) { over = v; finT = 0; hud.release(); hud.hush(); const e = L.exit; view.finale({ x: (e.A[0] + e.B[0]) / 2 + .5, y: e.A[1], z: .4 }); sfx('win', { vol: .7 }); buzz('big'); }
    function end(dt) {
      if (!ctx.running) return; finT += dt; if (finT > 2.5 && !end.s) { end.s = 1; hud.story(no === MAPS.length ? THEEND : STORY[li], 1); } if (finDone || finT < 5.4) return; finDone = true; hud.storyOff(); const T = Math.max(1, over.t - (w.net.get('t0') ?? 0)), n = w.gems(), D = { A: w.net.get('d.A') | 0, B: w.net.get('d.B') | 0 }, sum = D.A + D.B, all = n === L.gems.length;
      if (no % 8 === 0 && ctx.isHost && !ctx.progress.get('ani2' + no)) { try { ctx.memory({ title: `${chapters[world].title} tamamlandı`, text: STORY[li].join(' '), image: view.stage.snapshot(720), key: 'worlds2-' + world }); ctx.progress.set('ani2' + no, 1); } catch { /* anı eklenemese de oyun biter */ } } if (!sum && ctx.isHost) ctx.progress.set('temiz' + no, 1);
      const N = r => ctx.players[r].name, more = D.A === D.B ? null : D.A > D.B ? 'A' : 'B', text = !sum ? 'Kimse düşmedi. Kusursuz bir ikili!' : more === null ? `Düşmede de eşitsiniz: ${D.A} – ${D.B}.` : `En çok ${N(more)} düştü. Barışma öpücüğü ${N(opp(more))} oyuncusundan.`;
      ctx.finish({ win: true, stars: 1 + (all ? 1 : 0) + (T <= par ? 1 : 0), score: Math.round(600 + n * 90 + Math.max(0, par - T) * 7 - Math.min(300, sum * 15)), sync: clamp(Math.round(100 - sum * 3 - Math.max(0, T - par) / par * 15), 40, 100), title: 'İki dünya birleşti', text, stats: [{ label: `Süre (hedef ${saat(par)})`, value: saat(T) }, { label: 'Renkli taşlar', value: `${n}/${L.gems.length}` }, { label: `${N('A')} düştü`, value: String(D.A) }, { label: `${N('B')} düştü`, value: String(D.B) }] });
    }
    const self = {
      async preload() { ({ w, rem } = rig(ctx, L)); view = await createView(ctx, L, world); if (dead) { view.dispose(); return; } hud = createHud(ctx, { no, title, gems: { A: gemsOf('A'), B: gemsOf('B') }, par, onAct: act, onRetry: retry }); at = createAtisma(ctx, { sozler: SOZLER, alt: innerHeight < 700 ? 212 : 234 }); ctx.phrases?.(PHRASES); ctx.on('w:kafa', () => at.an('kafa', { kim: you })); view.S.fx = (k, x, y, n, done) => { if (!started) return; if (k === 'slam') { const v = vol(x, y); if (v > .15) { view.puffAt(x, y, 8, 1.3); snd('thud', x, y, { vol: .9, pitch: .55 }); if (v > .6) view.stage.shake(.25, .25); } } else if (k === 'boss') { view.burst(x, y, '#ff8a9c', 60, { speed: [2, 7], jitter: 1.4 }); view.stage.shake(.8, .6); sfx('thud', { vol: 1, pitch: .4 }); sfx('crystal', { vol: .8 }); buzz('big'); at.duyur(done ? 'BEKÇİ DÜŞTÜ!' : `${n}. VURUŞ!`, { ton: 'altin' }); at.an('bekci', { kim: 'A', onem: done }); } }; wire(); view.split(0); await view.warm(); ctx.loop(frame, { always: true }); },
      start({ resumed } = {}) { audio.music?.(MUSIC[world], { vol: .5, fade: 2 }); was = now(); if (w.net.get('t0') == null && ctx.role === 'A') w.net.set('t0', Math.round(was * 10) / 10); w.evs.length = 0; started = true; const e = ctx.shared.get('end'); if (e) return ending(e); view.cam.first = true; if (resumed) { view.cam.intro = 0; view.unsplit(); hud.say('Kaldığın yerdesin', `${ad} seni bekliyordu.`, { pri: 2, t: 3 }); return; } introOn = true; intro = 0; hud.story(STORY[li]); ctx.after(3300, () => hud.storyOff()); },
      pause(why) { hud?.release(); if (why === 'end') hud?.storyOff(); }, resume() { was = now(); }, destroy() { dead = true; view?.dispose(); },
      test: { autoplay(on = true) { auto = on ? new Pilot(w, plan[me], { budget: 260, lax: 14 }) : null; if (auto) auto.rewind(); }, get state() { return { t: now(), no, over, ep: w.ep, x: w.c.x, y: w.c.y, mode: w.c.mode, hold: w.c.hold, peer: { x: w.p.x, y: w.p.y, on: w.p.on }, cp: [w.cpOf('A'), w.cpOf('B')], gems: w.gems(), of: L.gems.length, deaths: [w.net.get('d.A') | 0, w.net.get('d.B') | 0], step: auto && [auto.pc, auto.cur], draws: view.stage.renderer.info.render }; }, retry, get view() { return view; }, get world() { return w; }, get hud() { return hud; } },
    }; return self;
  },
  createBot(ctx, view) {
    const { L, plan } = setup(ctx.level), me = ctx.role, you = opp(me), { w, rem } = rig(ctx, L), pilot = new Pilot(w, plan[me], { react: .34, budget: 220, lax: 14 }); let on = false, was = ctx.time(), said = -20, pinged = 0, ag = 0; const say = (k, p = .5) => { const t = ctx.time(); if (t - said < 12 || Math.random() > p) return; said = t; ctx.say(any(BOTSAY[k])); };
    const none = { x: 0, y: 0, jump: false, jp: false, act: false }; ctx.loop(() => { const t = ctx.time(), dt = clamp(t - was, 0, .3); was = t; if (!on || ctx.shared.get('end')) return; w.peer(rem.sample(t, dt), t); w.tick(t, dt > 0 ? drive(w, pilot, t, dt) : none); ctx.state('p', w.packet(t)); for (const [e] of w.evs.splice(0)) if (e === 'die') say('die', .5); else if (e === 'cp') say('cp', .35); else if (e === 'exit') say('exit', .9); else if (e === 'use' && pilot.cur?.k === 'till') say('sync', .3); else if (e === 'toss') ctx.send('w:fly', 1);
      // partneri bir yere gelmesini beklerken işaret ver
      const q = pilot.want?.(); if (q && pilot.stuck > 4 && t - pinged > 4.5) { pinged = t; ctx.send('w:ping', q); } if (ctx.shared.get('again.' + you) === w.ep && ctx.shared.get('again.' + me) !== w.ep) { if (!ag) ag = t + .8; else if (t > ag) { ag = 0; ctx.shared.set('again.' + me, w.ep); say('again', 1); } } else ag = 0; });
    if (view?.test) view.test.bot = { w, pilot }; return { start() { was = ctx.time(); on = true; if (w.cpOf(me)) { w.respawn(); pilot.rewind(); } else ctx.after(4200, () => say('start', .8)); }, pause() { on = false; }, resume() { was = ctx.time(); on = true; }, destroy() { on = false; } };
  },
};
