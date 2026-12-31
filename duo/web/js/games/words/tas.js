// Harf taşları: Blender'da çizilmiş gövde + oyulmuş harf. Her (harf, gövde, boy) bir kez hazırlanır, sonra drawImage.
import { damp } from '../../core/util.js';
import { puan } from './motor.js';
export const V = 'assets/games/words/';
export const TAKIM = [['fildisi', 'Fildişi'], ['bambu', 'Bambu'], ['gece', 'Gece'], ['gul', 'Gül Kuvars']];
/** takım başına yazı: [mürekkep, alt ışık, üst gölge] */
const YAZI = { fildisi: ['#3f2410', 'rgba(255,252,240,.95)', 'rgba(70,35,5,.55)'], bambu: ['#38200c', 'rgba(255,232,180,.7)', 'rgba(50,20,0,.55)'], gece: ['#ffd68a', 'rgba(120,140,255,.28)', 'rgba(0,0,20,.8)'], gul: ['#6a1a34', 'rgba(255,248,248,.9)', 'rgba(110,20,50,.45)'], altin: ['#5a2c00', 'rgba(255,248,205,.95)', 'rgba(90,40,0,.6)'] };
export const RENK = { A: '#6fdcf5', B: '#ff8fc4' }, KOYU = { A: '#0b6d9c', B: '#b8246a' };
export const KALP = 'M0 7C-9 0-8-8-3-8-1-8 0-6 0-5 0-6 1-8 3-8 8-8 9 0 0 7Z';
const ORAN = 1.36, IZ = 208; // resim kenarı / taş eni
let im = {}, yuk; const bel = new Map();
export const resim = ad => im[ad];
export function resimYukle(ad) { return im[ad] ? Promise.resolve(im[ad]) : new Promise((r, x) => { const i = new Image(); i.onload = () => { im[ad] = i; r(i); }; i.onerror = () => x(new Error('görsel yok: ' + ad)); i.src = V + ad + '.webp'; }); }
export const yukle = () => yuk ||= Promise.all([...['taslar', 'kareler', 'cerceve', 'istaka', 'surpriz'].map(resimYukle), document.fonts?.load('800 40px "Baloo 2"', 'KİĞŞÜ')]).catch(e => { yuk = null; throw e; });
export const bosalt = () => { bel.clear(); };

/** taslar.webp: 9 sütun × 2 satır (A, B), son sütun altın: fildisi ön/arka, bambu ön/arka, gece ön/arka, gul ön/arka, altin */
const SUT = { fildisi: 0, bambu: 2, gece: 4, gul: 6, altin: 8 };
function tuval(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
/** h: harf, '?' boş joker, '' yüzü kapalı (sırt). tk takım, k: 'A'|'B' yan rengi, px: taş eni (gerçek piksel) */
export function gorsel(h, j, tk, k, px, buzlu) {
  px = Math.max(8, Math.round(px)); const an = h + (j ? 'j' : '') + '|' + tk + k + px + (buzlu ? 'z' : ''); let c = bel.get(an); if (c) return c; if (bel.size > 420) for (const q of [...bel.keys()].slice(0, 140)) bel.delete(q);
  const S = Math.round(px * ORAN), arka = h === ''; c = tuval(S); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im.taslar, (SUT[tk] + (arka ? 1 : 0)) * IZ, tk === 'altin' ? 0 : k === 'B' ? IZ : 0, IZ, IZ, 0, 0, S, S);
  if (!arka) { const m = S / 2, y = m - px * .052, z = YAZI[tk], oy = (f, renk) => { const d = Math.max(.6, px * .018); g.fillStyle = z[2]; g.save(); g.translate(0, -d); f(); g.restore(); g.fillStyle = z[1]; g.save(); g.translate(0, d * 1.1); f(); g.restore(); g.fillStyle = renk; f(); };
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (h === '?') { const p = new Path2D(KALP); oy(() => { g.save(); g.translate(m, y); g.scale(px * .034, px * .034); g.fill(p); g.restore(); }, tk === 'gece' ? '#ffd68a' : KOYU[k]); }
    else { g.font = `800 ${px * .66}px "Baloo 2"`; const u = h === 'Q' || h === 'Ç' || h === 'Ş' ? -.03 : h === 'Ğ' || h === 'İ' || h === 'Ö' || h === 'Ü' ? .035 : 0; oy(() => g.fillText(h, m - (j ? 0 : px * .045), y + px * (.235 + u)), j ? (tk === 'gece' ? RENK[k] : KOYU[k]) : z[0]);
      if (!j) { g.font = `700 ${px * .23}px Barlow`; g.textAlign = 'right'; g.fillStyle = z[0]; g.globalAlpha = .85; g.fillText(puan(h), m + px * .405, y + px * .385); g.globalAlpha = 1; } }
  }
  if (buzlu) { g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 0, S, S); q.addColorStop(0, 'rgba(190,240,255,.80)'); q.addColorStop(.5, 'rgba(120,205,250,.55)'); q.addColorStop(1, 'rgba(205,245,255,.85)'); g.fillStyle = q; g.fillRect(0, 0, S, S); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = px * .022; g.lineCap = 'round'; g.beginPath(); for (const [a, b, ...l] of [[.22, .2, .4, .42, .34, .62], [.4, .42, .62, .36, .8, .5], [.62, .36, .66, .2], [.4, .42, .5, .7, .72, .78], [.5, .7, .36, .84]]) { g.moveTo(a * S, b * S); for (let i = 0; i < l.length; i += 2) g.lineTo(l[i] * S, l[i + 1] * S); } g.stroke(); g.globalCompositeOperation = 'source-over'; }
  bel.set(an, c); return c;
}
let golg; const golge = () => { if (golg) return golg; golg = tuval(96); const g = golg.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = 16; g.shadowOffsetX = 200; g.fillStyle = '#000'; g.beginPath(); g.roundRect(20 - 200, 20, 56, 56, 9); g.fill(); return golg; };

