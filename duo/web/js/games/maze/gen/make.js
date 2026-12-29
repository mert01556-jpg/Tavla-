// Bölüm üretici: reçete + tohum → çözülebilirliği kanıtlanmış harita. Bölgeler düzenek kapılarıyla ayrılır, sonra çözücü eler ve puanlar.
import { rng } from '../../../core/util.js';
import { Model, apply, clone, DX, DZ } from '../model.js';
import { solve } from './solve.js';
import { WORDS, pool } from '../words.js';

const nonOwn = { A: 'B', B: 'A' };
export const patterns = (lo, hi, strict) => { const m = new Map(); for (const w of WORDS) { const n = [...w.w].length; if (n < lo || n > hi) continue; m.set(w.pat, (m.get(w.pat) || 0) + 1); } return [...m].filter(([p]) => pool(p, 'A', strict).length >= (strict ? 4 : 3) || pool(p, 'B', strict).length >= (strict ? 4 : 3)); };

function build(R, spec, pat, first) {
  const [w, h, mech, , ex = {}] = spec, N = w * h, open = new Array(N).fill(0), nb = (c, d) => { const x = c % w + DX[d], z = (c / w | 0) + DZ[d]; return x < 0 || z < 0 || x >= w || z >= h ? -1 : z * w + x; }, eid = (a, b) => Math.min(a, b) * 2 + (Math.abs(a - b) === 1 ? 0 : 1), setOpen = (a, b) => open[Math.min(a, b)] |= Math.abs(a - b) === 1 ? 1 : 2;
  const m = { col: 0, pl: 0, syl: 0, lv: 0, dbl: 0, por: 0, one: 0, br: 0, rot: 0, sl: 0, ...mech }, bag = []; for (const t of ['col', 'pl', 'syl', 'lv', 'dbl', 'por', 'one', 'br']) for (let i = 0; i < m[t]; i++) bag.push([t, i]);
  const L = { w, h, g: [], p: [], v: [], o: [], r: [], b: [], gh: [] }, reg = new Int8Array(N).fill(-1), used = new Set();
  // dönen odalar: iç hücre
  for (let i = 0; i < m.rot; i++) { const c = R.pick([...Array(N).keys()].filter(c => { const x = c % w, z = c / w | 0; return x > 0 && z > 0 && x < w - 1 && z < h - 1 && !L.r.some(r => { const y = r.c; return Math.abs(y % w - x) + Math.abs((y / w | 0) - z) < 3; }); }) || []); if (c === undefined) return null; L.r.push({ c, m: R.chance(.7) ? [3, 6, 12, 9][R.int(0, 3)] : R.pick([5, 10]), v: -1 }); reg[c] = 100; used.add(c); }
  const nR = 1 + bag.length + m.rot * R.int(1, 2); if (nR > N / 3) return null;
  let seeds = R.shuffle([...Array(N).keys()].filter(c => reg[c] < 0)).slice(0, nR), fr = seeds.map((c, i) => (reg[c] = i, [c])), left = N - nR - m.rot, guard = 0;
  while (left > 0) { if (guard++ > 4000) return null; const sizes = fr.map(f => f.length), i = R.chance(.6) ? sizes.indexOf(Math.min(...sizes.map((s, j) => fr[j].some(c => [0, 1, 2, 3].some(d => { const n = nb(c, d); return n >= 0 && reg[n] < 0; })) ? s : 999))) : R.int(0, nR - 1); if (i < 0) continue; const c = R.pick(fr[i]), n = nb(c, R.int(0, 3)); if (n >= 0 && reg[n] < 0) { reg[n] = i; fr[i].push(n); left--; setOpen(c, n); } }
  // bölge içi döngüler
  for (let c = 0; c < N; c++) for (const d of [0, 1]) { const n = nb(c, d); if (n >= 0 && reg[n] === reg[c] && reg[c] < 100 && !(open[c] & (d ? 2 : 1)) && R.chance(.16)) setOpen(c, n); }
  const uf = [...Array(nR).keys()], find = a => uf[a] === a ? a : uf[a] = find(uf[a]);
  for (const r of L.r) { const ns = [0, 1, 2, 3].map(d => nb(r.c, d)); for (const n of ns) { if (reg[n] >= 100) return null; setOpen(r.c, n); uf[find(reg[n])] = find(reg[ns[0]]); } }
  const pairs = R.shuffle([...Array(N).keys()].flatMap(c => [0, 1].map(d => [c, nb(c, d)])).filter(([a, b]) => b >= 0 && reg[a] < 100 && reg[b] < 100 && reg[a] !== reg[b])), con = [];
  const free = f => { const a = [...Array(N).keys()].filter(c => !used.has(c) && (!f || f(c))); if (!a.length) return -1; const c = R.pick(a); return c; };
  let need = new Set(uf.map((_, i) => find(i))).size - 1; if (need !== bag.length) return null;
  const jobs = R.shuffle(bag), deg = c => [0, 1, 2, 3].filter(d => { const n = nb(c, d); return n >= 0 && open[Math.min(c, n)] & (d % 2 ? 2 : 1); }).length;
  // başlangıçlar: A sol kenarda (x=0), B arka sağ kenarda (z=0)
  const sA = R.int(1, h - 2) * w, sB = R.int(1, w - 2); L.s = { A: sA, B: sB }; used.add(sA).add(sB);
  let colR = R.chance(.5) ? 'A' : 'B'; const dblGate = [];
  for (const [t] of jobs) {
    if (t === 'por') { const roots = [...new Set(uf.map((_, i) => find(i)))]; if (roots.length < 2) return null; const [ra, rb] = R.shuffle(roots), a = free(c => reg[c] < 100 && find(reg[c]) === ra && deg(c) <= 2), b = free(c => reg[c] < 100 && find(reg[c]) === rb && deg(c) <= 2); if (a < 0 || b < 0) return null; used.add(a).add(b); L.o.push({ a, b }); uf[ra] = rb; continue; }
    const k = pairs.findIndex(([a, b]) => find(reg[a]) !== find(reg[b])); if (k < 0) return null; const [a, b] = pairs.splice(k, 1)[0], e = eid(a, b);
    if (t === 'one') { const j = pairs.findIndex(([p, q]) => (reg[p] === reg[a] && reg[q] === reg[b]) || (reg[p] === reg[b] && reg[q] === reg[a])); if (j < 0) return null; const [p, q] = pairs.splice(j, 1)[0], d1 = Math.abs(a - b) === 1 ? 0 : 1, fw = R.chance(.5), back = fw ? reg[b] : reg[a]; L.g.push({ t: 'one', e, d: fw ? d1 : d1 + 2 }); const d2 = Math.abs(p - q) === 1 ? 0 : 1; L.g.push({ t: 'one', e: eid(p, q), d: reg[p] === back ? d2 : d2 + 2 }); }
    else if (t === 'col') { L.g.push({ t: 'col', e, r: colR }); colR = nonOwn[colR]; }
    else if (t === 'br') L.g.push({ t: 'br', e, p: R.pick([7, 8, 9]), o: 0, f: R.int(0, 6) }), L.g.at(-1).o = Math.round(L.g.at(-1).p * .55 * 10) / 10;
    else if (t === 'syl') L.g.push({ t: 'syl', e, r: '?', n: 0 });
    else if (t === 'pl') { L.g.push({ t: 'pl', e, i: L.p.length }); L.p.push({ c: -1, k: 0 }); }
    else if (t === 'lv') { L.g.push({ t: 'lv', e, i: L.v.length, v: 0 }); L.v.push({ c: -1, k: 0, mod: 2 }); }
    else if (t === 'dbl') { const g = { t: 'lv', e, i: 0, v: 1 }; L.g.push(g); dblGate.push(g); }
    uf[find(reg[a])] = find(reg[b]);
  }
  for (const r of L.r) { r.v = L.v.length; L.v.push({ c: -1, k: 0, mod: r.m === 5 || r.m === 10 ? 2 : 4 }); }
  // kayan taşlar: aynı doğrultuda üç hücre, arası açık
  for (let i = 0; i < m.sl; i++) { const cand = []; for (let c = 0; c < N; c++) for (const d of [0, 1]) { const b = nb(c, d), e = b >= 0 ? nb(b, d) : -1; if (e < 0 || [c, b, e].some(q => used.has(q) || reg[q] >= 100)) continue; const op = (p, q) => open[p] & (d ? 2 : 1) || L.g.some(g => g.e === eid(p, q) && ['col', 'pl', 'syl'].includes(g.t)); if (op(c, b) && op(b, e)) cand.push([c, b, e]); } if (!cand.length) return null; const c = R.pick(cand); c.forEach(q => used.add(q)); const at = R.pick([0, 1, 1, 2]); L.b.push({ c, i: at }); if (i < L.p.length && R.chance(.6)) { const ends = [0, 1, 2].filter(q => q !== at); L.p[L.p.findIndex(p => p.c < 0)] && (L.p.find(p => p.c < 0).c = c[R.pick(ends)]); } }
  const M0 = free(c => { const x = c % w, z = c / w | 0; return x > 0 && z > 0 && x < w - 1 && z < h - 1 && reg[c] < 100; }); if (M0 < 0) return null; L.m = M0; used.add(M0);
  let k = 0; const place = o => { if (o.c < 0) { const c = free(q => reg[q] < 100 && (deg(q) <= 1 || R.chance(.35))); if (c < 0) return false; o.c = c; used.add(c); } o.k = k++; return true; };
  for (const p of L.p) { if (!place(p)) return null; if (ex.lg) p.lg = ex.lg; } for (const v of L.v) if (!place(v)) return null;
  // harfler: hece düzenine göre sahipler
  const syl = pat.split('-').map(Number), cnt = { A: 0, B: 0 }, own = syl.map((n, i) => { const r = i % 2 === 0 ? first : nonOwn[first]; cnt[r] += n; return { r, n: cnt[r] }; }); L.l = { A: [], B: [] };
  const sylG = L.g.filter(g => g.t === 'syl'); for (const g of sylG) { const o = own[R.int(0, own.length - 2)]; g.r = o.r; g.n = o.n; }
  const dist = (a, b) => Math.abs(a % w - b % w) + Math.abs((a / w | 0) - (b / w | 0)); for (const r of ['A', 'B']) { let prev = L.s[r]; for (let i = 0; i < cnt[r]; i++) { let best = -1, bs = -1; for (let t = 0; t < 3; t++) { const c = free(); if (c < 0) return null; const s = Math.min(6, dist(c, prev)) + R() * 3; if (s > bs) { bs = s; best = c; } } L.l[r].push(best); used.add(best); prev = best; } }
  if (ex.dec) { L.d = { A: [], B: [] }; for (const r of ['A', 'B']) for (let i = 0; i < ex.dec; i++) { const c = free(q => deg(q) <= 2); if (c < 0) return null; used.add(c); L.d[r].push(c); } }
  for (let i = 0; i < (ex.gh || 0); i++) { let ok = false; for (let t = 0; t < 40 && !ok; t++) { const p = [R.int(0, N - 1)]; while (p.length < R.int(3, 5)) { const c = p.at(-1), o = [0, 1, 2, 3].filter(d => { const n = nb(c, d); return n >= 0 && open[Math.min(c, n)] & (d % 2 ? 2 : 1) && !p.includes(n) && reg[n] < 100; }); if (!o.length) break; p.push(nb(c, R.pick(o))); } if (p.length >= 3 && !p.some(c => c === sA || c === sB || c === L.m || reg[c] >= 100 || L.gh.some(q => q.c.includes(c)) || L.b.some(b => b.c.includes(c)) || L.o.some(o => o.a === c || o.b === c))) { L.gh.push({ c: p, s: R.pick([.8, .95, 1.1]) }); ok = true; } } if (!ok) return null; }
  L.e = open.join(''); for (const key of ['g', 'p', 'v', 'o', 'r', 'b', 'gh']) if (!L[key].length) delete L[key]; L.pat = pat; L.f = first; return L;
}
/** Hızlı eleme: açgözlü ortak planla sonuna kadar gidilebiliyor mu? */
export function greedy(L) { const M = new Model(L), S = M.start(); let mv = [0, 0], n = 0, all = []; for (let g = 0; g < 24; g++) { const p = M.plan(S); if (!p) return null; if (!p.length && S.n.A >= M.KA && S.n.B >= M.KB) return { moves: n, mv, all }; for (const s of p) { if (!apply(M, S, s)) return null; n++; mv[s.r === 'A' ? 0 : 1]++; all.push(s); } if (S.A === L.l.A[S.n.A]) S.n.A++; if (S.B === L.l.B[S.n.B]) S.n.B++; } return null; }

