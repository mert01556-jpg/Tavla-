// Gece Sürüşü: Neon Bağı — sahne kurulumu, dokunuş, olay → görüntü/ses/titreşim, bot ve test kancaları.
import { h } from '../../core/util.js';
import { createStage } from '../../shared/gfx3d.js';
import { Core } from './core.js';
import { autopilot } from './auto.js';
import { skinOf } from './skins.js';
import { World } from './world.js';
import { createActors } from './actors.js';
import { createHud } from './hud.js';
import { createEngine } from './sound.js';

const css = () => { let l = document.getElementById('race-css'); if (!l) document.head.append(l = h('link', { id: 'race-css', rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href })); return l.sheet ? Promise.resolve() : new Promise(r => { l.addEventListener('load', r, { once: true }); l.addEventListener('error', r, { once: true }); setTimeout(r, 3000); }); };
const upOf = p => Object.fromEntries(['motor', 'bag', 'nitro'].map(k => [k, Math.max(0, Math.min(5, p.get('up/' + k, 0) | 0))]));
const reduced = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch { return false; } };
/** ilk karşılaşmada bir kez: desen türü → ipucu */
const HINT = { t: 'Araçların dibinden geçmek puan getirir', g: 'Kendi rengindeki kapıdan geç', p: 'Su birikintisinde direksiyon kayar', o: 'Yağ lekesi aracı savurur', pad: 'Kendi rengindeki şerit hızlandırır', r: 'Rampaya birlikte çıkın: Çift Uçuş', w: 'Bağ %55 üstündeyse duvar açılır', m: 'Kırmızı halkadan uzak dur', cp: 'Süre kapısı: ikiniz de geçince süre eklenir' };
const SEC = { wind: ['Yan rüzgâr', 'Direksiyonu esintiye karşı tut'], fog: ['Sis', 'Partnerinin ışıklarını izle'], drone: ['Devriye', 'Işık dairesinin dışında kal'] };

