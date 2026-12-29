// Mağaranın kuralları: ölçüler, zaman çizgisi, engellerin yeri ve çarpışması, kuş ve bağ fiziği. Saf hesap; çizim ve ağ bilmez.
// Dünya birimi: tavan y=0, zemin y=720. Kamera ortak saatten türer; kuşların x'i kameraya göredir. Her engel yalnız bölüm saatinin (lt) işlevidir → iki telefonda birebir aynı.
export const H = 720, R = 16, TOP = 20, BOT = H - 20;
export const REST = 118, SLING = 205, CATCH = 56, DASH_CD = .95, SAVE = 3.4, FEVER = 7.5;
export const HOME = { A: -26, B: 26 }, LEFT = -108; // LEFT: düşen kuşun sürüklendiği en geri yer (ekranda kalır)
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, sin = Math.sin;

// ---------- zaman çizgisi: hız parça parça sabit ----------
export class Track {
  constructor(v) { this.p = [{ x: 0, t: 0, v }]; }
  speed(x, v) { const l = this.p[this.p.length - 1]; if (Math.abs(l.v - v) < .5) return; if (x <= l.x) { l.v = v; return; } this.p.push({ x, t: l.t + (x - l.x) / l.v, v }); }
  _x(x) { const p = this.p; let a = 0, b = p.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (p[m].x <= x) a = m; else b = m - 1; } return p[a]; }
  _t(t) { const p = this.p; let a = 0, b = p.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (p[m].t <= t) a = m; else b = m - 1; } return p[a]; }
  T(x) { const q = this._x(x); return q.t + (x - q.x) / q.v; }
  X(t) { const q = this._t(t); return q.x + (t - q.t) * q.v; }
  V(t) { return this._t(t).v; }
}

