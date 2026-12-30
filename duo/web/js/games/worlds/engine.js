// Oyun motoru: yandan görünüşlü iki kişilik platform. Çizim, DOM ve ağ bilmez; her telefon yalnız kendi karakterini ve kendi sahip olduğu eşyayı yürütür.
// Birim: 1 kare. (x, y) = ayak ortası, y yukarı. Zamana bağlı her şey t'nin saf fonksiyonudur → otomatik oyuncu geleceği aynı kodla dener.
export const DT = 1 / 120, G = 28, RUN = 5.4, JUMP = 11.2, CJUMP = 8.3, CW = .54, CH = 1.1, BOX = .43, STUN = 5, GUARD = 6, CRUM = [.55, 3.4], SYNCW = .9;
export const opp = r => r === 'A' ? 'B' : 'A';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, smooth = k => k * k * (3 - 2 * k), appr = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
/** Karo kodları */
export const T = { AIR: 0, ROCK: 1, ONE: 2, CRUM: 3, LITE: 4, SHAD: 5, TOX: 6, THUP: 7, THDN: 8, PA: 9, PB: 10, SA: 11, SB: 12, XA: 13, XB: 14 };
const CODE = { '#': T.ROCK, '=': T.ONE, '%': T.CRUM, L: T.LITE, S: T.SHAD, T: T.TOX, '^': T.THUP, v: T.THDN, p: T.PA, q: T.PB, a: T.SA, b: T.SB, x: T.XA, y: T.XB }, CRATE = { o: 1, u: 1, w: 1, m: 1 };
const RES = new Set(['A', 'B', 'E', 'F', '*', '+', '.', ' ', ...Object.keys(CODE), ...Object.keys(CRATE), ...'123456789']);

/** Sinyal ifadesi: a&!b|c */
export function expr(s) { if (!s) return null; const or = String(s).split('|').map(p => p.split('&').map(q => { q = q.trim(); const n = q[0] === '!'; return [n ? q.slice(1) : q, n]; })); const f = sig => { for (const a of or) { let ok = true; for (const [k, n] of a) if (!!sig(k) === n) { ok = false; break; } if (ok) return true; } return false; }; f.src = or.flat().map(a => a[0]); return f; }

/** Harita metni → bölüm verisi */
export function parse(def) {
  const rows = def.m, H = rows.length, W = Math.max(...rows.map(r => r.length)), t = new Uint8Array(W * H), L = { def, W, H, t, start: {}, cps: [], exit: {}, gems: [], crates: [], objs: {}, crum: [], echo: def.echo || 0, mirror: def.mirror || [], chase: (def.chase || []).map((c, i) => ({ ...c, i, on: expr(c.on) })), boss: def.boss || null, notes: def.notes || [] };
  for (const k in def.o || {}) { const o = L.objs[k] = { k, ...def.o[k], cells: [] }; if (o.on) o.on = expr(o.on); }
  rows.forEach((r, j) => { for (let x = 0; x < r.length; x++) { const c = r[x], y = H - 1 - j; if (c === '.' || c === ' ') continue; const o = L.objs[c]; if (o && !RES.has(c)) { o.cells.push([x, y]); continue; } if (CODE[c]) { t[y * W + x] = CODE[c]; if (c === '%') L.crum.push([x, y]); } else if (c === 'A' || c === 'B') L.start[c] = [x, y]; else if (c === 'E') L.exit.A = [x, y]; else if (c === 'F') L.exit.B = [x, y]; else if (c === '*' || c === '+') L.gems.push({ x, y, who: c === '*' ? 'A' : 'B' }); else if (CRATE[c]) L.crates.push({ x, y, kind: c }); else if (c >= '1' && c <= '9') L.cps.push({ x, y, n: +c }); else throw new Error(`Tanınmayan harf “${c}” (${x},${y})`); } });
  if (def.crates) L.crates = def.crates.map(([x, y, kind]) => ({ x, y, kind })); L.cps.sort((a, b) => a.n - b.n || a.x - b.x); L.ncp = L.cps.reduce((m, c) => Math.max(m, c.n), 0); if (!L.start.A) { const c = L.cps[0]; L.start = { A: [c.x, c.y], B: [c.x + 1, c.y] }; } L.crumI = new Map(L.crum.map(([x, y], i) => [y * W + x, i])); L.fill = new Map(); L.list = Object.values(L.objs);
  for (const o of L.list) { o.cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = o.cells; if (!c.length) throw new Error(`“${o.k}” haritada yok`); o.id = 'm:' + o.k; o.x0 = Math.min(...c.map(q => q[0])); o.x1 = Math.max(...c.map(q => q[0])) + 1; o.y0 = Math.min(...c.map(q => q[1])); o.y1 = Math.max(...c.map(q => q[1])) + 1; o.w = o.x1 - o.x0; if (o.t === 'door' || o.t === 'bridge' || o.t === 'wind') for (const [x, y] of c) { const i = y * W + x; (L.fill.get(i) || L.fill.set(i, []).get(i)).push(o); } if (o.t === 'mov') { o.per = o.T || 6; o.sp = o.v || 2.4; o.len = Math.hypot(o.to[0], o.to[1]); } if (o.t === 'scale') o.d ??= 2; }
  for (const k of ['plate', 'lever', 'btn', 'sync', 'laser', 'mir', 'recv', 'rift', 'mov', 'scale', 'crush', 'bug', 'door', 'bridge', 'wind']) L[k + 's'] = L.list.filter(o => o.t === k);
  return L;
}
const DIR = { r: [1, 0], l: [-1, 0], u: [0, 1], d: [0, -1] };

/** Bir telefonun gördüğü dünya. net: {get, set, time, send} (ortak sözlük; anahtarlar dönem numarasıyla ayrılır) */
export class World {
  constructor(L, net, me, { host = me === 'A' } = {}) {
    Object.assign(this, { L, net, me, you: opp(me), host, evs: [], fx: null, t: 0 }); this.ep = net.get('ep') | 0; this.sg = {}; this.lit = {}; this.beams = []; this.hist = []; this.press = null; this.last = -1; this.acc = 0; this.rel = {}; this.yp = ''; this.shT = this.offT = this.flyT = -99; this.over = null; this.dead2 = 0;
    this.c = this.fresh(); this.p = { x: 0, y: 0, vx: 0, vy: 0, f: 1, g: true, on: true, mode: 'ok', hold: null, px: 0 }; const s = this.spawnAt(this.you); this.p.x = this.p.px = s[0]; this.p.y = s[1]; this.phist = []; this.fr = 1; this.pn = 0; this.pk = 1; this.p.hx = this.p.x; this.p.hy = this.p.y; this.M0 = [0, 0]; this.M1 = [0, 0]; this.movs = {};
    this.gs = k => this.sg[k]; this.gf = k => this.off?.has(k) ? false : this.sg[k]; this.ks = Object.create(null); this.ke = -1; this.M2 = [0, 0, 0]; /* kare içinde çöp üretmemek için kalıcı yardımcılar */
    const q = this.q_ = { c: null, id: null, ok: false, rx: 0, ry: 0, ny: 0, land: null, rid: null };
    const Y = this.yz = new Float64Array(5); /* tops() bulduğu yüzeyi buraya yazar: sol, sağ, üst, dx, dy (parametreyle taşınsa her adımda çöp olurdu) */
    this.fRide = id => { if (id === q.id && q.c.x > Y[0] - CW / 2 && q.c.x < Y[1] + CW / 2) { q.ok = true; q.rx = Y[3]; q.ry = Y[2]; } };
    this.fLand = id => { const c = q.c, y = Y[2]; if (c.x > Y[0] - CW / 2 + .04 && c.x < Y[1] + CW / 2 - .04 && c.y >= y - Y[4] - .06 && q.ny <= y + .001 && (q.land === null || y > q.land)) { q.land = y; q.rid = id; } };
    this.sRide = id => { const c = q.c; if (id === c.ride && c.x > Y[0] - .3 && c.x < Y[1] + .3) { q.ok = true; q.rx = Y[3]; c.y = Y[2]; } }; this.sLand = id => { const c = q.c, y = Y[2]; if (c.x > Y[0] - .25 && c.x < Y[1] + .25 && c.y >= y - Y[4] - .06 && q.ny <= y + .001 && (q.land === null || y > q.land)) { q.land = y; q.rid = id; } }; this.crates = []; this.reset(true); this.idle = 0;
  }
  fresh() { const [x, y] = this.spawnAt(this.me); return { x, y, vx: 0, vy: 0, f: 1, g: true, mode: 'ok', ride: null, coy: 0, buf: 0, drop: 0, hold: null, age: 0, jh: false, px: x, cut: false, lx: x, why: '' }; }
  S(k) { if (this.ke !== this.ep) { this.ke = this.ep; this.ks = Object.create(null); } return this.net.get(this.ks[k] ||= this.ep + ':' + k); }
  put(k, v) { this.net.set(this.ep + ':' + k, v); }
  emit(e, x) { this.evs.push([e, x]); }
  cpOf(r) { return this.net.get('k.' + r) | 0; }
  get cp() { return Math.min(this.cpOf('A'), this.cpOf('B')); }
  spawnAt(r) { const n = this.cpOf(r), L = this.L; if (!n) { const s = L.start[r]; return [s[0] + .5, s[1]]; } const c = L.cps.filter(q => q.n === n), q = c.length > 1 ? c[r === 'A' ? 0 : c.length - 1] : c[0]; return [q.x + .5 + (c.length > 1 ? 0 : r === 'A' ? -.22 : .22), q.y]; }
  /** Yeni dönem: bütün düzenekler başa döner */
  reset(first) { this.ep = this.net.get('ep') | 0; if (!first && this.cpOf(this.me) > this.cp) this.net.set('k.' + this.me, this.cp); for (const o of [...this.L.movs, ...this.L.scales]) this.movs[o.k] = { p: 0, t: this.t, to: 0 }; this.crates = this.L.crates.map((q, i) => { const s = this.S('c.' + i); return { i, id: 'c:' + i, kind: q.kind, buf: [], x: s ? s[0] : q.x + .5, y: s ? s[1] : q.y, vx: 0, vy: 0, hold: s ? s[2] || null : null, own: s ? s[3] : 'A', s: s ? s[4] | 0 : 0, ride: null, rest: true, dead: 0, sx: 0, sy: 0 }; }); this.press = null; this.hist.length = 0; this.phist.length = 0; if (this.c) this.c.hold = null; for (const o of [...this.L.doors, ...this.L.bridges]) this.movs[o.k] = { p: 0, t: this.t - 9, to: 0 }; this.signals(this.t); for (const o of this.L.list) { const m = this.movs[o.k]; if (m) { const v = this.target(o); m.p = m.to = v; } } if (!first) { Object.assign(this.c, this.fresh()); this.emit('reset'); } }

