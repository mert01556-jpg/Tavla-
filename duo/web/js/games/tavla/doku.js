// Tahta, çerçeve, pul ve zar dokuları: ahşap fotoğrafı + tuvale çizilmiş kakma. Her çözünürlükte keskin, dosyası küçük.
import { rng, clamp } from '../../core/util.js';
import { PIP } from './zar.js';

const imgs = {}; export const resim = ad => imgs[ad] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `assets/games/tavla/ahsap-${ad}.webp`; });
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d')]; };
const mix = (a, b, t) => { const p = x => [1, 3, 5].map(i => parseInt(x.substr(i, 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const ak = (c, a) => c + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');

/** Ahşap: gri doku × renk; koyu damarlar korunur */
function ahsap(g, img, x, y, w, h, renk, { koyu = .5, olcek = 1, don = false } = {}) {
  const [c, q] = tuval(w, h); q.save(); if (don) { q.translate(w / 2, h / 2); q.rotate(Math.PI / 2); q.translate(-h / 2, -w / 2); } const s = img.width * olcek, W = don ? h : w, H = don ? w : h; for (let i = 0; i < W; i += s) for (let j = 0; j < H; j += s) q.drawImage(img, i, j, s, s); q.restore();
  q.globalCompositeOperation = 'multiply'; q.fillStyle = renk; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'lighter'; q.fillStyle = ak(renk, 1 - koyu); q.globalAlpha = .55; q.fillRect(0, 0, w, h); g.drawImage(c, x, y);
}
/** Çuha: ince lif gürültüsü */
function cuha(g, w, h, renk, R) {
  g.fillStyle = renk; g.fillRect(0, 0, w, h); const [c, q] = tuval(256, 256), d = q.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = R() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; } q.putImageData(d, 0, 0);
  for (let i = 0; i < 900; i++) { q.strokeStyle = R() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; q.beginPath(); const x = R() * 256, y = R() * 256, a = R() * 6.3; q.moveTo(x, y); q.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); q.stroke(); } g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}
let sdf; /** Sedef: küçük kakma parçaları, sıcak-soğuk harelenme */
export function sedef() {
  if (sdf) return sdf; const [c, g] = tuval(384, 384), R = rng('sedef'); g.fillStyle = '#ece5da'; g.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 80; i++) { const x = R() * 384, y = R() * 384, r = 26 + R() * 60, q = g.createRadialGradient(x, y, 0, x, y, r), k = R.pick(['#f7c9dd', '#bfeee0', '#bcd9fb', '#fff3d2', '#d9c8f4', '#ffffff']); q.addColorStop(0, ak(k, .55)); q.addColorStop(1, ak(k, 0)); g.fillStyle = q; g.fillRect(0, 0, 384, 384); }
  for (let y = 0; y < 384; y += 24) for (let x = -30; x < 400;) { const w = 20 + R() * 26, k = R() < .5 ? '255,255,255' : '96,84,110'; g.fillStyle = `rgba(${k},${.04 + R() * .13})`; g.beginPath(); g.moveTo(x + 8, y); g.lineTo(x + w + 8, y); g.lineTo(x + w - 2, y + 24); g.lineTo(x - 2, y + 24); g.fill(); g.strokeStyle = 'rgba(90,70,60,.22)'; g.lineWidth = .8; g.stroke(); x += w; }
  return sdf = c;
}
/** Sekiz köşeli Selçuklu yıldızı yolu */
export function yildiz(g, x, y, r, n = 8, ic = .76, don = 0) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = don + i * Math.PI / n, q = i % 2 ? r * ic : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
function lale(g, x, y, s, don, renk, yaprak) { g.save(); g.translate(x, y); g.rotate(don); g.scale(s, s); g.fillStyle = renk; g.beginPath(); g.moveTo(-1, 0); g.bezierCurveTo(-.7, -.62, .2, -.66, 1.15, -.42); g.bezierCurveTo(.75, -.26, .72, -.16, 1.35, 0); g.bezierCurveTo(.72, .16, .75, .26, 1.15, .42); g.bezierCurveTo(.2, .66, -.7, .62, -1, 0); g.fill(); g.strokeStyle = yaprak; g.lineWidth = .13; g.beginPath(); g.moveTo(-1, 0); g.quadraticCurveTo(-1.8, .1, -2.5, 0); g.moveTo(-1.5, .02); g.quadraticCurveTo(-1.2, .75, -.4, .95); g.moveTo(-1.5, .02); g.quadraticCurveTo(-1.2, -.75, -.4, -.95); g.stroke(); g.restore(); }

/** Bir hane (mızrak): (0,0) tabanın ortası, +x ucu. L boy, w taban */
function hanePath(g, L, w, ic = 0) { const b = w / 2 - ic, l = L - ic * 2.6; g.beginPath(); g.moveTo(ic, -b); g.bezierCurveTo(L * .3, -b * .86, L * .68, -b * .34, l, 0); g.bezierCurveTo(L * .68, b * .34, L * .3, b * .86, ic, b); g.closePath(); }
function hane(g, tur, L, w, S, T, im, R) {
  const dol = (ic, f) => { hanePath(g, L, w, ic); g.fillStyle = f; g.fill(); }, ciz = (ic, c, k) => { hanePath(g, L, w, ic); g.strokeStyle = c; g.lineWidth = k; g.lineJoin = 'round'; g.stroke(); };
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = S * .06; dol(0, '#120806'); g.restore();
  const des = (c, sc = 1) => { const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().translate(R() * 200, R() * 200).scale(sc)); return p; }, k = S / 128;
  if (tur === 'sedef') { dol(0, des(sedef(), k * .8)); ciz(S * .012, '#7b5630', S * .02); hanePath(g, L, w, S * .105); g.fillStyle = '#4a2110'; g.fill(); hanePath(g, L, w, S * .135); g.save(); g.clip(); ahsap(g, im.zeytin, 0, -w / 2, L, w, '#c08a4e', { koyu: .2, olcek: k * .5 }); g.restore(); ciz(S * .135, 'rgba(40,14,4,.6)', S * .012);
    for (let i = 0; i < 4; i++) { const x = L * (.12 + i * .17), r = w * (.135 - i * .024); yildiz(g, x, 0, r * 1.25, 4, .42); g.fillStyle = '#4a2110'; g.fill(); yildiz(g, x, 0, r, 4, .42); g.fillStyle = des(sedef(), k * .8); g.fill(); } }
  else if (tur === 'padok') { dol(0, des(sedef(), k * .8)); ciz(S * .01, '#3a1509', S * .016); hanePath(g, L, w, S * .05); g.save(); g.clip(); ahsap(g, im.ceviz, 0, -w / 2, L, w, '#7a1f16', { koyu: .42, olcek: k * .6 }); g.restore(); ciz(S * .05, 'rgba(20,4,2,.75)', S * .014); hanePath(g, L * .8, w * .56, S * .05); g.strokeStyle = '#d9a75c'; g.lineWidth = S * .016; g.stroke();
    for (let i = 0; i < 3; i++) { const x = L * (.15 + i * .17), r = w * (.11 - i * .024); yildiz(g, x, 0, r, 8, .7, Math.PI / 8); g.fillStyle = des(sedef(), k * .8); g.fill(); } }
  else { const C = { gumus: ['#a9d3ee', '#e6f3ff', '#5f8fc4', '#ffffff'], mor: ['#8c3f86', '#c76bb0', '#4d2368', '#ffc4e2'], kobalt: ['#2258ad', '#3c78cc', '#153c80', '#f4eddb'], mercan: ['#cf4636', '#e56a52', '#9c2c22', '#f4eddb'], krem: ['#ecdcb4', '#f8edcd', '#c9b27e', '#7a4a22'], tugla: ['#97302a', '#b64a3f', '#671b18', '#f0dcb2'] }[tur], q = g.createLinearGradient(0, -w / 2, 0, w / 2); q.addColorStop(0, C[2]); q.addColorStop(.3, C[0]); q.addColorStop(.5, C[1]); q.addColorStop(.72, C[0]); q.addColorStop(1, C[2]); dol(0, q); ciz(S * .012, T.altin, S * .028); ciz(S * .06, ak(C[3], .75), S * .013);
    if (tur === 'kobalt' || tur === 'mercan') { lale(g, L * .24, 0, w * .2, 0, C[3], C[3]); lale(g, L * .5, 0, w * .115, 0, C[3], C[3]); g.fillStyle = C[3]; for (const [a, b] of [[.05, .27], [.05, -.27], [.66, 0], [.74, 0]]) { g.beginPath(); g.arc(L * a, w * b, S * .022, 0, 7); g.fill(); } }
    else if (tur === 'gumus' || tur === 'mor') for (let i = 0; i < 4; i++) { yildiz(g, L * (.12 + i * .17), 0, w * (.16 - i * .03), 4, .3); g.fillStyle = ak(C[3], .92); g.fill(); }
    else { g.strokeStyle = ak(C[3], .8); g.lineWidth = S * .014; for (let i = 0; i < 3; i++) { const x = L * (.13 + i * .18), r = w * (.17 - i * .04); g.beginPath(); g.moveTo(x - r, 0); g.lineTo(x, -r); g.lineTo(x + r, 0); g.lineTo(x, r); g.closePath(); g.stroke(); g.beginPath(); g.arc(x, 0, r * .28, 0, 7); g.fillStyle = C[3]; g.fill(); } } }
  // uçtaki damla
  g.save(); g.translate(L + S * .06, 0); yildiz(g, 0, 0, S * .07, 4, .45); g.fillStyle = tur === 'sedef' || tur === 'padok' ? '#efe7da' : T.altin; g.fill(); g.restore();
}

