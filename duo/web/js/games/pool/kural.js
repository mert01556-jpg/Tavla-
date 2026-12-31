// Kurallar: tek bir vuruşun özeti + önceki durum → yeni durum + anlatılacak anlar. Saf işlevler; iki telefon aynı günlükten aynı sonucu çıkarır.
import { dizilis, enYakinBos, q4, N } from './fizik.js';
import { AYAK, BAS_Y, CEPLER } from './masa.js';
import { NUMARALAR } from './numara.js';
import { rng } from '../../core/util.js';

export const grupNe = n => n === 0 ? null : n === 8 ? '8' : n < 8 ? 'd' : 'c';           // düz / çizgili
export const GRUP_AD = { d: 'düz', c: 'çizgili' };
export const kalan = (t, g) => { const o = []; for (let n = 1; n < N; n++) if (t[n] && grupNe(n) === g) o.push(n); return o; };
export const enDusuk = t => { for (let n = 1; n < N; n++) if (t[n]) return n; return null; };
export const HEDEF = tur => tur >= 5 ? 3 : tur >= 3 ? 2 : 1, NUMARA_SAYISI = tur => tur >= 5 ? 12 : tur >= 3 ? 8 : 4;
/** Sıradaki oyuncunun siyaha oynayıp oynamadığı */
export const sekizde = (D, p = D.sira) => D.tip === '8' && !!D.grup[p] && !kalan(D.toplar, D.grup[p]).length;
/** Bu topa ilk vurmak serbest mi? */
export function gecerliIlk(D, n, p = D.sira) { if (n == null) return false; if (D.tip === 'h') return true; if (D.tip === '9') return n === enDusuk(D.toplar); if (D.kir) return true; const g = D.grup[p]; return !g ? n !== 8 : sekizde(D, p) ? n === 8 : grupNe(n) === g; }
export const hedefler = (D, p = D.sira) => { const o = []; for (let n = 1; n < N; n++) if (D.toplar[n] && gecerliIlk(D, n, p)) o.push(n); return o; };

// ---------- konum yazımı: 16 top × 8 karakter ----------
const k4 = v => Math.round(v).toString(36).padStart(4, '0');
export const paketle = t => t.map(p => p ? k4((p.x + .7) * 1e5) + k4((p.y + 1.2) * 1e5) : '-').join('');
export function ac(s) { const o = []; for (let i = 0; i < s.length;) if (s[i] === '-') { o.push(null); i++; } else { o.push({ x: q4(parseInt(s.slice(i, i + 4), 36) / 1e5 - .7), y: q4(parseInt(s.slice(i + 4, i + 8), 36) / 1e5 - 1.2) }); i += 8; } return o; }

// ---------- vuruş özeti ----------
/** Fizik çıktısı → kuralın ve anlatımın ihtiyaç duyduğu küçük özet */
export function ozet(r) {
  const cene = new Set(), bantli = new Set(); let ilkB = 99; for (const o of r.olay) { if (o.k === 't' && (o.i === 0 || o.j === 0)) ilkB = Math.min(ilkB, o.t); if (o.k === 'b' && o.i) { if (o.burun) { const c = r.pot.find(p => p.n === o.i), q = c && CEPLER[c.cep]; if (!q || (o.x - q.x) * (o.x - q.x) + (o.y - q.y) * (o.y - q.y) > .035) bantli.add(o.i); } else cene.add(o.i); } }
  return { ilk: r.ilk, pot: r.pot.map(p => [p.n, p.cep, p.vuran]), bant: r.bant ? 1 : 0, bn: r.bantN, bb: r.beyazBant, bk: r.pot.filter(p => p.n && bantli.has(p.n)).map(p => p.n), kil: [...cene].filter(n => r.son[n]) };
}

