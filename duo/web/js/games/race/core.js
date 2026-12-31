// Yarışın mantığı: kendi aracımın fiziği, rakibin öngörüsü, temas, tuzaklar, polis ve hakemlik. Çizim bilmez; bot da bunu kullanır, Node'da da çalışır.
// Ağ modeli: her telefon yalnız kendi aracını hesaplar. Vuran taraf darbeyi bildirir, yiyen kendi aracına uygular (kimlikle tekilleşir). Ayrıntı: docs/oyunlar/race.md
import { clamp, lerp, damp, Emitter, rng } from '../../core/util.js';
import { buildRace, trafficS, trafficX, VEH, TV } from './gen.js';
import { TRACKS, ZOR, ITEMS, trackById } from './data.js';
import { HALF, LANE, CUTW } from './track.js';

const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, ADIM = 1 / 55, G = 21, HN = 256; // en uzun adım; her görüntü karesine tam bir adım düşer (120 Hz'de 1/120)
/** kare hızından bağımsız yaklaşma: k, 60 Hz'de bir adımda kapanan pay */
const yak = (k, dt) => 1 - (1 - k) ** (dt * 60);
export const GRID = -11, BURN = .34, CHG = [1, 2.3, 3.8]; // başlangıç ızgarası, nitro yakımı (depo/sn), drift kademeleri
const LENC = 4.35, WIDC = 1.96; // araç boyu ve eni
const newCar = () => ({ s: GRID, x: 0, v: 0, vx: 0, y: 0, vy: 0, air: 0, st: 0, spin: 0, spd: 1, slide: 0, boost: 0, slip: 0, ghost: 0, im: 0, n: .3, nit: 0, dr: 0, ch: 0, chl: 0, brake: 0, fin: 0, shield: 0, emp: 0, mist: 0, hook: 0, drag: 0, stun: 0, yaw: 0, item: null, cut: 0, wob: 0, wins: 0, lead: 0, horn: 0 });
const newCount = () => ({ hit: 0, got: 0, dr: 0, near: 0, traf: 0, spin: 0, slam: 0, item: 0, top: 0, lap: 0, pol: 0, boost: 0, rev: 0, horn: 0 });
/** Yarış dizisi: hangi pist, hangi tohum. İki telefon aynı listeyi kendisi kurar. */
export function heatsOf(params, seed) { const n = +params.tur === 1 ? 1 : 3, one = trackById(params.pist), o = rng(seed + ':pist').shuffle(TRACKS.map(t => t.id)), L = []; for (let i = 0; i < 3; i++) L.push({ pist: one ? one.id : o[i], seed: `${seed}:${i}` }); return { n, need: n === 1 ? 1 : 2, list: L }; }

export class Core extends Emitter {
  constructor(ctx) {
    super(); this.ctx = ctx; this.role = ctx.role; this.other = ctx.role === 'A' ? 'B' : 'A'; const P = ctx.params || {}; this.zorluk = ZOR[P.zorluk] ? P.zorluk : 'orta'; this.D = ZOR[this.zorluk]; this.silah = P.silah !== 'yok'; this.heats = heatsOf(P, ctx.seed);
    this.input = { steer: 0, down: false, brake: 0, nitro: false }; this.auto = null; this.wins = { A: 0, B: 0 }; this.ids = Math.random() * 1e6 | 0; /* yarış ortasında yeniden açınca kimlikler 1'den başlarsa partner ilk darbe ve tuzakları “gördüm” sanıp yutar */ this.seen = new Set(); this.h = -1; this.t = 0; this.started = false; this.over = false;
    this.H = { t: new Float64Array(HN), i: 0, n: 0, a: Array.from({ length: HN }, () => new Float64Array(12)) };
    ctx.onState('c', a => this._rx(a)); ctx.onState('p', a => { if (a[0] === this.h) this.rcop = a; }); const sh = ctx.shared;
    ctx.on('hit', a => this._hitRx(a)); ctx.on('fx', a => this._fx(a)); ctx.on('atk', a => this._atkRx(a));
    for (const r of ['A', 'B']) for (let i = 0; i < 3; i++) sh.on(`${r}.f${i}`, () => { if (i === this.h) { this._fins(); this.emit('fins'); } }); sh.on('res', () => this._res()); for (let i = 1; i < 3; i++) sh.on('g' + i, () => this._maybeNext());
    this.load(0);
  }
  // ---------- yarış kurulumu ----------
  load(h) {
    const L = this.heats.list[h]; this.h = h; this.L = buildRace(L.pist, this.zorluk, L.seed, { silah: this.silah }); this.track = this.L.track; this.items = this.L.items; this.len = this.track.len; this.def = this.L.def;
    const w = this.me?.wins; this.me = newCar(); this.pt = newCar(); void w; const sd = this.role === 'A' ? -1 : 1; this.me.x = sd * LANE / 2; this.pt.x = -sd * LANE / 2; this.pt.kx = this.pt.kv = 0; this.raw = null; this.rcop = null; this.cop = null; this.copWarn = 0; this.oils = []; this.knock = new Map(); this.back = new Map(); this.near = new Set(); this.next = 0; this.live = []; this.c = newCount(); this.lapT = 0; this.lapN = 0; this.go = false; this.done = false; this.lead = null; this.leadT = 0; this.passes = 0; this.pend = []; this.cd = 0; this.hitBy = 0; this.H.n = 0; this.lag = 0; this.slow = 0; this.gapMax = 0; this.finT = {}; this.rev = 0; this.off = 0; this._cd = {}; this.t0 = h ? this.ctx.shared.get('g' + h, 0) : 2.6; this.sameLane = 0; this.jump = 0;
  }
  /** yarış saati */
  get rt() { return this.t0 ? this.t - this.t0 : -9; }
  start(resumed) {
    const sh = this.ctx.shared; this.t = this.ctx.time(); this._res(true); let h = 0; const R = sh.get('res', []); h = Math.min(R.length, this.heats.n - 1); if (h !== this.h) this.load(h); if (h) this.ctx.shared.set(this.role + '.r', h);
    if (resumed) { const k = sh.get(this.role + '.k'), p = sh.get(this.other + '.k'); if (k && k.h === h) { Object.assign(this.me, { s: k.s, x: k.x, v: this.D.v * .7, n: k.n, item: k.it || null, ghost: 2.5, fin: 0 }); Object.assign(this.c, k.c); this.lapT = k.lt || 0; this.lapN = this.track.lapOf(Math.max(0, k.s)); this.go = true; } if (p && p.h === h) { this.pt.s = p.s; this.pt.x = p.x; this.pt.v = this.D.v * .7; } const f = sh.get(`${this.role}.f${h}`); if (f) this.me.fin = f; this._seek(); }
    this.started = true; this._fins(); if (this.over) this.emit('end');
  }
  resume() { this.t = this.ctx.time(); this.me.ghost = Math.max(this.me.ghost, 1.2); this.raw = null; }
  _seek() { this.next = this.items.findIndex(o => o.s > this.me.s - 10); if (this.next < 0) this.next = this.items.length; this.live = []; }

