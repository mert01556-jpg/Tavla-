// Link: aynı anda birkaç yoldan (WebRTC, MQTT, BroadcastChannel) çerçeve taşır, güvenilirliği kendisi sağlar.
// Çerçeve = {i:oturum, f:karşı oturum, n:no, a:onay, q:[[seq,type,data]…], e:{kanal:[ver,obj]}, p:benimSaat, r:[onunSaati,bekleme]}
import { Emitter, uid, mono } from '../util.js';
import { deriveRoom } from './crypto.js';
import { MqttChannel, PeerChannel, BcChannel, DEFAULT_SIGNAL } from './signal.js';

const CHUNK = 2600;
/** Konuşma için Opus: tek kanal, sessizlikte susan (DTX), kayba dayanıklı. Karşının SDP'sine yazılır, çünkü gönderenin kodlayıcısını karşının fmtp satırı yönetir. */
const tune = sdp => { const pt = /a=rtpmap:(\d+) opus\/48000/i.exec(sdp)?.[1]; return pt ? sdp.replace(new RegExp(`a=fmtp:${pt} ([^\\r\\n]*)`), (m, v) => `a=fmtp:${pt} ` + v.split(';').filter(x => !/^(stereo|sprop-stereo|usedtx|useinbandfec|maxaveragebitrate)=/.test(x.trim())).concat('stereo=0', 'usedtx=1', 'useinbandfec=1', 'maxaveragebitrate=32000').join(';')) : sdp; };
const fp = sdp => (/a=fingerprint:\S+ (\S+)/.exec(sdp || '') || [])[1] || '';

export class Link extends Emitter {
  /** side 'A' = kurucu (host), 'B' = katılan */
  constructor({ secret, side, dev = false, signal, bot = null }) {
    super(); this.side = side; this.sid = uid(8); this.peer = null; this.signal = Object.assign({}, DEFAULT_SIGNAL, signal);
    this.connected = false; this.lastRx = 0; this.channels = []; this.rtcUp = false; this.rtt = 0; this.offset = 0; this.samples = []; this._sap = 0; this.closed = false; this.relayOnly = false;
    this._resetPeer();
    this._tick = setInterval(() => this.tick(), 33);
    this._init(secret, dev);
  }
  async _init(secret, dev) {
    this.room = await deriveRoom(secret); if (this.closed) return; const t = this.room.topic, add = c => { c.onmsg = s => this._sealed(s, c); c.onsignal = m => this._onPeerSig(m).catch(e => console.warn('peer', e)); c.onstate = () => { this._hello(); this.emit('channels'); }; this.channels.push(c); };
    if (dev) add(new BcChannel(t, this.side));
    else { for (const u of this.signal.mqtt) add(new MqttChannel(u, t, this.side)); for (const u of this.signal.peer) add(new PeerChannel(u, t, this.side)); }
    this.dev = dev; this._online = () => { for (const c of this.channels) c.poke(); if (this.pc && this.pc.connectionState !== 'connected') this._restart(); };
    addEventListener('online', this._online); this._vis = () => { if (!document.hidden && !this.connected) this._online(); }; document.addEventListener('visibilitychange', this._vis);
  }
  _resetPeer() { this.seq = 0; this.unacked = []; this.rxSeq = 0; this.eph = {}; this.rxEph = {}; this.fn = 0; this.parts = {}; this.echo = null; this.lastTx = 0; this.lastRelayTx = 0; this._vn = 0; this.quiet = 0; this.dcQuiet = 0; this._wr = -1e9; }

  // ---------- gönderme ----------
  /** Güvenilir, sıralı mesaj */
  send(type, data) {
    const s = JSON.stringify(data ?? null);
    if (s.length > CHUNK) { const id = uid(6), n = Math.ceil(s.length / CHUNK); for (let i = 0; i < n; i++) this._q('#part', [id, i, n, type, s.slice(i * CHUNK, (i + 1) * CHUNK)]); }
    else this._q(type, data ?? null);
    if (!this._fl) { this._fl = true; queueMicrotask(() => { this._fl = false; this.tick(true); }); }
  }
  _q(t, d) { this.unacked.push([++this.seq, t, d, 0]); }
  /** Geçici durum: yalnızca en yenisi önemli (konum vb.). Aradakiler atlanabilir. */
  state(ch, obj) { const e = this.eph[ch] ||= { v: 0 }; e.v++; e.o = obj; e.left = 3; }
  now() { return mono() + (this.side === 'B' ? this.offset : 0); }

