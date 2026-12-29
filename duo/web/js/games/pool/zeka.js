// Botun aklı: aday vuruşları geometriden çıkarır, aynı fizikle dener, hem sokma olasılığını hem beyazın kalacağı yeri tartar, sonra insan eli kadar titrer.
// Yalnız herkesin gördüğü masaya bakar. Uzun iş parçalara bölünür (ekran takılmaz).
import { W, L, R, CEPLER, BAS_Y } from './masa.js';
import { vurus, bosYer, enYakinBos, isin, q4, N } from './fizik.js';
import { hedefler, hakem, ozet, grupNe, sekizde, kalan, enDusuk } from './kural.js';
import { NUMARALAR } from './numara.js';
const S = Math.sqrt, hyp = (a, b) => S(a * a + b * b);
/** el titremesi (derece), güç hatası, konum düşünme payı, savunma eğilimi */
export const SEVIYE = { kolay: { el: 1.15, guc: .13, yer: 0, sav: 0, dene: 2, num: .42 }, orta: { el: .5, guc: .07, yer: .55, sav: .3, dene: 4, num: .72 }, zor: { el: .2, guc: .035, yer: 1, sav: .75, dene: 7, num: 1.15 } };
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += Math.random(); return (u - 3) / .7071; };
const erf = x => { const t = 1 / (1 + .3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x); return x < 0 ? -y : y; };
function acik(t, x1, y1, x2, y2, hric, bos = 2 * R * .985) { const dx = x2 - x1, dy = y2 - y1, d = hyp(dx, dy) || 1e-6, c = dx / d, s = dy / d; for (let n = 0; n < N; n++) { const p = t[n]; if (!p || hric.includes(n)) continue; const rx = p.x - x1, ry = p.y - y1, b = rx * c + ry * s; if (b < 0 || b > d) continue; const k = rx * -s + ry * c; if (k < bos && k > -bos) return false; } return true; }
const cepAgzi = c => c.sy ? [c.ax * .35 + c.x * .65, c.ay * .35 + c.y * .65] : [c.x * .75 + c.ax * .25, 0];
/** Beyaz (x,y)'deyken n topunu c cebine sokma adayı → {n,c,dx,dy,p (el hatasına göre olasılık), d1, kes} | null */
function aday(t, x, y, n, c, el, haric = [0, n]) {
  const b = t[n], [px, py] = cepAgzi(c); let ux = px - b.x, uy = py - b.y; const d2 = hyp(ux, uy); if (d2 < 1e-4) return null; ux /= d2; uy /= d2;
  const yak = c.sy ? Math.abs(ux * c.sx + uy * c.sy) * .7071 + .0 : Math.abs(ux); if (c.sy ? (ux * c.sx + uy * c.sy) * .70711 < .72 && d2 > .12 : ux * c.sx < .56) return null; // cebe çok yatık giriş
  const gx = b.x - ux * 2 * R, gy = b.y - uy * 2 * R; let vx = gx - x, vy = gy - y; const d1 = hyp(vx, vy); if (d1 < .004) return null; vx /= d1; vy /= d1; const kes = vx * ux + vy * uy; if (kes < .16) return null;
  if (gx < -W + R * .9 || gx > W - R * .9 || gy < -L + R * .9 || gy > L - R * .9) return null; if (!acik(t, x, y, gx, gy, haric) || !acik(t, b.x, b.y, px, py, haric)) return null;
  const agiz = (c.sy ? .036 * (.55 + .45 * yak / .7071) : .040 * Math.max(.35, (ux * c.sx - .5) * 2)), izin = Math.min(.5, agiz / Math.max(.06, d2)) * 2 * R * kes / d1 * 57.3; return { n, c: c.n, dx: vx, dy: vy, p: erf(izin / (el * 1.414 + .02)), d1, d2, kes, izin };
}
export function adaylar(D, t, x, y, el, p = D.sira) {
  const o = [], h = hedefler({ ...D, toplar: t }, p); for (const n of h) for (const c of CEPLER) { const a = aday(t, x, y, n, c, el); if (a) o.push(a); }
  // kombo: hedef topla başka bir (kendi) topu sok
  const ik = D.tip === '9' ? [9] : D.tip === '8' && D.grup[p] ? h.filter(n => n !== 8) : [];
  for (const m of ik) for (const c of CEPLER) for (const n of h) { if (n === m) continue; const b = t[m]; if (!b) continue; const [px, py] = cepAgzi(c); let ux = px - b.x, uy = py - b.y; const d2 = hyp(ux, uy); ux /= d2; uy /= d2; if (c.sy ? (ux * c.sx + uy * c.sy) * .707 < .74 : ux * c.sx < .6) continue; const gx = b.x - ux * 2 * R, gy = b.y - uy * 2 * R; if (!acik(t, b.x, b.y, px, py, [0, n, m])) continue;
    const q = t[n]; let vx = gx - q.x, vy = gy - q.y; const d3 = hyp(vx, vy); if (d3 > .45 || d3 < .001) continue; vx /= d3; vy /= d3; if (vx * ux + vy * uy < .6 || !acik(t, q.x, q.y, gx, gy, [0, n, m])) continue; const hx = q.x - vx * 2 * R, hy = q.y - vy * 2 * R; let wx = hx - x, wy = hy - y; const d1 = hyp(wx, wy); if (d1 < .01) continue; wx /= d1; wy /= d1; const k1 = wx * vx + wy * vy; if (k1 < .5 || !acik(t, x, y, hx, hy, [0, n, m])) continue;
    const izin = Math.min(.5, .034 / Math.max(.06, d2)) * 2 * R / Math.max(.03, d3) * .8 * 2 * R * k1 / d1 * 57.3; o.push({ n: m, c: c.n, dx: wx, dy: wy, p: erf(izin / (el * 1.414 + .02)) * .9, d1, d2: d2 + d3, kes: k1, kombo: n, izin }); }
  return o.sort((a, b) => b.p - a.p);
}
/** Sıradaki kişinin bu konumdaki şansı 0..1 */
export function konumDegeri(D, t, x, y, el, p) { if (D.eld) return .92; const a = adaylar(D, t, x, y, el, p); if (!a.length) return .04; let k = a[0].p; if (a[1]) k += (1 - k) * a[1].p * .12; return Math.min(1, k); }
const nefes = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });

