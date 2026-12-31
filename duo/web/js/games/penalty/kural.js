// Penaltı kuralları ve fiziği: DOM'suz, belirlenimci saf modül. İki telefon aynı şut + uçuş kaydından aynı sonucu, aynı tekrar görüntüsünü üretir.
// Eksenler: kale çizgisi z=0, saha +z, ağ −z. Şutör −z'ye bakar (onun sağı +x); kaleci +z'ye bakar (onun sağı −x).
import { clamp, lerp, rng, invLerp, smooth } from '../../core/util.js';

export const W2 = 2.35, H = 2.02, BR = .13, PR = .06, D = 7.6, DERIN = 1.35, UST = .62; // yarı kale eni, yükseklik, top, direk, penaltı noktası, ağ derinliği (alt/üst)
export const KOSU = 1, KILIT = .27, CALIM = .46; // koşu süresi, son kararın kilitlendiği an, duraklama
export const SURE = 10; // şutörün düşünme süresi (sn)
export const YURU = 1.0; // kalecinin çizgide açılabildiği en uzak yer
const hyp = Math.hypot, { sqrt, abs, min, max, sign, PI, exp } = Math;

export const SUTLER = {
  pan: { ad: 'Panenka', ic: 'panenka', d: 'Ortaya süzülür. Kaleci uçtuysa seyreder.' },
  fuze: { ad: 'Füze', ic: 'fuze', d: 'Şaşmaz ve çok hızlı, eldivenden kaçar.' },
  muz: { ad: 'Muz', ic: 'muz', d: 'Bir köşeye gider gibi yapar, ötekine kıvrılır.' },
};
export const KALELER = {
  dev: { ad: 'Dev eldiven', ic: 'eldiven', d: 'Eldivenler iki kat büyür.' },
  his: { ad: 'Altıncı his', ic: 'his', d: 'Vuruştan hemen önce topun yönü parlar.' },
  islik: { ad: 'Islık', ic: 'islik', d: 'Tribün ıslıklar, şutörün ayağı titrer.' },
};
export const BEDEL = 2, KASA = 3; // özel hareketin coşku bedeli, en çok birikecek coşku

