// Bir kişiyle ortak kayıt. CRDT mantığı: iki telefon ayrı ayrı oynasa da bağlanınca kayıpsız birleşir.
// Eşleşilen her kişinin AYRI defteri vardır (defterler): sohbet, albüm, puan, ada, yarım maç birbirine karışmaz. `store`, `blobs` ve local'in
// kişiye bağlı anahtarları daima AÇIK defteri gösterir; defter değişince ('*' olayı) aynı nesneler öbür defteri gösterir. Değiştirmek: session.gec(id).
//  - k: LWW anahtar/değer   - c: cihaz başına sayaçlar (kalp puanı vb.)   - m: "en yüksek" değerler (yıldız, rekor)
import { Emitter, uid } from './util.js';

/** Kişiye bağlı yerel anahtarlar: telefonun ayarı değil, açık defterin parçası */
const DEFTERLIK = new Set(['pair', 'eskiBen', 'chatSeen', 'unread', 'notTaslak', 'beats', 'recent', 'favs', 'atisma']);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { console.warn('kayıt yazılamadı', e); return false; } };

/** Yalnızca bu telefonda duran ayarlar. DEFTERLIK anahtarları açık defterden okunur */
class Local extends Emitter {
  constructor(ns) { super(); this.key = 'duo.local' + ns; this.d = load(this.key, {}); if (!this.d.device) { this.d.device = uid(8); this.flush(); } }
  get(k, def) { const d = DEFTERLIK.has(k) ? defterler.yerel : this.d; return d[k] === undefined ? def : d[k]; }
  set(k, v) { if (DEFTERLIK.has(k)) { defterler.yerel[k] = v; defterler.sakla(); } else { this.d[k] = v; this.flush(); } this.emit(k, v); this.emit('*', k, v); }
  flush() { save(this.key, this.d); }
}

/** Defterlerin listesi. Her defter: {id, tur, ad (etiket), kimlik: [kişinin kesin bilinen cihazları], iz: [kayıtta izi olan cihazlar], t: son açılış, yerel: {pair, …}}
 *  İlk defterin kimliği '' : sürüm 2.0'ın kaydı olduğu yerde durur, taşınmaz. Öbürlerinin kaydı 'duo.save<ns>~<id>' ve 'duo.blobs<ns>~<id>' */
