// Taş Sür sesleri: ağır taş, ahşap oluk; zincir uzadıkça tık perdesi yükselir. İki katmanlı müzik (sakin + gergin) aynı anda döner.
import { clamp } from '../../core/util.js';
const V = new URL('../../../assets/games/tassur/', import.meta.url).href, AD = 'surt tik1 tik2 tik3 cin dus1 dus2 cevir hop ver takas kilit karis diz limon kalp son'.split(' '), KAT = ['muzik', 'muzik-gergin'], GAM = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function createSes(audio) {
  const buf = {}, son = {}; let kat = null, olu = false, acik = false, ist = [1, 0], bas;
  const cal = (ad, { vol = 1, pitch = 1, pan = 0, ara = 20, gec = 0 } = {}) => { const c = audio.ctx, b = buf[ad]; if (!c || !b || c.state !== 'running' || olu) return null; const t = c.currentTime + gec; if (t - (son[ad] ?? -9) < ara / 1000) return null; son[ad] = t; const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = pitch; g.gain.value = vol; p.pan.value = clamp(pan, -1, 1); s.connect(g).connect(p).connect(audio.sfxBus); s.onended = () => { g.disconnect(); p.disconnect(); }; s.start(t); return s; };
  const uygula = k => { if (!kat) return; const t = audio.ctx.currentTime; bas.gain.setTargetAtTime(acik ? 1 : 0, t, acik ? .5 : .12); kat.forEach((x, i) => x.g.gain.setTargetAtTime(ist[i], t, k)); };
  const kur = () => { const c = audio.ctx; if (kat || olu || !c || c.state !== 'running' || !KAT.every(k => buf[k])) return; const t = c.currentTime + .06; bas = c.createGain(); bas.gain.value = 0; bas.connect(audio.musicBus); kat = KAT.map(k => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf[k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(bas); s.start(t); return { s, g }; }); uygula(.8); };
  audio.ready?.().then(() => { if (!olu) kur(); });
  return {
    async yukle() { await Promise.all([...AD, ...KAT].map(n => audio.loadBuffer(V + n + '.ogg').then(b => { buf[n] = b; }, e => console.warn('ses', n, e)))); }, cal,
    /** Taş yerine oturdu: z zincirdeki sıra, x -1..1 yön, uz: karşı tahta */
    otur(z, x, uz) { const y = GAM[Math.min(GAM.length - 1, z - 1)], v = uz ? .62 : 1; cal('tik' + (1 + z % 3), { vol: .9 * v, pitch: 1 + (Math.random() - .5) * .03, pan: x }); cal('cin', { vol: clamp(.10 + z * .07, 0, .55) * v, pitch: 2 ** (y / 12), pan: x }); },
    dus(x, uz) { cal('dus' + (1 + (Math.random() * 2 | 0)), { vol: uz ? .4 : .62, pitch: uz ? 1.12 : .97 + Math.random() * .05, pan: x }); },
    gerilim(x) { ist = [1 - clamp(x) * .25, clamp(x)]; kur(); uygula(.9); }, muzik(v) { acik = v; kur(); uygula(.5); }, kis(ms = 900) { if (!kat) return; const t = audio.ctx.currentTime; bas.gain.setTargetAtTime(.2, t, .05); bas.gain.setTargetAtTime(acik ? 1 : 0, t + ms / 1000, .5); },
    destroy() { olu = true; if (kat) { const t = audio.ctx.currentTime; try { bas.gain.setTargetAtTime(0, t, .08); kat.forEach(x => x.s.stop(t + .5)); setTimeout(() => bas.disconnect(), 700); } catch {} kat = null; } },
  };
}