// ───────── atış düzeni ─────────
const bellek = new Map(); // atış düzeni değişmez; her karede sorulabilsin diye saklanır
/** n. atış (0'dan): kimin, top nerede, baraj/hedefler. Dönen nesneyi değiştirme. */
export function atis(seed, P, n) { const a = `${seed}|${P.mod}|${P.atis}|${n}`; let o = bellek.get(a); if (!o) { if (bellek.size > 90) bellek.clear(); bellek.set(a, o = duzen(seed, P, n)); } return o; }
/** Karma: klasik → öbür ikisi → klasik …; son tur hep çift puanlı köşe avı ki geriden gelen umudunu kesmesin; altın gol klasik */
export function turu(seed, P, cift) { if (P.mod !== 'karma') return P.mod; if (cift >= P.atis) return 'klasik'; if (cift === P.atis - 1) return 'kose'; const d = P.atis === 5 ? rng(seed + ':karma')() < .5 : P.atis > 5; return ['klasik', d ? 'kose' : 'frikik', d ? 'frikik' : 'kose'][cift % 3]; }
function duzen(seed, P, n) {
  const ilk = rng(seed + ':yazi')() < .5 ? 'A' : 'B', sut = n % 2 ? (ilk === 'A' ? 'B' : 'A') : ilk, cift = n >> 1, altin = cift >= P.atis, o = { n, sut, kale: sut === 'A' ? 'B' : 'A', cift, altin, bx: 0, bz: D, baraj: null, hedef: null, puan: 1, kat: 1, mod: turu(seed, P, cift) }; // çift içindeki iki atış aynı koşullarda
  const r = rng(`${seed}:cift:${cift}`); if (P.mod === 'karma' && cift === P.atis - 1) o.kat = 2; // son tur çift puan
  if (o.mod === 'frikik') {
    const uz = [10.2, 12.2, 14.2][(cift + r.int(0, 1)) % 3] + r.range(-.4, .4), yan = r.range(.8, 3.4) * (r() < .5 ? -1 : 1); o.bx = yan; o.bz = sqrt(uz * uz - yan * yan); o.uzak = uz; if (uz > 13) o.puan = 2;
    const kisi = uz > 11 && uz < 13 ? 4 : 3, s = sign(yan), hx = s * W2 * .42, k = 3.7 / uz, cx = lerp(o.bx, hx, k), cz = lerp(o.bz, 0, k), dx = (hx - o.bx) / uz, dz = -o.bz / uz; o.baraj = { x: cx, z: cz, nx: -dz, nz: dx, en: kisi * .26, kisi, boy: 1.5, zip: .26 }; // yakın direği kapatır
  } else if (o.mod === 'kose') {
    const alt = r() < .5, s = r() < .5 ? -1 : 1, L = [{ x: s * r.range(1.82, 1.94), y: r.range(1.5, 1.6), r: .30, p: 5 }, { x: -s * r.range(1.6, 1.85), y: alt ? r.range(.42, .55) : r.range(1.38, 1.5), r: .38, p: 3 }, { x: s * r.range(.75, 1.2), y: r.range(.42, .6), r: .44, p: 2 }]; o.hedef = L; L.forEach((q, i) => { q.k = q.p; if (P.mod === 'karma') q.p = [3, 2, 2][i]; }); // k: renk; karma gecede halkalar daha ılımlı, tek şut bütün geceyi silmesin
  }
  o.puan *= o.kat; o.enCok = o.hedef ? o.hedef[0].p * o.kat : o.puan; o.kPuan = o.hedef ? o.kat : 0; return o; // enCok: bu atışın getirebileceği en çok puan, kPuan: kurtarışın kaleciye puanı
}

// ───────── şut ─────────
const gauss = r => { let s = 0; for (let i = 0; i < 6; i++) s += r(); return (s - 3) / .7071; };
/** Şaşma payı (m): güç arttıkça, son anda yön değişince ve ıslıkta büyür. Nişan halkasının boyu da budur */
export function sacilma(p, sp, st = {}) { if (sp) return SAP[sp]; let sg = .055 + .10 * p + 1.3 * max(0, p - .7); if (st.yon) sg = sg * 1.35 + .06; if (st.islik) sg = sg * 1.4 + .13; return sg; }
const SAP = { pan: .05, fuze: .03, muz: .06 };
/** Parmağın istediği → gerçek şut. aim {x,y,p 0..1,c −1..1}, sp özel vuruş, st {yon: son anda çevrildi, islik}; R: rastgele kaynağı */
export function sutYap(A, aim, sp, st = {}, R = Math.random) {
  let { x, y, p, c } = aim; const uz = hyp(A.bx - x, A.bz), k = sqrt(uz / D), fr = !!A.baraj; p = clamp(p); c = clamp(c, -1, 1); let T, h, C = c * (fr ? 1.5 : .72); const sg = sacilma(p, sp, st); if (st.yon) p = min(p, .86);
  if (sp === 'pan') { T = 1.18 * k; h = fr ? 2.3 : 1.65; x = clamp(x * .4, -.8, .8); y = clamp(y, .75, 1.25); C = 0; }
  else if (sp === 'fuze') { T = (fr ? .5 : .43) * k; h = fr ? 1.62 : .06; C *= .35; p = 1; }
  else if (sp === 'muz') { T = lerp(.95, .72, p) * k * (fr ? .85 : 1); h = lerp(fr ? 1.5 : .5, fr ? .9 : .25, p); C = (abs(c) > .05 ? sign(c) : -sign(x || 1)) * (fr ? 2.1 : 1.7); }
  else { T = lerp(1.0, .5, p ** .85) * k * (fr ? .8 : 1); h = fr ? lerp(2.2, 1, p) : lerp(.62, .1, p); y += max(0, p - .84) * 2.4 * (.25 + .75 * clamp(y / H)); }
  x += gauss(R) * sg; y += gauss(R) * sg * .72; const f = v => Math.round(v * 1000) / 1000; return { x: f(x), y: f(max(BR, y)), T: f(T), h: f(h), c: f(C), p: f(p), sp: sp || '' };
}
/** Topun u=0..1 (vuruş→kale çizgisi) andaki yeri */
export function ucus(A, s, u, o = {}) { const w = u + .16 * u * (1 - u), q = 4 * u * (1 - u); o.x = lerp(A.bx, s.x, w) + s.c * q; o.y = BR + (s.y - BR) * w + s.h * q; o.z = A.bz * (1 - w); return o; } // w: başta hızlı, sonra hava direnci
/** Kalecinin o anda gördüğü gidiş: yatayda teğet (falso saklı kalır), dikeyde yerçekimi hesaba katılmış */
export function gorunen(A, s, u) { const e = .02, a = ucus(A, s, u), b = ucus(A, s, u + e), k = a.z / max(1e-4, a.z - b.z); return { x: a.x + (b.x - a.x) * k, y: s.y }; }

