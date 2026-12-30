// SES HATTI: iki telefon da uygulamadayken birbirini hep duyar (menüler + bütün oyunlar). Tek izin, tek mikrofon akışı.
//
// voice.state    'off'    hat yok (partner yok / uygulama arkada / telefon görüşmesi)     'ask'   izin bekliyor
//                'denied' izin kapalı     'live' açık, doğrudan yol     'relay' açık, şifreli yedek hat
//                'muted'  kullanıcı susturdu     'room' “Yan yanayız”: uğultu olmasın diye iki telefon da susuk
// voice.enabled  mikrofon şu an partnere gidiyor mu (live | relay)          voice.path  'direct' | 'relay' | null
// voice.toggle(v?) → Promise<bool>  tek dokunuş sustur/aç; izin gerekiyorsa sorar, verilmezse hata fırlatır
// voice.setRoom(v)  “Yan yanayız” (ortak kayıt 'sameRoom' {v, at}, 6 saat sonra kendiliğinden biter)      voice.room
// voice.openPanel()  ses paneli (yan yana, kendiliğinden açılma, partner sesi)      voice.askPermission()  izin açıklaması
// voice.partnerOn / partnerWhy ('mute'|'room'|'ask'|'denied'|'bg'|null) / partnerTalking / talking
// voice.level / remoteLevel 0..1,  voice.wave / remoteWave (Uint8Array 128: frekans)     voice.quality {bars 0..4, label, path}
// Oyunlar için:  const s = await voice.openMic({music, hold}); … voice.analyser (fftSize 2048) … voice.releaseMic({music, hold})
//    music: gürültü bastırma ve otomatik kazanç kapanır (şarkı, perde)     hold: bu sırada sesin partnere gitmez (sesli not kaydı)
//    releaseMic'e openMic'teki seçeneklerin aynısı verilir. Hat açıkken de mikrofon ortaktır, ikinci kez izin istenmez.
// voice.partnerCall  partner telefonla görüşüyor (hat o bitince kendiliğinden açılır), olay 'call'
// Olaylar: 'change' (durum, partner, yol, kalite)   'state' (yeni, eski)   'talk' (partner konuşuyor mu; müzik buna göre kısılır)
// Ayar: local 'voiceAuto' (varsayılan açık; ?dev'de kapalı, ?dev&ses ile açık), local 'volVoice' 0..1. Arayüz: voice-ui.js
import { Emitter, clamp } from './util.js';
import { session } from './session.js';
import { local, store } from './store.js';
import { RelayCodec } from './voice-relay.js';

const N = globalThis.DuoNative, ROOM_MS = 6 * 36e5, MUTE_KEEP = 3 * 36e5, now = () => Date.now(), q = new URLSearchParams(location.search);
const AUTO = !q.has('dev') || q.has('ses');
const BASE = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: { ideal: 1 } };
// 'ideal' yazınca Chrome gürültü bastırmayı kapatmak için yankı önlemeyi de kapatıyor; şarkıda hoparlör açıkken yankı şart → exact
const RAW = { echoCancellation: { exact: true }, noiseSuppression: { exact: false }, autoGainControl: { exact: false }, channelCount: { ideal: 1 } };
const LABEL = { 4: 'Net hat', 3: 'İyi hat', 2: 'Zayıf hat', 1: 'Zayıf hat', 0: 'Hat yok' };

