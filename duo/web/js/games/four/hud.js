// Dörtle arayüzü: oyuncu kartları, süre halkası, güç cebi, ipucu satırı, el sonu şeridi. Oyun mantığı bilmez.
import { h } from '../../core/util.js';
import { avatar } from '../../core/ui.js';
import { audio } from '../../core/audio.js';
import { haptic } from '../../core/native.js';

const S = p => `<svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`, TANIM = '<defs><radialGradient id="dtb" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#c3ccff"/><stop offset=".45" stop-color="#6a77d6"/><stop offset="1" stop-color="#2c3686"/></radialGradient><linearGradient id="dta" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff0c0"/><stop offset=".5" stop-color="#ffc85a"/><stop offset="1" stop-color="#d9822a"/></linearGradient><linearGradient id="dtz" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#7fd4ff"/></linearGradient><linearGradient id="dtm" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#c7cff5"/><stop offset="1" stop-color="#5a659f"/></linearGradient></defs>';
/** Güç simgeleri: kendi çizimimiz, taşın üstündeki kabartmayla aynı şekiller */
export const CIZIM = {
  bomba: S('<circle cx="21" cy="29" r="14" fill="url(#dtb)" stroke="#aab6ff" stroke-width="1.6"/><path d="M13 24c1.500-4 4.500-6 8-6.500" stroke="#dfe6ff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".85"/><path d="M30 18c1.500-7 6-9 10-7" stroke="#e9c27a" stroke-width="3.400" stroke-linecap="round" fill="none"/><path d="M41 3l1.600 4.700 4.800 1.500-4.800 1.600L41 15.500l-1.600-4.700-4.800-1.600 4.800-1.500Z" fill="url(#dta)"/>'),
  buz: S(`<g stroke="url(#dtz)" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round" fill="none">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 24 24)" d="M24 24V5.500M18.500 9.500L24 15l5.500-5.500"/>`).join('')}</g>`),
  kaydir: S('<path d="M5 14h23v-7l15 12-15 12v-7H5Z" fill="#6fdcf5" transform="translate(0 -4)"/><path d="M43 34H20v-7L5 39l15 12v-7h23Z" fill="#ff8fc4" transform="translate(0 -6) scale(1 .96)"/>'),
  agir: S('<path d="M24 5a7.500 7.500 0 0 0-6.200 11.700h12.400A7.500 7.500 0 0 0 24 5Zm0 4.200a3.300 3.300 0 1 1 0 6.600 3.300 3.300 0 0 1 0-6.600Z" fill="url(#dtm)" fill-rule="evenodd"/><path d="M13 16h22l7 25a2 2 0 0 1-2 2.500H8A2 2 0 0 1 6 41Z" fill="url(#dtm)" stroke="#2b336b" stroke-width="1.500"/><path d="M24 23v10m-5-4.500 5 5.500 5-5.500" stroke="#1a2150" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'),
  renk: S('<path d="M24 6a18 18 0 0 0 0 36Z" fill="#3fc4f2"/><path d="M24 6a18 18 0 0 1 0 36Z" fill="#ff6fb0"/><circle cx="24" cy="24" r="18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/><path d="M17 20.500h13m-4-4 4.200 4-4.200 4M31 28.500H18m4-4-4.200 4 4.200 4" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'),
};
export const GAD = { bomba: 'Bomba', buz: 'Buz', kaydir: 'Kaydırma', agir: 'Ağır Taş', renk: 'Renk' };
export const GACIK = { bomba: ['Sütunun ', 'en üst taşını', ' patlatır'], buz: ['Sütun ', 'bir tur donar', ', sıra sende kalır'], kaydir: ['Bir satırı tut, ', 'sağa ya da sola', ' it'], agir: ['Sütunu ', 'bir kat aşağı', ' ezer'], renk: ['En üstteki rakip taş ', 'senin rengine', ' döner'] };
const zengin = t => (Array.isArray(t) ? t : [t]).map((x, i) => i % 2 && typeof x === 'string' ? h('b', x) : x);

export function createHud(ctx, { hedef, guclu, onGuc, onDevam }) {
  const kok = h('div.dt', { html: `<svg width="0" height="0" style="position:absolute">${TANIM}</svg>` }), ben = ctx.role, K = {};
  const kart = r => {
    const p = ctx.players[r], av = avatar({ ...p, hue: r === 'A' ? 'cyan' : 'pink' }, 44), hal = h('i.dt-hal'), pip = h('div.dt-pip', Array.from({ length: hedef }, () => h('i'))), cep = guclu ? h('div.dt-kc', h('i'), h('i')) : null, ad = h('b', p.name), el = h('div.dt-k', { class: r + (r === ben ? ' ben' : '') }, h('div.dt-av', hal, av), h('div.dt-m', ad, pip), cep);
    K[r] = { el, hal, pip, cep, ad, av }; return el;
  };
  const bas = h('div.dt-ust', kart('A'), h('div.dt-orta', h('strong'), h('small')), kart('B')), orta = bas.querySelector('.dt-orta');
  const ip = h('div.dt-ip', { role: 'status' }), sn = h('div.dt-sn'), tepsi = guclu ? h('div.dt-tepsi') : null, par = h('div.dt-par', { html: '<svg viewBox="0 0 48 60"><path d="M17 56c-3-8-11-13-9-18 1.500-3.500 6-1.500 8 1V9.500a4.300 4.300 0 0 1 8.600 0V25c5-1.500 17 .5 17 8.500 0 9-3 14-4 22.500Z" fill="#fff" stroke="#1a2150" stroke-width="2.400" stroke-linejoin="round"/></svg>' }), son = h('div.dt-son');
  kok.append(bas, ip, sn, par, son); if (tepsi) kok.append(tepsi); ctx.root.append(kok);
  const sigdir = () => { for (const r of ['A', 'B']) { const { ad } = K[r]; ad.style.fontSize = ''; ad.classList.remove('iki'); const w = ad.parentNode.clientWidth; let f = 15; while (f > 12.5 && ad.scrollWidth > w + .5) ad.style.fontSize = (f -= .5) + 'px'; if (ad.scrollWidth > w + .5) { ad.style.fontSize = ''; ad.classList.add('iki'); } } };
  let ipT, ipS = 0, secili = -1, cepB = [null, null]; const yuva = [];
  if (tepsi) for (let i = 0; i < 2; i++) { const b = h('button.dt-g', { onclick: () => { if (!cepB[i]) { audio.sfx('back'); return api.ipucu(['Üç taşını yan yana diz, buraya ', 'güç taşı', ' gelsin.'], 2600); } haptic.tap(); onGuc(i); } }); yuva.push(b); tepsi.append(b); }
  const cizY = (i, g) => { const b = yuva[i]; b.className = 'dt-g ' + (g || 'bos') + (i === secili ? ' sec' : ''); b.setAttribute('aria-label', g ? GAD[g] : 'Boş güç yuvası'); b.replaceChildren(h('span.dt-gi', g ? { html: CIZIM[g] } : null, !g && [0, 1, 2].map(() => h('i'))), h('small', g ? GAD[g] : 'Üç diz')); };
  const api = {
    kok, get avatar() { return K[ctx.partnerRole].av; }, avatarOf: r => K[r].av, yuva: i => yuva[i],
    sigdir, puan(A, B, el) { for (const [r, n] of [['A', A], ['B', B]]) [...K[r].pip.children].forEach((x, i) => { const v = i < n; if (v && !x.classList.contains('on')) x.classList.add('on', 'yeni'); else x.classList.toggle('on', v); }); orta.firstChild.textContent = `${A}–${B}`; orta.lastChild.textContent = el; },
    sira(r) { for (const k of ['A', 'B']) K[k].el.classList.toggle('on', k === r); }, /** q: kalan süre 1..0 */
    sure(r, q, kalan) { for (const k of ['A', 'B']) { const v = k === r ? q : 0; K[k].hal.style.setProperty('--q', v.toFixed(3)); K[k].hal.classList.toggle('az', k === r && kalan < 5.05); } const g = r === ben && kalan < 5.05 && kalan > 0; const t = g ? String(Math.ceil(kalan)) : ''; if (sn.textContent !== t) { sn.textContent = t; if (t) { sn.classList.remove('at'); void sn.offsetWidth; sn.classList.add('at'); } } },
    /** Güç cepleri: {A:[..],B:[..]} adlarla */
    cep(c, acik) { if (!guclu) return; for (const r of ['A', 'B']) [0, 1].forEach(i => { const e = K[r].cep.children[i], g = c[r][i] || ''; if (e.dataset.g !== g) { e.dataset.g = g; e.innerHTML = g ? CIZIM[g] : ''; } }); [0, 1].forEach(i => { const g = c[ben][i] || null; if (cepB[i] !== g || yuva[i].dataset.s !== String(i === secili)) { const y = g && cepB[i] !== g; cepB[i] = g; yuva[i].dataset.s = i === secili; cizY(i, g); if (y) yuva[i].classList.add('yeni'); } }); tepsi.classList.toggle('acik', !!acik); },
    sec(i) { secili = i; yuva.forEach((b, j) => { b.classList.toggle('sec', j === i); b.dataset.s = j === i; }); },
    /** İpucu satırı. ms verilmezse yenisi gelene dek durur. renk: 'A'|'B'|null */
    ipucu(t, ms, renk) { clearTimeout(ipT); const a = JSON.stringify(t) + renk; if (!t) { ip.classList.remove('on'); ipS = 0; return; } if (a !== ip.dataset.a || !ip.classList.contains('on')) { ip.dataset.a = a; ip.className = 'dt-ip on ' + (renk || ''); ip.replaceChildren(h('span', zengin(t))); } ipS = performance.now() + (ms || 0); if (ms) ipT = setTimeout(() => { ip.classList.remove('on'); ipS = 0; api.ipBitti?.(); }, ms); }, get ipMesgul() { return performance.now() < ipS; }, uyar(t) { audio.sfx('bad', { vol: .5 }); haptic([12, 40, 12]); api.ipucu(t, 2300); ip.classList.add('sar'); },
    /** Öğreten parmak: x0→x1 arası kayar, sonra kalkar */
    parmak(o) { par.getAnimations().forEach(a => a.cancel()); if (!o) { par.style.display = 'none'; return; } par.style.display = 'block'; const t = (x, y, s, op) => ({ transform: `translate(${x}px,${y}px) scale(${s})`, opacity: op }); par.animate([t(o.x0, o.y0, 1.15, 0), t(o.x0, o.y0, .95, 1), t(o.x1, o.y1, .95, 1), t(o.x1, o.y1 - 4, 1.15, 0)], { duration: 1900, iterations: 4, easing: 'ease-in-out' }).onfinish = () => { par.style.display = 'none'; }; },
    /** El sonu şeridi. {bas, alt, A, B, kazanan, dugme} */
    elSonu(o, sureMs) { if (!o) { son.classList.remove('on'); return; } const b = o.dugme && h('button.btn.primary', { onclick: () => { audio.sfx('go', { vol: .7 }); haptic.ok(); b.disabled = true; b.querySelector('span').textContent = 'Hazırsın'; onDevam(); } }, h('i.dt-dol', { style: { animationDuration: sureMs + 'ms' } }), h('span', o.dugme)); son.className = 'dt-son ' + (o.kazanan || 'D'); son.replaceChildren(h('div.dt-sk', h('em.A', o.A), h('i', '–'), h('em.B', o.B)), h('div.dt-sm', h('b', o.bas), h('small', o.alt)), b || ''); void son.offsetWidth; son.classList.add('on'); },
    karsiHazir(v) { son.classList.toggle('hazir', v); },
    /** Yerleşim: tahtanın css sınırları */
    yerlestir(o) { kok.style.setProperty('--tb', o.alt + 'px'); kok.style.setProperty('--tu', o.ust + 'px'); kok.classList.toggle('kisa', o.kisa); if (tepsi) { tepsi.style.top = o.tepsi + 'px'; } sn.style.top = o.sn + 'px'; sigdir(); },
    destroy() { clearTimeout(ipT); kok.remove(); },
  };
  if (tepsi) [0, 1].forEach(i => cizY(i, null)); return api;
}
