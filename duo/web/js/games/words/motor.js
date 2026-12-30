// Kelime Kapışması kuralları. Çizim, ağ, saat içermez; Node'da da çalışır. İki telefon aynı kayıttan aynı durumu kurar.
import { rng } from '../../core/util.js';

/** harf: [puan, 13×13'teki adet, 11×11'deki adet] (Türkçe dağılım; '?' joker) */
export const HARF = {
  A: [1, 12, 7], E: [1, 8, 5], İ: [1, 7, 4], K: [1, 7, 4], L: [1, 7, 4], R: [1, 6, 4], N: [1, 5, 3], T: [1, 5, 3],
  I: [2, 4, 2], M: [2, 4, 2], O: [2, 3, 2], S: [2, 3, 2], U: [2, 3, 2], B: [3, 2, 1], D: [3, 2, 2], Ü: [3, 2, 1], Y: [3, 2, 2],
  C: [4, 2, 1], Ç: [4, 2, 1], Ş: [4, 2, 1], Z: [4, 2, 1], G: [5, 1, 1], H: [5, 1, 1], P: [5, 1, 1],
  F: [7, 1, 1], Ö: [7, 1, 1], V: [7, 1, 1], Ğ: [8, 1, 1], J: [10, 1, 1], '?': [0, 2, 2],
};
export const puan = h => HARF[h]?.[0] || 0;
export const SESLI = 'AEIİOÖUÜ';
export const EL = 7, YEDI = 40, GUNUN = 30, DORTPAS = 4;
/** İddia: bekleyen, sıradakinin kaç puan yapacağını tahmin eder. [alt sınır, üst sınır, ödül, yazı] */
export const IDDIA = [[0, 12, 3, '0–12'], [13, 24, 4, '13–24'], [25, 1e9, 8, '25+']];
export const oteki = r => r === 'A' ? 'B' : 'A';

// Çeyrek düzen; öbür çeyrekler ayna. 1 H², 2 H³, 3 K², 4 K³, 5 orta
const DUZEN = {
  11: ['..4..1', '.3...2', '4.1.1.', '...3..', '..1.2.', '12...5'],
  13: ['..4..1.', '.3...2.', '4.1.1..', '..2.3..', '..13...', '12....1', '.....15'],
};
export const KARE = ['', 'H²', 'H³', 'K²', 'K³', '★'], KAT_H = [1, 2, 3, 1, 1, 1], KAT_K = [1, 1, 1, 2, 3, 2];
export function duzen(N) { const q = DUZEN[N], y = N >> 1, o = new Uint8Array(N * N); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const v = q[r > y ? N - 1 - r : r][c > y ? N - 1 - c : c]; o[r * N + c] = v === '.' ? 0 : +v; } return o; }

/** Yıldızdan çıkanlar. g: ağırlık, geride: geri kalanın payı */
export const SURPRIZ = {
  mayin: { ad: 'Mayın', g: 16, geride: 16, d: 'Boş bir kareye göm. Basan, puanının yarısını sana kaptırır.' },
  cal: { ad: 'Harf Mıknatısı', g: 15, geride: 18, d: 'Partnerinin ıstakasından bir harf kapar.' },
  buz: { ad: 'Buz', g: 15, geride: 15, d: 'Partnerinin en değerli harfi iki tur donar.' },
  bulut: { ad: 'Altın Bulut', g: 16, geride: 18, d: 'Sana özel bulut: iki tur boyunca oraya değen kelimen iki kat.' },
  yarim: { ad: 'Kum Saati', g: 13, geride: 11, d: 'Partnerinin sıradaki süresi yarıya iner.' },
  bahsis: { ad: 'Bahşiş', g: 13, geride: 8, d: 'Kasadan bedava puan.' },
  tekrar: { ad: 'Bir Daha', g: 6, geride: 12, d: 'Sıra yine sende.' },
  takas: { ad: 'Istaka Takası', g: 6, geride: 8, d: 'İki ıstaka yer değiştirir. Hayırlısı.' },
};

