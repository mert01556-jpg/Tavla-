// Çiftin ortak kaydı. CRDT mantığı: iki telefon ayrı ayrı oynasa da bağlanınca kayıpsız birleşir.
//  - k: LWW anahtar/değer   - c: cihaz başına sayaçlar (kalp puanı vb.)   - m: "en yüksek" değerler (yıldız, rekor)
import { Emitter, uid } from './util.js';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { console.warn('kayıt yazılamadı', e); } };

/** Yalnızca bu telefonda duran ayarlar */
class Local extends Emitter {
  constructor(ns) { super(); this.key = 'duo.local' + ns; this.d = load(this.key, {}); if (!this.d.device) { this.d.device = uid(8); this.flush(); } }
  get(k, def) { return this.d[k] === undefined ? def : this.d[k]; }
  set(k, v) { this.d[k] = v; this.flush(); this.emit(k, v); this.emit('*', k, v); }
  flush() { save(this.key, this.d); }
}

class Store extends Emitter {
  constructor(ns, device) {
    super(); this.key = 'duo.save' + ns; this.ns = ns; this.dev = device;
    this.d = Object.assign({ k: {}, c: {}, m: {} }, load(this.key, {}));
    this.lt = 0; for (const k in this.d.k) this.lt = Math.max(this.lt, this.d.k[k].t);
    this.send = null; // session bağlar: (op) => void
    addEventListener('pagehide', () => this.flush()); addEventListener('visibilitychange', () => document.hidden && this.flush());
  }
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
  get level() { let x = this.count('hearts'), l = 1, need = 300; while (x >= need && l < 200) { x -= need; l++; need = 300 + (l - 1) * 90; } return { level: l, into: x, need }; }
  // --- eşitleme ---
  snapshot() { return this.d; }
  merge(op) {
    if (!op || typeof op !== 'object') return; const ch = [];
    for (const k in op.k || {}) { const n = op.k[k], o = this.d.k[k]; if (!n || typeof n.t !== 'number') continue; if (!o || n.t > o.t || (n.t === o.t && n.d > o.d)) { this.d.k[k] = n; this.lt = Math.max(this.lt, n.t); ch.push([k, n.v]); } }
    for (const n in op.c || {}) { const c = this.d.c[n] ||= {}; let any; for (const d in op.c[n]) if (op.c[n][d] > (c[d] || 0)) { c[d] = op.c[n][d]; any = 1; } if (any) ch.push(['#' + n, this.count(n)]); }
    for (const k in op.m || {}) if (op.m[k] > (this.d.m[k] ?? -Infinity)) { this.d.m[k] = op.m[k]; ch.push(['^' + k, op.m[k]]); }
    if (ch.length) { this._dirty(); for (const [k, v] of ch) { this.emit(k, v, true); this.emit('change', k, v, true); } }
  }
  reset() { this.d = { k: {}, c: {}, m: {} }; this.flush(); this.emit('change', '*'); }
}

/** Fotoğraf / ses gibi büyük veriler (IndexedDB, dataURL string). */
class Blobs {
  constructor(ns) { this.name = 'duo.blobs' + ns; this.mem = new Map(); }
  _db() { return this.p ||= new Promise((res) => { try { const r = indexedDB.open(this.name, 1); r.onupgradeneeded = () => r.result.createObjectStore('b'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } }); }
  async _tx(mode, fn) { const db = await this._db(); if (!db) return undefined; return new Promise(res => { const r = fn(db.transaction('b', mode).objectStore('b')); r.onsuccess = () => res(r.result); r.onerror = () => res(undefined); }); }
  async put(id, dataUrl) { this.mem.set(id, dataUrl); const ok = await this._tx('readwrite', s => s.put(dataUrl, id)); if (ok !== undefined) while (this.mem.size > 10) this.mem.delete(this.mem.keys().next().value); }
  async get(id) { return this.mem.get(id) ?? await this._tx('readonly', s => s.get(id)); }
  async has(id) { return !!(await this.get(id)); }
  async del(id) { this.mem.delete(id); await this._tx('readwrite', s => s.delete(id)); }
}

const q = new URLSearchParams(location.search), ns = q.get('ns') ? '.' + q.get('ns') : '';
export const local = new Local(ns);
export const store = new Store(ns, local.get('device'));
export const blobs = new Blobs(ns);
