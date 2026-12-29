/* Harf Yarışı: iki rakip, aynı labirent, iki ayrı kelime. Labirent köşegene göre ayna simetriktir: A'nın yolu B'nin yolunun yansımasıdır, kimse şanslı başlamaz.
   Ortak kayıt (tek yazar):  rd {i tur, at başlangıç anı} (hakem)   w.<i> {w:'A'|'B'|null, t} (hakem)   e.<i>.<rol> bitiriş anı   hd.<rol> {i,k} cepteki güç
   pw.<rol> [{i,k,t}] kullanılan güçler   tz.<rol> [{i,c,t}] kurduğu kapanlar   ty.<rol> [{i,c,t}] bastığı kapanlar   py.<rol> işlenen hırsızlık sayısı   bx.<i>.<rol> [[kutu, an]]   q<i>.<rol>.m/.n/.tk → turun Core kayıtları (core.js) */
import { Emitter, rng, clamp } from '../../core/util.js';
import { Model, other } from './model.js';
import { Core } from './core.js';
import { WORDS } from './words.js';
import { STEP } from './dims.js';
import { POW } from './guc.js';

export const N = 7, LIMIT = 100, REFILL = 9, GRACE = 1, HEART = 4 * N + 4;
export const ZOR = [null, { ad: 'Tatlı', v: .6, th: 1.15 }, { ad: 'Hırslı', v: .78, th: .6 }, { ad: 'Acımasız', v: .97, th: .2 }];
/** Köşegene göre yansıma */
export const T = c => (c % N) * N + (c / N | 0);
const Te = e => T(e >> 1) * 2 + ((e & 1) ^ 1);

const bfs = (M, role, from) => { const S = { A: -1, B: -1, lv: [], sl: [], n: { A: 0, B: 0 } }, d = new Int16Array(N * N).fill(-1), q = [from]; d[from] = 0; for (let h = 0; h < q.length; h++) for (let k = 0; k < 4; k++) { const n = M.step(role, q[h], k, S); if (n >= 0 && d[n] < 0) { d[n] = d[q[h]] + 1; q.push(n); } } return d; };
/** Tohumdan simetrik labirent */
export function raceMap(seed) {
  const r = rng('yaris:' + seed), e = new Array(N * N).fill(0), up = Array.from({ length: N * N }, (_, i) => i), find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, orb = [];
  for (let c = 0; c < N * N; c++) for (const s of [0, 1]) { if (s ? c >= N * (N - 1) : c % N === N - 1) continue; const k = c * 2 + s; if (k < Te(k)) orb.push(k); }
  const ends = k => [k >> 1, (k >> 1) + (k & 1 ? N : 1)], put = k => { for (const q of [k, Te(k)]) e[q >> 1] |= q & 1 ? 2 : 1; }, rest = [];
  for (const k of r.shuffle(orb)) { let j = false; for (const q of [k, Te(k)]) { const [a, b] = ends(q).map(find); if (a !== b) { up[a] = b; j = true; } } j ? put(k) : rest.push(k); }
  for (const k of rest.splice(0, Math.round(rest.length * .3))) put(k);
  const L = { w: N, h: N, e: e.join(''), s: {}, m: HEART, l: { A: [], B: [] }, g: [] }, z = r.int(4, 6); L.s.A = z * N; L.s.B = z;
  // kestirmeler: renk perdesi (kendi renginden geçilir) ve tek yön okları, yalnız gerçekten yol kısaltan duvarlara
  const base = new Model(L), gain = k => { const [a, b] = ends(k); return bfs(base, 'A', a)[b]; }, cut = rest.map(k => [gain(k), k]).filter(x => x[0] >= 5).sort((a, b) => b[0] - a[0]).slice(0, 7).map(x => x[1]);
  r.shuffle(cut).slice(0, 4).forEach((k, i) => { if (i < 2) { const f = r.chance(.5) ? 'A' : 'B'; L.g.push({ t: 'col', e: k, r: f }, { t: 'col', e: Te(k), r: other(f) }); } else { const d = (k & 1) + (r.chance(.5) ? 2 : 0); L.g.push({ t: 'one', e: k, d }, { t: 'one', e: Te(k), d: d ^ 1 }); } });
  return L;
}
const uniq = WORDS.filter(w => new Set(w.w).size === [...w.w].length), byLen = n => uniq.filter(w => [...w.w].length === n);
/** Tur: kelimeler, harf yerleri, kutular */
export function raceRound(L0, seed, i, len) {
  const r = rng(`tur:${seed}:${i}`), M = new Model(L0), wa = r.pick(byLen(len)), wb = r.pick(byLen(len).filter(w => w !== wa)), diag = c => c === T(c), start = new Set([L0.s.A, L0.s.B, L0.m]); let best = null;
  for (let t = 0; t < 60; t++) { const use = new Set(start), out = []; let at = L0.s.A, sum = 0, bad = 0; for (let k = 0; k < len; k++) { const d = bfs(M, 'A', at), c = r.shuffle(Array.from({ length: N * N }, (_, x) => x).filter(x => !diag(x) && !use.has(x) && d[x] >= 3 && d[x] <= 9))[0]; if (c === undefined) { bad = 1; break; } use.add(c); use.add(T(c)); out.push(c); sum += d[c]; at = c; } if (bad) continue; const fin = bfs(M, 'A', at)[L0.m]; sum += fin; const sc = Math.abs(sum - (len + 1) * 5.4) + (fin < 3 ? 6 : 0); if (!best || sc < best.sc) best = { sc, out, use, sum }; }
  const free = Array.from({ length: N * N }, (_, x) => x).filter(x => !best.use.has(x)), dg = r.shuffle(free.filter(diag)), sd = r.shuffle(free.filter(x => !diag(x)))[0], box = [...dg.slice(0, 2), ...(sd === undefined ? [] : [sd, T(sd)])];
  const ch = w => [...w.w]; return { i, L: { ...L0, l: { A: best.out, B: best.out.map(T) } }, sum: best.sum, box, word: { A: ch(wa), B: ch(wb), w: { A: wa, B: wb }, L: [], dec: { A: [], B: [] }, hidden: false, mirror: false } };
}
export const LENS = { 1: [7], 3: [5, 6, 7, 6, 6], 5: [5, 5, 6, 6, 7, 6, 6] };

