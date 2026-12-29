// Yıldız Haritası'nın kuralları: çizimden bağımsız, iki telefonda (ve botta) aynı çalışır.
// Kalıcı doğru ctx.shared'da durur: <rol>.l çizgiler, <rol>.m hatalar, <rol>.c silinen bulutlar, <rol>.r halka açısı, <rol>.p hatırlamalar,
// <rol>.w yakalanan kayan yıldızlar, al hizalama (kurucu), end sonuç (kurucu). Parmak/ışık konumu ctx.state('d') ile akar.
import { Emitter, rng, clamp } from '../../core/util.js';
import { FIGS } from './figures.js';
import { LEVELS } from './levels.js';

export const COLORS = [ // renk adları ipucu kartlarında kullanılır
  { id: 'B', name: 'mavi', hex: '#8fc4ff' }, { id: 'A', name: 'beyaz', hex: '#f2f6ff' }, { id: 'G', name: 'sarı', hex: '#ffe27a' },
  { id: 'K', name: 'turuncu', hex: '#ffa95c' }, { id: 'M', name: 'kızıl', hex: '#ff6b5e' } ];
export const SIZES = ['parlak', 'orta', 'sönük'];
const CLS = { O: 0, B: 0, A: 1, F: 1, G: 2, K: 3, M: 4 };
export const TOL = 7, HOLD = .7, LIGHT = .62, SNAP = .17, PEEK = 2.6, FIRST_LOOK = 5, PEEKS = 4;
const other = r => r === 'A' ? 'B' : 'A', D2R = Math.PI / 180, wrap = a => ((a + 180) % 360 + 360) % 360 - 180;
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1e-9, t = clamp(((px - ax) * dx + (py - ay) * dy) / L); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const orient = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));