  // ---------- ağdan gelenler ----------
  _rx(a) { if (a[0] !== this.h) return; if (this.raw && a[1] < this.raw[1] && a[1] > this.raw[1] - 1.5) return; this.raw = a; }
  on_(b) { return this.raw ? !!(this.raw[7] & b) : false; }
  _hitRx([h, id, kind, sg, J, pow, spin]) { // vuran bildirdi: darbeyi ben yerim
    if (h !== this.h || this.seen.has(id)) return; this.seen.add(id); const m = this.me; if (m.fin) return; this.cd = Math.max(this.cd, .3); if (m.shield > 0) return this._blocked('darbe');
    this.c.got++; this.hitBy = 1.25; if (kind === 's') { m.vx = clamp(m.vx + sg * J, -19, 19); m.wob = .75; this._endDrift(false); m.v *= 1 - clamp(J * .004, 0, .05); } else { m.v += Math.min(9, J * .45); m.vx += sg * J * .22; m.wob = .6; }
    if (spin && m.im <= 0) this._spin(sg || 1, 'pit'); if (spin || pow > .42) this._debt(); this.emit('gothit', kind, pow, spin, sg);
  }
  /** Sert darbe yedim: 14 saniye içinde karşılık verirsem nitro kazanırım */
  _debt() { if (!(this.rev > 0)) this.emit('borc'); this.rev = 14; }
  /** Korna ve selektör */
  horn() { const m = this.me; if (!this.started || m.fin || this.t - (this.hornT ?? -9) < .28) return false; this.hornT = this.t; m.horn = .42; this.c.horn++; this.ctx.send('fx', ['horn', this.h]); this.emit('korna'); return true; }
  _fx([k, ...a]) { if (a[0] !== this.h) return; const [, x, y, z, w] = a;
    if (k === 'g') { this.back.set(x, this.t + (this.items[x]?.t === 'k' ? 2.2 : 3)); this.emit('pget', x); } else if (k === 'tk') { this.knock.set(x, { t: y, d: z, v: w }); this.emit('ptraf', x); } else if (k === 'oil') { this.oils.push({ id: x, s: y, x: z, t: this.t, own: false }); this.emit('poil'); }
    else if (k === 'slam') { if (!this.seen.has(x)) { this.seen.add(x); this.c.slam++; this.me.n = clamp(this.me.n + .16); this.emit('slam', true); } } else if (k === 'spin') this.emit('pspin', x); else if (k === 'blk') { this.emit('blk', x); if (x === 'darbe') { this.me.v *= .9; this.me.vx = -Math.sign(this.pt.x - this.me.x || 1) * 7; } }
    else if (k === 'horn') { this.pt.horn = .42; this.emit('horn'); } else if (k === 'rev') this.emit('rovans', false); else if (k === 'pol') this.emit('ppol', x); else if (k === 'oilhit') { this.oils = this.oils.filter(o => o.id !== x); this.emit('oilhit', y); } }
  _atkRx([h, kind, id]) { if (h !== this.h || this.seen.has(id) || this.me.fin) return; this.seen.add(id); this.pend.push({ kind, at: this.t + (kind === 'cengel' ? .05 : .75) }); this.emit('warn', kind); }
  _apply(kind) { const m = this.me; if (m.fin) return; if (m.shield > 0) return this._blocked(kind); if (kind === 'emp') { m.emp = 1.9; m.nit = 0; m.boost = 0; this._endDrift(false); } else if (kind === 'sis') m.mist = 4.2; else if (kind === 'cengel') m.drag = 2.4; this.emit('hurt', kind); }
  _blocked(kind) { this.me.shield = 0; this.ctx.send('fx', ['blk', this.h, kind]); this.emit('block', kind); }

  // ---------- oyuncunun yaptıkları ----------
  press(on = true) { this.input.nitro = on; if (!on) return; const rt = this.rt; if (!this.go && rt > -1.5 && !this.jump) this.jump = rt > -.32 ? 1 : -1; }
  /** Kısa dokunuşla bir yudum nitro */
  sip() { const m = this.me; if (m.n < .05 || m.fin || !this.go || m.emp > 0) return false; m.sip = .95; return true; }
  use() {
    const m = this.me, k = m.item, d = this.pt.s - m.s; if (!k || m.fin || !this.go || m.spin > 0) return null; if (k === 'cengel' && (d < 7 || d > 190)) { this.emit('norange', d < 7 ? 'arka' : 'uzak'); return null; } if ((k === 'emp') && Math.abs(d) > 260) { this.emit('norange', 'uzak'); return null; }
    m.item = null; this.c.item++; const id = this.role + (++this.ids) + '.' + this.h; if (k === 'kalkan') m.shield = 7; else if (k === 'yag') { const o = { id, s: m.s - 5.5, x: m.x, t: this.t, own: true }; this.oils.push(o); this.ctx.send('fx', ['oil', this.h, id, r2(o.s), r2(o.x)]); } else { this.ctx.send('atk', [this.h, k, id]); if (k === 'cengel') m.hook = 2.6; }
    this.emit('use', k); return k;
  }

