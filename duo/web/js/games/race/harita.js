// Pist haritası: kurulum ekranı ve yarış arası kart için küçük SVG çizimi.
import { trackOf } from './gen.js';
const cache = new Map();
export function mini(id, W = 120, H = 90, pad = 9) {
  const key = id + W; if (cache.has(key)) return cache.get(key); const T = trackOf(id), n = T.closed ? T.lap : T.len, P = [], o = {}; for (let s = 0; s <= n; s += 36) { T.at(s, o); P.push([o.x, o.z]); } if (T.closed) P.push(P[0].slice());
  let [a, b, c, d] = [1e9, -1e9, 1e9, -1e9]; const turn = !T.closed && Math.abs(P[P.length - 1][1] - P[0][1]) > Math.abs(P[P.length - 1][0] - P[0][0]) * 1.1; if (turn) for (const p of P) [p[0], p[1]] = [-p[1], p[0]]; for (const [x, z] of P) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } const k = Math.min((W - pad * 2) / (b - a), (H - pad * 2) / (d - c)), ox = (W - (b - a) * k) / 2, oy = (H - (d - c) * k) / 2, Q = P.map(([x, z]) => [ox + (x - a) * k, oy + (z - c) * k].map(v => +v.toFixed(1)));
  const r = { W, H, d: 'M' + Q.map(q => q.join(' ')).join('L'), start: Q[0], end: Q[Q.length - 1], closed: T.closed }; cache.set(key, r); return r;
}
export const miniSvg = (id, col, W, H) => { const m = mini(id, W, H); return `<svg viewBox="0 0 ${m.W} ${m.H}" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${m.d}" stroke="${col}" stroke-width="9" opacity=".2"/><path d="${m.d}" stroke="${col}" stroke-width="4.2"/><path d="${m.d}" stroke="#fff" stroke-width="1.3" opacity=".85"/><circle cx="${m.start[0]}" cy="${m.start[1]}" r="4.6" fill="#fff"/>${m.closed ? '' : `<circle cx="${m.end[0]}" cy="${m.end[1]}" r="4.2" fill="#ffd27a" stroke="#0c1030" stroke-width="1.6"/>`}</svg>`; };
