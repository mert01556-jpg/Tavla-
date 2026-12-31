// Yan ekran: registry'de `yon:'yatay'` olan oyunlar telefon yan çevrilerek oynanır; uygulamanın geri kalanı diktir. Belgesi: docs/GAME_API.md → “Yan ekran”.
// Akış: iki taraf hazır → örtü kapanır → Android'den yan ekran istenir → ekran dönünce oyun yeni boyuna yerleşir → örtü açılır → geri sayım.
// Oyunun kökü daha yüklenirken yan ölçüye getirilir (hazır ekranının arkasında): dönüşte yeniden kurulum gerekmez, yarım yerleşmiş kare görünmez.
// Köprü yoksa (tarayıcı, masaüstü) ekranı biz çeviremeyiz: görünümün eni boyundan büyükse yan düzen, değilse dik düzen kullanılır.
import { Emitter, h, sleep } from './util.js';
import { local } from './store.js';
import { audio } from './audio.js';
import { haptic, ekranYonu, donebilir } from './native.js';
import { icon } from './ui.js';

document.head.append(h('link', { rel: 'stylesheet', href: 'css/yatay.css' }));
const HTML = document.documentElement, GECE = '#070b1e', AKTIF = ['count', 'play', 'pause'], KENAR = ['width', 'height', 'right', 'bottom'], PAY = ['--st', '--sr', '--sb', '--sl'];
const kok = () => document.getElementById('app'), dokunmatik = navigator.maxTouchPoints > 0;
const yaziyor = () => !!document.activeElement?.matches?.('input:not([type=range]),textarea');
/** İki kare geçsin (yeni düzen çizilsin); sayfa arkadaysa takılmasın */
const kare = () => Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), sleep(160)]);

/** Ekran yan mı? Dokunmatikte en aynı kalıp yalnız boy değişirse bu klavyedir, dönüş sayılmaz. */
let sonEn = innerWidth, yanMi = innerWidth > innerHeight;
const genis = () => { const w = innerWidth, b = innerHeight; if (w !== sonEn) { sonEn = w; yanMi = yaziyor() && screen.width ? screen.width > screen.height : w > b; } else if (!dokunmatik) yanMi = w > b; return yanMi; };

/** Güvenli alan payları (px): [üst, sağ, alt, sol] */
let sonda;
const paylar = () => { if (!sonda?.isConnected) kok()?.append(sonda = h('i.yn-olc')); const c = getComputedStyle(sonda); return ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(c['padding' + k]) || 0); };

