// Maç: ortak kayıttaki olay günlüğü (e/0, e/1 …) sırayla işlenir; iki telefon (ve bot) aynı günlükten aynı durumu kurar. Olay biçimleri kural.js başında.
// Vuran, fiziği kendi telefonunda sonuna dek hesaplar ve son yerleri olayla birlikte yazar; öteki telefon aynı fiziği oynatır. Sonuç birebir tutmazsa (farklı tarayıcı) 'kk' ana kareleri kullanılır.
//   'n/<olay>/<rol>' aynı anda kipte mühür (özet), 'a/<olay>/<rol>' iki mühür de gelince açılan vuruş (kurucu birleştirir)   'r/<olay>' sıradaki vuruşa rüzgâr isteği (yalnız bekleyen yazar)
import { bosDurum, isle, sahne, park, SURE } from './kural.js';
import { Vurus, R } from './fizik.js';
import { sira as delikSira } from './parkur.js';
import { rng } from '../../core/util.js';
import { ozet, tuz } from './muhur.js';
const T3 = x => Math.round(x * 1e3) / 1e3, KH = 8;
/** Olaydaki vuruş → fizik girdisi (iki telefonda aynı sayılar) */
export const girdi = v => v ? { c: v.c / 1e7, s: v.s / 1e7, g: v.g / 1000, agir: v.j === 'a', mik: v.j === 'm', ruz: v.w ? v.w.map(x => x / 100) : null } : null;
export const kodla = v => { const d = Math.hypot(v.c, v.s) || 1; return { c: Math.round(v.c / d * 1e7), s: Math.round(v.s / d * 1e7), g: Math.max(5, Math.min(1000, Math.round(v.g * 1000))), j: v.j || 0, w: v.w || 0, b: v.b ? 1 : 0 }; };
/** Olayın fiziğini baştan kur */
export function kur(D, e, kayit = true) { const P = park(D), g = e.k === 'b' ? e.v.map(girdi) : D.mod === 'tek' ? [girdi(e), null] : [0, 1].map(q => q === e.p ? girdi(e) : null); return new Vurus(P, sahne(D, e.p), g, e.z, { kayit }); }
export class Mac {
  /** kasa: {oku(), yaz(x)} mührün açık hali; yalnız bu telefonda durur, uygulama kapanıp açılsa da kaybolmaz */
  constructor(ctx, on, kasa) {
    const P = ctx.params, r = rng(ctx.seed + ':golf'), mod = ['sira', 'birden', 'tek'].includes(P.duzen) ? P.duzen : 'sira'; this.ctx = ctx; this.kasa = kasa || (x => ({ oku: () => x, yaz(v) { x = v; } }))(); this.rol = ctx.role; this.ben = ctx.role === 'A' ? 0 : 1; this.on = on || (() => {}); this.sure = +P.sure || SURE; this.saka = P.saka !== 'kapali' && mod !== 'tek';
    this.D = bosDurum({ mod, delikler: delikSira(P, r), bas: r() < .5 ? 0 : 1 }); this.oku(true); ctx.onCleanup(ctx.shared.on('*', k => { if (k[0] === 'e') this.oku(!this.basladi); else if (k[0] === 'n' || k[0] === 'a' || k[0] === 'r') { this.birlestir(); this.on(null, k); } }));
  }
  basla() { this.oku(true); this.basladi = true; this.birlestir(); }
  oku(sessiz) { if (this.mesgul) return; this.mesgul = true; let e; while ((e = this.ctx.shared.get('e/' + this.D.i))) { const r = isle(this.D, e); if (!r) { console.warn('golf: geçersiz olay', e); break; } const once = this.D; this.D = r.d; if (!sessiz) this.on(e, once, r.d, r.an); } this.mesgul = false; if (this.basladi) this.birlestir(); }
  yaz(e) { this.ctx.shared.set('e/' + this.D.i, { ...e, t: T3(this.ctx.time()) }); this.oku(); }
  /** Vuruşun ekranda başladığı ortak an. Aynı anda kipte z yalnız hareketlilerin saatidir */
  static bas(e) { return e.k === 'b' ? e.t + .45 : e.z; }
  /** Şu an vurabilir miyim */
  get benimSira() { const D = this.D; return D.evre === 'oyun' && (D.mod === 'birden' ? !D.bit[this.ben] && !this.ctx.shared.get(`n/${D.i}/${this.rol}`) && !(D.altin && D.alt[this.ben] != null) : D.sira === this.ben); }
  get ruzgar() { const v = this.D.mod !== 'tek' && this.ctx.shared.get('r/' + this.D.i); return this.saka && Array.isArray(v) && this.D.jok[1 - this.ben].r ? v : 0; }
  /** Olayı fizikle tamamla: son yerler, süre, özet, ana kareler */
  tamamla(e, z) {
    const D = this.D, s = kur(D, { ...e, z }); s.ilerle(); const f = s.son().map(b => b ? [T4(b.x), T4(b.y), T4(b.z), b.d] : 0), u = s.kare.map((k, i) => { if (!s.b[i]) return 0; let m = 0; for (let a = 3; a < k.length; a += 3) m += Math.hypot(k[a] - k[a - 3], k[a + 2] - k[a - 1]); return Math.round(m * 100) / 100; });
    this.ctx.shared.set('kk', { i: D.i, p: s.kare.map((k, i) => s.b[i] && u[i] > .02 ? sik(k) : 0) }); return { ...e, z, f, su: T3(s.sure), o: { l: s.olay.some(o => o.k === 'l') ? 1 : 0, t: s.olay.filter(o => o.k === 't').length, u } };
  }
  /** v: {c, s, g, j, w, b}. z: hareketlilerin saati */
  vur(v, z = this.ctx.time()) {
    const D = this.D; if (!this.benimSira) return null; const e = kodla(v); if (!this.saka) { e.j = e.w = e.b = 0; } if (e.j && !D.jok[this.ben][e.j]) e.j = 0; if (e.b && !D.id[this.ben]) e.b = 0;
    if (D.mod === 'birden') { const x = { c: e.c, s: e.s, g: e.g, j: e.j }, t = tuz(); this.kasa.yaz({ m: this.ctx.seed + this.rol, i: D.i, v: x, t }); this.ctx.shared.set(`n/${D.i}/${this.rol}`, ozet(D.i, this.rol, x, t)); this.birlestir(); return e; } const t = this.tamamla({ k: 'v', p: this.ben, ...e }, T3(z)); this.yaz(t); return t;
  }
  /** Aynı anda kipinde kendi mühürlediğim vuruş (yalnız bu telefon bilir) */
  get gizli() { const x = this.kasa.oku(); return x && x.m === this.ctx.seed + this.rol && x.i === this.D.i ? x : null; }
  /** İki mühür de geldiyse kendi vuruşunu aç; kurucu, ikisi de açılınca tek vuruşta birleştirir */
  birlestir() {
    const D = this.D, sh = this.ctx.shared; if (!this.basladi || D.mod !== 'birden' || D.evre !== 'oyun' || this.mesgul) return; const lazim = [0, 1].filter(q => !D.bit[q]); if (!lazim.length || lazim.some(q => !sh.get(`n/${D.i}/${'AB'[q]}`))) return;
    const a = `a/${D.i}/${this.rol}`; if (lazim.includes(this.ben) && !sh.get(a)) { const x = this.gizli; sh.set(a, x ? { ...x.v, t: x.t } : { c: 0, s: -1e7, g: 200, j: 0, t: '' }); if (this.D !== D) return; } if (this.rol !== 'A') return;
    const g = [0, 0]; for (const q of lazim) { const r = 'AB'[q], v = sh.get(`a/${D.i}/${r}`); if (!v) return; const ok = ozet(D.i, r, v, v.t) === sh.get(`n/${D.i}/${r}`); g[q] = { c: v.c, s: v.s, g: ok ? v.g : Math.min(200, v.g), j: ok ? v.j : 0 }; } if (sh.get('e/' + D.i)) return; this.yaz(this.tamamla({ k: 'b', v: g }, D.hs));
  }
  ruzgarIste(a) { const D = this.D; if (!this.saka || D.evre !== 'oyun' || D.mod !== 'sira' || D.sira === this.ben || !D.jok[this.ben].r || this.ctx.shared.get('r/' + D.i)) return false; this.ctx.shared.set('r/' + D.i, [Math.round(Math.sin(a) * 95), Math.round(-Math.cos(a) * 95)]); return true; }
  sonraki() { if (this.rol === 'A' && this.D.evre === 'arasi') this.yaz({ k: 'y' }); }
  get kalanSure() { return Math.max(0, this.sure - Math.max(0, this.ctx.time() - this.D.at)); }
}
const T4 = x => Math.round(x * 1e4) / 1e4;
/** 8 Hz ana kareler, sayı başına üç harf (2 mm) */
const AB = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
function sik(k) { let s = ''; const n = k.length / 3, say = v => { v = Math.max(0, Math.min(262143, Math.round((v + 60) * 2000))); s += AB[v >> 12] + AB[v >> 6 & 63] + AB[v & 63]; }; for (let i = 0; ; i += 120 / KH) { const j = Math.min(n - 1, i) * 3; say(k[j]); say(k[j + 1]); say(k[j + 2]); if (i >= n - 1) break; } return s; }
const ac = (s, i) => (AB.indexOf(s[i]) << 12 | AB.indexOf(s[i + 1]) << 6 | AB.indexOf(s[i + 2])) / 2000 - 60;
/** Ana karelerden 120 Hz yol (Catmull-Rom) */
export function coz(s, sure) { const n = s.length / 9, N = Math.round(sure * 120) + 1, o = new Array(N * 3), q = (i, a) => ac(s, Math.max(0, Math.min(n - 1, i)) * 9 + a * 3); for (let k = 0; k < N; k++) { const t = Math.min(n - 1, k / (120 / KH)), i = Math.floor(t), u = t - i; for (let a = 0; a < 3; a++) { const p0 = q(i - 1, a), p1 = q(i, a), p2 = q(i + 1, a), p3 = q(i + 2, a); o[k * 3 + a] = p1 + .5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); } } return o; }
export { R };
