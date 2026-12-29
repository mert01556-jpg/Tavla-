// Oyunun mantığı: kendi aracının fiziği, partnerin öngörüsü, bağ/nitro/puan hakemliği. Çizim bilmez; bot da bunu kullanır, Node'da da çalışır.
import { clamp, lerp, damp, Emitter } from '../../core/util.js';
import { buildLevel, trafficS, trafficX, VEH } from './gen.js';
import { HALF, laneX, LANE } from './track.js';

export const NITRO_WIN = .6, KMH = 4.6, REPAIR = 9; // ortak dokunuş penceresi (sn), gösterge çarpanı, onarım mesafesi
const r2 = v => Math.round(v * 100) / 100, STEP = 1 / 60;
const newCar = () => ({ s: 0, x: 0, v: 0, vx: 0, y: 0, vy: 0, air: false, spin: 0, ghost: 0, slide: 0, boost: 0, brake: 0, slip: 0, stun: 0, hh: 0, fin: 0, yaw: 0 });

export class Core extends Emitter {
  constructor(ctx, up) {
    super(); this.ctx = ctx; this.role = ctx.role; this.other = ctx.role === 'A' ? 'B' : 'A'; this.L = buildLevel(ctx.level || 1, ctx.seed); this.def = this.L.def; this.up = up || { motor: 0, bag: 0, nitro: 0 };
    this.me = newCar(); this.pt = newCar(); this.me.x = this.pt.x = 0; const sd = this.role === 'A' ? -1 : 1; this.me.x = sd * LANE / 2; this.pt.x = -sd * LANE / 2; this.xT = this.me.x; this.t = 0; this.raw = null; this.R = 0;
    this.c = { h: 0, n: 0, x: 0, g: [], j: [], sl: 0 }; this.pc = { h: 0, n: 0, x: 0, g: [], j: [], sl: 0 }; // kendi / partner sayaçları (tek yazar)
    this.T = { b: 60, br: 0, rp: 0, sc: 0, nt: 0, ni: 0, nu: 0, ba: 0, bt: 0, pg: 0, dj: 0, pf: 0, nn: 0, tl: this.L.limit, cp: 0, bk: 0, ls: { A: [0, 0, 0], B: [0, 0, 0] } }; this.tap = { A: null, B: null }; this.pb = 60; this.lastN = -1; this.lt = {}; // hakem durumu
    this.next = 0; this.done = new Set(); this.hitS = -99; this.started = false; this.ended = false; this.input = { brake: false }; this.saveAt = 0; this.maxV = 0; this.auto = null; this.calls = [];
    ctx.onState('c', a => this._rx(a)); if (!ctx.isHost) ctx.onState('t', a => this._rxT(a)); ctx.on('nt', a => this._tap(this.other, a)); ctx.on('fx', a => this.emit('pfx', ...a)); ctx.on('call', a => { this.call = { d: a[0], t: this.t, x: a[1] }; this.emit('call', a[0]); });
    ctx.shared.on('end', r => this._end(r)); ctx.shared.on(this.other + '.k', k => this._pk(k));
    this.items = this.L.items; this.track = this.L.track; this.traffic = this.items.filter(o => o.t === 't'); this.live = [];
  }
  // ---------- başlatma / geri yükleme ----------
  start(resumed) {
    const sh = this.ctx.shared, k = sh.get(this.role + '.k'), p = sh.get(this.other + '.k'), T = sh.get('T'); this.t = this.ctx.time(); if (T) { const l = JSON.parse(JSON.stringify(T)); Object.assign(this.T, l); this.pb = this.T.b; this.lastN = this.T.ni - 1; }
    if (resumed && (k || p)) { if (k) { this.c = { ...this.c, ...JSON.parse(JSON.stringify(k.c)) }; this.me.fin = k.f || 0; } if (p) this._pk(p); const s = Math.max(k?.s || 0, (p?.s || 0) - 4); this.me.s = s; this.me.x = this.xT = k?.x ?? this.me.x; this.me.v = this.def.v * .8; this.me.ghost = 2.5; this.pt.s = Math.max(p?.s || 0, s - 4); this.pt.x = p?.x ?? this.pt.x; this.pt.v = this.def.v * .8; }
    this.next = this.items.findIndex(o => o.s > this.me.s - 14); if (this.next < 0) this.next = this.items.length; this.R = (this.me.s + this.pt.s) / 2; this.started = true; const e = sh.get('end'); if (e) this._end(e);
  }
  /** duraklatma sonrası: iki araç birbirini yeniden bulana dek kısa dokunulmazlık */
  resume() { this.t = this.ctx.time(); this.me.ghost = Math.max(this.me.ghost, 1.2); this.raw = null; }
  _pk(k) { if (!k?.c) return; const o = this.pc, n = k.c; if (n.h >= o.h && n.x >= o.x && n.n >= o.n) this.pc = { ...o, ...n }; this.pt.fin = k.f || 0; if (!this.raw) { this.pt.s = Math.max(this.pt.s, k.s); this.pt.x = k.x; } }
  _rx(a) { this.raw = a; if (a[0] < 0) this.raw = null; }
  _rxT(a) { const T = this.T, w = T.br, mine = a[6] <= this.lastN && this.t < T.nu + 1 ? [T.nt, T.ni, T.nu, T.pf, T.nn] : null; [, T.b, T.br, T.rp, T.sc, T.nt, T.ni, T.nu, T.ba, T.bt, T.pg, T.dj, T.tl, T.cp, T.pf, T.nn] = a; if (mine) [T.nt, T.ni, T.nu, T.pf, T.nn] = mine; /* kurucu benim gördüğüm ateşlemeyi henüz işlemedi */ else if (T.ni - 1 > this.lastN) this._fire(T.ni - 1, false, null); if (w !== T.br) this.emit(T.br ? 'broken' : 'repaired'); if (T.pg > (this._pg ?? T.pg)) this.emit('pair', T.pg); this._pg = T.pg; if (T.dj > (this._dj ?? T.dj)) this.emit('double', T.dj); this._dj = T.dj; if (T.cp > (this._cp ?? T.cp)) this.emit('cp', T.cp); this._cp = T.cp; }