function create(ctx) {
  const cssP = css(), { root, audio, haptic } = ctx; root.classList.add('rc'); const core = new Core(ctx, upOf(ctx.progress)), me = core.role, ot = core.other; let stage, world, act, hud, eng = createEngine(audio, core.def.rain), live = false, shown = new Set(), lastSec = null, flashT = 4, dead = false, chain = 0, chainT = 0, secN = 0, coach = 0;
  // --- dokunuş: göreli sürükleme, her yerde
  let ptr = null, lx = 0; const down = e => { if (ptr !== null || e.target.closest?.('button')) return; ptr = e.pointerId; lx = e.clientX; try { root.setPointerCapture(ptr); } catch {} }, move = e => { if (e.pointerId !== ptr) return; const w = root.clientWidth || 390; if (live && !core.me.fin) { core.steer((e.clientX - lx) / (w * .60) * 12.4); if (coach > 0 && (coach -= Math.abs(e.clientX - lx)) <= 0) { hud.coach(false); audio.sfx('ok', { vol: .5 }); hud.card(); } } lx = e.clientX; }, up = e => { if (e.pointerId !== ptr) return; ptr = null; if (live) core.release(); };
  ctx.listen(root, 'pointerdown', down); ctx.listen(root, 'pointermove', move); ctx.listen(root, 'pointerup', up); ctx.listen(root, 'pointercancel', up);
  const keys = {}; ctx.listen(window, 'keydown', e => { keys[e.key] = 1; if (e.key === ' ' && live) act_.nitro(); }); ctx.listen(window, 'keyup', e => { keys[e.key] = 0; });
  const act_ = {
    nitro() { if (!live) return; if (hud.mirrorOn) { core.sendCall(0); audio.sfx('pop'); haptic(10); return; } if (core.tap[me]) return; if (core.nitro(ctx.time())) { audio.sfx('go', { vol: .5, pitch: 1.3 }); haptic(20); } else { audio.sfx('tap', { vol: .4 }); if (!core.nitroOn && !shown.has('nt')) { shown.add('nt'); hud.tip('Nitro kalplerle, kapılarla ve rüzgâr iziyle dolar'); } } },
    left(on) { if (hud.mirrorOn) { if (on) { core.sendCall(-1); audio.sfx('pop', { pan: -.5 }); haptic(10); } return; } core.input.brake = on; if (on) haptic(8); }, right() { if (hud.mirrorOn) { core.sendCall(1); audio.sfx('pop', { pan: .5 }); haptic(10); return; } ctx.send('fx', ['horn']); audio.tone({ freq: 392, type: 'warm', dur: .16, vol: .16 }); audio.tone({ freq: 494, type: 'warm', dur: .22, vol: .16, when: (audio.ctx?.currentTime || 0) + .12 }); haptic(10); } };

  // --- olaylar
  const first = k => { const t = `t.${k}`; if (shown.has(k) || ctx.progress.get(t)) return false; shown.add(k); ctx.progress.set(t, 1); return true; };
  function wire() {
    const P = (s, x, y) => act.at(s, x, y), col = act.colors, m = core.me;
    core.on('heart', o => { act.heartPop(o.s + 1.5, o.x, .9 + (o.y || 0), col[o.c]); if (core.t - chainT > 1.1) chain = 0; chainT = core.t; audio.chime(chain++, { vol: .55, pan: Math.max(-.5, Math.min(.5, o.x * .08)) }); haptic(7); });
    core.on('near', () => { hud.pop('Kıl payı!', 'gold'); audio.sfx('swoosh', { vol: .7, pitch: 1.2 }); haptic(14); });
    core.on('hit', (why, s, x, o) => { stage.shake(.55, .45); audio.sfx('thud', { vol: 1 }); audio.sfx('crystal', { vol: .35, pitch: .7 }); haptic.bad(); act.burst(s, x, .8, { count: 34, colors: why === 'mine' ? ['#ff5a6a', '#ffb0c0'] : ['#ffb04a', '#ffe0a0', '#ff6a3a'], speed: [3, 11], size: [.14, .42], life: [.4, 1], gravity: 8 }); hud.pop({ bar: 'Çarptın!', traf: 'Çarptın!', mine: 'Görünmez engel!', meteor: 'Göktaşı!', drone: 'Yakalandın!', median: 'Refüj!' }[why] || 'Çarptın!', 'bad', 'Bağ zayıfladı'); void o; });
    core.on('side-hit', () => { stage.shake(.25, .25); audio.sfx('thud', { vol: .6, pitch: 1.2 }); haptic(25); hud.pop('Sürttün!', 'bad'); });
    core.on('scrape', x => { act.burst(m.s - 1, x ? Math.sign(x) * 7.9 : 0.4 * Math.sign(m.x), .7, { count: 5, colors: ['#ffd27a', '#fff2d0'], speed: [2, 7], size: [.08, .2], life: [.2, .5], gravity: 6 }); core.emitOnce('scr2', .35); }); core.on('scr2', () => { audio.sfx('page', { vol: .5, pitch: .6 }); haptic(10); });
    core.on('bump', () => { const p = core.pt; act.burst((m.s + p.s) / 2, (m.x + p.x) / 2, .7, { count: 8, colors: ['#6fdcf5', '#ff8fc4', '#fff'], speed: [1, 4], size: [.1, .24], life: [.2, .5] }); audio.sfx('thud', { vol: .35, pitch: 1.5 }); haptic(16); });
    core.on('gate', (ok, o) => { const x = me === 'A' ? o.xa : o.xb; if (ok) { act.burst(o.s + 2, x, 1.8, { count: 26, color: col[me], speed: [3, 9], size: [.14, .36], life: [.4, .9] }); audio.sfx('magic', { vol: .5, pitch: 1.1 }); haptic(18); } else { hud.pop('Kapını kaçırdın', 'bad'); audio.sfx('bad', { vol: .4 }); } });
    core.on('pair', () => { hud.pop('İkiz Kapı!', 'gold', '+200'); audio.sfx('star', { vol: .8 }); act.bond.pulse(); haptic.ok(); }); core.on('double', () => { hud.pop('Çift Uçuş!', 'gold', '+180'); audio.sfx('star', { vol: .8, pitch: 1.12 }); act.bond.pulse(); haptic.ok(); });
    core.on('puddle', () => { act.burst(m.s, m.x, .2, { count: 20, colors: ['#9fd4ff', '#d8f0ff'], speed: [2, 7], dir: [0, 1, 0], spread: .9, size: [.12, .34], life: [.3, .7], gravity: 10 }); audio.sfx('whoosh', { vol: .5, pitch: 1.5 }); haptic(18); }); core.on('oil', () => { audio.sfx('swoosh', { vol: .8, pitch: .7 }); haptic([20, 30, 20]); hud.pop('Yağ!', 'bad'); });
    core.on('pad', () => { audio.sfx('whoosh', { vol: .8, pitch: 1.15 }); haptic(20); }); core.on('jump', () => { audio.sfx('whoosh', { vol: .7, pitch: .9 }); haptic(24); }); core.on('land', () => { stage.shake(.3, .25); audio.sfx('thud', { vol: .7, pitch: .9 }); haptic(30); act.burst(m.s - 1, m.x, .1, { count: 16, colors: ['#ffd27a', '#ffb04a'], speed: [2, 7], size: [.1, .26], life: [.2, .6], gravity: 8 }); });
    core.on('wall', (ok, o) => { act.burst(o.s + 1, m.x, 1.6, { count: 46, colors: ok ? ['#ffd27a', '#fff0c8', col.A, col.B] : ['#ff5a6a', '#ff9aa6'], speed: [4, 14], size: [.16, .5], life: [.5, 1.1] }); if (ok) { audio.sfx('crystal', { vol: .8 }); hud.pop('Bağınız geçirdi', 'gold'); haptic.ok(); } else { audio.sfx('bad'); hud.pop('Duvar kapalıydı', 'bad', 'Bağ %55 olmalı'); haptic.bad(); stage.shake(.4, .3); } });
    core.on('wrong', () => { hud.pop('Yanlış taraf', 'bad', 'Kendi rengini izle'); audio.sfx('bad', { vol: .6 }); haptic.bad(); }); core.on('side', () => { audio.sfx('ok', { vol: .5 }); });
    core.on('broken', () => { hud.banner('BAĞ KOPTU', 'Yan yana sürüp onarın', 2200, 'bad'); audio.sfx('lose', { vol: .5 }); haptic.big(); stage.shake(.35, .4); }); core.on('repaired', () => { hud.banner('Bağ onarıldı', '', 1500, 'gold'); audio.sfx('unlock'); act.bond.pulse(); haptic.ok(); });
    core.on('tap', who => { if (who !== me && core.ready) { audio.sfx('pop', { vol: .9, pitch: 1.3 }); haptic([12, 30, 12]); } }); core.on('miss', d => { hud.pop('Kaçtı!', 'bad', `${d.toFixed(1).replace('.', ',')} sn fark, 0,6 sn içinde dokunun`); audio.sfx('bad', { vol: .4 }); });
    core.on('nitro', (pf, d) => { hud.banner(pf ? 'KUSURSUZ NİTRO' : 'ORTAK NİTRO', pf ? 'Kalpleriniz aynı anda attı' : d === null ? '' : `${Math.round(d * 100) / 100} sn farkla`.replace('.', ','), 1500, 'gold'); audio.sfx('go'); audio.sfx('whoosh', { vol: 1, pitch: .8 }); act.bond.pulse(); haptic.big(); stage.shake(.35, .5); });
    core.on('cp', n => { hud.banner('SÜRE EKLENDİ', `${n}. kapı`, 1600, 'gold'); audio.sfx('win', { vol: .5 }); haptic.ok(); }); core.on('cpme', () => audio.sfx('collect'));
    core.on('fin', () => { audio.sfx('star'); haptic.ok(); if (!core.pt.fin) hud.banner('Bitişe vardın', `${ctx.ek('i')} bekliyoruz`, 2600, 'gold'); });
    core.on('call', d => { hud.call(d); audio.sfx('key', { vol: 1, pitch: d ? 1.1 : .9, pan: d * .8 }); haptic(d < 0 ? 40 : d > 0 ? [18, 40, 18] : 20); });
    core.on('pfx', (k, id) => { if (k === 'horn') { hud.tip(`${ctx.partner.name} seni yanına çağırıyor`, 2200); audio.tone({ freq: 392, type: 'warm', dur: .16, vol: .2, pan: .4 }); audio.tone({ freq: 494, type: 'warm', dur: .24, vol: .2, pan: .4, when: (audio.ctx?.currentTime || 0) + .12 }); haptic([15, 40, 15]); } else { const o = core.items[id]; if (o) { o.gone = 1; const p = core.pt; if (k === 'b' && Math.abs(o.s - m.s) < 80) act.burst(o.s, o.x, .8, { count: 22, colors: ['#ffb04a', '#ff6a3a'], speed: [3, 9], size: [.12, .36], life: [.4, .9], gravity: 8 }); void p; } } });
    act.on.boom = (o, d) => { if (Math.abs(d) < 120) { stage.shake(.5 * (1 - Math.abs(d) / 140), .5); audio.sfx('thud', { vol: .8, pitch: .6 }); haptic(35); } };
    core.on('end', r => { live = false; eng.stop(); if (r.win) { P(0, 0, 0); act.sparks.success(act.P3[me], 3); act.sparks.success(act.P3[ot], 3); } if (core.def.endless && (ctx.solo || ctx.isHost) && r.extra.dist > (ctx.progress.get('rec', 0) || 0)) ctx.progress.set('rec', r.extra.dist); memory(r); setTimeout(() => ctx.finish({ ...r }), r.win ? 700 : 350); });
  }
  function memory(r) { const n = core.def.n, sp = r.win && !core.def.endless && n % 9 === 0 ? { title: `${['Sahil Yolu', 'Neon Merkez', 'Boğaz Köprüsü', 'Dağ Tüneli', 'Fırtına'][n / 9 - 1]} aşıldı`, text: `${ctx.players.A.name} ve ${ctx.players.B.name}, ortalama bağ %${r.sync}`, key: 'bolge' + n / 9 } : core.def.endless && r.extra.dist >= 10000 ? { title: 'Gece bitmedi, siz de', text: `Sonsuz Gece’de ${(r.extra.dist / 1000).toFixed(1).replace('.', ',')} kilometre`, key: 'sonsuz10' } : null; if (!sp || !(ctx.solo || ctx.isHost)) return; try { ctx.memory({ ...sp, image: stage.snapshot(720) }); } catch (e) { console.warn(e); } }
  const guide = () => { // bağlamsal ipuçları ve bölge duyuruları
    const m = core.me; if (core.pt.s < m.s - 14 && core.t > 6 && !m.fin && !core.pt.fin && !core.sec('mirror') && !shown.has('fren') && first('fren')) { hud.tip(`${ctx.partner.name} geride kaldı, frene basıp bekle`, 3600); return; } const q = core.L.secs.find(x => m.s > x.a - (x.t === 'split' ? 150 : x.t === 'mirror' ? 70 : 20) && m.s < x.b); if (q && q !== lastSec) { lastSec = q; const mine = q.side * (me === 'A' ? 1 : -1); if (q.t === 'split') { hud.banner(mine < 0 ? 'SEN SOLA' : 'SEN SAĞA', 'Yol ayrılıyor, kendi rengini izle', 2600, me === 'A' ? 'cy' : 'pk'); audio.sfx('key', { vol: .7, pan: mine * .7 }); } else if (q.t === 'mirror') hud.banner('KÖR BÖLGE', `${ctx.ek('in')} engellerini sen, seninkileri o görüyor`, 3200, 'vio'); else if (SEC[q.t]) hud.banner(SEC[q.t][0], first('s' + q.t) || secN++ < 2 ? SEC[q.t][1] : '', 2200); } if (!q) lastSec = null;
    if (hud.e.card.classList.contains('on')) return;
    for (let i = core.next; i < core.items.length && core.items[i].s < m.s + 130; i++) { const o = core.items[i]; if (HINT[o.t] && !shown.has(o.t) && first(o.t)) { hud.tip(HINT[o.t]); break; } shown.add(o.t); }
  };
  const view = {
    async preload() {
      await cssP; stage = createStage(ctx, { hfov: 47, bloom: .62, threshold: .92, shadows: false, near: .25, far: 1600, vignette: .28, saturation: 1.1 }); await Promise.all(['800 60px "Baloo 2"', '700 46px Barlow', '600 32px Barlow'].map(f => document.fonts?.load(f, 'aİŞığ1').catch(() => {}))); world = new World(stage, core); const get = (k, d) => ctx.progress.get(k, d); act = await createActors(stage, core, world, { A: skinOf(get, 'A'), B: skinOf(get, 'B') }, ctx); if (dead) return; hud = createHud(ctx, core, act_); wire();
      const frame = (dt, t) => { const m = core.me; if (world.update(m.s, dt)) act.reset(); act.update(dt, live || core.started ? core.t : 0); if (hud) hud.update(dt, core.t, stage, act.P3[ot]); if (core.def.region === 4) { flashT -= dt; if (flashT < 0) { flashT = 5 + Math.random() * 9; world.U.flash.value = reduced() ? .15 : 1; if (live) setTimeout(() => live && audio.sfx('thud', { vol: .5, pitch: .4 }), 500 + Math.random() * 900); } world.U.flash.value *= Math.exp(-6 * dt); } stage.render(dt); void t; };
      world.update(core.me.s, .016); act.update(.016, 0); await stage.warm();
      let gT = 0; ctx.loop((dt, t) => { dt = Math.max(0, dt); if (live) { if (keys.ArrowLeft || keys.a) core.steer(-dt * 13); if (keys.ArrowRight || keys.d) core.steer(dt * 13); core.update(t); const m = core.me; eng.update({ v: m.v, nitro: core.nitroOn, slip: m.slip > .5, slide: m.slide > 0 || m.spin > 0, tunnel: world.tn > .5, brake: m.brake }); if ((gT += dt) > .12) { gT = 0; guide(); } } frame(dt, t); }, { always: true });
    },
    start({ resumed } = {}) { core.start(resumed); act.reset(); if (core.ended) return; live = true; eng.start(); audio.music(core.def.region === 4 ? 'adventure' : 'night', { vol: .62 }); if (!resumed) { if (core.def.n === 1 && !ctx.progress.stars(1)) { coach = 150; hud.coach(true); ctx.after(9000, () => { if (coach > 0) { coach = 0; hud.coach(false); } }); } else hud.card(); if (core.def.n === 1) { ctx.after(12500, () => live && hud.tip('Yan yana kalın: bağ güçlendikçe puan katlanır', 4200)); } if (core.def.n === 3) ctx.after(7000, () => live && hud.tip('Halka dolunca ikiniz aynı anda dokunun', 4200)); } },
    pause(why) { live = false; core.input.brake = false; ptr = null; eng.stop(); if (why !== 'end') core.save(); }, resume() { if (core.ended) return; core.resume(); live = true; eng.start(); },
    destroy() { dead = true; live = false; eng.destroy(); stage?.dispose(); },
    core, test: { autoplay(on, o) { core.auto = on ? autopilot(core, { lead: me === 'A' || ctx.solo, ...o }) : null; }, get core() { return core; }, get stage() { return stage; }, get world() { return world; }, get act() { return act; } },
  };
  return view;
}

/** Tek kişilik modda partner: aynı mantık çekirdeği + otomatik sürücü; nitroyu insana bırakır, o basınca eşlik eder */
function createBot(ctx) {
  const core = new Core(ctx, upOf(ctx.progress)); let live = false; core.auto = autopilot(core, { skill: .82, lead: false });
  ctx.loop((dt, t) => { if (live) core.update(t); }); return { start() { core.start(false); live = true; }, pause() { live = false; }, resume() { core.resume(); live = true; }, destroy() { live = false; }, core };
}
export default { create, createBot };
