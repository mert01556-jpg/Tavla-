// Yedek ses hattı: doğrudan WebRTC yolu yokken sesi oyunun şifreli aracı kanalından geçirir.
//   mikrofon → [capture worklet, 60 ms] → [işçi: konuşma kapısı + Opus kodlayıcı, 180 ms paket] → link.voiceTx
//   link 'voice' → [işçi: Opus çözücü] → [playout worklet: titreşim tamponu 200–500 ms] → out (GainNode)
// Kodlama, çözme ve çalma ana iş parçacığından bağımsızdır: 3B oyun takılsa bile ses kesilmez.
// Paket (base64): [sürüm=1][bayrak: 1 söz başı, 2 söz sonu][sıra u32] ([uzunluk u16][opus karesi])*

/* eslint-disable no-undef */
function captureWorklet() { // 48 kHz mono örnekleri 60 ms'lik parçalara toplar
  registerProcessor('duo-cap', class extends AudioWorkletProcessor {
    constructor() { super(); this.b = new Float32Array(2880); this.n = 0; this.on = false; this.port.onmessage = e => { if (e.data.port) this.out = e.data.port; else { this.on = !!e.data.on; this.n = 0; } }; }
    process(i) { const x = i[0]?.[0]; if (!this.on || !x || !this.out) return true; for (let k = 0; k < x.length; k++) { this.b[this.n++] = x[k]; if (this.n === 2880) { this.out.postMessage(this.b, [this.b.buffer]); this.b = new Float32Array(2880); this.n = 0; } } return true; }
  });
  registerProcessor('duo-play', class extends AudioWorkletProcessor {
    constructor() {
      super(); this.q = []; this.n = 0; this.r = 0; this.on = false; this.end = true; this.wait = 0; this.target = 12000; this.under = 0; this.g = 0; this.kill = 0; this.last = 0; this.tick = 0; this.played = 0;
      const rx = e => { const d = e.data; if (d instanceof Float32Array) { this.q.push(d); this.n += d.length; } else if (d.port) d.port.onmessage = rx; else if (d.c === 'start') { this.end = false; } else if (d.c === 'end') this.end = true; else if (d.c === 'flush') this.kill = 1; }; this.port.onmessage = rx;
    }
    process(_, outs) {
      const o = outs[0][0], N = o.length;
      if (!this.on) { if (this.n > 0 && !this.kill) { this.wait += N; if (this.n >= this.target || this.end || this.wait >= this.target) { this.on = true; this.wait = 0; } } else this.wait = 0; }
      if (this.on && !this.kill) {
        if (this.n > 72000) while (this.n > this.target && this.q.length > 1) { this.n -= this.q.shift().length; this.r = 0; } // 1,5 sn'den fazla biriktiyse güncele atla
        const rate = this.n > this.target + 16800 ? 1.08 : this.n > this.target + 8400 ? 1.04 : 1;
        for (let i = 0; i < N; i++) {
          const b = this.q[0]; if (!b) { this.on = false; this.n = 0; this.r = 0; if (this.end) this.target = Math.max(9600, this.target - 480); else { this.under++; this.target = Math.min(24000, this.target + 2880); } for (; i < N; i++) o[i] = this.last *= .97; this.g = 0; break; }
          const k = this.r | 0, f = this.r - k, a = b[k], c = k + 1 < b.length ? b[k + 1] : this.q[1] ? this.q[1][0] : a; this.g = Math.min(1, this.g + .004); o[i] = this.last = (a + (c - a) * f) * this.g; this.r += rate; this.n -= rate; if (this.r >= b.length) { this.r -= b.length; this.q.shift(); }
        } this.played += N;
      } else { for (let i = 0; i < N; i++) o[i] = this.last *= .985; if (this.kill) { this.kill = 0; this.q = []; this.n = 0; this.r = 0; this.on = false; this.end = true; this.g = 0; } }
      if ((this.tick += N) >= 24000) { this.tick = 0; this.port.postMessage({ on: this.on, buf: Math.round(this.n / 48), target: this.target / 48, under: this.under, played: this.played }); }
      return true;
    }
  });
}
function codecWorker() {
  const FR = 2880, US = 60000; let enc, dec, play, on = false, ts = 0, seq = 0, floor = .004, hang = 0, pre = [], guard = 0, batch = [], ms = 0, first = false, last = -1, dts = 0, spurt = false, lp = 0;
  const cfgE = { codec: 'opus', sampleRate: 48000, numberOfChannels: 1, bitrate: 14000, opus: { frameDuration: US, application: 'voip', signal: 'voice', complexity: 5 } }, cfgD = { codec: 'opus', sampleRate: 48000, numberOfChannels: 1 };
  const fail = w => e => { postMessage({ err: w + ': ' + (e?.message || e) }); if (w === 'enc') enc = null; else dec = null; };
  const makeE = () => { enc = new AudioEncoder({ output: chunk, error: fail('enc') }); enc.configure(cfgE); ts = 0; }, makeD = () => { dec = new AudioDecoder({ output: pcm, error: fail('dec') }); dec.configure(cfgD); dts = 0; };
  function flush(end) {
    if (!batch.length && !end) return; let n = 6; for (const b of batch) n += 2 + b.length; const u = new Uint8Array(n); u[0] = 1; u[1] = (first ? 1 : 0) | (end ? 2 : 0); new DataView(u.buffer).setUint32(2, ++seq); let p = 6; for (const b of batch) { u[p] = b.length >> 8; u[p + 1] = b.length & 255; u.set(b, p + 2); p += 2 + b.length; }
    let s = ''; for (const b of u) s += String.fromCharCode(b); postMessage({ tx: btoa(s), ms }); batch = []; ms = 0; first = false;
  }
  // İlk paket hemen çıkar (söz başı gecikmesin), sonrakiler 180 ms'de bir
  function chunk(c) { const b = new Uint8Array(c.byteLength); c.copyTo(b); batch.push(b); ms += (c.duration || US) / 1000; if (ms >= (first ? 110 : 175)) flush(false); }
  const encode = f => { if (!enc || enc.state === 'closed') makeE(); if (enc.encodeQueueSize > 6) return; const a = new AudioData({ format: 'f32', sampleRate: 48000, numberOfFrames: FR, numberOfChannels: 1, timestamp: ts, data: f }); ts += US; enc.encode(a); a.close(); };
  /** Konuşma kapısı: ortam gürültüsünü öğrenir, sessizlikte hiçbir şey göndermez */
  function mic(f) {
    if (!on) return; let s = 0; for (let i = 0; i < f.length; i++) { lp += (f[i] - lp) * .016; const v = f[i] - lp; s += v * v; } const r = Math.sqrt(s / f.length);
    floor = r < floor ? floor * .6 + r * .4 : Math.min(.02, floor * 1.012 + 1e-6); const go = r > Math.max(.004, floor * 2.4) * (guard > Date.now() ? 3.2 : 1);
    if (go) { if (!hang) { first = true; for (const q of pre) encode(q); pre = []; postMessage({ talk: true }); } hang = 7; } // 420 ms kuyruk
    if (hang) { encode(f); if (!--hang) { postMessage({ talk: false }); setTimeout(() => !hang && flush(true), 45); } } else { pre.push(f); if (pre.length > 1) pre.shift(); }
  }
  function pcm(a) { const f = new Float32Array(a.numberOfFrames); a.copyTo(f, { planeIndex: 0, format: 'f32-planar' }); a.close(); play?.postMessage(f, [f.buffer]); }
  function rx(b64) {
    const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); if (u.length < 6 || u[0] !== 1) return; const n = new DataView(u.buffer).getUint32(2);
    if (n <= last && last - n < 200) return; postMessage({ got: n, gap: last < 0 ? 0 : Math.max(0, n - last - 1) }); last = n; if (!dec || dec.state === 'closed') makeD(); if (dec.decodeQueueSize > 40) return;
    if (u[1] & 1 || !spurt) { play?.postMessage({ c: 'start' }); spurt = true; }
    for (let p = 6; p + 2 <= u.length;) { const l = u[p] << 8 | u[p + 1]; p += 2; if (!l || p + l > u.length) break; dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: dts, data: u.subarray(p, p + l) })); dts += US; p += l; }
    if (u[1] & 2) { spurt = false; setTimeout(() => !spurt && play?.postMessage({ c: 'end' }), 60); }
  }
  onmessage = async e => {
    const d = e.data; try {
      if (d.init) { const a = await AudioEncoder.isConfigSupported(cfgE), b = await AudioDecoder.isConfigSupported(cfgD); d.cap.onmessage = m => { try { mic(m.data); } catch (x) { fail('enc')(x); } }; play = d.play; postMessage({ ready: !!(a.supported && b.supported) }); }
      else if ('on' in d) { if (on && !d.on) { hang = 0; pre = []; if (batch.length || ms) flush(true); } on = d.on; }
      else if (d.rx) rx(d.rx); else if (d.guard) guard = Date.now() + d.guard; else if (d.reset) { last = -1; spurt = false; }
    } catch (x) { fail(d.rx ? 'dec' : 'enc')(x); }
  };
}