  // ---------- ana adım ----------
  update(time) {
    if (!this.started || this.over) return; let d = time - this.t; if (d < -.5) { this.t = time; this.H.n = 0; this.raw = null; this.saveAt = 0; return; } if (d <= 0) return; if (d > 1.6) { this.t = time - 1.6; d = 1.6; } if (d < .002) return; const n = Math.ceil(d / ADIM), e = d / n; for (let i = 0; i < n; i++) { this.t = i === n - 1 ? time : this.t + e; this.step(e); } this._net();
  }
  step(dt) {
    const m = this.me, p = this.pt, t = this.t, D = this.D, rt = this.rt, T = this.track; this._remote(dt); if (!this.t0) { this._hist(); return; }
    if (rt < 0) { m.v = 0; m.s = GRID; m.x = damp(m.x, (this.role === 'A' ? -1 : 1) * LANE / 2, 6, dt); const n = Math.ceil(-rt / .8); if (rt > -2.4 && n !== this._ln) { this._ln = n; this.emit('light', n); } this._hist(); return; }
    if (!this.go) { this.go = true; this._ln = 0; m.boost = this.jump > 0 ? 1.5 : 0; m.stun = this.jump < 0 ? .7 : 0; this.emit('go', this.jump); }
    this._at = (this._at || 0) + dt; if (this._at > 1 / 62) { const a = this._at; this._at = 0; if (m.fin) this.auto2?.(a); else this.auto?.(a); } for (let i = this.pend.length - 1; i >= 0; i--) if (t >= this.pend[i].at) { const q = this.pend.splice(i, 1)[0]; this._apply(q.kind); }
    for (const k of ['ghost', 'im', 'shield', 'emp', 'mist', 'hook', 'drag', 'stun', 'wob', 'slide', 'boost', 'sip', 'horn']) if (m[k] > 0) m[k] = Math.max(0, m[k] - dt); if (this.cd > 0) this.cd -= dt; if (this.hitBy > 0) this.hitBy -= dt; if (this.rev > 0) this.rev -= dt;
    const o = T.at(m.s, this._o ||= {}), k = o.k, ctl = m.spin > 0 || m.emp > 0 && m.v < 8, inp = m.spin > 0 ? 0 : clamp(this.input.steer, -1, 1); m.st = damp(m.st, inp, D.auth > 1 ? 15 : 20, dt); void ctl;
    // --- hız
    const gap = p.s - m.s; let vt = D.v; if (gap > 22 && !p.fin) vt *= 1 + Math.min(.09, (gap - 22) / 1300) * D.rubber; else if (gap < -110) vt *= 1 - .018 * D.rubber; const wantN = (this.input.nitro || m.sip > 0) && m.n > 0 && m.emp <= 0 && m.spin <= 0 && !m.fin;
    if (wantN && (m.nit || m.n > .04)) { if (!m.nit) this.emit('nit'); m.nit = 1; m.n = Math.max(0, m.n - BURN * dt); vt *= 1.31; if (!m.n) this.emit('empty'); } else m.nit = 0;
    if (m.boost > 0) vt *= m.nit ? 1.07 : 1.24; if (m.slip > .4) vt *= 1.07; if (m.hook > 0) { vt *= 1.27; if (gap < 7.5 || p.fin) { m.hook = 0; this.emit('hookend'); } } if (m.drag > 0) vt *= .9; if (m.emp > 0) vt *= .42; if (m.stun > 0) vt *= .55; if (m.spin > 0) vt *= .3; if (m.dr) vt *= .975; if (m.fin) vt = D.v * .55; vt *= 1 - clamp(o.g, -.3, .3) * .22; const br = this.input.brake && !m.fin ? this.input.brake : 0; if (br) vt *= 1 - .6 * br;
    if (D.fren && !m.dr) { const a = Math.abs(T.kAt(m.s + m.v * .5)) * vt * vt; if (a > 34) vt *= Math.sqrt(34 / a) * .3 + .7; } m.brake = br > .2 || m.emp > 0 || m.fin ? 1 : 0;
    const acc = m.v < vt ? (m.nit || m.boost > 0 ? 30 : m.v < 26 ? 17 : 6.5 + (vt - m.v) * .5) : m.spin > 0 ? 34 : br ? 30 : 13 + (m.v - vt) * .5; m.v += clamp(vt - m.v, -acc * dt, acc * dt); this.c.top = Math.max(this.c.top, m.v);
    // --- drift: direksiyon sonuna kadar kırılınca başlar, bırakınca biriken güç itişe döner
    if (!m.dr) { if (Math.abs(inp) > .86 && m.v > D.v * .5 && !m.air && m.spin <= 0 && !m.fin && m.emp <= 0) { this.dw = (this.dw || 0) + dt; if (this.dw > (D.auth > 1 ? .2 : .16)) { m.dr = Math.sign(inp); m.ch = m.chl = 0; this.dw = this.dx = 0; this.emit('drift', m.dr); } } else this.dw = 0; }
    else { const q = inp * m.dr, turn = clamp(k * m.dr * m.v * m.v / 24, 0, 1.5); m.ch += dt * (.16 + turn * 1.05) * (m.air ? 0 : 1); this.c.dr += m.v * dt * (turn > .25 ? 1 : 0); m.n = clamp(m.n + dt * (.018 + turn * .055) * D.fill); const l = CHG.filter(v => m.ch >= v).length; if (l > m.chl) { m.chl = l; this.emit('charge', l); } this.dx = !this.input.down || q < -.45 ? (this.dx || 0) + dt : 0; if (this.dx > (this.input.down ? .12 : .05) || m.v < D.v * .36 || m.spin > 0) this._endDrift(m.spin <= 0); }
    // --- yanal
    const wet = this.def.rain ? .24 : 0, auth = (8.6 + m.v * .112) * D.auth, out = k * m.v * m.v * D.out * (m.dr ? .72 : 1); let want = m.st * auth, rate = 9 * (1 - wet) * (m.wob > 0 ? .33 : 1); if (m.dr) { want = m.dr * auth * (.12 + 1.16 * (m.st * m.dr + .5) / 1.5); rate = 5.4 * (1 - wet); const e = clamp((m.x * m.dr - 3.6 + wet * 8) / 2.4), c = T.cutAt(m.s + 14); if (e > 0 && (want - out) * m.dr > 0 && !(c && c.side === m.dr)) want = lerp(want, out, e); } if (m.slide > 0) rate = 1.4; if (m.spin > 0) { rate = 1.3; want = 0; } if (m.air) { rate = 1.1; } m.vx += (want - (m.air ? 0 : out) - m.vx) * yak(rate / 60, dt);
    // --- çekiş alanı dışı: aynı şeritte iç içe geçme
    this._contact(dt); const x0 = m.x; m.x += m.vx * dt; m.s += m.v * dt / clamp(1 - k * m.x, .55, 1.6); this._walls(x0, dt);
    m.yaw = damp(m.yaw, clamp(Math.atan2(m.vx, Math.max(16, m.v)) * 1.05 + m.dr * (.30 + .16 * (m.st * m.dr)), -.75, .75), 9, dt); if (m.spin > 0) m.spin = Math.max(0, m.spin - dt);
    // --- dikey: tepede yerden kesilir, rampadan uçar
    const h1 = T.yAt(m.s); if (m.air) { m.vy -= G * dt; m.ay += m.vy * dt; m.y = m.ay - h1; if (m.y <= 0) { const a = t - m.airT; m.y = 0; m.air = 0; this.emit('land', a); if (a > .55) m.n = clamp(m.n + Math.min(.12, a * .08) * D.fill); } } else if (m.v > 30) { const vy = T.gAt(m.s) * m.v, y2 = h1 + vy * .05 - .5 * G * .0025, dy = y2 - T.yAt(m.s + m.v * .05); if (dy > .005 && vy > .3) { m.air = 1; m.airT = t; m.vy = vy + .8; m.ay = h1; this.emit('hop'); } else m.y = 0; }
    this._objects(dt); this._traffic(dt); this._cop(dt);
    // --- rüzgâr izi
    const dx = p.x - m.x; let sl = 0; if (!m.fin && gap > 5 && gap < 34 && Math.abs(dx) < 1.6 && p.v > 20) sl = 1; m.slip = damp(m.slip, sl, sl ? 2.6 : 5, dt); if (m.slip > .5) { m.n = clamp(m.n + dt * .05 * D.fill); if (!this._sl) { this._sl = 1; this.emit('slip'); } } else if (m.slip < .2) this._sl = 0;
    m.n = clamp(m.n + dt * (gap > 60 && !p.fin ? .022 : .008) * D.fill);
    // --- tur ve bitiş
    if (T.closed) { const l = Math.floor(m.s / T.lap); if (l > this.lapN && l < T.laps) { const lt = rt - (m.s - l * T.lap) / Math.max(5, m.v); const d1 = lt - this.lapT; if (d1 > T.lap / 120 && (!this.c.lap || d1 < this.c.lap)) this.c.lap = r3(d1); this.lapT = lt; this.lapN = l; this.emit('lap', l + 1, d1); } }
    if (!m.fin && m.s >= this.len) { const f = r3(rt - (m.s - this.len) / Math.max(5, m.v)); m.fin = f; if (T.closed) { const d1 = f - this.lapT; if (d1 > T.lap / 120 && (!this.c.lap || d1 < this.c.lap)) this.c.lap = r3(d1); } else this.c.lap = f; this._endDrift(false); m.nit = 0; m.item = null; this.input = { steer: 0, down: false, brake: 0, nitro: false }; this.ctx.shared.set(`${this.role}.f${this.h}`, f); this.save(); this.emit('fin', f); this._fins(); }
    // --- öne geçme
    const ld = Math.abs(gap) < 1 ? this.lead : gap < 0 ? this.role : this.other; if (ld !== this.lead) { this.leadT += dt; if (this.leadT > .45 || !this.lead) { const f = !this.lead; this.lead = ld; this.leadT = 0; if (!f && rt > 3 && !m.fin && !p.fin) { this.passes++; this.emit('lead', ld); } } } else this.leadT = 0; this.gapMax = Math.max(this.gapMax, Math.abs(gap)); this.close = Math.abs(gap) < 14 ? (this.close || 0) + dt : 0; if (this.close > 5) { this.close = -8; this.emit('dip'); }
    if (gap < -150 && !this._far) { this._far = 1; this.emit('far', this.role); } else if (gap > 150 && !this._far) { this._far = 1; this.emit('far', this.other); } else if (Math.abs(gap) < 60) this._far = 0; if (!this._last && Math.max(m.s, p.s) > this.len - 420) { this._last = 1; this.emit('last'); } if (m.s < this.len - 600) this._last = 0;
    if (this.ctx.isHost) this._judge(); this._hist();
  }
  _endDrift(boost) { const m = this.me; if (!m.dr) return; m.dr = 0; const l = m.chl; m.ch = m.chl = 0; this.dx = 0; if (boost && l) { m.boost = Math.max(m.boost, [0, .65, 1.15, 1.8][l]); m.n = clamp(m.n + [0, .05, .11, .2][l] * this.D.fill); this.c.boost++; this.emit('turbo', l); } else this.emit('driftend'); }
  _spin(d, why) { const m = this.me; if (m.im > 0 || m.fin) return; m.spin = 1.05; m.spd = d >= 0 ? 1 : -1; m.im = 3.4; this._endDrift(false); m.nit = 0; m.boost = 0; this.c.spin++; this.ctx.send('fx', ['spin', this.h, why]); this.emit('spin', why); this.save(); }
  emitOnce(n, cd, ...a) { const q = this._cd; if (this.t - (q[n] ?? -9) < cd) return false; q[n] = this.t; this.emit(n, ...a); return true; }

