// Bot ve otomatik oyuncu. Yalnız kendi rolünün görebildiği bilgiyle karar verir: eli, açık atılanlar, kendi topladıkları.
import { sayi, VALE, alir, ust, eldeki, bilinen, karsi, kalan } from './motor.js';

const rnd = Math.random;
/** Seviyeye göre hafıza: zor hepsini, orta son dönemi ve çoğunu, kolay yalnız son birkaç kartı hatırlar */
export function yeniHafiza(zor) { return { zor, unuttu: new Set(), bak: new Set() }; }
function hatirla(h, s, r) {
  const g = bilinen(s, r), el = new Set(eldeki(s, r)); if (h.zor === 'zor') return g;
  for (const k of g) if (!h.bak.has(k)) { h.bak.add(k); if (rnd() < (h.zor === 'orta' ? .3 : .75)) h.unuttu.add(k); }
  const son = new Set(s.acik.slice(h.zor === 'orta' ? -8 : -4)); return new Set([...g].filter(k => el.has(k) || son.has(k) || s.yer.includes(k) && s.yer.indexOf(k) >= s.kapali || !h.unuttu.has(k)));
}
const degerler = (y, R) => { let a = 0; for (const k of y) a += R.dg[k]; return a; }, pis = (v, R) => (v === VALE ? 20 : 10) * R.kat;

/** Açgözlü yedek oyuncu: benzetimde iki taraf da bununla oynar */
function hizli(el, yer, say, R) { // el: kart dizisi; say: görülen sıra sayıları
  const u = yer.length ? yer[yer.length - 1] : null; let en = -1e9, x = 0;
  for (let i = 0; i < el.length; i++) { const k = el[i], v = sayi(k); let p = rnd() * .3;
    if (u != null && v === sayi(u)) p += yer.length === 1 ? pis(v, R) + 4 : 3 + yer.length * .35 + degerler(yer, R) * 1.5;
    else if (R.alan.includes(v)) p += u == null ? -5 : yer.length < 3 ? -3 : 1 + yer.length * .35 + degerler(yer, R) * 1.5;
    else { const kal = 3 - Math.min(3, say[v]); p -= R.dg[k] * 1.3 + (u == null ? kal * 1.1 : kal * .25); }
    if (p > en) { en = p; x = i; } }
  return x;
}
/** Bir olası dünyayı elin kalanı boyunca oynat → (ben − o) puan farkı */
function oynat(ben, o, yer, dst, ilk, son0, fark, say, R, zin) {
  const el = [ben.slice(), o.slice()], y = yer.slice(), kart = [0, 0], c = say.slice(); let sira = ilk, son = son0, di = 0, puan = fark;
  for (;;) {
    if (!el[0].length && !el[1].length) { if (di >= dst.length) break; for (let j = 0; j < 4; j++) { el[sira].push(dst[di++]); } for (let j = 0; j < 4; j++) el[1 - sira].push(dst[di++]); if (di > dst.length) break; }
    const e = el[sira]; if (!e.length) { sira ^= 1; continue; } const i = hizli(e, y, c, R), k = e.splice(i, 1)[0], u = y.length ? y[y.length - 1] : null, im = sira ? -1 : 1; c[sayi(k)]++;
    if (u != null && (sayi(k) === sayi(u) || R.alan.includes(sayi(k)))) { if (y.length === 1 && sayi(k) === sayi(u)) puan += im * pis(sayi(k), R); puan += im * (degerler(y, R) + R.dg[k]); if (R.seri) { if (zin === sira) puan += im * R.seri; zin = sira; } kart[sira] += y.length + 1; y.length = 0; son = sira; } else y.push(k); sira ^= 1;
  }
  if (son != null) { puan += (son ? -1 : 1) * (degerler(y, R) + R.son); kart[son] += y.length; } return [puan, kart[0] - kart[1]];
}
function dunya(s, r, g) { // görülmeyen kartları rastgele yerleştir
  const o = karsi(r), gor = []; for (let k = 0; k < 52; k++) if (!g.has(k)) gor.push(k); for (let i = gor.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [gor[i], gor[j]] = [gor[j], gor[i]]; }
  const no = eldeki(s, o).length, kap = s.kapali && !g.has(s.yer[0]) ? s.kapali : 0; let i = 0; const el = gor.slice(i, i += no), alt = gor.slice(i, i += kap), dst = gor.slice(i, i + kalan(s)); return { el, yer: [...alt, ...s.yer.slice(kap)], dst };
}
const sayac = g => { const c = new Array(13).fill(0); for (const k of g) c[sayi(k)]++; return c; };
/** Üst kartın eşi partnerde olma olasılığı (n kartında en az bir tane) */
export function esOlasi(g, v, n) { const kal = 4 - sayac(g)[v], T = 52 - g.size; let p = 1; for (let i = 0; i < n; i++) p *= Math.max(0, T - kal - i) / Math.max(1, T - i); return 1 - p; }