  // ───────── sinyaller ─────────
  sig(k) { return this.sg[k]; }
  signals(t) {
    const L = this.L, sg = this.sg, pr = (this.S('p.A') || '') + (this.S('p.B') || ''), n = {}; for (const c of pr) n[c] = (n[c] || 0) + 1; const yp = this.S('p.' + this.you) || ''; if (yp !== this.yp) { for (const k of this.yp) if (!yp.includes(k)) this.rel[k] = t; this.yp = yp; }
    for (const o of L.list) { const k = o.k; let v; switch (o.t) { case 'plate': v = (n[k] || 0) >= (o.w2 || 1); break; case 'lever': case 'mir': v = !!this.S('v.' + k); break; case 'btn': { const s = this.S('v.' + k); v = s != null && t < s + o.T && t > s - 1; break; } case 'sync': v = this.S('v.' + k) != null; break; case 'recv': v = !!this.lit[k]; break; case 'bug': v = this.stunned(o, t); break; default: continue; } if (o.keep && !v && this.S('l.' + k)) v = true; if (o.lag) { if (v) o.on1 = t; else if (o.on1 != null && t >= o.on1 && t - o.on1 < o.lag) v = true; } if (!!sg[k] !== v) { sg[k] = v; this.emit('sig', { k, o, v }); } if (o.keep && v && this.host && !this.S('l.' + k)) this.put('l.' + k, 1); }
    const bs = this.S('bs'), h = (bs || [0])[0], az = !!(L.boss && bs && h < L.boss.hits.length && t - bs[1] > (L.boss.guard ?? GUARD)); if (az && !sg.az) this.emit('az'); sg.az = az; for (let i = 1; i <= 5; i++) sg['h' + i] = h >= i; const cp = this.cp; for (let i = 1; i <= L.ncp; i++) sg['cp' + i] = cp >= i; sg.first = true;
  }
  target(o) { if (o.t === 'scale') { const a = this.S('p.A') || '', b = this.S('p.B') || '', q = this.L.objs[o.with].k; let n = 0; for (let i = 0; i < a.length; i++) n += a[i] === o.k ? 1 : a[i] === q ? -1 : 0; for (let i = 0; i < b.length; i++) n += b[i] === o.k ? 1 : b[i] === q ? -1 : 0; return clamp(n * .5 + .5, 0, 1); } return o.on ? (o.on(this.gs) ? 1 : 0) : o.t === 'mov' ? 0 : 1; }
  rate(o) { return o.t === 'door' ? (o.sp || 3.2) : o.t === 'bridge' ? 2.6 : o.t === 'scale' ? 1.9 / o.d : o.sp / o.len; }
  drive(t) { for (const o of this.L.list) { const m = this.movs[o.k]; if (!m || (o.t === 'mov' && !o.on)) continue; const v = this.target(o); if (v !== m.to) { m.p = this.prog(o, t); m.t = t; m.to = v; this.emit(v > .5 ? 'on' : 'off', { o }); } } }
  /** 0..1 ilerleme (kapı açıklığı, asansör konumu) */
  prog(o, t) { const m = this.movs[o.k], d = Math.max(0, t - m.t) * this.rate(o); return appr(m.p, m.to, d); }
  movPos(o, t, r = [0, 0]) { let p; if (o.t === 'scale') { r[0] = o.x0; r[1] = o.y0 + 1 - this.prog(o, t) * o.d; return r; } if (o.on) p = this.prog(o, t); else { const T = o.per; let k = ((t + (o.ph || 0) * T) % T + T) % T / T; k = k < .5 ? k * 2 : 2 - k * 2; p = smooth(clamp((k - .08) / .84, 0, 1)); } r[0] = o.x0 + o.to[0] * p; r[1] = o.y0 + 1 + o.to[1] * p; return r; }
  doorOpen(o, t) { return this.prog(o, t) > .55; }
  bridgeOn(o, t) { return this.prog(o, t) > .35; }
  stunned(o, t) { const s = this.S('b.' + o.k); return !!s && t >= s[0] - .3 && t < s[0] + STUN; }
  bugPos(o, t, r = [0, 0, 0]) { const s = this.S('b.' + o.k); let q = t; if (s) q = t < s[0] + STUN ? Math.min(t, s[0]) - s[1] : t - s[1] - STUN; const T = o.T || 5; let k = ((q + (o.ph || 0) * T) % T + T) % T / T, dir = k < .5 ? 1 : -1; k = k < .5 ? k * 2 : 2 - k * 2; r[0] = o.x0 + .5 + o.to[0] * k; r[1] = o.y0 + o.to[1] * k; r[2] = dir * Math.sign(o.to[0] || 1); return r; }
  /** Ezici: 0 yukarıda … 1 yerde; [açıklık, uyarı] */
  crushAt(o, t, r = [0, 0]) { r[1] = 0; r[0] = this.crushK(o, t, r); return r; }
  crushK(o, t, r) { const T = o.T || 3.2, k = ((t + (o.ph || 0) * T) % T + T) % T / T; if (o.on && !o.on(this.gf)) return 0; if (k < .42) return 0; if (k < .55) { r[1] = (k - .42) / .13; return 0; } if (k < .6) { r[1] = 1; return ((k - .55) / .05) ** 2; } return k < .74 ? 1 : 1 - smooth((k - .74) / .26); }
  laserOn(o, t) { if (o.on && !o.on(this.gs)) return 0; if (!o.T) return 1; const k = ((t + (o.ph || 0) * o.T) % o.T + o.T) % o.T / o.T, d = o.duty || .5; return k < d ? 1 : k > 1 - .5 / o.T ? .3 : 0; }
  crumbled(i, t) { if (this.pl) return false; const s = this.S('r.' + i); return s != null && t > s + CRUM[0] - (this.mg || 0) && t < s + CRUM[1] + (this.mg || 0); }
  windOn(o) { return !o.on || o.on(this.gs); }
  chaseAt(c, t) { const s = this.S('ch.' + c.i); if (s == null) return null; if (c.cp && this.cp >= c.cp) return null; const d = Math.sign(c.to - c.from); return c.from + d * Math.min(Math.abs(c.to - c.from), Math.max(0, t - s - (c.wait ?? 1.2)) * c.v); }

