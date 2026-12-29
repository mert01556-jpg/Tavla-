// Tuval parçaları: yıldız kıvılcımları, bulutlar, gezegenler, gök haritası çizgileri. Hepsi bir kez üretilir, karede yalnız kopyalanır.
import { rng } from '../../core/util.js';
import { COLORS } from './setup.js';
export const HUE = { A: '#6fdcf5', B: '#ff8fc4', '*': '#cfe0ff' }, GOLD = '#ffd27a';
export const A = new URL('../../../assets/games/stars/', import.meta.url).href;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
export { rgba };
const imgs = new Map();
export function loadImg(src) { let p = imgs.get(src); if (!p) { p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { imgs.delete(src); no(new Error('görsel yüklenemedi: ' + src)); }; i.src = src; }); imgs.set(src, p); if (imgs.size > 14) imgs.delete(imgs.keys().next().value); } return p; }

/** Figür resmi siyah zeminde saklanır (küçük dosya); ışığından saydamlık üretilir */
const arts = new Map();
export async function loadArt(id) { let c = arts.get(id); if (c) return c; const i = await loadImg(A + `fig/${id}.webp`); c = canvas(i.naturalWidth, i.naturalHeight); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let k = 0; k < p.length; k += 4) { const m = Math.max(p[k], p[k + 1], p[k + 2]); if (m < 6) { p[k + 3] = 0; continue; } const f = 255 / m; p[k] *= f; p[k + 1] *= f; p[k + 2] *= f; p[k + 3] = Math.min(255, m * 1.12); } x.putImageData(d, 0, 0); if (self.createImageBitmap) c = await createImageBitmap(c).catch(() => c); arts.set(id, c); if (arts.size > 3) arts.delete(arts.keys().next().value); return c; }
function spark(hex) {
  const n = 192, c = canvas(n, n), x = c.getContext('2d'), m = n / 2; let g = x.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, rgba(hex, .95)); g.addColorStop(.09, rgba(hex, .74)); g.addColorStop(.2, rgba(hex, .32)); g.addColorStop(.38, rgba(hex, .11)); g.addColorStop(.62, rgba(hex, .03)); g.addColorStop(1, rgba(hex, 0)); x.fillStyle = g; x.fillRect(0, 0, n, n);
  x.globalCompositeOperation = 'lighter'; for (const [a, l, w, o] of [[0, .96, 2.2, .6], [Math.PI / 2, .96, 2.2, .6], [Math.PI / 4, .42, 1.6, .28], [-Math.PI / 4, .42, 1.6, .28]]) { x.save(); x.translate(m, m); x.rotate(a); const q = x.createLinearGradient(-m * l, 0, m * l, 0); q.addColorStop(0, rgba(hex, 0)); q.addColorStop(.42, rgba(hex, o * .45)); q.addColorStop(.5, `rgba(255,255,255,${o})`); q.addColorStop(.58, rgba(hex, o * .45)); q.addColorStop(1, rgba(hex, 0)); x.fillStyle = q; x.beginPath(); x.moveTo(-m * l, 0); x.quadraticCurveTo(0, -w * 1.6, m * l, 0); x.quadraticCurveTo(0, w * 1.6, -m * l, 0); x.fill(); x.restore(); }
  g = x.createRadialGradient(m, m, 0, m, m, m * .125); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.92)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(m, m, m * .125, 0, 7); x.fill(); return c;
}
function dot(hex) { const n = 64, c = canvas(n, n), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, rgba(hex, .9)); g.addColorStop(.45, rgba(hex, .22)); g.addColorStop(1, rgba(hex, 0)); x.fillStyle = g; x.fillRect(0, 0, n, n); return c; }
/** Solucan deliği ağzı: içe dönen iki renkli sarmal */
function portal() {
  const n = 160, c = canvas(n, n), x = c.getContext('2d'); x.translate(80, 80); let g = x.createRadialGradient(0, 0, 10, 0, 0, 78); g.addColorStop(0, 'rgba(10,6,40,.96)'); g.addColorStop(.34, 'rgba(40,20,96,.85)'); g.addColorStop(.62, 'rgba(120,96,230,.28)'); g.addColorStop(1, 'rgba(120,110,255,0)'); x.fillStyle = g; x.fillRect(-80, -80, 160, 160); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  for (let k = 0; k < 6; k++) for (let i = 0; i < 46; i++) { const u = i / 46, a = k * Math.PI / 3 + u * 3.4, r = 12 + u * 48; x.strokeStyle = rgba(k % 2 ? '#8ff0ff' : '#d29bff', (1 - u) * .75 + .06); x.lineWidth = 5.5 * (1 - u) + .8; x.beginPath(); x.arc(0, 0, r, a, a + .1); x.stroke(); } x.strokeStyle = 'rgba(220,210,255,.8)'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 50, 0, 7); x.stroke(); x.strokeStyle = 'rgba(170,150,255,.35)'; x.lineWidth = 7; x.stroke(); return c;
}
/** Beyaz cüce: iten, sıcak beyaz çekirdek */
function dwarf() { const n = 160, c = canvas(n, n), x = c.getContext('2d'); x.translate(80, 80); const g = x.createRadialGradient(0, 0, 0, 0, 0, 78); g.addColorStop(0, '#fff'); g.addColorStop(.17, '#fff'); g.addColorStop(.23, 'rgba(255,240,214,.75)'); g.addColorStop(.45, 'rgba(255,205,150,.2)'); g.addColorStop(1, 'rgba(255,190,130,0)'); x.fillStyle = g; x.fillRect(-80, -80, 160, 160); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { x.rotate(TAU14); x.fillStyle = 'rgba(255,236,204,.3)'; x.beginPath(); x.moveTo(18, -2.4); x.lineTo(i % 2 ? 60 : 44, 0); x.lineTo(18, 2.4); x.fill(); } return c; }
const TAU14 = Math.PI / 7;
function cloud(seed) {
  const W = 320, H = 300, c = canvas(W, H), x = c.getContext('2d'), r = rng('bulut' + seed);
  for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 96, px = W / 2 + Math.cos(a) * d * 1.18, py = H / 2 + Math.sin(a) * d * .92, R = r.range(24, 62) * (1.15 - d / 190), up = 1 - (py - 60) / 190, g = x.createRadialGradient(px - R * .2, py - R * .28, R * .05, px, py, R), l = Math.round(118 + up * 92); g.addColorStop(0, `rgba(${l - 8},${l + 6},${Math.min(255, l + 44)},.52)`); g.addColorStop(.55, `rgba(${l - 40},${l - 24},${l + 24},.36)`); g.addColorStop(1, `rgba(${l - 50},${l - 34},${l + 20},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, R, 0, 7); x.fill(); }
  return c;
}
/** Gökbilim haritası: deklinasyon halkaları, saat çizgileri, tutulum */
function chart(R, dpr) {
  const n = R * 2 * dpr, c = canvas(n, n), x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(R, R); x.lineWidth = 1; const s = a => x.strokeStyle = `rgba(176,206,255,${a})`;
  for (const k of [.24, .48, .72, .96]) { s(k === .72 ? .22 : .13); x.setLineDash(k === .48 ? [2, 5] : []); x.beginPath(); x.arc(0, 0, R * k, 0, 7); x.stroke(); } x.setLineDash([]);
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; s(i % 6 ? .07 : .17); x.beginPath(); x.moveTo(Math.cos(a) * R * (i % 2 ? .48 : .1), Math.sin(a) * R * (i % 2 ? .48 : .1)); x.lineTo(Math.cos(a) * R * .96, Math.sin(a) * R * .96); x.stroke(); }
  for (let i = 0; i < 180; i++) { const a = i * Math.PI / 90, r0 = R * .72; s(i % 5 ? .16 : .34); x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * (r0 + (i % 5 ? 3 : 6)), Math.sin(a) * (r0 + (i % 5 ? 3 : 6))); x.stroke(); }
  x.strokeStyle = 'rgba(255,212,140,.22)'; x.setLineDash([7, 5]); x.beginPath(); x.arc(R * .2, R * .12, R * .66, 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = 'rgba(190,214,255,.42)'; x.font = '600 9px Barlow,sans-serif'; x.textAlign = 'center'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 - Math.PI / 2 + .06; x.save(); x.translate(Math.cos(a) * R * .755, Math.sin(a) * R * .755); x.rotate(a + Math.PI / 2); x.fillText(i * 2 + 'ˢ', 0, 0); x.restore(); } return c;
}
let set; export function sprites() { return set ||= { star: COLORS.map(c => spark(c.hex)), grey: spark('#a9b7dc'), gold: spark(GOLD), dotA: dot(HUE.A), dotB: dot(HUE.B), dotG: dot(GOLD), dotW: dot('#dfeaff'), cloud: [0, 1, 2].map(cloud), portal: portal(), cuce: dwarf(), shard: dot('#ff8a5c') }; }
/** Blender ile üretilmiş nesneler: gezegenler, dev, ay, kara delik, taşlar, gölge ay, taç */
const OBJ = ['p0', 'p1', 'p2', 'p3', 'p4', 'dev', 'ay', 'golge', 'tac', 'delik', 'tas0', 'tas1', 'tas2', 'tas3']; export const obj = {};
export const loadSprites = () => Promise.all(OBJ.map(n => obj[n] || loadKeep(A + `nesne/${n}.webp`).then(i => obj[n] = i)));
const loadKeep = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('görsel yüklenemedi: ' + src)); i.src = src; });
export { chart };
/** Üst üste üç kalem: geniş hâle, parıltı, çekirdek */
export function glowLine(x, ax, ay, bx, by, hex, w = 2.4, a = 1) {
  x.lineCap = 'round'; x.strokeStyle = rgba(hex, .13 * a); x.lineWidth = w * 6.5; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); x.strokeStyle = rgba(hex, .38 * a); x.lineWidth = w * 2.6; x.stroke(); x.strokeStyle = `rgba(255,255,255,${.35 * a})`; x.lineWidth = w; x.stroke(); x.strokeStyle = rgba(hex, .85 * a); x.lineWidth = w; x.stroke();
}
/** Takımyıldızın küçük resmi (atlas, anı kartı). opt: {img, gold, dim} */
export function drawFig(x, f, cx, cy, S, { img, gold = true, lines = true, k = 1, artA = .8 } = {}) {
  x.save(); x.globalCompositeOperation = 'lighter'; if (img) { x.globalAlpha = artA; x.drawImage(img, cx - 1.25 * S, cy - 1.5 * S, 2.5 * S, 3 * S); x.globalAlpha = 1; } const sp = sprites();
  if (lines) for (const [a, b] of f.e) glowLine(x, cx + f.p[a][0] * S, cy + f.p[a][1] * S, cx + f.p[b][0] * S, cy + f.p[b][1] * S, gold ? GOLD : '#8fb4ff', 1.15 * k, gold ? .85 : .4);
  f.p.forEach((p, i) => { const s = (46 - (f.m?.[i] ?? 3) * 5) * k; x.drawImage(sp.star[{ O: 0, B: 0, A: 1, F: 1, G: 2, K: 3, M: 4 }[f.c?.[i]] ?? 1], cx + p[0] * S - s / 2, cy + p[1] * S - s / 2, s, s); }); x.restore();
}
