// Plaka simgeleri: elde çizilmiş küçük kanvas dokuları (beyaz, renk malzemeden gelir)
import { THREE } from '../../shared/gfx3d.js';
const T = {}, S = 256; const D = {
  sun(g) { g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-9, -58); g.lineTo(9, -58); g.lineTo(0, -92); g.fill(); } },
  moon(g) { g.beginPath(); g.arc(0, 0, 72, .6, 5.1); g.arc(30, -14, 58, 4.75, .95, true); g.fill(); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 22; g.lineTo(42 + Math.cos(a) * r, -28 + Math.sin(a) * r); } g.fill(); },
  echo(g) { g.lineWidth = 11; for (const [r, a] of [[26, 1], [54, .75], [84, .5]]) { g.globalAlpha = a; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.globalAlpha = 1; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); },
  hearts(g) { g.lineWidth = 11; g.lineJoin = 'round'; for (const s of [-1, 1]) { g.save(); g.translate(s * 27, s * 4); g.scale(.95, .95); g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-66, 6, -46, -50, -16, -46); g.bezierCurveTo(-4, -44, 0, -32, 0, -26); g.bezierCurveTo(0, -32, 4, -44, 16, -46); g.bezierCurveTo(46, -50, 66, 6, 0, 50); g.closePath(); g.stroke(); g.restore(); } },
  gem(g) { g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -92); g.lineTo(44, -30); g.lineTo(30, 78); g.lineTo(-30, 78); g.lineTo(-44, -30); g.closePath(); g.globalAlpha = .5; g.fill(); g.globalAlpha = 1; g.stroke(); g.beginPath(); g.moveTo(-44, -30); g.lineTo(0, -10); g.lineTo(44, -30); g.moveTo(0, -10); g.lineTo(0, 78); g.stroke(); },
};
export function iconTex(n) { if (T[n]) return T[n]; const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(S / 2, S / 2); g.fillStyle = g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 10; D[n](g); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return T[n] = t; }
export const dropIcons = () => { for (const k in T) { T[k].dispose(); delete T[k]; } };
