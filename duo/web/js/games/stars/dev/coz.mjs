// Kazanılabilirlik kanıtı (yalnız geliştirme).  node dev/coz.mjs [ilk son] [yaz]
// Her bölümde, baştan sona bütün bağlar için gerçek fizik adımıyla (DT) bir atış + yakalama anı + denetim olayları bulur ve bunları
// temiz bir dünyada gerçek olaylarla yeniden oynatıp yakalandığını doğrular. Işık duvarı ve kör yıldızlı bölümlerde geri izlemeli arama ile sıra (ord) çıkar.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { build, litSet } from '../setup.js'; import { LEVELS } from '../levels.js'; import { MAPS } from '../maps.js'; import { DT, PERF, HOLD_MAX, segDist } from '../world.js';
const here = path.dirname(fileURLToPath(import.meta.url));
export const saveMaps = M => { const f = path.join(here, '../maps.js'), head = fs.readFileSync(f, 'utf8').split('\n')[0]; fs.writeFileSync(f, head + '\nexport const MAPS = [\n' + M.map(m => JSON.stringify(m || {})).join(',\n') + '\n];\n'); };
const bossOf = (n, open) => ({ open, t: 0, ax: .42 + (n % 3) * .09, ay: .5 + (n % 2) * .16, w: .42 + n * .035, w2: .33 + n * .03, p: n, p2: n * 1.7 });
const clean = w => { for (const c of w.ctl) c.force = null; };
/** s→j için kusursuz yakalama. j=-2: tutulmanın kalbi. done: çizili bağlar */
export function solve(n, map, s, j, done, { limit = 26000 } = {}) {
  const b = build(n, map), w = b.world, core = j === -2; w.lines = new Set(done); if (b.c.boss) w.boss = bossOf(b.c.boss, core); const dial = w.dial?.c, slew = w.ctl.filter(c => c.kind === 'slew' && c !== dial), holds = w.wells.filter(q => q.k === 'd'); let tested = 0;
  const combos = []; for (const d of dial ? [0, 30, -30, 60, -60, 95, -95, 140, -140] : [null]) for (const u of slew.length ? [.5, .05, .95, .28, .72] : [null]) for (const u2 of slew.length > 1 ? [.5, .05, .95] : [null]) for (const h of holds.length ? [null, .1, .5, .9] : [null]) combos.push({ d, u, u2, h });
  const setC = (q, t0) => { if (dial) dial.force = q.d; if (slew[0]) slew[0].force = q.u; if (slew[1]) slew[1].force = q.u2; holds.forEach((k, i) => k.c.force = q.h !== null && i === (q.hi || 0) ? x => x > t0 + q.h && x < t0 + q.h + HOLD_MAX - .02 ? 1 : 0 : 0); for (const g of w.gates) g.c.force = 1; };
  const run = (q, a, v, t0, dt) => { setC(q, t0); tested++; const z = w.launch({ s, t0, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); let bd = 9, bt = 0; while (z.live && z.t < t0 + 6) { w.step(z, dt); if (core) { if (z.j === -2) { bd = 0; bt = z.te; } continue; } const p = w.SP[j], d = Math.hypot(p.x - z.x, p.y - z.y); if (z.live && d < bd && w.open(j, z.t)) { bd = d; bt = z.t; } else if (bd < .05 && d > bd + .1) break; } return { d: bd, t: bt }; };
  const times = b.world.belts.length || w.pul.size || w.dr.size || w.dial?.w || b.c.boss ? [6, 6.7, 7.4, 8.1, 8.8, 9.5, 10.6] : [6];
  for (const q of combos) for (const t0 of times) { setC(q, t0); const P = w.pos(t0), B = core ? w.bossPos(t0 + .7) : P[j], a0 = Math.atan2(B.y - P[s].y, B.x - P[s].x); for (const v of [.95, .72, 1.14, .55]) for (let i = 0; i < 41; i++) { const a = a0 + (i + 1 >> 1) * (i % 2 ? 1 : -1) * .038 * (i > 24 ? 1.5 : 1); let r = run(q, a, v, t0, 1 / 45); if (r.d > .11) continue; let A = a, R = run(q, A, v, t0, DT); for (let st = .02; st > .0009 && R.d > PERF * .6; st *= .55) for (const g of [-st, st]) { const x = run(q, A + g, v, t0, DT); if (x.d < R.d) { R = x; A += g; } } if (R.d > PERF * .85) continue;
        const sol = { s, j, a: A, v, t0, q, t: R.t, d: R.d }; if (replay(n, map, sol, done)) { clean(w); return { ...sol, tested }; } } if (tested > limit) return null; }
  return null;
}
/** Temiz dünyada yalnız gerçek olaylarla yeniden oynat */
export function replay(n, map, o, done) {
  const b = build(n, map), w = b.world, core = o.j === -2; w.lines = new Set(done); if (b.c.boss) w.boss = bossOf(b.c.boss, core); const dial = w.dial?.c, slew = w.ctl.filter(c => c.kind === 'slew' && c !== dial), holds = w.wells.filter(q => q.k === 'd'); if (dial) { if (Math.abs(o.q.d - dial.v0) / dial.speed > o.t0 - .1) return false; dial.add(0, o.q.d); } if (slew[0]) slew[0].add(0, o.q.u); if (slew[1]) slew[1].add(0, o.q.u2); if (o.q.h !== null && holds[o.q.hi || 0]) { const c = holds[o.q.hi || 0].c; c.add(o.t0 + o.q.h + .001, 1); }
  const c = { s: o.s, t0: o.t0, vx: Math.cos(o.a) * o.v, vy: Math.sin(o.a) * o.v, p: core ? [] : [o.t] };
  if (w.gates.length) { for (const g of w.gates) g.c.force = 1; const z = w.launch({ ...c, p: [] }), hit = new Map(); while (z.live && z.t < o.t) { w.step(z, DT); for (const g of w.gates) if (!hit.has(g) && segDist(z.x, z.y, g.x - g.dx, g.y - g.dy, g.x + g.dx, g.y + g.dy) < .05) hit.set(g, z.t); } for (const g of w.gates) { g.c.force = null; if (hit.has(g)) g.c.add(hit.get(g) - .4, 1); } }
  const z = w.launch(c); w.run(z, o.t0 + 7); return core ? z.j === -2 : z.j === o.j && z.q === 2;
}
export function prove(n, map) {
  const b = build(n, map), ord = [], sols = [], pre = b.edges.filter(e => e.pre).map(e => e.i), memo = new Map(), dep = !!(b.c.v); let nodes = 0;
  const find = (e, done, lit) => { for (const [s, j] of [[e.a, e.b], [e.b, e.a]]) { if (!lit.has(s) || b.stars[s].kor) continue; const k = `${s}-${j}` + (dep ? ':' + [...done].sort((x, y) => x - y).join(',') : ''); if (!memo.has(k)) memo.set(k, solve(n, map, s, j, done)); const r = memo.get(k); if (r) return r; } return null; };
  const go = (done, lit) => { const left = b.act.filter(e => !done.has(e.i)); if (!left.length) return true; if (++nodes > 60) return false; const L = left.filter(e => (lit.has(e.a) && !b.stars[e.a].kor) || (lit.has(e.b) && !b.stars[e.b].kor)).sort((x, y) => x.len - y.len); for (const e of L) { const r = find(e, done, lit); if (!r) continue; const d2 = new Set(done).add(e.i); ord.push(e.i); sols.push(r); if (go(d2, litSet(b.start, b.edges, d2, lit))) return true; ord.pop(); sols.pop(); if (!dep) return false; } return false; };
  const d0 = new Set(pre), ok = go(d0, litSet(b.start, b.edges, d0)); let core = 0; if (ok && b.c.boss) for (const r of ['A', 'B']) if (b.stars.some(s => s.o === r && solve(n, map, s.i, -2, b.edges.map(e => e.i)))) core++; return { ok: ok && (!b.c.boss || core === 2), ord, sols, eksik: b.act.length - ord.length, core };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [a = 1, z = 60, yaz] = process.argv.slice(2), M = MAPS.slice(); let bad = 0; for (let n = +a; n <= +z; n++) { const t = Date.now(), r = prove(n, M[n - 1]); if (!r.ok) bad++; console.log(String(n).padStart(2), LEVELS[n - 1].f.padEnd(8), r.ok ? 'KANITLANDI' : `ÇÖZÜLEMEDİ (eksik ${r.eksik}, kalp ${r.core})`, `sıra ${r.ord.join('>')}`, `en uzak ${Math.max(0, ...r.sols.map(s => s.d)).toFixed(3)}`, ((Date.now() - t) / 1000).toFixed(1) + 's'); if (yaz && r.ok) { if (LEVELS[n - 1].c.v || LEVELS[n - 1].c.o) M[n - 1] = { ...M[n - 1], ord: r.ord }; saveMaps(M); } } console.log('çözülemeyen:', bad);
}