class Voice extends Emitter {
  constructor() {
    super(); this.level = 0; this.remoteLevel = 0; this.wave = new Uint8Array(128); this.remoteWave = new Uint8Array(128); this.el = null; this.vol = local.get('volVoice', 1);
    this.on_ = false; this.users = 0; this.raw = 0; this.holds = 0; this.perm = null; this.state = 'off'; this.path = null; this.quality = { bars: 0, label: LABEL[0], path: null }; this.partnerOn = false; this.partnerWhy = null; this.held = false; this.err = null; this._pt = false; this._pu = 0; this._mu = 0; this._bad = 0;
    this.muted = !this.auto || now() - local.get('voiceMute', 0) < MUTE_KEEP; // yeniden açılışta susturma korunur, saatler sonra unutulup kalmaz
    session.on('stream', s => this._remote(s)); session.on('link', l => this._link(l)); if (session.link) this._link(session.link);
    session.on('online', () => { this._bg = false; this._tell(true); this._sync(); }); session.on('offline', () => { this.remoteLevel = 0; this.partnerOn = false; this.partnerWhy = null; this.partnerCall = false; this.peerRelay = undefined; this._sync(); });
    session.on('rtc', v => { if (v) this.relay?.flush(); this._route(); }); session.on('unpaired', () => this._sync()); session.on('paired', () => { this.muted = !this.auto; local.set('voiceMute', 0); this._sync(); }); // eşleşmeyi kaldırırken kapanan mikrofon yeni eşleşmede susuk başlamasın
    session.on('partner', () => this.emit('change'));
    session.onMsg('mic', v => { this.partnerOn = v === true || v === 1; if (this.partnerOn) this.partnerWhy = null; this.emit('change'); });
    session.onMsg('vx', d => { if (!d || typeof d !== 'object') return; this.partnerWhy = typeof d.why === 'string' ? d.why : null; this.peerRelay = !!d.relay; this._bg = d.why === 'bg'; if (!!this.partnerCall !== !!d.call) { this.partnerCall = !!d.call; this.emit('call', this.partnerCall); } if (d.hi) this._tell(false); this._sync(); });
    local.on('voiceAuto', v => { this.muted = !v; local.set('voiceMute', 0); this._sync(); }); local.on('volVoice', v => this.setVolume(v)); store.on('sameRoom', (v, remote) => { this._roomWas = this.room; this._sync(); if (remote) this.emit('room', this.room); });
    document.addEventListener('visibilitychange', () => this._visible()); addEventListener('pageshow', () => this._visible()); addEventListener('pagehide', () => { this._close(true); });
    for (const ev of ['pointerup', 'click', 'keydown']) addEventListener(ev, () => { if (this.ac && this.ac.state === 'suspended' && !document.hidden) this.ac.resume().catch(() => {}); if (this.el?.paused && this.el.srcObject) this.el.play().catch(() => {}); }, { capture: true, passive: true });
    globalThis.__duoAudio = m => this._native(String(m)); this._roomWas = this.room; setInterval(() => this._tick(), 250);
    import('./voice-ui.js').then(m => { this.ui = m.voiceUI(this); }).catch(e => console.warn('ses arayüzü', e));
  }
  get auto() { return !!local.get('voiceAuto', AUTO); }
  get enabled() { return this.state === 'live' || this.state === 'relay'; }
  /** Benim tarafım hazır, hat yalnız partner yok ya da uygulaması arkada diye bekliyor */
  get waiting() { const w = this._why(); return (w === 'gone' || w === 'away') && !this.muted && !this.room && this.perm !== 'denied' && this.perm !== 'none'; }
  get room() { const r = store.get('sameRoom'); return !!r?.v && now() - r.at < ROOM_MS; }
  /** Partner şu an konuşuyor mu (kelime aralarında titremez) */
  get partnerTalking() { return this.partnerOn && performance.now() < this._pu; }
  get talking() { return this.enabled && performance.now() < this._mu; }
  /** Yerel mikrofonun AnalyserNode'u (fftSize 2048) */
  get analyser() { return this.an; }
  setVolume(v) { this.vol = clamp(+v || 0); this._out(); }

