// Dörtle kuralları: tahta, güç taşları, kazanma. Saf kod; ekranı bilmez. İki telefon aynı hamlelerden aynı durumu kurar, bot da bunu kullanır.
// Durum 68 baytlık tek bir dizidir (kopyası ucuz, arama hızlı):
//   0..41 hücre [sütun*6 + satır], satır 0 en altta: 0 boş, 1 = A, 2 = B, 3 = sahipsiz buz taşı (yalnız “Buzlu Bahçe” elinde)
//   42..48 sütun yüksekliği · 49..55 sütunun buz sayacı · 56 sıra (1|2) · 57 son konan hücre (-1 yok) · 58,59 A'nın güçleri · 60,61 B'nin güçleri · 62,63 kazanılmış güç sayısı
//   64 alttan çekme açık mı · 65,66 A'nın ve B'nin kalan çekişi
export const SUT = 7, SAT = 6, YUK = 42, BUZ = 49, SIRA = 56, SON = 57, CEP = 58, KAZ = 62, CEKME = 64, CEK = 65, CEKIS = 3;
/** Güç kodları. 6: aramada “kazandı ama ne çıkacağını kimse bilmez” */
export const GUC = ['', 'bomba', 'buz', 'kaydir', 'agir', 'renk'], BOMBA = 1, BUZG = 2, KAYDIR = 3, AGIR = 4, RENK = 5, GIZLI = 6;
/** Hamle: {t:'k',c} taş · {t:'bomba'|'buz'|'agir'|'renk',c} · {t:'kaydir',r,d:±1} · {t:'cek',c} kendi en alt taşını çek · {t:'pas'} */
export const hucre = (c, r) => c * SAT + r, sutunu = i => i / SAT | 0, satiri = i => i % SAT, karsi = p => 3 - p;

// 69 dörtlü ve her hücreden geçenler
export const DORT = [], GECEN = Array.from({ length: 42 }, () => []);
for (const [dc, dr] of [[0, 1], [1, 0], [1, 1], [1, -1]]) for (let c = 0; c < SUT; c++) for (let r = 0; r < SAT; r++) { const c3 = c + dc * 3, r3 = r + dr * 3; if (c3 >= SUT || r3 < 0 || r3 >= SAT) continue; const l = [0, 1, 2, 3].map(k => hucre(c + dc * k, r + dr * k)); l.forEach(i => GECEN[i].push(DORT.length)); DORT.push(l); }
const YON = [[1, 0], [0, 1], [1, 1], [1, -1]];

/** ek: {cek:true} alttan çekme kuralı; tas: [[sütun, adet]] sahipsiz taşlar */
export function yeni(bas = 1, cep, ek) { const b = new Int8Array(68); b[SIRA] = bas; b[SON] = -1; if (ek?.cek) { b[CEKME] = 1; b[CEK] = b[CEK + 1] = CEKIS; } for (const [c, k] of ek?.tas || []) for (let r = 0; r < k; r++) { b[hucre(c, r)] = 3; b[YUK + c]++; } if (cep) for (let i = 0; i < 4; i++) b[CEP + i] = cep[i] | 0; return b; }
export const cepte = (b, p) => [b[CEP + p * 2 - 2], b[CEP + p * 2 - 1]];
export const dolu = b => { for (let c = 0; c < SUT; c++) if (b[YUK + c] < SAT) return false; return true; };