export class Model extends Emitter {
  constructor(ctx) {
    super(); this.ctx = ctx; this.role = ctx.role; this.auth = ctx.solo ? !ctx.isBot : ctx.isHost; this.peer = other(ctx.role); this.free = !ctx.level || ctx.params?.mode === 'free';
    this.d = null; this.pd = null; this.on_ = false; this.fin = null; this.lamp = { A: { x: -.35, y: -.3 }, B: { x: .35, y: .3 } }; this.pings = []; this.tips = new Set(); this.sent = new Map(); this.rot = { e: -1, a: 0 }; this.prot = null; this.alignFor = 0; this.wipe = new Map();
    this._out = {}; this._doneN = -1; this.free ? this._buildFree() : this._build();
    this.offs = [ctx.onState('d', o => this._peerState(o)), ctx.on('ping', p => this._gotPing(p)), ctx.shared.on('*', (k, v, remote) => this._shared(k, v, remote))];
    this._recount();
  }
  // ---------- kurulum ----------
  _build() {
    const lv = this.lv = LEVELS[clamp(this.ctx.level, 1, LEVELS.length) - 1], c = this.c = lv.c, f = this.fig = FIGS[lv.f], r = rng('yildiz:' + lv.f); this.r = r;
    this.stars = f.p.map((p, i) => ({ i, x: p[0], y: p[1], m: f.m[i], ci: CLS[f.c[i]] ?? 1, o: f.o[i], deg: 0, dec: false }));
    if (c.mix) { const seen = new Set(), q = [0]; this.stars[0].o = 'A'; seen.add(0); while (seen.size < f.p.length) { if (!q.length) { const n = this.stars.find(s => !seen.has(s.i)); n.o = 'B'; seen.add(n.i); q.push(n.i); } const a = q.shift(); for (const [x, y] of f.e) { const b = x === a ? y : y === a ? x : -1; if (b >= 0 && !seen.has(b)) { seen.add(b); this.stars[b].o = other(this.stars[a].o); q.push(b); } } } }
    const E = f.e.map(([a, b], i) => { this.stars[a].deg++; this.stars[b].deg++; const oa = this.stars[a].o, ob = this.stars[b].o; return { i, a, b, o: oa === ob ? oa : 'X', len: Math.hypot(f.p[a][0] - f.p[b][0], f.p[a][1] - f.p[b][1]), k: 0 }; });
    const X = E.filter(e => e.o === 'X'), fin = this.final = X.reduce((m, e) => !m || e.len > m.len ? e : m, null), lists = { A: E.filter(e => e.o === 'A'), B: E.filter(e => e.o === 'B') }, xs = X.filter(e => e !== fin), seq = []; let turn = 'A';
    while (lists.A.length || lists.B.length || xs.length) { const l = lists[turn].length ? lists[turn] : lists[other(turn)]; if (l.length) seq.push(l.shift()); turn = other(turn); if (xs.length && (seq.length % 3 === 2 || !(lists.A.length || lists.B.length))) seq.push(xs.shift()); }
    seq.push(fin); seq.forEach((e, i) => e.k = i + 1); this.edges = E; this.seq = seq; this.total = E.reduce((s, e) => s + e.len, 0); this.xCount = X.length - 1;
    for (let n = 0, tries = 0; n < (c.decoy || 0) && tries < 900; tries++) { const x = r.range(-.98, .98), y = r.range(-1.22, 1.22); if (x > .58 && y < -.72) continue; if (this.stars.some(s => Math.hypot(s.x - x, s.y - y) < .25)) continue; if (E.some(e => segDist(x, y, ...f.p[e.a], ...f.p[e.b]) < .14)) continue; const l = this.stars.filter(s => s.dec); this.stars.push({ i: this.stars.length, x, y, m: r.range(2.2, 4.6), ci: r.int(0, 4), o: l.filter(s => s.o === 'A').length > l.length / 2 ? 'B' : l.length ? 'A' : r.pick(['A', 'B']), deg: 0, dec: true }); n++; }
    if (c.clue === 'mag') this._descriptors();
    this.clouds = []; for (const o of ['A', 'B']) { const mine = r.shuffle(this.stars.filter(s => s.o === o && !s.dec)), got = []; for (const s of mine) { if (got.length >= (c.cloud || 0)) break; if (got.every(g => Math.hypot(g.x - s.x, g.y - s.y) > .55)) { const q = { i: this.clouds.length, o, x: clamp(s.x + r.range(-.08, .08), -.82, .82), y: s.y + r.range(-.08, .08), r: .36, v: r.int(0, 2) }; got.push(q); this.clouds.push(q); } } }
    this.planets = Array.from({ length: c.planet || 0 }, (_, i) => ({ i, w: r.range(.13, .18), w2: r.range(.09, .14), p: r.range(0, 6.28), q: r.range(0, 6.28), kind: i % 2 }));
    this.rot0 = Array.from({ length: 24 }, () => [r.range(55, 112) * (r.chance(.5) ? 1 : -1), r.range(55, 112) * (r.chance(.5) ? 1 : -1)]);
  }
  _buildFree() { const r = rng(this.ctx.seed + ':gok'); this.c = { clue: 'free' }; this.edges = []; this.seq = []; this.clouds = []; this.planets = []; this.rot0 = []; this.stars = []; for (let t = 0; this.stars.length < 40 && t < 4000; t++) { const x = r.range(-.98, .98), y = r.range(-1.2, 1.2); if (x > .58 && y < -.72) continue; if (this.stars.every(s => Math.hypot(s.x - x, s.y - y) > .27)) this.stars.push({ i: this.stars.length, x, y, m: 1 + r() ** .6 * 4, ci: r.int(0, 4), o: '*', deg: 0 }); } }
  /** Renk+parlaklık ikilisi her yıldızda tek olsun: gerçek renge en yakın boş ikili seçilir */
  _descriptors() { const used = new Set(); for (const s of [...this.stars].sort((a, b) => a.dec - b.dec || a.m - b.m)) { let best, bc = 99; const w = s.m < 2.6 ? 0 : s.m < 3.8 ? 1 : 2; for (let c = 0; c < 5; c++) for (let z = 0; z < 3; z++) { if (used.has(c * 3 + z)) continue; const cost = Math.abs(c - s.ci) * 1.1 + Math.abs(z - w); if (cost < bc) { bc = cost; best = [c, z]; } } best ||= [s.ci, 2]; used.add(best[0] * 3 + best[1]); s.ci = best[0]; s.z = best[1]; s.m = [1, 2.9, 4.6][best[1]]; } }

