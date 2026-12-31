// Oturum: eşleşme, partner bilgisi, ortak kayıt eşitlemesi, uygulama mesajları.
// Kişiye özel defterler (store.js: defterler): bağlantı daima yalnız AÇIK defterin kişisiyledir. İki kural hiçbir yerde esnemez:
//  1) Karşıdaki telefonun kimliği (hi.device) defterin kişisiyle uyuşmadan hiçbir şey gönderilmez ve kabul edilmez; o ana dek online=false. Uymuyorsa 'yabanci' olayı gelir, kabul(true|false) beklenir.
//  2) Defter değişirken önce bağlantı kapanır, sonra kayıt değişir (gec). Beklemeli bir işten dönen kod eski bağlantıya (l) bakar, this.link'e değil.
// Eşleşme (kodla): hi ↔ hi → her telefon kendi defterini seçer (tanıdık cihazsa kendiliğinden, değilse 'kim' olayıyla sorulur) → kd ↔ kd {yan, sen} → pair {secret, yan} → pair-ok → kalıcı oda.
import { Emitter, uid, hash, sleep, mono } from './util.js';
import { local, store, blobs, defterler } from './store.js';
import { Link } from './net/link.js';
import { appVersion } from './native.js';

// Birlikte oynanabilirlik sürümü. İki telefonda aynı değilse oyunlar açılmaz, “ikiniz de güncelleyin” denir (surum.js). 1 = uygulama 1.x, 2 = 2.0.x, 3 = 2.1 (yeni ada ve beş yeni oyun, 2.0 bunları tanımaz); oyunların ortak verisi uyumsuz değişince artır.
export const PROTO = 3;
/** Tanışma bitmeden geçebilen iletiler */
const TANISMA = new Set(['hi', 'kd', 'pair', 'pair-ok']), TERS = { A: 'B', B: 'A' }, metin = (v, n = 40) => typeof v === 'string' ? v.slice(0, n) : '';
/** Partnerin isteyebileceği/gönderebileceği büyük veri adı: yarım oyun kaydı ve taslaklar dışarı çıkmaz */
const blobAdi = id => typeof id === 'string' && id.length > 0 && id.length < 120 && id[0] !== '#' && !id.startsWith('v~');
class Session extends Emitter {
  constructor() { super(); this.link = null; this.online = false; this.status = 'off'; this._types = new Emitter(); this.dev = new URLSearchParams(location.search).has('dev'); this._wire(); }
  /** 'off' | 'waiting' | 'pairing' | 'online' | 'lost' */
  _st(s) { if (this.status === s) return; this.status = s; const on = s === 'online'; if (on !== this.online) { this.online = on; if (!on) this.sonHat = Date.now(); this.emit(on ? 'online' : 'offline'); } this.emit('status', s); }

  get me() { return { device: local.get('device'), name: local.get('name', 'Can'), avatar: local.get('avatar', 'can'), hue: this.side === 'B' ? 'pink' : 'cyan' }; }
  /** Eşleşilen partnerin son bilinen profili (çevrimdışıyken de durur) */
  get partner() { return local.get('pair')?.partner || null; }
  get paired() { return !!local.get('pair')?.secret; }
  get side() { return !this._bt && this.link?.side || local.get('pair')?.side || 'A'; }
  get isHost() { return this.side === 'A'; }
  /** Oyunlarda A ve B oyuncusunun profili */
  now() { return this.link ? this.link.now() : mono(); }
  get rtt() { return this.link?.rtt || 0; }
  /** Partnerin sürümü benimkinden eski (<0), aynı (0), yeni (>0). Çevrimdışıyken ya da henüz bilinmiyorken 0 */
  get surumFarki() { return this.online && this.peerProto ? this.peerProto - PROTO : 0; }
  get uyumlu() { return this.surumFarki === 0; }
  get quality() { return this.link?.quality || 'yok'; }

