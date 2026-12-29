// Yıldız Haritası'nın fiziği: çizimden ve ağdan bağımsız, sabit adımlı, belirlenimci.
// İki telefon aynı olay günlüğünden (fırlatış, itki, dokunuş, denetim) aynı yörüngeyi hesaplar; geç gelen olayda uçuş baştan sarılır.
// Birimler: gök kutusu yaklaşık ±1 × ±1,26; zaman saniye. Çevrimdışı çözücü (dev/) ve otomatik oyuncu da bu dosyayı kullanır.
export const DT = 1 / 120, RC = .15, PERF = .046, VMIN = .42, VMAX = 1.16, LIFE = 7, KICK = .5, BX = 1.26, BY = 1.56;
export const EARLY = .42, LOCK = .9, HOLD_MAX = 1.3, HOLD_CD = 1.2, SLEW = .85, DIAL = 46, SLOW = .34, METEOR = 5.2, CORE = .17;
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = t => t * t * (3 - 2 * t);
export const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9, t = cl(((px - ax) * dx + (py - ay) * dy) / L); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const orient = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
export const crosses = (ax, ay, bx, by, cx, cy, dx, dy) => orient(ax, ay, bx, by, cx, cy) * orient(ax, ay, bx, by, dx, dy) < 0 && orient(cx, cy, dx, dy, ax, ay) * orient(cx, cy, dx, dy, bx, by) < 0;

/** Bir oyuncunun yönettiği şey: kayan (ray, ay, kadran) ya da basılı tutulan (kapı, uyuyan dev). Değeri yalnız olay günlüğüne bağlıdır. */
export class Control {
  constructor(kind, o, v0 = 0, speed = SLEW) { this.kind = kind; this.o = o; this.v0 = v0; this.speed = speed; this.ev = []; this.force = null; this.ver = 0; this.c = null; }
  /** Olay ekle (zaman sırası korunur) → en eski etkilenen zaman */
  add(t, v) { const e = this.ev; let i = e.length; while (i > 0 && e[i - 1][0] > t) i--; e.splice(i, 0, [t, v]); this.ver++; this.c = null; if (e.length > 260) this._trim(e[e.length - 120][0]); return t; }
  _trim(t) { if (this.kind === 'hold') { this.ev = this.ev.filter(e => e[0] >= t); return; } const v = this.at(t); this.ev = this.ev.filter(e => e[0] >= t); this.v0 = v; this.t0 = t; this.c = null; }
  reset(v0 = this.v0) { this.ev = []; this.v0 = v0; this.t0 = 0; this.ver++; this.c = null; }
  at(t) {
    if (this.force !== null) return typeof this.force === 'function' ? this.force(t) : this.force; const e = this.ev;
    if (this.kind === 'hold') { let on = -99, off = -99; for (const [q, v] of e) { if (q > t) break; if (v) on = q; else off = q; } return on > off && t < on + HOLD_MAX ? 1 : 0; }
    if (!e.length) return this.v0; let c = this.c; if (!c || c.t > t) c = this.c = { i: 0, v: this.v0, l: this.t0 || 0, g: this.v0, t: -99 };
    const go = (v, g, d) => { const m = this.speed * d; return Math.abs(g - v) <= m ? g : v + Math.sign(g - v) * m; };
    while (c.i < e.length && e[c.i][0] <= t) { c.v = go(c.v, c.g, Math.max(0, e[c.i][0] - c.l)); c.l = e[c.i][0]; c.g = e[c.i][1]; c.i++; } c.t = t; return go(c.v, c.g, Math.max(0, t - c.l));
  }
  /** Basılı tutulanlar: şu an açılabilir mi (soğuma) */
  ready(t) { if (this.kind !== 'hold') return true; let end = -99, on = -99; for (const [q, v] of this.ev) { if (q > t) break; if (v) { on = q; end = q + HOLD_MAX; } else end = Math.min(end, q); } return this.at(t) ? false : t >= end + HOLD_CD || on < 0; }
  /** 0..1 dolum (soğuma göstergesi) */
  charge(t) { if (this.kind !== 'hold') return 1; let end = -99, on = -99; for (const [q, v] of this.ev) { if (q > t) break; if (v) { on = q; end = q + HOLD_MAX; } else end = Math.min(end, q); } return this.at(t) ? cl(1 - (t - on) / HOLD_MAX) : cl((t - end) / HOLD_CD); }
}