// ---------- durum ----------
const ist0 = () => ({ vur: 0, sok: 0, faul: 0, seri: 0, bos: 0, banko: 0, kombo: 0 });
export function bosDurum(tip, tur, tohum, ilk) { const D = { i: 0, tip, tur, tohum, el: 0, puan: [0, 0], ist: [ist0(), ist0()], eller: [], kiran: ilk, at: 0 }; return yeniEl(D, ilk, 0); }
function yeniEl(D, kiran, at) {
  const d = { ...D, el: D.el + 1, kiran, sira: kiran, evre: 'oyun', grup: [null, null], kir: D.tip !== 'h', eld: D.tip === 'h' ? null : 'mutfak', seri: 0, n: 0, son: null, at, faulAd: null, temiz: [true, true] };
  if (D.tip === 'h') { const l = numaraSirasi(D), k = l[(d.el - 1) % l.length]; d.num = k; d.deneme = 0; d.sonuc = [null, null]; d.toplar = numaraDiz(k); } else d.toplar = dizilis(D.tip, rng(D.tohum + ':el' + d.el));
  return d;
}
const numaraDiz = k => { const t = Array(N).fill(null); for (const [n, x, y] of NUMARALAR[k].t) t[n] = { x, y }; return t; };
/** Hüner modunda sıra: kolaydan zora, her maçta başka */
export function numaraSirasi(D) { const r = rng(D.tohum + ':num'), g = [1, 2, 3].map(z => r.shuffle(NUMARALAR.map((_, i) => i).filter(i => NUMARALAR[i].z === z))), say = NUMARA_SAYISI(D.tur), a = Math.ceil(say * .35), b = Math.ceil(say * .4), o = [...g[0].slice(0, a), ...g[1].slice(0, b), ...g[2].slice(0, say - a - b)], art = [...g[1].slice(b), ...g[2].slice(say - a - b), ...g[0].slice(a)]; return [...o, ...art]; }

const FAUL = ['beyaz', 'bos', 'yanlis', 'bant', 'zayif', 'sure'];
/** Vuruşu kurala vur → { faul, bit:'kazandi'|'kaybetti'|null, neden, devam, grup } */
export function hakem(D, o, cep) {
  const p = D.sira, pot = o.pot.map(x => x[0]), top = pot.filter(n => n), beyaz = pot.includes(0); let faul = beyaz ? 'beyaz' : o.ilk == null ? 'bos' : null;
  if (D.kir) { if (!faul && D.tip === '9' && o.ilk !== 1) faul = 'yanlis'; if (!faul && !top.length && o.bn < 4) faul = 'zayif'; if (D.tip === '9' && top.includes(9) && !faul) return { faul, bit: 'kazandi', neden: 'altin' }; return { faul, devam: !faul && top.length > 0 }; }
  if (!faul && !gecerliIlk(D, o.ilk)) faul = 'yanlis'; if (!faul && !top.length && !o.bant) faul = 'bant';
  if (D.tip === '9') { if (top.includes(9) && !faul) return { faul, bit: 'kazandi', neden: 'dokuz' }; return { faul, devam: !faul && top.length > 0 }; }
  const s8 = sekizde(D); if (top.includes(8)) { if (!s8) return { faul, bit: 'kaybetti', neden: 'erken' }; if (faul) return { faul, bit: 'kaybetti', neden: beyaz ? 'beyazla' : 'faulle' }; if (cep != null && o.pot.find(x => x[0] === 8)[1] !== cep) return { faul, bit: 'kaybetti', neden: 'cep' }; return { faul, bit: 'kazandi', neden: 'sekiz' }; }
  let g = D.grup[p], yeni = null; if (!g && !faul && top.length) g = yeni = grupNe(top[0]); return { faul, devam: !faul && top.some(n => grupNe(n) === g), grup: yeni };
}
/** Hüner: istenen toplar istenen ceplere girdi, beyaz masada → başarılı */
export const numaraOldu = (k, o) => { const m = NUMARALAR[k], pot = o.pot; return !pot.some(x => x[0] === 0) && !pot.some(x => x[0] === 8 && !m.h.some(h => h[0] === 8)) && m.h.every(([n, c]) => pot.some(x => x[0] === n && (c == null || x[1] === c))) && !(m.bant && o.bb < m.bant) && !(m.bk && !m.h.every(([n]) => o.bk.includes(n))); };