  // ───────── katılık ─────────
  mirX(cx, cy) { for (const m of this.L.mirror) if (cx >= m[0] && cx <= m[2] && cy >= m[1] && cy <= m[3]) return m[0] + m[2] - cx; return null; }
  /** Karakter/ışın/eşya için dolu kare mi. w: 'A' | 'B' | 'o' (eşya) */
  solid(cx, cy, w, t, m) {
    const L = this.L; if (cx < 0 || cx >= L.W) return true; if (cy < 0 || cy >= L.H) return false; const i = cy * L.W + cx, k = L.t[i]; if (k === T.ROCK) return true;
    if (k) { if (w === 'A' ? k === T.LITE || k === T.SA || k === T.XA : w === 'B' ? k === T.SHAD || k === T.SB || k === T.XB : k === T.LITE || k === T.SHAD || k === T.THUP || k === T.PA || k === T.PB) return true; }
    const f = L.fill.get(i); if (f) for (const o of f) if (o.t === 'door' && !this.doorOpen(o, t)) return true;
    if (!m && w !== 'o' && L.mirror.length) { const x = this.mirX(cx, cy); if (x !== null && x !== cx) return this.solid(x, cy, w, t, 1); } return false;
  }
  /** Tek yönlü üst yüzey */
  oneway(cx, cy, w, t, m) { const L = this.L; if (cx < 0 || cy < 0 || cx >= L.W || cy >= L.H) return false; const i = cy * L.W + cx, k = L.t[i]; if (k === T.ONE) return true; if (k === T.CRUM) return !this.crumbled(L.crumI.get(i), t); const f = L.fill.get(i); if (f) for (const o of f) if (o.t === 'bridge' && (!o.who || o.who === w) && this.bridgeOn(o, t)) return true; if (!m && L.mirror.length && w !== 'o') { const x = this.mirX(cx, cy); if (x !== null && x !== cx) return this.oneway(x, cy, w, t, 1); } return false; }
  /** Hareketli üst yüzeyler: platform, sandık, partnerin başı, yankılar. f(id); ölçüleri this.yz'de: [x0, x1, y, dx, dy] */
  tops(t, dt, self, f, nr = 1e3) {
    const Y = this.yz, a = this.M0, b = this.M1; for (const o of this.L.movs) { if (Math.abs(self.x - o.x0 - o.w / 2) > Math.abs(o.to[0]) + o.w / 2 + nr) continue; this.movPos(o, t - dt, a); this.movPos(o, t, b); Y[0] = b[0]; Y[1] = b[0] + o.w; Y[2] = b[1]; Y[3] = b[0] - a[0]; Y[4] = b[1] - a[1]; f(o.id); } for (const o of this.L.scales) { this.movPos(o, t - dt, a); this.movPos(o, t, b); Y[0] = b[0]; Y[1] = b[0] + o.w; Y[2] = b[1]; Y[3] = 0; Y[4] = b[1] - a[1]; f(o.id); }
    for (const q of this.crates) if (q !== self && !q.hold && !q.dead && !(Math.abs(q.x - self.x) >= nr)) { Y[0] = q.x - BOX; Y[1] = q.x + BOX; Y[2] = q.y + BOX * 2; Y[3] = q.fx || 0; Y[4] = q.fy || 0; f(q.id); }
    if (self === this.c || self?.char) { const p = this.p; if (p.on && p.g && p.mode === 'ok' && !this.noP && !(Math.abs(p.x - self.x) >= nr)) { const k = this.pk, x = p.hx + (p.x - p.hx) * k, y = p.hy + (p.y - p.hy) * k, n = this.pn; Y[0] = x - .32; Y[1] = x + .32; Y[2] = y + CH; Y[3] = n ? (p.x - p.hx) / n : 0; Y[4] = n ? (p.y - p.hy) / n : 0; f('P'); } if (this.L.echo) for (const h of [this.hist, this.phist]) { const e = this.echoAt(h, t); if (e && e[2]) { const q = this.echoAt(h, t - dt) || e; Y[0] = e[0] - .32; Y[1] = e[0] + .32; Y[2] = e[1] + CH; Y[3] = Math.abs(e[0] - q[0]) < .4 ? e[0] - q[0] : 0; Y[4] = 0; f(h === this.hist ? 'E' : 'F'); } } }
  }
  echoAt(h, t) { if (!this.L.echo || !h.length) return null; const q = t - this.L.echo; if (q < h[0][3]) return null; let i = h.length - 1; while (i > 0 && h[i][3] > q) i--; const a = h[i], b = h[i + 1]; if (!b || Math.abs(b[0] - a[0]) > 1.5) return a; const k = clamp((q - a[3]) / (b[3] - a[3] || 1), 0, 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2], q]; }
  wind(x, y) { const f = this.L.fill.get((y | 0) * this.L.W + (x | 0)); if (f) for (const o of f) if (o.t === 'wind' && this.windOn(o)) return o.f; return null; }
  boxFree(x, y, w, t, hw = CW / 2, hh = CH) { for (let cy = Math.floor(y + .03); cy <= Math.floor(y + hh - .03); cy++) for (let cx = Math.floor(x - hw + .01); cx <= Math.floor(x + hw - .01); cx++) if (this.solid(cx, cy, w, t)) return false; return true; }

  // ───────── karakter adımı (yan etkisiz; olayları out'a yazar) ─────────
  step(c, inp, t, w = this.me, out = null) {
    const dt = DT, load = !!c.hold; c.age += dt; c.px = c.x;
    if (c.mode === 'held') { const p = this.p; c.x = p.x; c.y = p.y + CH + .12; c.vx = c.vy = 0; c.g = false; c.f = p.f; if (inp.jp) { c.mode = 'ok'; c.vy = JUMP * .8; c.drop = .15; out?.('free'); } return null; }
    if (c.mode !== 'ok') return null; const sp = load ? 4.7 : RUN;
    c.buf = inp.jp ? .14 : c.buf - dt; c.drop -= dt; if (c.lock > 0) c.lock -= dt; c.dn = inp.down && !c.hold && c.g && Math.abs(inp.x) < .3 ? (c.dn || 0) + dt : 0;
    // bindiği yüzey
    const Q = this.q_; let rx = 0, ry = null; if (c.ride) { Q.c = c; Q.id = c.ride; Q.ok = false; this.tops(t, dt, c, this.fRide, 3); if (Q.ok) { rx = Q.rx; ry = Q.ry; } if (!Q.ok || !this.boxFree(c.x, ry, w, t)) { c.ride = null; ry = null; } }
    const wn = this.wind(c.x, c.y + .5), tx = inp.x * sp + (wn ? wn[0] : 0); if (Math.abs(inp.x) > .3) c.f = inp.x > 0 ? 1 : -1;
    const over = !c.g && Math.abs(c.vx) > sp + .2 && Math.sign(c.vx) === Math.sign(tx || c.vx) && !(wn && wn[0]); if (c.flew && !c.g && Math.abs(inp.x) < .25 && !(wn && wn[0])) { /* fırlatılan dokunmazsa yayını tamamlar */ } else { const back = c.vx * tx < 0; /* yön değiştirirken daha sert tutunur: dönüş hemen hissedilir */ c.vx = appr(c.vx, tx, (c.g ? back ? 120 : inp.x ? 64 : 78 : over ? 5 : back ? 58 : 42) * dt); }
    if (c.buf > 0 && c.coy > 0) { c.vy = load ? CJUMP : JUMP; c.coy = c.buf = 0; c.g = false; c.ride = null; ry = null; c.cut = true; c.jh = true; out?.('jump'); } else if (c.cut && !inp.jump && c.vy > 0) { c.vy *= .5; c.cut = false; } if (c.vy <= 0) c.cut = false;
    // yatay
    let nx = c.x + c.vx * dt + rx; const y0 = Math.floor(c.y + .03), y1 = Math.floor(c.y + CH - .03), hw = CW / 2; if (nx !== c.x) { const s = nx > c.x ? 1 : -1, cx = Math.floor(nx + s * hw), was = Math.floor(c.x + s * (hw - .001)); if (cx !== was || cx < 0 || cx >= this.L.W) for (let cy = y0; cy <= y1; cy++) if (this.solid(cx, cy, w, t)) { if (cy === y0 && c.jh && !c.g && c.vy < 2.5 && c.vx * s > .5 && cy + 1 - c.y < .2 && this.boxFree(nx, cy + 1, w, t)) { c.y = cy + 1.001; if (c.vy < 0) c.vy = 0; break; } /* kenara kıl payı yetişen ayak tutunur */ nx = s > 0 ? cx - hw - .001 : cx + 1 + hw + .001; if (Math.abs(nx - c.x) > .2) nx = c.x; c.vx = 0; break; } } c.x = nx;
    // dikey
    const g0 = c.g; c.g = false; let ny; if (c.ride && ry !== null) { ny = ry; c.vy = 0; c.g = true; if (inp.down && inp.jp) { c.drop = .2; c.ride = null; c.g = false; } }
    if (!c.g) {
      if (wn && wn[1] > 0) c.vy = c.vy < wn[1] ? Math.min(wn[1], c.vy + 34 * dt) : Math.max(wn[1], c.vy - G * dt); else c.vy = Math.max(wn && wn[1] < 0 ? -18 : -14.5, c.vy - (G + (wn && wn[1] < 0 ? 20 : 0)) * dt); ny = c.y + c.vy * dt; const a = Math.floor(c.x - hw + .01), b = Math.floor(c.x + hw - .01);
      if (c.vy <= 0) {
        const cy = Math.floor(ny - .001); let land = null, tile = 0; if (cy + 1 <= c.y + .011) for (let cx = a; cx <= b; cx++) { if (this.solid(cx, cy, w, t)) { land = cy + 1; tile = 2; } else if (c.drop <= 0 && this.oneway(cx, cy, w, t)) { land = cy + 1; tile = Math.max(tile, 1); const i = this.L.crumI.get(cy * this.L.W + cx); if (i !== undefined) out?.('crum', i); } }
        let rid = null; if (c.drop <= 0) { Q.c = c; Q.ny = ny; Q.land = land; Q.rid = null; this.tops(t, dt, c, this.fLand, 3); if (Q.rid !== null) { land = Q.land; rid = Q.rid; tile = 0; } }
        if (land !== null) { if (tile === 1 && inp.down && (inp.jp || c.dn > .3 && this.softBelow(c.x, cy, w, t))) { c.drop = .2; c.dn = 0; } else { ny = land; if (!g0) out?.('land', c.vy); c.flew = 0; c.jh = false; c.vy = 0; c.g = true; c.ride = rid; } }
      } else { const cy = Math.floor(ny + CH); let hit = false; for (let cx = a; cx <= b; cx++) if (this.solid(cx, cy, w, t)) hit = true; if (hit && a !== b && this.solid(a, cy, w, t) !== this.solid(b, cy, w, t)) { /* baş köşeye kıl payı değdiyse yana kayıp yoluna devam eder */ const L_ = this.solid(a, cy, w, t), ov = L_ ? a + 1 - (c.x - hw) : c.x + hw - b, x = L_ ? a + 1 + hw + .002 : b - hw - .002; if (ov < .2 && this.boxFree(x, ny, w, t)) { c.x = x; hit = false; } } if (hit) { ny = Math.min(cy - CH - .001, c.y + .02); if (ny < c.y - .3) ny = c.y; c.vy = 0; } }
    } c.y = ny; c.coy = c.g ? .11 : c.coy - dt;
    return this.harm(c, w, t);
  }
  /** Aşağıya bırakınca basacak sağlam bir yer var mı (çubuğu dalgınlıkla aşağıda tutan zehre düşmesin) */
  softBelow(x, y, w, t) { const L = this.L, cx = Math.floor(x); for (let q = y - 1; q >= Math.max(0, y - 9); q--) { const k = L.t[q * L.W + cx]; if (k === T.TOX || k === T.LITE && w === 'B' || k === T.SHAD && w === 'A' || k === T.THUP || k === T.PA || k === T.PB) return false; if (this.solid(cx, q, w, t) || this.oneway(cx, q, w, t)) return true; } return false; }
  /** Bu anda ölümcül bir şeye değiyor mu → neden */
  harm(c, w, t, only) {
    const L = this.L; if (c.y < -1.6) return 'fall'; const x0 = c.x - .19, x1 = c.x + .19, y0 = c.y + .06, y1 = c.y + CH - .12; 
    for (let cy = Math.floor(y0); cy <= Math.floor(y1); cy++) for (let cx = Math.floor(x0); cx <= Math.floor(x1); cx++) { const k = this.tileHarm(cx, cy, w, t, x0, x1, y0, y1); if (k) return k; if (L.mirror.length) { const m = this.mirX(cx, cy); if (m !== null) { const q = this.tileHarm(m, cy, w, t, x0, x1, y0, y1); if (q && q !== 'door') return 'twin'; } } }
    if (!only) return this.harmT(x0, x1, y0, y1, w, t); return null;
  }
  tileHarm(cx, cy, w, t, x0, x1, y0, y1) { const L = this.L; if (cy < 0 || cy >= L.H || cx < 0 || cx >= L.W) return null; const k = L.t[cy * L.W + cx], u = y0 - cy; if (k === T.LITE && w === 'B' && u < .8) return 'L'; if (k === T.SHAD && w === 'A' && u < .8) return 'S'; if (k === T.TOX && u < .8) return 'T'; if ((k === T.THUP || (k === T.PA && w === 'A') || (k === T.PB && w === 'B')) && u < .55 && x1 > cx + .14 && x0 < cx + .86) return '^'; if (k === T.THDN && y1 - cy > .45 && x1 > cx + .14 && x0 < cx + .86) return '^'; const f = L.fill.get(cy * L.W + cx); if (f) for (const o of f) if (o.t === 'door' && !this.doorOpen(o, t) && x1 > cx + .1 && x0 < cx + .9) return 'door'; return null; }
  harmT(x0, x1, y0, y1, w, t) {
    const L = this.L; for (const o of L.crushs) { if (x1 <= o.x0 + .06 || x0 >= o.x1 - .06) continue; const e = this.crushAt(o, t, this.M0)[0] * o.d; if (e > .05 && x1 > o.x0 + .06 && x0 < o.x1 - .06 && y1 > o.y0 - e + .06 && y0 < o.y1) return 'crush'; }
    for (const o of L.bugs) { if (o.hurts && o.hurts !== w || Math.abs(x0 + .19 - o.x0 - .5) > Math.abs(o.to[0]) + 1 || this.stunned(o, t)) continue; const M = this.bugPos(o, t, this.M2), bx = M[0], by = M[1]; if (x1 > bx - .3 && x0 < bx + .3 && y1 > by + .05 && y0 < by + .62) return 'bug'; }
    for (const b of this.beams) { if (b.col === w) continue; const h = .07; if (x1 > Math.min(b.x0, b.x1) - h && x0 < Math.max(b.x0, b.x1) + h && y1 > Math.min(b.y0, b.y1) - h && y0 < Math.max(b.y0, b.y1) + h && this.laserOn(b.o, t) >= 1) return 'laser'; }
    for (const c of L.chase) { const f = this.chaseAt(c, t); if (f === null) continue; const up = c.dir === 'up', s = Math.sign(c.to - c.from), q = up ? (s > 0 ? y0 : y1) : s > 0 ? x0 + .1 : x1 - .1; if ((q - f) * s < 0 && (!c.x || (x1 > c.x[0] && x0 < c.x[1])) && (!c.y || (y1 > c.y[0] && y0 < c.y[1]))) return 'chase'; }
    if (L.boss) for (const a of this.attacks(t)) if (a.on && a.col !== w && x1 > a.x0 && x0 < a.x1 && y1 > a.y0 && y0 < a.y1) return 'boss'; return null;
  }
  /** Bekçi saldırıları: [{x0,x1,y0,y1,col,on,k}] t'nin saf fonksiyonu */
  attacks(t) {
    const B = this.L.boss, s = this.S('bs'), out = []; if (!B || !s || s[0] >= B.hits.length) return out; const P = B.atk[Math.min(s[0], B.atk.length - 1)], T = P.T, q = t - s[1] - 1.5; if (q < 0) return out; const k = q % T;
    for (const a of P.l) { const u = k - a.at; if (u < 0) continue; if (a.k === 'rain') { if (u > 1.9) continue; const top = B.top, y = u < 1 ? top : top - (u - 1) * (u - 1) * 28; if (u < 1 || y > B.floor - .6) for (const x of a.x) out.push({ k: 'rain', x0: x + .12, x1: x + .88, y0: Math.max(B.floor, y), y1: Math.max(B.floor, y) + 1, on: u >= 1 && y > B.floor - .2, w: Math.min(1, u), col: a.col, x, y }); } else if (a.k === 'wave') { const v = a.v || 5.2, L = B.x1 - B.x0; if (u < .8) { out.push({ k: 'wave', x0: a.dir > 0 ? B.x0 : B.x1 - .6, x1: a.dir > 0 ? B.x0 + .6 : B.x1, y0: B.floor, y1: B.floor + .7, on: false, w: u / .8, col: a.col, dir: a.dir }); continue; } const d = (u - .8) * v; if (d > L) continue; const x = a.dir > 0 ? B.x0 + d : B.x1 - d; out.push({ k: 'wave', x0: x - .3, x1: x + .3, y0: B.floor, y1: B.floor + .7, on: true, w: 1, col: a.col, dir: a.dir }); } else if (a.k === 'beam') { const dur = a.dur || 1; if (u > 1 + dur) continue; const hz = a.y !== undefined; out.push({ k: 'beam', x0: hz ? B.x0 : a.x + .22, x1: hz ? B.x1 : a.x + .78, y0: hz ? a.y + .3 : B.floor, y1: hz ? a.y + .7 : B.top, on: u >= 1, w: Math.min(1, u), col: a.col, hz }); } } return out;
  }

  // ───────── ışınlar ─────────
  bodyAt(cx, cy, col) { const hit = (x, y) => Math.abs(x - cx - .5) < .5 && y < cy + .56 && y + CH > cy + .44; const c = this.c, p = this.p; if (this.me === col ? c.mode === 'ok' && hit(c.x, c.y) : p.on && p.mode === 'ok' && hit(p.x, p.y)) return true; if (this.L.echo) { const e = this.echoAt(this.me === col ? this.hist : this.phist, this.t); if (e && hit(e[0], e[1])) return true; } return false; }
  trace(t) {
    const L = this.L; if (!L.lasers.length) return; const lit = {}, out = []; for (const o of L.lasers) { if (o.on && !o.on(this.gs)) continue; for (const [sx, sy] of o.cells) { let [dx, dy] = DIR[o.dir], cx = sx, cy = sy, x0 = sx + .5, y0 = sy + .5, n = 0; const col = o.col || 'w', on = this.laserOn(o, t); for (;;) { cx += dx; cy += dy; if (++n > 90) break; const end = (k = .5) => out.push({ o, col, x0, y0, x1: cx + .5 - dx * k, y1: cy + .5 - dy * k, dx, dy }); if (cx < 0 || cy < 0 || cx >= L.W || cy >= L.H) { end(-3); break; } const k = L.t[cy * L.W + cx]; if (k === T.ROCK || k === T.CRUM && !this.crumbled(L.crumI.get(cy * L.W + cx), t)) { end(); break; } const f = L.fill.get(cy * L.W + cx); if (f && f.some(q => q.t === 'door' && !this.doorOpen(q, t) || q.t === 'bridge' && dy && this.bridgeOn(q, t))) { end(); break; }
      if (col !== 'w' && this.bodyAt(cx, cy, col)) { if (col === this.you && this.p.on) this.shT = t; end(dy < 0 ? .8 : .15); break; } const rc = L.recvs.find(q => q.cells.some(c => c[0] === cx && c[1] === cy)); if (rc) { end(0); if (on >= 1 && (!rc.col || rc.col === col)) lit[rc.k] = 1; break; }
      let s = 0; const mr = L.mirs.find(q => q.cells.some(c => c[0] === cx && c[1] === cy)); if (mr) s = this.sg[mr.k] !== !!mr.s ? 1 : 2; else { const q = this.crates.find(q => !q.dead && Math.abs(q.x - cx - .5) < .5 && Math.abs(q.y + (q.hold ? .4 : BOX) - cy - .5) < .5); if (q) { if (q.kind === 'm') s = q.s ? 1 : 2; else { end(.4); break; } } }
      if (s) { end(0); x0 = cx + .5; y0 = cy + .5; [dx, dy] = s === 1 ? [dy, dx] : [-dy, -dx]; } } } } // 1: “/”, 2: “\”
    this.beams = out; this.lit = lit;
  }

  // ───────── eşyalar ─────────
  carry(i) { const q = this.crates[i]; this.put('c.' + i, [r2(q.x), r2(q.y), q.hold || 0, q.own, q.s, r2(this.t)]); }
  /** Partnerin yürüttüğü eşyanın canlı konumu */
  crateState(i, x, y, pt) { const q = this.crates[i]; if (!q || q.own === this.me || pt <= (q.ct || 0)) return; const b = q.buf; if (b.length && pt <= b.at(-1)[2]) return; b.push([x, y, pt]); if (b.length > 14) b.shift(); q.nx = x; q.ny = y; q.mv = this.t; }
  /** Partnerin eşyası bu karede nerede olmalı */
  crateGoal(q, dt) { const b = q.buf, z = this.pq ?? this.t; if (!b.length) { const f = 1 - Math.exp(-17 * dt); q.gx = q.x + (q.nx - q.x) * f; q.gy = q.y + (q.ny - q.y) * f; return; } while (b.length > 1 && b[1][2] <= z) b.shift(); const a = b[0], n = b[1], k = n ? clamp((z - a[2]) / (n[2] - a[2]), 0, 1) : 0, x = n ? a[0] + (n[0] - a[0]) * k : a[0], y = n ? a[1] + (n[1] - a[1]) * k : a[1], f = Math.hypot(x - q.x, y - q.y) > .5 ? 1 - Math.exp(-14 * dt) : 1; q.gx = q.x + (x - q.x) * f; q.gy = q.y + (y - q.y) * f; }
  /** ride zinciri id'ye varıyor mu (sandığın üstünden kefeye basmak gibi) */
  rides(rd, id) { for (let i = 0; i < 4 && rd; i++) { if (rd === id) return true; if (!rd.startsWith('c:')) return false; rd = this.crates[+rd.slice(2)]?.ride; } return false; }
  /** Eşya durdu mu (iki telefonda da) */
  still(q) { return !q.hold && !q.dead && q.rest && !(this.t - q.mv < .25); }
  /** Ağdan gelen eşya kaydı */
  onCrate(i, v) { const q = this.crates[i]; if (!q || !v) return; if (q.hold === this.me && v[2] !== this.me) { this.c.hold = null; } q.hold = v[2] || null; q.own = v[3]; q.s = v[4] | 0; q.rest = true; q.ct = v[5] || 0; if (q.own !== this.me) { q.nx = v[0]; q.ny = v[1]; q.buf.length = 0; q.buf.push([v[0], v[1], q.ct]); if (Math.hypot(v[0] - q.x, v[1] - q.y) > 2.5) { q.x = v[0]; q.y = v[1]; } } q.dead = 0; if (q.hold === this.me && this.c.mode === 'ok') this.c.hold = 'c' + i; }
  stepCrate(q, t) {
    const dt = DT; q.fx = q.fy = 0; if (q.dead) { q.dead -= dt; if (q.dead <= 0) { const s = this.L.crates[q.i]; q.dead = 0; q.x = s.x + .5; q.y = s.y; q.vx = q.vy = 0; q.ride = null; q.rest = true; this.carry(q.i); this.emit('crateback', { q }); } return; } const ox = q.x, oy = q.y;
    let rx = 0; if (q.ride) { const Q = this.q_; Q.c = q; Q.ok = false; this.tops(t, dt, q, this.sRide, 3); if (Q.ok) rx = Q.rx; else q.ride = null; }
    const wn = this.wind(q.x, q.y + .4); q.vx = appr(q.vx, wn && !q.ride ? wn[0] * 1.2 : 0, (q.vy === 0 ? 45 : 2) * dt); let nx = q.x + q.vx * dt + rx; const s = nx > q.x ? 1 : -1, cx = Math.floor(nx + s * BOX * .92); if (nx !== q.x) for (let cy = Math.floor(q.y + .05); cy <= Math.floor(q.y + .78); cy++) if (this.solid(cx, cy, 'o', t)) { nx = s > 0 ? cx - BOX * .92 - .001 : cx + 1 + BOX * .92 + .001; if (Math.abs(nx - q.x) > .25) nx = q.x; if (Math.abs(q.vx) > 3) this.emit('bonk', { q }); q.vx *= -.15; break; } q.x = nx;
    if (!q.ride) { q.vy = wn && wn[1] > 0 ? Math.min(wn[1], q.vy + 34 * dt) : Math.max(-14.5, q.vy - G * dt); let ny = q.y + q.vy * dt, land = null, rid = null; const a = Math.floor(q.x - BOX * .8), b = Math.floor(q.x + BOX * .8); if (q.vy <= 0) { const cy = Math.floor(ny - .001); if (cy + 1 <= q.y + .011) for (let cx = a; cx <= b; cx++) if (this.solid(cx, cy, 'o', t) || this.oneway(cx, cy, 'o', t)) land = cy + 1; { const Q = this.q_; Q.c = q; Q.ny = ny; Q.land = land; Q.rid = null; this.tops(t, dt, q, this.sLand, 3); land = Q.land; rid = Q.rid; } if (land !== null) { ny = land; if (q.vy < -3) this.emit('thud', { q }); q.vy = 0; q.ride = rid; } } else { const cy = Math.floor(ny + BOX * 2); for (let cx = a; cx <= b; cx++) if (this.solid(cx, cy, 'o', t)) { ny = q.y; q.vy = 0; } } q.y = ny; }
    if (q.vy === 0 && Math.abs(q.vx) < .3 && !rx) { let g = Math.floor(q.x) + .5; const sup = k => { const cx = Math.floor(k), cy = Math.round(q.y) - 1; return !!q.ride || this.solid(cx, cy, 'o', t) || this.oneway(cx, cy, 'o', t); }; if (!sup(g)) g = sup(g + 1) && Math.abs(q.x - g - 1) < .95 ? g + 1 : sup(g - 1) ? g - 1 : g; if (Math.abs(q.x - g) > .02 && this.boxFree(g, q.y, 'o', t, .3, .8)) q.x = appr(q.x, g, 1.2 * dt); } // kareye oturur
    q.fx = q.x - ox; q.fy = q.y - oy; const k = this.L.t[Math.floor(q.y + .1) * this.L.W + Math.floor(q.x)]; if (q.y < -1.5 || k === T.TOX) { q.dead = 1; this.emit('crategone', { q }); return; }
    for (const o of this.L.rifts) if (q.cd > 0) break; else if (Math.abs(q.x - o.x0 - .5) < .5 && Math.abs(q.y + .43 - o.y0 - .5) < .62 && Math.hypot(q.vx, q.vy) > .5) { const d = this.L.objs[o.with], v = Math.max(5, Math.hypot(q.vx, q.vy)), n = d.out || [1, 0]; q.x = d.x0 + .5 + n[0] * .3; q.y = d.y0 + .06; q.vx = n[0] * v * .8; q.vy = n[1] ? n[1] * v : 3; q.cd = .6; q.ride = null; this.emit('rift', { q, a: o, b: d }); } if (q.cd > 0) q.cd -= dt;
    if (Math.hypot(q.vx, q.vy) > 2.5) for (const o of this.L.bugs) if (!this.stunned(o, t)) { const [bx, by] = this.bugPos(o, t); if (Math.abs(q.x - bx) < .7 && q.y < by + .7 && q.y + .8 > by) this.stun(o, t); }
    const mv = Math.abs(q.vx) > .05 || Math.abs(q.vy) > .6 || Math.abs(q.fx) > 1e-4 || Math.abs(q.fy) > 1e-4; if (mv) q.rest = false; else if (!q.rest) { q.rest = true; this.carry(q.i); }
  }
  stun(o, t) { const s = this.S('b.' + o.k), off = s ? s[1] + STUN : 0; this.put('b.' + o.k, [r2(t), off]); this.emit('stun', { o }); }

  /** Sandık beni yakacak bir havuzun üstünde mi (üstündeyken altımdan çekmeyeyim) */
  floats(q) { const k = this.L.t[Math.max(0, Math.round(q.y) - 1) * this.L.W + Math.floor(q.x)]; return k === (this.me === 'A' ? T.SHAD : T.LITE) || k === T.TOX; }
  // ───────── eylem ─────────
  /** Düğmenin şimdi ne yapacağı */
  action() {
    const c = this.c, L = this.L; if (c.mode === 'held') return { a: 'free' }; if (c.mode !== 'ok') return null; if (c.hold) return { a: 'throw', o: c.hold };
    let best = null, bd = 9; for (const o of [...L.levers, ...L.btns, ...L.syncs, ...L.mirs]) { if (o.on && !o.on(this.gs)) continue; if (o.fix) continue; o.cells.forEach(([x, y], i) => { if (Math.abs(c.y - y) > .9) return; const d = Math.abs(c.x - x - .5) + Math.abs(c.y - y) * .3; if (d < (o.t === 'mir' ? 1.3 : .95) && d < bd) { bd = d; best = { a: o.t, o, i, no: o.who && o.who !== this.me }; } }); } const yan = best, yd = bd; if (best && bd < .5) return best; best = null; /* uzakta kalan kol, ayağının dibindeki sandığın önüne geçmesin */
    bd = yan ? yd - .3 : 1.05; for (const q of this.crates) { if (q.hold || q.dead || c.ride === 'c:' + q.i && this.floats(q)) continue; const d = Math.abs(q.x - c.x), dy = q.y - c.y; if (dy > 1.15 || dy < -1) continue; const e = d + Math.abs(dy) * .4; if (d < 1 && e < bd && (Math.sign(q.x - c.x) === c.f || d < .55)) { bd = e; best = { a: 'take', q, no: q.kind === 'u' && this.me === 'B' || q.kind === 'w' && this.me === 'A' }; } } if (best || yan) return best || yan;
    const p = this.p; if (p.on && p.mode === 'ok' && !p.hold && c.g && p.g && Math.abs(p.x - c.x) < 1.05 && Math.abs(p.y - c.y) < .6) return { a: 'lift' }; return { a: 'ping' };
  }
  act(t, aim = [0, 0]) {
    const a = this.action(); if (!a) return null; const c = this.c; if (Math.abs(aim[0]) > .35) c.f = Math.sign(aim[0]); if (a.no) { this.emit('deny', a); return a; }
    if (a.a === 'lever' || a.a === 'mir') { this.put('v.' + a.o.k, this.S('v.' + a.o.k) ? 0 : 1); this.emit('use', a); } else if (a.a === 'btn') { this.put('v.' + a.o.k, r2(t)); this.emit('use', a); } else if (a.a === 'sync') { if (this.S('v.' + a.o.k) == null) this.put(`y.${a.o.k}.${this.me}`, [r2(t), a.i]); this.emit('use', a); }
    else if (a.a === 'take') { const q = a.q; q.hold = this.me; q.own = this.me; q.ride = null; q.vx = q.vy = 0; if (q.kind === 'm') q.s = c.f > 0 ? 1 : 0; c.hold = 'c' + q.i; this.carry(q.i); this.emit('take', a); }
    else if (a.a === 'throw') this.toss(aim); else if (a.a === 'lift') { this.net.send('lift', { t: r2(t) }); this.emit('lifttry', a); } else if (a.a === 'free') { c.mode = 'ok'; c.vy = JUMP * .8; c.drop = .15; this.net.send('free', 1); this.emit('free'); } else this.emit('ping', { x: c.x, y: c.y }); return a;
  }
  arc(aim, P) { const c = this.c, up = aim[1] > .45, side = Math.abs(aim[0]) > .35; if (aim[1] < -.5) return [c.f * 1.2, 1.5]; if (up && !side) return [0, P ? 14.6 : 11.5]; if (up) return [c.f * (P ? 5 : 4.2), P ? 14 : 11.6]; return [c.f * (P ? 9.6 : 8), P ? 9.2 : 5]; }
  toss(aim) { const c = this.c; if (!c.hold) return; if (c.hold === 'P') { const [vx, vy] = this.arc(aim, true); this.net.send('toss', { vx, vy, x: r2(c.x), y: r2(c.y) }); c.hold = null; this.emit('toss', { P: 1 }); return; } const q = this.crates[+c.hold.slice(1)]; c.hold = null; const [vx, vy] = this.arc(aim, false), dn = aim[1] < -.5; q.hold = null; q.own = this.me; if (q.kind === 'm') q.s = c.f > 0 ? 1 : 0; let x = c.x + c.f * (dn ? .85 : .25), y = c.y + (dn ? .15 : 1.12); if (!this.boxFree(x, y, 'o', this.t, BOX * .9, .8)) { x = c.x; if (!this.boxFree(x, y, 'o', this.t, BOX * .9, .8)) y = c.y + .1; } q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.rest = false; q.ride = null; q.cd = 0; this.carry(q.i); this.emit(dn ? 'put' : 'toss', { q }); }
  dropHold() { const c = this.c; if (!c.hold) return; if (c.hold === 'P') { this.net.send('toss', { vx: 0, vy: 3, x: c.x, y: c.y }); c.hold = null; } else { const q = this.crates[+c.hold.slice(1)]; c.hold = null; q.hold = null; q.own = this.me; q.vx = 0; q.vy = 2; q.rest = false; q.x = c.x; q.y = c.y + .3; this.carry(q.i); } }
  /** Partnerden gelen mesaj */
  onMsg(k, d) { const c = this.c, p = this.p; if (k === 'lift') { if (c.mode === 'ok' && !c.hold && Math.abs(p.x - c.x) < 2.2 && Math.abs(p.y - c.y) < 1.6) { c.mode = 'held'; c.age = 0; c.ride = null; this.net.send('lifted', 1); this.emit('held'); } } else if (k === 'lifted') { if (c.mode === 'ok' && !c.hold) { c.hold = 'P'; this.emit('lift'); } else this.net.send('toss', { vx: 0, vy: 2, x: c.x, y: c.y }); } else if (k === 'free') { if (c.hold === 'P') { c.hold = null; this.emit('freed'); } } else if (k === 'toss') { if (c.mode === 'held') { c.mode = 'ok'; c.age = 0; c.x = d.x; c.y = d.y + CH + .1; if (!this.boxFree(c.x, c.y, this.me, this.t)) c.y = d.y + .02; c.vx = d.vx; c.vy = d.vy; c.g = false; c.coy = 0; c.cut = false; c.drop = .12; c.f = d.vx ? Math.sign(d.vx) : c.f; c.flew = 1; this.flyT = this.t; this.emit('thrown', d); } } }

  // ───────── ölüm, doğuş ─────────
  /** Ölümde partnerin payı var mı: az önce plakayı bıraktı, siperi kaldırdı, başını çekti ya da fırlattı → 'door' | 'crush' | 'bridge' | 'beam' | 'toss' | 'head' | 'box' | null */
  blame(why, t) {
    const c = this.c, L = this.L, rel = o => !!o.on && o.on.src.some(k => t - (this.rel[k] ?? -99) < 1.7 + (L.objs[k]?.lag || 0)), near = (o, d) => c.x > o.x0 - d && c.x < o.x1 + d; if (why === 'door') return L.doors.some(o => near(o, .6) && rel(o)) ? 'door' : null; if (why === 'crush') return L.crushs.some(o => near(o, .6) && rel(o)) ? 'crush' : null; if (why === 'laser') return t - this.shT < 1 ? 'beam' : null;
    if (why === '^') { const h = this.me === 'A' ? T.PA : T.PB, y = Math.round(c.y); for (const yy of [y, y - 1]) for (const x of [c.x - .3, c.x + .3]) if (yy >= 0 && L.t[yy * L.W + Math.floor(x)] === h) return 'sus'; }
    if ('LST^fall'.includes(why)) { if (L.bridges.some(o => near(o, 1.4) && this.movs[o.k].to < .5 && t - this.movs[o.k].t < 1.7 && rel(o))) return 'bridge'; if (t - this.flyT < 2) return 'toss'; if (t - this.offT < 1.2) return this.offK; } return null;
  }
  die(why, t) { const c = this.c; if (c.mode === 'dead') return; const b = this.blame(why, t); if (b && b !== 'sus') this.net.set('f.' + this.me, (this.net.get('f.' + this.me) | 0) + 1); this.dropHold(); c.mode = 'dead'; c.why = why; c.dt = t; c.age = 0; c.ride = null; const n = (this.net.get('d.' + this.me) | 0) + 1; this.net.set('d.' + this.me, n); this.net.set('w.' + this.me, [why, r2(t), b || 0]); if (this.chasing(t) || this.bothDown(t)) this.net.set('rq', [this.ep, r2(t), this.me]); this.emit('die', { why, n, b }); }
  chasing(t) { return this.L.chase.some(c => this.chaseAt(c, t) !== null); }
  bothDown(t) { const w = this.net.get('w.' + this.you); return !!this.L.boss && this.S('bs') && !!w && t - w[1] < 2.2 && t >= w[1]; }
  respawn() { const c = this.c; Object.assign(c, this.fresh()); this.hist.length = 0; this.emit('spawn'); }
  restart() { this.net.set('ep', this.ep + 1); }

  // ───────── kare ─────────
  /** inp: {x:-1..1, y, jump, jp, act}. t: ortak saat */
  tick(t, inp) {
    if (this.last < 0 || t < this.last - .02) this.last = t; if ((this.net.get('ep') | 0) !== this.ep) { this.t = t; this.reset(); }
    if (!this.uyandi) { this.uyandi = true; for (const q of this.crates) if (q.hold === this.me && !this.c.hold) { q.hold = null; q.rest = false; this.t = t; this.carry(q.i); } } // elinde eşyayla kapanıp açılan oyuncu onu aldığı yerde bulur, başına yapışmaz
    const fdt = clamp(t - (this.pt ?? t), 0, .3); this.pt = t; let n = Math.min(96, Math.floor((t - this.last) / DT)); if ((t - this.last) / DT > 97) this.last = t - 96 * DT; this.t = t; this.signals(t); this.drive(t); this.trace(t); const L = this.L, c = this.c;
    if (inp.act) { this.act(t, [inp.x || 0, inp.y || 0]); inp.act = false; }
    const out = (e, x) => { if (e === 'crum') { const s = this.S('r.' + x); if (s == null || this.last > s + CRUM[1]) { this.put('r.' + x, r2(this.last)); this.emit('crack', { i: x }); } } else if (e === 'free') { this.net.send('free', 1); this.emit('free'); } else this.emit(e, x); };
    if (inp.jp) this.jl = true; inp.jp = false; const ax = Math.abs(inp.x || 0), ay = inp.y || 0; if (c.hold) this.aimed = true; else if (Math.abs(ay) < .45) this.aimed = false; const still = this.aimed && c.g && (ay > .45 && ay > ax * .75 || ay < -.5 && -ay > ax * .75); if (still && ax > .35) c.f = inp.x > 0 ? 1 : -1; /* yukarı/aşağı nişan alırken yerinde durur */
    const I = { x: still ? 0 : inp.x || 0, jump: !!inp.jump || !!this.jl, jp: !!this.jl, down: (inp.y || 0) < -.6 }; if (n > 0) this.jl = false;
    for (const k of this.crates) if (k.own !== this.me && !k.hold && !k.dead && k.nx !== undefined) this.crateGoal(k, fdt); else k.gx = undefined; const N = this.pn = n; let s_ = 0;
    while (n-- > 0) { const q = this.last += DT, y0 = c.y, r0 = c.ride; this.pk = ++s_ / N; c.ix = c.x; c.iy = c.y; for (const k of this.crates) { k.ix = k.x; k.iy = k.y; if (k.gx !== undefined) { const f = 1 / (N - s_ + 1); k.fx = (k.gx - k.x) * f; k.fy = (k.gy - k.y) * f; k.x += k.fx; k.y += k.fy; } } const why = this.step(c, I, q, this.me, out); I.jp = false; if (r0 && c.ride !== r0 && c.vy <= 0 && (r0 === 'P' || r0[0] === 'c' && this.crates[+r0.slice(2)].hold === this.you)) { this.offT = q; this.offK = r0 === 'P' ? 'head' : 'box'; } if (n % 4 === 3) this.grab(); if (why && !this.over && !this.stomp(q, y0, why)) { this.die(why, q); } for (const k of this.crates) if (k.hold === this.me) { k.x = c.x; k.y = c.y + CH + .04; if (k.kind === 'm' && k.s !== (c.f > 0 ? 1 : 0)) { k.s = c.f > 0 ? 1 : 0; this.carry(k.i); } } else if (k.own === this.me && !k.hold) this.stepCrate(k, q); }
    if (N) { this.p.hx = this.p.x; this.p.hy = this.p.y; } this.pn = 0; this.pk = 1; this.fr = clamp((t - this.last) / DT, 0, 1);
    for (const k of this.crates) if (k.hold === this.you) { k.x = this.p.x; k.y = this.p.y + CH + .04; }
    if (c.mode === 'dead' && c.age < 9 && t - c.dt > .95) { const rq = this.net.get('rq'); if (!(rq && rq[0] === this.ep) || t - c.dt > 3) this.respawn(); }
    if (c.mode === 'held' && !(this.p.on && this.p.hold === 'P') && c.age > 1.1) { c.mode = 'ok'; c.vy = 0; c.coy = 0; } if (c.mode === 'held') c.age += 0;
    if (c.hold === 'P' && this.p.mode !== 'held') { c.hw = (c.hw || 0) + 1; if (c.hw > 45) { c.hold = null; c.hw = 0; } } else c.hw = 0;
    if (L.echo && c.mode === 'ok') { const h = this.hist; if (!h.length || t - h.at(-1)[3] > .03) { h.push([c.x, c.y, c.g, t]); while (h.length > 2 && h[1][3] < t - L.echo - 1) h.shift(); } }
    this.presses(t); this.collect(t); this.referee(t);
  }
  /** Son iki fizik adımı arasında çizim konumu (60/90/120 Hz'de aynı akıcılık) → [x, y] */
  at(o, r) { const k = this.fr; if (o.ix === undefined || o.hold === this.you || o === this.c && o.mode === 'held' || Math.abs(o.x - o.ix) > .5 || Math.abs(o.y - o.iy) > .5) { r[0] = o.x; r[1] = o.y; } else { r[0] = o.ix + (o.x - o.ix) * k; r[1] = o.iy + (o.y - o.iy) * k; } return r; }
  /** Üstüne basınca sersemleyen yaratık */
  stompOn(t, y0, why, c, w = this.me) { if (why !== 'bug' || c.vy >= 0) return null; for (const o of this.L.bugs) { if (!o.stun || (o.stun !== w && o.stun !== 'AB')) continue; const [bx, by] = this.bugPos(o, t); if (Math.abs(c.x - bx) < .75 && y0 > by + .22) return o; } return null; }
  stomp(t, y0, why) { const c = this.c, o = this.stompOn(t, y0, why, c); if (!o) return false; this.stun(o, t); c.vy = 8.5; c.g = false; c.cut = false; return true; }
  presses(t) {
    const c = this.c, L = this.L, r = []; const on = (x, y, wt = 1) => { for (const o of L.plates) if (!o.need && (!o.who || o.who === this.me)) if (o.cells.some(([cx, cy]) => Math.abs(x - cx - .5) < .62 && Math.abs(y - cy) < .2)) for (let i = 0; i < wt; i++) r.push(o.k); };
    if (c.mode === 'ok' && c.g) { on(c.x, c.y, c.hold ? 2 : 1); if (c.ride === 'P') on(this.p.x, this.p.y); let rd = c.ride; for (let i = 0; i < 3 && rd?.startsWith('c:'); i++) { const q = this.crates[+rd.slice(2)]; on(q.x, q.y, c.hold ? 2 : 1); rd = q.ride; } if (rd?.startsWith('m:')) { const o = L.objs[rd.slice(2)]; if (o.t === 'scale') for (let i = 0; i < (c.hold ? 2 : 1); i++) r.push(o.k); } if (L.mirror.length) { const m = this.twin(c); if (m) on(m[0], m[1]); } }
    if (L.echo) { const e = this.echoAt(this.hist, t); if (e && e[2]) on(e[0], e[1]); }
    for (const q of this.crates) if (q.own === this.me && !q.hold && !q.dead && q.vy === 0) { for (const o of L.plates) if ((!o.need || o.need === q.kind) && (!o.who || o.need)) if (o.cells.some(([cx, cy]) => Math.abs(q.x - cx - .5) < .52 && Math.abs(q.y - cy) < .25)) r.push(o.k); if (q.ride?.startsWith('m:') && L.objs[q.ride.slice(2)].t === 'scale') r.push(q.ride.slice(2)); }
    const s = r.sort().join(''); if (s !== this.press) { this.press = s; this.put('p.' + this.me, s); }
  }
  twin(c) { for (const m of this.L.mirror) if (c.x >= m[0] && c.x < m[2] + 1 && c.y >= m[1] - .2 && c.y < m[3] + 1) return [m[0] + m[2] + 1 - c.x, c.y]; return null; }
  grab() { const c = this.c, L = this.L; if (c.mode === 'ok') L.gems.forEach((g, i) => { if (g.who === this.me && !this.net.get('g.' + i) && Math.abs(c.x - g.x - .5) < .6 && c.y < g.y + .9 && c.y + CH > g.y) { this.net.set('g.' + i, 1); this.emit('gem', { i, g }); } }); }
  collect() {
    const c = this.c, L = this.L; if (c.mode !== 'ok') return; this.grab();
    for (const k of L.cps) if (k.n > this.cpOf(this.me) && c.g && Math.abs(c.x - k.x - .5) < .8 && Math.abs(c.y - k.y) < .6) { this.net.set('k.' + this.me, k.n); this.emit('cp', { n: k.n, k }); }
    const e = L.exit[this.me], at = c.g && Math.abs(c.x - e[0] - .5) < .6 && Math.abs(c.y - e[1]) < .4 ? 1 : 0; if (at !== (this.atExit | 0)) { this.atExit = at; this.net.set('x.' + this.me, at); if (at) this.emit('exit'); }
  }
  /** Yalnız kurucu: ortak mühür, kovalamaca başlangıcı, bekçi, yeniden deneme, bitiş */
  referee(t) {
    if (!this.host || this.over) return; const L = this.L, n = this.net; for (const o of L.syncs) { if (this.S('v.' + o.k) != null) continue; const a = this.S(`y.${o.k}.A`), b = this.S(`y.${o.k}.B`); if (a && b && (o.cells.length < 2 || a[1] !== b[1]) && Math.abs(a[0] - b[0]) <= SYNCW) this.put('v.' + o.k, r2(t)); }
    for (const c of L.chase) if (this.S('ch.' + c.i) == null && c.on(this.gs) && !(c.cp && this.cp >= c.cp)) this.put('ch.' + c.i, r2(t));
    if (L.boss) { const s = this.S('bs'); if (!s) { if (expr(L.boss.on || 'cp1')(k => this.sg[k])) this.put('bs', [n.get('bp') | 0, r2(t)]); } else if (this.sg.az && s[0] < L.boss.hits.length && (L.boss.hx ||= L.boss.hits.map(expr))[s[0]](k => this.sg[k])) { this.put('bs', [s[0] + 1, r2(t)]); n.set('bp', s[0] + 1); } }
    const rq = n.get('rq'); if (rq && rq[0] === this.ep && t - rq[1] > .9) n.set('ep', this.ep + 1);
    const ra = n.get('again.A'), rb = n.get('again.B'); if (ra != null && ra === rb && ra === this.ep) n.set('ep', this.ep + 1);
    if (n.get('x.A') && n.get('x.B') && !n.get('end')) { this.xt ??= t; if (t - this.xt > .35) n.set('end', { t: r2(t) }); } else this.xt = null;
  }
  gems() { let n = 0; for (let i = 0; i < this.L.gems.length; i++) if (this.net.get('g.' + i)) n++; return n; }

  // ───────── ağ paketi ─────────
  packet(t) { const c = this.c, o = this.crates.filter(q => q.own === this.me && !q.hold && !q.rest && !q.dead).map(q => [q.i, r3(q.x), r3(q.y)]); const p = { t: r3(this.last > 0 && t - this.last < .05 ? this.last : t), x: r3(c.x), y: r3(c.y), v: r2(c.vx), w: r2(c.vy), f: c.f, m: c.mode === 'ok' ? c.g ? 1 : 0 : c.mode === 'held' ? 2 : 3, h: c.hold || 0 }; if (o.length) p.o = o; return p; }
  /** Partnerin ara değerlenmiş hâli (Remote.sample çıktısı) */
  peer(o, t) { const p = this.p; this.pq = o.q; p.x = o.x; p.y = o.y; if (Math.abs(p.x - p.hx) > .6 || Math.abs(p.y - p.hy) > .6) { p.hx = p.x; p.hy = p.y; } p.vx = o.v; p.vy = o.w; p.f = o.f; p.g = o.m === 1; p.mode = o.m === 2 ? 'held' : o.m === 3 ? 'dead' : 'ok'; p.on = o.m !== 3; p.hold = o.h || null; if (this.c.mode === 'held') { this.c.x = p.x; this.c.y = p.y + CH + .12; } if (p.mode === 'held' && this.c.hold === 'P') { p.x = this.c.x; p.y = this.c.y + CH + .12; } if (this.L.echo && p.mode === 'ok') { const h = this.phist; h.push([o.x, o.y, p.g, t]); while (h.length > 2 && h[1][3] < t - this.L.echo - 1) h.shift(); } }
}

