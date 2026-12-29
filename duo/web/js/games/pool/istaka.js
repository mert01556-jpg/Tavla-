// Istakalar: hepsi burada çizilir (kod ürünü), her oyuncu kendininkini seçer, partner de onu görür. c.a < 1 olan yerler ışıldar.
export const ISTAKALAR = [
  { id: 'akca', ad: 'Akçaağaç', d: 'Sade, dürüst, ıskalamaz (ıskalarsan suç sende)', c: ['#e9c48d', '#5a2416', '#d9a24a'] },
  { id: 'gece', ad: 'Gece Yarısı', d: 'Yıldızlı sap, soğukkanlı vuruş', c: ['#e6d3b4', '#141c4e', '#6fdcf5'] },
  { id: 'gul', ad: 'Gül Kurusu', d: 'Zarif görünür, acımaz', c: ['#efcfae', '#7c1f46', '#ff8fc4'] },
  { id: 'ejder', ad: 'Ejder', d: 'Sapında pul pul ateş var', c: ['#dfb37a', '#0f3d33', '#ffb03a'] },
  { id: 'saray', ad: 'Saray', d: 'Sedef kakma, padişah usulü', c: ['#f0d9ae', '#3a1a12', '#ffd27a'] },
  { id: 'neon', ad: 'Neon', d: 'Karanlıkta partnerinin gözünü alır', c: ['#2a2f55', '#12142e', '#ff5fd0'] },
];
import { THREE } from '../../shared/gfx3d.js';
import { rng } from '../../core/util.js';
/** Tuval: x ekseni boyunca uçtan (0) sapa (W) */
export function istakaCiz(id, W = 1024, H = 64) {
  const S = ISTAKALAR.find(s => s.id === id) || ISTAKALAR[0], [sap, kab, sus] = S.c, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng('ist' + S.id), X = v => v * W;
  g.fillStyle = sap; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { g.globalAlpha = .05 + r() * .08; g.strokeStyle = r() < .5 ? '#7a4a20' : '#fff2d0'; g.lineWidth = 1 + r() * 2; const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * .3, y + (r() - .5) * 14, W * .6, y + (r() - .5) * 14, W, y); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = '#2f79c4'; g.fillRect(0, 0, X(.0075), H); g.fillStyle = '#f4efe2'; g.fillRect(X(.0075), 0, X(.012), H); // tebeşirli uç + yüksük
  const bas = X(.52), kg = g.createLinearGradient(bas, 0, W, 0); kg.addColorStop(0, kab); kg.addColorStop(1, kab); g.fillStyle = kg; g.fillRect(bas, 0, W - bas, H);
  const halka = (x, w, col) => { g.fillStyle = col; g.fillRect(X(x), 0, X(w), H); };
  // sivri kakmalar: kabzadan gövdeye uzanan dört diş
  for (let k = 0; k < 4; k++) { const y = (k + .5) * H / 4, h = H / 8; for (const [u, col] of [[.13, sus], [.115, kab], [.085, sus], [.07, sap]]) { g.fillStyle = col; g.beginPath(); g.moveTo(X(.56), y - h * u / .13); g.lineTo(X(.56 - u), y); g.lineTo(X(.56), y + h * u / .13); g.fill(); } }
  halka(.505 + .055, .006, '#f4efe2'); halka(.567, .003, sus); halka(.70, .004, sus); halka(.705, .002, '#f4efe2');
  // sargı
  g.fillStyle = S.id === 'neon' ? '#0a0c20' : '#191420'; g.fillRect(X(.71), 0, X(.16), H); g.globalAlpha = .22; g.strokeStyle = '#fff'; g.lineWidth = 1.2; for (let x = X(.71); x < X(.87); x += 5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 7, H); g.stroke(); } g.globalAlpha = 1; halka(.87, .004, sus); halka(.985, .015, '#15131b'); halka(.978, .005, sus);
  const isi = (f) => { const t = document.createElement('canvas'); t.width = W; t.height = H; const q = t.getContext('2d'); f(q); return t; };
  g.fillStyle = sus; g.strokeStyle = sus;
  if (S.id === 'gece') for (let i = 0; i < 46; i++) { const x = X(.575 + r() * .4), y = r() * H, z = 1 + r() * 3.4; g.globalAlpha = .5 + r() * .5; g.fillStyle = r() < .3 ? '#ffffff' : sus; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? z * .32 : z; g.lineTo(x + Math.cos(a) * d * 1.6, y + Math.sin(a) * d); } g.fill(); }
  else if (S.id === 'gul') for (let i = 0; i < 9; i++) { const x = X(.59 + i * .0125), y = H * (i % 2 ? .28 : .74); for (let k = 0; k < 5; k++) { g.globalAlpha = .9; g.fillStyle = k % 2 ? '#ffb7d8' : sus; g.beginPath(); g.ellipse(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 4.4, 4.6, 3.6, k * 1.257, 0, 7); g.fill(); } g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); }
  else if (S.id === 'ejder') for (let x = X(.575); x < X(.70); x += 9) for (let y = -4, k = 0; y < H + 6; y += 9, k++) { const o = ((x / 9 | 0) % 2) * 4.5; g.globalAlpha = .9; const gr = g.createLinearGradient(x, 0, x + 11, 0); gr.addColorStop(0, '#ff6a2a'); gr.addColorStop(1, sus); g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.arc(x, y + o, 5.6, -1.4, 1.4); g.stroke(); }
  else if (S.id === 'saray') for (let i = 0; i < 9; i++) { const x = X(.585 + i * .0125); for (let k = 0; k < 4; k++) { const y = (k + .5) * H / 4; g.fillStyle = k % 2 === i % 2 ? '#fdf6e6' : sus; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x, y - 6); g.lineTo(x + 5, y); g.lineTo(x, y + 6); g.fill(); } }
  else if (S.id === 'akca') { for (const x of [.59, .62, .65, .68]) halka(x, .003, sus); }
  g.globalAlpha = 1; const d = g.getImageData(0, 0, W, H);
  if (S.id === 'neon') { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, k = (y * W + x) * 4, z = Math.abs(((u * 26 + y / H) % 1) - .5) < .10 && u > .03 && u < .70, w = Math.abs(((u * 26 - y / H * 1 + 9) % 1) - .5) < .07 && u > .03 && u < .70; if (z || w) { d.data[k] = z ? 255 : 90; d.data[k + 1] = z ? 80 : 225; d.data[k + 2] = z ? 205 : 255; d.data[k + 3] = 120; } } g.clearRect(0, 0, W, H); g.putImageData(d, 0, 0); }
  return c;
}
export function istakaDoku(id) { const t = new THREE.CanvasTexture(istakaCiz(id)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapT = THREE.RepeatWrapping; t.premultiplyAlpha = false; return t; }
/** Seçim ekranı için küçük resim (dataURL) */
export function istakaResim(id, w = 560, h = 64) { const k = istakaCiz(id), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), m = h / 2; for (let x = 0; x < w; x++) { const r = 3.2 + 5.6 * x / w, sx = x / w * k.width; g.drawImage(k, sx, 0, Math.max(1, k.width / w), k.height, x, m - r, 1, r * 2); } const l = g.createLinearGradient(0, m - 9, 0, m + 9); l.addColorStop(0, 'rgba(0,0,0,.5)'); l.addColorStop(.3, 'rgba(255,255,255,.5)'); l.addColorStop(.55, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.6)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = l; g.fillRect(0, 0, w, h); return c.toDataURL(); }