  // ---------- türetilenler ----------
  get bond() { return this.T.br ? 0 : this.T.b; }
  get mult() { return this.T.br ? 1 : 1 + Math.round(this.pb * .4) / 10; }
  get avg() { return this.T.bt > .5 ? this.T.ba / this.T.bt : this.T.b; }
  get nitroOn() { return this.t < this.T.nu; }
  get hearts() { return this.c.h + this.pc.h; }
  get near() { return this.c.n + this.pc.n; }
  get left() { return Math.max(0, this.T.tl - this.t); }
  get goalNow() { const k = this.L.goal.k; return k === 'h' ? this.hearts : k === 'n' ? this.near : k === 'g' ? this.T.pg : k === 'b' ? Math.round(this.avg) : 0; }
  get range() { return 1 + this.up.bag * .07; }
  sec(t, s = this.me.s) { for (const q of this.L.secs) { if (q.a - (q.lead || 0) > s) break; if (q.t === t && s < q.b && s > q.a) return q; } return null; }

  // ---------- giriş ----------
  steer(dx) { this.xT = clamp(this.xT + dx, -HALF + .5, HALF - .5); }
  release() { if (this.me.fin) return; const i = clamp(Math.round(this.xT / LANE + 1.5), 0, 3), x = laneX(i); if (Math.abs(x - this.xT) < 1.7) this.xT = x; }
  nitro(at = this.t) { if (!this.ready) return false; const a = [this.T.ni, r2(at)]; this.ctx.send('nt', a); this._tap(this.role, a); return true; }
  get ready() { return this.def.nitro && this.T.nt >= 1 && !this.nitroOn && !this.T.br && !this.me.fin; }
  /** Dokunuşlar kendi saatleriyle gelir; geç ulaşan paket de sayılsın diye son dokunuş `lt` içinde saklanır. İki telefon aynı sonucu ayrı ayrı bulur, son söz kurucunun (_rxT). */
  _tap(who, [n, at]) {
    this.tap[who] = { n, at }; this.lt[who] = { n, at }; this.emit('tap', who); if (n <= this.lastN) return; const a = this.lt.A, b = this.lt.B; if (!a || !b || a.n !== b.n) return; const d = Math.abs(a.at - b.at);
    if (d <= NITRO_WIN) { const T = this.T, pf = d < .16; T.nu = Math.max(a.at, b.at) + (3.2 + (pf ? .7 : 0)) * (1 + this.up.nitro * .08); T.nt = 0; T.ni = n + 1; T.nn++; if (pf) T.pf++; this._fire(n, pf, d); if (this.ctx.isHost) this.save(true); }
    else if (d < 2) this.emit('miss', d);
  }
  _fire(n, pf, d) { this.lastN = n; this.tap.A = this.tap.B = null; this.lt = {}; this.emit('nitro', pf, d); }
  sendCall(d, x) { this.ctx.send('call', [d, x]); this.emit('called', d); }

