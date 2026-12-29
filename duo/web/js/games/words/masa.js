// Kelime Kapışması'nın 2B masası: çerçeveli taş tahta, kıstırmalı yakınlaştırma, ıstaka, yaylı taşlar. Kural bilmez; index.js yönetir.
import { h as el, clamp, damp } from '../../core/util.js';
import { yukle, resim, gorsel, ciz, Tas, RENK, KALP, V } from './tas.js';
import { KARE, EL } from './motor.js';
export { Tas };
const SURP = { mayin: 0, cal: 1, buz: 2, bulut: 3, yarim: 4, bahsis: 5, tekrar: 6, takas: 7, yildiz: 8, torba: 9 }, SI = 160;
export const surprizCiz = (g, k, x, y, b) => { const i = resim('surpriz'); if (i) g.drawImage(i, (SURP[k] % 5) * SI, (SURP[k] / 5 | 0) * SI, SI, SI, x - b / 2, y - b / 2, b, b); };
/** Sürpriz simgesi (DOM) */
export const surprizIkon = (k, b = 64) => el('i.kk-ik', { style: { width: b + 'px', height: b + 'px', backgroundPosition: `${(SURP[k] % 5) * 25}% ${(SURP[k] / 5 | 0) * 100}%` } });

export function createMasa(ctx, { N, takim = 'fildisi', kare }) {
  const kok = ctx.root, bg = el('div.kk-bg'), cv = el('canvas.kk-cv'), g = cv.getContext('2d'), prob = el('i.kk-pr'); kok.append(bg, cv, prob);
  let W = 0, H = 0, D = 1, kat = null, katPx = 0, kirli = true, son = 0, t = 0, sars = 0, oldu = false; const L = {}, kam = { x: N / 2, y: N / 2, z: 1, tx: N / 2, ty: N / 2, tz: 1 };
  const M = { cv, N, L, kam, taslar: new Map(), eller: Array(EL).fill(null), koyulan: [], hayalet: new Map(), ucan: [], tut: null, uzaktanTut: null, yildiz: [], yildizDog: new Map(), bulut: null, mayin: [], hedef: null, imlec: null, buzlu: null, son: null, onizleme: null, mini: 7, miniKalk: -1, miniTit: 0, sonuk: 0, parla: null, ustCiz: null, alma: null, patlak: null };
  function olc() {
    const w = kok.clientWidth || innerWidth, hh = kok.clientHeight || innerHeight, d = Math.min(2, devicePixelRatio || 1), cs = getComputedStyle(prob), st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0; if (w === W && hh === H && d === D && L.st === st && L.sb === sb) return false;
    W = w; H = hh; D = d; cv.width = Math.round(W * D); cv.height = Math.round(H * D); const kucuk = H < 720; Object.assign(L, { W, H, st, sb, kucuk });
    const b = L.btn = kucuk ? 46 : 52, rt = L.rt = Math.min(W / 8.15, kucuk ? 41 : 56); L.rw = rt * 8.1; L.rh = rt * 1.86; L.by = H - sb - 6 - b; L.ry = L.by - (kucuk ? 3 : 8) - L.rh; L.rx = (W - L.rw) / 2;
    const ust = st + (kucuk ? 151 : 163), yer = L.ry - ust, dis = Math.min(W + 4, yer - (kucuk ? 0 : 46), 560), art = yer - dis - (kucuk ? 0 : 46); L.dis = dis; L.ic = dis * 10 / 10.9; L.tx = (W - dis) / 2; L.ty = ust + Math.max(0, Math.min(30, art * .35)); L.ix = L.tx + (dis - L.ic) / 2; L.iy = L.ty + (dis - L.ic) / 2; L.k = L.ic / N; L.bant = [L.ty + dis, L.ry];
    kat = null; for (let i = 0; i < EL; i++) if (M.eller[i]) { yuva(M.eller[i], i); M.eller[i].otur(); } kirli = true; M.onOlc?.(L); return true;
  }
  const yuvaX = i => L.rx + L.rw / 2 + (i - (EL - 1) / 2) * L.rt * 1.03, yuvaY = () => L.ry + L.rh * .49;
  const yuva = (x, i) => { x.olcek = L.rt; return x.git(yuvaX(i), yuvaY(), 1); };
  /** tahta birimi → ekran */
  const X = x => L.ix + L.ic / 2 + (x - kam.x) * L.k * kam.z, Y = y => L.iy + L.ic / 2 + (y - kam.y) * L.k * kam.z;
  const Xt = x => (x - L.ix - L.ic / 2) / (L.k * kam.z) + kam.x, Yt = y => (y - L.iy - L.ic / 2) / (L.k * kam.z) + kam.y;
  const merkez = c => [X(c % N + .5), Y((c / N | 0) + .5)];
  function tabaka() {
    katPx = Math.min(150, Math.round(L.k * D * 1.7)); kat = document.createElement('canvas'); kat.width = kat.height = katPx * N; const q = kat.getContext('2d'); q.imageSmoothingQuality = 'high'; const im = resim('kareler'), S = katPx;
    for (let c = 0; c < N * N; c++) { const x = (c % N) * S, y = (c / N | 0) * S, k = kare[c]; q.drawImage(im, k * 160 + 1, 1, 158, 158, x, y, S + .5, S + .5); if (!k) { const v = ((c * 7919) % 13) / 13; q.fillStyle = v > .5 ? `rgba(190,255,220,${(v - .5) * .07})` : `rgba(0,10,20,${(.5 - v) * .16})`; q.fillRect(x + S * .05, y + S * .05, S * .9, S * .9); continue; }
      q.textAlign = 'center'; q.textBaseline = 'alphabetic'; const yz = (dy, renk) => { q.fillStyle = renk; if (k === 5) { q.save(); q.translate(x + S / 2, y + S * .54 + dy); q.scale(S * .036, S * .036); q.fill(new Path2D(KALP)); q.restore(); } else { q.font = `800 ${S * .47}px "Baloo 2"`; q.fillText(KARE[k][0], x + S * .42, y + S * .66 + dy); q.font = `800 ${S * .27}px "Baloo 2"`; q.fillText(k % 2 ? '2' : '3', x + S * .72, y + S * .48 + dy); } }; yz(-S * .014, 'rgba(0,0,0,.45)'); yz(S * .016, 'rgba(255,255,255,.35)'); yz(0, '#fff8e6'); }
  }
  const yuvar = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  /** Kelimenin çevresinde ışık */
  function cerceveKel(cs, renk, a, kal = 1) { if (!cs?.length) return; const p = cs.map(c => [c % N, c / N | 0]), x0 = Math.min(...p.map(q => q[0])), y0 = Math.min(...p.map(q => q[1])), x1 = Math.max(...p.map(q => q[0])) + 1, y1 = Math.max(...p.map(q => q[1])) + 1, k = L.k * kam.z; g.strokeStyle = renk; g.lineJoin = 'round'; for (const [w, q] of [[7, .18], [4, .35], [2, 1]]) { g.globalAlpha = a * q; g.lineWidth = w * kal; yuvar(X(x0) + 1, Y(y0) - k * .03, (x1 - x0) * k - 2, (y1 - y0) * k + k * .05, k * .17); g.stroke(); } g.globalAlpha = 1; }
  function kareIsik(c, renk, a, dolgu = .22) { const k = L.k * kam.z, x = X(c % N), y = Y(c / N | 0); yuvar(x + k * .05, y + k * .05, k * .9, k * .9, k * .16); g.globalAlpha = a * dolgu; g.fillStyle = renk; g.fill(); g.globalAlpha = a; g.lineWidth = 2; g.strokeStyle = renk; g.stroke(); g.globalAlpha = 1; }
  let isikD; const isik = () => { if (isikD) return isikD; isikD = document.createElement('canvas'); isikD.width = isikD.height = 128; const q = isikD.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,224,150,.95)'); r.addColorStop(.35, 'rgba(255,196,96,.45)'); r.addColorStop(1, 'rgba(255,180,70,0)'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return isikD; };

  function cizHepsi() {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingQuality = 'high'; if (!kat) tabaka(); const k = L.k * kam.z, sx = sars ? (Math.random() - .5) * sars * 14 : 0, sy = sars ? (Math.random() - .5) * sars * 14 : 0; g.save(); g.translate(sx, sy);
    g.save(); g.beginPath(); g.rect(L.ix - 1, L.iy - 1, L.ic + 2, L.ic + 2); g.clip(); g.drawImage(kat, X(0), Y(0), k * N, k * N);
    if (M.bulut) { const c = M.bulut.m, x = X(c % N + .5), y = Y((c / N | 0) + .5), n = 1 + Math.sin(t * 2.2) * .04, S = k * 4.4 * n, b = M.bulut.a = damp(M.bulut.a ?? 0, 1, 5, .016); g.globalAlpha = .85 * b; g.drawImage(isik(), x - S / 2, y - S / 2, S, S); g.globalAlpha = b; g.setLineDash([k * .22, k * .16]); g.lineDashOffset = -t * k * .5; g.strokeStyle = RENK[M.bulut.kim]; g.lineWidth = 2.4; yuvar(x - k * 1.46, y - k * 1.46, k * 2.92, k * 2.92, k * .3); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
    for (const c of M.yildiz) { const d = M.yildizDog.get(c) ?? 1, a = Math.sin(t * 2.4 + c) * .5 + .5, [x, y] = merkez(c), S = k * (.80 + a * .06) * d; if (d < 1) { M.yildizDog.set(c, Math.min(1, d + .035)); M.uyan(); } g.globalAlpha = .35 + a * .35; g.drawImage(isik(), x - k * .85, y - k * .85, k * 1.7, k * 1.7); g.globalAlpha = 1; surprizCiz(g, 'yildiz', x, y - k * .02, S * 1.12); }
    for (const m of M.mayin) { const [x, y] = merkez(m.c); kareIsik(m.c, RENK[m.kim], .75, .25); surprizCiz(g, 'mayin', x, y, k * .84); }
    if (M.imlec) { const { c, d } = M.imlec, a = .7 + Math.sin(t * 6) * .3; kareIsik(c, '#ffe7ae', a, .3); const [x, y] = merkez(c); g.save(); g.translate(x, y); if (d === N) g.rotate(Math.PI / 2); g.fillStyle = '#fff3cf'; g.beginPath(); g.moveTo(k * .24, 0); g.lineTo(-k * .1, -k * .2); g.lineTo(-k * .1, k * .2); g.fill(); g.restore(); }
    if (M.hedef != null) kareIsik(M.hedef, '#ffd27a', 1, .32);
    if (M.sec) for (const c of M.sec) kareIsik(c, '#ffb39a', .28 + Math.sin(t * 4) * .12, .25);
    const l = [...M.taslar.values(), ...M.koyulan].sort((a, b) => a.y - b.y); for (const x of l) if (x.k < .1) ciz(g, x, X(x.x), Y(x.y), k * .985 * x.s, D, takim, { op: x.op });
    for (const x of M.hayalet.values()) ciz(g, x, X(x.x), Y(x.y), k * .985 * x.s, D, takim, { sirt: true, op: .92 * x.op });
    if (M.son) cerceveKel(M.son.c, RENK[M.son.kim], M.son.a * (.72 + Math.sin(t * 3) * .18)); for (const x of l) if (x.par > 0) { const S = k * 2.3; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, x.par); g.drawImage(isik(), X(x.x) - S / 2, Y(x.y) - S / 2, S, S); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (M.parla) cerceveKel(M.parla.c, M.parla.renk, M.parla.a, 1.5);
    if (M.bulut) { const c = M.bulut.m, bb = Math.max(30, k * 1.25) * .5, x = Math.min(L.ix + L.ic - bb, X(c % N + 2) - k * .1), y = Math.max(L.iy + bb * .8, Y((c / N | 0) - 1) + k * .1) + Math.sin(t * 1.7) * 2; surprizCiz(g, 'bulut', x, y, Math.max(30, k * 1.25)); g.font = `800 ${Math.max(11, k * .36)}px "Baloo 2"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(110,60,0,.85)'; g.strokeText('×2', x, y + 1); g.fillStyle = '#fff8e0'; g.fillText('×2', x, y + 1); }
    g.restore(); g.drawImage(resim('cerceve'), L.tx, L.ty, L.dis, L.dis);
    for (const x of [...M.taslar.values(), ...M.koyulan]) if (x.k >= .1) ciz(g, x, X(x.x), Y(x.y), k * .985 * x.s, D, takim, { op: x.op });
    if (M.onizleme) onizle(k);
    // partnerin parmağındaki taş
    if (M.uzaktanTut) ciz(g, M.uzaktanTut, X(M.uzaktanTut.x), Y(M.uzaktanTut.y), k * 1.12, D, takim, { sirt: true });
    g.restore();
    // ıstaka
    g.save(); g.globalAlpha = .45; g.fillStyle = '#04120f'; yuvar(L.rx + 5, L.ry + L.rh * .2, L.rw - 10, L.rh * .86, 16); g.filter = 'none'; g.fill(); g.restore(); g.drawImage(resim('istaka'), L.rx, L.ry, L.rw, L.rh);
    for (let i = 0; i < EL; i++) { const x = M.eller[i]; if (x && x !== M.tut) ciz(g, x, x.x, x.y, L.rt * .985 * x.s, D, takim, { buzlu: x === M.buzlu, op: x.op * (1 - M.sonuk * .0) }); }
    for (const x of M.ucan) ciz(g, x, x.x, x.y, L.rt * x.s, D, takim, { sirt: x.sirt, op: x.op }); if (M.tut) ciz(g, M.tut, M.tut.x, M.tut.y, L.rt * M.tut.s, D, takim); M.ustCiz?.(g, D);
  }
  function onizle(k) { const o = M.onizleme, [cx, cy] = merkez(o.c), tx = o.ok ? String(o.p) : '?', f = 15, w = Math.max(30, tx.length * 9.5 + 20), hh = 25; let x = cx + k * .62, y = cy - k * .72; x = clamp(x, L.tx + w / 2 + 2, L.tx + L.dis - w / 2 - 2); y = clamp(y, L.ty + hh / 2, L.ty + L.dis - hh / 2); g.fillStyle = 'rgba(0,0,0,.4)'; yuvar(x - w / 2, y - hh / 2 + 3, w, hh, 13); g.fill(); const q = g.createLinearGradient(0, y - 13, 0, y + 13); if (o.ok) { q.addColorStop(0, '#ffe6a4'); q.addColorStop(1, '#f0a63e'); } else { q.addColorStop(0, '#5a6a84'); q.addColorStop(1, '#3b475e'); } g.fillStyle = q; yuvar(x - w / 2, y - hh / 2, w, hh, 13); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.stroke(); g.font = `800 ${f}px "Baloo 2"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = o.ok ? '#402205' : '#dbe4f5'; g.fillText(tx, x, y + 1.5); }

  /** Her karede: yayları ilerlet, gerekirse çiz */
  function kareAdim(dt) {
    if (oldu || !resim('cerceve')) return; t += dt; if (olc()) kirli = true; let a = false;
    const git = x => { if (x.adim(dt)) a = true; }; for (const x of M.taslar.values()) git(x); for (const x of M.koyulan) git(x); for (const x of M.hayalet.values()) git(x); for (const x of M.eller) if (x && x !== M.tut) git(x); for (const x of M.ucan) git(x); if (M.tut) { git(M.tut); a = true; } if (M.uzaktanTut) git(M.uzaktanTut);
    for (const q of ['x', 'y', 'z']) { const h2 = kam['t' + q]; if (Math.abs(kam[q] - h2) > .002) { kam[q] = damp(kam[q], h2, 13, dt); a = true; } else kam[q] = h2; } if (sars > .01) { sars *= Math.exp(-6 * dt); a = true; } else sars = 0; if (M.parla) { M.parla.a = Math.max(0, M.parla.a - dt * .8); a = true; if (!M.parla.a) M.parla = null; }
    if (a || kirli || t - son > (M.imlec || M.bulut ? .04 : .09)) { kirli = false; son = t; cizHepsi(); }
  }
  const sinir = () => { const y = N / 2 / kam.tz; kam.tx = clamp(kam.tx, y, N - y); kam.ty = clamp(kam.ty, y, N - y); };
  Object.assign(M, {
    async hazirla() { await yukle(); await new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = V + 'bahce.webp'; }); bg.style.backgroundImage = `url(${V}bahce.webp)`; olc(); for (const x of 'AEİKLRNT') gorsel(x, 0, takim, ctx.role, L.rt * .985 * D); cizHepsi(); ctx.loop(kareAdim, { always: true }); },
    olc, X, Y, Xt, Yt, merkez, yuvaX, yuvaY, yuva, uyan: () => kirli = true, sarsinti: v => { sars = Math.max(sars, v); }, sesPan: x => clamp((x / W - .5) * 1.1, -.6, .6),
    tahtada: (x, y) => x > L.ix - 6 && x < L.ix + L.ic + 6 && y > L.iy - 6 && y < L.iy + L.ic + 6, istakada: (x, y) => y > L.ry - 6 && y < L.ry + L.rh + 4,
    kareBul(x, y) { const a = Math.floor(Xt(x)), b = Math.floor(Yt(y)); return a < 0 || b < 0 || a >= N || b >= N ? null : b * N + a; },
    /** En yakın boş kare (kare merkezine uzaklık < .85) */
    enYakin(x, y, dolu) { const a = Xt(x), b = Yt(y); let en = .95, c = null; for (let r = Math.floor(b) - 1; r <= b + 1; r++) for (let q = Math.floor(a) - 1; q <= a + 1; q++) { if (r < 0 || q < 0 || r >= N || q >= N) continue; const d = Math.hypot(a - q - .5, b - r - .5), i = r * N + q; if (d < en && !dolu(i)) { en = d; c = i; } } return c; },
    kayma(dx, dy) { kam.tx -= dx / (L.k * kam.z); kam.ty -= dy / (L.k * kam.z); sinir(); kam.x = kam.tx; kam.y = kam.ty; kirli = true; },
    /** (x,y) ekran noktası sabit kalarak yakınlaş */
    yakinlas(z, x, y, ani) { z = clamp(z, 1, 2.3); const a = Xt(x), b = Yt(y); kam.tz = z; kam.tx = a - (x - L.ix - L.ic / 2) / (L.k * z); kam.ty = b - (y - L.iy - L.ic / 2) / (L.k * z); sinir(); if (ani) { kam.z = kam.tz; kam.x = kam.tx; kam.y = kam.ty; } kirli = true; },
    uzaklas() { kam.tz = 1; kam.tx = kam.ty = N / 2; },
    /** Albüm için: kelimenin taşlarından küçük tablo */
    tablo(kelime, alt, kim) { const c = document.createElement('canvas'); c.width = 900; c.height = 560; const q = c.getContext('2d'), im = new Image(); const G = q.createLinearGradient(0, 0, 0, 560); G.addColorStop(0, '#16463c'); G.addColorStop(1, '#0a1f2a'); q.fillStyle = G; q.fillRect(0, 0, 900, 560); q.globalAlpha = .8; q.drawImage(isik(), 60, -120, 780, 780); q.globalAlpha = 1; void im; const n = kelime.length, e = Math.min(118, 800 / n), x0 = 450 - (n - 1) * e / 2; [...kelime].forEach((k, i) => { const s = gorsel(k, 0, takim, kim, e), S = e * 1.36; q.save(); q.translate(x0 + i * e, 250 + Math.sin(i * 1.3) * 7); q.rotate(Math.sin(i * 2.1) * .04); q.drawImage(s, -S / 2, -S / 2, S, S); q.restore(); }); q.font = '800 54px "Baloo 2"'; q.textAlign = 'center'; q.fillStyle = '#ffd27a'; q.fillText(alt, 450, 440); return c.toDataURL('image/jpeg', .86); },
    yok() { oldu = true; cv.width = cv.height = 1; kat = null; },
  });
  Object.defineProperty(M, 'z', { get: () => kam.tz }); return M;
}