  tick(flush) {
    if (this.closed || !this.room) return; const t = mono();
    const dt = Math.min(1200, t - (this._tt || t)); this._tt = t; this.quiet += dt; this.dcQuiet += dt; // sessizlik “uyanık” süreyle ölçülür: bu sayfa takıldıysa kuyrukta bekleyen çerçeveler okunmadan hat koptu sayılmaz
    if (this.connected && this.quiet > this._limit()) this._down();
    else if (this.rtcUp && (this.connected ? this.dcQuiet > 5000 && this.quiet < 1500 : this.dcQuiet > 9000)) this._rtcDead(); // doğrudan yol sustu ama yedekten duyuyoruz: oyun durmadan yedeğe geç, doğrudan yolu baştan kur
    if (!this.connected) this._blind(t);
    if (!this.peer) { if (t - (this._lh || 0) > 1500) this._hello(); return; }
    const rtc = this.rtcUp, gap = rtc || this.dev ? 30 : 110, since = t - (rtc ? this.lastTx : this.lastRelayTx);
    const rto = Math.max(rtc ? 130 : 450, this.rtt * 1.8 + 40);
    const need = flush && this.unacked.some(q => !q[3]) || Object.values(this.eph).some(e => e.left > 0) || this.unacked.some(q => t - q[3] > rto) || this._ackDue || since > (rtc && this.connected && (this.quiet > 900 || t - this._wr < 1500) ? 250 : 700); // karşı taraf susunca sık yokla: kısa kesintiden sonra ilk çerçeve hemen geçsin, kopma sanılmasın
    if (!need || since < (flush ? (rtc || this.dev ? 0 : 60) : gap - 4)) return;
    const f = { i: this.sid, f: this.peer, n: ++this.fn, a: this.rxSeq, p: Math.round(t * 100) / 100 };
    if (rtc && this.dcQuiet > 1300) f.w = 1; // “seni doğrudan yoldan duymuyorum, yedekten de yolla”
    if (this.echo) f.r = [this.echo[0], Math.round((t - this.echo[1]) * 100) / 100];
    let size = 0; const q = []; const cap = rtc ? 12000 : 6000;
    for (const u of this.unacked) { if (t - u[3] < rto) continue; const l = u.len ||= JSON.stringify(u[2]).length + 30; if (q.length && size + l > cap) break; size += l; u[3] = t; q.push(u.slice(0, 3)); if (q.length > 60) break; }
    if (q.length) f.q = q;
    let e; for (const c in this.eph) { const x = this.eph[c]; if (x.left > 0) { x.left--; (e ||= {})[c] = [x.v, x.o]; } } if (e) f.e = e;
    this._ackDue = false; this.lastTx = t; if (!rtc) this.lastRelayTx = t; this._raw(JSON.stringify(f));
  }
  _raw(s) {
    if (globalThis.__duoOffline) return;
    if (this.rtcUp && this.dc?.readyState === 'open') {
      const t = mono(); if ((this.dcQuiet > 1300 || t - this._wr < 1500) && t - this.lastRelayTx > 240) { this.lastRelayTx = t; this._relay('F' + s); } // doğrudan yol tekliyor: aynı çerçeve yedekten de gitsin (yineleneni alıcı ayıklar)
      if (this.dc.bufferedAmount < 262144) try { this.dc.send(s); return; } catch {} else return;
    }
    this._relay('F' + s);
  }
  /** Kaç ms “uyanık” sessizlik kopma sayılır? Ağın gittiği başka yerden de belliyse (ICE koptu, telefon çevrimdışı, aracılara bağlı değiliz) erken; yalnız sayfa/kanal susmuşsa sabırlı. */
  _limit() {
    if (this.dev && !this.signal.rtcInDev) return 8000; const off = navigator.onLine === false;
    if (this.rtcUp) { if (this.quiet > 2500) this._probe(); return off || this._netDead === this.pc || ['disconnected', 'failed'].includes(this.pc?.connectionState) ? 3000 : 5000; }
    return off || !this.channels.some(c => c.relay && c.up) ? 3500 : mono() - (this._rtcLost ?? -1e9) < 10000 ? 4500 : 7000;
  }
  /** Çerçeveler sustu: ağdan hiç paket geliyor mu? Sağlam hatta ICE yoklaması ve ses, karşı sayfa donsa bile ~2,5 sn'de bir paket getirir. */
  async _probe() {
    const t = performance.timeOrigin + performance.now() /* tarayıcının istatistik saati uykuda durur */, pc = this.pc; if (!pc || t - (this._pb || 0) < 300) return; this._pb = t; let last = 0; try { (await pc.getStats()).forEach(r => { if (r.type === 'candidate-pair' && r.lastPacketReceivedTimestamp > last) last = r.lastPacketReceivedTimestamp; }); } catch { return; }
    this._netDead = pc === this.pc && last && t - last > 3600 && this.quiet > 2500 ? pc : null;
  }
  _rtcDead() { if (!this.rtcUp) return; this.rtcUp = false; this.dcQuiet = 0; this.emit('rtc', false); this._restart(); }
  async _relay(s, all) { if (!this.room) return; const c = await this.room.seal(s); for (const ch of this.channels) if ((ch.relay || all) && !this.closed) ch.send(c); }

