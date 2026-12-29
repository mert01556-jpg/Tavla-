// Ortam sesleri: dalga, rüzgâr, yağmur, cırcır böceği, kuşlar, kurbağa, ateş. Hepsi burada üretilir; bulunduğun yere, saate ve havaya göre karışır.
import { clamp } from '../../core/util.js';
import { eklentiKaydet } from './eklenti.js';
import { season } from './world.js';
import { yagmurMu } from './special.js';

let api, N = null; const hedef = {};
function gurultu(ac, sn, kahve) { const n = ac.sampleRate * sn | 0, k = ac.sampleRate * .4 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; const R = new Float32Array(n + k); for (let i = 0; i < n + k; i++) { const w = Math.random() * 2 - 1; l = kahve ? (l + .02 * w) / 1.02 : w; R[i] = kahve ? l * 3.4 : w * .5; } for (let i = 0; i < n; i++) d[i] = i < k ? R[i] * (i / k) + R[n + i] * (1 - i / k) : R[i]; return b; } // uçlar birbirine karışır: dikişsiz döngü
function kur(ac, cikis) {
  const ana = ac.createGain(); ana.gain.value = .9; ana.connect(cikis); const kh = gurultu(ac, 6, true), ak = gurultu(ac, 4, false), S = [], kat = (buf, tip, f, q, hiz = 1) => { const s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = hiz; const F = ac.createBiquadFilter(); F.type = tip; F.frequency.value = f; F.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(F).connect(g).connect(ana); s.start(0, Math.random() * 3); S.push(s); return { g: g.gain, f: F.frequency }; };
  return { ana, S, dalga: kat(kh, 'lowpass', 620, .3), kopuk: kat(ak, 'bandpass', 2300, .5, .8), ruzgar: kat(kh, 'bandpass', 340, .8, .7), yagmur: kat(ak, 'highpass', 1500, .2), damla: kat(ak, 'lowpass', 500, .3, .6), ates: kat(kh, 'lowpass', 260, .4, 1.4), oda: kat(kh, 'lowpass', 150, .2, .5) };
}
eklentiKaydet({
  id: 'sesler',
  kur(g) {
    api = g; const { ctx } = g; N = null; let t = 0, kus = 3, cir = 1, kur_ = 6, cat = 0, d = 0;
    const T = (f, to, dur, w, vol, ty = 'sine', pan = 0) => ctx.after(w * 1000, () => ctx.audio.tone({ freq: f, to, type: ty, dur, vol, attack: .012, release: dur * .6, reverb: .22, pan })), KUS = [k => { const f = 2600 + Math.random() * 900; for (let i = 0; i < 3 + Math.random() * 3; i++) T(f, f * 1.28, .06, i * .13, .028 * k); }, k => { const f = 3300 + Math.random() * 500; T(f, f * .72, .16, 0, .025 * k); T(f * .9, f * 1.1, .10, .24, .022 * k); }, k => { const f = 1700 + Math.random() * 300; for (let i = 0; i < 6; i++) T(f * (i % 2 ? 1.12 : 1), f * (i % 2 ? 1 : 1.12), .045, i * .07, .02 * k); }], MARTI = k => { const f = 1150 + Math.random() * 200; for (let i = 0; i < 3; i++) T(f * 1.25, f * .8, .20, i * .30, .020 * k, 'sawtooth'); };
    const yap = (p, v, tc = 1.2) => p.setTargetAtTime(v, ctx.audio.ctx.currentTime, tc);
    return {
      tick(dt) {
        t += dt; const ac = ctx.audio.ctx; if (!ac || ac.state !== 'running') return; if (!N) N = kur(ac, ctx.audio.sfxBus); const W = api.world, me = api.cam.mode === 'hero' || api.cam.mode === 'edit' ? { x: 0, z: 3 } : api.actors.me, ic = !!api.cam.ic, now = new Date(), H = now.getHours() + now.getMinutes() / 60, gece = H < 6 || H > 20.4, ev = season(now), yag = yagmurMu(+now), kis = ev === 'kis';
        if ((d -= dt) < 0) { d = .4; const u = ic ? 9 : W.kara(me.x, me.z), kiyi = clamp(1 - u / 9), sus = ic ? .18 : 1, nef = .55 + .45 * Math.sin(t * .62) * Math.sin(t * .23 + 1); hedef.d = (.10 + kiyi * .24) * nef * sus; yap(N.dalga.g, hedef.d); yap(N.kopuk.g, kiyi * kiyi * .030 * Math.max(0, Math.sin(t * .62)) * sus, .7); const yk = clamp(W.height(me.x, me.z) / 6); yap(N.ruzgar.g, ic ? .02 : .05 + yk * .16 + (kis ? .07 : 0) + Math.sin(t * .31) * .02); yap(N.ruzgar.f, 320 + yk * 160 + Math.sin(t * .4) * 90); yap(N.yagmur.g, yag ? (ic ? .010 : .055) : 0); yap(N.damla.g, yag ? (ic ? .07 : .04) : 0); let a = 0; for (const y of api.bolge.yerler) if (y.tur === 'ates') a = Math.max(a, clamp(1 - Math.hypot(y.x - me.x, y.z - me.z) / 6)); hedef.a = ic ? .25 : a; yap(N.ates.g, hedef.a * .24, .4); yap(N.oda.g, ic ? .10 : 0); }
        if (hedef.a > .05 && (cat -= dt) < 0) { cat = .05 + Math.random() * .5; T(1500 + Math.random() * 2200, 500, .008, 0, .035 * hedef.a, 'square', Math.random() - .5); }
        if (!ic && !yag && !gece && !kis && (kus -= dt) < 0) { kus = 2.4 + Math.random() * 6; const u = W.kara(me.x, me.z); Math.random() < .25 && u < 6 ? MARTI(.8) : KUS[Math.floor(Math.random() * 3)](.7 + Math.random() * .5); } if (!ic && kis && !gece && (kus -= dt) < 0) { kus = 8 + Math.random() * 12; Math.random() < .5 ? MARTI(.6) : KUS[1](.5); }
        if (!ic && gece && !kis && !yag && (cir -= dt) < 0) { cir = .75 + Math.random() * .5; const p = Math.random() * 1.2 - .6; for (let i = 0; i < 3; i++) T(4300, 4350, .028, i * .055, .011, 'triangle', p); } if (!ic && gece && (ev === 'ilkbahar' || ev === 'yaz') && (kur_ -= dt) < 0) { kur_ = 3 + Math.random() * 5; const q = api.bolge.all.otlak?.golet; if (q && Math.hypot(q[0] - me.x, q[1] - me.z) < 14) for (let i = 0; i < 2; i++) T(190, 150, .10, i * .2, .05, 'sawtooth'); }
      },
      dispose() { if (N) { const n = N; N = null; try { const t = n.ana.context.currentTime; n.ana.gain.setTargetAtTime(0, t, .15); for (const s of n.S) s.stop(t + .8); setTimeout(() => n.ana.disconnect(), 1200); } catch {} } },
    };
  },
});
