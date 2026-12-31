// İsim Şehir sesleri: kalem, damga, zil, kol, makine. Hepsi bu oyun için sentezlendi (scratch/names/ses.py).
import { audio } from '../../core/audio.js';
const U = 'assets/games/names/', AD = ['kalem1', 'kalem2', 'kalem3', 'damga', 'damga2', 'zil', 'kol', 'sayfa', 'trampet'], buf = {};
export const sesYukle = () => Promise.all(AD.map(a => audio.loadBuffer(U + a + '.ogg').then(b => { buf[a] = b; }, () => {})));
function cal(ad, { vol = 1, pitch = 1, pan = 0 } = {}) {
  const ac = audio.ctx, bus = audio.sfxBus, b = buf[ad]; if (!b || !ac || !bus || ac.state !== 'running') return () => {}; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = pitch; g.gain.value = vol; s.connect(g);
  if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(bus); } else g.connect(bus); s.start(); s.onended = () => g.disconnect(); return () => { try { g.gain.setTargetAtTime(0, ac.currentTime, .05); s.stop(ac.currentTime + .25); } catch {} };
}
let k = 0, calan = '';
export const ses = {
  kalem: (vol = .5, pan = 0) => cal('kalem' + (1 + k++ % 3), { vol, pitch: .92 + Math.random() * .18, pan }), damga: (buyuk, pan = 0) => cal(buyuk ? 'damga2' : 'damga', { vol: buyuk ? 1 : .8, pitch: .96 + Math.random() * .08, pan }),
  zil: (vol = .7) => cal('zil', { vol }), kol: () => cal('kol', { vol: .9 }), sayfa: () => cal('sayfa', { vol: .8 }), trampet: () => cal('trampet', { vol: .55 }),
  indi() { audio.sfx('thud', { vol: .7 }); audio.sfx('star', { vol: .8 }); audio.chime(4, { vol: .5 }); }, gorev() { audio.sfx('magic', { vol: .7, pitch: 1.1 }); }, saniye(n) { audio.sfx('tick', { vol: .5 + (10 - n) * .05, pitch: n <= 3 ? 1.5 : n % 2 ? 1 : 1.18 }); if (n <= 3) audio.tone({ freq: n === 1 ? 880 : 660, type: 'triangle', dur: .14, vol: .16 }); },
  muzik(ad) { const v = { makine: .42, yaz: .5, acil: .62, acilis: .34, karne: .4 }[ad]; const u = ad === 'acil' ? 'acil' : 'muzik'; if (calan === ad) return; calan = ad; audio.music(U + u + '.ogg', { vol: v, fade: ad === 'acil' ? .25 : 1.2, loopStart: 0, loopEnd: u === 'acil' ? 8 * 60 / 144 * 4 : 16 * 60 / 112 * 4 }); },
  sifirla() { calan = ''; },
};
