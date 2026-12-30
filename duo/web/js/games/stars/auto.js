// Otomatik oyuncu: bot partner, test (autoplay) ve zorluk ölçümü. Modelin herkese açık işlevleriyle, yalnız kendi rolünün yetkileriyle oynar.
// Nişanı fizik tahminiyle arar (kareye yayılan üreteç), partnerinin uçuşunu yakalar, kendi kapı/dev/gezegeniyle yardım eder.
import { Model } from './model.js';
import { VMIN, VMAX, HOLD_MAX, PERF } from './world.js';
const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) * 1.414; }, TAU = Math.PI * 2;
/** Beceri: aim açı hatası (rad), pow güç hatası, tap zamanlama hatası (sn), think düşünme (sn), learn: eğik atışlarda ilk denemelerin ek hatası */
export const SKILL = { usta: { aim: .012, pow: .01, tap: .025, think: .35, learn: 0, react: .5 }, iyi: { aim: .03, pow: .03, tap: .06, think: 1.1, learn: .12, react: .9 }, orta: { aim: .05, pow: .045, tap: .095, think: 2, learn: .24, react: 1.3 }, acemi: { aim: .085, pow: .07, tap: .14, think: 2.8, learn: .38, react: 1.9 }, bot: { aim: .022, pow: .02, tap: .055, think: 1.5, learn: .03, react: 1.2 } };

export class Auto {
  constructor(m, { skill = 'iyi', bot = false, budget = 0 } = {}) { this.m = m; this.k = { ...(SKILL[skill] || skill) }; this.bot = bot; this.budget = budget; this.reset(); this.el = !bot; /* botun partneri uyanık mı: göğe dokundu mu */ this.offs = [...(bot ? [m.ctx.on('el', () => { this.el = true; }), m.on('launch', f => { this.el = f.by !== m.role; })] : []), m.on('attempt', () => { this.el = true; this.reset(); }), m.on('fix', () => { this.pred = null; })]; }
  reset() { this.wait = this.k.think * .7; this.plan = null; this.gen = null; this.job = null; this.pred = null; this.tries = new Map(); this.pingT = -9; this.askT = 0; this.metT = new Map(); this.bad = new Map(); this.helpT = 0; this.holdQ = []; }
  stop() { this.job = null; this.m.aim = null; for (const i of [...this.m.held]) this.m.hold(i, false); }
  destroy() { this.offs.forEach(f => f()); }