class Defterler extends Emitter {
  constructor(ns, loc) {
    super(); this.ns = ns; this.key = 'duo.defterler' + ns; this.loc = loc; this.d = load(this.key, null);
    const ilk = Object.keys(this.d?.l || {}); if (!ilk.length) this._tasi(); else if (!this.d.l[this.d.aktif]) this.d.aktif = ilk[0];
  }
  /** 2.0 → 2.1: tek kayıt, şimdiki partnerin defteri olur */
  _tasi() {
    const y = {}, g = this.loc.d; for (const k of DEFTERLIK) if (k in g) y[k] = g[k]; const p = y.pair?.partner?.device, ben = new Set([g.device, ...(g.oldDevices || []), 'dev']), s = load('duo.save' + this.ns, {}), iz = new Set();
    for (const k in s.k || {}) if (s.k[k]?.d) iz.add(s.k[k].d); for (const n in s.c || {}) for (const d in s.c[n]) iz.add(d); const L = [...iz].filter(d => !ben.has(d) && d !== p);
    // Eşleşme kaldırılmış ama kayıtta tek bir kişinin izi var: defter onundur. Birden çok iz varsa kimin olduğuna kullanıcı karar verir (session 'kim')
    const kimlik = p ? [p] : L.length === 1 ? L : []; this.d = { v: 1, aktif: '', l: { '': { id: '', tur: p || L.length ? 'partner' : null, ad: '', kimlik, iz: L.filter(d => !kimlik.includes(d)), t: Date.now(), yerel: y } } };
    if (this.sakla()) { for (const k of DEFTERLIK) delete g[k]; this.loc.flush(); }
  }
  sakla() { return save(this.key, this.d); }
  get id() { return this.d.aktif; }
  get aktif() { return this.d.l[this.d.aktif]; }
  get yerel() { return this.aktif.yerel; }
  al(id) { return this.d.l[id] || null; }
  /** Son açılan üstte */
  get liste() { return Object.values(this.d.l).sort((a, b) => (b.id === this.id) - (a.id === this.id) || b.t - a.t); }
  /** Defterin bir sahibi var mı: eşleşilmiş bir kişi ya da kayıtta başkasının izi */
  kisili(e) { return !!(e.yerel.pair?.partner || e.kimlik.length || e.iz.length); }
  bagli(e) { return !!e.yerel.pair?.secret; }
  /** Açık defter bir çiftin defteri mi? “Kaç gündür birliktesiniz” gibi sözler ve sorular annene söylenmez */
  esli(e = this.aktif) { return !e.ad && [null, 'partner', 'es'].includes(e.tur); }
  sigar() { return Object.keys(this.d.l).length < 12; }
  ekle(o = {}) { let id; do id = uid(6); while (this.d.l[id]); this.d.l[id] = { id, tur: null, ad: '', kimlik: [], iz: [], t: Date.now(), yerel: {}, ...o }; this.sakla(); this.emit('liste'); return id; }
  yaz(id, o) { const e = this.d.l[id]; if (!e) return; Object.assign(e, o); this.sakla(); this.emit('liste'); }
  kimlikEkle(id, ids) { const e = this.d.l[id]; if (!e) return; const y = ids.filter(x => typeof x === 'string' && x && !e.kimlik.includes(x)); if (!y.length) return; e.kimlik = [...e.kimlik, ...y].slice(-24); e.iz = e.iz.filter(x => !y.includes(x)); this.sakla(); }
  taniyor(id, ids) { const e = this.d.l[id]; return !!e && ids.some(x => e.kimlik.includes(x)); }
  /** Bu cihaz kimlikleri kimin? {kesin: defter ya da null, olasi: [izi olan defterler]} */
  bul(ids) { const L = this.liste, k = L.filter(e => this.taniyor(e.id, ids)); return { kesin: k.find(e => this.bagli(e)) || k[0] || null, olasi: L.filter(e => e.iz.some(x => ids.includes(x))) }; }
  saveKey(id) { return 'duo.save' + this.ns + (id ? '~' + id : ''); }
  blobName(id) { return 'duo.blobs' + this.ns + (id ? '~' + id : ''); }
  /** Açık defteri değiştir: kayıt ve büyük veriler birlikte geçer. Doğrudan çağırma: bağlantıyı da taşıyan session.gec(id) var */
  ac(id) {
    const e = this.d.l[id]; if (!e || id === this.id) return false; const av = local.get('avatar'), foto = typeof av === 'string' && av.startsWith('blob:') ? av.slice(5) : null, eski = this.id;
    store.flush(); this.d.aktif = id; e.t = Date.now(); this.sakla(); blobs.tak(this.blobName(id));
    if (foto) blobs.disari(this.blobName(eski), foto).then(v => v && this.id === id && blobs.put(foto, v)).catch(() => {}); // profil fotoğrafım her kişiye gösterilir
    store.tak(this.saveKey(id)); this.emit('ac', id); this.emit('liste'); return true;
  }
  /** Defteri bu telefondan bütünüyle sil. Açık defter silinemez: önce başkasına geç */
  sil(id) { if (id === this.id || !this.d.l[id]) return false; delete this.d.l[id]; this.sakla(); try { localStorage.removeItem(this.saveKey(id)); localStorage.removeItem('duo.yarim' + this.blobName(id).slice(9)); } catch {} try { indexedDB.deleteDatabase(this.blobName(id)); } catch {} this.emit('liste'); return true; }
  /** Açık olmayan defterin ham kaydı */
  kayit(id) { return Object.assign({ k: {}, c: {}, m: {} }, load(this.saveKey(id), {})); }
  /** Yedekten gelen kaydı bir deftere kat (açık olmayan deftere de). Açık defterde birleştirmeyi store.merge yapar */
  kat(id, s) {
    if (id === this.id) return store.merge(s); const d = this.kayit(id); if ((s.k?.epoch?.t || 0) < (d.k.epoch?.t || 0)) s = { k: s.k }; birlestir(d, s, []); save(this.saveKey(id), d); this.emit('liste');
  }
  /** Listede göstermek için kısa özet */
  ozet(id) {
    const d = id === this.id ? store.d : load(this.saveKey(id), {}), top = n => Object.values(d.c?.[n] || {}).reduce((a, b) => a + b, 0), k = d.k || {}; let ani = 0, mesaj = 0, son = 0;
    for (const x in k) { if (k[x].v == null) continue; if (x.startsWith('album/')) ani++; else if (x.startsWith('chat/')) mesaj++; if (k[x].t > son) son = k[x].t; } return { puan: Math.max(0, top('hearts') - top('spent')), seviye: seviye(top('hearts')).level, oyun: top('plays'), ani, mesaj, son, since: k.since?.v || null };
  }
}
/** Toplam puandan ortak seviye: {level, into, need} */
const seviye = x => { let l = 1, need = 300; while (x >= need && l < 200) { x -= need; l++; need = 300 + (l - 1) * 90; } return { level: l, into: x, need }; };

