// Boyutlar Arası: ayrık oyun mantığı. Oyun, otomatik oyuncu ve bölüm denetçisi (tools dışı: check.mjs) aynı kuralları buradan okur.
// Dünya bir ızgaradır; iki boyut (A = Işık, B = Gölge) aynı ızgarayı paylaşır. Sinyaller (kaldıraç, plaka…) köprü/kapı/asansör gibi öğeleri sürer.
export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // kuzey, doğu, güney, batı
export const other = d => d === 'A' ? 'B' : 'A';
export const UP = 1, SPEED = 2.3, USE = .7;
/** Üstünde durulmayan (hücreyi kapatan) nesneler */
export const SOLID = new Set(['lever', 'dial', 'ped', 'sock', 'altar', 'emit', 'mir', 'recv', 'prism', 'caster', 'block']);
export const FLAT = new Set(['plate', 'spot', 'echo', 'sync', 'goal']);
const DYN = new Set(['bridge', 'lift', 'plat', 'rot', 'crumb']);
const compile = s => { if (!s) return null; const ors = s.split('|').map(a => a.split('&').map(t => { const neg = t[0] === '!'; if (neg) t = t.slice(1); const [ch, eq] = t.split(':'); return { ch, neg, eq: eq === undefined ? null : +eq }; })); const f = g => ors.some(a => a.every(t => ((t.eq === null ? !!g[t.ch] : (g[t.ch] | 0) === t.eq) !== t.neg))); f.srcs = [...new Set(ors.flat().map(t => t.ch))]; f.src = s; return f; };

/** Bölüm tanımını (ızgara yazıları + açıklama) çalışır hale getirir */
export function parse(def) {
  const H = def.A.length, W = Math.max(...def.A.map(r => r.length), ...def.B.map(r => r.length)), N = W * H, objs = {}, L = { def, W, H, N, objs, dims: {}, start: {}, goal: {}, shards: [], items: [] };
  if (def.B.length !== H) throw new Error('A ve B satır sayısı farklı');
  for (const d of 'AB') {
    const h = new Int8Array(N).fill(-1), ch = new Array(N).fill(null), hs = new Int8Array(N).fill(-1);
    def[d].forEach((r, y) => { for (let x = 0; x < W; x++) { const c = r[x] || '.', i = y * W + x; if (c === '.' || c === ' ') continue; if (c >= '0' && c <= '9') h[i] = hs[i] = +c; else ch[i] = c; } });
    const near = i => { const seen = new Set([i]), q = [i]; while (q.length) { const c = q.shift(); if (hs[c] >= 0) return hs[c]; const k = ch[c] && def.o?.[ch[c]]; if (c !== i && k?.h !== undefined) return k.h; const x = c % W, y = c / W | 0; for (const [dx, dy] of DIRS) { const X = x + dx, Y = y + dy, n = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || seen.has(n) || (hs[n] < 0 && !ch[n])) continue; seen.add(n); q.push(n); } } return 0; };
    for (let i = 0; i < N; i++) { const c = ch[i]; if (!c) continue; const hh = def.o?.[c]?.h ?? near(i);
      if (c === 's') { L.start[d] = i; h[i] = hh; ch[i] = null; } else if (c === '*') { L.shards.push({ d, c: i, h: hh }); h[i] = hh; ch[i] = null; } else if (c === 'g') { L.goal[d] = i; h[i] = hh; const q = objs.g ||= { t: 'goal', ch: 'g', cells: { A: [], B: [] }, h: hh, hd: {} }; q.cells[d].push(i); q.hd[d] = hh; }
      else { const o = c === '#' ? { t: 'block' } : def.o?.[c]; if (!o) throw new Error(`${def.t}: tanımsız işaret ${c} (${d})`); const q = objs[c] ||= { ...o, ch: c, cells: { A: [], B: [] }, h: hh, hd: {} }; q.cells[d].push(i); q.hd[d] ??= hh; if (!DYN.has(o.t)) h[i] = hh; } }
    L.dims[d] = { h, ch };
  }
  for (const c in objs) { const o = objs[c]; o.d = o.cells.A.length ? 'A' : 'B'; o.c = o.cells[o.d][0]; o.on = compile(o.on); o.both = !!(o.cells.A.length && o.cells.B.length); o.xy = [o.c % W, o.c / W | 0];
    if (o.t === 'ped' && o.item) L.items.push({ kind: o.item, col: o.col || 'gold', home: c, i: L.items.length });
    if (o.t === 'plat') { const p = o.cells[o.d]; if (o.rev) p.reverse(); }
    if (o.t === 'rot') { const p = o.cells[o.d]; o.piv = o.p ? o.p[1] * W + o.p[0] : (() => { const mx = Math.round(p.reduce((s, i) => s + i % W, 0) / p.length), my = Math.round(p.reduce((s, i) => s + (i / W | 0), 0) / p.length); return my * W + mx; })(); }
    if (o.t === 'dial') o.n ??= 4; }
  L.casters = Object.values(objs).filter(o => o.t === 'caster'); L.beams = Object.values(objs).filter(o => o.t === 'emit'); L.dyn = Object.values(objs).filter(o => DYN.has(o.t) || o.t === 'gate' || o.t === 'door'); return L;
}
export const initial = L => ({ v: Object.fromEntries(Object.values(L.objs).filter(o => o.v).map(o => [o.ch, o.v])), it: L.items.map(i => i.home), e: { A: null, B: null }, at: { A: L.start.A, B: L.start.B }, tm: {} });
export const clone = S => ({ v: { ...S.v }, it: S.it.slice(), e: { ...S.e }, at: { ...S.at }, tm: { ...S.tm }, off: S.off });
/** Oyuncunun bastığı düz öğe */
export const flatAt = (L, d, c) => { const k = c >= 0 && L.dims[d].ch[c]; return k && L.objs[k] && FLAT.has(L.objs[k].t) ? L.objs[k] : null; };
export const carried = (S, d) => S.it.indexOf('@' + d);
export const itemAt = (S, loc) => S.it.indexOf(loc);
/** Eşyanın durduğu/konacağı yer adı */
export const spot = (o, d) => o.t === 'altar' ? o.ch + ':' + d : o.ch;