  // ---------- durum okuma ----------
  get t() { return this.ctx.time(); }
  arr(k) { return this.ctx.shared.get(k) || []; }
  _recount() {
    const l = this.lines = []; if (this.free) { for (const r of ['A', 'B']) for (const [a, b, t] of this.arr(r + '.l')) if (!l.some(q => q.a === Math.min(a, b) && q.b === Math.max(a, b))) l.push({ a: Math.min(a, b), b: Math.max(a, b), by: r, t }); this.done = new Set(); return; }
    const m = new Map(); for (const r of ['A', 'B']) for (const [i, t, g] of this.arr(r + '.l')) { const e = this.edges[i]; if (!e) continue; const q = m.get(i); if (q) { q.g ||= !!g; q.t = Math.min(q.t, t); } else m.set(i, { i, a: e.a, b: e.b, by: r, t, g: !!g }); }
    l.push(...m.values()); l.sort((a, b) => a.t - b.t); this.done = new Set(m.keys()); this.left = this.edges.length - m.size; this.ready = this.left === 1 && !this.done.has(this.final.i); this.next = this.seq.find(e => !this.done.has(e.i)); this.complete = this.left === 0; this.doneT = this.complete ? Math.max(...l.map(q => q.t)) : 0;
    this.miss = [...this.arr('A.m'), ...this.arr('B.m')]; this.used = l.reduce((s, q) => s + this.edges[q.i].len, 0) + this.miss.reduce((s, q) => s + (q[3] || 0), 0); this.need = this.edges.reduce((s, e) => s + (this.done.has(e.i) ? 0 : e.len), 0);
    this.gold = l.filter(q => q.g && q.i !== this.final.i).length; const wa = this.arr('A.w'), wb = this.arr('B.w'); this.wishes = wa.filter(k => wb.includes(k)).length; this.end = this.ctx.shared.get('end') || null;
  }
  get livesLeft() { return this.c.lives ? Math.max(0, this.c.lives - this.miss.length) : Infinity; }
  /** Mürekkep payı: kısa figürlerde de en az birkaç yanlışa yeter */
  get inkMax() { return Math.max(this.total * this.c.ink, this.total + 1.9); }
  get inkLeft() { return this.c.ink ? clamp(1 - this.used / this.inkMax) : 1; }
  get over() { return this.complete || !!this.end; }
  _shared(k, v, remote) {
    const before = new Set(this.lines.map(q => q.i ?? q.a + '-' + q.b)), goldN = this.gold || 0, had = this.lines.length, missN = this.miss?.length || 0, w0 = this.wishes; this._recount();
    if (k.endsWith('.l')) { for (const q of this.lines) if (!before.has(q.i ?? q.a + '-' + q.b)) this.emit('line', q, remote); if (this.free) this.emit('lines'); else if (this.gold > goldN && this.lines.length === had) this.emit('gilded', this.lines.find(q => q.g && q.i === v[v.length - 1]?.[0])); if (this.complete && !this._cd) { this._cd = true; this.emit('complete'); } }
    if (k.endsWith('.m') && this.miss.length > missN) this.emit('miss', v[v.length - 1], k[0], remote); if (k.endsWith('.w') && this.wishes > w0) this.emit('wish'); if (k.endsWith('.c')) this.emit('cloud', remote); if (k === 'al') this.emit('aligned', v); if (k === 'end') this.emit('end', v); this.emit('change', k, v, remote);
  }
  /** Halka durumu: hizalıysa null, değilse kayma no'su */
  epoch(t = this.t) { if (!this.c.rot || this.complete) return null; const al = this.ctx.shared.get('al'); if (!al) return 0; return this.c.drift && t > al.t + this.c.drift ? al.e + 1 : null; }
  angle(role, t = this.t) { const e = this.epoch(t); if (e === null) return 0; if (role === this.role && this.rot.e === e) return this.rot.a; if (role !== this.role && this.prot?.e === e) return this.prot.a; const s = this.ctx.shared.get(role + '.r'); return s?.e === e ? s.a : this.rot0[e % 24][role === 'A' ? 0 : 1]; }
  sway(t = this.t) { return this.c.sway && !this.complete ? 17 * Math.sin(t * .24) : 0; }
  /** Yıldızın ekrandaki (birim) yeri */
  pos(i, t = this.t, out = {}) { const s = this.stars[i]; let a = this.c.sway ? this.sway(t) : 0, k = this.c.sway ? .93 : 1; if (this.c.rot) { const r = this.angle(s.o, t); a += r; k *= 1 - .24 * Math.min(1, Math.abs(r) / 25); } if (!a) { out.x = s.x * k; out.y = s.y * k; return out; } const c = Math.cos(a * D2R), n = Math.sin(a * D2R); out.x = (s.x * c - s.y * n) * k; out.y = (s.x * n + s.y * c) * k; return out; }
  cloudPos(q, t = this.t, out = {}) { const a = this.sway(t) * D2R, c = Math.cos(a), n = Math.sin(a), dx = Math.sin(t * .3 + q.i * 2) * .03; out.x = q.x * c - q.y * n + dx; out.y = q.x * n + q.y * c; return out; }
  cloudOn(q, t = this.t) { if (this.complete) return false; const c = (this.ctx.shared.get(other(q.o) + '.c') || {})[q.i]; return c === undefined || (this.c.back ? t > c + this.c.back : false); }
  clouded(i, v = this.role, t = this.t) { const s = this.stars[i]; if (s.o !== v) return false; const p = this.pos(i, t); for (const q of this.clouds) if (q.o === v && this.cloudOn(q, t)) { const c = this.cloudPos(q, t); if (Math.hypot(c.x - p.x, c.y - p.y) < q.r * .86) return true; } return false; }
  planet(p, t = this.t, out = {}) { out.x = 1.12 * Math.sin(t * p.w + p.p); out.y = 1.02 * Math.sin(t * p.w2 + p.q); return out; }
  /** Fener: yıldız partnerinin (ya da soluk olarak kendi) ışığında mı → 0..1 */
  lit(x, y, v = this.role) { if (!this.c.lamp || this.complete) return 1; const l = this.lamp[other(v)], m = this.lamp[v], a = 1 - clamp((Math.hypot(l.x - x, l.y - y) - LIGHT * .72) / (LIGHT * .5)), b = .55 * (1 - clamp((Math.hypot(m.x - x, m.y - y) - .1) / .16)); return Math.max(a, this.on_ ? b : 0); }
  linked(i) { return this.lines.some(q => q.a === i || q.b === i); }
  // ---------- ipuçları ----------
  sees(e, v = this.role) { return e.o === 'X' || (this.c.cross ? e.o !== v : e.o === v); }
  peekOn(v = this.role, t = this.t) { if (this.c.clue === 'mem' && t < FIRST_LOOK + 1) return clamp((FIRST_LOOK + 1 - t) * 1.5); const p = this.arr(v + '.p'), l = p[p.length - 1]; return l === undefined || t < l ? 0 : clamp((l + PEEK - t) * 2); }
  peeksLeft() { return PEEKS - this.arr(this.role + '.p').length; }
  peek() { if (this.peeksLeft() <= 0 || this.over || this.peekOn() > 0) return false; this.ctx.shared.set(this.role + '.p', [...this.arr(this.role + '.p'), +this.t.toFixed(2)]); return true; }
  /** İz (çizgi olarak) görünürlüğü 0..1 */
  ghost(e, t = this.t) { if (this.done.has(e.i) || this.over) return 0; if (e === this.final) return this.ready ? 1 : (this.c.clue === 'ghost' ? .55 : this.c.clue === 'mem' || this.c.clue === 'deg' ? this.peekOn(this.role, t) * .8 : 0); if (!this.sees(e)) return 0; return this.c.clue === 'ghost' ? 1 : this.c.clue === 'num' || this.c.clue === 'mag' ? 0 : this.peekOn(this.role, t); }
  /** Renk kartı: bana görünen sıradaki çizgi */
  card() { return this.c.clue !== 'mag' || this.over ? null : this.seq.find(e => !this.done.has(e.i) && this.sees(e) && (e !== this.final || this.ready)) || null; }
  knows(e) { return this.tips.has(e.i) || (e === this.final && this.ready) || this.sees(e); }

