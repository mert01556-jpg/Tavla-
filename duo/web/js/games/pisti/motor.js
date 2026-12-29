// Pişti kuralları. Saf mantık: çizim, ağ, saat yok; Node'da da çalışır.
// Kart = 0..51.  takım = kart/13|0 (0 maça, 1 kupa, 2 sinek, 3 karo);  sıra = kart%13 (0 As, 1..9 → 2..10, 10 Vale, 11 Kız, 12 Papaz)
import { rng } from '../../core/util.js';

export const VALE = 10, S2 = 27, K10 = 48, HAK = 3; // sinek 2, karo 10, el başına kapalı atma hakkı
export const sayi = k => k % 13, takim = k => k / 13 | 0, karsi = r => r === 'A' ? 'B' : 'A';
export const SEMBOL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const AD = ['As', 'İkili', 'Üçlü', 'Dörtlü', 'Beşli', 'Altılı', 'Yedili', 'Sekizli', 'Dokuzlu', 'Onlu', 'Vale', 'Kız', 'Papaz'];
const TAK = ['Maça', 'Kupa', 'Sinek', 'Karo'];
export const kartAdi = k => k === S2 ? 'Güzel ikili' : k === K10 ? 'Güzel onlu' : TAK[takim(k)] + ' ' + AD[sayi(k)].toLocaleLowerCase('tr-TR');
export const deger = k => k === S2 ? 2 : k === K10 ? 3 : sayi(k) === 0 || sayi(k) === VALE ? 1 : 0;
/** Bu kart yerdeki üst kartı alır mı? */
export const alir = (kart, ust) => ust != null && (sayi(kart) === sayi(ust) || sayi(kart) === VALE);

/** Elin destesi: iki telefonda aynı tohum → aynı deste. Açık kart Vale olmaz (yeri bedavaya Vale tutmasın). */
export function deste(seed, no) {
  const r = rng(`${seed}:pisti:${no}`), d = r.shuffle(Array.from({ length: 52 }, (_, i) => i));
  if (sayi(d[3]) === VALE) { const j = d.findIndex((k, i) => i > 11 && sayi(k) !== VALE); [d[3], d[j]] = [d[j], d[3]]; }
  return d;
}
/** İlk eli kimin dağıtacağı tohumdan, sonrakiler sırayla */
export const dagitan = (seed, no) => (rng(`${seed}:pisti:ilk`)() < .5) === (no % 2 === 0) ? 'A' : 'B';

export function yeniEl(seed, no, { blof = false } = {}) {
  const d = deste(seed, no), dag = dagitan(seed, no);
  const s = { no, d, dag, blof, sira: karsi(dag), faz: 'oyna', yer: d.slice(0, 4), kapali: 3, el: { A: [null, null, null, null], B: [null, null, null, null] }, top: { A: [], B: [] }, pis: { A: [], B: [] }, ek: { A: 0, B: 0 }, hak: { A: HAK, B: HAK }, son: null, tur: -1, n: 0, bek: null, acik: [d[3]], ozel: { A: [], B: [] }, bitti: false };
  dagit(s); return s;
}
function dagit(s) { s.tur++; const i = 4 + s.tur * 8, bas = karsi(s.dag); for (let j = 0; j < 4; j++) { s.el[bas][j] = s.d[i + j]; s.el[s.dag][j] = s.d[i + 4 + j]; } return s.tur; }
export const kalan = s => 52 - 4 - (s.tur + 1) * 8;
export const eldeki = (s, r) => s.el[r].filter(k => k != null);
const ust = s => s.yer.length ? s.yer[s.yer.length - 1] : null;
export { ust };

/** Hamle geçerli mi?  {k, f}  ya da  {y}  */
export function gecerli(s, kim, m) {
  if (!m || s.bitti || s.sira !== kim) return false;
  if (s.faz === 'karar') return m.y === 0 || m.y === 1;
  if (!s.el[kim].includes(m.k)) return false;
  return !m.f || (s.blof && s.hak[kim] > 0 && s.yer.length > 0);
}

/** Yeri topla. Döner: olayın ortak alanları */
function topla(s, kim, kart, puan) {
  const alinan = [...s.yer, ...(kart == null ? [] : [kart])]; if (s.kapali) { s.ozel[kim].push(...s.yer.slice(0, s.kapali)); }
  s.top[kim].push(...alinan); s.son = kim; const kapali = s.kapali; s.yer = []; s.kapali = 0; if (puan) s.pis[kim].push({ kart, puan });
  return { alinan, kapali };
}
/**
 * Hamleyi uygula; sunumun okuyacağı olay listesini döndür:
 *  at    {kim, kart, yuva, al, pisti, alinan, kapali, ust}      açık atış (al: yeri topladı)
 *  iddia {kim, kart, yuva, ust, tek}                            kapalı atış, karar partnerde
 *  karar {kim (iddia eden), eden, kart, inandi, dogru, alan, pisti, ek, alinan, kapali}
 *  dagit {tur}   son {kim, alinan}   bitti {}
 */
