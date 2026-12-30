// XOX sesleri: her karenin kendi kalimba notası, çizgi hışırtısı, uçup giden ışık. İki katmanlı müzik (göl + gece yarısı).
import { clamp } from '../../core/util.js';
const V = new URL('../../../assets/games/xox/', import.meta.url).href, AD = 'nota ciz uc can kazan tahta kalp hop'.split(' '), KAT = ['muzik', 'muzik-gece'], GAM = [12, 14, 16, 7, 9, 12, 0, 2, 4];
export function createSes(audio) {
  const buf = {}, son = {}; let kat = null, olu = false, acik = false, ist = [1, 0], bas;
  const cal = (ad, { vol = 1, pitch = 1, pan = 0, ara = 20, gec = 0 } = {}) => { const c = audio.ctx, b = buf[ad]; if (!c || !b || c.state !== 'running' || olu) return null; const t = c.currentTime + gec; if (t - (son[ad] ?? -9) < ara / 1000) return null; son[ad] = t; const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = pitch; g.gain.value = vol; p.pan.value = clamp(pan, -1, 1); s.connect(g).connect(p).connect(audio.sfxBus); s.onended = () => { g.disconnect(); p.disconnect(); }; s.start(t); return s; };
  const uygula = k => { if (!kat) return; const t = audio.ctx.currentTime; bas.gain.setTargetAtTime(acik ? 1 : 0, t, acik ? .5 : .12); kat.forEach((x, i) => x.g.gain.setTargetAtTime(ist[i], t, k)); };
  const kur = () => { const c = audio.ctx; if (kat || olu || !c || c.state !== 'running' || !KAT.every(k => buf[k])) return; const t = c.currentTime + .06; bas = c.createGain(); bas.gain.value = 0; bas.connect(audio.musicBus); kat = KAT.map(k => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf[k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(bas); s.start(t); return { s, g }; }); uygula(.8); };
  audio.ready?.().then(() => { if (!olu) kur(); });
  return {
    async yukle() { await Promise.all([...AD, ...KAT].map(n => audio.loadBuffer(V + n + '.ogg').then(b => { buf[n] = b; }, e => console.warn('ses', n, e)))); }, cal,
    /** Karenin notası: p oyuncu (O bir oktav aşağı, daha yumuşak) */
    nota(c, p, vol = .8) { cal('nota', { vol, pitch: 2 ** ((GAM[c] - (p ? 5 : 0)) / 12), pan: (c % 3 - 1) * .35, ara: 5 }); },
    gerilim(x) { ist = [1 - clamp(x) * .3, clamp(x)]; kur(); uygula(.9); }, muzik(v) { acik = v; kur(); uygula(.5); }, kis(ms = 900) { if (!kat) return; const t = audio.ctx.currentTime; bas.gain.setTargetAtTime(.2, t, .05); bas.gain.setTargetAtTime(acik ? 1 : 0, t + ms / 1000, .5); },
    destroy() { olu = true; if (kat) { const t = audio.ctx.currentTime; try { bas.gain.setTargetAtTime(0, t, .08); kat.forEach(x => x.s.stop(t + .5)); setTimeout(() => bas.disconnect(), 700); } catch {} kat = null; } },
  };
}
