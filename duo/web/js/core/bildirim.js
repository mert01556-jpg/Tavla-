// Bildirimler: davet ve mesaj, partnerin uygulaması kapalıyken de telefonuna ulaşsın. Ekran parçaları: js/screens/sh-bildirim.js. Biçim ve ileriki Firebase adımları: docs/BILDIRIM.md
//  * İki telefon da açıksa bu dosya susar: oyun daveti ve sohbet her zamanki hattan gider.
//  * Karşısı yoksa haber, ikisinin odasındaki “zil” konusuna mühürlü bırakılır (aracı onu saklar; telefon sonradan ağa gelse de alır). Karşıdaki telefon “aldım” der.
//  * Bu telefon öndeyken gelenleri bu dosya karşılar; arkadayken ya da kapalıyken Android servisi (ZilServis) karşılar ve sistem bildirimi gösterir. İkisi aynı anda dinlemez.
// Konu: duokk/<oda>/n<gönderen yan>/<yuva>   yuva: d davet (saklı) • m mesaj (saklı) • o anlık
// Gövde: '~' + mühür('N' + JSON). JSON: {t, id, at, …}
//   davet {exp, dev, game, level} • mesaj {dev, n, l:[{x, at}], ops} • iptal • aldi {nasil: gosterildi|ekranda|kapali} • sonra • geliyor • yokla
import { Emitter, uid } from './util.js';
import { local, store, blobs, defterler } from './store.js';
import { session } from './session.js';
import { runtime } from './runtime.js';
import { zil } from './zil.js';
import { deriveRoom } from './net/crypto.js';
import { DEFAULT_SIGNAL } from './net/signal.js';
import { GAMES, gameById } from '../games/registry.js';

const N = globalThis.DuoZil, SURE = 15 * 6e4, SAPMA = 12e4, YAN = { A: 'B', B: 'A' }, YUVA = { davet: 'd', mesaj: 'm' };
const te = new TextEncoder(), json = s => { try { return JSON.parse(s); } catch { return null; } };

// ---------- taşıyıcı: tek küçük arayüz. Firebase gelince yalnız bu sınıf değişir ----------
/** gonder(defter, ileti) → Promise<kaç yoldan gitti>   sil(defter, tur): saklananı kaldır   dinle: fn(defter, ileti)
 *  Şimdilik MQTT: sayfanın zaten açık olan bağlantılarını kullanır (Link'in üç aracısı + zil.js'in tek bağlantısı), yenisini kurmaz. */