/** op'u d'ye kat; değişenleri ch'ye yaz [[anahtar, değer]] */
const birlestir = (d, op, ch) => {
  for (const k in op.k || {}) { const n = op.k[k], o = d.k[k]; if (!n || typeof n.t !== 'number') continue; if (!o || n.t > o.t || (n.t === o.t && n.d > o.d)) { d.k[k] = n; ch.push([k, n.v, n.t]); } }
  for (const n in op.c || {}) { const c = d.c[n] ||= {}; let any; for (const x in op.c[n]) if (op.c[n][x] > (c[x] || 0)) { c[x] = op.c[n][x]; any = 1; } if (any) ch.push(['#' + n]); }
  for (const k in op.m || {}) if (op.m[k] > (d.m[k] ?? -Infinity)) { d.m[k] = op.m[k]; ch.push(['^' + k, op.m[k]]); }
};
class Store extends Emitter {
  constructor(ns, device) {
    super(); this.ns = ns; this.dev = device; this._oku(defterler.saveKey(defterler.id));
    this.send = null; // session bağlar: (op) => void
    addEventListener('pagehide', () => this.flush()); addEventListener('visibilitychange', () => document.hidden && this.flush());
  }
  _oku(key) { this.key = key; this.d = Object.assign({ k: {}, c: {}, m: {} }, load(key, {})); this.lt = 0; for (const k in this.d.k) this.lt = Math.max(this.lt, this.d.k[k].t); }
  /** Başka deftere geç (yalnız Defterler.ac çağırır; önceki defter önce diske yazılmış olmalı) */
  tak(key) { clearTimeout(this._tm); this._tm = 0; this._oku(key); this.emit('change', '*'); }
  _dirty() { if (!this._tm) this._tm = setTimeout(() => this.flush(), 400); }
  flush() { clearTimeout(this._tm); this._tm = 0; save(this.key, this.d); }
  // --- LWW ---
  get(k, def) { const e = this.d.k[k]; return !e || e.v === null ? def : e.v; }
  set(k, v) { const e = { v: v === undefined ? null : v, t: this.lt = Math.max(this.lt + 1, Date.now()), d: this.dev }; this.d.k[k] = e; this._dirty(); this.send?.({ k: { [k]: e } }); this.emit('change', k, e.v, false); this.emit(k, e.v, false); }
  del(k) { this.set(k, null); }
  /** list('album/') → [{key, id, v, t}] yeni→eski */
  list(prefix) { const o = []; for (const k in this.d.k) if (k.startsWith(prefix) && this.d.k[k].v !== null) o.push({ key: k, id: k.slice(prefix.length), v: this.d.k[k].v, t: this.d.k[k].t }); return o.sort((a, b) => b.t - a.t); }
  // --- sayaç ---
  inc(name, n = 1) { const c = this.d.c[name] ||= {}; c[this.dev] = (c[this.dev] || 0) + n; this._dirty(); this.send?.({ c: { [name]: { [this.dev]: c[this.dev] } } }); this.emit('change', name); this.emit('#' + name, this.count(name), false); }
  count(name) { let s = 0; const c = this.d.c[name]; for (const k in c) s += c[k]; return s; }
  // --- en yüksek ---
  max(k, v) { if (!(v > (this.d.m[k] ?? -Infinity))) return false; this.d.m[k] = v; this._dirty(); this.send?.({ m: { [k]: v } }); this.emit('change', k); this.emit('^' + k, v, false); return true; }
  getMax(k, def = 0) { return this.d.m[k] ?? def; }
  // --- kısayollar ---
  get hearts() { return Math.max(0, this.count('hearts') - this.count('spent')); }
  earn(n) { this.inc('hearts', Math.round(n)); }
  spend(n) { if (this.hearts < n) return false; this.inc('spent', Math.round(n)); return true; }
  /** Ortak seviye: toplam kazanılan puandan. {level, into, need} */
  get level() { return seviye(this.count('hearts')); }
  // --- eşitleme ---
  snapshot() { return this.d; }
  merge(op) {
    if (!op || typeof op !== 'object') return; const ch = []; birlestir(this.d, op, ch); for (const e of ch) { if (e.length > 2) this.lt = Math.max(this.lt, e[2]); else if (e[0][0] === '#') e[1] = this.count(e[0].slice(1)); }
    if (ch.length) { this._dirty(); for (const [k, v] of ch) { this.emit(k, v, true); this.emit('change', k, v, true); } }
  }
  reset() { this.d = { k: {}, c: {}, m: {} }; this.flush(); this.emit('change', '*'); }
}

