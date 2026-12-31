// Kapı zili: AÇIK OLMAYAN defterlerdeki kişilerden biri uygulamaya girince haber verir. Bağlantı kurmaz, yanıt vermez, kayıt okumaz.
// Nasıl: her kişinin kalıcı odası vardır; o kişi uygulamayı açınca telefonu odaya şifreli “selam” yollar. Burada tek bir aracı bağlantısından bütün öbür odaların selamı dinlenir.
// Karşı taraf hiçbir şey fark etmez: başka biriyle olduğumuz söylenmez, onda yalnız “bekleniyor” yazar.
//   zil.on('geldi', {defter, kisi, etiket, at})   uygulamaya girdi (aynı kişi için en çok 3 dakikada bir)
//   zil.on('degisti')                             burada olanlar değişti     zil.burada(defterId) → bool
//   zil.konular() → Promise<[{defter, konu, yan}]>  bildirim servisi için: her kişinin aracı konusu (duokk/<konu>/<onun yanı: a|b>); içerik oda anahtarıyla mühürlüdür
import { Emitter } from './util.js';
import { local, defterler } from './store.js';
import { session } from './session.js';
import { deriveRoom } from './net/crypto.js';
import { MqttChannel, BcChannel, DEFAULT_SIGNAL } from './net/signal.js';

const te = new TextEncoder(), OMUR = 14000, ARA = 18e4, YAN = { A: 'B', B: 'A' }, odalar = new Map();
const oda = secret => { let p = odalar.get(secret); if (!p) odalar.set(secret, p = deriveRoom('pair:' + secret)); return p; };
/** MQTT 3.1.1 abonelik paketi: bir bağlantıda birden çok konu */
const abone = konular => { const b = [0, 2]; for (const k of konular) { const u = te.encode(k); b.push(u.length >> 8, u.length & 255, ...u, 0); } const n = [], o = b.length; let x = o; do { let d = x % 128; x = x / 128 | 0; if (x) d |= 128; n.push(d); } while (x); return new Uint8Array([0x82, ...n, ...b]); };

export const zil = new (class extends Emitter {
  constructor() { super(); this.var_ = new Map(); this.kanal = []; this.no = 0; this.sira = 0; }
  basla() {
    if (this.acik) return; this.acik = true; this.onceki = defterler.id; defterler.on('ac', id => { this.var_.set(this.onceki, { at: Date.now(), son: 0, burada: session.online || Date.now() - (session.sonHat || 0) < 12e4 }); /* az önce yanından ayrıldığım kişi zaten oradaydı: kart çıkmasın */ this.onceki = id; this.var_.delete(id); this.kur(); }); defterler.on('liste', () => this.kur()); session.on('paired', () => this.kur());
    document.addEventListener('visibilitychange', () => document.hidden ? this.dur() : this.kur()); addEventListener('online', () => { for (const k of this.kanal) k.poke(); }); setInterval(() => this._sil(), 3000); this.kur();
  }
  /** Dinlenecek defterler: açık olan dışında, bağı süren herkes */
  hedef() { return defterler.liste.filter(e => e.id !== defterler.id && defterler.bagli(e)); }
  async konular() { return Promise.all(defterler.liste.filter(e => defterler.bagli(e)).map(async e => ({ defter: e.id, konu: (await oda(e.yerel.pair.secret)).topic, yan: YAN[e.yerel.pair.side] }))); }
  dur() { this.no++; this.imza = ''; for (const k of this.kanal) k.close(); this.kanal = []; clearTimeout(this.bek); }
  async kur() {
    if (!this.acik || document.hidden) return; const L = this.hedef(), imza = L.map(e => e.id + e.yerel.pair.secret + e.yerel.pair.side).sort().join(); if (imza === this.imza) return; this.dur(); this.imza = imza; if (!L.length) return; const no = this.no;
    const H = await Promise.all(L.map(async e => ({ id: e.id, yan: e.yerel.pair.side, oda: await oda(e.yerel.pair.secret) }))); if (no !== this.no) return;
    if (session.dev) { this.kanal = H.map(x => { const k = new BcChannel(x.oda.topic, x.yan); k.onmsg = s => this._duy(s, [x]); return k; }); return; }
    const adres = Object.assign({}, DEFAULT_SIGNAL, local.get('signal')).mqtt; if (!adres?.length) return;
    const baglan = () => { if (no !== this.no) return; const k = new MqttChannel(adres[this.sira % adres.length], H[0].oda.topic, H[0].yan); this.kanal = [k]; k.onmsg = s => this._duy(s, H); k.onstate = v => { if (v) { clearTimeout(this.bek); if (H.length > 1) try { k.ws.send(abone(H.slice(1).map(x => `duokk/${x.oda.topic}/${x.yan === 'A' ? 'b' : 'a'}`))); } catch {} } };
      clearTimeout(this.bek); this.bek = setTimeout(() => { if (no !== this.no || k.up) return; k.close(); this.sira++; baglan(); }, 9000); }; baglan(); // bu aracı yanıt vermezse sıradaki
  }
  async _duy(s, H) {
    for (const x of H) {
      const m = await x.oda.open(s); if (!m) continue; if (m[0] !== 'H' || x.id === defterler.id) return;
      const t = Date.now(), v = this.var_.get(x.id) || { son: 0 }, yeni = !v.burada; v.at = t; v.burada = true; this.var_.set(x.id, v); if (yeni) this.emit('degisti', x.id);
      const e = defterler.al(x.id); if (e && yeni && t - v.son > ARA) { v.son = t; this.emit('geldi', { defter: x.id, kisi: e.yerel.pair?.partner || null, etiket: e, at: t }); } return;
    }
  }
  _sil() { const t = Date.now(); for (const [id, v] of this.var_) if (v.burada && t - v.at > OMUR) { v.burada = false; this.emit('degisti', id); } }
  burada(id) { return !!this.var_.get(id)?.burada; }
})();