const scope = (sh, p) => { const offs = []; return { get: (k, d) => sh.get(p + k, d), set: (k, v) => sh.set(p + k, v), on: (ev, f) => { const o = sh.on('*', (k, v, r) => { if (k.startsWith(p)) f(k.slice(p.length), v, r); }); offs.push(o); return o; }, off: () => offs.forEach(f => f?.()) }; };

/** Yarışın kuralları (görüntüsüz): insan ekranı da bot da bunu kullanır. Olaylar: round, go, collect, power, box, end, over */
export class Race extends Emitter {
  constructor(ctx, { speed = 1 } = {}) {
    super(); this.ctx = ctx; this.me = ctx.role; this.you = other(this.me); this.speed = speed; this.sh = ctx.shared; this.total = [1, 3, 5].includes(+ctx.params?.yaris) ? +ctx.params.yaris : 3; this.need = (this.total + 1) / 2; this.seed = ctx.seed; this.L0 = raceMap(this.seed); this.i = -1; this.ref = ctx.isHost || ctx.solo && !ctx.isBot; this.rounds = [];
    this.off = this.sh.on('*', (k, v, rem) => { if (!rem) return; if (k === 'pw.' + this.you) this._seen(v); else if (k.startsWith('bx.')) this.emit('box', this.you, v[v.length - 1]?.[0]); else if (k.startsWith('w.')) this._won(); else if (k === 'ty.' + this.you && v[v.length - 1]?.i === this.i) this.emit('trap', this.you, v[v.length - 1].c); });
  }
  round(i) { return this.rounds[i] ||= raceRound(this.L0, this.seed, i, LENS[this.total][Math.min(i, LENS[this.total].length - 1)]); }
  get R() { return this.round(Math.max(0, this.i)); }
  get at() { return this.sh.get('rd')?.at ?? 1e9; }
  get won() { return this.sh.get('w.' + this.i) || null; }
  get score() { const s = { A: 0, B: 0 }; for (let i = 0; i < 9; i++) { const w = this.sh.get('w.' + i); if (w?.w) s[w.w]++; } return s; }
  get max() { return LENS[this.total].length; }
  get isOver() { const s = this.score; return Math.max(s.A, s.B) >= this.need || !!this.won && this.i + 1 >= this.max; }
  /** 'wait' | 'run' | 'won' */
  get phase() { return this.i < 0 ? 'wait' : this.won ? 'won' : this.ctx.time() < this.at ? 'wait' : 'run'; }
  n(r) { return this.core?.S.n[r] || 0; }
  get len() { return this.R.word.A.length; }
  get held() { const h = this.sh.get('hd.' + this.me); return h && h.i === this.i ? h.k : null; }
  heldOf(r) { const h = this.sh.get('hd.' + r); return h && h.i === this.i ? h.k : null; }
  /** r oyuncusunun üstünde k gücünün kalan süresi */
  fx(r, k) { const by = k === 'kanat' ? r : other(r), l = this.sh.get('pw.' + by, []); let left = 0; for (let j = l.length - 1; j >= 0 && l[j].i === this.i; j--) if (l[j].k === k) left = Math.max(left, POW[k].d - (this.ctx.time() - l[j].t)); return Math.max(0, left); }
  /** r oyuncusunun kurduğu, henüz basılmamış kapanlar (en çok 2) */
  traps(r) { const hit = this.sh.get('ty.' + other(r), []); return this.sh.get('tz.' + r, []).filter(x => x.i === this.i && !hit.some(y => y.i === x.i && y.c === x.c && y.t >= x.t)).slice(-2); }
  /** Kapana sıkışma: kalan süre */
  stuck(r) { const l = this.sh.get('ty.' + r, []), x = l[l.length - 1]; return x && x.i === this.i ? Math.max(0, POW.kapan.d - (this.ctx.time() - x.t)) : 0; }
  boxOn(b) { let last = -99; for (const r of ['A', 'B']) for (const [j, t] of this.sh.get(`bx.${this.i}.${r}`, [])) if (j === b) last = Math.max(last, t); return this.ctx.time() - last > REFILL; }