export class World {
  /** map: dev/uret.mjs çıktısı (maps.js), stars: [{x,y,o}], edges: [{i,a,b}] */
  constructor(map, stars, edges) {
    this.map = map; this.stars = stars; this.edges = edges; this.n = stars.length; this.ctl = [];
    const near = stars.map((s, i) => Math.min(...stars.map((q, j) => i === j ? 9 : Math.hypot(q.x - s.x, q.y - s.y)))); this.rc = near.map(d => Math.min(map.rc || RC, .47 * d));
    const C = (k, o, v, s) => { const c = new Control(k, o, v, s); c.i = this.ctl.length; this.ctl.push(c); return c; };
    this.wells = (map.w || []).map(w => ({ ...w, c: w.k === 'r' ? C('slew', w.o, w.u) : w.k === 'd' ? C('hold', w.o) : null })); for (const w of this.wells) if (w.k === 'r') w.c.speed = SLEW / Math.max(.2, Math.hypot(w.x2 - w.x, w.y2 - w.y));
    this.moons = (map.m || []).map(m => ({ ...m, c: C('slew', m.o, m.u, SLEW / Math.max(.2, Math.hypot(m.x2 - m.x, m.y2 - m.y))) }));
    this.gates = (map.g || []).map(g => ({ ...g, dx: Math.cos(g.a) * g.l / 2, dy: Math.sin(g.a) * g.l / 2, c: C('hold', g.o) }));
    this.belts = map.b || []; this.ports = map.h || []; this.dial = map.d ? { ...map.d, c: C('slew', map.d.o, map.d.a || 0, DIAL) } : null; this.pul = new Map((map.p || []).map(p => [p[0], p])); this.dr = new Map((map.y || []).map(p => [p[0], p])); this.walls = !!map.v; this.boss = null;
    this.SP = stars.map(() => ({ x: 0, y: 0 })); this._st = -1; this._sv = -1; this.lines = new Set(); this.q = { x: 0, y: 0 };
  }
  // ---------- konumlar ----------
  phi(t) { const d = this.dial; return d ? d.c.at(t) + (d.w || 0) * t : 0; }
  /** Bütün yıldızların t anındaki yeri (paylaşılan dizi) */
  pos(t) {
    const P = this.SP; if (!this.dial && !this.dr.size) { if (this._st < 0) { this.stars.forEach((s, i) => { P[i].x = s.x; P[i].y = s.y; }); this._st = 1; } return P; }
    let c = 1, s = 0; if (this.dial) { const a = this.phi(t) * D2R; c = Math.cos(a); s = Math.sin(a); }
    for (let i = 0; i < this.n; i++) { let x = this.stars[i].x, y = this.stars[i].y; const d = this.dr.get(i); if (d) { const k = Math.sin(t * d[3] + d[4]); x += d[1] * k; y += d[2] * k; } P[i].x = x * c - y * s; P[i].y = x * s + y * c; } return P;
  }
  wellPos(w, t, o = {}) { if (w.k === 'r') { const u = w.c.at(t); o.x = w.x + (w.x2 - w.x) * u; o.y = w.y + (w.y2 - w.y) * u; } else { o.x = w.x; o.y = w.y; } return o; }
  /** Ayna ay: k=0 asıl, k=1 aynadaki eşi */
  moonPos(m, k, t, o = {}) { const u = m.c.at(t); o.x = m.x + (m.x2 - m.x) * u; o.y = m.y + (m.y2 - m.y) * u; if (k) { o.x = -o.x; o.y = m.oy !== undefined ? m.oy + (m.y - o.y) : -o.y; } return o; }
  rock(b, i, t, o = {}) { const a = b.p + b.w * t + i * TAU / b.n; o.x = b.x + Math.cos(a) * b.R; o.y = b.y + Math.sin(a) * b.R; return o; }
  hasRock(b, i) { return !(b.s && b.s.includes(i)); }
  /** Yıldızın nabzı 0..1 (1: açık). Nabzı olmayan hep açık */
  pulse(i, t) { const p = this.pul.get(i); if (!p) return 1; const u = ((t / p[1] + p[2]) % 1 + 1) % 1, k = p[3] || .5; return u < k ? sm(cl(Math.min(u, k - u) / .07)) : 0; }
  open(i, t) { return this.pulse(i, t) > .35; }
  bossPos(t, o = {}) { const b = this.boss; if (!b) return null; const k = b.open ? .45 : 1; const u = t - (b.t || 0); o.x = (b.ax || .5) * k * Math.sin(u * (b.w || .5) + (b.p || 0)); o.y = (b.ay || .5) * k * Math.sin(u * (b.w2 || .37) + (b.p2 || 1)); return o; }