/** Fotoğraf / ses gibi büyük veriler (IndexedDB, dataURL string). */
class Blobs {
  constructor(name) { this.name = name; this.mem = new Map(); }
  _ac(name) { return new Promise((res) => { try { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); res(r.result); }; r.onerror = () => res(null); } catch { res(null); } }); }
  _db() { return this.p ||= this._ac(this.name); }
  /** Başka defterin deposuna geç; başlamış yazmalar eski depoda biter */
  tak(name) { const p = this.p; this.name = name; this.mem.clear(); this.p = null; p?.then(db => setTimeout(() => db?.close(), 4000)); }
  /** Açık olmayan bir defterden tek parça oku (kişi listesindeki profil fotoğrafı) */
  async disari(name, id) { if (name === this.name) return this.get(id); const db = await this._ac(name); if (!db) return undefined; try { return await new Promise(res => { const r = db.transaction('b', 'readonly').objectStore('b').get(id); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); }); } finally { db.close(); } }
  async _tx(mode, fn) { const db = await this._db(); if (!db) return undefined; return new Promise(res => { const r = fn(db.transaction('b', mode).objectStore('b')); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); }); }
  async put(id, dataUrl) { this.mem.set(id, dataUrl); const ok = await this._tx('readwrite', s => s.put(dataUrl, id)); if (ok !== undefined) while (this.mem.size > 10) this.mem.delete(this.mem.keys().next().value); }
  async get(id) { return this.mem.get(id) ?? await this._tx('readonly', s => s.get(id)); }
  async has(id) { return !!(await this.get(id)); }
  async del(id) { this.mem.delete(id); await this._tx('readwrite', s => s.delete(id)); }
}

const q = new URLSearchParams(location.search), ns = q.get('ns') ? '.' + q.get('ns') : '';
export const local = new Local(ns);
export const defterler = new Defterler(ns, local);
export const store = new Store(ns, local.get('device'));
export const blobs = new Blobs(defterler.blobName(defterler.id));
