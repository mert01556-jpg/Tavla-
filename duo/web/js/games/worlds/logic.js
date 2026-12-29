// Çıkmaz arayıcı: kapıların ayırdığı bölmeler üzerinde iki kişilik iyimser arama. “Çözüm yok” diyorsa gerçekten yoktur (zıplama, sandık, ışın hep başarılı sayılır).
// Yalnız denetçi (check.mjs --kapi) kullanır: hangi ölüm ikiliyi kapıların arkasında çaresiz bırakır, tek kişi bitişe varabilir mi.
import { T } from './engine.js';
const CAP = 30000;
export class Logic {
  constructor(L) {
    this.L = L; const { W, H, t } = L, wall = new Set(); for (const o of L.doors) for (const [x, y] of o.cells) wall.add(y * W + x); const id = this.id = new Int16Array(W * H).fill(-1); let n = 0;
    for (let i = 0; i < W * H; i++) { if (id[i] >= 0 || t[i] === T.ROCK || wall.has(i)) continue; const st = [i]; id[i] = n; while (st.length) { const c = st.pop(), x = c % W; for (const [q, ok] of [[c + 1, x < W - 1], [c - 1, x > 0], [c + W, true], [c - W, true]]) if (ok && q >= 0 && q < W * H && id[q] < 0 && t[q] !== T.ROCK && !wall.has(q)) { id[q] = n; st.push(q); } } n++; }
    this.n = n; const near = cells => { const s = new Set(); for (const [x, y] of cells) for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (a >= 0 && b >= 0 && a < W && b < H && id[b * W + a] >= 0) s.add(id[b * W + a]); return [...s]; };
    this.doors = L.doors.map(o => ({ o, c: near(o.cells) })).filter(d => d.c.length > 1); this.at = {}; for (const o of L.list) this.at[o.k] = o.cells.map(([x, y]) => id[y * W + x]).filter(q => q >= 0); this.soft = !!(L.echo || L.mirror.length); this.plain = L.plates.filter(o => !o.keep && !o.lag && !this.soft && !o.need); this.crateC = L.crates.map(q => id[q.y * W + q.x]);
    this.terms = new Map(); for (const d of this.doors) this.terms.set(d, d.o.on ? String(L.def.o[d.o.k].on).split('|').map(z => z.split('&').map(q => { q = q.trim(); return q[0] === '!' ? [q.slice(1), true] : [q, false]; })) : [[]]);
  }
  /** s: {a, pa, b, pb, va, vb}: bölme, basılan plaka, görülmüş bölmeler */
  lit(k, neg, on, s) {
    const L = this.L, o = L.objs[k], v = s.va | s.vb, seen = this.at[k]?.some(c => v >> c & 1); if (!o) return k === 'first' ? !neg : true; if (o.t === 'plate') { const cnt = (s.pa === k && on !== 'A' ? 1 : 0) + (s.pb === k && on !== 'B' ? 1 : 0), need = o.w2 || 1; if (neg) return cnt < need; if (cnt >= need) return true; const cr = L.crates.length && (L.rifts.length || seen && this.crateC.some(c => v >> c & 1)); if (cr) return true; if (o.keep || o.lag || this.soft) return seen; return false; }
    if (o.t === 'lever' || o.t === 'mir') return seen || neg; if (o.t === 'btn') return neg || seen; if (o.t === 'sync') { if (neg) return true; return this.at[k].some((c, i) => (s.va >> c & 1) && this.at[k].some((d, j) => (this.at[k].length < 2 || i !== j) && (s.vb >> d & 1))); } return true;
  }
  open(d, mover, s) { return this.terms.get(d).some(z => z.every(([k, neg]) => this.lit(k, neg, mover, s))); }
  *next(s, solo) {
    for (const r of solo ? [solo] : ['A', 'B']) { const a = r === 'A', c = a ? s.a : s.b, p = a ? s.pa : s.pb, mk = (q, pl) => a ? { ...s, a: q, pa: pl, va: s.va | 1 << q } : { ...s, b: q, pb: pl, vb: s.vb | 1 << q }; if (p) yield mk(c, ''); for (const o of this.plain) if (o.k !== p && (!o.who || o.who === r) && this.at[o.k].includes(c)) yield mk(c, o.k); for (const d of this.doors) if (d.c.includes(c) && this.open(d, r, s)) for (const q of d.c) if (q !== c) yield mk(q, ''); }
  }
  key(s) { return s.a + ',' + s.pa + ',' + s.b + ',' + s.pb + ',' + s.va + ',' + s.vb; }
  goal(s, solo) { const e = this.L.exit, W = this.L.W; this.ex ||= { A: this.id[e.A[1] * W + e.A[0]], B: this.id[e.B[1] * W + e.B[0]] }; return solo ? s[solo.toLowerCase()] === this.ex[solo] : s.a === this.ex.A && s.b === this.ex.B; }
  /** Bitişe giden bir yol var mı (iyimser). null: arama sığmadı */
  solve(starts, solo) { const seen = new Set(), q = []; for (const s of starts) { const k = this.key(s); if (!seen.has(k)) { seen.add(k); q.push(s); } } while (q.length) { const s = q.pop(); if (this.goal(s, solo)) return true; if (seen.size > CAP) return null; for (const z of this.next(s, solo)) { const k = this.key(z); if (!seen.has(k)) { seen.add(k); q.push(z); } } } return false; }
  state(a, b) { return { a, pa: '', b, pb: '', va: 1 << a, vb: 1 << b }; }
  /** Denetçi: taze dönemden erişilen her ikili durumda biri ölürse çıkmaz oluyor mu; tek kişi bitirebiliyor mu */
  audit() {
    const L = this.L, W = L.W, out = [], cc = r => [L.start[r], ...Array.from({ length: L.ncp }, (_, i) => { const l = L.cps.filter(q => q.n === i + 1), q = r === 'A' ? l[0] : l.at(-1); return [q.x, q.y]; })].map(([x, y]) => this.id[y * W + x]), C = { A: cc('A'), B: cc('B') }, solo = []; if (!this.doors.length) return { out, solo };
    for (let n = 0; n <= L.ncp; n++) for (const r of 'AB') { const s = this.state(C.A[n], C.B[n]); if (this.solve([s], r)) solo.push(n + r); }
    const seen = new Set(), q = [this.state(C.A[0], C.B[0])], bad = new Map(), last = (r, v) => { let c = C[r][0]; for (let i = 1; i <= L.ncp; i++) if (v >> C[r][i] & 1) c = C[r][i]; return c; }; seen.add(this.key(q[0])); while (q.length && seen.size < CAP) { const s = q.pop(); for (const r of 'AB') { const z = r === 'A' ? { ...s, a: last('A', s.va), pa: '' } : { ...s, b: last('B', s.vb), pb: '' }, k = this.key(z); if (!bad.has(k)) { bad.set(k, this.solve([z]) === false); if (bad.get(k)) out.push(`${r} ölür: A bölme ${z.a}${z.pa && '@' + z.pa}, B bölme ${z.b}${z.pb && '@' + z.pb}`); } } for (const z of this.next(s)) { const k = this.key(z); if (!seen.has(k)) { seen.add(k); q.push(z); } } } return { out: [...new Set(out)], solo, full: seen.size >= CAP, n: seen.size };
  }
}