  // ---------- duvar ve kestirme ----------
  _walls(x0, dt) {
    const m = this.me, c = this.track.cutAt(m.s); let lo = -HALF, hi = HALF; m.cut = 0;
    if (c) { const xc = this.track.cutX(c, m.s), a = xc - CUTW, b = xc + CUTW; if (c.side > 0) { if (a <= HALF) hi = Math.max(hi, b); else if (m.x > (HALF + a) / 2) { lo = a; hi = b; m.cut = 1; } } else { if (b >= -HALF) lo = Math.min(lo, a); else if (m.x < (b - HALF) / 2) { lo = a; hi = b; m.cut = 1; } } if (m.cut && !this._ic) { this._ic = 1; this.emit('cut', true); } if (m.cut || Math.abs(m.x) > HALF) { if (!m.cut) this._ic ||= 0; } } if (!m.cut) this._ic = 0;
    if (m.x < lo || m.x > hi) { const sg = m.x > hi ? 1 : -1, e = Math.abs(m.x - x0) > 3 ? 12 : Math.abs(m.vx); m.x = sg > 0 ? hi : lo; if (e > 5.5) { m.v *= 1 - clamp((e - 4) * .017, 0, .24) * this.D.wall; if (this.hitBy > 0) { m.v *= .78; m.stun = Math.max(m.stun, .35); m.ghost = Math.max(m.ghost, .9); this.hitBy = 0; // toparlanana kadar yeniden ezilmez
         this.ctx.send('fx', ['slam', this.h, this.role + 'w' + (++this.ids)]); this._debt(); this.emit('slam', false, sg); } else this.emitOnce('crash', .4, sg, e); m.vx = -sg * Math.min(6, e * .42); if (m.dr === sg) this._endDrift(false); } else { m.vx = -sg * .4; m.v *= 1 - (.32 * this.D.wall + (m.v > this.D.v ? .1 : 0)) * dt; this.emitOnce('scrape', .1, sg); } }
  }