/** Oyun alanı: hw = yarı genişlik, bh = bar yüksekliği (birim), S = px/birim */
export async function alanDokusu(T, hw, bh, S) {
  const im = Object.fromEntries(await Promise.all(['gul', 'ceviz', 'zeytin'].map(async k => [k, await resim(k)]))), W = hw * 2 * S, H = (12 + bh) * S, [c, g] = tuval(W, H), R = rng('alan' + T.cizgi), z = T.zemin;
  if (z.img) ahsap(g, im[z.img], 0, 0, W, H, z.renk, { koyu: z.koyu, olcek: S / 128 * .9 }); else if (z.cuha) cuha(g, W, H, z.cuha, R); else { g.fillStyle = z.sir; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H, r = S * (1 + R() * 2), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, R() < .5 ? 'rgba(255,255,255,.22)' : 'rgba(150,170,190,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.strokeStyle = 'rgba(80,90,110,.12)'; g.lineWidth = 1; for (let i = 0; i < 90; i++) { let x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) g.lineTo(x += (R() - .5) * S * .5, y += (R() - .5) * S * .5); g.stroke(); } }
  const L = hw * S * .86, w = S * .9;
  for (const ust of [1, 0]) { const y0 = ust ? 0 : (6 + bh) * S;
    // yarım alanın ince kakma çerçevesi
    g.strokeStyle = ak(T.cizgi, .8); g.lineWidth = S * .018; g.strokeRect(S * .045, y0 + S * .045, W - S * .09, 6 * S - S * .09);
    for (let i = 0; i < 6; i++) for (const sag of [0, 1]) { const y = y0 + (i + .5) * S; g.save(); if (sag) { g.translate(W - S * .07, y); g.scale(-1, 1); } else g.translate(S * .07, y); hane(g, T.hane[(i + sag + ust) % 2], L - S * .07, w, S, T, im, R); g.restore(); }
    // ortadaki rozetler
    for (const k of [0, 2, 4, 6]) { const y = y0 + k * S, bu = k === 2 || k === 4, r = S * (bu ? .2 : .13); if (!bu) continue; g.save(); g.translate(W / 2, y); yildiz(g, 0, 0, r * 1.35, 8, .72, Math.PI / 8); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); yildiz(g, 0, 0, r * 1.25, 8, .72, Math.PI / 8); g.fillStyle = z.img ? g.createPattern(sedef(), 'repeat') : T.orta; g.fill(); yildiz(g, 0, 0, r * .72, 8, .6); g.fillStyle = z.img ? '#7a1f16' : T.hane[1] === 'mor' ? '#4d2368' : z.sir ? '#cf4636' : '#671b18'; g.fill(); g.beginPath(); g.arc(0, 0, r * .24, 0, 7); g.fillStyle = T.altin; g.fill(); g.restore(); }
    // kenar gölgesi (çerçevenin düşürdüğü yumuşak karanlık)
    const g2 = (x0, y1, x2, y2, bx, by, bw, bhh, a) => { const q = g.createLinearGradient(x0, y1, x2, y2); q.addColorStop(0, `rgba(8,3,10,${a})`); q.addColorStop(.35, `rgba(8,3,10,${a * .38})`); q.addColorStop(1, 'rgba(8,3,10,0)'); g.fillStyle = q; g.fillRect(bx, by, bw, bhh); }, e = S * .5, h6 = 6 * S;
    g2(0, 0, e, 0, 0, y0, e, h6, .62); g2(W, 0, W - e * .7, 0, W - e, y0, e, h6, .4); g2(0, y0, 0, y0 + e, 0, y0, W, e, .6); g2(0, y0 + h6, 0, y0 + h6 - e * .6, 0, y0 + h6 - e, W, e, .4); }
  return c;
}
/** Çerçeve şeridi: u boyunca 4 birim, v = profil. bant ortada kakma */
export async function cerceveDokusu(T, S = 128, h = .42) {
  const im = await resim(T.cerceve.img), W = 4 * S, H = Math.round(S * 1.2), [c, g] = tuval(W, H); ahsap(g, im, 0, 0, W, H, T.cerceve.renk, { koyu: T.cerceve.koyu, olcek: S / 128 * .8, don: true });
  const y = H * .5, b = H * .13, [a1, a2, a3] = T.bant; g.fillStyle = a2; g.fillRect(0, y - b, W, b * 2); g.fillStyle = a3; g.fillRect(0, y - b, W, b * .22); g.fillRect(0, y + b * .78, W, b * .22);
  const n = 16, q = W / n; for (let i = 0; i < n; i++) { const x = i * q; g.fillStyle = a1; g.beginPath(); g.moveTo(x, y + b * .72); g.lineTo(x + q / 2, y - b * .72); g.lineTo(x + q, y + b * .72); g.closePath(); g.globalAlpha = .96; g.fill(); g.globalAlpha = 1; g.fillStyle = a2; g.beginPath(); g.moveTo(x + q * .3, y + b * .5); g.lineTo(x + q * .5, y - b * .12); g.lineTo(x + q * .7, y + b * .5); g.fill(); }
  const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, 'rgba(0,0,0,.5)'); l.addColorStop(.18, 'rgba(255,230,200,.13)'); l.addColorStop(.5, 'rgba(0,0,0,0)'); l.addColorStop(.84, 'rgba(255,230,200,.13)'); l.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = l; g.fillRect(0, 0, W, H); return c;
}
/** Bar yüzeyi */
export async function barDokusu(T, hw, bh, S) {
  const im = await resim(T.cerceve.img), W = hw * 2 * S, H = bh * S, [c, g] = tuval(W, H); ahsap(g, im, 0, 0, W, H, T.cerceve.renk, { koyu: T.cerceve.koyu, olcek: S / 128 * .8, don: true }); const [a1, a2, a3] = T.bant;
  for (const y of [H * .1, H * .9]) { g.fillStyle = a2; g.fillRect(0, y - S * .055, W, S * .11); g.fillStyle = a3; g.fillRect(0, y - S * .055, W, S * .014); g.fillRect(0, y + S * .041, W, S * .014); const n = Math.round(hw * 9), q = W / n; g.fillStyle = a1; for (let i = 0; i < n; i++) { const x = (i + .5) * q; g.beginPath(); g.moveTo(x - q * .42, y); g.lineTo(x, y - S * .034); g.lineTo(x + q * .42, y); g.lineTo(x, y + S * .034); g.fill(); } }
  g.save(); g.translate(W / 2, H / 2); for (const [r, f] of [[.34, a2], [.31, a1], [.25, a2], [.22, T.altin], [.13, a2], [.08, a1]]) { yildiz(g, 0, 0, r * S, 8, .74, Math.PI / 8); g.fillStyle = f === a1 && T.zemin.img ? g.createPattern(sedef(), 'repeat') : f; g.fill(); } g.restore();
  g.strokeStyle = ak(a1, .5); g.lineWidth = S * .012; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + s * S * .5, H / 2); g.lineTo(W / 2 + s * W * .46, H / 2); g.stroke(); }
  return c;
}
/** Pul yüzü: dıştan içe kenar, halka, motif */
export function pulDokusu(p, N = 256) {
  const [c, g] = tuval(N, N), m = N / 2, d = (r, f) => { g.beginPath(); g.arc(m, m, r * m, 0, 7); g.fillStyle = f; g.fill(); }, cz = (r, f, k) => { g.beginPath(); g.arc(m, m, r * m, 0, 7); g.strokeStyle = f; g.lineWidth = k * m; g.stroke(); };
  g.fillStyle = p.kenar; g.fillRect(0, 0, N, N); let q = g.createRadialGradient(m, m, m * .3, m, m, m); q.addColorStop(0, p.ic); q.addColorStop(.62, p.ana); q.addColorStop(.86, p.ana); q.addColorStop(1, p.kenar); d(1, q);
  if (p.desen === 'sedef') { g.save(); g.beginPath(); g.arc(m, m, m * .78, 0, 7); g.clip(); g.globalAlpha = .75; const s = g.createPattern(sedef(), 'repeat'); s.setTransform(new DOMMatrix().scale(N / 384)); g.fillStyle = s; g.fillRect(0, 0, N, N); g.restore(); }
  cz(.7, ak(mix(p.kenar, '#000000', .35), .8), .11); cz(.7, p.halka, .075); cz(.8, ak(p.kenar, .7), .02); cz(.57, ak(p.kenar, .8), .018);
  const y = (r, n, ic, f, don = 0) => { yildiz(g, m, m, r * m, n, ic, don); g.fillStyle = f; g.fill(); };
  if (p.desen === 'sedef' || p.desen === 'gul') { y(.44, 8, .7, ak(mix(p.kenar, '#000000', .3), .75), Math.PI / 8); y(.4, 8, .7, p.halka, Math.PI / 8); y(.29, 8, .62, p.ana); y(.13, 8, .7, p.halka); }
  else if (p.desen === 'yildiz') { y(.45, 4, .3, p.halka); y(.28, 4, .3, p.halka, Math.PI / 4); d(.08, p.kenar); }
  else if (p.desen === 'lale') { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; lale(g, m + Math.cos(a) * m * .26, m + Math.sin(a) * m * .26, m * .15, a, p.halka, 'rgba(0,0,0,0)'); } d(.08, p.halka); }
  else { cz(.4, ak(p.kenar, .75), .03); cz(.26, p.halka, .035); d(.1, p.halka); }
  q = g.createLinearGradient(0, 0, N, N); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = q; g.fillRect(0, 0, N, N); return c;
}
/** Zar yüzleri: 3×2 atlas (1..6) */
export function zarDokusu([fil, nokta], N = 128) {
  const [c, g] = tuval(N * 3, N * 2); for (let v = 1; v <= 6; v++) { const x = ((v - 1) % 3) * N, y = (v > 3 ? 1 : 0) * N, q = g.createRadialGradient(x + N / 2, y + N / 2, N * .1, x + N / 2, y + N / 2, N * .75); q.addColorStop(0, fil); q.addColorStop(1, mix(fil, '#8a7350', .3)); g.fillStyle = q; g.fillRect(x, y, N, N);
    for (const [a, b] of PIP[v]) { const X = x + N * (.5 + a * .25), Y = y + N * (.5 + b * .25), r = N * (v === 1 ? .13 : .098), z = g.createRadialGradient(X - r * .3, Y - r * .3, r * .1, X, Y, r); z.addColorStop(0, nokta); z.addColorStop(.8, nokta); z.addColorStop(1, mix(nokta, '#000000', .4)); g.fillStyle = v === 1 ? '#c22b3d' : z; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = N * .012; g.beginPath(); g.arc(X, Y, r * 1.06, .3, 1.9); g.stroke(); } }
  return c;
}
/** Masa örtüsü: gece renginde kilim; baklava ve koçboynuzu motifleri. Döşenebilir kare */
export function kilimDokusu(N = 768) {
  const [c, g] = tuval(N, N), R = rng('kilim'), u = N / 32, kare = (x, y, w, h, f) => { g.fillStyle = f; for (const dx of [0, -N, N]) for (const dy of [0, -N, N]) g.fillRect(x * u + dx, y * u + dy, w * u + .5, h * u + .5); };
  g.fillStyle = '#231a48'; g.fillRect(0, 0, N, N); const bak = (cx, cy, r, f) => { for (let i = -r - .5; i < r + .5; i += .25) { const w = r + .5 - Math.abs(i + .125); kare(cx + .5 - w, cy + .5 + i, w * 2, .27, f); } };
  for (const [x, y, a, b, d] of [[8, 8, '#5b2450', '#b98a4a', '#2a1f58'], [24, 24, '#253a7a', '#b98a4a', '#3a1c48']]) { bak(x, y, 9, '#120d2c'); bak(x, y, 8, a); bak(x, y, 6, b); bak(x, y, 5, d); bak(x, y, 3, a); bak(x, y, 1, '#e8c98a'); for (const s of [-1, 1]) { bak(x + s * 4, y, 1, '#c99f5c'); bak(x, y + s * 4, 1, '#c99f5c'); } }
  for (const [x, y] of [[24, 8], [8, 24]]) { bak(x, y, 4, '#7a3158'); bak(x, y, 3, '#1c1540'); bak(x, y, 1, '#c79a55'); for (const [a, b] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) bak(x + a, y + b, 1, '#4a5fa8'); }
  const d = g.getImageData(0, 0, N, N); for (let i = 0; i < d.data.length; i += 4) { const X = i / 4 % N, Y = (i / 4 / N | 0) + (X >> 1) % 2 * 2, k = (Y % 4 < 1 ? .8 : 1) * (X % 3 < 1 ? .9 : 1) * (.9 + R() * .18); d.data[i] *= k * .74; d.data[i + 1] *= k * .7; d.data[i + 2] *= k * .78; } g.putImageData(d, 0, 0); return c;
}
export { tuval, mix, ak };