  // ---------- aracılı ses ----------
  /** Şifreli ses paketi. Yalnız en hızlı aracıdan ve yalnız kuyruk boşken gider; sıkışıkta düşer, oyun çerçevelerini asla bekletmez. → gitti mi */
  async voiceTx(s) {
    if (!this.peer || !this.connected || this.closed || globalThis.__duoOffline) return false;
    const t = mono(), up = this.channels.filter(c => c.relay && c.up), heard = up.filter(c => t - (c.rxAt || -1e9) < 5000).sort((a, b) => (a.lag || 0) - (b.lag || 0)), use = (heard.length ? heard.slice(0, 1) : up).filter(c => !(c.ws?.bufferedAmount > 1500));
    if (!use.length) return false; const c = await this.room.seal('V' + this.sid + s); let ok = false; if (!this.closed) for (const ch of use) ok = ch.send(c) !== false || ok; return ok;
  }
  /** Hangi aracı partneri daha çabuk getiriyor? (aynı çerçeve hepsinden gelir) */
  _via(ch, s) { const t = mono(); ch.rxAt = t; const n = +(/^.{0,60}?"n":(\d+)/.exec(s)?.[1] || 0); if (!n || n < this._vn) return; if (n > this._vn) { this._vn = n; this._vt = t; } ch.lag = (ch.lag || 0) * .8 + (t - this._vt) * .2; }
  /** Doğrudan yol şu an gerçekten akıyor mu (rtcUp kopmayı 5 sn sonra anlar, bu ~2 sn) */
  get direct() { return this.rtcUp && mono() - (this._dcRx || 0) < 2200 && !['disconnected', 'failed', 'closed'].includes(this.pc?.connectionState); }
  /** Gelen ses istatistiği (doğrudan yol): {got, lost, jitter, rtt} ya da null */
  async audioStats() { const pc = this.pc; if (!pc || !this.rtcUp) return null; try { const o = { got: 0, lost: 0, jitter: 0, rtt: 0 }; (await pc.getStats()).forEach(r => { if (r.type === 'inbound-rtp' && r.kind === 'audio') { o.got = r.packetsReceived || 0; o.lost = r.packetsLost || 0; o.jitter = r.jitter || 0; } else if (r.type === 'candidate-pair' && r.nominated && r.currentRoundTripTime) o.rtt = r.currentRoundTripTime * 1000; }); return o; } catch { return null; } }