  // ---------- parmak ----------
  pick(x, y, { own = false, max = SNAP, not = -1 } = {}) { let b = -1, bd = max; const p = {}; for (const s of this.stars) { if (s.i === not || (own && s.o !== this.role && s.o !== '*')) continue; if (own && (this.clouded(s.i) || (this.c.lamp && !this.over && !this.linked(s.i) && this.lit(this.pos(s.i, undefined, p).x, p.y) < .3))) continue; this.pos(s.i, undefined, p); const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = s.i; } } return b; }
  down(x, y) {
    this.on_ = true; this.fin = { x, y, x0: x, y0: y, moved: 0, at: performance.now() }; this._light(x, y); if (this.over) return null;
    const ss = this.shoot(); if (ss && Math.hypot(ss.x - x, ss.y - y) < .3) { this._wish(ss.k); this.fin.used = true; return 'wish'; }
    if (this.epoch() !== null) return 'rot'; const cl = this.clouds.some(q => { if (q.o === this.role || !this.cloudOn(q)) return false; const c = this.cloudPos(q); return Math.hypot(c.x - x, c.y - y) < q.r; }), s = this.pick(x, y, { own: true, max: cl ? .085 : .2 }); if (s >= 0) { this.d = { s, x, y, m: -1 }; this.emit('grab', s); return 'drag'; } return 'free';
  }
  move(x, y) {
    const f = this.fin; if (!f) return; const dx = x - f.x, dy = y - f.y; f.x = x; f.y = y; f.moved += Math.hypot(dx, dy); this._light(x, y); if (this.over) return; if (this.epoch() !== null) { this.d = null; return; }
    const d = this.d; if (!d) return this._wipe(x, y, Math.hypot(dx, dy)); d.x = x; d.y = y; const m = this.pick(x, y, { not: d.s }); if (m !== d.m) { d.m = m; if (m >= 0) this.emit('magnet', m); }
    this._segment(); if (!this.d) return;
    if (m >= 0 && this.c.clue === 'ghost' && !this.c.cross) { const e = this.edge(d.s, m), p = this.pos(m); if (e && !this.done.has(e.i) && e.o === this.role && Math.hypot(p.x - x, p.y - y) < .085) { if (this.commit(e)) { this.d = this.stars[m].o === this.role ? { s: m, x, y, m: -1 } : null; if (this.d) f.moved = .2; } } }
  }
  up() {
    const f = this.fin, d = this.d; this.on_ = false; this.d = null; this.fin = null; if (!f || f.used || this.over) return; if (this.epoch() !== null) return this._saveRot();
    if (f.moved < .06 || (performance.now() - f.at < 450 && Math.hypot(f.x - f.x0, f.y - f.y0) < .09 && (!d || d.m < 0))) return this._tap(f.x0, f.y0); if (!d) return; if (d.pl !== undefined) return this._mistake(d.s, -1, 'planet'); if (d.m < 0) return this.emit('drop', d); this.attempt(d.s, d.m);
  }
  cancel() { this.on_ = false; if (this.d) this.emit('drop', this.d, true); this.d = null; this.fin = null; }
  _light(x, y) { const l = this.lamp[this.role]; l.x = x; l.y = y; }
  /** Canlı çizgi: gezegen koparır, sayı kipinde kesişme koparır */
  _segment() {
    const d = this.d, a = this.pos(d.s), len = Math.hypot(d.x - a.x, d.y - a.y); d.pl = undefined; if (len < .12) return; const t = this.t;
    for (const p of this.planets) { const q = this.planet(p, t); if (Math.hypot(q.x - d.x, q.y - d.y) < .1 && d.m < 0) { d.pl = p.i; continue; } const u = ((q.x - a.x) * (d.x - a.x) + (q.y - a.y) * (d.y - a.y)) / (len * len); if (u > .08 && u < .94 && segDist(q.x, q.y, a.x, a.y, d.x, d.y) < .055) { this.d = null; if (this.fin) this.fin.used = true; this.emit('snap', 'planet', q); return; } }
    if (this.c.clue === 'deg') { const A = [a.x, a.y], B = [d.x, d.y]; for (const l of this.lines) { if (l.a === d.s || l.b === d.s || l.a === d.m || l.b === d.m) continue; const p = this.pos(l.a), q = this.pos(l.b), P = [p.x, p.y], Q = [q.x, q.y]; if (orient(A, B, P) !== orient(A, B, Q) && orient(P, Q, A) !== orient(P, Q, B)) { this.d = null; if (this.fin) this.fin.used = true; this.emit('snap', 'cross', { x: d.x, y: d.y }); return; } } }
  }
  edge(a, b) { return this.edges.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)); }
  attempt(s, m) {
    if (this.free) { const l = this.arr(this.role + '.l'); if (this.lines.some(q => q.a === Math.min(s, m) && q.b === Math.max(s, m))) return this.emit('soft', 'done'); if (l.length >= 40) return this.emit('soft', 'full'); this.ctx.shared.set(this.role + '.l', [...l, [s, m, +this.t.toFixed(2)]]); return true; }
    const e = this.edge(s, m); if (!e) return this._mistake(s, m, 'wrong'); if (this.done.has(e.i)) { const q = this.lines.find(l => l.i === e.i); if (e.o === 'X' && this.t - q.t < 1.5) { if (!q.g && q.by !== this.role) { this.ctx.shared.set(this.role + '.l', [...this.arr(this.role + '.l'), [e.i, +this.t.toFixed(2), 1]]); } return true; } return this.emit('soft', 'done'); }
    if (e === this.final) return this.emit('soft', this.ready ? 'meet' : 'last'); if (this.c.clue === 'num' && this.next !== e) return this.emit('soft', 'order', this.next); return this.commit(e);
  }
  commit(e, g = 0) { if (this.done.has(e.i) || this.over) return false; this.ctx.shared.set(this.role + '.l', [...this.arr(this.role + '.l'), [e.i, +this.t.toFixed(2), g ? 1 : 0]]); return true; }
  undo() { const l = this.arr(this.role + '.l'); if (!l.length) return false; this.ctx.shared.set(this.role + '.l', l.slice(0, -1)); return true; }
  _mistake(a, b, why) { const p = this.stars[a], q = b >= 0 ? this.stars[b] : null, len = q ? Math.hypot(p.x - q.x, p.y - q.y) : .3; this.why = why; this.ctx.shared.set(this.role + '.m', [...this.arr(this.role + '.m'), [a, b, +this.t.toFixed(2), +Math.min(.65, len).toFixed(3)]]); return false; }
  _tap(x, y) {
    if (this.free) return; const near = this.pick(x, y, { max: .16 }); if (near >= 0) { const n = this.next; if (this.c.clue === 'num' && this.c.cross && n && n !== this.final && n.o === this.peer && (n.a === near || n.b === near)) return this.ping({ e: n.i }); return this.ping({ s: near }); } let best, bd = .1;
    for (const e of this.edges) if (this.ghost(e) > .3) { const a = this.pos(e.a), b = this.pos(e.b), k = segDist(x, y, a.x, a.y, b.x, b.y); if (k < bd) { bd = k; best = e; } } if (best) this.ping({ e: best.i });
  }
  /** Partnerin ekranında yıldızı ya da izi parlat */
  ping(p) { const now = performance.now(); if (now - (this._pt || 0) < 350) return false; this._pt = now; this.ctx.send('ping', p); this._addPing(p, true); this.emit('pinged', p, true); if (p.e !== undefined) this.sent.set(p.e, this.t); return true; }
  _addPing(p, mine) { const t = performance.now() / 1000; if (p.s !== undefined) { const last = this.pings.filter(q => q.s !== undefined && q.mine === mine && t - q.t < 4).pop(); this.pings.push({ s: p.s, mine, t, prev: last ? last.s : -1 }); } else this.pings.push({ e: p.e, mine, t }); if (this.pings.length > 14) this.pings.shift(); }
  _gotPing(p) { if (!p || this.over) return; if (p.e !== undefined && this.edges[p.e]) { this.tips.add(p.e); this._addPing({ e: p.e }, false); } else if (this.stars[p.s]) { this._addPing({ s: p.s }, false); const q = this.pings[this.pings.length - 1]; if (q.prev >= 0) { const e = this.edge(q.prev, q.s); if (e) this.tips.add(e.i); } } else if (p.turn) { this.turnTip = { d: p.turn, t: performance.now() }; } this.emit('pinged', p, false); }
  turnHint(d) { this.ctx.send('ping', { turn: d }); }
  _wipe(x, y, len) { for (const q of this.clouds) if (q.o !== this.role && this.cloudOn(q)) { const c = this.cloudPos(q); if (Math.hypot(c.x - x, c.y - y) < q.r + .06) { const v = (this.wipe.get(q.i) || 0) + len; this.wipe.set(q.i, v); this.emit('wipe', q, v / 1.5, x, y); if (v > 1.5) { this.wipe.delete(q.i); const k = this.role + '.c'; this.ctx.shared.set(k, { ...(this.ctx.shared.get(k) || {}), [q.i]: +this.t.toFixed(2) }); this.emit('wiped', q); } } } }
  // ---------- halka ----------
  turn(deg) { const e = this.epoch(); if (e === null) return; const a = wrap(this.angle(this.role) + deg); this.rot = { e, a }; }
  _saveRot() { const e = this.epoch(); if (e === null || this.rot.e !== e) return; if (Math.abs(this.rot.a) <= TOL) this.rot.a = 0; this.ctx.shared.set(this.role + '.r', { e, a: +this.rot.a.toFixed(1) }); }
  // ---------- kayan yıldız ----------
  shoot(v = this.role, t = this.t) { if (this.free || this.ctx.level < 4 || this.over) return null; const T0 = 16, P = 27, k = Math.floor((t - T0) / P); if (k < 0) return null; const first = k % 2 ? 'B' : 'A', u = (t - T0 - k * P - (v === first ? 0 : 2.1)) / 2.1; if (u < 0 || u > 1 || this.arr(v + '.w').includes(k)) return null; const y0 = -.95 + ((k * 37) % 50) / 60; return { k, u, x: -1.25 + 2.5 * u, y: y0 + .55 * u }; }
  _wish(k) { const l = this.arr(this.role + '.w'); if (!l.includes(k)) this.ctx.shared.set(this.role + '.w', [...l, k]); this.emit('caught', k); }

  // ---------- ağ ----------
  _peerState(o) { if (!o) return; this.pd = o.s >= 0 ? { s: o.s, x: o.x, y: o.y, m: o.m } : null; this.pt = performance.now(); if (o.on || o.s >= 0) { const l = this.lampTo ||= {}; l.x = o.x; l.y = o.y; } if (o.r !== undefined) this.prot = { e: o.e, a: o.r }; }
  _send() { const d = this.d, l = this.lamp[this.role], o = { s: d ? d.s : -1, m: d ? d.m : -1, x: +(d ? d.x : l.x).toFixed(3), y: +(d ? d.y : l.y).toFixed(3), on: this.on_ ? 1 : 0 }, e = this.epoch(); if (e !== null) { o.e = e; o.r = +this.angle(this.role).toFixed(1); } this.ctx.state('d', o); }
  /** Çizginin üstündeki ilerleme 0..1 (yandan sapma büyükse 0) */
  _along(s, t, x, y) { const a = this.pos(s), b = this.pos(t), dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, u = ((x - a.x) * dx + (y - a.y) * dy) / (L * L), v = Math.abs((x - a.x) * dy - (y - a.y) * dx) / L; return v > .3 ? 0 : clamp(u); }
  /** İki parmak aynı çizgide mi? → {e, me, pr} */
  meeting() { const d = this.d, p = this.pd; if (!d || !p || p.s < 0) return null; const e = this.edge(d.s, p.s); if (!e || this.done.has(e.i) || (e === this.final && !this.ready)) return null; return { e, me: this._along(d.s, p.s, d.x, d.y), pr: this._along(p.s, d.s, p.x, p.y) }; }
  /** Partner ortak bir çizgiyi uzattı mı? → {e, s: karşılayacağım yıldız} */
  offer() {
    const p = this.pd; if (!p || p.s < 0 || this.d || this.over || this.free) return null; for (const e of this.edges) { if (e.o !== 'X' || this.done.has(e.i) || (e.a !== p.s && e.b !== p.s) || (e === this.final && !this.ready)) continue; const s = e.a === p.s ? e.b : e.a;
      if (this.stars[s].o !== this.role || this.clouded(s) || !(this.ghost(e) > .3 || this.tips.has(e.i) || (this.c.clue === 'num' && e === this.next) || (this.c.clue === 'mag' && e === this.card()))) continue; if (this.c.clue === 'num' && e !== this.next && e !== this.final) continue; if (this._along(p.s, s, p.x, p.y) > .22) return { e, s }; } return null;
  }
  update(dt) {
    if (this.lampTo) { const l = this.lamp[this.peer], k = 1 - Math.exp(-12 * dt); l.x += (this.lampTo.x - l.x) * k; l.y += (this.lampTo.y - l.y) * k; }
    if (this.pd) { const q = this.pdv ||= { x: this.pd.x, y: this.pd.y, s: this.pd.s }; if (q.s !== this.pd.s) { q.s = this.pd.s; const p = this.pos(q.s); q.x = p.x; q.y = p.y; } const k = 1 - Math.exp(-16 * dt); q.x += (this.pd.x - q.x) * k; q.y += (this.pd.y - q.y) * k; } else this.pdv = null;
    this._send(); if (this.free || this.over) return; if (this.d) this._segment();
    const m = this.meeting(); if (m && (m.e !== this.next ? this.c.clue !== 'num' || m.e === this.final : true) && m.me > .12 && m.pr > .12 && m.me + m.pr >= .93) { if (this.commit(m.e, 1)) { this.d = null; if (this.fin) this.fin.used = true; this.emit('met', m.e); } }
    if (this.auth) this._judge(dt);
  }
  /** Hakem: hizalama ve kaybetme (kurucu ya da tek başına oynayan insan) */
  _judge(dt) {
    const e = this.epoch(), S = this.ctx.shared; if (e !== null) { const ok = Math.abs(this.angle('A')) <= TOL && Math.abs(this.angle('B')) <= TOL; this.alignFor = ok ? this.alignFor + dt : 0; if (this.alignFor > HOLD) { this.alignFor = 0; S.set('al', { e, t: +this.t.toFixed(2) }); } }
    let why; if (this.livesLeft <= 0) why = 'lives'; else if (this.c.ink && this.used + this.need > this.inkMax + .001) why = 'ink'; else if (this.c.limit && this.t > this.c.limit + this.wishes * 6) why = 'dawn'; if (why) S.set('end', { win: 0, why, t: +this.t.toFixed(2) });
  }
  result() {
    const sec = Math.max(1, this.doneT - this.wishes * 6), miss = this.miss.length, par = this.c.par; let bad = (sec > par ? 1 : 0) + (miss > (this.c.lives ? 2 : 4) ? 1 : 0); const need = this.xCount > 0 ? Math.max(1, Math.ceil(this.xCount / 2)) : 99; if (this.gold >= need && bad) bad--;
    return { win: true, stars: 3 - bad, score: 500 + this.edges.length * 60 + Math.max(0, par * 1.5 - sec) * 8 + this.gold * 150 + this.wishes * 120 - miss * 50, sync: clamp(66 + (this.xCount ? this.gold / this.xCount * 30 : 26) + Math.min(6, this.wishes * 3) - miss * 3, 30, 100), stats: [{ label: 'Süre', value: Math.floor(this.doneT / 60) + ':' + String(Math.floor(this.doneT % 60)).padStart(2, '0') }, { label: 'Ortak çizgi', value: String(this.gold + 1) }, { label: 'Yanlış bağ', value: String(miss) }, ...(this.wishes ? [{ label: 'Dilek', value: String(this.wishes) }] : [])] };
  }
  destroy() { this.offs.forEach(f => f()); }
}
