/* fx.js — 2B oyunlar için havuzlu parçacık katmanı. Ayrıntı: docs/KIT.md

   const fx = createFx(ctx);                 // ctx.root üstüne dokunmayı geçiren tam ekran tuval koyar; kendi döngüsünü kurar, ctx ile temizlenir
   fx.sparks(x, y, {color, count})   fx.hearts(x, y)   fx.stardust(x, y)   fx.confetti()   fx.ring(x, y, {color, r})   fx.text(x, y, '+250', {color, size})
   fx.success(x, y)  camgöbeği + pembe → altın patlama     fx.burst(x, y, {shape:'star', …})  genel
   fx.trail(x, y, {color})  parmak izi (her pointermove'da çağır)     fx.fly(x0, y0, x1, y1, {shape, color, onEnd})  toplanan öğe hedefe uçar
   fx.flash(color, güç)   ekran kenarı parlaması     fx.clear()   fx.destroy()
   Koordinatlar root'a göre css px. Kendi tuvalinde çizmek istersen: createFx(ctx, {canvas:false}) + fx.step(dt) + fx.draw(g). */
import { clamp } from '../core/util.js';
const TAU = Math.PI * 2, GOLD = ['#ffd27a', '#ffe9b8', '#ffc14f'], DUO = ['#6fdcf5', '#ff8fc4', '#ffd27a', '#ffd27a', '#fff3d6'], calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

// ── hazır şekiller: her (şekil, renk) bir kez çizilir, sonra drawImage ──
const SH = {
  spark(g, c) { SH._r(g, c, .5); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? 3 : 27; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.shadowColor = c; g.shadowBlur = 8; g.fill(); },
  dot(g, c) { g.fillStyle = c; g.beginPath(); g.arc(32, 32, 26, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(24, 23, 8, 0, TAU); g.fill(); },
  star(g, c) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - TAU / 4, r = i % 2 ? 13 : 26; g.lineTo(32 + Math.cos(a) * r, 33 + Math.sin(a) * r); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = g.fillStyle = SH._g(g, c); g.stroke(); g.fill(); },
  heart(g, c) { g.beginPath(); g.moveTo(32, 57); g.bezierCurveTo(3, 37, 5, 9, 20, 9); g.bezierCurveTo(27, 9, 31, 14, 32, 19); g.bezierCurveTo(33, 14, 37, 9, 44, 9); g.bezierCurveTo(59, 9, 61, 37, 32, 57); g.fillStyle = SH._g(g, c); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(19, 20, 5, 7, .6, 0, TAU); g.fill(); },
  rect(g, c) { g.fillStyle = c; g.beginPath(); g.roundRect(14, 20, 36, 24, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(14, 20, 36, 10); },
  petal(g, c) { g.fillStyle = SH._g(g, c); g.beginPath(); g.moveTo(32, 58); g.bezierCurveTo(8, 40, 14, 12, 28, 8); g.lineTo(32, 14); g.lineTo(36, 8); g.bezierCurveTo(50, 12, 56, 40, 32, 58); g.fill(); },
  drop(g, c) { g.fillStyle = SH._g(g, c); g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(48, 28, 52, 36, 48, 46); g.bezierCurveTo(42, 60, 22, 60, 16, 46); g.bezierCurveTo(12, 36, 16, 28, 32, 6); g.fill(); },
  note(g, c) { g.fillStyle = g.strokeStyle = c; g.beginPath(); g.ellipse(24, 47, 10, 7.5, -.35, 0, TAU); g.fill(); g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(32.5, 45); g.lineTo(32.5, 12); g.bezierCurveTo(34, 22, 48, 22, 46, 36); g.stroke(); },
  _r(g, c, a) { const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, c); r.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.globalAlpha = 1; },
  _g(g, c) { const l = g.createLinearGradient(0, 6, 0, 60); l.addColorStop(0, light(c, .38)); l.addColorStop(.55, c); l.addColorStop(1, light(c, -.14)); return l; },
};
const rgb = new Map(), parse = c => { if (!rgb.has(c)) { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); rgb.set(c, [...x.getImageData(0, 0, 1, 1).data].slice(0, 3)); } return rgb.get(c); };
const light = (c, k) => { const v = parse(c).map(x => Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))); return `rgb(${v})`; }, alpha = (c, a) => `rgba(${parse(c)},${a})`;
const cache = new Map(); function img(shape, color) { const k = shape + color; let c = cache.get(k); if (c) return c; c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); if (shape === 'glow') { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.16, alpha(color, .9)); r.addColorStop(.42, alpha(color, .32)); r.addColorStop(1, alpha(color, 0)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); } else SH[shape](g, color); if (cache.size > 160) cache.clear(); cache.set(k, c); return c; }