  // ---------- alma ----------
  async _sealed(s, ch) {
    if (globalThis.__duoOffline || this.closed) return;
    const m = await this.room.open(s); if (!m || this.closed) return;
    if (m[0] === 'F') { this._via(ch, m); return this._frame(m.slice(1)); }
    if (m[0] === 'V') { if (m.slice(1, 9) === this.peer) this.emit('voice', m.slice(9)); return; }
    let o; try { o = JSON.parse(m.slice(1)); } catch { return; }
    if (m[0] === 'H') this._onHello(o); else if (m[0] === 'S' && o.to === this.sid && o.from === this.peer) this._onSignal(o);
  }
  _hello() { this._lh = mono(); this._relay('H' + JSON.stringify({ i: this.sid, see: this.peer, dev: this.dev || undefined }), true); }
  _onHello(o) {
    if (o.i === this.sid) return;
    if (this.peer !== o.i) { // yeni ya da yeniden başlamış partner
      if (this._old?.has(o.i)) return; // gecikmiş eski selam
      this._adopt(o.i); this._hello(); if (this.side === 'A') this._offer();
    } else if (o.see !== this.sid) this._hello();
    if (o.see === this.sid && this.dev) this._up();
  }
  _adopt(sid, keepRtc) {
    const had = this.peer; this._old ||= new Set(); if (had) this._old.add(had);
    this.peer = sid; this._resetPeer(); if (!keepRtc) this._closeRtc(); this.samples = []; if (this.connected) this._down(true); this.emit('peer', { restarted: !!had });
  }
  _frame(s) {
    let f; try { f = JSON.parse(s); } catch { return; }
    if (f.i !== this.peer || f.f !== this.sid) { if (f.f === this.sid && !this.peer) this._onHello({ i: f.i, see: this.sid }); return; }
    const t = mono(); this.lastRx = t; this.quiet = 0; this._netDead = null; if (f.w) this._wr = t; this._up();
    if (!this.echo || f.p > this.echo[0]) this.echo = [f.p, t];
    if (f.r) this._clock(f.r, f.p, t);
    if (f.a) while (this.unacked.length && this.unacked[0][0] <= f.a) this.unacked.shift();
    if (f.e) for (const c in f.e) { const [v, o] = f.e[c]; if (v > (this.rxEph[c] || 0)) { this.rxEph[c] = v; this.emit('state', c, o); } }
    if (f.q) { for (const [seq, type, data] of f.q) if (seq === this.rxSeq + 1) { this.rxSeq = seq; this._deliver(type, data); } this._ackDue = true; }
  }
  _deliver(type, data) {
    if (type === '#part') { const [id, i, n, t, s] = data, p = this.parts[id] ||= []; p[i] = s; if (i === n - 1) { delete this.parts[id]; try { this.emit('msg', t, JSON.parse(p.join(''))); } catch (e) { console.error(e); } } return; }
    this.emit('msg', type, data);
  }
  _clock([mine, held], theirs, t) {
    const rtt = Math.max(0, t - mine - held), of = theirs + rtt / 2 - t; this.samples.push([rtt, of]); if (this.samples.length > 40) this.samples.shift();
    if (this.samples.length > 3 && Math.abs(of - this.offset) > rtt + 400) { if (++this._sap > 3) { this._sap = 0; this.samples.splice(0, this.samples.length - 3); } } else this._sap = 0; // iki saatin farkı gerçekten değişti (karşı telefon uyudu ya da saatini elle değiştirdi): eski örnekler sonucu bozmasın
    const best = [...this.samples].sort((a, b) => a[0] - b[0]).slice(0, 5); const off = best.reduce((s, b) => s + b[1], 0) / best.length; this.rtt = best[0][0] * .3 + this.samples.slice(-8).reduce((s, b) => s + b[0], 0) / Math.min(8, this.samples.length) * .7;
    const d = off - this.offset; this.offset = this.samples.length < 6 || Math.abs(d) > 120 ? off : this.offset + Math.max(-1.5, Math.min(1.5, d));
  }
  _up() { if (!this.connected) { this.connected = true; this.lastRx = mono(); this.quiet = 0; this.dcQuiet = Math.min(this.dcQuiet, 2000); this.emit('up'); } }
  _down(quiet) {
    const live = !quiet && this.rtcUp && this.pc?.connectionState === 'connected' && this.dc?.readyState === 'open' && navigator.onLine !== false; // yol sağlam, karşı sayfa donmuş: doğrudan yolu yıkma, uyanınca aynı yoldan sürer (tick 9 sn'de yine de yeniler)
    this.connected = false; if (!quiet && !live) this.rtcUp = false; this._lh = 0; this.emit('down'); if (!this.dev && !quiet && !live) this._restart(); this._helloSoon();
  }
  _helloSoon() { clearInterval(this._hs); this._hs = setInterval(() => { if (this.connected || this.closed) clearInterval(this._hs); else { this._hello(); for (const c of this.channels) if (!c.up) c.poke(); } }, 2500); }

