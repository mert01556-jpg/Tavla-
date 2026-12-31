// Tuval efektleri: arka plan ışık tozu, uçan seçimlerin izleri, altın patlamalar ve iki kalbin EKG çizgisi.
const TAU = Math.PI * 2, RM = matchMedia('(prefers-reduced-motion:reduce)'), still = () => RM.matches || document.body.classList.contains('no-motion');
function dot(color, size = 64) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.18, color); gr.addColorStop(.45, color + '55'); gr.addColorStop(1, color + '00'); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c; }
function heartPath(g, s) { g.beginPath(); g.moveTo(0, s * .34); g.bezierCurveTo(-s * .62, -s * .06, -s * .4, -s * .52, 0, -s * .22); g.bezierCurveTo(s * .4, -s * .52, s * .62, -s * .06, 0, s * .34); g.closePath(); }
function heartSprite(color, size = 48, soft) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.translate(size / 2, size / 2); if (soft) g.filter = `blur(${soft}px)`; heartPath(g, size * .8); g.fillStyle = color; g.fill(); return c; }
export const C = { A: '#6fdcf5', B: '#ff8fc4', G: '#ffd27a' };

/** Yavaşça yükselen ışık tozu ve kalpler (1x çözünürlük, 26 parça) */
export class Dust {
  constructor(cv, rnd) { this.cv = cv; this.g = cv.getContext('2d'); this.S = [dot(C.A), dot(C.B), dot('#ffb98a'), heartSprite('#ff8fc4', 64, 3), heartSprite('#ffb98a', 64, 2)]; this.p = Array.from({ length: 26 }, (_, i) => ({ x: rnd(), y: rnd(), k: i < 19 ? i % 3 : 3 + i % 2, s: i < 19 ? 3 + rnd() * 9 : 14 + rnd() * 22, v: .008 + rnd() * .02, w: rnd() * TAU, a: i < 19 ? .25 + rnd() * .5 : .08 + rnd() * .12 })); this.lift = 0; }
  size(w, h) { this.cv.width = this.w = w; this.cv.height = this.h = h; }
  step(dt, t) { const g = this.g; g.clearRect(0, 0, this.w, this.h); this.lift = Math.max(0, this.lift - dt * 1.4); const st = still(); for (const q of this.p) { if (!st) q.y -= q.v * dt * (1 + this.lift * 14); if (q.y < -.05) { q.y = 1.05; } const x = (q.x + Math.sin(t * .35 + q.w) * .03) * this.w, tw = .7 + .3 * Math.sin(t * 1.3 + q.w * 3); g.globalAlpha = q.a * tw; g.drawImage(this.S[q.k], x - q.s, q.y * this.h - q.s, q.s * 2, q.s * 2); } g.globalAlpha = 1; }
}