const src = f => URL.createObjectURL(new Blob([`(${f})()`], { type: 'text/javascript' }));
export class RelayCodec {
  static get supported() { return typeof AudioEncoder !== 'undefined' && typeof AudioDecoder !== 'undefined' && typeof AudioWorkletNode !== 'undefined' && typeof Worker !== 'undefined'; }
  /** ac: 48 kHz AudioContext. onpacket(b64), oninfo({talk|got|on,buf,under…}) */
  constructor(ac, onpacket, oninfo) { this.ac = ac; this.ready = false; this.sending = false; this.out = ac.createGain(); this.onpacket = onpacket; this.oninfo = oninfo; this.stats = { tx: 0, bytes: 0, rx: 0, gap: 0, buf: 0, under: 0, played: 0 }; }
  async init() {
    const ac = this.ac, u1 = src(captureWorklet), u2 = src(codecWorker); await ac.audioWorklet.addModule(u1); URL.revokeObjectURL(u1);
    const cap = this.cap = new AudioWorkletNode(ac, 'duo-cap', { numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1], channelCount: 1, channelCountMode: 'explicit' }), play = this.play = new AudioWorkletNode(ac, 'duo-play', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [1] });
    const mute = this.mute = ac.createGain(); mute.gain.value = 0; cap.connect(mute).connect(ac.destination); play.connect(this.out); play.port.onmessage = e => { Object.assign(this.stats, e.data); this.oninfo?.(e.data); };
    const a = new MessageChannel(), b = new MessageChannel(), w = this.w = new Worker(u2); cap.port.postMessage({ port: a.port1 }, [a.port1]); play.port.postMessage({ port: b.port1 }, [b.port1]);
    const ok = await new Promise(res => { const t = setTimeout(() => res(false), 6000); w.onerror = e => { console.warn('ses işçisi', e.message); res(false); }; w.onmessage = e => { const d = e.data; if ('ready' in d) { clearTimeout(t); res(d.ready); } else if (d.tx) { this.stats.tx++; this.stats.bytes += d.tx.length; this.onpacket(d.tx); } else { if (d.got) { this.stats.rx++; this.stats.gap += d.gap; } if (d.err) console.warn('ses kodlayıcı', d.err); this.oninfo?.(d); } }; w.postMessage({ init: 1, cap: a.port2, play: b.port2 }, [a.port2, b.port2]); });
    URL.revokeObjectURL(u2); this.ready = ok; if (!ok) this.close(); else this.src?.connect(cap); return ok;
  }
  /** Mikrofon düğümünü bağla (null = çöz) */
  source(node) { if (this.src === node) return; try { this.src?.disconnect(this.cap); } catch {} this.src = node; if (node && this.ready) node.connect(this.cap); }
  send(on) { on = !!on && this.ready; if (on === this.sending) return; this.sending = on; this.cap?.port.postMessage({ on }); this.w?.postMessage({ on }); }
  rx(b64) { if (this.ready) this.w.postMessage({ rx: b64 }); }
  /** Partnerin sesi çalarken kapıyı sıkılaştır: kendi hoparlörümüzden dönen yankı geri gitmesin */
  guard(ms) { if (this.ready) this.w.postMessage({ guard: ms }); }
  /** Tampondakini yumuşakça at (doğrudan yola geçince) */
  flush() { this.play?.port.postMessage({ c: 'flush' }); }
  reset() { this.w?.postMessage({ reset: 1 }); this.flush(); }
  close() { this.ready = false; this.w?.terminate(); this.w = null; for (const n of [this.cap, this.play, this.mute]) n?.disconnect(); }
}