/** Yeni maç. A ve B aynı tohumla aynı torbayı kurar. */
export function yeni({ seed, N = 11, surpriz = true, gunun = '', sureli = true }) {
  const r = rng(seed + ':torba'), k = N > 11 ? 1 : 2, t = []; for (const h in HARF) for (let i = 0; i < HARF[h][k]; i++) t.push(h);
  // iki açılış ıstakası da oynanabilir olsun: 2–4 sesli, en çok iki pahalı harf
  let torba; const adil = l => { const v = l.filter(h => SESLI.includes(h) || h === '?').length; return v > 1 && v < 5 && l.filter(h => puan(h) >= 5).length < 3; }; for (let i = 0; i < 40; i++) { torba = r.shuffle(t); if (adil(torba.slice(-EL)) && adil(torba.slice(-2 * EL, -EL))) break; }
  const s = { seed, N, kare: duzen(N), surpriz, gunun, sureli, tas: Array(N * N).fill(null), torba, el: { A: [], B: [] }, puan: { A: 0, B: 0 }, seri: { A: 0, B: 0 }, sira: rng(seed + ':ilk').chance(.5) ? 'A' : 'B', n: 0, tur: 0, bos: 0,
    yildiz: [], bulut: null, buz: { A: null, B: null }, yarim: { A: false, B: false }, mayin: [], bekle: null, bitti: false, gunBulan: null, kayit: [], st: { A: ist(), B: ist() } };
  for (const p of ['A', 'B']) cek(s, p);
  if (surpriz) { const y = r.shuffle([...yildizYeri(s)]), sec = [], m = N * N >> 1; for (const [en, kac] of [[3, 4], [N >> 1, N > 11 ? 10 : 8]]) for (const c of y) { const u = uzak(N, c, m); if (sec.length < kac && u > 1 && u <= en && sec.every(d => uzak(N, c, d) > 2)) sec.push(c); } s.yildiz = sec; }
  return s;
}
const ist = () => ({ enP: 0, enK: '', uzun: '', kelime: 0, yildiz: 0, yedi: 0, pas: 0, iddia: 0 });
const uzak = (N, a, b) => Math.max(Math.abs((a % N) - (b % N)), Math.abs((a / N | 0) - (b / N | 0)));
const yildizYeri = s => s.tas.map((t, i) => !t && !s.kare[i] ? i : -1).filter(i => i >= 0);
function cek(s, p) { const l = []; while (s.el[p].length < EL && s.torba.length) { const h = s.torba.pop(); s.el[p].push(h); l.push(h); } return l; }

export const komsu = (N, i) => { const c = i % N, r = i / N | 0, o = []; if (c) o.push(i - 1); if (c < N - 1) o.push(i + 1); if (r) o.push(i - N); if (r < N - 1) o.push(i + N); return o; };
export const orta = N => N * N >> 1;