  // ---------- ana adım ----------
  /** oyun saatine kadar ilerlet (kare hızından bağımsız, sabit adım) */
  update(time) {
    if (!this.started || this.ended) return; let d = time - this.t; if (d < -.5) { this.t = time; return; } if (d <= 0) return; if (d > 1.6) { this.t = time - 1.6; d = 1.6; } this._acc = Math.min((this._acc || 0) + d, 1.7);
    while (this._acc >= STEP) { this._acc -= STEP; this.t += STEP; this.step(STEP); if (this.ended) return; } this.t = time; this._net();
  }
  step(dt) {
    const m = this.me, p = this.pt, T = this.T, t = this.t; this.auto?.(dt);
    // partner öngörüsü: son paketin hızıyla ileri sar, yumuşak yaklaş
    const a = this.raw; if (a) { const lag = clamp(t - a[0], 0, 1.2), ts = a[1] + a[3] * lag, tx = clamp(a[2] + a[4] * Math.min(lag, .28), -HALF, HALF); p.v = damp(p.v, a[3], 8, dt); if (Math.abs(ts - p.s) > 60) p.s = ts; p.s = damp(p.s + p.v * dt, ts, 6, dt); const ox = p.x; p.x = damp(p.x + a[4] * dt * (lag < .28 ? .6 : 0), tx, 9, dt); p.vx = lerp(p.vx, (p.x - ox) / dt, .15); p.y = damp(p.y, a[5], 14, dt); p.air = p.y > .15; p.brake = a[6] & 1; p.ghost = a[6] & 2 ? 1 : 0; p.spin = a[6] & 4 ? 1 : 0; p.boost = a[6] & 8 ? 1 : 0; p.slip = a[6] & 16 ? 1 : 0; if (t - a[0] > 2.5) p.v = damp(p.v, 0, 1, dt); } else p.s += p.v * dt;
    this.R += ((m.s + p.s) / 2 - this.R) * Math.min(1, dt * 6) + (m.v + p.v) / 2 * dt * .0; const R = this.R = Math.max(this.R, (m.s + p.s) / 2 - 3);
    // --- hız
    const gap = p.s - m.s, D = this.def, mir = this.sec('mirror'), nit = this.nitroOn; let vt = D.v * (1 + this.up.motor * .02); if (D.endless) vt *= 1 + Math.min(.42, m.s / 26000);
    if (Math.abs(gap) > 5) vt *= 1 + clamp((gap - Math.sign(gap) * 5) / 160, -.05, .16); else if (Math.abs(p.x - m.x) > 2.6) vt *= 1 + gap * .007; /* hafif lastik: arkadaki yetişir, öndeki beklemek için frene basar; ayrı şeritteyken yan yana hizalanırlar */ if (nit) vt *= 1.42; if (m.boost > 0) { vt *= 1.2; m.boost -= dt; } if (m.slip > .4) vt *= 1.05; if (mir) vt *= nit ? .8 : .68; if (this.input.brake && !m.fin) vt *= .55; if (m.stun > 0) { m.stun -= dt; vt *= .7; } if (m.spin > 0) vt *= .8; if (m.fin) vt = D.v * .5; if (T.br) vt *= .97;
    m.brake = this.input.brake || m.fin ? 1 : 0; const acc = m.v < vt ? (nit || m.boost > 0 ? 34 : 9 + (vt - m.v) * .55) : 26; m.v += clamp(vt - m.v, -acc * dt, acc * dt); m.s += m.v * dt; this.maxV = Math.max(this.maxV, m.v);
    // --- yanal
    const wet = (D.rain ? .55 : 0) + (m.slide > 0 ? .75 : 0); if (m.slide > 0) m.slide -= dt; let k = lerp(58, 16, clamp(wet)), c = lerp(14.5, 5.2, clamp(wet)); if (m.spin > 0) { m.spin -= dt; k = 5; c = 1.6; m.vx += Math.sin(t * 9) * 26 * dt; } if (m.air) { k *= .22; c *= .3; }
    const kap = this.track.kAt(m.s), w = this.sec('wind'); let ax = (this.xT - m.x) * k - m.vx * c - kap * m.v * m.v * (.9 + wet * .7); if (w) { const g = .55 + .45 * Math.sin(t * 2.1) * Math.sin(t * .83 + 1); ax += w.d * g * 46; } this.gust = w ? w.d : 0;
    { // yer değiştirme: araçlar iç içe geçmesin diye biri öne, öbürü arkaya süzülür (fermuar)
      const q = p.x - m.x + (p.vx - m.vx) * .13, w0 = Math.min(Math.abs(q), Math.abs(p.x - m.x)), cross = Math.sign(q) !== Math.sign(p.x - m.x), g = p.s - m.s, need = 5 * clamp(((cross ? 0 : w0) - 2.7) / -.8), sg = Math.abs(g) < 1.3 ? (this.role === 'A' ? -1 : 1) : Math.sign(g); if (need > 0 && Math.abs(g) < need && Math.abs(p.y - m.y) < 1.2) m.s = Math.max(0, m.s - sg * clamp((need - Math.abs(g)) * 7, 0, 17) * dt); }
    const dx = p.x - m.x, ds = p.s - m.s; if (Math.abs(ds) < 4.7 && Math.abs(dx) < 2.25 && Math.abs(p.y - m.y) < 1.2) { ax -= Math.sign(dx || (this.role === 'A' ? 1 : -1)) * (2.25 - Math.abs(dx)) * 42 * clamp(1.15 - Math.abs(ds) / 4.7);  if (Math.abs(dx) < 1.7) this.emitOnce('bump', .5); }
    m.vx = clamp(m.vx + ax * dt, -15, 15); m.x += m.vx * dt; m.yaw = damp(m.yaw, clamp(m.vx / Math.max(18, m.v) * 1.15, -.42, .42) + (m.spin > 0 ? Math.sin(t * 9) * .55 : 0), 10, dt);
    if (Math.abs(m.x) > HALF) { m.x = Math.sign(m.x) * HALF; if (Math.abs(m.vx) > 1.5) m.v *= .994; m.vx *= -.2; this.xT = clamp(this.xT, -HALF + .6, HALF - .6); this.emitOnce('scrape', .12, m.x); }
    const sp = this.sec('split'); if (sp && !m.fin) { const side = sp.side * (this.role === 'A' ? 1 : -1); if (this.spIn !== sp) { this.spIn = sp; this.spSide = Math.sign(m.x) || 1; if (Math.abs(m.x) < .9) { this.hit(m.s, 0, 'median'); this.spSide = side; } if (this.spSide !== side) { this.c.sl++; this.emit('wrong'); } else this.emit('side'); } const q = this.spSide; if (m.x * q < 1.45) { m.x = q * 1.45; m.vx = Math.max(0, m.vx * q) * q; this.xT = q * Math.max(1.5, this.xT * q); if (Math.abs(m.vx) > 1) this.emitOnce('scrape', .15, 0); } if (this.spSide !== side) m.v *= 1 - .05 * dt; } else this.spIn = null;
    // --- dikey
    if (m.air) { m.vy -= 21 * dt; m.y += m.vy * dt; if (m.y <= 0) { m.y = m.vy = 0; m.air = false; this.emit('land'); } }
    if (m.ghost > 0) m.ghost -= dt; this._objects(R, dt);
    // --- rüzgâr izi (slipstream)
    let sl = 0; if (!m.fin && ds > 5 && ds < 26 && Math.abs(dx) < 1.35) sl = 1; for (const o of this.near_ || []) { const q = trafficS(o, R) - m.s; if (q > 6 && q < 26 && Math.abs(trafficX(o, R) - m.x) < 1.2) sl = Math.max(sl, .8); } m.slip = damp(m.slip, sl, sl ? 3 : 5, dt); if (m.slip > .5) this.c.st = (this.c.st || 0) + dt;
    if (!m.fin && m.s >= D.len) { m.fin = r2(t); this.emit('fin'); this.save(true); }
    if (this.ctx.isHost) this._judge(dt);
    this.pb = damp(this.pb, T.br ? 0 : T.b, 3, dt); if (this.tap[this.role] && !T.br && t - this.tap[this.role].at > NITRO_WIN + .5) { this.tap[this.role] = null; this.emit('tapoff'); } if (this.tap[this.other] && t - this.tap[this.other].at > NITRO_WIN + .5) { this.tap[this.other] = null; this.emit('tapoff'); }
  }
  emitOnce(n, cd, ...a) { const q = this._cd ||= {}; if (this.t - (q[n] ?? -9) < cd) return; q[n] = this.t; this.emit(n, ...a); }

