// Kelime sesleri: hazır arabellekten anında çalar.
import { audio } from '../../core/audio.js';
import { V } from './tas.js';
const AD = ['koy1', 'koy2', 'koy3', 'koy4', 'kal1', 'kal2', 'karistir', 'torba', 'kilit', 'patla', 'buz', 'durt', 'yanlis', 'yedi', 'altin', 'miknatis'], buf = {}; let sonK = -1;
export const sesYukle = () => Promise.all(AD.map(n => audio.loadBuffer(V + n + '.ogg').then(b => { buf[n] = b; }).catch(e => console.warn(e))));
export function cal(n, { vol = 1, pitch = 1, pan = 0 } = {}) { const c = audio.ctx, b = buf[n]; if (!c || c.state !== 'running' || !b) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = pitch * (1 + (Math.random() - .5) * .04); g.gain.value = vol; let e = g; if (pan) { e = c.createStereoPanner(); e.pan.value = pan; g.connect(e); } s.connect(g); e.connect(audio.sfxBus); s.start(); s.onended = () => { g.disconnect(); e.disconnect(); }; }
export const ses = {
  koy(pan = 0, vol = 1) { let i; do i = Math.random() * 4 | 0; while (i === sonK); sonK = i; cal('koy' + (i + 1), { vol, pan }); }, kal: pan => cal(Math.random() < .5 ? 'kal1' : 'kal2', { vol: .8, pan }),
  muzik() { audio.music(V + 'muzik.ogg', { vol: .3, fade: 2, loopStart: 0, loopEnd: 82.33698 }); },
};