  _open(i) {
    this.scope?.off(); this.i = i; const R = this.round(i), sc = this.scope = scope(this.sh, `q${i}.`), c = this.core = new Core({ role: this.me, shared: sc, time: () => this.ctx.time() }, this.M = new Model(R.L), { speed: this.speed }); this.went = false; this.wonAt = -1;
    c.on('collect', (r, k) => this.emit('collect', r, k)); c.on('bump', (...a) => this.emit('bump', ...a)); c.on('step', m => this.emit('step', m)); const ar = c._arrive.bind(c); c._arrive = x => { ar(x); this._enter(x); }; this.emit('round', i); if (this.won) this._won(); this._seen(this.sh.get('pw.' + this.you, []), true);
  }
  _seen(l, quiet) { const x = l[l.length - 1]; if (!x) return; const n = l.filter(q => q.k === 'hirsiz').length, py = this.sh.get('py.' + this.me, 0); if (n > py) { this.sh.set('py.' + this.me, n); const c = this.core; if (x.i === this.i && c && c.S.n[this.me] > 0 && !this.sh.get(`e.${this.i}.${this.me}`) && !this.won) { c.S.n[this.me]--; c.ctx.shared.set(this.me + '.n', c.S.n[this.me]); this.emit('stolen', this.me); } } if (!quiet && x.i === this.i) this.emit('power', this.you, x.k); }
  _won() { if (this.won && this.wonAt !== this.i) { this.wonAt = this.i; this.core?.stop(); this.emit('end', this.won); } }
  _enter(c) {
    if (this.phase !== 'run') return; const b = this.R.box.indexOf(c), S = this.core.S, t = +this.ctx.time().toFixed(2);
    if (this.traps(this.you).some(x => x.c === c)) { this.core.stop(); this.sh.set('ty.' + this.me, [...this.sh.get('ty.' + this.me, []), { i: this.i, c, t }].slice(-10)); this.emit('trap', this.me, c); }
    if (b >= 0 && !this.held && this.boxOn(b)) { const k = `bx.${this.i}.${this.me}`, l = this.sh.get(k, []), lag = S.n[this.you] - S.n[this.me], r = rng(`${this.seed}:${this.i}:${b}:${l.length}:${this.me}`), p = lag >= 2 && S.n[this.you] < this.len ? r.pick(['hirsiz', 'hirsiz', 'buz']) : lag > 0 ? r.pick(['buz', 'kanat', 'hirsiz', 'kapan', 'buz']) : r.pick(['kanat', 'sis', 'kapan', 'kanat', 'sis', 'buz']); this.sh.set(k, [...l, [b, t]]); this.sh.set('hd.' + this.me, { i: this.i, k: p }); this.emit('box', this.me, b, p); }
    this._fin(c, t);
  }
  _fin(c, t) { if (c === this.R.L.m && this.core.S.n[this.me] >= this.len && this.sh.get(`e.${this.i}.${this.me}`) === undefined) { this.sh.set(`e.${this.i}.${this.me}`, t); this.core.stop(); this.emit('home', this.me); } }
  use() { const k = this.held; if (!k || this.phase !== 'run' || this.fx(this.me, 'buz') > 0) return null; if (k === 'hirsiz' && !this.n(this.you)) return 'bos'; const at = this.core.S[this.me]; if (k === 'kapan') { if (at === HEART) return 'kalp'; this.sh.set('tz.' + this.me, [...this.sh.get('tz.' + this.me, []), { i: this.i, c: at, t: +this.ctx.time().toFixed(2) }].slice(-6)); } this.sh.set('hd.' + this.me, null); this.sh.set('pw.' + this.me, [...this.sh.get('pw.' + this.me, []), { i: this.i, k, t: +this.ctx.time().toFixed(2) }].slice(-14)); this.emit('power', this.me, k); return k; }
  update(dt) {
    const t = this.ctx.time(), rd = this.sh.get('rd'); if (!rd) { if (this.ref) this.sh.set('rd', { i: 0, at: +(t + 3.2).toFixed(2) }); return; } if (rd.i !== this.i) this._open(rd.i); const c = this.core, ph = this.phase;
    if (ph === 'run') { if (!this.went) { this.went = true; this.emit('go'); } const z = Math.max(this.fx(this.me, 'buz'), this.stuck(this.me)); if (z > 0) c.stun = Math.max(c.stun, .06); c.dur = STEP / (this.speed * (this.fx(this.me, 'kanat') > 0 ? 1.6 : 1)); if (c.mv) c.mv.dur = z > 0 ? 1e6 : c.dur; c.update(dt, t); if (!c.mv) this._fin(c.S[this.me], +t.toFixed(2)); }
    if (this.ref) this._judge(t);
  }
  _judge(t) {
    const w = this.won, i = this.i; if (!w) { if (t < this.at) return; const a = this.sh.get(`e.${i}.A`), b = this.sh.get(`e.${i}.B`), f = Math.min(a ?? 1e9, b ?? 1e9); let r; if (f < 1e9 && (t - f > GRACE || (a !== undefined && b !== undefined))) r = Math.abs((a ?? 1e9) - (b ?? 1e9)) < .05 ? null : (a ?? 1e9) < (b ?? 1e9) ? 'A' : 'B'; else if (f === 1e9 && t - this.at > LIMIT) { const d = this.n('A') - this.n('B'); r = d > 0 ? 'A' : d < 0 ? 'B' : null; } if (r !== undefined) { this.sh.set('w.' + i, { w: r, t: +t.toFixed(2), n: { A: this.n('A'), B: this.n('B') }, s: +((f < 1e9 ? f : t) - this.at).toFixed(1) }); this._won(); } return; }
    if (t - w.t < 4.4) return; if (this.isOver) { if (!this.done) { this.done = true; this.emit('over', this.result()); } } else this.sh.set('rd', { i: i + 1, at: +(t + 4.4).toFixed(2) });
  }
  result() {
    const s = this.score, w = s.A === s.B ? null : s.A > s.B ? 'A' : 'B', rounds = []; let fast = null, let_ = { A: 0, B: 0 }; for (let i = 0; i <= this.i; i++) { const x = this.sh.get('w.' + i); if (!x) continue; rounds.push({ A: x.w === 'A' ? 1 : 0, B: x.w === 'B' ? 1 : 0 }); for (const r of ['A', 'B']) let_[r] += x.n?.[r] || 0; if (x.w && (!fast || x.s < fast.s)) fast = { s: x.s, r: x.w, i }; }
    const pw = r => this.sh.get('pw.' + r, []).length; return { winner: w, points: s, rounds, let: let_, fast, pw: { A: pw('A'), B: pw('B') } };
  }
  destroy() { this.off?.(); this.scope?.off(); }
}

/** Otomatik yarışçı: bot rakip ve testler */
export class Runner {
  constructor(race, { th = .1 } = {}) { this.r = race; this.th = th; this.t = .3; this.pw = 0; }
  update(dt) {
    const r = this.r, c = r.core; if (!c || r.phase !== 'run') return; if (r.held) { if ((this.pw += dt) > 1.2 + this.th * 2 && r.use() !== 'bos') this.pw = 0; } else this.pw = 0; if (c.moving || c.q.length || c.stun > 0) return; if ((this.t -= dt) > 0) return;
    const S = c.S, M = r.M, me = r.me, k = S.n[me], to = k < r.len ? M.L.l[me][k] : M.L.m; let p = M.route(me, S, to); if (!p) return; if (!r.held && p.length > 3) for (let b = 0; b < r.R.box.length; b++) if (r.boxOn(b)) { const q = M.route(me, S, r.R.box[b]); if (q?.length && q.length <= 3) { p = q; break; } } c.go(p); this.t = this.th * (.5 + Math.random());
  }
}