export function rotCells(L, o, k) { const px = o.piv % L.W, py = o.piv / L.W | 0; k = ((k % 4) + 4) % 4; return o.cells[o.d].map(i => { let x = i % L.W - px, y = (i / L.W | 0) - py; for (let a = 0; a < k; a++) [x, y] = [-y, x]; x += px; y += py; return x < 0 || y < 0 || x >= L.W || y >= L.H ? -1 : y * L.W + x; }); }
/** Dönüş adımı: `by` içindeki bütün kadranların toplamı (çeyrek tur) */
export const rotK = (o, g) => { let k = 0; if (o.by) for (const c of o.by) k += g[c] | 0; return k * (o.q || 1); };

/** Sinyal tablosu: { ch: değer }, g.beams: ışın parçaları */
export function signals(L, S) {
  const g = {}, press = {}; for (const d of 'AB') { if (S.off !== d) { const f = flatAt(L, d, S.at[d]); if (f) press[f.ch] = 1; } if (S.e[d]) press[S.e[d]] = 1; }
  for (const c in L.objs) { const o = L.objs[c]; switch (o.t) { case 'lever': case 'dial': case 'mir': case 'door': case 'sync': g[c] = S.v[c] | 0; break; case 'plate': case 'spot': case 'echo': g[c] = press[c] | 0; break; case 'sock': { const i = S.it.indexOf(c); g[c] = i >= 0 && (!o.col || L.items[i].col === o.col) ? 1 : 0; break; } case 'recv': g[c] = 0; } }
  if (L.beams.length) { for (let p = 0; p < 4; p++) { const segs = []; const lit = {}; for (const e of L.beams) if (!e.on || e.on(g)) trace(L, g, e, segs, lit); let ch = false; for (const c in L.objs) if (L.objs[c].t === 'recv') { const n = lit[c] ? 1 : 0; if (g[c] !== n) { g[c] = n; ch = true; } } g.beams = segs; if (!ch) break; } }
  return g;
}
const SLASH = [1, 0, 3, 2], BACK = [3, 2, 1, 0];
function trace(L, g, e, segs, lit) {
  let d = e.d, x = e.xy[0], y = e.xy[1], dir = e.dir | 0, x0 = x, y0 = y; const bh = e.h;
  for (let n = 0; n < 80; n++) { x += DIRS[dir][0]; y += DIRS[dir][1]; if (x < 0 || y < 0 || x >= L.W || y >= L.H) { segs.push({ d, a: [x0, y0], b: [x0 + DIRS[dir][0] * 14, y0 + DIRS[dir][1] * 14], h: bh, open: true }); return; }
    const i = y * L.W + x, k = L.dims[d].ch[i], o = k && L.objs[k]; let stop = L.dims[d].h[i] > bh + 1;
    if (o) { if (o.t === 'mir') { segs.push({ d, a: [x0, y0], b: [x, y], h: bh }); dir = (g[k] ? BACK : SLASH)[dir]; x0 = x; y0 = y; continue; } if (o.t === 'prism') { segs.push({ d, a: [x0, y0], b: [x, y], h: bh }); d = other(d); x0 = x; y0 = y; continue; } if (o.t === 'recv') { lit[k] = 1; stop = true; } else if (SOLID.has(o.t)) stop = true; else if ((o.t === 'gate' && !o.on(g)) || (o.t === 'door' && !g[k])) stop = true; }
    if (stop) { segs.push({ d, a: [x0, y0], b: [x, y], h: bh, hit: 1 }); return; } }
}
/** Gölgenin (diğer boyutta) kapladığı hücreler */
export function shadowCells(L, o, g) { if (o.on && !o.on(g)) return []; const k = (o.dir | 0) + rotK(o, g), [dx, dy] = DIRS[((k % 4) + 4) % 4], r = [], len = o.len || 3; for (let n = 1; n <= len; n++) { const x = o.xy[0] + dx * n, y = o.xy[1] + dy * n; if (x < 0 || y < 0 || x >= L.W || y >= L.H) break; r.push(y * L.W + x); } return r; }
/** O anki zemin: her boyut için h (yükseklik, -1 = boşluk), blk (duvar), dyn (hareketli öğe) */
export function topo(L, S, g = signals(L, S)) {
  const T = {}; for (const d of 'AB') { const D = L.dims[d], h = Int8Array.from(D.h), blk = new Uint8Array(L.N), dyn = new Array(L.N).fill(null); for (let i = 0; i < L.N; i++) { const o = D.ch[i] && L.objs[D.ch[i]]; if (o && SOLID.has(o.t)) blk[i] = 1; } T[d] = { h, blk, dyn }; }
  for (const o of L.dyn) for (const d of 'AB') { const cs = o.cells[d]; if (!cs.length) continue; const t = T[d], hh = o.hd[d]; const put = (i, h) => { if (i >= 0) { t.h[i] = h; t.dyn[i] = o; } };
    if (o.t === 'bridge') { if (o.on(g)) for (const i of cs) put(i, hh); } else if (o.t === 'crumb') for (const i of cs) put(i, hh); else if (o.t === 'gate') { const on = o.on(g); for (const i of cs) { t.dyn[i] = o; if (!on) t.blk[i] = 1; } } else if (o.t === 'door') { for (const i of cs) { t.dyn[i] = o; if (!g[o.ch]) t.blk[i] = 1; } }
    else if (o.t === 'lift') for (const i of cs) put(i, o.on(g) ? o.h1 : o.h0 ?? hh); else if (o.t === 'plat') { if (o.T) for (const i of cs) put(i, hh); else put(o.on(g) ? cs[cs.length - 1] : cs[0], hh); } else if (o.t === 'rot') for (const i of rotCells(L, o, rotK(o, g))) put(i, hh); }
  for (const o of L.casters) { const t = T[other(o.d)]; for (const i of shadowCells(L, o, g)) if (t.h[i] < 0 && !t.blk[i]) { t.h[i] = o.hs ?? o.h; t.dyn[i] = o; } }
  return T;
}
/** Bir hücreden yürünebilen her yer: {dist, prev} (komşu adım ya da tek boşluk üstünden zıplama) */
export function flood(L, t, from, T2, two) {
  const N = L.N, W = L.W, H = L.H, D = new Float32Array(N).fill(-1), P = new Int16Array(N).fill(-1), q = [from], DN = two ? UP : 3, h = t.h, blk = t.blk; D[from] = 0;
  for (let k = 0; k < q.length; k++) { const c = q[k], x = c % W, y = (c / W) | 0, hc = h[c]; if (hc < 0) continue;
    for (let a = 0; a < 4; a++) { const dx = DIRS[a][0], dy = DIRS[a][1], X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = Y * W + X; if (blk[n] && (h[n] >= 0 || !T2)) continue;
      if (h[n] >= 0 && !blk[n] && (!T2 || (T2.h[n] >= 0 && !T2.blk[n]))) { const u = h[n] - hc; if (D[n] < 0 && u <= UP && -u <= DN) { D[n] = D[c] + 1; P[n] = c; q.push(n); } continue; }
      if (blk[n]) continue; const X2 = X + dx, Y2 = Y + dy; if (X2 < 0 || Y2 < 0 || X2 >= W || Y2 >= H) continue; const m = Y2 * W + X2; if (D[m] < 0 && h[m] >= 0 && !blk[m] && (!T2 || (T2.h[m] >= 0 && !T2.blk[m]))) { const u = h[m] - hc; if (u <= UP && -u <= DN) { D[m] = D[c] + 2.2; P[m] = c; q.push(m); } } } }
  return { q, dist: { has: c => D[c] >= 0, get: c => D[c] >= 0 ? D[c] : undefined }, prev: { has: c => P[c] >= 0, get: c => P[c] } };
}
export const pathTo = (F, c) => { const p = [c]; while (F.prev.has(c)) p.unshift(c = F.prev.get(c)); return p; };
const nbrs = (L, c) => { const x = c % L.W, y = c / L.W | 0, r = []; for (const [dx, dy] of DIRS) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < L.W && Y < L.H) r.push(Y * L.W + X); } return r; };

