// Şarkı çalma: ortak oyun saatine kilitli AudioContext programlaması, sapma düzeltme, küçük vuruş sesleri.
import { audio } from '../../core/audio.js';
import { local } from '../../core/store.js';
import { ASSET } from './songs.js';
let own;
/** Çekirdeğin ses bağlamı varsa onu, yoksa kendimizinkini kullan */
export function graph() {
  let c = audio.ctx; if (!c && audio.ready) { audio.unlock?.(); c = audio.ctx; } if (c) return { ac: c, music: audio.musicBus || c.destination, sfx: audio.sfxBus || c.destination };
  if (!own) { const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return null; own = new AC({ latencyHint: 'interactive' }); addEventListener('pointerdown', () => own.state !== 'running' && own.resume().catch(() => {}), { capture: true, passive: true }); }
  return { ac: own, music: own.destination, sfx: own.destination };
}
/** mp3 → AudioBuffer. Ses kilidi henüz açılmamış olsa bile çözebilsin diye çevrimdışı bağlam kullanılır. */
export async function loadSong(id) {
  const r = await fetch(ASSET + 'songs/' + id + '.mp3'); if (!r.ok) throw new Error('Şarkı bulunamadı: ' + id); const b = await r.arrayBuffer();
  const O = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext; return new O(2, 1, 44100).decodeAudioData(b);
}
export const latency = () => local.get('beat.lat', 0) / 1000;                    // oyuncunun ölçtüğü ek gecikme (sn)
export const outLatency = ac => { const v = ac.outputLatency || ac.baseLatency || 0; return v > 0 && v < .5 ? v : 0; };

/** Tek parça şarkı: tampondaki `a` anı, oyun saatinin `at` anında kulakta olsun. */
export class Track {
  constructor(buf, at, a = 0, b = buf.duration, fadeOut = 0) { this.buf = buf; this.at = at; this.a = a; this.b = b; this.fo = fadeOut; this.src = null; this.err = 0; this.n = 0; }
  get end() { return this.at + this.b - this.a; }
  start(g, gt) {
    this.stop(); const { ac, music } = g; if (gt >= this.end - .05) return; this.ac = ac; this.L = latency() + outLatency(ac);
    const now = ac.currentTime + .03, pos = this.a + (gt + .03 - this.at) + this.L, s = this.src = ac.createBufferSource(), v = this.v = ac.createGain(); s.buffer = this.buf; s.connect(v); v.connect(music); this.rate = 1;
    if (pos >= this.a) { this.t0 = now; this.p0 = pos; v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(1, now + (pos > this.a + .05 ? .22 : .012)); s.start(now, Math.max(0, pos)); }
    else { this.t0 = now + (this.a - pos); this.p0 = this.a; v.gain.setValueAtTime(1, now); s.start(this.t0, this.a); }
    if (this.fo) { const e = this.t0 + (this.b - this.p0); v.gain.setValueAtTime(1, Math.max(now + .3, e - this.fo)); v.gain.linearRampToValueAtTime(0, e); s.stop(e + .05); }
    this.err = 0; this.n = 0; s.onended = () => { if (this.src === s) this.src = null; };
  }
  /** Her karede çağrılır. Saat farkı yavaş büyürse hızı en çok %0,8 oynatır (duyulmaz); büyük sıçramada yeniden başlatır. */
  sync(g, gt) {
    if (!this.src) return 0; const t = this.ac.currentTime; if (this.ac.state !== 'running' || t < this.t0 + .1) return 0;
    const pos = this.p0 + (t - this.t0) * this.rate, want = this.a + (gt - this.at) + this.L, e = want - pos; this.n++; this.err += (e - this.err) * (this.n < 12 ? .25 : .06);
    if (this.n > 8 && Math.abs(this.err) > .12 || this.n > 60 && Math.abs(this.err) > .06) { this.start(g, gt); return 1; }
    if (this.n % 24 === 0) { const r = Math.abs(this.err) < .006 ? 1 : 1 + Math.max(-.008, Math.min(.008, this.err * .3)); if (r !== this.rate) { this.p0 = pos; this.t0 = t; this.rate = r; this.src.playbackRate.setValueAtTime(r, t); } }
    return 0;
  }
  stop(f = .05) { const s = this.src; if (!s) return; this.src = null; try { const t = this.ac.currentTime; this.v.gain.cancelScheduledValues(t); this.v.gain.setTargetAtTime(0, t, f / 3); s.stop(t + f + .05); } catch {} }
}

// --- küçük vuruş sesleri (sentez; tonsuz, şarkıyla çakışmaz) ---
let kit, kitAc;
function make(ac) {
  const sr = ac.sampleRate, mk = (d, f) => { const b = ac.createBuffer(1, sr * d, sr), x = b.getChannelData(0); let s = 7, lp = 0; for (let i = 0; i < x.length; i++) { s = (s * 16807) % 2147483647; const n = s / 1073741823 - 1; lp += (n - lp) * .45; x[i] = f(i / sr, n, n - lp); } return b; };
  return { tap: mk(.07, (t, n, h) => h * .5 * Math.exp(-t * 90) + Math.sin(6.283 * 1700 * t) * .22 * Math.exp(-t * 120)), good: mk(.05, (t, n, h) => h * .3 * Math.exp(-t * 110)),
    duo: mk(.5, (t, n, h) => h * .16 * Math.exp(-t * 9) * (.6 + .4 * Math.sin(t * 190)) + n * .25 * Math.exp(-t * 70)), miss: mk(.12, (t, n) => Math.sin(6.283 * (150 - 380 * t) * t) * .5 * Math.exp(-t * 26)),
    click: mk(.06, t => Math.sin(6.283 * 1000 * t) * .7 * Math.exp(-t * 70)), clickHi: mk(.07, t => Math.sin(6.283 * 1500 * t) * .8 * Math.exp(-t * 60)) };
}
export const tapSoundOn = () => local.get('beat.tap', true) !== false;
export function hitSound(name, vol = .5, when = 0) { const g = graph(); if (!g || g.ac.state !== 'running') return; if (kitAc !== g.ac) { kit = make(g.ac); kitAc = g.ac; } const s = g.ac.createBufferSource(), v = g.ac.createGain(); s.buffer = kit[name]; v.gain.value = vol; s.connect(v); v.connect(g.sfx); s.start(when); return s; }
