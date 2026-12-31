// Pis Yedili kuralları. Saf mantık: çizim, ağ, saat yok; Node'da da çalışır. Belge: docs/oyunlar/yedili.md
// Kart = 0..51.  takım = kart/13|0 (0 maça, 1 kupa, 2 sinek, 3 karo);  sıra = kart%13 (0 As, 6 yedili, 7 sekizli, 9 onlu, 10 Vale, 11 Kız, 12 Papaz)
import { rng } from '../../core/util.js';

export const AS = 0, YEDI = 6, SEKIZ = 7, ON = 9, VALE = 10, YAKA = 2, HAMLE = 260; // YAKA: “Tek” demeyi unutanın cezası, HAMLE: bu kadar hamlede bitmeyen eli az puanlı alır
export const sayi = k => k % 13, takim = k => k / 13 | 0, karsi = r => r === 'A' ? 'B' : 'A';
export const SEMBOL = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], TAK = ['maça', 'kupa', 'sinek', 'karo'];
/** Elde kalan kartın kazanana yazdırdığı puan */
export const deger = k => { const v = sayi(k); return v === AS ? 11 : v === YEDI ? 15 : v === VALE ? 25 : v > 10 ? 10 : v + 1; };
export const topla = el => el.reduce((t, k) => t + deger(k), 0);

/** Kurulum seçimleri → maçın kuralları. Seçilmeyen her şey en yaygın ev kuralıdır */
export function kurallar(p = {}) {
  const c = p.tarz === 'cezali', hizli = !p.tarz || p.tarz === 'hizli', u = Math.max(1, Math.min(3, +p.uzun || 1)), pas = p.pas === 'on' ? [ON] : p.pas === 'iki' ? [SEKIZ, ON] : [SEKIZ];
  return { tarz: c ? 'cezali' : hizli ? 'hizli' : 'mac', yedi: +p.yedi === 2 ? 2 : 3, yig: c || p.yig !== 'kapali', pas, as: ['bir', 'renk', 'yok'].includes(p.as) ? p.as : 'bir', cek: p.cek === 'bulana' ? 'bulana' : 'bir', tek: p.tek !== 'kapali', karma: c, rovans: c, dag: hizli ? 5 : 7, el: hizli ? [1, 2, 3][u - 1] : 0, hedef: hizli ? 0 : [100, 150, 250][u - 1] };
}
/** Bu sıranın masadaki işi: 'yedi' 'bir' 'pas' 'renk' ya da null */
export const isi = (v, K) => v === YEDI ? 'yedi' : v === VALE ? 'renk' : v === AS && K.as === 'bir' ? 'bir' : v === AS && K.as === 'renk' ? 'renk' : K.pas.includes(v) ? 'pas' : null;

