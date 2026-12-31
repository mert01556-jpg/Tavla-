// Papaz Kaçtı'nın kuralı ve düşünen tarafı. Çizim, ağ, saat içermez; Node'da da çalışır (dev/denge-kart.mjs).
// Tutan kartlarını dizip mühürler, çeken birini çeker. Papaz bir mum söndürür. Herkes birer kez çekince kart azalır; tur bitmeden kimse elenmez (ilk çeken üstünlüğü yok).
export const digeri = r => r === 'A' ? 'B' : 'A', RESIM = ['anahtar', 'zil', 'bavul', 'kelebek', 'cay', 'sigorta'];
/** Basamak: diz dizme süresi, cek çekme süresi, yemin hakkı, papaz sayısı */
export const AYAR = [null, { diz: 9, cek: 10, yemin: 0, papaz: 1 }, { diz: 7, cek: 7, yemin: 0, papaz: 1 }, { diz: 7, cek: 8, yemin: 1, papaz: 1 }, { diz: 6, cek: 7, yemin: 1, papaz: 2 }];
/** Mum sayısı: yemin iki mum götürebildiği katlarda üç */
export const mumSay = bas => AYAR[bas].yemin ? 3 : 2;
export const kartSay = (bas, el) => { const r = el >> 1; return bas < 4 ? [4, 3][r] ?? 2 : [5][r] ?? 4; };
export const yeni = (ilk, bas) => ({ bas, ilk, el: -1, mum: { A: mumSay(bas), B: mumSay(bas) }, cek: null, tut: null, n: 0, yemin: { A: AYAR[bas].yemin, B: AYAR[bas].yemin }, soz: null, kazanan: null, uzat: 0 });
/** Yeni el: kim çekiyor, kaç kart */
export function elAc(s) { s.el++; s.cek = s.el % 2 ? digeri(s.ilk) : s.ilk; s.tut = digeri(s.cek); s.n = kartSay(s.bas, s.el); s.soz = null; return s; }
/** Karışık el: papazlar ve değişik resimler */
export function dagit(bas, n, r) { const l = Array(AYAR[bas].papaz).fill('papaz'), k = [...RESIM]; while (l.length < n) l.push(k.splice(Math.floor(r() * k.length), 1)[0]); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }
export const gecerli = (l, bas, n) => Array.isArray(l) && l.length === n && l.filter(x => x === 'papaz').length === AYAR[bas].papaz && l.every(x => x === 'papaz' || RESIM.includes(x));
/** Çekiş. d: dizilim, i: çekilen. Dönüş {papaz, yalan, kayip:{A,B}, son: ilk çekenin mumu bitti ama tur sürüyor} */
export function cekti(s, i, d) {
  const papaz = d[i] === 'papaz', q = s.soz, yalan = q ? (d[q.i] === 'papaz') !== (q.v === 'papaz') : null, k = { A: 0, B: 0 }; if (papaz) k[s.cek] = yalan ? 2 : 1; else if (yalan) k[s.tut] = 1;
  for (const r of 'AB') { k[r] = Math.min(k[r], s.mum[r]); s.mum[r] -= k[r]; } const c = s.cek, t = s.tut, a = s.mum; let son = false;
  if (s.el % 2 === 0) { if (a[t] <= 0) s.kazanan = c; else if (a[c] <= 0) { if (a[t] > (AYAR[s.bas].yemin ? 2 : 1)) s.kazanan = t; else son = true; } } // öbürünün de çekme hakkı var
  else if (a.A <= 0 && a.B <= 0) { a.A = a.B = 1; s.uzat++; } else if (a.A <= 0) s.kazanan = 'B'; else if (a.B <= 0) s.kazanan = 'A';
  return { papaz, yalan, kayip: k, son };
}
/* ---------- düşünen taraf: yalnız açılmış ellerden öğrenir ---------- */
export const hafiza = () => ({ kp: 0, kt: 0, ka: 0, kg: 0, sag: 0, sol: 0, bak: [] });
/** Açılan elden ders al. ben: hangi rol; kalk: tutanın kaldırdığı kart (-1 yok) */
export function ogren(m, s, ben, { i, d, kalk, cek }) { if (cek === ben) { if (kalk >= 0) d[kalk] === 'papaz' ? m.kp++ : m.kt++; const p = d.indexOf('papaz') / (d.length - 1); p < .5 ? m.sol++ : p > .5 && m.sag++; } else if (kalk >= 0) i === kalk ? m.ka++ : m.kg++; }
/** Tutan: hangi kartı kaldırsın (-1 hiç) */
export function kaldir(d, zeka, m, r) { const P = d.map((x, i) => x === 'papaz' ? i : -1).filter(i => i >= 0), T = d.map((x, i) => x === 'papaz' ? -1 : i).filter(i => i >= 0), q = r(), sec = l => l[Math.floor(r() * l.length)]; if (zeka === 'kolay') return q < .55 ? sec(T) : q < .7 ? sec(P) : -1; const alan = (m.ka + 1) / (m.ka + m.kg + 2); if (zeka === 'orta') return q < .25 ? -1 : r() < .5 ? sec(P) : sec(T); return q < .15 ? -1 : r() < .15 + .7 * alan ? sec(P) : sec(T); }
/** Çeken: hangi kart. kalk: kalkık kart; soz: {i, v}|null */
export function cekSec(n, kalk, soz, zeka, m, r) { const w = Array(n).fill(1); if (kalk >= 0 && zeka !== 'kolay') { const p = (m.kp + 1) / (m.kp + m.kt + 3); w[kalk] = p > 1.2 / n ? .45 : 1.7; } if (zeka === 'zor') { const y = (m.sag - m.sol) / (m.sag + m.sol + 2); for (let i = 0; i < n; i++) w[i] *= 1 - y * ((i / (n - 1)) * 2 - 1) * .6; } if (soz) w[soz.i] *= soz.v === 'temiz' ? (zeka === 'kolay' ? 2 : 1.35) : (zeka === 'kolay' ? .4 : .7); if (zeka !== 'kolay' && n > 1) for (let i = 0; i < n; i++) w[i] **= zeka === 'zor' ? 2.2 : 1.4; let t = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < n; i++) if ((t -= w[i]) <= 0) return i; return n - 1; }
/** Yemin: papaz mı temiz mi desin */
export const yeminet = (papazMi, zeka, r) => { const yalan = r() < (zeka === 'kolay' ? .2 : zeka === 'orta' ? .38 : .45); return (papazMi !== yalan) ? 'papaz' : 'temiz'; };