/** d oyuncusu c hücresindeyken yapabilecekleri: [{o, act, it?}] */
export function actions(L, S, d, c, t, g = signals(L, S)) {
  const r = [], hand = carried(S, d), f = flatAt(L, d, c); if (f?.t === 'sync' && !g[f.ch]) r.push({ o: f, act: 'sync' }); if (f?.t === 'echo') r.push({ o: f, act: S.e[d] === f.ch ? 'unecho' : 'echo' });
  for (const n of nbrs(L, c)) { const o = L.objs[L.dims[d].ch[n]]; if (!o || Math.abs(L.dims[d].h[n] - t[d].h[c]) > 1) continue;
    if (o.t === 'lever') { if (!(o.once && g[o.ch])) r.push({ o, act: 'flip' }); } else if (o.t === 'dial' || (o.t === 'mir' && !o.fix)) r.push({ o, act: 'turn' });
    else if (o.t === 'ped' || o.t === 'sock' || o.t === 'altar') { let here = itemAt(S, spot(o, d)); if (o.t === 'altar' && here < 0 && hand < 0) here = itemAt(S, spot(o, other(d))); if (hand < 0 && here >= 0) r.push({ o, act: 'take', it: here }); else if (hand >= 0 && here < 0) { if (o.t === 'sock' && (L.items[hand].kind !== 'crystal' || (o.col && L.items[hand].col !== o.col))) continue; if (o.t === 'altar' && itemAt(S, spot(o, other(d))) >= 0) continue; r.push({ o, act: 'put', it: hand }); } }
    else if (o.t === 'door' && !g[o.ch] && hand >= 0 && L.items[hand].kind === 'key' && (!o.col || L.items[hand].col === o.col)) r.push({ o, act: 'open', it: hand }); }
  return r;
}
/** Eylemi duruma işler (S değişir) */
export function apply(L, S, d, a) {
  const c = a.o.ch; if (a.act === 'flip') { S.v[c] = S.v[c] ? 0 : 1; if (a.o.T) S.tm[c] = S.v[c] ? a.o.T : 0; } else if (a.act === 'turn') S.v[c] = ((S.v[c] | 0) + 1) % (a.o.t === 'mir' ? 2 : a.o.n); else if (a.act === 'take') S.it[a.it] = '@' + d; else if (a.act === 'put') S.it[a.it] = a.o.t === 'altar' ? spot(a.o, other(d)) : a.o.ch; else if (a.act === 'open') { S.it[a.it] = '-'; S.v[c] = 1; } else if (a.act === 'echo') S.e[d] = c; else if (a.act === 'unecho') S.e[d] = null; else if (a.act === 'sync') S.v[c] = 1; return S;
}
/** Hareketli öğe üstündeki oyuncuları öğeyle birlikte taşır. Döner: düşen oldu mu */
export function carry(L, S, g0, t0) { if (!t0.A.dyn[S.at.A] && !t0.B.dyn[S.at.B]) { let G, T; return { get g() { return G ||= signals(L, S); }, get t() { return T ||= topo(L, S, this.g); }, bad: false }; } let g = signals(L, S), bad = false; for (let k = 0; k < 4; k++) { let mv = false; for (const d of 'AB') { const o = t0[d].dyn[S.at[d]]; if (!o) continue; if (o.t === 'plat' && !o.T) { const n = o.on(g) ? o.cells[o.d].at(-1) : o.cells[o.d][0]; if (S.at[d] !== n) { S.at[d] = n; mv = true; } } else if (o.t === 'rot') { const a = rotCells(L, o, rotK(o, g0)), i = a.indexOf(S.at[d]), n = rotCells(L, o, rotK(o, g))[i]; if (i >= 0 && n !== S.at[d]) { S.at[d] = n; mv = true; } } } if (!mv) break; g0 = g; t0 = topo(L, S, g); g = signals(L, S); } const t = topo(L, S, g); for (const d of 'AB') if (t[d].h[S.at[d]] < 0 || t[d].blk[S.at[d]]) bad = true; return { g, t, bad }; }