/** Hamle seç → {k, f}. Benzetim sayısı zorluğa göre; ortalama telefonda < 25 ms */
export function dusun(s, r, h) {
  const el = eldeki(s, r), g = hatirla(h, s, r), u = ust(s), y = s.yer, R = s.R;
  if (h.zor === 'kolay') { const al = el.filter(k => alir(k, u, R)), es = al.filter(k => sayi(k) === sayi(u)); let k; if (es.length && rnd() < .8) k = es[0]; else if (al.length && y.length > 2 && rnd() < .5) k = al[0]; else { const d = el.filter(k => !R.alan.includes(sayi(k))); k = (d.length ? d : el)[rnd() * (d.length || el.length) | 0]; } return karart(s, r, h, g, { k, f: 0 }); }
  const N = h.zor === 'zor' ? 200 : 20, zin = s.zincir == null ? -1 : s.zincir === r ? 0 : 1, c = sayac(g), top = el.map(() => 0), fk = s.top[r].length - s.top[karsi(r)].length;
  for (let t = 0; t < N; t++) { const w = dunya(s, r, g); el.forEach((k, i) => { const kalanEl = el.filter((_, j) => j !== i), yy = w.yer.slice(); let p = 0, ks = 0, son = s.son == null ? null : s.son === r ? 0 : 1; let z = zin; if (alir(k, u, R)) { if (yy.length === 1 && sayi(k) === sayi(u)) p += pis(sayi(k), R); p += degerler(yy, R) + R.dg[k]; if (R.seri && zin === 0) p += R.seri; z = 0; ks = yy.length + 1; yy.length = 0; son = 0; } else yy.push(k);
    const [q, kf] = oynat(kalanEl, w.el, yy, w.dst, 1, son, p, c, R, z), f = fk + ks + kf; top[i] += q + (f > 0 ? R.kart : f < 0 ? -R.kart : 0); }); }
  let en = 0; const gur = h.zor === 'orta' ? 2.8 : 0; el.forEach((_, i) => { top[i] = top[i] / N + rnd() * gur; if (top[i] > top[en]) en = i; }); return karart(s, r, h, g, { k: el[en], f: 0 });
}
/** Hileli piştide kapalı atmaya karar ver. Partnerin alışkanlığını okur: çok şüpheleniyorsa doğruyu kapalı atar, çabuk inanıyorsa blöfe abanır */
function karart(s, r, h, g, m) {
  if (!s.blof || !s.hak[r] || !s.yer.length) return m; const u = ust(s), R = s.R, tek = s.yer.length === 1, y = h.huy?.[karsi(r)], q = y ? (y.suphe + 1.5) / (y.suphe + y.inan + 3) : .5, es = eldeki(s, r).find(k => sayi(k) === sayi(u));
  if (es != null) return rnd() < (h.zor === 'kolay' ? .15 : .3 + q * .55) ? { k: es, f: 1 } : m;
  if (alir(m.k, u, R)) return m; const el = eldeki(s, r).filter(k => !R.alan.includes(sayi(k)) && sayi(k) !== VALE && R.dg[k] <= 0); if (!el.length) return m;
  // partner kart sayıyorsa imkânsız iddiaya inanmaz: dört eşin üçü çıktıysa blöf yapma
  const inanir = esOlasi(g, sayi(u), eldeki(s, r).length), deg = s.yer.length * .35 + degerler(s.yer, R) * 1.6 + (tek ? 7 : 0), ist = h.zor === 'kolay' ? .1 : Math.max(0, Math.min(.6, (deg - 1.5) * .11 * (1.7 - q * 1.6))) * (inanir > .1 ? 1 : .1); return rnd() < ist ? { k: el[rnd() * el.length | 0], f: 1 } : m;
}
/** Partner kapalı attı: 1 = “Yalan!”, 0 = inandım. Yanlış şüphe 10 puan, yutulan yalan yığının iki katı kadar yazar */
export function karar(s, r, h) {
  const g = hatirla(h, s, r), b = s.bek, R = s.R, p = esOlasi(g, sayi(b.ust), eldeki(s, b.kim).length + 1); if (h.zor === 'kolay') return rnd() < .38 ? 1 : 0; if (p <= 0) return 1;
  // Doğru olma ihtimali: eşi olan çoğunlukla kapalı atar, olmayan ara sıra yalan söyler; açığa çıkan her iddia bu kanaati oynatır
  const y = h.huy?.[b.kim], o = p / (1 - p + 1e-6) * 3 * ((y?.dogru || 0) + 1.5) / ((y?.yalan || 0) + 1.5), d = o / (1 + o), V = degerler(s.yer, R) + s.yer.length * .3, ev = (1 - d) * (2 * V + (b.tek ? 5 + pis(sayi(b.ust), R) : 5)) - d * (b.tek ? pis(sayi(b.ust), R) : 10); return rnd() < 1 / (1 + Math.exp(-ev / (h.zor === 'orta' ? 5 : 2.6))) ? 1 : 0;
}
/** Kararın zorluğuna göre insanca düşünme süresi (ms) */
export function sure(s, r, m, zor) { const u = ust(s), al = m.k != null && alir(m.k, u, s.R); let t = zor === 'kolay' ? 1500 : 1150; t += rnd() * 1100; if (al) t *= .72; if (sayi(m.k ?? 0) === VALE) t += 500; if (s.yer.length > 7) t += 500; if (rnd() < .1) t += 1400; return t; }