// ───────── kaleci ─────────
const UZAN = 2.32, GOVDE = 1.02; export const SUR0 = .17, SUR1 = .18;
/** Kaydırma → dalış hedefi. dx,dy: kalecinin ekranındaki yön (sağ +, yukarı +). tau: vuruştan beri (eksi = erken). Dünya x'i ters döner. */
export function dalisYap(A, x0, dx, dy, tau, s, pw) {
  const L = hyp(dx, dy) || 1, sx = -dx / L, sy = dy / L, a = Math.atan2(sy, abs(sx)) * 180 / PI, yan = abs(a) < 66; let tx, ty;
  if (yan) { const g = sign(sx); tx = clamp(x0 + g * UZAN, -(W2 - .1), W2 - .1); ty = a > 0 ? lerp(.8, 1.82, smooth(clamp(a / 46))) : lerp(.8, .2, smooth(clamp(-a / 34))); }
  else { tx = x0 + sx * .6; ty = sy > 0 ? 1.8 : .32; }
  if (s && tau > .05) { // top yoldayken el, görünen gidişe yönelir (parmağın yönüyle uyuştuğu kadar)
    const g = gorunen(A, s, min(.98, tau / s.T)), gx = g.x - x0, gy = g.y - .85, uy = max(0, (gx * sx + gy * sy) / (hyp(gx, gy) || 1)), ayni = abs(gx) < .55 || sign(gx) === sign(sx) || !yan, w = ayni ? .84 * smooth(invLerp(.05, .2, tau)) * clamp((uy - .35) / .4) : 0;
    tx = lerp(tx, clamp(g.x, x0 - UZAN, x0 + UZAN), w); ty = lerp(ty, clamp(g.y, .16, 1.9), w); }
  const f = v => Math.round(v * 1000) / 1000; return { t: f(tau), x: f(clamp(tx, -W2 + .05, W2 - .05)), y: f(ty), x0: f(x0), pw: pw || '' };
}
export const bekle = (x0, pw) => ({ t: null, x0: Math.round(x0 * 1000) / 1000, pw: pw || '' });
/** Dalıştaki eldiven (g) ve kalça (b) konumu. faz: 'dur'|'uc'|'asili'|'dus'|'yer' */
export function dalis(d, tau, o = {}) {
  const x0 = d.x0; if (d.t == null || tau <= d.t) { o.gx = x0; o.gy = .95; o.bx = x0; o.by = .52; o.k = 0; o.faz = 'dur'; o.rot = 0; return o; }
  const dx = d.x - x0, dy = d.y - .72, L = hyp(dx, dy), sure = SUR0 + SUR1 * hyp(dx, d.y - .95), t = tau - d.t, q = clamp(t / sure), k = 1 - (1 - q) ** 2.1, g = abs(dx) < .35 ? 0 : sign(dx);
  const ux = dx / (L || 1), uy = dy / (L || 1), ex = d.x - ux * GOVDE, ey = clamp(d.y - uy * GOVDE, .2, 1.05); // tam uzanışta kalça
  let gx = lerp(x0 + g * .3, d.x, k), gy = lerp(.95, d.y, k), bx = lerp(x0, g ? ex : x0, k), by = lerp(.52, g ? ey : d.y > 1 ? .52 + (d.y - 1.25) : .36, k), rot = g ? -Math.atan2(gx - bx, max(.02, gy - by)) * k : 0, faz = q < 1 ? 'uc' : 'asili';
  const dus = t - sure - .12; if (dus > 0) { const f = clamp(dus / .3), F = f * f; gx += g * .16 * f; bx += g * .16 * f; gy = lerp(gy, g ? .2 : gy > 1 ? 1.0 : gy, F); by = lerp(by, g ? .19 : .52, F); if (g) rot = lerp(rot, -g * PI / 2, F); faz = f < 1 ? 'dus' : 'yer'; }
  o.gx = gx; o.gy = gy; o.bx = bx; o.by = by; o.k = k; o.faz = faz; o.rot = rot; o.g = g; return o;
}
const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)); return hyp(px - ax - dx * t, py - ay - dy * t); };