  // ---------- iki araç: temas ----------
  _contact(dt) {
    const m = this.me, p = this.pt, ds = p.s - m.s, dx = p.x - m.x; if (m.fin || p.fin || m.ghost > 0 || p.ghost || Math.abs(ds) > LENC || Math.abs(dx) > WIDC || Math.abs((p.y || 0) - m.y) > 1.1) return;
    const ox = WIDC - Math.abs(dx), os = LENC - Math.abs(ds), sg = Math.abs(dx) > .05 ? Math.sign(dx) : this.role === 'A' ? 1 : -1, side = ox * 1.55 < os; // yandan mı arkadan mı
    if (side) m.x -= sg * Math.min(ox * .55, ox * 9 * dt); else if (ds > 0) { m.s -= Math.min(os * .5, os * 8 * dt); } else m.s += Math.min(os * .3, os * 4 * dt);
    const fire = (kind, dir, J, pow, spin) => { const id = this.role + (++this.ids) + '.' + this.h; this.cd = .5; this.c.hit++; if (this.on_(256)) { this.emit('shit'); m.vx = -sg * 8; if (kind === 'r') m.v *= .8; else m.v *= .94; this.ctx.send('hit', [this.h, id, kind, dir, 0, 0, 0]); return; } this.ctx.send('hit', [this.h, id, kind, dir, r2(J), r2(pow), spin ? 1 : 0]); p.kv = (p.kv || 0) + (kind === 's' ? dir * J * .8 : dir * J * .15); this.emit('hit', kind, pow, spin, dir); if (this.rev > 0 && (spin || pow > .2)) { this.rev = 0; m.n = clamp(m.n + .18); this.c.rev++; this.ctx.send('fx', ['rev', this.h]); this.emit('rovans', true); } };
    if (this.cd > 0 || m.spin > 0) return;
    if (side) { const mine = m.vx * sg, his = -(p.vx || 0) * sg, cl = mine + his; if (cl > 1.2 && mine >= his - .3) { const J = (6.3 + cl * .8) * (m.nit ? 1.25 : 1), pow = clamp((cl - 1) / 13); fire('s', sg, J, pow, ds > 1.2 && cl > 9 && Math.abs(ds) < 3.6); m.vx = -sg * (1.2 + cl * .22); if (m.dr) m.dr === sg && this._endDrift(false); } else if (cl > .4) this.emitOnce('rub', .35, sg); }
    else if (ds > 0) { const cl = m.v - p.v; if (cl > 1.6) { const pit = Math.abs(dx) > .62 && cl > (m.nit ? 3.2 : 7), J = 3 + cl * .8, pow = clamp(cl / 22 + (m.nit ? .25 : 0)); m.v -= cl * .55; fire('r', pit ? sg : Math.abs(dx) > .3 ? sg : 0, J, pow, pit || cl > 19); } else this.emitOnce('rub', .35, 0); }
  }
  // ---------- rakip öngörüsü ----------
  _remote(dt) {
    const p = this.pt, a = this.raw, t = this.t; if (p.horn > 0) p.horn -= dt; if (!a) return; const lag = clamp(t - a[1], 0, 1.1), k = this.track.kAt(p.s), old = clamp(t - a[1] - 1.1, 0, 12), ts = a[2] + (a[4] * lag + Math.min(a[4], this.D.v) * .97 * old) / clamp(1 - k * a[3], .55, 1.6), // uzun sessizlikte yolunda sürüyor sayılır, hayalet gibi geçilir
       c = this.track.cutAt(p.s), lim = c ? 40 : HALF, tx = clamp(a[3] + a[5] * Math.min(lag, .3) * .85, -lim, lim), ov = p.v; p.v = damp(p.v, a[4], 9, dt); p.ac = lerp(p.ac || 0, (p.v - ov) / dt, yak(.1, dt));
    if (Math.abs(ts - p.s) > 45) p.s = ts; else p.s = damp(p.s + p.v * dt / clamp(1 - k * p.x, .55, 1.6), ts, 7, dt); p.kv = damp(p.kv || 0, 0, 5, dt); p.kx = damp((p.kx || 0) + p.kv * dt, 0, 3.2, dt); const px = p.x0 ?? p.x; p.x0 = damp(px + a[5] * dt * (lag < .3 ? .7 : 0), tx, 10, dt); const ox = p.x; p.x = clamp(p.x0 + p.kx, -lim, lim); p.vx = lerp(p.vx, (p.x - ox) / dt, yak(.22, dt)); p.y = damp(p.y, a[6], 16, dt);
    const f = a[7]; p.brake = f & 1; p.dr = f & 64 ? -1 : f & 128 ? 1 : 0; p.nit = f & 32 ? 1 : 0; p.boost = f & 8 ? 1 : 0; p.slip = f & 16 ? 1 : 0; p.shield = f & 256 ? 1 : 0; p.emp = f & 512 ? 1 : 0; p.mist = f & 1024 ? 1 : 0; p.hook = f & 2048 ? 1 : 0; p.ghost = f & 2 || old > .4 ? 1 : 0; p.chl = f >> 12 & 3; const sp = f & 4 ? 1 : 0; if (sp && !p.spin) { p.spinT = 1.05; p.spd = f & 16384 ? -1 : 1; } p.spin = sp; if (p.spinT > 0) p.spinT -= dt; p.air = p.y > .12; p.item = f & 32768 ? 1 : 0;
    p.yaw = damp(p.yaw, clamp(Math.atan2(p.vx, Math.max(16, p.v)) * 1.05 + p.dr * .4, -.75, .75), 9, dt); const fin = this.ctx.shared.get(`${this.other}.f${this.h}`); p.fin = fin || 0;
  }

