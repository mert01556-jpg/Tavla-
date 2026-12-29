// Bot ve otomatik oyuncu. Yalnız kendi rolünün görebildiği bilgiyle karar verir: eli, açık atılanlar, kendi topladıkları.
import { sayi, VALE, deger, alir, ust, eldeki, bilinen, karsi, kalan } from './motor.js';

const rnd = Math.random;
/** Seviyeye göre hafıza: zor hepsini, orta son dönemi ve çoğunu, kolay yalnız son birkaç kartı hatırlar */
export function yeniHafiza(zor) { return { zor, unuttu: new Set(), bak: new Set() }; }
function hatirla(h, s, r) {
  const g = bilinen(s, r), el = new Set(eldeki(s, r)); if (h.zor === 'zor') return g;
  for (const k of g) if (!h.bak.has(k)) { h.bak.add(k); if (rnd() < (h.zor === 'orta' ? .38 : .7)) h.unuttu.add(k); }
  const son = new Set(s.acik.slice(h.zor === 'orta' ? -8 : -4)); return new Set([...g].filter(k => el.has(k) || son.has(k) || s.yer.includes(k) && s.yer.indexOf(k) >= s.kapali || !h.unuttu.has(k)));
}
const degerler = y => y.reduce((a, k) => a + deger(k), 0);