/** Durağan bölgeler: hiçbir düzeneğe bağlı olmadan bağlı hücre öbekleri */
export function regions(L) { if (L.reg) return L.reg; const R = {}; for (const d of 'AB') { const D = L.dims[d], t = { h: D.h, blk: new Uint8Array(L.N) }, id = new Int16Array(L.N).fill(-1); for (let i = 0; i < L.N; i++) { const o = D.ch[i] && L.objs[D.ch[i]]; if (o && (SOLID.has(o.t) || o.t === 'gate' || o.t === 'door')) t.blk[i] = 1; } let n = 0; for (let i = 0; i < L.N; i++) { if (D.h[i] < 0 || t.blk[i] || id[i] >= 0) continue; const F = flood(L, t, i, null, true); let k = n++; for (const c of F.q) if (id[c] < 0) id[c] = k; } R[d] = id; } return L.reg = R; }
/** Oyuncu konumunun özü: özel hücre ya da bölge */
export const node = (L, d, c, t) => { if (flatAt(L, d, c)) return 'c' + c; if (L.dims[d].h[c] >= 0) return 'r' + regions(L)[d][c]; const o = (typeof t === 'function' ? t = t() : t)[d].dyn[c]; if (o && o.t !== 'gate' && o.t !== 'door') return o.t === 'rot' || o.t === 'lift' || (o.t === 'plat' && !o.T) ? 'd' + c : 'x' + c; return 'r' + regions(L)[d][c]; };
export const key = (L, S, t) => { let k = node(L, 'A', S.at.A, t) + node(L, 'B', S.at.B, t) + '|' + S.it.join() + '|' + S.e.A + S.e.B + '|'; for (const c in S.v) if (S.v[c]) k += c + S.v[c]; for (const c in S.tm) if (S.tm[c] > 0) k += '~' + c + Math.ceil(S.tm[c] / 2); return k; };