  // ---------- yol nesneleri ----------
  _objects(dt) {
    const m = this.me, I = this.items, t = this.t; while (this.next < I.length && I[this.next].s < m.s + 9) this.live.push(I[this.next++]);
    for (let i = this.live.length - 1; i >= 0; i--) { const o = this.live[i], d = o.s - m.s; if (d < -16) { this.live.splice(i, 1); continue; } if (o.t !== 'g' && o.t !== 'p' && o.t !== 'r' && (this.back.get(o.id) || 0) > t) continue; const ax = Math.abs((o.x || 0) - m.x);
      switch (o.t) {
        case 'n': if (Math.abs(d) < 2.7 && ax < 1.75 && Math.abs((o.y || 0) - m.y) < 1.8 && !m.fin) { this.back.set(o.id, t + 3); m.n = clamp(m.n + .075 * this.D.fill); this.emit('can', o); this.ctx.send('fx', ['g', this.h, o.id]); } break;
        case 'k': if (Math.abs(d) < 2.7 && ax < 1.6 && m.y < 1.4 && !m.fin) { this.back.set(o.id, t + 2.2); this.ctx.send('fx', ['g', this.h, o.id]); this._box(o); } break;
        case 'pad': if (Math.abs(d) < 2.6 && ax < 1.7 && !m.air) { this.back.set(o.id, t + 1); m.boost = Math.max(m.boost, 1.1); this.emit('pad', o); } break;
        case 'b': if (Math.abs(d) < 2.6 && m.y < 1.25 && !m.fin && ax < o.w + .88) { this.back.set(o.id, t + 6); if (m.shield > 0) { m.shield = 0; this.emit('block', 'engel'); this.emit('smash', o); } else if (m.ghost <= 0) { this._endDrift(false); m.v *= this.D.knock * .86; m.ghost = 1.1; m.stun = .5; this.emit('smash', o); this.save(); } } break;
        case 'p': if (Math.abs(d) < o.l / 2 + 1 && ax < o.w + .5 && !m.air) { if (m.slide <= 0) this.emit('puddle', o); m.slide = .4; } break;
        case 'r': { const q = m.s - o.s; if (q >= 0 && q <= o.l && ax < o.w && !m.air) { m.y = o.h * (q / o.l) ** 1.35; if (q > o.l - 1.6) this._jump(o); } else if (q > o.l && q < o.l + 6 && m.y > .6 && !m.air) this._jump(o); else if (q > o.l) { if (!m.air) m.y = 0; } } break;
        case 'g': { const c = this.track.cutAt(o.s); if (!o.x) o.x = c ? c.side * (HALF + .9) : 0; if (Math.abs(d) < 2.4 && Math.abs(m.x - o.x) < 1.35 && m.ghost <= 0 && !m.fin) { m.v *= .5; m.ghost = 1.3; m.stun = .5; this._endDrift(false); m.vx = (m.x < o.x ? -1 : 1) * 6; this.emit('smash', o); } } break;
      } }
    for (const o of this.oils) { if (t - o.t > 26) continue; if (o.own && t - o.t < 1.4) continue; if (Math.abs(o.s - m.s) < 2.8 && Math.abs(o.x - m.x) < 1.85 && !m.air && m.im <= 0 && !m.fin && !o.hit) { o.hit = 1; if (m.shield > 0) { this._blocked('yag'); } else { this._spin(Math.random() < .5 ? 1 : -1, o.own ? 'kendi' : 'yag'); this.ctx.send('fx', ['oilhit', this.h, o.id, o.own ? 1 : 0]); } } } if (this.oils.length && t - this.oils[0].t > 26) this.oils.shift();
  }
  _jump(o) { const m = this.me; m.air = 1; m.airT = this.t; m.ay = this.track.yAt(m.s) + m.y; m.vy = Math.max(7.8, m.v * .162) + this.track.gAt(m.s) * m.v; this.emit('jump', o); }
  /** Kutu: gerideyken saldırı, öndeyken savunma ağırlıklı */
  _box(o) { const m = this.me; if (m.item) { m.n = clamp(m.n + .1); this.emit('box', null, o); return; } const r = rng(`${this.L.seed}:${o.id}:${this.role}`), g = this.pt.s - m.s, back = clamp(.5 + g / 90), list = Object.entries(ITEMS).map(([k, v]) => [k, lerp(v.ag[0], v.ag[1], back)]); let q = r() * list.reduce((a, v) => a + v[1], 0); let k = 'kalkan'; for (const [n, w] of list) { if ((q -= w) <= 0) { k = n; break; } } m.item = k; this.emit('box', k, o); }