/** Vuranın bu vuruşu işe yaradı mı (sırası sürdü, eli aldı, numarayı yaptı)? Bekleyenin tahmini buna göre ölçülür */
export const tuttu = (D, d) => D.tip === 'h' ? !!d.sonuc[D.sira] : d.evre === 'oyun' ? d.sira === D.sira : d.son?.w === D.sira;
/** Olayı uygula. e: {k:'v'|'s'|'y', …} → {d, an:[{k, kim, …}]} */
export function isle(D, e) {
  const an = [], p = D.sira, q = 1 - p;
  if (e.k === 'y') { if (D.evre !== 'arasi') return null; const d = yeniEl({ ...D, i: D.i + 1 }, 1 - D.kiran, e.t); an.push({ k: 'yeniel', kim: d.sira }); return { d, an }; }
  if (D.evre !== 'oyun' || e.p !== p) return null; const d = { ...D, i: D.i + 1, ist: D.ist.map(x => ({ ...x })), n: D.n + 1, faulAd: null, grup: D.grup.slice(), temiz: D.temiz.slice() }, I = d.ist[p];
  if (D.tip === 'h') return numaraIsle(D, d, e, an, p, q, I);
  if (e.k === 's') { I.faul++; d.sira = q; d.seri = 0; d.eld = D.kir ? 'mutfak' : 'serbest'; d.faulAd = 'sure'; d.at = e.t + 1.6; an.push({ k: 'faul', ad: 'sure', kim: p }); return { d, an }; }
  if (e.k !== 'v') return null;
  const o = e.o, r = hakem(D, o, e.cep), top = o.pot.map(x => x[0]).filter(n => n); I.vur++; d.toplar = ac(e.f); d.kir = false; d.eld = null; d.at = e.t + e.su + 1.2 + (r.faul ? 1.7 : 0) + (sekizde(D) ? 1.4 : 0); // anlatım süresi yeni oyuncunun saatinden yenmez
 
  const benim = top.filter(n => D.tip === '9' || D.kir || !(d.grup[p] || r.grup) || grupNe(n) === (d.grup[p] || r.grup)); if (!r.faul) { I.sok += benim.length; d.seri = r.devam || r.bit === 'kazandi' ? D.seri + benim.length : 0; I.seri = Math.max(I.seri, d.seri); } else { d.seri = 0; I.faul++; } if (!top.length) I.bos++;
  if (r.grup) { d.grup[p] = r.grup; d.grup[q] = r.grup === 'd' ? 'c' : 'd'; an.push({ k: 'grup', kim: p, g: r.grup }); }
  if (!r.bit) { // siyah ya da dokuz açılışta/faulde girdiyse yerine döner
    const don = D.tip === '9' ? 9 : 8; if (top.includes(don)) { d.toplar[don] = enYakinBos(d.toplar, AYAK[0], AYAK[1]); an.push({ k: 'geri', n: don, kim: p }); }
  }
  if (!r.faul && !D.kir) { const kb = o.pot.filter(x => x[0] && x[2] && benim.includes(x[0])), bk = o.bk.filter(n => benim.includes(n)); if (bk.length) { I.banko++; an.push({ k: 'banko', kim: p }); } else if (kb.length) { I.kombo++; an.push({ k: 'kombo', kim: p }); } if (benim.length > 1) an.push({ k: 'cift', kim: p, n: benim.length }); }
  if (D.kir && !r.faul) an.push({ k: top.length > 1 ? 'kirissuper' : top.length ? 'kiris' : 'kirisbos', kim: p, n: top.length });
  if (r.bit) {
    const w = r.bit === 'kazandi' ? p : q; d.evre = 'arasi'; d.puan = D.puan.slice(); d.puan[w]++; d.eller = [...D.eller, { A: w ? 0 : 1, B: w ? 1 : 0 }]; const kir8 = D.kir;
    d.son = { w, p, neden: r.neden, sildi: r.bit === 'kazandi' && !kir8 && D.temiz[w] && D.sira === w && D.seri + benim.length >= (D.tip === '9' ? 5 : 7), kalan: D.tip === '8' && D.grup[1 - w] ? kalan(d.toplar, D.grup[1 - w]).length : kalan(d.toplar, 'd').length };
    if (d.puan[w] >= HEDEF(D.tur)) d.evre = 'bitti'; an.push({ k: 'elbitti', kim: w, neden: r.neden, sildi: d.son.sildi, bit: d.evre === 'bitti' }); return { d, an };
  }
  if (r.faul && D.kir && !top.length && o.bn < 4) { // boşa giden açılış: toplar yeniden dizilir, açılış karşıya geçer
    d.sira = q; d.kir = true; d.eld = 'mutfak'; d.faulAd = r.faul; d.at += 1.2; d.toplar = dizilis(D.tip, rng(D.tohum + ':el' + D.el + ':' + D.n)); an.push({ k: 'faul', ad: r.faul, kim: p, ilk: o.ilk }, { k: 'yenidiz', kim: q }); }
  else if (r.faul) { d.sira = q; d.eld = 'serbest'; d.faulAd = r.faul; if (!d.toplar[0]) d.toplar[0] = enYakinBos(d.toplar, 0, BAS_Y); an.push({ k: 'faul', ad: r.faul, kim: p, ilk: o.ilk }); }
  else if (!r.devam) { d.sira = q; if (o.kil.length) an.push({ k: 'kilpayi', kim: p }); else if (top.length) an.push({ k: 'hediye', kim: p }); else if (!D.kir) an.push({ k: 'kacti', kim: p }); }
  else { if (d.seri >= 3) an.push({ k: 'seri', kim: p, n: d.seri }); else if (!an.length) an.push({ k: 'soktu', kim: p }); }
  if (D.tip === '8' && sekizde(d, p) && !sekizde(D, p)) an.push({ k: 'sekizde', kim: p }); if (d.sira !== p) d.temiz[p] = false;
  if (D.tip === '8' && top.length && D.grup[q] && !sekizde(D, q) && sekizde(d, q)) an.push({ k: 'sekizde', kim: q });
  return { d, an };
}
function numaraIsle(D, d, e, an, p, q, I) {
  const m = NUMARALAR[D.num]; let oldu = false; if (e.k === 'v') { I.vur++; oldu = numaraOldu(D.num, e.o); d.toplar = ac(e.f); d.at = e.t + e.su + 1.6; } else { d.at = e.t + 1.6; I.faul++; }
  d.sonuc = D.sonuc.slice(); d.sonuc[p] = oldu; d.deneme = D.deneme + 1; d.puan = D.puan.slice(); if (oldu) { d.puan[p] += m.z; I.sok++; d.ser = [...(D.ser || [0, 0])]; d.ser[p]++; I.seri = Math.max(I.seri, d.ser[p]); } else { d.ser = [...(D.ser || [0, 0])]; d.ser[p] = 0; I.bos++; }
  an.push({ k: oldu ? 'numara' : e.k === 's' ? 'faul' : e.o.kil.length ? 'kilpayi' : 'numarayok', kim: p, n: m.z, ad: 'sure' });
  if (d.deneme >= 2) { d.eller = [...D.eller, { A: d.sonuc[0] ? m.z : 0, B: d.sonuc[1] ? m.z : 0 }]; const say = NUMARA_SAYISI(D.tur), son = D.el >= say, kal = Math.max(0, say - D.el) * 3, f = Math.abs(d.puan[0] - d.puan[1]); d.evre = (son && f) || f > kal || D.el >= say + 4 ? 'bitti' : 'arasi'; d.son = { w: d.puan[0] === d.puan[1] ? null : d.puan[0] > d.puan[1] ? 0 : 1, p, neden: 'numara' }; an.push({ k: 'numarabitti', bit: d.evre === 'bitti', uzat: son && d.evre !== 'bitti' }); }
  else { d.sira = q; d.sonraki = numaraDiz(D.num); d.toplar = d.sonraki; }
  return { d, an };
}