// ───────── sonuç ─────────
/** → {r:'gol'|'kurtar'|'direk'|'disari'|'baraj', ...ayrıntı, puan, kpuan} */
export function sonuc(A, s, d) {
  const X = s.x, Y = s.y, ax = abs(X), o = { r: 'gol', puan: 0, kpuan: 0, x: X, y: Y, sp: s.sp, pw: d.pw };
  if (A.baraj) { const B = A.baraj, p = {}; for (let u = .1; u < .75; u += .01) { ucus(A, s, u, p); const rx = p.x - B.x, rz = p.z - B.z, on = rx * B.nz - rz * B.nx, yan = rx * B.nx + rz * B.nz; if (abs(on) < .16 && abs(yan) < B.en + BR * .8 && p.y < B.boy + ziplama(B, u * s.T) + BR * .5) { o.r = 'baraj'; o.u = u; o.x = p.x; o.y = p.y; return o; } } }
  // direk ve üst direk
  const px = W2 + PR, py = H + PR, R = PR + BR; let direk = null; if (Y < py && abs(ax - px) < R) direk = { t: 'yan', ic: (px - ax) / R }; else if (ax < px && abs(Y - py) < R) direk = { t: 'ust', ic: (py - Y) / R };
  const ic = ax < px && Y < py, dl = dalis(d, s.T); // kaleci: eldiven ucu + gövde
  const dev = d.pw === 'dev', rg = (dev ? .60 : .345) * (s.sp === 'fuze' ? .62 : 1), rb = .31; let dg, db;
  if (dl.faz === 'dur') { dg = hyp(X - dl.gx, (Y - 1.0) * .8); db = segD(X, Y, d.x0, .15, d.x0, 1.42); if (dev) db -= .12; } else { dg = hyp(X - dl.gx, Y - dl.gy); db = min(segD(X, Y, dl.bx, dl.by, dl.gx, dl.gy), dl.g ? 9 : segD(X, Y, d.x0, .15, d.x0, 1.35)); }
  const sG = dg < rg, sB = db < rb; o.fark = max(0, min(dg - rg, db - rb));
  if ((ic || direk) && (sG || sB)) { o.r = 'kurtar'; o.nasil = sG && dg < rg * .5 && s.p < .66 && s.sp !== 'fuze' && abs(X - d.x0) < 1.55 ? 'yakala' : sG ? 'cel' : 'govde'; o.uc = sG && !sB && dg > rg * .62; o.kpuan = A.kPuan; o.gec = d.t; return o; }
  if (direk && direk.ic < .3) { o.r = 'direk'; o.d = direk.t; return o; }
  if (!ic) { o.r = 'disari'; o.ust = Y > H; o.cok = Y > H + 1 || ax > W2 + 1; return o; }
  o.puan = A.puan; o.direkten = !!direk; o.doksan = ax > W2 - .62 && Y > H - .62; o.kose = ax > W2 - .62; o.ucunda = o.fark < .16 && d.t != null; o.ters = d.t != null && abs(d.x - d.x0) > .5 && sign(d.x - d.x0) !== sign(X - d.x0) && abs(X - d.x0) > .3; o.erken = d.t != null && d.t < -.12; o.dondu = d.t == null;
  if (A.hedef) { const hd = A.hedef.map((h, i) => [i, hyp(X - h.x, Y - h.y) - h.r]).sort((a, b) => a[1] - b[1])[0]; if (hd[1] < BR * .5) { o.hedef = hd[0]; o.puan = A.hedef[hd[0]].p * A.kat; } }
  return o;
}
export const ziplama = (B, tau) => { const t = tau - .02; return t < 0 || t > .62 ? 0 : B.zip * 4 * (t / .62) * (1 - t / .62); };