  // ---------- trafik ----------
  _traffic() {
    const m = this.me, L = this.L, rt = this.rt; this.tl ||= []; this.tl.length = 0; for (const o of L.traf) { const s = trafficS(o, rt, m.s, L), d = s - m.s; if (d > 330 || d < -40) { if (Math.abs(d) > 60) this.near.delete(o.id); continue; } const kn = this.knock.get(o.id); if (kn) { if (rt - kn.t < 8) continue; this.knock.delete(o.id); } const x = trafficX(o, rt, s, L); this.tl.push(o, s, x); const V = VEH[o.kind], ax = Math.abs(x - m.x), touch = V.w + .93; if (Math.abs(d) > V.l + 14 || m.fin) continue;
      if (Math.abs(d) < V.l + 2.2 && m.y < 1.5 && !m.cut) { if (ax < touch && m.ghost <= 0) { const heavy = o.kind > 2, dir = Math.sign(x - m.x) || (Math.random() < .5 ? 1 : -1), graze = Math.abs(d) < V.l * .9 && ax > touch * .7; if (graze) { m.vx = -dir * 4.5; m.v *= .97; m.ghost = .25; this.near.add(o.id); this.emit('graze', dir); } else if (m.shield > 0 || m.nit && !heavy && !o.ters) { this._knock(o, rt, dir, m.v); if (m.shield > 0) { m.shield = 0; this.emit('block', 'trafik'); } else m.v *= .84; m.ghost = .5; this.emit('traf', o, s, x, true); } else { this._endDrift(false); m.v *= this.D.knock * (o.ters ? .7 : 1) * (heavy ? .8 : 1); m.ghost = 1.2; m.stun = .55; this.c.traf++; this._knock(o, rt, dir, heavy ? 8 : 26); this.emit('traf', o, s, x, false); this.save(); } } }
      else if ((o.ters ? d > 0 && false : d < -(V.l + 2.2)) || (o.ters && d < -(V.l + 2.2))) { if (!this.near.has(o.id)) { this.near.add(o.id); if (ax < touch + 1.15 && m.y < 1.5 && m.v > TV + 12) { this.c.near++; m.n = clamp(m.n + (o.ters ? .13 : .07) * this.D.fill); this.emit('near', o, x); } } } }
  }
  _knock(o, rt, d, v) { this.knock.set(o.id, { t: rt, d, v }); this.ctx.send('fx', ['tk', this.h, o.id, r2(rt), d, r2(v)]); }

  // ---------- polis: lideri kovalar, onu liderin telefonu sürer ----------
  _cop(dt) {
    const m = this.me, t = this.t, rt = this.rt, P = this.ctx.shared.get('pol' + this.h); if (P && P.who === this.role && this.copN !== P.n && t < P.t + 20 && !m.fin) { this.copN = P.n; this.cop = { s: m.s - 48, x: clamp(-m.x, -4, 4), v: m.v + 5, vx: 0, t0: t, near: 0, cd: 1.2, spin: 0 }; this.emit('cop', true); }
    const c = this.cop; if (!c) return; const ds = m.s - c.s, dx = m.x - c.x; c.cd -= dt; if (c.spin > 0) c.spin -= dt; let vt = this.D.v * 1.05 + clamp((ds - 4) * .4, -12, 13), tx = m.x + (Math.abs(ds) < 9 ? 0 : 0); if (t - c.t0 > 17 || m.fin || c.spin > 0) vt = this.D.v * .4; const L = this.L; for (const o of L.traf) { const s = trafficS(o, rt, c.s, L), d = s - c.s; if (d < -8 || d > 34 || this.knock.has(o.id)) continue; const x = trafficX(o, rt, s, L); if (Math.abs(x - tx) < 2.6) tx = x + (x > 0 ? -3.2 : 3.2); if (Math.abs(d) < 5 && Math.abs(x - c.x) < 1.9) { c.spin = 1.4; this.emit('copcrash'); } }
    for (const o of this.oils) if (Math.abs(o.s - c.s) < 3 && Math.abs(o.x - c.x) < 1.9 && c.spin <= 0 && t - o.t < 26) { c.spin = 1.6; this.emit('copcrash'); }
    c.v = damp(c.v, vt, 1.6, dt); c.vx = damp(c.vx, clamp((tx - c.x) * 2.2, -5.6, 5.6), 5, dt); c.x = clamp(c.x + c.vx * dt, -HALF, HALF); c.s += c.v * dt; if (Math.abs(ds) < 13 && c.spin <= 0) c.near += dt; else c.near = Math.max(0, c.near - dt * .7);
    if (Math.abs(ds) < LENC && Math.abs(dx) < WIDC && m.y < 1.2) { if (c.cd <= 0 && c.spin <= 0) { c.cd = 1.7; if (m.shield > 0) { m.shield = 0; c.spin = 1.5; this.emit('block', 'polis'); } else { m.vx += (Math.sign(dx) || 1) * 7; m.v *= .94; m.wob = .5; this.emit('copram'); } c.v -= 6; } c.x = m.x - (Math.sign(dx) || 1) * WIDC; }
    if (c.near > 4.2) { c.near = -99; if (m.shield > 0) this.emit('block', 'polis'); else { m.v *= .62; m.stun = 1; this.c.pol++; this.ctx.send('fx', ['pol', this.h, 1]); this.emit('fined'); } c.t0 = t - 18; }
    if (ds > 95 || t - c.t0 > 22) { if (ds > 60 && c.near > -50) { m.n = clamp(m.n + .22); this.emit('escaped'); } this.cop = null; this.ctx.state('p', [this.h, r2(t), -999, 0, 0, 0]); this.emit('cop', false); } else this.ctx.state('p', [this.h, r2(t), r2(c.s), r2(c.x), r2(c.v), c.spin > 0 ? 1 : 0]);
  }
  /** Çizim için polis aracı: benimki ya da partnerin gördüğü */
  copView() { if (this.cop) return this.cop; const a = this.rcop; if (!a || a[2] < -900 || this.t - a[1] > 2) return null; const q = this._cv ||= { s: a[2], x: a[3] }; const ts = a[2] + a[4] * clamp(this.t - a[1], 0, 1); if (Math.abs(ts - q.s) > 30) { q.s = ts; q.x = a[3]; } const dt = clamp(this.t - (q.t || 0), 0, .1); q.t = this.t; q.s = damp(q.s + a[4] * dt, ts, 12, dt); q.x = damp(q.x, a[3], 9, dt); q.v = a[4]; q.spin = a[5]; q.vx = 0; return q; }