export function createFx(ctx, { canvas = true, max = 420, zIndex = 30 } = {}) {
  const root = ctx.root || ctx, quiet = calm(); let cv, g, W = 0, H = 0, D = 1, live = 0, dead = false, blank = true, flashC = null, flashA = 0, stop, ro, boy = false, bos = 0;
  // alanlar baştan kesirli: her yazışta yeni sayı kutusu doğmaz
  const pool = Array.from({ length: max }, () => ({ on: false, a: false, f: false, i: null, c: '', x: .1, y: .1, vx: .1, vy: .1, t: .1, l: .1, s: .1, g: .1, d: .1, r: .1, w: .1, k: .1, sw: .1, ph: .1, ring: 0 })); let cur = 0; const texts = [], flies = [];
  const take = () => { for (let i = 0; i < max; i++) { cur = (cur + 1) % max; if (!pool[cur].on) { live++; pool[cur].on = true; return pool[cur]; } } cur = (cur + 1) % max; return pool[cur]; };
  const R = (a, b) => Array.isArray(a) ? a[0] + Math.random() * (a[1] - a[0]) : b === undefined ? a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  function size() { const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight, d = Math.min(2, devicePixelRatio || 1); if (w === W && h === H && d === D && cv.width) return; W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  if (canvas) { cv = document.createElement('canvas'); Object.assign(cv.style, { position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex }); root.append(cv); g = cv.getContext('2d'); size(); ro = new ResizeObserver(() => { boy = true; }); ro.observe(root); } // ölçü yalnız kutu değişince okunur: her karede okumak düzen hesabını zorluyordu
  const fx = {
    canvas: cv, get active() { return live + texts.length + flies.length + (flashA > .01 ? 1 : 0); },
    /** Genel patlama. angle/arc: yön (radyan; -π/2 yukarı) ve açıklık. speed px/sn, size px, life sn, gravity px/sn², drag 1/sn */
    burst(x, y, { count = 14, shape = 'glow', color, colors, speed = [60, 260], angle = -Math.PI / 2, arc = TAU, size = [6, 16], life = [.4, .9], gravity = 0, drag = 2.2, spin = 0, grow = .2, add = shape === 'glow' || shape === 'spark', spread = 0, sway = 0, delay = 0, flip = false } = {}) {
      if (quiet) count = Math.ceil(count / 3); const pal = colors || [color || GOLD[0]]; for (let i = 0; i < count; i++) { const p = take(), a = angle + (Math.random() - .5) * arc, s = R(speed); p.x = x + (Math.random() - .5) * spread; p.y = y + (Math.random() - .5) * spread; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s; p.t = -Math.random() * delay; p.l = R(life); p.s = R(size); p.g = gravity; p.d = drag; p.r = spin || flip ? Math.random() * TAU : 0; p.w = (Math.random() - .5) * 2 * spin; p.k = grow; p.i = img(shape, pick(pal)); p.a = add; p.sw = sway; p.ph = Math.random() * TAU; p.f = flip; } return fx; },
    sparks: (x, y, o = {}) => fx.burst(x, y, { count: 16, shape: 'spark', colors: o.color ? [o.color] : GOLD, speed: [80, 320], size: [7, 18], life: [.3, .75], drag: 3, spin: 4, ...o }),
    hearts: (x, y, o = {}) => fx.burst(x, y, { count: 9, shape: 'heart', colors: ['#ff8fc4', '#ff6fa8', '#ffc1dc'], speed: [40, 170], arc: 1.7, size: [13, 26], life: [.9, 1.7], gravity: -70, drag: 1.6, sway: 26, grow: .6, spin: .6, ...o }),
    stardust: (x, y, o = {}) => fx.burst(x, y, { count: 12, colors: [...GOLD, '#ffffff'], speed: [8, 60], size: [4, 11], life: [.6, 1.4], gravity: 34, drag: 1.2, spread: 26, delay: .15, ...o }),
    /** Konfeti: x,y verilmezse ekranın iki alt köşesinden */
    confetti(x, y, o = {}) { const c = { shape: 'rect', colors: ['#6fdcf5', '#ff8fc4', '#ffd27a', '#b99cff', '#7fe0a6', '#fff'], count: 46, speed: [320, 880], size: [9, 17], life: [1.7, 3], gravity: 620, drag: 1.5, spin: 7, sway: 40, grow: 1, flip: true, arc: .8, ...o }; if (x == null) { const w = W || root.clientWidth, h = H || root.clientHeight; fx.burst(-6, h * .72, { ...c, angle: -1.05 }); fx.burst(w + 6, h * .72, { ...c, angle: -Math.PI + 1.05 }); } else fx.burst(x, y, { ...c, arc: 2.2 }); return fx; },
    ring(x, y, { color = GOLD[0], r = 70, width = 7, life = .55, delay = 0 } = {}) { const p = take(); p.x = x; p.y = y; p.t = -delay; p.l = life; p.ring = r; p.s = width; p.c = color; return fx; },
    /** İki renk buluşup altın olur */
    success(x, y, power = 1) { fx.ring(x, y, { r: 85 * power }); fx.ring(x, y, { r: 55 * power, color: '#ffffff', width: 4, life: .4 }); fx.burst(x, y, { count: 12 * power, colors: DUO, speed: [90, 330 * power], size: [10, 24], life: [.45, 1] }); return fx.sparks(x, y, { count: 14 * power, speed: [120, 420 * power] }); },
    /** Uçan puan yazısı */
    text(x, y, s, { color = '#ffd27a', size = 28, rise = 62, life = 1.05, stroke = 'rgba(8,10,34,.78)', font = '"Baloo 2",system-ui,sans-serif', weight = 800 } = {}) { if (texts.length > 14) texts.shift(); texts.push({ x, y, s: String(s), c: color, z: size, rise, l: life, t: 0, st: stroke, f: `${weight} ${size}px ${font}` }); return fx; },
    trail(x, y, { color = '#6fdcf5', size = 15 } = {}) { return fx.burst(x, y, { count: 2, colors: [color, '#fff'], speed: [4, 26], size: [size * .5, size], life: [.25, .5], spread: 5, drag: 1 }); },
    /** Öğe (x0,y0)'dan (x1,y1)'e kavisle uçar; varınca onEnd ve küçük parıltı */
    fly(x0, y0, x1, y1, { shape = 'heart', color = '#ff8fc4', size = 26, dur = .65, bend = 80, delay = 0, onEnd } = {}) { flies.push({ x0, y0, x1, y1, cx: (x0 + x1) / 2 + (Math.random() - .5) * bend * 2, cy: Math.min(y0, y1) - bend * Math.random(), i: img(shape, color), c: color, s: size, l: dur, t: -delay, e: onEnd }); return fx; },
    flash(color = '#ffd27a', a = .5) { flashC = color; flashA = quiet ? a * .4 : a; return fx; },
    clear() { for (const p of pool) p.on = false; live = 0; texts.length = flies.length = 0; flashA = 0; return fx; },
    step(dt) {
      for (const p of pool) { if (!p.on) continue; p.t += dt; if (p.t > p.l) { p.on = false; p.ring = 0; live--; continue; } if (p.ring || p.t < 0) continue; const k = Math.exp(-p.d * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; }
      for (let i = texts.length; i--;) if ((texts[i].t += dt) > texts[i].l) texts.splice(i, 1);
      for (let i = flies.length; i--;) { const f = flies[i]; f.t += dt; if (f.t >= 0 && Math.random() < dt * 40) { const [x, y] = pos(f); fx.burst(x, y, { count: 1, color: f.c, speed: [0, 20], size: [5, 11], life: [.25, .5] }); } if (f.t >= f.l) { flies.splice(i, 1); fx.sparks(f.x1, f.y1, { count: 7, color: f.c, speed: [40, 160] }); f.e?.(); } } flashA *= Math.exp(-4.2 * dt);
    },
    draw(c) {
      let add = false; for (const p of pool) { if (!p.on || p.t < 0) continue; const q = p.t / p.l; if (p.ring) { const e = 1 - (1 - q) ** 3; c.globalCompositeOperation = 'lighter'; add = true; c.globalAlpha = (1 - q) ** 1.5; c.lineWidth = Math.max(.5, p.s * (1 - q)); c.strokeStyle = p.c; c.beginPath(); c.arc(p.x, p.y, Math.max(1, p.ring * e), 0, TAU); c.stroke(); continue; }
        if (p.a !== add) { add = p.a; c.globalCompositeOperation = add ? 'lighter' : 'source-over'; } const s = p.s * (1 + (p.k - 1) * q) * Math.min(1, p.t * 14 + .3), x = p.x + (p.sw ? Math.sin(p.ph + p.t * 4) * p.sw * Math.min(1, p.t) : 0); c.globalAlpha = q < .6 ? 1 : 1 - (q - .6) / .4; if (p.r || p.f) { c.translate(x, p.y); c.rotate(p.r); const fl = p.f ? Math.cos(p.ph + p.t * 9) || .001 : 1; if (p.f) c.scale(1, fl); c.drawImage(p.i, -s, -s, s * 2, s * 2); if (p.f) c.scale(1, 1 / fl); c.rotate(-p.r); c.translate(-x, -p.y); } else c.drawImage(p.i, x - s, p.y - s, s * 2, s * 2); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; for (const f of flies) { if (f.t < 0) continue; const [x, y, q] = pos(f), s = f.s * (1 + Math.sin(q * Math.PI) * .35) / 2; c.drawImage(f.i, x - s, y - s, s * 2, s * 2); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const t of texts) { const q = t.t / t.l, e = 1 - (1 - q) ** 3, b = q < .16 ? .5 + q / .16 * .68 : q < .28 ? 1.18 - (q - .16) / .12 * .18 : 1; c.save(); c.globalAlpha = q > .7 ? 1 - (q - .7) / .3 : 1; c.font = t.f; const w = c.measureText(t.s).width / 2 + 6; c.translate(W ? clamp(t.x, w, Math.max(w, W - w)) : t.x, t.y - t.rise * e); c.scale(b, b); c.lineWidth = t.z * .2; c.strokeStyle = t.st; c.strokeText(t.s, 0, 0); c.fillStyle = t.c; c.fillText(t.s, 0, 0); c.restore(); }
      if (flashA > .01) { const w = W || root.clientWidth, h = H || root.clientHeight, r = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .32, w / 2, h / 2, Math.hypot(w, h) * .56); r.addColorStop(0, alpha(flashC, 0)); r.addColorStop(1, alpha(flashC, flashA)); c.fillStyle = r; c.fillRect(0, 0, w, h); }
    },
    destroy() { if (dead) return; dead = true; stop?.(); ro?.disconnect(); cv?.remove(); fx.clear(); },
  };
  const pos = f => { let q = clamp(f.t / f.l); q = q * q * (3 - 2 * q); const u = 1 - q; return [u * u * f.x0 + 2 * u * q * f.cx + q * q * f.x1, u * u * f.y0 + 2 * u * q * f.cy + q * q * f.y1, q]; };
  if (canvas) { const frame = dt => { if (dead) return; dt = Math.max(0, dt); if (!fx.active) { if (!blank) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); blank = true; bos = 0; } else if (bos < 1.5 && (bos += dt) >= 1.5) cv.style.visibility = 'hidden'; /* boş katman ekran kartını yormasın */ return; } if (bos >= 1.5) cv.style.visibility = ''; bos = 0; if (boy) { boy = false; size(); } fx.step(dt); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(D, 0, 0, D, 0, 0); fx.draw(g); blank = false; }; if (ctx.loop) stop = ctx.loop(frame, { always: true }); else { let id, l = performance.now(); const f = t => { id = requestAnimationFrame(f); frame(Math.min(.05, (t - l) / 1000)); l = t; }; id = requestAnimationFrame(f); stop = () => cancelAnimationFrame(id); } ctx.onCleanup?.(() => fx.destroy()); }
  return fx;
}