  _open(secret, side) {
    this.close(true); const l = this.link = new Link({ secret, side, dev: this.dev, signal: local.get('signal') }); this._st('waiting'); // mikrofon da ancak tanışınca bağlanır
    l.on('up', () => { if (this._tanik && this._tanik === l.peer) { this._hi(); return this._ac(); } this._hi(); if (this.pairCode) this._st('pairing'); });
    l.on('peer', p => { this.peerProto = 0; this._tanik = this._ad = this.yabanci = null; if (p.restarted) this.emit('peer-restart'); });
    l.on('down', () => this._st('lost')); l.on('rtc', v => this.emit('rtc', v)); l.on('stream', s => { this._akis = s; if (this.online) this.emit('stream', s); }); l.on('channels', () => this.emit('channels'));
    l.on('msg', (t, d) => { if (this.link !== l) return; if (this.online || TANISMA.has(t)) this._types.emit(t, d); else if (this.yabanci?.bek.length < 300) this.yabanci.bek.push([t, d]); /* soru yanıtlanana dek bekler, işlenmez */ }); l.on('state', (c, o) => { if (this.online) this.emit('state:' + c, o); });
    this.emit('link', l); }
  /** Karşıdaki, bu defterin kişisi: hat açılır, ortak kayıt eşitlenir */
  _ac() { const l = this.link; this._tanik = l.peer; if (this.mic) l.setMic(this.mic); this._st('online'); if (this._akis) this.emit('stream', this._akis); this._sync(); }
  /** Kurucu: 6 haneli kod üretir */
  host(code = this.newCode()) { this.pairCode = code; this._open('code:' + code, 'A'); return code; }
  join(code) { code = String(code).replace(/\D/g, ''); this.pairCode = code; this._open('code:' + code, 'B'); }
  newCode() { return String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); }
  /** Daha önce eşleşmiş çift: kod sormadan bağlan */
  resume() { const p = local.get('pair'); if (!p?.secret) { if (this.link) this.close(); return false; } this.pairCode = null; this._open('pair:' + p.secret, p.side); return true; }
  /** Bağ kopar, defter kalır: kişi hatırlanır, aynı kişiyle yeniden eşleşince aynı defterden sürülür */
  unpair() { const p = local.get('pair'); local.set('pair', p ? { ...p, secret: null } : null); this.close(); }
  close(quiet) { const l = this.link; this.link = this._tanik = this._ad = this._akis = this.yabanci = null; l?.close(); if (!quiet) { this.pairCode = null; this._st('off'); } }

  // ---------- defterler ----------
  /** Başka kişinin defterine geç (kod gerekmez) → geçildi mi. Süren oyun önce bırakılır */
  async gec(id) {
    if (this._bt || !defterler.al(id)) return false; if (id === defterler.id && !this.pairCode) return true; const no = this._gecNo = (this._gecNo || 0) + 1, rt = globalThis.__duo?.runtime; if (rt?.active) { const canli = this.online; rt.leave(); if (canli) await sleep(260); if (no !== this._gecNo || this._bt) return false; }
    this.close(); defterler.ac(id); this.resume(); this.emit('defter', id); this.emit('partner', this.partner); return true;
  }
  /** Kişiyi çıkar. sil: defteri de bu telefondan sil. Açık defterse sıradaki defter açılır; hiç kalmadıysa boş bir defter başlar */
  async cikar(id, sil) {
    const acik = id === defterler.id, e = defterler.al(id); if (!e || this._bt) return false;
    if (acik) { if (this.online) { this.send('unpair'); await sleep(450); } this.unpair(); } else if (e.yerel.pair) defterler.yaz(id, { yerel: { ...e.yerel, pair: { ...e.yerel.pair, secret: null } } });
    if (!sil) { this.emit('defter', defterler.id); return true; }
    if (acik) { const o = defterler.liste.find(x => x.id !== id && defterler.bagli(x)) || defterler.liste.find(x => x.id !== id); await this.gec(o ? o.id : defterler.ekle()); }
    return defterler.sil(id);
  }

  send(type, data) { this.link?.send(type, data); }
  /** Uygulama mesajı dinle → kapatma fonksiyonu */
  onMsg(type, fn) { return this._types.on(type, fn); }
  state(ch, o) { this.link?.state(ch, o); }

  _hi() { this.send('hi', { v: PROTO, app: appVersion(), ...this.me, df: 1, old: [...local.get('oldDevices', []), ...(this.pairCode ? [] : local.get('eskiBen', []))].slice(-24) }); }
  updateProfile() { if (this.online) this._hi(); this.emit('profile'); }
  _kisi(d, side) { return { device: metin(d.device), name: metin(d.name, 16) || 'Partner', avatar: metin(d.avatar), hue: side === 'A' ? 'pink' : 'cyan' }; }
  _savePartner(d) { const p = local.get('pair') || { side: this.side }, partner = this._kisi(d, this.side); if (JSON.stringify(partner) !== JSON.stringify(p.partner)) local.set('pair', { ...p, partner }); this.emit('partner', partner); }
  _ids(d) { return [d.device, ...(Array.isArray(d.old) ? d.old : [])].filter(x => typeof x === 'string' && x && x.length < 40).slice(0, 25); }

  /** Kalıcı odada selam geldi: gerçekten bu defterin kişisi mi? */
  _selam(d) {
    const e = defterler.aktif, ids = this._ids(d), p = this.partner; if (!ids.length) return; const ilk = this._tanik !== this.link.peer;
    if (ilk && p?.device && !defterler.taniyor(e.id, ids) && p.device !== d.device) { if (this.yabanci) return; this.yabanci = { ...this._kisi(d, this.side), hi: d, bek: [] }; this.emit('yabanci', this.yabanci); return; }
    if (!ilk && p?.device !== d.device && !defterler.taniyor(e.id, ids)) return; defterler.kimlikEkle(e.id, ids); this._savePartner(d); const v = +d.v || 1, yeni = v !== this.peerProto; this.peerProto = v; if (ilk) this._ac(); if (yeni) this.emit('surum', v - PROTO);
  }
  /** 'yabanci' sorusunun yanıtı. true: kişinin yeni telefonu, bu defterden sürsün. false: bağlanma */
  kabul(evet) { const y = this.yabanci; if (!y) return; this.yabanci = null; if (evet) { defterler.kimlikEkle(defterler.id, this._ids(y.hi)); this._selam(y.hi); for (const [t, x] of y.bek) this._types.emit(t, x); } else this.close(); }

  /** Kod odasında selam geldi: bu kişi hangi defterin? */
  _aday(d) {
    if (this._ad) return; const ids = this._ids(d); if (!ids.length) return; const a = this._ad = { d, ids, df: !!d.df, kisi: this._kisi(d, this.link.side) }, { kesin, olasi } = defterler.bul(ids); if (kesin) return this.kimSec(kesin.id);
    const adaylar = defterler.liste.filter(e => defterler.kisili(e)); if (!adaylar.length) return this.kimSec(defterler.id); // boş defter ilk kişinin olur
    a.adaylar = [...olasi, ...adaylar.filter(e => !olasi.includes(e))]; if (this._m.get('kim')?.size) this.emit('kim', a); else this.kimSec(null);
  }
  /** 'kim' sorusunun yanıtı: var olan defter (kişi telefonunu yenilemiş) ya da null: yeni kişi, yeni defter */
  kimSec(id) {
    const a = this._ad; if (!a || a.secildi) return; const bos = id === null && !defterler.kisili(defterler.aktif) ? defterler.id : id; a.secildi = true; a.hedef = bos; const e = bos === null ? null : defterler.al(bos), p = e?.yerel.pair;
    a.yan = p?.partner ? p.side : null; if (a.df) this.send('kd', { yan: a.yan, sen: e ? e.kimlik.filter(x => x !== a.d.device).slice(-12) : [] }); this._ilerle();
  }
  _ilerle() {
    const a = this._ad; if (!a?.secildi || !this.pairCode) return;
    if (this.link.side === 'A') { if (a.secret || a.df && !a.kd) return; a.secret = uid(26); a.benim = a.df ? a.yan || TERS[a.kd.yan] || 'A' : 'A'; this.send('pair', { secret: a.secret, yan: TERS[a.benim] }); } // A/B puanların ve adadaki yerlerin anahtarı: eski defterdeki taraflar korunur
    else if (a.pair && !a.secret) { a.secret = a.pair.secret; a.benim = a.pair.yan === 'A' ? 'A' : 'B'; this.send('pair-ok', 1); this._bound(700); }
  }
  _sync() { this.send('sync', store.snapshot()); }
  _wire() {
    store.send = op => { if (this.online) this.send('op', op); };
    this.onMsg('hi', d => { if (!d || typeof d !== 'object') return; if (this.pairCode) this._aday(d); else this._selam(d); });
    this.onMsg('kd', d => { const a = this._ad; if (!a || a.kd || !this.pairCode || !d) return; a.kd = { yan: TERS[d.yan] ? d.yan : null }; a.sen = (Array.isArray(d.sen) ? d.sen : []).filter(x => typeof x === 'string' && x.length < 40 && x !== local.get('device')).slice(0, 12); this._ilerle(); });
    this.onMsg('pair', d => { const a = this._ad; if (!a || a.pair || !this.pairCode || this.link.side !== 'B' || typeof d?.secret !== 'string' || d.secret.length < 16) return; a.pair = d; this._ilerle(); });
    this.onMsg('pair-ok', () => { const a = this._ad; if (this.pairCode && this.link.side === 'A' && a?.secret) this._bound(500); });
    this.onMsg('sync', d => { store.merge(d); this._wantBlobs(); });
    this.onMsg('op', d => { store.merge(d); if (d?.k && Object.keys(d.k).some(k => k.startsWith('album/'))) this._wantBlobs(); });
    this.onMsg('blob?', async ids => { const l = this.link; for (const id of (Array.isArray(ids) ? ids : []).slice(0, 60)) { if (!blobAdi(id)) continue; const v = await blobs.get(id); if (this.link !== l || !this.online) return; /* bu arada defter değişti: öbür kişiye gitmesin */ if (typeof v === 'string') l.send('blob', { id, v }); } });
    this.onMsg('blob', async d => { const l = this.link; if (blobAdi(d?.id) && typeof d.v === 'string' && d.v.startsWith('data:') && d.v.length < 3e6) { await blobs.put(d.id, d.v); if (this.link === l) this.emit('blob', d.id); } });
    this.onMsg('unpair', () => { this.unpair(); this.emit('unpaired'); });
  }
  /** Kalıcı eşleşmeyi seçilen deftere yaz, sonra o odaya geç */
  _bound(wait) {
    if (this._bt) return; const a = this._ad, l = this.link; let id = a.hedef; if (id === null || !defterler.al(id)) id = defterler.ekle(); if (id !== defterler.id) { defterler.ac(id); this.emit('defter', id); }
    if (!defterler.aktif.tur && !defterler.liste.some(e => e.tur === 'partner')) defterler.yaz(id, { tur: 'partner' });
    local.set('pair', { secret: a.secret, side: a.benim, since: Date.now(), partner: this._kisi(a.d, a.benim) }); defterler.kimlikEkle(id, a.ids); if (a.sen?.length) local.set('eskiBen', [...new Set([...local.get('eskiBen', []), ...a.sen])].slice(-24)); this.emit('partner', this.partner);
    this._bt = setTimeout(() => { this._bt = 0; if (this.link && this.link !== l) return; this.resume(); this.emit('paired'); }, wait);
  }
  async _wantBlobs() { const l = this.link, miss = [], asked = l._asked ||= new Map(), t = Date.now(); for (const a of store.list('album/')) for (const id of [a.v?.photo, a.v?.voice]) if (id && t - (asked.get(id) || 0) > 40000 && !(await blobs.has(id))) miss.push(id); if (miss.length && this.online && this.link === l) { for (const id of miss) asked.set(id, t); l.send('blob?', miss); } }
}
export const session = new Session();
/** Çiftin değişmeyen ortak tohumu (günlük görev vb. için iki telefonda aynı) */
export const coupleSeed = () => hash(local.get('pair')?.secret || local.get('device'));
