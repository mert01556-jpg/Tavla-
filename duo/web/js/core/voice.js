// Sesli kanal + mikrofon. Oyunlar da buradan mikrofon akışı alır (tek izin, tek akış).
import { Emitter, clamp } from './util.js';
import { session } from './session.js';

class Voice extends Emitter {
  constructor() { super(); this.on_ = false; this.level = 0; this.remoteLevel = 0; this.wave = new Uint8Array(128); this.remoteWave = new Uint8Array(128); this.el = null;
    session.on('stream', s => this._remote(s)); session.on('offline', () => { this.remoteLevel = 0; this.partnerOn = false; this.emit('change'); }); session.on('online', () => session.send('mic', this.on_));
    session.onMsg('mic', v => { this.partnerOn = !!v; this.emit('change'); }); }
  get enabled() { return this.on_; }
  /** Partner şu an konuşuyor mu */
  get partnerTalking() { return this.partnerOn && this.remoteLevel > .06; }
  get talking() { return this.on_ && this.level > .06; }
  _ac() { return this.ac ||= new (globalThis.AudioContext || webkitAudioContext)(); }
  /** Ham mikrofon akışı (izin ister). Oyunlar: const s = await voice.openMic(); iş bitince voice.releaseMic() */
  async openMic() { this.users = (this.users || 0) + 1; if (this.stream) return this.stream; try { return await (this._opening ||= this._open().finally(() => { this._opening = null; })); } catch (e) { this.users--; throw e; } }
  async _open() { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const ac = this._ac(); await ac.resume(); this.src = ac.createMediaStreamSource(this.stream); this.an = ac.createAnalyser(); this.an.fftSize = 2048; this.src.connect(this.an); this._loop(); return this.stream; }
  releaseMic() { this.users = Math.max(0, (this.users || 0) - 1); if (!this.users && this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.src?.disconnect(); this.stream = this.src = this.an = null; this.level = 0; } }
  /** Yerel mikrofonun AnalyserNode'u (fftSize 2048) — perde algılama için */
  get analyser() { return this.an; }
  async toggle(v = !this.on_) { if (v === this.on_) return v; if (v) { await this.openMic(); this.on_ = true; session.mic = this.stream.getAudioTracks()[0]; } else { this.on_ = false; session.mic = null; } await session.link?.setMic(session.mic); if (!v) this.releaseMic(); session.send('mic', this.on_); this.emit('change'); return this.on_; }
  _remote(s) { this.el ||= Object.assign(new Audio(), { autoplay: true }); this.el.srcObject = s; this.el.volume = this.vol ?? 1; this.el.play().catch(() => addEventListener('pointerdown', () => this.el.play().catch(() => {}), { once: true }));
    try { const ac = this._ac(); this.rsrc?.disconnect(); this.rsrc = ac.createMediaStreamSource(s); this.ran = ac.createAnalyser(); this.ran.fftSize = 1024; this.rsrc.connect(this.ran); this._loop(); } catch (e) { console.warn(e); } }
  setVolume(v) { this.vol = clamp(v); if (this.el) this.el.volume = this.vol; }
  _loop() { if (this._run) return; this._run = true; const b = new Float32Array(1024), lv = (an, out) => { if (!an) return 0; an.getFloatTimeDomainData(b.length === an.fftSize ? b : b.subarray(0, Math.min(1024, an.fftSize))); an.getByteFrequencyData(out); let s = 0; for (let i = 0; i < 1024; i++) s += b[i] * b[i]; return clamp(Math.sqrt(s / 1024) * 5); };
    const step = () => { if (!this.an && !this.ran) { this._run = false; return; } const a = this.on_ || this.users ? lv(this.an, this.wave) : 0; this.level = Math.max(a, this.level * .86); const r = this.partnerOn ? lv(this.ran, this.remoteWave) : 0; this.remoteLevel = Math.max(r, this.remoteLevel * .86); const t = this.partnerTalking; if (t !== this._pt) { this._pt = t; this.emit('talk', t); } requestAnimationFrame(step); }; step(); }
}
export const voice = new Voice();