export function uygula(s, kim, m) {
  const ev = [], o = karsi(kim); s.n++;
  if (s.faz === 'karar') {
    const b = s.bek, dogru = sayi(b.kart) === sayi(b.ust), inandi = !m.y, alan = inandi || dogru ? b.kim : kim; let pisti = 0, ek = 0;
    if (alan === b.kim) { if (b.tek) pisti = (sayi(b.ust) === VALE ? 20 : 10) * (inandi ? 1 : 2); else if (!inandi) ek = 5; } else ek = b.tek ? 10 : 5;
    if (!inandi) s.acik.push(b.kart); s.ek[alan] += ek; const t = topla(s, alan, b.kart, pisti); ev.push({ tur: 'karar', kim: b.kim, eden: kim, kart: b.kart, yuva: b.yuva, inandi, dogru, alan, pisti, ek, tek: b.tek, ...t }); s.bek = null; s.faz = 'oyna'; // sıra karar verende kalır
  } else {
    const yuva = s.el[kim].indexOf(m.k), u = ust(s); s.el[kim][yuva] = null;
    if (m.f) { s.hak[kim]--; s.ozel[kim].push(m.k); s.bek = { kim, kart: m.k, yuva, ust: u, tek: s.yer.length === 1 }; s.faz = 'karar'; s.sira = o; ev.push({ tur: 'iddia', kim, kart: m.k, yuva, ust: u, tek: s.bek.tek, sayi: s.yer.length }); return ev; }
    s.acik.push(m.k); const al = alir(m.k, u); let pisti = 0, t = {};
    if (al) { if (s.yer.length === 1 && sayi(m.k) === sayi(u)) pisti = sayi(u) === VALE ? 20 : 10; t = topla(s, kim, m.k, pisti); } else s.yer.push(m.k);
    ev.push({ tur: 'at', kim, kart: m.k, yuva, ust: u, al, pisti, ...t }); s.sira = o;
  }
  if (!eldeki(s, 'A').length && !eldeki(s, 'B').length) {
    if (s.tur < 5) { dagit(s); ev.push({ tur: 'dagit', no: s.tur, el: { A: [...s.el.A], B: [...s.el.B] }, dag: s.dag }); }
    else { if (s.yer.length && s.son) ev.push({ tur: 'son', kim: s.son, ...topla(s, s.son, null, 0) }); s.bitti = true; ev.push({ tur: 'bitti' }); }
  }
  return ev;
}

/** Elin puan dökümü: {A:{kart, kartP, as, vale, s2, k10, pisti, vpisti, pistiP, ek, top}, B} */
export function dokum(s) {
  const o = {}; for (const r of ['A', 'B']) { const t = s.top[r], x = o[r] = { kart: t.length, kartP: 0, as: 0, vale: 0, s2: 0, k10: 0, pisti: s.pis[r].length, pistiP: s.pis[r].reduce((a, p) => a + p.puan, 0), ek: s.ek[r] }; for (const k of t) { if (sayi(k) === 0) x.as++; else if (sayi(k) === VALE) x.vale++; else if (k === S2) x.s2 = 2; else if (k === K10) x.k10 = 3; } }
  if (s.bitti && o.A.kart !== o.B.kart) o[o.A.kart > o.B.kart ? 'A' : 'B'].kartP = 3; // 26–26: kimseye yazılmaz
  for (const r of ['A', 'B']) { const x = o[r]; x.top = x.kartP + x.as + x.vale + x.s2 + x.k10 + x.pistiP + x.ek; } return o;
}
/** El sürerken görünen puan (en çok kart hariç). Kapalı alınan kartların değeri gizli kalır: gozle = bakan oyuncu */
export function anlik(s, r, gozle) { const g = bilinen(s, gozle); return s.pis[r].reduce((a, p) => a + p.puan, 0) + s.ek[r] + s.top[r].reduce((a, k) => a + (r === gozle || g.has(k) ? deger(k) : 0), 0); }

/** Bu oyuncunun gördüğü bütün kartlar (eli dahil) */
export function bilinen(s, r) { return new Set([...s.acik, ...s.ozel[r], ...eldeki(s, r)]); }

/** Maçı kayıtlardan yeniden kur. oku(no, n) → hamle | undefined.  Döner: {eller:[{A,B}], toplam, s (süren el), bitti, kazanan} */
export function kur(seed, no, oku, ayar) {
  const eller = [], toplam = { A: 0, B: 0 }; let s;
  for (let i = 0; i <= no; i++) { s = yeniEl(seed, i, ayar); for (let m; !s.bitti && (m = oku(i, s.n)) && gecerli(s, s.sira, m);) uygula(s, s.sira, m); if (s.bitti) { const d = dokum(s); eller.push({ A: d.A.top, B: d.B.top }); toplam.A += d.A.top; toplam.B += d.B.top; } }
  return { s, eller, toplam };
}
/** Hedefe ulaşıldı mı? hedef 1 → tek el. Eşitlikte bir el daha. */
export function macSonu(eller, toplam, hedef) { if (!eller.length || toplam.A === toplam.B) return null; return hedef <= 1 || Math.max(toplam.A, toplam.B) >= hedef ? (toplam.A > toplam.B ? 'A' : 'B') : null; }