// ───────── çizgiden sonrası: tekrar görüntüsüyle birebir aynı yol ─────────
export const ADIM = 1 / 60;
/** Topun kale çizgisinden (baraj/direk/eldiven temasından) sonraki yolu: [x,y,z]… 60 Hz. olay: {ag: ağa değdiği an, …} */
export function sonrasi(A, s, d, r, sn = 2.4) {
  const u1 = r.r === 'baraj' ? r.u : 1, a = ucus(A, s, u1 - .02), b = ucus(A, s, u1), dt = .02 * s.T, p = { ...b }, v = { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt, z: (b.z - a.z) / dt }, L = new Float32Array(Math.ceil(sn / ADIM + 2) * 3), ol = { ag: null }, sp = hyp(v.x, v.y, v.z), sx = sign(p.x) || 1; let i = 0, tut = false, ilk = true;
  v.x = clamp(v.x, -7, 7); v.y = clamp(v.y, -6, 6);
  if (r.r === 'kurtar') { if (r.nasil === 'yakala') tut = true; else { const uc = r.uc, y = p.y > 1.45 && uc; if (y) { v.x *= .3; v.y = 3.4; v.z = -3.2; } else { const g = abs(p.x) > .5 ? sx : (p.x >= d.x0 ? 1 : -1); v.x = g * (uc ? 3.6 : 2.2); v.y = 1.9 + p.y * .7; v.z = uc && abs(p.x) > 1.75 ? -2.4 : min(5.2, sp * .3); if (v.z < 0) v.x = g * 6.2; } } }
  else if (r.r === 'direk') { if (r.d === 'ust') { v.y = 2.6; v.z = -v.z * .34; } else { v.x = -sx * 1.4; v.z = -v.z * .4; v.y = .8; } } else if (r.r === 'baraj') { v.x *= -.18; v.y = 1.8; v.z = -v.z * .28; } else if (r.direkten) { if (abs(p.x) > W2 - .1) v.x = -sx * 3.2; else v.y = -3; v.z *= .7; }
  const dg = {};
  for (let t = 0; t <= sn + ADIM; t += ADIM) {
    if (tut) { dalis(d, s.T + t, dg); const y = dg.faz === 'dur' ? .72 : dg.gy, k = smooth(clamp(t / .12)); L[i++] = lerp(b.x, dg.gx, k); L[i++] = lerp(b.y, max(BR + .04, y), k); L[i++] = lerp(b.z, dg.faz === 'dur' ? .3 : .16, k); continue; }
    L[i++] = p.x; L[i++] = p.y; L[i++] = p.z; v.y -= 9.8 * ADIM; p.x += v.x * ADIM; p.y += v.y * ADIM; p.z += v.z * ADIM;
    if (p.y < BR) { p.y = BR; v.y = abs(v.y) > .7 ? abs(v.y) * .5 : 0; v.x *= .82; v.z *= .82; ol.yer ??= t; } if (p.y <= BR + .001) { v.x *= .985; v.z *= .985; }
    if (r.r === 'gol') { // ağ: yumuşak yakalar, esner, bırakır
      const der = -(lerp(DERIN, UST, clamp(p.y / H)) + .42) + BR; if (p.z < der) { ol.ag ??= t; v.z += (der - p.z) * 420 * ADIM; v.z *= .82; v.x *= .86; v.y *= .90; if (ilk) { ilk = false; v.y *= .35; } }
      const kx = W2 + .1 - BR; if (abs(p.x) > kx) { p.x = sign(p.x) * kx; v.x *= -.15; ol.ag ??= t; } if (p.y > H - BR && p.z < -.1) { p.y = H - BR; v.y = -abs(v.y) * .1; ol.ag ??= t; }
    } else if (p.z < 0 && r.r !== 'kurtar') { if (p.z < -5.6) { p.z = -5.6; if (p.y < 1.1) { v.z = abs(v.z) * .3; ol.pano ??= t; } else { v.z = 0; v.x *= .9; if (p.y < 2) v.y = max(v.y, 0) + .4; ol.tribun ??= t; } } }
    else if (p.z < -5.6) { p.z = -5.6; v.z *= -.3; }
  }
  return { yol: L, n: i / 3, olay: ol, v: sp };
}

