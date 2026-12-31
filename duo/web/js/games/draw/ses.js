// Kâğıt sesleri: kalem hışırtısı, fırça, sprey, neon vızıltısı. Tek gürültü kaynağı; hız ve alet süzgeci değiştirir.
import { audio } from '../../core/audio.js';
const AYAR = { kalem: [2600, 1.1, .16], firca: [900, .7, .13], sprey: [5200, .5, .11], silgi: [650, .8, .16], neon: [240, 7, .2] };
export function createSes() {
  let k = null, son = 0; const kur = () => { const ac = audio.ctx; if (k || !ac || ac.state !== 'running') return k; const n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0); let s = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; s += (w - s) * .6; d[i] = s * (.72 + .28 * Math.sin(i / n * 6.2832 * 23)); } for (let i = 0; i < 900; i++) d[i] = d[i] * i / 900 + d[n - 900 + i] * (1 - i / 900); const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = b; src.loop = true; src.loopEnd = (n - 900) / n; f.type = 'bandpass'; g.gain.value = 0; src.connect(f).connect(g).connect(audio.sfxBus); src.start(); return k = { ac, src, f, g }; };
  return {
    /** hiz: birim/ms (0 → sus) ; uzak: partnerin çizimi, daha kısık */
    surt(alet, hiz, uzak) { const q = kur(), a = AYAR[alet]; if (!q || !a) return; const t = q.ac.currentTime; if (hiz > .01) { son = t; q.f.frequency.setTargetAtTime(a[0] * (.8 + Math.min(1.2, hiz * .35)), t, .03); q.f.Q.value = a[1]; } q.g.gain.setTargetAtTime(hiz > .01 ? Math.min(1, .25 + hiz * .5) * a[2] * (uzak ? .5 : 1) : 0, t, hiz > .01 ? .025 : .05); },
    sus() { if (k) k.g.gain.setTargetAtTime(0, k.ac.currentTime, .04); }, tik() { if (k && k.ac.currentTime - son > .16) k.g.gain.setTargetAtTime(0, k.ac.currentTime, .05); },
    dok() { audio.sfx('swoosh', { vol: .55, pitch: .7 }); audio.tone({ freq: 240, to: 520, type: 'sine', dur: .2, vol: .16 }); }, damga() { audio.sfx('thud', { vol: 1, pitch: .85 }); audio.tone({ freq: 92, to: 50, type: 'sine', dur: .16, vol: .35 }); },
    harf(i) { audio.sfx('key', { vol: .6, pitch: 1 + i * .035 }); }, isi(s) { if (s === 'soguk') { audio.tone({ freq: 420, to: 250, type: 'triangle', dur: .22, vol: .13 }); } else if (s === 'ilik') audio.tone({ freq: 440, to: 520, type: 'triangle', dur: .18, vol: .13 }); else if (s === 'sicak') { audio.chime(2); audio.chime(4); } else if (s === 'kil') { audio.tone({ freq: 660, to: 990, type: 'triangle', dur: .3, vol: .16 }); audio.sfx('heart', { vol: .8 }); } },
    birak() { if (k) { try { k.src.stop(); } catch {} k.g.disconnect(); k = null; } } };
}
