// Yarım kalan oyun: iki uygulama birden kapanırsa (Android ikisini de öldürebilir) süren karşılaşma kaybolmasın.
// Oyun akarken ortak durum bu telefona yazılır; ikisi de geri gelince “devam mı?” sorulur, ikisi de isterse aynı yerden sürer.
// Tek telefon kapandıysa buna gerek yoktur: öbürü runtime'daki g:rejoin ile durumu zaten geri verir.
// Mesajlar: y:var {id,game,app,at,re} elimde bu var • y:ok {…tam durum} devam edelim • y:hayir {id} bırakalım • y:yok {id} o oyun bende bitti
import { h, hash, ek } from './util.js';
import { session } from './session.js';
import { local, blobs, defterler } from './store.js';
import { runtime } from './runtime.js';
import { gameById } from '../games/registry.js';
import { appVersion, haptic } from './native.js';
import { avatar, btn, sheet, toast, topSheet } from './ui.js';
import { audio } from './audio.js';

const KEY = '#yarim', LS = () => 'duo.yarim' + blobs.name.slice(9), /* her defterin kendi yarım maçı */ OMUR = 24 * 36e5, BICIM = 1, KISA = 300e3; // KISA: bundan küçük kayıt kapanırken eşzamanlı da yazılır (karakter)
const kim = () => session.partner?.name || 'Partnerin', cift = () => hash(local.get('pair')?.secret || '');
/** Aynı anahtarda daha yeni olan kazanır (Shared.merge ile aynı kural) */
const birlestir = (a = {}, b = {}) => { const o = { ...a }; for (const k in b) { const n = b[k], e = o[k]; if (Array.isArray(n) && (!e || n[1] > e[1] || (n[1] === e[1] && n[2] > e[2]))) o[k] = n; } return o; };
const once = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 2 ? 'az önce' : m < 60 ? `${m} dakika önce` : m < 1440 ? `${Math.round(m / 60)} saat önce` : 'dün'; };