/** p'nin tamamladığı ilk dörtlü (uzarsa bütün dizi) ya da null */
export function hat(b, p) {
  for (const l of DORT) if (b[l[0]] === p && b[l[1]] === p && b[l[2]] === p && b[l[3]] === p) {
    const c = sutunu(l[0]), r = satiri(l[0]), dc = sutunu(l[1]) - c, dr = satiri(l[1]) - r, o = l.slice(); let x = c + dc * 4, y = r + dr * 4; while (x < SUT && y >= 0 && y < SAT && b[hucre(x, y)] === p) { o.push(hucre(x, y)); x += dc; y += dr; } return o; }
  return null;
}
/** Hızlı: i hücresindeki taş dörtlü yaptı mı */
export function dortMu(b, i) { const p = b[i]; for (const k of GECEN[i]) { const l = DORT[k]; if (b[l[0]] === p && b[l[1]] === p && b[l[2]] === p && b[l[3]] === p) return true; } return false; }
/** i'deki taştan geçen, tam 3 ya da daha uzun diziler */
export function ucler(b, i) {
  const p = b[i], c = sutunu(i), r = satiri(i), o = []; for (const [dc, dr] of YON) { const l = [i]; for (const s of [1, -1]) { let x = c + dc * s, y = r + dr * s; while (x >= 0 && x < SUT && y >= 0 && y < SAT && b[hucre(x, y)] === p) { s > 0 ? l.push(hucre(x, y)) : l.unshift(hucre(x, y)); x += dc * s; y += dr * s; } } if (l.length >= 3) o.push(l); }
  return o;
}
/** p'nin tek taşla dörtlü tamamlayacağı boş hücreler. oynanir: sütunda sıradaki yer ve buzsuz */
export function tehdit(b, p) {
  const o = []; for (let c = 0; c < SUT; c++) for (let r = b[YUK + c]; r < SAT; r++) { const i = hucre(c, r); let v = false; for (const k of GECEN[i]) { const l = DORT[k]; let n = 0; for (const j of l) if (b[j] === p) n++; if (n === 3) { v = true; break; } } if (v) o.push({ i, c, r, oynanir: r === b[YUK + c] && !b[BUZ + c] }); }
  return o;
}
/** Kural: dörtlüyü ancak normal taş tamamlar. Güç taşı bir dörtlü doğuracaksa (kimin olursa olsun) oynanamaz */
export function dortDogurur(b, m) { const y = b.slice(), e = uygula(y, m, { sessiz: true }); return !!e.kazanan; }
const varMi = (b, p, g) => b[CEP + p * 2 - 2] === g || b[CEP + p * 2 - 1] === g;
export function gecerli(b, m) { return kaba(b, m) && (m.t === 'k' || m.t === 'buz' || m.t === 'bomba' || m.t === 'cek' || m.t === 'pas' || !dortDogurur(b, m)); }
/** Dörtlü kuralı dışında her şeyi denetler (arama hızlı kalsın) */
function kaba(b, m) {
  if (!m) return false; const p = b[SIRA], c = m.c, h = b[YUK + c];
  if (m.t === 'pas') return !hamleler(b).some(x => gecerli(b, x));
  if (m.t === 'kaydir') { if (!varMi(b, p, KAYDIR) || (m.d !== 1 && m.d !== -1) || !(m.r >= 0 && m.r < SAT)) return false; for (let x = 0; x < SUT; x++) if (b[BUZ + x] && b[YUK + x] > m.r) return false; for (let x = 0; x < SUT; x++) if (b[hucre(x, m.r)]) return true; return false; }
  if (!(c >= 0 && c < SUT)) return false; if (b[BUZ + c]) return false;
  switch (m.t) {
    case 'k': return h < SAT;
    case 'cek': return !!b[CEKME] && b[CEK + p - 1] > 0 && h > 0 && b[c * SAT] === p;
    case 'bomba': return varMi(b, p, BOMBA) && h > 0;
    case 'agir': return varMi(b, p, AGIR) && h > 0;
    case 'buz': return varMi(b, p, BUZG) && h < SAT;
    case 'renk': return varMi(b, p, RENK) && h > 0 && b[hucre(c, h - 1)] === karsi(p) && b[SON] !== hucre(c, h - 1);
  }
  return false;
}
/** Oynanabilecek bütün hamleler (arama için ortadan dışa sıralı) */
const ORTA = [3, 2, 4, 1, 5, 0, 6];
export function hamleler(b, guclu = true) {
  const o = []; for (const c of ORTA) if (!b[BUZ + c] && b[YUK + c] < SAT) o.push({ t: 'k', c });
  const p = b[SIRA]; if (b[CEKME] && b[CEK + p - 1] > 0) for (const c of ORTA) if (b[c * SAT] === p && !b[BUZ + c]) o.push({ t: 'cek', c }); if (!guclu) return o; const e = b[CEP + p * 2 - 2], f = b[CEP + p * 2 - 1]; for (const g of e === f ? [e] : [e, f]) if (g && g < 6) { const t = GUC[g]; if (g === KAYDIR) { for (let r = 0; r < SAT; r++) for (const d of [1, -1]) if (kaba(b, { t, r, d })) o.push({ t, r, d }); } else for (const c of ORTA) if (kaba(b, { t, c })) o.push({ t, c }); }
  return o; // kaba liste: arama, dörtlü doğuran güç hamlelerini kendisi eler
}
function harca(b, p, g) { const i = CEP + p * 2 - 2; if (b[i] === g) { b[i] = b[i + 1]; b[i + 1] = 0; } else b[i + 1] = 0; }
/** Güç kazan: cepte yer varsa ekler. kod verilmezse GIZLI. Döner: eklenen kod | 0 */
function kazan(b, p, sirala) { const i = CEP + p * 2 - 2; if (b[i + 1]) return 0; const k = sirala ? sirala(p, b[KAZ + p - 1]) : GIZLI; b[KAZ + p - 1]++; b[b[i] ? i + 1 : i] = k; return k; }

