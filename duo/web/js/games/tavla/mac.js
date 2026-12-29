// Maç modeli: ortak kayıttaki olay günlüğünü (e/0, e/1 …) sırayla işler; iki telefon aynı günlükten aynı durumu kurar.
// Her olayı yalnız o an sırası olan taraf yazar. Zarlar iki tarafın mühürlü zincirinden çıkar (adalet.js).
//   {k:'a', d}        açılış zarları (kurucu yazar)         {k:'z', p, d, v}  zar atıldı (v: atış [x,z,vx,vz])
//   {k:'h', p, m}     hamle onaylandı (m boş: gele)         {k:'y'}           sonraki el (kurucu)
// Günlük halka biçiminde durur: i. olay e/<i mod 256> anahtarındadır ve i'yi taşır. Kurucu her 96 olayda bir 'kok' anlık görüntüsünü yazar;
// uzun maçta da ortak kayıt ≈ 25 KB'yi geçmez, yeniden bağlanan telefon hemen yetişir.
import { baslangic, uygula, sonuc, kirar, kapilar, zarlar, adimlar, evde, enUzak, mesafe, oyna } from './motor.js';
import { zincir, tohum, dogru, zar } from './adalet.js';
import { local } from '../../core/store.js';

const RI = { A: 0, B: 1 }, IR = ['A', 'B'], HALKA = 256, KOK = 96;
const paketle = D => ({ ...D, s: Array.from(D.s) }), ac_ = o => ({ ...o, s: Int8Array.from(o.s) });
export function bosDurum(V) { return { i: 0, el: 1, puan: [0, 0], evre: 'acilis', s: baslangic(V), sira: null, zar: null, n: 0, at: 0, son: null, eller: [], ist: { kir: [0, 0], cift: [0, 0], gele: [0, 0], zarT: [0, 0], zarN: [0, 0], say: {} } }; }

/** Bir olayı uygula → yeni durum + anlatılacak anlar */
export function isle(D, o, { V, hedef }) {
  const d = { ...D, i: D.i + 1, at: o.t ?? D.at }, an = [];
  if (o.k === 'a') { d.n++; d.zar = null; if (o.d[0] === o.d[1]) an.push({ k: 'esitzar', d: o.d }); else { d.sira = o.d[0] > o.d[1] ? 0 : 1; d.evre = 'zar'; an.push({ k: 'acilis', kim: d.sira, d: o.d }); } }
  else if (o.k === 'z') { const p = d.sira; d.n++; d.zar = o.d; d.evre = 'hamle'; d.atis = o.v; const c = o.d[0] === o.d[1], I = d.ist = kopya(D.ist); I.zarT[p] += o.d[0] + o.d[1]; I.zarN[p]++; if (c) I.cift[p]++; const kk = Math.max(...o.d) * 10 + Math.min(...o.d); I.say[kk] = (I.say[kk] || 0) + 1; an.push({ k: 'zar', kim: p, d: o.d }); d.gele = !adimlar(d.s, p, zarlar(o.d), V).length; }
  else if (o.k === 'h') {
    const p = d.sira, r = 1 - p, once = d.s, s = uygula(once, p, d.zar, o.m, V); if (!s) return null; const I = d.ist = kopya(D.ist); let x = once, kir = 0; d.s = s; d.sonHamle = { p, m: o.m };
    if (!o.m.length) { I.gele[p]++; an.push({ k: 'gele', kim: p }); }
    { let y = once; for (const [a, , z] of o.m) { if (kirar(y, p, a, z)) kir++; y = adimUygula(y, p, a, z, V); } } I.kir[p] += kir; if (kir) an.push({ k: V ? 'hapis' : kir > 1 ? 'ciftkir' : 'kirdi', kim: p, n: kir });
    const k0 = kapilar(once, p), k1 = kapilar(s, p); if (k1.dizi >= 6 && k0.dizi < 6) an.push({ k: 'altikapi', kim: p }); else if (k1.ev === 6 && k0.ev < 6) an.push({ k: 'evkapali', kim: p }); else if (k1.ev === 5 && k0.ev < 5 && !evde(s, r)) an.push({ k: 'kapi', kim: p });
    if (once[p * 25 + 24] && !s[p * 25 + 24]) an.push({ k: 'girdi', kim: p }); if (!once[98 + p] && s[98 + p]) an.push({ k: 'topladi', kim: p }); if (s[98 + p] === 14 && once[98 + p] < 14) an.push({ k: 'sonpul', kim: p });
    if (!V && enUzak(s, p) <= 17 && enUzak(once, p) >= 18 && kapilar(once, r).ev >= 3) an.push({ k: 'kacti', kim: p });
    if (!kir && !V && o.m.length && acikSay(s, p) >= 3 && mesafe(s, r) > 60 && enUzak(s, p) + enUzak(s, r) > 23) an.push({ k: 'acik', kim: p });
    const e = sonuc(s, p, V); d.zar = null; d.gele = false;
    if (e) { d.son = e; d.puan = d.puan.slice(); if (e.w != null) d.puan[e.w] += e.p; d.eller = [...d.eller, e.w == null ? { A: 0, B: 0 } : { A: e.w ? 0 : e.p, B: e.w ? e.p : 0 }]; const bit = Math.max(...d.puan) >= hedef; d.evre = bit ? 'bitti' : 'elsonu'; an.push({ k: e.w == null ? 'berabere' : e.mars ? 'mars' : 'elbitti', kim: e.w, p: e.p, ana: e.ana, bit }); }
    else { d.evre = 'zar'; d.sira = r; }
  } else if (o.k === 'y') { d.el++; d.sonHamle = null; d.s = baslangic(V); d.zar = null; if (D.son?.w == null) { d.evre = 'acilis'; d.sira = null; } else { d.evre = 'zar'; d.sira = D.son.w; } d.son = null; an.push({ k: 'yeniel', kim: d.sira }); }
  else return null;
  return { d, an };
}
const adimUygula = (s, p, r, z, V) => oyna(s, p, r, z, V) || s, kopya = o => JSON.parse(JSON.stringify(o));
const acikSay = (s, p) => { let n = 0; for (let r = 0; r < 24; r++) if (s[p * 25 + r] === 1) n++; return n; };