  // ---------- nesneler (yalnız kendi aracım) ----------
  _objects(R, dt) {
    const m = this.me, r = this.role, I = this.items; while (this.next < I.length && I[this.next].s < m.s + 9) { const o = I[this.next++]; if (o.t !== 't') this.live.push(o); }
    for (let i = this.live.length - 1; i >= 0; i--) { const o = this.live[i], d = o.s - m.s; if (d < -16) { this.live.splice(i, 1); continue; } if (this.done.has(o.id)) continue; const dx = o.x - m.x, ax = Math.abs(dx);
      switch (o.t) {
        case 'h': if (Math.abs(d) < 2.6 && ax < 1.65 && Math.abs((o.y || 0) - m.y) < 1.7 && (o.c === 'G' || o.c === r)) { this.done.add(o.id); this.c.h++; this.emit('heart', o); if (o.c === 'G') this.ctx.send('fx', ['g', o.id]); } break;
        case 'b': if (Math.abs(d) < 2.6 && m.y < 1.25 && !m.fin) { if (ax < o.w + .88) { this.done.add(o.id); if (m.ghost <= 0) { this.hit(o.s, o.x, 'bar', o); this.ctx.send('fx', ['b', o.id]); } } } else if (d < -2.6 && !o.pass) { o.pass = 1; if (ax < o.w + 1.42 && m.y < 1.2) this.nearMiss(o); } break;
        case 'p': if (Math.abs(d) < o.l / 2 + 1 && ax < o.w + .5 && !m.air) { if (m.slide <= 0) this.emit('puddle', o); m.slide = .55; m.v *= 1 - .35 * dt; } break;
        case 'o': if (Math.abs(d) < o.l / 2 + 1 && ax < o.w + .4 && !m.air) { this.done.add(o.id); m.spin = 1.0; this.emit('oil', o); } break;
        case 'pad': if (Math.abs(d) < 2.5 && ax < 1.7 && !m.air) { this.done.add(o.id); if (o.c === r) { m.boost = 1.5; this.emit('pad', o); } } break;
        case 'g': if (d < 0) { this.done.add(o.id); const gx = r === 'A' ? o.xa : o.xb, ok = Math.abs(gx - m.x) < 1.75; if (ok) this.c.g.push(o.id); this.emit('gate', ok, o); this.save(true); } break;
        case 'r': { const q = m.s - o.s; if (q >= 0 && q <= o.l && ax < o.w && !m.air) { m.y = Math.max(m.y, o.h * (q / o.l) ** 1.35); m.vy = 0; if (q > o.l - 1.6) this._jump(o); } else if (q > o.l && q < o.l + 6 && m.y > .6 && !m.air) this._jump(o); } break;
        case 'w': if (d < 1 && !o.pass) { o.pass = 1; this.done.add(o.id); if (this.T.b >= 55 && !this.T.br) { this.emit('wall', true, o); this.c.w = (this.c.w || 0) + 1; } else { this.emit('wall', false, o); m.v *= .5; m.stun = .5; } } break;
        case 'm': if (R > o.s - 62 && Math.abs(d) < 2.4 && ax < 1.9 && !m.air && m.ghost <= 0 && !m.fin) { this.done.add(o.id); this.hit(o.s, o.x, 'meteor', o); } break;
        case 'i': if (o.f === r && Math.abs(d) < 2.4 && ax < 1.5 && !m.fin) { this.done.add(o.id); if (m.ghost <= 0) this.hit(o.s, o.x, 'mine', o); } break;
        case 'cp': if (d < 0) { this.done.add(o.id); this.c.cp = o.i + 1; this.emit('cpme', o); this.save(true); } break;
      } }
    // trafik (konum R'ye bağlı)
    const N = this.near_ ||= []; N.length = 0; if (this._ti === undefined) this._ti = 0; const tr = this.traffic; while (this._ti < tr.length && tr[this._ti].s < m.s - 420) this._ti++;
    for (let i = this._ti; i < tr.length && tr[i].s < m.s + 320; i++) { const o = tr[i]; if (this.done.has(o.id)) continue; const s = trafficS(o, R), d = s - m.s, V = VEH[o.kind]; if (d < 60 && d > -30) N.push(o); if (Math.abs(d) > V.l + 14) continue; const x = trafficX(o, R), ax = Math.abs(x - m.x), touch = V.w + .93; if (Math.abs(d) < V.l + 2.2 && m.y < 1.5 && !m.fin) { if (ax < touch && m.ghost <= 0) { if (d > V.l * .3 || ax < touch * .55) { this.hit(s, x, 'traf', o); } else { m.vx += Math.sign(m.x - x || 1) * 3.2; m.x += Math.sign(m.x - x || 1) * .06; if (!o.touch) { o.touch = 1; this.c.x++; this.emit('side-hit', o); this.save(true); } } } } else if (d < -(V.l + 2.2) && !o.pass) { o.pass = 1; if (ax < touch + 1.2 && !o.touch && m.y < 1.5) this.nearMiss(o); } }
    // devriye dronu
    const dr = this.sec('drone'); m.lit = 0; if (dr && !m.fin) for (let i = 0; i < dr.n; i++) { const q = dronePos(dr, i, this.t, R, DQ), a = (q.s - m.s) / 3.6, b = (q.x - m.x) / 2.15; if (a * a + b * b < 1) m.lit = 1; } this.lit = clamp((this.lit || 0) + (m.lit ? dt / .7 : -dt / .5)); if (this.lit >= 1 && m.ghost <= 0) { this.lit = 0; this.hit(m.s, m.x, 'drone'); }
  }
  _jump(o) { const m = this.me; m.air = true; m.vy = Math.max(7.6, m.v * .165); this.c.j.push([o.id, r2(this.t)]); this.emit('jump', o); this.save(true); }
  hit(s, x, why, o) { const m = this.me; if (m.ghost > 0 && why !== 'median') return; m.ghost = 1.5; m.v *= why === 'drone' ? .6 : .38; m.stun = why === 'drone' ? .6 : 1.1; this.c.x++; if (why === 'traf') { if (o) o.pass = 1; } this.emit('hit', why, s, x, o); this.save(true); }
  nearMiss(o) { this.c.n++; this.emit('near', o); this._sv = 1; }