/** Konan taşlar bir hamle mi? koy: [[kare, harf, joker(0|1)]…] → { ok, neden, kelimeler:[{k, c:[kareler], p, yon}], p, … } ; sozlukVar(k) kelimeyi denetler */
export function bak(s, koy, p, sozlukVar) {
  const N = s.N, T = new Map(koy.map(k => [k[0], k])), hata = neden => ({ ok: false, neden, kelimeler: [], p: 0 });
  if (!koy.length) return hata('bos'); if (koy.some(([c]) => s.tas[c])) return hata('dolu');
  const rs = new Set(koy.map(([c]) => c / N | 0)), cs = new Set(koy.map(([c]) => c % N)); if (rs.size > 1 && cs.size > 1) return hata('hiza');
  const al = c => T.get(c) ? T.get(c)[1] : s.tas[c]?.h, dolu = c => T.has(c) || !!s.tas[c];
  const oku = (c, d) => { const sin = d === 1 ? N : 1, poz = x => d === 1 ? x % N : x / N | 0; let b = c; while (poz(b) > 0 && dolu(b - d)) b -= d; const l = [b]; let e = b; while (poz(e) < N - 1 && dolu(e + d)) l.push(e += d); return l; };
  const yatay = rs.size === 1 && (koy.length > 1 || oku(koy[0][0], 1).length >= oku(koy[0][0], N).length), d = yatay ? 1 : N, ana = oku(koy[0][0], d);
  if (koy.some(([c]) => !ana.includes(c))) return hata('bosluk');
  const ilk = s.tas.every(t => !t); if (ilk ? !T.has(orta(N)) : !koy.some(([c]) => komsu(N, c).some(k => s.tas[k]))) return hata(ilk ? 'orta' : 'kopuk');
  if (ilk && koy.length < 2) return hata('kisa');
  const sat = [[ana, d]]; for (const [c] of koy) { const y = oku(c, d === 1 ? N : 1); if (y.length > 1) sat.push([y, d === 1 ? N : 1]); }
  const kel = []; let top = 0;
  for (const [l, yon] of sat) { if (l.length < 2) continue; let sum = 0, kat = 1; for (const c of l) { const y = T.get(c), t = y || s.tas[c], j = y ? y[2] : s.tas[c].j; const v = j ? 0 : puan(y ? y[1] : t.h); sum += v * (y ? KAT_H[s.kare[c]] : 1); if (y) kat *= KAT_K[s.kare[c]]; } const k = l.map(al).join(''); kel.push({ k, c: l, p: sum * kat, yon, ok: sozlukVar ? sozlukVar(k) : true }); top += sum * kat; }
  if (!kel.length) return hata('kisa');
  const kotu = kel.filter(k => !k.ok), a = kel[0].k; let kelP = top, bulut = false; if (s.bulut?.kim === p && koy.some(([c]) => s.bulut.c.includes(c))) { bulut = true; top *= 2; }
  const yedi = koy.length === EL ? YEDI : 0, enU = Math.max(...kel.map(k => k.k.length)), sr = enU >= 4 ? s.seri[p] + 1 : 0, seriP = sr >= 2 ? Math.min(3, sr - 1) * 3 : 0;
  const gunun = !!s.gunun && !s.gunBulan && kel.some(k => k.k.includes(s.gunun)), yildiz = koy.filter(([c]) => s.yildiz.includes(c)).map(k => k[0]);
  return { ok: !kotu.length, neden: kotu.length ? 'sozluk' : null, kotu: kotu.map(k => k.k), kelimeler: kel, kelP, p: top + yedi + seriP + (gunun ? GUNUN : 0), yedi, seriP, seri: sr, bulut, gunun, yildiz, ana: a, yon: d };
}

/** Kural gereği geçerli mi (sözlük hariç)? */
export function gecerli(s, h, p) {
  if (s.bitti || s.sira !== p || !h) return false; if (s.bekle) return h.t === 'm' && !s.tas[h.c] && Number.isInteger(h.c) && h.c >= 0 && h.c < s.N * s.N;
  if (h.t === 'p') return true;
  if (h.t === 'd') return s.torba.length >= EL && h.i?.length > 0 && elde(s, p, h.i);
  return h.t === 'k' && elde(s, p, h.p.map(k => k[2] ? '?' : k[1])) && bak(s, h.p, p).ok;
}
/** Donmuş harf sayılmaz */
export const oynanir = (s, p) => { const l = s.el[p].slice(), b = s.buz[p]; if (b) { const i = l.indexOf(b.h); if (i >= 0) l.splice(i, 1); } return l; };
function elde(s, p, l) { const e = oynanir(s, p); return l.every(h => { const i = e.indexOf(h); if (i < 0) return false; e.splice(i, 1); return true; }); }

function surprizSec(s, p, r) { const f = s.puan[p] - s.puan[oteki(p)], g = Math.max(0, Math.min(1, (-f + 8) / 45)), l = []; let t = 0; for (const k in SURPRIZ) { const x = SURPRIZ[k]; if (k === 'yarim' && !s.sureli || (k === 'cal' || k === 'takas') && !s.el[oteki(p)].length || k === 'takas' && !s.torba.length || k === 'cal' && !s.torba.length && s.el[oteki(p)].length < 2 || k === 'mayin' && s.mayin.some(m => m.kim === p)) continue; const w = x.g + (x.geride - x.g) * g; l.push([k, w]); t += w; } let v = r() * t; for (const [k, w] of l) if ((v -= w) <= 0) return k; return 'bahsis'; }