/** Parçacık + iz katmanı */
export class Fx {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.D = { [C.A]: dot(C.A), [C.B]: dot(C.B), [C.G]: dot(C.G), '#ffffff': dot('#ffffff') }; this.H = { [C.G]: heartSprite(C.G), [C.A]: heartSprite(C.A), [C.B]: heartSprite(C.B) }; this.p = []; this.free = []; this.rings = []; this.dirty = false; }
  size(w, h) { const d = Math.min(2, devicePixelRatio || 1); this.w = w; this.h = h; this.d = d; this.cv.width = w * d; this.cv.height = h * d; }
  add(x, y, vx, vy, life, s, c, heart, grav = 0) { if (this.p.length > 260) return; const q = this.free.pop() || {}; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.l = q.L = life; q.s = s; q.c = c; q.h = heart; q.g = grav; q.r = Math.random() * 6; this.p.push(q); }
  burst(x, y, n = 60, cs = [C.G, '#ffffff', C.A, C.B], v = 260) { if (still()) n = n / 4 | 0; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, u = v * (.25 + Math.random()); this.add(x, y, Math.cos(a) * u, Math.sin(a) * u - 40, .6 + Math.random() * .8, 4 + Math.random() * 9, cs[i % cs.length], i % 5 === 0, 240); } this.rings.push({ x, y, t: 0, c: cs[0] }); }
  trail(x, y, c, dt) { for (let i = 0, n = dt > .03 ? 3 : 2; i < n; i++) this.add(x + (Math.random() - .5) * 14, y + (Math.random() - .5) * 14, (Math.random() - .5) * 26, (Math.random() - .5) * 26, .35 + Math.random() * .4, 6 + Math.random() * 11, c, false); }
  step(dt) { const g = this.g; if (!this.p.length && !this.rings.length) { if (this.dirty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); this.dirty = false; } return; } this.dirty = true; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, this.w, this.h); g.globalCompositeOperation = 'lighter';
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.t += dt * 1.7; if (r.t >= 1) { this.rings.splice(i, 1); continue; } const e = 1 - (1 - r.t) ** 3; g.globalAlpha = (1 - r.t) * .8; g.strokeStyle = r.c; g.lineWidth = 10 * (1 - r.t) + 1; g.beginPath(); g.arc(r.x, r.y, 20 + e * 170, 0, TAU); g.stroke(); }
    for (let i = this.p.length - 1; i >= 0; i--) { const q = this.p[i]; q.l -= dt; if (q.l <= 0) { this.free.push(q); this.p[i] = this.p[this.p.length - 1]; this.p.pop(); continue; } const f = Math.exp(-2.2 * dt); q.vx *= f; q.vy = q.vy * f + q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = q.l / q.L, s = q.s * (q.h ? 1.5 : 1) * (.4 + k * .6); g.globalAlpha = Math.min(1, k * 1.6); g.drawImage(q.h ? this.H[q.c] || this.H[C.G] : this.D[q.c], q.x - s, q.y - s, s * 2, s * 2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
}

/** Soldan camgöbeği, sağdan pembe akan iki nabız; ortada süre yazar. */
export class Pulse {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.ph = 0; this.gap = 56; }
  size(w, h) { const d = Math.min(2, devicePixelRatio || 1); this.d = d; this.w = w; this.h = h; this.cv.width = w * d; this.cv.height = h * d; this.gr = {}; }
  /** Degradeleri bir kez kur (kare başına çöp ve gölge bulanıklığı yok) */
  _grad(s, col, half) { const k = s + col + (half | 0); if (this.gr[k]) return this.gr[k]; const x = s ? this.w : 0, gr = this.g.createLinearGradient(x, 0, s ? x - half : half, 0); gr.addColorStop(0, col + '00'); gr.addColorStop(.35, col + 'aa'); gr.addColorStop(1, col); return this.gr[k] = gr; }
  static wave(u) { u = u - Math.floor(u); if (u < .1 || u > .42) return 0; const k = (u - .1) / .32; return k < .18 ? -.18 * Math.sin(k / .18 * Math.PI) : k < .32 ? .3 * (k - .18) / .14 : k < .46 ? .3 - 1.3 * (k - .32) / .14 : k < .62 ? -1 + 1.75 * (k - .46) / .16 : k < .74 ? .75 - .75 * (k - .62) / .12 : -.14 * Math.sin((k - .74) / .26 * Math.PI); }
  /** a,b: 0..1 iki tarafın canlılığı (seçince artar), u: 0..1 aciliyet */
  step(dt, a, b, u, gold) { if (!this.w) return; const g = this.g, w = this.w, h = this.h, my = h / 2, sp = still() ? 0 : .5 + u * .9; this.ph += dt * sp; g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, w, h); const half = w / 2 - this.gap; if (half < 20) return; g.lineJoin = 'round'; g.lineCap = 'round';
    for (let s = 0; s < 2; s++) { const amp = h * .4 * (.35 + .65 * (s ? b : a)), col = gold ? C.G : u > .7 ? '#ff7f8f' : s ? C.B : C.A; g.strokeStyle = this._grad(s, col, half); g.beginPath(); for (let i = 0; i <= half; i += 2) { const x = s ? w - i : i, y = my + Pulse.wave(i / 120 - this.ph) * amp; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.globalAlpha = .2; g.lineWidth = 9; g.stroke(); g.globalAlpha = 1; g.lineWidth = 2.4; g.stroke(); } }
}
