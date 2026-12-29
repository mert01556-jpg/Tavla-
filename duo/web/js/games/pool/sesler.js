// Bilardo sesleri: tamamı kendi sentezimiz (ses.py); hız ve yere göre seviye, ton, sağ/sol.
import { audio } from '../../core/audio.js';
const AD = { tik: 4, bant: 2, cep: 2, kiris: 0, istaka: 0, tebesir: 0, salter: 0, mirr: 0 }, buf = {}, son = {};
export const sesYukle = () => Promise.all(Object.entries(AD).flatMap(([k, n]) => (n ? Array.from({ length: n }, (_, i) => k + (i + 1)) : [k]).map(a => audio.loadBuffer(`assets/games/pool/${a}.ogg`).then(b => { buf[a] = b; }, () => {}))));
let ses = 0, ts = 0;
export function cal(ad, { vol = 1, pitch = 1, pan = 0, vary = .05 } = {}) {
  const ac = audio.ctx, bus = audio.sfxBus; if (!ac || !bus || ac.state !== 'running') return; const t = performance.now(); if (t - ts > 40) { ts = t; ses = 0; } if (++ses > 7) return; // aynı anda en çok 7 ses
  const n = AD[ad]; let i = n ? 1 + (Math.random() * n | 0) : 0; if (n > 1 && i === son[ad]) i = i % n + 1; son[ad] = i; const b = buf[ad + (i || '')]; if (!b) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = pitch * (1 - vary + Math.random() * vary * 2); g.gain.value = vol; s.connect(g); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus); s.start(); s.onended = () => g.disconnect();
}
export const muzik = () => audio.music('assets/games/pool/salon.ogg', { vol: .3, fade: 2.5, loopStart: .25, loopEnd: .25 + SALON });
export const SALON = 143.9902948;
