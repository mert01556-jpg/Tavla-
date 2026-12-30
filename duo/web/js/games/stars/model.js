// Yıldız Haritası'nın kuralları: çizimden bağımsız, iki telefonda (ve botta) aynı çalışır.
// Kalıcı doğru ctx.shared'da: at (deneme), <n>:<rol>.c fırlatış, .q itkiler, .p yakalama dokunuşları, .u denetim durumu, .m patlatılan meteorlar,
// .f rolün ilk atış anı (süre oradan sayılır), <n>:r sonuçlar, <n>:br kopan çizgiler, <n>:x tutulma, <n>:e bitiş, ck kontrol noktası (bunları hakem yazar). Belgesi: docs/oyunlar/stars.md
import { Emitter, rng, clamp } from '../../core/util.js';
import { build, litSet, other } from './setup.js';
import { VMIN, VMAX, EARLY, METEOR, LIFE, segDist } from './world.js';
export { COLORS, other } from './setup.js';
export const CHAIN = 11, PULL = .52, COOL = .7, HITGAP = 2.4, OPEN = 16;
const f2 = v => Math.round(v * 100) / 100, f4 = v => Math.round(v * 1e4) / 1e4;

export class Model extends Emitter {
  constructor(ctx, map) {
    super(); this.ctx = ctx; this.role = ctx.role; this.peer = other(ctx.role); this.auth = ctx.solo ? !ctx.isBot : ctx.isHost; const b = build(ctx.level, map); Object.assign(this, { b, lv: b.lv, c: b.c, fig: b.fig, stars: b.stars, edges: b.edges, act: b.act, start: b.start, map: b.map, world: b.world });
    this.boss = !!this.c.boss; this.slack = this.map.en ?? 5; this.par = this.map.par ?? 90; this.night = this.map.gece ?? 0; this.kickMax = this.c.itki || 0; this.fl = { A: null, B: null }; this.sel = -1; this.aim = null; this.paim = null; this.pings = []; this.metMemo = new Map(); this.held = new Set(); this.n = -1;
    this.offs = [ctx.onState('d', o => this._peer(o)), ctx.on('u', o => this._ctlMsg(o)), ctx.on('ping', p => { if (this.stars[p?.s]) this._ping(p.s, false); else if (Number.isFinite(p?.x) && Number.isFinite(p?.y)) this._mark(p.x, p.y, false); }), ctx.shared.on('*', (k, v, rem) => this._shared(k, v, rem))]; this._attempt(true);
  }
  get t() { return this.ctx.time() - this.at.t; }
  /** Oyun süresi: ilk atışla başlar, böylece kartı okumak ve plan yapmak bedavadır. Şafak, tutulma gölgesi ve süre yıldızı buna bakar */
  get clock() { return this.end ? this.end.c ?? this.end.t : this.clockAt(this.t); }
  clockAt(t) { return this.t1 === undefined ? 0 : Math.max(0, t - this.t1); }
  K(k) { return this.n + ':' + k; }
  g(k, d) { return this.ctx.shared.get(this.K(k), d); }
  s(k, v) { return this.ctx.shared.set(this.K(k), v); }
  other(r) { return other(r); }
  // ---------- deneme ----------
  _attempt(first) {
    this.at = this.ctx.shared.get('at') || { n: 0, t: 0 }; if (this.at.n === this.n && this.at.t === this.atT) return; this.n = this.at.n; this.atT = this.at.t; /* ikisi aynı anda “yeniden” derse sonra yazılan geçerli: deneme onunla baştan kurulur */ this.fl = { A: null, B: null }; this.metMemo.clear(); this.sel = -1; this.aim = null; this.held.clear(); this.spot = null; this.cap = !!this.at.l; this._shown = new Set();
    for (const c of this.world.ctl) { c.reset(c.kind === 'hold' ? 0 : this._v0(c)); const s = this.g(c.o + '.u'); if (s && s[c.i]) c.add(s[c.i][0], s[c.i][1]); } this._recount(); this._flights(); if (!first) this.emit('attempt');
  }
  _v0(c) { const w = this.world; for (const q of w.wells) if (q.c === c) return q.u; for (const m of w.moons) if (m.c === c) return m.u; return w.dial?.c === c ? w.dial.a || 0 : 0; }
  retry(ck) { if (!this.end || this.end.w) return; const c = ck && this.ctx.shared.get('ck'); this.ctx.shared.set('at', { n: this.n + 1, t: f2(this.ctx.time() + 1), ...(c ? { l: c.l, e: c.e, k: c.k } : {}) }); }
  get ck() { return this.ctx.shared.get('ck'); }
  // ---------- türetilmiş durum ----------
  _recount() {
    const R = this.res = this.g('r', []), br = this.g('br', []), at = new Map(); for (const e of this.edges) if (e.pre) at.set(e.i, { i: e.i, a: e.a, b: e.b, t: -9, q: 0, pre: true, by: '*' }); for (const i of this.at.l || []) { const e = this.edges[i]; at.set(i, { i, a: e.a, b: e.b, t: -1, q: 1, by: this.stars[e.a].o, pre: e.pre }); }
    const fa = this.g('A.f'), fb = this.g('B.f'); this.t1 = fa === undefined ? fb : fb === undefined ? fa : Math.min(fa, fb);
    const ever = new Set([this.start]); let ch = 0, last = -99, best = 0, ref = 0, perf = 0; const ev = [...R.map(r => ({ t: r[4], r })), ...br.map(x => ({ t: x[1], x }))].sort((a, b) => a.t - b.t);
    const grow = () => { for (const i of litSet(this.start, this.edges, at, ever)) ever.add(i); }; grow();
    for (const v of ev) { if (v.x) { at.delete(v.x[0]); continue; } const [by, , j, q, t, , rf, c, ei] = v.r; ref += rf; if (ei >= 0 && c > 0) { const e = this.edges[ei]; at.set(ei, { i: ei, a: e.a, b: e.b, t, q, by, from: e.a === j ? e.b : e.a }); ch = c; last = t; best = Math.max(best, c); if (q === 2) perf++; grow(); } }
    this.done = at; this.lines = [...at.values()]; this.lit = ever; this.left = this.act.filter(e => !at.has(e.i)); this.chain = ch; this.chainT = last; this.best = best; this.perf = perf; this.world.lines = new Set(at.keys());
    this.shots = (this.g('A.c')?.[0] || 0) + (this.g('B.c')?.[0] || 0); this.e0 = this.at.e ?? (this.act.length + this.slack) * 2; this.light = this.e0 + ref - 2 * this.shots; this.end = this.g('e') || null; const x = this.boss ? this.g('x') || { k: this.at.k || 0, open: 0, t: 0 } : null; this.bx = x; if (x) { const n = this.lv.c.boss; this.world.boss = { open: !!x.open, t: 0, ax: .42 + (n % 3) * .09, ay: .5 + (n % 2) * .16, w: .42 + n * .035, w2: .33 + n * .03, p: n, p2: n * 1.7 }; }
  }
  get over() { return !!this.end; }
  get complete() { return !!this.end?.w; }
  edge(a, b) { return this.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)); }
  linked(i) { return this.lines.some(l => l.a === i || l.b === i); }
  /** Tutulmada sıradaki eşik */
  need(k = this.bx.k) { return Math.ceil(this.act.length * (k + 1) / 3); }
  canLaunch(i, r = this.role) { const s = this.stars[i]; return s.o === r && this.lit.has(i) && (!s.kor || !!this.bx?.open) && (!!this.bx?.open || this.left.some(e => e.a === i || e.b === i)); }
  /** Partnerin gördüğü tarif: hid bölümlerinde kendi yıldızlarının bağlarını göremezsin */
  sees(e, v = this.role) { if (!this.c.hid || this.over) return true; const a = this.stars[e.a], b = this.stars[e.b]; return a.o === b.o ? a.o !== v : (this._src(e) ?? a.o) !== v; }
  _src(e) { const la = this.lit.has(e.a) && !this.stars[e.a].kor, lb = this.lit.has(e.b) && !this.stars[e.b].kor; return la && !lb ? this.stars[e.a].o : lb && !la ? this.stars[e.b].o : null; }
  seesKor(i, v = this.role) { return this.stars[i].kor && this.stars[i].o !== v; }
  fogged(x, y, v = this.role) { return (this.map.f || []).some(f => f.o === v && Math.hypot(f.x - x, f.y - y) < f.r * .8); }
  // ---------- paylaşılan ----------
  _shared(k, v, rem) {
    if (k === 'at') return this._attempt(); const p = k.indexOf(':'); if (p < 0 || +k.slice(0, p) !== this.n) return this.emit('change', k); const s = k.slice(p + 1), nR = this.res.length, nB = this.g('br', []).length, was = this.done;
    if (s === 'r' || s === 'br' || s === 'x' || s === 'e' || s.endsWith('.c') || s.endsWith('.f')) { const x0 = this.bx; this._recount(); if (s === 'r') for (let i = nR; i < this.res.length; i++) this.emit('result', this.res[i]); if (s === 'br' && v.length) { const l = v[v.length - 1][0]; if (was.has(l) && !this.done.has(l)) this.emit('broken', l); } if (s === 'x') this.emit('boss', this.bx, x0); if (s === 'e' && v) this.emit('end', v); }
    if (/\.(c|q|p)$/.test(s) || s === 'r') this._flights(s, rem); if (s.endsWith('.m')) this.emit('boom', v[v.length - 1], rem); if (s.endsWith('.u') && rem) for (const c of this.world.ctl) if (c.o === s[0] && v[c.i] && !c.ev.some(e => e[0] >= v[c.i][0])) this._apply(c, v[c.i][0], v[c.i][1]); this.emit('change', k);
  }
  _flights() {
    for (const r of ['A', 'B']) { const c = this.g(r + '.c'); let f = this.fl[r]; if (!c || this.res.some(q => q[0] === r && q[1] === c[0])) { if (f) { this.fl[r] = null; } continue; }
      if (!f || f.i !== c[0]) { f = this.fl[r] = { i: c[0], by: r, c: { s: c[1], t0: c[2], vx: c[3], vy: c[4], k: [], p: [] }, ended: false }; f.z = this.world.launch(f.c); this.emit('launch', f); }
      const q = this.g(r + '.q'), p = this.g(other(r) + '.p'), k = q && q[0] === f.i ? q[1] : [], tp = p && p[0] === f.i ? p[1] : []; const nk = k.slice(f.c.k.length), np = tp.slice(f.c.p.length); if (nk.length) { f.c.k = k; this.emit('kick', f, nk[nk.length - 1]); } if (np.length) f.c.p = tp; const m = Math.min(...nk.map(a => a[0]), ...np); if (m <= f.z.t) this._rewind(f); }
  }
  _rewind(f) { const was = f.z; f.z = this.world.launch(f.c); this.world.run(f.z, Math.max(was.t, Math.min(this.t, was.t + 1))); if (f.ended && (f.z.live || f.z.j !== was.j)) { f.ended = false; this.emit('fix', f); } }
  // ---------- denetimler (ray, ay, kadran, kapı, dev) ----------
  _apply(c, t, v) { c.add(t, v); for (const f of Object.values(this.fl)) if (f && t < f.z.t) this._rewind(f); }
  _ctlMsg(o) { if (!o || o[0] !== this.n) return; const c = this.world.ctl[o[1]]; if (c && c.o !== this.role) { this._apply(c, o[2], o[3]); this.emit('ctl', c, o[3]); } }
  /** Kendi denetimimi değiştir. son: elimi bıraktım (kalıcı kaydet) */
  setCtl(i, v, son) {
    const c = this.world.ctl[i]; if (!c || c.o !== this.role || this.over) return; const T = performance.now(), t = f4(Math.max(0, this.t)); if (c.kind === 'slew') { v = f4(c === this.world.dial?.c ? v : clamp(v)); if (!son && (T - (c.lt || 0) < 70 || Math.abs(v - (c.lv ?? 99)) < .004)) { c.pend = v; return; } c.lt = T; c.lv = v; c.pend = undefined; }
    this._apply(c, t, v); this.ctx.send('u', [this.n, i, t, v]); if (son || c.kind === 'hold') { const k = c.o + '.u'; this.s(k, { ...(this.g(k) || {}), [i]: [t, v] }); } if (c.kind === 'hold') this.emit('hold', c, v);
  }
  hold(i, on) { const c = this.world.ctl[i]; if (!c || c.o !== this.role) return false; if (on) { if (!c.ready(this.t)) { this.emit('soft', 'cool'); return false; } this.held.add(i); this.setCtl(i, 1); return true; } if (this.held.delete(i) && c.at(this.t)) this.setCtl(i, 0); return true; }
  // ---------- fırlatma ----------
  get canAfford() { return this.light >= 2 || !!this.bx?.open; }
  mine() { return this.stars.filter(s => this.canLaunch(s.i)).map(s => s.i); }
  select(i) { if (this.sel !== i) { this.sel = i; this.emit('select', i); } }
  /** Seçili yıldız geçersizse en son ışık alan uygun yıldıza geç */
  autoSel() { if (this.sel >= 0 && this.canLaunch(this.sel)) return this.sel; const m = this.mine(); if (!m.length) { this.sel = -1; return -1; } let b = m[0], bt = -99; for (const i of m) { const t = Math.max(-50, ...this.lines.filter(l => l.a === i || l.b === i).map(l => l.t)); if (t > bt) { bt = t; b = i; } } this.sel = b; return b; }
  busy(r = this.role) { return !!this.fl[r]; }
  cooling() { const r = this.res.filter(q => q[0] === this.role).pop(); return !!r && this.t < r[4] + COOL; }
  launch(s, vx, vy) {
    if (this.over || this.busy() || this.t < 0 || !this.canLaunch(s)) return false; if (!this.canAfford) { this.emit('soft', 'light'); return false; } const c = this.g(this.role + '.c'); if (this.g(this.role + '.f') === undefined) this.s(this.role + '.f', f4(this.t)); this.s(this.role + '.c', [(c?.[0] || 0) + 1, s, f4(this.t), f4(vx), f4(vy)]); return true;
  }
  /** Çekme vektörü (birim) → hız. Sapan: çektiğin yönün tersine uçar */
  static vel(dx, dy) { const L = Math.hypot(dx, dy) || 1e-6, p = clamp((L - .06) / (PULL - .06)), v = VMIN + (VMAX - VMIN) * p; return { vx: -dx / L * v, vy: -dy / L * v, p }; }
  kicksLeft() { const f = this.fl[this.role]; return f ? this.kickMax - f.c.k.length : 0; }
  kick(x, y) { const f = this.fl[this.role]; if (!f || !f.z.live || this.kicksLeft() <= 0 || f.z.slow < .7) return false; this.s(this.role + '.q', [f.i, [...f.c.k, [f4(this.t), f4(x), f4(y)]]]); return true; }
  /** Partnerin kuyruklu yıldızı bir yıldıza yakınsa yakalama dokunuşu */
  incoming() { const f = this.fl[this.peer]; if (!f || !f.z.live || f.z.t < f.z.t0) return null; const P = this.world.pos(this.t); let j = -1, d = 9; for (const s of this.stars) { if (s.i === f.z.s) continue; const q = Math.hypot(P[s.i].x - f.z.x, P[s.i].y - f.z.y); if (q < d) { d = q; j = s.i; } } return { f, j, d }; }
  catch() { const n = this.incoming(); if (!n || n.d > EARLY) return null; const f = n.f, t = f4(this.t); if (f.z.lock && t < f.z.lock[1]) { this.emit('soft', 'lock'); return 'lock'; } this.s(this.role + '.p', [f.i, [...f.c.p, t]]); const z = this.fl[this.peer]?.z; if (z?.live) this.world.run(z, this.t + .009); const r = !z || !z.live ? 'ok' : z.lock && z.lock[2] === t ? 'early' : 'shut'; this.emit('tapped', r, n.j); return r; }
  /** Söndüğü ana dek kimsenin dokunmadığı bir hedef halkasından geçti mi? → yıldız no ya da -1 (nişan doğruydu, yakalayan kaçırdı) */
  passed(f) { if (f.c.p.length || this.bx?.open) return -1; const z = this.world.probe(f.c.s, f.c.vx, f.c.vy, f.c.t0, { k: f.c.k, until: f.z.te - f.c.t0 }); for (const e of this.left) { const j = e.a === z.s ? e.b : e.b === z.s ? e.a : -1; if (j >= 0 && z.near[j][0] < (this.world.rc[j] * .8) ** 2) return j; } return -1; }
  // ---------- meteorlar ----------
  /** Düşmekte olan meteorlar: [{id, o, e, u, x, y}] */
  meteors(t = this.t) {
    const P = this.c.met, out = []; if (!P || this.end || t < 0) return out; const k1 = Math.floor((t - P * .8) / P); for (let k = Math.max(0, k1 - 1); k <= k1; k++) { const t0 = P * .8 + k * P, u = (t - t0) / METEOR; if (u < 0 || u >= 1) continue; let W = this.metMemo.get(k); if (!W) { const r = rng(`meteor:${this.lv.f}:${this.n}:${k}`), L = this.act.filter(e => { const d = this.done.get(e.i); return d && d.t < t0 - 1; }), n = Math.min(L.length > 1 ? L.length : 0, 1 + Math.min(2, k + 1 >> 1)); W = r.shuffle(L).slice(0, n).map((e, j) => ({ id: k * 4 + j, o: (k + j) % 2 ? 'A' : 'B', e: e.i, a: r.range(-2.6, -.5), d: r.range(0, .12) })); this.metMemo.set(k, W); }
      const A = this.g('A.m', []), B = this.g('B.m', []), S = this.world.pos(t); for (const m of W) { if (A.includes(m.id) || B.includes(m.id) || !this.done.has(m.e)) continue; const e = this.edges[m.e], mx = (S[e.a].x + S[e.b].x) / 2, my = (S[e.a].y + S[e.b].y) / 2, q = clamp((u - m.d) / (1 - m.d)), h = 1 - q * q * .55 - q * .45; out.push({ ...m, u: q, x: mx + Math.cos(m.a) * 1.75 * h, y: my + Math.sin(m.a) * 1.75 * h, mx, my }); } } return out;
  }
  boom(id) { const l = this.g(this.role + '.m', []); if (!l.includes(id)) this.s(this.role + '.m', [...l, id]); }
  meteorAt(x, y, r = .19) { let b = null, d = r; for (const m of this.meteors()) { const q = Math.hypot(m.x - x, m.y - y); if (m.o === this.role && q < d) { d = q; b = m; } } return b; }
  // ---------- işaret ----------
  ping(s) { const T = performance.now(); if (T - (this._pt || 0) < 350) return; this._pt = T; this.ctx.send('ping', { s }); this._ping(s, true); }
  _ping(s, mine) { this.pings.push({ s, mine, t: performance.now() / 1000 }); if (this.pings.length > 8) this.pings.shift(); this.emit('ping', s, mine); }
  /** Gökte bir noktayı göster: “buraya nişan al” */
  mark(x, y) { const T = performance.now(); if (T - (this._pt || 0) < 350) return; this._pt = T; this.ctx.send('ping', { x: f2(x), y: f2(y) }); this._mark(f2(x), f2(y), true); }
  _mark(x, y, mine) { this.spot = { x, y, mine, t: performance.now() / 1000 }; this.emit('mark', this.spot); }
  tip() { const T = performance.now() / 1000, p = this.pings.filter(p => !p.mine && T - p.t < 12).pop(); return p ? p.s : -1; }
  // ---------- ağ + akış ----------
  _peer(o) { if (!o || o.n !== this.n) return; this.paim = o.s >= 0 ? { s: o.s, dx: o.x, dy: o.y, at: performance.now() } : null; this.psel = o.l ?? -1; }
  _send() { const a = this.aim; this.ctx.state('d', { n: this.n, s: a ? a.s : -1, x: a ? f2(a.dx) : 0, y: a ? f2(a.dy) : 0, l: this.sel }); }
  /** Ölümün kesinleşmesi: partnerin geç gelen dokunuşuna pay */
  get settle() { return this.ctx.solo ? .03 : clamp((this.ctx.rtt || 120) / 2000 + .08, .1, .6); }
  get grace() { return this.ctx.solo ? .06 : clamp((this.ctx.rtt || 120) / 1700 + .2, .28, 1); }
  update() {
    const t = this.t; this._send(); for (const c of this.world.ctl) if (c.pend !== undefined && c.o === this.role && performance.now() - (c.lt || 0) >= 70) this.setCtl(c.i, c.pend); for (const i of this.held) if (!this.world.ctl[i].at(t)) this.held.delete(i);
    if (t < 0) return; for (const r of ['A', 'B']) { const f = this.fl[r]; if (!f) continue; this.world.run(f.z, t); const z = f.z; if (!z.live && !f.ended && (z.j !== -1 || t >= z.te + this.settle)) { f.ended = true; const key = r + f.i; if (!this._shown.has(key)) { this._shown.add(key); this.emit(z.j === -1 ? 'dead' : 'caught', f, z); } } }
    if (this.auth && !this.end) this._judge(t);
  }
  _judge(t) {
    this.meteors(t);
    for (const r of ['A', 'B']) { const f = this.fl[r]; if (f && !f.z.live && t >= f.z.te + (f.z.j >= 0 && r !== this.role ? .03 : this.grace)) this._commit(f); else if (f && t > f.c.t0 + LIFE * 3 + 2) { this.world._die(f.z, 'kacti'); this._commit(f); } }
    const P = this.c.met; if (P) for (const [k, W] of this.metMemo) { const t1 = P * .8 + k * P + METEOR + this.grace + .1; if (t < t1 || W.end) continue; W.end = true; if (t > t1 + 3) continue; const A = this.g('A.m', []), B = this.g('B.m', []); for (const m of W) if (!A.includes(m.id) && !B.includes(m.id) && this.done.has(m.e)) this.s('br', [...this.g('br', []), [m.e, f2(t)]]); }
    if (this.boss) this._boss(t); const n = this.act.length; if (!this.boss) { const got = n - this.left.length; if (n >= 6 && got >= Math.ceil(n / 2) && got < n && !this.cap && this.ctx.shared.get('ck')?.n !== this.n) this._ck(0); if (!this.left.length) return this._end({ w: 1 }, t); }
    if (this.night && this.clockAt(t) > this.night) return this._end({ w: 0, why: 'dawn' }, t); if (this.light < 2 && !this.fl.A && !this.fl.B && !this.bx?.open) this._end({ w: 0, why: 'light' }, t);
  }
  _end(e, t) { this.s('e', { ...e, t: f2(t), c: f2(this.clockAt(t)) }); }
  _ck(k) { this.ctx.shared.set('ck', { n: this.n, l: [...this.done.keys()], e: Math.max(this.light, this.left.length * 2 + 6), k }); this.emit('ck'); }
  _commit(f) {
    const z = f.z, r = f.by, free = !!this.bx?.open || z.j === -2; let ref = free ? 2 : 0, ch = 0, ei = -1, why = z.why || ''; if (why && this.passed(f) >= 0) why = 'dokunma'; if (z.j === -2) { ei = -2; } else if (z.j >= 0) { const e = this.edge(z.s, z.j); if (!e) { why = 'yanlis'; } else if (this.done.has(e.i)) { ei = e.i; why = 'zaten'; ref = Math.max(ref, 1); } else { ei = e.i; ch = z.te - this.chainT < CHAIN ? this.chain + 1 : 1; ref = Math.max(ref, z.q + (ch >= 3 && !free ? 1 : 0)); } }
    this.s('r', [...this.res, [r, f.i, z.j, z.q, f2(z.te), why, ref, ch, ei]]);
  }
  _boss(t) {
    const x = this.bx, got = this.act.length - this.left.length; if (!x.open) { if (got >= this.need()) this.s('x', { k: x.k, open: 1, t: f2(t) }); return; }
    const h = r => this.res.filter(q => q[0] === r && q[8] === -2 && q[4] >= x.t).map(q => q[4]), A = h('A'), B = h('B'); if (A.some(a => B.some(b => Math.abs(a - b) <= HITGAP))) { const k = x.k + 1; if (k >= 3) { this.s('x', { k, open: 0, t: f2(t) }); this._end({ w: 1 }, t); return; } this.s('x', { k, open: 0, t: f2(t) }); this._ck(k); return; }
    if (t > x.t + OPEN && !this.fl.A && !this.fl.B) { const last = this.act.filter(e => this.done.has(e.i)).sort((a, b) => this.done.get(b.i).t - this.done.get(a.i).t)[0]; if (last) this.s('br', [...this.g('br', []), [last.i, f2(t)]]); this.s('x', { k: x.k, open: 0, t: f2(t) }); }
  }
  /** Açık taçta vuruş yapan ve hâlâ eşini bekleyen rol → {r, u: kalan 0..1} */
  waitHit(t = this.t) { const x = this.bx; if (!x?.open) return null; for (const q of [...this.res].reverse()) if (q[8] === -2 && q[4] >= x.t && t - q[4] < HITGAP) return { r: q[0], u: 1 - (t - q[4]) / HITGAP }; for (const r of ['A', 'B']) { const z = this.fl[r]?.z; if (z && !z.live && z.j === -2 && t - z.te < HITGAP) return { r, u: 1 - (t - z.te) / HITGAP }; } return null; }
  // ---------- sonuç ----------
  /** Kaybedince: ışığı en çok ne götürdü → [neden, kaç kez] */
  worst() { const n = {}; for (const r of this.res) if (r[2] === -1 || r[5] === 'yanlis') n[r[5]] = (n[r[5]] || 0) + 1; const l = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return l && l[1] > 1 ? l : null; }
  goals() { return { light: this.map.hl ?? Math.max(2, Math.ceil(this.slack * .5)), par: this.par }; }
  result() {
    const g = this.goals(), left = this.light / 2, sec = this.clock, a = left >= g.light, b = sec <= g.par; let st = 1 + (a ? 1 : 0) + (b ? 1 : 0); if (this.cap) st = Math.min(2, st); const n = this.act.length;
    return { win: true, stars: st, score: Math.round(400 + n * 60 + left * 90 + Math.max(0, g.par * 1.4 - sec) * 6 + this.best * 70 + this.perf * 60), sync: clamp(56 + Math.round(this.perf / n * 26) + Math.min(12, this.best * 2) + (this.n ? 0 : 6), 30, 100), stats: [{ label: 'Kalan ışık', value: String(Math.floor(left)) }, { label: 'Süre', value: mmss(sec) }, { label: 'Kusursuz yakalayış', value: `${this.perf}/${n}` }], light: a, time: b };
  }
  destroy() { this.offs.forEach(f => f()); }
}
export const mmss = s => (s / 60 | 0) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export { segDist };
