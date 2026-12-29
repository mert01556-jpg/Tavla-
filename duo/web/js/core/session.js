// Oturum: eşleşme, partner bilgisi, ortak kayıt eşitlemesi, uygulama mesajları.
import { Emitter, uid, hash } from './util.js';
import { local, store, blobs } from './store.js';
import { Link } from './net/link.js';
import { appVersion } from './native.js';

// Birlikte oynanabilirlik sürümü. İki telefonda aynı değilse oyunlar açılmaz, “ikiniz de güncelleyin” denir (surum.js). 1 = uygulama 1.x; oyunların ortak verisi uyumsuz değişince artır.
export const PROTO = 2;
class Session extends Emitter {
  constructor() { super(); this.link = null; this.online = false; this.status = 'off'; this._types = new Emitter(); this.dev = new URLSearchParams(location.search).has('dev'); this._wire(); }
  /** 'off' | 'waiting' | 'pairing' | 'online' | 'lost' */
  _st(s) { if (this.status === s) return; this.status = s; const on = s === 'online'; if (on !== this.online) { this.online = on; this.emit(on ? 'online' : 'offline'); } this.emit('status', s); }

  get me() { return { device: local.get('device'), name: local.get('name', 'Can'), avatar: local.get('avatar', 'can'), hue: this.side === 'B' ? 'pink' : 'cyan' }; }
  /** Eşleşilen partnerin son bilinen profili (çevrimdışıyken de durur) */
  get partner() { return local.get('pair')?.partner || null; }
  get paired() { return !!local.get('pair')?.secret; }
  get side() { return this.link?.side || local.get('pair')?.side || 'A'; }
  get isHost() { return this.side === 'A'; }
  /** Oyunlarda A ve B oyuncusunun profili */
  now() { return this.link ? this.link.now() : performance.timeOrigin + performance.now(); }
  get rtt() { return this.link?.rtt || 0; }
  /** Partnerin sürümü benimkinden eski (<0), aynı (0), yeni (>0). Çevrimdışıyken ya da henüz bilinmiyorken 0 */
  get surumFarki() { return this.online && this.peerProto ? this.peerProto - PROTO : 0; }
  get uyumlu() { return this.surumFarki === 0; }
  get quality() { return this.link?.quality || 'yok'; }

  _open(secret, side) { this.close(true); const l = this.link = new Link({ secret, side, dev: this.dev, signal: local.get('signal') }); this._st('waiting');
    l.on('up', () => { this._st(this.pairCode ? 'pairing' : 'online'); this._hi(); if (!this.pairCode) this._sync(); });
    l.on('peer', p => { this.peerProto = 0; if (p.restarted) this.emit('peer-restart'); });
    l.on('down', () => this._st('lost')); l.on('rtc', v => this.emit('rtc', v)); l.on('stream', s => this.emit('stream', s)); l.on('channels', () => this.emit('channels'));
    l.on('msg', (t, d) => { this._types.emit(t, d); }); l.on('state', (c, o) => this.emit('state:' + c, o));
    if (this.mic) l.setMic(this.mic); this.emit('link', l); }
  /** Kurucu: 6 haneli kod üretir */
  host(code = this.newCode()) { this.pairCode = code; this._open('code:' + code, 'A'); return code; }
  join(code) { code = String(code).replace(/\D/g, ''); this.pairCode = code; this._open('code:' + code, 'B'); }
  newCode() { return String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); }
  /** Daha önce eşleşmiş çift: kod sormadan bağlan */
  resume() { const p = local.get('pair'); if (!p?.secret) return false; this.pairCode = null; this._open('pair:' + p.secret, p.side); return true; }
  unpair() { local.set('pair', null); this.close(); }
  close(quiet) { const l = this.link; this.link = null; l?.close(); if (!quiet) { this.pairCode = null; this._st('off'); } }

  send(type, data) { this.link?.send(type, data); }
  /** Uygulama mesajı dinle → kapatma fonksiyonu */
  onMsg(type, fn) { return this._types.on(type, fn); }
  state(ch, o) { this.link?.state(ch, o); }

  _hi() { this.send('hi', { v: PROTO, app: appVersion(), ...this.me }); }
  updateProfile() { if (this.online) this._hi(); this.emit('profile'); }
  _savePartner(d) { const p = local.get('pair') || { side: this.side }; const partner = { device: String(d.device), name: String(d.name || 'Partner').slice(0, 16), avatar: d.avatar, hue: this.side === 'A' ? 'pink' : 'cyan' }; local.set('pair', { ...p, partner }); this.emit('partner', partner); }
  _sync() { this.send('sync', store.snapshot()); }
  _wire() {
    store.send = op => { if (this.online) this.send('op', op); };
    this.onMsg('hi', d => { if (!d || typeof d !== 'object') return; this._savePartner(d); const v = +d.v || 1; if (v !== this.peerProto) { this.peerProto = v; this.emit('surum', v - PROTO); } if (this.pairCode && this.link.side === 'A') { const secret = this._ps ||= uid(26); this.send('pair', { secret }); } });
    this.onMsg('pair', d => { if (!this.pairCode || this.link.side !== 'B' || typeof d?.secret !== 'string') return; this.send('pair-ok', 1); this._bound(d.secret, 'B', 700); });
    this.onMsg('pair-ok', () => { if (this.pairCode && this.link.side === 'A') { const s = this._ps; this._ps = null; this._bound(s, 'A', 500); } });
    this.onMsg('sync', d => { store.merge(d); this._wantBlobs(); });
    this.onMsg('op', d => { store.merge(d); if (d?.k && Object.keys(d.k).some(k => k.startsWith('album/'))) this._wantBlobs(); });
    this.onMsg('blob?', async ids => { for (const id of (ids || []).slice(0, 60)) { const v = await blobs.get(id); if (v) this.send('blob', { id, v }); } });
    this.onMsg('blob', async d => { if (typeof d?.v === 'string' && d.v.startsWith('data:') && d.v.length < 3e6) { await blobs.put(d.id, d.v); this.emit('blob', d.id); } });
    this.onMsg('unpair', () => { this.unpair(); this.emit('unpaired'); });
  }
  _bound(secret, side, wait) { if (this._bt) return; const p = local.get('pair') || {}; local.set('pair', { ...p, secret, side, since: Date.now() }); this._bt = setTimeout(() => { this._bt = 0; this.emit('paired'); this.resume(); }, wait); }
  async _wantBlobs() { const miss = [], asked = this._asked ||= new Map(), t = Date.now(); for (const a of store.list('album/')) for (const id of [a.v?.photo, a.v?.voice]) if (id && t - (asked.get(id) || 0) > 40000 && !(await blobs.has(id))) miss.push(id); if (miss.length && this.online) { for (const id of miss) asked.set(id, t); this.send('blob?', miss); } }
}
export const session = new Session();
/** Çiftin değişmeyen ortak tohumu (günlük görev vb. için iki telefonda aynı) */
export const coupleSeed = () => hash(local.get('pair')?.secret || local.get('device'));