  // ---------- hakem (kurucu) ----------
  _judge() {
    const D = this.D, rt = this.rt, sh = this.ctx.shared; if (D.polis && !this.me.fin && !this.pt.fin) { const W = D.polis === 1 ? [30] : [20, 62]; W.forEach((w, i) => { if (rt > w && rt < w + 1 && (sh.get('pol' + this.h)?.n ?? -1) < i) sh.set('pol' + this.h, { n: i, who: this.me.s >= this.pt.s ? this.role : this.other, t: r2(this.t) }); }); }
    if (this.done) return; const a = sh.get('A.f' + this.h), b = sh.get('B.f' + this.h); if (a && b) return this._heat(a, b); const f = a || b; if (f && rt > f + 22) this._heat(a || 0, b || 0);
  }
  /** Bir yarış bitti: {A, B: süre (0 = bitiremedi), w, p} */
  _heat(a, b) { if (this.done) return; this.done = true; const w = a && b ? (Math.abs(a - b) < .0005 ? (this.role === 'A' ? 'A' : 'B') : a < b ? 'A' : 'B') : a ? 'A' : 'B', R = [...this.ctx.shared.get('res', [])]; if (R.length > this.h) return; R.push({ A: a, B: b, w, p: this.L.id, at: r2(this.t) }); this.ctx.shared.set('res', R); }
  _fins() { const f = this.ctx.shared.get(`${this.role}.f${this.h}`); if (f && !this.me.fin) this.me.fin = f; if (this.ctx.isHost && this.started) this._judge(); }
  _res(quiet) { const R = this.ctx.shared.get('res', []); this.wins = { A: 0, B: 0 }; for (const r of R) if (r.w) this.wins[r.w]++; const n = this.heats.need; if (Math.max(this.wins.A, this.wins.B) >= n || R.length >= this.heats.n) { this.champ = this.wins.A > this.wins.B ? 'A' : 'B'; if (quiet) this.over = true; } if (!quiet && R.length === this.h + 1) { this.done = true; this.emit('heat', R[this.h], !!this.champ); } }
  /** Sonraki yarış yüklendi, hazırım */
  readyNext() { this.ctx.shared.set(this.role + '.r', this.h); this._maybeNext(); }
  _maybeNext() { const sh = this.ctx.shared, g = sh.get('g' + this.h); if (g && this.h && this.t0 !== g) { this.t0 = g; this.emit('sched'); } }
  /** Kurucu: iki telefon da hazırsa başlangıç saatini yaz */
  schedule() { const sh = this.ctx.shared; if (!this.ctx.isHost || !this.h || sh.get('g' + this.h)) return; const o = this.ctx.solo ? this.h : sh.get(this.other + '.r', 0); if (sh.get(this.role + '.r', 0) >= this.h && o >= this.h) { sh.set('g' + this.h, r2(this.ctx.time() + 4.2)); this._maybeNext(); } }

  // ---------- görüntü geçmişi: ağır çekim gerçek konumlardan oynatılır ----------
  _hist() { const H = this.H, i = H.i = (H.i + 1) % HN, a = H.a[i], m = this.me, p = this.pt; H.t[i] = this.t; H.n = Math.min(HN, H.n + 1); a[0] = m.s; a[1] = m.x; a[2] = m.y; a[3] = m.yaw; a[4] = m.spin; a[5] = p.s; a[6] = p.x; a[7] = p.y; a[8] = p.yaw; a[9] = p.spinT > 0 ? p.spinT : 0; a[10] = m.vx; a[11] = p.vx; }
  /** td anındaki görüntü → o = {s,x,y,yaw,spin, ps,px,py,pyaw,pspin, vx,pvx} */
  sample(td, o) { const H = this.H; if (H.n < 2) { const m = this.me, p = this.pt; Object.assign(o, { s: m.s, x: m.x, y: m.y, yaw: m.yaw, spin: m.spin, ps: p.s, px: p.x, py: p.y, pyaw: p.yaw, pspin: 0, vx: m.vx, pvx: p.vx, t: this.t }); return o; } let i = H.i, c = H.n - 2; while (c-- > 0 && H.t[(i - 1 + HN) % HN] > td) i = (i - 1 + HN) % HN; const j = (i - 1 + HN) % HN, A = H.a[j], B = H.a[i], f = clamp((td - H.t[j]) / Math.max(1e-6, H.t[i] - H.t[j]), 0, 1.6), L = q => A[q] + (B[q] - A[q]) * f; o.s = L(0); o.x = L(1); o.y = Math.max(0, L(2)); o.yaw = L(3); o.spin = L(4); o.ps = L(5); o.px = L(6); o.py = Math.max(0, L(7)); o.pyaw = L(8); o.pspin = L(9); o.vx = L(10); o.pvx = L(11); o.t = td; return o; }

  // ---------- ağ ----------
  _net() {
    const m = this.me, fl = (m.brake ? 1 : 0) | (m.ghost > 0 ? 2 : 0) | (m.spin > 0 ? 4 : 0) | (m.boost > 0 ? 8 : 0) | (m.slip > .5 ? 16 : 0) | (m.nit ? 32 : 0) | (m.dr < 0 ? 64 : 0) | (m.dr > 0 ? 128 : 0) | (m.shield > 0 ? 256 : 0) | (m.emp > 0 ? 512 : 0) | (m.mist > 0 ? 1024 : 0) | (m.hook > 0 ? 2048 : 0) | (m.chl << 12) | (m.spd < 0 ? 16384 : 0) | (m.item ? 32768 : 0);
    this.ctx.state('c', [this.h, r3(this.t), r2(m.s), r2(m.x), r2(m.v), r2(m.vx), r2(m.y), fl]); if (this.t - (this.saveAt || 0) > .6 || this.t < this.saveAt) this.save();
  }
  save() { if (!this.started) return; this.saveAt = this.t; const m = this.me; this.ctx.shared.set(this.role + '.k', { h: this.h, s: r2(m.s), x: r2(m.x), n: r2(m.n), it: m.item, lt: r3(this.lapT), c: { ...this.c, dr: Math.round(this.c.dr), top: r2(this.c.top) } }); }
}