  // ---------- hakem (yalnız kurucu) ----------
  _judge(dt) {
    const T = this.T, m = this.me, p = this.pt, ds = Math.abs(m.s - p.s), dx = Math.abs(m.x - p.x), Rg = this.range, both = m.fin && p.fin; if (this.t > 1.5 && !both) {
      const e = this.def.easy ? .7 : 1; if (T.br) { const ok = ds < REPAIR * Rg; T.rp = clamp(T.rp + (ok ? dt / 1.7 : -dt / 3)); if (T.rp >= 1) { T.br = 0; T.rp = 0; T.b = 45; this.emit('repaired'); this._sv = 1; } }
      else { const d = Math.hypot(ds, dx * (this.sec('split') ? 1 : LATERAL)) / Rg, tg = bondAt(d); T.b = clamp(T.b + clamp((tg - T.b) * (tg > T.b ? .42 : .75 * e), -22, 13) * dt - (d > 42 ? 5 * e * dt : 0), 0, 100); if (T.b <= 0) { T.br = 1; T.rp = 0; T.bk++; this.emit('broken'); this._sv = 1; } }
      T.ba += (T.br ? 0 : T.b) * dt; T.bt += dt; }
    const mu = this.mult, v = (m.v + p.v) / 2; if (!both) T.sc += v * dt * mu * .5; let nt = this.def.nitro ? dt * .016 * this.def.fill : 0; if (m.slip > .5) nt += dt * .05 * this.def.slip; if (p.slip > .5) nt += dt * .05 * this.def.slip;
    for (const [r, c] of [[this.role, this.c], [this.other, this.pc]]) { const l = T.ls[r], dh = c.h - l[0], dn = c.n - l[1], dxx = c.x - l[2]; if (dh > 0) { T.sc += dh * 20 * mu; nt += dh * .0085 * this.def.fill; l[0] = c.h; } if (dn > 0) { T.sc += dn * 45 * mu; nt += dn * .045; l[1] = c.n; } if (dxx > 0) { if (!T.br) T.b = Math.max(1, T.b - dxx * (this.def.easy ? 7 : 13)); l[2] = c.x; this._sv = 1; } }
    if (this.def.nitro && !this.nitroOn && !T.br) T.nt = clamp(T.nt + nt * (1 + this.up.nitro * .08));
    if (this._chk !== this.c.g.length + this.pc.g.length * 1e3 + this.c.j.length * 1e6 + this.pc.j.length * 1e9 + ((this.c.cp || 0) + (this.pc.cp || 0) * 1e3) * 1e12) { this._chk = this.c.g.length + this.pc.g.length * 1e3 + this.c.j.length * 1e6 + this.pc.j.length * 1e9 + ((this.c.cp || 0) + (this.pc.cp || 0) * 1e3) * 1e12;
      const pg = this.c.g.filter(i => this.pc.g.includes(i)).length; if (pg > T.pg) { T.sc += (pg - T.pg) * 200 * mu; T.nt = this.def.nitro ? clamp(T.nt + .14) : 0; if (!T.br) T.b = Math.min(100, T.b + 7); T.pg = pg; if (this.def.endless) T.tl += 1; this.emit('pair', pg); this._sv = 1; }
      let dj = 0; for (const [i, t] of this.c.j) { const q = this.pc.j.find(z => z[0] === i); if (q && Math.abs(q[1] - t) < .8) dj++; } if (dj > T.dj) { T.sc += (dj - T.dj) * 180 * mu; if (!T.br) T.b = Math.min(100, T.b + 5); T.dj = dj; this.emit('double', dj); this._sv = 1; }
      const cp = Math.min(this.c.cp || 0, this.pc.cp || 0); if (cp > T.cp) { for (let i = T.cp; i < cp; i++) T.tl += Math.max(7, 15.4 - i * .4); T.cp = cp; this.emit('cp', cp); this._sv = 1; } }
    if (this._sv) { this._sv = 0; this.save(true); }
    // --- bitiş
    if (both && !this._fe) this._fe = this.t + .9; if (both && this.t >= this._fe) return this._finish(true); const late = m.fin || p.fin ? 2.5 : 0; if (this.t > T.tl + late && !both) this._finish(!!this.def.endless);
  }
  _finish(reached) {
    if (this.ended || this.ctx.shared.get('end')) return; const T = this.T, L = this.L, G = L.goal, avg = Math.round(this.avg), now = this.goalNow, ok = reached && (G.k === 't' || G.k === 'e' || now >= G.n), dist = (this.me.s + this.pt.s) / 2; let stars = 0, title, text;
    if (this.def.endless) { const km = dist / 1000; stars = km >= 12 ? 3 : km >= 7 ? 2 : km >= 3 ? 1 : 0; title = `${km.toFixed(1).replace('.', ',')} km`; text = stars === 3 ? 'Gece size yetmedi.' : 'Bir sonraki sürüşte daha uzağa.'; }
    else if (ok) stars = 1 + (avg >= L.bond2 ? 1 : 0) + (this.hearts >= L.heart3 ? 1 : 0); else if (!reached) { title = 'Süre doldu'; const kalan = Math.max(0, L.def.len - Math.min(this.me.s, this.pt.s)); text = kalan < 400 ? `Bitişe yalnızca ${Math.max(10, Math.round(kalan / 10) * 10)} metre kalmıştı!` : 'Yan yana kalın, nitroyu birlikte ateşleyin.'; } else { title = 'Hedef tutmadı'; text = G.k === 'h' ? `${G.n} kalpten ${now} tanesini topladınız.` : G.k === 'n' ? `${G.n} kıl payı geçişten ${now} tanesi oldu.` : G.k === 'g' ? `${G.n} ikiz kapıdan ${now} tanesini birlikte geçtiniz.` : `Ortalama bağınız %${now} oldu, hedef %${G.n}.`; }
    const f = n => Math.round(n).toLocaleString('tr-TR'), st = [{ label: 'Ortalama bağ', value: '%' + avg }, { label: 'Kalpler', value: this.def.endless ? f(this.hearts) : `${this.hearts}/${L.hearts}` }, { label: 'Kıl payı', value: f(this.near) }, { label: 'Ortak nitro', value: f(T.nn) }]; if (T.pg) st.push({ label: 'İkiz kapı', value: f(T.pg) }); st.push(this.def.endless ? { label: 'Süre kapısı', value: f(T.cp) } : { label: 'Süre', value: `${f(this.t)} sn` });
    const sc = T.sc + (ok && !this.def.endless ? Math.max(0, T.tl - this.t) * 60 + avg * 20 : 0); this.save(true); this.ctx.shared.set('end', { win: this.def.endless ? stars > 0 : ok, stars, score: Math.round(sc), sync: avg, stats: st.slice(0, 6), title, text, extra: { dist: Math.round(dist) } });
  }
  _end(r) { if (this.ended) return; this.ended = true; this.result = r; this.emit('end', r); }