export const yon = new (class extends Emitter {
  constructor() {
    super();
    this.yatay = false;    // şu an yan düzendeyiz (html.yatay)
    this.hedef = false;    // istenen düzen
    this.istenen = false;  // Android'den en son istenen yön
    this.d = null; this.evresi = 'idle'; this.ortu = null; this._no = 0; this._donus = null; this._isler = []; this._imza = ''; this._tutS = 0; this._boy = innerHeight; this._en = innerWidth; this._inat = false;
    addEventListener('resize', () => { this._klavye(); this._bak(); }); document.addEventListener('visibilitychange', () => this._bak());  globalThis.__duoInset = () => this._bak(); // çentik payı değişti (MainActivity.pushInsets)
    if (donebilir() && genis()) this._iste(false, GECE); // sayfa yan ekranda yeniden yüklendiyse menü dik açılır
  }

  // ---------- tercih (yalnız bu telefonda) ----------
  get tercih() { return local.get('yon', 'yatay') === 'dik' ? 'dik' : 'yatay'; }
  /** “Yatay / Dik” seçimi. Maç sürüyorsa ekran hemen döner. */
  sec(v) {
    if (v === this.tercih) return; local.set('yon', v); const d = this.d; if (d?.meta?.yon !== 'yatay') return;
    if (AKTIF.includes(this.evresi)) this.don(v === 'yatay'); else if (this.evresi === 'ready') { if (v === 'yatay' && genis()) this._uygula(true); else if (this.yatay) this.don(false); else if (d.root) { this._olculendir(d); this._bildir(true); } }
  }
  istiyor(d) { return d?.meta?.yon === 'yatay' && this.tercih === 'yatay'; }
  /** Bu telefon maç başlamadan dönecek mi? (kurucu geri sayımı ona göre uzatır) */
  donecek(d) { return this.istiyor(d) && !this.yatay && !this.hedef && (donebilir() || genis()); }

  // ---------- runtime çağırır ----------
  /** Oyunun kökü kuruldu: içerik hazır ekranının arkasında daha baştan son ölçüsünde yüklensin */
  kur(d) { this.d = d; d.boyutlar = new Set(); this._olculendir(d); this._imza = JSON.stringify(this.boyut(d)); }
  _olculendir(d) {
    const s = d.root.style, y = d.yatay = this.istiyor(d) && (this.yatay || donebilir() || genis()); d.root.classList.toggle('yatay', y); this._sil(d); if (!y || this.yatay) return;
    const [ust, , alt] = paylar(); Object.assign(s, { width: Math.max(innerWidth, innerHeight) + 'px', height: Math.min(innerWidth, innerHeight) + 'px', right: 'auto', bottom: 'auto' });
    if (!genis()) PAY.forEach((k, i) => s.setProperty(k, [0, alt, 0, ust][i] + 'px')); // çentik dikken üstte, yan dönünce solda kalır
  }
  _sil(d) { for (const k of KENAR) d.root.style[k] = ''; for (const k of PAY) d.root.style.removeProperty(k); }
  evre(p, d) {
    this.evresi = p; if (d) this.d = d;
    if (p === 'ready') { this._tutS = 0; if (!this.istiyor(d)) { if (this.yatay || this.hedef) this.don(false); } else if (genis()) { this.hedef = true; this._uygula(true); } /* zaten yan tutuluyorsa hazır ekranı da yan çizilir */ }
    else if (p === 'count') { const v = this.istiyor(d); if (v !== this.hedef || v && !this.istenen && donebilir()) this.don(v); }
    else if (p === 'idle') { this.d = null; this._bosta(); }
  }
  /** Oyun kapandı: ardından hemen yenisi başlamıyorsa dik ekrana dön */
  _bosta() { queueMicrotask(() => { if (this.evresi !== 'idle' || !this.hedef && !this.yatay || this._donus && !this.hedef) return; const s = this._tutS - performance.now(); if (s > 0) setTimeout(() => this.evresi === 'idle' && this._bosta(), s + 20); else this.don(false); }); }
  /** Aynı oyun birazdan yeniden başlayacak (yeniden başlatma): o ana dek ekranı çevirme */
  tut(ms) { this._tutS = performance.now() + ms; }

  /** Oyunun gördüğü ölçü: {w, h, yatay, st, sr, sb, sl} */
  boyut(d = this.d) { const r = d?.root, c = r?.style, [st, sr, sb, sl] = c?.getPropertyValue('--sl') ? PAY.map(k => parseFloat(c.getPropertyValue(k)) || 0) : paylar(); return { w: r?.clientWidth || innerWidth, h: r?.clientHeight || innerHeight, yatay: !!d?.yatay, st, sr, sb, sl }; }
  /** Ölçü değiştiyse oyuna haber ver; işi süren oyun söz (Promise) döndürür, örtü onu bekler */
  async _bildir(zorla) {
    const d = this.d; if (!d?.root?.isConnected) return; const b = this.boyut(d), z = JSON.stringify(b); if (!zorla && z === this._imza) return; this._imza = z;
    await Promise.race([Promise.all([...d.boyutlar].map(async f => { try { await f(b); } catch (e) { console.error(e); } })), sleep(1500)]);
  }

  // ---------- dönüş ----------
  _iste(v, renk) { this.istenen = v; ekranYonu(v, renk); }
  _uygula(v) { const d = this.d, eski = this.yatay; this.yatay = v; HTML.classList.toggle('yatay', v); if (d?.root) { d.yatay = v; d.root.classList.toggle('yatay', v); this._sil(d); } if (eski !== v) this.emit('degisti', v); }
  _bitir() { for (const f of this._isler.splice(0)) try { f(); } catch (e) { console.error(e); } }
  /** Yan (true) ya da dik (false) düzene geç. altinda: örtü kapalıyken, ekran döndükten sonra yapılacak iş (ör. sonuç ekranını kurmak); değişecek bir şey yoksa hemen yapılır */
  don(v, altinda) {
    if (altinda) this._isler.push(altinda); if (this._donus && this.hedef === v) return this._donus;
    this.hedef = v; const no = ++this._no; return this._donus = this._cevir(v, () => this._no === no).finally(() => this._bitti(no));
  }
  /** Ekran istenen yöne geçene dek bekle (en çok `en` ms); geçtiyse true. Sayfa takılırsa o süre sayılmaz: yavaş telefonda "dönmüyor" sanılmasın */
  async _dondu(v, en, taze) { for (let t = 0, s = performance.now(); taze() && genis() !== v && t < en;) { await sleep(40); const n = performance.now(); t += Math.min(n - s, 80); s = n; } return genis() === v; }
  /** Dönüş bitti. O sırada pencere yeniden değişmiş olabilir: aynı karede yeniden bak (örtü açılmadan geri kapanır) */
  _bitti(no) { if (this._no !== no) return; this._donus = null; this._bak(); }
  async _cevir(v, taze) {
    const kopru = donebilir();
    if (!kopru) { if (v !== this.yatay && (!v || genis())) { this._uygula(v); this._bildir(true); } return this._bitir(); }
    if (v === this.yatay && this.istenen === v && !this.ortu) return this._bitir();
    const t0 = performance.now(), ilk = v && local.get('yonIpucu', 0) < 3, yarim = this.istenen !== v && genis() === v; // yarim: öbür yöne dönüş daha bitmemiş olabilir
    this._kapa(v, ilk); await sleep(ilk ? 520 : 190); if (!taze()) return;
    this._iste(v, this.renk); if (yarim) await sleep(350);
    const oldu = await this._dondu(v, this._inat ? 500 : 2600, taze);
    if (!taze()) return; this._inat = !oldu; /* çoklu pencerede ya da tablette istek geçersiz kalabilir: oyun olduğu düzende sürer */ await sleep(60); if (!taze()) return;
    this._uygula(v && genis()); this._bitir(); await kare(); await this._bildir(true); await kare();
    const kal = (v ? ilk ? 1800 : 1250 : 640) - (performance.now() - t0); if (kal > 0) await sleep(kal); if (!taze()) return;
    this._ac(); setTimeout(() => taze() && this._iste(v, GECE), 400); // pencere zeminini geceye geri al
  }
  _kapa(v, ipucu, hemen) {
    const m = this.d?.meta || this.sonM || {}, [a, b] = m.sky || ['#0b1230', '#231540']; this.sonM = m; this.renk = b; if (donebilir()) HTML.style.backgroundColor = b; /* dönüşte WebView eski boydaki karenin dışını sayfa zeminiyle boyar: örtüyle aynı renk olsun, köşe kararmasın */ let o = this.ortu;
    if (!o) { o = this.ortu = h('div.yn'); kok().append(o); audio.sfx('swoosh', { vol: .55, pitch: v ? 1 : .85 }); haptic(12); }
    o.className = 'yn' + (v ? '' : ' dik') + (hemen ? ' hemen' : ''); for (const [k, x] of [['--c1', m.c1 || '#6fdcf5'], ['--c2', m.c2 || '#ff8fc4'], ['--s0', a], ['--s1', b]]) o.style.setProperty(k, x);
    if (ipucu) local.set('yonIpucu', local.get('yonIpucu', 0) + 1);
    o.replaceChildren(h('div.yn-i', h('div.yn-r', h('i.yn-t.a'), m.id && h('img', { src: `assets/art/worlds/${m.id}.webp`, alt: '', onerror: e => e.target.remove() }), h('i.yn-t.b')), h('b', v ? 'Telefonu yan çevir' : 'Telefonu dik tut'), v && h('span', `${m.title || 'Oyun'} karşılıklı, yan ekranda oynanır`), ipucu && h('small', 'Dik oynamak istersen: Duraklat → Ekran')));
    clearTimeout(this._emniyet); this._emniyet = setTimeout(() => { const y = this.hedef && genis(); if (y !== this.yatay) this._uygula(y); this._bitir(); this._ac(); }, 7000); // ne olursa olsun örtü takılı kalmasın; açılmadan önce düzen ekrana uydurulur
  }
  _ac() { const o = this.ortu; if (!o) return; this.ortu = null; clearTimeout(this._emniyet); o.classList.add('bye'); setTimeout(() => { o.remove(); if (!this.ortu) HTML.style.backgroundColor = ''; }, 340); }

  // ---------- ekran kendiliğinden değişirse ----------
  /** Panelde yazı yazılırken klavye pencereyi küçültür: arkadaki oyun yeniden ölçülmesin, boyu sabit kalsın */
  _klavye() {
    const r = this.d?.root, w = innerWidth, b = innerHeight; if (w !== this._en || b >= this._boy || !yaziyor()) { this._en = w; this._boy = b; if (this._sabit && r) r.style.height = r.style.bottom = ''; this._sabit = false; return; }
    if (r && !this._sabit && !r.style.height && !r.contains(document.activeElement)) { this._sabit = true; r.style.height = this._boy + 'px'; r.style.bottom = 'auto'; }
  }
  _bak() { if (this._uymuyor()) return void this._duzelt(); clearTimeout(this._bt); this._bt = setTimeout(() => this._olc(), 90); }
  /** Maç sürerken pencere bizden habersiz döndü mü? (uygulamaya dönüşte kısa süre dik görünmek, çoklu pencere, geç gelen dönüş) */
  _uymuyor() { return !document.hidden && !this._donus && donebilir() && AKTIF.includes(this.evresi) && this.istiyor(this.d) && (genis() !== this.yatay || !this.yatay && !this._inat); } // ikincisi: dönüş tam oturmadan ekran geri dikleşti; dönmeyi reddetmediyse yeniden iste
  /** Örtüyü hemen kapat, ekran yerine otursun, sonra eldeki yöne göre yerleş */
  _duzelt() {
    this.hedef = true; const no = ++this._no, taze = () => this._no === no; this._donus = (async () => {
      this._kapa(true, false, true); if (!this._inat) { let oldu = false; for (let i = 0; i < 2 && taze() && !oldu; i++) { this._iste(true, this.renk); oldu = await this._dondu(true, 1200, taze); } if (!taze()) return; this._inat = !oldu; } else if (genis()) this._inat = false; await sleep(160); if (!taze()) return;
      this._uygula(genis()); this._bitir(); await kare(); await this._bildir(true); await sleep(200); if (taze()) this._ac();
    })().finally(() => this._bitti(no));
  }
  _olc() {
    const d = this.d, e = this.evresi; if (document.hidden || this._donus || !d?.root || !(AKTIF.includes(e) || e === 'ready')) return;
    if (this.istiyor(d) && genis() !== this.yatay && (!donebilir() || this.yatay)) this._uygula(genis()); else if (e === 'ready' && !this.yatay) this._olculendir(d);
    this._bildir();
  }
})();