/** Bir bölüm için geçerli adaylar arasından en iyisi. budget: ms */
export function make(spec, lvl, variant, budget = 9000) {
  const R = rng(`labirent:${lvl}:${variant}`), [w, h, mech, [lo, hi], ex = {}] = spec, strict = !!ex.hid || !!ex.mir, pats = patterns(lo, hi, strict), t0 = Date.now(), devices = (mech.pl || 0) + (mech.lv || 0) + (mech.dbl || 0) + (mech.rot || 0), stat = { tried: 0, built: 0, quick: 0, req: 0, ok: 0 }; let best = null;
  while (Date.now() - t0 < budget || (!best && Date.now() - t0 < budget * 8)) {
    stat.tried++; const tw = pats.map(([, n]) => Math.sqrt(n)); let x = R() * tw.reduce((a, b) => a + b), pi = 0; while ((x -= tw[pi]) > 0) pi++; const pat = lvl === 1 ? '3-2' : pats[pi][0]; let first = lvl === 1 ? 'A' : R.chance(.5) ? 'A' : 'B'; if (pool(pat, first, strict).length < (strict ? 4 : 3)) first = nonOwn[first]; if (pool(pat, first, strict).length < (strict ? 4 : 3)) continue;
    const L = build(R, spec, pat, first); if (!L) continue; stat.built++; const g = greedy(L); if (!g) continue; stat.quick++;
    const tgt = 30 + 95 * (lvl - 1) / 59; if (g.moves < tgt * .55 || g.moves > tgt * 1.75) continue; const bal = Math.min(...g.mv) / Math.max(...g.mv); if (bal < .5) continue; let sc = 5 * (1 - Math.abs(g.moves - tgt) / tgt) + bal * 2; if (best && sc < best.sc - 1.2) continue;
    // iki role de ihtiyaç var mı, her düzenek gerekli mi?
    if (devices) { const fa = solve(L, { frozen: 'B', only: 'A' }).ok, fb = solve(L, { frozen: 'A', only: 'B' }).ok; if (devices >= 2 ? fa || fb : fa && fb) continue; sc += (fa ? 0 : 1) + (fb ? 0 : 1); }
    if ((L.p || []).some((_, i) => solve(L, { dead: { p: new Set([i]) } }).ok) || (L.v || []).some((_, i) => solve(L, { dead: { v: new Set([i]) } }).ok) || (L.o || []).some((_, i) => solve(L, { dead: { o: i } }).ok) || (L.b || []).some((_, i) => solve(L, { dead: { b: new Set([i]) } }).ok)) continue; stat.req++;
    const f = solve(L, { lock: true }); if (!f.ok || f.stuck) continue; if (mech.dbl && f.path.filter(p => p.pull === 0).length < 2) continue; stat.ok++;
    let hand = 0, last = ''; for (const p of f.path) if (p.r && p.r !== last) { hand++; last = p.r; } sc += Math.min(12, hand) * .12; if (!best || sc > best.sc) best = { sc, L, moves: f.moves, reach: f.reach, hand, mv: g.mv };
  }
  if (best) { best.L.mv = best.moves; best.stat = stat; } return best || { stat };
}
