// Görünüm parçaları: yaylı kart fiziği, kart yüzü, parçacıklar, ses kısayolları, sesli not çalar/kaydedici.
import { h, clamp, damp } from '../../core/util.js';
import { icon, toast } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { voice } from '../../core/voice.js';
import { local } from '../../core/store.js';
import { haptic } from '../../core/native.js';
import { getVoice } from './diary.js';
export const A = n => 'assets/games/secrets/' + n;
export const css = () => { if (!document.getElementById('sd-css')) document.head.append(h('link', { id: 'sd-css', rel: 'stylesheet', href: 'js/games/secrets/style.css' })); };
export const seal = (k, size) => h('img.sd-seal', { src: A(`seal-${k}.webp`), alt: '', draggable: false, style: size ? { width: size + 'px', height: size + 'px' } : null });
/** Oyuna özel ses (yüklenmemişse sessiz geçer) */
export const play = (n, { vol = 1, pitch = 1 } = {}) => { if (!audio.ctx || audio.ctx.state !== 'running') return; audio.loadBuffer(A(n + '.ogg')).then(b => { const s = audio.ctx.createBufferSource(), g = audio.ctx.createGain(); s.buffer = b; s.playbackRate.value = pitch * (1 + (Math.random() - .5) * .08); g.gain.value = vol; s.connect(g).connect(audio.sfxBus); s.start(); }).catch(() => {}); };
export const mmss = s => { s = Math.max(0, Math.round(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };

/** Metni kutusuna sığana kadar küçült */
export function fit(el, max, min, box = el.parentElement) { let s = max; el.style.fontSize = s + 'px'; for (let k = 0; k < 24 && s > min && (box.scrollHeight > box.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1); k++) el.style.fontSize = (s = Math.max(min, s - 1)) + 'px'; return s; }

// ---------- yaylı kart ----------
const KEYS = ['x', 'y', 's', 'rz', 'ry', 'rx'];
export class Card {
  /** back: arka yüz görseli */
  constructor(table, back, pose) { this.front = h('div.sd-front'); this.inner = h('div.sd-in', h('div.sd-back', { style: { backgroundImage: `url(${A(back)})` } }), this.front); this.el = h('div.sd-card', this.inner); table.append(this.el); this.p = { x: 0, y: 0, s: 1, rz: 0, ry: 180, rx: 0, ...pose }; this.v = { x: 0, y: 0, s: 0, rz: 0, ry: 0, rx: 0 }; this.t = { ...this.p }; this.k = 120; this.c = 17; this.draw(); }
  to(t, k = 120, c = 17) { Object.assign(this.t, t); this.k = k; this.c = c; return this; }
  step(dt) { if (this.dead) return; let e = 0; for (let n = dt > .02 ? 2 : 1, d = dt / n; n--;) for (const q of KEYS) { const f = q === 'ry' ? .8 : 1; this.v[q] += ((this.t[q] - this.p[q]) * this.k * f - this.v[q] * this.c) * d; this.p[q] += this.v[q] * d; } for (const q of KEYS) e += Math.abs(this.v[q]) + Math.abs(this.t[q] - this.p[q]) * (q === 's' ? 90 : 1); if (e < .05 && this.still) return; this.still = e < .05; this.draw(); if (this.onRest && e < 6) { const f = this.onRest; this.onRest = null; f(); } }
  draw() { const p = this.p, lift = clamp((p.s - .45) * 1.4); this.el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) rotate(${p.rz.toFixed(2)}deg) scale(${p.s.toFixed(4)})`; const flat = Math.abs(p.rx) < .06 && Math.abs(p.ry) < .06; if (flat !== this.flat) { this.flat = flat; this.el.classList.toggle('flat', flat); } this.inner.style.transform = flat ? 'none' : `perspective(900px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg)`; /* durunca düz katman: yazı keskin, dokunma isabetli */ this.el.style.setProperty('--lf', lift.toFixed(2)); }
  kill() { this.dead = true; this.el.remove(); }
}

// ---------- parçacıklar ----------
export class Fx {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.ps = []; this.size(); }
  size() { const r = Math.min(2, devicePixelRatio || 1), w = this.cv.clientWidth, H = this.cv.clientHeight; if (w && (this.w !== w || this.h !== H)) { this.w = w; this.h = H; this.cv.width = w * r; this.cv.height = H * r; this.g.setTransform(r, 0, 0, r, 0, 0); } }
  add(kind, x, y, n, o = {}) { const q = matchMedia('(prefers-reduced-motion: reduce)').matches ? .3 : 1; for (let i = 0; i < n * q && this.ps.length < 170; i++) { const a = Math.random() * 6.283, v = (o.v || 160) * (.35 + Math.random() * .75); this.ps.push({ kind, x: x + (o.sx || 0) * (Math.random() - .5), y: y + (o.sy || 0) * (Math.random() - .5), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 60), l: 0, m: (o.life || 1.1) * (.6 + Math.random() * .7), r: (o.r || 3) * (.5 + Math.random()), a: Math.random() * 6, w: (Math.random() - .5) * 7, c: (o.c || ['#ffd27a', '#fff0c4', '#f2a53c'])[Math.random() * (o.c?.length || 3) | 0], g: o.g ?? 260 }); } }
  /** (x,y) → (tx,ty) kavisli uçuş */
  fly(x, y, tx, ty, n, c) { for (let i = 0; i < n && this.ps.length < 170; i++) { const a = Math.random() * 6.283, r = 40 + Math.random() * 60; this.ps.push({ kind: 'heart', x, y, x0: x, y0: y, tx, ty, bx: x + Math.cos(a) * r * 1.6, by: y + Math.sin(a) * r - 60, vx: 0, vy: 0, g: 0, l: -i * .035, m: .82, r: 5 + Math.random() * 4, a: Math.random() * 6, w: 3, c: c[i % c.length] }); } }
  step(dt) {
    if (!this.ps.length) { if (this.dirty) { this.g.clearRect(0, 0, this.w, this.h); this.dirty = false; } return; } const g = this.g; g.clearRect(0, 0, this.w, this.h); this.dirty = true;
    for (let i = this.ps.length; i--;) { const p = this.ps[i]; p.l += dt; if (p.l < 0) continue; if (p.l > p.m) { this.ps[i] = this.ps[this.ps.length - 1]; this.ps.pop(); continue; } p.vy += p.g * dt; p.vx *= 1 - 1.3 * dt; p.vy *= 1 - 1.1 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; const k = p.l / p.m; let o = k < .12 ? k / .12 : 1 - (k - .12) / .88; if (p.tx != null) { const e = k * k * (2.2 - 1.2 * k), u = 1 - e; p.x = u * u * p.x0 + 2 * u * e * p.bx + e * e * p.tx; p.y = u * u * p.y0 + 2 * u * e * p.by + e * e * p.ty; o = k < .1 ? k * 10 : k > .9 ? (1 - k) * 10 : 1; } g.globalAlpha = o; g.fillStyle = p.c;
      if (p.kind === 'gold') { g.beginPath(); g.arc(p.x, p.y, p.r * (.6 + .4 * Math.sin(p.a * 2)), 0, 6.283); g.fill(); g.globalAlpha = o * .25; g.beginPath(); g.arc(p.x, p.y, p.r * 2.6, 0, 6.283); g.fill(); }
      else if (p.kind === 'wax') { g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * .8, p.a, 0, 6.283); g.fill(); }
      else if (p.kind === 'paper') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, Math.cos(p.a * 1.7)); g.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); g.restore(); }
      else { const s = p.r * .16; g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.a) * .5); g.scale(s, s); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-16, -3, -9, -14, 0, -6); g.bezierCurveTo(9, -14, 16, -3, 0, 8); g.fill(); g.restore(); } }
    g.globalAlpha = 1;
  }
}

// ---------- sesli not ----------
let cur; export const stopVoice = () => cur?.();
/** Mum mühürlü çalar düğmesi. a = {v, d, w} */
export function voiceBtn(a, role) {
  const bars = (a.w?.length ? a.w : Array.from({ length: 26 }, (_, i) => 30 + 50 * Math.abs(Math.sin(i * 1.7)))).map(p => h('i', { style: { height: 16 + p * .84 + '%' } })), t = h('span.sd-vt', mmss(a.d || 0)), ic = h('span.sd-vi', icon('play', 22)); let au, raf, on;
  const stop = () => { if (!on) return; on = false; au?.pause(); cancelAnimationFrame(raf); ic.replaceChildren(icon('play', 22)); bars.forEach(b => b.classList.remove('p')); t.textContent = mmss(a.d || 0); audio.duck?.(false); if (cur === stop) cur = null; };
  const step = () => { if (!on) return; const D = isFinite(au.duration) && au.duration > 0 ? au.duration : a.d || 1, k = au.currentTime / D; bars.forEach((b, i) => b.classList.toggle('p', i / bars.length <= k)); t.textContent = mmss(au.currentTime); raf = requestAnimationFrame(step); };
  return h('button.sd-voice', { class: 'r' + role, 'aria-label': 'Sesli cevabı dinle', onclick: async e => { e.stopPropagation(); haptic.tap(); if (on) return stop(); cur?.(); const url = a.url || await getVoice(a.v); if (!url) return toast('Ses geliyor, birazdan yeniden dokun', { ic: 'cloud' }); if (!au) { au = new Audio(url); au.onended = stop; } au.currentTime = 0; au.volume = clamp(local.get('volSfx', .9) + .1); on = true; cur = stop; ic.replaceChildren(icon('pause', 22)); audio.duck?.(true); try { await au.play(); step(); } catch { stop(); toast('Ses çalınamadı', { ic: 'volume-x' }); } } }, ic, h('span.sd-vw', bars), t);
}
const MIME = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
export const micError = e => e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'Mikrofon izni kapalı. Telefonun uygulama ayarlarından açabilirsin.' : e?.name === 'NotFoundError' ? 'Bu cihazda mikrofon bulunamadı.' : 'Mikrofon şu an kullanılamıyor. Yazarak da cevaplayabilirsin.';
/** onTick(sn, seviye) → {stop(): {url,d,w}, cancel()} ; en çok 30 sn */
export async function record(onTick, onMax) {
  if (!globalThis.MediaRecorder) throw new Error('MediaRecorder yok'); const st = await voice.openMic({ hold: true }), type = MIME.find(t => MediaRecorder.isTypeSupported?.(t)); let mr; try { mr = new MediaRecorder(st, { mimeType: type, audioBitsPerSecond: 28000 }); } catch (e) { voice.releaseMic({ hold: true }); throw e; }
  const ch = [], lv = [], t0 = performance.now(), buf = new Float32Array(1024); let end; mr.ondataavailable = e => e.data.size && ch.push(e.data); mr.start(400);
  const iv = setInterval(() => { const s = (performance.now() - t0) / 1000; let l = 0; if (voice.analyser) { voice.analyser.getFloatTimeDomainData(buf); for (const x of buf) l += x * x; l = clamp(Math.sqrt(l / buf.length) * 6); } lv.push(l); onTick(s, l); if (s >= 30) { clearInterval(iv); onMax(); } }, 60);
  const stop = () => end ||= new Promise(res => { clearInterval(iv); const d = Math.min(30, (performance.now() - t0) / 1000); mr.onstop = () => { voice.releaseMic({ hold: true }); const r = new FileReader(); r.onload = () => res({ url: r.result, d: +d.toFixed(1), w: squeeze(lv, 26) }); r.onerror = () => res(null); r.readAsDataURL(new Blob(ch, { type: (mr.mimeType || type || 'audio/webm').split(';')[0] })); }; try { mr.stop(); } catch { voice.releaseMic({ hold: true }); res(null); } });
  return { stop, cancel: stop };
}
const squeeze = (a, n) => { const m = Math.max(.12, ...a), o = []; for (let i = 0; i < n; i++) { const s = a.slice(i * a.length / n | 0, Math.max(1 + (i * a.length / n | 0), (i + 1) * a.length / n | 0)); o.push(Math.round(Math.max(0, ...s) / m * 99)); } return o; };
export { damp };