export function yeniEl(seed, no, K, { bas, rov } = {}) {
  const r = rng(`${seed}:yedili:${no}`), d = r.shuffle(Array.from({ length: 52 }, (_, i) => i)), b = bas || (rng(`${seed}:yedili:ilk`)() < .5 ? 'A' : 'B'), el = { A: [], B: [] };
  for (let i = 0; i < K.dag; i++) for (const q of [b, karsi(b)]) el[q].push(d.pop());
  let j = d.length - 1; while (isi(sayi(d[j]), K)) j--; const ilk = d.splice(j, 1)[0]; // açılan kart işli olamaz
  return { seed, no, K, bas: b, sira: b, faz: 'oyna', stok: d, at: [ilk], renk: takim(ilk), el, ceza: 0, rov: rov || { A: 0, B: 0 }, cekilen: -1, bek: null, ky: 0, bos: 0, n: 0, bitti: false, kazanan: null, puan: 0, iz: { A: [], B: [] } };
}
export const ust = s => s.at[s.at.length - 1];
/** Bu kart şu an yere atılabilir mi (kimin elinde olduğuna bakmaz) */
export function atilir(s, k) {
  const v = sayi(k), u = sayi(ust(s)), is = isi(v, s.K); if (s.ceza) return s.K.yig && (v === YEDI || (s.K.karma && is === 'bir'));
  if (is === 'renk') return v !== u; return takim(k) === s.renk || v === u;
}
/** kim (sırası gelen) bu hamleyi yapabilir mi? {k,r,t} kart · {c,v} çek · {g} geç · {q} “Tek” kararı (kurucu yazar) */
export function gecerli(s, m) {
  if (!m || s.bitti) return false; if (s.faz === 'tek') return m.q === 'dedi' || m.q === 'yaka' || m.q === 'gecti'; if (m.q) return false; const el = s.el[s.sira];
  if (m.k != null) return el.includes(m.k) && (s.faz !== 'cektin' || m.k === s.cekilen) && atilir(s, m.k) && (isi(sayi(m.k), s.K) !== 'renk' || el.length === 1 || (m.r >= 0 && m.r < 4));
  if (m.g) return s.faz === 'cektin' && s.K.cek === 'bir'; if (m.c) return s.faz === 'oyna' && (!m.v || (s.K.rovans && s.ceza > 0 && !s.rov[s.sira])); return false;
}
/** n kart al; deste biterse üstteki hariç yerdekiler karılır */
function al(s, r, n, ev) {
  const l = []; while (l.length < n) { if (!s.stok.length) { if (s.at.length < 2) break; const u = s.at.pop(); s.ky++; s.stok = rng(`${s.seed}:yedili:${s.no}:k${s.ky}`).shuffle(s.at); s.at = [u]; ev.push({ tur: 'karil', d: s.stok.slice() }); } const k = s.stok.pop(); l.push(k); s.el[r].push(k); ev.push({ tur: 'kart', kim: r, k }); }
  return l;
}
/** Kart çekme olayı: araya giren karılmalarla birlikte sıralı parçalar */
function cek(s, r, n, x) { const p = [], l = al(s, r, n, p); return { tur: 'cek', kim: r, kartlar: l, parca: p, istenen: n, kalan: s.el[r].length, ...x }; }
function bitir(s, w, ev, neden) { const y = karsi(w); s.bitti = true; s.kazanan = w; s.puan = topla(s.el[y]); s.faz = 'bitti'; ev.push({ tur: 'bitti', kim: w, puan: s.puan, el: s.el[y].slice(), neden }); }

/** Hamleyi uygular, sunumun oynatacağı olayları döndürür */
export function uygula(s, m) {
  const ev = [], r = s.sira, o = karsi(r), K = s.K; s.n++;
  if (s.faz === 'tek') { const b = s.bek; s.bek = null; s.faz = 'oyna'; ev.push({ tur: 'tek', kim: b, q: m.q }); if (m.q === 'yaka') ev.push(cek(s, b, YAKA, { yaka: 1 })); return ev; }
  if (m.g) { s.faz = 'oyna'; s.cekilen = -1; s.sira = o; ev.push({ tur: 'pas', kim: r }); return ev; }
  if (m.c) {
    if (s.ceza) { const n = s.ceza; s.ceza = 0; s.iz[r].push({ yedisiz: s.at.length }); if (m.v) { s.rov[r] = 1; ev.push({ tur: 'rovans', kim: r, n }); } ev.push(cek(s, r, n, { ceza: n })); if (m.v) ev.push(cek(s, o, n, { ceza: n, rov: 1 })); s.sira = o; return ev; }
    s.iz[r].push({ renk: s.renk, sayi: sayi(ust(s)) }); let son, top = []; const p = []; do { const l = al(s, r, 1, p); if (!l.length) break; top.push(l[0]); son = l[0]; } while (K.cek === 'bulana' && !atilir(s, son));
    const oynar = son != null && atilir(s, son); s.bos = top.length ? 0 : s.bos + 1; ev.push({ tur: 'cek', kim: r, kartlar: top, parca: p, kalan: s.el[r].length, oynar }); if (oynar) { s.faz = 'cektin'; s.cekilen = son; } else s.sira = o;
    if (s.bos > 3) { const a = topla(s.el.A), b = topla(s.el.B); bitir(s, a === b ? karsi(s.bas) : a < b ? 'A' : 'B', ev, 'tikandi'); } return ev;
  }
  const v = sayi(m.k), is = isi(v, K), yuva = s.el[r].indexOf(m.k), eski = s.renk; s.el[r].splice(yuva, 1); s.at.push(m.k); s.renk = is === 'renk' && m.r != null ? m.r : takim(m.k); s.faz = 'oyna'; s.cekilen = -1; s.bos = 0; s.sira = o;
  const e = { tur: 'at', kim: r, kart: m.k, yuva, is, renk: s.renk, eski, kalan: s.el[r].length, tek: !!m.t && s.el[r].length === 1, karsilik: s.ceza > 0 }; ev.push(e); if (is === 'yedi') s.ceza += K.yedi; else if (is === 'bir' && K.karma) s.ceza++; e.ceza = s.ceza;
  if (!s.el[r].length) { if (s.ceza || is === 'bir') { const n = s.ceza || 1; s.ceza = 0; ev.push(cek(s, o, n, { ceza: n, son: 1 })); } bitir(s, r, ev, is === 'yedi' ? 'yedi' : is === 'renk' ? 'vale' : 'elbitti'); return ev; }
  if (is === 'yedi' && !K.yig) { const n = s.ceza; s.ceza = 0; ev.push(cek(s, o, n, { ceza: n })); s.sira = r; } else if (is === 'bir' && !K.karma) ev.push(cek(s, o, 1, { as: 1 })); else if (is === 'pas') s.sira = r;
  if (s.el[r].length === 1 && K.tek && !m.t) { s.faz = 'tek'; s.bek = r; }
  if (s.n >= HAMLE) { const a = topla(s.el.A), b = topla(s.el.B); bitir(s, a === b ? karsi(s.bas) : a < b ? 'A' : 'B', ev, 'uzadi'); } return ev;
}
/** r'nin gördüğü masa: kendi eli, açık atılanlar, partnerin yalnız kart sayısı ve herkesin önünde “atamadım” dediği anlar */
export function gorus(s, r) { const o = karsi(r); return { K: s.K, ben: r, el: s.el[r].slice(), onda: s.el[o].length, at: s.at.slice(), renk: s.renk, ceza: s.ceza, rov: { ben: s.rov[r], o: s.rov[o] }, faz: s.faz, cekilen: s.faz === 'cektin' && s.sira === r ? s.cekilen : -1, stok: s.stok.length, iz: s.iz[o].slice(-4), n: s.n, bas: s.bas, bos: s.bos }; }
export const atilanlar = (s, r) => s.el[r].filter(k => (s.faz !== 'cektin' || k === s.cekilen) && atilir(s, k));