// ───────── maç durumu ─────────
/** Kayıtlardan (s/n, k/n) bütün maçı kurar */
export function mac(seed, P, al) {
  const S = { n: 0, A: 0, B: 0, L: [], enerji: { A: 1, B: 1 }, bitti: false, kazanan: null, altin: false };
  for (; ;) {
    const A = atis(seed, P, S.n), s = al('s/' + S.n), k = al('k/' + S.n); S.altin = A.altin; if (S.bitti || !s || !k) { S.atis = A; break; }
    const r = sonuc(A, s, k), E = S.enerji; S.L.push({ A, s, k, r }); S[A.sut] += r.puan; S[A.kale] += r.kpuan;
    if (s.sp) E[A.sut] -= BEDEL; if (k.pw) E[A.kale] -= BEDEL; if (r.r === 'gol') E[A.sut] += 1 + (r.doksan || r.hedef != null && A.hedef[r.hedef].p > 2 ? 1 : 0); else if (r.r === 'kurtar') E[A.kale] += r.nasil === 'yakala' ? 2 : 1; else E[A.kale] += 1; for (const q of 'AB') E[q] = clamp(E[q], 0, KASA);
    S.n++; const f = S.A - S.B;
    if (S.n < P.atis * 2) { const kal = kalan(seed, P, S.n); if (f > kal.B || -f > kal.A) S.bitti = true; }
    else if (S.n % 2 === 0 && (f || S.n >= (P.atis + 6) * 2)) S.bitti = true;
    if (S.bitti) S.kazanan = f > 0 ? 'A' : f < 0 ? 'B' : null;
  }
  return S;
}
/** n. atıştan (dahil) normal sürenin sonuna dek iki tarafın toplayabileceği en çok puan */
function kalan(seed, P, n) { const k = { A: 0, B: 0 }; for (; n < P.atis * 2; n++) { const a = atis(seed, P, n); k[a.sut] += a.enCok; k[a.kale] += a.kPuan; } return k; }
/** Bu atış maçı bitirebilir mi? → 'mac' (gol olursa kazanır) | 'son' (kaçarsa kaybeder) | 'altin' | '' */
export function gerilim(S, P, seed) { const A = S.atis, f = S[A.sut] - S[A.kale]; if (S.bitti) return ''; if (A.altin) return S.n % 2 ? (f < 0 ? 'son' : 'mac') : 'altin'; const k = kalan(seed, P, S.n + 1); return f + A.puan > k[A.kale] ? 'mac' : -f > k[A.sut] ? 'son' : ''; }