  // ---------- WebRTC ----------
  _pc() {
    if (this.pc) return this.pc; if (typeof RTCPeerConnection === 'undefined') return null;
    const pc = this.pc = new RTCPeerConnection({ iceServers: this.signal.ice }); this._pcAt = mono(); this._cands = []; this._pcid = this.side === 'A' ? uid(5) : null;
    pc.onicecandidate = e => e.candidate && this._sig({ c: e.candidate.toJSON() });
    pc.ontrack = e => { this.remoteStream = e.streams[0] || new MediaStream([e.track]); this.emit('stream', this.remoteStream); };
    pc.onconnectionstatechange = () => { if (pc !== this.pc) return; this.emit('channels'); if (pc.connectionState === 'failed') { this.rtcUp = false; this._restart(); } };
    const dc = this.dc = pc.createDataChannel('f', { negotiated: true, id: 7, ordered: false, maxRetransmits: 0 });
    dc.onopen = () => { if (pc !== this.pc) return; this.rtcUp = true; this.samples = []; this.lastRx = this._dcRx = mono(); this.quiet = this.dcQuiet = 0; this.emit('rtc', true); this.tick(true); };
    dc.onclose = () => { if (pc !== this.pc) return; if (this.rtcUp) this._rtcLost = mono(); this.rtcUp = false; this.emit('rtc', false); };
    dc.onmessage = e => { if (globalThis.__duoOffline) return; if (pc === this.pc) { this._dcRx = mono(); this.dcQuiet = 0; } this._frame(e.data); };
    return pc;
  }
  _sig(o) { if (this.peer) this._relay('S' + JSON.stringify({ ...o, id: this._pcid, from: this.sid, to: this.peer })); this._peerSig(o); }
  // --- PeerJS yolu: karşı tarafın kim olduğu bilinmeden de teklif gönderilebilir; kimlik ve parmak izi oda anahtarıyla mühürlenir ---
  async _peerSig(o) {
    const chs = this.channels.filter(c => c.signal && c.up); if (!chs.length || o.want) return; const id = this._pcid;
    if (o.c) { for (const c of chs) c.signal('CANDIDATE', { id, cand: o.c }); return; }
    const sdp = o.o || o.an, meta = { tag: await this.room.seal(JSON.stringify([this.sid, id, fp(sdp)])) }; if (this._pcid !== id) return;
    for (const c of chs) c.signal(o.o ? 'OFFER' : 'ANSWER', { id, sdp, meta });
  }
  async _onPeerSig(m) {
    if (this.closed || globalThis.__duoOffline) return; if (m.kind === 'CANDIDATE') return this._onSignal({ c: m.cand, id: m.id });
    if (!m.sdp || typeof m.meta?.tag !== 'string') return; let t; try { t = JSON.parse(await this.room.open(m.meta.tag)); } catch { return; } if (!t || t[1] !== m.id || t[2] !== fp(m.sdp) || this._old?.has(t[0])) return;
    if (m.kind === 'OFFER' && this.side === 'B') { if (this.peer !== t[0]) this._adopt(t[0]); if (!this.rtcUp) await this._onSignal({ o: m.sdp, id: m.id }); }
    else if (m.kind === 'ANSWER' && this.side === 'A' && m.id === this._pcid) { if (this.peer !== t[0]) this._adopt(t[0], true); await this._onSignal({ an: m.sdp, id: m.id }); }
  }
  /** MQTT'ye ulaşılamıyorsa: kurucu, PeerJS üzerinden düzenli teklif yollar */
  _blind(t) {
    if (this.dev || this.side !== 'A' || this.rtcUp || t - (this._bl || 0) < 3000 || !this.channels.some(c => c.signal && c.up)) return; this._bl = t;
    if (this.pc && t - this._pcAt < 14000) { if (this.pc.signalingState === 'have-local-offer' && this.pc.localDescription) this._peerSig({ o: this.pc.localDescription.sdp }); } else this._offer(true);
  }
  async _offer(blind) {
    if (this.dev && !this.signal.rtcInDev) return; if (this.side !== 'A' || (!this.peer && !blind)) return; this._closeRtc(); const pc = this._pc(); if (!pc) return;
    try {
      this.audioTx = pc.addTransceiver('audio', { direction: 'sendrecv' }); if (this.mic) await this.audioTx.sender.replaceTrack(this.mic);
      await pc.setLocalDescription(await pc.createOffer()); if (pc !== this.pc) return; const send = () => pc === this.pc && pc.signalingState === 'have-local-offer' && this._sig({ o: pc.localDescription.sdp });
      send(); let n = 0; const iv = setInterval(() => { if (pc !== this.pc || pc.signalingState !== 'have-local-offer' || n++ > 6) clearInterval(iv); else send(); }, 2500);
      clearTimeout(this._to); this._to = setTimeout(() => { if (pc === this.pc && !this.rtcUp && !this.closed) this._restart(); }, 20000);
    } catch (e) { console.warn('rtc', e); }
  }
  async _onSignal(o) {
    try {
      if (o.want) { if (this.side === 'A' && !this.rtcUp) this._restart(); return; }
      if (o.o) { if (this._pcid === o.id && this.pc) { if (this._ans) this._sig({ an: this._ans }); return; } this._closeRtc(); const pc = this._pc(); if (!pc) return; this._pcid = o.id; this._ans = null;
        await pc.setRemoteDescription({ type: 'offer', sdp: tune(o.o) }); if (pc !== this.pc) return; this.audioTx = pc.getTransceivers().find(t => t.receiver.track.kind === 'audio'); if (this.audioTx) { this.audioTx.direction = 'sendrecv'; if (this.mic) await this.audioTx.sender.replaceTrack(this.mic); }
        await pc.setLocalDescription(await pc.createAnswer()); this._ans = pc.localDescription.sdp; this._sig({ an: this._ans }); this._drain(pc, o.id); }
      else if (o.an) { const pc = this.pc; if (o.id === this._pcid && pc?.signalingState === 'have-local-offer' && this._anPc !== pc) { this._anPc = pc; /* aynı yanıt birkaç aracıdan art arda gelir: ilki işlenirken öbürleri beklemesin */ try { await pc.setRemoteDescription({ type: 'answer', sdp: tune(o.an) }); } catch (e) { this._anPc = null; throw e; } this._drain(pc, o.id); } }
      else if (o.c) { const pc = this.pc; if (pc?.remoteDescription && o.id === this._pcid) await pc.addIceCandidate(o.c).catch(() => {}); else (this._early ||= []).push([o.id, o.c]); if (this._early?.length > 80) this._early.splice(0, 40); }
    } catch (e) { console.warn('rtc sig', e); }
  }
  _drain(pc, id) { for (const [i, c] of this._early || []) if (i === id) pc.addIceCandidate(c).catch(() => {}); this._early = []; }
  _restart() { if (this.closed || (this.dev && !this.signal.rtcInDev)) return; const t = mono(); if (t - (this._lr || 0) < 4000) { clearTimeout(this._rr); this._rr = setTimeout(() => !this.rtcUp && this._restart(), 4500); return; } this._lr = t; if (this.side === 'A') this._offer(); else this._sig({ want: 1 }); }
  _closeRtc() { const pc = this.pc, had = this.rtcUp; this.pc = this.dc = this.audioTx = null; this.rtcUp = false; try { pc?.close(); } catch {} if (had) this.emit('rtc', false); }
  /** Mikrofon izini bağla (null = sustur) */
  async setMic(track) { this.mic = track; try { await this.audioTx?.sender.replaceTrack(track); } catch (e) { console.warn(e); } }

  get quality() { return !this.connected ? 'yok' : this.rtcUp ? 'doğrudan' : 'aracılı'; }
  close() { this.closed = true; clearInterval(this._tick); clearInterval(this._hs); clearTimeout(this._to); clearTimeout(this._rr); removeEventListener('online', this._online); document.removeEventListener('visibilitychange', this._vis); this._closeRtc(); for (const c of this.channels) c.close(); this.channels = []; this._m.clear(); }
}