class Tasiyici {
  constructor(dinle) { this.dinle = dinle; this.odalar = new Map(); this.sakli = new Map(); }
  async oda(e) { const p = e?.yerel.pair; if (!p?.secret) return null; let o = this.odalar.get(p.secret); if (!o) this.odalar.set(p.secret, o = deriveRoom('pair:' + p.secret)); return o; }
  get kanallar() { return [...(session.link && !session.pairCode ? session.link.channels.map(c => [c, defterler.id]) : []), ...zil.kanal.map(c => [c, null])].filter(([c]) => c.relay); }
  static paket(tur, govde) { const n = [], o = govde.length; let x = o; do { let d = x % 128; x = x / 128 | 0; if (x) d |= 128; n.push(d); } while (x); const u = new Uint8Array(1 + n.length + o); u[0] = tur; u.set(n, 1); u.set(govde, 1 + n.length); return u; }
  static metin(s) { const u = te.encode(s); return [u.length >> 8, u.length & 255, ...u]; }
  _yay(c, konu, govde, sakli) { if (c.name === 'bc') { if (govde) c.send(govde); return true; } if (!c.up || c.ws?.readyState !== 1) return false; c.ws.send(Tasiyici.paket(sakli ? 0x31 : 0x30, [...Tasiyici.metin(konu), ...te.encode(govde)])); return true; }
  /** Açılan her bağlantıya zil konularını ekle, bekleyen saklı iletileri ona da bırak. yeniden: saklananları aracıdan bir daha iste */
  async bagla(yeniden) {
    for (const [c, tek] of this.kanallar) {
      const ws = c.name === 'bc' ? c : c.ws; if (!c.up || !ws || c._zil === ws && !yeniden) continue; c._zil = ws; if (!c._zilDuy) { c._zilDuy = true; const eski = c.onmsg; c.onmsg = s => { if (typeof s !== 'string' || s === '') return; if (s[0] === '~') this._duy(s, c); else eski?.(s); }; }
      const L = defterler.liste.filter(e => defterler.bagli(e) && (tek === null ? e.id !== defterler.id : e.id === tek)), konu = []; for (const e of L) { const o = await this.oda(e), k = `duokk/${o.topic}/n${YAN[e.yerel.pair.side].toLowerCase()}/`; konu.push(k + 'd', k + 'm', k + 'o'); }
      if (!konu.length || !c.up || c.name === 'bc') continue; try { c.ws.send(Tasiyici.paket(0x82, [0, 3, ...konu.flatMap(k => [...Tasiyici.metin(k), 0])])); for (const s of this.sakli.values()) if (tek === null || s.defter === tek) this._yay(c, s.konu, s.govde, true); } catch (x) { console.warn('zil', x); c._zil = null; }
    }
  }
  async gonder(defter, m) {
    const e = defterler.al(defter), o = await this.oda(e); if (!o) return 0; const y = YUVA[m.t] || 'o', konu = `duokk/${o.topic}/n${e.yerel.pair.side.toLowerCase()}/${y}`, govde = '~' + await o.seal('N' + JSON.stringify(m)); if (y !== 'o') this.sakli.set(konu, { defter, konu, govde }); return this._dagit(defter, konu, govde, y !== 'o');
  }
  async sil(defter, tur) { const e = defterler.al(defter), o = await this.oda(e); if (!o) return; const konu = `duokk/${o.topic}/n${e.yerel.pair.side.toLowerCase()}/${YUVA[tur]}`; this.sakli.delete(konu); this._dagit(defter, konu, '', true); }
  _dagit(defter, konu, govde, sakli) { let n = 0; for (const [c, tek] of this.kanallar) if (tek === null ? defter !== defterler.id : tek === defter) try { if (this._yay(c, konu, govde, sakli)) n++; } catch {} return n; }
  async _duy(s, c) {
    if (document.hidden && !globalThis.__zilArka) { c._zil = null; if (!N || api.servis) return; } // arkadayken servis karşılar; öne gelince saklananlar yeniden istenir
    for (const e of defterler.liste) { const o = await this.oda(e); if (!o) continue; const m = await o.open(s.slice(1)); if (m === null) continue; const x = m[0] === 'N' && json(m.slice(1)); if (!x || typeof x.id !== 'string' || x.id.length > 40) return;
      if (YUVA[x.t] && c.name !== 'bc') { const k = `duokk/${o.topic}/n${YAN[e.yerel.pair.side].toLowerCase()}/${YUVA[x.t]}`; for (const [b, tek] of this.kanallar) if (tek === null || tek === e.id) try { this._yay(b, k, '', true); } catch {} } this.dinle(e.id, x); return; }
  }
}