  // ---------- ağ ----------
  _net() {
    const m = this.me, T = this.T, x = this.ctx, fl = (m.brake ? 1 : 0) | (m.ghost > 0 ? 2 : 0) | (m.spin > 0 ? 4 : 0) | (m.boost > 0 ? 8 : 0) | (m.slip > .5 ? 16 : 0);
    x.state('c', [r2(this.t), r2(m.s), r2(m.x), r2(m.v), r2(m.vx), r2(m.y), fl]); if (x.isHost) x.state('t', [r2(this.t), r2(T.b), T.br, r2(T.rp), Math.round(T.sc), r2(T.nt), T.ni, r2(T.nu), r2(T.ba), r2(T.bt), T.pg, T.dj, r2(T.tl), T.cp, T.pf, T.nn]);
    if (this.t - this.saveAt > .5 || this.t < this.saveAt) this.save();
  }
  save(now) { if (!this.started) return; this.saveAt = this.t; const m = this.me; this.ctx.shared.set(this.role + '.k', { s: r2(m.s), x: r2(m.x), f: m.fin, c: { ...this.c, g: [...this.c.g], j: this.c.j.slice(-12), st: r2(this.c.st || 0) } }); if (this.ctx.isHost) { const T = this.T; this.ctx.shared.set('T', { ...T, b: r2(T.b), rp: r2(T.rp), sc: Math.round(T.sc), nt: r2(T.nt), nu: r2(T.nu), ba: r2(T.ba), bt: r2(T.bt), ls: { A: [...T.ls.A], B: [...T.ls.B] } }); } void now; }
}
/** Bağın mesafeye göre varacağı değer: yan şeritte tam, iki şerit arada %82, yolun iki ucunda %60; 40 m'den sonra kopmaya gider */
export const bondAt = d => d < 5.6 ? 100 : d < 16 ? 100 - (d - 5.6) * 3.8 : d < 30 ? 60.5 - (d - 16) * 2.6 : Math.max(-12, 24 - (d - 30) * 3.4);
const LATERAL = 1.6; // yanal uzaklığın ağırlığı: şerit seçimi de bağı etkiler
const DQ = { s: 0, x: 0 };
/** Dronun ışık dairesi; saat + takım ilerlemesinden hesaplanır, iki telefonda aynı */
export function dronePos(q, i, t, R, o) { const e = clamp(Math.min(R - q.a, q.b - R) / 50); o.s = R + 5 + Math.sin(t * .9 + q.p + i * 2.6) * 9 + (1 - e) * 90; o.x = Math.sin(t * (.95 + i * .23) + q.p * 2 + i * 2.1) * 5.6; return o; }
