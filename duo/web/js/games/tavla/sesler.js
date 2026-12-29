// Tavla sesleri: gerçek tahta zar kayıtları (CC0) + sentezlenmiş pul tıkırtısı.
import { audio } from '../../core/audio.js';
const U = n => `assets/games/tavla/${n}.ogg`, AD = { zar: 4, salla: 4, koy: 4, kir: 0, topla: 0, diz: 0 }, buf = {};
export function sesYukle() { return Promise.all(Object.entries(AD).flatMap(([k, n]) => (n ? Array.from({ length: n }, (_, i) => k + (i + 1)) : [k]).map(a => audio.loadBuffer(U(a)).then(b => { buf[a] = b; }, () => {})))); }
const son = {};
export function cal(ad, { vol = 1, pitch = 1, pan = 0 } = {}) {
  const ac = audio.ctx, bus = audio.sfxBus; if (!ac || !bus || ac.state !== 'running') return; const n = AD[ad]; let i = n ? 1 + (Math.random() * n | 0) : 0; if (n > 1 && i === son[ad]) i = i % n + 1; son[ad] = i; const b = buf[ad + (i || '')]; if (!b) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = pitch * (.95 + Math.random() * .1); g.gain.value = vol; s.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus); s.start(); s.onended = () => g.disconnect();
}
export const muzik = () => audio.music('assets/games/tavla/kahvehane.mp3', { vol: .34, fade: 2.5, loopStart: .25, loopEnd: .25 + 128 * 60 / 86 });