const cekebilir = (b, p) => { if (b[CEK + p - 1] > 0) for (let c = 0; c < SUT; c++) if (b[c * SAT] === p) return true; return false; };
/** Hamleyi b üstünde uygular (yerinde). Döner: olay ayrıntısı; sessiz aramada yalnız {bitti,kazanan}.
 *  opt: {guclu, sirala(p, kacinci) → kod} */
export function uygula(b, m, opt = {}) {
  const p = b[SIRA], q = karsi(p), e = { t: m.t, p, c: m.c, r: m.r, d: m.d, kazanan: 0, bitti: false }; let bak = -1, hepsi = false;
  if (m.t === 'k') { const i = hucre(m.c, b[YUK + m.c]++); b[i] = p; b[SON] = i; e.i = i; bak = i; }
  else if (m.t === 'buz') { harca(b, p, BUZG); b[BUZ + m.c] = 3; return e; } // sıra geçmez, ardından taşını bırakır; rakibin ve senin birer hamlen boyunca donuk kalır
  else if (m.t === 'bomba') { harca(b, p, BOMBA); const i = hucre(m.c, --b[YUK + m.c]); e.i = i; e.giden = b[i]; b[i] = 0; b[SON] = -1; }
  else if (m.t === 'renk') { harca(b, p, RENK); const i = hucre(m.c, b[YUK + m.c] - 1); b[i] = p; b[SON] = i; e.i = i; bak = i; }
  else if (m.t === 'agir') { harca(b, p, AGIR); const h = b[YUK + m.c], a = m.c * SAT; e.giden = b[a]; for (let r = 1; r < h; r++) b[a + r - 1] = b[a + r]; b[a + h - 1] = p; e.i = a + h - 1; b[SON] = e.i; hepsi = true; bak = e.i; }
  else if (m.t === 'cek') { b[CEK + p - 1]--; const h = b[YUK + m.c]--, a = m.c * SAT; e.giden = b[a]; e.boy = h; for (let r = 1; r < h; r++) b[a + r - 1] = b[a + r]; b[a + h - 1] = 0; b[SON] = -1; hepsi = true; }
  else if (m.t === 'kaydir') {
    harca(b, p, KAYDIR); const s = []; for (let c = 0; c < SUT; c++) s.push(b[hucre(c, m.r)]); for (let c = 0; c < SUT; c++) b[hucre((c + m.d + SUT) % SUT, m.r)] = s[c]; e.dus = [];
    for (let c = 0; c < SUT; c++) { let w = 0; for (let r = 0; r < SAT; r++) { const v = b[hucre(c, r)]; if (v) { if (w !== r) { b[hucre(c, w)] = v; b[hucre(c, r)] = 0; e.dus.push([c, r, w]); } w++; } } b[YUK + c] = w; } b[SON] = -1; hepsi = true; }
  const guclu = opt.guclu;
  if (hepsi) { if (hat(b, p)) e.kazanan = p; else if (hat(b, q)) e.kazanan = q; } else if (bak >= 0 && dortMu(b, bak)) e.kazanan = p;
  if (e.kazanan) { e.bitti = true; if (!opt.sessiz) e.hat = hat(b, e.kazanan); }
  else {
    if (guclu && bak >= 0 && m.t !== 'renk') { if (opt.sessiz) { if (ucler(b, bak).length) kazan(b, p, null); } else { const u = ucler(b, bak); if (u.length) { e.uc = u; e.guc = kazan(b, p, opt.sirala); e.cepDolu = !e.guc; } } }
    if (dolu(b) && !(b[CEKME] && cekebilir(b, q))) e.bitti = true;
  }
  for (let c = 0; c < SUT; c++) if (b[BUZ + c]) b[BUZ + c]--; // hamle biter, buz çözülür
  b[SIRA] = q; return e;
}