const api = new (class Bildirim extends Emitter {
  constructor() {
    super(); this.posta = new Tasiyici((d, m) => this._gel(d, m)); this.davet = null; this.uzak = false; this.gorulen = []; this.yok = new Map(); this.bek = new Map(); this.servis = false; const k = local.get('davetim'); if (k?.exp > Date.now() && defterler.al(k.defter)) this.davet = { ...k, durum: k.durum === 'gidiyor' ? 'yok' : k.durum };
    // Yan taraf bu ekrana bakıyor mu? (telefonu kilitliyse hat birkaç saniye daha açık görünür: o arada giden davet de bildirim olsun)
    session.onMsg('gz', v => { this.uzak = !v; if (v) this._geldi(); }); const goz = () => session.online && session.send('gz', document.hidden ? 0 : 1); document.addEventListener('visibilitychange', () => { goz(); if (!document.hidden) { this._gelen(); this.posta.bagla(true); this._oku(); this.emit('durum'); } });
    session.on('online', () => { this.uzak = false; if (document.hidden) goz(); this._geldi(); }); session.on('offline', () => { this.uzak = false; });
    session.on('defter', () => this._oku()); defterler.on('liste', () => this._ayar()); session.on('partner', () => this._ayar()); session.on('blob', () => this._ayar()); store.on('change', (a, v, uzaktan) => this._sohbet(a, v, uzaktan)); local.on('kapaliZil', () => this._ayar()); local.on('signal', () => this._ayar()); local.on('name', () => this._ayar());
    runtime.on('leave', d => { if (this.davet?.oyunda && this.davet.id === d.id) this.iptal(); }); runtime.on('phase', p => { if (p !== 'ready' && this.davet?.oyunda) this._bit('basladi'); });
    globalThis.__duoZil = t => { if (t === 'ac') this._acil(); else this.emit('durum', t); if (t !== 'ac') this._ayar(true); }; setInterval(() => this._tik(), 1000); this._gelen(); this._ayar(true); setTimeout(() => this._acil(), 0);
  }

  // ---------- bu telefonun durumu ----------
  /** Android kabuğu bildirim gösterebiliyor mu */ get var() { return !!N; }
  /** {izin: granted|prompt|denied, davet, mesaj (kanallar açık mı), marka, pil, kisitli, servis, hat:{durum, at, hata}} — tarayıcıda null */
  durum() { return N ? json(N.durum()) : null; }
  izin() { N?.izin(); } ac(hangi) { N?.ac(hangi); }
  get kapaliyken() { return local.get('kapaliZil', true) !== false; }
  dene() { const e = defterler.aktif, p = e.yerel.pair?.partner; return !!N?.dene(e.id, p?.name || 'DUO', renk(p), yuzAdi(p)); }

  /** Servisin bilmesi gerekenleri yaz: bütün defterlerin kişileri, aracılar, oyun adları */
  _ayar(hemen) { if (!N || session.dev && !globalThis.__zilSina) return; clearTimeout(this._at); this._at = setTimeout(() => this._yaz().catch(x => console.warn('zil ayar', x)), hemen ? 0 : 500); }
  async _yaz() {
    const L = defterler.liste.filter(e => defterler.bagli(e)).sort((a, b) => a.id < b.id ? -1 : 1), kisiler = L.map(e => { const p = e.yerel.pair.partner; return { defter: e.id, gizli: e.yerel.pair.secret, yan: e.yerel.pair.side, ad: p?.name || 'Partnerin', renk: renk(p), yuz: yuzAdi(p) }; });
    for (const e of L) { const a = e.yerel.pair.partner?.avatar, y = local.get('zilYuz', {}); if (!String(a).startsWith('blob:') || y[e.id] === a) continue; const v = await blobs.disari(defterler.blobName(e.id), a.slice(5)); if (v) { const k = await kucult(v); if (k) { N.yuz(e.id, k); local.set('zilYuz', { ...local.get('zilYuz', {}), [e.id]: a }); } } }
    const yz = local.get('zilYuz', {}), kal = Object.fromEntries(Object.entries(yz).filter(([k]) => L.some(e => e.id === k))); if (Object.keys(kal).length !== Object.keys(yz).length) local.set('zilYuz', kal); // kabuk, listeden çıkan kişinin fotoğrafını siler
    const s = JSON.stringify({ v: 1, acik: this.kapaliyken, aracilar: Object.assign({}, DEFAULT_SIGNAL, local.get('signal')).mqtt || [], kisiler, oyunlar: Object.fromEntries(GAMES.map(g => [g.id, { ad: g.title, soz: soz(g), resim: `assets/art/banner/${g.id}.webp` }])) }); if (s !== this._son) { this._son = s; N.ayar(s); } this.servis = this.kapaliyken && kisiler.length > 0 && this.durum()?.izin === 'granted';
  }

  // ---------- çağırma ----------
  /** Partner burada mı: bağlı ve ekrana bakıyor */
  get yaninda() { return session.online && !this.uzak; }
  /** Partneri çağır. game verilmezse “DUO’ya gel”. O gelince oyun kendiliğinden açılır. */
  async cagir({ game = null, level = 0, params = {} } = {}) {
    if (!session.paired) return null; if (this.yaninda) { if (game) runtime.play(game, level, params); return null; } if (this.davet) await this.iptal(true);
    return this._yolla({ game, level, params });
  }
  async _yolla(x) {
    const at = Date.now(), d = this.davet = { id: uid(8), defter: defterler.id, at, exp: at + SURE, durum: 'gidiyor', ...x }; this._kaydet(); this.emit('davet', d); const n = await this.posta.gonder(d.defter, { t: 'davet', id: d.id, at, exp: d.exp, dev: local.get('device'), game: d.game, level: d.level }); d.yol = n; return d;
  }
  /** sessiz: yerine yenisi gidecek */
  async iptal(sessiz) { const d = this.davet; if (!d) return; this.davet = null; local.set('davetim', null); if (!sessiz) this.emit('davet', null, 'iptal', d); await this.posta.sil(d.defter, 'davet'); if (!sessiz) await this.posta.gonder(d.defter, { t: 'iptal', id: d.id, at: Date.now() }); }
  _kaydet() { const d = this.davet; local.set('davetim', d && !d.oyunda ? { id: d.id, defter: d.defter, at: d.at, exp: d.exp, durum: d.durum, game: d.game, level: d.level, params: d.params } : null); }
  _dur(durum, x) { const d = this.davet; if (!d || d.durum === durum) return; d.durum = durum; Object.assign(d, x); this._kaydet(); this.emit('davet', d, durum); }
  _bit(neden) { const d = this.davet; if (!d) return; this.davet = null; local.set('davetim', null); this.posta.sil(d.defter, 'davet'); this.emit('davet', null, neden, d); }
  /** Partner geldi: çağırdığım oyun başlasın */
  _geldi() {
    this._temiz(defterler.id); if (N) for (const t of ['davet', 'kacan']) N.sil(t, defterler.id); const d = this.davet; if (!d || d.defter !== defterler.id || d.oyunda || document.hidden) return; this._bit('geldi'); if (!d.game) return;
    if (runtime.active && runtime.phase !== 'result') return void this.emit('sor', d); if (session.uyumlu) runtime.play(d.game, d.level, d.params);
  }
  _tik() {
    if (document.hidden) return; const t = Date.now(), d = this.davet, c = runtime.cur; this.posta.bagla(); if (session.online && d && !this.uzak && !d.oyunda && d.defter === defterler.id) this._geldi();
    if (d && d.exp < t) this._bit('gecti'); else if (d?.durum === 'gidiyor' && t - d.at > 9000) this._dur('yok');
    // Oyun davetim ekranda bekliyor ama karşısı yok ya da ekranı kapalı: telefonunu çaldır
    if (c && !c.solo && !c.hub && runtime.phase === 'ready' && !c.resume && !this.yaninda) { c._zil ||= t; if (t - c._zil > (this.uzak ? 300 : 3500) && !this.davet && c._cald !== c.id) { c._cald = c.id; this._yolla({ id: c.id, oyunda: 1, game: c.game, level: c.level, params: c.params }); } } else if (c) { c._zil = 0; if (this.davet?.oyunda && this.yaninda) this._bit('geldi'); }
  }
  /** Partnerin telefonuna haber ulaşıyor mu → 'gosterildi' | 'ekranda' | 'kapali' | null (ulaşılamıyor) */
  async yokla(ms = 9000) { if (!session.paired) return null; if (this.yaninda) return 'ekranda'; await this.posta.bagla(); const id = uid(8), g = { t: 'yokla', id, at: Date.now() }; return new Promise(res => { const bit = v => { clearInterval(iv); clearTimeout(tm); this.yok.delete(id); res(v); }, yolla = () => this.posta.gonder(defterler.id, g), iv = setInterval(yolla, 2500), tm = setTimeout(() => bit(null), ms); this.yok.set(id, bit); yolla(); }); }

  // ---------- sohbet ----------
  /** Partner yokken yazdıklarım: hepsi tek bildirimde birikir. Kaydın kendisi de gider; telefonu açınca mesaj deftere düşmüş olur. */
  _sohbet(k, v, uzaktan) {
    if (uzaktan || typeof k !== 'string' || !k.startsWith('chat/') || !session.paired) return; const d = defterler.id, b = this.bek.get(d) || { l: new Map() }; if (!v) { if (!b.l.delete(k)) return; } else { if (this.yaninda || v.f !== local.get('device')) return; b.l.set(k, store.d.k[k]); while (b.l.size > 20) b.l.delete(b.l.keys().next().value); }
    this.bek.set(d, b); clearTimeout(b.tm); b.tm = setTimeout(() => this._mesajYolla(d, b), v ? 900 : 100);
  }
  async _mesajYolla(d, b) {
    if (this.bek.get(d) !== b) return; if (!b.l.size) return void this._temiz(d); const L = [...b.l].slice(-20), at = Date.now(); let ops = Object.fromEntries(L); while (JSON.stringify(ops).length > 24000) { const k = Object.keys(ops)[0]; if (Object.keys(ops).length < 2) break; delete ops[k]; }
    b.id = 'm' + uid(7); await this.posta.gonder(d, { t: 'mesaj', id: b.id, at, dev: local.get('device'), n: b.l.size, l: L.slice(-6).map(([, e]) => ({ x: ozet(e.v), at: e.v.at })), ops });
  }
  _temiz(d) { const b = this.bek.get(d); if (!b) return; clearTimeout(b.tm); this.bek.delete(d); if (b.id) this.posta.sil(d, 'mesaj'); }
  /** Uygulama kapalıyken gelen sohbet kayıtları (servis biriktirir). Yalnız sohbet anahtarları ve yalnız bilinen telefondan */
  _isle(defter, m) {
    const e = defterler.al(defter); if (!e || !m?.ops || typeof m.ops !== 'object' || e.kimlik.length && !defterler.taniyor(defter, [m.dev])) return false; const k = {}, enGec = Date.now() + 864e5; for (const a in m.ops) { const o = m.ops[a]; if (/^chat\/[\w-]{4,40}$/.test(a) && o && typeof o.t === 'number' && o.t < enGec && o.v && o.v.f === m.dev && typeof o.v.at === 'number' && JSON.stringify(o).length < 9000) k[a] = { v: o.v, t: o.t, d: String(o.d || m.dev) }; }
    if (!Object.keys(k).length) return false; if (defter === defterler.id) store.merge({ k }); else defterler.kat(defter, { k }); return true;
  }
  _gelen() { if (!N) return; const x = json(N.al()); if (x?.acilis) this.acilis = x.acilis; for (const g of x?.gelen || []) this._isle(g.defter, g.m); }
  /** Bu defterin bildirimleri artık gerekmiyor */
  _oku() { if (N && !document.hidden) N.sil('mesaj', defterler.id); }

  // ---------- gelen ----------
  _gel(defter, m) {
    const g = this.gorulen, ilk = !g.includes(m.id + m.t), t = Date.now(), e = defterler.al(defter), acik = defter === defterler.id; if (ilk) { g.push(m.id + m.t); if (g.length > 80) g.shift(); } const de = (t, nasil) => this.posta.gonder(defter, { t, id: m.id, at: Date.now(), nasil }), arka = document.hidden, oku = acik ? 'ekranda' : 'gosterildi'; // başka defter açıksa bunu ona söyleme: yalnız “haberi aldı” bilinir
    if (m.t === 'davet') { if (!(m.exp > t - 5000) || m.game && !gameById(m.game)) return; const gorundu = arka ? !ilk || N?.goster('davet', defter, JSON.stringify(m)) : true; de('aldi', arka ? gorundu ? 'gosterildi' : 'kapali' : oku); if (!ilk || arka) return; this.gelen = { ...m, defter }; this.emit('gelen', this.gelen, acik); }
    else if (m.t === 'mesaj') { de('aldi', arka ? N?.goster('mesaj', defter, JSON.stringify(m)) ? 'gosterildi' : 'kapali' : oku); if (!ilk) return; this._isle(defter, m); if (!acik && !arka) this.emit('mesaj', defter, m, e); }
    else if (m.t === 'iptal') { if (this.gelen?.id === m.id) { this.gelen = null; this.emit('gelen', null); } N?.sil('davet', defter); }
    else if (m.t === 'yokla') { if (Math.abs(t - m.at) < 6e4 + SAPMA) de('aldi', oku); }
    else if (m.t === 'aldi') { const y = this.yok.get(m.id); if (y) return y(m.nasil || 'gosterildi'); if (this.davet?.id === m.id && !['geliyor'].includes(this.davet.durum)) this._dur(m.nasil === 'kapali' ? 'kapali' : m.nasil === 'ekranda' ? 'ekranda' : 'gitti'); for (const [d, b] of this.bek) if (d === defter && b.id === m.id) { this.posta.sil(d, 'mesaj'); this.emit('mesajGitti', d, m.nasil); } }
    else if (m.t === 'geliyor') { if (this.davet?.id === m.id) this._dur('geliyor'); }
    else if (m.t === 'sonra') { if (this.davet?.id === m.id) this._bit('sonra'); }
  }
  /** Ekrandaki davete yanıt. evet: o deftere geçmek ekranın işi */
  yanitla(evet) { const g = this.gelen; if (!g) return; this.gelen = null; N?.sil('davet', g.defter); this.posta.gonder(g.defter, { t: evet ? 'geliyor' : 'sonra', id: g.id, at: Date.now() }); }

  // ---------- bildirime dokununca ----------
  _acil() { if (N) this._gelen(); const a = this.acilis; if (!a) return; this.acilis = null; if (!defterler.al(a.defter)) return; if (a.t === 'davet') { N?.sil('davet', a.defter); this.gorulen.push(a.id + 'davet'); this._gidiyorum(a); } this.emit('acilis', a); }
  /** “Geliyorum” haberi: hat açılana dek yinelenir */
  _gidiyorum(a) { let n = 0; const yolla = async () => { if (session.online || n++ > 12) return clearInterval(iv); if (await this.posta.gonder(a.defter, { t: 'geliyor', id: a.id, at: Date.now() })) clearInterval(iv); }, iv = setInterval(yolla, 1500); yolla(); }
})();
export const bildirim = api;