// ---------- engeller ----------
// spike: x, y (uç), up (tavandan), mv:{a,w,p,c?} | fall | pulse   rock: x,y,r   lock: x,y,r,g   gate: x,y,gap   wall: x,big   cg: x,ya,yb,gap
// bat: x,y,vx,a,w,p   beam: x,y (uç), up   rot: x,y,len,w,p   lane: x0,x1,y,t0,t1   wind: x0,x1,y0,y1,fx,fy   ice: x0,x1,who   dark: x0,x1   surge: t0,t1,d   orb: x,y,c   pad: x   pw: x,y,ty
export const SOLID = new Set(['spike', 'rock', 'lock', 'gate', 'wall', 'cg', 'bat', 'beam', 'rot', 'lane']);
/** Sarkıtın uçtan s uzaklıktaki yarı genişliği */
export const spikeW = s => s < 0 ? 0 : Math.min(27, 4 + s * .21);
const P = { x: 0, y: 0, on: 1, warn: 0, a: 0, gap: 0 };
/** Engelin bölüm saatindeki yeri (paylaşılan nesne döner; saklama) */
export function pos(e, lt) {
  P.x = e.x; P.y = e.y; P.on = 1; P.warn = 0; P.a = 0; P.gap = e.gap || 0;
  switch (e.k) {
    case 'spike': case 'beam': { const m = e.mv; if (m) P.y = e.y + m.a * sin((lt - e.t) * m.w + m.p); if (e.crush) { const q = lt - e.t - .8; if (q > -.5) P.warn = clamp(q + .5, 0, .5) * 2; if (q > 0) P.y += (e.up ? 1 : -1) * Math.min(190, 240 * q * q + 70 * q); } if (e.fall != null) { const q = lt - (e.t - e.fall); if (q > -.7) P.warn = clamp((q + .7) / .7, 0, 1); if (q > 0) { P.y = e.y + 460 * q * q + 90 * q; if (P.y > H - 14) P.on = 0; } } break; }
    case 'gate': if (e.mv) P.y = e.y + e.mv.a * sin((lt - e.t) * e.mv.w + e.mv.p); break;
    case 'rock': if (e.mv) P.y = e.y + e.mv.a * sin((lt - e.t) * e.mv.w + e.mv.p); break;
    case 'lock': if (e.mv) P.y = e.y + e.mv.a * sin((lt - e.t) * e.mv.w + e.mv.p); break;
    case 'bat': { const q = lt - e.t; P.x = e.x + e.vx * q; P.y = clamp(e.y + e.a * sin(q * e.w + e.p), 46, H - 46); break; }
    case 'rot': P.a = (lt - e.t) * e.w + e.p; break;
    case 'lane': P.on = lt >= e.t0 && lt <= e.t1 ? 1 : 0; P.warn = lt < e.t0 ? clamp(1 - (e.t0 - lt) / 1.15, 0, 1) : 0; break;
    case 'surge': { const q = (lt - e.t0) / (e.t1 - e.t0); P.on = q > 0 && q < 1 ? 1 : 0; P.warn = q <= 0 ? clamp(1 - (e.t0 - lt) / 1.5, 0, 1) : 0; P.y = P.on ? sin(Math.PI * q) ** .7 : 0; break; }
  }
  return P;
}
export const SURGE0 = -205; // gölge duvarının dinlenme yeri (kameraya göre)
export const surgeX = (e, lt) => { const p = pos(e, lt); return SURGE0 + (e.d - SURGE0) * p.y; };
const seg = (px, py, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, k = l ? clamp(((px - x1) * dx + (py - y1) * dy) / l, 0, 1) : 0; return hyp(px - x1 - dx * k, py - y1 - dy * k); };
/** (x,y) dünya noktasındaki r yarıçaplı kuş engele değiyor mu? st: {cut,brk,kill} kümeleri, role: renk kapısı için */
export function hit(e, x, y, r, lt, st, role) {
  switch (e.k) {
    case 'spike': { if (Math.abs(x - e.x) > 27 + r) return false; const p = pos(e, lt); if (!p.on) return false; const s = e.up ? p.y - y : y - p.y; if (s < -r) return false; if (e.fall != null && s > 300) return false; return Math.abs(x - e.x) < spikeW(s + r * .5) + r * .72; }
    case 'beam': { if (Math.abs(x - e.x) > 9 + r) return false; const p = pos(e, lt); return e.up ? y - r * .8 < p.y : y + r * .8 > p.y; }
    case 'rock': { if (Math.abs(x - e.x) > e.r + r) return false; const p = pos(e, lt); return hyp(x - p.x, y - p.y) < e.r * .9 + r * .8; }
    case 'lock': { if (st.cut.has(e.id) || Math.abs(x - e.x) > e.r + r) return false; const p = pos(e, lt); return hyp((x - p.x) * 1.15, y - p.y) < e.r + r * .7; }
    case 'gate': { if (Math.abs(x - e.x) > 13 + r) return false; const p = pos(e, lt), g = e.need && !open(e, st) ? e.shut : p.gap; return Math.abs(y - p.y) > g / 2 - r * .8; }
    case 'wall': return !st.brk.has(e.id) && Math.abs(x - e.x) < (e.big ? 26 : 16) + r * .8;
    case 'cg': { if (Math.abs(x - e.x) > 15 + r * .8) return false; const mine = role === 'A' ? e.ya : e.yb, oth = role === 'A' ? e.yb : e.ya, lo = Math.min(e.ya, e.yb) + e.gap / 2, hi = Math.max(e.ya, e.yb) - e.gap / 2; if (Math.abs(y - mine) < e.gap / 2 - r * .7) return false; if (y > lo && y < hi && st.brk.has(e.id)) return false; void oth; return true; }
    case 'bat': { if (st.kill.has(e.id)) return false; const p = pos(e, lt); return Math.abs(x - p.x) < 26 + r && hyp((x - p.x) * .85, y - p.y) < 17 + r * .8; }
    case 'rot': { if (Math.abs(x - e.x) > e.len + r) return false; const p = pos(e, lt); if (hyp(x - e.x, y - e.y) < 22 + r * .8) return true; return seg(x, y, e.x, e.y, e.x + Math.cos(p.a) * e.len, e.y + sin(p.a) * e.len) < 6 + r * .7; }
    case 'lane': { if (x < e.x0 || x > e.x1) return false; const p = pos(e, lt); return !!p.on && Math.abs(y - e.y) < 13 + r * .75; }
  }
  return false;
}
export const open = (g, st) => { for (const i of g.need) if (!st.cut.has(i)) return false; return true; };