const timers = (L, S) => { for (const c in S.tm) if (S.tm[c] > 0) return true; return false; };
/** dt saniye geçince kapanan süreli kollar kapanmış haliyle durum */
const age = (L, S, dt) => { for (const c in S.tm) if (S.tm[c] > 0) { S.tm[c] -= dt; if (S.tm[c] <= 0) { S.tm[c] = 0; S.v[c] = 0; } } return S; };

/** Bir durumdan yapılabilecek bütün adımlar. who: yalnız bu oyuncu(lar) hareket edebilir */
export function steps(L, S, who = 'AB', slow = 1.45) {
  const out = [], g = signals(L, S), t = topo(L, S, g), done = {};
  const commit = (S2, g0, t0, dur, st) => { const c = carry(L, S2, g0, t0); if (c.bad) return; if (timers(L, S2)) { const g1 = c.g, t1 = c.t; const b = JSON.stringify(S2.v); age(L, S2, dur); if (JSON.stringify(S2.v) !== b && carry(L, S2, g1, t1).bad) return; } out.push({ S: S2, cost: dur, st }); };
  for (const d of who) {
    if (t[d].h[S.at[d]] < 0) continue; const here = node(L, d, S.at[d], t);
    // Yola çıkınca bastığı plaka kalkar: yol, plakasız zeminde de geçerli olmalı
    const S0 = clone(S); S0.off = d; const c0 = flatAt(L, d, S.at[d]) ? carry(L, S0, g, t) : { t, g, bad: false }; if (c0.bad) continue; S0.off = null; const F = flood(L, c0.t[d], S.at[d]);
    const late = timers(L, S) ? (lim => { const S3 = clone(S); S3.off = d; age(L, S3, lim); return topo(L, S3); }) : null, reach = c => { const D = F.dist.get(c); if (D === undefined) return -1; const dur = D / SPEED * slow; if (late) { const t3 = late(dur); for (const p of pathTo(F, c)) if (t3[d].h[p] < 0 || t3[d].blk[p]) return -1; } return dur; };
    const best = new Map(); for (const c of F.q) { const n = node(L, d, c, t); if (n[0] === 'x' || t[d].dyn[c]?.t === 'gate' || t[d].dyn[c]?.t === 'door') continue; if (n !== here && !best.has(n)) best.set(n, c); }
    const from = clone(S); from.off = d;
    for (const [, c] of best) { const dur = reach(c); if (dur < 0) continue; const S2 = clone(S0); S2.at[d] = c; commit(S2, c0.g, c0.t, dur + .2, { d, k: 'move', to: c }); }
    const seen = new Set(); for (const c of F.q) { const n = node(L, d, c, t); if (n[0] === 'x' || t[d].dyn[c]?.t === 'gate' || t[d].dyn[c]?.t === 'door') continue; const S1 = clone(S0); S1.at[d] = c; for (const a of actions(L, S1, d, c, c0.t, c0.g)) { if (a.act === 'sync') { const o = other(d); if (d === 'B' || who !== 'AB' || S.at[o] === undefined || flatAt(L, o, S.at[o])?.ch !== a.o.ch || c !== S.at[d]) continue; const S2 = apply(L, clone(S), d, a); commit(S2, g, t, USE, { d: 'AB', k: 'sync', to: c, o: a.o.ch }); continue; }
        const id = a.o.ch + a.act; if (seen.has(id) && !(n[0] === 'c' && a.o.t === 'echo')) continue; const dur = reach(c); if (dur < 0) continue; seen.add(id); const S2 = clone(S0); S2.at[d] = c; const cc = carry(L, S2, c0.g, c0.t); if (cc.bad) continue; apply(L, S2, d, a); commit(S2, cc.g, cc.t, dur + USE, { d, k: 'use', to: c, o: a.o.ch, act: a.act }); } }
  }
  return out;
}
export const won = (L, S) => S.at.A === L.goal.A && S.at.B === L.goal.B;