/** “Ekran: Yatay / Dik” seçici: duraklatma menüsü, hazır ekranı (cip) ve oyunların kurulum ekranı (levels.js → setup.extra). Yan ekranı olmayan oyunda null döner. */
export function yonSecici(meta, { cip } = {}) {
  if (meta?.yon !== 'yatay') return null; const simge = v => { const s = icon('smartphone', 19); if (v === 'yatay') s.style.transform = 'rotate(-90deg)'; return s; }, dokun = v => { audio.sfx('tick'); haptic.tap(); yon.sec(v); ciz(); };
  const el = cip ? h('button.yn-c', { onclick: () => dokun(yon.tercih === 'yatay' ? 'dik' : 'yatay') }) : h('div.yn-s', { role: 'radiogroup', 'aria-label': 'Ekran yönü' }, [['yatay', 'Yatay ekran'], ['dik', 'Dik ekran']].map(([v, t]) => h('button', { role: 'radio', dataset: { v }, onclick: () => v !== yon.tercih && dokun(v) }, simge(v), h('span', t))));
  const ciz = () => { const y = yon.tercih; if (cip) { el.replaceChildren(simge(y), y === 'yatay' ? 'Yatay ekran' : 'Dik ekran', icon('refresh-cw', 14)); el.setAttribute('aria-label', `Ekran yönü: ${y}. Değiştirmek için dokun`); } else for (const b of el.children) { const on = b.dataset.v === y; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); } }; ciz(); return el;
}
