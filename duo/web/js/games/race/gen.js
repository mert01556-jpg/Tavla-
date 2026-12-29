// Yol içeriği: desenler ve bölüm kurucusu. Tüm sonuçlar tohumdan gelir; iki telefonda birebir aynıdır.
import { rng, clamp } from '../../core/util.js';
import { levelDef } from './data.js';
import { Track, laneX as X, LANE, Z } from './track.js';

/** Trafik: konum = s + k·(R − s); R takımın ilerlemesi. Böylece trafik iki telefonda aynı yerde durur ve karşılaşma hep aynı noktada olur. */
export const trafficS = (o, R) => o.s + o.k * (R - o.s);
export const trafficX = (o, R) => { if (o.x2 === undefined) return o.x; const t = clamp((R - o.s + 118) / 60); return o.x + (o.x2 - o.x) * t * t * (3 - 2 * t); };
export const VEH = [{ n: 'sedan', w: .98, l: 2.25 }, { n: 'taksi', w: .98, l: 2.25 }, { n: 'minibüs', w: 1.08, l: 2.9 }, { n: 'tır', w: 1.3, l: 5.6 }, { n: 'otobüs', w: 1.3, l: 5.4 }];

class Gen {
  constructor(def, r) { this.d = def; this.r = r; this.items = []; this.secs = []; this.gap = 1; }
  add(t, s, o) { const q = { t, s, ...o }; this.items.push(q); return q; }
  sec(t, a, b, o) { const q = { t, a, b, ...o }; this.secs.push(q); return q; }
  heart(s, x, c, y = 0) { this.add('h', s, { x, c, y }); }
  /** iki oyuncuya yan yana kalp dizisi; f(i) → [ortaX] */
  duo(s, n, step, f, dx = 1.75, sw = this.r.chance(.5)) { for (let i = 0; i < n; i++) { const m = f(i, i / (n - 1)); this.heart(s + i * step, clamp(m + (sw ? dx : -dx), -6, 6), 'A'); this.heart(s + i * step, clamp(m + (sw ? -dx : dx), -6, 6), 'B'); } return n * step; }
  bar(s, i, kind = 0, w = 1.45) { this.add('b', s, { x: X(i), w, kind }); }
  traf(s, i, o = {}) { const r = this.r, kind = o.kind ?? (r.chance(.22) ? 2 : r.chance(.24) ? 1 : r.chance(.16) ? 4 : 0); this.add('t', s, { x: X(i), kind, k: .42, col: r.int(0, 5), ...o }); }
}
const pick2 = r => r.pick([0, 1, 2]); // yan yana iki boş şeridin solu
const P = {
  pair(g, s) { const a = pick2(g.r); return g.duo(s, 7, 10, () => X(a) + LANE / 2, LANE / 2) + 20; },
  gold(g, s) { const a = pick2(g.r); for (let i = 0; i < 7; i++) for (const q of [0, 1]) g.heart(s + i * 10 + q * 5, X(a + q), 'G'); return 90; },
  dance(g, s) { const m = g.r.range(1.6, 3), w = g.r.range(1.0, 1.35); return g.duo(s, 14, 9, (i, t) => Math.sin(t * Math.PI * 2 * w) * m, 1.7) + 20; },
  cross(g, s) { const sw = g.r.chance(.5), A = sw ? 'B' : 'A', B = sw ? 'A' : 'B', e = t => t * t * (3 - 2 * t); for (let i = 0; i < 11; i++) { const t = i / 10; g.heart(s + i * 10, -4.6 + 9.2 * e(clamp(t * 1.8)), A); g.heart(s + i * 10, 4.6 - 9.2 * e(clamp(t * 1.8 - .8)), B); } return 140; },
  traf(g, s) { const free = pick2(g.r), L = [0, 1, 2, 3].filter(i => i !== free && i !== free + 1), n = g.r.int(1, 2); L.slice(0, n).forEach((i, k) => g.traf(s + 20 + k * 22, i)); if (g.r.chance(.55)) g.duo(s + 6, 4, 10, () => X(free) + LANE / 2, LANE / 2); if (g.r.chance([.2, .4, .5, .55, .65, .5][g.d.region])) { g.traf(s + 92, free + g.r.int(0, 1)); return 106; } return 62; },
  lane(g, s) { const free = pick2(g.r); g.traf(s + 18, free === 0 ? 3 : 0, {}); const from = free === 0 ? 2 : 1, to = from === 2 ? 3 : 0; g.traf(s + 58, from, { kind: 0, x2: X(to) }); if (g.r.chance(.4)) g.traf(s + 92, free + (g.r.chance(.5) ? 0 : 1), { kind: g.r.pick([0, 1, 2]) }); return 112; },
  convoy(g, s) { const f = g.r.pick([0, 1, 2]), L = [0, 1, 2, 3].filter(i => i !== f && i !== f + 1); g.add('r', s, { x: X(f) + LANE / 2, w: LANE + .3, l: 13, h: 2.3 }); for (let q = 0; q < 2; q++) L.forEach(i => g.add('b', s + 30 + q * 26, { x: X(i), w: 1.5, kind: 2 })); for (const q of [0, 1]) g.add('b', s + 36, { x: X(f + q), w: 1.5, kind: 1 }); g.duo(s + 20, 5, 7, () => X(f) + LANE / 2, LANE / 2); for (let i = 1; i <= 10; i++) g.items.at(-i).y = 2.6 + 1.4 * Math.sin(Math.PI * (1 - Math.floor((i - 1) / 2) / 4 * .9)); return 110; },
  block(g, s) { const f = pick2(g.r); [0, 1, 2, 3].forEach(i => i !== f && i !== f + 1 && g.bar(s + 22, i)); g.duo(s + 4, 5, 9, () => X(f) + LANE / 2, LANE / 2); return 58; },
  chicane(g, s) { let f = g.r.pick([0, 2]); const st = 34 + g.d.v * .62; for (let q = 0; q < 3; q++) { [0, 1, 2, 3].forEach(i => i !== f && i !== f + 1 && g.bar(s + 20 + q * st, i, q % 2)); g.duo(s + 10 + q * st, 3, 9, () => X(f) + LANE / 2, LANE / 2); f = f === 1 ? g.r.pick([0, 2]) : f === 0 ? g.r.pick([1, 2]) : g.r.pick([0, 1]); } return 3 * st + 14; },
  puddle(g, s) { const f = pick2(g.r); [0, 1, 2, 3].forEach(i => (i !== f && i !== f + 1 || g.r.chance(.22)) && g.add('p', s + 10 + g.r.range(0, 34), { x: X(i) + g.r.range(-.3, .3), w: 1.55, l: g.r.range(5, 8) })); g.duo(s, 5, 10, () => X(f) + LANE / 2, LANE / 2); return 66; },
  oil(g, s) { const a = g.r.int(0, 3), b = (a + g.r.int(1, 3)) % 4; for (const [k, i] of [a, b].entries()) g.add('o', s + 14 + k * 30, { x: X(i), w: 1.4, l: 3.2 }); if (g.r.chance(.5)) g.traf(s + 60, [0, 1, 2, 3].find(i => i !== a && i !== b)); return 74; },
  gates(g, s) { let a = g.r.int(0, 3), b = g.r.chance(.5) ? (a < 3 ? a + 1 : a - 1) : (a + 2) % 4; const st = 40 + g.d.v * .75; for (let q = 0; q < 2; q++) { g.add('g', s + 24 + q * st, { xa: X(a), xb: X(b), i: g.items.length }); g.heart(s + 12 + q * st, X(a), 'A'); g.heart(s + 12 + q * st, X(b), 'B'); if (g.r.chance(.5)) [a, b] = [b, a]; else { a = clamp(a + g.r.pick([-1, 1]), 0, 3); if (a === b) b = a < 3 ? a + 1 : a - 1; } } return 2 * st + 10; },
  split(g, s) { const a = g.r.chance(.5) ? -1 : 1, L = g.d.region === 2 ? 300 : 230; g.sec('split', s + 70, s + 70 + L, { side: a, lead: 160 }); for (const q of [-1, 1]) { const c = q === a ? 'A' : 'B', la = q < 0 ? [0, 1] : [2, 3]; let l = g.r.int(0, 1); for (let u = 0; u < L / 62; u++) { const b = s + 88 + u * 62; g.bar(b + 14, la[1 - l], u % 2, 1.3); for (let i = 0; i < 4; i++) g.heart(b + i * 9 - 4, X(la[l]), c); l = 1 - l; } } return L + 90; },
  ramp(g, s) { const f = g.r.pick([0, 1, 2]); g.add('r', s + 12, { x: X(f) + LANE / 2, w: LANE + .3, l: 13, h: 2.1 }); [0, 1, 2, 3].forEach(i => g.bar(s + 48, i, i === f || i === f + 1 ? 1 : 0)); const y = [1.9, 3.2, 3.6, 3.1, 1.8]; for (let i = 0; i < 5; i++) for (const q of [0, 1]) g.heart(s + 29 + i * 9, X(f + q), 'G', y[i] - .4); return 116; },
  pads(g, s) { const a = pick2(g.r), sw = g.r.chance(.5); for (let q = 0; q < 2; q++) { g.add('pad', s + 10 + q * 46, { x: X(a + (sw ? 1 : 0)), c: 'A' }); g.add('pad', s + 10 + q * 46, { x: X(a + (sw ? 0 : 1)), c: 'B' }); } g.duo(s + 22, 6, 11, () => X(a) + LANE / 2, LANE / 2, !sw ? false : true); return 104; },
  wall(g, s) { g.duo(s, 5, 10, () => 0, 1.7); g.add('w', s + 74, { x: 0 }); return 108; },
  wind(g, s) { const L = 210; g.sec('wind', s, s + L, { d: g.r.chance(.5) ? 1 : -1 }); if (g.d.windgate) { P.gates(g, s + 20); } else { P.block(g, s + 40); P[g.r.pick(['traf', 'pair'])](g, s + 118); } return L + 16; },
  fog(g, s) { const L = 330; g.sec('fog', s, s + L); P.traf(g, s + 70); P[g.r.pick(['block', 'dance'])](g, s + 160); return L; },
  drone(g, s) { const L = 330; g.sec('drone', s, s + L, { p: g.r.range(0, 6), n: g.d.region > 2 ? 3 : 2 }); P.pair(g, s + 60); P[g.r.pick(['pair', 'gold'])](g, s + 180); return L + 10; },
  meteor(g, s) { const n = 5 + (g.d.region > 3 ? 1 : 0); let last = -1; for (let i = 0; i < n; i++) { let l; do l = g.r.int(0, 3); while (l === last); last = l; g.add('m', s + 40 + i * 54, { x: X(l) + g.r.range(-.3, .3), i }); if (i % 2) g.duo(s + 20 + i * 54, 2, 9, () => l < 2 ? X(2) + LANE / 2 : X(0) + LANE / 2, LANE / 2); } return n * 54 + 40; },
  mirror(g, s) { const n = 4, st = 88, q = g.sec('mirror', s, s + n * st + 40, {}); let a = g.r.int(0, 3), b = (a + 2) % 4; for (let i = 0; i < n; i++) { const mv = l => { const o = [l - 1, l + 1].filter(v => v >= 0 && v < 4); return g.r.pick(o); }; const pa = a, pb = b; a = mv(a); do b = g.r.pick([Math.max(0, pb - 1), Math.min(3, pb + 1)]); while (b === a && g.r.chance(.8)); if (b === a) b = pb === a ? (pb + 1) % 4 : pb; const oa = a < 2 ? a + 1 : a - 1, ob = b < 2 ? b + 1 : b - 1; for (let l = 0; l < 4; l++) { if (l !== a && l !== oa) g.add('i', s + 70 + i * st, { x: X(l), f: 'A' }); if (l !== b && l !== ob) g.add('i', s + 70 + i * st, { x: X(l), f: 'B' }); } (q.safe ||= []).push({ s: s + 70 + i * st, A: X(a), B: X(b) }); } return n * st + 60; },
};
const SKY = { meteor: 1, wind: 1 };
const LONG = { mirror: 1, split: 1, drone: 1, wind: 1, fog: 1, meteor: 1 };
/** Bölümü kur → {def, track, items, secs, hearts, limit} */
export function buildLevel(level, seed) {
  const def = levelDef(level), sd = def.endless ? seed : 'L' + level, track = new Track(def, sd), g = new Gen(def, rng(sd + ':icerik')), r = g.r, pool = []; def.pool.forEach(([k, w]) => { for (let i = 0; i < w; i++) pool.push(k); });
  const must = def.must.slice(), end = def.len - 170; let s = def.easy ? 210 : 190, last = '', n = 0, cp = 0; const cps = []; if (def.endless) { let q = 0; while (q < def.len) { q += 850 + Math.min(500, cps.length * 12); cps.push(q); g.add('cp', q, { x: 0, i: cps.length - 1 }); } }
  // torbadan çekiş: havuzdaki her desen sırayla tükenir, uzun bölümler art arda gelmez; böylece hiçbir yol tek düzeye düşmez
  const seen = new Set(); let bag = []; const fit = (x, last) => x !== last && !(LONG[x] && LONG[last]), draw = last => { for (let t = 0; t < 3; t++) { if (!bag.length) bag = r.shuffle(pool); const i = bag.findIndex(x => fit(x, last)); if (i >= 0) return bag.splice(i, 1)[0]; const f = pool.filter(x => fit(x, last)); if (!f.length) return r.pick(['pair', 'traf', 'block']); bag = []; } return 'pair'; };
  while (s < end - 130) {
    let k; if (def.endless) { const diff = clamp(s / 14000); do k = r.pick(pool); while (k === last || (LONG[k] && LONG[last]) || (['oil', 'meteor', 'drone', 'wind', 'convoy'].includes(k) && r() > .25 + diff * 2) || (s < 700 && !['pair', 'traf', 'pads', 'dance'].includes(k))); }
    else if (must.length && !(LONG[must[0]] && LONG[last]) && (n < 1 || n % 2 === (def.easy ? 0 : 1) || (end - s) / 150 < must.length + 1)) k = must.shift(); else k = draw(last);
    if (def.endless) { while (cp < cps.length && cps[cp] < s - 40) cp++; }
    // gökten gelen engeller tünelin içinde olmaz: sonraya bırakılır, yerine zemin deseni gelir
    if (SKY[k] && [0, 130, 260, 380].some(q => track.zoneAt(s + q).z === Z.t)) { if (!def.endless) (def.must.includes(k) && !seen.has(k) ? must : bag).push(k); const f = pool.filter(x => !SKY[x] && fit(x, last)); k = f.length ? r.pick(f) : r.pick(last === 'traf' ? ['pair', 'block'] : ['traf', 'block']); }
    const len = P[k](g, s); last = k; seen.add(k); n++; s += len + (def.v * .52 + r.range(4, 20)) / def.dense / (def.endless ? 1 + clamp(s / 16000) * .35 : 1);
  }
  const items = g.items.filter(o => o.s < def.len - 40 && !(def.endless && o.t !== 'cp' && cps.some(c => Math.abs(c - o.s) < 14))).sort((a, b) => a.s - b.s); items.forEach((o, i) => o.id = i);
  const cnt = { A: 0, B: 0, G: 0 }; let gates = 0; for (const o of items) { if (o.t === 'h') cnt[o.c]++; else if (o.t === 'g') gates++; }
  const hearts = cnt.A + cnt.B + cnt.G, slow = g.secs.reduce((a, q) => a + (q.t === 'mirror' ? (q.b - q.a) * .47 / def.v : 0), 0), limit = def.endless ? 42 : Math.round(def.len / (def.v * .97) + slow + (def.easy ? 14 : [5, 3, 2, 2, 1.5][def.region] + items.filter(o => o.t === 'm').length * .2 + g.secs.filter(q => q.t === 'split').length * .7)), goal = { ...def.goal };
  if (goal.k === 'h') goal.n = Math.round(hearts * .52 / 5) * 5; if (goal.k === 'g') goal.n = Math.max(Math.min(goal.n, Math.max(1, Math.ceil(gates * .6))), Math.round(gates * (def.easy ? .35 : .45)));
  if (goal.k === 'n') { const t = items.filter(o => o.t === 't' || o.t === 'b').length; goal.n = Math.min(goal.n, Math.max(4, Math.round(t * .3))); }
  return { def, track, items, secs: g.secs.sort((a, b) => a.a - b.a), hearts, gates, limit, goal, cps, heart3: Math.round(hearts * (def.goal.k === 'h' ? .8 : def.easy ? .6 : .7)), bond2: def.goal.k === 'b' ? def.goal.n + 9 : def.easy ? 75 : 85 };
}
