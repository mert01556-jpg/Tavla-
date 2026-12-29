// Yakın plan: tuval + dokunma + çözülme akışı.
import { h, clamp } from '../../core/util.js';
import { W } from './widgets.js';
import { T } from './types.js';
export const AUTO = new Set(['sym', 'books', 'slide', 'chess', 'beam', 'music', 'tiles', 'fuse', 'safe', 'valve']);
const SEMI = [0, 2, 4, 5, 7, 9, 11, 12];
export const playNote = (audio, n, when = 0) => { const f = 523.25 * Math.pow(2, SEMI[n] / 12), w = when ? (audio.ctx?.currentTime || 0) + when : 0; audio.tone({ freq: f, type: 'sine', dur: .5, release: .5, vol: .3, when: w }); audio.tone({ freq: f * 3.01, type: 'sine', dur: .12, release: .3, vol: .06, when: w }); };

/** Aygıtın küçük fotoğrafı (320×400) */
export function photoOf(P, s, room, back) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 408; const g = c.getContext('2d'), w = W[P.type], vw = w.vw || 360, vh = w.vh || 460, k = Math.min(320 / vw, 408 / vh); if (back) { g.filter = 'blur(6px) brightness(.5)'; g.drawImage(back, -10, -10, 340, 428); g.filter = 'none'; } else { const q = g.createRadialGradient(160, 180, 20, 160, 200, 280); q.addColorStop(0, '#4a3320'); q.addColorStop(1, '#120b07'); g.fillStyle = q; g.fillRect(0, 0, 320, 408); }
  g.translate(160, 204); g.scale(k * .98, k * .98); g.translate(-180, -vh / 2); w.draw({ g, d: P.d, s, u: {}, t: .1, dt: 1, c: { room }, photo: true, live: false, open: 0 }); return c;
}
export function makeClose(X, el) {
  const { ctx, S, K } = X, { audio, haptic } = ctx, cv = h('canvas.cu'), g = cv.getContext('2d'); el.append(cv); let P = null, w, s, u = {}, k = 1, ox = 0, oy = 0, dpr = 1, t0 = 0, op = 0, shk = 0, a = 0, saveT = 0, dirty = false, okT = 0, noise = null, lock = 0, pings = [], pid = null, W0 = 0, H0 = 0;
  const fx = { note: n => playNote(audio, n), tone: d => audio.tone({ freq: 620, type: 'sine', dur: d * .92, vol: .10, release: .04 }), morse: j => audio.tone({ freq: 380 + j * 60, type: 'triangle', dur: .3, vol: .16 }), chime: i => audio.chime(i), heavy: () => audio.sfx('thud', { pitch: .8 }) };
  const e = {
    g, live: true, photo: false, c: { room: K.room }, get s() { return s; }, get d() { return P.d; }, get u() { return u; }, t: 0, dt: .016, open: 0, twin: null,
    set(n) { if (!P || lock) return; s = n; dirty = true; api.onset?.(); if (AUTO.has(P.type) && P.type !== 'valve' && T[P.type].ok(s, P.d)) solve(); }, check(msg) { if (lock) return; if (T[P.type].ok(s, P.d)) solve(); else e.wrong(msg); },
    wrong(msg, ns) { if (lock) return; api.shake(); audio.sfx('bad'); haptic.bad(); X.penalty(msg); if (ns) { lock = 1; const q = P; setTimeout(() => { lock = 0; if (P === q) { s = ns; dirty = true; } }, 620); } }, tip: m => X.tip(m), shake: () => api.shake(), haptic: n => haptic[n]?.(),
    sfx(n, v) { if (fx[n]) fx[n](v ?? 0); else audio.sfx(n, { vol: v ?? 1 }); }, noise(v) { if (!audio.ctx || !audio.sfxBus) return; if (!noise && v > 0) { const c = audio.ctx, b = c.createBuffer(1, c.sampleRate, c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; const n = c.createBufferSource(), f = c.createBiquadFilter(), G = c.createGain(); n.buffer = b; n.loop = true; f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = .5; G.gain.value = 0; n.connect(f).connect(G).connect(audio.sfxBus); n.start(); noise = { n, G }; } if (noise) noise.G.gain.setTargetAtTime(v * .035, audio.ctx.currentTime, .08); },
  };
  const solve = () => { if (lock) return; lock = 1; save(); okT = 0; op = .001; audio.sfx('unlock'); haptic.big(); X.solve(P.i); };
  const save = () => { if (P && dirty) { dirty = false; S.set('w.' + P.i, s); } };
  const pos = ev => { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left - ox) / k, y: (ev.clientY - r.top - oy) / k }; };
  cv.addEventListener('pointerdown', ev => { if (!P || lock || pid !== null || !ctx.running || api.blocked?.()) return; pid = ev.pointerId; try { cv.setPointerCapture(pid); } catch { } const p = pos(ev); w.down?.(e, p); ev.preventDefault(); });
  cv.addEventListener('pointermove', ev => { if (P && ev.pointerId === pid && !lock) w.move?.(e, pos(ev)); }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, ev => { if (ev.pointerId === pid) { pid = null; if (P) { w.up?.(e, pos(ev)); save(); } } });
  const api = {
    cv, e, get P() { return P; }, get s() { return s; }, get on() { return !!P; }, get W() { return w; },
    open(i) { P = K.st[i]; w = W[P.type]; u = {}; s = S.get('w.' + i) || T[P.type].init(P.d); if (AUTO.has(P.type) && T[P.type].ok(s, P.d)) s = T[P.type].init(P.d); lock = 0; op = 0; e.open = 0; shk = 0; a = 0; okT = 0; pid = null; pings = []; el.classList.add('on'); api.size(); },
    close() { save(); w?.leave?.(e); e.noise(0); P = null; el.classList.remove('on'); }, force(n) { if (!P || lock) return; e.set(n); }, submit() { if (P && !lock) { w.sub?.(e); save(); } }, shake() { shk = 1; },
    size() { if (!P) return; const r = el.getBoundingClientRect(); W0 = r.width; H0 = r.height; if (!W0) return; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W0 * dpr; cv.height = H0 * dpr; const vw = w.vw || 360, vh = w.vh || 460, rail = api.railBottom?.(r) ?? 0; k = Math.min(W0 / vw, H0 / vh); let left = 0, wide = W0; if (H0 - vh * k < rail) { wide = W0 - 60; const k2 = Math.max(k * .9, Math.min(k, wide / vw)); if (vh * k2 > H0 - rail) k = k2; else k = Math.min(k, (H0 - rail) / vh); if (H0 - vh * k >= rail - 1) wide = W0; } ox = left + wide / 2 - 180 * k; if (ox + 180 * k + vw / 2 * k > W0) ox = W0 - (180 + vw / 2) * k; if (ox + (180 - vw / 2) * k < 0) ox = (vw / 2 - 180) * k; oy = Math.max(0, H0 - vh * k) * (H0 - vh * k > rail + 60 ? .62 : 1); },
    ping(x, y) { if (!P) return; const vw = w.vw || 360, vh = w.vh || 460, q = Math.min(320 / vw, 408 / vh) * .98; pings.push({ x: (x * 320 - 160) / q + 180, y: (y * 408 - 204) / q + vh / 2, t: 0 }); },
    frame(dt, t) { if (!P) return; e.t = t; e.dt = dt; a = Math.min(1, a + dt * 4); if (op) { op = Math.min(1, op + dt * 1.8); e.open = 1 - Math.pow(1 - op, 3); } shk = Math.max(0, shk - dt * 2.4); if (P.type === 'valve' && !lock) { if (T.valve.ok(s, P.d) && !u.dr) { okT += dt; if (okT > .8) solve(); } else okT = 0; } if (dirty && (saveT -= dt) < 0) { saveT = .5; save(); }
      const q = 1 - Math.pow(1 - a, 3); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W0, H0); g.globalAlpha = q; g.translate(ox + Math.sin(shk * 42) * shk * 9, oy); g.scale(k, k); const vh = w.vh || 460; g.translate(180, vh / 2); g.scale(.9 + q * .1, .9 + q * .1); g.translate(-180, -vh / 2); g.save(); w.draw(e); g.restore(); if (op) { const r = 60 + e.open * 260, m = g.createRadialGradient(180, vh / 2, 0, 180, vh / 2, r); m.addColorStop(0, `rgba(255,225,150,${.55 * (1 - e.open)})`); m.addColorStop(1, 'rgba(255,200,90,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = m; g.fillRect(-60, -60, 480, vh + 120); g.globalCompositeOperation = 'source-over'; }
      for (const p of pings) { p.t += dt; const z = (p.t * 1.2) % 1; g.globalAlpha = clamp(6 - p.t, 0, 1) * (1 - z); g.strokeStyle = X.other === 'A' ? '#6fdcf5' : '#ff8fc4'; g.lineWidth = 4; g.beginPath(); g.arc(p.x, p.y, 10 + z * 34, 0, 7); g.stroke(); g.globalAlpha = clamp(6 - p.t, 0, 1); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(p.x, p.y, 6, 0, 7); g.fill(); } pings = pings.filter(p => p.t < 6); g.globalAlpha = 1; },
    at(x, y) { const r = cv.getBoundingClientRect(); return [r.left + ox + x * k, r.top + oy + y * k]; }, photo: back => photoOf(P, s, K.room, back), destroy() { e.noise(0); if (noise) { try { noise.n.stop(); noise.G.disconnect(); } catch { } } noise = null; P = null; },
  };
  return api;
}
