// Dörtle sesleri: cam taş vuruşları ve gerilime göre açılan üç katmanlı müzik (aynı anda çalan üç eş uzunlukta döngü).
import { clamp } from '../../core/util.js';
const V = new URL('../../../assets/games/four/', import.meta.url).href, AD = 'dus1 dus2 dus3 dip sek kay bomba fitil buz coz agir kaydir renk guc uc simsek bosalt sur'.split(' '), KAT = ['muzik', 'muzik-gergin', 'muzik-tehlike'], GAM = [0, 3, 5, 7, 10, 12, 15];
export function createSes(audio) {
  const buf = {}, son = {}; let kat = null, olu = false, acik = false, ist = [0, 0, 0], bas;
  const cal = (ad, { vol = 1, pitch = 1, pan = 0, ara = 24, gec = 0 } = {}) => { const c = audio.ctx, b = buf[ad]; if (!c || !b || c.state !== 'running' || olu) return null; const t = c.currentTime + gec; if (t - (son[ad] ?? -9) < ara / 1000) return null; son[ad] = t; const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = pitch; g.gain.value = vol; p.pan.value = clamp(pan, -1, 1); s.connect(g).connect(p).connect(audio.sfxBus); s.onended = () => { g.disconnect(); p.disconnect(); }; s.start(t); return s; };
  const kur = () => { const c = audio.ctx; if (kat || olu || !c || c.state !== 'running' || !KAT.every(k => buf[k])) return; const t = c.currentTime + .06; bas = c.createGain(); bas.gain.value = 0; bas.connect(audio.musicBus); kat = KAT.map(k => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf[k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(bas); s.start(t); return { s, g }; }); uygula(.8); };
  audio.ready?.().then(() => { if (!olu) kur(); }); // kilit ilk dokunuşta açılır
  const uygula = k => { if (!kat) return; const t = audio.ctx.currentTime; bas.gain.setTargetAtTime(acik ? 1 : 0, t, acik ? .5 : .12); kat.forEach((x, i) => x.g.gain.setTargetAtTime(ist[i], t, k)); };
  return {
    async yukle() { await Promise.all([...AD, ...KAT].map(n => audio.loadBuffer(V + n + '.ogg').then(b => { buf[n] = b; }, e => console.warn('ses', n, e)))); }, cal, get durum() { return { buf: Object.keys(buf).length, kat: !!kat, acik, ist, bas: bas?.gain.value }; },
    /** Taş çarpması: hız 0..28, sütun ve satır perdeyi belirler; tahta doldukça ses yükselir */
    vur(v, n, c, r) { const pan = (c - 3) * .16; if (n > 1) return void cal('sek', { vol: clamp(v / 9) * .55, pitch: .9 + r * .05 + n * .06, pan, ara: 12 }); const k = clamp(v / 24, .25, 1); if (r === 0) cal('dip', { vol: .8 * k, pitch: .95 + c * .015, pan }); cal('dus' + (1 + (c + r) % 3), { vol: (r ? 1 : .7) * k, pitch: 2 ** (GAM[r] / 24) * (1 + (Math.random() - .5) * .02), pan }); },
    /** 0 sakin · 1 gergin · 2 tehlike; ara değerler olur */
    gerilim(x) { ist = [1 - clamp(x - 1) * .35, clamp(x) * .95, clamp(x - 1) * .95]; kur(); uygula(x > 1 ? .18 : .7); },
    muzik(v) { acik = v; kur(); uygula(.5); }, /** Kısa süre kıs (yıldırım anı) */ kis(ms = 900) { if (!kat) return; const t = audio.ctx.currentTime; bas.gain.setTargetAtTime(.18, t, .04); bas.gain.setTargetAtTime(acik ? 1 : 0, t + ms / 1000, .5); },
    destroy() { olu = true; if (kat) { const t = audio.ctx.currentTime; try { bas.gain.setTargetAtTime(0, t, .08); kat.forEach(x => x.s.stop(t + .5)); setTimeout(() => bas.disconnect(), 700); } catch {} kat = null; } },
  };
}
