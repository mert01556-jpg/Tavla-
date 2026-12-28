// Bir anıyı paylaşılabilir tek görsele çizer (galeriye kaydet / paylaş).
import { hash, rng } from '../core/util.js';
import { blobs } from '../core/store.js';
import { session } from '../core/session.js';
import { gameById } from '../games/registry.js';
import { loadImg, dateTR } from './lf-kit.js';

export function wrapText(g, text, w, maxLines = 99) { const out = []; for (const para of String(text).split('\n')) { let l = ''; for (const wd of para.split(' ')) { const t = l ? l + ' ' + wd : wd; if (g.measureText(t).width > w && l) { out.push(l); l = wd; } else l = t; } out.push(l); } if (out.length > maxLines) { out.length = maxLines; out[maxLines - 1] = out[maxLines - 1].replace(/.{0,2}$/, '…'); } return out; }
export async function memCard(m) {
  await Promise.all([document.fonts.load('700 60px Caveat', 'ğışAZ'), document.fonts.load('700 40px "Baloo 2"', 'ğış')]).catch(() => {});
  const W = 1080, c = document.createElement('canvas'), g = c.getContext('2d'), url = m.photo && await blobs.get(m.photo), im = url ? await loadImg(url).catch(() => null) : null, game = m.game && gameById(m.game), P = 70, IW = W - P * 2 - 80, IH = im ? Math.min(1250, IW * im.height / im.width) : 0;
  g.font = '700 68px Caveat'; const tl = m.title ? wrapText(g, m.title, IW, 3) : []; g.font = `600 ${im ? 52 : 62}px Caveat`; const LH = im ? 60 : 74, xl = m.text ? wrapText(g, m.text, IW, 22) : [];
  const CH = 40 + (im ? IH + 40 : 70) + tl.length * 74 + (tl.length && xl.length ? 14 : 0) + xl.length * LH + 100, H = Math.max(1080, CH + P * 2 + 120); c.width = W; c.height = H;
  const b = g.createLinearGradient(0, 0, W, H); b.addColorStop(0, '#0d1640'); b.addColorStop(.55, '#1d1b52'); b.addColorStop(1, '#41204f'); g.fillStyle = b; g.fillRect(0, 0, W, H); const r = rng(hash(m.id || m.title || 'x')); g.fillStyle = '#fff'; for (let i = 0; i < 220; i++) { g.globalAlpha = .15 + r() * .6; g.beginPath(); g.arc(r() * W, r() * H, .6 + r() * 2.2, 0, 7); g.fill(); } g.globalAlpha = 1;
  const top = (H - CH - 70) / 2; g.save(); g.translate(W / 2, top + CH / 2); g.rotate(-.012); g.translate(-W / 2, -CH / 2); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 50; g.shadowOffsetY = 24; const pg = g.createLinearGradient(0, 0, 0, CH); pg.addColorStop(0, '#fffaf0'); pg.addColorStop(1, '#f3e7d3'); g.fillStyle = pg; g.beginPath(); g.roundRect(P, 0, W - P * 2, CH, 14); g.fill(); g.shadowColor = 'transparent';
  let y = 40; const X = P + 40; if (im) { g.drawImage(im, X, y, IW, IH); y += IH + 40; } else y += 70; g.textBaseline = 'top'; g.fillStyle = '#33264f'; g.font = '700 68px Caveat'; for (const l of tl) { g.fillText(l, X, y); y += 74; } if (tl.length && xl.length) y += 14; g.fillStyle = '#54456e'; g.font = `600 ${im ? 52 : 62}px Caveat`; for (const l of xl) { g.fillText(l, X, y); y += LH; }
  g.font = '600 30px Barlow'; g.fillStyle = '#8b7a92'; g.fillText([m.day && dateTR(m.day), game?.title].filter(Boolean).join(' • '), X, CH - 62);
  g.globalAlpha = .82; g.fillStyle = '#f2a9c6'; g.save(); g.translate(W / 2, 4); g.rotate(-.05); g.fillRect(-130, -28, 260, 58); g.restore(); g.globalAlpha = 1; g.restore();
  g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.86)'; g.font = '700 34px "Baloo 2"'; g.fillText([session.me.name, session.partner?.name].filter(Boolean).join(' & ') + '  •  DUO: Kalpten Kalbe', W / 2, H - 78); return c.toDataURL('image/jpeg', .9);
}