export const yarim = new (class {
  constructor() {
    this.kayit = null; this.o = null; this.ben = false; this.onunOku = null; this.kirli = false; this.son = 0; this.sinirla = 0; this.bedel = 0; this.hazir = this._oku();
    runtime.on('phase', (p, d) => { if (p === 'play' && this._uygun(d)) this._izle(d); else if (p === 'pause') this.yaz(); else if (p === 'result' && d && !d.solo) this._bitti(d.id); });
    runtime.on('leave', d => { if (!d.solo && !d.hub) this._bitti(d.id); });
    const kapan = () => this.yaz(true);
    addEventListener('pagehide', kapan); document.addEventListener('visibilitychange', () => document.hidden && kapan());
    session.on('online', () => { this.sinirla = Date.now() + 1200; this._duyur(); }); session.on('offline', () => { this.o = this.onunOku = null; this.ben = false; this.kapat(); });
    session.on('unpaired', () => this.sil());
    defterler.on('ac', () => { this.kapat(); this.kayit = this.o = this.onunOku = null; this.ben = false; this.hazir = this._oku(); });
    session.onMsg('y:var', x => this._var(x)); session.onMsg('y:yok', x => { if (x?.id && [this.kayit?.id, this.o?.id].includes(x.id) && runtime.cur?.id !== x.id) { this.sil(); this.kapat(); } });
    session.onMsg('y:geri', x => { if (x?.id === this.onunOku?.id) { this.onunOku = null; this.sayfa?.ciz(); } });
    session.onMsg('y:hayir', x => { if (!x?.id || x.id !== this.teklif?.id) return; const acik = this.sayfa || this.ben; this._bitti(x.id); this.kapat(); if (acik) toast(`${kim()} yarım kalan oyunu bıraktı. Yenisine başlayabilirsiniz.`, { ic: 'info', ms: 3600 }); });
    session.onMsg('y:ok', x => this._onunOk(x)); setInterval(() => this._bak(), 700);
  }
  _uygun(d) { return !!d && !d.solo && !d.hub && !d.done && !!d.ep; }

  // ---------- yazma ----------
  _izle(d) {
    if (this.d === d) return; this.d = d; this.kirli = true; this.off?.(); this.off = d.ep.shared.on('*', () => { this.kirli = true; }); clearInterval(this.iv);
    this.iv = setInterval(() => { if (runtime.cur !== d || d.done) { clearInterval(this.iv); this.off?.(); this.d = null; return; } const t = performance.now(), ara = Math.min(9000, Math.max(1500, this.bedel * 60)); if (t - this.son > (this.kirli ? ara : 7000)) this.yaz(); }, 500);
  }
  /** Şimdiki karşılaşmayı sakla. kapaniyor: uygulama gidiyor, eşzamanlı da yaz */
  yaz(kapaniyor) {
    const d = runtime.cur; if (!this._uygun(d) || !d.started) return; const t0 = performance.now(); this.son = t0; this.kirli = false;
    const k = this.kayit = { v: BICIM, app: appVersion(), cift: cift(), id: d.id, game: d.game, level: d.level, params: d.params, seed: d.seed, gt: runtime.gameTime(), at: Date.now(), shared: d.ep.shared.d };
    if (kapaniyor) try { const s = JSON.stringify(k); if (s.length < KISA) localStorage.setItem(LS(), s); } catch {}
    blobs._tx('readwrite', s => s.put(k, KEY)).catch(e => console.warn('yarım oyun yazılamadı', e)); this.bedel = performance.now() - t0;
  }
  async _oku() {
    const no = defterler.id; let a = null, b = null; try { b = JSON.parse(localStorage.getItem(LS())); } catch {} try { a = await Promise.race([blobs._tx('readonly', s => s.get(KEY)), new Promise(r => setTimeout(r, 4000))]); } catch {}
    const k = [a, b].filter(x => x && typeof x === 'object' && x.id).sort((x, y) => y.at - x.at)[0]; if (this.kayit || !k || no !== defterler.id) return;
    if (k.v !== BICIM || k.app !== appVersion() || k.cift !== cift() || !gameById(k.game) || Math.abs(Date.now() - k.at) > OMUR || this.bitenler.includes(k.id)) return this.sil();
    this.kayit = k; if (session.online) this._duyur(); else setTimeout(() => { if (this.kayit === k && !session.online && !runtime.active && !globalThis.__duoOffline) toast(`${gameById(k.game).title} yarım kaldı. ${kim()} gelince kaldığınız yerden sürebilirsiniz.`, { ic: 'clock', ms: 4200 }); }, 5000);
  }
  sil() { this.kayit = this.o = this.onunOku = null; this.ben = false; try { localStorage.removeItem(LS()); } catch {} blobs._tx('readwrite', s => s.delete(KEY)).catch(() => {}); }
  get bitenler() { return local.get('biten', []); }
  /** Bu karşılaşma artık bitti ya da bırakıldı: kaydı at, partnerin elinde kalırsa onu da reddet */
  _bitti(id) { if (!this.bitenler.includes(id)) local.set('biten', [...this.bitenler, id].slice(-24)); if (!this.kayit || this.kayit.id === id) this.sil(); }

  // ---------- iki telefon buluşunca ----------
  /** Ortada konuşulan oyun: benimki ya da onunki */
  get teklif() { const d = runtime.cur; return d && !d.solo && !d.hub ? null : this.kayit || this.o; }
  get bos() { return !runtime.cur; }
  _duyur(re) { const k = this.kayit; if (!k || !session.online || !this.teklif) return; session.send('y:var', { id: k.id, game: k.game, app: k.app, at: k.at, re: re ? 1 : 0 }); }
  async _var(x) {
    if (!x || typeof x.id !== 'string') return; await this.hazir; const d = runtime.cur; if (d && d.id === x.id) return; // ben hâlâ oyundayım: runtime durumu kendisi verir
    if (x.app !== appVersion() || !gameById(x.game) || this.bitenler.includes(x.id) || (d && !d.solo && !d.hub)) { session.send('y:yok', { id: x.id }); if (this.kayit?.id === x.id) this.sil(); return; }
    const k = this.kayit; if (k && k.id !== x.id) { if (k.at >= x.at) { session.send('y:yok', { id: x.id }); if (!x.re) this._duyur(); return; } this.sil(); }
    this.o = { id: x.id, game: x.game, at: x.at }; if (!x.re) session.send('y:var', { id: x.id, game: x.game, app: x.app, at: Math.max(x.at, this.kayit?.at || 0), re: 1 });
  }
  _onunOk(x) {
    if (!x?.id || this.bitenler.includes(x.id)) return x?.id && session.send('y:yok', { id: x.id }); if (this.teklif && this.teklif.id !== x.id) return; this.o ||= { id: x.id, game: x.game, at: x.at }; this.onunOku = x; if (this.ben) return this._basla();
    if (this.sayfa) this.sayfa.ciz(); else if (this.bos) this.sinirla = Math.min(this.sinirla, Date.now() + 1500); else toast(`${kim()} yarım kalan ${gameById(x.game)?.title || 'oyun'} için seni bekliyor`, { ic: 'play', ms: 4200 });
  }
  /** Ben devam etmek istiyorum */
  tamam() { const k = this.teklif; if (!k || this.ben || !session.online) return; this.ben = true; const s = this.kayit; session.send('y:ok', { id: k.id, game: k.game, at: k.at, ...(s && s.id === k.id ? { level: s.level, params: s.params, seed: s.seed, gt: s.gt, shared: s.shared } : {}) }); if (this.onunOku) this._basla(); else this.sayfa?.ciz(); }
  birak() { const k = this.teklif; if (k) { session.send('y:hayir', { id: k.id }); this._bitti(k.id); } this.kapat(); }
  _basla() {
    const a = this.kayit?.id === this.onunOku.id ? this.kayit : null, b = this.onunOku.seed !== undefined ? this.onunOku : null, k = a || b; this.kapat(); this.ben = false; this.o = this.onunOku = null; if (!k) return this.sil(); const { id, game, level, params, seed } = k; runtime.devam({ id, game, level, params, seed }, { gt: Math.max(a?.gt || 0, b?.gt || 0), shared: birlestir(a?.shared, b?.shared) });
  }

  // ---------- soru ----------
  /** Uygun an gelince sor; ekran değişince kapanan soru yeniden gelir */
  _bak() { if (this.ben && !this.bos) { this.ben = false; session.send('y:geri', { id: this.teklif?.id }); } if (this.sayfa) { if (!session.online || !this.bos) this.kapat(); return; } if (!this.o || !this.teklif || !session.online || !session.uyumlu || !this.bos || topSheet() || document.hidden || Date.now() < this.sinirla) return; const e = document.body.dataset.screen; if (!e || e === 'welcome' || e === 'game') return; if (this.oto) { this.tamam(); return; } this._sor(); }
  kapat() { const s = this.sayfa; this.sayfa = null; s?.api.close(); }
  _sor() {
    const k = this.teklif, g = gameById(k.game), kap = h('div.col', { style: { gap: '10px', marginTop: '18px' } }), ust = h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', margin: '2px 0 14px' } }), yazi = h('p.dim', { style: { textAlign: 'center', textWrap: 'balance' } }), s = this.sayfa = {};
    const res = h('img', { src: `assets/art/worlds/${k.game}-s.webp`, alt: '', style: { width: '112px', height: '112px', objectFit: 'contain' }, onerror: () => res.remove() }), P = session.isHost ? ['cyan', 'pink'] : ['pink', 'cyan']; ust.append(avatar({ ...session.me, hue: P[0] }, 50), res, avatar({ ...session.partner, hue: P[1] }, 50));
    s.ciz = () => {
      yazi.textContent = this.ben ? `${ek(kim(), 'i')} bekliyoruz. O da “Devam edelim” deyince başlıyor.` : this.onunOku ? `${kim()} devam etmek istiyor! ${g.title} ${once(k.at)} yarım kalmıştı.` : `${g.title}, ${once(k.at)} yarım kaldı. İkiniz de buradasınız: kaldığınız yerden sürsün mü?`;
      kap.replaceChildren(...(this.ben ? [] : [btn('Devam edelim', () => this.tamam(), { cls: 'primary block', ic: 'play' })]), btn(this.ben ? 'Vazgeç' : 'Bırakalım, kalsın', () => this.birak(), { cls: 'ghost block', sfx: 'back' }));
    };
    s.api = sheet(() => [ust, h('h3', { style: { textAlign: 'center' } }, 'Yarım kalan oyununuz var'), yazi, kap], { mid: true, lock: true, cls: 'yarim', onBack: () => { s.api.close(); this.sinirla = Date.now() + 3e5; toast('Oyununuz saklı, birazdan yeniden sorarız', { ic: 'clock' }); }, onClose: () => { if (this.sayfa === s) { this.sayfa = null; this.sinirla = Date.now() + 1500; } } }); s.ciz(); audio.sfx('magic', { vol: .7 }); haptic([14, 60, 14]);
  }
})();
globalThis.__duo.yarim = yarim;