  // ---------- kullanıcı kararları ----------
  /** v verilmezse tersine çevirir. true: ses gidiyor ya da partner gelince gidecek */
  async toggle(v = !this.enabled && !this.waiting) {
    if (!v) { this.muted = true; local.set('voiceMute', now()); await this._sync(); return false; }
    this.muted = false; local.set('voiceMute', 0); if (this.room) this.setRoom(false);
    await this._perm(); if (this.perm !== 'granted') { if (this.perm === 'prompt' && !local.get('voiceSeen') && this.ui) { if (!await this.askPermission()) return false; } else await this._request(); }
    await this._sync(); return this.enabled || this.waiting;
  }
  setRoom(v) { store.set('sameRoom', { v: !!v, at: now() }); if (!v) { this.muted = false; local.set('voiceMute', 0); } this._sync(); }
  askPermission() { return this.ui ? this.ui.ask() : this._request().then(() => true); }
  openPanel() { this.ui?.panel(); }

  // ---------- izin ----------
  async _perm() { let p = null; try { p = N?.micPermission?.() || null; } catch {} if (!p) try { p = (await navigator.permissions.query({ name: 'microphone' })).state; } catch {} if (this.perm === 'none' && p !== 'denied') p = 'none'; return this.perm = p || this.perm || 'prompt'; }
  /** Sistem iznini iste (tek seferlik açılış). Reddedilirse hata fırlatır. */
  async _request() { this._tried = true; try { await this._get(); this.perm = 'granted'; this.err = null; local.set('voiceSeen', true); } catch (e) { this._fail(e); throw e; } finally { if (!this.users && !this.on_) this._later(); this._sync(); } }
  _fail(e) { this.err = e?.name || 'Error'; if (this.err === 'NotAllowedError' || this.err === 'SecurityError') { this.perm = 'denied'; this._tried = true; local.set('voiceSeen', true); } else if (this.err === 'NotFoundError') this.perm = 'none'; this._retry = performance.now() + Math.min(20000, 1500 * 1.8 ** this._bad++); }