  // ---------- uçuş ----------
  /** c: {s, t0, vx, vy, k:[[t,x,y]], p:[t]} → yeni durum */
  launch(c) { const p = this.pos(c.t0)[c.s]; return { x: p.x, y: p.y, vx: c.vx, vy: c.vy, t: c.t0, t0: c.t0, s: c.s, live: true, why: null, j: -1, q: -1, te: 0, d: 0, kick: null, lock: null, slow: 1, near: null, port: -9, c }; }
  /** Durumu T anına kadar ilerlet */
  run(z, T, dt = DT) { while (z.live && z.t + dt <= T + 1e-9) this.step(z, dt); return z; }
  _die(z, why) { z.live = false; z.why = why; z.te = z.t; }
  step(z, dt) {
    const t = z.t, P = this.pos(t), W = this.wells, q = this.q; let x = z.x, y = z.y, s = 1;
    for (let i = 0; i < this.n; i++) { if (i === z.s) continue; const dx = P[i].x - x, dy = P[i].y - y, d2 = dx * dx + dy * dy; if (z.near) { if (d2 < z.near[i][0] && this.open(i, t)) { z.near[i][0] = d2; z.near[i][1] = t; } } if (d2 < .116) { const k = SLOW + (1 - SLOW) * sm(cl((Math.sqrt(d2) - .12) / .22)); if (k < s) s = k; } }
    z.slow = s; const h = dt * s; let ax = 0, ay = 0;
    for (const w of W) { this.wellPos(w, t, q); const dx = q.x - x, dy = q.y - y, d2 = dx * dx + dy * dy; if (d2 < w.r * w.r) return this._die(z, w.k === 'b' ? 'delik' : 'gezegen'); const g = w.k === 'd' ? w.gm * w.c.at(t) : w.gm; if (g) { const f = g / ((d2 + .004) * Math.sqrt(d2 + .004)); ax += dx * f; ay += dy * f; } }
    for (const m of this.moons) for (let k = 0; k < 2; k++) { this.moonPos(m, k, t, q); const dx = q.x - x, dy = q.y - y, d2 = dx * dx + dy * dy; if (d2 < m.r * m.r) return this._die(z, 'ay'); }
    let vx = z.vx + ax * h, vy = z.vy + ay * h; const c = z.c, T = t + dt;
    if (c.k) for (const k of c.k) if (k[0] > t && k[0] <= T) { const dx = k[1] - x, dy = k[2] - y, L = Math.hypot(dx, dy) || 1; vx += dx / L * KICK; vy += dy / L * KICK; z.kick = k[0]; }
    const sp = Math.hypot(vx, vy); if (sp > 1.7) { vx *= 1.7 / sp; vy *= 1.7 / sp; }
    let nx = x + vx * h, ny = y + vy * h;
    for (const g of this.gates) if (!g.c.at(t) && crosses(x, y, nx, ny, g.x - g.dx, g.y - g.dy, g.x + g.dx, g.y + g.dy)) return this._die(z, 'kapi');
    for (const b of this.belts) { const d = Math.hypot(nx - b.x, ny - b.y); if (Math.abs(d - b.R) < b.r + .02) for (let i = 0; i < b.n; i++) if (this.hasRock(b, i)) { this.rock(b, i, t, q); if (Math.hypot(q.x - nx, q.y - ny) < b.r) { z.x = nx; z.y = ny; return this._die(z, 'tas'); } } }
    if (this.walls) for (const i of this.lines) { const e = this.edges[i]; if (e.a === z.s || e.b === z.s) continue; const A = P[e.a], B = P[e.b]; if (Math.hypot(A.x - nx, A.y - ny) < .15 || Math.hypot(B.x - nx, B.y - ny) < .15) continue; if (crosses(x, y, nx, ny, A.x, A.y, B.x, B.y)) return this._die(z, 'duvar'); }
    if (t > z.port + .35) for (const p of this.ports) for (let k = 0; k < 2; k++) { const px = k ? p.x2 : p.x, py = k ? p.y2 : p.y; if (Math.hypot(px - nx, py - ny) < .075) { nx = (k ? p.x : p.x2) + (nx - px); ny = (k ? p.y : p.y2) + (ny - py); z.port = t; z.pk = [k, p]; k = 9; break; } }
    if (this.boss) { this.bossPos(t, q); if (Math.hypot(q.x - nx, q.y - ny) < CORE) { z.x = nx; z.y = ny; if (this.boss.open) { z.live = false; z.te = T; z.j = -2; z.q = 3; z.t = T; return; } return this._die(z, 'golge'); } }
    z.d += Math.hypot(nx - x, ny - y); z.x = nx; z.y = ny; z.vx = vx; z.vy = vy; z.t = T;
    if (c.p) for (const p of c.p) if (p > t && p <= T) this._tap(z, p, P);
    if (z.live && (Math.abs(nx) > BX || Math.abs(ny) > BY || T - z.t0 > LIFE)) this._die(z, 'kacti');
  }
  /** Yakalama dokunuşu */
  _tap(z, t, P) {
    let j = -1, d = 9; for (let i = 0; i < this.n; i++) { if (i === z.s) continue; const q = Math.hypot(P[i].x - z.x, P[i].y - z.y); if (q < d) { d = q; j = i; } } if (z.lock && t < z.lock[1]) return;
    if (d <= this.rc[j]) { if (!this.open(j, t)) { z.shut = [j, t]; return; } z.live = false; z.te = t; z.j = j; z.q = d <= PERF ? 2 : d <= .095 ? 1 : 0; z.dist = d; } else if (d <= EARLY) z.lock = [j, t + LOCK, t];
  }
  /** Tahmin: dokunuşsuz uçuş; her yıldıza en yakın geçişi verir. dt büyük tutulabilir */
  probe(s, vx, vy, t0, { dt = 1 / 60, until = LIFE, k, stop = -1, stopD = 0 } = {}) { const z = this.launch({ s, t0, vx, vy, k }); z.near = this.stars.map(() => [9, 0]); const T = t0 + until; while (z.live && z.t < T) { this.step(z, dt); if (stop >= 0 && z.near[stop][0] < .02) { const p = this.SP[stop], d = (p.x - z.x) ** 2 + (p.y - z.y) ** 2; if (d > z.near[stop][0] + .004) break; } } return z; }
}
