// Ses: olay → efekt, müzik seçimi ve müziğin nabzı (sahne ışığı buna göre atar).
import { audio } from '../../core/audio.js';
const BASE = new URL('../../../assets/games/birds/', import.meta.url).href, UCUS = BASE + 'ucus.ogg', KOVALA = BASE + 'kovala.ogg';
export class Ses {
  constructor(core) { this.c = core; this.role = core.role; this.v = 0; this.avg = .2; this.nOrb = 0; this.orbT = 0; this.low = false; }
  track() { const L = this.c.L; return L.mode === 'vs' || L.boss ? KOVALA : L.mode === 'sonsuz' ? UCUS : [UCUS, 'adventure', 'sky', KOVALA, 'mystery'][L.biome]; }
  music() { audio.music(this.track(), { vol: this.track().endsWith('.ogg') ? .62 : .8, fade: 1.4 }); }
  preload() { const t = this.track(); return t.endsWith('.ogg') ? audio.loadBuffer(t).catch(() => {}) : Promise.resolve(); }
  /** 0..1: bas vuruşu */
  beat(dt = 1 / 60) {
    if (!this.an) { const ac = audio.ctx, bus = audio.musicBus; if (!ac || !bus) return 0; this.an = ac.createAnalyser(); this.an.fftSize = 512; this.an.smoothingTimeConstant = .35; bus.connect(this.an); this.bus = bus; this.buf = new Uint8Array(this.an.frequencyBinCount); }
    this.an.getByteFrequencyData(this.buf); let s = 0; for (let i = 0; i < 4; i++) s += this.buf[i]; s /= 1020; this.avg += (s - this.avg) * (1 - Math.exp(-1.52 * dt)); const k = Math.max(0, Math.min(1, (s - this.avg) * 5)); this.v = Math.max(k, this.v * Math.exp(-9 * dt)); return this.v;
  }
  on(k, v) {
    const S = audio.sfx, c = this.c, now = performance.now(), mine = v?.who === this.role;
    if (k === 'orb') { if (!v.mine) { S('coin', { vol: .16, pitch: 1.25 }); return; } this.nOrb = now - this.orbT < 1400 ? this.nOrb + 1 : 0; this.orbT = now; if (v.e.big) S('collect', { vol: .8 }); else audio.chime(this.nOrb % 13, { vol: v.e.c === 'G' ? .75 : .55 }); }
    else if (k === 'cut') { S('crystal', { vol: v.e.boss ? 1 : .75, pitch: v.e.boss ? .8 : 1 + Math.random() * .2 }); S('swoosh', { vol: .5, pitch: 1.3 }); if (v.e.boss) S('thud', { vol: .9, pitch: .7 }); }
    else if (k === 'break') { S('crystal', { vol: .9, pitch: v.w === 'sling' ? .65 : .85 }); S('thud', { vol: v.w === 'cg' ? .3 : .8 }); }
    else if (k === 'crack') { S('thud', { vol: .9, pitch: .8 }); S('crystal', { vol: .4, pitch: .6 }); }
    else if (k === 'kill') { S('pop', { vol: .7, pitch: .7 }); S('swoosh', { vol: .4 }); }
    else if (k === 'down') { S('bad', { vol: v.mine ? .8 : .5 }); S('thud', { vol: .7 }); }
    else if (k === 'up' && v.by) { S('magic', { vol: .7, pitch: 1.1 }); S('heart', { vol: .7 }); }
    else if (k === 'dash') { S('whoosh', { vol: mine ? .65 : .28, pitch: v.s ? .8 : 1.25 }); if (v.s) S('go', { vol: .5 }); }
    else if (k === 'graze') { if (mine) { S('swoosh', { vol: .45, pitch: 1.7 }); audio.tone({ freq: 1180, to: 1760, dur: .1, vol: .07, type: 'sine' }); } }
    else if (k === 'nodash') S('tick', { vol: .25, pitch: .7 });
    else if (k === 'pull') S('swoosh', { vol: .6, pitch: .8 });
    else if (k === 'hot') S('unlock', { vol: .7 });
    else if (k === 'fever') { S('magic', { vol: 1 }); S('win', { vol: .45, pitch: 1.2 }); S('go', { vol: .7 }); }
    else if (k === 'pad') { S('pop', { vol: .9, pitch: .75 }); audio.tone({ freq: 220, to: 660, dur: .18, vol: .16, type: 'triangle' }); }
    else if (k === 'cp') S('star', { vol: .7 });
    else if (k === 'snag') S('tick', { vol: .7, pitch: .6 });
    else if (k === 'slip') audio.tone({ freq: 520, to: 180, dur: .16, vol: .14, type: 'triangle' });
    else if (k === 'kick') { S('thud', { vol: 1 }); S('pop', { vol: .7 }); }
    else if (k === 'power') S('collect', { vol: mine ? .9 : .4 });
    else if (k === 'shield') S('crystal', { vol: .8 });
    else if (k === 'combo' && v.up) S('star', { vol: .5, pitch: 1 + Math.min(4, v.n / 12) * .1 });
    else if (k === 'run' && v.r.n > 1) S('door', { vol: .5 });
    else if (k === 'end') { if (v.win) { S('magic', { vol: .9 }); if (v.boss) S('crystal', { vol: 1, pitch: .6 }); } else if (!v.vs) S('lose', { vol: .5 }); }
    else if (k === 'round') S('go', { vol: .8 });
  }
  destroy() { try { this.an && this.bus.disconnect(this.an); } catch {} }
}
