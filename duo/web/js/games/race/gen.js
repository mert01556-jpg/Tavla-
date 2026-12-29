// Pistin içeriği: rampalar ve hız şeritleri pistin kendisinden, kutular, nitrolar ve trafik yarışın tohumundan gelir. İki telefonda birebir aynıdır.
import { rng, clamp } from '../../core/util.js';
import { ZOR, trackById } from './data.js';
import { Track, laneX as X, LANE, HALF } from './track.js';

export const VEH = [{ n: 'sedan', w: .98, l: 2.25 }, { n: 'taksi', w: .98, l: 2.25 }, { n: 'minibüs', w: 1.08, l: 2.9 }, { n: 'tır', w: 1.3, l: 5.6 }, { n: 'otobüs', w: 1.3, l: 5.4 }];
export const TV = 17; // akan trafiğin hızı: hepsi aynı hızda gider, araları hiç kapanmaz
const smooth = t => t * t * (3 - 2 * t), sm = (a, b, v) => smooth(clamp((v - a) / (b - a)));

/** Trafik yalnız yarış saatinden hesaplanır: iki telefonda aynı anda aynı yerdedir. near: hangi turun kopyası (bakanın konumu) */
export function trafficS(o, t, near, L) { const u = o.s0 + (o.ters ? -TV * .8 : TV) * Math.max(0, t) + Math.sin(t * .23 + o.p) * 5; if (L.track.closed) return u + L.P * Math.round((near - u) / L.P); return ((u + 300) % L.P + L.P) % L.P - 300; }
export function trafficX(o, t, s, L) {
  let x = X(o.a); if (o.b !== undefined) { const c = (t + o.p * 3) / o.T, i = Math.floor(c), f = sm(0, 1.7 / o.T, c - i); x += (X(o.b) - x) * (i % 2 ? 1 - f : f); }
  const T = L.track, u = T.closed ? ((s % T.lap) + T.lap) % T.lap : s; for (const w of L.bypass) { let a = w.a, b = w.b; if (o.ters) { a -= 6; b += 40; } if (u < a - 46 || u > b + 40) continue; const k = o.ters ? sm(b + 40, b, u) * sm(a - 46, a, u) : sm(a - 46, a, u) * sm(b + 40, b, u); if (!k) continue; const l = Math.round(x / LANE + 1.5), f = w.free.reduce((m, q) => Math.abs(q - l) < Math.abs(m - l) ? q : m, w.free[0]); x += (X(f) - x) * k; }
  return x;
}

/** Yarışı kur → {track, items, traf, bypass, P, zor} */
const cache = new Map(); export const trackOf = id => { if (!cache.has(id)) cache.set(id, new Track(trackById(id))); return cache.get(id); };
export function buildRace(id, zorluk, seed, { silah = true } = {}) {
  const track = trackOf(id), def = track.def, D = ZOR[zorluk] || ZOR.orta, r = rng(seed + ':icerik'), items = [], bypass = [], len = track.len, add = (t, s, o) => { if (s > 60 && s < len - 30) items.push({ t, s, ...o }); }, all = [0, 1, 2, 3];
  for (let l = 0; l < track.laps; l++) { const o = l * track.lap; for (const e of track.ev) { const s = e.s + o, f = clamp(e.v[0] || 0, 0, 2) | 0;
      if (e.t === 'r') { const x = X(f) + LANE / 2; add('r', s, { x, w: LANE + .3, l: 13, h: 2.1 }); const rows = def.id === 'liman' ? 2 : 1; for (let q = 0; q < rows; q++) for (const i of [f, f + 1]) add('b', s + 30 + q * 15, { x: X(i), w: 1.45, kind: 2 }); for (let q = 0; q < 3; q++) add('n', s + 22 + q * 9, { x: x + (q % 2 ? 1 : -1) * .2, y: [2.6, 3.4, 2.9][q] }); if (!l) bypass.push({ a: s - 4, b: s + 34 + rows * 14, free: all.filter(i => i !== f && i !== f + 1) }); }
      else if (e.t === 'p') { const i = clamp(e.v[0] || 0, 0, 3); add('pad', s, { x: X(i) }); add('pad', s + 26, { x: X(i) }); }
      else if (e.t === 'e' && D.blok) { for (const i of all) if (i !== f && i !== f + 1) { add('b', s, { x: X(i), w: 1.45, kind: 0 }); add('b', s + 46, { x: X(i), w: 1.45, kind: 1 }); } if (!l) bypass.push({ a: s - 8, b: s + 52, free: [f, f + 1] }); }
      else if (e.t === 'b') { if (silah) { const g = r.int(0, 3), n = 3; for (let q = 0; q < n; q++) add('k', s, { x: X((g + q) % 4) }); } else for (const q of [0, 1]) add('n', s, { x: X(r.int(0, 1) + q * 2), y: 0 }); }
      else if (e.t === 'n') { const a = r.int(0, 3), b = clamp(a + r.pick([-1, 0, 1]), 0, 3); for (let q = 0; q < 4; q++) add('n', s + q * 11, { x: X(a) + (X(b) - X(a)) * smooth(q / 3), y: 0 }); } }
    if (def.rain) for (let s = 260; s < track.lap - 200; s += r.range(150, 330)) add('p', s + o, { x: X(r.int(0, 3)) + r.range(-.4, .4), w: 1.6, l: r.range(6, 9) }); }
  for (const c of track.cuts) { const n = c.b - c.a; add('g', c.a + 46, { side: c.side }); add('pad', c.a + n * .42, { x: track.cutX(c, c.a + n * .42), cut: 1 }); for (const q of [.55, .64]) add('n', c.a + n * q, { x: track.cutX(c, c.a + n * q), y: 0, cut: 1 }); }
  items.sort((a, b) => a.s - b.s || a.x - b.x); items.forEach((o, i) => o.id = i);
  // --- trafik
  const P = track.closed ? track.lap : len + 700, traf = [], n = Math.round(P / D.traf), R2 = rng(seed + ':trafik'), off = R2.range(0, 40);
  for (let i = 0; i < n; i++) { const s0 = 240 + off + (P - 330) * (i / n) + R2.range(0, D.traf * .3), ters = R2() < D.ters, a = ters ? 0 : R2.int(D.ters ? 1 : 0, 3), k = R2(), o = { id: i, s0, a, kind: ters ? (k < .7 ? 0 : 1) : k < .46 ? 0 : k < .66 ? 1 : k < .82 ? 2 : k < .92 ? 3 : 4, col: R2.int(0, 5), p: R2.range(0, 9), T: R2.range(7, 12), ters }; if (!ters && o.kind < 3 && R2() < .42) { const b = a + R2.pick([-1, 1]); if (b >= (D.ters ? 1 : 0) && b < 4) o.b = b; } traf.push(o); }
  return { id, def, track, D, items, traf, bypass, P, seed, zorluk, silah, HALF };
}