// ---------- kuş ----------
/** home: kameraya göre dinlenme yeri; kapışmada ikisi de 0 (önde başlayan yok) */
export const bird = (role, home = HOME[role]) => ({ role, h: home, x: home, y: H / 2, vx: 0, vy: 0, hold: false, du: -9, sl: -9, cd: -9, limp: 0, tl: 0, inv: 0, idle: 1, kx: 0, ky: 0 });
export const copy = (a, b) => { a.h = b.h; a.x = b.x; a.y = b.y; a.vx = b.vx; a.vy = b.vy; a.hold = b.hold; a.du = b.du; a.sl = b.sl; a.cd = b.cd; a.limp = b.limp; a.tl = b.tl; a.inv = b.inv; a.idle = b.idle; return a; };
/** Gergin bağın dolandığı nokta: aradaki sarkıt ucu ya da kaya (yoksa null). W.near: yakın engeller, W.slip: bağın kurtulduğu kayalar */
const PT = { x: 0, y: 0, rock: null };
export function wrap(ax, ay, bx, by, W) {
  const l = Math.min(ax, bx), r = Math.max(ax, bx); let best = 0, found = false;
  for (const e of W.near) {
    if (e.k === 'spike') { if (e.x <= l + 6 || e.x >= r - 6) continue; const p = pos(e, W.lt); if (!p.on) continue; const y = ay + (by - ay) * (e.x - ax) / (bx - ax), q = e.up ? p.y - y : y - p.y; if (q > best && q < 260) { best = q; PT.x = e.x; PT.y = p.y + (e.up ? 5 : -5); PT.rock = null; found = true; } }
    else if (e.k === 'rock') { if (W.slip.has(e.id) || (ay - e.y) * (by - e.y) > 0 || e.x < l - e.r || e.x > r + e.r) continue; const p = pos(e, W.lt); if (seg(p.x, p.y, ax, ay, bx, by) > e.r * .75) continue; PT.x = e.x - e.r - 3; PT.y = p.y; PT.rock = e; return PT; }
  }
  return found ? PT : null;
}
/** Bir adım. W: {lt, cam, near, slip, wind[], ice, vs, k (bağ sertliği çarpanı), rest} · o: öbür kuş (yoksa null) */
export function step(b, o, dt, W) {
  const lt = W.lt, wx = W.cam + b.x; let ax, ay, dy = 3.2;
  if (b.idle) { b.vy *= Math.exp(-6 * dt); b.vx *= Math.exp(-4 * dt); b.x += (b.h - b.x) * Math.min(1, 3 * dt); b.y += b.vy * dt; b.kx = b.ky = 0; return; }
  const iced = W.ice && W.ice === b.role && !b.limp, carry = W.ice && W.ice !== b.role && !b.limp, dash = lt < b.du;
  if (b.limp) { ay = 470; dy = 2.5; } else if (iced) { ay = 600; dy = 1.1; } else ay = b.hold ? (carry ? -1640 : -1120) : 1020; if (dash) ay *= .12;
  ax = -(b.x - b.h) * (b.limp ? .8 : 1.45) + (b.limp ? 0 : b.vy * .46);
  for (const w of W.wind) if (wx > w.x0 && wx < w.x1 && b.y > w.y0 && b.y < w.y1) { ay += w.fy; ax += w.fx; }
  if (b.kx || b.ky) { ax += b.kx / dt; ay += b.ky / dt; b.kx = b.ky = 0; }
  if (o && !o.idle && W.k) {
    const px = W.cam + o.x, w = wrap(wx, b.y, px, o.y, W), qx = w ? w.x : px, qy = w ? w.y : o.y, d1 = hyp(qx - wx, qy - b.y) || 1, d = w ? d1 + hyp(px - qx, o.y - qy) : d1, rest = W.ice ? 96 : W.rest;
    if (d > rest) { const e = d - rest, k = (4.2 + e * e * .00017) * W.k * (W.ice ? 1.9 : b.limp ? 1.7 : o.limp ? .35 : 1), f = Math.min(2600, k * e), ux = (qx - wx) / d1, uy = (qy - b.y) / d1, rv = (b.vx - o.vx) * ux + (b.vy - o.vy) * uy; const g = f - rv * (W.ice ? 1.6 : .7); if (g > 0) { ax += ux * g * .8; ay += uy * g; } }
  }
  b.vy += ay * dt; b.vy *= Math.exp(-(dash ? 5.5 : dy) * dt); b.vx += ax * dt; b.vx *= Math.exp(-1.7 * dt);
  b.x += b.vx * dt; b.y += b.vy * dt;
  if (b.y > BOT - R) { b.y = BOT - R; if (b.vy > 0) b.vy *= b.limp ? -.35 : -.18; b.vx -= 95 * dt; } else if (b.y < TOP + R) { b.y = TOP + R; if (b.vy < 0) b.vy *= -.18; b.vx -= 95 * dt; }
  if (b.x > 205) { b.x = 205; if (b.vx > 0) b.vx = 0; } else if (b.limp && b.x < LEFT) { b.x = LEFT; if (b.vx < 0) b.vx = 0; }
}
export const dashPow = sling => sling ? 640 : 430;
