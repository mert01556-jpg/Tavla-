// Savaş sesleri: önbellekli tampon, alçak gecikmeli çalma, deniz ortamı döngüsü.
import { audio } from '../../core/audio.js';
const D = 'assets/games/battle/', AD = ['top', 'isabet', 'karavana', 'batis', 'yedik', 'sonar', 'radar', 'torpido', 'islik', 'sis', 'kilit', 'kalp', 'gok', 'deniz'], B = {};
export const sesler = {
  async yukle() { await Promise.all(AD.map(async a => { try { B[a] = await audio.loadBuffer(D + a + '.ogg'); } catch {} })); },
  /** cal('top', {vol, hiz, pan, gecik sn, dongu}) → durdur(sn) */
  cal(ad, { vol = 1, hiz = 1, pan = 0, gecik = 0, dongu = false } = {}) { const c = audio.ctx, b = B[ad]; if (!c || !b || c.state !== 'running' || !audio.sfxBus) return () => {}; const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner?.(); s.buffer = b; s.loop = dongu; s.playbackRate.value = hiz * (dongu ? 1 : .96 + Math.random() * .08); g.gain.value = dongu ? 0 : vol; if (dongu) g.gain.linearRampToValueAtTime(vol, c.currentTime + 1.5); s.connect(g); if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(audio.sfxBus); } else g.connect(audio.sfxBus); s.start(c.currentTime + gecik); return (sn = .3) => { try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, sn / 3); s.stop(c.currentTime + sn * 1.5); } catch {} }; },
  muzik(ad) { audio.music(D + (ad === 'final' ? 'final' : 'muzik') + '.ogg', { vol: ad === 'final' ? .62 : .5, loopStart: 0, loopEnd: 999 }); },
};
