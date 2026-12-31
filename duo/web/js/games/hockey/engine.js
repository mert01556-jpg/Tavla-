// Masa hokeyi motoru: DOM'suz, sabit 240 Hz. Aynı kod iki telefonda, botla ve testte çalışır. Ağ modeli: docs/oyunlar/hockey.md
// Koordinat: masanın ortası (0,0); BEN daima alttayım (y<0). Partnerin çerçevesi 180° dönük: gelen her konum/hız eksi işaretiyle okunur.
// Fizik yalnız + - * / ve sqrt kullanır → iki telefonda birebir aynı yol çıkar; bu yüzden ağda yalnız "vuruş anları" (parça) gezer.
export const HW = 50, HL = 105, RC = 17, RP = 5.4, RM = 8.2, GW = 24, HZ = 240, VMAX = 385, WALL_Y = 88, WALL_W = 29, ISI = 12; // ISI: kaç karşılıklı vuruştan sonra disk altın kalp olur (gol 2 sayı)
const DT = 1 / HZ, POST = 1.2, q2 = v => Math.round(v * 100) / 100, q1 = v => Math.round(v * 10) / 10, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
/** Arenaların buz karakteri: drag sürtünme, rest bant sekmesi, curve falso etkisi. Sahne engelleri 180° simetriktir (iki oyuncuya da aynı):
 *  tam: orta çizgideki tamponlar [x,y,r] · delik: ortadaki kara delik {R,G} · akin: yan akıntılar {x,y,a} (sağ şerit ileri iter, sol şerit geri çeker) */
export const ICE = { kutup: { drag: .07, rest: .93, curve: .0042 }, sehir: { drag: .12, rest: .94, curve: .0042, tam: [[-26, 0, 6.3], [26, 0, 6.3]] }, lav: { drag: .14, rest: 1.03, curve: .0036, akin: { x: 29, y: 32, a: 430 } }, uzay: { drag: .04, rest: .95, curve: .0098, delik: { R: 33, G: 300 } } };