/** Hamleyi uygula; s değişir. Döner: olay listesi (sunum için). h: {t:'k',p:[…]} koy · {t:'d',i:[harfler]} değiştir · {t:'p'} pas · {t:'m',c} mayın göm */
export function uygula(s, h) {
  const p = s.sira, o = oteki(p), r = rng(s.seed + ':h' + s.n), ev = [], de = (e, x) => ev.push({ e, p, ...x }), foto = () => ({ A: s.puan.A, B: s.puan.B }); s.n++;
  if (h.t === 'm') { s.mayin.push({ c: h.c, kim: p }); s.bekle = null; de('mayinKondu', { c: h.c }); return sonra(); }
  // h.q: hamleyi yapanın telefonuna zamanında ulaşan iddia (partnerinin tahmini)
  const iddia = v => { const x = s.surpriz && IDDIA[h.q]; if (!x) return; const dogru = v >= x[0] && v <= x[1]; if (dogru) { s.puan[o] += x[2]; s.st[o].iddia++; } de('iddia', { kim: o, q: h.q, dogru, odul: x[2], v, puan: foto() }); };
  const buzCoz = () => { if (s.buz[p] && --s.buz[p].n <= 0) { de('buzCoz', { h: s.buz[p].h }); s.buz[p] = null; } }, yarimdi = s.yarim[p]; s.yarim[p] = false;
  if (h.t === 'p') { s.seri[p] = 0; s.bos++; s.st[p].pas++; buzCoz(); s.kayit.push({ p, t: 'p' }); de('pas', { sure: !!h.s }); iddia(0); if (s.bos >= (s.torba.length ? DORTPAS : 2)) return bitir('pas'); return gec(); }
  if (h.t === 'd') { for (const x of h.i) s.el[p].splice(s.el[p].indexOf(x), 1); const g = cek(s, p); s.torba = r.shuffle([...s.torba, ...h.i]); s.seri[p] = 0; s.bos++; buzCoz(); s.kayit.push({ p, t: 'd', n: h.i.length }); de('degis', { n: h.i.length, eski: h.i, yeni: g }); iddia(0); if (s.bos >= (s.torba.length ? DORTPAS : 2)) return bitir('pas'); return gec(); }
  // kelime
  const b = bak(s, h.p, p), once = foto(); let kaz = b.p; s.bos = 0;
  for (const [c, hr, j] of h.p) { s.el[p].splice(s.el[p].indexOf(j ? '?' : hr), 1); s.tas[c] = { h: hr, j: j ? 1 : 0, kim: p, n: s.n }; }
  s.seri[p] = b.seri; const mn = s.mayin.filter(m => m.kim !== p && h.p.some(([c]) => c === m.c)), kendi = s.mayin.filter(m => m.kim === p && h.p.some(([c]) => c === m.c)); let kayip = 0;
  if (mn.length) { kayip = Math.ceil(kaz / 2); kaz -= kayip; s.puan[o] += kayip; } s.mayin = s.mayin.filter(m => !h.p.some(([c]) => c === m.c)); s.puan[p] += kaz;
  const st = s.st[p]; st.kelime++; if (b.p > st.enP) { st.enP = b.p; st.enK = b.ana; } for (const k of b.kelimeler) if (k.k.length > st.uzun.length) st.uzun = k.k; if (b.yedi) st.yedi++;
  if (b.gunun) s.gunBulan = p; if (b.bulut) s.bulut = null;
  s.kayit.push({ p, t: 'k', k: b.kelimeler.map(k => k.k), puan: kaz, c: h.p.map(k => k[0]), y: [] });
  de('kelime', { koy: h.p, b, kaz, once, sonra: foto() }); if (mn.length) de('mayinPatladi', { c: mn[0].c, kayip, kim: o, puan: foto() }); if (kendi.length) de('mayinSok', { c: kendi[0].c }); iddia(b.p);
  buzCoz(); if (s.bulut?.kim === p && --s.bulut.n <= 0) { s.bulut = null; de('bulutBitti'); }
  const eskiEl = s.el[p].length; let yine = false;
  // sürprizler
  for (const c of b.yildiz) {
    s.yildiz.splice(s.yildiz.indexOf(c), 1); st.yildiz++; const k = surprizSec(s, p, r), x = { k, c }; s.kayit[s.kayit.length - 1].y.push(k);
    if (k === 'cal') { const l = s.el[o], i = Math.floor(r() * l.length); x.h = l.splice(i, 1)[0]; s.el[p].push(x.h); if (s.buz[o]?.h === x.h && !l.includes(x.h)) s.buz[o] = null; x.yeni = cek(s, o)[0] || null; }
    else if (k === 'buz') { const l = s.el[o].slice().sort((a, b) => puan(b) - puan(a) || (a < b ? -1 : 1)); if (l.length) { s.buz[o] = { h: l[0], n: 2 }; x.h = l[0]; } }
    else if (k === 'yarim') s.yarim[o] = true;
    else if (k === 'bahsis') { x.odul = 6 + Math.floor(r() * 5) * 2; s.puan[p] += x.odul; }
    else if (k === 'bulut') { const N = s.N, ad = []; for (let a = 1; a < N - 1; a++) for (let q = 1; q < N - 1; q++) { const m = a * N + q; let bo = 0, tas = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) s.tas[m + i * N + j] ? tas++ : bo++; if (bo >= 5 && tas) ad.push(m); } const m = ad.length ? r.pick(ad) : orta(N); s.bulut = { kim: p, n: 2, m, c: [-N - 1, -N, -N + 1, -1, 0, 1, N - 1, N, N + 1].map(d => m + d) }; x.m = m; }
    else if (k === 'takas') x.takas = true; else if (k === 'tekrar') yine = true; else if (k === 'mayin') s.bekle = 'mayin';
    x.puan = foto(); de('surpriz', x);
  }
  const yeniTas = cek(s, p); de('cek', { h: yeniTas, eski: eskiEl });
  if (ev.some(e => e.takas) && s.el[p].length && s.el[o].length) { [s.el.A, s.el.B] = [s.el.B, s.el.A]; s.buz.A = s.buz.B = null; de('takasOldu'); }
  // eksilen yıldızın yerine, kelimelerin yetişebileceği boş bir karede yenisi doğar
  if (s.surpriz && b.yildiz.length && s.torba.length > 4) { const l = yildizYeri(s).filter(c => s.yildiz.every(d => uzak(s.N, c, d) > 2) && komsu(s.N, c).every(k => !s.tas[k]) && s.tas.some((t, k) => t && uzak(s.N, c, k) < 4) && !s.mayin.some(m => m.c === c)); if (l.length) { const c = r.pick(l); s.yildiz.push(c); de('yildizDogdu', { c }); } }
  if (!s.el[p].length && !s.torba.length) return bitir('el');
  if (s.bekle) { s.yine = yine; de('bekle'); return ev; } // aynı sözle “Bir Daha” da açıldıysa hak, mayın gömülünce kullanılır
  if (yine) { s.tur++; de('sira', { yine: true }); return ev; } return gec();
  function sonra() { if (!s.el[p].length && !s.torba.length) return bitir('el'); if (s.yine) { s.yine = false; s.tur++; de('sira', { yine: true }); return ev; } return gec(); }
  function gec() { s.sira = o; s.tur++; de('sira', { kim: o }); return ev; }
  function bitir(neden) {
    s.bitti = true; s.bekle = null; const top = q => s.el[q].reduce((a, h) => a + puan(h), 0), ka = { A: top('A'), B: top('B') }, once = foto(); if (neden === 'el') { const v = ka[o]; s.puan[p] += v; s.puan[o] = Math.max(0, s.puan[o] - v); } else for (const q of ['A', 'B']) s.puan[q] = Math.max(0, s.puan[q] - ka[q]);
    de('bitti', { neden, kalan: ka, once, sonra: foto() }); return ev;
  }
}
export const kazanan = s => s.puan.A === s.puan.B ? null : s.puan.A > s.puan.B ? 'A' : 'B';
/** Bir sırada oynanabilecek toplam harf değeri (bitişte düşen) */
export const elPuani = l => l.reduce((a, h) => a + puan(h), 0);