/** Bir oyuncunun maça bakan ucu (insan da bot da aynı sınıfı kullanır) */
export class Mac {
  constructor(ctx, { on, gizli = ctx.isBot ? 'bot' : 'ben' } = {}) {
    this.ctx = ctx; this.V = ctx.params.tip === 'hapis' ? 1 : 0; this.hedef = +ctx.params.tur || 3; this.ben = RI[ctx.role]; this.rol = ctx.role; this.oteki = IR[1 - this.ben]; this.on = on || (() => {}); this.D = bosDurum(this.V); this.kontrol = { ok: 0, kotu: 0 }; this.acik = {}; // öbür tarafın doğrulanmış son halkası
    // gizli zincir yalnız bu telefonda durur; uygulama kapanıp açılırsa aynı tohumla sürer
    const key = 'tavla/zar/' + ctx.seed + '/' + gizli, kay = local.get(key); this.t = kay?.t; const c = ctx.shared.get('c/' + this.rol);
    if (!this.t || !c || kay.h !== c.h) { if (!this.t || c) this.t = tohum(); this.z = zincir(this.t); this.n0 = null; } else { this.z = zincir(this.t); this.n0 = c.n0; }
    this.kaydet = n0 => { this.n0 = n0; local.set(key, { t: this.t, h: this.z[0] }); ctx.shared.set('c/' + this.rol, { h: this.z[0], n0 }); };
    const ds = local.get('tavla/son', []); if (!ds.includes(key)) { for (const k of ds.slice(3)) local.set(k, null); local.set('tavla/son', [key, ...ds.slice(0, 3)]); }
    this.oku(true);
    ctx.onCleanup(ctx.shared.on('*', k => { if (this.basladi) this.oku(); else if (/^(e|c|o|kok)\b/.test(k)) this.oku(true); }));
  }
  basla() { this.oku(true); this.basladi = true; if (this.n0 == null) this.kaydet(this.D.n); this.ac(); this.on('hazir', this.D); }
  /** Günlükte yeni olay varsa işle */
  oku(sessiz) {
    if (this.mesgul) return; this.mesgul = true; const S = this.ctx.shared, kok = S.get('kok'); let e;
    // Baştan kurarken ya da çok geride kalınca anlık görüntüden başla
    if (kok && kok.i > this.D.i && (sessiz || S.get('e/' + this.D.i % HALKA)?.i !== this.D.i)) { const once = this.D; this.D = ac_(kok); this.kontrol.ok = Math.max(this.kontrol.ok, kok.ok || 0); if (!sessiz) this.on('atla', null, once, this.D, []); }
    while ((e = S.get('e/' + this.D.i % HALKA)) && e.i === this.D.i) { if (e.k === 'z' || e.k === 'a') this.denetle(this.D.n, e.d); const r = isle(this.D, e, { V: this.V, hedef: this.hedef }); if (!r) { console.warn('tavla: geçersiz olay', e); break; } const once = this.D; this.D = r.d; if (!sessiz) this.on('olay', e, once, r.d, r.an); }
    this.mesgul = false; if (this.rol === 'A' && this.D.i - (kok?.i || 0) >= KOK) S.set('kok', { ...paketle(this.D), ok: this.kontrol.ok }); if (this.basladi) this.ac();
  }
  yaz(o) { const i = this.D.i; this.ctx.shared.set('e/' + i % HALKA, { ...o, i, t: Math.round(this.ctx.time() * 10) / 10 }); this.oku(); }
  halkam(n) { return this.z[n - this.n0 + 1]; }
  /** Sıradaki zar için halkamı aç (rakip atacaksa hemen; ben atacaksam atarken) */
  ac(zorla) {
    const D = this.D, S = this.ctx.shared; if (this.n0 == null || !['zar', 'acilis'].includes(D.evre) || !S.get('c/' + this.oteki)) return; const n = D.n, r = S.get('r/' + this.rol); if (r && r.n >= n) return;
    if (D.evre === 'zar' && D.sira === this.ben && !zorla) return; if (this.halkam(n)) S.set('r/' + this.rol, { n, v: this.halkam(n) });
  }
  /** n. zarın iki halkası da bende mi → zar çifti, yoksa null */
  zarNe(n) { const r = this.ctx.shared.get('r/' + this.oteki), v = r?.n === n ? r.v : null, b = this.halkam(n); if (!v || !b) return null; return this.ben ? zar(v, b, n) : zar(b, v, n); }
  /** Öbür tarafın açtığı halka mührüyle tutuyor mu ve zar gerçekten bu halkalardan mı çıkmış? */
  denetle(n, d) {
    const S = this.ctx.shared, c = S.get('c/' + this.oteki), r = S.get('r/' + this.oteki); if (!c || !r || r.n < n || n < c.n0 || n < this.n0) return; const once = this.acik.h === c.h && this.acik.n < r.n ? this.acik : { n: c.n0 - 1, v: c.h };
    let ok = true; if (!(this.acik.h === c.h && this.acik.n >= r.n)) { ok = dogru(r.v, r.n - once.n, once.v); if (ok) this.acik = { h: c.h, n: r.n, v: r.v }; }
    if (ok && r.n === n) { const z = this.zarNe(n); ok = !!z && z[0] === d[0] && z[1] === d[1]; } this.kontrol[ok ? 'ok' : 'kotu']++;
  }
  get benimSira() { return this.D.sira === this.ben; }
  /** Zar at. Partnerin halkası henüz gelmediyse false (birazdan yeniden dene) */
  at(v) { const D = this.D; if (D.evre !== 'zar' || !this.benimSira) return false; const d = this.zarNe(D.n); if (!d) { this.ac(true); return false; } this.ac(true); this.yaz({ k: 'z', p: this.rol, d, v }); return true; }
  onayla(m) { if (this.D.evre !== 'hamle' || !this.benimSira) return false; if (!uygula(this.D.s, this.ben, this.D.zar, m, this.V)) return false; this.yaz({ k: 'h', p: this.rol, m }); return true; }
  /** Açılış zarımı attım */
  acilisAt(v) { if (this.D.evre !== 'acilis') return; this.ctx.shared.set('o/' + this.rol, { n: this.D.n, v }); }
  acilisAtti(rol) { return this.ctx.shared.get('o/' + rol)?.n === this.D.n; }
  /** Kurucu: iki taraf da attıysa açılış sonucunu yaz */
  acilisBak() { if (this.rol !== 'A' || this.D.evre !== 'acilis' || !this.acilisAtti('A') || !this.acilisAtti('B')) return false; const d = this.zarNe(this.D.n); if (!d) return false; this.yaz({ k: 'a', d }); return true; }
}