/** Partnerin konumu: zaman damgalı tampon, uyarlanan gecikme, paket boşluğunda kısa öngörü */
export class Remote {
  constructor(x, y) { this.buf = []; this.o = { x, y, v: 0, w: 0, f: 1, m: 1, h: 0 }; this.gap = .05; this.lag = .06; this.last = -9; }
  push(p, t, onCrate) { const b = this.buf; if (b.length && p.t < b.at(-1).t - .001) { if (b.at(-1).t - p.t < 1.5) return; b.length = 0; } if (this.last > 0) this.gap += (clamp(t - this.last, .016, .4) - this.gap) * .12; this.last = t; const l = clamp(t - p.t, 0, .6); this.lag += (l - this.lag) * (l > this.lag ? .25 : .04); b.push(p); if (b.length > 30) b.shift(); if (p.o) for (const [i, x, y] of p.o) onCrate?.(i, x, y, p.t); }
  /** Partner t anında nerede çizilsin: hızlarla birlikte (Hermite) ara değer, paket boşluğunda en çok 0,12 sn sönen öngörü */
  sample(t, dt) {
    const b = this.buf, o = this.o; if (!b.length) return o; const w0 = t - this.lag - this.gap * 1.25 - .012; this.q = this.q === undefined || Math.abs(w0 - this.q) > .5 ? w0 : this.q + dt + clamp((w0 - this.q - dt) * Math.min(1, dt * 5), -dt * .12, dt * .12); const q = o.q = this.q; while (b.length > 2 && b[1].t <= q) b.shift(); const a = b[0], n = b[1]; if (!n || n.t <= a.t) { this.copy(a); if (t - this.last > .8) o.v = o.w = 0; return o; }
    const h = n.t - a.t, k = (q - a.t) / h, far = Math.hypot(n.x - a.x, n.y - a.y) > 2.5 || (a.m === 3) !== (n.m === 3) || (a.m === 2) !== (n.m === 2), w = k < 1 ? a : n; if (far || k <= 0) return this.copy(k < 1 ? a : n);
    if (k >= 1) { this.copy(n); if (n.m < 2) { const e = Math.min(q - n.t, .12), s = e * (1 - e / .24); o.x = n.x + n.v * s; if (n.m === 0) o.y = n.y + n.w * s - 14 * s * s; } return o; }
    const s = k * k, c = s * k, ha = 2 * c - 3 * s + 1, hn = 1 - ha, da = (c - 2 * s + k) * h, dn = (c - s) * h; o.x = ha * a.x + hn * n.x + da * a.v + dn * n.v; o.y = ha * a.y + hn * n.y + da * a.w + dn * n.w; const x0 = Math.min(a.x, n.x), y0 = Math.min(a.y, n.y); if (a.v * n.v <= .5) o.x = clamp(o.x, x0, Math.max(a.x, n.x)); if (a.m === 1 && n.m === 1 || a.w * n.w <= 0 && (a.m === 1 || n.m === 1)) o.y = clamp(o.y, y0, Math.max(a.y, n.y) + (a.m === 1 && n.m === 1 ? 0 : .12)); else o.y = Math.max(o.y, y0);
    o.v = a.v + (n.v - a.v) * k; o.w = a.w + (n.w - a.w) * k; o.f = w.f; o.m = w.m; o.air = a.m === 0 || n.m === 0; o.h = w.h; return o;
  }
  copy(a) { const o = this.o; o.x = a.x; o.y = a.y; o.v = a.v; o.w = a.w; o.f = a.f; o.m = a.m; o.h = a.h; o.air = a.m === 0; return o;
  }
}
