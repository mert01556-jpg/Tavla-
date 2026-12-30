// Mini golf sesleri: tamamı kendi sentezimiz (tools/uretim/golf/ses.py). Uzaklık ve hıza göre seviye, ton, sağ/sol.
import { audio } from '../../core/audio.js';
const AD = { vur: 3, duvar: 3, top: 2, su: 2, delik: 0, kar: 0, ray: 0, kanat: 0, dudak: 0, ruzgar: 0, saka: 0, agir: 0 }, buf = {}, son = {}; const YOL = 'assets/games/golf/';
export const sesYukle = () => Promise.all(Object.entries(AD).flatMap(([k, n]) => (n ? Array.from({ length: n }, (_, i) => k + (i + 1)) : [k]).map(a => audio.loadBuffer(YOL + a + '.ogg').then(b => { buf[a] = b; }, () => {}))));
let ses = 0, ts = 0;
export function cal(ad, { vol = 1, pitch = 1, pan = 0, vary = .05 } = {}) {
  const ac = audio.ctx, bus = audio.sfxBus; if (!ac || !bus || ac.state !== 'running') return; const t = performance.now(); if (t - ts > 40) { ts = t; ses = 0; } if (++ses > 6) return;
  const n = AD[ad]; let i = n ? 1 + (Math.random() * n | 0) : 0; if (n > 1 && i === son[ad]) i = i % n + 1; son[ad] = i; const b = buf[ad + (i || '')]; if (!b) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = pitch * (1 - vary + Math.random() * vary * 2); g.gain.value = vol; s.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(bus); } else g.connect(bus); s.start(); s.onended = () => g.disconnect();
}
export const muzik = () => audio.music(YOL + 'muzik.ogg', { vol: .26, fade: 2, loopStart: .25, loopEnd: 80.25 });
/** Dünyanın ortam sesi: yumuşak geçişli döngü */
let ort = null, istek = 0; const kilit = {};
export async function ortam(ad, vol = .5) {
  const me = ++istek; if (ort?.ad === ad) return; sus(1.2); if (!ad) return; try { const b = kilit[ad] || (kilit[ad] = await audio.loadBuffer(YOL + 'ortam-' + ad + '.ogg')), ac = audio.ctx; if (me !== istek || !ac || !audio.sfxBus) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(vol, ac.currentTime + 1.6); s.connect(g); g.connect(audio.sfxBus); s.start(); ort = { ad, s, g }; } catch {}
}
function sus(t) { const o = ort; ort = null; if (!o) return; const ac = audio.ctx; o.g.gain.cancelScheduledValues(ac.currentTime); o.g.gain.setTargetAtTime(0, ac.currentTime, t / 4); o.s.stop(ac.currentTime + t); o.s.onended = () => o.g.disconnect(); }
/** Duraklatınca kıs, sürünce aç */
export const ortamKis = on => { if (ort && audio.ctx) ort.g.gain.setTargetAtTime(on ? 0 : .5, audio.ctx.currentTime, .2); };
export const ortamBitir = () => { istek++; sus(.5); };