const renk = p => p?.hue === 'cyan' ? '#6fdcf5' : '#ff8fc4', yuzAdi = p => String(p?.avatar || '').startsWith('blob:') ? 'foto' : /^[a-z]{2,12}$/.test(p?.avatar || '') ? p.avatar : '';
const soz = g => g.vs ? `${g.title} için meydan okuyor. Kaçmak yok!` : g.kind === 'takim' ? `${g.title} için yanında seni istiyor.` : g.hub ? 'Adanızda seni bekliyor.' : `${g.title} oynayalım diyor. Geliyor musun?`;
const ozet = v => String(v.k === 'voice' ? 'Sana sesli not bıraktı' : v.k === 'beat' ? 'Sana kalp atışını yolladı' : v.x || 'Sana yazdı').slice(0, 300);
/** Bildirimde görünecek kadar küçük, kare fotoğraf */
async function kucult(v) { try { const i = new Image(); i.src = v; await i.decode(); const c = document.createElement('canvas'), n = Math.min(i.naturalWidth, i.naturalHeight); c.width = c.height = 192; c.getContext('2d').drawImage(i, (i.naturalWidth - n) / 2, (i.naturalHeight - n) / 2, n, n, 0, 0, 192, 192); return c.toDataURL('image/jpeg', .85); } catch { return null; } }