/** Maç bitti mi → kazanan ya da null. eller: [{A,B}], hızlıda kazanılan el, puanlıda toplam sayılır */
export function macSonu(eller, K) { const t = toplamlar(eller, K); if (K.el) return t.A >= K.el ? 'A' : t.B >= K.el ? 'B' : null; return t.A >= K.hedef ? 'A' : t.B >= K.hedef ? 'B' : null; }
export const toplamlar = (eller, K) => eller.reduce((t, e) => { for (const q of ['A', 'B']) t[q] += K.el ? (e[q] > 0 || e.k === q ? 1 : 0) : e[q]; return t; }, { A: 0, B: 0 });
/** Kayıtlardan maçı baştan kur. oku(no, n) → hamle. ist: eğlenceli sayımlar */
export function kur(seed, no, oku, K) {
  const eller = [], ist = bosIst(); let s, bas, rov = { A: 0, B: 0 };
  for (let i = 0; i <= no; i++) { s = yeniEl(seed, i, K, { bas, rov }); for (let m; !s.bitti && (m = oku(i, s.n)) && gecerli(s, m);) for (const e of uygula(s, m)) istYaz(ist, e); if (!s.bitti) break; eller.push(elPuan(s)); bas = karsi(s.kazanan); rov = s.rov; }
  return { s, eller, ist };
}
export const elPuan = s => ({ A: s.kazanan === 'A' ? s.puan : 0, B: s.kazanan === 'B' ? s.puan : 0, k: s.kazanan });
export const bosIst = () => ({ ceza: { A: 0, B: 0 }, cekti: { A: 0, B: 0 }, yedi: { A: 0, B: 0 }, yaka: { A: 0, B: 0 }, enEl: { A: 0, B: 0 }, enCeza: 0, enCezaKim: null, rov: 0 });
/** Sonuç ekranı ve madalyalar için sayım. ceza.A: A'nın karşısına çektirdiği kart */
export function istYaz(x, e) {
  if (e.tur === 'at' && e.is === 'yedi') x.yedi[e.kim]++; if (e.tur === 'rovans') x.rov++; if (e.tur !== 'cek') return; const n = e.kartlar.length, o = karsi(e.kim); x.cekti[e.kim] += n; x.enEl[e.kim] = Math.max(x.enEl[e.kim], e.kalan);
  if (e.yaka) x.yaka[o]++; if (e.ceza) { x.ceza[o] += n; if (n > x.enCeza) { x.enCeza = n; x.enCezaKim = o; } }
}