/** Diski bir adım (1/240 sn) ilerlet. f: {drag,rest,curve,g0,g1 kale yarı genişliği (alt, üst),w0,w1 buz duvarı var mı}. Döner: 0 | 1 bant | 2 direk | 3 buz duvarı | 4 gol (p.goal = ±1) | 5 tampon */
export function step(p, f) {
  const c = p.w * f.curve * DT, vx = p.vx - p.vy * c, vy = p.vy + p.vx * c, s2 = vx * vx + vy * vy, k = 1 - (f.drag + (s2 > 62500 ? (s2 - 62500) * 2.4e-6 : 0)) * DT;
  p.vx = vx * k; p.vy = vy * k; p.w *= 1 - .8 * DT; const y0 = p.y;
  if (f.delik) { const q = f.delik, d2 = p.x * p.x + p.y * p.y; if (d2 < q.R * q.R && d2 > 1) { const d = Math.sqrt(d2), u = d / q.R, a = q.G * 4 * u * (1 - u) * DT / d; p.vx -= p.x * a; p.vy -= p.y * a; } }
  if (f.akin) { const q = f.akin, ax = p.x < 0 ? -p.x : p.x, ay = p.y < 0 ? -p.y : p.y; if (ax > q.x && ay < q.y) { const sg = p.x < 0 ? -1 : 1; if (p.vy * sg < 330) p.vy += sg * q.a * DT; } } p.x += p.vx * DT; p.y += p.vy * DT; let hit = 0;
  const ay = p.y < 0 ? -p.y : p.y, sy = p.y < 0 ? -1 : 1, ax = p.x < 0 ? -p.x : p.x, sx = p.x < 0 ? -1 : 1, g = sy < 0 ? f.g0 : f.g1;
  if (f.tam && ay < 14) for (const o of f.tam) { const dx = p.x - o[0], dy = p.y - o[1], d2 = dx * dx + dy * dy, r = o[2] + RP; if (d2 < r * r && d2 > 1e-9) { const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = p.vx * nx + p.vy * ny; p.x = o[0] + nx * r; p.y = o[1] + ny * r; if (vn < 0) { const out = -vn * .9 + 70, g = out > 340 ? 340 : out; p.vx += (g - vn) * nx; p.vy += (g - vn) * ny; } return 5; } } // tampon: diski fırlatır
  // buz duvarı (kale önünde yatay levha): iki yüzünden de seker
  for (const s of [-1, 1]) if (s < 0 ? f.w0 : f.w1) { const wy = s * WALL_Y, d0 = y0 - wy, d1 = p.y - wy; if (ax < WALL_W + 2 && (d1 < 0 ? -d1 : d1) < RP + 1.4 && p.vy * d1 < 0) { p.y = wy + (d0 < 0 ? -1 : 1) * (RP + 1.4); p.vy = -p.vy * .9; return p.wall = s, 3; } }
  if (ay > HL - RP) {
    if (ax < g) { // kale ağzı
      const dx = ax - g, dy = ay - HL; if (dy < 0) { const d2 = dx * dx + dy * dy, r = RP + .2; if (d2 < r * r && d2 > 1e-9) { const d = Math.sqrt(d2), nx = dx / d * sx, ny = dy / d * sy, vn = p.vx * nx + p.vy * ny; if (vn < 0) { p.vx -= 1.88 * vn * nx; p.vy -= 1.88 * vn * ny; hit = 2; } p.x = sx * g + nx * r; p.y = sy * HL + ny * r; } }
      else { const m = g > RP ? g - RP : 0; if (ax > m) { p.x = sx * m; if (p.vx * sx > 0) p.vx = -p.vx * .6; } }
      if (ay > HL + RP * .4) { p.goal = sy; return 4; }
      return hit;
    }
    if (ax <= HW - RC) { p.y = sy * (HL - RP); if (p.vy * sy > 0) { bounce(p, 0, -sy, f); hit = 1; } return hit; }
  }
  if (ax > HW - RC && ay > HL - RC) { // köşe yayı
    const dx = ax - (HW - RC), dy = ay - (HL - RC), d2 = dx * dx + dy * dy, r = RC - RP; if (d2 > r * r) { const d = Math.sqrt(d2), nx = -dx / d * sx, ny = -dy / d * sy; p.x = sx * (HW - RC) - nx * r; p.y = sy * (HL - RC) - ny * r; if (p.vx * nx + p.vy * ny < 0) { bounce(p, nx, ny, f); hit = 1; } }
  } else if (ax > HW - RP) { p.x = sx * (HW - RP); if (p.vx * sx > 0) { bounce(p, -sx, 0, f); hit = 1; } }
  return hit;
}
function bounce(p, nx, ny, f) { const vn = p.vx * nx + p.vy * ny, tx = -ny, ty = nx, vt = p.vx * tx + p.vy * ty, sl = (vt + p.w) * .05; p.vx -= (1 + f.rest) * vn * nx + sl * tx; p.vy -= (1 + f.rest) * vn * ny + sl * ty; p.w = clamp(p.w - sl * 1.6, -130, 130); }
/** Raketin merkezi nerede durabilir (kendi yarısında) */
export function clampMallet(o, r, tam) { if (tam) for (const q of tam) { const dx = o.x - q[0], dy = o.y - q[1], m = r + q[2], d2 = dx * dx + dy * dy; if (d2 < m * m) { const d = Math.sqrt(d2) || 1; o.x = q[0] + dx / d * m; o.y = q[1] + dy / d * m; } } const hx = HW - r, hy = HL - r; o.y = clamp(o.y, -hy, -r); o.x = clamp(o.x, -hx, hx); const cx = HW - RC, cy = HL - RC, ax = Math.abs(o.x), dx = ax - cx, dy = -o.y - cy; if (dx > 0 && dy > 0) { const d = Math.sqrt(dx * dx + dy * dy), m = Math.max(.5, RC - r); if (d > m) { o.x = Math.sign(o.x) * (cx + dx / d * m); o.y = -(cy + dy / d * m); } } return o; }
const inside = (p, tam) => { if (tam) for (const o of tam) { const dx = p.x - o[0], dy = p.y - o[1], d2 = dx * dx + dy * dy, r = o[2] + RP; if (d2 < r * r && d2 > 1e-9) { const d = Math.sqrt(d2); p.x = o[0] + dx / d * r; p.y = o[1] + dy / d * r; } } const sx = p.x < 0 ? -1 : 1, sy = p.y < 0 ? -1 : 1, ax = p.x * sx, ay = p.y * sy; if (ax > HW - RC && ay > HL - RC) { const dx = ax - HW + RC, dy = ay - HL + RC, d = Math.sqrt(dx * dx + dy * dy), r = RC - RP; if (d > r) { p.x = sx * (HW - RC + dx / d * r); p.y = sy * (HL - RC + dy / d * r); } } else { p.x = clamp(p.x, -HW + RP, HW - RP); if (Math.abs(p.x) > GW) p.y = clamp(p.y, -HL + RP, HL - RP); } };