/** Karar ver → {x,y,c,s,g,a,b,cep,n, tur:'kiris'|'sok'|'savunma'|'kurtul'|'numara'} (titremesiz) ; iptal() true dönerse null */
export async function karar(D, zor = 'orta', iptal = () => false) {
  const Z = SEVIYE[zor] || SEVIYE.orta, p = D.sira, t0 = D.toplar; let son = performance.now(); const ara = async () => { if (performance.now() - son > 7) { await nefes(); son = performance.now(); } return iptal(); };
  if (D.tip === 'h') { const [an, g, a, b, tol] = NUMARALAR[D.num].c; return { x: t0[0].x, y: t0[0].y, c: Math.cos(an), s: Math.sin(an), g, a, b, cep: null, tur: 'numara', el: tol / 2 / (Z.num * 1.2) }; }
  if (D.kir) { const x = q4((Math.random() < .5 ? -1 : 1) * (.08 + Math.random() * .16)), y = q4(BAS_Y - .01), h = t0[1] && D.tip === '9' ? t0[1] : t0.reduce((m, q, i) => i && q && (!m || q.y < m.y) ? q : m, null), dx = h.x - x, dy = h.y - y, d = hyp(dx, dy); return { x, y, c: dx / d, s: dy / d, g: zor === 'kolay' ? .8 : .93 + Math.random() * .07, a: 0, b: zor === 'zor' ? -.08 : 0, cep: null, tur: 'kiris', el: Z.el * .5 }; }
  // beyazın durabileceği yerler
  const yerler = [], bas = t0[0]; if (!D.eld) yerler.push(bas); else {
    const say = zor === 'kolay' ? 5 : zor === 'orta' ? 14 : 30; for (const n of hedefler(D)) for (const c of CEPLER) { const b = t0[n], [px, py] = cepAgzi(c); let ux = px - b.x, uy = py - b.y; const d = hyp(ux, uy); ux /= d; uy /= d; if (c.sy ? (ux * c.sx + uy * c.sy) * .707 < .75 : ux * c.sx < .6) continue; for (const [m, e] of zor === 'kolay' ? [[.3, .2]] : [[.22, .12], [.22, -.12], [.32, .35], [.32, -.35], [.42, 0]]) { const co = 1 - e * e / 2, x = b.x - (ux * co - uy * e) * (m + 2 * R), y = b.y - (uy * co + ux * e) * (m + 2 * R); if (bosYer(t0, x, y)) yerler.push({ x: q4(x), y: q4(y), on: d }); } }
    yerler.sort((a, b) => a.on - b.on); yerler.length = Math.min(yerler.length, say); if (!yerler.length) yerler.push(enYakinBos(t0, 0, BAS_Y));
  }
  let en = null; const bak = (v, h, tur) => { const t = t0.slice(); t[0] = { x: v.x, y: v.y }; return vurus(t, v, { enCok: 14 }); };
  // ---- sokma adayları ----
  const l = []; for (const y of yerler) { const t = t0.slice(); t[0] = { x: y.x, y: y.y }; for (const a of adaylar(D, t, y.x, y.y, Z.el).slice(0, D.eld ? 2 : 9)) l.push({ ...a, x: y.x, y: y.y }); if (await ara()) return null; }
  l.sort((a, b) => b.p - a.p); const cok = zor === 'kolay' ? 3 : zor === 'orta' ? 6 : 10;
  for (const a of l.slice(0, cok)) {
    const temel = Math.min(.85, .20 + .13 * a.d1 + (.20 * a.d2) / a.kes), G = [temel, temel + .14, temel + .3, temel + .06, temel + .22, temel + .42, temel + .1], F = [[0, .12], [0, -.3], [0, .3], [.28, 0], [-.28, 0], [0, -.42], [0, .4]]; const mumkun = Z.dene;
    for (let i = 0; i < mumkun; i++) {
      const v = { x: a.x, y: a.y, c: a.dx, s: a.dy, g: Math.min(1, G[i]), a: F[i][0], b: F[i][1] }, r = bak(v), o = ozet(r), hk = hakem(D, o, D.tip === '8' && sekizde(D) ? a.c : null); if (await ara()) return null;
      const girdi = o.pot.some(q => q[0] === a.n); let puan;
      if (hk.bit === 'kazandi') puan = a.p * 2.2; else if (hk.bit === 'kaybetti') puan = -1.5; else if (hk.faul) puan = -.6 * Z.yer - .2; else if (!girdi) puan = a.p * .25;
      else { const d2 = { ...D, toplar: r.son, kir: false, eld: null, grup: hk.grup ? (p ? [hk.grup === 'd' ? 'c' : 'd', hk.grup] : [hk.grup, hk.grup === 'd' ? 'c' : 'd']) : D.grup }; puan = a.p * (1 + (Z.yer ? Z.yer * .9 * konumDegeri(d2, r.son, r.son[0].x, r.son[0].y, Z.el, p) : .3)) - (o.pot.some(q => q[0] && D.tip === '8' && d2.grup[p] && grupNe(q[0]) !== d2.grup[p]) ? .25 : 0); }
      if (!en || puan > en.puan) en = { ...v, puan, p: a.p, n: a.n, cep: a.c, tur: 'sok', kombo: a.kombo };
    }
  }
  // ---- şans düşükse savunma ya da kurtulma ----
  const savun = !en || en.puan < .12 || (en.p < .38 && Math.random() < Z.sav);
  if (savun) {
    const y0 = yerler[0], t = t0.slice(); t[0] = { x: y0.x, y: y0.y }; const hed = hedefler(D); let enS = null, say = zor === 'kolay' ? 26 : zor === 'orta' ? 50 : 90;
    for (let i = 0; i < say * 2.2; i++) {
      let c, s; const dogru = i < say; if (dogru && hed.length) { const b = t0[hed[i % hed.length]], a0 = Math.atan2(b.y - y0.y, b.x - y0.x), d = hyp(b.x - y0.x, b.y - y0.y), a = a0 + (Math.random() - .5) * 2 * Math.asin(Math.min(.95, 2 * R / d)); c = Math.cos(a); s = Math.sin(a); if (!hed.includes(isin(t, y0.x, y0.y, c, s).n)) continue; } else { if (enS && enS.ok) break; const a = Math.random() * Math.PI * 2; c = Math.cos(a); s = Math.sin(a); const k = isin(t, y0.x, y0.y, c, s); if (k.n != null && !hed.includes(k.n)) continue; }
      const v = { x: y0.x, y: y0.y, c, s, g: dogru ? .16 + Math.random() * .4 : .35 + Math.random() * .35, a: 0, b: (Math.random() - .5) * .5 }, r = bak(v), o = ozet(r), hk = hakem(D, o, null); if (await ara()) return null; if (hk.bit === 'kaybetti') continue;
      let puan; if (hk.faul) puan = -1 - (o.ilk == null ? .3 : 0); else if (hk.bit) puan = 2; else if (hk.devam) puan = .9; else { const d2 = { ...D, toplar: r.son, kir: false, eld: null }; puan = .55 - konumDegeri(d2, r.son, r.son[0].x, r.son[0].y, .4, 1 - p); }
      if (!enS || puan > enS.puan) enS = { ...v, puan, ok: puan > -1, tur: dogru ? 'savunma' : 'kurtul', cep: null, n: o.ilk };
    }
    if (enS && (!en || en.puan < .12 || enS.puan > en.puan - .35)) en = enS;
  }
  if (!en) { const b = t0[hedefler(D)[0]] || { x: 0, y: 0 }, y0 = yerler[0], d = hyp(b.x - y0.x, b.y - y0.y) || 1; en = { x: y0.x, y: y0.y, c: (b.x - y0.x) / d, s: (b.y - y0.y) / d, g: .4, a: 0, b: 0, cep: null, tur: 'kurtul' }; }
  en.el = Z.el * (en.tur === 'sok' ? 1 : .8); return en;
}
/** İnsan eli: yön, güç ve falsoya hata ekle */
export function titre(v, zor = 'orta') { const Z = SEVIYE[zor] || SEVIYE.orta, e = gauss() * (v.el ?? Z.el) / 57.3 * (1 + v.g * .25), c = Math.cos(e), s = Math.sin(e); return { ...v, c: v.c * c - v.s * s, s: v.s * c + v.c * s, g: Math.max(.04, Math.min(1, v.g * (1 + gauss() * Z.guc))), a: Math.max(-.5, Math.min(.5, v.a + gauss() * .03)), b: Math.max(-.5, Math.min(.5, v.b + gauss() * .03)) }; }