class Heap { constructor() { this.a = []; } push(p, v) { const a = this.a; let i = a.push([p, v]) - 1; while (i) { const j = (i - 1) >> 1; if (a[j][0] <= p) break; [a[i], a[j]] = [a[j], a[i]]; i = j; } } pop() { const a = this.a, r = a[0], l = a.pop(); if (a.length) { a[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1][0] < a[c][0]) c++; if (a[i][0] <= a[c][0]) break; [a[i], a[c]] = [a[c], a[i]]; i = c; } } return r[1]; } get size() { return this.a.length; } }
/** En kısa ortak plan. goal(S) verilirse ona göre. Döner {plan:[{d,k,to,o,act}], cost} ya da null */
export function solve(L, S0 = initial(L), { who = 'AB', goal = S => won(L, S), max = 60000, ban } = {}) {
  const h = new Heap(), best = new Map(), g0 = signals(L, S0), k0 = key(L, S0, () => topo(L, S0, g0)); h.push(0, { S: S0, c: 0, st: null, p: null, k: k0 }); best.set(k0, 0); let n = 0;
  while (h.size && n++ < max) { const q = h.pop(); if (q.c > best.get(q.k) + 1e-6) continue; if (goal(q.S)) { const plan = []; for (let x = q; x.st; x = x.p) plan.unshift(x.st); return { plan, cost: q.c, n }; }
    for (const s of steps(L, q.S, who)) { if (ban && (s.st.o === ban || (s.st.d !== 'AB' && flatAt(L, s.st.d, s.st.to)?.ch === ban))) continue; const k = key(L, s.S, () => topo(L, s.S)), c = q.c + s.cost; if (best.has(k) && best.get(k) <= c + 1e-6) continue; best.set(k, c); h.push(c, { S: s.S, c, st: s.st, p: q, k }); } }
  return null;
}
/** Bütün erişilebilir durumlar üstünde denetim: çözülebilir mi, çıkmaz var mı, iki oyuncu da gerekli mi, parçalar alınabiliyor mu */
export function audit(L, max = 40000, home = true) {
  const S0 = initial(L), idx = new Map(), Q = [], rev = [], add = S => { const k = key(L, S, () => topo(L, S)); let i = idx.get(k); if (i === undefined) { i = Q.length; idx.set(k, i); Q.push(S); rev.push([]); } return i; }; add(S0); const wins = [], got = new Set(), tried = new Set();
  for (let i = 0; i < Q.length && Q.length < max; i++) { const S = Q[i]; if (won(L, S)) wins.push(i); const t = topo(L, S); for (const d of 'AB') { const F = flood(L, t[d], S.at[d]); L.shards.forEach((s, j) => { if (s.d === d && F.dist.has(s.c)) got.add(j); }); }
    for (const s of steps(L, S)) { const j = add(s.S); if (j !== i) rev[j].push(i); if (s.st.o) tried.add(s.st.o); } if (home) for (const d of 'AB') { const S2 = clone(S), g = signals(L, S), t0 = topo(L, S, g); S2.at[d] = L.start[d]; if (!carry(L, S2, g, t0).bad) { const j = add(S2); if (j !== i) rev[j].push(i); } }
    if (timers(L, S)) { const S2 = clone(S), g = signals(L, S), t0 = topo(L, S, g); for (const c in S2.tm) if (S2.tm[c] > 0) { S2.tm[c] = 0; S2.v[c] = 0; } if (!carry(L, S2, g, t0).bad) { const j = add(S2); if (j !== i) rev[j].push(i); } } }
  const good = new Uint8Array(Q.length), q = [...wins]; q.forEach(i => good[i] = 1); while (q.length) for (const p of rev[q.pop()]) if (!good[p]) { good[p] = 1; q.push(p); }
  const dead = []; for (let i = 0; i < Q.length; i++) if (!good[i]) dead.push(Q[i]);
  return { states: Q.length, full: Q.length < max, wins: wins.length, dead, shards: L.shards.length, got: got.size, tried };
}
/** Tek başına bir oyuncu kendi geçidine varabilir mi? (varamıyorsa partneri gereklidir) */
export const alone = (L, d) => !!solve(L, initial(L), { who: d, goal: S => S.at[d] === L.goal[d] });