/** Yaylı taş. Hedef (tx,ty,ts,tr); kalk: 0..1 havada olma (gölge uzar) */
export class Tas {
  constructor(o) { Object.assign(this, { h: '?', j: 0, kim: 'A', x: 0, y: 0, s: 1, r: 0, k: 0, vx: 0, vy: 0, vs: 0, tx: 0, ty: 0, ts: 1, tr: 0, tk: 0, cev: 1, tcev: 1, par: 0, sert: 1, bek: 0, op: 1 }, o); }
  git(x, y, s = this.ts) { this.tx = x; this.ty = y; this.ts = s; return this; }
  otur() { this.x = this.tx; this.y = this.ty; this.s = this.ts; this.r = this.tr; this.k = this.tk; this.cev = this.tcev; this.vx = this.vy = this.vs = 0; return this; }
  /** Yayı ilerlet; hareket sürüyorsa true */
  adim(dt) {
    if (this.bek > 0) { this.bek -= dt; return true; } let n = Math.ceil(dt / .012); const q = dt / n, K = 420 * this.sert, D = 30 * Math.sqrt(this.sert);
    const px = this.x; while (n--) { this.vx += ((this.tx - this.x) * K - this.vx * D) * q; this.vy += ((this.ty - this.y) * K - this.vy * D) * q; this.vs += ((this.ts - this.s) * 520 - this.vs * 26) * q; this.x += this.vx * q; this.y += this.vy * q; this.s += this.vs * q; }
    const hiz = (this.x - px) / Math.max(dt, .001) / Math.max(8, this.olcek || 40); this.r = damp(this.r, this.tr + Math.max(-.3, Math.min(.3, hiz * .035)) * (this.k > .05 ? 1 : .25), 12, dt); this.k = damp(this.k, this.tk, 14, dt); this.cev = this.cev < this.tcev ? Math.min(this.tcev, this.cev + dt * 4.5) : Math.max(this.tcev, this.cev - dt * 4.5); this.par = Math.max(0, this.par - dt * 1.15);
    return Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y) > .004 * (this.olcek || 40) || Math.abs(this.vx) + Math.abs(this.vy) > .02 * (this.olcek || 40) || Math.abs(this.ts - this.s) > .003 || Math.abs(this.vs) > .02 || Math.abs(this.r - this.tr) > .003 || Math.abs(this.k - this.tk) > .01 || this.cev !== this.tcev || this.par > 0;
  }
}
/** Taşı çiz. X,Y ekran (css px) merkezi, en: taş eni css px, D: piksel oranı */
export function ciz(g, t, X, Y, en, D, tk, { buzlu, sirt, op = 1, golgeli = true } = {}) {
  if (t.bek > 0 && t.gizli) return; const k = t.k, e = en * (1 + k * .06), arka = sirt || t.cev < .5, sx = Math.abs(Math.cos(Math.PI * Math.min(1, Math.max(0, t.cev)))), im_ = gorsel(arka ? '' : t.h, t.j, t.altin && !arka ? 'altin' : tk, t.kim, en * D * (t.keskin || 1), buzlu && !arka), S = e * ORAN;
  if (golgeli) { g.globalAlpha = op * (.62 - k * .22); const q = e * (1.62 + k * .34), dy = e * (.10 + k * .62), dx = e * (.02 + k * .16); g.drawImage(golge(), X - q / 2 + dx, Y - q / 2 + dy, q, q); }
  g.globalAlpha = op; if (t.r || sx < .999) { g.save(); g.translate(X, Y); g.rotate(t.r); g.scale(Math.max(.04, sx), 1); g.drawImage(im_, -S / 2, -S / 2, S, S); g.restore(); } else g.drawImage(im_, X - S / 2, Y - S / 2, S, S);
  g.globalAlpha = 1;
}