  // ---------- mikrofon ----------
  _ac() { if (this.ac) return this.ac; const C = globalThis.AudioContext || globalThis.webkitAudioContext; try { this.ac = new C({ sampleRate: 48000, latencyHint: 'interactive' }); } catch { this.ac = new C(); } return this.ac; }
  /** Ham ses mi isteniyor? Kip, onu isteyen bırakana kadar sürer; başka kayıt sürerken akış değiştirilmez */
  get _raw() { return !!this.raw || !!this.stream && this._isRaw && this.users > 0; }
  _alive() { return this.stream?.getAudioTracks()[0]?.readyState === 'live'; }
  /** Tek mikrofon akışı; aynı anda kaç yerden istenirse istensin bir kez açılır. Kip (konuşma ⇄ ham) değişince yeni akış açılıp eskisinin yerine geçer: açık akışta applyConstraints işe yaramıyor. */
  async _get() {
    if (this._alive() && this._isRaw === this._raw) return this.stream;
    return this._opening ||= (async () => {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('mikrofon yok'), { name: 'NotFoundError' });
      const raw = this._raw, old = this._alive() ? this.stream : null; let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: raw ? RAW : BASE }).catch(e => { if (raw && e?.name === 'OverconstrainedError') return navigator.mediaDevices.getUserMedia({ audio: { ...BASE, noiseSuppression: false, autoGainControl: false } }); throw e; }); } catch (e) { if (old && this.stream === old) { this._isRaw = raw; return old; } throw e; }
      if (old && this.stream !== old) { s.getTracks().forEach(t => t.stop()); if (this.stream) return this.stream; throw Object.assign(new Error('kapandı'), { name: 'AbortError' }); } // değişim sürerken hat kapandı
      const t = s.getAudioTracks()[0]; this.stream = s; this._isRaw = raw; this._bad = 0; this.perm = 'granted'; this.err = null; if (!old) try { N?.voiceMode?.(true); } catch {}
      t.addEventListener('ended', () => { if (this.stream !== s) return; this._drop(); this._retry = performance.now() + 400; this._sync(); }); // başka uygulama aldı, kulaklık çıktı…
      const ac = this._ac(); if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(r => setTimeout(r, 600))]);
      if (this.stream !== s) { s.getTracks().forEach(t => t.stop()); throw Object.assign(new Error('kapandı'), { name: 'AbortError' }); }
      const was = this.src; this.src = ac.createMediaStreamSource(s); if (!this.an) { this.an = ac.createAnalyser(); this.an.fftSize = 2048; this.an.smoothingTimeConstant = .7; } this.src.connect(this.an); this.relay?.source(this.src); try { was?.disconnect(); } catch {} this._loop();
      if (old) { this._route(); old.getTracks().forEach(t => t.stop()); } if (document.hidden) setTimeout(() => document.hidden && this._visible(), 1500); return s;
    })().finally(() => { this._opening = null; this._later(); if (this._alive() && this._isRaw !== this._raw) this._tune(); });
  }
  _drop() { const s = this.stream; this.stream = null; this.relay?.source(null); try { this.src?.disconnect(); } catch {} this.src = this.an = null; this.level = 0; this.wave.fill(0); s?.getTracks().forEach(t => t.stop()); if (s) try { N?.voiceMode?.(false); } catch {} }
  /** Kimse kullanmıyorsa mikrofonu kapat (force: oyun kullanıyor olsa bile) */
  _close(force) { if (this._opening && !force) return; if (force || (!this.users && !this.on_)) this._drop(); }
  _later() { clearTimeout(this._cl); if (this.users || this.on_) return; this._cl = setTimeout(() => this._close(), 300); }
  async openMic(o = {}) {
    this.users++; if (o.music) this.raw++; if (o.hold) { this.holds++; this._route(); }
    try { let s = await this._get(); if (this._isRaw !== this._raw) s = await this._get(); return s; } catch (e) { this._fail(e); this.releaseMic(o); this._emit(); throw e; }
  }
  releaseMic(o = {}) { this.users = Math.max(0, this.users - 1); if (o.music) this.raw = Math.max(0, this.raw - 1); if (o.hold) { this.holds = Math.max(0, this.holds - 1); this._route(); } this._close(); this._tune(); }
  _tune() { if (this._alive() && !this._opening && this._isRaw !== this._raw) this._get().catch(e => console.warn('mikrofon kipi', e)); }

  // ---------- durum ----------
  /** Hat açık olmalı mı? Değilse nedeni */
  _why() { if (!session.paired || !session.online) return 'gone'; if (document.hidden) return 'bg'; if (this.held) return 'call'; if (this._bg) return 'away'; if (this.room) return 'room'; if (this.muted) return 'mute'; return null; }
  async _sync() {
    if (this._busy) { this._again = true; return this._busy; }
    this._busy = (async () => { do {
      this._again = false; const why = this._why(); if (why !== 'gone' && why !== 'away') clearTimeout(this._gr), this._gr = 0;
      if (!why) {
        if (this.on_ && this.stream) { /* sürüyor */ } else {
          this.on_ = false; if (this.perm !== 'granted') await this._perm(); if (this._why()) { this._again = true; continue; }
          // Daha önce evet demişse (tek seferlik izin süresi dolmuş olabilir) sistem penceresi bir kez doğrudan açılır
          const may = this.perm === 'granted' || this.perm === 'prompt' && local.get('voiceSeen') && !this._tried; if (may && performance.now() >= (this._retry || 0)) { if (this.perm === 'prompt') this._tried = true; try { this.on_ = true; await this._get(); } catch (e) { this.on_ = false; this._fail(e); } if (this._why()) this._again = true; }
        }
      } else if (this.on_ || this.stream) { // kısa kopmada mikrofonu açıp kapatma (Android'de ses yolu zıplar); ses zaten hiçbir yere gitmiyor
        if (why === 'gone' || why === 'away') { if (!this._gr) this._gr = setTimeout(() => { this._gr = 0; const w = this._why(); if (w) { this.on_ = false; this._close(); this._emit(); } }, 4000); }
        else { this.on_ = false; this._close(why === 'bg' || why === 'call'); }
      }
    } while (this._again); })(); try { await this._busy; } finally { this._busy = null; } this._route(); this._emit();
  }
  _calc() { const w = this._why(); if (w === 'room') return 'room'; if (w === 'mute') return 'muted'; if (w) return 'off'; if (this.on_ && this.stream) return this.path === 'relay' ? 'relay' : 'live'; return this.perm === 'denied' || this.perm === 'none' ? 'denied' : this.perm === 'granted' ? 'off' : 'ask'; }
  _emit() {
    const s = this._calc(), old = this.state; this.state = s; this._out(); this._tell(); const sig = [s, this.path, this.partnerOn, this.partnerWhy, this.quality.bars, this.room, this.perm].join(); if (s !== old) this.emit('state', s, old); if (sig !== this._sig) { this._sig = sig; this.emit('change'); }
  }
  /** Partnere mikrofon durumu. İlk sürüm yalnız 'mic' (bool) anlar. */
  _tell(hi) { if (!session.online) return; const on = this.enabled, w = this._why(), why = on ? null : w === 'bg' || w === 'call' ? 'bg' : w || (this.state === 'denied' ? 'denied' : this.state === 'ask' ? 'ask' : null), sig = on + '|' + why + '|' + !!this.relayOk + this.held; if (hi === undefined && sig === this._told) return; this._told = sig; session.send('mic', on); session.send('vx', { why: why === 'away' ? null : why, relay: this.relayOk ? 1 : 0, hi: hi ? 1 : 0, call: this.held ? 1 : undefined }); }
  _visible() {
    if (document.hidden) { if (this._opening) return; this._close(true); this._sync(); this.ac?.suspend().catch(() => {}); return; }
    this._retry = 0; this._bad = 0; this.ac?.resume().catch(() => {}); if (this.perm === 'none') this.perm = null; this._perm().then(() => { if (this.users && !this.stream) this._get().catch(e => this._fail(e)); this._sync(); });
  }
  /** Android: 'loss' (telefon görüşmesi), 'gain', 'route:speaker|bt|wired' */
  _native(m) { if (m === 'loss' || m === 'gain') { this.held = m === 'loss'; if (this.held) this._close(true); this._sync(); } else if (m.startsWith('route:')) { this.route = m.slice(6); this.emit('change'); } }

  // ---------- yollar: doğrudan (WebRTC) ⇄ yedek (Opus + şifreli aracı) ----------
  _link(l) { l.on('voice', b => { if (!this._deaf()) this.relay?.rx(b); }); l.on('peer', () => this.relay?.reset()); this._lk = l; this._sent = undefined; }
  get relayOk() { return RelayCodec.supported && this._rel !== false; }
  /** Yedek hat ilk gerektiğinde kurulur */
  _relayInit() { if (this.relay || this._rel === false || !RelayCodec.supported) return; const r = new RelayCodec(this._ac(), b => { const l = session.link; if (this.path === 'relay' && l) l.voiceTx(b).then(ok => { if (!ok) this.dropped = (this.dropped || 0) + 1; }); }, d => { if ('under' in d) this._ru = d; }); this.relay = r; r.init().then(ok => { if (!ok) { this._rel = false; this.relay = null; } else { r.out.connect(this._ran()); r.out.connect(this.ac.destination); if (this.src) r.source(this.src); this._loop(); } this._out(); this._route(); this._emit(); }).catch(e => { console.warn('yedek ses hattı', e); this._rel = false; this.relay = null; this._emit(); }); }
  _route() {
    const l = session.link, on = session.online && l, p = !on ? null : l.direct ? 'direct' : this.relayOk && this.peerRelay ? 'relay' : null; if (on && !l.direct && !document.hidden && this._why() !== 'room') this._relayInit();
    const was = this.path; this.path = p; const go = this.on_ && !!this.stream && !this.holds && !this._why(), t = go && p !== 'relay' ? this.stream.getAudioTracks()[0] : null; session.mic = t; // aynı ses iki yoldan gitmesin
    if (l && this._sent !== t) { this._sent = t; l.setMic(t); } this.relay?.send(go && p === 'relay'); if (p !== was) this._emit();
  }
  _deaf() { return document.hidden || this.held || this.room; }
  _ran() { if (!this.ran) { this.ran = this._ac().createAnalyser(); this.ran.fftSize = 2048; this.ran.smoothingTimeConstant = .7; } return this.ran; }
  _remote(s) { // <audio> üzerinden çalınır: tarayıcının yankı önleyicisi bu yolu referans alır
    this.el ||= Object.assign(new Audio(), { autoplay: true }); this.el.srcObject = s; this._out(); this.el.play().catch(() => {});
    try { const ac = this._ac(); ac.resume().catch(() => {}); this.rsrc?.disconnect(); this.rsrc = ac.createMediaStreamSource(s); this.rsrc.connect(this._ran()); this._loop(); } catch (e) { console.warn(e); }
  }
  _out() { const v = this._deaf() ? 0 : this.vol * (performance.now() < (this._soft || 0) ? .12 : 1); if (this.el) { this.el.volume = v; this.el.muted = v === 0; } if (this.relay && this.ac) this.relay.out.gain.setTargetAtTime(v, this.ac.currentTime, .03); }

  // ---------- nabız ----------
  _tick() {
    const r = this.room; if (r !== this._roomWas) { this._roomWas = r; this._sync(); this.emit('room', r); } this._route(); if (this._soft && performance.now() > this._soft) { this._soft = 0; this._out(); }
    const w = this._why(); if (!w && !this.on_ && !this._busy && this.perm === 'granted' && performance.now() >= (this._retry || 0)) this._sync();
    if (this.users && !this.stream && !this._opening && !this.held && !document.hidden && this.perm === 'granted' && performance.now() >= (this._retry || 0)) this._get().catch(e => this._fail(e)); // oyun mikrofonu bekliyor
    const t = performance.now(); if (t - (this._qa || 0) > 2500) { this._qa = t; this._measure(); } if (this._loopOn && !document.hidden && t - (this._lt || 0) > 400) this._run = false, this._loop(); // rAF durduysa (arkadan dönüş) yeniden başlat
  }
  async _measure() {
    let b = 0; if (session.online) { if (this.path === 'direct') { const s = await session.link?.audioStats(), o = this._ls; this._ls = s; const got = s && o ? s.got - o.got : 0, lost = s && o ? Math.max(0, s.lost - o.lost) : 0, loss = got + lost > 10 ? lost / (got + lost) : 0, rtt = s?.rtt || session.rtt; b = loss > .12 || rtt > 700 ? 2 : loss > .04 || rtt > 320 ? 3 : 4; }
      else if (this.path === 'relay') { const u = (this._ru?.under || 0) - (this._lu || 0); this._lu = this._ru?.under || 0; b = u > 1 || session.rtt > 900 ? 1 : 2; } }
    const label = b && this.path === 'relay' ? 'Yedek hat' : LABEL[b]; if (b !== this.quality.bars || label !== this.quality.label || this.path !== this.quality.path) { this.quality = { bars: b, label, path: this.path }; this._emit(); }
  }
  _loop() {
    if (this._run) return; const me = this._run = {}; this._loopOn = true; const b = new Float32Array(1024), lv = (an, out) => { an.getFloatTimeDomainData(b); an.getByteFrequencyData(out); let s = 0; for (let i = 0; i < 1024; i++) s += b[i] * b[i]; return clamp(Math.sqrt(s / 1024) * 5); };
    let last = 0; const step = t => {
      if (this._run !== me) return; if (!this.an && !this.ran) { this._run = null; this._loopOn = false; return; } requestAnimationFrame(step); this._lt = performance.now(); if (t - last < 30) return; const k = Math.pow(.86, Math.min(6, (t - last) / 16.7)); last = t;
      const a = this.an ? lv(this.an, this.wave) : 0, r = this.ran && this.partnerOn && !this._deaf() ? lv(this.ran, this.remoteWave) : 0; this.level = Math.max(a, this.level * k); this.remoteLevel = Math.max(r, this.remoteLevel * k); if (!r && this.remoteWave[4]) this.remoteWave.fill(0);
      if (r > .055) { this._pu = this._lt + 650; if (this.path === 'relay') this.relay?.guard(350); } if (a > .055) this._mu = this._lt + 500; const p = this.partnerTalking; if (p !== this._pt) { this._pt = p; this.emit('talk', p); } this._echo(a, r);
    }; requestAnimationFrame(step);
  }

  // ---------- yan yana mısınız? ----------
  /** İki belirti: (1) iki telefonda aynı frekansta kilitlenen uğultu, (2) mikrofonumun partnerin gönderdiği sesi sürekli aynı biçimde duyması */
  _echo(a, r) {
    if (!this.enabled || !this.partnerOn || this.users) { this._ev = null; return; } const t = this._lt, E = this._ev ||= { t: 0, m: new Float64Array(140), r: new Float64Array(140), n: 0, h: 0, c: 0, a: .1, b: .1, chk: t };
    const peak = w => { let k = 0, s = 0; for (let i = 6; i < 128; i++) { s += w[i]; if (w[i] > w[k]) k = i; } return w[k] > 205 && w[k] - s / 122 > 75 && a > .12 && r > .12 ? k : -1; }, p1 = peak(this.wave), p2 = peak(this.remoteWave);
    if (p1 > 0 && Math.abs(p1 - p2) <= 1) { E.h ||= t; if (t - E.h > 1600) { E.h = 0; this._soft = t + 6000; this._out(); return this._near('howl'); } } else if (E.h && t - (E.hl || 0) > 250) E.h = 0; if (p1 > 0 && Math.abs(p1 - p2) <= 1) E.hl = t;
    // Yan yanayken iki mikrofon da ikinizi duyar: benim duyduğum her şey 0,1–1 sn sonra partnerden de gelir. Ses düzeyleri değil biçimi (log) kıyaslanır.
    // Uzaktayken kötü yankı önleme bunu taklit edemesin: kendi hoparlörümün sızıntısı ters yönde gecikir, partnerinki belirgin kısık döner (kazanç koşulu).
    E.a = Math.max(E.a || 0, a); E.b = Math.max(E.b || 0, r); if (t - E.t < 50) return; E.t = t; const lg = x => Math.log(Math.max(x, .015) / .015); if (E.n > 139) { E.m.copyWithin(0, 1); E.r.copyWithin(0, 1); E.n = 139; } E.m[E.n] = lg(E.a); E.r[E.n++] = lg(E.b); E.a = E.b = 0;
    if (E.n < 100 || t - E.chk < 1000) return; E.chk = t; const M = E.m, R = E.r, n = E.n; let best = 0, gain = 0, lag = 0;
    for (let L = 2; L <= 20; L++) {
      const k = n - L; let x = 0, y = 0, xx = 0, yy = 0, xy = 0, g = 0, gn = 0; for (let i = 0; i < k; i++) { const u = M[i], w = R[i + L]; x += u; y += w; xx += u * u; yy += w * w; xy += u * w; if (u > 1.9) { g += w - u; gn++; } }
      const va = xx / k - (x / k) ** 2, vb = yy / k - (y / k) ** 2; if (va < .2 || vb < .2 || gn < 12) continue; const c = (xy / k - x * y / k / k) / Math.sqrt(va * vb); if (c > best) { best = c; gain = g / gn; lag = L; }
    }
    E.best = best; E.gain = gain; const hit = best > .68 && gain > -1.5; E.c = !hit ? Math.max(0, E.c - 1) : Math.abs(lag - E.lag) <= 2 ? E.c + 1 : 1; if (hit) E.lag = lag; if (E.c >= 5) { E.c = 0; this._near('echo'); }
  }
  _near(why) { const t = now(); if (t < (local.get('nearNo', 0)) || t - (this._nearAt || 0) < 12e5 && why !== 'howl' || t - (this._nearAt || 0) < 15000) return; this._nearAt = t; this.emit('near', why); }
}
export const voice = new Voice();