  // ---------- arama ----------
  /** Bağ için atış ara. fixed: denetimlere dokunma. Üreteç: her adımda birkaç deneme; dönüş {s,j,a,v,t0,score,ctl} */
  *_search(s, j, { t = this.m.t, helper = false, core = false } = {}) {
    const m = this.m, w = m.world, rc = core ? .13 : Math.min(.13, w.rc[j]), hold = w.wells.filter(q => q.k === 'd'), slew = w.ctl.filter(c => c.kind === 'slew' && c.o === m.role), timed = w.belts.length || w.pul.size || w.dr.size || w.dial?.w || core, lead = this.k.think * .4 + .55, T0 = timed ? [0, .5, 1, 1.5, 2, 2.6] : [0]; let best = null;
    const sets = [{}]; for (const h of hold) for (const a of h.c.o === m.stars[s].o ? [.1, .45, .85] : [.38, .62, .95]) sets.push({ h, a }); if (helper) for (const c of slew) { const vs = c === w.dial?.c ? [-90, -60, -35, -15, 15, 35, 60, 90].map(d => c.at(t) + d) : [0, .2, .4, .6, .8, 1]; for (const u of vs) sets.push({ c, u }); }
    const kaba = w.wells.some(q => q.k !== 'p' && q.k !== 'r') ? 1 / 55 : 1 / 38, test = (a, v, t0, q, ince) => { if (q.c) q.c.force = q.u; if (q.h) q.h.c.force = x => x > t0 + q.a && x < t0 + q.a + HOLD_MAX ? 1 : 0; for (const g of w.gates) g.c.force = 1; const z = w.probe(s, Math.cos(a) * v, Math.sin(a) * v, t0, { dt: ince ? 1 / 60 : kaba, until: ince ? 5 : 3.8, stop: core ? -1 : j }); if (q.c) q.c.force = null; if (q.h) q.h.c.force = null; for (const g of w.gates) g.c.force = null; return core ? (z.j === -2 ? 0 : 1) : Math.sqrt(z.near[j][0]); };
    let n = 0; for (const q of sets) { if (best && best.score < .1) break; for (const dt of T0) { const t0 = t + lead + dt, P = w.pos(t0), B = core ? w.bossPos(t0 + .8) : P[j], a0 = Math.atan2(B.y - P[s].y, B.x - P[s].x); let loc = null;
      for (const v of [.95, .72, 1.12, .55]) for (let i = 0; i < 31; i++) { const off = (i + 1 >> 1) * (i % 2 ? 1 : -1) * .045 * (i > 16 ? 1.4 : 1), a = a0 + off, d = test(a, v, t0, q); if (++n % 6 === 0) yield; if (d < rc) { const sc = d + Math.abs(off) * .06 + dt * .02 + (q.h ? .06 : 0) + (q.c ? .05 : 0); if (!loc || sc < loc.score) loc = { s, j, a, v, t0, d, off, score: sc, q }; if (d < .04) break; } }
      if (loc) { loc.d = test(loc.a, loc.v, loc.t0, q, 1); if (loc.d > rc * 1.3) continue; loc.score = loc.d + Math.abs(loc.off) * .06 + dt * .02 + (q.h ? .06 : 0) + (q.c ? .05 : 0); for (const st of [.022, .011, .005]) for (const g of [-1, 1]) { const d = test(loc.a + g * st, loc.v, loc.t0, q, 1); if (++n % 6 === 0) yield; if (d < loc.d) { loc.a += g * st; loc.score -= loc.d - d; loc.d = d; } }
        if (loc.d > rc * .85) continue; let rob = 0; for (const g of [-.05, .05]) { if (test(loc.a + g, loc.v, loc.t0, q) < rc) rob++; yield; } loc.score += (2 - rob) * .035; if (!best || loc.score < best.score) best = loc; } if (best && best.score < .06) break; } }
    return best;
  }
  /** Sıradaki bağlar: rolün atabileceği ve bildiği */
  _edges(r) { const m = this.m, out = []; for (const e of m.left) for (const [s, j] of [[e.a, e.b], [e.b, e.a]]) if (m.canLaunch(s, r)) out.push({ e, s, j }); const o = m.map.ord; if (o && (m.c.v || m.c.o)) { const next = o.find(i => !m.done.has(i)); const f = out.filter(q => q.e.i === next); if (f.length) return f; if (m.c.v && o.includes(next)) return []; } return out.sort((a, b) => (this.bad.get(a.e.i) || 0) - (this.bad.get(b.e.i) || 0) || a.e.len - b.e.len); }
  _knows(q) { const m = this.m; return m.sees(q.e) || m.tip() === q.j; }
  *_think() {
    const m = this.m; if (m.bx?.open) { const s = m.autoSel(); if (s < 0) return null; for (const i of m.mine()) { const p = yield* this._search(i, -1, { core: true }); if (p) return { ...p, core: true }; } return null; }
    for (const q of this._edges(m.role)) { if (!this._knows(q)) continue; const p = yield* this._search(q.s, q.j, { helper: true }); if (p) return { ...p, e: q.e }; this.bad.set(q.e.i, (this.bad.get(q.e.i) || 0) + 1); } return null;
  }
  /** Sıra partnerdeyken: kendi gezegenimi/ayımı/kadranı onun işine yarayacak yere al */
  *_help() { const m = this.m, w = m.world; if (!w.ctl.some(c => c.kind === 'slew' && c.o === m.role)) return null; for (const q of this._edges(m.peer).slice(0, 3)) { const p = yield* this._search(q.s, q.j, { helper: true }); if (p) return { ...p, e: q.e, help: true }; } return null; }