/** Parça = yörüngenin yeniden başladığı an. k: 0 servis 1 raket 2 devralma 3 kapma (orta çizgide) 4 buz duvarı 5 disk-disk/bölünme 6 dürtme */
const seg = (i, t, p, k) => { p.x = q2(p.x); p.y = q2(p.y); p.vx = q1(p.vx); p.vy = q1(p.vy); p.w = q1(p.w); return { i, t, x: p.x, y: p.y, vx: p.vx, vy: p.vy, w: p.w, k }; };
const KEEP = 5;

/** me/peer: 'A'|'B'. solo: iki raket de burada çözülür. on: {hit,wall,post,ice,goal,pick,cross,stall,bump,altin} olayları (hepsi benim çerçevemde) */
export function createEngine({ me = 'A', ice = 'kutup', solo = false, isi = false, on = {} } = {}) {
  const peer = me === 'A' ? 'B' : 'A', field = { ...(ICE[ice] || ICE.kutup), g0: GW, g1: GW, w0: 0, w1: 0 }, pucks = new Map(), dead = new Set(), emit = (k, ...a) => on[k]?.(...a);
  const mk = (x, y) => ({ x, y, tx: x, ty: y, vx: 0, vy: 0, r: RM, boost: 0 }), mine = mk(0, -76), foe = mk(0, 76), samples = [], fs = []; // fs: partnerin raket örnekleri
  let tick = 0, last = -1, rally = -1, D = 14, Dp = 14, lags = [], araP = 8, sonT = 0, stat = { jump: [], undo: 0, takes: 0, rate: [] }, token = null, urgent = false, foeSeen = -1e9, lastPkt = 0;
  const E = { mine, foe, pucks, field, stat, dead, solo, get tick() { return tick; }, get lag() { return D / HZ; }, get peerLag() { return Dp / HZ; }, get stale() { return solo ? 0 : (tick - lastPkt) / HZ; } };
  const puck = (id, o) => { const p = { id, own: false, e: 0, em: 0, segs: [], tau: 0, ct: 0, s: { x: 0, y: 0, vx: 0, vy: 0, w: 0 }, px: 0, py: 0, ex: 0, ey: 0, pred: false, rec: null, last: null, c: 0, hold: 0, dx: 0, dy: 0, goal: 0, rate: 1, vl: 0, h0: 0, hx: new Float64Array(128), ...o }; pucks.set(id, p); return p; };
  const addSeg = (p, k) => { p.segs.push(seg((p.segs[p.segs.length - 1]?.i ?? -1) + 1, tick, p.s, k)); if (p.segs.length > KEEP) p.segs.shift(); if (k !== 2) urgent = true; };
  /** Bu disk benim: yeni çağ (e) aç */
  function own(p, k, from) { const be = p.e; p.em++; p.e = p.em; p.own = true; p.pred = false; p.hold = 0; p.vl = 0; p.h0 = tick; const hi = (tick & 63) * 2; p.hx[hi] = p.s.x; p.hx[hi + 1] = p.s.y; const pi = p.segs[p.segs.length - 1]?.i ?? -1; p.rec = { e: p.e, be, b: tick, f: from ?? tick, pi }; p.segs = []; addSeg(p, k); p.rec.segs = p.segs; stat.takes++; }

  // ---------- maç akışı ----------
  /** Servis: n ralli no, at adım, side servisi kullanan. Eski diskler silinir. */
  E.serve = (n, at, side) => { if (n <= rally) return; rally = n; pucks.clear(); const y = side === me ? -34 : 34, p = puck(String(n), { last: null }); p.s.y = y; p.at = at; p.e = p.em = 1; p.own = solo || side === me; p.segs = [{ i: 0, t: at, x: 0, y, vx: 0, vy: 0, w: 0, k: 0 }]; p.rec = p.own ? { e: 1, be: 0, b: at, f: at, pi: -1, segs: p.segs } : null; p.segsE = 1; p.ct = p.tau = at; p.px = 0; p.py = y; p.dx = 0; p.dy = y; p.side = side; };
  /** Çift disk: diskten yavru ayır (yalnız sahibinde) */
  E.split = (id, nid) => { const p = pucks.get(id); if (!p?.own || pucks.has(nid)) return; const q = puck(nid, { last: p.last, at: 0 }), v = Math.hypot(p.s.vx, p.s.vy), k = v < 90 ? 90 / Math.max(1, v) : 1, a = [p.s.vx * k || 0, p.s.vy * k || 90]; Object.assign(q.s, p.s); const c = .927, s = .375; p.s.vx = a[0] * c - a[1] * s; p.s.vy = a[0] * s + a[1] * c; q.s.vx = a[0] * c + a[1] * s; q.s.vy = -a[0] * s + a[1] * c; q.px = q.dx = q.s.x; q.py = q.dy = q.s.y; addSeg(p, 5); own(q, 5); emit('split', q.s.x, q.s.y); };
  E.remove = id => { dead.add(id); pucks.delete(id); }; E.clear = () => pucks.clear(); E.setToken = t => { token = t; };
  E.kick = p => { p.s.vx = (p.s.x > 0 ? -1 : 1) * 24; p.s.vy = (p.s.y < 0 ? 1 : -1) * 120; p.last = null; p.hold = 0; addSeg(p, 6); };

  // ---------- raket vuruşu (süpürmeli) ----------
  function strike(p, m, mx0, my0, foeSide) {
    const s = p.s, R = m.r + RP, ax = p.px - mx0, ay = p.py - my0, bx = s.x - m.x, by = s.y - m.y, d1 = bx * bx + by * by, ux = bx - ax, uy = by - ay; let t = 1;
    if (d1 >= R * R) { const uu = ux * ux + uy * uy; if (uu < 1e-9) return 0; const tc = -(ax * ux + ay * uy) / uu; if (tc <= 0 || tc >= 1) return 0; const cx = ax + ux * tc, cy = ay + uy * tc; if (cx * cx + cy * cy >= R * R) return 0; }
    const A = ux * ux + uy * uy, B = ax * ux + ay * uy, C = ax * ax + ay * ay - R * R; if (C <= 0) t = 0; else if (A > 1e-9) { const q = B * B - A * C; if (q > 0) t = clamp((-B - Math.sqrt(q)) / A, 0, 1); }
    let nx = ax + ux * t, ny = ay + uy * t, d = Math.sqrt(nx * nx + ny * ny); if (d < 1e-6) { nx = 0; ny = foeSide ? -1 : 1; d = 1; } nx /= d; ny /= d;
    s.x = m.x + nx * (R + .02); s.y = m.y + ny * (R + .02); inside(s, field.tam); let ox = s.x - m.x, oy = s.y - m.y, od = Math.sqrt(ox * ox + oy * oy), pinned = false;
    if (od < R - .05) { pinned = true; ox /= od || 1; oy /= od || 1; m.x = s.x - ox * R; m.y = s.y - oy * R; } // bantla raket arasında: raket geri itilir
    const cap = 460, vs = Math.sqrt(m.vx * m.vx + m.vy * m.vy), kv = vs > cap ? cap / vs : 1, wx = m.vx * kv, wy = m.vy * kv, rx = s.vx - wx, ry = s.vy - wy, vn = rx * nx + ry * ny; if (vn >= 0) return pinned ? .01 : 0; p.inv = s.vy;
    const tx = -ny, ty = nx, vt = rx * tx + ry * ty; let e = 1.9; if (pinned) e = 1.05; s.vx -= e * vn * nx + vt * .1 * tx; s.vy -= e * vn * ny + vt * .1 * ty; s.w = clamp(s.w * .4 - vt * .38, -130, 130);
    if (pinned) { const sg = vt < 0 ? -1 : 1; s.vx += tx * sg * 40; s.vy += ty * sg * 40; }
    const isl = isi ? Math.min(24, p.c) : 0, top = (m.boost ? 530 : VMAX) * (1 + isl * .008); /* ralli uzadıkça disk ısınır ve hızlanır */ if (-vn > 60) { const g = (m.boost ? 1.32 : 1) * (1 + isl * .01); s.vx *= g; s.vy *= g; } const v = Math.sqrt(s.vx * s.vx + s.vy * s.vy); if (v > top) { s.vx *= top / v; s.vy *= top / v; } return -vn;
  }
  /** Karşılıklı vuruş sayacı (c): diskin sahibi sayar, pakette gezer. ISI'ya varan disk altındır */
  const isit = (p, c) => { const once = p.c; if (c > once) p.c = c; if (isi && once < ISI && p.c >= ISI) emit('altin', p); };
  E.altin = p => isi && p.c >= ISI;
  const onHit = (p, by, pow) => { if (p.last && p.last !== by) isit(p, p.c + 1); p.last = by; if (p.vl) unlag(p); emit('hit', p, by, pow); };

  /** Sahibi olduğum diskleri bir adım yürüt */
  function ownStep(p, mx0, my0, fx0, fy0) {
    const hi = (tick & 63) * 2; if (tick < p.at) { p.hx[hi] = p.s.x; p.hx[hi + 1] = p.s.y; return; } const s = p.s; p.px = s.x; p.py = s.y; const r = step(s, field); p.hx[hi] = s.x; p.hx[hi + 1] = s.y;
    if (r === 4) { p.vl = 0; p.goal = s.goal; p.rec && (p.rec.g = tick); p.own = false; p.fin = true; urgent = true; emit('goal', p, p.goal < 0 ? me : peer); return; }
    if (r === 3) { addSeg(p, 4); emit('ice', p, s.wall < 0 ? me : peer, false); } else if (r) emit(r === 2 ? 'post' : r === 5 ? 'bump' : 'wall', p, s.x, s.y);
    let h = strike(p, mine, mx0, my0, false); if (h) { onHit(p, me, h); addSeg(p, 1); }
    if (solo) { h = strike(p, foe, fx0, fy0, true); if (h) { onHit(p, peer, h); addSeg(p, 1); } }
    // aynı sahipteki iki disk çarpışır
    for (const q of pucks.values()) if (q !== p && q.own && q.id > p.id) { const dx = q.s.x - s.x, dy = q.s.y - s.y, d2 = dx * dx + dy * dy; if (d2 < 4 * RP * RP && d2 > 1e-6) { const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = (q.s.vx - s.vx) * nx + (q.s.vy - s.vy) * ny, o = (2 * RP - d) / 2 + .01; if (vn < 0) { s.x -= nx * o; s.y -= ny * o; q.s.x += nx * o; q.s.y += ny * o; s.vx += vn * nx; s.vy += vn * ny; q.s.vx -= vn * nx; q.s.vy -= vn * ny; addSeg(p, 5); addSeg(q, 5); emit('wall', p, s.x, s.y); } } }
    if (token && !token.done && p.last && tick >= token.t) { const dx = s.x - token.x, dy = s.y - token.y; if (dx * dx + dy * dy < 132) { token.done = true; emit('pick', token, p.last, p); } }
    // oyalanma: disk aynı yarıda çok beklerse masa dürter
    const sd = s.y < 0 ? -1 : 1; if (p.sd !== sd && (p.sd == null || s.y * sd > RP * 2)) { p.sd = sd; p.hold = 0; } p.hold++; if (p.hold === 5 * HZ) emit('stall', p, sd < 0 ? me : peer); if (p.hold >= 8 * HZ) E.kick(p);
    p.hx[hi] = s.x; p.hx[hi + 1] = s.y;
    if (solo) return;
    // Diskim karşıya uçuyorken görüntüyü daha burada azıcık ağırlaştır: karşı yarıda gerekecek gecikme yola yayılır, yavaşlama göze batmaz
    if (s.vy > 150 && s.y > mine.y) { const Tc = Math.max(6, (Math.min(foe.y - foe.r, HL) - s.y) / s.vy * HZ), L = Math.max(0, D + Dp - p.vl); p.vl = Math.min(p.vl + L / (Tc + L), 56, tick - Math.max(p.h0, p.segs[p.segs.length - 1].t)); } else if (p.vl) unlag(p);
    if (s.y > RP && s.vy > 0) { p.own = false; p.pred = true; p.rel = tick; p.rate = 1; const to = Math.floor(tick - p.vl); p.vl = 0; replay(p, p.segs, to); p.tau = to; emit('cross', p); }
  }

  const unlag = p => { const v = at_(p); p.ex += v[0] - p.s.x; p.ey += v[1] - p.s.y; p.vl = 0; };
  const at_ = p => { const u = Math.max(0, p.vl), a = tick - Math.floor(u), f = u - Math.floor(u), i = (a & 63) * 2, j = (a - 1 & 63) * 2; return [p.hx[i] + (p.hx[j] - p.hx[i]) * f, p.hx[i + 1] + (p.hx[j + 1] - p.hx[i + 1]) * f]; };
  /** Son parçadan `to` adımına kadar yeniden oyna */
  function replay(p, segs, to, dur) { let g = segs[0]; for (const s of segs) if (s.t <= to) g = s; Object.assign(p.s, { x: g.x, y: g.y, vx: g.vx, vy: g.vy, w: g.w }); p.ct = g.t; let n = 0; while (p.ct < to && n++ < 900) { const nx = segs.find(s => s.t === p.ct + 1 && s.i > g.i); if (nx) { g = nx; Object.assign(p.s, { x: nx.x, y: nx.y, vx: nx.vx, vy: nx.vy, w: nx.w }); } else { const x = p.s.x, y = p.s.y; if (step(p.s, field) === 4) { p.s.x = x; p.s.y = y; p.s.goal = 0; p.ct++; break; } } p.ct++; if (dur && p.s.y < -RP && p.s.vy < 0) break; } p.px = p.s.x; p.py = p.s.y; }

  // ---------- partnerin sahibi olduğu disk: gecikmeli saatte birebir yeniden oynat ----------
  function cont(p, dtick) {
    if (p.fin) return; const want = p.pred ? tick - D - Dp : tick - D; let err = want - p.tau, rate = 1;
    if (err > 1) rate = err > HZ * .6 ? err / Math.max(1, dtick) : 1 + Math.min(.3, err / 60);
    else if (err < -1) { const s = p.s, up = s.vy > 0, dist = up ? Math.max(4, Math.min(foe.y - foe.r, HL) - s.y) : Math.max(4, s.y - RP), Tc = dist / Math.max(20, Math.abs(s.vy)) * HZ; rate = clamp(Tc / (Tc - err), .3, .82); if (p.pred) stat.rate.push(rate); }
    p.rate = rate; p.tau += dtick * rate; let guard = 0;
    while (p.ct + 1 <= p.tau && guard++ < 900) {
      const nx = p.segs.find(g => g.t > p.ct && g.t <= p.ct + 1); p.px = p.s.x; p.py = p.s.y;
      if (nx) { p.ct = nx.t; p.inv = p.s.vy; Object.assign(p.s, { x: nx.x, y: nx.y, vx: nx.vx, vy: nx.vy, w: nx.w }); play(p, nx); }
      else { if (p.ct < p.at) { p.ct++; continue; } const gx = p.s.x, gy = p.s.y, r = step(p.s, field); p.ct++; if (r === 4) { p.s.x = gx; p.s.y = gy; p.s.goal = 0; if (!(p.gt && p.ct >= p.gt - 2)) { p.ct--; if (gy < 0 && (!p.pred || p.pk > p.ct + Dp + 24)) { take(p, 2); return; } /* kalemde sahipsiz: karar benim */ const g = p.segs.find(q => q.t > p.ct); if (g) { p.ct = g.t - 1; p.tau = Math.max(p.tau, g.t); continue; } /* sahibi takılıp yolu sonradan sürdürmüş */ p.tau = p.ct; break; } } else if (r === 3) emit('ice', p, peer, true); else if (r) emit(r === 2 ? 'post' : r === 5 ? 'bump' : 'wall', p, p.s.x, p.s.y); }
      if (p.gt && p.ct >= p.gt - 2) { p.fin = true; p.goal = 1; emit('goal', p, peer); return; }
      if (!p.pred && p.s.y < -RP && p.s.vy < 0) { take(p, 2); return; }
    }
    if (p.s.y < RP + .01 && !p.fin && !p.pred) { const m = mine, X = p.s.x + p.ex, Y = p.s.y + p.ey, dx = X - m.x, dy = Y - m.y, R = m.r + RP; if (dx * dx + dy * dy < R * R && tick >= p.at) { p.s.x = X; p.s.y = Y; p.ex = p.ey = 0; p.px = X; p.py = Y; take(p, 3); const h = strike(p, m, m.x - m.vx * DT, m.y - m.vy * DT, false); onHit(p, me, h || 1); p.segs.length = 0; addSeg(p, 3); } }
  }
  function take(p, k) { const f = p.ct, l = p.last; own(p, k, f); p.last = l; p.px = p.s.x; p.py = p.s.y; if (k === 2) emit('cross', p); }
  const play = (p, g) => { if (g.k === 1 || g.k === 3) { const v = Math.hypot(g.vx, g.vy); p.last = peer; emit('hit', p, peer, v); } else if (g.k === 4) emit('ice', p, peer, false); else if (g.k === 5) emit('split', g.x, g.y); };

  /** Kareyi ilerlet: t oyun saati (sn). Raket hedefi mine.tx/ty (solo: foe.tx/ty) */
  E.advance = t => {
    const to = Math.floor(t * HZ); if (last < 0) { last = tick = to; return; } let n = to - last; if (n <= 0) return n < -HZ * .5 && (tick = last = to); last = to;
    if (n > 60) { tick = to - 6; n = 6; for (const p of pucks.values()) if (p.own && tick >= p.at) addSeg(p, 6); } // takılma: oyun saati atlandı, disk olduğu yerden sürer
    const sec = n * DT; const prep = m => { const o = clampMallet({ x: m.tx, y: m === foe ? -m.ty : m.ty }, m.r, field.tam); if (m === foe) o.y = -o.y; let dx = o.x - m.x, dy = o.y - m.y; const d = Math.hypot(dx, dy), mx = (m.max || 1100) * sec; if (d > mx) { dx *= mx / d; dy *= mx / d; } const k = 1 - Math.exp(-sec * 42); m.vx += (dx / sec - m.vx) * k; m.vy += (dy / sec - m.vy) * k; return [dx / n, dy / n]; };
    const a = prep(mine), b = solo ? prep(foe) : null;
    for (let i = 0; i < n; i++) { tick++; const mx = mine.x, my = mine.y, fx = foe.x, fy = foe.y; mine.x += a[0]; mine.y += a[1]; if (b) { foe.x += b[0]; foe.y += b[1]; } for (const p of pucks.values()) if (p.own) ownStep(p, mx, my, fx, fy); }
    clampMallet(mine, mine.r, field.tam);
    if (!solo) { samples.push([tick, mine.x, mine.y]); while (samples.length > 26) samples.shift(); foeAt(sec, clamp(t * HZ - to, 0, 1)); const at = Math.max(1, n); for (const p of pucks.values()) if (!p.own) { cont(p, p.rel != null ? tick - p.rel : at); p.rel = null; } }
    const fr = clamp(t * HZ - to, 0, 1), k = Math.exp(-sec * 15); for (const p of pucks.values()) { p.ex *= k; p.ey *= k; const f = p.own || p.fin ? fr : clamp(p.tau - p.ct, 0, 1); if (p.own && p.vl) { const v = at_(p), q = p.s; p.dx = v[0] + q.vx * f * DT * .7 + p.ex; p.dy = v[1] + q.vy * f * DT * .7 + p.ey; } else { p.dx = (p.own ? p.px + (p.s.x - p.px) * f : p.s.x + p.s.vx * f * DT) + p.ex; p.dy = (p.own ? p.py + (p.s.y - p.py) * f : p.s.y + p.s.vy * f * DT) + p.ey; } }
  };
  function foeAt(sec, fr = 0) { // partnerin raketi: örnekler arasında ara değer, en çok 40 ms ileri tahmin
    const w = tick - D + fr; let x = foe.x, y = foe.y; if (fs.length) { let i = fs.length - 1; while (i > 0 && fs[i][0] > w) i--; const a = fs[i], b = fs[i + 1]; if (b && w >= a[0]) { const u = (w - a[0]) / Math.max(1, b[0] - a[0]); x = a[1] + (b[1] - a[1]) * u; y = a[2] + (b[2] - a[2]) * u; } else if (i && w > a[0]) { const c = fs[i - 1], u = Math.min(10, w - a[0]) / Math.max(1, a[0] - c[0]); x = a[1] + (a[1] - c[1]) * u; y = a[2] + (a[2] - c[2]) * u; } else { x = a[1]; y = a[2]; } }
    const k = 1 - Math.exp(-sec * 60), nx = foe.x + (x - foe.x) * k, ny = foe.y + (y - foe.y) * k; foe.vx = (nx - foe.x) / sec; foe.vy = (ny - foe.y) / sec; foe.x = nx; foe.y = ny; foe.tx = nx; foe.ty = ny; }

  // ---------- ağ ----------
  /** Partnere giden küçük paket (≈200–350 B): raket örnekleri + her diskin bendeki son kaydı */
  E.packet = () => { const m = []; let ss = tick + 99; for (let i = samples.length - 1; i >= 0 && m.length < 21; i--) { const s = samples[i]; if (ss - s[0] >= 5) { ss = s[0]; m.unshift(s[0] - tick, Math.round(s[1] * 20), Math.round(s[2] * 20)); } } const u = []; for (const p of pucks.values()) if (p.rec) { const r = p.rec, g = []; for (const s of r.segs) g.push(s.i, s.t - tick, Math.round(s.x * 100), Math.round(s.y * 100), Math.round(s.vx * 10), Math.round(s.vy * 10), Math.round(s.w * 10), s.k); u.push([p.id, r.e, r.be, r.b - tick, r.f - tick, r.pi, p.last === me ? 1 : p.last ? 2 : 0, r.g ? r.g - tick : 0, g, p.c]); } urgent = false; return { t: tick, d: Math.round(D), r: rally, m, u }; };
  /** Vuruş oldu mu (hemen yollanmalı)? */
  Object.defineProperty(E, 'urgent', { get: () => urgent });
  E.receive = (k, now) => {
    if (!k || typeof k.t !== 'number' || !Array.isArray(k.m)) return; const lag = (now == null ? tick : Math.floor(now * HZ)) - k.t; lastPkt = Math.max(lastPkt, tick); Dp = clamp(+k.d || 0, -30, 200);
    lags.push(lag); if (lags.length > 45) lags.shift(); const so = [...lags].sort((a, b) => a - b), goal = clamp(so[Math.floor((so.length - 1) * .85)] + clamp(araP * .55, 4, 20), -20, 170); if (k.t > sonT) { araP += (Math.min(60, sonT ? k.t - sonT : 8) - araP) * .06; } sonT = k.t; /* paket arası: yedek hatta (~8 Hz) raket kesik kesik gitmesin */ D = lags.length < 6 ? goal : D + clamp(goal - D, Math.min(-.12, (goal - D) * .035), .7); // tek seferlik takılmanın gecikmesi birkaç saniyede erir
    for (let i = 0; i + 2 < k.m.length; i += 3) { const t = k.t + k.m[i]; if (!fs.length || t > fs[fs.length - 1][0]) fs.push([t, -k.m[i + 1] / 20, -k.m[i + 2] / 20]); } while (fs.length > 60) fs.shift(); if (fs.length > 2 && fs[fs.length - 1][0] > k.t + 60) fs.length = 0; // saat geri sardı
    if (k.r !== rally || !Array.isArray(k.u)) return;
    for (const [id, e, be, b, f, pi, l, g, a, c] of k.u) {
      if (dead.has(id)) continue; let p = pucks.get(id); const segs = []; for (let i = 0; i + 7 < a.length; i += 8) segs.push({ i: a[i], t: k.t + a[i + 1], x: -a[i + 2] / 100, y: -a[i + 3] / 100, vx: -a[i + 4] / 10, vy: -a[i + 5] / 10, w: a[i + 6] / 10, k: a[i + 7] }); if (!segs.length) continue;
      if (!p) { p = puck(id, { at: 0 }); const s = segs[0]; Object.assign(p.s, { x: s.x, y: s.y, vx: s.vx, vy: s.vy, w: s.w }); p.ct = p.tau = s.t; p.e = p.em = e; p.segs = segs; p.last = l === 1 ? peer : l ? me : null; if (g) p.gt = k.t + g; p.c = c || 0; emit('split', s.x, s.y); continue; }
      const F = k.t + f, Bk = k.t + b;
      if (e < p.e) { // bizden eski çağ: devraldığım yol bayatsa (o, ben devralmadan önce vurmuş) geri ver
        const r = p.rec; if (r && r.e === p.e && e === r.be && segs.some(s => s.i > r.pi && s.t < r.f)) { if (p.own) stat.undo++; p.own = false; p.pred = false; p.rec = null; p.e = e; adopt(p, segs, k.t); }
        continue;
      }
      if (e > p.e) { // partner devraldı; ondan önce vurduysam geçersiz
        const r = p.rec; if (r && r.e === be && r.segs.some(s => s.i > pi && s.t < F)) { p.em = Math.max(p.em, e); continue; }
        const was = p.own, sameTick = p.own ? tick : p.ct; if (was && segs[0].k === 3) stat.undo += r.segs.some(s => s.i > pi && s.k === 1 && s.t > F) ? 1 : 0; p.own = false; p.pred = false; p.fin = false; p.e = e; p.em = Math.max(p.em, e); p.gt = g ? k.t + g : 0;
        p.tau = Bk + (was ? tick : p.tau) - F; p.ct = Bk + (sameTick - F); p.last = l === 1 ? peer : l ? me : null; isit(p, c || 0); adopt(p, segs, k.t); continue;
      }
      if (p.own || p.pred) continue; if (g) p.gt = k.t + g; if (l) p.last = l === 1 ? peer : me; isit(p, c || 0); adopt(p, segs, k.t);
    }
    for (const p of pucks.values()) if (p.pred && !k.u.some(q => q[0] === p.id && q[1] >= p.e)) p.pk = k.t; // partner o ana kadar diski devralmamış
  };
  /** Yeni parçaları işle: gösterdiğim ana göre geçmişte kalan bir vuruş varsa oradan yeniden oyna, farkı yumuşat */
  function adopt(p, segs, now) {
    const known = p.segs === segs ? -1 : p.segsE === p.e ? p.segs[p.segs.length - 1]?.i ?? -1 : -1, fresh = segs.filter(s => s.i > known); p.segs = segs; p.segsE = p.e; if (!fresh.length) return; const late = fresh.filter(s => s.t <= p.ct); if (!late.length) return;
    const g = late[late.length - 1], ox = p.s.x + p.ex, oy = p.s.y + p.ey, want = tick - D, hitLate = late.some(s => s.k !== 2 && s.k !== 0); if (hitLate) p.tau = Math.max(g.t, Math.min(p.tau, want)); const to = Math.floor(p.tau);
    replay(p, segs, to, !p.pred); p.ex = ox - p.s.x; p.ey = oy - p.s.y; const j = Math.hypot(p.ex, p.ey); if (j > .6) stat.jump.push(j); if (j > 46) { p.ex *= .25; p.ey *= .25; } if (hitLate) play(p, g);
  }
  return E;
}
