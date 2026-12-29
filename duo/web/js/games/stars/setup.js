// Bölüm kurulumu: figür → yıldızlar (sahip, ölçek), bağlar (baştan çizili / atılacak), başlangıç yıldızı ve bölümün haritası.
import { FIGS } from './figures.js';
import { LEVELS } from './levels.js';
import { MAPS } from './maps.js';
import { World } from './world.js';

export const COLORS = [ // figures.js'teki tayf sınıflarının renkleri
  { id: 'B', name: 'mavi', hex: '#8fc4ff' }, { id: 'A', name: 'beyaz', hex: '#f2f6ff' }, { id: 'G', name: 'sarı', hex: '#ffe27a' },
  { id: 'K', name: 'turuncu', hex: '#ffa95c' }, { id: 'M', name: 'kızıl', hex: '#ff6b5e' } ];
export const CLS = { O: 0, B: 0, A: 1, F: 1, G: 2, K: 3, M: 4 };
export const other = r => r === 'A' ? 'B' : 'A';

/** n: 1'den başlayan bölüm numarası; map verilmezse pişmiş harita kullanılır */
export function build(n, map = MAPS[n - 1] || {}) {
  const lv = LEVELS[n - 1], c = lv.c, f = FIGS[lv.f], R = Math.max(...f.p.map(p => Math.hypot(...p))), k = c.dial ? 1.1 / R : 1;
  const stars = f.p.map((p, i) => ({ i, x: p[0] * k, y: p[1] * k, m: f.m[i], ci: CLS[f.c[i]] ?? 1, o: 'A', deg: 0 }));
  const edges = f.e.map(([a, b], i) => { stars[a].deg++; stars[b].deg++; return { i, a, b, len: Math.hypot(stars[a].x - stars[b].x, stars[a].y - stars[b].y), pre: false }; });
  // Kısa bağlar “eski ışık”: baştan çizili gelir, kalanlar bölümün hedefi kadar
  let left = edges.length; const need = c.link || 8; for (const e of [...edges].sort((a, b) => a.len - b.len)) { if ((e.len < .3 && left > Math.min(need, 6)) || left > need) { e.pre = true; left--; } }
  const act = edges.filter(e => !e.pre), dg = stars.map(s => act.filter(e => e.a === s.i || e.b === s.i).length); let start = 0, best = -9; for (const s of stars) { const v = dg[s.i] - Math.hypot(s.x, s.y) * .4; if (dg[s.i] && v > best) { best = v; start = s.i; } } if (map.st !== undefined) start = map.st;
  // Sahiplik: başlangıçtan dalga dalga bir sen bir o; böylece bağların çoğu iki kişinin yıldızı arasındadır
  const seen = new Set([start]), q = [start]; stars[start].o = n % 2 ? 'A' : 'B'; while (q.length) { const a = q.shift(); for (const e of edges) { const b = e.a === a ? e.b : e.b === a ? e.a : -1; if (b >= 0 && !seen.has(b)) { seen.add(b); stars[b].o = other(stars[a].o); q.push(b); } } }
  for (const i of map.o || []) stars[i].kor = true;
  return { n, lv, c, fig: f, stars, edges, act, start, map, world: new World(map, stars, edges) };
}
/** Başlangıçtan çizili bağlar boyunca ışık alan yıldızlar */
export function litSet(start, edges, done, ever) { const s = new Set(ever || [start]); s.add(start); for (let grow = true; grow;) { grow = false; for (const e of edges) if (done.has(e.i) && s.has(e.a) !== s.has(e.b)) { s.add(e.a); s.add(e.b); grow = true; } } return s; }