  // ---------- akış ----------
  tick(dt) {
    const m = this.m; if (m.over || m.t < 0) { if (this.job) this.stop(); return; } this._catch(); this._holds(); this._meteors(dt); if (this.job) return this._aimRun(dt); if ((this.wait -= dt) > 0) return;
    if (this.gen) { const t0 = performance.now(); let r, n = 0; do r = this.gen.next(); while (!r.done && (this.budget ? performance.now() - t0 < this.budget : ++n < 400)); if (!r.done) return; const p = r.value, help = this.genHelp; this.gen = null; if (help) { this.helpT = m.t; if (p?.q?.c) this._setCtl(p.q); this.wait = .3; return; } return this._ready(p); }
    const mine = this._edges(m.role).some(q => this._knows(q)) || m.bx?.open; this._ping();
    // Bot, elini hiç sürmemiş partnerin ışığını harcamaz: kart okunurken ve dokunulmadan kaçan atıştan sonra göğe bir dokunuş bekler
    if (mine && !this.el && !m.bx?.open && !m.busy() && !m.busy(m.peer)) { if (m.t - (this.bekT ?? -9) > 1.2 || m.t < this.bekT) { this.bekT = m.t; m.ctx.send('bekle', 1); } this.wait = .15; return; }
    if (mine && !m.busy() && !m.busy(m.peer) && !m.cooling() && m.canAfford) { this.gen = this._think(); this.genHelp = false; } else if (!m.busy() && !m.busy(m.peer) && m.t > this.helpT + (this.budget ? 1.6 : 3.4) && !m.bx?.open) { this.gen = this._help(); this.genHelp = true; } else this.wait = .12;
    // Botla oynarken insan tarif etmezse sonsuza dek bekleme
    if (!mine && this.bot && !m.busy(m.peer) && this._edges(m.role).length && !this._edges(m.peer).length) { this.askT += .12 + dt; if (this.askT > 9) { this.askT = 0; m._ping(this._edges(m.role)[0].j, false); } }
  }
  _setCtl(q) { if (q.c.o !== this.m.role) return; const c = q.c; if (Math.abs(c.at(this.m.t) - q.u) < .02) return; this.m.setCtl(c.i, q.u, true); this.ctlT = this.m.t; }
  _ready(p) {
    const m = this.m; if (!p) { this.wait = .5; this.nul = (this.nul || 0) + 1; if (m.canAfford && this.nul > 5 && !m.bx) this._wild(); return; } this.nul = 0; if (p.q.c && Math.abs(p.q.c.at(m.t) - p.q.u) > .015) { this._setCtl(p.q); this.wait = .25; return; }
    const key = p.core ? 'x' : p.e.i, k = this.tries.get(key) || 0, hard = Math.min(1, Math.abs(p.off) * 4 + (p.q.h ? .6 : 0) + (m.world.belts.length ? .15 : 0)), sd = this.k.aim + this.k.learn * hard * .6 ** k; this.tries.set(key, k + 1); const a = p.a + gauss() * sd, v = Math.min(VMAX, Math.max(VMIN, p.v * (1 + gauss() * (this.k.pow + this.k.learn * hard * .4 * .6 ** k)))), L = .06 + (v - VMIN) / (VMAX - VMIN) * .46; m.select(p.s); this.job = { p, dx: -Math.cos(a) * L, dy: -Math.sin(a) * L, t0: Math.max(m.t + .25, p.t0), t1: m.t };
  }
  /** Çözüm bulunamazsa düz atış (insan da dener) */
  _wild() { const m = this.m, q = this._edges(m.role).find(q => this._knows(q)); if (!q) return; this.nul = 0; const P = m.world.pos(m.t), a = Math.atan2(P[q.j].y - P[q.s].y, P[q.j].x - P[q.s].x) + gauss() * .25, L = .3; m.select(q.s); this.job = { p: { ...q, q: {} }, dx: -Math.cos(a) * L, dy: -Math.sin(a) * L, t0: m.t + .6, t1: m.t }; }
  _aimRun() {
    const m = this.m, j = this.job; if (m.busy() || !m.canLaunch(j.p.s) || (m.busy(m.peer) && !m.bx?.open)) { this.job = null; m.aim = null; this.wait = .3; return; } const u = Math.min(1, (m.t - j.t1) / Math.max(.2, j.t0 - j.t1 - .15)), e = 1 - (1 - u) ** 2; m.aim = { s: j.p.s, dx: j.dx * e, dy: j.dy * e };
    if (m.t >= j.t0) { const q = Model.vel(j.dx, j.dy); m.aim = null; this.job = null; m.launch(j.p.s, q.vx, q.vy); this.wait = this.k.think * (.5 + Math.random() * .6); }
  }
  /** Uçuş tahmini: kapılar açık sayılır. Hedef: henüz çizilmemiş bağın öbür ucu */
  _predict(f, k) { const m = this.m, w = m.world; for (const g of w.gates) g.c.force = 1; const z = w.probe(f.c.s, f.c.vx, f.c.vy, f.c.t0, { dt: 1 / 60, until: 6, k: k || f.c.k }); for (const g of w.gates) g.c.force = null; let b = { d: 9 }; if (z.j === -2) b = { d: 0, j: -2 }; else for (const e of m.left) { const j = e.a === f.c.s ? e.b : e.b === f.c.s ? e.a : -1; if (j >= 0) { const d = Math.sqrt(z.near[j][0]); if (d < b.d) b = { d, t: z.near[j][1], j }; } } b.key = f.by + f.i; b.at = m.t; return b; }
  _catch() {
    const m = this.m, f = m.fl[m.peer]; if (!f || !f.z.live) { this.pred = null; return; } const t = m.t; if (!this.pred || this.pred.key !== f.by + f.i || t - this.pred.at > .22) { const e = this.pred?.key === f.by + f.i ? this.pred.err : gauss() * this.k.tap; const old = this.pred; this.pred = this._predict(f); this.pred.err = e; this.pred.done = old?.key === this.pred.key && old.done; if (!this.pred.saved && !(old?.saved && old.key === this.pred.key)) this._save(f, this.pred); else this.pred.saved = true; }
    const p = this.pred; if (p.done || p.j === -2 || p.d > m.world.rc[p.j] * .96) return; if (t >= p.t + p.err) { p.done = true; m.catch(); }
  }
  /** Kaçacak uçuşu kendi uyuyan devimle ya da (kendi uçuşumsa) itkiyle kurtar; kapılarımı zamanında aç */
  _save(f, p) {
    p.saved = true; const m = this.m, w = m.world, t = m.t, lag = .12; for (const g of w.gates) if (g.c.o === m.role) { for (const x of w.gates) x.c.force = 1; const z = w.launch(f.c); let tg = 0, px = z.x, py = z.y; while (z.live && z.t < f.c.t0 + 5) { w.step(z, 1 / 60); const s = (a, b) => (g.dx * (b - g.y) - g.dy * (a - g.x)); if (s(px, py) * s(z.x, z.y) < 0 && Math.hypot(z.x - g.x, z.y - g.y) < g.l * .6) { tg = z.t; break; } px = z.x; py = z.y; } for (const x of w.gates) x.c.force = null; if (tg > t) this.holdQ.push({ i: g.c.i, a: tg - .4 + gauss() * this.k.tap, b: tg + .3 }); }
    if (p.d <= .1 || (f.by === m.role && this.k.learn >= .19)) return; let best = { d: p.d * .8 }; for (const q of w.wells) if (q.k === 'd' && q.c.o === m.role && q.c.ready(t)) for (let a = t + lag; a < t + 1.9; a += .16) { q.c.force = x => x > a && x < a + HOLD_MAX ? 1 : 0; const r = this._predict(f); q.c.force = null; if (r.d < best.d) best = { d: r.d, i: q.c.i, a, b: a + HOLD_MAX }; }
    if (best.i !== undefined && best.d < .12) this.holdQ.push({ ...best, a: best.a + gauss() * this.k.tap });
    else if (f.by === m.role && m.kicksLeft() > 0) { let kb = { d: p.d * .75 }; for (const dt of [.25, .5, .8, 1.1]) for (let i = 0; i < 10; i++) { const z = w.probe(f.c.s, f.c.vx, f.c.vy, f.c.t0, { dt: 1 / 60, until: t + dt - f.c.t0 }); if (!z.live) break; const an = i * TAU / 10, k = [[t + dt, z.x + Math.cos(an), z.y + Math.sin(an)]], r = this._predict(f, k); if (r.d < kb.d) kb = { d: r.d, t: t + dt, an }; } if (kb.t && kb.d < .11) this.kickQ = { t: kb.t + Math.abs(gauss()) * this.k.tap, an: kb.an, key: f.by + f.i }; }
  }
  _holds() {
    const m = this.m, t = m.t, f = m.fl[m.role]; if (f && f.z.live && !(this.sv === f.i)) { this.sv = f.i; this._save(f, this._predict(f)); } if (this.kickQ && t >= this.kickQ.t) { const q = this.kickQ; this.kickQ = null; if (f && q.key === f.by + f.i) m.kick(f.z.x + Math.cos(q.an), f.z.y + Math.sin(q.an)); }
    for (const h of [...this.holdQ]) { if (!h.on && t >= h.a) { if (t > h.b || !m.hold(h.i, true)) { this.holdQ.splice(this.holdQ.indexOf(h), 1); continue; } h.on = true; } else if (h.on && t >= h.b) { m.hold(h.i, false); this.holdQ.splice(this.holdQ.indexOf(h), 1); } }
  }
  _meteors(dt) { const m = this.m; if (!m.c.met) return; for (const q of m.meteors()) if (q.o === m.role && q.u > .12) { const v = this.metT.get(q.id) ?? this.k.react * (.8 + Math.random() * .8); if (v - dt <= 0) { if (Math.random() < .93 - this.k.tap) m.boom(q.id); this.metT.set(q.id, .7); } else this.metT.set(q.id, v - dt); } }
  _ping() { const m = this.m; if (!m.c.hid || m.t - this.pingT < 3.2 * (1 + this.k.think * .4)) return; const q = this._edges(m.peer).find(q => m.sees(q.e)); if (q && !m.busy(m.peer) && !m.busy()) { this.pingT = m.t; m.ping(q.j); } }
}
