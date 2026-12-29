// Ortak sahne: gök, pirinç halka, ufuk, gök haritası, yıldız çizimi, parçacıklar, final (figür resmi + öykü kartı), anı resmi.
// Oyun görünümü (view.js) ve serbest gök (free.js) bunun üstüne kurulur.
import { h, clamp, damp, smooth, ease, ek } from '../../core/util.js';
import { icon, btn } from '../../core/ui.js';
import { HUE, GOLD, A as ASSET, canvas, loadArt, loadSprites, sprites, chart, glowLine, rgba, drawFig } from './gfx.js';
import { NAMES } from './figures.js';
const AY = { ilkbahar: 60, yaz: -30, sonbahar: -60, guney: 75 }; // halkanın tepesine gelen ay
export const TAU = Math.PI * 2, D2R = Math.PI / 180, now = () => performance.now() / 1000;
if (!document.querySelector('link[data-sf]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./style.css', import.meta.url).href, dataset: { sf: 1 } }));

export class Scene {
  constructor(ctx, m, { theme, art, title, sub, bottom = 104 }) {
    this.ctx = ctx; this.m = m; this.role = ctx.role; this.pname = ctx.partner.name; this.ek = t => ek(this.pname, t); this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches; this.theme = theme; this.artId = art; this.bottom = bottom; this.t = 0; this.w = 0; this.parts = []; this.waves = []; this.floats = []; this.shake = 0; this.ft = -1; this.lt = -1; this.msgT = 0; this.vis = new Float32Array(m.stars.length); this.P = m.stars.map(() => ({ x: 0, y: 0, sx: 0, sy: 0 })); this.el = {}; this.camZ = 1; this.camX = 0; this.camY = 0;
    this.sky = h('img.sf-sky', { alt: '', draggable: false }); this.ring = h('img.sf-ring', { alt: '', draggable: false }); this.land = h('img.sf-land', { alt: '', draggable: false }); this.dawnEl = h('div.sf-dawn'); this.cv = h('canvas.sf-cv'); this.x = this.cv.getContext('2d'); this.cam = h('div.sf-cam', h('div.sf-rw', this.ring), this.dawnEl, this.land, this.cv);
    this.host = h('div.sf', { dataset: { sky: theme } }, this.sky, h('div.sf-shade'), this.cam); this.el.h2 = h('h2', title); this.el.sub = h('p', sub); ctx.root.append(this.host);
  }
  /** Alt sınıf HUD'u kurduktan sonra çağırır */
  mount(hud) { this.hud = hud; this.host.append(hud); this.ro = new ResizeObserver(() => this.layout()); this.ro.observe(this.ctx.root); this.layout(); }
  async preload() { [this.sky.src, this.land.src, this.ring.src] = [ASSET + `gok-${this.theme}.webp`, ASSET + `ufuk-${this.theme}.webp`, ASSET + 'halka.webp']; const L = [this.sky, this.land, this.ring].map(i => i.decode().catch(() => {})); if (this.artId) L.push(loadArt(this.artId).then(i => this.art = i)); L.push(loadSprites()); sprites(); await Promise.all(L); this.layout(); this.w = 1; }
  // ---------- yerleşim ----------
  layout() {
    const r = this.ctx.root, W = r.clientWidth || 390, H = r.clientHeight || 844, cs = getComputedStyle(this.host), st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0, small = H < 700; this.W = W; this.H = H; const top = st + (small ? 104 : 126), bot = sb + this.bottom + (small ? -10 : 10), av = H - top - bot; this.S = Math.min((W - 58) / 2, av / 2.62); this.cx = W / 2; this.cy = top + av / 2;
    const free = () => this.m.stars.every(s => { const x = this.cx + s.x * this.S, y = this.cy + s.y * this.S - st; return y > 180 || x < W - 74 || (Math.hypot(x - W + 31, y - 138) > 42 && !(x > W - 62 && y < 138)); }); for (let i = 0; i < 16 && !free(); i++) { this.S *= .985; this.cy = H - bot - 1.31 * this.S; }
    this.R = Math.min(this.S * 1.62, av / 2 + (small ? 20 : 26)); this.dpr = Math.min(2, devicePixelRatio || 1); const w = Math.round(W * this.dpr), hh = Math.round(H * this.dpr); if (this.cv.width !== w || this.cv.height !== hh) { this.cv.width = w; this.cv.height = hh; }
    const D = this.R * 2 / .8; Object.assign(this.ring.style, { width: D + 'px', height: D + 'px', left: this.cx - D / 2 + 'px', top: this.cy - D / 2 + 'px' }); if (this.chartR !== this.R) { this.chartR = this.R; this.chart = chart(this.R, this.dpr); } this.kS = clamp(this.S / 163, .78, 1.12); this.L0 = [this.S, this.cy, this.R]; if (this.lift) this._lift(this.lift);
  }
  /** Final kartı açılınca sahne yukarı çekilir ki figür kartın altında kalmasın */
  _lift(v) { const [S, cy, R] = this.L0, k = 1 - (this.H < 700 ? .3 : .2) * v; this.lift = v; this.S = S * k; this.R = R * k; this.cy = cy - (cy - this.H * (this.H < 700 ? .27 : .315)) * v; }
  X(u) { return this.cx + u * this.S; } Y(u) { return this.cy + u * this.S; }
  /** Ekran noktası → gök birimi (kamera yakınlaşması hesaba katılır) */
  unit(e) { const r = this.cv.getBoundingClientRect(), k = r.width / this.W || 1; return { x: ((e.clientX - r.left) / k - this.cx) / this.S, y: ((e.clientY - r.top) / k - this.cy) / this.S }; }
  // ---------- metin ----------
  say(t, ms = 2600) { const e = this.el.msg; e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); this.msgT = now() + ms / 1000; this.msgKey = '!' + t; }
  hint(t) { if (now() < this.msgT || t === this.msgKey) return; const e = this.el.msg; this.msgKey = t; e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  float(x, y, text, color = GOLD, size = 24, dur = 1.25) { this.floats.push({ x, y, text, color, size, dur, t: now() }); if (this.floats.length > 8) this.floats.shift(); }
  wave(x, y, c, s = 1) { this.waves.push({ x, y, c, s, t: now() }); if (this.waves.length > 24) this.waves.shift(); }
  puff(x, y, sp, v = .3, life = 1.1, dir, spread = TAU) { if (this.parts.length > 280) this.parts.shift(); const a = dir === undefined ? Math.random() * TAU : dir + (Math.random() - .5) * spread, q = v * (.3 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, sp, l: life * (.6 + Math.random() * .7), t: 0, s: 4 + Math.random() * 8 }); }
  // ---------- final kartı ----------
  finCard(fig, onOk) { const c = this.el; c.ok = btn('Devam', () => { onOk(); c.ok.disabled = true; c.ok.querySelector('span').textContent = this.ctx.solo ? 'Kaydediliyor…' : `${this.pname} bekleniyor…`; }, { cls: 'gold block' }); c.goals = h('div.sf-goals'); return c.fin = h('div.sf-fin', { hidden: true }, h('div.sf-orn'), h('h2', fig.name), h('p.sf-lat', fig.orig ? 'Sizin takımyıldızınız' : fig.latin), c.goals, h('p.sf-myth', fig.text), c.ok); }
  finale(fx, fy, skip) { if (this.ft >= 0) return; this.ft = skip ? 5 : 0; this.fx = fx; this.fy = fy; this.el.msg.textContent = ''; this.host.classList.add('done'); if (skip) return this._card(); this.ctx.audio.sfx('win'); this.ctx.haptic.big(); this.wave(fx, fy, GOLD, 5); for (let i = 0; i < 70; i++) this.puff(fx, fy, 'dotG', 1.1, 1.8); const D = l => { const a = this.P[l.a], b = this.P[l.b]; return Math.hypot((a.x + b.x) / 2 - fx, (a.y + b.y) / 2 - fy); }; this.order = this.m.lines.map(D).sort((a, b) => a - b); this.noted = 0; }
  _card() { const c = this.el; if (!c.fin?.hidden) return; c.fin.hidden = false; this.ctx.audio.sfx('page'); this.onCard?.(); }

  // ---------- kare ----------
  /** ringA: halkanın dönüşü (°) */
  begin(dt, ringA = 0) {
    const T = this.T = now(), run = this.ctx.running; this.t += dt; if (run) { if (this.ft >= 0) { this.ft += dt; if (this.ft > 3.1) this._card(); } if (this.lt >= 0) this.lt += dt; } this.shake = damp(this.shake, 0, 7, dt); this.ringA = this.ringA === undefined ? ringA : this.ringA + (ringA - this.ringA) * (1 - Math.exp(-14 * dt)); if (this.ft > 2.5 && (this.lift || 0) < .999) this._lift(damp(this.lift || 0, 1, 3.2, dt));
    this.ring.style.transform = `${this.lift ? `translateY(${(this.cy - this.L0[1]).toFixed(1)}px) scale(${(this.S / this.L0[0]).toFixed(3)}) ` : ''}rotate(${(this.ringA + (AY[this.theme] || 0)).toFixed(2)}deg)`; this.sky.style.transform = `translate3d(${(-Math.sin(this.t * .035) * 6).toFixed(1)}px,${(Math.cos(this.t * .028) * 5).toFixed(1)}px,0) rotate(${(Math.sin(this.ringA * D2R * .8) * 11 + (this.calm ? 0 : Math.sin(this.t * .02) * 2)).toFixed(2)}deg)`;
    const x = this.x; x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.clearRect(0, 0, this.W, this.H); if (this.shake > .02) x.translate(Math.sin(T * 60) * this.shake * 6, Math.cos(T * 47) * this.shake * 4); x.globalAlpha = .85; x.save(); x.translate(this.cx, this.cy); x.rotate(this.ringA * D2R); x.drawImage(this.chart, -this.R, -this.R, this.R * 2, this.R * 2); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; return x;
  }
  /** Kamera: kuyruklu yıldız hedefe yaklaşınca hafif yakınlaşma */
  camera(dt, z, u, v) { const k = this.calm ? 1 : z; this.camZ = damp(this.camZ, k, 6, dt); if (k > 1.001) { this.camX = damp(this.camX, this.X(u), 8, dt); this.camY = damp(this.camY, this.Y(v), 8, dt); } const q = this.camZ; this.cam.style.transform = q > 1.002 ? `translate(${((1 - q) * this.camX).toFixed(1)}px,${((1 - q) * this.camY).toFixed(1)}px) scale(${q.toFixed(4)})` : ''; }
  drawArt(x, T) {
    const show = this.ft >= 0 ? clamp((this.ft - .9) / 1.7) : 0; if (!this.art || !show) return; const S = this.S, w = 2.5 * S, hh = 3 * S, ax = this.cx - w / 2, ay = this.cy - hh / 2;
    if (show < 1) { const b = this.buf ||= canvas(600, 720), g = b.getContext('2d'), u = (this.fx / 2.5 + .5) * 600, v = (this.fy / 3 + .5) * 720, r = 30 + smooth(show) * 900; g.globalCompositeOperation = 'copy'; g.drawImage(this.art, 0, 0); g.globalCompositeOperation = 'destination-in'; const q = g.createRadialGradient(u, v, Math.max(0, r - 170), u, v, r); q.addColorStop(0, '#000'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, 600, 720); x.globalAlpha = .95; x.drawImage(b, ax, ay, w, hh); } else { x.globalAlpha = .86 + .1 * Math.sin(T * 1.2); x.drawImage(this.art, ax, ay, w, hh); } x.globalAlpha = 1;
  }
  dust(x, T) { if (this.calm) return; const sp = sprites(), D = this._d ||= Array.from({ length: 34 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + .5) / 34) * 1.42; return [Math.cos(a) * r, Math.sin(a) * r, 2.6 + (i * 7 % 5) * .8, .6 + (i * 13 % 9) * .23, i * 1.9]; }); for (const [u, v, z, w, p] of D) { const k = Math.sin(T * w + p); if (k < .05) continue; x.globalAlpha = k * k * .7; x.drawImage(sp.dotW, this.X(u) - z * 1.6, this.Y(v) - z * 1.6, z * 3.2, z * 3.2); } x.globalAlpha = 1; }
  names(x) { const N = this._n ??= (this.artId && NAMES[this.artId]) || 0, a = clamp((this.ft - 2.6) / .8); if (!N || a <= 0) return; x.globalCompositeOperation = 'source-over'; x.font = '700 14px Barlow,sans-serif'; x.textBaseline = 'middle'; x.lineJoin = 'round'; for (const i in N) { const p = this.P[i], w = x.measureText(N[i]).width, right = p.sx + 16 + w < this.W - 8; x.textAlign = right ? 'left' : 'right'; const px = p.sx + (right ? 15 : -15), py = p.sy - 13; x.globalAlpha = a; x.lineWidth = 4; x.strokeStyle = 'rgba(6,10,40,.8)'; x.strokeText(N[i], px, py); x.fillStyle = '#ffeec4'; x.fillText(N[i], px, py); } x.globalAlpha = 1; x.textBaseline = 'alphabetic'; x.globalCompositeOperation = 'lighter'; }
  /** Finalde altın dalgası bağlara değdikçe nota */
  goldAt(l) { if (this.ft < 0) return 0; const a = this.P[l.a], b = this.P[l.b], d = Math.hypot((a.x + b.x) / 2 - this.fx, (a.y + b.y) / 2 - this.fy), u = this.ft * 2.6 - d; return u > 0 ? 1 + clamp(1 - u / 1.2) : 0; }
  chimes() { if (this.order) while (this.noted < this.order.length && this.ft * 2.6 > this.order[this.noted]) this.ctx.audio.chime?.(this.noted++ + 2); }
  effects(x, T, dt) {
    const sp = sprites(); for (let i = this.waves.length - 1; i >= 0; i--) { const w = this.waves[i], u = (T - w.t) / (.7 + w.s * .14); if (u > 1) { this.waves.splice(i, 1); continue; } x.strokeStyle = rgba(w.c, (1 - u) * .8); x.lineWidth = 3 * (1 - u) + .5; x.beginPath(); x.arc(this.X(w.x), this.Y(w.y), 8 + ease.outCubic(u) * 44 * w.s, 0, TAU); x.stroke(); }
    for (let i = this.parts.length - 1; i >= 0; i--) { const p = this.parts[i]; p.t += dt; if (p.t > p.l) { this.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy = p.vy * .985 + .02 * dt; const u = 1 - p.t / p.l, z = p.s * (.5 + u); x.globalAlpha = u; x.drawImage(sp[p.sp] || sp.dotW, this.X(p.x) - z, this.Y(p.y) - z, z * 2, z * 2); } x.globalAlpha = 1; if (this.ft > 0 && this.ft < 6 && Math.random() < .5) this.puff(Math.random() * 2 - 1, Math.random() * 2.2 - 1.1, 'dotG', .12, 1.8);
    if (this.floats.length) { x.globalCompositeOperation = 'source-over'; x.textAlign = 'center'; x.lineJoin = 'round'; for (let i = this.floats.length - 1; i >= 0; i--) { const f = this.floats[i], u = (T - f.t) / f.dur; if (u > 1) { this.floats.splice(i, 1); continue; } const s = f.size * (u < .16 ? ease.outBack(u / .16) : 1), py = this.Y(f.y) - 24 - 26 * ease.outCubic(u); x.globalAlpha = clamp((1 - u) * 3); x.font = `800 ${s.toFixed(1)}px "Baloo 2",sans-serif`; const w = x.measureText(f.text).width / 2 + 8, px = clamp(this.X(f.x), w, this.W - w); x.lineWidth = 5; x.strokeStyle = 'rgba(7,10,40,.85)'; x.strokeText(f.text, px, py); x.fillStyle = f.color; x.fillText(f.text, px, py); } x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; }
  }
  hand(x, px, py, al) { x.globalCompositeOperation = 'source-over'; x.save(); x.globalAlpha = al; x.translate(px, py); x.fillStyle = '#fff'; x.strokeStyle = 'rgba(10,18,60,.85)'; x.lineWidth = 2; x.rotate(-.35); x.beginPath(); x.moveTo(-5, 4); x.quadraticCurveTo(-5, -3, 0, -3); x.quadraticCurveTo(5, -3, 5, 4); x.lineTo(5, 18); x.quadraticCurveTo(18, 18, 20, 26); x.lineTo(17, 42); x.quadraticCurveTo(4, 48, -6, 42); x.lineTo(-15, 27); x.quadraticCurveTo(-13, 21, -5, 26); x.closePath(); x.fill(); x.stroke(); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'lighter'; }
  /** Yıldız: kıvılcım + sahip halkası */
  star(x, s, p, T, v, { own, lit, plain, k = 1 } = {}) {
    const sp = sprites(), tw = this.calm ? 1 : .86 + .14 * Math.sin(T * (2.2 + (s.i % 5) * .7) + s.i * 2.3) * Math.sin(T * 1.3 + s.i), z = Math.max(44, (122 - s.m * 12) * this.kS * (lit ? 1.05 : .7)) * tw * k; x.globalAlpha = v; x.drawImage(sp.star[s.ci], p.sx - z / 2, p.sy - z / 2, z, z); if (lit && own) { x.globalAlpha = v * .7; x.drawImage(sp.star[s.ci], p.sx - z * .36, p.sy - z * .36, z * .72, z * .72); }
    if (!plain) { const r = 11.5 * this.kS; x.globalAlpha = v * (lit ? .95 : .7); x.strokeStyle = HUE[s.o]; x.lineWidth = lit ? 1.9 : 1.3; if (!lit) x.setLineDash([2.5, 4]); const q = T * .4 + s.i; x.beginPath(); if (lit) { x.arc(p.sx, p.sy, r, q, q + 2.2); x.moveTo(p.sx + Math.cos(q + Math.PI) * r, p.sy + Math.sin(q + Math.PI) * r); x.arc(p.sx, p.sy, r, q + Math.PI, q + Math.PI + 2.2); } else x.arc(p.sx, p.sy, r * .92, 0, TAU); x.stroke(); x.setLineDash([]); } x.globalAlpha = 1;
  }
  /** Anı / atlas kartı resmi (JPEG) */
  async snapshot(title, sub, f, img) {
    const W = 720, H = 960, c = canvas(W, H), x = c.getContext('2d'), k = Math.max(W / 1080, H / 1680) * 1.02; x.drawImage(this.sky, (W - 1080 * k) / 2, 0, 1080 * k, 1680 * k); const lh = W * 520 / 1080; x.fillStyle = 'rgba(6,9,34,.28)'; x.fillRect(0, 0, W, H); x.drawImage(this.land, 0, H - lh * .82, W, lh); drawFig(x, f, W / 2, H * .43, 292, { img, k: 1.9 });
    const g = x.createLinearGradient(0, H - 210, 0, H); g.addColorStop(0, 'rgba(8,10,36,0)'); g.addColorStop(.6, 'rgba(8,10,36,.85)'); x.fillStyle = g; x.fillRect(0, H - 210, W, 210); x.textAlign = 'center'; x.fillStyle = GOLD; let s = 58; do { x.font = `700 ${s}px "Baloo 2",sans-serif`; } while (x.measureText(title).width > W - 60 && (s -= 4) > 26); x.fillText(title, W / 2, H - 74); x.fillStyle = '#dfe6ff'; x.font = '600 25px Barlow,sans-serif'; x.fillText(sub, W / 2, H - 34); return c.toDataURL('image/jpeg', .84);
  }
  destroy() { this.ro?.disconnect(); this.cv.width = this.cv.height = 1; this.buf = this.chart = null; this.host.remove(); }
}
export { icon, glowLine };