/** Açgözlü yedek oyuncu: benzetimde iki taraf da bununla oynar */
function hizli(el, yer, say) { // el: kart dizisi; say: görülen sıra sayıları
  const u = yer.length ? yer[yer.length - 1] : null; let en = -1e9, x = 0;
  for (let i = 0; i < el.length; i++) { const k = el[i], v = sayi(k); let p = rnd() * .3;
    if (u != null && v === sayi(u)) p += yer.length === 1 ? (v === VALE ? 24 : 14) : 3 + yer.length * .35 + degerler(yer) * 1.5;
    else if (v === VALE) p += u == null ? -5 : yer.length < 3 ? -3 : 1 + yer.length * .35 + degerler(yer) * 1.5;
    else { const kal = 3 - Math.min(3, say[v]); p -= deger(k) * 1.3 + (u == null ? kal * 1.1 : kal * .25); }
    if (p > en) { en = p; x = i; } }
  return x;
}
/** Bir olası dünyayı elin kalanı boyunca oynat → (ben − o) puan farkı */
function oynat(ben, o, yer, dst, ilk, son0, fark, say) {
  const el = [ben.slice(), o.slice()], y = yer.slice(), kart = [0, 0], c = say.slice(); let sira = ilk, son = son0, di = 0, puan = fark;
  for (;;) {
    if (!el[0].length && !el[1].length) { if (di >= dst.length) break; for (let j = 0; j < 4; j++) { el[sira].push(dst[di++]); } for (let j = 0; j < 4; j++) el[1 - sira].push(dst[di++]); if (di > dst.length) break; }
    const e = el[sira]; if (!e.length) { sira ^= 1; continue; } const i = hizli(e, y, c), k = e.splice(i, 1)[0], u = y.length ? y[y.length - 1] : null, im = sira ? -1 : 1; c[sayi(k)]++;
    if (u != null && (sayi(k) === sayi(u) || sayi(k) === VALE)) { if (y.length === 1 && sayi(k) === sayi(u)) puan += im * (sayi(k) === VALE ? 20 : 10); puan += im * (degerler(y) + deger(k)); kart[sira] += y.length + 1; y.length = 0; son = sira; } else y.push(k); sira ^= 1;
  }
  if (y.length && son != null) { puan += (son ? -1 : 1) * degerler(y); kart[son] += y.length; } return [puan, kart[0] - kart[1]];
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
  const el = eldeki(s, r), g = hatirla(h, s, r), u = ust(s), y = s.yer;
  if (h.zor === 'kolay') { const al = el.filter(k => alir(k, u)), es = al.filter(k => sayi(k) !== VALE); let k; if (es.length && rnd() < .86) k = es[0]; else if (al.length && y.length > 2 && rnd() < .5) k = al[0]; else { const d = el.filter(k => sayi(k) !== VALE); k = (d.length ? d : el)[rnd() * (d.length || el.length) | 0]; } return karart(s, r, h, g, { k, f: 0 }); }
  const N = h.zor === 'zor' ? 240 : 12, c = sayac(g), top = el.map(() => 0), fk = s.top[r].length - s.top[karsi(r)].length;
  for (let t = 0; t < N; t++) { const w = dunya(s, r, g); el.forEach((k, i) => { const kalanEl = el.filter((_, j) => j !== i), yy = w.yer.slice(); let p = 0, ks = 0, son = s.son == null ? null : s.son === r ? 0 : 1; if (alir(k, u)) { if (yy.length === 1 && sayi(k) === sayi(u)) p += sayi(k) === VALE ? 20 : 10; p += degerler(yy) + deger(k); ks = yy.length + 1; yy.length = 0; son = 0; } else yy.push(k);
    const [q, kf] = oynat(kalanEl, w.el, yy, w.dst, 1, son, p, c), f = fk + ks + kf; top[i] += q + (f > 0 ? 3 : f < 0 ? -3 : 0); }); }
  let en = 0; const gur = h.zor === 'orta' ? 3.4 : 0; el.forEach((_, i) => { top[i] = top[i] / N + rnd() * gur; if (top[i] > top[en]) en = i; }); return karart(s, r, h, g, { k: el[en], f: 0 });
}
/** Hileli piştide kapalı atmaya karar ver */
function karart(s, r, h, g, m) {
  if (!s.blof || !s.hak[r] || !s.yer.length) return m; const u = ust(s), tek = s.yer.length === 1, deg = s.yer.length * .35 + degerler(s.yer) * 1.6 + (tek ? 9 : 0), es = eldeki(s, r).find(k => sayi(k) === sayi(u));
  if (es != null && sayi(es) !== VALE) return rnd() < (h.zor === 'kolay' ? .12 : .36) ? { k: es, f: 1 } : m; // doğruyu da kapalı at ki iddian ucuzlamasın
  if (alir(m.k, u)) return m; const el = eldeki(s, r).filter(k => sayi(k) !== VALE && !deger(k)); if (!el.length) return m;
  const inanir = esOlasi(g, sayi(u), eldeki(s, r).length), ist = h.zor === 'kolay' ? .08 : clamp01((deg - 2.2) * .07) * (inanir > .12 ? 1 : .15); return rnd() < ist ? { k: el[rnd() * el.length | 0], f: 1 } : m;
}
const clamp01 = v => Math.max(0, Math.min(.55, v));
/** Partner kapalı attı: 1 = “Yalan!”, 0 = inandım */
export function karar(s, r, h) {
  const g = hatirla(h, s, r), b = s.bek, n = eldeki(s, b.kim).length + 1, p = esOlasi(g, sayi(b.ust), n); if (h.zor === 'kolay') return rnd() < .4 ? 1 : 0;
  // Doğru olma ihtimali: eşi varsa çoğunlukla atar; yoksa ara sıra blöf yapar
  const d = p * .75 / (p * .75 + (1 - p) * .3 + 1e-6), kazan = (b.tek ? 20 : 8 + s.yer.length * .5), kayip = (b.tek ? 10 : 5), v = (1 - d) * kazan - d * kayip + (rnd() - .5) * (h.zor === 'orta' ? 8 : 3); return v > 0 ? 1 : 0;
}
/** Kararın zorluğuna göre insanca düşünme süresi (ms) */
export function sure(s, r, m, zor) { const u = ust(s), al = m.k != null && alir(m.k, u); let t = zor === 'kolay' ? 1500 : 1150; t += rnd() * 1100; if (al) t *= .72; if (sayi(m.k ?? 0) === VALE) t += 500; if (s.yer.length > 7) t += 500; if (rnd() < .1) t += 1400; return t; }
